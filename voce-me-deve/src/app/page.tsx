import Link from "next/link";
import { CreateGroupForm, JoinGroupForm } from "@/components/Forms";
import { Welcome } from "@/components/Welcome";
import { requireUser } from "@/lib/auth";
import { groupsOf, openTotalsByGroup } from "@/lib/data";
import { firstName } from "@/lib/format";
import { formatMoney } from "@/lib/rules";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const user = await requireUser();
  const { bemvindo } = await searchParams;
  const [groups, totals] = await Promise.all([groupsOf(user.id), openTotalsByGroup(user.id)]);

  return (
    <main className="page">
      <header className="topbar">
        <div className="title">
          <span className="muted">Olá, {firstName(user.name)} 👋</span>
          <h1>Seus grupos</h1>
        </div>
        <Link href="/conta" className="avatar" aria-label="Sua conta">
          {user.name.charAt(0).toUpperCase()}
        </Link>
      </header>

      <Welcome userId={user.id} show={bemvindo === "1"} />

      {groups.length > 0 ? (
        <div className="list">
          {groups.map((g) => {
            const t = totals.get(g.id);
            const parts: string[] = [];
            if (t?.owed_cents) parts.push(`te devem ${formatMoney(t.owed_cents)}`);
            if (t?.owe_cents) parts.push(`você deve ${formatMoney(t.owe_cents)}`);
            const favors = (t?.owed_favors ?? 0) + (t?.owe_favors ?? 0);
            if (favors) parts.push(`${favors} ${favors === 1 ? "favor" : "favores"}`);
            return (
              <Link key={g.id} href={`/grupos/${g.id}`} className="list-item">
                <span className="emoji">{g.members > 2 ? "👨‍👩‍👧" : g.members === 2 ? "💞" : "🙋"}</span>
                <span className="grow">
                  <strong>{g.name}</strong>
                  <span className="muted small">
                    {g.members} {g.members === 1 ? "pessoa" : "pessoas"} ·{" "}
                    {parts.length ? parts.join(" · ") : g.open_debts ? `${g.open_debts} em aberto` : "tudo em dia"}
                  </span>
                </span>
                <span aria-hidden>›</span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="card empty">
          <span className="big">📒</span>
          <p>
            Crie um grupo para o casal, a família ou os amigos e convide as pessoas. Ou entre num grupo com o código que
            te mandaram.
          </p>
        </div>
      )}

      <p className="section-title">Novo grupo</p>
      <div className="card">
        <CreateGroupForm />
      </div>

      <p className="section-title">Recebeu um convite?</p>
      <div className="card">
        <JoinGroupForm />
      </div>
    </main>
  );
}
