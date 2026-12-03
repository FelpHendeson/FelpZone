"use client";

import { useState } from "react";

export function InviteShare({ code, groupName }: { code: string; groupName: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}/convite/${code}`;
    const text = `Entra no grupo "${groupName}" no Você Me Deve:`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Você Me Deve", text, url });
        return;
      } catch {
        // cancelou o compartilhamento: cai para copiar
      }
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="invite">
      <div>
        <span className="muted small">Código do convite</span>
        <strong className="invite-code">{code}</strong>
      </div>
      <button type="button" className="btn btn-secondary" onClick={share}>
        {copied ? "Link copiado!" : "Convidar"}
      </button>
    </div>
  );
}
