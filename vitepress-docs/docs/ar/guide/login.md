# نقاط الدخول ووثائق التفويض {#login-entry-points-and-credentials}

وتحتوي الجبهة على ثلاث نقاط دخول لمختلف الأجسام، ولا تتقاسم وثائق التفويض نفسها:

| نقطة الدخول | الغرض | وثائق التفويض |
|-------------|---------|-------------|
| `/` (or `/:lang/`) | فتح صندوق بريد واحد ووصل صندوق بريده وبعث بالبريد وبطاقات البريد | Mailbox session token (Address JWT) - Enabling `ENABLE_ADDRESS_PASSWORD` also allows mailbox-password login; enabling `ADDRESS_PASSWORD_LOGIN_ONLY` at the same time makes the login page password-only. |
| `/user` (or `/:lang/user`) | التوقيع على مركز المستعمل وإدارة صناديق بريد متعددة مرتبطة بحساب مستعمل واحد | متوافرة عندما لا يتم تمكين `DISABLE_USER_SYSTEM`؛ وتستخدم البريد الإلكتروني للحساب وكلمة السر، أو السر، أو مورد مركب مركب OAuth2 |
| `/admin` (or `/:lang/admin`) | إفتحي "إدامين كونسول" | `ADMIN_PASSWORDS`; when `DISABLE_USER_SYSTEM` is not enabled, a user account whose role matches `ADMIN_USER_ROLE` also works |

بريد الحساب المستخدم للتوقيع في مركز المستعمل ليس تلقائيا عنوان إرسال أو استقبال بعد التوقيع **Inbox** تاب؛ لفتح صندوق بريد واحد مباشرة، اختيار **صندوق البريد المفتوح** من قائمة صندوق البريد، التوقيع إلى صندوق بريد واحد لا يوقع على مركز المستعمل أيضاً
