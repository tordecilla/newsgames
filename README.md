# NewsGames

Public frontend for **NewsGames**, including Higher or Lower and the PumaPodcast-branded Flashback and Clue games.

Live site: https://tordecilla.github.io/newsgames/

This repository contains the static quiz, published edition snapshots, brand/font assets and frontend tests. The editorial CMS, agent workers, episode database, credentials and private jobs are kept in the local authoring workspace and are not deployed.

## Development

Use Node.js 24 or later. Run `npm ci`, `npm test`, then `npm run dev`. The app uses the `/newsgames/` base path. `npm run build` writes `dist/`.

## Deployment

Push to `main` to run frontend tests, build and deploy through GitHub Actions. The Pages source is GitHub Actions. Built quizzes live in `public/puzzles/`; the date navigation reads their archive index. Earlier snapshot IDs stay immutable so old links and saved games work.

The local authoring workspace prepares this repository with `node scripts/prepare-pages.mjs`. Build an edition in the CMS, refresh this checkout, review the changes, then commit and push to publish it.
