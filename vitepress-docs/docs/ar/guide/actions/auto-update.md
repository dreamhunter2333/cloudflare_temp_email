# How to Configure Auto-Update for GitHub Actions Deployment {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning الإشعار
إذا واجهت أي مشاكل، يرجى الإبلاغ عنها عبر `GitHub Issues`.
لن يقوم التأليف الآلي بتنفيذ ملفات SQL لقاعدة بيانات D1 عندما تتغير قاعدة البيانات، يجب أن تنفذها يدوياً.
:::

1. فتح صفحة `Actions` للمستودع، وعثر على `Upstream Sync`، ونقر `enable workflow` لتمكين `workflow`
2. (اختياري) لمزامنة التغييرات على `.github/workflows/*` تلقائيًا، أنشئ رمز وصول شخصيًا دقيق الصلاحيات يقتصر على نسختك المتفرعة ويمنح `Contents: Read and write` و`Workflows: Read and write`. أضفه كسرّ للمستودع باسم `UPSTREAM_SYNC_TOKEN` من `Settings → Secrets and variables → Actions`. لا تضع الرمز في ملفات الإعداد أو ضمن أي التزام Git.
3. إن لم تضبطه، يستخدم سير العمل `GITHUB_TOKEN` الافتراضي بصلاحية `contents: write` لمزامنة الالتزامات العادية. إذا ظهر خطأ `workflow scope or permission to merge`، فالرمز لا يستطيع مزامنة تعديلات سير العمل. اضبط `UPSTREAM_SYNC_TOKEN` كما سبق أو استخدم `Sync fork` للمزامنة اليدوية ثم شغّل مهام النشر.
4. يمكنك تعديل التحديث على فترات من خلال تعديل `schedule` التشكيلة `Upstream Sync`ارجعي [التعبيرات الإلكترونية](https://crontab.guru/)

إذا كنت تستخدم `Sync fork` على GitHub، يدير يدوياً الواجهة الخلفية وسير العمل الأمامية الواجبة التطبيق بعد ذلك.
