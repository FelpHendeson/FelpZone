import Link from "next/link";
import { Logo } from "@/components/Logo";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/Forms";
import { currentUser, safeNext } from "@/lib/auth";

export const metadata = { title: "Criar conta" };

export default async function CadastrarPage({ searchParams }: PageProps<"/cadastrar">) {
  const { depois } = await searchParams;
  const next = safeNext(depois);
  if (await currentUser()) redirect(next);

  return (
    <main className="page auth">
      <div className="hero">
        <Logo />
        <h1>Criar conta</h1>
        <p className="muted">Depois do primeiro acesso, dá para entrar só com a digital.</p>
      </div>
      <div className="card">
        <SignupForm next={next} />
      </div>
      <p className="muted" style={{ textAlign: "center" }}>
        Já tem conta?{" "}
        <Link href={next === "/" ? "/entrar" : `/entrar?depois=${encodeURIComponent(next)}`}>Entrar</Link>
      </p>
    </main>
  );
}
