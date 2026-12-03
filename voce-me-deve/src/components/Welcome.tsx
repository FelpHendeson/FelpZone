import { hasPasskey } from "@/lib/data";
import { PasskeyEnroll } from "./Passkey";

/** Logo depois de entrar com senha, oferece ativar a digital (se ainda não tiver). */
export async function Welcome({ userId, show }: { userId: string; show: boolean }) {
  if (!show || (await hasPasskey(userId))) return null;
  return <PasskeyEnroll />;
}
