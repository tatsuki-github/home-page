variable "project_id" {
  description = "GCP Project ID"
  type        = string
}

variable "region" {
  description = "GCP region for Cloud Run, Artifact Registry, Firestore, and Cloud Scheduler"
  type        = string
  default     = "asia-northeast1"
}

variable "cloud_ml_region" {
  description = "Vertex AI region for Claude Code (e.g. global or us-east5)"
  type        = string
  default     = "global"
}

variable "github_app_id" {
  description = "GitHub App ID for issue-fixer"
  type        = string
}

variable "github_installation_id" {
  description = "GitHub App Installation ID on tatsuki-github/home-page"
  type        = string
}

variable "anthropic_model" {
  description = "Vertex AI Claude model ID (not hardcoded)"
  type        = string
  default     = "claude-sonnet-4-5@20250929"
}

variable "image_tag" {
  description = "Docker image tag for issue-fixer Cloud Run Job"
  type        = string
  default     = "latest"
}

variable "dry_run" {
  description = "When true, creates draft PRs with agent-dry-run label instead of ready PRs"
  type        = bool
  default     = true
}

variable "issue_filter_label" {
  description = "Optional extra label required on issues (e.g. gcp-pilot during parallel run; empty to disable)"
  type        = string
  default     = "gcp-pilot"
}

variable "billing_account" {
  description = "GCP Billing Account ID for budget alerts (optional; leave empty to skip budget creation)"
  type        = string
  default     = ""
}

variable "monthly_budget_amount" {
  description = "Monthly budget limit in budget_currency"
  type        = string
  default     = "50"
}

variable "budget_currency" {
  description = "Currency code for monthly budget (e.g. USD, JPY)"
  type        = string
  default     = "USD"
}

variable "alert_notification_email" {
  description = "Email address for Cloud Monitoring alert notifications (optional)"
  type        = string
  default     = ""
}
