import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { relyingParty, saveChallenge } from "@/lib/webauthn";

export async function POST() {
  const { rpID } = await relyingParty();
  // Sem lista de chaves: o aparelho oferece as que tem para este site.
  const options = await generateAuthenticationOptions({ rpID, userVerification: "required" });
  await saveChallenge(options.challenge, "entrada");
  return Response.json(options);
}
