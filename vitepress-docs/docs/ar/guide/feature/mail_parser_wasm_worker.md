# البريد - جبر - غسالة - {#mail-parser-wasm-worker}

> [!NOTE]
> إذا كنت تستخدم جهاز إرسال عبر الإنترنت أو برقية للحصول على البريد الإلكتروني، ولكن محتوى البريد الإلكتروني مغطى أو لا يمكن فرزها، ولديك متطلبات أعلى لقطع الطرود، يمكنك استخدام هذه السمة.

## النشر UI {#ui-deployment}

1. الحمولة [العامل ذو البريد الإلكتروني -wasm-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. عودي إلى `Overview`اعثر على العامل الذي صنعته للتو `Edit Code`امسح الملفات الأصلية و ارفعها `worker.js` والملفات مع `wasm` التمديد، النقر `Deploy`

    > [!NOTE]
    > لتحميل، النقرة الأولى (إكسبلورر) في القائمة اليسرى
    > انقر بزر الفأرة الأيمن في قائمة الملفات واختر `Upload` من القائمة.
    > يرجى الرجوع إلى الشاشة الواردة أدناه
    >
    > المرجع: [المسائل 156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![عامل(2)](/ui_install/worker-2.png)
    ![عبء العمل](/ui_install/worker-upload.png)

## CLI Deployment {#cli-deployment}

### تعديل المدونة {#modify-code}

من جذور المستودعات، استخدم نفس رقعة الطرود التي استخدمها تدفق العمل.

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

تطبيق الرقعة مرة واحدة لكل عملية تفتيش، من جذور المستودعات، اتجهوا للمبنى الثاني لتركيب المعالين، وإذا فشل التركيب بعد أن تنجح الرقعة، فلن يعيدوا تشغيل المبنى الثاني إلا.

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### النشر {#deploy}

```bash
cd worker && pnpm run deploy
```
