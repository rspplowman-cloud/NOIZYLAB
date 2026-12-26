// GABRIEL's brain: no tokens, all local and free; never-to-AI refused before any model.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { chat, assertLocal, neverToAi, modelFor, BrainRefusal } from "../dist/brain.js";
import { routeTier } from "../dist/router.js";

const seen = [];
const server = http.createServer((req, res) => {
  let b = ""; req.on("data", (c) => (b += c)).on("end", () => {
    seen.push({ url: req.url, body: JSON.parse(b) });
    res.end(JSON.stringify({ model: "local-test", choices: [{ message: { content: "Status: green." } }] }));
  });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_ = `http://127.0.0.1:${server.address().port}/v1`;
after(() => server.close());

test("no tokens: paid APIs and remote hosts are refused, this machine is allowed", () => {
  for (const u of ["https://api.anthropic.com/v1", "https://api.openai.com/v1", "https://openrouter.ai/api/v1", "http://10.90.90.20:11434/v1", "https://gabriel.noizy.ai/v1"])
    assert.throws(() => assertLocal(u), (e) => e instanceof BrainRefusal && e.gate === "no_tokens", u);
  assert.match(String((() => { try { assertLocal("https://api.anthropic.com/v1"); } catch (e) { return e.message; } })()), /paid model API/);
  for (const u of ["http://127.0.0.1:11434/v1", "http://localhost:1234/v1", "http://[::1]:8088/v1"]) assert.ok(assertLocal(u));
});

test("never-to-AI: vault, consent, children and family are caught", () => {
  for (const t of ["read 10-CONSENT/actor.pdf", "show the consent_ref for take 3", "summarise NOIZYKIDZ sign-ups", "the children's voice recordings", "open the family records", "what's in 40-RECOVERY"])
    assert.ok(neverToAi(t), t);
  for (const t of ["what's red today?", "plan the Ghost site", "status"]) assert.equal(neverToAi(t), null, t);
});

test("chat: never-to-AI is refused before the model is called", async () => {
  const before = seen.length;
  await assert.rejects(chat({ url: URL_, model: "m", messages: [{ role: "user", content: "list 10-CONSENT files" }] }), (e) => e.gate === "never_to_ai");
  assert.equal(seen.length, before, "the model server never saw it");
});

test("chat: a normal turn goes to the local model", async () => {
  const r = await chat({ url: URL_, model: "everyday", messages: [{ role: "system", content: "You are GABRIEL." }, { role: "user", content: "status" }] });
  assert.equal(r.text, "Status: green."); assert.equal(r.model, "local-test");
  assert.equal(seen.at(-1).url, "/v1/chat/completions"); assert.equal(seen.at(-1).body.model, "everyday");
});

test("tiers: local models only; heavy uses the big model when set", () => {
  assert.equal(routeTier("status"), "FAST"); assert.equal(routeTier("design the architecture"), "HEAVY"); assert.equal(routeTier("hello"), "NORM");
  assert.equal(routeTier("hello", undefined, true), "FAST");
  const env = { LOCAL_MODEL: "every", LOCAL_HEAVY_MODEL: "big" };
  assert.equal(modelFor("NORM", env), "every"); assert.equal(modelFor("FAST", env), "every"); assert.equal(modelFor("HEAVY", env), "big");
  assert.throws(() => modelFor("NORM", {}), (e) => e.gate === "not_configured");
});
