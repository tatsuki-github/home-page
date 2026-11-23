# 並行稼働と切替手順書（Cutover Guide）

現行の Claude スケジュール済みタスクから GCP（Cloud Scheduler + Cloud Run Jobs）版 `issue-fixer` へ安全に切り替えるための手順書です。

---

## Phase 1: パイロット並行稼働（約 1 週間）

現行 Claude スケジュールタスクを稼働させたまま、GCP 側は対象を限定してドライラン検証を行います。

1. **Terraform / Cloud Run Job の設定**:
   - `DRY_RUN=true`（Draft PR を作成し `agent-dry-run` ラベルを付与。`auto-merge-issue-fix.yml` の対象外）
   - `ISSUE_FILTER_LABEL=gcp-pilot`（`gcp-pilot` ラベルが付いた Issue のみ処理）
2. **運用方法**:
   - 検証対象の Issue に手動で `gcp-pilot` ラベルを付与し、毎時実行の結果（Draft PR の品質・`typecheck`/`test`/`build` 通過状況・差分ガード挙動）を確認する。

---

## Phase 2: 比較評価

1 週間程度の並行稼働後、現行タスクと GCP 版を以下の指標で比較する:

- **修正成功率**: 有効な修正 PR を作成できた割合
- **CI 通過率**: `typecheck` / `test` / `build` を通過した割合
- **所要時間**: 1 Issue あたりの処理時間
- **コスト**: Vertex AI + Cloud Run Jobs の日次・月次見込みコスト

### 切替判断基準（Go / No-Go）

- CI 通過率が現行タスク以上であること。
- 差分ガード（`guard.ts`）の誤検知が許容範囲内であること。
- `post-deploy-smoke.yml`（デプロイ後スモークテスト）が誤報なく安定して動作していること。

---

## Phase 3: 本番切替（Cutover）

1. **現行 Claude スケジュールタスクを無効化**する（二重処理防止）。
2. `infra/terraform/terraform.tfvars` を更新して `terraform apply` を実行する:
   ```hcl
   dry_run            = false
   issue_filter_label = ""
   ```
3. 切替後最初の数回の実行ログ（Cloud Logging）と作成された PR・自動マージ・スモークテストの動作を監視する。

---

## Phase 4: 巻き戻し（Rollback）

切替後に問題が発生した場合は、以下の手順で即座に現行運用へ戻す:

1. Cloud Scheduler を停止する:
   ```sh
   gcloud scheduler jobs pause issue-fixer-hourly \
     --location="asia-northeast1" \
     --project="<YOUR_GCP_PROJECT_ID>"
   ```
2. 現行 Claude スケジュールタスクを再有効化する。
3. 必要に応じて `DRY_RUN=true` に戻す。
