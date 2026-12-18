# Cloudflare Worker {#cloudflare-worker-backend}

> [تحذير] الإشعار
> ولا يمكن الوصول إلى مجال `worker.dev` في الصين، يرجى استخدام نطاق العرف

## المشروع الأولي {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## Create KV Cache {#create-kv-cache}

> [!NOTE]
> إذا أردت أن تُمكّن من تسجيل المُستخدم وتحتاج إلى إرسال تحقق إلكتروني، عليك أن تُنشئ `KV` (كاشي)، يمكنك تجاوز هذه الخطوة إن لم تكن مطلوبة.
> إذا كنت بحاجة إلى Telegram Bot، كنت بحاجة إلى إنشاء مخبأ `KV`، يمكنك تخطي هذه الخطوة إذا لم تكن هناك حاجة إليها.

Create KV cache through command line, or create it in the Cloudflare console, then copy the corresponding formation to the `wrangler.toml` file.

```bash
wrangler kv namespace create DEV --binding KV
```

## Modify `wrangler.toml` Configuration File {#modify-wrangler-toml-configuration-file}

> [!NOTE] ملاحظة
> لمزيد من التكوينات المتغيرة، يرجى التحقق [Worker الوثائق المتغيرة](/ar/guide/worker-vars)

قبل النشر، عدّل `wrangler.toml`. في القسم `[[d1_databases]]`، أبقِ `binding = "DB"` وأدخل اسم ومعرّف قاعدة D1 التي أنشأتها. اضبط `DOMAINS` واستبدل قيمة `JWT_SECRET` النموذجية بقيمة عشوائية، مثل الناتج من `openssl rand -hex 32`. إذا فعّلت `ADMIN_PASSWORDS` أو `PASSWORDS`، فاختر كلمات مرور خاصة بك. اضبط `DEFAULT_DOMAINS` على النطاقات الافتراضية من `DOMAINS`، أو استخدم `[]` لإتاحة جميع النطاقات في `DOMAINS`.

```toml
name = "cloudflare_temp_email"
main = "src/worker.ts"
compatibility_date = "2024-09-23"
compatibility_flags = [ "nodejs_compat" ]

# If you want to use a custom domain, you need to add routes configuration
# Replace pattern with your own domain, which must already be added to your Cloudflare account
# Once configured, the Worker will serve via this custom domain instead of the default *.workers.dev domain
# routes = [
#  { pattern = "temp-email-api.xxxxx.xyz", custom_domain = true },
# ]

# If you want to deploy a worker with frontend assets, you need to add assets configuration
# [assets]
# directory = "../frontend/dist/"
# binding = "ASSETS"
# run_worker_first = true

# If you want to use scheduled tasks to clean up emails, uncomment the following and modify the cron expression
# [triggers]
# crons = [ "0 0 * * *" ]

# Send emails through Cloudflare
# send_email = [
#    { name = "SEND_MAIL" },
# ]

[vars]
# Email name prefix, can be configured as an empty string or not configured if no prefix is needed
PREFIX = "tmp"
# All domains used for temporary email, supports multiple domains
DOMAINS = ["xxx.xxx1" , "xxx.xxx2"]
# Secret key for signing JWTs used in login and authentication
# Use a random string, e.g. generated via: openssl rand -hex 32
JWT_SECRET = "xxx"

# Admin console password, if not configured, console access is not allowed
# ADMIN_PASSWORDS = ["123", "456"]
# Admin API IP whitelist; applies to admin-password and Admin user-token access
# ADMIN_API_IP_WHITELIST = ["203.0.113.10"]

# Whether to allow users to create emails, not allowed if not configured
ENABLE_USER_CREATE_EMAIL = true
# Allow users to delete emails, not allowed if not configured
ENABLE_USER_DELETE_EMAIL = true

# D1 database name and ID can be viewed in the Cloudflare console
[[d1_databases]]
binding = "DB"
database_name = "xxx" # D1 database name
database_id = "xxx" # D1 database ID

# KV config for user registration email verification, can be skipped if user registration is not enabled or registration verification is not enabled
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"

# حد الطلبات لكل عنوان IP عند إنشاء صناديق البريد وتسجيل الدخول بكلمة مرور وغيرها من العمليات
# [[unsafe.bindings]]
# name = "RATE_LIMITER"
# type = "ratelimit"
# namespace_id = "1001"
# # 10 requests per minute
# simple = { limit = 10, period = 60 }

# Bind other workers to process emails, for example, using auth-inbox AI capabilities to parse verification codes or activation links
# [[services]]
# binding = "AUTH_INBOX"
# service = "auth-inbox"
```

> [!NOTE]
> لإبقاء كلمات السر خارج `wrangler.toml`, `ADMIN_PASSWORDS` و `PASSWORDS` يمكن أيضاً أن تكون أسراراً، السر دائماً خيط، لذا أدخل القائمة كـ JSON صفيفة، مثل. `["my-password"]`-الخلية `my-password` لا يُمكن أن يُطلق: `PASSWORDS` العائدات `500 / Invalid PASSWORDS configuration` بدلاً من عدم حماية كلمة السر؛ JSON الفشل في التقطيع `ADMIN_PASSWORDS` يمنع دخول كلمة رمزية
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Deploy Worker with Frontend (Optional) {#deploy-worker-with-frontend-optional}

> [!NOTE]
> إذا كنت لا تحتاج إلى [عامل ذو واجهة]يمكنك تجاوز هذه الخطوة
> يرجى الرجوع إلى وثائق النشر الأمامي في وقت لاحق من أجل الواجهة المستقلة ونشر النسخ الاحتياطي.

ضمان بناء الأصول الأمامية إلى دليل `frontend/dist`.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

تضاف التشكيلة التالية إلى ملف `wrangler.toml` في دليل `worker`.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Telegram Bot Configur {#telegram-bot-configuration}

> [!NOTE]
> إذا لم تكن بحاجة Telegram Botيمكنك تجاوز هذه الخطوة

رجاءً إخلقْ a Telegram Bot أولا، ثم الحصول على `token`وننفذ الأوامر التالية لإضافة `token` نخب الأسرار

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## النشر {#deploy}

أول عملية نشر ستدفعك إلى إنشاء مشروع `production` إدخل `production`.

```bash
pnpm run deploy
cd ..
```

بعد النشر الناجح، يمكنك رؤية `worker` `url` في الطرق، والكونول سوف يُخرج أيضاً `worker` `url`.

![عامل عامل](/readme_assets/worker.png)

> [!NOTE]
> افتح الباب `worker` `url`إذا كانت تظهر `OK`النشر ناجح
>
> افتح الباب `/health_check`إذا كانت تظهر `OK`النشر ناجح
