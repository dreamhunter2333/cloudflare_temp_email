# Создайте новый почтовый адрес API {#create-new-email-address-api}

::: warning Примечание: Адрес JWT против пользователя JWT
Эта страница описывает **Адрес JWT**, которая отличается от **Пользователь JWT**:

- **Адрес JWT**Возвращается при создании почтового ящика через `/api/new_address` или `/admin/new_address`
  - Используйте заголовк `Authorization: Bearer <jwt>`
  - Доступ к конечным точкам `/api/*` (просмотр писем, удаление писем и т. Д.)

- **Пользователь JWT**: Получено через `/user_api/login` или `/user_api/register`
  - Используйте заголовк `x-user-token: <jwt>`
  - Доступ к конечным точкам `/user_api/*` (управление учетными записями пользователей)

**Не путайте эти два JWT Типы!**
:::

## Создайте адрес электронной почты через Admin API {#create-email-address-via-admin-api}

Это пример `python`, использующий библиотеку `requests` для отправки электронных писем.

```python
import requests

res = requests.post(
    # Replace xxxx.xxxx with your worker domain
    "https://xxxx.xxxx/admin/new_address",
    json={
        # Enable prefix (True/False)
        "enablePrefix": True,
        "name": "<email_name>",
        "domain": "<email_domain>",
        # Optional: ISO 8601 string or epoch ms; omit or null for never expiring
        # "expiresAt": "2030-12-31T23:59:59Z",  # Replace with a future date when using expiry.
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        # "x-custom-auth": "<your_website_password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)

# Returns {"jwt": "<Jwt>", "address": "<email_address>", "address_id": 123}
print(res.json())
```

### Случайные имена и пользовательские префиксы

- Вместо `name` передайте целое значение `randomNameLength` от 1 до 30. Сгенерированная часть содержит ровно столько строчных латинских букв. Worker повторяет попытку, если адрес уже существует.
- Установите `enablePrefix` в `true` и передайте `customPrefix`, чтобы переопределить префикс сайта для этого запроса. Допускается от 1 до 34 латинских букв, цифр, дефисов или символов подчёркивания. Крайние пробелы удаляются, префикс переводится в нижний регистр и добавляется непосредственно перед именем.

### Опциональное время истечения срока действия (`expiresAt`) {#optional-expiration-time-expiresat}

Эта функция контролируется `ENABLE_ADDRESS_EXPIRY` (по умолчанию `false`):
- **Мигрант перед тем, как дать**Существующее развертывание должно запускать `v0.0.11` Миграция баз данных`Admin -> Quick Setup -> Database -> Migrate Database`, `POST /admin/db_migration`или `db/2026-11-18-address-expires-at.sql`) **перед** устанавливать `ENABLE_ADDRESS_EXPIRY = true`Для существующей базы данных без записи версии проверьте ее фактическую схему и примените недостающий старый. SQL патчи перед запуском `POST /admin/db_migration`Примените полную миграцию для вашего Worker освобождение до истечения срока действия. SQL файл `db/2026-11-18-address-expires-at.sql` Это всего лишь патч для истечения срока `v0.0.10` не записывает новую версию схемы.
- **Если функция отключена**: при `ENABLE_ADDRESS_EXPIRY = false` (по умолчанию) элементы управления скрыты, проверка срока и очистка приостановлены, а сохранённые значения `expires_at` не удаляются. В этом случае проверка возвращает `403`, если переданное значение `expiresAt` не равно `null`.

Когда `ENABLE_ADDRESS_EXPIRY = true`, `/api/new_address` и `/admin/new_address` принимают дополнительное поле `expiresAt`:
- Удалите или перейдите `null` (по умолчанию), чтобы адрес никогда не истекал.
- `expiresAt`: передайте дату в будущем как число миллисекунд с начала эпохи Unix или как метку времени ISO 8601 в расширенном формате с часовым поясом (например, `"2030-12-31T23:59:59Z"`). Формат базы данных `YYYY-MM-DD HH:mm:ss` также принимается и интерпретируется как UTC. Дата должна быть раньше `2100-01-01T00:00:00Z`. При отправке формы веб-интерфейс преобразует выбранный срок в это поле.
- После истечения срока вход и операции с авторизацией почтового ящика отклоняются. Само истечение срока не блокирует приём. `blockReceiveUnknowAddressEmail` считает адрес неизвестным только после его удаления при очистке.
- Фактическое удаление просроченных адресов и их почтовых отправлений происходит ограниченными партиями во время запланированной кроны.`expiredAddress`) когда `[triggers]` `crons` Включается в `wrangler.toml` (выводится по умолчанию в `wrangler.toml.template`), поэтому точное время удаления зависит от вашего крон-графика и прогресса в отставании.

