# GitHub App 設定手順書（issue-fixer 用）

本手順書は、`tatsuki-github/home-page` の毎時 Issue 自動修正ジョブ（Cloud Run Job `issue-fixer`）が使用する GitHub App を手動で作成・設定するための手順です。

> **重要（セキュリティ原則）**:
> - 秘密鍵（`.pem`）やトークンは**絶対にリポジトリにコミットしない**でください。
> - この GitHub App には **Branch Protection の bypass 権限を与えない**でください（`main` への変更経路は `auto-merge-issue-fix.yml` のみに限定します）。
> - インストール対象は **`tatsuki-github/home-page` のみ**に限定してください。

---

## 1. GitHub App の作成

1. GitHub にログインし、**Settings** → **Developer settings** → **GitHub Apps** → **New GitHub App** を開く。
2. 基本情報を入力する:
   - **GitHub App name**: `home-page-issue-fixer`（他と重複する場合は `tatsuki-home-page-issue-fixer` 等の一意な名前）
   - **Homepage URL**: `https://github.com/tatsuki-github/home-page`
   - **Webhook**: **Active** のチェックを外す（ジョブから能動的にポーリングするため不要）
3. **Repository permissions** を最小権限で設定する:
   - **Contents**: `Read and write`（ブランチ作成・push 用）
   - **Pull requests**: `Read and write`（PR 作成用）
   - **Issues**: `Read and write`（Issue 取得・コメント・`needs-human` ラベル付与用）
   - **Metadata**: `Read-only`（必須・自動選択）
   - その他の権限はすべて `No access` のままにする。
4. **Where can this GitHub App be installed?** で **Only on this account** を選択する。
5. **Create GitHub App** をクリックする。

---

## 2. App ID の記録と秘密鍵の発行

1. 作成した GitHub App の設定画面上部にある **App ID**（数値）を控える。
2. 画面下部の **Private keys** セクションで **Generate a private key** をクリックし、`.pem` ファイルをダウンロードする。
3. ダウンロードした `.pem` ファイルを GCP Secret Manager (`github-app-private-key`) に登録し、ローカルの `.pem` ファイルは削除する:

```sh
gcloud secrets versions add github-app-private-key \
  --project="<YOUR_GCP_PROJECT_ID>" \
  --data-file="/path/to/downloaded-private-key.pem"

rm -P /path/to/downloaded-private-key.pem
```

---

## 3. リポジトリへのインストール（`home-page` のみ）

1. GitHub App 設定画面左メニューの **Install App** をクリックする。
2. アカウント（`tatsuki-github`）の **Install** をクリックする。
3. **Repository access** で **Only select repositories** を選択し、`tatsuki-github/home-page` のみを指定する。
4. **Install** をクリックする。
5. インストール後の URL（`https://github.com/settings/installations/<INSTALLATION_ID>`）末尾の数値 **Installation ID** を控える。

---

## 4. Branch Protection のバイパス禁止の確認

- GitHub リポジトリ設定（**Settings** → **Branches** / **Rules**）で、この GitHub App を **Bypass list に追加しない**こと。
- この App が `main` へ直接 push することは権限設計上も禁止され、必ず `fix/issue-<n>` ブランチへの push + PR 作成 → `auto-merge-issue-fix.yml` 経由でマージされる。

---

## 5. GitHub Actions 変数と Terraform への反映

1. リポジトリの **Settings** → **Secrets and variables** → **Actions** → **Variables** タブを開く。
2. 変数 `ISSUE_FIXER_BOT_LOGIN` を追加し、値に `<app-slug>[bot]`（例: `home-page-issue-fixer[bot]`）を設定する。
   - `<app-slug>` は GitHub App 設定画面の URL `https://github.com/apps/<app-slug>` で確認できる。
3. `infra/terraform/terraform.tfvars`（Git 管理外）に以下を設定して `terraform apply` を実行する:
   - `github_app_id = "<App ID>"`
   - `github_installation_id = "<Installation ID>"`
