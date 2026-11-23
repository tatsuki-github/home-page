# main ブランチ保護設定手順書

`main` ブランチへの直接 push を禁止し、自動修正 PR が `verify-and-merge` ステータスチェックを通過した場合のみマージできるようにするための設定手順です。

---

## 1. Repository Variable の設定

`auto-merge-issue-fix.yml` が GitHub App のボットアカウントを許可できるよう、変数を登録します。

1. GitHub リポジトリ `tatsuki-github/home-page` の **Settings** → **Secrets and variables** → **Actions** を開く。
2. **Variables** タブを選択し、**New repository variable** をクリック。
3. 以下を設定して保存:
   - **Name**: `ISSUE_FIXER_BOT_LOGIN`
   - **Value**: `<app-slug>[bot]`（例: `home-page-issue-fixer[bot]`）

---

## 2. Branch Protection Rule の設定（`main`）

1. **Settings** → **Branches**（または **Rules** → **Rulesets**）を開く。
2. **Add branch protection rule**（または既存の `main` ルールを編集）をクリック。
3. **Branch name pattern** に `main` を指定する。
4. 以下の項目を有効化する:
   - **Require a pull request before merging**: チェックを入れる
     - *Require approvals*: 自動マージ運用のため `0`（または人間の承認必須にする場合は自動マージと両立しないため `0` を維持し、機密パスガード＋`verify-and-merge` で保護する）
   - **Require status checks to pass before merging**: チェックを入れる
     - **Require branches to be up to date before merging**: 推奨（コンフリクト防止）
     - **Status checks that are required**: `verify-and-merge` を検索して追加
   - **Do not allow bypassing the above settings**: 可能な範囲で有効化（特に GitHub App を **Bypass list に追加しない**こと）
   - **Allow force pushes**: 無効
   - **Allow deletions**: 無効
5. **Create** / **Save changes** をクリックする。

---

## 3. 動作確認テスト（受け入れ条件）

以下の 3 ケースのテスト PR を作成（または `act` で検証）し、いずれも自動マージが拒否されることを確認する:

1. **(a) 差分上限超過**: 11 ファイル以上、または 301 行以上の変更を含む `fix/issue-999` PR → `Refuse sensitive paths and check diff limits` で失敗すること。
2. **(b) 機密パス変更**: `.github/`, `.claude/`, `.env*`, `.dev.vars`, `package.json`, `package-lock.json`, `wrangler.jsonc` のいずれかを変更した `fix/issue-999` PR → `Refuse sensitive paths and check diff limits` で失敗すること。
3. **(c) Issue 番号不一致**: ブランチ名が `fix/issue-10` なのに PR 本文が `Closes #20`（または記載なし）の PR → `Verify branch name matches Closes #n in PR body` で失敗すること。
