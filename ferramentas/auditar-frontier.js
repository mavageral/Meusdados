/* Auditoria do Cognitive Frontier (Yaad1). Uso: node ferramentas/auditar-frontier.js [saida.md]
   Abre o app de verdade no Chromium, com IA SIMULADA (respostas fixas), e testa cada um dos 23 módulos:
   o que existe, o que funciona, o que persiste depois de recarregar a página e o que é só planejado.
   A IA simulada prova a lógica e a medição; não prova a qualidade das respostas da IA real. */
const { chromium } = require("playwright"); const path = require("path"); const fs = require("fs");
const APP = "file://" + path.resolve(__dirname, "../projetos/sala-caverna/index.html");
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 860 } }), p = await ctx.newPage(), erros = [];
  p.on("pageerror", e => erros.push(e.message));
  await p.addInitScript(() => { window.__SEM_SEMENTE = true; }); await p.goto(APP); await p.waitForTimeout(800);
  const semIA = await p.evaluate(() => CF_MODS.map(m => ({ id: m.id, nome: m.nome, e: cfEstado(m)[0] })));
  const R = await p.evaluate(async () => {
    const resp = n => ({ r: Array.from({ length: n }, (_, i) => ({ alt: i % 3, conf: .6, porque: "x" })) });
    let chamadas = 0; SAMPLE = async () => ""; SAMPLE.json = async pr => { chamadas++; const m = pr.match(/"n":(\d+),"enunciado"/g); const n = m ? m.length : 1;
      if (/CERBERUS · CRIAÇÃO/.test(pr)) return { alt: 0, passos: ["a"], conf: .5 }; if (/CERBERUS · CRÍTICA/.test(pr)) return { problemas: [], alt: 0, conf: .5 };
      if (/examinador adversário de um estudante/.test(pr)) return { sustentada: "não", premissas: [], melhor_objecao: "o", como_conferir: "c" };
      if (/PROMETHEUS\. Organize/.test(pr)) return { topicos: [{ t: "Atos administrativos", sub: [], pre: [] }], duvidas: [] };
      if (/Avalie de forma independente/.test(pr)) return { veredito: "v", oportunidades: ["o"], melhorias_comprovadas: [] };
      if (/Você é o OMEGA/.test(pr)) return { ...resp(n), proposta: { problema: "p", evidencia: "e", solucao: "s", custo: "c", riscos: "r", testes: "t", esperado: "x" } };
      return resp(n); }; SAMPLE.limits = async () => ({});
    const out = {}, ok = (k, c, d) => out[k] = { ok: !!c, d: d || "" }; let etapa = "início"; try {
    const auto = await cfAutoteste(); etapa="autoteste"; ok("autoteste", auto.every(x => x.ok), `${auto.filter(x => x.ok).length}/${auto.length}`);
    M.core.cfg.limiteDia = 48; M.core.plano = { n: 24, mem: "alternar" };
    const exps = []; for (let g = 0; g < 2; g++) { const x = cfExpNovo(); x.rapido = true; for (let i = 0; i < 7; i++) await cfCiclo(x); exps.push(x); }
    const [a, c] = exps, inter = a.qs.filter(k => c.qs.includes(k)).length;
    etapa="omega"; ok("omega", a.estado === "concluído" && c.estado === "concluído", `2 experimentos de ${a.qs.length} questões`);
    ok("independencia", inter === 0, `${inter} questões repetidas entre os dois conjuntos`);
    const Q = cfQs(a), esperado = Q.filter((q, i) => q.c === i % 3).length; ok("medicao", a.res.c7.acP === esperado && a.res.c7.vet.P.length === Q.length, `Prometheus ${a.res.c7.acP}, conta direta no gabarito ${esperado}`);
    const sig = (await Promise.all(a.msgs.map(m => cfVerif(a, m)))); etapa="assinaturas"; ok("assinaturas", sig.every(Boolean) && !(await cfVerif(a, { ...a.msgs[1], hipotese: "x" })), `${sig.filter(Boolean).length}/${sig.length} válidas; alteração detectada`);
    ok("memoria", !a.cfg.memoria && c.cfg.memoria && c.cfg.licoes.length > 0 === (a.res.c7.licoes.length > 0), `geração 1 sem, geração 2 ${c.cfg.memoria ? "com" : "sem"} memória (${c.cfg.licoes.length} lições)`);
    const S = cfStats(); etapa="estatistica"; ok("estatistica", S.est.length === 7 && S.est[0].n === 48 && S.testes.length === 3 && S.est.every(e => e.lo <= e.p && e.p <= e.hi), `7 estratégias, ${S.est[0].n} questões, intervalos e McNemar`);
    ok("proposta", (M.core.propExp || []).some(p => p.problema && p.testes && p.esperado), "propostas com problema, evidência, solução, custo, riscos, testes e resultado esperado");
    await cfRevVal(); etapa="revisao"; ok("revisao", M.core.revVal && M.core.revVal.nova.ver && M.core.revVal.mirror.ver, "Nova e Mirror avaliaram");
    M.core.cfg.limiteDia = M.core.uso.n; let lim = ""; try { await cfIA("x", "y"); lim = "passou"; } catch (e) { lim = e.code; } etapa="limite"; ok("limite", lim === "limite", "bloqueio no limite diário"); M.core.cfg.limiteDia = 48;
    const cb = await cfCerberus(cfBanco()[0]); M.core.cfg.limiteDia = 48; etapa="cerberus"; ok("cerberus", cb.V && "aOk" in cb.V, "3 avaliações");
    const mi = await cfMirror("1/2+1/4=1/3"); etapa="mirror"; ok("mirror", mi.sust === "não", "contestação");
    cfTjamCriar(); const d = M.core.tjam.disc[5]; await cfTjamArvore(d, "Atos administrativos: conceito e requisitos."); etapa="tjam"; ok("tjam", d.arv && d.fonte.versao === 1 && !frentes().some(f => /TJAM/.test(f.titulo)), "árvore, versão da fonte, fora da agenda");
    const tw = cfTwin(); etapa="twin"; ok("twin", tw.length > 30, `${tw.length} aulas modeladas`);
    ok("quantum", Math.abs(cfQSim(2, CF_QPRE.BELL.ops)[3] - .5) < 1e-12, "Bell exato");
    etapa="comandos"; ok("comandos", /testes passaram/.test(await cfComando("AUDIT SYSTEM")) && /não implementado/.test(await cfComando("DEEP RESEARCH: x")), "real e não implementado");
    etapa="g3"; { const c = cfG3(); let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      const mk = (id, t) => { const det = []; for (let i = 0; i < 36; i++) { const cc = i % 4, pr = rnd() < .95, cr = rnd() < .72, w = a => a ? cc : (cc + 1) % 4; det.push(["x" + id + i, cc, "M", 4, w(pr), .8, w(rnd() < .5), .6, w(rnd() < .5), .6, w(cr), .7]); } c.hist.push({ id, t, n: 36, det, acC: 0 }); };
      const h0 = c.hist.length; const T0 = Date.now() + 1e7; mk("S1", T0); const bom = cfNovaEstr({ tipo: "peso", p: { wP: 3, wN: 0, wM: 0, wC: 0 } }, "aud-bom"), ruim = cfNovaEstr({ tipo: "peso", p: { wP: 0, wN: 3, wM: 0, wC: 0 } }, "aud-ruim"); bom.t = ruim.t = T0 + 1; mk("S2", T0 + 2); mk("S3", T0 + 3);
      const sb = cfEstrStatus(bom).st, sr = cfEstrStatus(ruim).st; const prodAntes = c.prod; c.prod = prodAntes;
      ok("singlab", sb === "comprovada" && sr === "refutada" && cfValEstr({ tipo: "eval" }) === null, `melhor: ${sb}; pior: ${sr}; código arbitrário recusado`);
      ok("iniciativa", cfDetectar().length > 0, `${cfDetectar().length} lacunas detectadas nos próprios dados`);
      cfMemSync(); const n1 = c.memv.length; cfMemSync(); ok("memoria-evolutiva", c.memv.length === n1 && c.memv.some(m => m.tipo === "validado") && c.memv.some(m => m.tipo === "rejeitado"), `${n1} registros; repetir a sincronização não duplica`);
      c.hist.splice(h0); c.estr = c.estr.filter(x => x !== bom && x !== ruim); }
    ok("log", M.core.log.length > 10, `${M.core.log.length} eventos`);
    } catch (e) { out["erro em " + etapa] = { ok: false, d: JSON.stringify(e && (e.code || e.message) || e) }; }
    out.chamadas = chamadas; saveMain(); return out; });
  await p.reload(); await p.waitForTimeout(900);
  const pers = await p.evaluate(() => { try { const m = JSON.parse(localStorage.getItem("cav:main")); return { hist: (m.core && m.core.hist || []).length, tj: !!(m.core && m.core.tjam), msgs: m.core && m.core.exp ? m.core.exp.msgs.length : 0 }; } catch (e) { return null; } });
  R.persistencia = { ok: !!pers && pers.hist === 2 && pers.tj && pers.msgs > 0, d: pers ? `depois de recarregar: ${pers.hist} experimentos, Sala TJAM ${pers.tj ? "sim" : "não"}, ${pers.msgs} mensagens` : "nada salvo" };
  await b.close();
  const linhas = Object.entries(R).filter(([k]) => k !== "chamadas").map(([k, v]) => `| ${k} | ${v.ok ? "✓ passou" : "✗ FALHOU"} | ${v.d} |`);
  const md = `# Auditoria automática do Cognitive Frontier\n\nGerada por \`node ferramentas/auditar-frontier.js\` em ${new Date().toISOString().slice(0, 10)}. IA simulada (${R.chamadas} chamadas falsas); erros de página: ${erros.length}.\n\n| Verificação | Resultado | Detalhe |\n|---|---|---|\n${linhas.join("\n")}\n\n## Estado de cada módulo sem IA disponível\n\n| Módulo | Estado |\n|---|---|\n${semIA.map(m => `| ${m.nome} | ${m.e} |`).join("\n")}\n`;
  if (process.argv[2]) fs.writeFileSync(process.argv[2], md); console.log(md);
  process.exit(Object.values(R).every(v => typeof v !== "object" || v.ok) && !erros.length ? 0 : 1);
})();
