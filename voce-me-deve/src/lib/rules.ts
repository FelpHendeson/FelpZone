// Regras puras (sem banco), usadas pelo servidor e testadas em rules.test.ts.

export const CATEGORIES = {
  dinheiro: { label: "Dinheiro", emoji: "💸" },
  comida: { label: "Comida", emoji: "🍔" },
  carinho: { label: "Carinho", emoji: "💋" },
  passeio: { label: "Passeio", emoji: "🎡" },
  favor: { label: "Favor", emoji: "🤝" },
  outro: { label: "Outro", emoji: "✨" },
} as const;

export type Category = keyof typeof CATEGORIES;

export const SUGGESTIONS: { category: Category; title: string }[] = [
  { category: "comida", title: "Um lanche" },
  { category: "comida", title: "Um almoço" },
  { category: "comida", title: "Um jantar no restaurante" },
  { category: "carinho", title: "Um beijo" },
  { category: "carinho", title: "Um abraço" },
  { category: "carinho", title: "Uma massagem" },
  { category: "passeio", title: "Uma saída ao shopping" },
  { category: "passeio", title: "Um passeio no parque" },
  { category: "passeio", title: "Um cinema" },
  { category: "favor", title: "Lavar a louça" },
];

export const isCategory = (value: unknown): value is Category =>
  typeof value === "string" && Object.hasOwn(CATEGORIES, value);

/** "50", "50,5", "1.234,56", "R$ 12,90" → centavos. Inválido → null. */
export function parseAmountToCents(input: string): number | null {
  const cleaned = input.replace(/R\$|\s/gi, "");
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$|^\d+\.\d{1,2}$/.test(cleaned)) return null;
  let normalized: string;
  if (cleaned.includes(",")) normalized = cleaned.replace(/\./g, "").replace(",", ".");
  else if (/^\d+\.\d{1,2}$/.test(cleaned)) normalized = cleaned;
  else normalized = cleaned.replace(/\./g, "");
  const cents = Math.round(Number(normalized) * 100);
  return Number.isFinite(cents) && cents > 0 && cents <= 100_000_000_00 ? cents : null;
}

export const formatMoney = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export type DebtInput = {
  debtorId: string;
  creditorId: string;
  category: Category;
  title: string;
  amountCents: number | null;
  notes: string | null;
};

export function validateDebt(raw: Record<string, unknown>, memberIds: string[]):
  | { ok: true; value: DebtInput }
  | { ok: false; error: string } {
  const text = (key: string) => (typeof raw[key] === "string" ? (raw[key] as string).trim() : "");
  const debtorId = text("debtorId");
  const creditorId = text("creditorId");
  const category = text("category");
  let title = text("title");
  const notes = text("notes");

  if (!memberIds.includes(debtorId)) return { ok: false, error: "Escolha quem deve." };
  if (!memberIds.includes(creditorId)) return { ok: false, error: "Escolha a quem é devido." };
  if (debtorId === creditorId) return { ok: false, error: "Ninguém pode dever para si mesmo." };
  if (!isCategory(category)) return { ok: false, error: "Escolha o tipo da dívida." };

  let amountCents: number | null = null;
  if (category === "dinheiro") {
    amountCents = parseAmountToCents(text("amount"));
    if (amountCents === null) return { ok: false, error: "Informe um valor válido, como 50 ou 12,90." };
    if (!title) title = "Dinheiro";
  } else if (!title) {
    return { ok: false, error: "Diga o que é devido (ex.: um almoço, um abraço)." };
  }
  if (title.length > 120) return { ok: false, error: "A descrição pode ter até 120 caracteres." };
  if (notes.length > 500) return { ok: false, error: "A observação pode ter até 500 caracteres." };

  return { ok: true, value: { debtorId, creditorId, category, title, amountCents, notes: notes || null } };
}

export type PaymentMode = "conforme" | "troca";

export function validatePayment(raw: Record<string, unknown>):
  | { ok: true; mode: PaymentMode; note: string | null }
  | { ok: false; error: string } {
  const mode = raw.mode;
  const note = typeof raw.note === "string" ? raw.note.trim() : "";
  if (mode !== "conforme" && mode !== "troca") return { ok: false, error: "Escolha como foi pago." };
  if (mode === "troca" && !note) return { ok: false, error: "Conte o que foi dado em troca." };
  if (note.length > 500) return { ok: false, error: "O texto pode ter até 500 caracteres." };
  return { ok: true, mode, note: note || null };
}

export function validateCancel(raw: Record<string, unknown>):
  | { ok: true; reason: string }
  | { ok: false; error: string } {
  const reason = typeof raw.reason === "string" ? raw.reason.trim() : "";
  if (!reason) return { ok: false, error: "Escreva o motivo do cancelamento." };
  if (reason.length > 500) return { ok: false, error: "O motivo pode ter até 500 caracteres." };
  return { ok: true, reason };
}

export function validateSignup(raw: Record<string, unknown>):
  | { ok: true; username: string; name: string; password: string }
  | { ok: false; error: string } {
  const username = typeof raw.username === "string" ? raw.username.trim().toLowerCase() : "";
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const password = typeof raw.password === "string" ? raw.password : "";
  if (!name || name.length > 40) return { ok: false, error: "Informe seu nome (até 40 caracteres)." };
  if (!/^[a-z0-9._]{3,24}$/.test(username))
    return { ok: false, error: "O usuário deve ter de 3 a 24 caracteres: letras, números, ponto ou _." };
  if (password.length < 8) return { ok: false, error: "A senha precisa de pelo menos 8 caracteres." };
  if (password.length > 200) return { ok: false, error: "Senha longa demais." };
  return { ok: true, username, name, password };
}

/** Saldo em dinheiro entre o usuário e cada pessoa: positivo = a pessoa te deve. */
export function moneyBalances(
  userId: string,
  debts: { debtor_id: string; creditor_id: string; amount_cents: number | null; status: string }[],
) {
  const byPerson = new Map<string, number>();
  for (const d of debts) {
    if (d.status !== "aberta" || !d.amount_cents) continue;
    if (d.creditor_id === userId) byPerson.set(d.debtor_id, (byPerson.get(d.debtor_id) ?? 0) + d.amount_cents);
    else if (d.debtor_id === userId)
      byPerson.set(d.creditor_id, (byPerson.get(d.creditor_id) ?? 0) - d.amount_cents);
  }
  return byPerson;
}
