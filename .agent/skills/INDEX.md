# 📂 Skills Index

> `.agent/skills/` に収録された全 18 スキルのカテゴリマップ。
> エンジニアリングワークフロー（Phase 0〜4）に沿った 5 カテゴリで整理しています。
>
> ※ 本リポジトリは [My-Agent-Skills](https://github.com/bogard7056/My-Agent-Skills)（29 スキル）から
> アジャイル開発に必要なスキルのみを抽出したサブセットです。

---

## カテゴリ俯瞰

```mermaid
flowchart LR
    subgraph CAP["📥 capture"]
        S1[pdf-convert]
    end
    subgraph DES["📐 design"]
        S2[distill]
        S12[story-map]
        S4[diagram]
        S15[data-arch]
    end
    subgraph DEV["🔨 develop"]
        S6[effective-typescript]
        S7[robust-python]
        S11[ui-design]
        S14[agent-craft]
        S16[front-design]
        S26[ux-psychology]
    end
    subgraph QA["🛡️ quality"]
        S8[data-validation]
        S9[test]
        S10[review]
    end
    subgraph DBX["🔷 data-platform"]
        S22[databricks]
        S23[databricks-cloud-arch]
        S24[delta-lake]
        S25[unity-catalog]
    end

    S1 --> S2
    S2 --> S12
    S2 --> S4
    S12 --> S10
    S6 --> S10
    S7 --> S10
    S11 --> S6
    S11 --> S16
    S11 --> S10
    S26 --> S11
    S26 --> S16
    S26 --> S10
    S9 --> S10
    S8 -.->|補助| S2
    S8 -.->|補助| S10
    S15 --> S22
    S22 --> S24
    S22 --> S25
    S22 --> S23
    S15 --> S4

    style CAP fill:#3498db,color:#fff,stroke:#2980b9
    style DES fill:#9b59b6,color:#fff,stroke:#8e44ad
    style DEV fill:#e67e22,color:#fff,stroke:#d35400
    style QA fill:#27ae60,color:#fff,stroke:#1e8449
    style DBX fill:#2c3e50,color:#fff,stroke:#1a252f
```

---

## 📥 capture — 情報取り込み

顧客から受領した資料をテキスト化し、後続工程で分析可能な形にする。

| スキル | バージョン | 概要 | トリガー例 |
|:---|:---:|:---|:---|
| [pdf-convert](pdf-convert/SKILL.md) | v2.0.0 | PDF/DOCX/PPTX を Markdown に変換。Docling によるローカル処理、OCR 対応 | 「PDF を変換して」「inbox に取り込んで」 |

---

## 📐 design — 上流設計

要件の整理・構造化からアーキテクチャ設計、図面生成まで。

| スキル | バージョン | 概要 | トリガー例 |
|:---|:---:|:---|:---|
| [distill](distill/SKILL.md) | v5.0.0 | ソース資料（inbox）→ 構造化仕様（notes）への蒸留。用語集・ドメインモデル・ビジネスルール策定 | 「inbox を notes に蒸留して」「ドメインモデルを作成して」 |
| [story-map](story-map/SKILL.md) | v2.0.0 | Jeff Patton 型ユーザーストーリーマッピング。ペルソナ抽出・フィーチャー洗い出し・リリース計画策定 | 「ストーリーマップを作成して」「MVP を定義して」「リリース計画を策定して」 |
| [diagram](diagram/SKILL.md) | v2.0.0 | draw.io 図面（.drawio）の自動生成。Azure/AWS クラウドアイコン対応 | 「アーキテクチャ図を描いて」「ER 図を作って」 |
| [data-arch](data-arch/SKILL.md) | v1.0.0 | 『Deciphering Data Architectures』に基づく 6 種アーキテクチャ比較評価・ADS 実施・データモデリング | 「データアーキテクチャを選定して」「DWH を設計して」 |

---

## 🔨 develop — 実装支援

書籍ベースのベストプラクティスを適用し、保守性の高いコードを書く。

| スキル | バージョン | 概要 | トリガー例 |
|:---|:---:|:---|:---|
| [effective-typescript](effective-typescript/SKILL.md) | v1.0.0 | 『Effective TypeScript 第 2 版』（83 項目）に基づく TS 設計・レビュー | 「TS のコードをレビューして」「any を減らしたい」 |
| [robust-python](robust-python/SKILL.md) | v1.0.0 | 『ロバスト Python』（24 章）に基づく型設計・クラス設計・拡張性改善 | 「Python のコードをレビューして」「型を設計して」 |
| [ui-design](ui-design/SKILL.md) | v1.1.0 | 『Refactoring UI』に基づく UI 設計・レビュー・改善。視覚的階層、カラー、タイポグラフィ | 「UI を改善して」「配色を決めて」 |
| [agent-craft](agent-craft/SKILL.md) | v1.0.0 | Claude Code カスタムエージェント（.claude/agents/）の設計・生成 | 「カスタムエージェントを作って」「エージェントを設計して」 |
| [front-design](front-design/SKILL.md) | v1.1.0 | LP・ウェブサイトのフロントエンドデザイン戦略・アセット生成。カラー・タイポ・レイアウト・CSS・画像リソースガイド | 「LP を作りたい」「ウェブサイトのデザイン」「画像素材を探して」 |
| [ux-psychology](ux-psychology/SKILL.md) | v1.1.0 | 『Laws of UX』10 法則に基づく UX 心理学レビュー・設計。認知負荷・メンタルモデル・倫理デザイン | 「UX 心理学でレビューして」「認知負荷を減らしたい」 |

---

## 🛡️ quality — 品質保証

データ・テスト・成果物の品質を多角的に検証し、品質ゲートを通過させる。

| スキル | バージョン | 概要 | トリガー例 |
|:---|:---:|:---|:---|
| [data-validation](data-validation/SKILL.md) | v3.0.0 | テーブル構造・データ品質・スキーマ整合・ルール整合・数値整合の 5 種検証 | 「テーブルの整合性をチェックして」「CSV を検証して」 |
| [test](test/SKILL.md) | v1.0.0 | Khorikov の 4 本柱で価値の高い単体テストを設計・生成・レビュー | 「単体テストを書いて」「モックの使い方を見直して」 |
| [review](review/SKILL.md) | v6.0.0 | 成果物（ドキュメント・コード・設計書）のクリティカルレビュー（A-1〜A-4 / B-1〜B-6） | 「ドキュメントをレビューして」「要件カバレッジをチェックして」 |

---

## 🔷 data-platform — データプラットフォーム

Databricks を中心としたデータプラットフォームの設計・構築・最適化を支援。

| スキル | バージョン | 概要 | トリガー例 |
|:---|:---:|:---|:---|
| [databricks](databricks/SKILL.md) | v1.0.0 | Databricks プラットフォーム設計・構築（Workspace、コンピュート、Medallion Architecture、DLT/Lakeflow、MLflow、DBSQL、CI/CD） | 「Databricks の設計をして」「Medallion Architecture を設計して」 |
| [databricks-cloud-arch](databricks-cloud-arch/SKILL.md) | v1.0.0 | Databricks × AWS/Azure クラウドインフラアーキテクチャ（VPC/VNet、PrivateLink、IAM/Entra ID、Terraform、DR） | 「Databricks の VPC を設計して」「Databricks の Terraform を書いて」 |
| [delta-lake](delta-lake/SKILL.md) | v1.0.0 | Delta Lake テーブル設計・最適化・運用（Liquid Clustering、MERGE、Medallion、OPTIMIZE/VACUUM） | 「Delta Lake のテーブルを設計して」「MERGE のパフォーマンスを改善して」 |
| [unity-catalog](unity-catalog/SKILL.md) | v1.0.0 | Unity Catalog 設計・構築・移行（カタログ戦略、ABAC、Delta Sharing、Hive 移行、Terraform） | 「Unity Catalog を設計して」「Hive から UC に移行したい」 |

---

## Tier 分類

| Tier | スキル数 | 使用タイミング | スキル一覧 |
|:---|:---:|:---|:---|
| **Tier 1: コア** | 8 | 毎スプリント | distill, story-map, diagram, robust-python, effective-typescript, test, data-validation, review |
| **Tier 2: 設計** | 5 | 案件タイプに応じて | pdf-convert, data-arch, ui-design, ux-psychology, front-design |
| **Tier 3: データ基盤** | 4 | データ基盤案件 | databricks, databricks-cloud-arch, delta-lake, unity-catalog |
| **Tier 4: ツーリング** | 1 | レトロスペクティブ改善 | agent-craft |
