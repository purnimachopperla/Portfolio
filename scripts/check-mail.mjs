#!/usr/bin/env node
/**
 * Brevo pipeline diagnostic.
 *
 *   npm run check:mail          # read-only checks
 *   npm run check:mail -- --send  # also sends one real test email
 *
 * The contact form has exactly four ways to fail, and the 401 Brevo returns
 * for most of them says nothing useful. This walks them in order and names the
 * one that is actually wrong:
 *
 *   1. env vars missing
 *   2. key rejected because this machine's IP isn't authorised
 *   3. key invalid
 *   4. sender address not verified on the account
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

/** Minimal .env reader — no dependency, and it must run before Next exists. */
function loadEnv(file) {
  const p = path.join(ROOT, file);
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m) continue;
    const [, key, rawValue] = m;
    if (process.env[key] !== undefined) continue;
    process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}
loadEnv(".env.local");
loadEnv(".env");

const C = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
};
const ok = (m) => console.log(`${C.green}  PASS${C.reset}  ${m}`);
const bad = (m) => console.log(`${C.red}  FAIL${C.reset}  ${m}`);
const warn = (m) => console.log(`${C.yellow}  WARN${C.reset}  ${m}`);
const note = (m) => console.log(`${C.dim}        ${m}${C.reset}`);
const head = (m) => console.log(`\n${C.bold}${m}${C.reset}`);

const KEY = process.env.BREVO_API_KEY;
const SENDER = process.env.BREVO_SENDER_EMAIL;
const SENDER_NAME = process.env.BREVO_SENDER_NAME || "Portfolio";
const TO = process.env.CONTACT_TO_EMAIL;

function api(pathname, init = {}) {
  return fetch(`https://api.brevo.com/v3${pathname}`, {
    ...init,
    headers: {
      "api-key": KEY,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

/** Brevo returns a plain 401 for an IP block; the message is the only tell. */
function isIpBlock(body) {
  return /unrecognised IP|authorised_ips|unrecognized IP/i.test(
    JSON.stringify(body ?? "")
  );
}

function ipBlockAdvice(body) {
  const ip = (JSON.stringify(body ?? "").match(/(\d+\.\d+\.\d+\.\d+)/) || [])[1];
  bad(`Brevo is refusing this key from this machine's IP${ip ? ` (${ip})` : ""}.`);
  console.log(`
${C.bold}  This is an account setting, not a code problem.${C.reset}

  Fix it here:  ${C.cyan}https://app.brevo.com/security/authorised_ips${C.reset}

  ${C.bold}Turn the "Authorised IPs" restriction OFF.${C.reset} Do not just add this
  one IP: a home/office IP changes, and a serverless host (Vercel, Netlify,
  Cloudflare) uses a different outbound IP on nearly every invocation, so
  there is no address you could add that keeps working in production.

  Brevo usually emails a confirmation link when you change this — click it,
  then run this check again.
`);
}

head("1. Environment");
let fatal = false;
for (const [name, value] of [
  ["BREVO_API_KEY", KEY],
  ["BREVO_SENDER_EMAIL", SENDER],
  ["CONTACT_TO_EMAIL", TO],
]) {
  if (value) ok(`${name} is set`);
  else {
    bad(`${name} is missing (add it to .env.local)`);
    fatal = true;
  }
}
if (fatal) {
  console.log(
    `\n${C.red}Stopping: the form will accept messages but silently not email them.${C.reset}\n`
  );
  process.exit(1);
}

head("2. API key and IP authorisation");
let account;
try {
  const res = await api("/account");
  const body = await res.json().catch(() => null);

  if (res.ok) {
    account = body;
    ok(`Key accepted — account: ${body?.companyName || body?.email || "(unnamed)"}`);
  } else if (res.status === 401 && isIpBlock(body)) {
    ipBlockAdvice(body);
    process.exit(1);
  } else if (res.status === 401) {
    bad("Key rejected as invalid.");
    note("Create a fresh key at https://app.brevo.com/settings/keys/api");
    process.exit(1);
  } else {
    bad(`Unexpected ${res.status}: ${JSON.stringify(body)?.slice(0, 200)}`);
    process.exit(1);
  }
} catch (e) {
  bad(`Could not reach Brevo: ${e.message}`);
  process.exit(1);
}

head("3. Sender verification");
try {
  const res = await api("/senders");
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    warn(`Could not list senders (${res.status}) — skipping this check.`);
  } else {
    const senders = body?.senders ?? [];
    const match = senders.find(
      (s) => String(s.email).toLowerCase() === String(SENDER).toLowerCase()
    );
    if (!match) {
      bad(`${SENDER} is not a sender on this account.`);
      note("Brevo only sends from a verified sender or a verified domain.");
      note("Add it at https://app.brevo.com/senders");
      note(`Known senders: ${senders.map((s) => s.email).join(", ") || "(none)"}`);
    } else if (match.active === false) {
      bad(`${SENDER} exists but is not verified yet.`);
      note("Check that inbox for Brevo's confirmation email.");
    } else {
      ok(`${SENDER} is a verified sender`);
    }
  }
} catch (e) {
  warn(`Sender check failed: ${e.message}`);
}

head("4. Plan");
if (account?.plan) {
  for (const p of [].concat(account.plan)) {
    const left = p.credits ?? p.creditsType ?? "?";
    note(`${p.type ?? "plan"} — credits: ${left}`);
  }
  ok("Plan readable");
} else {
  warn("No plan info returned.");
}

if (process.argv.includes("--send")) {
  head("5. Live send");
  const res = await api("/smtp/email", {
    method: "POST",
    body: JSON.stringify({
      sender: { email: SENDER, name: SENDER_NAME },
      to: [{ email: TO }],
      subject: "Portfolio contact form — test",
      htmlContent:
        "<p>This is an automated test from <code>npm run check:mail</code>. " +
        "If you are reading it, the contact form can deliver mail.</p>",
    }),
  });
  const body = await res.json().catch(() => null);
  if (res.ok) {
    ok(`Sent to ${TO} (messageId ${body?.messageId ?? "?"}) — check that inbox.`);
  } else if (res.status === 401 && isIpBlock(body)) {
    ipBlockAdvice(body);
    process.exit(1);
  } else {
    bad(`Send failed ${res.status}: ${JSON.stringify(body)?.slice(0, 300)}`);
    process.exit(1);
  }
} else {
  console.log(
    `\n${C.dim}Read-only run. Add ${C.reset}${C.bold}-- --send${C.reset}${C.dim} to send a real test email.${C.reset}`
  );
}

console.log(`\n${C.green}${C.bold}Done.${C.reset}\n`);
