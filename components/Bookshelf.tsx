"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { contacts, degree, email, honors, jobs, portrait, projectBooks } from "@/data/shelf";
import type { ShelfItem, Volume } from "@/data/shelf";
import FilmShelf, { VideoStore } from "./FilmShelf";
import Reader, { type Selection } from "./Reader";
import BookSpine from "./BookSpine";
import PictureFrame from "./PictureFrame";
import styles from "./Bookshelf.module.css";

const levels = [
  { id: "keepsakes", name: "Introduction" },
  { id: "experience", name: "Experience" },
  { id: "projects", name: "Projects" },
  { id: "films", name: "Film Shelf" },
  { id: "contact", name: "Contact" },
];

function goToShelf(index: number) {
  if (!levels[index]) return;
  const target = document.getElementById(levels[index].id);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "start" });
}

function Shelf({ index, children }: { index: number; children: ReactNode }) {
  const level = levels[index];
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(index === 0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.intersectionRatio > 0.6);
    }, { threshold: 0.6 });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={section}
      id={level.id}
      className={styles.level}
      aria-label={level.name}
      tabIndex={-1}
    >
      <div className={styles.bay} data-bay>
        {index === 0 ? (
          <div className={styles.name}>
            <h1>Ben Towers</h1>
            <p>Software Engineer</p>
          </div>
        ) : (
          <h2 className={styles.title}>{level.name}</h2>
        )}
        {children}
      </div>
      <nav className={styles.ledge} inert={!active} aria-label={level.name + " shelf navigation"}>
        {[index - 1, index + 1].map((target) => levels[target] && (
          <button
            key={target}
            className={styles.plate}
            onClick={() => goToShelf(target)}
            aria-label={`Move ${target < index ? "up" : "down"} to ${levels[target].name}`}
          >
            <i className={target < index ? styles.up : styles.down} aria-hidden="true" />
            {levels[target].name}
          </button>
        ))}
      </nav>
    </section>
  );
}

function ContactShelf() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyEmail() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setCopyState("copied");
      timer.current = window.setTimeout(() => setCopyState("idle"), 2500);
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <>
      <div className={styles.copyStatus} role="status">
        {copyState === "copied" && "Email address copied!"}
        {copyState === "manual" && <>Copy manually: <span>{email}</span></>}
      </div>
      <nav className={styles.statues} aria-label="Contact Ben">
        {contacts.map(({ name, href }) => name === "Gmail" ? (
          <button
            key={name}
            type="button"
            data-contact={name}
            onClick={copyEmail}
            aria-label="Gmail: copy email address"
            title="Copy email address"
          >
            <span>{copyState === "copied" ? "Copied!" : name}</span>
          </button>
        ) : (
          <a key={name} href={href} data-contact={name} aria-label={`Ben Towers on ${name}`}>
            <span>{name}</span>
          </a>
        ))}
      </nav>
    </>
  );
}

// [left edge, width] in books.webp, excluding overhanging corners of adjacent covers.
const fillerSpines = [
  [18, 172], [213, 75], [295, 135], [431, 115], [550, 127], [679, 116],
  [799, 90], [898, 149], [1051, 108], [1160, 118], [1280, 137], [1419, 58],
  [1503, 98], [1622, 110], [1750, 140], [1894, 94],
];
const groups = [
  [0, 1, 2], [5, 6, 7], [4, 3, 11], [12, 14, 13], [9, 10, 8], [15, 3, 2],
];

function Filler({ index }: { index: number }) {
  return (
    <div className={styles.filler} aria-hidden="true">
      {groups[index % groups.length].map((id) => {
        const [x, width] = fillerSpines[id];
        return <span key={id} style={{ "--x": x, "--w": width } as CSSProperties} />;
      })}
    </div>
  );
}

