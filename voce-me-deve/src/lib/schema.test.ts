import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { SCHEMA } from "./schema";

// Testa as travas que vivem no próprio banco: valem mesmo que alguém
// esqueça uma checagem no código do app.

let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  for (const statement of SCHEMA) await db.query(statement);
  await db.query(`INSERT INTO users (id, username, name, password_hash) VALUES
    ('ana', 'ana', 'Ana', 'x'), ('bia', 'bia', 'Bia', 'x')`);
  await db.query(`INSERT INTO groups (id, name, invite_code, created_by) VALUES ('g', 'Nós', 'ABC', 'ana')`);
}, 30_000);

let n = 0;
let debtId: string;
beforeEach(async () => {
  debtId = `d${++n}`;
  await db.query(
    `INSERT INTO debts (id, group_id, debtor_id, creditor_id, created_by, category, title, amount_cents)
     VALUES ($1, 'g', 'bia', 'ana', 'bia', 'dinheiro', 'Lanche', 5000)`,
    [debtId],
  );
});

describe("dívidas no banco", () => {
  it("não podem ser apagadas", async () => {
    await expect(db.query(`DELETE FROM debts WHERE id = $1`, [debtId])).rejects.toThrow(/não podem ser apagados/);
  });

  it("não podem ter o combinado alterado", async () => {
    await expect(db.query(`UPDATE debts SET amount_cents = 1 WHERE id = $1`, [debtId])).rejects.toThrow();
  });

  it("só o credor encerra", async () => {
    await expect(
      db.query(
        `UPDATE debts SET status = 'paga', closed_at = now(), closed_by = 'bia', payment_mode = 'conforme' WHERE id = $1`,
        [debtId],
      ),
    ).rejects.toThrow(/Só quem tem a receber/);
  });

  it("pagamento em troca exige dizer o quê", async () => {
    await expect(
      db.query(
        `UPDATE debts SET status = 'paga', closed_at = now(), closed_by = 'ana', payment_mode = 'troca' WHERE id = $1`,
        [debtId],
      ),
    ).rejects.toThrow();
  });

  it("cancelamento exige motivo", async () => {
    await expect(
      db.query(`UPDATE debts SET status = 'cancelada', closed_at = now(), closed_by = 'ana' WHERE id = $1`, [debtId]),
    ).rejects.toThrow();
  });

  it("encerra uma vez só", async () => {
    await db.query(
      `UPDATE debts SET status = 'paga', closed_at = now(), closed_by = 'ana', payment_mode = 'troca',
       payment_note = 'um jantar' WHERE id = $1`,
      [debtId],
    );
    await expect(
      db.query(
        `UPDATE debts SET status = 'cancelada', closed_by = 'ana', cancel_reason = 'mudei de ideia' WHERE id = $1`,
        [debtId],
      ),
    ).rejects.toThrow(/já foi encerrada/);
  });

  it("o histórico não pode ser apagado nem alterado", async () => {
    await db.query(`INSERT INTO debt_events (id, debt_id, actor_id, kind) VALUES ($1, $2, 'bia', 'criada')`, [
      `e${n}`,
      debtId,
    ]);
    await expect(db.query(`DELETE FROM debt_events WHERE id = $1`, [`e${n}`])).rejects.toThrow();
    await expect(db.query(`UPDATE debt_events SET kind = 'x' WHERE id = $1`, [`e${n}`])).rejects.toThrow();
  });

  it("ninguém deve para si mesmo", async () => {
    await expect(
      db.query(
        `INSERT INTO debts (id, group_id, debtor_id, creditor_id, created_by, category, title)
         VALUES ('self', 'g', 'ana', 'ana', 'ana', 'carinho', 'Um abraço')`,
      ),
    ).rejects.toThrow();
  });
});
