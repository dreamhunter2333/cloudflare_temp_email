# アドレスとアカウント {#addresses-and-accounts}

## メールボックスを作成し、再開する {#create-and-reopen-a-mailbox}

メールボックスのエントポイントで、許可されたドメインを選択し、名前を生成または入力します。 サイトのポリシーに応じて、サブドメインや有効期限を選択することもできます。 認証情報を保存するか、メールボックスパスワードを設定してアドレスを再開してください。 管理者は、個別に、またはバッチでアドレスを作成できます。[ログイン方法](../login) · [サブドメイン](./subdomain) · [アドレス作成API](./new-address-api)

[![メールボックスのログイン・アドレス作成画面](/screenshots/mailbox-login-ja.webp)](/screenshots/mailbox-login-ja.webp)

[![管理コンソールでのアドレス作成](/screenshots/create-ja.webp)](/screenshots/create-ja.webp)

**Mailbox Settings**を開くと、利用可能な認証情報を確認したり、メールボックスのパスワードを変更したり、受信または送信されたメールを削除したり、許可されている場合はアドレスを削除したりできます。 メールの削除やアドレスの削除は、保存されたデータに影響します。[メールボックスAPIとセッションの更新](./mail-api) · [アドレスの削除](./delete-address)

[![メールボックスの認証情報、パスワード、およびクリーニング操作](/screenshots/mailbox-settings-ja.webp)](/screenshots/mailbox-settings-ja.webp)

## ユーザーセンターにログインする {#sign-in-to-the-user-center}

**ユーザーセンター**はメールボックスの集合を管理します。 アカウントのメールアドレスとパスワードで登録またはログインしてください。 サイトでは、メール認証、アカウント復元、OAuth2、またはパスキーも提供されることがあります。 アカウントのメールアドレスと一時的なメールボックスは、別々のアイデンティティです。[ログインの入力ポイント](../login) · [OAuth2の設定](./user-oauth2)

[![ユーザーセンターのログインとパスキー操作](/screenshots/login-ja.webp)](/screenshots/login-ja.webp)

**ユーザー設定**でパスキーを作成し、ブラウザのプロンプトを完了します。既存の項目を管理するためにパスキーリストを開きます。次回訪問時は、**パスキーでログイン**を選択してください。

[![パスキー管理機能を備えたユーザー設定](/screenshots/user-settings-ja.webp)](/screenshots/user-settings-ja.webp)

## リンクされたアドレスを管理する {#manage-linked-addresses}

メールボックスをアカウントに結びつけ、アドレスリストから開くことができます。リストには送金や解除などの操作も提供されています。ユーザーセンターの受信トレイでは、リンクされたアドレスを検索できます。メールボックスを開くと、その設定や読み取り機能に移動します。

[![開いた、転送された、または解除されたメールボックスのリンク](/screenshots/linked-ja.webp)](/screenshots/linked-ja.webp)

## コードを交換する {#redeem-a-code}

サイトのリデュールページを開き、コードを入力して検索します。確定する前に、特典と利用先を確認してください。コードによっては、役割の付与、クレジットを送信するメールボックス、またはカスタムメールボックスが可能です。[特典の種類と要件](./redeem-code)

[![利用可能な3種類の特典を表示する還元フォーム](/screenshots/redeem-user-ja.webp)](/screenshots/redeem-user-ja.webp)