### Создайте адрес Subdomain Mailbox {#create-a-subdomain-mailbox-address}

Если ваш базовый домен уже настроен в `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES`, и
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` включен (он также может быть переключен в панели администратора),
API-интерфейсы для создания адресов могут принимать поддомены напрямую:

```python
import requests

res = requests.post(
    "https://xxxx.xxxx/admin/new_address",
    json={
        "enablePrefix": True,
        "name": "project001",
        "domain": "team.example.com",
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        # "x-custom-auth": "<your-site-password>",  # Only for password-protected sites.
        "Content-Type": "application/json"
    }
)
```

- Если `example.com` является разрешенным базовым доменом, `team.example.com` и `dev.team.example.com` могут успешно сочетаться.
- похожие домены, такие как `badexample.com` будет **не** рассматриваться как `example.com`
- Это отличается от `RANDOM_SUBDOMAIN_DOMAINS`Здесь звонивший **явно указывает** поддомен, вместо системы, генерирующей случайный
- В админ-панели это можно настроить на **Переменная среда / Force Enable / Force Disable**Выбор **Следуйте переменной окружающей среде** Очистить админ переопределить и вернуться к env резервного поведения.

Явный `false` в `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` отключает эту функцию даже при включении настройки администратора.

## Batch создает случайные адреса электронной почты имени пользователя API Пример {#batch-create-random-username-email-addresses-api-example}

### Batch создает адреса электронной почты через Admin API {#batch-create-email-addresses-via-admin-api}

Это пример `python`, использующий библиотеку `requests` для отправки электронных писем.

```python
import os
import requests
import random
import string
from concurrent.futures import ThreadPoolExecutor, as_completed


def generate_random_name():
    # Generate 5 lowercase letters
    letters1 = ''.join(random.choices(string.ascii_lowercase, k=5))
    # Generate 1-3 digits
    numbers = ''.join(random.choices(string.digits, k=random.randint(1, 3)))
    # Generate 1-3 lowercase letters
    letters2 = ''.join(random.choices(string.ascii_lowercase, k=random.randint(1, 3)))
    # Combine into final name
    return letters1 + numbers + letters2


def fetch_email_data(name):
    try:
        res = requests.post(
            "https://<worker_domain>/admin/new_address",
            json={
                "enablePrefix": True,
                "name": name,
                "domain": "<email_domain>",
            },
            headers={
                'x-admin-auth': "<your_website_admin_password>",
                # "x-custom-auth": "<your_website_password>", # If private site password is enabled
                "Content-Type": "application/json"
            }
        )

        if res.status_code == 200:
            response_data = res.json()
            email = response_data.get("address", "no address")
            jwt = response_data.get("jwt", "no jwt")
            return f"{email}----{jwt}\n"
        else:
            print(f"Request failed, status code: {res.status_code}")
            return None
    except requests.RequestException as e:
        print(f"Request error: {e}")
        return None


def generate_and_save_emails(num_emails, output_file):
    def open_private(path, flags):
        return os.open(path, flags, 0o600)

    with ThreadPoolExecutor(max_workers=30) as executor, open(output_file, 'x', encoding='utf-8', opener=open_private) as file:
        futures = [executor.submit(fetch_email_data, generate_random_name()) for _ in range(num_emails)]

        for future in as_completed(futures):
            result = future.result()
            if result:
                file.write(result)


# Choose a new filename for each run. Existing files are left intact.
generate_and_save_emails(10, 'email.txt')

```
