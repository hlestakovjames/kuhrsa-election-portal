# Vercel deployment policy

## Branch deployment rule

The repository-level `vercel.json` is the source of truth for Git-triggered Vercel deployments:

- `main`: deployments enabled.
- Every other branch (`**`): deployments disabled.

This prevents feature branches, AI work branches, bug-fix branches, and pull-request branches from generating Vercel deployments. Changes remain available for normal GitHub collaboration, pull-request review, and GitHub Actions CI.

A merge to `main` is the deployment-eligible event. This configuration does not itself merge code, initiate a deployment, or change Vercel environment variables.

## CI remains independent

The GitHub Actions workflow may continue to run validation and build checks for pull requests targeting `main` and pushes to `main`. Do not remove or narrow those checks as a substitute for disabling Vercel deployments.

## Operational verification

After this file is merged to `main`, verify in the Vercel project that the Git integration has read the repository configuration. Confirm that a push to a non-`main` branch and a pull-request update do not create a Vercel deployment, while a push to `main` remains eligible for the production deployment.

Do not treat the presence of this file on an unmerged branch as an active production safeguard.
