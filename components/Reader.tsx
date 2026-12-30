import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { contacts, type Keepsake, type ShelfItem, type Volume } from "@/data/shelf";
import type { Film } from "@/data/movies";
import { Cover, TapeSpine, VhsMark } from "./FilmShelf";
import BookSpine from "./BookSpine";
import PictureFrame from "./PictureFrame";
import styles from "./Reader.module.css";

export type Selection = {
  item: ShelfItem;
  from: HTMLButtonElement;
  source: HTMLElement;
  origin: DOMRect;
  cloth: string;
};

function KeepsakeView({ item }: { item: Keepsake }) {
  return (
    <article className={styles.keepsake} data-item={item.id}>
      <div className={styles.picture}>
        {item.id === "portrait" || item.id === "degree" ? (
          <PictureFrame item={item} />
        ) : (
          <Image src={item.image.src} alt={item.image.alt} fill unoptimized />
        )}
      </div>
      <div className={styles.caption}>
        <h2 id="reader-title">{item.title}</h2>
        <p>{item.summary}</p>
        {item.id === "portrait" && (
          <>
            <nav aria-label="Contact Ben">
              {contacts.map(({ name, href }) => (
                <a key={name} href={href}>{name === "Gmail" ? "Email" : name}</a>
              ))}
            </nav>
            <Image className={styles.postcard} src="/temple.webp" width={105} height={140} alt="Temple roof against a blue sky" unoptimized />
          </>
        )}
        {item.awards && <ul>{item.awards.map((name) => <li key={name}>{name}</li>)}</ul>}
      </div>
    </article>
  );
}

function Case({ film, back, flip, spine }: { film: Film; back: boolean; flip: () => void; spine: boolean }) {
  return (
    <article className={styles.case} data-back={back}>
      <div className={styles.turntable}>
        <div className={styles.pivot}>
          <div className={styles.shell}>
            <div className={styles.front} aria-hidden="true">
              <Cover film={film} />
            </div>
            <div className={styles.caseSpine} aria-hidden="true">
              {spine ? <div className={styles.art}><TapeSpine film={film} /></div> : (
                <><strong>{film.title.split(": ")[0]}</strong><VhsMark /></>
              )}
            </div>
            <div className={styles.rear} inert={!back}>
              <div className={styles.insert} tabIndex={back ? 0 : -1}>
                <div className={styles.masthead}>
                  <Cover film={film} />
                  <small>Towers Video <VhsMark /></small>
                  <h2 data-long={film.title.length > 40}>{film.title}</h2>
                </div>
                <div className={styles.blurb}>
                  <small>{film.year}{film.minutes ? " · " + film.minutes + " min" : ""}</small>
                  {film.synopsis && <p>{film.synopsis}</p>}
                  {film.director && <p className={styles.credits}>Directed by {film.director}</p>}
                  <p className={styles.credits}>{film.genres.join(" · ")}</p>
                </div>
                <div className={styles.stamp}>
                  <div>Ben’s rating <b>★ {film.rating.toFixed(1)} / 5</b></div>
                  <time dateTime={film.rated}>{film.rated}</time>
                </div>
                <footer className={styles.links}>
                  <a href={"https://boxd.it/" + film.id} target="_blank" rel="noreferrer">Letterboxd ↗</a>
                  {film.tmdb && <a href={film.tmdb} target="_blank" rel="noreferrer">TMDB ↗</a>}
                  <span aria-hidden="true">{film.id}</span>
                </footer>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button className={styles.flip} onClick={flip}>
        <span aria-hidden="true">↻</span> {back ? "Flip to front" : "Read the back"}
      </button>
    </article>
  );
}

