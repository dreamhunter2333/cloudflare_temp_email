# AI وكيل البريد بوكس Usage {#ai-agent-mailbox-usage}

وبالنسبة إلى وكلاء منظمة العفو الدولية مثل &quot; OpenClaw / Codex / Cursor &quot; : يستهلكون صندوق بريد مؤقت يستخدم مباشرة جهاز &quot; `Address JWT + API base URL` &quot; المزود بمستعملين - ويضعون في القائمة صندوق البريد، ويجلبون بريداً واحداً، ويستخرجون رموز التحقق/وصلات سحرية.

## الشروط المسبقة {#prerequisites}

يجب أن يفتح المستعمل الجبهة أولاً (مثلاً) `https://mail.example.com`"في مهرّب و" **إنشاء أو تسجيل عنوان صندوق بريد**قد تتطلب هذه الخطوة مروراً Turnstile CAPTCHA that agents cannot complete automatically.

بعد إنشاء صندوق البريد أو تسجيل الدخول إليه، يظهر **JWT الخاص بالعنوان** في الواجهة ويمكن نسخه منها مباشرةً. يزوّد المستخدم الوكيل بالقيم التالية:

1. **العنوان JWT** - نسخة من الجبهة UI
2. **API القاعدة URL** - استخدام Worker URL for separate deployments, or the frontend origin when it proxies API الطلبات.
3. *(اختياري)* **كلمة السر في الموقع** - فقط إذا مكنت النشر `x-custom-auth`

### الثبات الإبداعي {#credential-persistence}

لتجنب دخول وثائق التفويض في كل مرة، ينقذها العميل إلى `~/.cf-temp-mail/credentials.json`:

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

وعند الاستخدام الأول، يقرأ الوكيل الملف إذا كان موجوداً، ويسأل المستخدم ويحتفظ به للمرة القادمة، وقبل كل طلب، يصادق على الرقم JWT عن طريق `GET /api/settings` - إذا عاد إلى `401`، يبلغ الوكيل المستخدم بأن الـ JWT قد انتهت صلاحيتها، ويطالب بواحدة جديدة، ويستكمل الملف.

عندما يعيد `GET /api/settings` قيمة غير `null` في `new_address_token`، استبدل JWT العنوان المحفوظ بها. إذا كانت القيمة `null`، فاحتفظ بالرمز الحالي.

## لماذا `parsed_mail` API {#why-parsed-mail-api}

بالتصميم `/api/mails` و `/api/mail/:id` عائد خام RFC822`raw` الحقل، لذلك يجب أن يشحن العميل MIME الحصول على صالون `subject` / `text` / `html`.

لكي يستهلك العملاء صندوق البريد مباشرة، يضيف المشروع **خادم مجهز** نقاط النهاية التي تعيد استخدام نفس الشيء `postal-mime` المنطق الذي استخدمته الجبهة:

| المهام                    | المنهجية | Path                                 | العودة                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| معلومات عن العنوان            | GET    | `/api/settings`                      | `{ address }`               |
| رصيد الإرسال | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| بالبريد المدرج في القائمة       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| أحضر بريداً واحداً     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` is clamped to `1..100`, `offset` is 0-based.

`parsedMail` shape:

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

**لم يدرج المحتوى الثنائي للملحق** في `parsed_*` استجابات - فقط بيانات مميتة - إذا كنت بحاجة إلى المنعطفات - `/api/mail/:id` و اقطعي المصدر الخام بنفسك

## عدد المتلقين المطلوبين {#required-headers}

- `Authorization: Bearer <JWT>` - مطلوبة في كل طلب من `/api/*`
- `x-custom-auth: <SITE_PASSWORD>` - فقط عندما يتيح الموقع كلمة السر الخاصة
- `x-lang` — اختياري لتحديد لغة رسائل الخطأ. الرموز المدعومة: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning لا تشوش العنوان JWT مع مستعمل JWT
العنوان JWT ادخل `Authorization: Bearer`مستعمل JWT ادخل `x-user-token`خلطهم بالعائدات `401 InvalidAddressCredentialMsg`.
:::

## أمثلة {#examples}

### 1. Smoke-test the JWT {#_1-smoke-test-the-jwt}

تمرير كلمة مرور موقعية اختيارية للأمثلة عبر متغير بيئة `SITE_PASSWORD`.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

وإذا عاد هذا الرقم إلى `401`، فإن JWT هو خطأ/انهاء / غير متطابق مع `BASE` - يطلب من المستخدم الحصول على وظيفة جديدة.

### 2 - إدراج الإطار (معدَّد) {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3 - إرسال البريد {#_3-send-mail}

الاحتياجات `send_balance > 0` (تحقق من خلال) `/api/send_balance`يجب أن يكون للنشر طريقة للإرسال مهيأة ()Resend / SMTP / Cloudflare Email Routing -ملزمة

| المهام                    | المنهجية | Path                            | الجسم/العائدات                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| طلب إرسال     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| إرسال البريد               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| القائمة المرسلة (الصندوق الخلفي)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| يحذف البند المرسل إليه        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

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

`from_name` and `to_name` are optional (empty string is fine). `is_html: false` sends plain text.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## التخلف: الطرود المحلية من المصدر الخام {#fallback-local-parse-of-raw-source}

إذا `/api/parsed_mails` / `/api/parsed_mail/:id` العائدات `404` أو خطأ في الطقوس، يعود إلى `/api/mails` / `/api/mail/:id` (RFC822 `raw`و **الطرود محلياً مع نفس الاستراتيجية مثل المقدمة**: `mail-parser-wasm` أولاً `postal-mime` كنتيجة للتراجع (المرجع التنفيذي: `frontend/src/utils/email-parser.js`).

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

يستعاض عن عبارة &quot; ملحقات &quot; بعبارة &quot; النتيجة الأصلية &quot; `PostalMime.parse(raw)` &quot; ، و &quot; مساعِد &quot; `parseRaw` &quot; فوق &quot; ، و &quot; Res metadata &quot; .

## الانضباط السياسي {#polling-discipline}

- ابدأ بفاصل 3 ثوانٍ، ثم زِد الفاصل بتراجع أُسّي حتى حد أقصى قدره 10 ثوانٍ.
- Dedupe by mail `id`
- لا يُستخف أبداً أسرع من مرة واحدة في الثانية
- احترام `429` - النوم وإعادة التجفيف

## `cf-temp-mail-agent-mail` Skill {#cf-temp-mail-agent-mail-skill}

ويركب مركز إعادة الشحن مهارة العميل في شركة `skills/cf-temp-mail-agent-mail/` التي تلف التدفق الوارد أعلاه، ويعمل مع كلود كود/كورس/رمز/مصرف مفتوح ووكلاء آخرين.

اختر أي طريقة تركيب:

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

انظر [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) للتفاصيل.

## الأخطاء المشتركة {#common-errors}

- `401 InvalidAddressCredentialMsg` — JWT wrong / expired/ sent via the wrong header. ask the user for a fresh JWT.
- `401 CustomAuthPasswordMsg` - site requires `x-custom-auth` ; attach `SITE_PASSWORD`.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` - `limit` must be 1.100, `offset ≥ 0`.
- `429` - rate limited; back off and retry.
