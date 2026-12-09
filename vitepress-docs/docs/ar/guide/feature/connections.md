# الروابط والتكاملات {#connections-and-integrations}

## رشحات ورسالة {#webhooks-and-message-filters}

- افتح الباب **صندوق البريد Webhook الترتيبات**.
- اختر مسبقاً أو تحديد وجهة، وطريقة HTTP ونماذج الجسم.
- استخدام البصر أو JSON تصفية تطابق رسائل مختارة، تحقق من التصفية ضد رسالة، ثم اختبار الإخطار قبل الادخار.
- ويمكن لمديري البرنامج أيضا تشكيل موقع عالمي على الشبكة العالمية أو قائمة تسمح بالعنوان.

[الميدان والمشغلون والنماذج](./webhook)

[![Webhook محرر مع المفترسات ومرشح بصري](/screenshots/webhook-en.webp)](/screenshots/webhook-en.webp)

## Telegram {#telegram}

- In **Admin  ⁇ Telegram Bot**اربطي مظهرك وضبطي أهداف الإخطار
- يمكن للمستعملين أن يربطوا صندوق بريد، ويقرأوا رسائل واردة في Telegram ويفتحوا جهاز التصاميم المصغرة عند تشكيلها.

[تشكيلة القوارب والقيادات وطلبات مصغرة](./telegram)

[![Telegram بضائع الاتصال والإخطار](/screenshots/telegram-en.webp)](/screenshots/telegram-en.webp)

## عملاء البريد، وكلاء شركة API و AI {#mail-clients-the-api-and-ai-agents}

| Connection | كيف تستخدمه |
| --- | --- |
| SMTP and IMAP | نشر العميل، وضبط مضيفه، وموانئه، و TLS، ثم إضافة صندوق البريد إلى موكلك البريدي. SMTP ترسل رسائل IMAP يقرأها. [تركيبة Proxy](./config-smtp-proxy) |
| Mailbox API | [إنشاء عنوان](./new-address-api)استخدموا إبداعها [يستعاض عن عبارة &quot; البريد &quot; بعبارة &quot; البريد الإلكتروني &quot; .](./mail-api) أو [إرسال البريد](./send-mail-api)ثم [إزالة العنوان](./delete-address) عندما تنتهي |
| AI agent | In **Mailbox Settings**افتحي لوح وثائق التفويض API القاعدة URL والبريد الخلاقة إلى المهارة المجمعة لقراءة الرسائل المقطعة أو إرسال رد. [الوكيل المجهز](./agent-email) |

وتُعرض تعليمات وكيلة الاستخبارات في نظام تسجيل المكالمات الهاتفية عند تقديم وثائق التفويض `ENABLE_AGENT_EMAIL_INFO` مُتاح.

[![عميل في شركة AI مع عينة من صندوق البريد الخلاقة](/screenshots/agent-en.webp)](/screenshots/agent-en.webp)

![IMAP و SMTP حسابات في زبون بريدي](/feature/imap.png)

## الرسوب والفرز والتمديد {#routing-parsing-and-extensions}

- أستعدوا [Cloudflare Email Routing](../email-routing) لتسليم رسائل واردة إلى Worker:: يمكن للمشغلين أن يوفّروا موقعاً عالمياً للإحالة أو قواعد مطابقة للمجال، ومرسلاً ومتلقياً في هذا المجال [Worker البيئات](../worker-vars).
- The Rust/WASM عمليات حفظ السلام MIME رسائل وملحقات، بالنسبة للتكاملات التي تحتاج إلى صالون منفصلين، تتبع [البريد Worker المجموعة](./mail_parser_wasm_worker).
- إضافة Worker يمكن تجهيز الرسائل من خلال خدمة RPC الملزمة بعد خطوة ويب هوك. [Worker التمديد](./another-worker-enhanced)
- وتشمل مواقع النشر الأمامية خيارات &quot; غوغل آدز &quot; وخيارات التحليل. [Google Ads setup](./google-ads) · [المتغيرات الأمامية](../frontend-vars)

[![القواعد الصاعدة للمجالات والمرسلين والمتلقين](/screenshots/forwarding-en.webp)](/screenshots/forwarding-en.webp)
