# Issue Fixer 運用 Runbook

`issue-fixer`（Cloud Scheduler + Cloud Run Jobs + GitHub Actions）の監視・緊急停止・復旧・月次レビュー手順をまとめた運用手順書です。

---

## 1. 監視とアラート

Terraform (`infra/terraform/monitoring.tf`) により、以下のログベースメトリクスとアラートが設定されています:

| アラート名 | 条件 | 確認すべき箇所 |
| --- | --- | --- |
| `issue-fixer: Job failure detected` | `severity >= ERROR` が 1 件以上 | Cloud Logging (`resource.labels.job_name="issue-fixer"`) |
| `issue-fixer: Guard rejections spike` | 6 時間以内に `event="guard_blocked"` が 3 件以上 | 対象 Issue のコメントと `guard_blocked` ログの `reason` |
| `issue-fixer: 24h zero PRs despite eligible issues` | 対象 Issue があるのに 24 時間 PR 作成 0 件 | Vertex AI クォータ・GitHub App トークン・Firestore ロック |
| `Post-deploy smoke test` 失敗 | GitHub Actions `post-deploy-smoke.yml` が失敗 | Actions ログ・自動 revert PR の有無 |

---

## 2. 緊急停止（Emergency Stop）

異常発生時、初見の担当者でも以下の 2 ステップで即座に自動処理を停止できます。

### 2.1 Cloud Scheduler の一時停止（新規実行を止める）

```sh
gcloud scheduler jobs pause issue-fixer-hourly \
  --location="asia-northeast1" \
  --project="<YOUR_GCP_PROJECT_ID>"
```

再開する場合:

```sh
gcloud scheduler jobs resume issue-fixer-hourly \
  --location="asia-northeast1" \
  --project="<YOUR_GCP_PROJECT_ID>"
```

### 2.2 GitHub App の一時無効化（GitHub 側の操作を完全に遮断）

より強い停止が必要な場合:
1. GitHub → **Settings** → **Integrations** → **Applications**（またはインストール先 URL）を開く。
2. `home-page-issue-fixer` の **Configure** → **Suspend**（一時停止）または **Uninstall** を実行する。

---

## 3. 手動再実行

```sh
gcloud run jobs execute issue-fixer \
  --region="asia-northeast1" \
  --project="<YOUR_GCP_PROJECT_ID>" \
  --wait
```

---

## 4. Firestore ロックの解除 / 試行回数リセット

ジョブが途中で強制終了し、15 分の TTL 経過を待たずにロックを解除したい場合、または `attempts` をリセットしたい場合:

1. GCP Console → **Firestore** → **Data** → `issue_runs` コレクションを開く。
2. 該当 Issue 番号のドキュメント（例: `42`）を選択する。
3. ロック解除のみ行う場合: `status` を `failed` に変更する。
4. 試行回数もリセットして再挑戦させる場合: ドキュメントを削除するか、`attempts` を `0`、`status` を `failed` に更新する。
5. GitHub Issue 側の `agent-processing` / `needs-human` ラベルも必要に応じて外す。

---

## 5. ロールバック手順

### 5.1 アプリケーション（本番サイト）のロールバック

- `fix/issue-*` マージ後に本番が壊れた場合、`post-deploy-smoke.yml` が自動で `revert/issue-*` PR を作成・マージします。
- 自動 revert が動かなかった場合は、ローカルまたは GitHub UI で対象コミットを `git revert` する PR を `main` にマージします（Cloudflare Workers Builds が自動で再デプロイします）。

### 5.2 `issue-fixer` コンテナイメージのロールバック

`infra/terraform/terraform.tfvars` の `image_tag` を前回の正常タグ（またはダイジェスト）に戻して `terraform apply` を実行します。

---

## 6. 月次レビュー項目

毎月 1 回、以下を確認してください:

1. **自動マージ率**: `pr_created` のうち `auto-merge-issue-fix.yml` を通過してマージされた割合。
2. **Revert 率**: マージ後に `post-deploy-smoke.yml` または手動で revert された割合。
3. **ガード発動内訳**: `guard_blocked` の `reason`（上限超過・機密パス等）と誤検知の有無。
4. **Vertex AI / GCP コスト**: Cloud Billing レポートで月額予算内の推移か確認。
5. **プロンプトの見直し**: 失敗傾向に応じて [prompts/issue-fix.md](../../prompts/issue-fix.md) を調整。
