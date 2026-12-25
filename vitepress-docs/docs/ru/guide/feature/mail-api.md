# Почта API {#mail-api}

## Пароль почтового ящика JWT Проверка и продление {#mailbox-password-jwt-validation-and-renewal}

API Mailbox принимают унаследованные учетные данные почтового ящика и сессии паролей, содержащие `type: "address_password_login"`, `address`, `address_id`, `iat`и `exp`Бэкэнд проверяет подписи и личность почтового ящика, и требует, чтобы сеансы пароля были не истекшими, выданными не позднее текущего времени и действительными не более 30 дней.

- API-интерфейсы Mailbox сохраняют `Authorization: Bearer <jwt>` без миграции в базу данных.
- `GET /api/settings` возвращение `address`, `new_address_token`и булевой `enableMailProcessing`, который указывает, может ли почтовый ящик использовать службу искусственного интеллекта сайта. Действительный пароль-сеанс JWT с оставшимся менее семи дней получает новый 30-дневный токен; в противном случае `new_address_token` это `null`Удостоверения о наследстве не продлеваются, и просроченные сессии должны войти снова.
- `GET /api/send_balance` возвращает `address`, `send_balance`. Необязательные поля (`send_access_status`, `can_claim_send_balance`).
- Клиенты должны заменять свой текущий токен только тогда, когда `new_address_token` не является нулевым; когда это `null`, продолжайте использовать текущий токен.

Веб-клиент обновляет только активный JWT из одного успешного отклика настроек. Локальный кэш сохраняет строки токенов и существующее в нем приложение и связывает поведение, не заменяя и не раздувая исторические токены. Переключение на просроченный кэшированный сеанс требует повторного входа в систему. Декодирование JWT предназначено только для почтового ящика, метода входа и вывода токенов; авторизация остается на бэкэнде.

С обоими `ENABLE_ADDRESS_PASSWORD=true` и `ADDRESS_PASSWORD_LOGIN_ONLY=true`Логин пароля, создание почтового ящика и авторизованный пользователь, администратор и Telegram проблема доступа 30-дневная сессия пароля JWT для почтового ящика API доступ и обновление через настройки ниже семи дней. `ENABLE_ADDRESS_PASSWORD=false`Логин пароля возвращает 403. С включенными паролями почтового ящика и `ADDRESS_PASSWORD_LOGIN_ONLY=false`, логин пароля выпускает унаследованные учетные данные. Создание и другие авторизованные точки входа выдают унаследованные учетные данные всякий раз, когда режим только пароля неэффективен. Ранее выпущенные действительные сессии остаются пригодными для использования и возобновляемыми. Удостоверения наследства, ссылки на учетные данные и прямые API Доступ остается совместимым. API Клиенты должны заменить свой текущий токен только тогда, когда `new_address_token` Изменение пароля почтового ящика не отменяет выпущенные JWT. Сессия, возобновленная до истечения срока действия, не имеет фиксированной даты окончания.

UI сохраняет доступ к сессионному токену и показывает время истечения срока действия токена. Срок действия автоматических ссылок и QR-кодов с использованием этого токена истекает одновременно. Режим только для паролей скрывает устаревшее содержимое учетных данных, детали соединения и опции переключения устаревшего почтового ящика. Таблица управления сохраняет устаревшие записи кэша для ручного удаления и скрывает их действие переключателя. Селектор по-прежнему показывает известный текущий почтовый ящик. Отключение переключателя восстанавливает устаревшее переключение кэша.

Telegram сохраняет свои отдельные постоянные внутренние токены связывания. Исчерпание игнорируется только для сохраненных исторических связываний, прочитанных после аутентификации Telegram, при этом подпись и идентификатор почтового ящика все еще проверяются. Новые связывания требуют обычной аутентификации почтового ящика.

## Просмотр электронной почты по почте API {#viewing-emails-via-mail-api}

Это пример `python`, использующий библиотеку `requests` для просмотра электронных писем.

```python
import requests

limit = 10
offset = 0
res = requests.get(
    f"https://<your-worker-address>/api/mails?limit={limit}&offset={offset}",
    headers={
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)
```

**Замечание**: `/api/mails` возвращает исходные данные RFC822 по дизайну (например, `source`/`raw`), и это не гарантирует парсированные поля, такие как `subject`, `text`или `html`Проанализировать исходный источник на стороне клиента (например, с помощью `mail-parser-wasm` или `postal-mime`) если вам требуется читабельный контент сообщения.

Для периодического опроса используйте `GET /api/mails?limit=20&offset=0&pagination=simple`. В `results` возвращается не более `limit` писем без подсчёта общего количества, а `hasMore` указывает, есть ли следующая страница. Чтобы получить обычное поле `count`, опустите параметр `pagination`.

По умолчанию списки содержат входящие письма. Для просмотра спама выполните `GET /api/mails?limit=20&offset=0&folder=junk`. Параметр `folder=junk` также поддерживают `/api/parsed_mails`, `/user_api/mails`, `/admin/mails` и `/admin/mails_unknow`. Права на просмотр и удаление не меняются. После миграции поле `is_junk` имеет значение `1` для спама и `0` для входящих писем.

