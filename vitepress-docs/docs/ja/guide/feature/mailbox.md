# メールボックスの使い方 {#mailbox-walkthrough}

## メールを読んで探す {#read-and-find-mail}

**Mailbox → Inbox**を開き、メッセージを選択します。 送信者、件名、プレビューは、類似のメッセージを区別するのに役立ちます。 検索ボックスは現在のページをフィルタリングします。 古いメールの場合はページネーションを使用し、受信メッセージの自動更新を有効にするか、複数のメッセージを選択して一括操作を行うことができます。 読了トラッキングが有効になっている場合、メッセージメニューを使ってメールを読了または未読にすることができます。

[![Inboxリスト、選択されたメッセージ、読み取り制御](/screenshots/inbox-ja.webp)](/screenshots/inbox-ja.webp)

利用可能なメッセージ操作を表示するには、**More**を開く。 有効にすると、**Summarize**は要約を生成し、**Translate**はメッセージをその場で翻訳します。 **Show original**を使用すると、元のコードに戻ります。 コードやリンクの自動抽出は別途設定可能です。[AIによる抽出、要約、翻訳](./ai-extract)

## コピー、返信、転送 {#compose-reply-and-forward}

**Send Mail**を使用して送信者を選択し、受信者と件名を入力した後、テキストやHTMLで内容を記述します。 読者モードで**Reply**または**Forward**を使用して、選択したメッセージから始めます。 送信後、**Sent**を確認してください。 サイトには設定された送信方法が必要であり、メールボックスには送信アクセス権が必要です。[送信設定](../config-send-mail) · [送信API](./send-mail-api)

[![送信者、残りのクレジット、編集者を示すコンポーネントフォーム](/screenshots/compose-ja.webp)](/screenshots/compose-ja.webp)

## 添付ファイル {#attachments}

メッセージを開いて添付ファイルを表示し、サポートされている画像をプレビューする。 管理者がS3またはR2を設定している場合は、メッセージから添付ファイルを保存し、**S3 Attachment**を開いて保存されたコピーをダウンロードまたは削除します。[ストレージ設定と例](./s3-attachment)

[![ダウンロードおよび削除のコントロール付き保存された添付ファイル](/screenshots/attachments-ja.webp)](/screenshots/attachments-ja.webp)

## 自動応答 {#automatic-replies}

**自動応答**を開き、ルールを有効にし、表示名、件名、応答内容を入力して保存します。送信者フィルターを空にしてすべての送信者に合わせるか、必要な接頭辞や正規表現を入力します。新しいマッチングメッセージが応答を引き起こします。

[![自動返信フォームと送信者フィルター](/screenshots/auto-reply-ja.webp)](/screenshots/auto-reply-ja.webp)

## 見た目と読みやすさのレイアウト {#appearance-and-reading-layout}

ヘッダーを使用してテーマや言語を切り替えます。**アプリケーション**では、分割パネルの幅、フル幅リストモード、プレビューライン、更新間隔を制御します。**シンプルモード**ではコンパクトなリーダーが開きます。HTMLメールはページスタイルとは別に表示されます。

[![メールボックスのレイアウト、プレビュー、更新制御ボタン](/screenshots/appearance-ja.webp)](/screenshots/appearance-ja.webp)

[![シンプルモードで表示したメール](/screenshots/simple-ja.webp)](/screenshots/simple-ja.webp)
