# Production deployment policy

## Rule

Only the `main` branch may deploy to the KUHRSA Election Portal's Vercel Production environment.

## Branch/environment mapping

| Source | Permitted result |
| --- | --- |
| Push to `main` | Production deployment |
| Push to any other branch | Preview deployment only |
| Pull request | Preview deployment only; CI validation may run |
| Manual production workflow | Must reject every ref except `refs/heads/main` |
| Manual preview workflow | Preview target only; never production |

Vercel's Production environment must use **Branch Tracking = `main`**. All other Git branches are preview branches. The Production domain must remain attached to the Production environment, not to a custom preview branch.

## GitHub Actions requirements

The current `.github/workflows/ci.yml` is a validation/build workflow; it does not deploy and does not use Vercel credentials. Keep it that way unless a deployment pipeline is deliberately introduced.

Any future production workflow must:

1. Trigger only on `push` to `main` (and, if manually dispatchable, check `github.ref == 'refs/heads/main'`).
2. Repeat the ref check at the production job level, not only in workflow triggers.
3. Use a GitHub Environment named `production` configured to allow deployments from the `main` branch only.
4. Keep Vercel credentials in protected environment secrets and expose them only to the deploy step.
5. Never run a production deploy from `pull_request`, `pull_request_target`, a feature branch, or an arbitrary workflow-dispatch ref.

A deployment workflow should fail closed if its ref is not `refs/heads/main`.

## Preview isolation

Keep Vercel Preview deployments enabled for feature/collaborator branches and pull requests. Preview deployments must use Preview-scoped variables and non-production services/data. Do not copy production secrets into Preview. Do not use production databases, payment credentials, or production integrations from preview code.

## Release path

Develop on feature branches → open a pull request → run CI and review a Vercel Preview → merge approved changes into `main` → Vercel deploys `main` to Production.

## Vercel control

The authoritative Git routing control is in Vercel **Project Settings → Environments → Production → Branch Tracking**. It must explicitly display `main`. The current production deployment metadata has `githubCommitRef: main`, and GitHub's repository default branch is `main`; these are supporting evidence, but deployment metadata alone is not a substitute for checking the Production Branch Tracking control.

The Vercel account connector used for this change does not expose the Production Branch Tracking setting as a supported write operation. Do not substitute `previewDeploymentsDisabled` or `git.deploymentEnabled` for this control: the former disables previews, and the latter controls whether a branch deploys at all rather than expressing a separate production-vs-preview policy.
