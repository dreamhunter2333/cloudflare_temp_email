# Deploy via GitHub Actions {#deploy-via-github-actions}

::: warning الإشعار
وفي الوقت الراهن، لا يقدم سوى الدعم إلى نشر Worker وP Pages.
إذا واجهت أي مشاكل، يرجى الإبلاغ عنها عبر `GitHub Issues`.

The `worker.dev` domain is inaccessible in China, please use a custom domain
:::

## خطوات النشر {#deployment-steps}

### إجراءات المستودعات الإلكترونية والتمكين {#fork-repository-and-enable-actions}

- Fork this repository on GitHub
- فتح صفحة المستودع `Actions`
- اعثر على `Deploy Backend` ونقر `enable workflow` لتمكين `workflow`
- إذا كنت بحاجة إلى واجهة منفصلة ونشر خلفي الذي يتحدث إلى Worker مباشرة، تجد `Deploy Frontend` ونقر `enable workflow` لتمكين `workflow`
- إذا كنت بحاجة إلى نشر الصفحات مع وظائف إرسال الطلبات الخلفية، تجد `Deploy Frontend with page function` ونقر `enable workflow` لتمكينه `workflow`

### أسرار الثقة {#configure-secrets}

ثمّ يَذْهبُ إلى صفحةِ المستودعِ `Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets`وتضيف ما يلي: `secrets`:

- `secrets`

   | الاسم                    | الوصف                                                                                                            |
   | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare هوية الحساب [الوثائق المرجعية](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Cloudflare API (توكين) [الوثائق المرجعية](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (اختياري) `Upstream Sync`استخدمي مقطعاً محبوباً ممتداً فقط إلى شوكتكِ `Contents: Read and write` و `Workflows: Read and write`; defaults to `GITHUB_TOKEN` عندما لا يستقر [تشكيلة التحديث الآلي](./auto-update.md) |

- Worker backend `secrets`

   | الاسم                           | الوصف                                                                                                                                    |
   | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | ملف التشكيلة الخلفية [انظر هنا](/ar/guide/cli/worker.html#modify-wrangler-toml-configuration-file)                                      |
   | `DEBUG_MODE`                   | (اختياري) ما إذا كان من أجل التمكين من وضع طريقة التطهير، التي تم تحديدها إلى `true` للتمكين من ذلك، فبحسب الافتراض، فإن سجلات نشر العمال لا تنتج إلى صفحة GitHub Actions، مما يتيح لها تحقيق ذلك. |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (اختياري) ما إذا كان ينبغي استخدامه WASM إلى البريد الإلكتروني المجهز `true` للتمكين، بالنسبة للملامح، يرجى الرجوع إلى [الثقة Worker to use WASM Email Parser](/ar/guide/feature/mail_parser_wasm_worker) |
   | `USE_WORKER_ASSETS`            | (Optional) Deploy Worker with frontend assets, set to `true` to enable                                                                         |

سير العمل الخلفي يمكّن `BACKEND_USE_MAIL_WASM_PARSER` و `USE_WORKER_ASSETS` كلما كان السر المقابل غير فارغ، لتعطيل الخيار أو إزالة سره أو تركه فارغاً.

- الصفحات المقدمة من `secrets`

   > [تحذير] الإشعار
   > إذا اخترت نشر Worker مع الأصول الأمامية، هذه `secrets` ليست مطلوبة

   | الاسم               | الوصف                                                                                                                                                                      |
   | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | ملف تشكيلة الجبهة الذي استخدمه `Deploy Frontend` سير العمل، عُلم المحتوى من `frontend/.env.example` وتعديله وفقاً [الخصومات](/ar/guide/frontend-vars) |
   | `FRONTEND_NAME`    | اسم المشروع الذي صنعته Cloudflare Pagesيمكن خلقه عن طريق [UI](https://temp-mail-docs.awsl.uk/en/guide/ui/pages.html) أو [خط القيادة](https://temp-mail-docs.awsl.uk/en/guide/cli/pages.html) |
   | `FRONTEND_BRANCH`  | يمكن ترك الفرع الخاص بنشر الصفحات غير مقيد وغير مقيد إلى `production`                                                                                      |
   | `PAGE_TOML`        | (اختياري) لا يستخدم إلا من قبل `Deploy Frontend with page function` طلب عند استخدام مهام الصفحات لتقديم الطلبات المساندة، يرجى نسخ محتوياتها. `pages/wrangler.toml` وتعديل `service` هذا التدفق يبني واجهة في الصفحة ويستخدم الطلبات ذات المصدر لذا لا تقرأ `FRONTEND_ENV` |
   | `TG_FRONTEND_NAME` | اسم المشروع الذي صنعته Cloudflare Pagesمثل `FRONTEND_NAME`إملأ هذا إذا كنت بحاجة Telegram Mini App الوظيفة                                  |

For `PAGE_TOML`ضعي أعلى المستويات `name` إلى... Cloudflare Pages اسم المشروع `service` إلى... Worker اسم.

### النشر {#deploy}

- فتح صفحة المستودع `Actions`
- اعثر على `Deploy Backend` ونقر `Run workflow` لاختيار فرع ونشره يدويا
- إذا كنت بحاجة إلى واجهة منفصلة ونشر خلفي يتحدث إلى Worker مباشرة، يجد `Deploy Frontend` ويضغط `Run workflow` لاختيار فرع ونشر يدويا
- إذا كنت بحاجة إلى نشر الصفحات مع المهام التي ترسل طلبات الدعم، تجد `Deploy Frontend with page function` ونقر `Run workflow` لنشرها يدويا

قبل اختبار البريد القادم، وضع البريد الإلكتروني Routing وتوجيه قاعدة الصيد إلى المنتشرة Worker. [Email Routing](../email-routing)

### الاستكمال الذاتي للمهام الصفحة {#auto-update-with-page-functions-forwarding}

إذا كنت تريد استخدام `Upstream Sync` للتحديثات التلقائية والسماح أيضا للصحائف بتقديم طلبات الدعم من خلال وظائف الصفحة، استخدام تدفق العمل `Deploy Frontend with page function` بدلا من `Deploy Frontend`.

- Enable `Upstream Sync`, `Deploy Backend`, and `Deploy Frontend with page function`
- Configure the `PAGE_TOML` repository secret by copying the content of `pages/wrangler.toml`
- غير حقل `service` في `PAGE_TOML` إلى الاسم الخلفي ل Worker
- This workflow runs `pnpm build:pages`, uses same-origin frontend requests, and does not read `FRONTEND_ENV`
- بعد أن يكتمل كل منها `Upstream Sync`, `Deploy Frontend with page function` ينشر الجبهة تلقائيا عندما `PAGE_TOML` تم تشكيله

## How to Configure Auto-Update {#how-to-configure-auto-update}

1. فتح صفحة `Actions` للمستودع، وعثر على `Upstream Sync`، ونقر `enable workflow` لتمكين `workflow`
2. إذا فشل `Upstream Sync`، يذهب إلى صفحة الاستقبال ونقر `Sync` إلى التزامن يدويا

(اختياري) `UPSTREAM_SYNC_TOKEN` )٦( انظر: انظر: [تشكيلة التحديث الآلي](./auto-update.md) للحصول على التصاريح اللازمة واتخاذ الخطوات اللازمة.
