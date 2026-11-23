# Log-based metrics and Cloud Monitoring alerts for issue-fixer (Task 8)

resource "google_monitoring_notification_channel" "email" {
  count        = var.alert_notification_email != "" ? 1 : 0
  project      = var.project_id
  display_name = "Issue Fixer Ops Email"
  type         = "email"

  labels = {
    email_address = var.alert_notification_email
  }

  depends_on = [google_project_service.apis]
}

# 1. Job execution / issue processing failure metric
resource "google_logging_metric" "issue_fixer_errors" {
  project     = var.project_id
  name        = "issue_fixer_errors"
  description = "Counts ERROR logs from issue-fixer Cloud Run Job"
  filter      = <<-EOT
    resource.type="cloud_run_job"
    resource.labels.job_name="issue-fixer"
    severity>=ERROR
  EOT

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
  }

  depends_on = [google_project_service.apis]
}

# 2. Diff guard trigger metric
resource "google_logging_metric" "issue_fixer_guard_blocked" {
  project     = var.project_id
  name        = "issue_fixer_guard_blocked"
  description = "Counts diff guard rejections in issue-fixer"
  filter      = <<-EOT
    resource.type="cloud_run_job"
    resource.labels.job_name="issue-fixer"
    jsonPayload.event="guard_blocked"
  EOT

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
  }

  depends_on = [google_project_service.apis]
}

# 3. PR created metric
resource "google_logging_metric" "issue_fixer_pr_created" {
  project     = var.project_id
  name        = "issue_fixer_pr_created"
  description = "Counts PRs created by issue-fixer"
  filter      = <<-EOT
    resource.type="cloud_run_job"
    resource.labels.job_name="issue-fixer"
    jsonPayload.event="pr_created"
  EOT

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
  }

  depends_on = [google_project_service.apis]
}

# 4. Eligible issues found (for detecting 0 processed when eligible issues exist)
resource "google_logging_metric" "issue_fixer_eligible_zero_processed" {
  project     = var.project_id
  name        = "issue_fixer_eligible_zero_processed"
  description = "Counts runs where eligible issues existed but 0 PRs were created"
  filter      = <<-EOT
    resource.type="cloud_run_job"
    resource.labels.job_name="issue-fixer"
    jsonPayload.event="run_summary"
    jsonPayload.eligibleCount>0
    jsonPayload.prCreatedCount=0
  EOT

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
  }

  depends_on = [google_project_service.apis]
}

resource "google_monitoring_alert_policy" "job_failure" {
  project      = var.project_id
  display_name = "issue-fixer: Job failure detected"
  combiner     = "OR"

  conditions {
    display_name = "ERROR log count > 0"
    condition_threshold {
      filter          = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.issue_fixer_errors.name}\" AND resource.type=\"cloud_run_job\""
      duration        = "0s"
      comparison      = "COMPARISON_GT"
      threshold_value = 0
      aggregations {
        alignment_period   = "300s"
        per_series_aligner = "ALIGN_SUM"
      }
    }
  }

  notification_channels = google_monitoring_notification_channel.email[*].id
  depends_on            = [google_project_service.apis]
}

resource "google_monitoring_alert_policy" "guard_spike" {
  project      = var.project_id
  display_name = "issue-fixer: Guard rejections spike"
  combiner     = "OR"

  conditions {
    display_name = "Guard blocked >= 3 in 6 hours"
    condition_threshold {
      filter          = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.issue_fixer_guard_blocked.name}\" AND resource.type=\"cloud_run_job\""
      duration        = "0s"
      comparison      = "COMPARISON_GT"
      threshold_value = 2
      aggregations {
        alignment_period   = "21600s"
        per_series_aligner = "ALIGN_SUM"
      }
    }
  }

  notification_channels = google_monitoring_notification_channel.email[*].id
  depends_on            = [google_project_service.apis]
}

resource "google_monitoring_alert_policy" "zero_processed_24h" {
  project      = var.project_id
  display_name = "issue-fixer: 24h zero PRs despite eligible issues"
  combiner     = "OR"

  conditions {
    display_name = "Eligible > 0 and PR created == 0 for 24h"
    condition_threshold {
      filter          = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.issue_fixer_eligible_zero_processed.name}\" AND resource.type=\"cloud_run_job\""
      duration        = "0s"
      comparison      = "COMPARISON_GT"
      threshold_value = 12
      aggregations {
        alignment_period   = "86400s"
        per_series_aligner = "ALIGN_SUM"
      }
    }
  }

  notification_channels = google_monitoring_notification_channel.email[*].id
  depends_on            = [google_project_service.apis]
}
