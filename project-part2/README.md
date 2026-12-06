# PortfolioForge — COMP229 Project Part 2
Dastan Barzkar • 301454423 • Final release

## Local setup
Node 22 and a running MongoDB instance are required. Copy `.env.example` to `.env`; configure a valid `MONGODB_URI`, unique administrator email/password and a random `JWT_SECRET` (32+ characters). Set `SEED_PORTFOLIO=true` to insert example portfolio items. Do not commit `.env`.

```
npm install
npm test
npm run build
npm start
```
Open http://localhost:8080. For development use `npm --prefix client run dev` and the server on 8080. Signup creates a normal user. Sign in with your configured administrator to manage projects, qualifications, contacts and accounts. Normal users can browse the directory and edit/delete their own profile; private messages are accessible only to admins. Sign out clears the client session; JWTs expire after two hours.

## Tests
`npm test` executes Node's unit tests of account authorization and allowed fields. With the actual server and a disposable MongoDB database running, set `CYPRESS_ADMIN_EMAIL` and `CYPRESS_ADMIN_PASSWORD` and execute `npm run e2e`. Cypress records video under `cypress/videos`. The included browser fixture test evidence is not an Express/MongoDB integration result. The GitHub Actions workflow runs unit/build/Cypress tests against a MongoDB service when the complete source is uploaded to the repository root.

## Deployment
Create MongoDB Atlas database and configure network access for the hosting service. Create a Render web service from the repository containing this project at its root (or configure Root Directory to the project folder), build command `CYPRESS_INSTALL_BINARY=0 npm install && npm run build`, start command `npm start`. Configure environment variables in Render, never in public source. Verify `/api/health`, sign in and perform CRUD on the deployed site. `render.yaml` provides a blueprint. No live cloud deployment is claimed in this package.

## CI/CD demonstration
After CI and initial cloud deployment succeed, capture the original home screen, branch `feature/release-note`, edit the home text in `client/src/main.jsx`, commit and open a pull request. Merge after successful CI, wait for Render deployment, refresh the deployed URL and capture the updated screen. Record the actual PR and deployment URLs.
