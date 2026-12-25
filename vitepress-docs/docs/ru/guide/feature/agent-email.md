# Почтовый ящик AI Agent {#ai-agent-mailbox-usage}

Для агентов ИИ, таких как OpenClaw / Codex / Cursor: потребляйте временный почтовый ящик непосредственно с помощью предоставленного пользователем `Address JWT + API base URL` — перечислите почтовый ящик, возьмите одну почту, извлеките коды проверки / магические ссылки.

## Предпосылки {#prerequisites}

Сначала пользователь должен открыть интерфейс (например). `https://mail.example.com`) в браузере и **Создать или войти в почтовый ящик**Этот шаг может потребовать прохождения Turnstile CAPTCHA, который агенты не могут выполнить автоматически.

После создания или ввода в эксплуатацию, **Адрес JWT** отображается в интерфейсе интерфейса и может быть скопирован непосредственно. Пользователь предоставляет агенту:

1. **Адрес JWT** - копия с интерфейса frontend
2. **API Базовый URL** - Используйте Worker URL для отдельных развертываний или frontend-источника, когда он прокси API просьбы.
3. *(необязательно)* **Пароль сайта** - только в том случае, если развертывание `x-custom-auth`

### Устойчивость к проверке {#credential-persistence}

Чтобы избежать ввода учетных данных каждый раз, агент сохраняет их в `~/.cf-temp-mail/credentials.json`:

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

При первом запуске агент читает сохранённые учётные данные или запрашивает их у пользователя. Перед другими запросами проверьте JWT адреса через `GET /api/settings`.

Когда `GET /api/settings` возвращает ненулевой `new_address_token`, замените сохраненный адрес JWT.

## Почему `parsed_mail` API {#why-parsed-mail-api}

По замыслу, `/api/mails` и `/api/mail/:id` Возврат RFC822 в сыром виде`raw` Поле), поэтому агент должен отправить MIME парсер для получения `subject` / `text` / `html`.

Чтобы агенты могли потреблять почтовый ящик напрямую, добавляет проект. **спаренный сервером** Конечные точки только для чтения, которые повторно используют те же `postal-mime` Логика, используемая фронтендом:

| Задание                    | метод | Путь                                 | Возвращение                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| Адресная информация            | GET    | `/api/settings`                      | `{ address }`               |
| Лимит отправки | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| Список парсированных писем       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| Получить одно парсовое письмо     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` должен быть от 1 до 100. Иные значения дают `400`. `offset` отсчитывается с нуля. `count` содержит общее число писем только при `offset=0`; на следующих страницах это `0`.

Форма `parsedMail`:

```json
{
  "id": 42,
  "message_id": "<...>",
  "source": "noreply@foo.com",
  "address": "abc@yourdomain.com",
  "created_at": "2026-04-21 10:00:00",
  "sender":  "Foo <noreply@foo.com>",
  "subject": "Your code is 123456",
  "text":    "Your code is 123456\n",
  "html":    "<p>Your code is <b>123456</b></p>",
  "attachments": [
    { "filename": "a.pdf", "mimeType": "application/pdf", "disposition": "attachment", "size": 12345 }
  ]
}
```

**Бинарный контент не включен** в `parsed_*` Ответы - только метаданные. Если вам нужны байты, вернитесь к `/api/mail/:id` Выберите исходный материал самостоятельно.

## Необходимые заголовки {#required-headers}

- `Authorization: Bearer <JWT>` — требуется для каждого запроса `/api/*`
- `x-custom-auth: <SITE_PASSWORD>` — только тогда, когда на сайте включен приватный пароль
- `x-lang` — Необязательный язык сообщений об ошибках. Поддерживаемые коды: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning Не путайте адрес JWT с пользователем JWT
Адрес JWT входит в `Authorization: Bearer`Пользователь JWT входит в `x-user-token`Смешивание их возвращается `401 InvalidAddressCredentialMsg`.
:::

## Примеры {#examples}

### 1. Дым-тест JWT {#_1-smoke-test-the-jwt}

Передайте дополнительный пароль сайта примерам через переменную среды `SITE_PASSWORD`.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

Если ответ `401` содержит ошибку пароля сайта в JSON, проверьте `x-custom-auth`. В остальных случаях проверьте JWT адреса и `BASE` и запросите новый JWT, если прежний истёк.

### 2. Перечислить почтовый ящик (приготовлено) {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. Отправить почту {#_3-send-mail}

Требование `send_balance > 0` (проверить через `/api/send_balance`Развертывание должно иметь сконфигурированный метод отправки (см.Resend / SMTP / Cloudflare Email Routing связывающий.

| Задание                    | метод | Путь                            | Тело / Возвращение                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| Запросить отправку доступа     | ПОСТ   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| Отправить почту               | ПОСТ   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| Отправлен список (Sendbox)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| Исключить отправленный пункт        | Удалить | `/api/sendbox/:id`              | `{ success: true }`                        |

`sendMailBody`:

```json
{
  "from_name": "My Name",
  "to_mail": "recipient@example.com",
  "to_name": "Recipient",
  "subject": "Hello",
  "content": "<p>Hi</p>",
  "is_html": true
}
```

`from_name` и `to_name` являются необязательными (пустая строка в порядке). `is_html: false` отправляет простой текст.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## Fallback: местный анализ исходного сырья {#fallback-local-parse-of-raw-source}

Если `/api/parsed_mails` / `/api/parsed_mail/:id` возвращение `404` (старое развертывание) или ошибка разбора, возврат к `/api/mails` / `/api/mail/:id` RFC822 `raw`и **Проанализируйте локально с той же стратегией, что и фронтенд.**: `mail-parser-wasm` Сначала, `postal-mime` в качестве запасного варианта (ссылка на осуществление: `frontend/src/utils/email-parser.ts`).

```bash
npm i mail-parser-wasm postal-mime
```

```js
async function parseRaw(raw) {
    try {
        const { parse_message } = await import('mail-parser-wasm');
        const m = parse_message(raw);
        if (m?.subject && (m?.body_html || m?.text)) {
            return {
                sender: m.sender || '',
                subject: m.subject || '',
                text: m.text || '',
                html: m.body_html || '',
                attachments: (m.attachments || []).map(a => ({
                    filename: a.filename || a.content_id || '',
                    mimeType: a.content_type || '',
                    size: a.content?.length ?? 0,
                })),
            };
        }
    } catch { /* fall through */ }
    const PostalMime = (await import('postal-mime')).default;
    const p = await PostalMime.parse(raw);
    const sender = p.from?.name && p.from?.address
        ? `${p.from.name} <${p.from.address}>`
        : (p.from?.address || '');
    return {
        sender,
        subject: p.subject || '',
        text: p.text || '',
        html: p.html || '',
        attachments: (p.attachments || []).map(a => ({
            filename: a.filename || a.contentId || '',
            mimeType: a.mimeType || '',
            size: a.content?.byteLength ?? 0,
        })),
    };
}

