# KUHRSA IEC

The independent electoral application for the Kisii University Human Resource Students' Association (KUHRSA), used for election administration and member election participation.

## Commission identity

**KUHRSA IEC** means the **Independent Electoral Commission of KUHRSA**. It is a distinct commission established to administer the association's election period and support election participation. The application serves both the commission's authorised electoral workspaces and member-facing election participation.

## Deployment address

Production domain: https://election.kuhrsa.nexushubgroup.co.ke/

The address is the configured deployment target; it is not proof that a deployment is live or that authentication is connected.

## Vercel deployment policy

Only the `main` branch is enabled for Git-triggered Vercel deployments. All other branches, including AI work branches, feature branches, bug-fix branches, and pull-request branches, are excluded by `vercel.json`. GitHub pull requests and CI checks remain available; they do not require Vercel preview deployments. A merge to `main` makes the resulting commit eligible for the production deployment. See [the deployment policy](docs/deployment-policy.md).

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
| `NEXT_PUBLIC_API_URL` | Yes for connected operation | Base URL of the central KUHRSA backend API. Production value: `https://api.kuhrsa.nexushubgroup.co.ke`. Do not set this to the KUHRSA IEC's own Vercel URL. |

Copy `.env.example` to `.env.local` for local development and the template uses localhost for local development; set the production API URL in Vercel. In Vercel, configure the variable for the Production environment. Git-triggered deployments from non-`main` branches are disabled by the repository deployment policy.

The production API base URL is `https://api.kuhrsa.nexushubgroup.co.ke`; the Vercel project's environment settings must be configured separately. The API must permit requests from `https://election.kuhrsa.nexushubgroup.co.ke` through its CORS configuration and must expose the shared `/auth/login`, `/auth/me`, and Elections API routes. The backend must remain the authority for authentication, role permissions, eligibility, and election state.

No client secret, database URL, signing key, or access token belongs in a `NEXT_PUBLIC_*` variable. Do not commit `.env.local` or real secrets.

## Frontend workspace map

- **Member participation:** election overview, eligibility, candidate application, submitted applications, voting access information, petitions, and election results.
- **Commission workspaces:** election dashboard, preparation and publication previews, IEC setup, GA approval evidence, candidate review, positions, eligibility, and election records.
- **Shared identity:** the application signs in through KUHRSA's central authentication API. It does not maintain a separate member account database.
- **Role boundaries:** navigation is tailored to the signed-in workspace. The backend must enforce every permission and decision; hiding a menu item is not an authorization control.

## Current frontend limitations

- Candidate applications and petitions call the corresponding Elections API endpoints; they are not local mock submissions.
- IEC, candidate review, GA approval, voter-roll, tally and lifecycle screens are frontend clients for the central Elections API. They must not be treated as operational until the Elections module is integrated into the backend main deployment.
- The candidate application and petition screens depend on backend eligibility, deadlines and permission checks.
- No electronic ballot is cast or stored by the current frontend. Remote voting and remotely supervised assistance remain unavailable until ballot secrecy, identity/ballot separation, replay prevention, exactly-once vote handling and independent verification are complete.
- Preparation and publication previews do not create official election records or publish notices.

## Student electoral entitlement administration

The administration Eligibility workspace provides a member-number lookup and an evidence-backed decision interface for student electoral entitlement. Authorised administrators can record either a verified entitlement or confirmation that the four-year student entitlement limit has been reached. The central backend validates permissions and transitions; this screen cannot edit voter-roll snapshots, bypass active-membership requirements, or enable voting.
