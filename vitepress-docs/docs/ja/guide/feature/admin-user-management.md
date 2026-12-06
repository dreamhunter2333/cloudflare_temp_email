# 管理者によるユーザー管理 {#admin-user-management}

## ユーザー管理ページ {#user-management-page}

![admin-user-management](/feature/admin-user-management.png)

## ユーザー設定 {#user-settings}

ここでユーザー登録とメール認証を設定します。登録機能を無効にしても、既存のユーザーのログインは無効になりません。

![admin-user-page](/feature/admin-user-page.png)

## ユーザーシステムを無効化する {#disable-the-user-system}

Worker内で`DISABLE_USER_SYSTEM = true`を設定することで、ユーザーシステム全体を無効にします。すべての `/user_api/*`エンドポイントは共有ミドルウェアを通じて403を返し、既存のユーザー管理トークンは管理リクエストを認可しなくなり、フロントエンドはユーザーセンター、ユーザー管理、ユーザー設定を含むユーザーインターフェースを隠します。 設定しない場合は、既存の動作が維持されます。

匿名メールボックスと管理者パスワードログインは引き続き利用可能です。匿名ユーザーによるメールボックスの作成を許可するには、`ENABLE_USER_CREATE_EMAIL` を有効にし、`DISABLE_ANONYMOUS_USER_CREATE_EMAIL` を無効のままにします。ユーザーシステムを無効にしても、既存のユーザーやメールボックスは削除されません。
