import { describe, expect, it } from "vitest";
import { moneyBalances, parseAmountToCents, validateCancel, validateDebt, validatePayment, validateSignup } from "./rules";

describe("parseAmountToCents", () => {
  it.each([
    ["50", 5000],
    ["50,5", 5050],
    ["12,90", 1290],
    ["R$ 1.234,56", 123456],
    ["1.000", 100000],
    ["7.5", 750],
  ])("%s → %d", (input, cents) => expect(parseAmountToCents(input)).toBe(cents));

  it.each(["", "0", "abc", "-5", "1,234", "12,345"])("rejeita %j", (input) =>
    expect(parseAmountToCents(input)).toBeNull(),
  );
});

describe("validateDebt", () => {
  const members = ["ana", "bia"];
  const base = { debtorId: "ana", creditorId: "bia", category: "dinheiro", amount: "50" };

  it("aceita dinheiro sem descrição", () => {
    const r = validateDebt(base, members);
    expect(r).toEqual({
      ok: true,
      value: { debtorId: "ana", creditorId: "bia", category: "dinheiro", title: "Dinheiro", amountCents: 5000, notes: null },
    });
  });

  it("exige que as duas pessoas sejam do grupo e diferentes", () => {
    expect(validateDebt({ ...base, debtorId: "zé" }, members).ok).toBe(false);
    expect(validateDebt({ ...base, creditorId: "ana" }, members).ok).toBe(false);
  });

  it("favor precisa dizer o que é e não tem valor", () => {
    expect(validateDebt({ ...base, category: "carinho", amount: "" }, members).ok).toBe(false);
    const r = validateDebt({ ...base, category: "carinho", title: "Um abraço", amount: "99" }, members);
    expect(r.ok && r.value.amountCents).toBe(null);
  });

  it("dinheiro precisa de valor válido", () => {
    expect(validateDebt({ ...base, amount: "nada" }, members).ok).toBe(false);
  });
});

describe("pagamento e cancelamento", () => {
  it("troca exige dizer o que foi dado", () => {
    expect(validatePayment({ mode: "troca", note: " " }).ok).toBe(false);
    expect(validatePayment({ mode: "troca", note: "um jantar" })).toEqual({ ok: true, mode: "troca", note: "um jantar" });
    expect(validatePayment({ mode: "conforme" })).toEqual({ ok: true, mode: "conforme", note: null });
    expect(validatePayment({ mode: "outro" }).ok).toBe(false);
  });

  it("cancelar exige motivo", () => {
    expect(validateCancel({ reason: "" }).ok).toBe(false);
    expect(validateCancel({ reason: "anotamos em dobro" }).ok).toBe(true);
  });
});

describe("validateSignup", () => {
  it("normaliza usuário e exige senha de 8+", () => {
    expect(validateSignup({ name: "Ana", username: " Ana.Souza ", password: "12345678" })).toEqual({
      ok: true,
      name: "Ana",
      username: "ana.souza",
      password: "12345678",
    });
    expect(validateSignup({ name: "Ana", username: "ana", password: "curta" }).ok).toBe(false);
    expect(validateSignup({ name: "Ana", username: "a b", password: "12345678" }).ok).toBe(false);
  });
});

describe("moneyBalances", () => {
  it("soma só dívidas de dinheiro em aberto, do ponto de vista do usuário", () => {
    const debts = [
      { debtor_id: "bia", creditor_id: "ana", amount_cents: 5000, status: "aberta" },
      { debtor_id: "ana", creditor_id: "bia", amount_cents: 2000, status: "aberta" },
      { debtor_id: "bia", creditor_id: "ana", amount_cents: 9999, status: "paga" },
      { debtor_id: "bia", creditor_id: "ana", amount_cents: null, status: "aberta" },
      { debtor_id: "ana", creditor_id: "caio", amount_cents: 1500, status: "aberta" },
    ];
    const b = moneyBalances("ana", debts);
    expect(b.get("bia")).toBe(3000);
    expect(b.get("caio")).toBe(-1500);
  });
});
