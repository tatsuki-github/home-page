locals {
  required_apis = toset([
    "iam.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "billingbudgets.googleapis.com",
    "run.googleapis.com",
    "cloudscheduler.googleapis.com",
    "secretmanager.googleapis.com",
    "firestore.googleapis.com",
    "aiplatform.googleapis.com",
    "artifactregistry.googleapis.com",
    "logging.googleapis.com",
    "monitoring.googleapis.com",
  ])
}

resource "google_project_service" "apis" {
  for_each           = local.required_apis
  project            = var.project_id
  service            = each.value
  disable_on_destroy = false
}

resource "google_artifact_registry_repository" "issue_fixer" {
  project       = var.project_id
  location      = var.region
  repository_id = "issue-fixer"
  description   = "Container images for home-page hourly issue-fixer Cloud Run Job"
  format        = "DOCKER"

  cleanup_policies {
    id     = "keep-recent"
    action = "KEEP"
    most_recent_versions {
      keep_count = 10
    }
  }

  depends_on = [google_project_service.apis]
}

# Service Accounts
resource "google_service_account" "issue_fixer" {
  project      = var.project_id
  account_id   = "issue-fixer"
  display_name = "Issue Fixer Cloud Run Job"
  depends_on   = [google_project_service.apis]
}

resource "google_service_account" "scheduler_invoker" {
  project      = var.project_id
  account_id   = "scheduler-invoker"
  display_name = "Cloud Scheduler Invoker for issue-fixer"
  depends_on   = [google_project_service.apis]
}

# Secret Manager (value is uploaded manually; never stored in Terraform)
resource "google_secret_manager_secret" "github_app_private_key" {
  project   = var.project_id
  secret_id = "github-app-private-key"

  replication {
    auto {}
  }

  depends_on = [google_project_service.apis]
}

# Least-privilege IAM for issue-fixer@
resource "google_secret_manager_secret_iam_member" "issue_fixer_secret_accessor" {
  project   = var.project_id
  secret_id = google_secret_manager_secret.github_app_private_key.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.issue_fixer.email}"
}

resource "google_project_iam_member" "issue_fixer_firestore" {
  project = var.project_id
  role    = "roles/datastore.user"
  member  = "serviceAccount:${google_service_account.issue_fixer.email}"
}

resource "google_project_iam_member" "issue_fixer_aiplatform" {
  project = var.project_id
  role    = "roles/aiplatform.user"
  member  = "serviceAccount:${google_service_account.issue_fixer.email}"
}

resource "google_project_iam_member" "issue_fixer_logging" {
  project = var.project_id
  role    = "roles/logging.logWriter"
  member  = "serviceAccount:${google_service_account.issue_fixer.email}"
}

# Firestore (Native mode) - collection `issue_runs` is created dynamically by the job
resource "google_firestore_database" "default" {
  project     = var.project_id
  name        = "(default)"
  location_id = var.region
  type        = "FIRESTORE_NATIVE"

  depends_on = [google_project_service.apis]
}

# Cloud Run Job
resource "google_cloud_run_v2_job" "issue_fixer" {
  project             = var.project_id
  name                = "issue-fixer"
  location            = var.region
  deletion_protection = false

  template {
    parallelism = 1
    task_count  = 1

    template {
      max_retries     = 0
      timeout         = "1800s"
      service_account = google_service_account.issue_fixer.email

      containers {
        image = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.issue_fixer.repository_id}/issue-fixer:${var.image_tag}"

        resources {
          limits = {
            cpu    = "2"
            memory = "4Gi"
          }
        }

        env {
          name  = "GITHUB_REPO"
          value = "tatsuki-github/home-page"
        }
        env {
          name  = "GITHUB_APP_ID"
          value = var.github_app_id
        }
        env {
          name  = "GITHUB_INSTALLATION_ID"
          value = var.github_installation_id
        }
        env {
          name  = "GITHUB_APP_KEY_SECRET"
          value = google_secret_manager_secret.github_app_private_key.secret_id
        }
        env {
          name  = "GCP_PROJECT_ID"
          value = var.project_id
        }
        env {
          name  = "CLAUDE_CODE_USE_VERTEX"
          value = "1"
        }
        env {
          name  = "CLOUD_ML_REGION"
          value = var.cloud_ml_region
        }
        env {
          name  = "ANTHROPIC_VERTEX_PROJECT_ID"
          value = var.project_id
        }
        env {
          name  = "ANTHROPIC_MODEL"
          value = var.anthropic_model
        }
        env {
          name  = "GEMINI_MODEL"
          value = var.anthropic_model
        }
        env {
          name  = "GOOGLE_GENAI_USE_VERTEXAI"
          value = "true"
        }
        env {
          name  = "GOOGLE_CLOUD_PROJECT"
          value = var.project_id
        }
        env {
          name  = "GOOGLE_CLOUD_LOCATION"
          value = var.cloud_ml_region
        }
        env {
          name  = "MAX_ISSUES_PER_RUN"
          value = "3"
        }
        env {
          name  = "MAX_ATTEMPTS_PER_ISSUE"
          value = "2"
        }
        env {
          name  = "DIFF_MAX_FILES"
          value = "10"
        }
        env {
          name  = "DIFF_MAX_LINES"
          value = "300"
        }
        env {
          name  = "DRY_RUN"
          value = var.dry_run ? "true" : "false"
        }
        env {
          name  = "ISSUE_FILTER_LABEL"
          value = var.issue_filter_label
        }
      }
    }
  }

  depends_on = [
    google_project_service.apis,
    google_artifact_registry_repository.issue_fixer,
    google_firestore_database.default,
  ]
}

# Least-privilege IAM for scheduler-invoker@ (scoped to this Cloud Run Job only)
resource "google_cloud_run_v2_job_iam_member" "scheduler_run_invoker" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_job.issue_fixer.name
  role     = "roles/run.invoker"
  member   = "serviceAccount:${google_service_account.scheduler_invoker.email}"
}

# Cloud Scheduler (hourly at minute 0, Asia/Tokyo)
resource "google_cloud_scheduler_job" "issue_fixer_hourly" {
  project     = var.project_id
  region      = var.region
  name        = "issue-fixer-hourly"
  description = "Triggers issue-fixer Cloud Run Job every hour"
  schedule    = "0 * * * *"
  time_zone   = "Asia/Tokyo"

  http_target {
    http_method = "POST"
    uri         = "https://${var.region}-run.googleapis.com/apis/run.googleapis.com/v1/namespaces/${var.project_id}/jobs/${google_cloud_run_v2_job.issue_fixer.name}:run"

    oauth_token {
      service_account_email = google_service_account.scheduler_invoker.email
    }
  }

  depends_on = [
    google_project_service.apis,
    google_cloud_run_v2_job_iam_member.scheduler_run_invoker,
  ]
}

# Budget Alert
resource "google_billing_budget" "monthly" {
  count           = var.billing_account != "" ? 1 : 0
  billing_account = var.billing_account
  display_name    = "home-page-issue-fixer-monthly-budget"

  budget_filter {
    projects = ["projects/${var.project_id}"]
  }

  amount {
    specified_amount {
      currency_code = var.budget_currency
      units         = var.monthly_budget_amount
    }
  }

  threshold_rules {
    threshold_percent = 0.5
  }
  threshold_rules {
    threshold_percent = 0.8
  }
  threshold_rules {
    threshold_percent = 1.0
  }
}
