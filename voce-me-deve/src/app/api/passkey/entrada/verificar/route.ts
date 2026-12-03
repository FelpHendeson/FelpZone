import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
import type { AuthenticationResponseJSON, AuthenticatorTransport } from "@simplewebauthn/server";
import { startSession } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { relyingParty, takeChallenge } from "@/lib/webauthn";

type StoredPasskey = { id: string; user_id: string; public_key: string; counter: string | number; transports: string | null };

export async function POST(request: Request) {
  const challenge = await takeChallenge("entrada");
  if (!challenge) return Response.json({ error: "O pedido expirou. Tente de novo." }, { status: 400 });

  const response = (await request.json()) as AuthenticationResponseJSON;
  const passkey = await one<StoredPasskey>(
    `SELECT id, user_id, public_key, counter, transports FROM passkeys WHERE id = $1`,
    [response.id],
  );
  if (!passkey)
    return Response.json(
      { error: "Esta digital não está ligada a nenhuma conta. Entre com usuário e senha." },
      { status: 400 },
    );

  const { origin, rpID } = await relyingParty();
  try {
    const result = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: {
        id: passkey.id,
        publicKey: isoBase64URL.toBuffer(passkey.public_key),
        counter: Number(passkey.counter),
        transports: passkey.transports?.split(",") as AuthenticatorTransport[] | undefined,
      },
    });
    if (!result.verified) throw new Error("não verificado");
    await query(`UPDATE passkeys SET counter = $2, last_used_at = now() WHERE id = $1`, [
      passkey.id,
      result.authenticationInfo.newCounter,
    ]);
    await startSession(passkey.user_id);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("entrada por passkey falhou", error);
    return Response.json({ error: "Não foi possível confirmar sua digital." }, { status: 400 });
  }
}