function Spread({ book }: { book: Volume }) {
  return (
    <article className={styles.spread}>
      <div className={styles.turn}>
        <div className={styles.cover} aria-hidden="true">{book.title}</div>
        <div className={styles.inside}>
          <div className={styles.left}>
            <small>{book.kind === "job" ? "Experience" : "Projects"}</small>
            <h2 id="reader-title">{book.title}</h2>
            <p>{book.imprint}</p>
            {book.detail && <p>{book.detail}</p>}
            {book.demo && (
              <a className={styles.demo} href={book.demo} target="_blank" rel="noreferrer">
                Live demo <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
      <div className={styles.block}>
        <div className={styles.right}>
          <p>{book.description}</p>
          {book.notes && <p>{book.notes}</p>}
          <small>{book.topics.join(" · ")}</small>
        </div>
      </div>
      <div className={styles.binding} aria-hidden="true"><BookSpine book={book} /></div>
    </article>
  );
}

function measureTape(element: HTMLDialogElement, source: HTMLElement, origin: DOMRect) {
  // The controls below the case and the ticket on the rack don't travel with the tape.
  const tape = element.querySelector<HTMLElement>(`.${styles.turntable}`)!;
  const stage = element.querySelector("article")!.getBoundingClientRect();
  const height = tape.offsetHeight;
  if (!origin.height) return; // The shelf can hide a spine after a viewport change.
  const ratio = origin.height / height;
  const style = element.style;
  style.setProperty("--dx", origin.x + origin.width / 2 - element.clientWidth / 2 + "px");
  style.setProperty("--dy", origin.y + origin.height / 2 - stage.top - height / 2 + "px");
  style.setProperty("--ratio", String(ratio));
  if (source.hasAttribute("data-sleeve")) {
    style.setProperty("--ratio-x", String(origin.width / tape.offsetWidth));
  } else {
    const bay = source.closest("[data-bay]")!;
    style.setProperty("--depth", origin.width / ratio + "px");
    style.setProperty("--bay-width", bay.clientWidth * height / source.offsetHeight + "px");
    style.setProperty("--label-font", getComputedStyle(source.querySelector("strong")!).fontFamily);
  }
}

function measureShelf(element: HTMLDialogElement, from: HTMLButtonElement, origin: DOMRect) {
  const height = element.querySelector("article")!.offsetHeight;
  const centerY = (element.clientHeight + parseFloat(getComputedStyle(element).paddingTop)) / 2;
  element.style.setProperty("--dx", origin.x + origin.width / 2 - element.clientWidth / 2 + "px");
  element.style.setProperty("--dy", origin.y + origin.height / 2 - centerY + "px");
  element.style.setProperty("--ratio", String(origin.height / height));
  element.style.setProperty("--thickness", origin.width * height / origin.height + "px");
  const label = from.querySelector("strong");
  if (label) {
    const fontSize = parseFloat(getComputedStyle(label).fontSize);
    element.style.setProperty("--spine-font", fontSize * height / from.offsetHeight + "px");
  }
}

export default function Reader({ selection, onClose }: { selection: Selection; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { item, origin, cloth, from, source } = selection;
  const [closing, setClosing] = useState(false);
  const [back, setBack] = useState(false);
  const book = item.kind === "job" || item.kind === "project";
  const tape = item.kind === "film";
  const spine = tape && source === from;

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    if (tape) measureTape(element, source, origin);
    else measureShelf(element, from, origin);
    return () => element.close();
  }, [origin, from, source, tape]);

  function putBack() {
    if (closing) return;
    const element = dialog.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    // A case being turned is independent of the trip back to the shelf.
    const animations = element.getAnimations({ subtree: true }).filter(
      (animation) => !(animation instanceof CSSTransition)
    );
    // A finished pull can target the resting slot directly. If interrupted, retrace
    // the exact motion to the hovered spine, then let the shelf settle it in place.
    const interrupted = (book || tape) && animations.some((a) => a.playState === "running");
    if (tape) {
      setBack(false);
      if (!interrupted) measureTape(element, source, source.getBoundingClientRect());
    }
    if (book && !interrupted) measureShelf(element, from, from.getBoundingClientRect());
    for (const animation of animations) {
      if (book || tape) {
        animation.reverse();
        if (tape) animation.updatePlaybackRate(-1.18);
      } else {
        animation.playbackRate = -1.75;
        animation.play();
      }
    }
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (interrupted) {
        const scale = origin.height / source.getBoundingClientRect().height;
        source.animate([{ transform: `scale(${scale})` }, {}], { duration: 180, easing: "ease-out" });
      }
      onClose();
    });
  }

  return (
    <dialog
      className={styles.reader}
      ref={dialog}
      data-book={book}
      data-tape={tape ? (spine ? "spine" : "cover") : undefined}
      data-closing={closing}
      aria-label={item.kind === "film" ? item.title : undefined}
      aria-labelledby={item.kind === "film" ? undefined : "reader-title"}
      style={{ "--cloth": cloth } as CSSProperties}
      onCancel={(event) => {
        event.preventDefault();
        putBack();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) putBack();
      }}
    >
      <button className={styles.close} onClick={putBack}>Put back <span aria-hidden="true">×</span></button>
      <div className={styles.stage}>
        {item.kind === "keepsake" ? <KeepsakeView item={item} />
          : item.kind === "film" ? <Case film={item} spine={spine} back={back} flip={() => !closing && setBack(!back)} />
          : <Spread book={item} />}
      </div>
    </dialog>
  );
}
