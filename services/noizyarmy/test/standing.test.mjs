import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { loadRoster, openArmy } from "../src/army.mjs";
import { loadOrders, tick, windowId } from "../src/standing.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const roster = loadRoster(join(HERE, "..", "..", "..", "redteam", "agents"));
const dir = mkdtempSync(join(tmpdir(), "standing-"));
const file = (orders, name = "o.json") => { const p = join(dir, name); writeFileSync(p, JSON.stringify({ orders })); return p; };
const ok = { id: "health", target: "GABRIEL", verb: "gabriel_status", every_minutes: 60 };

test("the shipped standing-orders.json is valid", () => {
  const orders = loadOrders(join(HERE, "..", "standing-orders.json"), roster);
  assert.ok(orders.length > 0);
  for (const o of orders) assert.equal(o.target, "GABRIEL");
});

test("only GABRIEL runs on his own: LUCY relays", () => {
  assert.throws(() => loadOrders(file([{ ...ok, target: "LUCY", verb: "lucy_status" }]), roster), /LUCY relays/);
  assert.throws(() => loadOrders(file([{ ...ok, target: "DREAM" }]), roster), /only GABRIEL/);
});

test("only routine verbs: risky work always waits for RSP001", () => {
  for (const verb of ["deploy_site", "delete_file", "consent_token_issue", "payout", "run_shell", "send_mail", "halt_resume"])
    assert.throws(() => loadOrders(file([{ ...ok, verb }]), roster), /not routine/, verb);
});

test("bad files run nothing: ids, clock, args, duplicates", () => {
  assert.throws(() => loadOrders(file([{ ...ok, every_minutes: 5 }]), roster), /at least 15/);
  assert.throws(() => loadOrders(file([{ ...ok, id: "Bad Id" }]), roster), /id must be/);
  assert.throws(() => loadOrders(file([{ ...ok, args: [1] }]), roster), /args must be an object/);
  assert.throws(() => loadOrders(file([ok, ok]), roster), /duplicate id/);
  assert.throws(() => loadOrders(file([{ ...ok, verb: "rm -rf /" }]), roster), /tool name/);
});

test("one task per order per window, through the real army rules", async () => {
  const army = openArmy(":memory:", roster);
  const dispatch = async (b) => { const t = army.dispatch(b, "GABRIEL"); return { status: t.duplicate ? 200 : 201, json: { task_id: t.id, ...t } }; };
  const orders = loadOrders(file([ok]), roster);
  const t0 = 3_600_000 * 100;
  const first = await tick(orders, dispatch, t0);
  assert.equal(first[0].state, "queued");
  assert.equal((await tick(orders, dispatch, t0 + 60_000))[0].already, first[0].dispatched);
  assert.notEqual((await tick(orders, dispatch, t0 + 3_600_000))[0].dispatched, undefined);
  assert.notEqual(windowId(orders[0], t0), windowId(orders[0], t0 + 3_600_000));
  assert.equal(army.verifyEvents(), -1);
  army.close();
});

test("HALT stops the tick at once", async () => {
  const sent = [];
  const dispatch = async (b) => { sent.push(b); return { status: 423, json: { error: "refused: HALTED" } }; };
  const orders = loadOrders(file([ok, { ...ok, id: "second" }]), roster);
  const log = await tick(orders, dispatch, 0);
  assert.equal(sent.length, 1);
  assert.deepEqual(log, [{ order: "health", halted: true, reason: "refused: HALTED" }]);
});
