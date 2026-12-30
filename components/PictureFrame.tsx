import Image from "next/image";
import type { Keepsake } from "@/data/shelf";
import styles from "./PictureFrame.module.css";

export default function PictureFrame({ item }: { item: Keepsake }) {
  return (
    <span className={styles.frame} data-frame={item.id}>
      <span className={styles.mount}>
        <Image src={item.image.src} alt={item.image.alt} fill unoptimized />
      </span>
    </span>
  );
}
