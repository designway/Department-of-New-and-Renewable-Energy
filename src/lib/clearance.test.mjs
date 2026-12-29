import test from "node:test";
import assert from "node:assert/strict";
import { allowedActions, applyAction, createRequest, hasCertificate, isComplete, seedState, seedTypes, sla } from "./clearance.ts";

const citizen = { id: "c", name: "Citizen", role: "applicant" };
const officer = { id: "o", name: "Officer", role: "officer" };
const director = { id: "d", name: "Director", role: "admin" };
const byId = (id) => seedTypes.find((t) => t.id === id);
const request = (...ids) =>
  createRequest({ types: ids.map(byId), project: {}, documents: {}, contact: "", applicantName: "Citizen" }, 1, citizen);

test("a request goes through referral, objection and director approval", () => {
  let r = request("CT-02", "CT-04");
  const act = (item, action, actor, note) => (r = applyAction(r, item, action, actor, note));

  act("1", "start", officer);
  assert.throws(() => act("1", "clear", officer), /not available/, "cannot clear before concurrence");
  act("1", "refer", officer);
  act("1", "decline", officer, "Load is too high");
  assert.ok(allowedActions(r.items[0], "officer").includes("refer"), "can refer again after a refusal");
  assert.throws(() => act("1", "object", officer, " "), /remarks/, "objection needs a reason");
  act("1", "object", officer, "Reduce the capacity");
  assert.deepEqual(allowedActions(r.items[0], "officer"), ["observe"]);
  act("1", "respond", citizen, "Capacity reduced");
  act("1", "refer", officer);
  act("1", "concur", officer);
  act("1", "recommend", officer);
  assert.ok(!allowedActions(r.items[0], "officer").includes("clear"), "officer cannot give final approval");
  act("1", "clear", director);
  assert.equal(isComplete(r), false, "one open clearance keeps the request open");

  act("2", "start", officer);
  act("2", "reject", officer, "Site is not suitable");
  assert.equal(isComplete(r), true);
  assert.equal(hasCertificate(r), true);
  assert.equal(r.audit.length, 1 + 2 + 11, "every action is in the audit trail");
});

test("no certificate when all clearances are rejected", () => {
  let r = applyAction(request("CT-04"), "1", "start", officer);
  r = applyAction(r, "1", "reject", officer, "No");
  assert.equal(isComplete(r), true);
  assert.equal(hasCertificate(r), false);
});

test("applicants cannot decide", () => {
  assert.throws(() => applyAction(request("CT-04"), "1", "start", citizen));
});

test("sample data builds and shows an overdue request", () => {
  const { requests } = seedState();
  assert.equal(requests.length, 6);
  assert.deepEqual(requests.filter((r) => r.items.some((i) => sla(r, i).overdue)).map((r) => r.project.capacity), ["100 kW"]);
});
