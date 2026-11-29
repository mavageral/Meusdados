"""Auditoria de cobertura: confere se cada informação importante da apostila oficial
aparece em algum lugar do que o Yaad1 ensina (aulas, exemplos, pegadinhas, resumos,
questões do curso, frases da apostila e provas reais).

Uso:  python3 -I ferramentas/auditar-cobertura.py            (resumo + lacunas)
      python3 -I ferramentas/auditar-cobertura.py --tudo     (mostra também as cobertas)
      python3 -I ferramentas/auditar-cobertura.py --json saida.json

Frases já lidas e aceitas (introduções, transições, paráfrases) ficam em
ferramentas/cobertura-revisadas.json e não voltam como lacuna.

Como decide:
- "Frase-chave" é uma frase da apostila com sinal de prova: definição ("é", "são",
  "considera-se"), regra ("deve", "não", "somente", "apenas", "exclusivamente",
  "automaticamente", "exceto", "independentemente"), número ou lista.
- Uma frase está coberta quando 70% ou mais das suas palavras de conteúdo
  (5 letras ou mais, sem as palavras comuns) aparecem juntas numa mesma aula
  (texto da aula + questões + frases daquela aula) ou numa mesma prova.
"""
import json, os, re, sys, unicodedata
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONT = os.path.join(RAIZ, "projetos/sala-caverna/conteudo")

def norm(t):
    t = unicodedata.normalize("NFD", str(t).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", " ", t).strip()

COMUNS = set("""apostila conteudo figura censo agropecuario agropecuaria agropecuarios estabelecimento estabelecimentos
recenseador recenseadores setor setores informacoes informacao sobre quando sempre podem pode devem deve tambem
outros outras outro outra mesmo mesma desde assim entre ainda estes estas esses essas aquele aquela nesse nessa neste
nesta cada todos todas como para pelo pela pelos pelas onde qual quais seja sejam sendo serao sera essa esse este esta
muito muita muitos muitas apenas somente""".split())
SINAIS = re.compile(r"\b(e|sao|considera se|considerad\w*|define\w*|chama\w* de|deve\w*|nao|nunca|somente|apenas|exclusivamente|"
                    r"automaticamente|exceto|independentemente|minimo|maximo|proibid\w*|obrigatori\w*|vedad\w*)\b")

def raiz(w):
    return w[:6]                                         # plural, gênero e conjugação viram a mesma raiz

def palavras(t):
    return [raiz(w) for w in norm(t).split() if len(w) >= 5 and w not in COMUNS and not w.isdigit()]

def frases_da_apostila():
    A = json.load(open(os.path.join(CONT, "apostila-ibge/apostila.json"), encoding="utf-8"))
    out = []
    for pg in A["paginas"]:
        if pg["p"] < 4 or pg["p"] > 66: continue          # capa, sumário e encerramento
        txt = " ".join(pg["t"])
        txt = re.sub(r"#\s*", " ", txt)
        partes = re.split(r"(?<=[.;:!?])\s+|\s+[▪•]\s+|\[Conteúdo da figura\]", txt)
        for f in partes:
            f = f.strip(" -–▪•")
            if len(f) < 45 or len(f) > 600: continue
            n = norm(f)
            if not (SINAIS.search(n) or re.search(r"\d", f)): continue
            ws = palavras(f)
            if len(set(ws)) < 4: continue
            out.append({"p": pg["p"], "frase": f, "ws": sorted(set(ws))})
    return out

def blocos_de_ensino():
    T = []
    def junta(*xs): return " ".join(str(x) for x in xs if x)
    arqs = ["tecnicos-1.json", "tecnicos-2.json", "matematica.json", "portugues.json", "portugues-textos.json"]
    extras = {}
    for e in ["tecnicos-extra.json", "matematica-extra.json", "portugues-extra.json"]:
        pe = os.path.join(CONT, "trilha-ibge", e)
        if os.path.exists(pe): extras.update(json.load(open(pe, encoding="utf-8")))
    frs = json.load(open(os.path.join(CONT, "trilha-ibge/frases-apostila.json"), encoding="utf-8"))
    for a in arqs:
        for L in json.load(open(os.path.join(CONT, "trilha-ibge", a), encoding="utf-8")):
            qs = L.get("qs", []) + extras.get(L["id"], [])
            txt = junta(L.get("titulo"), L.get("porque"), *[junta(b["t"], b["txt"]) for b in L.get("blocos", [])],
                        *[junta(x["p"], x["r"]) for x in L.get("exemplos", [])], *L.get("pegadinhas", []), *L.get("resumo", []),
                        *[junta(q["p"], " ".join(q["o"]), q.get("e")) for q in qs],
                        *[c["t"].replace("___", c["r"]) for c in frs if c["aula"] == L["id"]])
            T.append({"onde": f"aula {L['id']} · {L['titulo']}", "ws": {raiz(w) for w in norm(txt).split()}})
    for pf in sorted(os.listdir(os.path.join(CONT, "provas"))):
        P = json.load(open(os.path.join(CONT, "provas", pf), encoding="utf-8"))
        txt = " ".join(junta(q["p"], " ".join(q["o"]), q.get("e")) for q in P["qs"].values())
        T.append({"onde": f"prova {pf[:-5]}", "ws": {raiz(w) for w in norm(txt).split()}})
    return T

def main():
    fr, T = frases_da_apostila(), blocos_de_ensino()
    res = []
    for f in fr:
        best, onde = 0.0, ""
        for b in T:
            c = sum(1 for w in f["ws"] if w in b["ws"]) / len(f["ws"])
            if c > best: best, onde = c, b["onde"]
        faltam = [w for w in f["ws"] if not any(w in b["ws"] for b in T)]
        res.append({**f, "cobertura": round(best, 2), "onde": onde, "faltam": faltam})
    rev = os.path.join(RAIZ, "ferramentas/cobertura-revisadas.json")
    vistos = {(x["p"], x["inicio"]) for x in json.load(open(rev, encoding="utf-8"))["frases"]} if os.path.exists(rev) else set()
    for r in res: r["revisada"] = (r["p"], r["frase"][:80]) in vistos
    lac = [r for r in res if r["cobertura"] < 0.7 and not r["revisada"]]
    if "--json" in sys.argv:
        out = sys.argv[sys.argv.index("--json") + 1]
        json.dump([{k: v for k, v in r.items() if k != "ws"} for r in res], open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    cob = sum(1 for r in res if r["cobertura"] >= 0.7)
    print(f"Frases-chave da apostila: {len(res)} · cobertas: {cob} ({cob * 100 // max(1, len(res))}%) · lacunas novas: {len(lac)} · já revisadas à mão: {sum(1 for r in res if r['cobertura'] < 0.7 and r['revisada'])}")
    mostrar = res if "--tudo" in sys.argv else lac
    for r in sorted(mostrar, key=lambda r: (r["p"], r["cobertura"])):
        print(f"\n[p. {r['p']}] cobertura {int(r['cobertura'] * 100)}% · mais perto: {r['onde']}")
        print("  " + r["frase"][:400])
        if r["faltam"]: print("  palavras que não aparecem em lugar nenhum do curso: " + ", ".join(r["faltam"][:12]))

if __name__ == "__main__":
    main()
