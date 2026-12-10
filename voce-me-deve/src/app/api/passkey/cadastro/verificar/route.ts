import { verifyRegistrationResponse } from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
import { headers } from "next/headers";
import { currentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { deviceLabel, relyingParty, takeChallenge } from "@/lib/webauthn";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Entre na sua conta primeiro." }, { status: 401 });

  const challenge = await takeChallenge("cadastro");
  if (!challenge) return Response.json({ error: "O pedido expirou. Tente de novo." }, { status: 400 });

  const { origin, rpID } = await relyingParty();
  try {
    const result = await verifyRegistrationResponse({
      response: await request.json(),
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    });
    if (!result.verified) throw new Error("não verificado");
    const { credential } = result.registrationInfo;
    await query(
      `INSERT INTO passkeys (id, user_id, public_key, counter, transports, device_label)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        credential.id,
        user.id,
        isoBase64URL.fromBuffer(credential.publicKey),
        credential.counter,
        credential.transports?.join(",") ?? null,
        deviceLabel((await headers()).get("user-agent")),
      ],
    );
    return Response.json({ ok: true });
  } catch (error) {
    console.error("cadastro de passkey falhou", error);
    return Response.json({ error: "Não foi possível ativar a entrada rápida." }, { status: 400 });
  }
}
