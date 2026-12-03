import { randomBytes, randomUUID } from "node:crypto";

export const newId = () => randomUUID();

// Código de convite curto, sem letras que se confundem (0/O, 1/I/L).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function newInviteCode(length = 8) {
  const bytes = randomBytes(length);
  let code = "";
  for (const byte of bytes) code += ALPHABET[byte % ALPHABET.length];
  return code;
}
