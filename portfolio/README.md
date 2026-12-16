# Aditya Nigam’s portfolio

[Portfolio](https://tetsuyakaito.github.io/tetsuyakaito/) · [GitHub profile](https://github.com/tetsuyakaito)

A static React and TypeScript site built with Vite, Tailwind CSS, and Motion. The site lives in `portfolio/` so the repository’s root README can continue to serve the GitHub profile.

## Run locally

Use Node.js 24 and run these commands from the repository root.

```sh
cd portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. From the same directory, run `npm test` to check the data sync, `npm run build` to type-check and build, and `npm run preview` to inspect the production output.

## Update the content

- Edit [src/config.ts](src/config.ts) for the introduction, contact links, selected projects, and learning topics. Match each project’s `repo` to its GitHub repository name.
- Run `npm run sync` to refresh [src/data/activity.json](src/data/activity.json) before a local build. The script reads public GitHub activity and retains the last valid snapshot if the API is unavailable.
- The site reads the snapshot at build time. Local refreshes work without a token. For higher rate limits, set `GITHUB_TOKEN` in the shell running the sync. Keep it out of the source and all `VITE_*` variables.

## Publish

In the repository’s **Settings → Pages**, select **GitHub Actions** as the publishing source. Vite uses the project path `/tetsuyakaito/`.

The [Portfolio workflow](../.github/workflows/portfolio.yml) runs on changes to `portfolio/` or the workflow on `main`, and daily at 02:23 UTC. For an immediate refresh, use [Actions → Portfolio → Run workflow](https://github.com/tetsuyakaito/tetsuyakaito/actions/workflows/portfolio.yml) on `main`.

Each run tests the sync, restores the cached public snapshot when available, refreshes it using the workflow token, and builds the site. Only `portfolio/dist/` is published. The workflow makes no commits.
