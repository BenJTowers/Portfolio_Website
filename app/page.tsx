import Bookshelf from "@/components/Bookshelf";
import { contacts, email, jobs, portrait, projectBooks } from "@/data/shelf";

export default function Home() {
  return (
    <>
      <Bookshelf />
      <noscript>
        <main className="text-portfolio">
          <h1>Ben Towers · Software Engineer</h1>
          <p>{portrait.summary}</p>
          <nav aria-label="Contact Ben">
            {contacts.map(({ name, href }) => (
              <a key={name} href={href}>{name === "Gmail" ? email : name}</a>
            ))}
          </nav>
          {[
            { heading: "Experience", books: jobs },
            { heading: "Projects", books: projectBooks },
          ].map(({ heading, books }) => (
            <section key={heading}>
              <h2>{heading}</h2>
              {books.map((book) => (
                <article key={book.id}>
                  <h3>{book.title}</h3>
                  <p>{[book.imprint, book.detail].filter(Boolean).join(" · ")}</p>
                  <p>{book.preview}</p>
                  {book.demo && <a href={book.demo}>Live demo</a>}
                </article>
              ))}
            </section>
          ))}
        </main>
      </noscript>
    </>
  );
}
