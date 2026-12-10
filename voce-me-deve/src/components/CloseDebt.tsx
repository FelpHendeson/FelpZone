"use client";

import { useActionState, useState } from "react";
import { cancelDebtAction, payDebtAction, type FormState } from "@/app/actions";
import { FormError, SubmitButton } from "./SubmitButton";

export function CloseDebt({ debtId, promised }: { debtId: string; promised: string }) {
  const [panel, setPanel] = useState<"none" | "pagar" | "cancelar">("none");
  const [mode, setMode] = useState<"conforme" | "troca">("conforme");
  const [payState, payAction] = useActionState<FormState, FormData>(payDebtAction, undefined);
  const [cancelState, cancelAction] = useActionState<FormState, FormData>(cancelDebtAction, undefined);

  if (panel === "none")
    return (
      <div className="row">
        <button type="button" className="btn btn-success" onClick={() => setPanel("pagar")}>
          Marcar como paga
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setPanel("cancelar")}>
          Cancelar dívida
        </button>
      </div>
    );

  if (panel === "pagar")
    return (
      <form action={payAction} className="card stack">
        <h2>Como foi pago?</h2>
        <input type="hidden" name="debtId" value={debtId} />
        <label className={`option ${mode === "conforme" ? "option-on" : ""}`}>
          <input type="radio" name="mode" value="conforme" checked={mode === "conforme"} onChange={() => setMode("conforme")} />
          <span>
            <strong>Conforme o prometido</strong>
            <span className="muted small">Pagou exatamente: {promised}</span>
          </span>
        </label>
        <label className={`option ${mode === "troca" ? "option-on" : ""}`}>
          <input type="radio" name="mode" value="troca" checked={mode === "troca"} onChange={() => setMode("troca")} />
          <span>
            <strong>Em troca de outra coisa</strong>
            <span className="muted small">Combinaram pagar de outro jeito</span>
          </span>
        </label>
        <label>
          {mode === "troca" ? "Pagou em troca de quê?" : "Observação (opcional)"}
          <textarea
            name="note"
            rows={2}
            maxLength={500}
            required={mode === "troca"}
            placeholder={mode === "troca" ? "ex.: Em vez dos R$ 50, me pagou um jantar" : ""}
          />
        </label>
        <FormError message={payState?.error} />
        <div className="row">
          <SubmitButton variant="success" pendingText="Registrando…">
            Confirmar pagamento
          </SubmitButton>
          <button type="button" className="btn btn-ghost" onClick={() => setPanel("none")}>
            Voltar
          </button>
        </div>
      </form>
    );

  return (
    <form action={cancelAction} className="card stack">
      <h2>Cancelar dívida</h2>
      <input type="hidden" name="debtId" value={debtId} />
      <label>
        Motivo
        <textarea name="reason" rows={3} maxLength={500} required placeholder="ex.: Anotamos em dobro / Perdoei 😄" />
      </label>
      <p className="hint">A dívida continua no histórico, marcada como cancelada com este motivo.</p>
      <FormError message={cancelState?.error} />
      <div className="row">
        <SubmitButton variant="danger" pendingText="Cancelando…">
          Confirmar cancelamento
        </SubmitButton>
        <button type="button" className="btn btn-ghost" onClick={() => setPanel("none")}>
          Voltar
        </button>
      </div>
    </form>
  );
}
