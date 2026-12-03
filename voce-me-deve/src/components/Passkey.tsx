"use client";

import { browserSupportsWebAuthn, startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

async function postJson(url: string, body?: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Algo deu errado. Tente de novo.");
  return data;
}

// Cancelar o pedido de digital não é um erro que valha mostrar.
const cancelled = (error: unknown) =>
  error instanceof Error && (error.name === "NotAllowedError" || error.name === "AbortError");

const noSubscribe = () => () => {};

/** null no servidor (ainda não se sabe); true/false no navegador. */
function useSupported() {
  return useSyncExternalStore<boolean | null>(noSubscribe, browserSupportsWebAuthn, () => null);
}

export function PasskeyLogin({ next }: { next: string }) {
  const router = useRouter();
  const supported = useSupported();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (supported === false) return null;

  async function login() {
    setBusy(true);
    setError(undefined);
    try {
      const optionsJSON = await postJson("/api/passkey/entrada/opcoes");
      const response = await startAuthentication({ optionsJSON });
      await postJson("/api/passkey/entrada/verificar", response);
      router.replace(next);
      router.refresh();
    } catch (e) {
      if (!cancelled(e)) setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }

  return (
    <div className="passkey-login">
      <button type="button" className="btn btn-passkey" onClick={login} disabled={busy || !supported}>
        <span aria-hidden>🔐</span> {busy ? "Confirme no aparelho…" : "Entrar com digital ou rosto"}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function PasskeyEnroll({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const supported = useSupported();
  const [state, setState] = useState<"idle" | "busy" | "done" | "hidden">("idle");
  const [error, setError] = useState<string>();

  if (supported === false || state === "hidden") return null;

  async function enroll() {
    setState("busy");
    setError(undefined);
    try {
      const optionsJSON = await postJson("/api/passkey/cadastro/opcoes");
      const response = await startRegistration({ optionsJSON });
      await postJson("/api/passkey/cadastro/verificar", response);
      setState("done");
      // Na página da conta, atualiza a lista de aparelhos. Fora dela, mantém o aviso de "Pronto".
      if (compact) router.refresh();
    } catch (e) {
      if (e instanceof Error && e.name === "InvalidStateError") {
        setError("Este aparelho já está cadastrado.");
      } else if (!cancelled(e)) {
        setError(e instanceof Error ? e.message : String(e));
      }
      setState("idle");
    }
  }

  if (state === "done")
    return (
      <div className={compact ? "" : "card card-success"}>
        <p>✅ Pronto! Da próxima vez, é só usar a digital ou o rosto para entrar.</p>
      </div>
    );

  if (compact)
    return (
      <>
        <button type="button" className="btn btn-secondary" onClick={enroll} disabled={state === "busy" || !supported}>
          {state === "busy" ? "Confirme no aparelho…" : "Cadastrar este aparelho"}
        </button>
        {error && <p className="form-error">{error}</p>}
      </>
    );

  return (
    <div className="card card-highlight">
      <h2>🔐 Entrar mais rápido</h2>
      <p>Ative a entrada com digital, rosto ou PIN deste aparelho. Assim você não precisa digitar a senha toda vez.</p>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={enroll} disabled={state === "busy" || !supported}>
          {state === "busy" ? "Confirme no aparelho…" : "Ativar agora"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setState("hidden")}>
          Agora não
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
