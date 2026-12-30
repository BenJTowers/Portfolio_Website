import details from "./film-details.json";
import summaries from "./film-summaries.json";
import ratings from "./ratings.json";

type Details = {
  tmdb: number | string;
  poster: string;
  director?: string;
  minutes?: number;
  genres: string[];
};

const byLetterboxdId: Record<string, Details> = details;
const notes: Record<string, string> = summaries;

export type Film = (typeof ratings)[number] & {
  kind: "film";
  cover?: string;
  director?: string;
  minutes?: number;
  genres: string[];
  synopsis?: string;
  tmdb?: string;
};

export const films: Film[] = ratings.map((entry) => {
  const info = byLetterboxdId[entry.id];
  return {
    ...entry,
    kind: "film",
    genres: info?.genres ?? [],
    minutes: info?.minutes,
    director: info?.director,
    synopsis: notes[entry.id],
    cover: info && "/posters/" + info.poster.replace(/\.jpg$/, ".webp"),
    tmdb: info && "https://www.themoviedb.org/" +
      (typeof info.tmdb === "number" ? "movie/" + info.tmdb : info.tmdb),
  };
});

// Resolve ties by title so the same titles stay on the shelf between imports.
export const byTitle = (a: Film, b: Film) => a.title.localeCompare(b.title, "en") || a.year - b.year;
export const byRating = (a: Film, b: Film) => b.rating - a.rating || byTitle(a, b);
export const preview = [...films].sort(byRating).slice(0, 15);
