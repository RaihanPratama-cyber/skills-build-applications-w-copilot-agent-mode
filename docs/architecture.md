# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: React 19 with TypeScript, Vite, React Router, and Bootstrap 5 in octofit-tracker/frontend/src, with a shared API client in src/api/client.ts and routed Activities, Teams, Leaderboard, and Workouts views on port 5173.
- Logic tier decision: Express 4 with TypeScript in octofit-tracker/backend/src, exposing REST endpoints under /api/* on port 8000, with routes delegating to services and deliberate 4xx validation for malformed or missing references.
- Data tier decision: MongoDB on port 27017 with Mongoose models for User, Team, Activity, and Workout in backend/src/models, plus a repeatable seed script in backend/src/scripts/seed.ts for users, teams, activities, and workouts.
- Activity tracking approach: Let users create and list activities through POST and GET /api/activities, validating the user ObjectId, activity type, duration, and date in the backend service, storing records with Mongoose, and showing loading, error, empty, and refreshed states in the React Activities view.
- Team management approach: List seeded teams with their members through GET /api/teams, resolve member user references in the backend service, return a deliberate 4xx response for malformed references, and render team names, descriptions, and members in the React Teams view.
- Leaderboard approach: Compute rankings in the backend from stored activities, aggregating points or duration per user and team for GET /api/leaderboard, sort descending deterministically, and display ranked users and teams in the React Leaderboard view.
- Workout suggestions approach: Serve seeded workout suggestions through GET /api/workouts, support the documented query filtering in the backend service, and render workout names, categories, difficulty, and duration in the React Workouts view with loading and error states.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
