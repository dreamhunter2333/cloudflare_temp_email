# How to Configure Auto-Update for GitHub Actions Deployment {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning الإشعار
إذا واجهت أي مشاكل، يرجى الإبلاغ عنها عبر `GitHub Issues`.
لن يقوم التأليف الآلي بتنفيذ ملفات SQL لقاعدة بيانات D1 عندما تتغير قاعدة البيانات، يجب أن تنفذها يدوياً.
:::

1. فتح صفحة `Actions` للمستودع، وعثر على `Upstream Sync`، ونقر `enable workflow` لتمكين `workflow`
2. (اختياري) أن يتزامن تلقائياً مع هذا التغيير `.github/workflows/*`وخلق وصول شخصي متقن إلى "كين" ممتد فقط إلى شوكة الخاص بك مع `Contents: Read and write` و `Workflows: Read and write`أضفها كسر مستودع اسمه `UPSTREAM_SYNC_TOKEN` تحت شوكة الخاص بك `Settings → Secrets and variables → Actions`- لا تضعي المزمار في ملفات التشكيلات أو تلزميه بالمستودع.
3. عندما لا يستقر تدفق العمل يستخدم التخلف `GITHUB_TOKEN` والطلبات الصريحة `contents: write` أن تتزامن مع الإرتباطات العادية، إذا كانت التقارير تفيد `workflow scope or permission to merge`لا يمكن للتذكار أن يتزامن مع تغيرات سير العمل `UPSTREAM_SYNC_TOKEN` أو الاستخدام على النحو المبين أعلاه `Sync fork` على صفحة المستودعات للمزامنة يدوياً
4. يمكنك تعديل التحديث على فترات من خلال تعديل `schedule` التشكيلة `Upstream Sync`ارجعي [التعبيرات الإلكترونية](https://crontab.guru/)

إذا كنت تستخدم `Sync fork` على GitHub، يدير يدوياً الواجهة الخلفية وسير العمل الأمامية الواجبة التطبيق بعد ذلك.
