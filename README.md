# KUHRSA Election Portal

Independent KUHRSA election application, transferred from the KUHRSA portal frontend.

## Brand identity

This application reuses the official KUHRSA visual system and palette: cyan `#2BB9EC`, deep blue `#168DB8`, magenta `#F700BA`, deep magenta `#CE26A4`, light cyan `#BFF2F8`, light pink `#F9B6F2`, and ink `#0B2633`. The official KUHRSA logo is intended to be reused without alteration.

## Architecture

- Separate Next.js application and deployment (`kuhrsa-election.vercel.app`).
- Central KUHRSA authentication and backend remain authoritative.
- Election API calls use the existing shared `lib/elections-api.ts` client.
- Election preparation/publication previews remain local-only until corresponding backend endpoints and approvals exist.
- Electronic voting stays disabled until all security acceptance gates are implemented and independently verified.

## Development

Install dependencies with `npm install`, then run `npm run dev`. Build with `npm run build`.

## Environment

Configure the central KUHRSA API base URL through deployment environment variables. Do not commit secrets or tokens.
