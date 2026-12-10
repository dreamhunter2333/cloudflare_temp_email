# OAuth2 Third-Party Login {#oauth2-third-party-login}

> [!WARNING] ملاحظة
> سجل طرف ثالث سوف يسجل تلقائيا حسابا باستخدام البريد الإلكتروني للمستعمل (البريد الإلكتروني مع العنوان نفسه سيعتبر نفس الحساب)
>
> هذا الحساب هو نفس الحساب المسجل ويمكنه أيضاً أن يضع كلمة سر من خلال سمة كلمة السر المنسية

## السجل OAuth2 على منابر الأطراف الثالثة {#register-oauth2-on-third-party-platforms}

### GitHub {#github}

- من فضلك اصنع أول مرة "أوث أب" ثم احصل على `Client ID` و `Client Secret`
- التخلف GitHub نموذج الاستخدامات `https://api.github.com/user` كنقطة النهاية للمستعملين و يقرأ
  - حقل `email` من موقع JSON، إذا كان حساب GitHub يخفي بريده الإلكتروني العام، هذا الميدان
  هو `null`، وقطع الغيار يعود `[400]: Failed to get user email from OAuth2 provider`.
- اصلحها بجعل البريد الإلكتروني مفتوحاً في ملف GitHub، أو باستخدام مزود/ API الذي يعود
  حقل بريدي، إذا لم تكن القيمة العائدة بريد إلكتروني عادي، استخدم "البريد الإلكتروني: Format"
  قسم التحولات أدناه

إذا كنت لا تريد فضح الجمهور GitHub استعمل البريد الإلكتروني GitHub القائمة البريدية API بدلا من ذلك:

| الميدان | القيمة |
|-------|-------|
| مستعمل المعلومات | `https://api.github.com/user/emails` |
| مستعمل البريد الإلكتروني الرئيسي | `$[?(@.primary==true)].email` |
| النطاق | `user:email` |

اختيار البريد الإلكتروني العمومي في GitHub موجز لاستخدامه `https://api.github.com/user` مع `User Email Key = email`- إذا عادت نقطة النهاية تلك `email: null`استعمل `/user/emails` الشكل الوارد أعلاه.

المرجع: [إنشاء مكتب خدمات المؤتمرات](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Linux Do {#linux-do}

- تقديم طلب في [Linux Do Connect](https://connect.linux.do/) للحصول على `Client ID` و `Client Secret`
- لينكس دو يعيد هوية المستخدم بدلا من البريد الإلكتروني، لذلك كنت بحاجة إلى التمكين من سمة Email Format

### Authentik {#authentik}

- [Authentik OAuth2 مقدِّم](https://docs.goauthentik.io/docs/providers/oauth2/)

## Configure OAuth2 in Admin Backend {#configure-oauth2-in-admin-backend}

![oauth2](/feature/oauth2.png)

### حقول التجمع {#configuration-fields}

| الميدان | الوصف |
|-------|-------------|
| الاسم | OAuth2 provider name, displayed on the login page |
| هوية العميل | OAuth2 |
| سر العميل | OAuth2 |
| Authorization URL | عنوان نقطة التفويض في OAuth2 (مطلوب) |
| Access Token URL | نقطة النهاية للحصول على الوصول |
| Access Token Params Format | استمارة طلب رمزية: `json` أو `urlencoded` |
| مستعمل المعلومات | نقطة النهاية للحصول على معلومات المستخدمين |
| مستعمل البريد الإلكتروني الرئيسي | Key for email field in user info, supports JSONPath (e.g., `$[0].email`) |
| Redirect URL | OAuth2 callback URL |
| النطاق | OAuth2 |

`Redirect URL` must exactly match the callback URL configured in the third party OAuth App. The
طريق إسترجاع الواجهة الأمامية الغير مقصود هو:

```text
https://your-frontend-domain/user/oauth2/callback
```

حتى لو كان موقعك يستخدم طرقاً ثابتة محلياً، فلا يزال يوصى بتخويل أوث
مزود بجهاز إعادة الاتصال بدون معالج محلي لتلافي الأخطاء بين الاستردادات
اللغات.

### Email Format Transformation {#email-format-transformation}

وعندما ترد شركة OAuth2 استمارة بريدية غير عادية (مثلاً، تعيد هوية المستخدم)، يمكنك أن تمكّن من سمة Email Format.

| الميدان | الوصف |
|-------|-------------|
| Enable Email Format | تحويل الشكل الإلكتروني المتاح |
| Email Regex Pattern | التعبير المنتظم عن القيمة الأصلية، واستخدام مجموعات التقاط `()` |
| يستعاض عن النموذج | نموذج استبدال، استخدام `$1`، `$2`، الخ. |

**أمثلة:**

| السيناريو | القيمة الأصلية | نمط السلوك | يستعاض عن النموذج | النتيجة |
|----------|---------------|---------------|------------------|--------|
| ID to Email | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| التغيير | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| مستعمل مقتطف | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### عنوان البريد الإلكتروني: Allow List {#email-address-allow-list}

وعندما يُمكن ذلك، لا يمكن تسجيل سوى رسائل إلكترونية من مجالات محددة.

## مستعمل الاختبار {#test-user-login-page}

![oauth2 login](/feature/oauth2-login.png)