export default function Bookshelf() {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [storeOpen, setStoreOpen] = useState(false);
  const storeLatch = useRef<HTMLButtonElement>(null);
  const door = useRef<HTMLDivElement>(null);
  const cabinet = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!storeOpen) return;
    const button = storeLatch.current;
    // Restore focus after React removes inert from the bookshelf.
    return () => button?.focus({ preventScroll: true });
  }, [storeOpen]);

  useEffect(() => {
    if (selection || storeOpen) return;
    const shelves = cabinet.current!;
    let accumulated = 0;
    let lastWheel = 0;
    let moved = false;

    function currentShelf() {
      return Math.round(shelves.scrollTop / shelves.querySelector("section")!.offsetHeight);
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();

      // Treat the tail of one trackpad gesture as part of the original turn.
      const elapsed = event.timeStamp - lastWheel;
      const delta = event.deltaY * (event.deltaMode === 0 ? 1 : 40);
      lastWheel = event.timeStamp;
      if (elapsed > 180 || accumulated * delta < 0) {
        accumulated = 0;
        moved = false;
      }
      if (moved) return;
      accumulated += delta;
      if (Math.abs(accumulated) < 32) return;
      moved = true;
      goToShelf(currentShelf() + Math.sign(accumulated));
    }

    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const current = currentShelf();
      const targets: Record<string, number> = {
        ArrowDown: current + 1, PageDown: current + 1, End: levels.length - 1,
        ArrowUp: current - 1, PageUp: current - 1, Home: 0,
      };
      if (!(event.key in targets)) return;
      event.preventDefault();
      goToShelf(targets[event.key]);
    }
    shelves.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", navigate);
    return () => {
      shelves.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", navigate);
    };
  }, [selection, storeOpen]);

  function trigger(item: ShelfItem) {
    return {
      "aria-haspopup": "dialog" as const,
      "data-taken": selection?.item === item,
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        const from = event.currentTarget;
        const source = from.querySelector<HTMLElement>("[data-sleeve]") ?? from;
        setSelection({
          item, from, source,
          origin: source.getBoundingClientRect(),
          cloth: getComputedStyle(from).getPropertyValue("--cloth"),
        });
      },
    };
  }

  function collection(items: Volume[], start = 0) {
    return (
      <div className={styles.collection}>
        <Filler index={start} />
        {items.map((book, index) => (
          <Fragment key={book.id}>
            <button
              className={styles.book}
              data-color={book.color}
              aria-label={book.title + ", " + book.imprint}
              title={book.preview}
              {...trigger(book)}
            >
              <BookSpine book={book} />
            </button>
            <Filler index={start + index + 1} />
          </Fragment>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className={styles.door} ref={door} inert={storeOpen}>
        <main
          ref={cabinet}
          className={styles.library}
          data-open={!!selection || storeOpen}
          aria-label="Ben’s bookshelf"
        >
          <div className={styles.crown} aria-hidden="true" />
          <Shelf index={0}>
            <div className={styles.keepsakes}>
              <div className={styles.plant} aria-hidden="true" />
              <button className={styles.portrait} aria-label="About Ben Towers and contact links" {...trigger(portrait)}>
                <PictureFrame item={portrait} />
              </button>
              <button className={styles.degree} aria-label="View University of Victoria degree illustration" {...trigger(degree)}>
                <PictureFrame item={degree} />
              </button>
              <button className={styles.trophy} aria-label={honors.title} {...trigger(honors)}>
                <span>Awards</span>
              </button>
            </div>
          </Shelf>
          <Shelf index={1}>{collection(jobs)}</Shelf>
          <Shelf index={2}>{collection(projectBooks, 4)}</Shelf>
          <Shelf index={3}>
            <FilmShelf trigger={trigger} latch={storeLatch} onOpen={() => setStoreOpen(true)} />
          </Shelf>
          <Shelf index={4}><ContactShelf /></Shelf>
          <div className={styles.base} aria-hidden="true" />
        </main>
      </div>
      {storeOpen && (
        <VideoStore trigger={trigger} door={door} onClose={() => setStoreOpen(false)} />
      )}
      {selection && (
        <Reader
          selection={selection}
          onClose={() => {
            setSelection(null);
            selection.from.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
