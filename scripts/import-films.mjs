import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";

const csv = await readFile(process.argv[2] ?? "inputs/ratings.csv", "utf8");
const rows = parse(csv, { columns: true, bom: true, skip_empty_lines: true, trim: true });
const seen = new Set();
const films = rows.map((row, index) => {
  const id = /^https:\/\/boxd\.it\/([A-Za-z0-9]+)\/?$/.exec(row["Letterboxd URI"])?.[1];
  const title = row.Name?.trim();
  const year = Number(row.Year);
  const rated = row.Date;
  const rating = Number(row.Rating);
  if (!id || !title || !/^\d{4}$/.test(row.Year) || !/^\d{4}-\d\d-\d\d$/.test(rated) ||
      !Number.isFinite(Date.parse(rated)) || new Date(rated).toISOString().slice(0, 10) !== rated ||
      !Number.isInteger(rating * 2) || rating < 0.5 || rating > 5) {
    throw new Error(`Invalid Letterboxd rating at record ${index + 1}`);
  }
  if (seen.has(id)) throw new Error(`Duplicate Letterboxd ID: ${id}`);
  seen.add(id);
  return { id, title, year, rated, rating };
});
if (!films.length) throw new Error("No ratings found");

// Keep one record per line so the next import has a readable diff.
const json = films.map((film) => "  " + JSON.stringify(film)).join(",\n");
await writeFile(new URL("../data/ratings.json", import.meta.url), "[\n" + json + "\n]\n");
const details = JSON.parse(await readFile(new URL("../data/film-details.json", import.meta.url), "utf8"));
console.log(`Imported ${films.length} ratings.`);
for (const film of films) {
  if (!details[film.id]) console.log(`Using title cover: ${film.title} (${film.year}), ${film.id}`);
}
