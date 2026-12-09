# Instructions for Claude

## Publishing changes
- The live site deploys from `main` (GitHub Pages, see `.github/workflows/deploy.yml`).
- When the user asks for a change to the site and every requested task was completed
  (build and tests pass), push it straight to `main` without asking, so it goes live.
- If any part of the request could not be done, or build/tests fail, don't push to `main`:
  explain what's missing and ask first.
