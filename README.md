# KUHRSA Election Portal

Independent KUHRSA election application, transferred from the KUHRSA portal frontend.

## Deployment address

Intended Vercel deployment: https://kuhrsa-election-portal.vercel.app/

The address is the configured deployment target; it is not proof that a deployment is live or that authentication is connected.

## Deployment branch policy

**Production deployment source: `main` only.**

- The Vercel project's Production environment must track the Git branch `main`.
- Only commits merged into `main` are eligible for the production deployment and production domains.
- AI collaborator, feature, bug-fix, integration, and pull-request branches are development sources only. Their Vercel deployments, when enabled, must remain Preview deployments.
- Pull requests targeting `main` may receive isolated Preview deployments for review. Opening or updating a pull request must never be used as a production release mechanism.
- GitHub Actions in this repository run validation/build checks only. They do not deploy to Vercel and do not hold production deployment credentials.
- Do not add a production deployment workflow unless it is explicitly restricted to `refs/heads/main`, uses a protected GitHub `production` environment restricted to `main`, and independently checks the ref immediately before deployment.
- Do not use a manual deployment workflow to promote or deploy a non-`main` ref to production.
- Preview deployments must use Preview-scoped environment variables and non-production services/data. Never expose production secrets or production data to collaborator previews.
- Do not disable preview deployments globally to enforce this policy; preview deployments are part of the review workflow.

The Vercel project setting is authoritative for Git-based branch-to-environment routing: **Project Settings → Environments → Production → Branch Tracking** must show `main`. Vercel's documented default is `main` when that branch exists at project creation, but the setting must be checked if the project is reconfigured. See [Vercel Git deployment documentation](https://vercel.com/docs/git).

## Brand identity

This application reuses the official KUHRSA visual system and palette: cyan `#2BB9EC`, deep blue `#168DB8`, magenta `#F700BA`, deep magenta `#CE26A4`, light cyan `#BFF2F8`, light pink `#F9B6F2`, and ink `#0B2633`. The official KUHRSA logo is reused without alteration.

## Architecture

- Separate Next.js application and deployment.
- Central KUHRSA authentication and backend remain authoritative.
- Election API calls use the shared `lib/elections-api.ts` client.
- Election preparation/publication previews remain local-only until corresponding backend endpoints and approvals exist.
- Electronic voting stays disabled until all security acceptance gates are implemented and independently verified.

## Development

Install dependencies with `npm install`, then run `npm run dev`. Build with `npm run build`.

## Environment variables

The application currently reads one environment variable:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes for connected operation | Base URL of the central KUHRSA backend API. Current intended value: `https://kuhrsa-backend.vercel.app`. Do not set this to the Election Portal's Vercel URL. |

Copy `.env.example` to `.env.local` for local development and the template already contains the current backend API base URL. In Vercel, add the same variable under **Project → Settings → Environment Variables**, for the Preview and Production environments as appropriate, then redeploy.

The repository template sets the intended API base URL to `https://kuhrsa-backend.vercel.app`; the Vercel project's environment settings still need to be configured separately. The API must permit requests from `https://kuhrsa-election-portal.vercel.app` through its CORS configuration and must expose the shared `/auth/login`, `/auth/me`, and Elections API routes. The backend must remain the authority for authentication, role permissions, eligibility, and election state.

No client secret, database URL, signing key, or access token belongs in a `NEXT_PUBLIC_*` variable. Do not commit `.env.local` or real secrets.

## Frontend workspace map

- **Member workspace:** election overview, eligibility, candidate application, submitted applications, voting access information, petitions, and the IEC internal leadership workspace.
- **Election administration:** election dashboard, preparation and publication previews, IEC setup, GA approval evidence, candidate review, positions, eligibility, and election records.
- **Shared identity:** the application signs in through KUHRSA's central authentication API. It does not maintain a separate member account database.
- **Role boundaries:** navigation is tailored to the signed-in workspace. The backend must enforce every permission and decision; hiding a menu item is not an authorization control.

## Current frontend limitations

- Candidate applications and petitions call the corresponding Elections API endpoints; they are not local mock submissions.
- IEC, candidate review, GA approval, voter-roll, tally and lifecycle screens are frontend clients for the central Elections API. They must not be treated as operational until the Elections module is integrated into the backend main deployment.
- The candidate application and petition screens depend on backend eligibility, deadlines and permission checks.
- No electronic ballot is cast or stored by the current frontend. Remote voting and remotely supervised assistance remain unavailable until ballot secrecy, identity/ballot separation, replay prevention, exactly-once vote handling and independent verification are complete.
- Preparation and publication previews do not create official election records or publish notices.

### Student electoral entitlement administration

The administration Eligibility workspace now provides a member-number lookup and an evidence-backed decision interface for student electoral entitlement. Authorised administrators can record either a verified entitlement or confirmation that the four-year student entitlement limit has been reached. The central backend validates permissions and transitions; this screen cannot edit voter-roll snapshots, bypass active-membership requirements, or enable voting.
