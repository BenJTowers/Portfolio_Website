import type { Volume } from "@/data/shelf";
import styles from "./BookSpine.module.css";

// The shelf and the turning book use the same leather and title placement.
export default function BookSpine({ book }: { book: Volume }) {
  return (
    <span className={styles.spine} data-binding={book.color}>
      <strong>{book.spine ?? book.title}</strong>
    </span>
  );
}
