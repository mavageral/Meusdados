"""Refaz as contas escritas no curso de Matemática (aulas, exemplos e comentários das questões).
Procura cadeias "expressão = valor" e "→", avalia os lados numéricos (formato brasileiro: 2.500 = dois mil
e quinhentos; 2,5 = dois e meio) e acusa as igualdades que não batem. Conversões de unidade
(150.000 cm = 1.500 m) aparecem como "com unidade" para conferência à mão.

Uso:  python3 -I ferramentas/conferir-contas.py
"""
import json, os, re, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = os.path.join(RAIZ, "projetos/sala-caverna/conteudo/trilha-ibge")
UNID = r"\s*(cm²|cm³|km²|m²|m³|dm³|cm|km|kg|mL|ml|ha|L|m|g|h|min|s|%)\b"

def num(s):
    s = s.strip()
    if re.fullmatch(r"\d{1,3}(\.\d{3})+(,\d+)?", s): s = s.replace(".", "")
    return s.replace(",", ".")

def avaliar(seg):
    seg = seg.strip().rstrip(".;").replace("R$", "")
    unid = bool(re.search(UNID, seg)); seg = re.sub(UNID, "", seg)
    seg = seg.replace("×", "*").replace("÷", "/").replace("−", "-").replace("–", "-")
    if not re.fullmatch(r"[\d.,()+\-*/ ]+", seg) or not re.search(r"\d", seg): return None, unid
    out = "".join(t if t in "()+-*/" else num(t) for t in (x.strip() for x in re.split(r"([()+\-*/])", seg)) if t)
    try: return eval(out, {"__builtins__": {}}), unid
    except Exception: return None, unid

def main():
    ex = json.load(open(os.path.join(TR, "matematica-extra.json"), encoding="utf-8"))
    fontes = []
    for L in json.load(open(os.path.join(TR, "matematica.json"), encoding="utf-8")):
        fontes += [(L["id"], b["txt"]) for b in L["blocos"]] + [(L["id"], e["r"]) for e in L["exemplos"]] + [(L["id"], q.get("e", "")) for q in L["qs"] + ex.get(L["id"], [])]
    ok = erro = unid = 0
    for lid, t in fontes:
        for frase in re.split(r"(?<=[.;:])\s+(?=[A-ZÁÉ(])|;\s", t):
            vals = [avaliar(p) for p in re.split(r"\s=\s|→", frase)]
            for (a, ua), (b, ub) in zip(vals, vals[1:]):
                if a is None or b is None: continue
                if abs(a - b) <= 1e-6 * max(1, abs(a)): ok += 1
                elif ua or ub: unid += 1
                else: erro += 1; print(f"✗ {lid}: {frase[:120]}")
    print(f"Contas certas: {ok} · com unidade (conferir à mão): {unid} · erradas: {erro}")
    sys.exit(1 if erro else 0)

if __name__ == "__main__":
    main()
