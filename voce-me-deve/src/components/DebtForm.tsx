"use client";

import { useActionState, useState } from "react";
import { createDebtAction, type FormState } from "@/app/actions";
import { CATEGORIES, SUGGESTIONS, type Category } from "@/lib/rules";
import { FormError, SubmitButton } from "./SubmitButton";

type Member = { id: string; name: string };

export function DebtForm({ groupId, members, meId }: { groupId: string; members: Member[]; meId: string }) {
  const [state, action] = useActionState<FormState, FormData>(createDebtAction, undefined);
  const others = members.filter((m) => m.id !== meId);
  const [debtorId, setDebtorId] = useState(others[0]?.id ?? "");
  const [creditorId, setCreditorId] = useState(meId);
  const [category, setCategory] = useState<Category>("dinheiro");
  const [title, setTitle] = useState("");

  const label = (m: Member) => (m.id === meId ? `${m.name} (você)` : m.name);

  function swap() {
    setDebtorId(creditorId);
    setCreditorId(debtorId);
  }

  return (
    <form action={action} className="stack">
      <input type="hidden" name="groupId" value={groupId} />

      <fieldset className="who">
        <label>
          Quem deve
          <select name="debtorId" value={debtorId} onChange={(e) => setDebtorId(e.target.value)} required>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {label(m)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="swap" onClick={swap} aria-label="Inverter quem deve e a quem é devido">
          ⇅
        </button>
        <label>
          A quem é devido
          <select name="creditorId" value={creditorId} onChange={(e) => setCreditorId(e.target.value)} required>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {label(m)}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      {debtorId === creditorId && <p className="form-error">Escolha duas pessoas diferentes.</p>}

      <fieldset>
        <legend>O que é</legend>
        <div className="chips">
          {(Object.keys(CATEGORIES) as Category[]).map((key) => (
            <label key={key} className={`chip ${category === key ? "chip-on" : ""}`}>
              <input
                type="radio"
                name="category"
                value={key}
                checked={category === key}
                onChange={() => setCategory(key)}
              />
              {CATEGORIES[key].emoji} {CATEGORIES[key].label}
            </label>
          ))}
        </div>
      </fieldset>

      {category === "dinheiro" ? (
        <>
          <label>
            Valor
            <div className="money-input">
              <span>R$</span>
              <input name="amount" inputMode="decimal" required placeholder="50,00" autoComplete="off" />
            </div>
          </label>
          <label>
            <span>
              Do quê? <span className="muted">(opcional)</span>
            </span>
            <input
              name="title"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex.: Lanche de sexta"
            />
          </label>
        </>
      ) : (
        <label>
          O que é devido
          <input
            name="title"
            maxLength={120}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ex.: Um almoço, um abraço…"
          />
          <div className="chips chips-small">
            {SUGGESTIONS.filter((s) => s.category === category || category === "outro" || category === "favor").map(
              (s) => (
                <button key={s.title} type="button" className="chip" onClick={() => setTitle(s.title)}>
                  {s.title}
                </button>
              ),
            )}
          </div>
        </label>
      )}

      <label>
        <span>
          Observação <span className="muted">(opcional)</span>
        </span>
        <textarea name="notes" maxLength={500} rows={2} placeholder="Algum detalhe do combinado" />
      </label>

      <p className="hint">
        Depois de criada, a dívida não pode ser apagada nem editada. Só quem tem a receber pode marcar como paga ou
        cancelar.
      </p>
      <FormError message={state?.error} />
      <SubmitButton pendingText="Anotando…">Anotar dívida</SubmitButton>
    </form>
  );
}
