import Link from "next/link";
import { notFound } from "next/navigation";
import { CloseDebt } from "@/components/CloseDebt";
import { requireUser } from "@/lib/auth";
import { debtFor, eventsOf, groupFor, membersOf, type Member } from "@/lib/data";
import { firstName, formatDateTime, whoOwes } from "@/lib/format";
import { CATEGORIES, formatMoney, isCategory } from "@/lib/rules";

export const metadata = { title: "Dívida" };

const EVENT_TEXT: Record<string, string> = {
  criada: "anotou a dívida",
  paga_conforme: "marcou como paga, conforme o prometido",
  paga_troca: "marcou como paga, em troca de outra coisa",
  cancelada: "cancelou a dívida",
};

export default async function DividaPage({ params, searchParams }: PageProps<"/dividas/[id]">) {
  const { id } = await params;
  const { criada } = await searchParams;
  const user = await requireUser(`/dividas/${id}`);
  const debt = await debtFor(user.id, id);
  if (!debt) notFound();

  const [group, members, events] = await Promise.all([
    groupFor(user.id, debt.group_id),
    membersOf(debt.group_id),
    eventsOf(debt.id),
  ]);
  const byId = new Map(members.map((m) => [m.id, m] as const));
  const person = (pid: string | null): Member =>
    (pid && byId.get(pid)) || { id: pid ?? "", name: "?", username: "" };
  const name = (pid: string | null) => (pid === user.id ? "Você" : firstName(person(pid).name));

  const cat = isCategory(debt.category) ? CATEGORIES[debt.category] : CATEGORIES.outro;
  const promised = debt.amount_cents ? formatMoney(debt.amount_cents) : debt.title.toLowerCase();
  const isCreditor = debt.creditor_id === user.id;

  return (
    <main className="page">
      <header className="topbar">
        <Link href={`/grupos/${debt.group_id}`} className="back" aria-label="Voltar">
          ‹
        </Link>
        <div className="title" style={{ flex: 1 }}>
          <span className="muted small">{group?.name}</span>
          <h1>Dívida</h1>
        </div>
      </header>

      {criada === "1" && <p className="toast">✍️ Anotado! Agora está no caderninho.</p>}

      <section className="card debt-hero">
        <span className="emoji">{cat.emoji}</span>
        <span className="muted">{whoOwes(user.id, person(debt.debtor_id), person(debt.creditor_id))}</span>
        <span className="what">{debt.amount_cents ? formatMoney(debt.amount_cents) : debt.title}</span>
        {debt.amount_cents && debt.title !== "Dinheiro" && <span>{debt.title}</span>}
        <span className={`badge badge-${debt.status}`}>
          {debt.status === "aberta" ? "Em aberto" : debt.status === "paga" ? "Paga" : "Cancelada"}
        </span>
      </section>

      {debt.status === "paga" && (
        <section className="card card-success">
          <h2>{debt.payment_mode === "troca" ? "🔁 Paga em troca de outra coisa" : "✅ Paga conforme o prometido"}</h2>
          {debt.payment_note && <p className="quote">“{debt.payment_note}”</p>}
          <p className="muted small">
            Confirmado por {name(debt.closed_by).replace("Você", "você")} em {formatDateTime(debt.closed_at!)}
          </p>
        </section>
      )}

      {debt.status === "cancelada" && (
        <section className="card">
          <h2>🚫 Cancelada</h2>
          <p className="quote">“{debt.cancel_reason}”</p>
          <p className="muted small">
            Por {name(debt.closed_by).replace("Você", "você")} em {formatDateTime(debt.closed_at!)}
          </p>
        </section>
      )}

      {debt.status === "aberta" &&
        (isCreditor ? (
          <CloseDebt debtId={debt.id} promised={promised} />
        ) : (
          <p className="hint" style={{ textAlign: "center" }}>
            Só {firstName(person(debt.creditor_id).name)} pode marcar esta dívida como paga ou cancelada.
          </p>
        ))}

      <section className="card">
        <dl className="facts">
          <div>
            <dt>Quem deve</dt>
            <dd>{person(debt.debtor_id).name}</dd>
          </div>
          <div>
            <dt>A quem é devido</dt>
            <dd>{person(debt.creditor_id).name}</dd>
          </div>
          <div>
            <dt>Tipo</dt>
            <dd>
              {cat.emoji} {cat.label}
            </dd>
          </div>
          <div>
            <dt>Criada em</dt>
            <dd>{formatDateTime(debt.created_at)}</dd>
          </div>
          <div>
            <dt>Anotada por</dt>
            <dd>{person(debt.created_by).name}</dd>
          </div>
        </dl>
        {debt.notes && <p className="quote">{debt.notes}</p>}
      </section>

      <section className="card">
        <h2>Histórico</h2>
        <ol className="timeline">
          {events.map((e) => (
            <li key={e.id}>
              <span
                className={`dot ${e.kind.startsWith("paga") ? "dot-paga" : e.kind === "cancelada" ? "dot-cancelada" : ""}`}
              />
              <div>
                <p>
                  <strong>{name(e.actor_id)}</strong> {EVENT_TEXT[e.kind] ?? e.kind}
                </p>
                {e.detail && <p className="quote">“{e.detail}”</p>}
                <p className="muted small">{formatDateTime(e.created_at)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
