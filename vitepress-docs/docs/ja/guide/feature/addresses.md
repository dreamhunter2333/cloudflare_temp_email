# メールアドレス {#mailbox-addresses}

## メールボックスを作成し、再開する {#create-and-reopen-a-mailbox}

- メールボックスのエントポイントで、許可されたドメインを選択し、名前を生成または入力します。
- サイトのポリシーに応じて、サブドメインや有効期限を選択することもできます。
- 認証情報を保存するか、メールボックスパスワードを設定してアドレスを再開してください。
- 管理者は、個別に、またはバッチでアドレスを作成できます。

[ログイン方法](../login) · [サブドメイン](./subdomain) · [アドレス作成API](./new-address-api)

メールボックスパスワードは `ENABLE_ADDRESS_PASSWORD` が有効な場合に使えます。パスワード限定モードではセッショントークンが更新されないまま 30 日経つと失効します。再ログインに使うパスワードを保存してください。

[![メールボックスのログイン・アドレス作成画面](/screenshots/mailbox-login-ja.webp)](/screenshots/mailbox-login-ja.webp)

[![管理コンソールでのアドレス作成](/screenshots/create-ja.webp)](/screenshots/create-ja.webp)

## メールボックス設定 {#mailbox-settings}

- **メールボックス設定**を開くと、利用可能な認証情報を確認したり、メールボックスのパスワードを変更したり、受信または送信されたメールを削除したり、許可されている場合はアドレスを削除したりできます。
- メールの削除やアドレスの削除は、保存されたデータに影響します。

[メールボックスAPIとセッションの更新](./mail-api) · [アドレスの削除](./delete-address)

[![メールボックスの認証情報、パスワード、およびクリーニング操作](/screenshots/mailbox-settings-ja.webp)](/screenshots/mailbox-settings-ja.webp)
