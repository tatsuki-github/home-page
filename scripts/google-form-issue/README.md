# Google フォームから GitHub Issue を起票する

フォームの送信内容を `tatsuki-github/home-page` の Issue として自動登録します。
種別に応じて `bug` / `enhancement` / `documentation` / `question` ラベルが付きます。

## セットアップ

1. GitHub で fine-grained personal access token を作成
   - Repository access: `tatsuki-github/home-page` のみ
   - Permissions: **Issues: Read and write**
2. <https://script.google.com> で新規プロジェクトを作り、[Code.gs](./Code.gs) の内容を貼り付ける
3. `setGithubToken()` の `TOKEN` に 1. のトークンを入れて実行（権限を承認）。**実行後は `TOKEN` を空に戻す**
   （トークンは Script Properties に保存され、コードには残りません）
4. `createIssueForm()` を実行（Forms / 外部通信 / トリガーの権限を承認）
5. 実行ログに表示される「回答URL」を共有する

## 注意

- リポジトリは非公開のため、フォームの内容（お名前を含む）はリポジトリの閲覧権限を持つ関係者だけが見られます。フォーム説明文にもその旨を記載済みです。
- 項目やラベルを変える場合は `Code.gs` の `TYPES` / `Q` を編集し、フォームを作り直してください。
- Issue 作成に失敗すると Apps Script の「実行数」に失敗が記録されます。
