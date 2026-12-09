# Cloudflare Email Routing {#cloudflare-email-routing}

> [!IMPORTANT] المجال شرط أساسي صعب للانتشار
> استقبال البريد في هذا المشروع **يعتمد كليا على** Cloudflare Email Routingقبل النشر Worker الصفحة، يجب أن يكون لديك بالفعل:
>
> - A domain whose DNS is hosted on Cloudflare.
> - وتمكّن البريد الإلكتروني Routing على هذا المجال في لوحة شاشات Cloudflare، مع تزويد `Email DNS records`.
>
> بعد Worker يتم نشرك، يجب أيضا أن تصادر قاعدة "القبضة" التي تسلم البريد إلى ذلك Worker- دون استكمال المرحلتين **لا يوجد بريد داخلي ولا يوجد رمز تحقق**حتى لو كان Worker - نجاح نشر الصفحات نفسها.

1. In the CF console for the corresponding domain under `Email Routing`، يَتحدّثُ عن `Email DNS records`إذا كان هناك العديد من المجالات، عليك أن تصادر `Email DNS records` لكل مجال

2. قبل أن يُلزم عنوان بريد إلكتروني لك Workerيجب أن تُمكّن من إرسال البريد الإلكتروني وأن يكون لديك على الأقل عنوان بريد إلكتروني واحد مُحقّق (عنوان تحديد الموقع).

3. بالنسبة لمجال من اختصاص الشركة، توجه عنوانها كله إلى منطقة Worker.

![البريد الإلكتروني](/readme_assets/email.png)

بالنسبة لفرعية ثابتة، يمكن إيميل روتينج لتلك المنطقة الفرعية ووضع قاعدة لكل عنوان بريدي دقيق. Cloudflare&apos; ١ &apos; توجد جميع المصيدات في المنطقة &apos; &apos; ، وللاطلاع على الشوارع العشوائية، انظر المشروع &apos; ["الطاقة البرية "إكس" و"إبكس" "التجهيزات كلها"](./feature/subdomain).

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
