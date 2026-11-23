output "artifact_registry_repository" {
  value = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.issue_fixer.repository_id}"
}

output "issue_fixer_service_account" {
  value = google_service_account.issue_fixer.email
}

output "scheduler_invoker_service_account" {
  value = google_service_account.scheduler_invoker.email
}

output "secret_name" {
  value = google_secret_manager_secret.github_app_private_key.secret_id
}

output "cloud_run_job_name" {
  value = google_cloud_run_v2_job.issue_fixer.name
}

output "scheduler_job_name" {
  value = google_cloud_scheduler_job.issue_fixer_hourly.name
}
