# Ben Towers’ bookshelf

A Next.js portfolio with interactive books and the Towers Video collection. The homepage is prerendered; navigation, search and sorting run in the browser. No database, live movie API or private environment variables are required.

## Local development

Use Node.js 24 LTS and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production check, stop the dev server and run:

```sh
npm run lint
npm audit
npm run build
npm start
```

## Publish from GitHub

1. Review `git status --short`. Include the components, data, public assets (including posters), scripts and lockfile, **not** the raw files under `inputs/`. Check `git ls-files -- inputs/` returns nothing. Commit the reviewed site and push to `main` on GitHub.
2. [Import the repository into Vercel](https://vercel.com/new/import). Use the repository root, Next.js preset, Node.js 24.x, production branch `main` and default build and output settings. Do not run the ratings importer during deployment.
3. Test the generated HTTPS URL on a phone and desktop. Open a job and a project, try the ExoVis link, open Towers Video and flip a tape, then check the contact links and copy-email button. Test `/#experience`, `/#projects`, `/#films` and `/#contact` directly.
4. Optional: add a domain under Settings → Domains, follow the DNS instructions, then redeploy so share previews use the new address. The site uses Vercel’s production domain automatically. On another Next.js host, set `SITE_URL` to the full public HTTPS origin before building.

Use branches for Vercel previews; merging to the production branch updates the live site.

## Updating content

- Edit `data/experience.ts`, `data/projects.ts` and `data/shelf.ts` for the portfolio. Check dates, employer descriptions and the degree illustration before publishing.
- See [film import instructions](data/FILMS.md). Ratings, rating dates, film details and your contact address are public. Keep private exports, original photos and resumes in `inputs/`. Anything under `public/` can be downloaded directly.
- `app/opengraph-image.jpg` is a 1200 × 630 screenshot of the top shelf. Refresh it if the design changes.
