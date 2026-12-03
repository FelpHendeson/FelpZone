import { generateRegistrationOptions } from "@simplewebauthn/server";
import { currentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { RP_NAME, relyingParty, saveChallenge } from "@/lib/webauthn";

export async function POST() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Entre na sua conta primeiro." }, { status: 401 });

  const { rpID } = await relyingParty();
  const existing = await query<{ id: string; transports: string | null }>(
    `SELECT id, transports FROM passkeys WHERE user_id = $1`,
    [user.id],
  );
  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID,
    userName: user.username,
    userDisplayName: user.name,
    userID: new TextEncoder().encode(user.id),
    attestationType: "none",
    excludeCredentials: existing.map((p) => ({
      id: p.id,
      transports: p.transports ? p.transports.split(",") : undefined,
    })),
    // Chave guardada no aparelho (digital/rosto/PIN), que dispensa digitar o usuário.
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  await saveChallenge(options.challenge, "cadastro");
  return Response.json(options);
}
