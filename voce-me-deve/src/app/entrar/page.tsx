import Link from "next/link";
import { Logo } from "@/components/Logo";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/Forms";
import { PasskeyLogin } from "@/components/Passkey";
import { currentUser, safeNext } from "@/lib/auth";

export const metadata = { title: "Entrar" };

export default async function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  const { depois } = await searchParams;
  const next = safeNext(depois);
  if (await currentUser()) redirect(next);

  return (
    <main className="page auth">
      <div className="hero">
        <Logo />
        <h1>Você Me Deve</h1>
        <p className="muted">O caderninho de dívidas do casal, da família e dos amigos.</p>
      </div>
      <div className="card stack">
        <PasskeyLogin next={next} />
        <div className="divider">ou com usuário e senha</div>
        <LoginForm next={next} />
      </div>
      <p className="muted" style={{ textAlign: "center" }}>
        Primeira vez aqui?{" "}
        <Link href={next === "/" ? "/cadastrar" : `/cadastrar?depois=${encodeURIComponent(next)}`}>Crie sua conta</Link>
      </p>
    </main>
  );
}
