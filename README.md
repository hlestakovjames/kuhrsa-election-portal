# KUHRSA Election Portal

Independent KUHRSA election application, transferred from the KUHRSA portal frontend.

## Deployment address

Intended Vercel deployment: https://kuhrsa-election-portal.vercel.app/

The address is the configured deployment target; it is not proof that a deployment is live or that authentication is connected.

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
| `NEXT_PUBLIC_API_URL` | Yes for connected operation | Base URL of the central KUHRSA backend API, Use `https://kuhrsa-backend.vercel.app`. Do not set this to the Election Portal's Vercel URL. |

Copy `.env.example` to `.env.local` for local development and the template already contains the current backend API base URL. In Vercel, add the same variable under **Project → Settings → Environment Variables**, for the Preview and Production environments as appropriate, then redeploy.

The configured API base URL is `https://kuhrsa-backend.vercel.app`. The API must permit requests from `https://kuhrsa-election-portal.vercel.app` through its CORS configuration and must expose the shared `/auth/login`, `/auth/me`, and Elections API routes. The backend must remain the authority for authentication, role permissions, eligibility, and election state.

No client secret, database URL, signing key, or access token belongs in a `NEXT_PUBLIC_*` variable. Do not commit `.env.local` or real secrets.
