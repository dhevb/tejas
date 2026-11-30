import { publicBookPublication } from "@/lib/portal/store";
import { formatInr } from "@/lib/registration/fee";
import { Bilingual } from "@/components/shared/Hindi";

const STREAM_ORDER = [
  { id: "english", en: "English", hi: "अंग्रेज़ी" },
  { id: "mathematics", en: "Mathematics", hi: "गणित" },
  { id: "technology", en: "Future Tech", hi: "फ्यूचर टेक" },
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
        <p><Bilingual text="Status currently unavailable. / स्थिति इस समय उपलब्ध नहीं है।" /></p>
        <p>
          This page does not claim any book is published when the live publication table cannot be read.{" "}
          <Bilingual text="/ प्रकाशन तालिका पढ़ी नहीं जा सकी, इसलिए कोई पुस्तक प्रकाशित नहीं बताई गई।" />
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
        Live counts from the publication table for this environment. Catalog defaults stay closed until an
        approved overlay marks an item published. <Bilingual text="/ इस वातावरण की प्रकाशन तालिका से जीवित संख्याएँ।" />
      </p>

      <dl className="grid gap-3 sm:grid-cols-3">
        {groups.map((group) => (
          <div key={group.id} className="rounded-2xl border border-tejas-border bg-tejas-ivory/50 p-4">
            <dt className="font-bold text-tejas-blue">
              {group.en}
              <span lang="hi" className="mt-0.5 block font-hindi text-sm font-semibold text-tejas-ink">{group.hi}</span>
            </dt>
            <dd className="mt-3 space-y-1 text-tejas-muted">
              <p>
                Books published: <span className="font-semibold text-tejas-ink">{group.publishedBooks}</span> of {group.totalBooks}
              </p>
              <p lang="hi" className="font-hindi text-xs">
                प्रकाशित पुस्तकें: {group.publishedBooks} / {group.totalBooks}
              </p>
              <p>
                Mock tests published: <span className="font-semibold text-tejas-ink">{group.publishedTests}</span> of {group.totalTests}
              </p>
              <p lang="hi" className="font-hindi text-xs">
                प्रकाशित मॉक टेस्ट: {group.publishedTests} / {group.totalTests}
              </p>
            </dd>
          </div>
        ))}
      </dl>

      <p className="rounded-2xl border border-tejas-border bg-white px-4 py-3 font-semibold text-tejas-ink">
        Total: {allPublishedBooks} of {allBooks} books · {allPublishedTests} of {allTests} mock tests published
        <span lang="hi" className="mt-1 block font-hindi text-sm font-medium text-tejas-muted">
          कुल: {allPublishedBooks}/{allBooks} पुस्तकें · {allPublishedTests}/{allTests} मॉक टेस्ट प्रकाशित
        </span>
      </p>

      <p className="text-tejas-muted">
        Reading and mock tests open in the student portal only after <strong className="font-semibold text-tejas-ink">verified</strong>{" "}
        payment of {formatInr(publication.feeInr)} for that stream <strong className="font-semibold text-tejas-ink">and</strong> publication
        of the item. Reported payment is not enough.{" "}
        <Bilingual text={`/ पढ़ने और मॉक टेस्ट के लिए सत्यापित भुगतान (${formatInr(publication.feeInr)} प्रति विषय) और प्रकाशन दोनों आवश्यक हैं। केवल रिपोर्ट किया गया भुगतान पर्याप्त नहीं है।`} />
      </p>
    </div>
  );
}
