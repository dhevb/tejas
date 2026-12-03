/**
 * Bracket core — rule-neutral, pure, deterministic.
 *
 * IMPORTANT (Phase 5): TEJAS has NO official bracket rules anywhere in the
 * repository or the official brochure/invitation (single offline OMR exam,
 * class-wise prizes). Qualification, format, seeding, tie-breaks, absence and
 * disqualification are OWNER DECISIONS (see docs/BRACKET-SYSTEM-AUDIT-AND-DESIGN.md).
 * This module therefore assumes NO format: the match graph (matches + advance
 * edges) is supplied as configuration data, and this core only guarantees the
 * invariants that hold under every format:
 *
 *  - a match can only be completed by an Owner actor, exactly once
 *    (idempotency-keyed; a conflicting retry is rejected, never overwritten);
 *  - the winner must be one of the two participants;
 *  - a winner advances only after verification, only into the configured slot,
 *    and re-advancing is a safe no-op;
 *  - invalid definitions (duplicates, self-matches, cycles, dangling edges)
 *    are rejected before anything runs;
 *  - every accepted transition emits an audit event.
 *
 * Scores are deliberately NOT accepted here: a future wiring must derive them
 * server-side from attempt data, never from client-supplied values.
 */

export type BracketActorRole = "owner" | "staff" | "student";
export type BracketActor = { id: string; role: BracketActorRole };

export type MatchStatus = "scheduled" | "completed" | "verified";

export interface BracketMatch {
  id: string;
  /** Free-text label from configuration (e.g. "Group A — Match 3"). No format is implied. */
  label: string;
  /** Participant slots; null = not yet determined (e.g. awaits an advancing winner). */
  slots: [string | null, string | null];
  winner: string | null;
  status: MatchStatus;
  /** Idempotency key of the accepted completion; retries must present the same key. */
  completionKey: string | null;
}

export interface AdvanceEdge {
  fromMatchId: string;
  toMatchId: string;
  /** Which participant slot of the target match the winner feeds. */
  slot: 0 | 1;
}

export interface BracketDefinition {
  id: string;
  title: string;
  /** Qualified entrant ids. HOW entrants qualify is an Owner decision, out of scope here. */
  entrants: string[];
  matches: BracketMatch[];
  edges: AdvanceEdge[];
}

export interface BracketAuditEvent {
  at: string;
  actorId: string;
  actorRole: BracketActorRole;
  action: "complete" | "verify" | "advance";
  matchId: string;
  detail: string;
}

export class BracketError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "BracketError";
    this.code = code;
  }
}

function requireOwner(actor: BracketActor): void {
  if (!actor || actor.role !== "owner") {
    throw new BracketError("FORBIDDEN", "Bracket administration is Owner-only.");
  }
}

/** Validate a bracket definition. Returns a list of problems (empty = valid). */
export function validateBracketDefinition(def: BracketDefinition): string[] {
  const problems: string[] = [];
  if (!def.id?.trim()) problems.push("bracket id is empty");
  const entrantSet = new Set<string>();
  for (const entrant of def.entrants) {
    if (!entrant?.trim()) problems.push("entrant id is empty");
    else if (entrantSet.has(entrant)) problems.push(`duplicate entrant: ${entrant}`);
    entrantSet.add(entrant);
  }
  const matchIds = new Set<string>();
  for (const match of def.matches) {
    if (matchIds.has(match.id)) problems.push(`duplicate match id: ${match.id}`);
    matchIds.add(match.id);
    const [a, b] = match.slots;
    if (a && a === b) problems.push(`match ${match.id}: entrant cannot play itself`);
    for (const slot of match.slots) {
      if (slot && !entrantSet.has(slot)) problems.push(`match ${match.id}: unknown entrant ${slot}`);
    }
    if (match.status !== "scheduled") {
      if (!match.winner) problems.push(`match ${match.id}: ${match.status} without a winner`);
      else if (match.winner !== a && match.winner !== b) {
        problems.push(`match ${match.id}: winner is not a participant`);
      }
    }
    if (match.status === "scheduled" && match.winner) {
      problems.push(`match ${match.id}: scheduled match already has a winner`);
    }
  }
  const fedSlots = new Set<string>();
  const adjacency = new Map<string, string[]>();
  for (const edge of def.edges) {
    if (!matchIds.has(edge.fromMatchId)) problems.push(`edge from unknown match: ${edge.fromMatchId}`);
    if (!matchIds.has(edge.toMatchId)) problems.push(`edge to unknown match: ${edge.toMatchId}`);
    if (edge.fromMatchId === edge.toMatchId) problems.push(`match ${edge.fromMatchId} feeds itself`);
    const fedKey = `${edge.toMatchId}:${edge.slot}`;
    if (fedSlots.has(fedKey)) problems.push(`slot fed twice: ${fedKey}`);
    fedSlots.add(fedKey);
    adjacency.set(edge.fromMatchId, [...(adjacency.get(edge.fromMatchId) ?? []), edge.toMatchId]);
  }
  // Cycle detection (iterative DFS) — a bracket graph must be acyclic.
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map<string, number>([...matchIds].map((id) => [id, WHITE]));
  for (const start of matchIds) {
    if (color.get(start) !== WHITE) continue;
    const stack: { id: string; next: number }[] = [{ id: start, next: 0 }];
    color.set(start, GRAY);
    while (stack.length) {
      const frame = stack[stack.length - 1];
      const neighbours = adjacency.get(frame.id) ?? [];
      if (frame.next >= neighbours.length) {
        color.set(frame.id, BLACK);
        stack.pop();
        continue;
      }
      const neighbour = neighbours[frame.next++];
      if (color.get(neighbour) === GRAY) problems.push(`cycle detected at match ${neighbour}`);
      else if (color.get(neighbour) === WHITE) {
        color.set(neighbour, GRAY);
        stack.push({ id: neighbour, next: 0 });
      }
    }
  }
  return problems;
}

