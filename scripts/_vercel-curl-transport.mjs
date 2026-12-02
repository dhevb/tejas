/**
 * Shared Vercel-curl transport for Preview QA helpers.
 *
 * Security invariant: session cookies, tokens, passwords, and request bodies
 * are NEVER placed in child-process argv. All headers and the JSON body are
 * carried in a curl config document fed via stdin (`--config -`), which the
 * Vercel CLI forwards to curl (same stdin channel previously used for
 * `--data-binary @-`). Generated reports must record only statuses/ids.
 */
import assert from "node:assert/strict";

function configQuote(value) {
  const text = String(value);
  if (/[\r\n]/.test(text)) {
    throw new Error("Header/body values must not contain newlines for curl config transport.");
  }
  return `"${text.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

/**
 * Build `{ args, input }` for `spawnSync(process.execPath, [vcJs, ...args], { input })`.
 * `args` contains only the route path, deployment URL, and non-secret curl flags.
 */
export function buildVercelCurlInvocation({ deployment, urlPath, method, body, cookie, extraHeaders = {} }) {
  const headers = { origin: deployment, ...extraHeaders };
  if (cookie) headers.cookie = cookie;
  const hasBody = body !== undefined;
  if (hasBody) headers["content-type"] = "application/json";

  const lines = [];
  for (const [name, value] of Object.entries(headers)) {
    lines.push(`header = ${configQuote(`${name}: ${value}`)}`);
  }
  if (hasBody) {
    lines.push(`data-binary = ${configQuote(JSON.stringify(body))}`);
  }

  const args = [
    "curl",
    urlPath,
    "--deployment",
    deployment,
    "--",
    "--silent",
    "--show-error",
    "--include",
    "--max-redirs",
    "0",
    "--request",
    method,
    "--config",
    "-",
  ];
  const input = `${lines.join("\n")}\n`;

  assertNoSecretsInArgv(args, { cookie, extraHeaders, body });
  return { args, input };
}

/** Fail loudly if any secret material would leak into child-process argv. */
export function assertNoSecretsInArgv(args, { cookie, extraHeaders = {}, body } = {}) {
  const argvText = args.join("\n");
  const secrets = [];
  if (cookie) secrets.push(cookie);
  for (const value of Object.values(extraHeaders)) {
    if (value) secrets.push(String(value));
  }
  if (body !== undefined) {
    const json = JSON.stringify(body);
    if (json && json !== "{}") secrets.push(json);
    if (body && typeof body === "object") {
      for (const value of Object.values(body)) {
        if (typeof value === "string" && value.length >= 4) secrets.push(value);
      }
    }
  }
  for (const secret of secrets) {
    if (secret && secret.length >= 4) {
      assert.ok(!argvText.includes(secret), "Secret must not appear in child-process argv.");
    }
  }
  assert.ok(!/(?:^|\n)cookie:/i.test(argvText), "Cookie header must not appear in argv.");
  return true;
}
