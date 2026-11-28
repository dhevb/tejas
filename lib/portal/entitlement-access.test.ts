import assert from "node:assert/strict";
import test from "node:test";
import { loadCatalog } from "@/lib/portal/catalog.server";
import {
  booksForLearner,
  booksForStreamSyllabus,
  decideAccess,
  quoteFee,
  testsForBook,
} from "@/lib/portal/model";
import {
  isBookPaidByStreamEntitlement,
  isMockTestPaidByStreamEntitlement,
} from "@/lib/portal/entitlement-access";

test("Future Tech Class 6–8: Book 1 is the payable book; Book 2 stays locked", () => {
  const catalog = loadCatalog();
  for (const classLevel of [6, 7, 8] as const) {
    const learner = booksForLearner(catalog, "technology", classLevel).map((b) => b.id);
    const syllabus = booksForStreamSyllabus(catalog, "technology", classLevel).map((b) => b.id);
    assert.deepEqual(learner, ["ft-book-1"], `class ${classLevel} learner`);
    assert.deepEqual(syllabus, ["ft-book-1"], `class ${classLevel} syllabus`);

    const quote = quoteFee(catalog, "technology", classLevel);
    assert.equal(quote.status, "payable");
    if (quote.status !== "payable") return;
    assert.equal(quote.bookId, "ft-book-1");
    assert.equal(quote.amountInr, 49);
    assert.equal(quote.includedMockTests, 5);
    assert.equal(testsForBook(catalog, "ft-book-1").length, 5);

    const verifiedBook1 = [{ bookId: "ft-book-1", status: "verified" }];
    assert.equal(isBookPaidByStreamEntitlement(catalog, classLevel, "ft-book-1", verifiedBook1), true);
    assert.equal(isBookPaidByStreamEntitlement(catalog, classLevel, "ft-book-2", verifiedBook1), false);
    assert.equal(isMockTestPaidByStreamEntitlement(catalog, classLevel, "ft-book-1", verifiedBook1), true);
    assert.equal(isMockTestPaidByStreamEntitlement(catalog, classLevel, "ft-book-2", verifiedBook1), false);

    const book1Access = decideAccess({
      catalog,
      streamId: "technology",
      classLevel,
      bookId: "ft-book-1",
      bookPublished: true,
      testPublished: true,
      paid: true,
    });
    assert.equal(book1Access.ok, true);

    const book2Access = decideAccess({
      catalog,
      streamId: "technology",
      classLevel,
      bookId: "ft-book-2",
      bookPublished: true,
      testPublished: true,
      paid: true,
    });
    assert.equal(book2Access.ok, false);
    if (!book2Access.ok) assert.equal(book2Access.reason, "wrong_class");
  }
});

test("Future Tech Class 9–10: Book 2 payment unlocks Book 1 reading but not Book 1 mocks", () => {
  const catalog = loadCatalog();
  for (const classLevel of [9, 10] as const) {
    const learner = booksForLearner(catalog, "technology", classLevel).map((b) => b.id);
    const syllabus = booksForStreamSyllabus(catalog, "technology", classLevel).map((b) => b.id);
    assert.deepEqual(learner, ["ft-book-2"], `class ${classLevel} learner/payable`);
    assert.deepEqual(syllabus, ["ft-book-1", "ft-book-2"], `class ${classLevel} syllabus`);

    const quote = quoteFee(catalog, "technology", classLevel);
    assert.equal(quote.status, "payable");
    if (quote.status !== "payable") return;
    assert.equal(quote.bookId, "ft-book-2");
    assert.equal(quote.amountInr, 49);

    const verifiedBook2 = [{ bookId: "ft-book-2", status: "verified" }];
    assert.equal(isBookPaidByStreamEntitlement(catalog, classLevel, "ft-book-2", verifiedBook2), true);
    assert.equal(isBookPaidByStreamEntitlement(catalog, classLevel, "ft-book-1", verifiedBook2), true);
    assert.equal(isMockTestPaidByStreamEntitlement(catalog, classLevel, "ft-book-2", verifiedBook2), true);
    assert.equal(isMockTestPaidByStreamEntitlement(catalog, classLevel, "ft-book-1", verifiedBook2), false);

    const companionMock = decideAccess({
      catalog,
      streamId: "technology",
      classLevel,
      bookId: "ft-book-1",
      testId: "ft-b1-mt01",
      bookPublished: true,
      testPublished: true,
      paid: false,
    });
    assert.equal(companionMock.ok, false);
  }
});

test("repo catalog inventory remains 18 books / 90 mocks awaiting_approval", () => {
  const catalog = loadCatalog();
  assert.equal(catalog.books.length, 18);
  assert.equal(catalog.tests.length, 90);
  assert.equal(catalog.books.every((b) => b.publicationStatus === "awaiting_approval"), true);
  assert.equal(catalog.tests.every((t) => t.publicationStatus === "awaiting_approval"), true);
  assert.equal(catalog.books.filter((b) => b.streamId === "technology").length, 2);
  assert.equal(catalog.books.filter((b) => b.streamId === "english").length, 8);
  assert.equal(catalog.books.filter((b) => b.streamId === "mathematics").length, 8);
});
