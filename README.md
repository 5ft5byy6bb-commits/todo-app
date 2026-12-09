# Todo

A day-by-day todo app: plan tasks on a calendar, push unfinished ones to the next day, and earn achievements for streaks of perfect days. Dark mode, works on desktop and mobile.

**Live:** https://5ft5byy6bb-commits.github.io/todo-app/ (sign in with your own account)

Sign-up is invite only: open the invite link (`/todo-app/?invite=CODE`, codes live in the `invite_codes` table) and pick a username and password. The `register` edge function checks the code and creates the account; a database trigger blocks every other sign-up. Tasks and achievements are stored in Supabase (project `todo-app`, tables `todos` and `achievements`); row level security makes sure each user only sees their own rows. Tasks saved in a browser by the old version are imported into the first account that signs in there.

## Develop

```
npm install
npm run dev     # local server at http://localhost:5173
npm test        # streak and date tests
npm run build   # production build into dist/
```

Pushing to `main` builds the app and deploys it to GitHub Pages (see `.github/workflows/deploy.yml`).

The Supabase URL and publishable key are in `src/supabase.ts`. Roles live in `app_metadata.role` (`admin` or `user`). For regular users, achievements are worked out by database triggers from their tasks (`achievement_stats`), so they can't be unlocked by hand; only admins get test mode. Achievement test mode is the `ACHIEVEMENT_TEST_MODE` flag in `src/achievements.ts`.
