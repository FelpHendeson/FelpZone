"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { endSession, requireUser, safeNext, startSession } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { newId } from "@/lib/ids";
import { hashPassword, verifyPassword } from "@/lib/password";
import { validateCancel, validateDebt, validatePayment, validateSignup } from "@/lib/rules";
import {
  cancelDebt,
  createDebt,
  createGroup,
  debtFor,
  groupByInvite,
  groupFor,
  joinGroup,
  membersOf,
  payDebt,
} from "@/lib/data";

export type FormState = { error?: string } | undefined;

const fields = (form: FormData) => Object.fromEntries(form.entries()) as Record<string, unknown>;

// "bemvindo=1" faz a tela oferecer a entrada rápida com digital.
const withWelcome = (path: string) => `${path}${path.includes("?") ? "&" : "?"}bemvindo=1`;

// ---------- conta ----------

export async function signupAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = validateSignup(fields(form));
  if (!parsed.ok) return { error: parsed.error };
  const taken = await one(`SELECT 1 FROM users WHERE username = $1`, [parsed.username]);
  if (taken) return { error: "Esse usuário já existe. Escolha outro." };
  const id = newId();
  await query(`INSERT INTO users (id, username, name, password_hash) VALUES ($1, $2, $3, $4)`, [
    id,
    parsed.username,
    parsed.name,
    await hashPassword(parsed.password),
  ]);
  await startSession(id);
  redirect(withWelcome(safeNext(form.get("depois"))));
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await one<{ id: string; password_hash: string }>(
    `SELECT id, password_hash FROM users WHERE username = $1`,
    [username],
  );
  // Mesmo sem usuário, calcula um hash para não revelar quais usuários existem.
  const ok = user
    ? await verifyPassword(password, user.password_hash)
    : (await hashPassword(password), false);
  if (!user || !ok) return { error: "Usuário ou senha incorretos." };
  await startSession(user.id);
  const hasPasskey = await one(`SELECT 1 FROM passkeys WHERE user_id = $1`, [user.id]);
  const next = safeNext(form.get("depois"));
  redirect(hasPasskey ? next : withWelcome(next));
}

export async function logoutAction() {
  await endSession();
  redirect("/entrar");
}

export async function removePasskeyAction(form: FormData) {
  const user = await requireUser();
  await query(`DELETE FROM passkeys WHERE id = $1 AND user_id = $2`, [String(form.get("id")), user.id]);
  revalidatePath("/conta");
}

// ---------- grupos ----------

export async function createGroupAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  if (!name || name.length > 40) return { error: "Dê um nome ao grupo (até 40 caracteres)." };
  const id = await createGroup(user.id, name);
  redirect(`/grupos/${id}?novo=1`);
}

export async function joinGroupAction(_: FormState, form: FormData): Promise<FormState> {
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  const user = await requireUser(`/convite/${code}`);
  const group = await groupByInvite(code);
  if (!group) return { error: "Convite não encontrado. Confira o código." };
  await joinGroup(user.id, group.id);
  redirect(`/grupos/${group.id}`);
}

// ---------- dívidas ----------

export async function createDebtAction(_: FormState, form: FormData): Promise<FormState> {
  const groupId = String(form.get("groupId") ?? "");
  const user = await requireUser();
  const group = await groupFor(user.id, groupId);
  if (!group) return { error: "Você não faz parte deste grupo." };
  const members = await membersOf(groupId);
  const parsed = validateDebt(fields(form), members.map((m) => m.id));
  if (!parsed.ok) return { error: parsed.error };
  const id = await createDebt(groupId, user.id, parsed.value);
  revalidatePath(`/grupos/${groupId}`);
  redirect(`/dividas/${id}?criada=1`);
}

export async function payDebtAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const debt = await debtFor(user.id, String(form.get("debtId") ?? ""));
  if (!debt) return { error: "Dívida não encontrada." };
  if (debt.creditor_id !== user.id) return { error: "Só quem tem a receber pode marcar como paga." };
  const parsed = validatePayment(fields(form));
  if (!parsed.ok) return { error: parsed.error };
  if (!(await payDebt(debt.id, user.id, parsed.mode, parsed.note)))
    return { error: "Esta dívida já foi encerrada." };
  revalidatePath(`/dividas/${debt.id}`);
  revalidatePath(`/grupos/${debt.group_id}`);
  redirect(`/dividas/${debt.id}`);
}

export async function cancelDebtAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const debt = await debtFor(user.id, String(form.get("debtId") ?? ""));
  if (!debt) return { error: "Dívida não encontrada." };
  if (debt.creditor_id !== user.id) return { error: "Só quem tem a receber pode cancelar." };
  const parsed = validateCancel(fields(form));
  if (!parsed.ok) return { error: parsed.error };
  if (!(await cancelDebt(debt.id, user.id, parsed.reason))) return { error: "Esta dívida já foi encerrada." };
  revalidatePath(`/dividas/${debt.id}`);
  revalidatePath(`/grupos/${debt.group_id}`);
  redirect(`/dividas/${debt.id}`);
}
