// Routes for the resource "team".
// This file translates between HTTP (requests, status codes, JSON) and the data module.
import { Router } from "express";
import * as store from "../data/store.js";
import { validateMember, MAX_TEAM, ROLES } from "../validation.js";

const router = Router();
const MAX_QUERY = 40;

// GET /api/team                → 200 + array of members
// GET /api/team?role=Attacker   → only this role · ?q=pika → name or nickname contains "pika"
// Both filters can be combined. An unknown role or a wrong q → 400.
router.get("/", async (req, res) => {
  // TODO 6: check the query values BEFORE they reach the database.
  // Everything in the URL is text – or an ARRAY when a key is repeated (?role=a&role=b).
  const { role, q } = req.query;

  if (role !== undefined && (typeof role !== "string" || !ROLES.includes(role))) {
    return res.status(400).json({ error: `role must be one of: ${ROLES.join(", ")}.` });
  }
  if (q !== undefined && (typeof q !== "string" || q.trim().length > MAX_QUERY)) {
    return res.status(400).json({ error: `q must be a text with at most ${MAX_QUERY} characters.` });
  }

  // only checked values go on; an empty ?q= means "no search"
  res.json(await store.getAll({ role, q: q?.trim() || undefined }));
});

// POST /api/team               → 201 + member · 400 invalid data · 409 team full or duplicate
router.post("/", async (req, res) => {
  // TODO 3, in this order:
  // 1. validate first – wrong data is always 400, even when the team is full
  const { errors, value } = validateMember(req.body);
  if (!value) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }

  // 2. the team rules – the data is fine, but it conflicts with the team → 409
  if ((await store.count()) >= MAX_TEAM) {
    return res.status(409).json({ error: `The team is full (${MAX_TEAM} of ${MAX_TEAM}).` });
  }
  if (await store.getById(value.id)) {
    return res.status(409).json({ error: `${capitalize(value.name)} is already in the team.` });
  }

  // 3. store the validated value, NOT req.body (unknown fields such as isAdmin are gone)
  const member = await store.add(value);
  res.status(201).location(`/api/team/${member.id}`).json(member);
});

// DELETE /api/team/25          → 204 (no body), or 404
router.delete("/:id", async (req, res) => {
  // TODO 4: req.params.id is a string – store.remove compares with Number(id),
  //         so "abc" simply finds nothing → 404
  const existed = await store.remove(req.params.id);
  if (!existed) {
    return res.status(404).json({ error: "This Pokémon is not in the team." });
  }
  res.sendStatus(204); // 204 = success without a body
});

// "mr-mime" → "Mr-mime" (for the messages)
function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default router;