function clone(def: BracketDefinition): BracketDefinition {
  return {
    ...def,
    entrants: [...def.entrants],
    matches: def.matches.map((m) => ({ ...m, slots: [...m.slots] as [string | null, string | null] })),
    edges: def.edges.map((e) => ({ ...e })),
  };
}

function findMatch(def: BracketDefinition, matchId: string): BracketMatch {
  const match = def.matches.find((m) => m.id === matchId);
  if (!match) throw new BracketError("MATCH_NOT_FOUND", `No such match: ${matchId}`);
  return match;
}

export interface CompleteResult {
  def: BracketDefinition;
  event: BracketAuditEvent | null;
  /** True when this exact completion had already been applied (safe retry). */
  alreadyApplied: boolean;
}

/**
 * Complete a match. Owner-only. Idempotent on `idempotencyKey`:
 * retrying with the same key and winner is a no-op; retrying with a different
 * winner or key after completion is rejected (no silent overwrite, no race).
 */
export function completeMatch(
  def: BracketDefinition,
  matchId: string,
  winnerId: string,
  input: { actor: BracketActor; idempotencyKey: string; at: string },
): CompleteResult {
  requireOwner(input.actor);
  if (!input.idempotencyKey?.trim()) throw new BracketError("KEY_REQUIRED", "An idempotency key is required.");
  const next = clone(def);
  const match = findMatch(next, matchId);
  if (match.status !== "scheduled") {
    if (match.completionKey === input.idempotencyKey && match.winner === winnerId) {
      return { def: next, event: null, alreadyApplied: true };
    }
    throw new BracketError("ALREADY_COMPLETED", `Match ${matchId} is already ${match.status}; conflicting completion rejected.`);
  }
  const [a, b] = match.slots;
  if (!a || !b) throw new BracketError("PARTICIPANTS_NOT_SET", `Match ${matchId} does not have both participants yet.`);
  if (winnerId !== a && winnerId !== b) {
    throw new BracketError("WINNER_NOT_PARTICIPANT", `Winner ${winnerId} is not a participant of match ${matchId}.`);
  }
  match.winner = winnerId;
  match.status = "completed";
  match.completionKey = input.idempotencyKey;
  return {
    def: next,
    event: {
      at: input.at,
      actorId: input.actor.id,
      actorRole: input.actor.role,
      action: "complete",
      matchId,
      detail: `winner=${winnerId}`,
    },
    alreadyApplied: false,
  };
}

/** Verify a completed match. Owner-only; idempotent. */
export function verifyMatch(
  def: BracketDefinition,
  matchId: string,
  input: { actor: BracketActor; at: string },
): CompleteResult {
  requireOwner(input.actor);
  const next = clone(def);
  const match = findMatch(next, matchId);
  if (match.status === "verified") return { def: next, event: null, alreadyApplied: true };
  if (match.status !== "completed") {
    throw new BracketError("NOT_COMPLETED", `Match ${matchId} must be completed before verification.`);
  }
  match.status = "verified";
  return {
    def: next,
    event: {
      at: input.at,
      actorId: input.actor.id,
      actorRole: input.actor.role,
      action: "verify",
      matchId,
      detail: `winner=${match.winner}`,
    },
    alreadyApplied: false,
  };
}

/**
 * Advance a verified winner along the configured edge into the target slot.
 * Owner-only; idempotent; refuses to overwrite a different entrant.
 */
export function advanceWinner(
  def: BracketDefinition,
  fromMatchId: string,
  input: { actor: BracketActor; at: string },
): CompleteResult {
  requireOwner(input.actor);
  const next = clone(def);
  const source = findMatch(next, fromMatchId);
  if (source.status !== "verified" || !source.winner) {
    throw new BracketError("NOT_VERIFIED", `Match ${fromMatchId} must be verified before its winner advances.`);
  }
  const edge = next.edges.find((e) => e.fromMatchId === fromMatchId);
  if (!edge) return { def: next, event: null, alreadyApplied: true }; // terminal match: nothing to advance
  const target = findMatch(next, edge.toMatchId);
  const current = target.slots[edge.slot];
  if (current === source.winner) return { def: next, event: null, alreadyApplied: true };
  if (current) {
    throw new BracketError("SLOT_CONFLICT", `Target slot of match ${edge.toMatchId} already holds a different entrant.`);
  }
  target.slots[edge.slot] = source.winner;
  return {
    def: next,
    event: {
      at: input.at,
      actorId: input.actor.id,
      actorRole: input.actor.role,
      action: "advance",
      matchId: fromMatchId,
      detail: `winner=${source.winner} -> ${edge.toMatchId} slot ${edge.slot}`,
    },
    alreadyApplied: false,
  };
}
