#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["httpx>=0.27"]
# ///
"""Send a prepared UTF-8 message to the configured Telegram channel topic."""

import argparse
import json
import sys
from pathlib import Path

import httpx

TG_API = "https://api.telegram.org"
TG_MAX_MESSAGE_LENGTH = 4096


def die(message: str) -> None:
    print(f"error: {message}", file=sys.stderr)
    sys.exit(1)


def load_config() -> dict:
    path = Path(__file__).resolve().parent.parent / "config.json"
    try:
        config = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        die(f"cannot read Telegram configuration: {error}")
    if not isinstance(config, dict):
        die("Telegram configuration must be a JSON object")
    for key in ("token", "chat_id", "message_thread_id"):
        if key not in config:
            die(f"config.json missing key: {key}")
    if not isinstance(config["token"], str) or not config["token"].strip():
        die("config.json must contain a non-empty bot token")
    return config


def send(config: dict, message: str) -> None:
    token = config["token"]
    try:
        response = httpx.post(
            f"{TG_API}/bot{token}/sendMessage",
            json={
                "chat_id": config["chat_id"],
                "message_thread_id": config["message_thread_id"],
                "text": message,
            },
            timeout=30,
        )
    except httpx.HTTPError as error:
        die(f"Telegram network error: {str(error).replace(token, '[redacted]')}")
    try:
        result = response.json()
    except ValueError:
        die(f"Telegram API returned non-JSON (HTTP {response.status_code})")
    if response.status_code != 200 or not result.get("ok"):
        reason = str(result.get("description", "unknown error")).replace(token, "[redacted]")
        die(f"Telegram API rejected the message (HTTP {response.status_code}): {reason}")
    print(f"ok: message_id={result['result']['message_id']}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("message_file", type=Path, help="UTF-8 text file containing the final message")
    args = parser.parse_args()
    try:
        message = args.message_file.read_bytes().decode("utf-8")
    except (OSError, UnicodeError) as error:
        die(f"cannot read message file: {error}")
    if not message.strip():
        die("message file is empty")
    if len(message) > TG_MAX_MESSAGE_LENGTH:
        die(f"message exceeds Telegram's {TG_MAX_MESSAGE_LENGTH}-character limit")
    send(load_config(), message)


if __name__ == "__main__":
    main()
