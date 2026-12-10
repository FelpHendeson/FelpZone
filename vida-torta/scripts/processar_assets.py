#!/usr/bin/env python3
"""Processa as imagens cruas do lote: remove o fundo verde, redimensiona, exporta PNG e WebP,
atualiza assets/MANIFEST.json e monta a folha de contato.

Uso (na pasta vida-torta):  python3 scripts/processar_assets.py [nome ...]
Sem nomes, processa tudo que está em assets/raw/ e consta em scripts/prompts-lote1.json.
Requer: Pillow e numpy.
"""
import json
import sys
from datetime import date
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
RAW = RAIZ / "assets" / "raw"
OUT = RAIZ / "assets" / "processed"
MANIFESTO = RAIZ / "assets" / "MANIFEST.json"
PROMPTS = RAIZ / "scripts" / "prompts-lote1.json"
TAMANHOS = {"retrato": (512, 512), "icone": (128, 128), "cabecalho": (1280, 720)}


def chroma_key(img: Image.Image) -> Image.Image:
    """Troca o verde #00FF00 por transparência, com borda suave e remoção do reflexo verde."""
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    domina = g - np.maximum(r, b)  # quanto o verde passa dos outros canais
    alfa = np.clip(1.0 - (domina - 40.0) / 120.0, 0.0, 1.0)
    alfa[domina < 40] = 1.0
    # remove o verde que sobrou nas bordas: limita G ao maior entre R e B nas áreas semitransparentes
    meio = (alfa > 0) & (alfa < 1)
    g2 = np.where(meio, np.minimum(g, np.maximum(r, b)), g)
    rgba = np.dstack([r, g2, b, alfa * 255.0]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


def processar(nome: str, tipo: str) -> None:
    img = Image.open(RAW / f"{nome}.png")
    recorte = chroma_key(img) if tipo != "cabecalho" else img.convert("RGB")
    saida = recorte.resize(TAMANHOS[tipo], Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    saida.save(OUT / f"{nome}.png", optimize=True)
    saida.save(OUT / f"{nome}.webp", quality=76 if tipo == "cabecalho" else 88, method=6)


def folha_de_contato(nomes: list[str], destino: Path) -> None:
    colunas = 4
    lado = 256
    linhas = (len(nomes) + colunas - 1) // colunas
    folha = Image.new("RGB", (colunas * lado, linhas * (lado + 22)), (40, 36, 34))
    d = ImageDraw.Draw(folha)
    for i, nome in enumerate(nomes):
        f = OUT / f"{nome}.png"
        if not f.exists():
            continue
        im = Image.open(f).convert("RGBA")
        im.thumbnail((lado, lado), Image.LANCZOS)
        fundo = Image.new("RGBA", (lado, lado), (90, 84, 80, 255))  # cinza: mostra o recorte
        fundo.alpha_composite(im, ((lado - im.width) // 2, (lado - im.height) // 2))
        x, y = (i % colunas) * lado, (i // colunas) * (lado + 22)
        folha.paste(fundo.convert("RGB"), (x, y))
        d.text((x + 6, y + lado + 5), nome, fill=(240, 232, 216))
    destino.parent.mkdir(parents=True, exist_ok=True)
    folha.save(destino)


def main() -> None:
    prompts = json.loads(PROMPTS.read_text(encoding="utf-8"))
    alvo = sys.argv[1:] or [n for n in prompts if (RAW / f"{n}.png").exists()]
    manifesto = json.loads(MANIFESTO.read_text(encoding="utf-8")) if MANIFESTO.exists() else []
    por_nome = {m["nome"]: m for m in manifesto}
    for nome in alvo:
        info = prompts[nome]
        processar(nome, info["tipo"])
        antigo = por_nome.get(nome, {})
        por_nome[nome] = {
            "nome": nome,
            "tipo": info["tipo"],
            "bruto": f"assets/raw/{nome}.png",
            "processado": f"assets/processed/{nome}.png",
            "prompt": info["prompt"],
            "data": antigo.get("data", date.today().isoformat()),
            "status": antigo.get("status", "rascunho"),
        }
        print("ok", nome)
    MANIFESTO.write_text(json.dumps(list(por_nome.values()), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    folha_de_contato(alvo, RAIZ / "assets" / "contato" / "folha.png")


if __name__ == "__main__":
    main()
