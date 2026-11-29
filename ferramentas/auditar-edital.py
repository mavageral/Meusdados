"""Auditoria de Português e Matemática: confere se cada item do Anexo III do edital nº 03/2026
e cada assunto que a Cesgranrio já cobrou (provas de Recenseador de 2006, 2009 e 2010)
está ensinado numa aula do Yaad1.

Uso:  python3 -I ferramentas/auditar-edital.py

Cada linha da lista diz: o item, as aulas onde ele deve estar e as palavras que provam
que está (basta uma de cada grupo separado por "|"). Item novo no edital ou assunto novo
numa prova = uma linha nova aqui.
"""
import json, os, re, sys, unicodedata
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = os.path.join(RAIZ, "projetos/sala-caverna/conteudo/trilha-ibge")

def norm(t):
    t = unicodedata.normalize("NFD", str(t).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", " ", t)

# (origem, item, aulas, [grupos de palavras: cada grupo precisa de ao menos uma])
LISTA = [
 ("Anexo III · Português I", "Compreensão de texto", "p11 p12 p13 p14 p15", ["compreen"]),
 ("Anexo III · Português II", "Sinônimos, antônimos e homônimos", "p10", ["sinonim", "antonim", "homonim"]),
 ("Anexo III · Português III", "Pontuação", "p06", ["virgula"]),
 ("Anexo III · Português III", "Estrutura e sequência lógica de frases e parágrafos", "p07", ["ordenar|sequencia", "paragrafo"]),
 ("Anexo III · Português IV", "Ortografia oficial", "p08", ["ortografia|grafa"]),
 ("Anexo III · Português IV", "Acentuação gráfica", "p09", ["acento|acentua"]),
 ("Anexo III · Português V", "Classes das palavras", "p04", ["classes"]),
 ("Anexo III · Português VI", "Concordância nominal e verbal", "p02", ["concordancia nominal", "concordancia verbal"]),
 ("Anexo III · Português VII", "Regência nominal e verbal", "p01", ["regencia nominal", "regencia|verbos que mais caem"]),
 ("Anexo III · Português VIII", "Verbos regulares e irregulares; vozes", "p05", ["irregular", "passiva"]),
 ("Anexo III · Português IX", "Emprego e colocação dos pronomes", "p03", ["pronome", "colocacao"]),
 ("Anexo III · Português X (versão de 11/11)", "Reescrita: substituição, reorganização, adequação da linguagem", "p07 p04", ["reescrit", "reorganiza", "linguagem formal"]),
 ("Anexo III · Português XI (versão de 11/11)", "Interpretação de manuais, orientações e instruções", "p11", ["manual", "instruc", "passos"]),
 ("Anexo III · Matemática I", "Naturais; múltiplos e divisores", "m02 m03", ["naturais", "multiplos", "divisores"]),
 ("Anexo III · Matemática II", "Inteiros e racionais", "m01 m02", ["inteiros", "racionais"]),
 ("Anexo III · Matemática III", "Razão, proporção, divisão proporcional, regra de três, porcentagem", "m04 m05 m06", ["razao", "proporcional", "regra de tres", "porcent| %"]),
 ("Anexo III · Matemática IV", "Equações do 1º grau", "m07", ["equac"]),
 ("Anexo III · Matemática V", "Medidas, conversão, sistema métrico decimal", "m08", ["comprimento", "superficie", "volume", "massa", "tempo"]),
 ("Anexo III · Matemática VI", "Áreas, perímetros e volumes", "m09", ["area", "perimetro", "volume"]),
 ("Anexo III · Matemática VII", "Tabelas, gráficos e quadros informativos", "m10", ["tabela", "grafico"]),
 ("Anexo III · Matemática VIII", "Mapas, croquis, esquemas e representações gráficas", "m11", ["mapa|escala", "croqui", "esquema"]),
 ("Prova 2006 q10", "Correlação de tempos verbais", "p05", ["cuidasse|correlac", "futuro do presente|tera"]),
 ("Prova 2009 q3", "Valor do pretérito imperfeito", "p05", ["imperfeito"]),
 ("Prova 2009 q6", "Frase e ilustração", "p11", ["imagem|ilustrac"]),
 ("Prova 2009 q7 e q10", "Ortografia: s/z e verbos em -ear", "p08", ["letras que confundem|s ou z| z "]),
 ("Prova 2009 q17", "Fuso horário", "m02", ["fuso"]),
 ("Prova 2009 q18 e q19", "Juros de empréstimo parcelado", "m06", ["juros"]),
 ("Prova 2009 q20 e 2010 q13", "Descontos", "m06", ["desconto"]),
 ("Prova 2010 q5", "Conjunções e sentido", "p04", ["conjunc"]),
 ("Prova 2010 q6", "Pronome com valor de posse", "p03", ["possess|posse"]),
 ("Prova 2010 q7", "Preposição", "p04", ["preposic"]),
 ("Prova 2010 q8", "Conjugação (clarear)", "p05", ["ear|irregular"]),
 ("Prova 2010 q10", "Mau ou mal", "p08", ["mau"]),
 ("Prova 2006 q19", "MMC com horários", "m03", ["mmc"]),
 ("Prova 2010 q19", "MDC para grupos", "m03", ["mdc"]),
 ("Prova 2010 q16", "Gráfico de setores", "m06 m10", ["setores"]),
 ("Prova 2010 q15", "Equação com dinheiro (troco)", "m07 m01", ["troco|equac"]),
 ("Prova 2009 q13 e 2010 q18", "Conversão de tempo", "m08", ["segundo|minuto"]),
]

def texto_aulas():
    out = {}
    for a in ["matematica.json", "portugues.json", "portugues-textos.json"]:
        for L in json.load(open(os.path.join(TR, a), encoding="utf-8")):
            partes = [L.get("titulo"), *[b["t"] + " " + b["txt"] for b in L.get("blocos", [])],
                      *[x["p"] + " " + x["r"] for x in L.get("exemplos", [])], *L.get("pegadinhas", []), *L.get("resumo", []),
                      *[q["p"] + " " + " ".join(q["o"]) + " " + q.get("e", "") for q in L.get("qs", [])]]
            out[L["id"]] = " " + norm(" ".join(str(x) for x in partes if x)) + " "
    return out

def main():
    T, falta = texto_aulas(), 0
    for origem, item, aulas, grupos in LISTA:
        txt = " ".join(T.get(a, "") for a in aulas.split())
        sem = [g for g in grupos if not any(norm(w).strip() in txt for w in g.split("|"))]
        ok = not sem
        falta += not ok
        if not ok or "--tudo" in sys.argv:
            print(f"{'✓' if ok else '✗'} {origem}: {item} (aulas {aulas})" + ("" if ok else f" · falta: {', '.join(sem)}"))
    print(f"\nItens conferidos: {len(LISTA)} · faltando: {falta}")
    sys.exit(1 if falta else 0)

if __name__ == "__main__":
    main()
