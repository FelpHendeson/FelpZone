import Link from "next/link";
import { Logo } from "@/components/Logo";
import { redirect } from "next/navigation";
import { JoinGroupForm } from "@/components/Forms";
import { Welcome } from "@/components/Welcome";
import { currentUser } from "@/lib/auth";
import { groupByInvite, groupFor } from "@/lib/data";

export const metadata = { title: "Convite" };

export default async function ConvitePage({ params, searchParams }: PageProps<"/convite/[codigo]">) {
  const { bemvindo } = await searchParams;
  const { codigo } = await params;
  const group = await groupByInvite(codigo);
  const user = await currentUser();

  if (group && user && (await groupFor(user.id, group.id))) redirect(`/grupos/${group.id}`);

  const here = `/convite/${encodeURIComponent(codigo)}`;
  return (
    <main className="page auth">
      <div className="hero">
        <Logo />
        {group ? (
          <>
            <p className="muted">Você foi convidado para</p>
            <h1>{group.name}</h1>
            <p className="muted">
              {group.members} {group.members === 1 ? "pessoa já está" : "pessoas já estão"} no grupo
            </p>
          </>
        ) : (
          <>
            <h1>Convite não encontrado</h1>
            <p className="muted">Confira o link ou peça um novo convite.</p>
          </>
        )}
      </div>

      {user && <Welcome userId={user.id} show={bemvindo === "1"} />}

      {group && user && (
        <div className="card">
          <JoinGroupForm code={group.invite_code} />
        </div>
      )}

      {group && !user && (
        <div className="card stack">
          <p>Para entrar no grupo, crie sua conta ou entre na que você já tem.</p>
          <Link className="btn btn-primary" href={`/cadastrar?depois=${encodeURIComponent(here)}`}>
            Criar conta
          </Link>
          <Link className="btn btn-secondary" href={`/entrar?depois=${encodeURIComponent(here)}`}>
            Já tenho conta
          </Link>
        </div>
      )}

      {!group && (
        <Link className="btn btn-secondary" href="/">
          Ir para o início
        </Link>
      )}
    </main>
  );
}
