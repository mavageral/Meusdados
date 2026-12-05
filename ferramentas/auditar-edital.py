"""Auditoria de Português e Matemática: confere se cada item do Anexo III do edital nº 03/2026
e cada assunto que a Cesgranrio já cobrou (provas de Recenseador de 2006, 2009 e 2010)
está ensinado numa aula do Yaad1.

Uso:  python3 -I ferramentas/auditar-edital.py [--tudo] [--resumo]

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
 # Anexo III oficial (edital nº 03/2026, PDF do IBGE de 05/11): 9 itens de Português e 8 de Matemática,
 # cada um quebrado nos subtemas que a banca cobra nesse nível.
 ("Anexo III · Português I", "Ideia principal e informação explícita", "p11 p12 p13 p14 p15", ["ideia principal|ideia central"]),
 ("Anexo III · Português I", "Inferência (o que o texto permite concluir)", "p11", ["inferencia|concluir"]),
 ("Anexo III · Português I", "Sentido de palavra no contexto", "p11 p10", ["no contexto"]),
 ("Anexo III · Português I", "Referência de pronomes (coesão)", "p11 p07", ["retoma"]),
 ("Anexo III · Português I", "Eliminar alternativas (extrapola, reduz, contradiz)", "p11", ["extrapola"]),
 ("Anexo III · Português I", "Gêneros e tipos de texto (crônica, informativo, opinião)", "p12 p13 p14 p15", ["cronica", "opiniao|tese"]),
 ("Anexo III · Português II", "Sinônimos", "p10", ["sinonim"]),
 ("Anexo III · Português II", "Antônimos", "p10", ["antonim"]),
 ("Anexo III · Português II", "Homônimos (homófonos, homógrafos, perfeitos)", "p10", ["homofon", "homograf"]),
 ("Anexo III · Português II", "Denotação e conotação", "p10", ["conotac"]),
 ("Anexo III · Português III", "Vírgula: usos e proibições", "p06", ["virgula", "sujeito do verbo"]),
 ("Anexo III · Português III", "Outros sinais (ponto e vírgula, dois-pontos, travessão, aspas, reticências)", "p06", ["dois pontos", "reticencias"]),
 ("Anexo III · Português III", "Frase, oração e período", "p06", ["oracao", "periodo"]),
 ("Anexo III · Português III", "Coesão e conectivos", "p07", ["coesao", "conectiv"]),
 ("Anexo III · Português III", "Sequência lógica de frases e parágrafos", "p07", ["ordenar|sequencia", "paragrafo"]),
 ("Anexo III · Português IV", "Letras que confundem (s, z, x, ch, g, j)", "p08", ["letras que confundem"]),
 ("Anexo III · Português IV", "Parônimos e homônimos de grafia (mal/mau, há/a, porquês)", "p08", ["mal x mau|mal e mau|mau", "porques|por que"]),
 ("Anexo III · Português IV", "Hífen pelo Acordo Ortográfico", "p08", ["hifen"]),
 ("Anexo III · Português IV", "Regras de acentuação", "p09", ["oxitona", "paroxitona", "proparoxitona"]),
 ("Anexo III · Português IV", "Acentos que caíram com o Acordo", "p09", ["acordo"]),
 ("Anexo III · Português IV", "Acentos diferenciais", "p09", ["diferencia"]),
 ("Anexo III · Português V", "As dez classes de palavras", "p04", ["classes", "interjeic"]),
 ("Anexo III · Português V", "Substantivo e adjetivo: gênero e número", "p04", ["genero", "plural"]),
 ("Anexo III · Português V", "Grau do substantivo e do adjetivo", "p04", ["superlativo", "aumentativo|diminutivo"]),
 ("Anexo III · Português V", "Artigo e numeral", "p04", ["artigo definido", "ordinal"]),
 ("Anexo III · Português V", "Advérbio", "p04", ["adverbio"]),
 ("Anexo III · Português V", "Preposição (as 18 essenciais)", "p04", ["preposic", " per "]),
 ("Anexo III · Português V", "Conjunções coordenativas e subordinativas", "p04", ["coordenativ", "subordinativ"]),
 ("Anexo III · Português V", "Mudança de classe pelo uso", "p04", ["depende do uso|muda de classe"]),
 ("Anexo III · Português VI", "Concordância verbal: regra e sujeito composto", "p02", ["concordancia verbal", "sujeito composto"]),
 ("Anexo III · Português VI", "Verbos impessoais (haver, fazer)", "p02", ["haver", "fazer"]),
 ("Anexo III · Português VI", "Partícula 'se' (passiva x indeterminado)", "p02", ["precisa se|vendem se"]),
 ("Anexo III · Português VI", "Concordância nominal (anexo, obrigado, meio, bastante)", "p02", ["concordancia nominal", "meio", "bastante"]),
 ("Anexo III · Português VII", "Regência verbal", "p01", ["assistir", "obedecer"]),
 ("Anexo III · Português VII", "Regência nominal", "p01", ["regencia nominal"]),
 ("Anexo III · Português VII", "Crase", "p01", ["crase"]),
 ("Anexo III · Português VIII", "Verbos regulares e irregulares", "p05", ["regulares", "irregular"]),
 ("Anexo III · Português VIII", "Formas que confundem (-ear, ver/vir, derivados)", "p05", ["clareie|clareio", "vier"]),
 ("Anexo III · Português VIII", "Tempos e correlação verbal", "p05", ["correlac|cuidasse"]),
 ("Anexo III · Português VIII", "Modos (indicativo, subjuntivo, imperativo)", "p05", ["indicativo", "subjuntivo", "imperativo"]),
 ("Anexo III · Português VIII", "Formas nominais (infinitivo, gerúndio, particípio)", "p05", ["gerundio", "participio", "infinitivo"]),
 ("Anexo III · Português VIII", "Vozes ativa, passiva e reflexiva", "p05", ["passiva analitica", "passiva sintetica", "reflexiva"]),
 ("Anexo III · Português IX", "Pessoais retos e oblíquos (para eu, para mim)", "p03", ["retos", "obliquos"]),
 ("Anexo III · Português IX", "O, a, lhe", "p03", ["lhe"]),
 ("Anexo III · Português IX", "Demonstrativos (este, esse, aquele)", "p03", ["demonstrativ"]),
 ("Anexo III · Português IX", "Relativos (que, cujo, onde)", "p03", ["cujo"]),
 ("Anexo III · Português IX", "Possessivos", "p03", ["possessiv"]),
 ("Anexo III · Português IX", "Colocação pronominal", "p03", ["proclise", "mesoclise"]),
 ("Anexo III · Português IX", "Pronomes de tratamento", "p03", ["vossa excelencia", "vossa senhoria"]),
 ("Fora do edital oficial (cópia de 11/11)", "Reescrita: substituição, reorganização, adequação da linguagem", "p07 p04", ["reescrit", "reorganiza", "linguagem formal"]),
 ("Fora do edital oficial (cópia de 11/11)", "Interpretação de manuais, orientações e instruções", "p11", ["manual", "instruc", "passos"]),
 ("Anexo III · Matemática I", "Operações com naturais e ordem das operações", "m02", ["naturais", "ordem das operacoes"]),
 ("Anexo III · Matemática I", "Propriedades das operações", "m02", ["comutativa", "distributiva"]),
 ("Anexo III · Matemática I", "Potência e raiz quadrada", "m02", ["potencia", "raiz quadrada"]),
 ("Anexo III · Matemática I", "Múltiplos, divisores e primos", "m03", ["multiplos", "divisores", "primo"]),
 ("Anexo III · Matemática I", "Critérios de divisibilidade", "m03", ["divisibilidade"]),
 ("Anexo III · Matemática I", "MMC e MDC em problemas", "m03", ["mmc", "mdc"]),
 ("Anexo III · Matemática II", "Inteiros e regra de sinais", "m02", ["inteiros", "regra de sinais"]),
 ("Anexo III · Matemática II", "Frações: somar, subtrair, multiplicar, dividir", "m01", ["somar e subtrair", "multiplicar e dividir"]),
 ("Anexo III · Matemática II", "Decimais e conversão fração, decimal e porcentagem", "m01", ["decimais", "0,25"]),
 ("Anexo III · Matemática II", "Comparar e ordenar frações", "m01", ["comparar e ordenar|mesmo numerador"]),
 ("Anexo III · Matemática II", "Problemas com frações e negativos (saldo, temperatura, fuso)", "m01 m02", ["problema tipico|como a banca cobra", "fuso"]),
 ("Anexo III · Matemática III", "Razão e proporção", "m04", ["razao", "propriedade fundamental"]),
 ("Anexo III · Matemática III", "Grandezas diretamente e inversamente proporcionais", "m04", ["diretamente", "inversamente"]),
 ("Anexo III · Matemática III", "Divisão proporcional", "m04", ["divisao proporcional"]),
 ("Anexo III · Matemática III", "Regra de três simples (direta e inversa)", "m05", ["regra de tres", "inversa"]),
 ("Anexo III · Matemática III", "Porcentagem: aumento, desconto, sucessivos", "m06", ["aumento", "desconto", "sucessivos"]),
 ("Anexo III · Matemática III", "Porcentagem: juros em parcelamentos", "m06", ["juros"]),
 ("Anexo III · Matemática IV", "Resolver equação do 1º grau", "m07", ["equac", "passo a passo"]),
 ("Anexo III · Matemática IV", "Montar a equação a partir do texto", "m07", ["do texto para a equacao"]),
 ("Anexo III · Matemática IV", "Equação com frações", "m07", ["fracoes na equacao"]),
 ("Anexo III · Matemática V", "Comprimento", "m08", ["comprimento"]),
 ("Anexo III · Matemática V", "Superfície (m², hectare)", "m08", ["hectare"]),
 ("Anexo III · Matemática V", "Volume e capacidade (m³, litro)", "m08", ["capacidade", "litro"]),
 ("Anexo III · Matemática V", "Massa", "m08", ["massa"]),
 ("Anexo III · Matemática V", "Tempo (não decimal)", "m08", ["tempo"]),
 ("Anexo III · Matemática V", "Sistema métrico decimal (degraus)", "m08", ["degrau"]),
 ("Anexo III · Matemática VI", "Perímetro", "m09", ["perimetro"]),
 ("Anexo III · Matemática VI", "Áreas (retângulo, triângulo, trapézio, círculo)", "m09", ["triangulo", "trapezio", "circulo"]),
 ("Anexo III · Matemática VI", "Volumes (paralelepípedo, cubo, cilindro)", "m09", ["paralelepipedo", "cilindro"]),
 ("Anexo III · Matemática VII", "Tabelas e quadros", "m10", ["tabela"]),
 ("Anexo III · Matemática VII", "Gráficos de barras, setores e linhas", "m10", ["barras", "setores", "linhas"]),
 ("Anexo III · Matemática VII", "Média e leitura de unidade", "m10", ["media", "unidade"]),
 ("Anexo III · Matemática VIII", "Escala numérica e gráfica", "m11", ["escala numerica", "escala grafica"]),
 ("Anexo III · Matemática VIII", "Orientação e rosa dos ventos", "m11", ["rosa dos ventos"]),
 ("Anexo III · Matemática VIII", "Croquis e esquemas", "m11", ["croqui", "esquema"]),
 ("Anexo III · Matemática VIII", "Distância, velocidade e tempo no mapa", "m11", ["velocidade"]),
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
    por = {}
    for origem, item, aulas, grupos in LISTA:
        if not origem.startswith("Anexo III"): continue
        txt = " ".join(T.get(x, "") for x in aulas.split()); ok = all(any(norm(w).strip() in txt for w in g.split("|")) for g in grupos)
        r = por.setdefault(origem, [0, 0]); r[0] += ok; r[1] += 1
    if "--resumo" in sys.argv:
        print("\nCoerência por item do Anexo III (subtemas cobertos):")
        for o, (a, b) in por.items(): print(f"  {o}: {a}/{b} = {a*100//b}%")
        tot = sum(v[0] for v in por.values()), sum(v[1] for v in por.values()); print(f"  TOTAL: {tot[0]}/{tot[1]} = {tot[0]*100//tot[1]}%")
    print(f"\nItens conferidos: {len(LISTA)} · faltando: {falta}")
    sys.exit(1 if falta else 0)

if __name__ == "__main__":
    main()
