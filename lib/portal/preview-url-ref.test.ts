import assert from "node:assert/strict";
import test from "node:test";
import { classifyPreviewSupabaseUrl } from "@/lib/portal/preview-url-ref";

test("preview URL classification returns only an allowed label", () => {
  assert.equal(classifyPreviewSupabaseUrl(undefined), "unavailable");
  assert.equal(classifyPreviewSupabaseUrl(""), "unavailable");
  assert.equal(classifyPreviewSupabaseUrl("not a url"), "unavailable");
  assert.equal(classifyPreviewSupabaseUrl("http://nbeslngnrsagarosuaab.supabase.co"), "unavailable");
  assert.equal(classifyPreviewSupabaseUrl("https://nbeslngnrsagarosuaab.supabase.co"), "preview-ref");
  assert.equal(classifyPreviewSupabaseUrl("https://zapccpipwxduzlnvjdmy.supabase.co"), "production-ref");
  assert.equal(classifyPreviewSupabaseUrl("https://aaaaaaaaaaaaaaaaaaaa.supabase.co"), "other");
});
