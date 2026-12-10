import Link from "next/link";
import { notFound } from "next/navigation";
import { DebtForm } from "@/components/DebtForm";
import { InviteShare } from "@/components/InviteShare";
import { requireUser } from "@/lib/auth";
import { groupFor, membersOf } from "@/lib/data";

export const metadata = { title: "Nova dívida" };

export default async function NovaDividaPage({ params }: PageProps<"/grupos/[id]/nova">) {
  const { id } = await params;
  const user = await requireUser(`/grupos/${id}/nova`);
  const group = await groupFor(user.id, id);
  if (!group) notFound();
  const members = await membersOf(id);

  return (
    <main className="page">
      <header className="topbar">
        <Link href={`/grupos/${id}`} className="back" aria-label="Voltar">
          ‹
        </Link>
        <div className="title" style={{ flex: 1 }}>
          <span className="muted small">{group.name}</span>
          <h1>Nova dívida</h1>
        </div>
      </header>

      {members.length < 2 ? (
        <div className="card stack">
          <p>Para anotar uma dívida, o grupo precisa de pelo menos duas pessoas. Convide alguém primeiro:</p>
          <InviteShare code={group.invite_code} groupName={group.name} />
        </div>
      ) : (
        <div className="card">
          <DebtForm groupId={id} members={members.map((m) => ({ id: m.id, name: m.name }))} meId={user.id} />
        </div>
      )}
    </main>
  );
}