[Навигация по страницам веб-почты](./mailbox#appearance-and-reading-layout)

## Обобщать или переводить электронную почту {#summarize-or-translate-an-email}

Отправить почтовый ящик JWT С любым запросом ниже.Проверить `enableMailProcessing` в `GET /api/settings` Для доступности и `enableMailProcessingReadFromServer` Для исходного режима. По умолчанию отправить JSON `{ "subject": "...", "text": "..." }`; Worker Проверяет право собственности на почту без чтения или разбора оригинала.

- `POST /api/mails/:mail_id/summarize` возвращает `{ "text": "..." }`.
- `POST /api/mails/:mail_id/translate` возвращает `{ "subject": "...", "text": "..." }`. Необязательный параметр `targetLanguage` принимает `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Если он не указан, используется `x-lang`.

Для HTML перевод в клиентском режиме, отправка `html` вместо того, чтобы `text`Когда чтение сервера включено, отправьте `{}` Для резюме или `{ "format": "html" }` Перевод (использование) `"text"` переводить только часть текста в чистом виде. Worker читает сохраненную электронную почту и игнорирует предоставленную клиентом тему и тело. `html` или `text` Поле: An HTML Запрос возвращается к `text` Если сохраненная электронная почта не HTML Браузер применяет свои обычные фильтры безопасности электронной почты, не сравнивая макет или ссылки с оригиналом. **Показать оригинал** Чтобы поменяться.

Результаты не кэшируются и не сохраняются. [Настройка сервиса AI](./ai-extract#mail-processing).

Резюме и переводы имеют общий выходной лимит в 8192 токена. Запросы браузера и запросы Worker на внешние модели имеют 120-секундный тайм-аут. Предел ввода неизменен.

## Административная почта API {#admin-mail-api}

Поддержка фильтра `address`

```python
import requests

url = "https://<your-worker-address>/admin/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**Замечание**: `/admin/mails` Следуют той же схеме, что и `/api/mails`Возвращает хранимое сырое MIME Если вам нужен читаемый предмет / тело, разберите необработанный контент на стороне клиента.

**Замечание**Фильтрация ключевых слов была удалена из бэкэнда APIЕсли вам нужно фильтровать электронные письма по содержанию, пожалуйста, используйте входной фильтр интерфейса, который фильтрует отображаемую в настоящее время страницу.

## Почтовый индекс API {#mail-read-status-api}

Включите `ENABLE_MAIL_READ_STATUS` и обновите базу данных. Историческая почта имеет `is_unread = NULL` и рассматривается как читаемая; новая почта имеет `is_unread = 1`. Открытие непрочитанной почты из списка веб-почты отмечает ее как прочитанную, а ее вид детали может переключать состояние вручную. Обновление страницы не помечает ее как прочитанную:

- `PATCH /api/mails/:id/read`: установите одну почту, принадлежащую текущему адресу; используйте `{ "isUnread": true }` для непрочитанного или `{ "isUnread": false }` для чтения

## Административный администратор Get Mail API {#admin-get-mail-api}

Принесите одну почту по почтовому идентификатору без почтового ящика JWT. Аутентифицируйте с `x-admin-auth`.
Ответ соответствует одной записи из `/admin/mails`. Если письмо было сжато gzip, Worker распаковывает его в текстовое поле `raw`; поле `raw_blob` не возвращается.

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers)

