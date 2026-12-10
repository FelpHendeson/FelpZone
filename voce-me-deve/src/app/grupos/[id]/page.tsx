import Link from "next/link";
import { notFound } from "next/navigation";
import { InviteShare } from "@/components/InviteShare";
import { Welcome } from "@/components/Welcome";
import { requireUser } from "@/lib/auth";
import { debtsOf, groupFor, membersOf, type Debt, type Member } from "@/lib/data";
import { firstName, formatDate, whoOwes } from "@/lib/format";
import { CATEGORIES, formatMoney, isCategory, moneyBalances } from "@/lib/rules";

const FILTERS = {
  abertas: "Em aberto",
  pagas: "Pagas",
  canceladas: "Canceladas",
  todas: "Todas",
} as const;
type Filter = keyof typeof FILTERS;

const STATUS_FOR: Record<Filter, Debt["status"] | null> = {
  abertas: "aberta",
  pagas: "paga",
  canceladas: "cancelada",
  todas: null,
};

export default async function GrupoPage({ params, searchParams }: PageProps<"/grupos/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/grupos/${id}`);
  const group = await groupFor(user.id, id);
  if (!group) notFound();

  const [members, debts] = await Promise.all([membersOf(id), debtsOf(id)]);
  const byId = new Map(members.map((m) => [m.id, m] as const));
  const person = (memberId: string): Member => byId.get(memberId) ?? { id: memberId, name: "?", username: "" };

  const filter: Filter = typeof sp.ver === "string" && sp.ver in FILTERS ? (sp.ver as Filter) : "abertas";
  const shown = STATUS_FOR[filter] ? debts.filter((d) => d.status === STATUS_FOR[filter]) : debts;
  const counts = {
    abertas: debts.filter((d) => d.status === "aberta").length,
    pagas: debts.filter((d) => d.status === "paga").length,
    canceladas: debts.filter((d) => d.status === "cancelada").length,
    todas: debts.length,
  };

  const balances = moneyBalances(user.id, debts);
  let owed = 0;
  let owe = 0;
  for (const value of balances.values()) {
    if (value > 0) owed += value;
    else owe -= value;
  }
  const open = debts.filter((d) => d.status === "aberta");
  const favorsOwed = open.filter((d) => d.creditor_id === user.id && !d.amount_cents).length;
  const favorsOwe = open.filter((d) => d.debtor_id === user.id && !d.amount_cents).length;
  const alone = members.length < 2;

  return (
    <main className="page">
      <header className="topbar">
        <Link href="/" className="back" aria-label="Voltar">
          ‹
        </Link>
        <div className="title" style={{ flex: 1 }}>
          <h1>{group.name}</h1>
          <span className="muted small">{members.map((m) => (m.id === user.id ? "você" : firstName(m.name))).join(", ")}</span>
        </div>
      </header>

      <Welcome userId={user.id} show={sp.bemvindo === "1"} />

      {(alone || sp.novo === "1") && (
        <div className="card card-highlight">
          <h2>{alone ? "Convide alguém 💌" : "Convide mais gente"}</h2>
          <p className="muted">Mande o link para quem vai dividir esta lista com você.</p>
          <InviteShare code={group.invite_code} groupName={group.name} />
        </div>
      )}

      <div className="balances">
        <div className="balance owed">
          <span className="muted small">Te devem</span>
          <strong>{formatMoney(owed)}</strong>
          {favorsOwed > 0 && (
            <span className="muted small">
              + {favorsOwed} {favorsOwed === 1 ? "favor" : "favores"}
            </span>
          )}
        </div>
        <div className="balance owe">
          <span className="muted small">Você deve</span>
          <strong>{formatMoney(owe)}</strong>
          {favorsOwe > 0 && (
            <span className="muted small">
              + {favorsOwe} {favorsOwe === 1 ? "favor" : "favores"}
            </span>
          )}
        </div>
      </div>

      {[...balances.values()].some((v) => v !== 0) && members.length > 2 && (
        <div className="card people">
          {[...balances.entries()]
            .filter(([, v]) => v !== 0)
            .map(([pid, v]) => (
              <div key={pid} className="person-balance">
                <span className="avatar avatar-sm">{person(pid).name.charAt(0).toUpperCase()}</span>
                <span className="grow">
                  {v > 0 ? `${firstName(person(pid).name)} te deve` : `Você deve para ${firstName(person(pid).name)}`}
                </span>
                <strong>{formatMoney(Math.abs(v))}</strong>
              </div>
            ))}
        </div>
      )}

      <nav className="tabs" aria-label="Filtrar dívidas">
        {(Object.keys(FILTERS) as Filter[]).map((key) => (
          <Link
            key={key}
            href={key === "abertas" ? `/grupos/${id}` : `/grupos/${id}?ver=${key}`}
            className={`tab ${filter === key ? "tab-on" : ""}`}
            aria-current={filter === key ? "page" : undefined}
          >
            {FILTERS[key]} {counts[key] > 0 && `(${counts[key]})`}
          </Link>
        ))}
      </nav>

      {shown.length > 0 ? (
        <div className="list">
          {shown.map((d) => {
            const cat = isCategory(d.category) ? CATEGORIES[d.category] : CATEGORIES.outro;
            return (
              <Link
                key={d.id}
                href={`/dividas/${d.id}`}
                className={`list-item ${d.status !== "aberta" ? "is-closed" : ""}`}
              >
                <span className="emoji">{cat.emoji}</span>
                <span className="grow">
                  <strong>{d.amount_cents ? formatMoney(d.amount_cents) : d.title}</strong>
                  <span className="small">
                    {whoOwes(user.id, person(d.debtor_id), person(d.creditor_id))}
                    {d.amount_cents && d.title !== "Dinheiro" ? ` · ${d.title}` : ""}
                  </span>
                  <span className="muted small">{formatDate(d.created_at)}</span>
                </span>
                {d.status !== "aberta" && (
                  <span className={`badge badge-${d.status}`}>{d.status === "paga" ? "Paga" : "Cancelada"}</span>
                )}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="card empty">
          <span className="big">{filter === "abertas" ? "🎉" : "🗂️"}</span>
          <p>
            {filter === "abertas"
              ? debts.length
                ? "Ninguém deve nada a ninguém. Por enquanto…"
                : "Nenhuma dívida anotada ainda."
              : "Nada por aqui."}
          </p>
        </div>
      )}

      {!alone && sp.novo !== "1" && (
        <details className="card">
          <summary className="muted">Convidar mais gente</summary>
          <InviteShare code={group.invite_code} groupName={group.name} />
        </details>
      )}

      <Link href={`/grupos/${id}/nova`} className="btn btn-primary fab">
        + Nova dívida
      </Link>
    </main>
  );
}
