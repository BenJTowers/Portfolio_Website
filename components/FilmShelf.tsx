import Image from "next/image";
import { useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type RefObject } from "react";
import { byRating, byTitle, films, preview, type Film } from "@/data/movies";
import styles from "./FilmShelf.module.css";

type Trigger = (film: Film) => ButtonHTMLAttributes<HTMLButtonElement>;
const genres = [...new Set(films.flatMap((film) => film.genres))].sort();
const decades = [...new Set(films.map((film) => Math.floor(film.year / 10) * 10))].sort().reverse();
const sorts = {
  "Highest rated": byRating,
  "Lowest rated": (a, b) => a.rating - b.rating || byTitle(a, b),
  "Recently rated": (a, b) => b.rated.localeCompare(a.rated) || byTitle(a, b),
  "First rated": (a, b) => a.rated.localeCompare(b.rated) || byTitle(a, b),
  "Title A–Z": byTitle,
  "Newest releases": (a, b) => b.year - a.year || byTitle(a, b),
  "Oldest releases": (a, b) => a.year - b.year || byTitle(a, b),
} satisfies Record<string, (a: Film, b: Film) => number>;

export function VhsMark() {
  return <b className={styles.vhs}>VHS</b>;
}

export function Cover({ film }: { film: Film }) {
  return film.cover ? (
    <Image src={film.cover} width={500} height={750} alt="" unoptimized />
  ) : (
    <span className={styles.noArt}>{film.title}</span>
  );
}

export function TapeSpine({ film }: { film: Film }) {
  return (
    <span className={styles.label} aria-hidden="true">
      <span className={styles.print}><Cover film={film} /></span>
      <Cover film={film} />
      <strong>{film.title.split(": ")[0]}</strong>
      <span>{film.year}</span>
      <VhsMark />
    </span>
  );
}

export default function FilmShelf({ trigger, latch, onOpen }: {
  trigger: Trigger;
  latch: RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
}) {
  return (
    <div className={styles.row}>
      {preview.map((film) => (
        <button key={film.id} className={styles.spine} {...trigger(film)}
          aria-label={film.title + ", " + film.year} title={film.title}>
          <TapeSpine film={film} />
        </button>
      ))}
      <button ref={latch} className={styles.key} onClick={onOpen}
        aria-label="Open the hidden video store" aria-haspopup="dialog" title="Press to open the video store">
        <i aria-hidden="true" />
        <strong>Video store</strong>
        <span aria-hidden="true">▶</span>
      </button>
    </div>
  );
}

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

export function VideoStore({ trigger, door, onClose }: {
  trigger: Trigger; door: RefObject<HTMLDivElement | null>; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const rack = useRef<HTMLDivElement>(null);
  const motion = useRef<Animation[]>([]);
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [decade, setDecade] = useState("");
  const [order, setOrder] = useState<keyof typeof sorts>("Highest rated");
  const search = normalize(query);
  const results = films.filter((film) =>
    (!genre || film.genres.includes(genre)) &&
    (!decade || Math.floor(film.year / 10) === Number(decade) / 10) &&
    (!search || normalize([film.title, film.director, film.year].join(" ")).includes(search))
  ).sort(sorts[order]);

  useLayoutEffect(() => {
    const room = dialog.current!;
    const bookcase = door.current!;
    room.querySelector("button")?.focus({ preventScroll: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const options: KeyframeAnimationOptions = {
      duration: 1350, easing: "cubic-bezier(.25, .12, .47, 1)", fill: "both",
    };
    motion.current = [
      // Pivot around the back edge so the side panel clears the opening in one swing.
      bookcase.animate([0, -90].map((angle) => ({
        transform: `perspective(420vw) translateZ(calc(-1 * var(--depth))) rotateY(${angle}deg) translateZ(var(--depth))`,
      })), options),
      room.animate([
        { transform: "scale(.92)", opacity: .3 },
        { transform: "scale(1)", opacity: 1 },
      ], options),
    ];
    return () => motion.current.forEach((animation) => animation.cancel());
  }, [door]);

  function close() {
    const room = dialog.current;
    if (!room || room.inert) return;
    room.inert = true;
    motion.current.forEach((animation) => animation.reverse());
    Promise.allSettled(motion.current.map((a) => a.finished)).then(onClose);
  }

  useLayoutEffect(() => {
    rack.current?.scrollTo(0, 0);
  }, [query, genre, decade, order]);

  function reset() {
    setQuery("");
    setGenre("");
    setDecade("");
  }

  return (
    <dialog open aria-modal="true" className={styles.store} ref={dialog} aria-labelledby="store-title"
      onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
      <header className={styles.header}>
        <button onClick={close}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M11 5 3 12l8 7V5Zm10 0-8 7 8 7V5Z" fill="currentColor" />
          </svg>
          Back to shelf
        </button>
        <h2 id="store-title" aria-label="Towers Video">
          <span>Towers</span>
          <svg viewBox="0 0 156 74" fill="none" aria-hidden="true">
            <path d="M4 19Q21 -1 19 16L15 60Q36 19 52 6M50 28L51 26M47 35Q27 71 57 47
              M72 37C66 30 45 59 58 56Q71 52 89 8Q56 78 84 47
              M84 48C109 37 95 28 85 44C74 62 96 58 106 44
              M122 38C118 24 97 52 108 55C119 58 130 28 116 38C112 44 126 47 138 36
              M41 67Q96 57 151 63" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </h2>
        <span role="status">{results.length} {results.length === 1 ? "title" : "titles"}</span>
      </header>
      <div className={styles.controls}>
        <input type="search" placeholder="Search titles or directors" aria-label="Search titles or directors"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={genre} onChange={(e) => setGenre(e.target.value)} aria-label="Genre">
          <option value="">All genres</option>
          {genres.map((g) => <option key={g}>{g}</option>)}
        </select>
        <select value={decade} onChange={(e) => setDecade(e.target.value)} aria-label="Decade">
          <option value="">All decades</option>
          {decades.map((d) => <option key={d} value={d}>{d}s</option>)}
        </select>
        <select value={order} onChange={(e) => setOrder(e.target.value as keyof typeof sorts)} aria-label="Sort by">
          {Object.keys(sorts).map((key) => <option key={key}>{key}</option>)}
        </select>
        <button onClick={reset} disabled={!query && !genre && !decade}>Clear</button>
      </div>
      <div ref={rack} className={styles.aisle} role="region" aria-label="VHS rack" tabIndex={0}>
        {results.length ? (
          <div className={styles.rack}>
            {results.map((film) => (
              <button className={styles.slot} key={film.id} {...trigger(film)} title={film.title}
                aria-label={film.title + ", " + film.year + ", " + film.rating + " out of 5"}>
                <span className={styles.sleeve} data-sleeve><Cover film={film} /></span>
                <span className={styles.ticket}>
                  <strong>{film.title}</strong>
                  <span>{film.year} <b>★ {film.rating.toFixed(1)}</b></span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>No matching titles. <button onClick={reset}>Show all</button></div>
        )}
        <footer className={styles.credits}>
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
            <Image src="/tmdb.svg" alt="TMDB" width={93} height={12} unoptimized />
          </a>
          Posters and film details from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
        </footer>
      </div>
    </dialog>
  );
}