print(response.json())
```

## Admin Удалить почту API {#admin-delete-mail-api}

Удалить одно письмо по почте ID.

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Удалить адрес API {#admin-delete-address-api}

Удалить адрес электронной почты по идентификатору адреса (также удаляет связанные письма, разрешения отправителя и пользовательские привязки).

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/delete_address/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Скриншоты из игры Clear Inbox API {#admin-clear-inbox-api}

Очищает входящие письма по идентификатору адреса. Письма в папке «Спам» сохраняются.

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_inbox/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Clear Sent Items API (недоступная ссылка) {#admin-clear-sent-items-api}

Очистите все отправленные письма для адреса по идентификатору адреса.

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_sent_items/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Пользователь API {#user-mail-api}

::: warning Примечание: Пользователь JWT vs. Адрес JWT
Эти конечные точки используют **Пользователь JWT** (получено через `/user_api/login` После регистрации, с `x-user-token` Для связывания адреса также требуется адрес JWT по той же просьбе.

**Не путайте с адресом JWT**:
- JWT использует `Authorization: Bearer <jwt>` для доступа к конечным точкам `/api/*`
- Пользователь JWT использует `x-user-token: <jwt>` для доступа к конечным точкам `/user_api/*`
:::

### Привяжите адрес электронной почты к учетной записи пользователя {#bind-an-email-address-to-a-user-account}

Обязательство связывает существующий почтовый ящик с учетной записью пользователя, зарегистрированной в настоящее время, чтобы ею можно было управлять в центре пользователя. Telegram Связывание, см. [Telegram Bot](./telegram.md#per-user-mail-push).

`POST /user_api/bind_address` требует обе учетные данные:

| Заголовок | ценность |
| --- | --- |
| `x-user-token` | Пользователь текущего счета JWT из поля `jwt`, возвращенного `POST /user_api/login` |
| `Authorization` | `Bearer <Address-JWT>`Используя `jwt` Вернувшись, [Создание почтового ящика](./new-address-api.md) или адрес JWT полученный после входа в почтовый ящик |

Идентификаторы пользователей и почтовых ящиков поступают из этих двух JWT; `user_id`, `address_id` и адреса электронной почты не могут быть предоставлены через тело запроса. Включите `x-custom-auth`, если сайт требует пароль доступа.

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/bind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"success": True}
```

Успех возвращает `{"success": true}`; привязка одного и того же адреса к одному и тому же пользователю также увенчается успехом.Адрес, уже связанный с другим пользователем или пользователем, достигшим предела своего адреса, приводит к 400.

### Связанный адрес List {#bound-address-list}

`GET /user_api/bind_address` использует серверную пагинацию и принимает эти параметры запроса:

Запросы без параметров пагинации возвращают первую страницу по умолчанию.Прием всех связанных адресов в одном запросе не поддерживается.

| Параметр | по умолчанию | Описание |
| --- | --- | --- |
| `limit` | `20` | Размер страницы от 1 до 100 |
| `offset` | `0` | Смещение аббревиатуры |
| `query` | пустой | Дополнительный фильтр ключевых слов адреса электронной почты для связанных адресов текущего пользователя; не более 100 символов, без `%` или `_` (недействительные запросы возвращают 400) |

Массив `results` содержит только текущую страницу. Отфильтрованное общее количество запрашивается только при `offset=0`; более поздние страницы возвращают `count: 0`, поэтому клиенты должны сохранить общее количество с первой страницы.

```python
import requests

url = "https://<your-worker-address>/user_api/bind_address"
headers = {
    "x-user-token": "<your-user-JWT-token>",
    # "x-custom-auth": "<your-site-password>",  # Only for password-protected sites.
}
querystring = {
    "limit": "20",
    "offset": "0",
}
response = requests.get(url, headers=headers, params=querystring)
print(response.json())
```

### Получите адрес JWT для почтового ящика {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id` использует Пользователя JWT и возвращает только учетные данные для почтовых ящиков, привязанных к текущему пользователю. `address_id` из `results[].id` в перечне адресов, указанных выше. `jwt` как `Authorization: Bearer <jwt>` для `/api/*` конечные точки почтового ящика.

```python
import requests

address_id = 1
response = requests.get(
    f"https://<your-worker-address>/user_api/bind_address_jwt/{address_id}",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"jwt": "..."}
```

### Разблокировать адрес электронной почты {#unbind-an-email-address}

`POST /user_api/unbind_address` использует пользователя JWT с телом `{"address_id": 1}` и возвращает `{"success": true}` на успех. Он удаляет только текущую ассоциацию пользователя с почтовым ящиком, не удаляя почтовый ящик или его сообщения или отменяя выданный адрес JWTs. Сохраните учетные данные почтового ящика перед тем, как отменить обязательство, чтобы сохранить доступ или снова связать его позже.

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/unbind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
    json={"address_id": 1},
)
print(response.json())  # {"success": True}
```

### Пользователь Mail List {#user-mail-list}

Поддержка фильтра `address`

```python
import requests

url = "https://<your-worker-address>/user_api/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**Замечание**: `/user_api/mails` также возвращает исходный контент RFC822 из хранилища; разберите его в своем клиенте для извлечения `subject`, `text`и `html`.

**Замечание**Фильтрация ключевых слов была удалена из бэкэнда APIЕсли вам нужно фильтровать электронные письма по содержанию, пожалуйста, используйте входной фильтр интерфейса, который фильтрует отображаемую в настоящее время страницу.

## Получите токен с адресом почтового ящика и паролем {#get-a-token-with-a-mailbox-address-and-password}

С `ENABLE_ADDRESS_PASSWORD=true` отправьте `POST /api/address_login` в Worker. Для этого вам не нужен существующий JWT.

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

Используйте полный адрес почтового ящика как `email`Хеште пароль UTF-8 один раз с помощью SHA-256 и отправьте 64-символьный шестнадцатеричный результат `password`, а не пароль под простым текстом или хэш хэша. Turnstile Позволяет, также посылает `cf_token` в JSON Если пароль частного сайта настроен, включите `x-custom-auth` Заголовок.

Успешный ответ содержит `{ "jwt": "...", "address": "mailbox@example.com" }`Отправьте возвращенных `jwt` в `Authorization: Bearer <jwt>` Заголовок в последующем почтовом ящике API запросов, таких как `GET /api/settings`Защита хэша пароля и JWT Как бы вы хотели пароль.

С `ADDRESS_PASSWORD_LOGIN_ONLY=true` токен действителен в течение 30 дней с момента выдачи, а не 30 дней бездействия.В противном случае логин пароля возвращает унаследованный учетный данные без фиксированного 30-дневного истечения.
