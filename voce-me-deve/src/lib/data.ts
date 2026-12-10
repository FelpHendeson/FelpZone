import "server-only";
import { one, query } from "./db";
import { newId, newInviteCode } from "./ids";
import type { DebtInput, PaymentMode } from "./rules";

export type Group = { id: string; name: string; invite_code: string; created_at: string };
export type Member = { id: string; name: string; username: string };
export type Debt = {
  id: string;
  group_id: string;
  debtor_id: string;
  creditor_id: string;
  created_by: string;
  category: string;
  title: string;
  amount_cents: number | null;
  notes: string | null;
  created_at: string;
  status: "aberta" | "paga" | "cancelada";
  closed_at: string | null;
  closed_by: string | null;
  payment_mode: PaymentMode | null;
  payment_note: string | null;
  cancel_reason: string | null;
};
export type DebtEvent = { id: string; actor_id: string; kind: string; detail: string | null; created_at: string };

const DEBT_COLUMNS = `id, group_id, debtor_id, creditor_id, created_by, category, title, amount_cents, notes,
  created_at::text AS created_at, status, closed_at::text AS closed_at, closed_by, payment_mode,
  payment_note, cancel_reason`;

// ---------- grupos ----------

export async function createGroup(userId: string, name: string) {
  const id = newId();
  await query(`INSERT INTO groups (id, name, invite_code, created_by) VALUES ($1, $2, $3, $4)`, [
    id,
    name,
    newInviteCode(),
    userId,
  ]);
  await query(`INSERT INTO memberships (group_id, user_id) VALUES ($1, $2)`, [id, userId]);
  return id;
}

export async function groupsOf(userId: string) {
  return query<Group & { members: number; open_debts: number }>(
    `SELECT g.id, g.name, g.invite_code, g.created_at::text AS created_at,
       (SELECT count(*)::int FROM memberships m2 WHERE m2.group_id = g.id) AS members,
       (SELECT count(*)::int FROM debts d WHERE d.group_id = g.id AND d.status = 'aberta') AS open_debts
     FROM groups g JOIN memberships m ON m.group_id = g.id
     WHERE m.user_id = $1 ORDER BY g.created_at`,
    [userId],
  );
}

/** Devolve o grupo só se o usuário fizer parte dele. */
export async function groupFor(userId: string, groupId: string) {
  return one<Group>(
    `SELECT g.id, g.name, g.invite_code, g.created_at::text AS created_at
     FROM groups g JOIN memberships m ON m.group_id = g.id
     WHERE g.id = $1 AND m.user_id = $2`,
    [groupId, userId],
  );
}

export async function groupByInvite(code: string) {
  return one<Group & { members: number }>(
    `SELECT g.id, g.name, g.invite_code, g.created_at::text AS created_at,
       (SELECT count(*)::int FROM memberships m WHERE m.group_id = g.id) AS members
     FROM groups g WHERE g.invite_code = $1`,
    [code.trim().toUpperCase()],
  );
}

export async function joinGroup(userId: string, groupId: string) {
  await query(
    `INSERT INTO memberships (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [groupId, userId],
  );
}

export async function membersOf(groupId: string) {
  return query<Member>(
    `SELECT u.id, u.name, u.username FROM memberships m JOIN users u ON u.id = m.user_id
     WHERE m.group_id = $1 ORDER BY m.joined_at`,
    [groupId],
  );
}

export async function hasPasskey(userId: string) {
  return Boolean(await one(`SELECT 1 FROM passkeys WHERE user_id = $1`, [userId]));
}

// ---------- dívidas ----------

/** Totais em aberto do usuário, por grupo: dinheiro a receber/pagar e favores. */
export async function openTotalsByGroup(userId: string) {
  const rows = await query<{
    group_id: string;
    owed_cents: number;
    owe_cents: number;
    owed_favors: number;
    owe_favors: number;
  }>(
    `SELECT group_id,
       coalesce(sum(amount_cents) FILTER (WHERE creditor_id = $1), 0)::int AS owed_cents,
       coalesce(sum(amount_cents) FILTER (WHERE debtor_id = $1), 0)::int AS owe_cents,
       count(*) FILTER (WHERE creditor_id = $1 AND amount_cents IS NULL)::int AS owed_favors,
       count(*) FILTER (WHERE debtor_id = $1 AND amount_cents IS NULL)::int AS owe_favors
     FROM debts WHERE status = 'aberta' AND (creditor_id = $1 OR debtor_id = $1)
     GROUP BY group_id`,
    [userId],
  );
  return new Map(rows.map((r) => [r.group_id, r]));
}

export async function createDebt(groupId: string, userId: string, input: DebtInput) {
  const id = newId();
  await query(
    `INSERT INTO debts (id, group_id, debtor_id, creditor_id, created_by, category, title, amount_cents, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [id, groupId, input.debtorId, input.creditorId, userId, input.category, input.title, input.amountCents, input.notes],
  );
  await addEvent(id, userId, "criada", null);
  return id;
}

export async function debtsOf(groupId: string) {
  return query<Debt>(`SELECT ${DEBT_COLUMNS} FROM debts WHERE group_id = $1 ORDER BY created_at DESC`, [groupId]);
}

/** Devolve a dívida só se o usuário for do grupo dela. */
export async function debtFor(userId: string, debtId: string) {
  return one<Debt>(
    `SELECT ${DEBT_COLUMNS} FROM debts d
     WHERE d.id = $1 AND EXISTS (SELECT 1 FROM memberships m WHERE m.group_id = d.group_id AND m.user_id = $2)`,
    [debtId, userId],
  );
}

export async function eventsOf(debtId: string) {
  return query<DebtEvent>(
    `SELECT id, actor_id, kind, detail, created_at::text AS created_at FROM debt_events
     WHERE debt_id = $1 ORDER BY created_at`,
    [debtId],
  );
}

async function addEvent(debtId: string, actorId: string, kind: string, detail: string | null) {
  await query(`INSERT INTO debt_events (id, debt_id, actor_id, kind, detail) VALUES ($1, $2, $3, $4, $5)`, [
    newId(),
    debtId,
    actorId,
    kind,
    detail,
  ]);
}

/** Só o credor encerra, e só uma dívida aberta. Devolve false se não mudou nada. */
export async function payDebt(debtId: string, userId: string, mode: PaymentMode, note: string | null) {
  const rows = await query(
    `UPDATE debts SET status = 'paga', closed_at = now(), closed_by = $2, payment_mode = $3, payment_note = $4
     WHERE id = $1 AND creditor_id = $2 AND status = 'aberta' RETURNING id`,
    [debtId, userId, mode, note],
  );
  if (rows.length === 0) return false;
  await addEvent(debtId, userId, mode === "troca" ? "paga_troca" : "paga_conforme", note);
  return true;
}

export async function cancelDebt(debtId: string, userId: string, reason: string) {
  const rows = await query(
    `UPDATE debts SET status = 'cancelada', closed_at = now(), closed_by = $2, cancel_reason = $3
     WHERE id = $1 AND creditor_id = $2 AND status = 'aberta' RETURNING id`,
    [debtId, userId, reason],
  );
  if (rows.length === 0) return false;
  await addEvent(debtId, userId, "cancelada", reason);
  return true;
}
