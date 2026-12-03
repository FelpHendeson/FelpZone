const TZ = "America/Sao_Paulo";

/** Aceita o texto do Postgres ("2026-12-02 21:53:04.12+00") ou ISO. */
export function toDate(value: string) {
  const iso = value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00");
  return new Date(iso);
}

export const formatDateTime = (value: string) =>
  toDate(value).toLocaleString("pt-BR", {
    timeZone: TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatDate = (value: string) =>
  toDate(value).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "short", year: "numeric" });

export const firstName = (name: string) => name.split(/\s+/)[0];

/** "Ana te deve", "Você deve para João", "Ana deve para João". */
export function whoOwes(meId: string, debtor: { id: string; name: string }, creditor: { id: string; name: string }) {
  if (debtor.id === meId) return `Você deve para ${firstName(creditor.name)}`;
  if (creditor.id === meId) return `${firstName(debtor.name)} te deve`;
  return `${firstName(debtor.name)} deve para ${firstName(creditor.name)}`;
}
