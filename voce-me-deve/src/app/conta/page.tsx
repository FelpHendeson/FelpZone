import Link from "next/link";
import { logoutAction, removePasskeyAction } from "@/app/actions";
import { PasskeyEnroll } from "@/components/Passkey";
import { SubmitButton } from "@/components/SubmitButton";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Sua conta" };

export default async function ContaPage() {
  const user = await requireUser("/conta");
  const passkeys = await query<{ id: string; device_label: string | null; created_at: string; last_used_at: string | null }>(
    `SELECT id, device_label, created_at::text AS created_at, last_used_at::text AS last_used_at
     FROM passkeys WHERE user_id = $1 ORDER BY created_at`,
    [user.id],
  );

  return (
    <main className="page">
      <header className="topbar">
        <Link href="/" className="back" aria-label="Voltar">
          ‹
        </Link>
        <div className="title" style={{ flex: 1 }}>
          <h1>Sua conta</h1>
        </div>
      </header>

      <section className="card">
        <h2>{user.name}</h2>
        <p className="muted">@{user.username}</p>
      </section>

      <p className="section-title">Entrada com digital</p>
      <section className="card stack">
        {passkeys.length === 0 ? (
          <p className="muted">Nenhum aparelho cadastrado. Cadastre este para entrar sem digitar a senha.</p>
        ) : (
          <div className="list">
            {passkeys.map((p) => (
              <div key={p.id} className="row" style={{ justifyContent: "space-between" }}>
                <span>
                  <strong>🔐 {p.device_label ?? "Aparelho"}</strong>
                  <br />
                  <span className="muted small">
                    Desde {formatDate(p.created_at)}
                    {p.last_used_at ? ` · último uso ${formatDate(p.last_used_at)}` : ""}
                  </span>
                </span>
                <form action={removePasskeyAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <SubmitButton variant="secondary" pendingText="…">
                    Remover
                  </SubmitButton>
                </form>
              </div>
            ))}
          </div>
        )}
        <PasskeyEnroll compact />
      </section>

      <form action={logoutAction}>
        <SubmitButton variant="secondary" pendingText="Saindo…">
          Sair da conta
        </SubmitButton>
      </form>
    </main>
  );
}
