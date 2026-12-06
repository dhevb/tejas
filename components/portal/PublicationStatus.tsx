import { publicBookPublication } from "@/lib/portal/store";
import { formatInr } from "@/lib/registration/fee";

const STREAM_ORDER = [
  { id: "english", en: "English" },
  { id: "mathematics", en: "Mathematics" },
  { id: "technology", en: "Future Tech" },
] as const;

/**
 * Compact live publication summary for parents.
 * Source: tejas_learn_publication overlay via publicBookPublication() — never hardcoded.
 * Does not link to unpublished books or bypass entitlement checks.
 */
export async function PublicationStatus() {
  const publication = await publicBookPublication();
  if (!publication.ok) {
    return (
      <div className="space-y-2 text-sm leading-relaxed text-tejas-muted" role="status">
        <p>Status currently unavailable.</p>
        <p>
          This page does not claim any book is published when the live publication table cannot be read.
        </p>
      </div>
    );
  }

  const groups = STREAM_ORDER.map((stream) => {
    const books = publication.books.filter((book) => book.streamId === stream.id);
    const publishedBooks = books.filter((book) => book.published).length;
    const totalBooks = books.length;
    const publishedTests = books.reduce((sum, book) => sum + book.publishedTests, 0);
    const totalTests = books.reduce((sum, book) => sum + book.totalTests, 0);
    return { ...stream, publishedBooks, totalBooks, publishedTests, totalTests };
  }).filter((group) => group.totalBooks > 0);

  const allPublishedBooks = groups.reduce((sum, g) => sum + g.publishedBooks, 0);
  const allBooks = groups.reduce((sum, g) => sum + g.totalBooks, 0);
  const allPublishedTests = groups.reduce((sum, g) => sum + g.publishedTests, 0);
  const allTests = groups.reduce((sum, g) => sum + g.totalTests, 0);

  return (
    <div className="space-y-4 text-sm leading-relaxed text-tejas-ink">
      <p className="text-tejas-muted">
        Live counts for this environment. If a publication overlay row exists, it replaces that item’s catalog
        base status. With no overlay row, the catalog base status is used.
      </p>

      <dl className="grid gap-3 sm:grid-cols-3">
        {groups.map((group) => (
          <div key={group.id} className="rounded-2xl border border-tejas-border bg-tejas-ivory/50 p-4">
            <dt className="font-bold text-tejas-blue">{group.en}</dt>
            <dd className="mt-3 space-y-1 text-tejas-muted">
              <p>
                Books published: <span className="font-semibold text-tejas-ink">{group.publishedBooks}</span> of {group.totalBooks}
              </p>
              <p>
                Mock tests published: <span className="font-semibold text-tejas-ink">{group.publishedTests}</span> of {group.totalTests}
              </p>
            </dd>
          </div>
        ))}
      </dl>

      <p className="rounded-2xl border border-tejas-border bg-white px-4 py-3 font-semibold text-tejas-ink">
        Total: {allPublishedBooks} of {allBooks} books · {allPublishedTests} of {allTests} mock tests published
      </p>

      <p className="text-tejas-muted">
        Reading and mock tests open in the student portal only after <strong className="font-semibold text-tejas-ink">verified</strong>{" "}
        payment of {formatInr(publication.feeInr)} for that stream <strong className="font-semibold text-tejas-ink">and</strong> publication
        of the item. Reported payment is not enough.
      </p>
    </div>
  );
}
