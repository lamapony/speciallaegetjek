# Blocked: needs a human (sl-mvp-review-fixes)

- Repo setting: Settings > Actions > General > "Allow GitHub Actions to create and approve pull requests" is OFF
  (`can_approve_pull_request_reviews: false`). The weekly data-refresh job cannot open its PR until it is turned on.
  Until then the job pushes the branch and fails with a compare link in the run summary. Documented in README.
