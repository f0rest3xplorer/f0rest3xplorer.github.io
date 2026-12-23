# Terminal site
1. Edit `src/site.js` (bio, links) and `site` in `astro.config.mjs`.
2. `npm install`, then `npm run dev`. Commit the `package-lock.json` this creates (the deploy needs it).
3. Push to `main`. In the repo: Settings > Pages > Source: GitHub Actions.

## Writing
Add `src/posts/<folder>/<name>.md` with `title` and `date` frontmatter (`draft: true` hides it).
A new folder becomes a new category. Put images beside the post and link them as `![alt](./shot.png)`.

HTB: only publish writeups for retired machines.
