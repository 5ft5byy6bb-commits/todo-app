# Todo

A day-by-day todo app: plan tasks on a calendar, push unfinished ones to the next day, and earn achievements for streaks of perfect days. Dark mode, works on desktop and mobile.

**Live:** https://5ft5byy6bb-commits.github.io/todo-app/ (password protected)

Tasks and achievements are saved only in each browser (`localStorage`), so every device and person has their own list.

## Develop

```
npm install
npm run dev     # local server at http://localhost:5173
npm test        # streak and date tests
npm run build   # production build into dist/
```

Pushing to `main` builds the app and deploys it to GitHub Pages (see `.github/workflows/deploy.yml`).

Passwords are set in `src/password.ts` as SHA-256 hashes. Achievement test mode is the `ACHIEVEMENT_TEST_MODE` flag in `src/achievements.ts`.