// Set MAIL_API_BASE, ADDRESS_JWT and MAIL_ID in the Node.js process environment.
// Set SITE_PASSWORD only if the site requires a password.
const { MAIL_API_BASE, ADDRESS_JWT, MAIL_ID, SITE_PASSWORD } = process.env;
if (!MAIL_API_BASE || !ADDRESS_JWT || !MAIL_ID || !/^[1-9]\d*$/.test(MAIL_ID)) {
    throw new Error("Set MAIL_API_BASE, ADDRESS_JWT and a positive MAIL_ID");
}

const base = MAIL_API_BASE.replace(/\/+$/, "");
const response = await fetch(`${base}/api/mail/${MAIL_ID}`, {
    headers: {
        Authorization: `Bearer ${ADDRESS_JWT}`,
        ...(SITE_PASSWORD ? { "x-custom-auth": SITE_PASSWORD } : {}),
    },
});
if (!response.ok) throw new Error(`Mail request failed: ${response.status}`);
const row = await response.json();
if (!row) throw new Error(`Mail ${MAIL_ID} not found`);
const parsed = await parseRaw(row.raw);
```

Для байтов вложения прочитайте исходный результат `PostalMime.parse(raw)`. Помощник `parseRaw` выше возвращает только метаданные.

## Дисциплина голосования {#polling-discipline}

- Начало в 3s, экспоненциальный обратный ход ограничен в 10s
- Обработка по почте `id`
- Никогда не проводи опрос быстрее одного раза в секунду
- Уважение `429` — сон и повторный просмотр

## Навыки `cf-temp-mail-agent-mail` {#cf-temp-mail-agent-mail-skill}

Репо отправляет агентское мастерство в `skills/cf-temp-mail-agent-mail/`, которое обертывает поток выше. Работает с кодом Клода / Курсор / Кодекс / OpenClaw и другими агентами.

Выберите любой метод установки:

```bash
# Option 1: npx skills (recommended, auto-detects multiple agents)
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail
# Add -g to install globally
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail -g

# Option 2: npx degit to copy into your agent's skills folder
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
mkdir -p "$SKILL_INSTALL_DIR"
npx degit "dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail#main" "$SKILL_INSTALL_DIR/cf-temp-mail-agent-mail"

# Option 3: clone and copy
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
SKILL_SOURCE_DIR=$(mktemp -d)
git clone --depth 1 https://github.com/dreamhunter2333/cloudflare_temp_email.git "$SKILL_SOURCE_DIR"
mkdir -p "$SKILL_INSTALL_DIR"
cp -R "$SKILL_SOURCE_DIR/skills/cf-temp-mail-agent-mail" "$SKILL_INSTALL_DIR/"
```

Видишь? [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) Для деталей.

## Распространенные ошибки {#common-errors}

- `401 InvalidAddressCredentialMsg` — JWT неправильный / просроченный / отправленный через неправильный заголовок. Спросите пользователя о новом JWT.
- `401 CustomAuthPasswordMsg` — сайт требует `x-custom-auth`; прикрепите `SITE_PASSWORD`.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` должен быть 1..100, `offset ≥ 0`.
- `429` — ограниченная скорость; откажитесь и повторите попытку.
