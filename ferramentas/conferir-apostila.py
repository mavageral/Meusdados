"""Confere se a cópia em texto da apostila (conteudo/apostila-ibge/apostila.json) é fiel ao PDF oficial.
Baixa o PDF da URL guardada no próprio JSON (campo "fonte") para uma pasta temporária, extrai o texto
com pdftotext e procura sequências de 3 palavras da cópia que não existem no PDF.
As descrições de figuras ("[Conteúdo da figura]") são ignoradas: o PDF tem só a imagem.

Uso:  python3 -I ferramentas/conferir-apostila.py            (precisa de rede e do pdftotext)
      python3 -I ferramentas/conferir-apostila.py --pdf arquivo.pdf
Saída: as páginas com trechos que não estão no PDF (nenhuma = cópia fiel).
"""
import json, os, re, subprocess, sys, tempfile, unicodedata, urllib.request
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AP = os.path.join(RAIZ, "projetos/sala-caverna/conteudo/apostila-ibge/apostila.json")

def palavras(t):
    t = unicodedata.normalize("NFD", str(t).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", " ", t).split()

def main():
    A = json.load(open(AP, encoding="utf-8"))
    if "--pdf" in sys.argv: pdf = sys.argv[sys.argv.index("--pdf") + 1]
    else:
        pdf = os.path.join(tempfile.mkdtemp(), "apostila.pdf")
        urllib.request.urlretrieve(A["fonte"], pdf)
    txt = subprocess.run(["pdftotext", pdf, "-"], capture_output=True, text=True, check=True).stdout
    w = palavras(txt); tri = set(zip(w, w[1:], w[2:]))
    ruins = 0
    for p in A["paginas"]:
        c = palavras(re.sub(r"\[Conteúdo da figura\][^#|]*", " ", " ".join(p["t"])))
        fora = [i for i in range(len(c) - 2) if (c[i], c[i + 1], c[i + 2]) not in tri]
        seqs = []
        for i in fora:
            if seqs and i <= seqs[-1][1] + 1: seqs[-1][1] = i
            else: seqs.append([i, i])
        longas = [" ".join(c[a:b + 3]) for a, b in seqs if b - a >= 3 and not re.fullmatch(r"[\d ]+|.*\b(setor|municipio|distrito)\b.*\d.*", " ".join(c[a:b + 3]))]
        if longas: ruins += 1; print(f"p. {p['p']}: " + " | ".join(longas[:4]))
    print(f"\nPáginas com trecho que não está no PDF: {ruins} de {len(A['paginas'])}")
    sys.exit(1 if ruins else 0)

if __name__ == "__main__":
    main()
