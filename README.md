# TillyOS website

The public product website and searchable documentation for [TillyOS](https://github.com/macg4dave/TillyOS).

Built with Astro and Starlight, hosted independently of the signed TillyOS APT archive.

## Develop locally

Node.js 22, npm and Git are required.

```sh
npm install
npm run dev
npm run build
npm run preview
```

The sync script checks out the public TillyOS repository, imports documentation and approved artwork, rewrites internal links and retrieves published release metadata. Imported content is generated and must be edited in the upstream repository. Draft releases are never displayed as available.

## Publish

In this repository's Settings → Pages, select **GitHub Actions** as the source. Run the **Deploy Astro site to Pages** workflow from Actions. Subsequent website pushes refresh the site. The upstream [Update website workflow](https://github.com/macg4dave/TillyOS/blob/main/.github/workflows/website.yml) also requests a deployment on relevant content changes and published releases. Six-hourly scheduled builds remain a fallback.

To enable upstream dispatch, create a fine-grained personal access token restricted to `TillyOS-Website` with **Actions: Read and write** permission. Save it as `WEBSITE_TOKEN` in the upstream `TillyOS` repository's Actions secrets. If the token is absent or expires, scheduled deployments still refresh the site.

Expected URL: https://macg4dave.github.io/TillyOS-Website/

The existing APT archive at https://macg4dave.github.io/TillyOS is unaffected.

## Maintenance

Website layout: `src/pages/index.astro`; styles: `src/styles/`; documentation imports: `scripts/sync.mjs`; navigation: `astro.config.mjs`. Update the import mapping and sidebar together when adding upstream pages.

Artwork and documentation are sourced from TillyOS with its applicable licence and attribution. See the upstream licence and credits.
