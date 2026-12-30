# Film shelf

The site reads a static catalogue. No database service, login, or token is required.
The spine preview takes up to 15 highest-rated entries; the video store lists them all.

## Refresh ratings

1. Export Letterboxd ratings and replace `inputs/ratings.csv` locally.
2. Run `npm run films:import` (or `npm run films:import -- path/to/ratings.csv`).
3. Review `data/ratings.json` before publishing. It includes titles, release years, Letterboxd IDs, ratings and dates rated (not dates watched). Treat the raw export as private; do not publish the inputs folder.

Reimport replaces the previous ratings snapshot. The Letterboxd short ID, including its case, keeps artwork and film details attached even when a rating changes. Duplicate IDs and invalid rows stop the import. No external requests are made.

## Add artwork for new titles

The importer lists missing entries. They work with a text cover until you add a record to `data/film-details.json` keyed by the Letterboxd short ID. Check the release year and director to distinguish remakes. Use a numeric TMDB movie ID or a string such as `tv/85271` for a series. The record contains `tmdb`, `poster` (TMDB filename including .jpg), `genres`, and optionally `director` and `minutes`. Save a corresponding 2:3 WebP in `public/posters/` using the same filename stem and a .webp extension. The initial set is 500 pixels wide.

Add a short, spoiler-light synopsis to `data/film-summaries.json`, using the same Letterboxd ID. The original collection has hand-written blurbs, with TMDB overviews and studio listings used as references. Aim for about 100–150 characters so the back fits on phones. The importer leaves existing blurbs and artwork alone.

Film credits, genres, runtimes, and posters: [TMDB](https://www.themoviedb.org/), matched using the [poster metadata index](https://huggingface.co/datasets/ROSCOSMOS/Movie-Poster-WebURL-Dataset-1874-2025) and individual TMDB entries. Posters belong to their respective owners. See [TMDB attribution guidance](https://developer.themoviedb.org/docs/faq).
