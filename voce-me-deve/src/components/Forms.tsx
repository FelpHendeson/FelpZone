"use client";

import { useActionState } from "react";
import {
  createGroupAction,
  joinGroupAction,
  loginAction,
  signupAction,
  type FormState,
} from "@/app/actions";
import { FormError, SubmitButton } from "./SubmitButton";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState<FormState, FormData>(loginAction, undefined);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="depois" value={next} />
      <label>
        Usuário
        <input name="username" autoComplete="username webauthn" autoCapitalize="none" required />
      </label>
      <label>
        Senha
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <FormError message={state?.error} />
      <SubmitButton pendingText="Entrando…">Entrar</SubmitButton>
    </form>
  );
}

export function SignupForm({ next }: { next: string }) {
  const [state, action] = useActionState<FormState, FormData>(signupAction, undefined);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="depois" value={next} />
      <label>
        Seu nome
        <input name="name" autoComplete="given-name" maxLength={40} required placeholder="Como o grupo te chama" />
      </label>
      <label>
        Usuário
        <input
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          pattern="[A-Za-z0-9._]{3,24}"
          title="De 3 a 24 caracteres: letras, números, ponto ou _"
          required
          placeholder="ex.: ana.souza"
        />
      </label>
      <label>
        Senha
        <input name="password" type="password" autoComplete="new-password" minLength={8} required />
        <span className="hint">Pelo menos 8 caracteres.</span>
      </label>
      <FormError message={state?.error} />
      <SubmitButton pendingText="Criando conta…">Criar conta</SubmitButton>
    </form>
  );
}

export function CreateGroupForm() {
  const [state, action] = useActionState<FormState, FormData>(createGroupAction, undefined);
  return (
    <form action={action} className="stack">
      <label>
        Nome do grupo
        <input name="name" maxLength={40} required placeholder="ex.: Nós dois, Família, Amigos do futebol" />
      </label>
      <FormError message={state?.error} />
      <SubmitButton pendingText="Criando…">Criar grupo</SubmitButton>
    </form>
  );
}

export function JoinGroupForm({ code = "" }: { code?: string }) {
  const [state, action] = useActionState<FormState, FormData>(joinGroupAction, undefined);
  return (
    <form action={action} className="stack">
      <label className={code ? "visually-hidden" : undefined}>
        Código do convite
        <input
          name="code"
          defaultValue={code}
          required
          autoCapitalize="characters"
          placeholder="ex.: K7QX2MPA"
          className="code-input"
        />
      </label>
      <FormError message={state?.error} />
      <SubmitButton pendingText="Entrando…" variant={code ? "primary" : "secondary"}>
        Entrar no grupo
      </SubmitButton>
    </form>
  );
}
