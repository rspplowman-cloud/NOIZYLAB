#!/usr/bin/env node
// NOIZYARMY standing orders: GABRIEL's own routine jobs, run on a clock, on M2Ultra (GOD).
//
//   node src/standing.mjs            loop forever (launchd keeps it alive)
//   node src/standing.mjs --once     one tick, then exit
//   node src/standing.mjs --check    validate standing-orders.json and exit
//
// Rules (RSP001, 2026-12-26: "Keep LUCY relay"):
//   1. Only GABRIEL gets standing orders. LUCY relays; she never runs on her own.
//   2. Only ROUTINE verbs. Anything the Blackboard calls irreversible, consent or
//      money_legal is refused when the file loads, so it never even reaches the queue.
//   3. Every order goes through NOIZYARMY's front door, so HALT, the red-team profile
//      and the forbidden-tool list are checked on every dispatch. HALT = skip the tick.
//   4. One task per order per time window (correlation id), so a restart never doubles work.
//   5. The orders live in git. A new order is a pull request RSP001 approves.
//
// killSwitchHolder: RSP001 | covenant: 75/25 | canon: noizy.ai

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadRoster, riskOf } from "./army.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.NOIZYLAB_ROOT || join(here, "..", "..", "..");
export const AUTONOMOUS = new Set(["GABRIEL"]);
export const MIN_EVERY_MINUTES = 15;

/** Read and check the orders. Throws on the first bad order: a bad file runs nothing. */
export function loadOrders(file, roster) {
  const doc = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(doc.orders)) throw new Error("standing orders: expected { orders: [...] }");
  const seen = new Set();
  return doc.orders.map((o, i) => {
    const where = `order ${i + 1} (${o.id ?? "no id"})`;
    if (typeof o.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,47}$/.test(o.id)) throw new Error(`${where}: id must be lowercase letters, digits, dashes`);
    if (seen.has(o.id)) throw new Error(`${where}: duplicate id`);
    seen.add(o.id);
    const target = String(o.target || "").toUpperCase();
    if (!AUTONOMOUS.has(target)) throw new Error(`${where}: only GABRIEL runs on his own (LUCY relays)`);
    const soldier = roster.get(target);
    if (!soldier) throw new Error(`${where}: ${target} has no red-team profile`);
    if (typeof o.verb !== "string" || !/^[a-z][a-z0-9_.]{0,63}$/i.test(o.verb)) throw new Error(`${where}: verb must be a tool name`);
    if (soldier.forbidden.has(o.verb)) throw new Error(`${where}: ${target} may never use "${o.verb}"`);
    const risk = riskOf(o.verb);
    if (risk !== "routine") throw new Error(`${where}: "${o.verb}" is ${risk}, not routine. It needs RSP001's go, so it can't be a standing order`);
    if (!Number.isInteger(o.every_minutes) || o.every_minutes < MIN_EVERY_MINUTES) throw new Error(`${where}: every_minutes must be a whole number, at least ${MIN_EVERY_MINUTES}`);
    if (o.args !== undefined && (typeof o.args !== "object" || o.args === null || Array.isArray(o.args))) throw new Error(`${where}: args must be an object`);
    return { id: o.id, target, verb: o.verb, every_minutes: o.every_minutes, args: o.args || {}, why: o.why || "" };
  });
}

/** The correlation id for this order's current window. Same window = same task. */
export const windowId = (order, nowMs) => `standing:${order.id}:${Math.floor(nowMs / (order.every_minutes * 60_000))}`;

/**
 * One tick. dispatch(body) returns { status, json }. A 423 (HALT) stops the tick at once:
 * nothing else is sent until the next tick asks again.
 */
export async function tick(orders, dispatch, nowMs = Date.now()) {
  const log = [];
  for (const o of orders) {
    const body = { target: o.target, verb: o.verb, args: o.args, correlation_id: windowId(o, nowMs) };
    let r;
    try { r = await dispatch(body); } catch (e) { log.push({ order: o.id, error: e.message }); continue; }
    if (r.status === 423) { log.push({ order: o.id, halted: true, reason: r.json?.error }); break; }
    if (r.status === 201) log.push({ order: o.id, dispatched: r.json.task_id, state: r.json.state });
    else if (r.status === 200) log.push({ order: o.id, already: r.json.task_id });
    else log.push({ order: o.id, error: `${r.status}: ${r.json?.error}` });
  }
  return log;
}

export function httpDispatch(base, key) {
  const url = `${base.replace(/\/+$/, "")}/task`;
  return async (body) => {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify(body), signal: AbortSignal.timeout(15_000) });
    return { status: res.status, json: await res.json().catch(() => ({})) };
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.env.NOIZYARMY_ORDERS || join(here, "..", "standing-orders.json");
  const orders = loadOrders(file, loadRoster(join(ROOT, "redteam", "agents")));
  if (process.argv.includes("--check")) {
    for (const o of orders) console.log(`✓ ${o.id}: ${o.target} ${o.verb} every ${o.every_minutes} min`);
    process.exit(0);
  }
  const dispatch = httpDispatch(process.env.NOIZYARMY_BASE_URL || "http://127.0.0.1:9333", process.env.NOIZYARMY_KEY || process.env.NOIZY_API_KEY || "");
  const once = process.argv.includes("--once");
  do {
    for (const l of await tick(orders, dispatch)) console.log(new Date().toISOString(), JSON.stringify(l));
    if (!once) await new Promise((r) => setTimeout(r, Number(process.env.NOIZYARMY_TICK_MS || 60_000)));
  } while (!once);
}
