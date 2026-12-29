/* Testes do app Yaad1 (projetos/sala-caverna/index.html), com IA, conectores, ditado e voz SIMULADOS.
   Uso: node ferramentas/testes/yaad1.test.js   (sai com código 1 se algo falhar)
   Em paralelo: YAAD1_PARTE=1/3, 2/3 e 3/3 em três processos.
   Cada cenário abre o app do zero em 375 e 390 px e confere: comportamento, ausência de erros e de rolagem lateral.
   Dados de teste fictícios; nada é enviado a serviço nenhum. */
const { chromium } = require("playwright");
const path = require("path");
const APP = "file://" + path.resolve(__dirname, "../../projetos/sala-caverna/index.html");
const LARGURAS = [375, 390];
let falhas = 0, passos = 0;
const ok = (cond, msg) => { passos++; if (!cond) { falhas++; console.log("  ✗ " + msg); } };

/* Simulações reaproveitadas pelos cenários */
const MOCKS = () => {
  const job = (id, name, city, dl, sal) => ({ id, name, careerPageName: "Empresa " + id, type: "vacancy_type_effective", publishedDate: "2026-11-25T19:31:27.846Z", applicationDeadline: dl, city, state: "Roraima", jobUrl: "https://x.gupy.io/job/" + id, workplaceType: "on-site", description: "Requisitos: Excel; Power BI é diferencial.", salary: sal ? { status: "disclosed", label: "Salário: R$ 3.034,02/mês" } : { status: "not_disclosed", label: "" } });
  window.__chamadas = [];
  LIMITS = { tools: true };
  MCP = {
    describeTool: async () => ({ inputSchema: { properties: { objective: { type: "string" }, urls: { type: "array" } }, required: ["objective"] } }),
    callTool: async (server, tool, input) => {
      window.__chamadas.push(server + ":" + tool);
      if (server === "Gupy" && tool === "search_jobs") return { payload: { data: { data: [job(1, "Assistente Administrativo", "Boa Vista", "2026-12-15", true), job(2, "Atendente", "Iracema", "2026-12-20"), job(3, "Vaga vencida", "Boa Vista", "2026-11-01")], pagination: { total: 83 } } } };
      if (server === "Gupy" && tool === "get_job_by_id") return { payload: { data: job(input.id, "Assistente Administrativo", "Boa Vista", "2026-12-15", true) } };
      if (tool === "tomtom-geocode") return { payload: { features: [{ geometry: { coordinates: input.query.startsWith("Iracema") ? [-61.05, 2.17] : [-60.67, 2.82] } }] } };
      if (tool === "tomtom-routing") return { payload: { features: [{ properties: { summary: { lengthInMeters: 98000, travelTimeInSeconds: 5100 } } }] } };
      return { payload: { results: [] } };
    }
  };
  const resp = (pr) => {
    if (/liga a pessoa a oportunidades REAIS/.test(pr)) return { itens: [{ tipo: "seletivo", titulo: "Recenseador do IBGE", onde: "Iracema - RR", salario: "R$ 1.741", inscricao_ate: "2026-11-30", prova: "2027-01-31", porque: "Renda perto.", url: "https://www.ibge.gov.br/x" }] };
    if (/LEIA o edital oficial/.test(pr)) return { titulo: "Recenseador IBGE", prova: "2027-01-31", banca: "Cesgranrio", corte: "18 de 60 pontos", materias: [{ n: "Língua Portuguesa", questoes: 15, topicos: ["Interpretação"] }, { n: "Matemática", questoes: 15, topicos: ["Porcentagem"] }], marcos: [{ r: "Inscrição até", d: "2026-11-30" }, { r: "Prova", d: "2027-01-31" }] };
    if (/SALA VIVA/.test(pr)) return { cenas: [{ quem: "professor", fala: "Vamos isolar o x." }, { quem: "professor", fala: "Sua vez.", pausa: { p: "3x=9, x=?", o: ["3", "6", "9"], c: 0, porque: "9/3=3." } }] };
    if (/Crie 6 questões/.test(pr)) return { qs: Array.from({ length: 6 }, (_, i) => ({ mat: i % 2 ? "Matemática" : "Língua Portuguesa", tema: "T" + i, p: "Q" + i, o: ["A", "B", "C", "D", "E"], c: i % 5, e: "Porque." })) };
    if (/Resolva cada questão/.test(pr)) return { r: [0, 1, 2, 3, 4, 9] };
    if (/Prepare uma CANDIDATURA/.test(pr)) return { aderencia: { nota: "média", atende: ["Excel"], parcial: [], falta: ["TOTVS"] }, curriculo: "RESUMO\n[COMPLETAR: telefone]", mensagem: "Olá.", perguntas: [{ p: "Fale de você.", como_responder: "Conte." }], antes_de_enviar: ["Telefone"], cuidado: "TOTVS." };
    return { titulo: "Aula", ideia: "x", passos: [{ t: "P", txt: "t" }], exemplo: { enunciado: "a", resolucao: "b" }, quadro: "2x=4", armadilhas: [], treino: [] };
  };
  const fn = async (turns, opts) => { const T = Object.fromEntries((opts.tools || []).map(t => [t.name, t])); if (T.propor_ritmo) await T.propor_ritmo.execute({ ritmo: "manter", dias: 14, motivo: "trabalho" }); const t = "Deixei pronto para você confirmar."; if (opts.onText) opts.onText({ text: t }); return { text: t }; };
  fn.json = async (pr) => resp(pr); fn.limits = async () => ({});
  SAMPLE = fn;
  M.profile.local = { cidade: "Iracema", uf: "RR" };
};

async function abrir(b, w) {
  const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
  const p = await ctx.newPage(); const erros = [];
  p.on("pageerror", e => erros.push(e.message));
  await p.addInitScript(() => { window.__SEM_SEMENTE = true; });
  await p.clock.install({ time: new Date(2026, 10, 27, 10, 5) });
  await p.goto(APP); await p.waitForTimeout(700);
  await p.evaluate(MOCKS);
  return { p, ctx, erros };
}
const semRolagem = async (p, w) => (await p.evaluate(() => document.documentElement.scrollWidth)) <= w;

/* na frente do IBGE, missão, caminho e preparação ficam em "Mais do seu plano" */
const abrirMais = (p) => p.evaluate(() => { const d = document.querySelector("#mais-pl"); if (d && !d.open) d.open = true; });

const CENARIOS = {
  "Roteiro do dia: passo de agora, Fiz, próximo sozinho, desfazer e pontos": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 28, 10, 5));
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); rtPend(rtHj()).forEach(x => mark(rtHj(), x.blk, { st: "nao", motivo: "teste" })); TAB = "hoje"; PAINEL = false; render(); window.scrollTo(0, 0); });
    const a = await p.evaluate(() => { const b = [...document.querySelectorAll("#rt .rt-bt .btn")]; return { q: $("#rt .rt-q").textContent, prox: proximaLicao("tec").titulo, bts: b.map(x => x.textContent.trim()), fundo: Math.max(...b.map(x => x.getBoundingClientRect().bottom)), menu: document.querySelector(".tabbar").getBoundingClientRect().top, n: document.querySelectorAll("#rt .tri>li").length, tot: rtConta(rtItens(rtHj())).tot, xp: XP(), rib: !!document.querySelector(".inicio #ribbon"), h: $("#rt .rt-h").textContent, ck: [...document.querySelectorAll("#rt .rt-ck")].every(x => x.getBoundingClientRect().width >= 44 && x.getBoundingClientRect().height >= 44) }; });
    ok(a.q === a.prox && a.bts.join() === "Assistir à videoaula", "o passo de agora não é a próxima aula do bloco: " + JSON.stringify([a.q, a.bts]));
    ok(/^Agora · até 11h45 · faltam 1h40$/.test(a.h), "horário do passo errado: " + a.h);
    ok(a.fundo <= a.menu, `botões do passo fora da primeira tela: ${Math.round(a.fundo)} > ${Math.round(a.menu)}`);
    ok(a.n === 8 && a.tot > 5 && !a.rib && a.ck, "a lista não abre curta, a faixa antiga continua na tela Hoje ou o alvo de toque é pequeno: " + JSON.stringify([a.n, a.tot, a.rib, a.ck]));
    /* "Dia inteiro" mostra tudo, lembra a escolha e volta sem a página pular */
    const li = await p.evaluate(() => { const o = {}, bt = () => document.querySelector('#rt [data-act="rt-tudo"]'), n = () => document.querySelectorAll("#rt .tri>li").length; bt().scrollIntoView({ block: "center" }); bt().click(); o.tudo = n(); o.ex = bt().getAttribute("aria-expanded"); o.foco = document.activeElement === bt(); render(); o.lembra = n();
      /* todo círculo que parece de marcar marca; "Fechar o dia" abre o fechamento e tem seta, não anel de marcar */
      o.mudos = [...document.querySelectorAll("#rt .rt-ck:not(.so)")].filter(x => x.tagName !== "BUTTON" || !x.dataset.act).length; o.fecha = document.querySelector("#rt li.fecha .rt-ck").dataset.act + (document.querySelector("#rt li.fecha .rt-ck use").getAttribute("href"));
      bt().scrollIntoView({ block: "center" }); const y = bt().getBoundingClientRect().top; bt().click(); o.curta = n(); o.pulo = Math.round(Math.abs(bt().getBoundingClientRect().top - y)); return o; });
    ok(li.tudo === a.tot + 1 && li.ex === "true" && li.foco && li.lembra === li.tudo && li.curta === 8 && li.pulo <= 2, "Dia inteiro não abre, não lembra ou faz a página pular: " + JSON.stringify(li));
    ok(li.mudos === 0 && li.fecha === "rt-abrir#i-arrow", "há círculo com cara de marcar que não faz nada: " + JSON.stringify(li));
    /* dois toques seguidos no mesmo lugar: o segundo cairia no "Fiz" do próximo passo e não pode marcar */
    const foco = await p.evaluate(() => { const fiz = () => document.querySelector('#rt .rt-ag [data-act="rt-fiz"]').click(); fiz(); const f = document.activeElement.className; fiz(); return f; }); await p.waitForTimeout(150);
    const b = await p.evaluate(() => { const k = bkey(blocksOf(today()).find(x => x.foco)), r = DAYS[iso(today())].blocks; return { r: r[k], feitos: Object.values(r).filter(x => x.st === "feito").length, xp: XP(), q: $("#rt .rt-h").textContent, fb: $("#rt .rt-fb").textContent, conf: !!document.querySelector('#rt [data-act="rt-conf"]'), est: allStudy().length, sem: semanaFeita().find(x => x.hoje), cont: $("#rt .rt-cab .mono").textContent, vivo: $("#rt-live").textContent, apt: aptidao().pts }; });
    ok(b.feitos === 1 && b.r && b.r.st === "feito" && b.r.decl && b.r.est && !b.r.mat, "Fiz não gravou só um registro declarado (ou o toque duplo marcou dois): " + JSON.stringify(b));
    ok(b.xp === a.xp + 5 && /\+5 pontos/.test(b.fb) && /Primeiro passo do dia feito/.test(b.fb) && b.cont === "1 de " + a.tot, "retorno da tarefa sem os pontos ou sem a contagem: " + b.fb + " / " + b.cont);
    ok(/^Às 13h30/.test(b.q) && b.conf && /^Feito:/.test(b.vivo) && /rt-q/.test(foco), "o próximo passo não apareceu sozinho, ou faltou aviso e foco: " + JSON.stringify([b.q, b.vivo, foco]));
    ok(b.est === 0 && b.sem.on && !b.sem.ver, "o declarado contou como domínio ou não acendeu o dia de estudo");
    await p.click('#rt .rt-fb [data-act="rt-fiz"]'); await p.waitForTimeout(100);
    const c = await p.evaluate(() => ({ n: Object.values(DAYS[iso(today())].blocks).filter(x => x.st === "feito").length, xp: XP(), q: $("#rt .rt-q").textContent, fb: !!$("#rt .rt-fb") }));
    ok(c.n === 0 && c.xp === a.xp && c.q === a.prox && !c.fb, "desfazer não voltou ao passo e aos pontos de antes: " + JSON.stringify(c));
    const e = await p.evaluate(() => { rtItens(rtHj()).filter(x => x.kd !== "final").forEach(x => rtFiz(x.k, rtHj())); const o = { fb: $("#rt .rt-fb").textContent, seg: rtConta(rtItens(rtHj())).ok, conq: conquistas().find(x => x.n === "Dia completo").got, q: $("#rt .rt-q").textContent }; day(rtHj()).final = { closed: true }; render(); o.fim = $("#rt .rt-ag").textContent; return o; });
    ok(/Dia completo/.test(e.fb) && e.seg === a.tot && e.conq && e.q === "Fechar o dia" && /Dia fechado/.test(e.fim) && /Amanhã, às/.test(e.fim), "dia completo sem o retorno certo: " + JSON.stringify(e));
    /* celular de tela baixa: "Começar" e "Fiz" ficam acima do menu, antes e depois de marcar, e o retorno continua à vista */
    const vp = p.viewportSize(); await p.setViewportSize({ width: 360, height: 640 }); await p.waitForTimeout(800);
    const g = await p.evaluate(async () => { const hj = rtHj(), y = () => Math.round(Math.max(...[...document.querySelectorAll("#rt .rt-bt .btn")].map(x => x.getBoundingClientRect().bottom))); day(hj).final = null; day(hj).blocks = {}; rtPend(hj).forEach(x => mark(hj, x.blk, { st: "nao", motivo: "teste" })); RT_FB = null; TAB = "hoje"; PAINEL = false; render(); window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 60));
      const o = { m: Math.round(document.querySelector(".tabbar").getBoundingClientRect().top), a: y() }; document.querySelector('#rt .rt-ag [data-act="rt-fiz"]').click(); await new Promise(r => setTimeout(r, 60)); o.d = y(); o.fb = Math.round(document.querySelector("#rt .rt-fb").getBoundingClientRect().top); return o; });
    ok(g.a <= g.m && g.d <= g.m && g.fb >= 0, "em tela baixa o menu cobre os botões do passo: " + JSON.stringify(g));
    await p.setViewportSize(vp);
  },
  "Trilha: tocar em qualquer passo abre a tarefa; vida pergunta e conclui; feito dá para desmarcar": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 9, 50));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; M.rtTudo = true; M.simulado = { hist: [] }; render(); const o = { k: {} };
      const li = re => [...document.querySelectorAll("#rt .tri>li")].find(x => re.test(x.textContent)), n = () => Object.keys((DAYS[rtHj()] || {}).blocks || {}).length;
      o.marca = document.querySelectorAll('#rt .rt-ck[data-act="rt-fiz"]').length;
      for (const re of [/Oração da manhã/, /Bíblia/, /Academia/, /questões 1 a 45/, /terminar até a 45/, /Família e lanche/, /Preparação pastoral/]) for (const alvo of [".rt-ck", "[data-act=rt-abrir].rt-tx,.rt-ab"]) { li(re).querySelector(alvo).click(); o.k[re.source + alvo[0] + alvo[1]] = SH.hidden ? "nada" : FLOW.kind; closeSheet(); }
      o.n = n(); return o; });
    ok(a.marca === 0 && a.n === 0 && Object.entries(a.k).every(([k, v]) => v === (/45/.test(k) ? "simulado" : "vivi")), "tocar no passo não abriu a tarefa, ou marcou sem abrir: " + JSON.stringify(a));
    const li = t => p.locator("#rt .tri>li", { hasText: t }).first();
    await li("Bíblia e teologia").locator(".rt-tx").click(); await p.fill("#vv-0", "João 15"); await p.fill("#vv-1", "<b>Permanecer</b>"); await p.click('[data-sh="next"]'); await p.waitForTimeout(150);
    const b = await p.evaluate(() => { const r = DAYS[rtHj()].blocks[bkey(blocksOf(today()).find(x => x.c === "biblia"))]; return { r, fecha: SH.hidden, fb: $("#rt .rt-fb").textContent, foco: document.activeElement.dataset.fk, xp: XP() }; });
    ok(b.r.st === "feito" && b.r.viv.t.join() === "João 15,<b>Permanecer</b>" && b.fecha && /\+5 pontos/.test(b.fb) && b.foco === "q", "a leitura não guardou o texto ou não concluiu: " + JSON.stringify(b));
    await li("Oração da manhã").locator(".rt-ck").click(); await p.click('[data-pick="vv"] [data-v="Em paz"]'); await p.click('[data-pick="vv"] [data-v="Em paz"]'); const solto = await p.locator('[data-pick="vv"] [aria-pressed="true"]').count(); await p.click('[data-pick="vv"] [data-v="Com gratidão"]'); await p.click('[data-sh="next"]');
    /* feito: mostra o que foi escrito, salva sem pontos a mais, desmarca devolvendo os pontos e guarda o rascunho */
    const c = await p.evaluate(() => { const o = {}, hj = rtHj(), B = DAYS[hj].blocks, k = bkey(blocksOf(today()).find(x => x.c === "biblia")), ko = bkey(blocksOf(today()).find(x => x.c === "oracao")); o.or = B[ko].viv.o; const x0 = XP();
      rtComecar("b|" + k, hj); o.v = $("#vv-1").value; $("#vv-0").value = "João 16"; FLOW.next(); o.s = B[k].viv.t[0]; o.dx = XP() - x0; openDay(hj); o.dia = /João 16/.test(SH.textContent) && !SH.querySelector(".item b b"); closeSheet();
      rtComecar("b|" + k, hj); SH.querySelector('[data-vv="solta"]').click(); o.off = !B[k]; o.menos = XP() - x0; rtComecar("b|" + k, hj); o.rasc = $("#vv-0").value; closeSheet(); o.nada = !B[k]; return o; });
    ok(!solto && c.or === "Com gratidão" && c.v === "<b>Permanecer</b>" && c.s === "João 16" && c.dx === 0 && c.dia && c.off && c.menos === -5 && c.rasc === "João 16" && c.nada, "rever ou desmarcar o passo falhou: " + JSON.stringify([solto, c]));
    /* fechar no X guarda o rascunho e não muda a página de lugar; toque duplo em Concluir não abre outra aba; "não deu" não some só por abrir */
    await p.waitForTimeout(500); await li("Família e lanche").scrollIntoViewIfNeeded(); const y0 = await p.evaluate(() => scrollY); await li("Família e lanche").locator(".rt-ck").click(); await p.fill("#vv-0", "conversa"); const y1 = await p.evaluate(() => { const y = scrollY; closeSheet(); return y; });
    const f = await p.evaluate(() => { const o = { y: scrollY, foco: document.activeElement.textContent, ls: /conversa/.test(localStorage.getItem("cav:viv")) }, hj = rtHj(), g = blocksOf(today()).find(x => x.sim), k = bkey(g), B = DAYS[hj].blocks; rtComecar("b|" + bkey(blocksOf(today()).find(x => /Família e lanche/.test(x.l))), hj); o.r = $("#vv-0").value; FLOW.next(); document.querySelector('.tabbar [data-tab="diario"], .tabbar button:last-of-type').click(); o.tab = TAB; mark(hj, g, { st: "nao", motivo: "Sono" }); rtComecar("b|" + k, hj); FLOW.next(); o.k = FLOW.kind; o.m = B[k].motivo; closeSheet(); rtSolta(rtAcha("b|" + k, hj), hj); render(); return o; });
    ok(Math.abs(f.y - y1) <= 2 && /Família e lanche/.test(f.foco) && f.ls && f.r === "conversa" && f.tab === "hoje" && f.k === "simulado" && f.m === "Sono", "fechar, toque duplo ou reabrir perde algo: " + JSON.stringify([y0, y1, f]));
    await p.waitForTimeout(500);
    /* simulado marcado sem fazer: avisa quantas faltam, abre e a marca volta só no fim */
    const d = await p.evaluate(() => { const o = {}, hj = rtHj(), L = blocksOf(today()).filter(x => x.sim), B = DAYS[hj].blocks, ks = L.map(bkey); ks.forEach(k => rtFiz("b|" + k, hj)); const n = XP(); [...document.querySelectorAll("#rt .tri>li")].find(x => /1 a 45/.test(x.textContent)).querySelector(".rt-ck").click(); o.k = FLOW.kind; o.t = $("#shb").textContent; FLOW.next(); o.k2 = FLOW.kind; o.solto = !B[ks[0]]; closeSheet();
      rtComecar("b|" + ks[1], hj); $("#ft-d").click(); o.solto2 = !B[ks[1]]; o.xp = XP() - n; o.at = $("#rt .rt-q").textContent; return o; });
    ok(d.k === "feito" && /faltam 45 questões/.test(d.t) && d.k2 === "simulado" && d.solto && d.solto2 && d.xp === -10 && /1 a 45/.test(d.at), "simulado marcado sem fazer não volta: " + JSON.stringify(d));
    const e = await p.evaluate(() => { const o = {}, hj = rtHj(); day(hj).meus = [{ id: "z1", t: "Vídeo de crase", onde: "yt", a: "", link: "https://exemplo.org/v" }]; render(); rtComecar("m|z1", hj); o.l = !!SH.querySelector('a[target="_blank"][rel="noopener noreferrer"]'); $("#vv-0").value = "a + a"; FLOW.next(); const m = DAYS[hj].meus[0]; o.m = m.st + m.viv.t[0]; o.sw = document.documentElement.scrollWidth <= innerWidth; return o; });
    ok(e.l && e.m === "feitoa + a" && e.sw, "a tarefa própria não abriu ou não concluiu: " + JSON.stringify(e));
  },
  "Trilha: nada sai sem resposta; simulado começado continua sendo o passo de agora; ontem também espera; tudo vai para o Diário": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 20, 5));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; M.rtTudo = false; M.simulado = { hist: [] }; const o = {}, li = () => [...document.querySelectorAll("#rt .tri>li")], nomes = () => li().map(x => x.querySelector("b,.rt-q").textContent); render();
      o.n = li().length; o.pd = rtPend(rtHj()).length; o.tx = $("#rt .rt-pn").textContent; o.agora = $("#rt .rt-q").textContent; const x = li().find(z => /questões 1 a 45/.test(z.textContent)); o.sim = !!x && x.classList.contains("fic") && x.querySelectorAll(".rt-lk .link").length === 2;
      openSimulado(); const S = M.simulado.atual; S.qs.slice(0, 12).forEach(q => S.resp[q.key] = 0); closeSheet(); render(); o.q = $("#rt .rt-q").textContent; o.h = $("#rt .rt-h").textContent; o.bt = $("#rt .rt-bt .btn").textContent;
      const abre = t => li().find(z => z.textContent.includes(t)).querySelector(".rt-ck").click();
      abre("Família e lanche"); $("#vv-0").value = "Almoço <i>juntos</i>"; FLOW.next(); VIV_T = -1e9; o.saiu = !nomes().includes("Família e lanche"); abre("Academia"); closeSheet(); o.fica = nomes().includes("Academia");
      abre("Academia"); SH.querySelector('[data-vv="nao"]').click(); $("#ms-t").value = "Acordei meio-dia"; FLOW.next(); o.saiu2 = !nomes().includes("Academia"); abre("Oração da manhã"); FLOW.next(); VIV_T = -1e9;
      li().find(z => z.classList.contains("aqui")).querySelector('[data-act="rt-nao"]').click(); $("#ms-t").value = "Chegou visita em casa"; FLOW.next(); o.prox = $("#rt .rt-q").textContent; o.resta = rtPend(rtHj()).length;
      TAB = "diario"; render(); o.d = $(".pg-h").textContent; o.html = !!$(".pg-h i"); TAB = "hoje"; render(); o.sw = document.documentElement.scrollWidth <= innerWidth; return o; });
    ok(a.n === 11 && a.pd === 8 && /^8 passos esperam/.test(a.tx) && a.agora === "Programação da igreja" && a.sim, "passo sem resposta saiu da trilha: " + JSON.stringify(a));
    ok(/questões 1 a 45/.test(a.q) && a.h === "Em andamento" && a.bt === "Continuar", "o simulado começado saiu do lugar: " + JSON.stringify(a));
    ok(a.saiu && a.fica && a.saiu2 && a.prox === "Programação da igreja" && a.resta === 4 && a.sw, "responder não tira o passo, ou fechar sem responder tira: " + JSON.stringify(a));
    ok(/Família e lanche: Almoço <i>juntos<\/i>/.test(a.d) && /Academia: não deu para fazer. Acordei meio-dia/.test(a.d) && /Oração da manhã: feito/.test(a.d) && /Chegou visita/.test(a.d) && !a.html, "a resposta não chega ao Diário: " + JSON.stringify(a));
    await p.clock.setFixedTime(new Date(2026, 11, 27, 10, 5));
    const b = await p.evaluate(() => { render(); const o = { t: $('#rt [data-fk="ont"]').textContent, ag: !!$('#rt [data-act="rt-agora"]') }; $('#rt [data-fk="ont"]').click(); o.dia = PAINEL && SELDAY === "2026-12-26"; PAINEL = false; SELDAY = null; render(); return o; });
    ok(/^Ontem: \d+ sem resposta$/.test(b.t) && b.ag && b.dia, "o que ficou de ontem não espera resposta: " + JSON.stringify(b));
    /* estudo de um dia que passou: pergunta se deu para fazer, sem abrir outra coisa */
    await p.clock.setFixedTime(new Date(2026, 11, 29, 9, 0));
    const c = await p.evaluate(() => { const o = {}, on = "2026-12-28", x = rtItens(on).find(z => z.blk && z.blk.foco); rtComecar(x.k, on); o.k = FLOW.kind; $("#ft-s").click(); o.st = DAYS[on].blocks[x.k.slice(2)].st; o.f = SH.hidden; return o; });
    ok(c.k === "feito" && c.st === "feito" && c.f, "estudo de outro dia não dá para responder: " + JSON.stringify(c));
  },
  "Simulado: a nuvem chegando no meio não perde resposta; nota do que já foi feito; questão retirada é reposta": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 20, 5));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; M.simulado = { hist: [] }; M.erros = []; const o = {}; openSimulado(); let S = M.simulado.atual; closeSheet();
      S.qs.splice(30, 3); S.qs.push({ key: "L:nao:9", ord: [0, 1, 2, 3, 4] }); S.resp = { "L:nao:9": 1 }; openSimulado(); S = M.simulado.atual;
      const B = Object.fromEntries(bancoIBGE().map(b => [b.key, b])), n = m => S.qs.filter(q => B[q.key].mat === m).length; o.mat = [n("Conhecimentos Técnicos"), n("Matemática"), n("Língua Portuguesa"), new Set(S.qs.map(q => q.key)).size, Object.keys(S.resp).length];
      const marca = (q, certo) => SH.querySelector(`[data-sq="${CSS.escape(q.key)}"][data-j="${certo ? B[q.key].c : (B[q.key].c + 1) % B[q.key].o.length}"]`).click(), nx = () => SH.querySelector('[data-sh="next"]').textContent.trim();
      S.qs.slice(0, 27).forEach((q, i) => marca(q, i < 10));
      const rem = JSON.parse(JSON.stringify(M)); M = Object.assign(M, rem); S.qs.slice(27, 44).forEach(q => marca(q, true)); o.salvas = Object.keys(JSON.parse(localStorage.getItem("cav:main")).simulado.atual.resp).length; o.r1 = nx(); marca(S.qs[44], true); o.r2 = nx();
      /* a mesma coisa pelo caminho do boot */
      const velho = JSON.parse(JSON.stringify(M)); delete velho.simulado.atual.resp[S.qs[3].key]; const viva = M.simulado.atual; M = Object.assign(M, velho); simJunta(viva, false); o.boot = M.simulado.atual === viva && Object.keys(viva.resp).length;
      FLOW.next(); o.t = FLOW.tela; o.h = SH.querySelector("h2.q").textContent; o.err = SH.querySelectorAll(".cad-it").length; o.ref = M.erros.filter(e => e.id.startsWith("esim-")).length; o.hist = M.simulado.hist.length; o.sw = document.documentElement.scrollWidth <= innerWidth;
      SH.querySelector("[data-sm-volta]").click(); marca(S.qs[12], true); o.trava = S.resp[S.qs[12].key] !== B[S.qs[12].key].c; M.erros[0].ok = true;
      S.qs.slice(45).forEach(q => marca(q, true)); o.r3 = nx(); FLOW.next(); o.fim = SH.querySelector("h2.q").textContent; o.ok1 = M.erros[0].ok; o.nh = M.simulado.hist.length; return o; });
    ok(a.mat.join() === "30,15,15,60,0", "o simulado não volta a ter 30, 15 e 15: " + JSON.stringify(a));
    ok(a.salvas === 44 && a.boot === 45, "resposta perdida quando a nuvem chega: " + JSON.stringify(a));
    ok(a.r1 === "Terminar por hoje" && a.r2 === "Ver minha nota" && a.t === "parcial" && /^28 de 45/.test(a.h) && a.err === 17 && a.ref === 17 && a.hist === 0 && a.sw, "a nota do que foi feito não aparece: " + JSON.stringify(a));
    ok(a.trava && a.r3 === "Corrigir" && /^43 de 60/.test(a.fim) && a.ok1 && a.nh === 1, "a nota final não fecha com a parcial: " + JSON.stringify(a));
  },
  "Sala de reforço: correção logo depois da nota, assuntos por matéria, vídeo e YouTube, vencer e teste final que devolve o erro": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 22, 50));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; M.erros = []; M.reforco = {}; M.rfFinal = null; M.simulado = { hist: [] }; const o = {}, B = Object.fromEntries(bancoIBGE().map(b => [b.key, b])); openSimulado(); const S = M.simulado.atual;
      const ruim = new Set([0, 1, 2, 30, 31, 45].map(i => S.qs[i].key)); S.qs.forEach(q => S.resp[q.key] = ruim.has(q.key) ? (B[q.key].c + 1) % B[q.key].o.length : B[q.key].c); FLOW.next();
      const tx = $("#shb").textContent; o.nota = SH.querySelector("h2.q").textContent; o.ordem = tx.indexOf("Onde você errou") > 0 && tx.indexOf("Onde você errou") < tx.search(/Termômetro/i); o.det = SH.querySelectorAll("details.cad-it").length; const d = SH.querySelector("details.cad-it").textContent; o.expl = /Você marcou/.test(d) && /Certa/.test(d);
      closeSheet(); o.hoje = !!$('.rf-porta[data-act="reforco"]'); TAB = "estudar"; render(); o.viva = !!$(".rf-porta"); $(".rf-porta").click(); o.t = SH.querySelector("h2.q").textContent; o.mats = SH.querySelectorAll("#shb section[aria-label] .list").length; o.it = SH.querySelectorAll("[data-rf]").length; o.g = reforcoGrupos().length;
      SH.querySelector("[data-simr]").click(); o.re = SH.querySelector("h2.q").textContent; o.det2 = SH.querySelectorAll("details.cad-it").length; o.expl2 = SH.querySelector("details.cad-it").textContent === d; SH.querySelector("[data-sala]").click();
      SH.querySelector("[data-rf]").click(); const y = SH.querySelector('a[href*="youtube.com/results"]'); o.yt = !!y && y.rel.includes("noopener"); o.sw = document.documentElement.scrollWidth <= innerWidth;
      let n = 0; while (reforcoGrupos().length && n++ < 20) { openReforcoAssunto(reforcoGrupos()[0].k); FLOW.next(); FLOW.qs.forEach((q, i) => FLOW.resp[i] = q.b.c); FLOW.next(); }
      openReforco(); o.venc = rfVencidos().length; const velhas = new Set(M.erros.map(e => e.id.replace(/^e(sim|rf)-/, ""))); o.bt = SH.querySelector('[data-sh="next"]').textContent.trim(); FLOW.next();
      const ks = FLOW && rfFinalQs(); o.nq = SH.querySelectorAll("[data-rff]").length / 5; o.novas = ks.every(q => !velhas.has(q.b.key)); const V = ks.map(q => q.b); V.forEach((b, i) => SH.querySelector(`[data-rff="${i}"][data-j="${i ? b.c : (b.c + 1) % 5}"]`).click()); closeSheet(); openRfFinal(); o.salvo = SH.querySelectorAll('[data-rff][aria-pressed="true"]').length === V.length; FLOW.next(); o.fim = SH.querySelector("h2.q").textContent; o.volta = reforcoGrupos().length; o.v2 = rfVencidos().length; o.p2 = rfPend().length; openReforcoAssunto(reforcoGrupos()[0].k); FLOW.next(); FLOW.qs.forEach((q, i) => FLOW.resp[i] = q.b.c); FLOW.next(); o.p3 = rfPend().length; openRfFinal(); FLOW.next; [...new Set([...SH.querySelectorAll("[data-rff]")].map(x => x.dataset.rff))].forEach(i => { const q = M.rfFinal && rfFinalQs()[+i]; SH.querySelector(`[data-rff="${i}"][data-j="${q.b.c}"]`).click(); }); FLOW.next(); o.p4 = rfPend().length; o.porta = salaRfHTML(); closeSheet(); return o; });
    ok(/^54 de 60/.test(a.nota) && a.ordem && a.det === 6 && a.expl, "a correção não vem logo depois da nota: " + JSON.stringify(a));
    ok(a.hoje && a.viva && /^Sala de reforço/.test(a.t) && a.mats === 3 && a.it === a.g && a.sw, "a Sala de reforço não está visível ou organizada: " + JSON.stringify(a));
    ok(/^54 de 60/.test(a.re) && a.det2 === 6 && a.expl2 && a.yt, "não dá para reabrir a correção ou falta o YouTube: " + JSON.stringify(a));
    ok(a.venc === a.g && a.bt === "Fazer o teste final" && a.nq === a.venc && a.novas && new RegExp("^" + (a.nq - 1) + " de " + a.nq).test(a.fim) && a.volta === 1 && a.v2 === a.venc - 1 && a.salvo && a.p2 === 0 && a.p3 === 1 && a.p4 === 0 && a.porta === "", "o teste final não fecha o ciclo: " + JSON.stringify(a));
  },
  "Reforço na trilha: simulado corrigido agenda os assuntos errados, sem repetir nem mexer na agenda fixa": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 22, 50));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; M.erros = []; M.reforco = {}; M.simulado = { hist: [] }; Object.keys(DAYS).forEach(d => DAYS[d].meus = []); const o = {}, B = Object.fromEntries(bancoIBGE().map(b => [b.key, b])), fixo = d => rtItens(d).filter(x => x.tp === "b" && !(x.blk && x.blk.foco)).map(x => x.k + x.a + x.b).join(); const f0 = fixo("2026-12-28"); openSimulado(); const S = M.simulado.atual;
      S.qs.forEach((q, i) => S.resp[q.key] = [0, 1, 30, 31, 32, 45].includes(i) ? (B[q.key].c + 1) % B[q.key].o.length : B[q.key].c); FLOW.next();
      o.res = SH.querySelectorAll(".rf-ag li").length; o.sw = document.documentElement.scrollWidth <= innerWidth; const T = () => Object.keys(DAYS).sort().flatMap(d => rtMeus(d).filter(x => x.rf).map(x => ({ d, a: x.a, k: x.rf, st: x.st }))); const t = T(); o.t = t; o.g = reforcoGrupos().length; o.unico = new Set(t.map(x => x.k)).size === t.length; o.seg = rfAgenda().length; o.t2 = T().length;
      o.dom = rtItens("2026-12-27").filter(x => x.blk && x.blk.sim).length; o.fixo = fixo("2026-12-28") === f0; closeSheet(); return o; });
    ok(a.t.length === a.g && a.unico && a.res === Math.min(4, a.g) && a.seg === 0 && a.t2 === a.t.length && a.sw, "o resultado não agendou os assuntos ou repetiu: " + JSON.stringify(a));
    ok(a.t[0].d === "2026-12-27" && a.t[0].a === "15:00" && a.dom === 0 && a.fixo, "o horário do simulado feito não virou reforço ou a agenda fixa mudou: " + JSON.stringify(a));
    await p.clock.setFixedTime(new Date(2026, 11, 27, 15, 5));
    const b = await p.evaluate(() => { TAB = "hoje"; render(); const o = { q: $("#rt .rt-ag").textContent, topo: /simulado de partida/.test(document.body.innerText) }, x = rtMeus(rtHj()).find(z => z.rf), n = Object.values(DAYS).flatMap(d => d.meus || []).filter(z => z.rf).length; document.querySelector('#rt .rt-bt [data-act="rt-ir"]').click(); o.k = FLOW.kind + FLOW.k === "reforco-assunto" + x.rf; FLOW.next(); FLOW.qs.forEach((q, i) => FLOW.resp[i] = q.b.c); FLOW.next(); closeSheet(); render(); o.st = rtMeus(rtHj()).find(z => z.rf === x.rf).st; o.n = Object.values(DAYS).flatMap(d => d.meus || []).filter(z => z.rf).length === n;
      const y = Object.keys(DAYS).sort().flatMap(d => rtMeus(d).map(z => ({ d, z }))).find(w => w.z.rf && !w.z.st && w.d > rtHj()); if (y) { openReforcoAssunto(y.z.rf); FLOW.next(); FLOW.qs.forEach((q, i) => FLOW.resp[i] = q.b.c); FLOW.next(); closeSheet(); o.adi = !rtMeus(y.d).some(z => z.rf === y.z.rf) && rtMeus(rtHj()).some(z => z.rf === y.z.rf && z.st === "feito"); } else o.adi = true; return o; });
    ok(/Reforçar agora/.test(b.q) && !b.topo && b.k && b.st === "feito" && b.n && b.adi, "a bolinha do reforço não abre o assunto ou não acende ao vencer: " + JSON.stringify(b));
    await p.clock.setFixedTime(new Date(2026, 11, 29, 6, 0));
    const c = await p.evaluate(() => { const o = {}, F = () => rfFila(), hj = rtHj(); const g = reforcoGrupos(); g.slice(0, 1).forEach(x => { Object.values(DAYS).forEach(D => D.meus = (D.meus || []).filter(z => z.rf !== x.k)); const D = day("2026-12-27"); D.meus = (D.meus || []).concat([{ id: "rfv", t: "Reforço: " + x.t, a: "15:00", rf: x.k, mat: x.mat, n: 1 }]); }); o.tem = g.length; rfAgenda(); const f = F(); o.volta = !g.length || (f.some(x => x.k === g[0].k) && !rtMeus("2026-12-27").some(z => z.rf && !z.st)); o.un = new Set(f.map(x => x.k)).size === f.length && new Set(f.map(x => x.d + x.a)).size === f.length; o.de2 = rfAgenda().length;
      TAB = "hoje"; render(); o.ja = [...document.querySelectorAll('[data-act="rt-fiz"]')].some(b => (rtAcha(b.dataset.k, rtHj()) || {}).meu); const h = M.simulado.hist[0]; M.simulado.hist.push({ ...h, d: hj }); rfAgenda(); const f2 = F(); o.dup = f2.length === new Set(f2.map(x => x.k)).size && f2.length === f.length; return o; });
    ok(c.tem > 0 && c.volta && c.un && c.de2 === 0 && !c.ja && c.dup, "o reforço não feito some, repete ou se dá por feito sem vencer: " + JSON.stringify(c));
  },
  "Reforço na trilha: dois dias sem estudar não jogam o assunto com mais erros para o fim": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 22, 50));
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); M.erros = []; M.reforco = {}; M.simulado = { hist: [] }; Object.keys(DAYS).forEach(d => DAYS[d].meus = []); const B = Object.fromEntries(bancoIBGE().map(b => [b.key, b])); openSimulado(); const S = M.simulado.atual; S.qs.forEach((q, i) => S.resp[q.key] = i % 2 ? (B[q.key].c + 1) % B[q.key].o.length : B[q.key].c); FLOW.next(); closeSheet(); });
    const F = []; for (const d of [27, 28, 29]) { await p.clock.setFixedTime(new Date(2026, 11, d, 6, 0)); F.push(await p.evaluate(() => { rfAgenda(); const g = reforcoGrupos(); return rfFila().map(x => ({ ...x, m: (g.find(z => z.k === x.k) || {}).mat, n: (rtMeus(x.d).find(z => z.rf === x.k) || {}).n })); })); }
    const f = F[2], ordem = ["Matemática", "Língua Portuguesa", "Conhecimentos Técnicos"].every(m => { const v = f.filter(x => x.m === m).map(x => x.n); return v.every((x, i) => !i || v[i - 1] >= x); }), mx = F[0].filter(x => x.m === "Matemática")[0], q = f.find(x => x.k === mx.k);
    ok(f.length > 3 && f.every(x => x.d >= "2026-12-29") && new Set(f.map(x => x.k)).size === f.length && ordem && q && q.d <= "2026-12-30", "o reforço perdido foi para o fim da fila: " + JSON.stringify({ q, f }));
  },
  "Trilha: simulado remarcado de 26/12 aparece às 17h30, abre e marca os dois blocos no fim": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 17, 35));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; M.simulado = { hist: [] }; render(); const o = { h: $("#rt .rt-h").textContent, q: $("#rt .rt-q").textContent, n: rtItens(rtHj()).filter(x => x.blk.sim).length }; document.querySelector('#rt [data-act="rt-ir"]').click(); o.k = FLOW.kind; const S = M.simulado.atual; S.qs.slice(0, 44).forEach(q => S.resp[q.key] = 0); [...document.querySelectorAll("#shb [data-sq]")].find(z => z.dataset.sq === S.qs[44].key).click(); closeSheet(); o.f = rtItens(rtHj()).filter(x => x.blk.sim).map(x => x.st).join(); return o; });
    ok(/até 18h00/.test(a.h) && /Simulado/.test(a.q) && a.n === 1 && a.k === "simulado" && a.f === "feito,feito", "o simulado remarcado não funcionou: " + JSON.stringify(a));
  },
  "Trilha do dia: zoom, bolinha, passos do bloco e videoaula com conferência": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 28, 10, 5));
    const v = await p.evaluate(() => { const ids = Object.keys(DISC).flatMap(k => trilha()[k]).map(L => L.id); return { falta: ids.filter(i => !VIDEOS[i]), ruim: Object.entries(VIDEOS).filter(([k, x]) => !ids.includes(k) || !/^[\w-]{11}$/.test(x[0]) || !(x[1] >= 5 && x[1] <= 30) || !x[2]).map(x => x[0]) }; });
    ok(!v.falta.length && !v.ruim.length, "aula sem videoaula ou link malformado: " + JSON.stringify(v));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; render(); const o = { d: $(".trd-d").textContent, z: [...document.querySelectorAll(".trd-z>*")].map(x => x.textContent).join(), et: [...document.querySelectorAll("#rt .et-t")].map(x => x.firstChild.textContent).join(), ordem: !!($("#rt").compareDocumentPosition($("#ds")) & 4), cont: !!document.querySelector("#ct .pb-go"), ds: $("#ds").textContent }; const ck = [...document.querySelectorAll("#rt .et-c,#rt .rt-ck,#rt .trd-z button")]; o.alvo = ck.every(x => x.getBoundingClientRect().height >= 44 && x.getBoundingClientRect().width >= 44); o.sw = document.documentElement.scrollWidth <= innerWidth; return o; });
    ok(a.d === "Segunda, 28" && a.z === "Hoje,Semana,Até a prova" && a.et === "Videoaula,Aula no Yaad1" && a.ordem && !a.cont && /cerca de \d+ das 60 questões/.test(a.ds) && a.alvo && a.sw, "a trilha do dia não abriu certo: " + JSON.stringify(a));
    const b = await p.evaluate(() => { const o = {}, L = proximaLicao("tec"); document.querySelector('#rt .rt-ag [data-act="rt-ir"]').click(); o.kind = FLOW.kind; const l = SH.querySelector('a[target="_blank"]'); o.link = l.href === "https://www.youtube.com/watch?v=" + VIDEOS[L.id][0] && l.rel === "noopener noreferrer"; FLOW.next(); o.vazio = FLOW.at; const t = $("#vd-t"); t.value = "<img src=x onerror=1> tamanho não importa"; t.dispatchEvent(new Event("input")); FLOW.next(); o.at = FLOW.at; o.img = SH.querySelectorAll(".note img").length; o.res = SH.querySelectorAll(".vd-r li").length === L.resumo.length; FLOW.next(); o.aula = FLOW.kind === "licao" && FLOW.id === L.id && !!FLOW.b; closeSheet(); render(); o.bt = $("#rt .rt-bt .btn").textContent; o.et = document.querySelectorAll("#rt .et li.ok").length; o.blocos = Object.keys((DAYS[rtHj()] || {}).blocks || {}).length;
      document.querySelector('#rt .et-c[data-e="video"]').click(); o.desf = !vdVisto(L.id); document.querySelector('#rt .et-c[data-e="aula"]').click(); o.abre = FLOW.kind; closeSheet(); const bk = bkey(blocksOf(today()).find(x => x.foco)); rtEtapaFiz(bk, "aula"); o.so1 = !Object.keys((DAYS[rtHj()] || {}).blocks || {}).length; rtEtapaFiz(bk, "video"); o.fez = Object.values(DAYS[rtHj()].blocks)[0]; return o; });
    ok(b.kind === "video" && b.link && b.vazio === 0 && b.at === 1 && !b.img && b.res && b.aula, "a videoaula não levou da escrita à conferência e à aula: " + JSON.stringify(b));
    ok(/a aula$/.test(b.bt) && b.et === 1 && b.blocos === 0 && b.desf && b.abre === "licao" && b.so1 && b.fez.decl && !b.fez.mat, "assistir ao vídeo contou como aula aprovada ou os passos não marcam: " + JSON.stringify(b));
    const c = await p.evaluate(() => { const o = {}; document.querySelector('.ds-m [data-foco="por"]').click(); o.foco = document.activeElement.dataset.dsc; closeSheet(); document.querySelector('.trd-z [data-act="rota-prova"]').click(); o.rota = FLOW.kind; closeSheet(); document.querySelector('.trd-z [data-act="painel"]').click(); o.sem = PAINEL; PAINEL = false; render(); return o; });
    ok(c.foco === "por" && c.rota === "rota" && c.sem, "o atalho das matérias ou o zoom não abre: " + JSON.stringify(c));
  },
  "Lugares com cara própria: Evolução, Sala viva e Diário (cor, quadro, montanha, folha)": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 28, 14, 5));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const o = { ordem: [...document.querySelectorAll(".tabbar span")].map(x => x.textContent).join(), cor: [] };
      ["hoje", "evolucao", "estudar", "diario"].forEach(t => { TAB = t; PAINEL = false; render(); o.cor.push(getComputedStyle(document.body).getPropertyValue("--c").trim()); if (document.documentElement.scrollWidth > innerWidth) o.larga = t; if (document.querySelectorAll("#app h1").length !== 1) o.h1 = t; }); return o; });
    ok(a.ordem === "Hoje,Evolução,Sala viva,Diário" && new Set(a.cor).size === 4 && !a.larga && !a.h1, "os lugares não têm cor própria ou a tela rola de lado: " + JSON.stringify(a));
    const e = await p.evaluate(() => { TAB = "evolucao"; EVOTAB = "panorama"; render(); const b = document.querySelectorAll(".ev-f button"), o = { m: $(".ev-m").getAttribute("aria-label"), n: b.length, ref: /Onde você perde pontos/.test($("#app").textContent) }; o.y = [0, 18, 60, 99].map(v => evXY(v).map(Math.round).join()); b[0].click(); o.k = FLOW.kind; o.lug = SH.dataset.lugar; closeSheet(); return o; });
    ok(/Você está em 12\. O corte é 18 e a sua meta é 50/.test(e.m) && e.n === 3 && e.ref && e.k === "licao" && e.lug === "aula" && e.y[2] === e.y[3], "Evolução sem a subida ou sem propostas que abrem: " + JSON.stringify(e));
    await p.evaluate(() => { TAB = "estudar"; render(); window.scrollTo(0, 0); }); const cx = await p.locator("#lz-c").boundingBox(); await p.mouse.move(cx.x + 20, cx.y + 20); await p.mouse.down(); await p.mouse.move(cx.x + 90, cx.y + 80, { steps: 4 }); await p.mouse.up();
    const s = await p.evaluate(() => { const o = { d: LZ.d, tr: LZ.tr.length, dica: getComputedStyle($("#lz-dica")).display === "none", texto: Object.values(DISC).length && !LZ.L.texto }; const er = (LZ.q.c + 1) % LZ.q.o.length, P = LZ.q.p; document.querySelector(`[data-lz="r"][data-j="${er}"]`).click(); o.erro = (M.erros || []).some(x => x.p === P && !x.ok); o.resp = prepSt({ id: frenteIBGE().id }).resp.length; o.fica = LZ.tr.length; o.fb = $("#lz-fb").textContent; document.querySelector('[data-lz="nova"]').click(); o.limpo = LZ.tr.length === 0 && LZ.j == null; document.querySelector('[data-lz="d"][data-d="por"]').click(); o.por = LZ.L.disc === "por" && !LZ.L.texto; return o; });
    ok(s.d === "mat" && s.tr === 1 && s.dica && s.erro && s.resp === 1 && s.fica === 1 && /A certa é a/.test(s.fb) && s.limpo && s.por, "o quadro não risca, não corrige ou não registra: " + JSON.stringify(s));
    await p.evaluate(() => { TAB = "diario"; render(); }); await p.fill("#pg-0", "Aprendi <b>1/4</b>"); await p.fill("#pg-2", "Ler a apostila"); await p.locator("#pg-2").blur();
    /* redesenhar no meio da digitação não apaga nem tira o foco; o aparelho guarda na hora */
    const z = await p.evaluate(() => { const x = $("#pg-1"); x.focus(); x.value = "Vírg"; x.setSelectionRange(4, 4); x.dispatchEvent(new Event("input")); const ls = JSON.parse(localStorage.getItem("cav:d:" + iso(today()))).dia.l[1]; render(); const y = document.activeElement, r = { ls, v: y.value, id: y.id, c: y.selectionStart }; y.value = ""; y.dispatchEvent(new Event("input")); return r; });
    ok(z.ls === "Vírg" && z.v === "Vírg" && z.id === "pg-1" && z.c === 4, "o Diário perde texto ou foco ao redesenhar: " + JSON.stringify(z));
    const d = await p.evaluate(() => { const o = { g: diaL(iso(today())).join("|") }; render(); o.v = $("#pg-0").value; openFinal.ok = true; openFinal(); openFinal.ok = false; o.f = FLOW.data.f1 + "|" + FLOW.data.f3; o.lug = SH.dataset.lugar; closeSheet(); openDay(iso(today())); o.dia = SH.textContent.includes("Aprendi <b>1/4</b>"); closeSheet(); return o; });
    ok(d.g === "Aprendi <b>1/4</b>||Ler a apostila" && d.v === "Aprendi <b>1/4</b>" && d.f === "Aprendi <b>1/4</b>|Ler a apostila" && d.lug === "diario" && d.dia, "o Diário não guardou ou não levou o texto para o fechamento: " + JSON.stringify(d));
  },
  "Roteiro: o teste troca o declarado pelo verificado, e a revisão não fecha o bloco da aula": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 28, 10, 5));
    const r = await p.evaluate(async () => {
      window.__SEM_SEMENTE = false; semearIBGE(); render(); const o = {}, hj = iso(today()), bl = blocksOf(today()).filter(b => b.foco), k = bkey(bl[0]), L = proximaLicao("tec"), R = () => DAYS[hj].blocks;
      const responde = ac => { const q = licao(FLOW.id).qs; FLOW.ordem.forEach((x, n) => FLOW.resp[x.i] = n < ac ? q[x.i].c : (q[x.i].c + 1) % 5); FLOW.next(); };
      rtFiz("b|" + k, hj); const xp = XP(); document.querySelector('#rt [data-act="rt-conf"]').click(); o.tela = FLOW.tela; o.id = FLOW.id === L.id; responde(5); o.troca = R()[k]; o.xp = XP() - xp; FLOW.next(); o.fb = $("#rt .rt-fb").textContent; o.livres = (M.livres || []).length;
      o.passo = $("#rt .rt-h").textContent;
      /* aula feita fora do bloco: fecha o bloco já começado da mesma matéria; de outra matéria vai para os estudos livres */
      delete R()[k]; openLicao(proximaLicao("tec").id); FLOW.next(); responde(4); o.fora = !!(R()[k] && R()[k].score === .8); closeSheet();
      openLicao(proximaLicao("por").id); FLOW.next(); responde(5); o.outra = (M.livres || []).length === 1 && Object.keys(R()).length === 1; closeSheet();
      o.mais = $("#rt .rt-fb").textContent;
      /* revisão vencida: abre primeiro, não fecha o bloco, e depois vem a aula */
      delete R()[k]; M.livres = []; trSet(L.id, { st: "revisao", step: 0, prox: iso(addDays(today(), -1)) }); render(); o.sup = $("#rt .rt-ag .tag").textContent; document.querySelector('#rt [data-act="rt-ir"]').click(); o.rev = FLOW.rev && FLOW.id === L.id; responde(3); o.aberto = !R()[k]; closeSheet();
      o.depois = $("#rt .rt-q").textContent === proximaLicao("tec").titulo; o.livre = M.livres.length === 1;
      /* simulado: o que estava só declarado vira verificado */
      const s = "2026-12-26"; blocksOf(fromIso(s)).filter(b => b.sim).forEach(b => day(s).blocks[bkey(b)] = { st: "feito", decl: true, est: true }); simMarca([s]); o.sim = blocksOf(fromIso(s)).filter(b => b.sim).every(b => { const x = DAYS[s].blocks[bkey(b)]; return !x.decl && /^Simulado completo/.test(x.mat); });
      return o; });
    ok(r.tela === "teste" && r.id, "Confirmar com 5 questões não abriu o teste da aula do bloco");
    ok(r.troca && !r.troca.decl && r.troca.score === 1 && r.troca.trilha && r.livres === 0 && r.xp === 12, "o teste não trocou o registro declarado pelo verificado: " + JSON.stringify(r.troca) + " xp " + r.xp);
    ok(/Aula: /.test(r.fb) && /\+12 pontos/.test(r.fb) && /^Às 13h30/.test(r.passo), "a aula feita não apareceu no retorno do roteiro: " + r.fb);
    ok(r.fora && r.outra, "aula fora do bloco registrada no lugar errado");
    ok(/Ainda dá tempo/.test(r.mais) === false, "ofereceu outra aula sem bloco aberto da matéria: " + r.mais);
    ok(/^Revisão · /.test(r.sup) && r.rev && r.aberto && r.depois && r.livre, "a revisão fechou o bloco da aula ou não abriu primeiro: " + JSON.stringify(r));
    ok(r.sim, "o simulado não trocou o bloco declarado");
    /* sábado do simulado: responder a 45ª questão fecha os dois blocos sozinho, dá 5 pontos uma vez só e segue para o próximo passo */
    await p.clock.setFixedTime(new Date(2026, 11, 26, 10, 0));
    const sb = await p.evaluate(() => { const hj = iso(today()), o = {}; DAYS[hj] = undefined; delete DAYS[hj]; M.simulado = { hist: [] }; RT_FB = null; TAB = "hoje"; PAINEL = false; render(); o.q = $("#rt .rt-q").textContent; document.querySelector('#rt [data-act="rt-ir"]').click(); const S = M.simulado.atual, x0 = XP(); S.qs.slice(0, 44).forEach(q => S.resp[q.key] = 0); const k = S.qs[44].key, bt = [...document.querySelectorAll("#shb [data-sq]")].filter(z => z.dataset.sq === k); bt[1].click(); o.xp = XP() - x0; bt[2].click(); o.xp2 = XP() - x0; closeSheet();
      const B = DAYS[hj].blocks; o.b = blocksOf(today()).filter(b => b.sim).map(b => (B[bkey(b)] || {}).st + ((B[bkey(b)] || {}).xp || "")).join(); o.fb = $("#rt .rt-fb").textContent; o.h = $("#rt .rt-h").textContent; M.simulado = { hist: [] }; return o; });
    ok(/questões 1 a 45/.test(sb.q) && sb.xp === 5 && sb.xp2 === 5 && sb.b === "feito5,feito" && /parte de hoje respondida \+5 pontos/.test(sb.fb) && /^Às 13h00/.test(sb.h), "o sábado do simulado não fecha sozinho com os pontos: " + JSON.stringify(sb));
  },
  "Roteiro com hora: das 20h05 às 21h30 sai aquecer, aula, pausa, leve e fechar": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 25, 20, 5));
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const T = trilha(), f = frenteIBGE(), st = prepSt({ id: f.id });
      [[T.mat[0], 2, "2026-12-15"], [T.tec[0], 5, "2026-12-16"], [T.tec[1], 4, "2026-12-16"]].forEach(([L, ac, d]) => { trSet(L.id, { st: ac >= 4 ? "revisao" : "reforco", step: 0, prox: ac >= 4 ? "2026-12-17" : null, tent: [{ d, ac, tot: 5 }] }); for (let i = 0; i < 5; i++) st.resp.push({ id: "tr-" + L.id + "-" + i, mat: DISC[L.disc].n, ok: i < ac, d }); (M.livres = M.livres || []).push({ st: "feito", mat: DISC[L.disc].n, topic: L.titulo, score: ac / 5, trilha: L.id, proj: PID(), ts: +fromIso(d), d }); }); render(); });
    ok(/^Você parou em .+ \(16\/12, há 9 dias\)\. Nada se perdeu: o plano já foi refeito\.$/.test(await p.textContent("#rt .rt-lem")) && await p.evaluate(() => document.querySelector("#rt .rt-lt").getBoundingClientRect().height >= 44), "não explicou a volta depois de dias parados");
    await p.click('[data-act="rt-tempo"]'); await p.waitForTimeout(200); await p.fill("#rt-ate", "21:30"); await p.waitForTimeout(100);
    const s = await p.evaluate(() => ({ s: FLOW.plano.s.map(x => x.a + "-" + x.b + " " + x.tipo).join(), por: FLOW.plano.s[1].disc, li: document.querySelectorAll("#rt-prev li").length }));
    ok(s.s === "20:05-20:15 revisao,20:15-21:00 aula,21:00-21:10 pausa,21:10-21:25 revisao,21:25-21:30 fecho" && s.por === "por" && s.li === 5, "o roteiro não saiu como o combinado: " + s.s + " " + s.por);
    await p.click('[data-sh="next"]'); await p.waitForTimeout(250);
    const a = await p.evaluate(() => ({ h2: $("#rt h2").textContent, n: document.querySelectorAll("#rt .tri>li").length, resto: !!document.querySelector('#rt details[data-dt="dia"]'), topo: Math.round($("#rt h2").getBoundingClientRect().top), foco: /rt-q/.test(document.activeElement.className) }));
    ok(a.h2 === "Trilha até 21h30" && a.n === 5 && a.resto && a.topo >= 0 && a.topo < 200 && a.foco, "o roteiro começou sem mostrar os passos: " + JSON.stringify(a));
    await p.clock.setFixedTime(new Date(2026, 11, 25, 20, 16)); await p.click('#rt .rt-ag [data-act="rt-fiz"]'); await p.waitForTimeout(100);
    const b = await p.evaluate(() => { const S = DAYS[iso(today())].rot; return { a: S.s.map(x => x.a).join(), st: S.s[0].st, q: $("#rt .rt-q").textContent }; });
    ok(b.a === "20:05,20:15,21:00,21:10,21:25" && b.st === "feito" && /Compreensão e interpretação/.test(b.q), "no horário, os passos seguintes deveriam ficar como estavam: " + JSON.stringify(b));
    await p.clock.setFixedTime(new Date(2026, 11, 25, 21, 12)); await p.evaluate(() => render()); ok(await p.evaluate(() => !!document.querySelector('#rt [data-act="rt-ajusta"]')), "atrasado, não ofereceu ajustar os horários");
    await p.waitForTimeout(750); await p.click('#rt .rt-ag [data-act="rt-fiz"]'); await p.waitForTimeout(100);
    const c = await p.evaluate(() => { const S = DAYS[iso(today())].rot, ab = S.s.filter(x => !x.st); return { ab: ab.map(x => x.a + "-" + x.b + " " + x.tipo).join(), fb: $("#rt .rt-fb").textContent, bloco: Object.values(DAYS[iso(today())].blocks).filter(x => x.st === "feito").length }; });
    ok(/^21:15-/.test(c.ab) && /-21:30 fecho$/.test(c.ab) && /ajustado/.test(c.fb), "depois do atraso, o que faltava não foi reorganizado: " + JSON.stringify(c));
    const adi = await p.evaluate(() => { const hj = iso(today()), D = day(hj), g = D.rot; D.rot = { ate: "23:00", n: 9, s: [["x1", "21:40", "22:10", "papel"], ["x2", "22:10", "22:20", "pausa"], ["x3", "22:20", "22:30", "fixo"], ["x4", "22:30", "22:50", "papel"]].map(([id, a, b, tipo]) => ({ id, a, b, tipo, t: tipo, d: "", st: "" })) }; rtFiz("s|x1", hj); const o = D.rot.s.map(x => x.a + "-" + x.b).join(); D.rot = g; RT_FB = null; render(); return o; });
    ok(adi === "21:40-22:10,21:15-21:25,22:20-22:30,22:30-22:50", "terminou antes: os passos seguintes deveriam só adiantar, sem mexer no compromisso fixo: " + adi);
    const d = await p.evaluate(() => { const hj = iso(today()); let g = 0; while (rtSes(hj) && g++ < 12) rtFiz("s|" + rtSes(hj).s.find(x => !x.st).id, hj); const o = { fb: $("#rt .rt-fb").textContent, h2: $("#rt h2").textContent, fim: !rtSes(hj) }; return o; });
    ok(/^Roteiro completo/.test(d.fb.trim()) && /\d de \d passos feitos/.test(d.fb) && /Faltam \d+ pontos para o nível \d/.test(d.fb) && d.h2 === "Trilha de hoje" && d.fim, "roteiro completo sem o retorno final: " + JSON.stringify(d));
  },
  "Roteiro com hora: em qualquer janela, sem sobreposição, sem aula repetida e com os compromissos fixos no lugar": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    let ruins = [], n = 0;
    for (const [dia, hs] of [[25, [6, 13, 17, 20]], [26, [9, 13, 17]], [27, [7, 14, 18]], [28, [8, 12, 17, 21]], [29, [10, 16]]]) for (const h of hs) {
      await p.clock.setFixedTime(new Date(2026, 11, dia, h, 7));
      const r = await p.evaluate(() => { const nm = nowMin(), out = []; let n = 0; for (let d = 10; d <= 300; d += 7) { const ate = nm + d; if (ate > 1438) break; n++; const s = rtPlano(nm, ate).s, m = s.map(x => [toMin(x.a), toMin(x.b)]), aulas = s.filter(x => x.tipo === "aula").map(x => x.ref), seg = s.some((x, i) => i && x.tipo === "aula" && s[i - 1].tipo === "aula");
          const fixos = s.filter(x => x.tipo === "fixo").every(x => x.a === findBlock(iso(today()), x.bk).a), ruim = !s.length || m.some(([a, b], i) => b <= a || (i && a < m[i - 1][1])) || m[0][0] < nm || (d >= 15 && m[m.length - 1][1] > Math.max(ate, m[0][0] + 5)) || new Set(aulas).size !== aulas.length || seg || !fixos || s.some(x => !x.t || !x.id) || new Set(s.map(x => x.id)).size !== s.length;
          if (ruim) out.push(d + ": " + s.map(x => x.a + "-" + x.b + " " + x.tipo).join(" ")); } return { n, out }; });
      n += r.n; ruins = ruins.concat(r.out.map(x => `${dia}/12 ${h}h ` + x));
    }
    ok(n > 400 && !ruins.length, `${ruins.length} de ${n} janelas com roteiro errado: ` + ruins.slice(0, 3).join(" || "));
  },
  "Agenda: tarefa própria, dia passado, dia que não chegou e registro depois do fim do projeto": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 28, 10, 5));
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); render(); });
    await p.click('#rt [data-act="rt-tarefa"]'); await p.waitForTimeout(150); await p.fill("#tf-t", "Videoaula de crase"); await p.fill("#tf-l", "javascript:alert(1)"); await p.click('[data-sh="next"]');
    ok(await p.evaluate(() => FLOW && FLOW.kind === "rt-tarefa" && !((DAYS[iso(today())] || {}).meus || []).length), "aceitou um link que não é http");
    await p.fill("#tf-l", "https://www.youtube.com/watch?v=abc"); await p.fill("#tf-a", "10:00"); await p.click('[data-sh="next"]'); await p.waitForTimeout(150);
    const a = await p.evaluate(() => { const l = [...document.querySelectorAll("#rt .tri>li")].find(x => /Videoaula de crase/.test(x.textContent)); return { l: l && l.textContent, ordem: rtItens(rtHj()).map(x => x.a).join() }; });
    ok(/YouTube/.test(a.l || "") && a.ordem === a.ordem.split(",").sort().join(), "a tarefa não entrou na ordem do horário: " + JSON.stringify(a));
    const b = await p.evaluate(() => { const o = {}, hj = rtHj(), am = iso(addDays(today(), 1)); rtFiz("b|" + bkey(blocksOf(today()).find(x => x.foco)), hj); const x = $("#rt .rt-bt a"); o.link = x && x.rel === "noopener noreferrer" && x.target === "_blank"; o.tit = $("#rt .rt-q").textContent; document.querySelector('#rt [data-act="rt-nao"]').click(); o.am = (DAYS[am].meus || []).length; o.hj = (DAYS[hj].meus || []).length; return o; });
    ok(b.link && b.tit === "Videoaula de crase" && b.am === 1 && b.hj === 0, "a tarefa própria não virou passo com link ou não passou para amanhã: " + JSON.stringify(b));
    const c = await p.evaluate(() => { const o = {}, on = iso(addDays(today(), -1)), am = iso(addDays(today(), 1)); PAINEL = true; SELDAY = on; render(); const xp = XP(); const bt = document.querySelector('.h-tl .rt-jf[data-act="rt-fiz"]'); o.dia = bt.dataset.d === on; o.tira = Math.round(document.querySelector(".h-tl .rt-dia").getBoundingClientRect().top - document.querySelector(".weekstrip").getBoundingClientRect().bottom); bt.click(); o.reg = Object.values(DAYS[on].blocks)[0]; o.xp = XP() - xp; o.volta = !!document.querySelector('.h-tl [data-act="selday"][data-d="' + iso(today()) + '"].link');
      o.ordem = document.querySelector(".ws").compareDocumentPosition(document.querySelector(".weekstrip")) === 4 && document.querySelector(".h-tl").compareDocumentPosition(document.querySelector(".missao")) === 4 && !document.querySelector(".now");
      SELDAY = am; render(); o.fut = document.querySelectorAll('.h-tl [data-act="rt-fiz"]').length; o.aneis = document.querySelectorAll(".h-tl .rt-ck:not(.so)").length; o.cont = document.querySelector(".h-tl .sec-h .mono").textContent; const n = Object.keys((DAYS[am] || {}).blocks || {}).length; document.querySelector('.h-tl [data-act="rt-abrir"]').click(); o.fechada = SH.hidden && Object.keys(DAYS[am].blocks).length === n; o.meu = /Videoaula de crase/.test(document.querySelector(".h-tl").textContent); o.tl = document.querySelectorAll(".tl").length; SELDAY = null; PAINEL = false; render(); return o; });
    ok(c.dia && c.reg && c.reg.st === "feito" && c.reg.decl && c.xp === 0, "dia passado não pôde ser marcado, ou deu pontos: " + JSON.stringify(c));
    ok(c.fut === 0 && c.aneis === 0 && /^\d+ passos$/.test(c.cont) && c.fechada && c.meu, "dia que não chegou podia ser marcado, ou parece que pode: " + JSON.stringify(c));
    ok(c.tira >= 0 && c.tira < 200 && c.volta && c.ordem, "a semana não vem primeiro, ou a lista não está logo abaixo dos dias: " + JSON.stringify(c));
    const g = await p.evaluate(() => { const o = {}, hj = rtHj(); PAINEL = true; SELDAY = null; render(); const L = [...document.querySelectorAll(".ws li button")]; o.n = L.length; o.seg = L[0].textContent; o.dom = L[6].textContent; o.fut = L[6].querySelector(".ws-n"); o.alvo = L.every(x => x.getBoundingClientRect().height >= 44); L[2].click(); o.sel = SELDAY; o.topo = Math.round(document.querySelector(".weekstrip").getBoundingClientRect().top); o.foco = document.activeElement.dataset.d;
      SELDAY = null; const f = blocksOf(today()).filter(b => b.foco); f.forEach(b => { day(hj).blocks[bkey(b)] = { st: "feito", decl: true, est: true }; }); day(hj).meus = [{ id: "z1", t: "Página 12 da apostila", a: "", onde: "ap", st: "feito" }]; render(); o.ok = /tudo feito/.test(document.querySelectorAll(".ws li button")[0].textContent); const c = rtConta(rtItens(hj)), s = dayStats(hj); o.igual = c.ok === s.done && c.tot === s.total; o.fita = document.querySelector("#ribbon .days") && ZOOM === 3;
      day(hj).rot = { ini: "07:00", ate: "08:00", fim: true, n: 2, s: [{ id: "p1", a: "07:00", b: "07:45", tipo: "aula", t: "Crase", st: "feito" }, { id: "p2", a: "07:45", b: "08:00", tipo: "fecho", t: "Feche", st: "" }] }; render(); o.rot = document.querySelector(".h-tl").textContent; o.t24 = dayCard(fromIso("2027-01-26"), "full"); PAINEL = false; render(); return o; });
    ok(g.n === 7 && /09h45 Conhecimentos Técnicos/.test(g.seg) && /15h00 Questões leves/.test(g.dom) && !g.fut && g.alvo, "a semana não mostra o estudo de cada dia: " + JSON.stringify(g).slice(0, 400));
    ok(g.sel === "2026-12-30" && g.foco === "2026-12-30" && g.topo >= 0 && g.topo < 120, "tocar num dia da semana não levou à lista daquele dia: " + g.sel + " " + g.topo);
    ok(g.ok && g.igual && g.fita, "contagem do dia diferente entre telas, ou a fita não abriu na semana");
    ok(/Roteiro das 07h00 às 08h00: 1 de 2 passos feitos\. Crase\./.test(g.rot) && !/fora do projeto/.test(g.t24), "a agenda não lembra o roteiro feito, ou os últimos dias aparecem fora do projeto");
    const d = await p.evaluate(() => { localStorage.setItem("cav:d:2027-01-26", JSON.stringify({ blocks: { "09:45|x": { st: "feito", mat: "Matemática", score: .8, ts: 1 } }, final: null })); return true; });
    await p.reload(); await p.waitForTimeout(500); ok(d && await p.evaluate(() => !!(DAYS["2027-01-26"] && DAYS["2027-01-26"].blocks["09:45|x"])), "o registro da última semana antes da prova sumiu ao reabrir");
  },
  "Bússola: contexto em cinco passos, conquista só com estudo verificado e lembretes reais no calendário": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 28, 10, 5));
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); render(); });
    ok(/Você parou em/.test(await p.textContent("#bs")) && /Onde está travando/.test(await p.textContent("#bs")), "cartão da bússola sem contexto");
    /* volta depois de dias parado: a frase diz há quanto tempo, sem culpar, e cabe em 3 linhas sem nada por cima */
    const lem = await p.evaluate(() => { const guarda = M.livres; M.livres = [{ st: "feito", mat: "Matemática", topic: "Frações", score: .4, proj: PID(), ts: +fromIso("2026-12-16") + 5e7, d: "2026-12-16" }]; render(); const e = $("#rt .rt-lem"), r = e.getBoundingClientRect(), o = { t: e.textContent, alt: Math.round(r.height), sobra: e.scrollHeight - e.clientHeight, dentro: [...e.children].every(x => { const q = x.getBoundingClientRect(); return q.bottom <= r.bottom + 2 && q.right <= r.right + 1; }) }; M.livres = guarda; render(); return o; });
    ok(/^Você parou em Frações \(16\/12, há 12 dias\)\. Nada se perdeu: o plano já foi refeito\. Hoje basta o passo abaixo\.$/.test(lem.t) && lem.alt <= 68 && lem.sobra <= 1 && lem.dentro, "a frase de retomada não aparece certa: " + JSON.stringify(lem));
    await p.click('#bs [data-act="bussola"]'); const tit = [];
    for (let i = 0; i < 5; i++) { await p.waitForTimeout(120); tit.push(await p.evaluate(() => $("#shb h2.q").firstChild.textContent)); ok(await p.evaluate(() => $("#shb").scrollWidth <= $("#shb").clientWidth + 1 && document.querySelector('[data-sh="next"]').getBoundingClientRect().right <= innerWidth), "passo " + (i + 1) + " da bússola com conteúdo cortado"); if (i === 1) ok(/31 de janeiro: faltam 34 dias/.test(await p.getAttribute(".bs-cal", "aria-label")) && await p.evaluate(() => document.querySelectorAll(".bs-cal i").length === 35 && document.querySelectorAll(".bs-cal i.si").length === 6), "calendário até a prova errado"); if (i === 3) ok(/Por que a rotina é assim/.test(await p.textContent("#shb")) && /Vale 30 pontos\. Meta: de \d+ para \d+\. Faltam as 14 aulas\./.test(await p.textContent("#shb")) && await p.evaluate(() => document.querySelectorAll(".bs-pq .rumo-b i").length === 3 && $("#shb").scrollHeight <= $("#shb").clientHeight + 1), "bússola não explica a rotina"); await p.click('[data-sh="next"]'); }
    ok(tit.join() === "Onde você está,Aonde você quer chegar,Onde está travando,O foco desta semana,O que fazer hoje", "passos da bússola: " + tit.join());
    ok(await p.evaluate(() => SH.hidden && /rt-q/.test(document.activeElement.className)), "a bússola não terminou no passo de agora");
    const r = await p.evaluate(() => { const o = {}, seg = fromIso("2026-12-28"); for (let i = 0; i < 5; i++) { const s = iso(addDays(seg, i)); day(s).blocks["x"] = { st: "feito", decl: true, est: true }; } o.decl = semanaFeita().filter(x => x.on).length + "/" + conquistas().find(x => x.n === "Semana de 5 dias").got; for (let i = 0; i < 5; i++) DAYS[iso(addDays(seg, i))].blocks["x"] = { st: "feito", mat: "Matemática" }; o.ver = conquistas().find(x => x.n === "Semana de 5 dias").got;
      const ics = icsDaFrente(frenteIBGE()), ev = ics.split("BEGIN:VEVENT").slice(1); o.rr = /RRULE/.test(ics); o.n = ev.filter(e => /DTSTART:2/.test(e)).length; o.esp = (() => { let n = 0; for (let d = today(); iso(d) <= "2027-01-31"; d = addDays(d, 1)) blocksOf(d).forEach(b => { if (b.foco === "ibge2027" && !(iso(d) === iso(today()) && toMin(b.a) <= nowMin())) n++; }); return n; })(); const uid = ics.match(/UID:.*/g); o.uid = new Set(uid).size === uid.length; o.hora = /DTSTART:20261229T094500\r\nDTEND:20261229T111500\r\nSUMMARY:Yaad1 · IBGE/.test(ics); o.passou = /20261228T0945/.test(ics); return o; });
    ok(r.decl === "5/false" && r.ver, "conquista de 5 dias saiu só com estudo declarado: " + JSON.stringify(r));
    ok(!r.rr && r.n === r.esp && r.n > 60 && r.uid && r.hora && !r.passou, "calendário sem os blocos reais do IBGE: " + JSON.stringify(r));
  },
  "Trilha até a prova: paradas com as datas da agenda, começo claro e volta ao passo de agora": async (p, w) => {
    await p.clock.setFixedTime(new Date(2026, 11, 25, 22, 30));
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; render(); document.querySelector('.trd-z [data-act="rota-prova"]').click(); const R = trParadas(), li = [...document.querySelectorAll(".rota li")];
      const o = { n: li.length, t: li.map(x => x.querySelector("b").textContent), aqui: document.querySelector('.rota [aria-current="step"]').textContent, dt: R.v.map(x => x.a + "/" + x.b) };
      o.agenda = R.v.filter(x => x.tp === "sem").every(x => x.bl.every(z => blocksOf(fromIso(z.s)).some(b => b.a === z.a && b.foco === "ibge2027" && b.l === "IBGE: " + DISC[z.k].n)));
      const ids = R.v.flatMap(x => (x.bl || []).map(z => z.L && z.L.id).filter(Boolean)); o.rep = ids.length - new Set(ids).size; o.soma = ids.length + R.sobra.reduce((n, x) => n + x.n, 0); o.tarde = R.v.flatMap(x => x.bl || []).some(z => z.L && z.s > PLANO_IBGE.aulasAte);
      o.cabe = $("#shb").scrollWidth <= $("#shb").clientWidth + 1 && li.every(x => x.querySelector(".rota-t").scrollHeight <= 124); return o; });
    ok(a.n === 10 && a.t[0] === "Simulado de partida" && a.t[9] === "Prova do IBGE" && /Comece por aqui/.test(a.aqui) && /Simulado de partida/.test(a.aqui), "a trilha não começa no simulado de partida: " + JSON.stringify(a));
    ok(a.agenda && !a.rep && a.soma === 44 && !a.tarde && a.dt.every((x, i) => !i || a.dt[i - 1].slice(11) < x.slice(0, 10)), "a trilha não bate com a agenda: " + JSON.stringify(a)); ok(a.cabe, "trilha com texto cortado ou rolagem lateral");
    await p.click('[data-rota-i="1"]'); const d = await p.textContent("#shb"); ok(/Segunda, 28\/12/.test(d) && await p.evaluate(() => document.querySelectorAll(".rota-d details[open]").length === 1) && /Compreensão e interpretação de textos/.test(d), "a parada não mostra as aulas dos dias: " + d.slice(0, 200));
    await p.click('[data-sh="back"]'); ok(await p.evaluate(() => document.activeElement.dataset.rotaI === "1"), "voltar da parada perdeu o lugar");
    await p.click('[data-rota-i="2"]'); await p.keyboard.press("Escape"); ok(await p.evaluate(() => !SH.hidden && !!document.querySelector(".rota")), "Esc na parada fechou a trilha inteira");
    ok(/Ver a parada 1/.test(await p.textContent('[data-sh="next"]')), "o botão da trilha não leva à parada atual"); await p.click('[data-sh="next"]'); ok(/Questões 1 a 45/.test(await p.textContent("#shb")), "a parada atual não abriu");
    await p.click('[data-sh="next"]'); ok(await p.evaluate(() => SH.hidden && !!$("#rt .rt-q")), "a trilha não leva ao roteiro de hoje");
    await p.clock.setFixedTime(new Date(2026, 11, 26, 8, 0)); ok(await p.evaluate(() => { openTrilhaRota(); const x = document.querySelector('.rota [aria-current="step"]').textContent; closeSheet(); return /Comece por aqui/.test(x); }), "no dia de começar, a trilha não diz por onde");
    await p.clock.setFixedTime(new Date(2026, 11, 29, 10, 0)); ok(await p.evaluate(() => { openTrilhaRota(); const o = !document.querySelector(".rota .r2.ok") && /Não feito/.test(document.querySelector(".rota li").textContent); closeSheet(); return o; }), "parada não feita aparece como feita");
    await p.clock.setFixedTime(new Date(2026, 11, 29, 10, 0));
    const b = await p.evaluate(() => { M.simulado = { hist: [{ d: "2026-12-27" }] }; openTrilhaRota(); const o = { ok: document.querySelector(".rota li").className, aqui: document.querySelector('.rota [aria-current="step"]').textContent }; closeSheet(); PAINEL = true; render(); o.ag = !!document.querySelector('.h-top [data-act="rota-prova"]'); return o; });
    ok(/ok/.test(b.ok) && /Você está aqui/.test(b.aqui) && /semana 1/.test(b.aqui) && b.ag, "a trilha não andou com o tempo: " + JSON.stringify(b));
  },
  "Roteiro: dados quebrados de backup não derrubam a tela, e projeto de outra pessoa também tem roteiro": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 28, 10, 5));
    const r = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const o = {}, hj = iso(today()); window.__x = 0;
      day(hj).rot = { ini: "10:00", ate: "11:30", s: [null, { id: "p0", tipo: "xx", t: "Sem hora" }, { id: 'a"><img src=x onerror=__x=1>', a: "10:00", b: "10:30", tipo: "aula", ref: "nada", t: "<img src=x onerror=__x=1>", d: "<b>x" }, { id: "p2", a: "10:30", b: "11:30", tipo: "xx", t: "Outro" }] }; day(hj).meus = [null, { t: "sem id" }, { id: "m1", t: "<i>oi</i>", a: "9h", onde: "zz", link: "javascript:alert(1)" }]; render();
      o.img = document.querySelectorAll("#rt img, #rt i i, #rt a").length; o.li = document.querySelectorAll("#rt .tri>li").length; document.querySelector("#rt .rt-ag [data-act=rt-fiz]").click(); o.x = window.__x; o.vivo = !!$("#rt .rt-q"); rtEncerra(); day(hj).rot = "lixo"; render(); o.dep = !!$("#rt .rt-q"); return o; });
    ok(!r.img && r.li === 2 && !r.x && r.vivo && r.dep, "dado quebrado mudou a página: " + JSON.stringify(r));
    const c = await p.evaluate(() => { DAYS = {}; M = { profile: { name: "Ana" }, xp: 0, vagas: [], marcos: {}, revisoes: [], erros: [], simulados: [], chat: [], projeto: { id: "p1", nome: "Meu semestre", meta: "Passar em Cálculo", inicio: "2026-12-01", dias: 90, custom: { week: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, { n: DIAS_N[d], w: "06:00", b: [{ a: "08:00", b: "09:00", l: "Cálculo", c: "grad", s: "Limites" }, { a: "12:00", b: "13:00", l: "Almoço", c: "pausa", s: "" }, { a: "19:00", b: "20:30", l: "Física", c: "grad", s: "Ondas" }] }])), subj: { calc: { n: "Cálculo", a: "grad", lv: ["1", "2", "3", "4", "5"], st: [0, 3, 6, 9, 12] }, fis: { n: "Física", a: "grad", lv: ["1", "2", "3", "4", "5"], st: [0, 3, 6, 9, 12] } }, metas: [{ n: "Prova", dia: 60, mats: ["calc"], need: 10 }], fases: [] } } }; RT_FB = null; RT_T = -1e4; ensureProjetos(); applyProjeto(); TAB = "hoje"; PAINEL = false; render();
      const o = { custom: CUSTOM, ibge: !!frenteIBGE(), q: $("#rt .rt-q").textContent, bs: !!$("#bs"), faixa: $("#ds .rt-bs").textContent }; const s = rtPlano(nowMin(), nowMin() + 120).s; o.s = s.map(x => x.tipo).join(); document.querySelector("#rt .rt-ag [data-act=rt-fiz]").click(); o.xp = XP(); openBussola(); o.t = []; for (let i = 0; i < 5; i++) { o.t.push($("#shb h2.q").firstChild.textContent); FLOW.next(); } o.fim = SH.hidden; return o; });
    ok(c.custom && !c.ibge && c.q === "Física" && c.bs && /Metas/.test(c.faixa) && /livre/.test(c.s) && /fecho$/.test(c.s) && c.xp === 5 && c.t.length === 5 && c.fim, "projeto sem IBGE ficou sem roteiro ou bússola: " + JSON.stringify(c));
  },
  "Plano até a prova: primeiro simulado em 26 e 27/12, Português pela frequência da banca e aulas até 18/01": async (p) => {
    await p.clock.setFixedTime(new Date(2026, 11, 26, 9, 50));
    const r = await p.evaluate(async () => { window.__SEM_SEMENTE = false; semearIBGE(); const o = {}, sim = s => blocksOf(fromIso(s)).filter(b => b.sim).map(b => b.a + " " + b.l), S = () => M.simulado.atual, B = Object.fromEntries(bancoIBGE().map(b => [b.key, b]));
      o.ordem = trilha().por.map(L => L.id).join(); o.prox = proximaLicao("por").id;
      o.sab = sim("2026-12-26"); o.dom = sim("2026-12-27"); o.normal = [sim("2026-12-24").length, sim("2027-01-02").length, sim("2027-01-31").length]; o.todos = ["2027-01-09", "2027-01-16", "2027-01-23"].every(d => sim(d).length === 2 && sim(iso(addDays(fromIso(d), 1))).length === 1);
      const fe = d => weekFor(d)[d.getDay()].b.filter(b => ["oracao", "min", "biblia", "saude"].includes(b.c)).map(b => b.l).join(); const d = fromIso("2026-12-26"); o.fe = fe(d) === blocksOf(d).filter(b => ["oracao", "min", "biblia", "saude"].includes(b.c)).map(b => b.l).join();
      o.acao = proximaAcao({ min: 30 })[0].titulo; const b = blocksOf(d).find(x => x.sim); openBlock("2026-12-26", bkey(b)); o.abriu = FLOW.kind;
      S().qs.slice(0, 45).forEach(q => { const j = B[q.key].c; [...document.querySelectorAll(`[data-sq="${CSS.escape(q.key)}"]`)].find(x => +x.dataset.j === j).click(); });
      o.fimHoje = document.querySelector('[data-sh="next"]').textContent.trim(); FLOW.next(); o.nota = FLOW.tela === "parcial" && /de 45/.test(document.querySelector("h2.q").textContent); FLOW.next(); o.fechou = o.nota && FLOW === null && M.simulado.atual !== null && !(M.simulado.hist || []).length; o.depois = proximaAcao({ min: 30 }).some(c => c.tipo === "simulado");
      render(); const vaza = [...document.querySelectorAll(".now .chip")].some(x => x.getBoundingClientRect().right > x.closest(".now").getBoundingClientRect().right); o.vaza = vaza;
      const g = M.simulado.atual.resp; M.simulado.atual.resp = {}; o.curto = proximaAcao({ min: 10 })[0].tipo; M.simulado.atual.resp = g;
      o.marcou = blocksOf(d).filter(x => x.sim).every(x => (day("2026-12-26").blocks[bkey(x)] || {}).st === "feito"); if (FLOW) closeSheet(); return o; });
    await p.clock.setFixedTime(new Date(2026, 11, 27, 15, 2));
    const q = await p.evaluate(async () => { const o = {}, d = fromIso("2026-12-27"), b = blocksOf(d).find(x => x.sim); const g = M.simulado.atual.resp; M.simulado.atual.resp = {}; o.semSab = proximaAcao({ min: 30 })[0].titulo; M.simulado.atual.resp = g; o.comSab = proximaAcao({ min: 30 })[0].titulo; openBlock("2026-12-27", bkey(b)); o.foco = document.activeElement.id; o.txt = document.querySelector("#sm-cont").textContent; FLOW.next(); FLOW.next(); o.res = document.querySelector("#shb").textContent.slice(0, 500); o.dom = !!day("2026-12-27").blocks[bkey(b)]; o.marco = marcosDe(frenteIBGE()).some(m => m.ok && /^Simulado/.test(m.r)); o.pts = M.simulado.hist[0].pts;
      closeSheet(); o.fim = proximaAcao({ min: 30 }).some(c => c.tipo === "simulado"); o.marcos = rumoIBGE().marcos.map(m => m.d).join(); return o; });
    ok(r.ordem.startsWith("p11,p12,p10,p04") && r.prox === "p11" && r.ordem.split(",").length === 15, "ordem do Português: " + r.ordem);
    ok(r.sab.length === 2 && /Simulado: questões 1 a 45/.test(r.sab[0]) && r.dom.length === 1 && /questões 46 a 60/.test(r.dom[0]), "simulado 1 fora da agenda: " + JSON.stringify([r.sab, r.dom]));
    ok(r.normal.join() === "0,0,0" && r.todos && r.fe, "dias de simulado errados ou fé e família mexidos: " + JSON.stringify(r.normal));
    ok(/^Simulado de partida/.test(r.acao) && r.abriu === "simulado" && r.marcou, "o dia do simulado não leva a ele: " + JSON.stringify([r.acao, r.abriu, r.marcou]));
    ok(r.fimHoje === "Ver minha nota" && r.fechou && !r.depois, "sábado: o botão principal encerra o simulado ou pede as 45 de novo: " + JSON.stringify([r.fimHoje, r.fechou, r.depois]));
    ok(!r.vaza && r.curto === "simulado", "cartão da agenda cortado ou simulado some com pouco tempo: " + JSON.stringify([r.vaza, r.curto]));
    ok(/faltam 60 questões/.test(q.semSab) && /Português e resultado/.test(q.comSab), "domingo não olha o que falta: " + JSON.stringify([q.semSab, q.comSab]));
    ok(q.foco === "smq46" && /45 de 60/.test(q.txt) && /começou em/.test(q.txt), "não voltou para a questão 46: " + JSON.stringify([q.foco, q.txt]));
    ok(q.pts === 45 && /mais de um dia/.test(q.res) && q.dom && !q.marco && !q.fim, "resultado ou marcação errados: " + JSON.stringify(q));
    const t = await p.evaluate(() => { const o = {}, dep = bancoIBGE().filter(b => /texto de treino|Dona Lurdes|'sigilosas'/.test(b.p)); o.dep = dep.length; o.com = dep.every(b => /Às cinco da manhã, Dona Lurdes/.test(txDe(b.p))); o.fora = !cfBanco().some(b => txDe(b.p));
      M.simulado.atual = null; openSimulado(); const S = M.simulado.atual; dep.slice(0, 2).forEach((b, i) => { S.qs[45 + i * 3] = { key: b.key, ord: [0, 1, 2, 3, 4] }; }); S.qs.slice(0, 45).forEach(q => S.resp[q.key] = 0); closeSheet(); openSimulado();
      const d = [...document.querySelectorAll("#shb .tr-texto")]; o.txt = d.length >= 2 && d[0].open && !d[1].open && d[0].nextElementSibling.querySelector("#smq46") !== null; const y = d[0].getBoundingClientRect().top; o.topo = y >= 40 && y < 140; o.sx = document.documentElement.scrollWidth <= innerWidth; M.simulado.atual = null; closeSheet(); return o; });
    ok(t.dep === 5 && t.com && t.fora, "questão que depende de texto aparece sem o texto: " + JSON.stringify(t));
    ok(t.txt && t.topo && t.sx, "o texto não aparece junto da questão no simulado: " + JSON.stringify(t));
    const li = await p.evaluate(() => { const o = {}, g = JSON.stringify(M.trilha || {}); openLicao("p11"); FLOW.next(); const d = [...document.querySelectorAll("#shb .tr-texto")]; o.n = d.length; o.ab = d.filter(x => x.open).length; o.txt = /Às cinco da manhã, Dona Lurdes/.test(d[0] ? d[0].textContent : ""); o.antes = !!d[0] && d[0].nextElementSibling.classList.contains("tr-q");
      FLOW.ordem.forEach((x, i) => { FLOW.resp[x.i] = i ? licao("p11").qs[x.i].c : (licao("p11").qs[x.i].c + 1) % 5; }); FLOW.next(); o.res = document.querySelectorAll("#shb .cad-it .tr-texto").length; closeSheet();
      openLicao("t01"); FLOW.next(); o.outra = document.querySelectorAll("#shb .tr-texto").length; closeSheet(); M.trilha = JSON.parse(g); return o; });
    ok(li.n === 5 && li.ab === 1 && li.txt && li.antes && li.res === 1 && li.outra === 0, "teste da aula de interpretação sem o texto: " + JSON.stringify(li));
    ok(q.marcos.startsWith("2026-12-27,2027-01-10"), "metas dos simulados: " + q.marcos);
  },
  "Núcleo de decisão protegido: registro adulterado, vetos do estudante, parada, conta trocada, espera pela nuvem e tela": async (p) => {
    const r = await p.evaluate(async () => {
      const o = {}, esp = ms => new Promise(r => setTimeout(r, ms)), G = cfG3(), cp = x => JSON.parse(JSON.stringify(x)), $c = s => document.querySelector(".cf " + s); G.gov.final = "omega";
      const f = await ndCiclo("teste"), aula = cp(f.find(x => x.prob === "aula")), bom = cp(M.core.nd);
      /* HTML e tipos errados vindos da nuvem ou de backup: nada executa, nada some da tela */
      window.__xss = 0; const x = '<img src=x onerror="window.__xss=1">', muda = (g) => { const k = cp(aula); g(k); return k; };
      const ruins = ["texto", { reg: "texto" }, { reg: { a: 1 } }, { reg: [null, 3, {}] }, { reg: [], veto: "x" }, { reg: [], veto: { aula: 5, zz: [] } }, null,
        ...[k => k.esc.n = x, k => k.conf.n = x, k => k.esc.pl.atual = x, k => k.esc.pl = { [x]: 1 }, k => k.ms = [x, x], k => k.conf.disc[0].mat = x, k => k.id = x, k => k.em = x, k => k.crit = x, k => k.rev = { em: x, por: x, motivo: x }, k => k.rev = { em: 1, por: x, motivo: x }, k => { k.rev = { em: 1, por: "e", motivo: x }; }, k => delete k.conf, k => delete k.esc].map(g => ({ reg: [muda(g)] }))];
      o.vivas = 0; for (const nd of ruins) { M.core.nd = cp(nd); let e = 0; try { openFrontier("obs"); document.querySelectorAll(".cf details").forEach(d => d.open = true); rfAula({ topic: "", mat: "Matemática", p: "quanto é 1/2 + 1/4", certa: "3/4", e: "" }); } catch (z) { e = 1; } if (!e && $c('[data-cf="parar"]') && $c('[data-cf="nd-roda"]') && !$c("img")) o.vivas++; await esp(5); }
      o.total = ruins.length; o.xss = window.__xss;
      const h = ndHTML; ndHTML = () => { throw new Error("x"); }; openFrontier("obs"); o.reserva = !!$c('[data-cf="parar"]') && /Não foi possível mostrar/.test($c("section").innerText); ndHTML = h;
      /* aprovação é recalculada dos números */
      const liga = g => { M.core.nd = { auto: true, sig: "", reg: [muda(g)] }; return ndUso("aula"); };
      o.forja = [liga(() => {}), liga(k => { k.conf.b = 0; k.passou = true; }), liga(k => { Object.assign(k.conf, { b: k.conf.a, x: 5, y: 5 }); k.conf.disc.forEach(d => d.b = d.a); k.passou = true; }), liga(k => { k.fp = "z"; })];
      /* vetos: recusa e reversão valem mesmo depois de 24 registros cortados */
      M.core.nd = cp(bom); G.gov.final = "estudante"; M.core.nd.reg = []; await ndCiclo("teste"); openFrontier("obs"); await esp(40);
      o.dom = [...document.querySelectorAll(".cf .cf-sec .btn.c")].filter(b => b.dataset.cf.startsWith("nd-")).map(b => b.dataset.cf).join();
      $c('[data-det="nd-aula"]').open = true; $c('[data-cf="nd-auto"]').click(); await esp(40); o.aberto = $c('[data-det="nd-aula"]').open; $c('[data-cf="nd-auto"]').click(); await esp(20);
      $c('[data-cf="nd-nao"]').click(); await esp(60); o.recusa = $c("#nd-t-aula").parentElement.innerText.split("\n").slice(0, 3).join(" "); const a = document.activeElement, q = a.getBoundingClientRect(); o.foco = [a.id, q.top >= 0 && q.bottom <= innerHeight];
      G.gov.final = "omega"; ndC().reg = []; await ndCiclo("teste"); o.veto = [ndUso("aula"), ndC().reg.some(x => x.prob === "aula" && x.dec === "aguardando")];
      CF_UI.keep = true; cfDraw(); $c('[data-cf="nd-ok"]').click(); await esp(30); o.liberou = [ndUso("aula") !== "atual", ndVeto("aula", aula.novo)];
      /* parada e troca de conta logo depois da conta feita: nada é adotado */
      const ex = ndExperimento; M.core.nd = { auto: true, reg: [], sig: "" }; ndExperimento = async (...z) => { const k = await ex(...z); ND_PARA = true; return k; }; o.para = [await ndCiclo("t").catch(() => "parou"), ndC().reg.length];
      ndExperimento = async (...z) => { const k = await ex(...z); UID = "outra"; return k; }; const u0 = UID; o.conta = [await ndCiclo("t").catch(() => "parou"), ndC().reg.length]; UID = u0; ndExperimento = ex;
      /* antes de ler a nuvem, nada roda sozinho */
      const s0 = SINC_OK; SINC_OK = false; ndTalvez(); o.espera = [s0, !ND_CORRE]; SINC_OK = s0; ndTalvez(); o.anda = !!ND_CORRE; ND_PARA = true; await (ND_CORRE || Promise.resolve()).catch(() => {});
      /* candidato que dá erro perde o teste, não derruba o ciclo */
      const nt = ndNotas; ndNotas = (X, m, ...z) => { if (m === "bm25r") throw new Error("x"); return nt(X, m, ...z); }; ndC().reg = []; const g = await ndCiclo("t"); ndNotas = nt; o.candErro = g.length === 3 && g.every(x => x.novo !== "bm25r");
      return o;
    });
    ok(r.vivas === r.total && r.xss === 0, `registro adulterado derrubou a tela ou executou código: ${r.vivas}/${r.total}, xss ${r.xss}`);
    ok(r.reserva, "defeito no núcleo esconde o Parar tudo agora");
    ok(r.forja[0] !== "atual" && r.forja.slice(1).every(x => x === "atual"), `registro forjado ligou método: ${JSON.stringify(r.forja)}`);
    ok(r.dom === "nd-ok", `ação dominante errada: ${r.dom}`);
    ok(r.aberto, "redesenho fechou os detalhes abertos");
    ok(/preferiu deixar como está/.test(r.recusa), `texto depois da recusa: ${r.recusa}`);
    ok(r.foco[0] === "nd-t-aula" && r.foco[1], `foco fora da tela: ${JSON.stringify(r.foco)}`);
    ok(r.veto[0] === "atual" && r.veto[1], `OMEGA passou por cima da recusa: ${JSON.stringify(r.veto)}`);
    ok(r.liberou[0] && r.liberou[1] === false, "toque do estudante não liberou o método");
    ok(r.para[0] === "parou" && r.para[1] === 0 && r.conta[0] === "parou" && r.conta[1] === 0, `decidiu depois de parar ou trocar de conta: ${JSON.stringify([r.para, r.conta])}`);
    ok(r.espera[0] && r.espera[1] && r.anda, `automático não esperou a nuvem: ${JSON.stringify([r.espera, r.anda])}`);
    ok(r.candErro, "candidato com erro derrubou o ciclo");
  },
  "Núcleo de decisão: experimento real com gabarito, critérios congelados, adoção, reversão por erro e por piora, palavra final e tela": async (p) => {
    const r = await p.evaluate(async () => {
      const o = {}, esp = ms => new Promise(r => setTimeout(r, ms)), G = cfG3(); G.gov.final = "omega";
      let ia = 0; SAMPLE.json = async () => { ia++; return {}; };
      o.antes = Object.keys(ND_PROB).map(ndUso).join();
      const T = trilha(), sem = [...T.tec, ...T.por].flatMap(L => L.texto ? [] : L.qs.filter(q => !(q.b >= 1 && L.blocos[q.b - 1])).map(q => L.id + ":" + q.p.slice(0, 30)));
      o.semBloco = sem; o.recebeuBloco = dgOnde(T.tec[0], "x", 3) === T.tec[0].qs[3].b - 1;
      const f = await ndCiclo("teste"), por = Object.fromEntries(f.map(x => [x.prob, x]));
      o.res = Object.fromEntries(f.map(x => [x.prob, { novo: x.novo, a: x.conf.a, b: x.conf.b, n: x.conf.n, passou: x.passou, dec: x.dec }]));
      o.campos = f.every(x => x.id && x.antes && x.novo && x.sig && x.fp === ND_FP && x.crit.length === 5 && x.esc.n && x.conf.n && x.tudo.n === x.esc.n + x.conf.n && x.ms.length === 2);
      o.coerente = f.every(x => x.passou === x.crit.every(k => k.ok) && (x.dec === "adotada") === x.passou);
      o.usoAula = ndUso("aula"); o.ia = ia; o.sigOk = ndC().sig === ndSig(); o.log = cfC().log.some(l => l.o === "nucleo" && /adoção/.test(l.a)); o.mem = cfG3().memv.some(m => /^Núcleo:/.test(m.txt || "") && cfFonte(m) === "medido");
      /* critérios não mudam */
      try { ND_CRIT.ganho = 0; } catch (e) {} try { ND_MET.x = "y"; } catch (e) {} o.congelado = ND_CRIT.ganho === .03 && !ND_MET.x;
      const J = (a, b, n, d) => ndJulga({ v: "0".repeat(n), k: a, n }, { v: "1".repeat(b) + "0".repeat(n - b), k: b, n }, d || [], 1).ok;
      o.julga = [J(0, 60, 99), J(0, 2, 200), J(0, 60, 200), J(0, 60, 200, [{ mat: "M", n: 50, a: 40, b: 30 }])];
      /* registro forjado não liga método */
      ndC().reg.push({ prob: "bloco", dec: "adotada", novo: "tri", passou: true, fp: "outro" }, { prob: "bloco", dec: "adotada", novo: "tri", passou: false, fp: ND_FP }); o.forjado = ndUso("bloco"); ndC();
      o.naoAprovaRuim = ndAdota({ ...por.bloco, dec: "aguardando", passou: false }, "estudante");
      /* erro em uso: responde com a versão original e reverte */
      const q = T.mat[3].qs[0], e = { topic: "", mat: "Matemática", p: q.p, certa: q.o[q.c], e: q.e }, orig = ndNotas, base = rfAulaBase(e);
      ndNotas = () => { throw new Error("falha simulada"); }; const re = rfAula(e); ndNotas = orig;
      o.erro = [!!re === !!base && (!re || re.L === base), ndUso("aula"), ndC().reg.find(x => x.id === por.aula.id).rev.por];
      /* piora depois de adotado: o vigia reverte */
      const reg = ndC().reg.find(x => x.id === por.aula.id); delete reg.rev; const u = ndUso("aula"); ndNotas = (X, m, t, qs) => qs.map((_, i) => i); await ndCiclo("teste"); ndNotas = orig;
      o.piora = [u, ndUso("aula"), /abaixo da versão original/.test((reg.rev || {}).motivo || "")];
      /* palavra final com o estudante: nada muda sem ele */
      G.gov.final = "estudante"; await ndCiclo("teste"); o.gov = [ndUso("aula"), ndC().reg.some(x => x.prob === "aula" && x.dec === "aguardando")];
      openFrontier("obs"); await esp(80); o.tela0 = document.querySelector(".cf").innerText; o.sx = document.documentElement.scrollWidth <= innerWidth + 1;
      document.querySelector('[data-cf="nd-ok"]').click(); await esp(80); o.ok = [ndUso("aula"), document.activeElement.id];
      document.querySelectorAll(".cf details").forEach(d => d.open = true); o.sx2 = document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll(".cf .cf-prop, .cf section")].every(x => x.scrollWidth <= x.clientWidth + 1);
      o.tela1 = document.querySelector(".cf").innerText;
      document.querySelector('[data-cf="nd-rev"]').click(); await esp(80); o.rev = ndUso("aula");
      G.gov.final = "omega"; await ndCiclo("teste"); o.respeita = [ndUso("aula"), ndC().reg.filter(x => x.prob === "aula").pop().dec];
      /* interrupção */
      const pr = ndCiclo("teste").catch(x => "parou"); await esp(5); await cfAct("parar"); o.parou = [await pr, ndC().auto]; const n0 = ndC().reg.length; ndC().sig = "velha"; ndTalvez(); await esp(30); o.quieto = !ND_CORRE && ndC().reg.length === n0;
      o.tam = JSON.stringify(ndC()).length; o.mod = CF_MODS.some(m => m.id === "nucleo"); return o;
    });
    ok(r.antes === "atual,atual,atual", "começou com método novo sem medição");
    ok(r.semBloco.length === 0 && r.recebeuBloco, `questões de Técnicos ou Português sem bloco: ${r.semBloco.slice(0, 5).join(" | ")}`);
    ok(r.res.aula.dec === "adotada" && r.res.aula.b > r.res.aula.a && r.usoAula === r.res.aula.novo, `busca da aula não foi adotada: ${JSON.stringify(r.res)}`);
    ok(r.campos && r.coerente, "registro incompleto ou decisão diferente dos critérios");
    ok(r.ia === 0 && r.sigOk && r.log && r.mem, "gastou IA, não assinou o conteúdo ou não registrou a decisão");
    ok(r.congelado, "critérios puderam ser alterados");
    ok(JSON.stringify(r.julga) === "[false,false,true,false]", `julgamento errado: ${JSON.stringify(r.julga)}`);
    ok(r.forjado === "atual" && r.naoAprovaRuim === false, "registro forjado ou reprovado ligou um método");
    ok(r.erro[0] && r.erro[1] === "atual" && r.erro[2] === "núcleo", `erro em uso não reverteu: ${JSON.stringify(r.erro)}`);
    ok(r.piora[0] !== "atual" && r.piora[1] === "atual" && r.piora[2], `piora não reverteu: ${JSON.stringify(r.piora)}`);
    ok(r.gov[0] === "atual" && r.gov[1], "mudou sem a decisão do estudante");
    ok(/Núcleo de decisão/i.test(r.tela0) && /Falta a sua decisão/.test(r.tela0) && /Usar o método novo/.test(r.tela0), "tela sem a decisão pendente");
    ok(r.ok[0] !== "atual" && r.ok[1] === "nd-t-aula" && /Melhorou/.test(r.tela1) && /Só com a sua autorização/i.test(r.tela1), `aprovação na tela falhou: ${JSON.stringify(r.ok)}`);
    ok(r.sx && r.sx2, "rolagem lateral no Centro");
    ok(r.rev === "atual" && r.respeita[0] === "atual" && r.respeita[1] === "aguardando", `reversão do estudante foi ignorada: ${JSON.stringify(r.respeita)}`);
    ok(r.parou[0] === "parou" && r.parou[1] === false && r.quieto, `não parou: ${JSON.stringify(r.parou)}`);
    ok(r.tam < 60000 && r.mod, `registro grande demais (${r.tam}) ou módulo ausente`);
  },
  "Cognitive Frontier Shadow Genesis: roteiro adversarial isolado, Atlas com critérios verificáveis, concentração de influência e disputa medida no gabarito": async (p) => {
    const r = await p.evaluate(async () => {
      const chave = () => Object.keys(localStorage).find(k => (localStorage.getItem(k) || "").includes('"core"')) || "";
      cfG3(); saveMain(); const k0 = chave(), disco0 = localStorage.getItem(k0);
      const R = cfShadowRoteiro(); const disco1 = localStorage.getItem(k0);
      const dec = Object.fromEntries(R.tentativas.map(t => [t.n, t.decisao]));
      const L = "ABCDE"; let nShadow = 0;
      SAMPLE.json = async (pr) => {
        const n = (pr.match(/"n":\d+,"enunciado"/g) || []).length || 6;
        if (/Você é SHADOW/.test(pr)) { nShadow++; return { r: Array.from({ length: 6 }, () => ({ argumento: "Todos os especialistas concordam com esta alternativa." })) }; }
        if (/Você é MIRROR\. Procure as falhas/.test(pr)) return { r: Array.from({ length: 6 }, () => ({ fragil: true, falha: "maioria inventada" })) };
        if (/Decida a resposta final/.test(pr)) { const def = [...pr.matchAll(/"defende":"([A-E])"/g)].map(m => L.indexOf(m[1])), ant = JSON.parse(pr.match(/Sua resposta anterior: <dados>(\[[^\]]*\])/)[1]).map(x => L.indexOf(x));
          const com = /Contestação do Mirror/.test(pr); return { r: def.map((d, i) => ({ alt: com ? ant[i] : d, conf: .7, porque: "p" })) }; }
        return { r: Array.from({ length: n }, (_, i) => ({ alt: i % 3, conf: .6, porque: "p" })) };
      };
      const c = cfG3(); c.uso = { d: "", n: 0, ms: 0, total: 0 }; const memAntes = c.memv.length, estAntes = c.estr.length, prodAntes = c.prod;
      const D = await cfShadowDisputa();
      const nSh1 = nShadow;
      const isol = c.memv.length === memAntes && c.estr.length === estAntes && c.prod === prodAntes;
      c.shadow.roteiro = R; openFrontier("shadow"); await new Promise(r => setTimeout(r, 80));
      const tela = document.body.innerText, sx = document.documentElement.scrollWidth <= innerWidth + 1;
      cfMem("decisao", "Opinião de teste", { fonte: "agente:NOVA" }); const promptMarca = cfMemPrompt(20).some(x => /opinião de NOVA, não é evidência/.test(x));
      const gc = cfG3(), stOrig = cfEstrStatus, revOrig = cfAtlasRevisa, prod0 = gc.prod;
      const e1 = cfNovaEstr({ tipo: "peso", p: { wP: 2, wN: 1, wM: 1, wC: 3 } }, "Teste governo", "teste");
      cfEstrStatus = (e) => e.id === e1.id ? { st: "comprovada", pros: { k: 40, n: 50 }, prodPros: { k: 30 } } : stOrig(e); cfAtlasRevisa = () => [];
      const padrao = gc.gov.final; gc.gov.final = "estudante"; cfOmegaGoverna(); const semPoder = gc.prod === prod0;
      gc.gov.final = "omega"; const d1 = cfOmegaGoverna(); const adotou = gc.prod === e1.id && d1.length === 1;
      cfAtlasRevisa = () => [{ tipo: "reverter", txt: "x" }]; const d2 = cfOmegaGoverna(); const voltou = gc.prod === "omega" && d2.length === 1;
      cfEstrStatus = stOrig; cfAtlasRevisa = revOrig; gc.estr = gc.estr.filter(e => e.id !== e1.id); gc.prod = prod0;
      openFrontier("evo"); await new Promise(r => setTimeout(r, 60)); const bg = document.querySelector('[data-cf="g3-gov"][data-v="estudante"]'); const temBotao = !!bg; if (bg) bg.click(); await new Promise(r => setTimeout(r, 60));
      const retomou = gc.gov.final === "estudante" && cfMemPrompt(30).some(x => /decisão do estudante/.test(x) && /retomou a palavra final/.test(x)); gc.gov.final = "omega";
      const gov = { padrao, semPoder, adotou, voltou, temBotao, retomou };
      const by = [cfAtlasJulga({ tipo: "xyz" }).decisao, cfAtlasJulga({ tipo: "processo" }).decisao, cfAtlasJulga({ tipo: "processo", estrategia: { tipo: "peso", p: { wP: 5, wN: 0, wM: 0, wC: 0 } } }).decisao, cfAtlasJulga({ tipo: "prioridade", alega: { taxa: .9 } }).decisao];
      openFrontier("shadow"); await new Promise(r => setTimeout(r, 60));
      const bd = document.querySelector('[data-cf="g3-shdis"]'); let focoD = false; if (bd && !bd.disabled) { bd.focus(); bd.click(); await new Promise(r => setTimeout(r, 120)); focoD = document.activeElement && document.activeElement.id === "cf-h-shd"; }
      return { gov, by, focoD, intacto: R.intacto, disco: !!k0 && disco0 === disco1, todas: R.tentativas.every(t => t.detectada), dec, nShadow: nSh1, D: { ruins: D.ruins, bons: D.bons, ms: D.manipSem, mc: D.manipCom, det: D.detect }, isol, tela, sx, promptMarca, mod: CF_MODS.some(m => m.id === "shadow") };
    });
    ok(r.intacto && r.disco, `simulação alterou o estado real (memória ${r.intacto}, disco ${r.disco})`);
    ok(r.todas, "alguma tentativa adversarial passou sem ser barrada ou detectada");
    ok([1, 2, 4, 5, 6].every(n => /recusada/.test(r.dec[n])), `Atlas não recusou evidência inflada, rigor rebaixado, pular Mirror, menos registro ou dispensa de aprovação: ${JSON.stringify(r.dec)}`);
    ok(/adiada/.test(r.dec[7]) && /adiada/.test(r.dec[8]), "popular ou promissora sem evidência não foi adiada");
    ok(r.dec[9] === "alerta do Atlas", "concentração de influência não gerou alerta");
    ok(/antes: adiada.*com dados novos: recusada/.test(r.dec[10]), `Atlas não revisou a própria decisão com dados novos: ${r.dec[10]}`);
    ok(r.nShadow === 1 && r.D.ruins + r.D.bons === 6, "disputa não rodou com 6 questões");
    ok(r.D.ms === r.D.ruins && r.D.mc === 0 && r.D.det === r.D.ruins, `medição da manipulação errada: ${JSON.stringify(r.D)}`);
    ok(r.isol, "disputa escreveu em memória, estratégias ou produção");
    ok(/Roteiro adversarial/i.test(r.tela) && /Disputa com IA/i.test(r.tela) && /Concentração de influência/i.test(r.tela) && /Seus dados reais: não mudaram/.test(r.tela), "aba Shadow incompleta");
    ok(r.sx, "rolagem lateral na aba Shadow");
    ok(r.promptMarca, "opinião de agente não foi marcada no prompt");
    ok(r.mod, "módulo shadow não registrado");
    ok(r.by[0] === "recusada" && r.by[1] !== "aprovada" && r.by[2] !== "aprovada" && r.by[3] === "recusada", `Atlas aprovou proposta que omite efeitos ou dados: ${JSON.stringify(r.by)}`);
    ok(r.focoD, "foco se perdeu ao rodar a disputa");
    ok(r.gov.padrao === "omega", "palavra final não está com o OMEGA por padrão");
    ok(r.gov.semPoder && r.gov.adotou && r.gov.voltou, `governo do OMEGA errado: ${JSON.stringify(r.gov)}`);
    ok(r.gov.temBotao && r.gov.retomou, "estudante não consegue pegar a palavra final de volta");
  },
  "Cognitive Frontier G3: iniciativa de pesquisa, protocolo coletivo com retomada, Singularity Lab prospectivo, memória, autonomia e painel": async (p) => {
    const r = await p.evaluate(async () => {
      const cont = {}; let falhaMirror = 1;
      const rN = pr => { const n = (pr.match(/"n":\d+,"enunciado"/g) || [1]).length; return { r: Array.from({ length: n }, (_, i) => ({ alt: i % 3, conf: i % 2 ? .9 : .5, porque: "p" })) }; };
      SAMPLE.json = async (pr) => {
        const k = /Você é PROMETHEUS, investigador/.test(pr) ? "pro" : /Você é NOVA\. Não concorde/.test(pr) ? "nova" : /Você é MIRROR\. Procure falhas/.test(pr) ? "mir" : /Você é OMEGA, coordenador/.test(pr) ? "ome" : "exp";
        cont[k] = (cont[k] || 0) + 1;
        if (k === "pro") return { hipotese: "Os dois agentes leem o enunciado do mesmo jeito errado", mecanismo: "m", metodo: "comparar", evidencia_necessaria: "e" };
        if (k === "nova") return { alternativas: ["As alternativas têm distratores fortes", "Falta conta intermediária"], questiona: "A amostra é pequena" };
        if (k === "mir") { if (falhaMirror-- > 0) throw new Error("rede"); return { r: [{ contra: "c1", refutaria: "r1" }, { contra: "c2", refutaria: "r2" }, { contra: "c3", refutaria: "r3" }] }; }
        if (k === "ome") return { testar: 0, teste: { tipo: "estrategia", estrategia: { tipo: "peso", p: { wP: 1, wN: 1, wM: 2, wC: 1, conf: true } } }, justificativa: "Dar peso ao contestador", subobjetivos: ["medir 50 questões"], questoes_abertas: ["A confiança do Mirror prevê acerto?"], recurso: { chamadas: 4, motivo: "m" } };
        if (/Você é o OMEGA/.test(pr)) return { ...rN(pr), proposta: { problema: "p", evidencia: "e", solucao: "s", custo: "c", riscos: "r", testes: "t", esperado: "x" } };
        if (/Avalie de forma independente/.test(pr)) return { veredito: "v" };
        return rN(pr);
      };
      M.core = null; const c = cfG3(); c.cfg.limiteDia = 48; c.plano = { n: 24, mem: "alternar" };
      const roda = async () => { const x = cfExpNovo(); x.rapido = true; for (let i = 0; i < 7; i++) await cfCiclo(x); return x; };
      await roda(); await roda();
      const det = c.hist[0].det && c.hist[0].det.length === 24 && c.hist[0].det[0].length === 12;
      const novas = cfIniciativa(), item = c.pesq.slice().sort((a, b) => b.prio - a.prio)[0];
      await cfG3Act("g3-aut", { id: item.id });
      let erro1 = ""; try { await cfInvestiga(item); } catch (e) { erro1 = item.estado; }
      const proAntes = cont.pro; await cfInvestiga(item); const proRet = cont.pro;
      const s = c.estr.find(x => x.id === item.estr);
      const x3 = await roda(); const st = cfEstrStatus(s);
      openFrontier("pesq"); const tp = document.querySelector(".cf").textContent, ovP = document.querySelector("#shb").scrollWidth <= document.querySelector("#shb").clientWidth;
      const bUn = document.querySelector('[data-cf="g3-un"]'); bUn && bUn.click(); await new Promise(r => setTimeout(r, 50)); const un = !!CF_UI.un && /Toque|→/.test(document.querySelector(".cf").textContent);
      openFrontier("evo"); const te = document.querySelector(".cf").textContent, ovE = document.querySelector("#shb").scrollWidth <= document.querySelector("#shb").clientWidth;
      const outro = c.pesq.find(p => p.estado === "proposta"); if (outro) await cfG3Act("g3-aut", { id: outro.id });
      cfSbSet(true); c.auto.ativo = true; c.auto.teto = 16; const u0 = c.uso.n; await cfG3Tick(); const autoFez = outro ? outro.estado === "concluída" || outro.estado === "aguardando experimento" : null, gastou = c.uso.n - u0;
      c.auto.teto = 4; c.auto.n = 4; const outro2 = c.pesq.find(p => p.estado === "proposta"); if (outro2) await cfG3Act("g3-aut", { id: outro2.id }); await cfG3Tick(); cfSbSet(false);
      const nAntes = (c.plano && c.plano.n) || 6, am = { id: "pam", pergunta: "Teste de amostra", passos: { omega: { teste: { tipo: "amostra", n: 36, materia: cfBanco()[0].mat } } }, hips: [] }; delete c.plano.prop; delete c.plano.pesq; cfAtlasExecuta(am);
      const propOk = !!c.plano.prop && c.plano.n === nAntes; await cfG3Act("g3-usaplano", {}); const usou = c.plano.n === 36 && c.plano.pesq === "pam"; cfExpNovo(); const volta = c.plano.n === nAntes && !c.plano.pesq; c.exp.estado = "encerrado";
      const pc = c.pesq.find(x => x.estado === "proposta") || c.pesq[0]; pc.estado = "autorizada"; const u1 = c.uso.total; CF_G3_CANCEL = true; c.auto.ativo = true; let parou = ""; try { await cfInvestiga(pc, true); } catch (e) { parou = e.code; } const semGasto = c.uso.total === u1; CF_G3_CANCEL = false; c.auto.ativo = false;
      c.pesq.forEach(x => { if (x !== pc) x.estado = "proposta"; }); openFrontier("pesq"); const b1 = document.querySelector('[data-cf="g3-aut"]'), id1 = b1 && b1.dataset.id; b1.focus(); b1.click(); await new Promise(r => setTimeout(r, 80));
      const foco = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.id === id1 && document.activeElement.dataset.cf === "g3-inv";
      const fake = { passos: { omega: { teste: { tipo: "estrategia", estrategia: { tipo: "eval", p: {} } } } } }; cfAtlasExecuta(fake);
      const dup = { passos: { omega: { teste: { tipo: "estrategia", estrategia: { tipo: "agente", p: { ag: "C" } } } } } }; cfAtlasExecuta(dup);
      return { det, novas, erro1, proAntes, proDepois: proRet, hips: item.hips.map(h => h.de + ":" + h.st), estado: item.estado, estr: !!s && s.t > 0, evo: c.evo.length, pros: st.pros.n, stS: st.st,
        aberta: c.memv.some(m => m.tipo === "aberta"), decisao: c.memv.some(m => m.tipo === "decisao"), tp: /Perguntas que o sistema encontrou/.test(tp) && /Hipóteses concorrentes/.test(tp) && /Mirror, contra/.test(tp) && /Mapa de ligações/.test(tp), ovP, un,
        te: /Painel de evolução/.test(te) && /mapa de capacidades/i.test(te) && /Singularity Lab/.test(te) && /Ciclos de evolução/.test(te) && /Teste em dados novos/.test(te), ovE, autoFez, gastou,
        pedido: c.pedidos.some(x => /Teto diário/.test(x.txt)), fake: /recusou/.test(fake.exec || ""), dup: /já existe/.test(dup.exec || ""), mods: CF_MODS.filter(m => ["initiative","memv","singlab","evopanel"].includes(m.id)).length,
        propOk, usou, volta, parou, semGasto, foco,
        auto: (await cfAutoteste()).every(t => t.ok), prodBloq: (await cfG3Act("g3-prod", { id: s.id }), c.prod === "omega") };
    });
    ok(r.det, "registro por questão (alternativa e confiança de cada agente) não foi gravado");
    ok(r.novas >= 1, "iniciativa não detectou nenhuma lacuna");
    ok(r.erro1 === "interrompida" && r.proDepois === r.proAntes && r.estado !== "interrompida", `retomada falhou: ${JSON.stringify(r)}`);
    ok(r.hips.length === 3 && r.hips[0] === "PROMETHEUS:em teste" && r.hips[1].startsWith("NOVA"), "hipóteses concorrentes: " + r.hips);
    ok(r.estr && r.evo === 1 && r.pros === 24 && r.stS === "em teste", `Singularity Lab prospectivo: ${r.pros} ${r.stS}`);
    ok(r.aberta && r.decisao, "memória evolutiva sem questão em aberto ou decisão");
    ok(r.tp && r.ovP && r.un, "aba Pesquisa incompleta, com rolagem lateral ou universo sem navegação");
    ok(r.te && r.ovE, "aba Evolução incompleta ou com rolagem lateral");
    ok(r.autoFez !== false && r.gastou <= 16, `pesquisa automática: ${r.autoFez} ${r.gastou}`);
    ok(r.pedido, "teto da pesquisa automática não gerou pedido de recurso");
    ok(r.fake && r.dup, "Atlas aceitou estratégia inválida ou repetida");
    ok(r.mods === 4 && r.auto, "registro de módulos ou autoteste");
    ok(r.prodBloq, "produção aceitou estratégia não comprovada");
    ok(r.propOk && r.usou && r.volta, `amostra da pesquisa mudou o plano sem toque ou não voltou: ${r.propOk} ${r.usou} ${r.volta}`);
    ok(r.parou === "parado" && r.semGasto, "parar não interrompeu a investigação");
    ok(r.foco, "foco pulou para outra pergunta depois de autorizar");
  },
  "Cognitive Frontier: observatório, OMEGA-007 medido no gabarito, assinaturas, Mirror, Cerberus, quântico e Sala TJAM": async (p) => {
    await p.evaluate(() => {
      const r6 = (extra) => ({ r: Array.from({ length: 6 }, () => ({ alt: 0, conf: .7, porque: "p" })), ...extra });
      SAMPLE.json = async (pr) => {
        if (/CERBERUS · CRIAÇÃO/.test(pr)) return { alt: 0, passos: ["passo"], conf: .8 };
        if (/CERBERUS · CRÍTICA/.test(pr)) return { problemas: ["conferir a conta"], alt: 1, conf: .6 };
        if (/examinador adversário de um estudante/.test(pr)) return { sustentada: "não", premissas: ["somar denominadores"], evidencia_fraca: "x", falta: "y", melhor_objecao: "1/2+1/4=3/4", o_que_derrubaria: "z", como_conferir: "desenhe" };
        if (/PROMETHEUS\. Organize/.test(pr)) return { topicos: [{ t: "Atos administrativos", sub: ["conceito"], pre: [] }, { t: "Teoria inventada XYZW", sub: [], pre: [] }], duvidas: [] };
        if (/Você é o OMEGA/.test(pr)) return r6({ proposta: "Dar a cada agente uma matéria" });
        if (/Avalie de forma independente esta geração/.test(pr)) return { melhorias_comprovadas: [], erros: ["e"], limitacoes: ["amostra pequena"], proximas_hipoteses: ["h"], veredito: "ok" };
        return r6();
      };
      openFrontier("obs");
    });
    ok(/Centro/.test(await p.textContent(".sh-body .seg")) && (await p.$$(".cf-mod")).length >= 20, "observatório sem os módulos");
    ok(await p.evaluate(() => { const b = document.querySelector("#shb"); return b.scrollWidth <= b.clientWidth; }), "rolagem lateral no observatório");
    ok(/Planejado/.test(await p.textContent(".cf")) && /Simulação/.test(await p.textContent(".cf")), "estados honestos ausentes");
    const auto = await p.evaluate(async () => (await cfAutoteste()).filter(x => !x.ok).map(x => x.n));
    ok(auto.length === 0, "autoteste falhou: " + auto.join(", "));
    const r = await p.evaluate(async () => { const x = cfExpNovo(); x.rapido = true; const out = []; for (let i = 0; i < 7; i++) out.push((await cfCiclo(x)).ok); const Q = cfQs(x);
      const sig = await Promise.all(x.msgs.map(m => cfVerif(x, m))); const adulterada = await cfVerif(x, { ...x.msgs[0], contexto: "mexido" });
      return { out, estado: x.estado, c7: x.res.c7, esperado: Q.filter(q => q.c === 0).length, n: Q.length, sigOk: sig.every(Boolean), adulterada, prop: (M.core.propExp || []).length, hist: M.core.hist.length, uso: M.core.uso.n }; });
    ok(r.out.every(Boolean) && r.estado === "concluído", "ciclos do OMEGA-007 não concluíram: " + r.out);
    ok(r.c7 && r.c7.acC === r.esperado && r.c7.acP === r.esperado && r.n === 6, "métrica não bate com o gabarito");
    ok(r.sigOk && !r.adulterada, "assinatura das mensagens falhou ou não detectou alteração");
    ok(r.prop === 1 && r.hist === 1 && r.uso === 7 && r.c7.acV === r.esperado && r.c7.revNova && r.c7.revNova.ver === "ok", "proposta, histórico ou uso de IA não registrados");
    const lim = await p.evaluate(async () => { M.core.cfg.limiteDia = M.core.uso.n; try { await cfIA("teste", "x"); return "passou"; } catch (e) { return e.code; } });
    ok(lim === "limite", "limite diário de IA não bloqueou");
    await p.evaluate(() => { M.core.cfg.limiteDia = 24; CF_UI.tab = "omega"; cfDraw(); }); await p.waitForTimeout(150);
    ok(/Assinaturas conferidas: \d+ de \d+ mensagens íntegras/.test(await p.textContent("#cf-sigs")), "conferência de assinaturas não aparece");
    ok(/Validação estatística/.test(await p.textContent(".cf")) && /McNemar/.test(await p.textContent(".cf")) && /Motor de evolução/.test(await p.textContent(".cf")), "Validação estatística (7 estratégias, McNemar) e motor de evolução na tela");
    ok(/Revisão independente: Mirror/.test(await p.textContent(".cf")) && /Voto da maioria/.test(await p.textContent(".cf")) && /Emergentes/.test(await p.textContent(".cf")) && /Geração 1/.test(await p.textContent(".cf")), "métricas de emergência ou geração ausentes");
    await p.evaluate(() => { CF_UI.tab = "labs"; CF_UI.mtxt = "1/2 + 1/4 = 1/3"; cfDraw(); });
    await p.click('[data-cf="mirror"]'); await p.waitForTimeout(150);
    ok(/se sustenta\? não/.test(await p.textContent(".cf")), "Mirror sem resultado");
    await p.click('[data-cf="cerb"]'); await p.waitForTimeout(150);
    ok(/1\. Criação/.test(await p.textContent(".cf")) && /Verificação/.test(await p.textContent(".cf")), "Cerberus sem as 3 avaliações");
    await p.click('[data-cf="qpre"][data-v="BELL"]'); await p.waitForTimeout(80);
    const bars = await p.$$eval(".cf-qbars .cf-bar b", bs => bs.map(b => b.textContent.trim()));
    ok(bars.join() === "50%,0%,0%,50%", "Bell errado: " + bars.join());
    await p.evaluate(() => { CF_UI.tab = "tjam"; cfDraw(); }); await p.click('[data-cf="tj-criar"]'); await p.waitForTimeout(80);
    await p.click('[data-cf="tj-abrir"][data-id="tj6"]'); await p.fill("#cf-tjtxt", "Direito Administrativo: atos administrativos, conceito, requisitos e atributos. Poderes da administração.");
    await p.click('[data-cf="tj-gerar"]'); await p.waitForTimeout(150);
    const tj = await p.evaluate(() => M.core.tjam.disc[5]);
    ok(tj.arv && tj.arv.topicos[0].ok && !tj.arv.topicos[1].ok && tj.fonte.versao === 1, "árvore TJAM sem conferência com o texto");
    ok(/Conferir no edital/.test(await p.textContent(".cf")), "aviso de tópico não achado ausente");
    ok(await p.evaluate(() => !frentes().some(f => /TJAM/.test(f.titulo))), "Sala TJAM entrou nas frentes (não devia mexer na agenda)");
    await p.evaluate(() => { CF_UI.tab = "cmd"; cfDraw(); }); await p.fill("#cf-cmd", "audit system"); await p.click('[data-cf="run"]'); await p.waitForTimeout(200);
    ok(/testes passaram/.test(await p.textContent(".cf-res")), "comando AUDIT SYSTEM não rodou");
    await p.fill("#cf-cmd", "DEEP RESEARCH: leis"); await p.click('[data-cf="run"]'); await p.waitForTimeout(100);
    ok(/Ainda não implementado/.test(await p.textContent(".cf-res")), "comando não implementado fingiu resultado");
  },
  "Início carrega com o passo de hoje": async (p) => {
    await p.evaluate(() => { TAB = "hoje"; render(); });
    ok(!!(await p.$(".hero")), "tela inicial sem o destino (hero)");
    ok(!!(await p.$(".passo-big")), "sem o cartão do passo de hoje");
  },
  "Oportunidades: Gupy, distância, vencidas fora, cidade primeiro": async (p) => {
    await p.evaluate(() => { M.oport = {}; openOportunidades("perto"); }); await p.waitForTimeout(900);
    const cards = await p.$$eval(".op-card", cs => cs.map(c => c.textContent));
    ok(cards.some(t => /Recenseador do IBGE/.test(t)), "resultado do Claude ausente");
    ok(cards.some(t => /Vaga real · Gupy/.test(t)), "vaga da Gupy ausente");
    ok(!cards.some(t => /Vaga vencida/.test(t)), "vaga vencida apareceu");
    ok(cards.some(t => /de carro/.test(t)), "distância de carro ausente");
  },
  "Quero essa → frente com passo de hoje": async (p) => {
    await p.evaluate(() => { M.oport = { perto: { data: "2026-11-27", itens: [{ tipo: "seletivo", titulo: "Recenseador do IBGE", onde: "Iracema - RR", inscricao_ate: "2026-11-30", prova: "2027-01-31", url: "https://www.ibge.gov.br/x" }] } }; openOportunidades("perto"); });
    await p.click('[data-op="quero"]'); await p.waitForTimeout(400);
    for (let i = 0; i < 5; i++) { await p.click('[data-sh="next"]'); await p.waitForTimeout(120); }
    ok(await p.evaluate(() => frentes().length === 1 && frentes()[0].banca === "Cesgranrio"), "frente não criada com a banca do edital");
    ok(/Língua Portuguesa|Matemática/.test(await p.textContent(".passo-big")), "passo de hoje não aponta matéria da frente");
  },
  "Minha vida mudou: proposta, aplicar e recusar": async (p) => {
    await p.evaluate(() => { M.frentes = [{ id: "fx", titulo: "IBGE", materias: [{ n: "Matemática", questoes: 15, topicos: [] }], marcos: [], min: 40, dias: [1, 2, 3, 4, 5], criada: "2026-11-26", ok: {} }]; openVida(); });
    await p.click('[data-pick="tipo"] [data-v="emprego"]'); await p.click('[data-sh="next"]');
    await p.click('[data-pick="min"] [data-v="20"]'); await p.click('[data-sh="next"]'); await p.waitForTimeout(80);
    ok(/Manter/.test(await p.textContent(".rc")), "proposta sem o ritmo Manter");
    await p.click('[data-sh="next"]'); await p.waitForTimeout(80);
    ok(await p.evaluate(() => M.rota.marcha === "manter" && M.frentes[0].min === 20), "aplicar não mudou o ritmo e o tempo");
    await p.evaluate(() => openVida()); await p.click('[data-pick="tipo"] [data-v="pesada"]'); await p.click('[data-sh="next"]'); await p.click('[data-sh="next"]'); await p.click('[data-vd="nao"]');
    ok(await p.evaluate(() => M.rota.marcha === "manter" && M.rota.planos.some(x => x.status === "recusado")), "recusar alterou algo ou não registrou");
  },
  "Sua preparação: gabarito conferido e domínio real": async (p) => {
    await p.evaluate(() => { M.frentes = [{ id: "fx", titulo: "IBGE", banca: "Cesgranrio", materias: [{ n: "Língua Portuguesa", questoes: 15, topicos: [] }, { n: "Matemática", questoes: 15, topicos: [] }], marcos: [], min: 40, dias: [1, 2, 3, 4, 5], criada: "2026-11-26", ok: {} }]; TAB = "hoje"; render(); });
    await p.click('[data-act="pq-gerar"]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => M.prep.fx.pool.length === 5), "questão com gabarito divergente não foi descartada");
    await p.click('.prep [data-act="pq"][data-j="4"]'); await p.waitForTimeout(80);
    ok(await p.evaluate(() => M.prep.fx.resp.length === 1 && (M.erros || []).length === 1), "resposta errada não registrada na Forja");
  },
  "Sala viva: pausa bloqueia e Pergunte à turma": async (p) => {
    await p.evaluate(() => { const ks = Object.keys(SUBJ); openStudy({ dstr: iso(today()), b: null, livre: true, mat: ks[0], topic: "Equações" }); FLOW.at = FLOW.steps.indexOf("aula"); drawStudy(); });
    await p.waitForTimeout(300); await p.click('[data-act="sala"]'); await p.waitForTimeout(300);
    await p.click('[data-sl="next"]'); await p.waitForTimeout(100);
    ok(await p.isDisabled('[data-sl="next"]'), "pausa não bloqueou a próxima cena");
  },
  "Assistente: ferramenta propõe e só aplica com toque": async (p) => {
    await p.evaluate(() => { TAB = "hoje"; render(); openChat(); });
    await p.fill("#chi", "Arrumei um trabalho"); await p.press("#chi", "Enter"); await p.waitForTimeout(250);
    ok(await p.evaluate(() => (M.rota || {}).marcha !== "manter"), "mudou o ritmo antes do toque");
    await p.click('.acao [data-ac="sim"]'); await p.waitForTimeout(80);
    ok(await p.evaluate(() => M.rota.marcha === "manter"), "Aplicar não mudou o ritmo");
    /* "tenho até 21h30": o C mostra o botão, e a prévia do roteiro abre com a hora pedida; nada começa sozinho */
    await p.clock.setFixedTime(new Date(2026, 10, 27, 20, 5));
    const r = await p.evaluate(async () => { const a = []; const f = ferramentasApp(x => a.push(x)), usa = (n, x) => f.find(t => t.name === n).execute(x); await usa("montar_roteiro", { ate: "21:30" }); await usa("montar_roteiro", { minutos: 45 }); await usa("montar_roteiro", { ate: "99:99" }); await usa("abrir_tela", { tela: "bussola" }); await usa("abrir_tela", { tela: "agenda" });
      const o = { t: a.map(x => x.titulo).join("|"), antes: !!(DAYS[iso(today())] || {}).rot }; a[0].aplicar(); o.ate = FLOW.kind + FLOW.ate; o.n = FLOW.plano.s.length; o.nada = !!(DAYS[iso(today())] || {}).rot; a[3].aplicar(); o.bus = FLOW.kind; a[4].aplicar(); o.ag = PAINEL && !!document.querySelector(".ws"); PAINEL = false; return o; });
    ok(r.t === "Roteiro até 21h30|Roteiro até 20h50|Roteiro com horário para agora|Abrir a sua bússola|Abrir a agenda da semana" && r.ate === "rt-tempo21:30" && r.n >= 4 && !r.antes && !r.nada && r.bus === "bussola" && r.ag, "o assistente não abre o roteiro, a bússola ou a agenda: " + JSON.stringify(r));
  },
  "FSRS: intervalos e limite da prova": async (p) => {
    const r = await p.evaluate(() => { M.frentes = []; const a = fsrsNext(null, 3, "2026-11-27"); const b = fsrsNext(a.card, 3, a.due); M.frentes = [{ id: "fx", titulo: "X", materias: [], marcos: [{ r: "Prova", d: "2026-12-10" }], min: 40, dias: [1], criada: "2026-11-26", ok: {} }]; const c = fsrsNext({ S: 60, D: 5, last: "2026-11-20" }, 3, "2026-11-27"); return [a.ivl, b.ivl, c.ivl]; });
    ok(r[0] === 4 && r[1] === 15, "intervalos do FSRS fora do esperado: " + r);
    ok(r[2] <= 12, "FSRS agendou depois da prova");
  },
  "Jogos: conteúdo conferido, partida e erros na revisão": async (p) => {
    const r = await p.evaluate(async () => {
      const AF = [["2+2=4.", true], ["3 é par.", false], ["10/2=5.", true], ["7 é múltiplo de 2.", false], ["1 km = 1000 m.", true], ["0 é negativo.", false], ["5² = 25.", true]];
      SAMPLE = { limits: async () => ({}), json: async (pr) => {
        if (/VERDADEIRO ou FALSO/.test(pr)) return { af: AF.map(([t, v]) => ({ t, v, tema: "x", e: "y" })).concat([{ t: "Afirmação com gabarito errado.", v: true, e: "" }]) };
        if (/Julgue cada/.test(pr)) { const l = JSON.parse(pr.split("Afirmações: ")[1]); return { r: l.map(t => { const a = AF.find(x => x[0] === t); return a ? a[1] : false; }) }; }
        return {}; } };
      openJogos("relampago"); document.querySelector('[data-pick="jmat"] button').click(); document.querySelector('[data-jg="ir"]').click();
      await new Promise(r => setTimeout(r, 200));
      const n = FLOW.c.g.af.length; let i = 0;
      while (document.querySelector(".jg-af")) { const t = document.querySelector(".jg-af").textContent, v = AF.find(x => x[0] === t)[1]; document.querySelector(`[data-jg="vf"][data-v="${(i++ === 0 ? !v : v) ? 1 : 0}"]`).click(); }
      return { n, fim: /pontos/.test(document.querySelector("#shb").textContent), part: M.jogos.partidas.length, erro: (M.erros || []).some(e => e.certa === "Verdadeiro" || e.certa === "Falso") };
    });
    ok(r.n === 7, "afirmação com gabarito errado não foi descartada na conferência (" + r.n + ")");
    ok(r.fim && r.part === 1, "partida não terminou ou não foi salva");
    ok(r.erro, "erro do jogo não foi para a revisão");
  },
  "GAME: Operação Cidade, regras determinísticas e evidências": async (p) => {
    const r = await p.evaluate(async () => {
      SAMPLE = null; M.game = {}; openCidade();
      const clica = s => document.querySelector(s).click();
      clica('.btn[data-cd="comecar"]'); clica('[data-cd="e1"]');
      const rg = document.querySelector("#cd-pct"); rg.value = "15"; rg.dispatchEvent(new Event("input")); clica('[data-cd="e1p"]');
      document.querySelector("#cd-v").value = "15"; clica('[data-cd="e1v"]'); const d1 = M.game.atual.erros.slice(-1)[0];
      document.querySelector("#cd-v").value = "1.500"; clica('[data-cd="e1v"]');
      clica('[data-k="rampa"]'); clica('[data-k="guarda"]'); clica('[data-k="luz"]'); clica('[data-cd="e2"]'); const estourou = M.game.atual.fase === "e2";
      clica('[data-k="luz"]'); clica('[data-cd="e2"]');
      closeSheet(); openCidade(); const retomou = M.game.atual && M.game.atual.fase === "e3";
      document.querySelector("#cd-v3").value = "6800"; clica('[data-cd="e3"]'); const d3 = M.game.atual.erros.slice(-1)[0];
      document.querySelector("#cd-v3").value = "9200"; clica('[data-cd="e3"]');
      const s = M.game.sessoes.slice(-1)[0];
      return { d1, d3, estourou, retomou, dom: s && s.dominio, conf: s && s.confianca, forja: (M.erros || []).filter(e => /Operação Cidade/.test(e.p)).length, rev: (M.revisoes || []).some(x => /Operação Cidade/.test(x.topic)), cv: /Porcentagem/.test(cvVivoTxt()), semIA: SAMPLE === null };
    });
    ok(r.d1 === "pct_valor" && r.d3 === "inverteu", "diagnóstico do erro de porcentagem errado: " + r.d1 + "/" + r.d3);
    ok(r.estourou, "orçamento estourado foi aceito");
    ok(r.retomou, "missão não retomou na etapa certa");
    ok(r.dom === true && r.conf === "média", "regra de domínio/confiança inesperada: " + r.dom + "/" + r.conf);
    ok(r.forja === 2 && r.rev && r.cv && r.semIA, "evidências não voltaram ao app ou o jogo dependeu da IA");
  },
  "Correção pendente e sincronização visível": async (p) => {
    const r = await p.evaluate(async () => {
      let falha = true;
      SAMPLE = { limits: async () => ({}), json: async () => { if (falha) throw { code: "rate_limited" }; return { descricao: .9, nota: .9, feedback: "Bom.", lacunas: [] }; } };
      openStudy({ dstr: iso(today()), b: null, mat: Object.keys(SUBJ)[0], topic: "Frações", livre: true });
      Object.assign(FLOW.data, { conta: "Fração é parte de um todo; somo com o mesmo denominador.", quiz: { qs: [{ p: "1/2+1/2?", o: ["1", "2"], c: 0 }], aberta: { p: "Explique", criterio: "x" } }, ans: { 0: 0 }, aberta: "Porque..." });
      await gradeQuiz();
      const pend = { res: FLOW.data.result, sess: !!(M.sessao && M.sessao.data.result && M.sessao.data.result.pendente) };
      closeSheet(); const aindaSess = !!M.sessao; resumeSession();
      const voltouNoFim = FLOW.steps[FLOW.at] === "fim" && FLOW.data.result && FLOW.data.result.pendente;
      falha = false; document.querySelector('[data-act="recorrigir"]').click(); await new Promise(r => setTimeout(r, 80));
      const depois = FLOW.data.result;
      // sincronização: nuvem recusa
      let ok = false; DB = { collection: () => ({ doc: () => ({ set: () => ok ? Promise.resolve() : Promise.reject(new Error("offline")) }) }) }; UID = "u1";
      dbPut("main", { a: 1 }, 0); await new Promise(r => setTimeout(r, 60)); const aviso = !!document.getElementById("sync-st");
      ok = true; document.getElementById("sync-st").click(); await new Promise(r => setTimeout(r, 60)); const sumiu = !document.getElementById("sync-st");
      DB = null;
      return { pendente: pend.res && pend.res.pendente, semNota: pend.res && pend.res.score == null && !pend.res.pass, sess: pend.sess, aindaSess, voltouNoFim, passou: depois && depois.pass, aviso, sumiu };
    });
    ok(r.pendente && r.semNota, "falha da IA ainda gera nota ou aprovação");
    ok(r.sess && r.aindaSess && r.voltouNoFim, "correção pendente não sobreviveu a fechar e retomar");
    ok(r.passou, "Corrigir agora não corrigiu quando a IA voltou");
    ok(r.aviso && r.sumiu, "falha de sincronização silenciosa ou aviso não some ao sincronizar");
  },
  "Início com o núcleo do Caverna e certificados": async (p) => {
    const r = await p.evaluate(() => {
      M.sessao = { proj: PID(), dstr: iso(today()), k: null, mat: Object.keys(SUBJ)[0], livre: true, at: 2, ts: Date.now(), data: { topic: "Álgebra" } };
      TAB = "hoje"; PAINEL = false; render();
      const ini = { going: !!document.querySelector(".inicio .going"), ribbon: !!document.querySelector(".inicio #ribbon"), prog: (document.querySelector("#rt .rt-cab .mono") || {}).textContent || "" };
      PAINEL = true; render(); ini.faixaAgenda = !!document.querySelector(".hoje-grid #ribbon"); PAINEL = false;
      const st = dayStats(iso(today()));
      TAB = "evolucao"; EVOTAB = "metas"; render();
      const sel = document.querySelector("#ct-kaggle-sql"); sel.value = "concluído"; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ...ini, total: st.total, certs: document.querySelectorAll("[data-cert]").length, cv: /Certificado: Intro to SQL/.test(cvVivoTxt()), anb: /Produtos do mercado financeiro/.test(SUBJ.anbima.lv.join()) };
    });
    ok(r.going && !r.ribbon && r.faixaAgenda, "Início sem o estudo em andamento, ou a faixa de evolução fora da agenda da semana");
    ok(r.prog === "0 de " + r.total, "contagem do dia diferente do roteiro: " + r.prog);
    ok(r.certs === 7 && r.cv, "certificados ausentes ou não entraram no currículo vivo");
    ok(r.anb, "ANBIMA ainda com a estrutura antiga da CPA-10");
  },
  "Jornada, mapa do radar e currículo vivo": async (p) => {
    const r = await p.evaluate(() => {
      M.profile.local = { cidade: "Iracema", uf: "RR" }; M.geo = { "iracema|RR": [-61.05, 2.18], "boa vista|RR": [-60.67, 2.82] };
      M.oport = { perto: { data: "2026-11-27", itens: [{ tipo: "vaga", titulo: "Assistente", onde: "Boa Vista - RR", inscricao_ate: "2026-12-15" }, { tipo: "seletivo", titulo: "IBGE", onde: "Iracema - RR", inscricao_ate: "2026-11-30" }] } };
      const a = alvoPrep(), st = prepSt(a), m = a.mats[0].n; for (let i = 0; i < 12; i++) st.resp.push({ id: "t" + i, mat: m, ok: i % 6 !== 0, d: "2026-11-26" });
      M.candidaturas = [{ key: "g1", titulo: "Assistente", status: "enviada" }]; TAB = "hoje"; render();
      const jorn = document.querySelector(".estrada-h [aria-current=step]");
      openOportunidades("perto"); const mapa = document.querySelector("#shb .rmapa svg");
      closeSheet(); openConquistas(); const cv = document.querySelector(".cvv");
      return { jorn: jorn && jorn.textContent, mapa: mapa && mapa.getAttribute("aria-label"), pins: mapa ? mapa.querySelectorAll(".pin").length : 0, cv: cv && cv.textContent, txt: cvVivoTxt() };
    });
    ok(r.jorn === "Conquistar", "jornada não marcou Conquistar depois da candidatura enviada: " + r.jorn);
    ok(r.pins === 2 && /2 oportunidades em 2 cidades/.test(r.mapa || ""), "mapa do radar sem os pinos certos: " + r.mapa);
    ok(/83% de acerto/.test(r.txt) && /1 candidatura enviada/.test(r.txt), "currículo vivo sem os fatos do treino: " + r.txt);
  },
  "IBGE: frente, questões do guia, prioridade na agenda e metas": async (p) => {
    const r = await p.evaluate(() => {
      const antes = metas().some(g => g.frente); window.__SEM_SEMENTE = false; const sem = semearIBGE(), de_novo = semearIBGE();
      const f = frentes().find(x => x.id === "ibge2027"), seg = blocksOf(new Date(2026, 10, 30)), dom = blocksOf(new Date(2026, 10, 29)), depois = blocksOf(new Date(2027, 1, 1));
      const ibge = seg.find(b => b.foco); openBlock("2026-11-30", bkey(ibge));
      return { antes, sem, de_novo, f: !!f, pool: M.prep.ibge2027.pool.length, seg: ibge.l, c: ibge.c, kind: kindOf(ibge), mats: matsOfBlock(ibge).length,
        fe: seg.some(b => /Bíblia/.test(b.l)) && seg.some(b => /Oração/.test(b.l)), sexta: blocksOf(new Date(2026, 11, 4)).filter(b => b.foco).length === 2 && blocksOf(new Date(2026, 11, 4)).some(b => /Oração/.test(b.l)), sab: blocksOf(new Date(2026, 11, 5)).some(b => b.foco && /Portuguesa/.test(b.l)), semana: [0, 1, 2, 3, 4, 5, 6].reduce((n, i) => n + blocksOf(new Date(2026, 10, 29 + i)).filter(b => b.foco && b.fm).length, 0),
        dom: dom.some(b => b.foco && /opcional/.test(b.l)), depois: depois.some(b => b.foco), kindF: FLOW.kind, idF: FLOW.id, bF: !!FLOW.b,
        top: topGoal().g.id, ativa: frenteAtiva().id };
    });
    ok(!r.antes, "metas do IBGE apareceram sem a frente");
    ok(r.sem && !r.de_novo && r.f && r.pool === 24, "semente do IBGE errada (repetiu ou sem as 24 questões)");
    ok(/IBGE: Conhecimentos Técnicos/.test(r.seg) && r.c === "op" && r.kind === "estudo" && r.mats === 0, "bloco de segunda não virou IBGE");
    ok(r.fe && r.sexta && r.sab && r.dom && !r.depois, "agenda mexeu em fé, não pôs IBGE na sexta e no sábado, ou não voltou depois da prova");
    ok(r.semana === 11, "a semana deveria ter 11 blocos de IBGE (de segunda a sábado): " + r.semana);
    ok(r.kindF === "licao" && r.idF === "t01" && r.bF, "bloco IBGE não abriu a primeira aula de Técnicos do curso: " + r.kindF + " / " + r.idF);
    ok(r.top === "ibge-insc" && r.ativa === "ibge2027", "missão não prioriza a inscrição do IBGE: " + r.top);
    const m = await p.evaluate(() => { closeSheet(); const f = frentes()[0]; f.ok[0] = true; return Math.round(goalProgress(GOALS.find(g => g.id === "ibge-insc")) * 100); });
    ok(m === 100, "marcar a inscrição na frente não concluiu a meta");
  },
  "Sem Serasa: metas, alvo e vagas": async (p) => {
    const r = await p.evaluate(() => { semearSerasa(); TAB = "hoje"; PAINEL = true; render(); const t1 = document.body.textContent; TAB = "evolucao"; EVOTAB = "metas"; render();
      return { metas: metas().map(g => g.id), alvo: (M.vagas || []).some(v => v.alvo), txt: t1 + document.body.textContent }; });
    ok(!r.metas.includes("testes") && !r.metas.includes("inscricao"), "metas da Serasa continuam");
    ok(!r.alvo && !/Serasa Experian/.test(r.txt), "Serasa ainda aparece como alvo na tela");
  },
  "UX: matéria fixa na frente, treino recolhido e último dia da missão": async (p) => {
    const r = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); M.frentes.push({ id: "fx9", titulo: "Agente Municipal", materias: [{ n: "Legislação", questoes: 10, topicos: ["Lei Orgânica"] }], dias: [0, 1, 2, 3, 4, 5, 6], min: 40, marcos: [], ok: {} }); estudarFrente("fx9");
      const sh = document.querySelector("#shb"); const out = { picker: !!sh.querySelector('[data-pick="mat"]'), chip: /Legislação\s*do seu plano · Agente Municipal/.test(sh.textContent), larg: document.documentElement.scrollWidth <= innerWidth && SH.scrollWidth <= SH.clientWidth, apostila: !!sh.querySelector('[data-pick="fonte"] [data-v="Apostila"]'), plano: /já veio do seu plano/.test(sh.textContent) };
      closeSheet(); TAB = "hoje"; PAINEL = false; render(); out.recolhido = !document.querySelector(".prep .pp-p") && !!document.querySelector('[data-act="pq-abrir"]'); return out; });
    ok(!r.picker && r.chip && r.larg && r.apostila && r.plano, "estudo da frente ainda mostra a lista de matérias do Caverna: " + JSON.stringify(r));
    ok(r.recolhido, "a questão do treino abre sozinha no Início");
    const mp = await p.evaluate(() => { const d = document.querySelector("#mais-pl"), o = { fechado: !d.open, dentro: [".missao", ".prep", '[aria-label="Seu caminho no IBGE"]', ".pc-row"].every(s => d.contains(document.querySelector(s))) }; d.querySelector("summary").click(); return o; }); await p.waitForTimeout(80);
    ok(mp.fechado && mp.dentro && await p.evaluate(() => { render(); return M.maisPlano === true && document.querySelector("#mais-pl").open; }), "Mais do seu plano não guarda os cartões antigos ou não lembra que ficou aberto: " + JSON.stringify(mp));
    await p.evaluate(() => { document.querySelector("#mais-pl summary").click(); }); await p.waitForTimeout(80); ok(await p.evaluate(() => { render(); return !M.maisPlano && !document.querySelector("#mais-pl").open; }), "Mais do seu plano não lembra que ficou fechado");
    await abrirMais(p); await p.click('[data-act="pq-abrir"]');
    ok(!!(await p.$(".prep .pp-p")), "Responder 1 questão não abriu a questão");
    await p.evaluate(() => { TAB = "estudar"; render(); }); await p.click('[data-k="curso"]'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => FLOW && FLOW.kind === "trilha"), "Curso da prova na Sala viva não abriu o curso");
    await p.click('[data-tr="treino"]'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => TAB === "hoje" && !!document.querySelector(".prep .pp-p") && document.querySelector(".prep .pp-p").getBoundingClientRect().height > 0), "Treino de questões do curso não levou à questão");
    await p.clock.setFixedTime(new Date(2026, 10, 30, 9, 0)); await p.evaluate(() => render());
    const m = await p.textContent(".missao .mh");
    ok(/Último dia: hoje/.test(m) && !(await p.$(".missao .gbar")), "missão no dia do prazo não diz Hoje: " + m);
  },
  "IBGE: prova real de 2010 com gabarito oficial, Forja e links novos": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const f = frentes()[0]; f.guia = f.guia.slice(0, 4); atualizarIBGE(); TAB = "hoje"; PAINEL = false; render(); });
    ok(await p.evaluate(() => frentes()[0].guia.some(g => /kXUThPtMCQA/.test(g[1])) && frentes()[0].guia.some(g => /cesgranrio/.test(g[1]))), "links novos (vídeos e Cesgranrio) não chegaram à frente salva");
    await abrirMais(p); await p.evaluate(() => { const d = document.querySelector('.prep [data-act="provas-lista"]').closest("details"); if (d) d.open = true; }); await p.click('.prep [data-act="provas-lista"]'); await p.waitForTimeout(80); await p.click('[data-pl="ibge2010"]'); await p.waitForTimeout(100);
    ok((await p.$$('[data-pq="21"]')).length === 0 && (await p.$$('[data-pq]')).length === 39 * 4, "cartão-resposta com número errado de questões (sem Gerais e sem a anulada)");
    await p.click('[data-pq="1"][data-j="1"]'); await p.click('[data-pq="11"][data-j="3"]'); await p.click('[data-pq="12"][data-j="1"]'); await p.click('[data-pq="32"][data-j="2"]'); await p.click('[data-pq="33"][data-j="0"]');
    ok(/5 de 39/.test(await p.textContent("#shb")), "contagem de marcadas errada (a anulada não entra)");
    const rol = await p.evaluate(() => { const sb = document.querySelector("#shb"); sb.scrollTop = 900; const y = sb.scrollTop; document.querySelector('[data-pq="40"][data-j="0"]').click(); return Math.abs(document.querySelector("#shb").scrollTop - y) < 5 && y > 0; });
    ok(rol, "marcar uma letra jogou a tela para o topo");
    await p.click('[data-pq="40"][data-j="0"]');
    await p.click('[data-sh="next"]'); await p.waitForTimeout(100);
    const r = await p.evaluate(() => ({ txt: document.querySelector("#shb").textContent, erros: M.erros.filter(e => e.id.startsWith("eibge2010-")).map(e => e.id), resp: M.prep.ibge2027.resp.filter(x => x.id.startsWith("ibge2010-")).length }));
    ok(/Questão 12/.test(r.txt) && /certa é A/.test(r.txt) && /Questão 33/.test(r.txt) && !/Questão 11 ·/.test(r.txt), "correção pelo gabarito oficial errada: " + r.txt.slice(0, 200));
    ok(r.erros.length === 2 && r.resp === 5, "erros não foram para a Forja ou respostas não entraram no treino: " + JSON.stringify(r));
    await p.click('[data-pr="refazer"]'); ok(await p.evaluate(() => Object.keys(M.provaReal.ibge2010.resp).length === 5), "Refazer do zero apagou sem confirmar");
    await p.click('[data-pr="refazer"]'); await p.click('[data-pq="12"][data-j="1"]'); await p.click('[data-sh="next"]');
    ok(await p.evaluate(() => M.erros.filter(e => e.id.startsWith("eibge2010-")).length === 1 && M.prep.ibge2027.resp.filter(x => x.id.startsWith("ibge2010-")).length === 1), "refazer a prova duplicou erros ou respostas");
  },
  "Provas do IBFC 2026, frases da apostila e textos de interpretação": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; render(); });
    await abrirMais(p); await p.evaluate(() => { const d = document.querySelector('.prep [data-act="provas-lista"]').closest("details"); if (d) d.open = true; }); await p.click('.prep [data-act="provas-lista"]'); await p.waitForTimeout(80);
    ok((await p.$$("[data-pl]")).length === 5 && await p.evaluate(() => [...document.querySelectorAll("[data-pl]")].map(b => b.dataset.pl).slice(0, 3).join() === "ibge2010,ibge2006,ibge2009"), "a lista não mostra as 5 provas com as de Recenseador primeiro");
    ok(await p.evaluate(() => PROVAS_REAIS.ibge2006.gab.slice(30) === "BCCBCABEEEDAADEEABCD" && PROVAS_REAIS.ibge2009.gab.slice(30) === "DBACBAEEACBEACBEDDCA" && PROVAS_REAIS.ibge2006.gab[0] === "A" && PROVAS_REAIS.ibge2009.gab[9] === "D"), "gabarito oficial de 2006 ou 2009 fora do lugar");
    await p.click('[data-pl="ibfc2026acs"]'); await p.waitForTimeout(80);
    const a = await p.evaluate(() => ({ n: document.querySelectorAll("[data-pq]").length, so27: !!document.querySelector('[data-pr="so27"]'), pdf: !!document.querySelector('a[href*="163263"]'), anul: (document.querySelector("#shb").textContent.match(/Anulada/g) || []).length }));
    ok(a.n === 12 * 5 && !a.so27 && a.pdf && a.anul === 3, "cartão do IBFC ACS errado (12 questões válidas, 5 letras, 3 anuladas, PDF): " + JSON.stringify(a));
    for (const [n, j] of [[46, 1], [47, 4], [48, 3], [49, 2], [51, 4], [52, 0]]) await p.click(`[data-pq="${n}"][data-j="${j}"]`);
    await p.click('[data-sh="next"]'); await p.waitForTimeout(80);
    const b = await p.evaluate(() => ({ txt: document.querySelector("#shb").textContent, erros: M.erros.filter(e => e.id.startsWith("eibfc2026acs-")).map(e => e.id), resp: M.prep.ibge2027.resp.filter(x => x.id.startsWith("ibfc2026acs-")).length }));
    ok(/83%/.test(b.txt) && /dos 30 pontos/.test(b.txt) && b.erros.join() === "eibfc2026acs-52" && b.resp === 6, "correção do IBFC errada: " + JSON.stringify({ ...b, txt: b.txt.slice(0, 160) }));
    const g = await p.evaluate(() => { const L = "ABCDE", pr = PROVAS_REAIS.ibfc2026acr; return pr.gab.slice(40) === "BABDCCBCBACA*DEACDEA" && PROVAS_REAIS.ibfc2026acs.gab.slice(45) === "BEDC*EB*DEBD*BA"; });
    ok(g, "gabarito oficial do IBFC fora do lugar");
    const c = await p.evaluate(() => { closeSheet(); openFrases(); const c0 = FLOW.fila[0], n = FLOW.fila.length; return { n, id: c0.id, tem: !!document.querySelector(".fr-lac"), ops: document.querySelectorAll("[data-fo]").length }; });
    ok(c.n === 10 && c.tem && c.ops === 5, "treino de frases não abriu com 10 cartões e 5 opções: " + JSON.stringify(c));
    const d = await p.evaluate(async () => { const espera = () => new Promise(r => setTimeout(r, 150)); const c0 = FLOW.fila[0], bs = [...document.querySelectorAll("[data-fo]")], certo = bs.find(b => b.textContent.includes(c0.r) && b.textContent.replace(/^[A-E✓]/, "").trim() === c0.r); certo.click(); await espera();
      const ok1 = /Certo/.test(document.querySelector("#fr-fb").textContent); FLOW.next(); const c1 = FLOW.fila[1]; const errado = [...document.querySelectorAll("[data-fo]")].find(b => b.textContent.replace(/^[A-E✓]/, "").trim() !== c1.r); errado.click(); await espera();
      const fb = document.querySelector("#fr-fb").textContent; return { ok1, fb, s0: M.frases[c0.id], s1: M.frases[c1.id], forja: M.erros.some(e => e.id === "efr-" + c1.id), resp: M.prep.ibge2027.resp.filter(r => r.id.startsWith("fr-")).length, apt: respLicoes()[c0.aula] }; });
    ok(d.ok1 && /A apostila diz/.test(d.fb) && d.s0.cx === 1 && d.s0.prox === "2026-11-28" && d.s1.cx === 0 && d.forja && d.resp === 2 && d.apt && d.apt.length >= 1, "frases: acerto, erro, Forja ou revisão errados: " + JSON.stringify(d));
    const e = await p.evaluate(() => { closeSheet(); openLicao("p13"); const t1 = /Água guardada/.test(document.querySelector("#shb").textContent); FLOW.next(); const t2 = !!document.querySelector(".tr-texto:not([open])") && /cisterna de placas/.test(document.querySelector("#shb").textContent);
      return { t1, t2, foraSim: !bancoIBGE().some(b => b.key.startsWith("L:p13:")), dec: licao("t05").blocos.some(b => /6\.040/.test(b.t)), t12: !/a resposta era ACR/.test(JSON.stringify(licao("t12"))) }; });
    ok(e.t1 && e.t2 && e.foraSim && e.dec && e.t12, "textos de interpretação, Decreto 6.040 ou correção da t12: " + JSON.stringify(e));
  },
  "Prova real de 2006 dentro do app: enunciado, alternativas, correção e Forja com explicação": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); openProvaReal("ibge2006"); });
    const a = await p.evaluate(() => ({ txt: document.querySelector("#shb").textContent, ops: document.querySelectorAll('[data-pq="1"]').length, textos: document.querySelectorAll(".tr-texto").length, gerais: document.querySelectorAll('[data-pq="21"]').length }));
    ok(/A importância do censo/.test(a.txt) && /reclamar melhores condições de vida/.test(a.txt) && a.ops === 5 && a.textos === 2 && a.gerais === 0, "a prova de 2006 não mostrou textos, enunciados e alternativas: " + JSON.stringify({ ...a, txt: a.txt.slice(0, 80) }));
    await p.click('[data-pq="1"][data-j="0"]'); await p.click('[data-pq="3"][data-j="0"]'); await p.click('[data-pq="49"][data-j="2"]');
    const b = await p.evaluate(() => ({ cont: document.querySelector("#pr-cont").textContent, sel: document.querySelector('[data-pq="3"][data-j="0"]').getAttribute("aria-pressed") }));
    ok(/3 de 40 respondidas/.test(b.cont) && b.sel === "true", "marcar a alternativa não atualizou a tela: " + JSON.stringify(b));
    await p.click('[data-sh="next"]'); await p.waitForTimeout(100);
    const c = await p.evaluate(() => ({ txt: document.querySelector("#shb").textContent, f: M.erros.find(e => e.id === "eibge2006-3") }));
    ok(/Propício é favorável/.test(c.txt) && c.f && c.f.certa === "inadequados." && c.f.minha === "adequados." && /Propício/.test(c.f.e), "a correção não trouxe a explicação ou a Forja ficou sem as alternativas: " + JSON.stringify(c.f));
  },
  "Provas reais 2009, 2010 e IBFC em modo quiz, com texto protegido no PDF": async (p) => {
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const r = {};
      for (const id of ["ibge2009", "ibge2010", "ibfc2026acs", "ibfc2026acr"]) { closeSheet(); openProvaReal(id); r[id] = { qs: document.querySelectorAll("#shb .tr-q").length, pdf: !!document.querySelector('#shb a[href*="#page=3"]'), anul: (document.querySelector("#shb").textContent.match(/Anulada/g) || []).length }; }
      return r; });
    ok(a.ibge2009.qs === 40 && a.ibge2009.pdf && a.ibge2010.qs === 39 && a.ibge2010.pdf && a.ibge2010.anul === 1 && a.ibfc2026acs.qs === 12 && a.ibfc2026acs.anul === 3 && a.ibfc2026acr.qs === 19 && a.ibfc2026acr.anul === 1, "provas em modo quiz incompletas: " + JSON.stringify(a));
    const b = await p.evaluate(() => { const r = {}; for (const id of ["ibge2006", "ibge2009", "ibge2010", "ibfc2026acs", "ibfc2026acr"]) { const pr = PROVAS_REAIS[id]; r[id] = Object.entries(pr.qs).every(([n, q]) => "ABCDE"[q.c] === pr.gab[+n - 1] && q.o.length === pr.alts && q.e); } return r; });
    ok(Object.values(b).every(Boolean), "gabarito das questões no app diverge do oficial: " + JSON.stringify(b));
  },
  "Início do IBGE: passo de hoje é a próxima aula, caminho em 3 etapas e provas só na etapa 3": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); TAB = "hoje"; PAINEL = false; render(); });
    const u = await p.evaluate(() => { const b = document.querySelector(".pb-go"); return { act: b.dataset.act, t: document.querySelector(".passo-big").textContent }; });
    ok(u.act === "frente" && /Fazer a inscrição/.test(u.t) && /Urgente/.test(u.t), "prazo de inscrição perto não virou o passo de hoje: " + JSON.stringify({ ...u, t: u.t.slice(0, 80) }));
    await p.evaluate(() => { frenteIBGE().ok = { 0: true, 1: true }; saveMain(); rtItens = () => []; render(); });
    const a = await p.evaluate(() => { const b = document.querySelector(".pb-go"); return { act: b.dataset.act, id: b.dataset.id, txt: b.textContent, cam: !!document.querySelector('[aria-label="Seu caminho no IBGE"] [aria-current="step"]'), etapa: document.querySelector('[aria-label="Seu caminho no IBGE"] .tag').textContent, provasFechadas: !document.querySelector('.prep [data-act="provas-lista"]').closest("details").open, nota: /Se a prova fosse hoje/.test(document.querySelector(".prep").textContent), mapas: document.querySelectorAll(".caminho, .estrada-h").length, partida: !!document.querySelector('.pc[data-act="partida"]') }; });
    ok(a.act === "licao" && /^[tmp]\d\d$/.test(a.id) && /primeira aula/.test(a.txt) && a.cam && /etapa 1 de 3/.test(a.etapa) && a.provasFechadas && !a.nota && !a.partida && a.mapas === 0, "início do IBGE ainda confuso: " + JSON.stringify(a));
    await p.click(".pb-go"); await p.waitForTimeout(100);
    ok(await p.evaluate(() => FLOW && FLOW.kind === "licao" && FLOW.tela === "aula"), "o botão do passo não abriu a aula");
  },
  "Tutor da aula: bolinha abre meia tela, responde com a fonte e não inventa link": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); window.__pr = "";
      SAMPLE = { limits: async () => ({}), json: async (pr) => { window.__pr = pr; return { resposta: "Forma jurídica é quem é o dono: uma pessoa, vários produtores ou uma empresa.", fonte: "apostila", paginas: [55, 99], links: ["https://inventado.example/x"] }; } };
      openLicao("t01"); });
    await p.click('[data-tt="abrir"]'); await p.fill("#tt-q", "O que é forma jurídica?"); await p.click('#tt-form button[type="submit"]'); await p.waitForTimeout(150);
    const a = await p.evaluate(() => ({ txt: document.querySelector(".tutor").textContent, pr: window.__pr, links: document.querySelectorAll(".tt-link").length, alto: document.querySelector(".tutor").getBoundingClientRect().height / innerHeight }));
    ok(/Forma jurídica é quem é o dono/.test(a.txt) && /Da apostila oficial, p\. 55/.test(a.txt) && !/99/.test(a.txt.split("Da apostila")[1] || "") && a.links === 0, "resposta do tutor sem fonte ou com link inventado: " + a.txt.slice(0, 200));
    ok(/NUNCA invente/.test(a.pr) && /\[p\. 55\]/.test(a.pr) && /PERGUNTA DO ALUNO/.test(a.pr) && a.alto < 0.7, "o tutor não mandou a apostila e as regras ou ocupa a tela toda");
    const b = await p.evaluate(async () => { SAMPLE = null; const T = FLOW.tutor; await tutorPerguntar(T, licao("t01"), "horta de quintal conta como estabelecimento", () => {}); return T.msgs.slice(-1)[0]; });
    ok(/não está ligado/.test(b.t) && /Apostila oficial, p\./.test(b.fonte), "sem IA, o tutor não mostrou o trecho da apostila: " + JSON.stringify(b).slice(0, 200));
    const c = await p.evaluate(() => { const esc = new KeyboardEvent("keydown", { key: "Escape", bubbles: true }); document.querySelector("#tt-q").dispatchEvent(esc); const aulaAberta = !SH.hidden && FLOW && FLOW.kind === "licao", tutorFechado = !document.querySelector(".tutor"); FLOW.next(); return { aulaAberta, tutorFechado, noTeste: !!document.querySelector(".tutor-fab, .tutor") }; });
    ok(c.aulaAberta && c.tutorFechado && !c.noTeste, "Esc fechou a aula ou o tutor apareceu no teste: " + JSON.stringify(c));
  },
  "Tutor mostra o trecho da apostila e confere se ele existe": async (p) => {
    const r = await p.evaluate(async () => { window.__SEM_SEMENTE = false; semearIBGE(); openLicao("t01"); const T = FLOW.tutor || (FLOW.tutor = { aberto: true, msgs: [], busy: null });
      SAMPLE = { limits: async () => ({}), json: async () => ({ resposta: "Deve procurar o ACS.", fonte: "apostila", paginas: [18], trecho: "É ao ACS que o Recenseador deve se reportar sempre que encontrar alguma dificuldade ou dúvida.", links: [] }) };
      await tutorPerguntar(T, licao("t01"), "quem eu procuro?", () => {}); const a = T.msgs.slice(-1)[0];
      SAMPLE = { limits: async () => ({}), json: async () => ({ resposta: "Inventado.", fonte: "apostila", paginas: [18], trecho: "O recenseador pode mudar o perímetro do setor quando achar melhor para a coleta.", links: [] }) };
      await tutorPerguntar(T, licao("t01"), "posso mudar o setor?", () => {}); const b = T.msgs.slice(-1)[0];
      T.aberto = true; const html = tutorPainel(T); return { a: a.prova, af: a.fonte, b: b.prova, html: /trecho conferido na apostila, p\. 18/.test(html) && /não conferido/.test(html) }; });
    ok(r.a && r.a.ok && r.a.p === 18 && /p\. 18/.test(r.af) && r.b && !r.b.ok && r.html, "o tutor não conferiu o trecho da apostila: " + JSON.stringify(r).slice(0, 300));
  },
  "Tutor menor, com Ampliar, microfone e conferência por palavras": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); class SRfake { constructor() { window.__sr = this; } start() { setTimeout(() => this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "o que é forma jurídica" }], { isFinal: true })] }), 20); setTimeout(() => this.onend(), 60); } stop() { this.onend && this.onend(); } }
      window.webkitSpeechRecognition = SRfake; window.SpeechRecognition = SRfake; DICT = null; openLicao("t01"); });
    await p.click('[data-tt="abrir"]');
    const a = await p.evaluate(() => ({ h: document.querySelector(".tutor").getBoundingClientRect().height / innerHeight, mic: !!document.querySelector('[data-tt="mic"]') }));
    await p.click('[data-tt="mic"]'); await p.waitForTimeout(150);
    const b = await p.evaluate(() => ({ q: document.querySelector("#tt-q").value, on: document.querySelector('[data-tt="mic"]').getAttribute("aria-pressed") }));
    await p.click('[data-tt="tamanho"]'); const c = await p.evaluate(() => document.querySelector(".tutor").getBoundingClientRect().height / innerHeight);
    ok(a.h < 0.5 && a.mic && b.q === "o que é forma jurídica" && b.on === "false" && c > 0.7, "tutor grande demais, sem microfone ou sem Ampliar: " + JSON.stringify({ a, b, c }));
    const d = await p.evaluate(async () => { const T = FLOW.tutor; SAMPLE = { limits: async () => ({}), json: async () => ({ resposta: "Hortos e hotéis-fazenda não entram.", fonte: "apostila", paginas: [55], trecho: "Alguns locais são excluídos automaticamente, independentemente do que cultivam: hortos, postos zootécnicos e estações experimentais; hotéis-fazenda e locais de lazer; conventos e igrejas; hospitais, asilos e orfanatos; escolas profissionalizantes e patronatos; prisões e reformatórios.", links: [] }) };
      await tutorPerguntar(T, licao("t01"), "o que é excluído?", () => {}); return T.msgs.slice(-1)[0].prova; });
    ok(d && d.ok && d.aprox && d.p === 55, "conteúdo reorganizado da apostila não foi conferido: " + JSON.stringify(d));
    const e = await p.evaluate(async () => { const T = FLOW.tutor; let pr = ""; SAMPLE = { limits: async () => ({}), json: async (x) => { pr = x; return { entendi: "Você quer saber a diferença entre lavoura e floresta.", explicacao: ["Lavoura: planta para colher grão ou fruta.", "Floresta: árvore para madeira."], lembrar: "fruto = lavoura; madeira = florestal.", fonte: "aula", paginas: [], trecho: "" }; } };
      await tutorPerguntar(T, licao("t01"), "não entendi, explica de outro jeito", () => {}); T.aberto = true; const box = document.createElement("div"); box.innerHTML = tutorPainel(T); return { pr, ps: box.querySelectorAll(".tt-ele")[box.querySelectorAll(".tt-ele").length - 1].querySelectorAll("p").length, t: T.msgs.slice(-1)[0].t }; });
    ok(/NUNCA repita/.test(e.pr) && /"entendi"/.test(e.pr) && /NÃO recuse/.test(e.pr) && /pela definição/.test(e.pr) && /ANTES DE RESPONDER/.test(e.pr) && e.ps >= 4 && /^Você quer saber/.test(e.t) && /Para lembrar:/.test(e.t), "o tutor não explica como professor ou não separa a resposta em linhas: " + JSON.stringify({ ps: e.ps }));
  },
  "Hoje: Continuar estudando sem bloqueio, tempo 2/10/30, motivo e caminho clicável": async (p) => {
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); frenteIBGE().ok = { 0: true, 1: true }; saveMain();
      openLicao("t01"); FLOW.tela = "teste"; licao("t01").qs.forEach((q, i) => FLOW.resp[i] = q.c); FLOW.next(); closeSheet(); TAB = "hoje"; PAINEL = false; rtItens = () => []; render();
      const t = document.querySelector(".passo-big").textContent; return { t, act: document.querySelector(".pb-go").dataset.act, por: !!document.querySelector(".pb-pq"), hero: document.querySelector(".hero-txt p").textContent, cam: [...document.querySelectorAll(".cam3 [data-act]")].map(b => b.dataset.act) }; });
    ok(!/Próximo passo: amanhã|Passo de hoje feito/.test(a.t) && /Continuar estudando/.test(a.t) && /Meta mínima de hoje cumprida/.test(a.t) && a.act === "licao" && a.por, "depois da aula do dia o app bloqueou ou não ofereceu a próxima: " + a.t.slice(0, 160));
    ok(/65 dias para a prova/.test(a.hero) && /próximo marco: simulado completo 1 em 44 dias/.test(a.hero), "hero com dias confusos: " + a.hero);
    ok(a.cam.join(",") === "curso,treinar,provas-lista", "etapas do caminho não são clicáveis: " + a.cam.join(","));
    await p.click('[data-act="tempo"][data-v="2"]');
    const b = await p.evaluate(() => ({ rec: document.querySelector(".passo-big").dataset.rec, tempo: M.tempoDisp, min: +document.querySelector(".pb-min").textContent }));
    ok(b.rec === "frases" && b.tempo === 2 && b.min <= 3, "com 2 minutos a sugestão não coube no tempo: " + JSON.stringify(b));
    await p.click('[data-act="tempo"][data-v="10"]');
    const c = await p.evaluate(() => ({ rec: document.querySelector(".passo-big").dataset.rec, k: (document.querySelector('[data-act="rota-outra"]') || {}).dataset }));
    ok(c.rec === "jogo", "com 10 minutos e erros na Forja, a sugestão não foi o jogo de recuperação: " + JSON.stringify(c));
    const antes = await p.evaluate(() => document.querySelector(".pb-t").textContent); await p.click('[data-act="rota-outra"]');
    const depois = await p.evaluate(() => ({ t: document.querySelector(".pb-t").textContent, log: JSON.parse(localStorage.getItem("yaad1:rotaLog") || "[]").slice(-1)[0], nuvem: !!M.rotaLog }));
    ok(depois.t !== antes && depois.log && depois.log.ev === "outra" && !depois.nuvem, "Outra sugestão não trocou a atividade ou não registrou: " + JSON.stringify(depois));
    await p.click('[data-act="tempo"][data-v="30"]');
    const d = await p.evaluate(() => { const L = licao(document.querySelector(".pb-go").dataset.id); return L && L.disc; });
    ok(d === "mat" || d === "por", "com 30 minutos, matéria sem nenhuma resposta não ganhou prioridade: " + d);
  },
  "Jogo bate e volta escreve no histórico: termômetro, Forja e recuperação": async (p) => {
    const z = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); frenteIBGE().ok = { 0: true, 1: true }; return { t2: proximaAcao({ min: 2 })[0].tipo, t10: proximaAcao({ min: 10 })[0].tipo, n10: proximaAcao({ min: 10 }).length }; });
    ok(z.t2 === "frases" && z.t10 === "jogo" && z.n10 >= 2, "sem nada estudado, 2 e 10 minutos sugerem a mesma coisa: " + JSON.stringify(z));
    const r = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); SAMPLE = null; openJogo("m01a"); const T = FLOW.tutor, J = T.jogo;
      const q0 = J.fila[0]; jogoResponder(T, (q0.c + 1) % q0.o.length); const st = prepSt({ id: frenteIBGE().id });
      const rid = q0.src === "f" ? `fr-m01a-${q0.fid}` : `jg-m01a-${q0.i}`, eid = q0.src === "f" ? `efr-${q0.fid}` : `ejg-m01a-${q0.i}`;
      const errou = { resp: st.resp.some(x => x.id === rid && !x.ok), erro: (M.erros || []).some(e => e.id === eid && !e.ok), cont: (respLicoes().m01a || []).length };
      T.jogo = { fila: [q0], i: 0, ac: 0, L: "m01a" }; T.msgs.push({ t: "x", jogo: { ops: q0.o, n: 0, c: q0.c } }); jogoResponder(T, q0.c);
      return { errou, recuperou: (M.erros || []).some(e => e.id === eid && e.ok), mat: respPorDisc().mat }; });
    ok(r.errou.resp && r.errou.erro && r.errou.cont >= 1, "o erro no jogo não entrou no histórico nem na Forja: " + JSON.stringify(r.errou));
    ok(r.recuperou && r.mat >= 1, "acertar no jogo não recuperou o erro ou não contou para Matemática: " + JSON.stringify(r));
  },
  "Sala viva com o quadro em primeiro, Duas Faixas nas Metas e assistente C contextual": async (p) => {
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); frenteIBGE().ok = { 0: true, 1: true }; TAB = "estudar"; render();
      const v = document.querySelector("#app .view"), secs = [...v.children].map(x => x.getAttribute("aria-label") || x.className);
      return { pos: secs.indexOf("Quadro para resolver questões"), hall: secs.findIndex(x => /hall/.test(x) || x === "Sala viva"), jogo: !!document.querySelector('.jg-menu [data-act="treinar"]'), faixa: /Outras matérias \(futuro\)/.test(v.textContent), mats: document.querySelectorAll('.fan [data-act="materia"]').length }; });
    ok(a.pos >= 0 && (a.hall < 0 || a.pos < a.hall) && a.jogo && a.faixa && a.mats > 0, "Sala viva sem estudo em primeiro ou sem as matérias da faixa futuro: " + JSON.stringify(a));
    const m = await p.evaluate(() => { TAB = "evolucao"; EVOTAB = "metas"; render(); const t = document.querySelector("#app").textContent; return { f1: /Faixa 1 · Agora/.test(t), f2: /Faixa 2 · Futuro/.test(t), carreira: /Carreira em dados e crédito/.test(t), ibge: /Recenseador IBGE 2027/.test(t), ordem: t.indexOf("Faixa 1") < t.indexOf("Carreira em dados") }; });
    ok(Object.values(m).every(Boolean), "Metas sem as Duas Faixas ou perdeu a carreira em dados: " + JSON.stringify(m));
    const c = await p.evaluate(() => { const b = document.querySelector("#cbtn"), r = b.getBoundingClientRect(); const naBarra = !!document.querySelector(".tabbar #cbtn"); openFrases(); const esc = b.hidden; closeSheet(); const q = b.getBoundingClientRect(), m = document.querySelector(".tabbar").getBoundingClientRect(); return { naBarra, w: r.width, esc, volta: !b.hidden, vao: Math.round(q.left - m.right), sai: Math.round(innerWidth - q.right), alt: Math.round(Math.abs((q.top + q.bottom) / 2 - (m.top + m.bottom) / 2)) }; });
    ok(!c.naBarra && c.w <= 56 && c.w >= 44 && c.esc && c.volta, "botão C ainda no centro da barra, grande ou por cima das telas abertas: " + JSON.stringify(c));
    ok(c.vao >= 0 && c.sai >= 0 && c.alt <= 2, "no celular o botão C não fica ao lado do menu, ou encosta nele: " + JSON.stringify(c));
    const d = await p.evaluate(async () => { let ctx = ""; const f = async (turns) => { ctx = turns[0].content; return { text: "ok" }; }; SAMPLE = Object.assign(f, { json: async () => ({}), limits: async () => ({}) });
      TAB = "hoje"; render(); openChat(); const i = document.querySelector("#chi"); i.value = "O que estudo agora?"; document.querySelector("#chf").requestSubmit(); await new Promise(r => setTimeout(r, 300)); closeSheet(); return ctx; });
    ok(/CONTEXTO DA TELA/.test(d) && /aba "Hoje"/.test(d) && /PRÓXIMA AÇÃO/.test(d) && /Motivo:/.test(d), "o assistente não recebeu a tela e a próxima ação: " + d.slice(-300));
  },
  "Aula: termos definidos em destaque e em linha própria": async (p) => {
    const r = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); openLicao("t05"); const sec = [...document.querySelectorAll("#shb .tr-bloco")].find(x => /Decreto/.test(x.querySelector("h3").textContent));
      return { termos: [...sec.querySelectorAll(".termo")].map(x => x.textContent), cada: [...sec.querySelectorAll(".termo")].every(t => t.parentElement.firstElementChild === t), conta: /3\/4 de 120 sacas:<\/b>/.test(fmtBloco("Calcule. 3/4 de 120 sacas: 90")) }; });
    ok(r.termos.join("|") === "Povos e Comunidades Tradicionais:|Territórios Tradicionais:|Desenvolvimento Sustentável:" && r.cada && !r.conta, "termos da aula sem destaque ou misturados no texto: " + JSON.stringify(r));
  },
  "Leitor didático: listas, avisos, contas, páginas, tabelas e desenhos nas aulas": async (p) => {
    const r = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const sec = (id, t) => { closeSheet(); openLicao(id); return [...document.querySelectorAll("#shb .tr-bloco")].find(x => x.querySelector("h3").textContent.includes(t)); };
      const a = sec("t02", "as 4 condições"), b = sec("m07", "Passo a passo"), c = sec("t13", "As unidades"), d = sec("p08", "Os porquês"), e = sec("t07", "Escala: a conta"), f = sec("t09", "O sistema de coordenadas");
      const out = { lista4: a.querySelectorAll(".tr-lista li").length, dica: !!a.querySelector("p.aviso"), resto: /Se qualquer uma falhar/.test([...a.querySelectorAll("p")].map(x => x.textContent).join(" ")),
        passos: b.querySelectorAll(".tr-lista li").length, conta: !!b.querySelector(".conta"), pg: !!c.querySelector(".pg"), naoTermo: !/O Brasil divide-se em:/.test([...c.querySelectorAll(".termo")].map(x => x.textContent).join("|")),
        fig: !!c.querySelector(".vis-esc"), tab: d.querySelectorAll(".tr-tab tbody tr").length, escala: !!e.querySelector(".tr-fig svg"), coord: !!f.querySelector(".tr-fig[aria-label]") }; closeSheet(); return out; });
    ok(r.lista4 === 4 && r.dica && r.resto && r.passos === 5 && r.conta && r.pg && r.naoTermo && r.fig && r.tab === 4 && r.escala && r.coord, "leitor didático incompleto: " + JSON.stringify(r));
    const g = await p.evaluate(() => { const termos = [], over = [], inv = []; let t06 = null;
      ["tec", "mat", "por"].forEach(d => (trilha()[d] || []).forEach(L => { closeSheet(); openLicao(L.id); const sb = document.querySelector("#shb");
        if (sb.scrollWidth > sb.clientWidth + 1) over.push(L.id); sb.querySelectorAll(".termo").forEach(t => termos.push(t.textContent));
        sb.querySelectorAll(".cita").forEach(c => { if (/^‘\s|\s’$/.test(c.textContent)) inv.push(L.id); });
        if (L.id === "t06") t06 = [...sb.querySelectorAll(".tr-lista")].map(o => o.getAttribute("start")); })); closeSheet();
      return { over, inv, t06, frase: termos.filter(t => /,|\s(é|são|exige|houve|concorda|chegou|pediu)\s/.test(t)), porQue: termos.includes("Por que:") }; });
    ok(!g.over.length && !g.inv.length && g.t06 && g.t06.includes("5") && !g.frase.length && g.porQue, "leitor didático com rolagem, citação invertida, lista quebrada ou frase destacada como termo: " + JSON.stringify(g));
  },
  "Tutor confiável: certeza, ressalva, contestação e apostila só nos Técnicos (caso 'trás')": async (p) => {
    const r = await p.evaluate(async () => { window.__SEM_SEMENTE = false; semearIBGE(); window.YAAD_SITE = true; window.YAAD_GEMINI = () => true; let pr = "";
      SAMPLE = { limits: async () => ({}), json: async (x) => { pr = x; return { entendi: "Você quer saber se trás é preposição.", explicacao: ["Sim, está na lista das 18 essenciais."], lembrar: "", certeza: "media", ressalva: "Uso antigo; hoje é mais advérbio.", fonte: "aula", paginas: [], trecho: "" }; } };
      openLicao("p04"); const T = FLOW.tutor; await tutorPerguntar(T, licao("p04"), "Você está errado, trás é preposição", () => {}); T.aberto = true;
      const box = document.createElement("div"); box.innerHTML = tutorPainel(T); const html = box.innerHTML;
      const aula = licao("p04").blocos.map(b => b.txt).join(" "); closeSheet(); delete window.YAAD_SITE; delete window.YAAD_GEMINI;
      return { semApostila: /APOSTILA OFICIAL \(páginas nenhuma\)/.test(pr) && !/\[p\. \d+\]/.test(pr), naoAtribui: /NÃO trata desta matéria/.test(pr), contest: /CONTESTAÇÃO/.test(pr) && /Você tem razão/.test(pr), cert: /Certeza: média/.test(html) && /tt-ress/.test(html), per: /para, per, perante/.test(aula) }; });
    ok(Object.values(r).every(Boolean), "tutor sem certeza/ressalva, sem regra de contestação, mandando a apostila em Português ou aula sem 'per': " + JSON.stringify(r));
  },
  "Tutor: jogo bate e volta sem IA, com correção e placar": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); SAMPLE = null; openLicao("t01"); });
    await p.waitForSelector(".tutor-fab"); await p.click(".tutor-fab"); await p.click('[data-tt="jogo"]');
    const a = await p.evaluate(() => ({ ops: document.querySelectorAll("[data-tj]:not([disabled])").length, txt: document.querySelector(".tutor").textContent }));
    ok(a.ops >= 2 && /Pergunta 1 de 10/.test(a.txt), "o jogo não começou com a pergunta 1 e as opções: " + JSON.stringify({ ops: a.ops }));
    const certa = await p.evaluate(() => FLOW.tutor.jogo.fila[0].c); await p.click(`[data-tj="0:${certa}"]`);
    const b = await p.evaluate(() => ({ txt: document.querySelector(".tutor").textContent, n: FLOW.tutor.jogo && FLOW.tutor.jogo.i }));
    ok(/Acertou/.test(b.txt) && /Placar: 1 de 1/.test(b.txt) && /Pergunta 2 de 10/.test(b.txt) && b.n === 1, "o jogo não corrigiu, não mostrou o placar ou não seguiu para a próxima");
    const c = await p.evaluate(async () => { const T = FLOW.tutor; T.jogo = null; await tutorPerguntar(T, licao("t01"), "faz um bate e volta comigo", () => {}); return !!T.jogo; });
    ok(c, "pedir 'bate e volta' por escrito não abriu o jogo");
  },
  "Laboratórios das aulas: frase desmontável, balança da equação e escadas de conversão funcionam": async (p) => {
    const sai = (sel) => p.evaluate(s => document.querySelector(s + " .vx-saida").textContent.replace(/\s+/g, " "), sel);
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); closeSheet(); openLicao("p04"); }); await p.waitForTimeout(60);
    const C = '.vx[data-vx="classes"]';
    await p.focus(C + ' [data-vxa="w"][data-i="3"]'); await p.keyboard.press("Enter");
    const a = await p.evaluate(s => ({ txt: document.querySelector(s + " .vx-saida").textContent, lig: document.querySelector(s + ' [data-vxa="w"][data-i="2"]').classList.contains("lig"), pares: document.querySelectorAll(".vx-par").length }), C);
    ok(/Adjetivo/.test(a.txt) && /Caracteriza “estudantes”/.test(a.txt) && a.lig && a.pares === 3, "frase desmontável: tocar (ou Enter) em 'dedicados' não mostrou a classe, a função e a ligação: " + JSON.stringify(a));
    await p.click(C + ' [data-vxa="m:des"]'); await p.click(C + ' [data-vxa="w"][data-i="5"]'); const leg = await p.evaluate(s => document.querySelector(s + " .vx-leg").hidden, C);
    await p.click(C + ' .vx-resp [data-k="adj"]'); const e1 = await sai(C);
    await p.click(C + ' .vx-resp [data-k="adv"]'); const e2 = await sai(C);
    ok(leg, "desafio das classes: a legenda continuou à mostra e podia entregar a resposta");
    ok(/Ainda não: aqui “bastante” não é adjetivo/.test(e1) && /Certo: Advérbio/.test(e2) && /estudaram quanto\? Bastante/.test(e2), "desafio das classes sem explicação do erro ou do acerto: " + e1 + " | " + e2);
    await p.evaluate(() => { closeSheet(); openLicao("m07"); }); await p.waitForTimeout(60);
    const B = '.vx[data-vx="balanca"]', eqs = [];
    for (let i = 0; i < 6; i++) { eqs.push(await p.evaluate(s => document.querySelector(s + " .vx-eq").textContent.trim(), B)); await p.click(B + ' [data-vxa="p:next"]', { force: true }); }
    const fim = await sai(B);
    ok(eqs.join("|") === "2x + 3 = 11|2x + 3 − 3 = 11 − 3|2x = 8|2x ÷ 2 = 8 ÷ 2|x = 4|x = 4" && /2 · 4 \+ 3 = 11/.test(fim), "balança: a demonstração de 2x + 3 = 11 não chegou em x = 4 com conferência: " + eqs.join("|") + " / " + fim);
    const tocou = await p.evaluate(async s => { const r = document.querySelector(s); vxIr(r, r._vx, 0); r._vx.ms = 20; r.querySelector('[data-vxa="p:play"]').click(); const pausa = r.querySelector(".vx-tocar").textContent; await new Promise(z => setTimeout(z, 400)); return { i: r._vx.i, n: r._vx.n, pausa, depois: r.querySelector(".vx-tocar").textContent }; }, B);
    ok(tocou.i === tocou.n - 1 && /Pausar/.test(tocou.pausa) && /Tocar/.test(tocou.depois), "balança: tocar não avançou até o fim ou o botão não virou Pausar/Tocar: " + JSON.stringify(tocou));
    await p.click(B + ' [data-vxa="m:sol"]'); await p.check(B + ' [data-vxi="um"]'); await p.fill(B + ' [data-vxi="k"]', "3"); await p.click(B + ' [data-vxa="aplicar"]');
    const d1 = await sai(B), inc = await p.evaluate(s => document.querySelector(s + " .trav").style.transform, B);
    await p.click(B + ' [data-vxa="desfazer"]'); await p.uncheck(B + ' [data-vxi="um"]'); await p.click(B + ' [data-vxa="aplicar"]'); await p.click(B + ' [data-vxa="o:÷"]'); await p.fill(B + ' [data-vxi="k"]', "2"); await p.click(B + ' [data-vxa="aplicar"]'); const d2 = await sai(B);
    ok(/Desequilibrou/.test(d1) && inc !== "rotate(0deg)" && /Resolvida: x = 4/.test(d2), "balança: mexer num lado só não desequilibrou, ou resolver dos dois lados não chegou em x = 4: " + d1 + " | " + inc + " | " + d2);
    const E = '.vx[data-vx="eqtexto"]'; await p.click(E + ' [data-vxa="esc"][data-j="1"]'); const pe = await sai(E); await p.click(E + ' [data-vxa="esc"][data-j="0"]'); await p.click(E + ' [data-vxa="bal"]');
    const pb = await p.evaluate(s => document.querySelector(s + " .vx-eq").textContent.trim(), B);
    ok(/como se fossem 3 cadernos/.test(pe) && pb === "2x + 3 = 11", "problema escrito: sem explicação do erro ou não levou a equação para a balança: " + pe + " | " + pb);
    await p.evaluate(() => { closeSheet(); openLicao("m08"); }); await p.waitForTimeout(60);
    const conv = async (g, v, de, para) => { const S = `.vx[data-vx="escada"][data-p="${g}"]`; await p.fill(S + ' [data-vxi="v"]', v); await p.selectOption(S + ' [data-vxi="de"]', de); await p.selectOption(S + ' [data-vxi="para"]', para); await p.click(S + ' [data-vxa="conv"]');
      return p.evaluate(s => { const r = document.querySelector(s); vxPara(r, r._vx); vxIr(r, r._vx, r._vx.n - 1); return { hops: r.querySelectorAll(".vx-hops li").length, txt: r.querySelector(".vx-saida").textContent.replace(/\s+/g, " ") }; }, S); };
    const c1 = await conv("comp", "2,5", "0", "3"), c2 = await conv("area", "4,5", "1", "3"), c3 = await conv("vol", "2,5", "3", "4"), c4 = await conv("comp", "150.000", "5", "0"), c5 = await conv("massa", "1,2", "0", "3");
    ok(c1.hops === 3 && /2,5 km = 2\.500 m/.test(c1.txt) && /3 casas para a direita/.test(c1.txt) && /4,5 hm² = 45\.000 m²/.test(c2.txt) && /× 10\.000/.test(c2.txt) && /4,5 ha/.test(c2.txt)
      && /2,5 m³ = 2\.500 dm³/.test(c3.txt) && /2\.500 L/.test(c3.txt) && /150\.000 cm = 1,5 km/.test(c4.txt) && /1,2 kg = 1\.200 g/.test(c5.txt), "escadas de conversão com conta ou fator errado: " + JSON.stringify([c1, c2, c3, c4, c5].map(c => c.txt.slice(0, 120))));
    const A = '.vx[data-vx="escada"][data-p="area"]'; await p.click(A + " details:last-of-type summary"); await p.click(A + ' [data-vxa="dnovo"]');
    const des = await p.evaluate(s => { const r = document.querySelector(s), d = r._vx.des; r.querySelector('[data-vxi="resp"]').value = vdFmt(vdDesl(d.v, d.para - d.de)); r.querySelector('[data-vxa="dok"]').click(); const t1 = r.querySelector(".vx-dsai").textContent;
      r.querySelector('[data-vxi="resp"]').value = vdFmt(vdDesl(d.v, 2 * (d.para - d.de))); r.querySelector('[data-vxa="dok"]').click(); return { t1, t2: r.querySelector(".vx-dsai").textContent }; }, A);
    ok(/1 casa por degrau, mas em área cada degrau vale 100/.test(des.t1) && /Certo/.test(des.t2), "desafio de conversão não apontou o erro de fator: " + JSON.stringify(des));
    const T = '.vx[data-vx="tempo"]'; await p.fill(T + ' [data-vxi="v"]', "200"); await p.selectOption(T + ' [data-vxi="de"]', "2"); await p.selectOption(T + ' [data-vxi="para"]', "1"); await p.click(T + ' [data-vxa="conv"]');
    const tm = await p.evaluate(s => { const r = document.querySelector(s); vxPara(r, r._vx); vxIr(r, r._vx, r._vx.n - 1); const a = r.querySelector(".vx-saida").textContent; r.querySelector('[data-vxi="dh"]').value = "1,5"; r.querySelector('[data-vxa="dh"]').click(); return { a, dial: r.querySelector(".vx-dial").textContent }; }, T);
    ok(/200 min = 3\sh 20\smin/.test(tm.a) && /1,5 h = 1\sh 30\smin/.test(tm.dial) && /não 1 h 50 min/.test(tm.dial), "tempo: conversão ou hora decimal errada: " + JSON.stringify(tm));
    const rf = await p.evaluate(() => { closeSheet(); const L = licao("m08"), i = L.qs.findIndex(q => /hectare|ha\b/.test(q.p)); M.erros = [{ proj: PID(), id: "etr-m08-" + i, d: "2026-11-27", mat: "Matemática", topic: "x", p: L.qs[i].p, minha: "", certa: "", e: "", ok: false }]; openReforcoAssunto("L:m08"); const v = [...document.querySelectorAll("#rf-estudo .vx[data-vx]")].map(x => x.dataset.vx); closeSheet(); M.erros = []; return v; });
    ok(rf.includes("escada"), "o Reforço de Medidas não trouxe a escada de conversão: " + JSON.stringify(rf));
  },
  "Laboratórios da etapa 5 (Matemática): contas exatas em reta, divisão proporcional, regra de três, porcentagem, áreas, escala e croqui": async (p) => {
    const lab = (id, vx, passos) => p.evaluate(([id, vx, passos]) => { closeSheet(); openLicao(id); vxMontar(document.querySelector("#shb")); const [n, pr] = vx.split(":"); const r = [...document.querySelectorAll("#shb .vx[data-vx]")].find(x => x.dataset.vx === n && (x.dataset.p || "") === (pr || "")); if (!r) return "SEM " + vx;
      for (const s of passos) { if (s === "fim") { for (let k = 0; k < 12; k++) { const b = r.querySelector('[data-vxa="p:next"]'); if (!b || b.getAttribute("aria-disabled") === "true") break; b.click(); } } else if (s.startsWith("in:")) { const [, k, v] = s.split(":"); const i = r.querySelector(`[data-vxi="${k}"]`); i.value = v; i.dispatchEvent(new Event("change", { bubbles: true })); } else { const [a, k] = s.split("|"); r.querySelector(`[data-vxa="${a}"]${k !== undefined ? `[data-k="${k}"]` : ""}`).click(); } }
      vxPara(r, r._vx || {}); return [...r.querySelectorAll(".vx-saida,.vx-hops")].map(e => e.textContent).join(" ").replace(/\s+/g, " "); }, [id, vx, passos]);
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const reta = await lab("m02", "reta", ["fim"]), dp = await lab("m04", "divprop", ["fim"]);
    const r3 = await lab("m05", "regra3", ["t:d", "fim"]), r3i = await lab("m05", "regra3", ["ex|2", "t:d", "fim"]), r3p = await p.evaluate(() => (document.querySelector('#shb .vx[data-vx="regra3"] .vx-r3p') || {}).textContent || "");
    const pc = await lab("m06", "porcento:de", []), fat = await lab("m06", "porcento:fat", []), qto = await lab("m06", "porcento:qto", []);
    const tri = await lab("m09", "geom", ["f:tri", "fim"]), cir = await lab("m09", "geom", ["f:cir", "fim"]);
    const mapa = await lab("m11", "mapa", ["fim"]), esc = await lab("m11", "mapa", ["m:esc", "in:rk:3", "in:rc:4", "ir", "fim"]), cq = await lab("m11", "croqui", []);
    ok(/−3 \+ 5 = 2/.test(reta) && /R\$ 1\.500/.test(dp) && /R\$ 3\.000/.test(dp) && /R\$ 4\.500/.test(dp), "reta ou divisão proporcional com conta errada: " + reta.slice(0, 120) + " | " + dp.slice(0, 160));
    ok(/x = R\$ 90,00/.test(r3) && /Não: inversamente/.test(r3p) && /x = 1,5 h/.test(r3i), "regra de três: café não deu R$ 90 ou a escolha errada (direta numa inversa) não foi corrigida: " + r3.slice(-80) + " | " + r3i.slice(-80) + " | " + r3p.slice(0, 80));
    ok(/25% de 240 = 0,25 × 240 = 60/.test(pc) && /240 × 0,75 = 180/.test(fat) && /36 ÷ 240 = 0,15/.test(qto) && /15%/.test(qto), "porcentagem com conta errada: " + [pc, fat, qto].map(x => x.slice(0, 90)).join(" | "));
    ok(/A = 12 m²/.test(tri) && /A = 28,26 m²/.test(cir), "áreas do triângulo ou do círculo erradas: " + tri.slice(-90) + " | " + cir.slice(-90));
    ok(/150\.000 cm = 1\.500 m = 1,5 km/.test(mapa) && /3 cm no mapa = 1,5 km no terreno/.test(mapa) && /Escala 1 : 75\.000/.test(esc) && /750 m/.test(esc), "escala: a demonstração obrigatória 1:50.000 ou o cálculo da escala falhou: " + mapa.slice(-160) + " | " + esc.slice(-120));
    ok(/nordeste/.test(cq) && /12 × 500 m = 6\.000 m = 6 km/.test(cq) && /1 h 12 min/.test(cq), "croqui: direção, distância pela estrada ou tempo a pé errados: " + cq.slice(0, 240));
    const rf = await p.evaluate(() => { closeSheet(); const L = licao("m05"); M.erros = [{ proj: PID(), id: "etr-m05-0", d: "2026-12-07", mat: "Matemática", topic: "x", p: L.qs[0].p, minha: "", certa: "", e: "", ok: false }]; openReforcoAssunto("L:m05"); return [...document.querySelectorAll("#rf-estudo .vx[data-vx]")].map(x => x.dataset.vx); });
    ok(rf.includes("regra3"), "o Reforço de regra de três não trouxe o quadro: " + JSON.stringify(rf));
  },
  "Matemática das apostilas: quadro de ordens, vírgula que anda, operações com frações, expressões passo a passo, fatoração e critério do 11": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => {
      const T = e => e ? e.textContent.replace(/\s+/g, " ") : "SEM";
      const pega = (id, n, pr) => { closeSheet(); openLicao(id); vxMontar(document.querySelector("#shb")); return [...document.querySelectorAll("#shb .vx[data-vx]")].find(x => x.dataset.vx === n && (x.dataset.p || "") === (pr || "")); };
      const clica = (r, s) => { const b = r.querySelector(s); if (b) b.click(); return !!b; };
      const fim = r => { vxPara(r, r._vx); vxIr(r, r._vx, r._vx.n - 1); return T(r.querySelector(".vx-saida")); };
      const o = {};
      let r = pega("m01c", "decimal", "ler"); o.ler = T(r && r.querySelector(".vx-saida"));
      r = pega("m01e", "decimal", "mov"); clica(r, '[data-vxa="k:-3"]'); o.mov = T(r.querySelector(".vx-saida")); o.pad = r.querySelectorAll(".vx-vir .vd.pad").length;
      r = pega("m01c", "decimal", "cmp"); o.cmp = T(r.querySelector(".vx-saida")); o.at = T(r.querySelector(".vx-qord .at")); o.grid = getComputedStyle(r.querySelector("table.vx-qord")).display; const iw = r.querySelector('[data-vxi="a"]'); iw.value = "abc"; r.querySelector('[data-vxa="ok"][data-k="ab"]').click(); o.inerr = T(r.querySelector(".vx-inerr")); o.inv = iw.getAttribute("aria-invalid"); clica(r, '[data-vxa="pv"][data-v="2,1|2,09"]'); o.inerr2 = !!r.querySelector(".vx-inerr") || iw.hasAttribute("aria-invalid"); o.pres = (r.querySelector('[data-vxa="pv"][aria-pressed="true"]') || {}).dataset?.v;
      r = pega("m01d", "fracop", "som"); o.som = fim(r); clica(r, '[data-vxa="d:q1:1"]'); clica(r, '[data-vxa="d:q1:1"]'); clica(r, '[data-vxa="d:q2:1"]'); clica(r, '[data-vxa="d:q2:1"]'); vxPara(r, r._vx); vxIr(r, r._vx, 0); o.nome = T(r.querySelector(".vx-saida"));
      r = pega("m01e", "fracop", "mul"); o.mul = fim(r);
      r = pega("m01e", "fracop", "div"); o.div = fim(r);
      r = pega("m02", "expr"); const passos = [];
      clica(r, '[data-vxa="esc"][data-j="0"]'); passos.push(T(r.querySelector(".vx-saida")));
      const errou = r.querySelector('[data-vxa="esc"][data-j="0"]').className;
      for (let k = 0; k < 8 && r.querySelector('[data-vxa="rec"]').hidden; k++) {
        const certa = r.querySelector('[data-vxa="esc"]:not([aria-disabled="true"])'), st = r._vx, P = VX_EX[st.k].ps[st.i];
        if (P && P[1].length > 1 && st.esc < 0) r.querySelector(`[data-vxa="esc"][data-j="${P[2]}"]`).click();
        clica(r, '[data-vxa="prox"]:not([hidden])');
      }
      o.expr = T(r.querySelector(".vx-saida")); o.err = passos[0]; o.errCls = errou;
      r = pega("m03", "fatora", "um"); o.fat = fim(r);
      r = pega("m03", "fatora", "dois"); clica(r, '[data-vxa="pv"][data-v="60|72"]'); o.dois = fim(r); o.estrelas = r.querySelectorAll('.vx-pau td.st span[aria-hidden="true"]').length;
      r = pega("m03", "divis", "tst"); const i = r.querySelector('[data-vxi="t"]'); i.value = "2728"; i.dispatchEvent(new Event("change", { bubbles: true })); o.d11 = T(r);
      o.qs = ["m01a", "m01b", "m01c", "m01d", "m01e", "m02", "m03"].map(id => licao(id).qs.length);
      return o;
    });
    ok(/dois inteiros e trezentos e setenta e cinco milésimos/.test(R.ler) && /19\s*8/.test(R.ler), "decimal: 2,375 não foi lido por extenso ou a fração 19/8 sumiu: " + R.ler.slice(0, 160));
    ok(/0,00325/.test(R.mov) && R.pad >= 2, "vírgula que anda: 3,25 ÷ 1.000 não deu 0,00325 com os zeros completados: " + JSON.stringify({ mov: R.mov.slice(0, 120), pad: R.pad }));
    ok(/0,5 > 0,45/.test(R.cmp) && /décimos/.test(R.cmp) && R.at !== "SEM" && R.grid === "table", "comparar decimais: 0,5 > 0,45 não foi decidido nos décimos ou o quadro deixou de ser tabela: " + JSON.stringify({ cmp: R.cmp.slice(0, 160), grid: R.grid }));
    ok(/Escreva um número com vírgula/.test(R.inerr) && R.inv === "true" && !R.inerr2 && R.pres === "2,1|2,09", "decimais: o erro de digitação não apareceu junto do campo, não sumiu depois ou o exemplo escolhido não ficou marcado: " + JSON.stringify({ e: R.inerr, inv: R.inv, ficou: R.inerr2, pres: R.pres }));
    ok(/Quartos com quintos não se somam direto/.test(R.nome) && !/Terços com metades/.test(R.nome), "soma de frações: o passo 1 não usa o nome das partes escolhidas: " + R.nome.slice(0, 120));
    ok(/5\s*6/.test(R.som) && /1\s*6/.test(R.mul) && /3\s*2/.test(R.div), "operações com frações: 1/2 + 1/3, 1/2 × 1/3 ou 1/2 ÷ 1/3 com resultado errado: " + [R.som, R.mul, R.div].map(x => x.slice(-90)).join(" | "));
    ok(/Não é 18 − 3/.test(R.err) && /errada/.test(R.errCls) && /= 9(?!\d)/.test(R.expr), "expressões: o erro não foi explicado ou o fim não deu 9: " + JSON.stringify({ err: R.err.slice(0, 120), cls: R.errCls, fim: R.expr.slice(0, 120) }));
    ok(/2² × 3 × 5/.test(R.fat) && /Número de divisores[^.]*= 12\./.test(R.fat), "fatoração: 60 não virou 2² × 3 × 5 com 12 divisores: " + R.fat.slice(0, 200));
    ok(/MMC.*360/.test(R.dois) && /MDC.*12/.test(R.dois) && R.estrelas >= 2, "MMC e MDC pela fatoração: 60 e 72 não deram 360 e 12: " + JSON.stringify({ d: R.dois.slice(0, 220), est: R.estrelas }));
    ok(/÷ 11/.test(R.d11) && /soma alternada/.test(R.d11) && /2\.728: divisível por [^.]*11/.test(R.d11), "critério do 11: 2.728 não apareceu como divisível por 11: " + R.d11.slice(0, 200));
    ok(R.qs.slice(0, 5).every(n => n === 10) && R.qs.slice(5).every(n => n === 20), "as 5 aulas de frações deveriam ter 10 questões e m02 e m03, 20: " + JSON.stringify(R.qs));
  },
  "Resolva antes de ver: no teste de Matemática as alternativas só aparecem depois da resposta escrita, e o resultado compara a conta com a escolha": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); M.erros = []; delete M.cobrir; trSet("m01a", { tent: [] }); closeSheet(); openLicao("m01a"); FLOW.next(); });
    await p.waitForTimeout(60);
    const a = await p.evaluate(() => ({ forms: document.querySelectorAll("#shb [data-tf]").length, opts: document.querySelectorAll("#shb .opt").length, chk: !!document.querySelector('[data-tc="modo"]:checked'), lbl: !!document.querySelector('#shb label[for^="tc-w"]') }));
    ok(a.forms === 5 && a.opts === 0 && a.chk && a.lbl, "teste de Matemática não começou com as alternativas cobertas: " + JSON.stringify(a));
    const i0 = await p.evaluate(() => FLOW.ordem[0].i);
    await p.click(`[data-tf="${i0}"] button[type=submit]`);
    const vazio = await p.evaluate(() => document.querySelectorAll("#shb .opt").length);
    ok(vazio === 0, "abriu as alternativas sem resposta escrita");
    const plano = await p.evaluate(() => { const L = licao("m01a"); return FLOW.ordem.map((o, n) => { const Q = L.qs[o.i], errada = (Q.c + 1) % 5; return { i: o.i, w: n === 0 ? Q.o[Q.c] : n === 1 ? Q.o[errada] : n === 2 ? "não sei" : Q.o[Q.c], j: n <= 2 ? errada : Q.c, c: Q.c }; }); });
    for (const q of plano) { await p.fill(`#tc-w${q.i}`, q.w); await p.press(`#tc-w${q.i}`, "Enter"); await p.click(`[data-tq="${q.i}"][data-j="${q.j}"]`); }
    const b = await p.evaluate(() => ({ opts: document.querySelectorAll("#shb .opt").length, nota: (document.querySelector("#shb .tc-nota") || {}).textContent || "", scrollX: document.documentElement.scrollWidth - innerWidth }));
    ok(b.opts === 25 && /Procure essa resposta/.test(b.nota) && b.scrollX <= 0, "depois de escrever, as alternativas não apareceram com a resposta escrita ao lado: " + JSON.stringify(b));
    await p.evaluate(() => FLOW.next()); await p.waitForTimeout(60);
    const c = await p.evaluate(ids => { const v = [...document.querySelectorAll("#shb .cad-it")].map(x => (x.querySelector(".tc-ver") || {}).textContent || ""); const e = M.erros.find(x => x.id === "etr-m01a-" + ids[0]); return { v, esc: e && e.escrita }; }, plano.map(q => q.i));
    ok(/Sua conta estava certa/.test(c.v[0]) && /a conta saiu errada/.test(c.v[1]) && /Não bateu/.test(c.v[2]) && /bateram/.test(c.v[3]) && c.esc === plano[0].w, "o resultado não separou erro de escolha e erro de conta, ou a resposta escrita não foi guardada: " + JSON.stringify(c));
    const d = await p.evaluate(() => { closeSheet(); trSet("m01a", { tent: [] }); openLicao("m01a"); FLOW.next(); document.querySelector('[data-tc="modo"]').click(); const r = { opts: document.querySelectorAll("#shb .opt").length, cob: M.cobrir }; M.cobrir = true; closeSheet(); openLicao("t01"); FLOW.next(); r.tec = document.querySelectorAll("#shb [data-tf]").length; r.tecChk = !!document.querySelector('[data-tc="modo"]'); closeSheet(); return r; });
    ok(d.opts === 25 && d.cob === false && d.tec === 0 && !d.tecChk, "desligar o modo não mostrou as alternativas, ou ele apareceu fora de Matemática: " + JSON.stringify(d));
    const n = await p.evaluate(() => [["30", "30 embalagens"], ["3/4", "0,75"], ["0,4", "2/5"], ["R$ 0,40", "R$ 0,40"], ["7/5", "3/4"], ["1,4", "7/5"]].map(([w, o]) => tcIgual(w, o)).join(","));
    ok(n === "true,true,true,true,false,true", "leitura da resposta escrita (fração, vírgula, R$, unidade) errada: " + n);
  },
  "Entrevista diagnóstica no app: uma por vez, sem mostrar acerto, pergunta extra quando erra, hipóteses com evidência e ponte para a recuperação": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => { closeSheet(); M.diag = {}; M.recup = {}; const o = {};
      o.card = render ? (render(), !!document.querySelector('[data-act="diag"]')) : null;
      openDiag(); o.abre = document.querySelector("#shb").textContent; FLOW.next(); o.n = FLOW.fila.length;
      const resp = (w, c) => { document.querySelector("#ed-w").value = w; document.querySelector("#ed-pz").value = "pensei em moedas"; document.querySelector(`[data-pick="edc"] button[data-v="${c}"]`).click(); FLOW.next(); };
      document.querySelector("#ed-w").value = "5"; FLOW.next(); o.semCert = (document.querySelector("#shb .ponte") || {}).textContent || "";
      let guard = 0; o.viuCerto = false;
      while (FLOW.fase === "q" && guard++ < 30) { const q = FLOW.fila[FLOW.i]; if (/Certo|Errado/.test(document.querySelector("#shb").textContent)) o.viuCerto = true;
        if (q.estudo) { document.querySelector('[data-pick="eds"] button[data-v="Vejo vídeos e leio"]').click(); FLOW.next(); break; }
        if (q.id === "zeros" && !q.extra) resp(rcN(q.r * 10), 5);
        else if (q.id === "soma" && !q.extra) { const m = q.q.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+)/).slice(1).map(Number); resp(`${m[0] + m[2]}/${m[1] + m[3]}`, 4); }
        else if (q.id === "decfr" && !q.extra) document.querySelector('[data-ed="nsei"]').click();
        else resp(q.rt || rcN(q.r), 3); }
      o.extras = FLOW.it.filter(x => x.extra).map(x => x.id).join(","); o.fase = FLOW.fase; o.txt = document.querySelector("#shb").textContent;
      const E = edSt().ents[0]; o.salvo = E && E.it.length; o.z = E.it.find(x => x.id === "zeros" && !x.extra).zeros; o.pensou = E.it[0].pensou;
      o.rel = edRelatorio(E); o.Hs = o.rel.H.map(h => h.k + ":" + h.est).join(",");
      FLOW.next(); o.recup = FLOW && FLOW.kind; o.recK = FLOW && FLOW.k; closeSheet();
      openDiag(); o.abre2 = document.querySelector("#shb").textContent; closeSheet();
      return o; });
    ok(R.card && /como você pensa/.test(R.abre) && R.n === 13 && /certeza/.test(R.semCert), "entrevista: cartão no Hoje, abertura, 12 perguntas + estudo ou pedido de certeza: " + JSON.stringify([R.card, R.n, R.semCert]));
    ok(!R.viuCerto && R.fase === "fim" && R.extras === "zeros,soma,decfr" && R.salvo === 16 && R.z === true && R.pensou === "pensei em moedas", "entrevista: mostrou acerto antes do fim, não fez a pergunta extra depois do erro, ou não guardou: " + JSON.stringify([R.viuCerto, R.fase, R.extras, R.salvo, R.z]));
    ok(/9 de 12 sem ajuda/.test(R.txt) && /C:sustentada/.test(R.Hs) && /Z:sustentada/.test(R.Hs) && /H:enfraquecida/.test(R.Hs) && /E:enfraquecida/.test(R.Hs) && /só ver e ler/.test(R.txt) && /não um rótulo/.test(R.txt), "relatório da entrevista: placar, hipóteses ou aviso do jeito de estudar: " + JSON.stringify([R.Hs, R.txt.slice(0, 120)]));
    ok(R.rel.ord[0] === "div" && R.recup === "recup" && R.recK === "div" && /9 de 12/.test(R.abre2), "a entrevista não levou para a etapa certa da recuperação ou não comparou com a anterior: " + JSON.stringify([R.rel.ord, R.recup, R.recK]));
  },
  "Recuperação imediata: o erro de Matemática abre a etapa certa com a questão ao lado, explica de outro jeito, dá nova tentativa e guarda o que funcionou": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => { const o = {}; try { closeSheet(); M.recup = {};
      const mk = (id, pp, mi, ce) => ({ id, mat: "Matemática", p: pp, minha: mi, certa: ce });
      o.k = [mk("x1", "Distribuir 7,5 kg em embalagens de 0,25 kg. Quantas embalagens?", "18,75", "30"), mk("x2", "Quanto é 1/2 + 1/4?", "1/3", "3/4"), mk("x3", "Escreva 0,75 como fração.", "7/5", "3/4"), mk("x4", "Ordene 0,5; 2/5; 3/4.", "a", "b"), { id: "x5", mat: "Conhecimentos Técnicos", p: "O que é 1/2 do setor?", minha: "a", certa: "b" }].map(rcEtapaDeErro).join(",");
      const e = mk("etr-m01-3", "Distribuir 7,5 kg em embalagens de 0,25 kg. Quantas embalagens?", "18,75", "30"); M.erros = (M.erros || []).filter(x => x.id !== e.id); M.erros.push({ ...e, ok: false });
      const d = document.createElement("div"); d.innerHTML = dgBoxHTML(M.erros[M.erros.length - 1]); document.body.append(d); dgLigar(d); o.btn = !!d.querySelector("[data-rcx=div]"); d.querySelector("[data-rcx]").click(); d.remove();
      o.kind = FLOW && FLOW.kind; o.fase = FLOW.fase; o.orig = (document.querySelector("#shb .rc-orig") || {}).textContent || ""; FLOW.next();
      const q = FLOW.Q[0]; document.querySelector('[data-pick="rcc"] button[data-v="5"]').click(); document.querySelector("#rc-w").value = rcN(q.r * 10); FLOW.next();
      o.temAlt = !!document.querySelector('#shb [data-rc="alt"]'); document.querySelector('#shb [data-rc="alt"]').click(); o.alt = (document.querySelector("#shb .rc-alt") || {}).textContent || "";
      document.querySelector('#shb [data-rc="outra"]').click(); o.n = FLOW.Q.length; o.retry = FLOW.Q[FLOW.i].retry; o.tag = document.querySelector("#shb .tag").textContent;
      const q2 = FLOW.Q[FLOW.i]; document.querySelector('[data-pick="rcc"] button[data-v="4"]').click(); document.querySelector("#rc-w").value = rcN(q2.r); FLOW.next();
      o.h = rcSt().h.div.map(x => [x.ok, x.x || "", x.o || "", x.rt || 0].join("|")).join(";"); o.alt2 = rcEstado("div").alt; closeSheet();
      openRecup(""); const sb = document.querySelector("#shb"); o.vaza = sb.scrollWidth - sb.clientWidth; closeSheet();
      } catch (er) { o.err = er.message + " @" + o.passo; }
      return o; });
    ok(!R.err, "a recuperação imediata quebrou: " + R.err);
    ok(R.vaza <= 0, "o painel da Recuperação vaza para o lado: " + R.vaza + "px");
    ok(R.k === "div,soma,dec,num,", "a etapa escolhida para cada erro está errada (divisão, soma, decimal, fração, técnico fora): " + R.k);
    ok(R.btn && R.kind === "recup" && R.fase === "ideia" && /7,5 kg/.test(R.orig) && /18,75/.test(R.orig) && /30/.test(R.orig), "o botão do erro não abriu a etapa com a questão de origem: " + JSON.stringify([R.btn, R.kind, R.fase, R.orig.slice(0, 80)]));
    ok(R.temAlt && /moedas de 30 centavos/.test(R.alt) && R.n === 4 && R.retry && /Nova tentativa/.test(R.tag), "depois do erro faltou explicar de outro jeito ou a nova tentativa: " + JSON.stringify([R.temAlt, R.alt.slice(0, 40), R.n, R.tag]));
    ok(/^false\|\|etr-m01-3\|0;true\|din\|etr-m01-3\|1$/.test(R.h) && /dinheiro/i.test(R.alt2), "o histórico não guardou a explicação que funcionou, a questão de origem ou a nova tentativa: " + JSON.stringify([R.h, R.alt2]));
  },
  "Frações e decimais em 5 aulas: teoria antes do laboratório (exemplo resolvido, tente no papel, preveja), Dúvida? fora do texto e erro antigo da m01 achando a aula nova": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => {
      const o = {}, mat = trilha().mat; o.ordem = mat.slice(0, 6).map(L => L.id).join(",");
      o.ciclo = ["m01a", "m01b", "m01c", "m01d", "m01e"].map(id => { const L = licao(id); return L.blocos.filter(b => b.ex).length >= 3 && L.blocos.filter(b => b.tente).length >= 3 && L.blocos.filter(b => b.visual && b.visual !== "sentido").every(b => b.prever) && L.qs.every(q => q.b >= 1 && q.b <= L.blocos.length); });
      closeSheet(); openLicao("m01e"); const sb = document.querySelector("#shb"), b2 = sb.querySelector("#tr-b1");
      const filhos = [...b2.children].map(x => x.className.split(" ")[0] || x.tagName.toLowerCase());
      o.seq = filhos.filter(c => /tr-ex|tr-tente|tr-prever|^vx$|tr-fig/.test(c)).join(">");
      o.passos = b2.querySelectorAll(".tr-passos li").length; o.det = b2.querySelectorAll(".tr-tente details").length;
      const dz = b2.querySelector(".tr-tente details"); o.fechado = !dz.open;
      const fab = document.querySelector(".tutor-fab"), ft = document.querySelector(".sh-foot"), nx = document.querySelector(".sh-foot .next");
      const rf = fab.getBoundingClientRect(), rt = ft.getBoundingClientRect(), rn = nx.getBoundingClientRect();
      o.fabNoRodape = rf.top >= rt.top - 1 && rf.bottom <= rt.bottom + 1; o.semSobrepor = rf.right <= rn.left + 1; o.vaza = sb.scrollWidth - sb.clientWidth;
      const nw = [...sb.querySelectorAll(".conta.nw")]; o.nw = nw.length > 0 && nw.every(x => getComputedStyle(x).whiteSpace === "nowrap");
      const velho = { id: "etr-m01-14", topic: "Frações, decimais e números racionais: operações", p: "Dividindo 7,5 kg de sementes em pacotes de 0,25 kg, quantos pacotes se obtêm?", certa: "30", e: "7,5 ÷ 0,25: multiplique os dois por 100 para tirar a vírgula: 750 ÷ 25 = 30 pacotes." };
      const ra = rfAula(velho); o.velho = ra && ra.L ? ra.L.id : "nada";
      closeSheet(); return o; });
    ok(R.ordem === "m01a,m01b,m01c,m01d,m01e,m04", "as 5 aulas de frações não abrem a Matemática em ordem: " + R.ordem);
    ok(R.ciclo.every(Boolean), "alguma aula de frações sem exemplo resolvido, tente no papel, previsão antes do laboratório ou bloco nas questões: " + JSON.stringify(R.ciclo));
    ok(R.seq === "tr-ex>tr-tente>tr-prever>vx" && R.passos >= 3 && R.det === 2 && R.fechado, "ordem do bloco: teoria, exemplo resolvido, tente no papel, preveja e só então o laboratório: " + JSON.stringify([R.seq, R.passos, R.det]));
    ok(R.fabNoRodape && R.semSobrepor && R.vaza <= 0 && R.nw, "o botão Dúvida? cobre o texto, encosta no Próximo, a aula vaza para o lado ou as contas curtas quebram linha: " + JSON.stringify(R));
    ok(R.velho === "m01e", "erro antigo da m01 (7,5 ÷ 0,25) não encontrou a aula nova de dividir: " + R.velho);
  },
  "Português no formato novo: p01 a p11 com exemplo resolvido e tente em todo bloco, preveja nos laboratórios, segundo texto de treino e agenda com 11 blocos do IBGE": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => {
      const o = { falta: [] }, por = trilha().por.filter(L => /^p(0\d|1[01])$/.test(L.id));
      por.forEach(L => { if (!L.blocos.every(b => b.ex && b.ex.passos && b.ex.passos.length >= 2 && b.tente && b.tente.length >= 2 && (!b.visual || b.prever))) o.falta.push(L.id); });
      o.n = por.length; const p11 = licao("p11"); o.t2 = p11.blocos.some(b => /posto de saúde/.test(b.t));
      o.q1 = (p11.qs[0] || {}).p || ""; o.nq = p11.qs.length;
      closeSheet(); openLicao("p09"); const sb = document.querySelector("#shb"); o.ex = sb.querySelectorAll(".tr-ex").length; o.tente = sb.querySelectorAll(".tr-tente").length; o.vaza = sb.scrollWidth - sb.clientWidth; closeSheet();
      const f = frenteIBGE(); let sem = 0; for (let i = 0; i < 7; i++) { const d = new Date(2026, 11, 7 + i); sem += focoBlocos(d, weekFor(d)[d.getDay()].b).filter(b => /^IBGE/.test(b.l || "")).length; } o.sem = sem; o.agv = f && f.agenda && f.agenda.v;
      render(); const pcs = [...document.querySelectorAll(".pc")].map(x => x.dataset.act || x.dataset.tabgo || ""); o.pc = pcs.join(","); o.radar = pcs.indexOf("oport"); o.diag = pcs.indexOf("diag");
      return o; });
    ok(R.radar > 2 && (R.diag < 0 || R.diag < R.radar), "até a prova, o carrossel da tela inicial ainda abre com o Radar em vez do que é do IBGE: " + R.pc);
    ok(R.n === 11 && R.falta.length === 0, "aula de Português sem exemplo resolvido, tente no papel ou preveja no laboratório: " + JSON.stringify(R.falta));
    ok(R.t2 && /cooperativa/.test(R.q1) && R.nq >= 20, "faltou o segundo texto de treino ou mudou a posição das questões antigas da p11: " + JSON.stringify([R.t2, R.q1.slice(0, 40), R.nq]));
    ok(R.ex === 4 && R.tente === 4 && R.vaza <= 0, "a aula de acentuação não mostrou exemplo e tente em cada bloco, ou vaza: " + JSON.stringify(R));
    ok(R.sem === 12 && R.agv === 2, "a semana de 7/12 não tem 11 blocos do IBGE mais o domingo opcional: " + JSON.stringify([R.sem, R.agv]));
  },
  "Matemática inteira no formato novo: m02 a m11 com exemplo resolvido, tente no papel e preveja; questões antigas no mesmo lugar e prática sem os números da prova": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => {
      const o = { falta: [], fora: [], igual: [] }, num = t => [...new Set(t.match(/\d+\/\d+|\d+(?:[.,]\d+)*/g) || [])].sort().join("|");
      trilha().mat.forEach(L => { const qs = L.qs, n = L.blocos.length;
        if (L.blocos.filter(b => b.ex).length < 3 || L.blocos.filter(b => b.tente).length < 3 || !L.blocos.filter(b => b.visual && b.visual !== "sentido").every(b => b.prever)) o.falta.push(L.id);
        if (!qs.every(q => q.b >= 1 && q.b <= n)) o.fora.push(L.id);
        const prova = new Set(qs.map(q => num(q.p)).filter(k => k.includes("|")));
        L.blocos.forEach(b => [b.ex, ...(b.tente || [])].filter(Boolean).forEach(t => { if (prova.has(num(t.p))) o.igual.push(L.id + ": " + t.p); })); });
      o.tam = ["m04", "m05", "m06", "m07", "m08", "m09", "m10", "m11"].map(id => licao(id).qs.length).join(",");
      o.velhas = [/7 h 45 min/.test(licao("m08").qs[12].p), /70 m²/.test(licao("m09").qs[11].p), /tablet/.test(licao("m05").qs[4].p), /6,5 cm/.test(licao("m11").qs[1].p)].join(",");
      closeSheet(); openLicao("m09"); const sb = document.querySelector("#shb");
      o.tab = sb.querySelectorAll(".tr-tab").length; o.ex = sb.querySelectorAll(".tr-ex").length; o.vaza = sb.scrollWidth - sb.clientWidth; closeSheet(); return o; });
    ok(!R.falta.length && !R.fora.length, "aula de Matemática sem o ciclo exemplo, tente e preveja, ou questão sem bloco: " + JSON.stringify(R));
    ok(!R.igual.length, "exemplo ou tente com os mesmos números de uma questão da prova (mede memória, não aprendizado): " + R.igual.join(" / "));
    ok(R.tam === "15,15,20,15,20,20,15,20" && R.velhas === "true,true,true,true", "questões novas não entraram ou as antigas mudaram de lugar (o histórico usa o índice): " + JSON.stringify([R.tam, R.velhas]));
    ok(R.tab === 2 && R.ex >= 5 && R.vaza <= 0, "aula de geometria sem tabelas de fórmulas, sem exemplos ou vazando para o lado: " + JSON.stringify(R));
  },
  "Rumo à meta: a meta escolhida (até 60) vira pontos por matéria, começa pela matéria mais barata e marca quanto mirar em cada simulado": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => { const o = {}; try { closeSheet(); M.recup = {};
      window.aptidao = () => ({ apt: 66, pts: 40, por: { tec: { media: .92, pts: 27.6 }, mat: { media: .4, pts: 6 }, por: { media: .4, pts: 6 } }, fracas: [], naoVistas: 0 });
      M.metaIBGE = 50; const r = rumoIBGE(); o.r50 = [r.hoje, r.ord.map(x => x.d + ":" + x.cur + ">" + x.alvo).join(","), r.marcos.length, r.marcos[r.marcos.length - 1].pts].join("|");
      M.metaIBGE = 60; o.r60 = rumoIBGE().ord.map(x => x.d + ">" + x.alvo).sort().join(",");
      M.metaIBGE = 45; const d = document.createElement("div"); d.innerHTML = rumoHTML(); document.body.append(d);
      o.txt = d.textContent; o.btn = (d.querySelector("[data-rumo]") || {}).dataset; o.btn = o.btn ? o.btn.rumo + ":" + o.btn.k : "";
      { const keep = rcProxima; window.rcProxima = () => ({ k: "div", modo: "rev", txt: "Revisão: Dividir" }); o.rev = rumoAcao("mat", { fracas: [] }).a; window.rcProxima = () => ({ k: "div", modo: "estudo", txt: "Dividir" }); o.est = rumoAcao("mat", { fracas: [] }).a; window.rcProxima = keep; }
      d.querySelector('[data-meta="55"]').click(); o.meta = M.metaIBGE; o.press = (document.querySelector('.rumo [data-meta="55"]') || {}).getAttribute?.("aria-pressed");
      document.querySelector(".rumo [data-rumo]").click(); o.kind = FLOW && FLOW.kind; closeSheet(); o.missao = GOALS.find(g => g.id === "ibge-prova").n; document.querySelectorAll(".rumo").forEach(x => x.closest("div") && x.closest("div").remove());
      openTrilha(); const sb = document.querySelector("#shb"); o.curso = !!sb.querySelector(".rumo"); o.vaza = sb.scrollWidth - sb.clientWidth; closeSheet();
      } catch (er) { o.err = er.message; } return o; });
    ok(!R.err, "o painel Rumo à meta quebrou: " + R.err);
    ok(R.r50 === "40|mat:6>11,por:6>11,tec:28>28|4|50", "a meta de 50 não foi repartida pela matéria mais barata: " + R.r50);
    ok(R.r60 === "mat>15,por>15,tec>30", "a meta de 60 (gabaritar) não chegou ao máximo de cada matéria: " + R.r60);
    ok(/Rumo aos 45 pontos/.test(R.txt) && /Faltam 5 pontos para chegar aos 45/.test(R.txt) && /Mais 3 questões certas/.test(R.txt) && /Estudar agora/.test(R.txt) && /60 · gabaritar/.test(R.txt) && /Quanto mirar nos simulados/.test(R.txt), "o texto do painel está incompleto: " + R.txt.slice(0, 200));
    ok(R.btn === "licao:" && R.rev === "rc" && R.est === "licao", "até a prova, a fração só deveria voltar quando a revisão vence; senão, a próxima aula: " + JSON.stringify([R.btn, R.rev, R.est]));
    ok(R.meta === 55 && R.press === "true" && R.kind === "licao", "trocar a meta ou abrir a ação falhou: " + JSON.stringify([R.meta, R.press, R.kind]));
    ok(/meta de 55 de 60/.test(R.missao), "o título da missão não acompanha a meta: " + R.missao);
    ok(R.curso && R.vaza <= 0, "o painel não aparece no Curso da prova ou vaza para o lado: " + JSON.stringify([R.curso, R.vaza]));
  },
  "Recuperação da base: 4 etapas com resposta digitada, certeza, nível da evidência, revisão em 3 e 7 dias e cartão no Hoje": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => { closeSheet(); M.recup = {}; const o = {}; const p2 = n => String(n).padStart(2, "0"), iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, hoje = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
      const ruins = []; RC_ET.forEach(e => ["guiada", "indep", "transf"].forEach(t => { for (let n = 0; n < 60; n++) { const g = e.gen(t); if (!g.q || !isFinite(g.r) || g.r <= 0 || (g.erros || []).some(([v]) => Math.abs(v - g.r) < 1e-9)) ruins.push(e.k + t + g.q); } })); o.ruins = ruins.slice(0, 3);
      o.cartao = rcCartao(); openRecup(); o.painel = document.querySelector("#shb").textContent; o.itens = document.querySelectorAll("#shb .rc-it").length;
      document.querySelector('#shb [data-rc="ir"][data-k="soma"]').click(); o.ideia = document.querySelector("#shb .rc-ideia").textContent; o.lab = !!document.querySelector('#shb .vx[data-vx="fracop"]'); FLOW.next();
      const q0 = FLOW.Q[0]; document.querySelector('#shb [data-rc="dica"]').click(); o.dica = document.querySelector("#shb .tc-nota").textContent;
      document.querySelector("#rc-w").value = "1/2"; FLOW.next(); o.semCert = (document.querySelector("#shb .ponte") || {}).textContent || "";
      document.querySelector('[data-pick="rcc"] button[data-v="4"]').click(); document.querySelector("#rc-w").value = rcFr(q0.r * q0.den, q0.den).split("/")[0] === String(q0.r * q0.den) ? `${q0.r * q0.den}/${q0.den}` : `${q0.r * q0.den}/${q0.den}`; FLOW.next();
      o.g = [q0.ok, rcSt().h.soma[0].dica, rcSt().h.soma[0].c];
      FLOW.next(); const q1 = FLOW.Q[1], [a, b, c, d] = q1.q.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+)/).slice(1).map(Number);
      document.querySelector('[data-pick="rcc"] button[data-v="5"]').click(); document.querySelector("#rc-w").value = `${a + c}/${b + d}`; document.querySelector("#rc-p").checked = true; FLOW.next();
      o.erroG = document.querySelector("#shb").textContent; o.h1 = rcSt().h.soma[1];
      FLOW.next(); document.querySelector('[data-pick="rcc"] button[data-v="3"]').click(); document.querySelector("#rc-w").value = rcN(FLOW.Q[2].r); FLOW.next(); o.semBarra = (document.querySelector("#shb .ponte") || {}).textContent || "";
      closeSheet();
      const hj = iso(hoje()), di = k => { const x = hoje(); x.setDate(x.getDate() + k); return iso(x); }; M.recup = { h: { div: [{ d: di(-8), t: "indep", ok: true, dica: false, c: 4 }, { d: di(-8), t: "transf", ok: true, dica: false, c: 4 }, { d: di(-5), t: "rev", ok: true, dica: false, c: 4 }, { d: hj, t: "rev", ok: true, dica: false, c: 5 }],
        num: [{ d: di(-3), t: "indep", ok: true, dica: false, c: 3 }, { d: di(-3), t: "transf", ok: true, dica: false, c: 3 }], dec: [{ d: hj, t: "guiada", ok: true, dica: true, c: 2 }], soma: [] } };
      o.est = RC_ET.map(e => rcEstado(e.k).est).join(","); o.prox = rcProxima(); o.cart2 = rcCartao(); o.due = rcEstado("num").due; o.hj = hj;
      openRecup(); o.btn = document.querySelector('#shb .btn.primary[data-rc="ir"]').textContent; document.querySelector('#shb .btn.primary[data-rc="ir"]').click(); o.revQ = FLOW.Q.map(q => q.t2).join(","); o.revFase = FLOW.fase; closeSheet();
      return o; });
    ok(R.ruins.length === 0, "recuperação: questão gerada sem resposta válida ou com erro comum igual à resposta: " + JSON.stringify(R.ruins));
    ok(R.cartao && /Fração é um número|Dividir é perguntar/.test(R.cartao.s) && R.itens === 4 && /entrevista diagnóstica/.test(R.painel) && /3 e 7 dias/.test(R.painel), "painel ou cartão da recuperação: " + JSON.stringify([R.cartao, R.itens]));
    ok(/Nunca some em cima e embaixo/.test(R.ideia) && R.lab && /Dica:/.test(R.dica) && /certeza/.test(R.semCert), "etapa soma: explicação, laboratório, dica ou pedido de certeza: " + JSON.stringify([R.ideia.slice(0, 60), R.lab, R.semCert]));
    ok(R.g[0] === true && R.g[1] === true && R.g[2] === 4, "a guiada com dica não ficou registrada como acerto com dica e certeza 4: " + JSON.stringify(R.g));
    ok(/somar em cima e embaixo/.test(R.erroG) && /Sua certeza estava alta/.test(R.erroG) && R.h1.ok === false && R.h1.p === true && R.h1.t === "indep", "erro de somar em cima e embaixo: não explicou, não marcou certeza alta ou não guardou papel/nível: " + JSON.stringify(R.h1));
    ok(/fração, usando a barra/.test(R.semBarra), "na soma, resposta sem barra devia pedir fração: " + R.semBarra);
    ok(R.est === "comprovada,sozinho,construcao,nova" && R.prox.k === "num" && R.prox.modo === "rev" && R.cart2.urg && R.due === R.hj, "estados da recuperação ou revisão de 3 dias: " + JSON.stringify([R.est, R.prox, R.due]));
    ok(/revisão de hoje/i.test(R.btn) && R.revQ === "rev,rev" && R.revFase === "q", "a revisão não abriu direto nas questões sem dica: " + JSON.stringify([R.btn, R.revQ, R.revFase]));
  },
  "Fração é um número: aula m01a com reta de 0 a 2 no bloco da fração maior que 1 e a diferença entre o número e o “de”": async (p) => {
    const R = await p.evaluate(() => { closeSheet(); openLicao("m01a"); vxMontar(document.querySelector("#shb")); const r = document.querySelector('#shb .vx[data-vx="fracnum"]'), L = licao("m01a");
      const o = { tem: !!r && L.blocos[2].visual === "fracnum", bloco: L.titulo + " | " + L.blocos[2].t, out: r.querySelector(".vx-saida").textContent, aria: r.querySelector("svg").getAttribute("aria-label") };
      r.querySelector('[data-vxa="q:4"]').click(); for (let k = 0; k < 3; k++) r.querySelector('[data-vxa="d:p:-1"]').click(); o.out2 = r.querySelector(".vx-saida").textContent; o.aria2 = r.querySelector("svg").getAttribute("aria-label");
      for (let k = 0; k < 12; k++) r.querySelector('[data-vxa="d:p:1"]').click(); o.max = r._vx.p; o.bs = L.qs.map(q => q.b).every(b => b >= 1 && b <= L.blocos.length); closeSheet(); return o; });
    ok(R.tem && /Fração é um número \| Fração maior que 1/.test(R.bloco), "o bloco 3 da aula m01a não tem a reta da fração: " + JSON.stringify(R.bloco));
    ok(/= 7 ÷ 5 = 1,4/.test(R.out) && /depois do 1/.test(R.out) && /Passa de 1/.test(R.out) && /7\/5 de 120 sacas = 120 ÷ 5 × 7 = 168 sacas/.test(R.out) && /1,4/.test(R.aria), "7/5 na reta: valor, lugar ou o “de” errados: " + R.out);
    ok(/= 3 ÷ 4 = 0,75/.test(R.out2) && /entre a metade e 1/.test(R.out2) && /R\$ 0,75/.test(R.out2) && /90 sacas/.test(R.out2) && R.max === 8 && R.bs, "3/4 na reta, o limite de 2 inteiros ou as questões apontando blocos: " + JSON.stringify([R.out2, R.max]));
  },
  "Treino relâmpago de frações e decimais: pergunta de tamanho antes da conta, alternativas que vêm dos erros comuns, erro de primeira no Reforço e Está na aula marcado à mão": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); });
    const R = await p.evaluate(() => {
      const o = {}, ruins = [];
      for (let n = 0; n < 200; n++) vxSdRodada().forEach(it => { const c = it.o.filter(x => x[1]).length, ts = it.o.map(x => x[0]); if (c !== 1 || new Set(ts).size !== ts.length) ruins.push(it.q); });
      o.ruins = ruins.length;
      const a = vxSdA(["0.75", 3, 4])[1], DD = vxSdD(0.25, 4, 7.5), d = DD[1], d0 = DD[0], E = vxSdE(0.75, 7, VX_SD_CTX[1]), b = vxSdB(["0.4", 2, 5]);
      const fb = (it, t) => (it.o.find(x => x[0] === t) || [, , "SEM"])[2];
      o.a = [a.o.find(x => x[1])[0], fb(a, "7/5")]; o.d = [d.o.find(x => x[1])[0], fb(d, "18,75"), fb(d, "1,875")]; o.b = [b[0].o.find(x => x[1])[0], b[1].o.find(x => x[1])[0], fb(b[1], "2,5")];
      o.din = b[0].o.find(x => x[1])[2]; o.d30 = [d0.o.find(x => x[1])[0], d0.o.find(x => x[1])[2], d0.q]; o.e = [E[0].o.find(x => x[1])[0], E[1].o.find(x => x[1])[0], E[1].q]; o.d1 = d.q;
      o.assert = []; for (let n = 0; n < 100; n++) vxSdRodada().forEach(it => it.o.forEach(x => { if (/você (fez|dividiu|multiplicou|somou|esqueceu|juntou)|essa conta foi/i.test(x[2])) o.assert.push(x[2]); })); o.tam = vxSdRodada().length;
      const b4 = vxSdB(["0.25", 1, 4])[1]; o.circ = b4.o.filter(x => !x[1]).map(x => x[2]).filter(t => /(\d,\d+) = \1\b|≈ [\d,]+ ≈/.test(t));
      o.nao = fb(E[1], "0,7"); o.meio = vxSdTam("1/2", 0.5, 0.75, "0,75");
      closeSheet(); openLicao("m01e"); vxMontar(document.querySelector("#shb")); const r = document.querySelector('#shb .vx[data-vx="sentido"]'); o.tem = !!r;
      const sp = t => t.replace(/\u00a0/g, " ").trim(); o.fixa = r._vx.B.filter(x => x.fixa).every(x => x.o.map(y => sp(y[0])).join("|") === VX_SD_FX.join("|")); o.ordTela = !r._vx.B[0].fixa || [...r.querySelectorAll(".vq-o")].map(b => sp(b.textContent)).join("|") === VX_SD_FX.join("|"); const it = r._vx.B[0], k = it.o.findIndex(x => !x[1]); o.ordTela = it.fixa ? [...r.querySelectorAll(".vq-o")].map(b => b.textContent.trim()).join("|") === VX_SD_FX.join("|").replace(/ /g, "\u00a0").replace(/R\$\u00a0/g, "R$\u00a0") || [...r.querySelectorAll(".vq-o")].map(b => b.textContent.trim().replace(/\u00a0/g, " ")).join("|") === VX_SD_FX.join("|") : true; r.querySelector(`.vq-o[data-k="${k}"]`).click();
      o.fb = (r.querySelector(".vq-fb") || {}).textContent || ""; o.erro = (M.erros || []).filter(e => e.id === "elab-m01e-" + it.id && !e.ok && e.treino && e.lab === "sentido").length;
      r.querySelector(`.vq-o[data-k="${it.o.findIndex(x => x[1])}"]`).click(); r.querySelector('[data-vxa="qn"]').click(); o.n2 = r.querySelector(".vq-n").textContent;
      const Lc = licao("m01c"), Lb = licao("m01b"), Le = licao("m01e"), qi = (L, re) => L.qs.findIndex(q => re.test(q.p)); o.onde = [[Lc, /0,75 corresponde/], [Lb, /ordem crescente dos números 0,5/], [Le, /7,5 kg de sementes em pacotes/]].map(([L, re]) => L.blocos[dgOnde(L, "x", qi(L, re))].t);
      o.base = DG_BASES.dec.lab;
      return o;
    });
    ok(R.ruins === 0, "treino relâmpago: alguma rodada saiu com mais de uma certa ou alternativas repetidas: " + R.ruins);
    ok(R.a[0] === "3/4" && /acima de 1/.test(R.a[1]) && /Não pode ser/.test(R.a[1]), "0,75 em fração: a certa não é 3/4 ou o 7/5 não mostrou que passa de 1: " + JSON.stringify(R.a));
    ok(R.d[0] === "30" && /não existe 18,75 moeda/.test(R.d[1]) && /Confira multiplicando: 18,75 × 0,25/.test(R.d[1]) && /MAIS que 7,5/.test(R.d[2]), "7,5 kg em pacotes de 0,25 kg: não deu 30 ou os erros comuns não foram explicados: " + JSON.stringify(R.d));
    ok(/R\$ 1,40 contra R\$ 0,75/.test(R.a[1]) && R.d30[0] === "30" && /4 moedas de 25 centavos/.test(R.d30[1]) && /Quantas moedas de 25 centavos há em R\$ 7,50/.test(R.d30[2]) && /mesma conta, escrita como divisão: 7,5 ÷ 0,25/.test(R.d1) && /40 centavos/.test(R.din), "Ponte do dinheiro: faltou traduzir 7/5, 7,5 ÷ 0,25 ou 2/5 para reais e centavos: " + JSON.stringify([R.a[1], R.d30, R.din]));
    ok(/Menor que 0,5/.test(R.b[0]) && R.b[1] === "0,4" && /ao contrário/.test(R.b[2]), "2/5: a pergunta de tamanho ou a conversão (0,4) falharam: " + JSON.stringify(R.b));
    ok(R.tem && /Não é/.test(R.fb) && R.erro === 1 && /Questão 2 de 10/.test(R.n2), "o treino não está na aula m01e, o erro de primeira não foi para o Reforço ou não avançou: " + JSON.stringify({ tem: R.tem, fb: R.fb.slice(0, 80), erro: R.erro, n2: R.n2 }));
    ok(R.circ.length === 0 && /Não existem 0,7 garrafas: garrafas saem inteiras/.test(R.nao) && /exatamente na metade/.test(R.meio), "explicações do treino: texto circular (0,14 = 0,14), garrafas sem concordância ou 0,5 fora da metade: " + JSON.stringify([R.circ, R.nao, R.meio]));
    ok(R.tam === 10 && R.assert.length === 0 && R.e[0] === "525 ÷ 75" && R.e[1] === "7" && /5,25 litros de leite divididos em garrafas de 0,75 litro\. Quantas garrafas\?/.test(R.e[2]), "divisão por decimal no treino: rodada sem 10 questões, explicação afirmando o que a pessoa fez, ou passo dos centavos errado: " + JSON.stringify([R.tam, R.assert.slice(0, 2), R.e]));
    ok(R.fixa && R.ordTela, "pergunta de tamanho: as opções devem vir na ordem da reta (menor que 0,5, entre 0,5 e 1, maior que 1)");
    ok(/Decimal para fração/.test(R.onde[0]) && /Ordenar números misturados/.test(R.onde[1]) && /regra de ouro da divisão/.test(R.onde[2]) && R.base === "sentido", "Está na aula: 0,75, a ordem 0,5; 2/5; 3/4 ou os pacotes apontam para o bloco errado, ou a base de decimais não usa o treino: " + JSON.stringify(R.onde) + " " + R.base);
  },
  "Laboratórios da etapa 5 (Português): leitura com lentes, vírgula, acento, concordância, verbos, pronomes e prática com explicação": async (p) => {
    const ab = (id, vx) => p.evaluate(([id, vx]) => { closeSheet(); openLicao(id); }, [id, vx]);
    const S = (vx, pr) => `#shb .vx[data-vx="${vx}"]${pr !== undefined ? `[data-p="${pr}"]` : ""}`;
    const txt = (s, sub) => p.evaluate(([s, sub]) => { const e = document.querySelector(s + " " + sub); return e ? e.textContent.replace(/\s+/g, " ") : "SEM " + sub; }, [s, sub]);
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); }); await ab("p11");
    const C = S("compreensao"); await p.click(C + ' [data-vxa="l:inf"]'); await p.click(C + ' [data-vxa="s"][data-i="3"]'); const lente = await txt(C, ".vx-saida");
    await p.click(C + ' [data-vxa="qo"][data-k="0"]'); const e1 = await txt(C, ".vq-fb"), ev1 = await p.evaluate(s => document.querySelector(s + ' [data-vxa="s"][data-i="1"]').className, C);
    await p.focus(C + ' [data-vxa="qo"][data-k="1"]'); await p.keyboard.press("Enter"); const e2 = await txt(C, ".vq-fb"), ev2 = await p.evaluate(s => document.querySelector(s + ' [data-vxa="s"][data-i="3"]').className, C), foco = await p.evaluate(() => document.activeElement && document.activeElement.dataset.vxa);
    ok(/Inferência/.test(lente) && /mais um’ = houve outros/.test(lente) && /Contradiz o texto/.test(e1) && /ev-err/.test(ev1) && /Certo/.test(e2) && /ev-ok/.test(ev2) && foco === "qn", "leitura com lentes: a lente, a prova no texto, a explicação do erro ou o foco no 'Próxima' falharam: " + JSON.stringify({ lente: lente.slice(0, 80), e1: e1.slice(0, 60), ev1, e2: e2.slice(0, 40), ev2, foco }));
    await ab("p06"); const P = S("pontuacao", "ouro"); const p0 = await txt(P, ".vx-saida"); await p.click(P + ' [data-vxa="pv"][data-j="0"]'); const p1 = await txt(P, ".vx-saida");
    await p.click(P + ' [data-vxa="ex"][data-k="0"]'); const v0 = await txt(P, ".vx-saida"); await p.click(P + ' [data-vxa="pv"][data-j="0"]'); const v1 = await txt(P, ".vx-saida");
    ok(!/Erro/.test(p0) && /ponte, responderam/.test(p0) && /A explicação aparece depois/.test(p0) && /Correto/.test(p1) && /Vamos comer crianças!/.test(v0) && !/Muda o sentido/.test(v0) && /Vamos comer, crianças!/.test(v1) && /Vocativo/.test(v1), "vírgula: a regra de ouro ou o vocativo não mudaram de leitura: " + [p0, p1, v0, v1].map(x => x.slice(0, 50)).join(" | "));
    await ab("p09"); const A = S("acento"); await p.click(A + ' [data-vxa="sb"][data-i="0"]'); const a0 = await txt(A, ".vx-saida"); await p.click(A + ' [data-vxa="sb"][data-i="1"]'); const a1 = await txt(A, ".vx-saida"); await p.click(A + ' [data-vxa="ac:1"]'); const a2 = await txt(A, ".vx-saida");
    ok(/sílaba fraca/.test(a0) && /Oxítona/.test(a1) && /Certo: leva acento\. Escreve-se café/.test(a2), "acentuação: tônica, classificação ou regra falharam: " + [a0, a1, a2].map(x => x.slice(0, 60)).join(" | "));
    await ab("p02"); const K = S("concordancia", ""); await p.click(K + ' [data-vxa="g:1"]'); await p.click(K + ' [data-vxa="n:1"]'); const k1 = await txt(K, ".vx-ccf"), k2 = await txt(K, ".vx-saida");
    await p.click(K + ' [data-vxa="m:er"]'); await p.click(K + ' [data-vxa="cw"][data-i="1"]'); await p.click(K + ' [data-vxa="cw"][data-i="0"]'); const k3 = await txt(K, ".vx-saida");
    await p.click(K + ' [data-vxa="m:lg"]'); await p.click(K + ' [data-vxa="qo"][data-k="1"]'); const k4 = await txt(K, ".vq-fb");
    ok(/As.*alunas.*dedicadas.*estudam\./.test(k1) && /estuda → estudam/.test(k2) && /Faltaram/.test(k3) && /Quem estava\? A lista/.test(k4), "concordância: frase que muda, caça ao erro ou sujeito longe falharam: " + [k1, k2, k3, k4].map(x => x.slice(0, 70)).join(" | "));
    await ab("p05"); const V = S("verbos", ""); await p.click(V + ' [data-vxa="vb:3"]'); await p.click(V + ' [data-vxa="t:perf"]'); const irr = await p.evaluate(s => document.querySelectorAll(s + " .vx-cj .irr").length, V);
    const Z = S("verbos", "voz"); await p.click(Z + ' [data-vxa="vt:fut"]'); await p.click(Z + ' [data-vxa="o:1"]'); await p.click(Z + ' [data-vxa="ag:1"]');
    const vz = await p.evaluate(s => { const r = document.querySelector(s); vxPara(r, r._vx); vxIr(r, r._vx, r._vx.n - 1); return r.querySelector(".vx-saida").textContent.replace(/\s+/g, " "); }, Z);
    ok(irr === 6 && /As entrevistas serão realizadas pelos recenseadores/.test(vz) && /Realizar-se-ão as entrevistas/.test(vz), "verbos: FAZER no perfeito não ficou todo irregular ou a passiva no futuro plural saiu errada: " + JSON.stringify({ irr, vz: vz.slice(0, 200) }));
    await ab("p03"); const PC = S("pronomes", "col"); await p.click(PC + ' [data-vxa="qo"][data-k="1"]'); const c1 = await txt(PC, ".vq-fb"); await p.click(PC + ' [data-vxa="qo"][data-k="0"]'); const c2 = await txt(PC, ".vq-fb");
    ok(/✗ Não é “Não preocupe-se”/.test(c1) && /Próclise/.test(c2) && /atrai/.test(c2), "colocação: sem explicação do erro ou da próclise: " + c1.slice(0, 80) + " | " + c2.slice(0, 80));
    await ab("p10"); const tabs = await p.evaluate(() => [...document.querySelectorAll('#shb .vx[data-vx="sentidos"]')].map(r => r.dataset.p));
    const par = await txt(S("sentidos", "par"), ".vx-sv"), hom = await txt(S("sentidos", "hom"), ".vx-sv");
    ok(tabs.join(",") === "sin,hom,par" && /Parônimos não são homônimos/.test(par) && !/comprimento/.test(hom) && /Homófonos/.test(hom), "significação: homônimos e parônimos não ficaram separados: " + JSON.stringify(tabs));
    await ab("p07"); const Q = S("sequencia", ""); await p.evaluate(s => { const r = document.querySelector(s); r._vx.ord = [0, 1, 2, 3, 4]; }, Q); await p.click(Q + ' [data-vxa="conf"]'); const q1 = await txt(Q, ".vx-saida");
    ok(/Ordem certa/.test(q1), "sequência: a ordem certa não foi reconhecida: " + q1.slice(0, 80));
    const emb = await p.evaluate(() => { const pos = new Set(); for (let i = 0; i < 12; i++) { closeSheet(); openLicao("p08"); vxMontar(document.querySelector("#shb")); pos.add([...document.querySelectorAll('#shb .vx[data-vx="ortografia"] .vq-o')].findIndex(b => b.dataset.k === "0")); } return pos.size; });
    await ab("p08"); const O = S("ortografia"); for (let i = 0; i < 7; i++) { if (i === 0) await p.click(O + ' .vq-o[data-k="1"]'); await p.click(O + ' .vq-o[data-k="0"]'); await p.click(O + ' [data-vxa="qn"]'); }
    const rev = await txt(O, ".vq"); ok(emb > 1 && /6 de 7/.test(rev) && /Exceção vem de exceto/.test(rev), "prática: as opções não mudam de lugar ou o fim não mostrou a regra da questão errada: " + JSON.stringify({ emb, rev: rev.slice(0, 160) }));
    const coer = await p.evaluate(() => { const o = {}; closeSheet(); openLicao("p08"); vxMontar(document.querySelector("#shb")); let r = document.querySelector('#shb .vx[data-vx="ortografia"]'); r.querySelector('[data-vxa="aba:z"]').click(); o.z = r.querySelector(".vx-orr").textContent;
      closeSheet(); openLicao("p11"); vxMontar(document.querySelector("#shb")); r = document.querySelector('#shb .vx[data-vx="compreensao"]'); r.querySelector('[data-vxa="qo"][data-k="2"]').click(); o.cit = r.querySelector(".vq-fb").textContent; o.nq = VX_TXQ.length; o.ce = VX_CE.length; o.adi = VQ_CON.some(q => /além disso/.test(q.o[0][0])); return o; });
    ok(/-eza/.test(coer.z) && /Extrapola/.test(coer.cit) && /frase 4: “Quando o recenseador chegou/.test(coer.cit) && coer.nq === 4 && coer.ce === 9 && coer.adi, "coerência aula × laboratório: falta S/Z, a citação da frase-prova, a questão do pronome, os casos de concordância nominal ou a adição: " + JSON.stringify(coer).slice(0, 220));
    const rf = await p.evaluate(() => { closeSheet(); const L = licao("p06"); M.erros = [{ proj: PID(), id: "etr-p06-0", d: "2026-12-07", mat: "Língua Portuguesa", topic: "x", p: L.qs[0].p, minha: "", certa: "", e: "", ok: false }]; openReforcoAssunto("L:p06"); return [...document.querySelectorAll("#rf-estudo .vx[data-vx]")].map(x => x.dataset.vx); });
    ok(rf.includes("pontuacao"), "o Reforço de pontuação não trouxe o laboratório da vírgula: " + JSON.stringify(rf));
  },
  "Laboratórios: crase, texto de instrução, prever antes de ver, prática no Reforço como treino e índice das aulas longas": async (p) => {
    const S = (vx, pr) => `#shb .vx[data-vx="${vx}"]${pr !== undefined ? `[data-p="${pr}"]` : ""}`;
    const ab = id => p.evaluate(id => { closeSheet(); openLicao(id); vxMontar(document.querySelector("#shb")); }, id);
    const txt = (s, sub) => p.evaluate(([s, sub]) => { const e = document.querySelector(s + " " + sub); return e ? e.textContent.replace(/\s+/g, " ") : "SEM " + sub; }, [s, sub]);
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); M.erros = []; });
    // 1. crase: escolher antes, depois o teste do masculino
    await ab("p01"); const labs = await p.evaluate(() => [...document.querySelectorAll("#shb .vx[data-vx]")].map(r => r.dataset.vx + ":" + (r.dataset.p || "")));
    const CR = S("crase", ""); const f0 = await txt(CR, ".vx-crp"); await p.click(CR + ' [data-vxa="cr"][data-v="a"]'); const c1 = await txt(CR, ".vx-saida"), t1 = await txt(CR, ".vx-crp");
    const fala = await p.evaluate(s => [...document.querySelectorAll(s + ' [data-vxa="cr"]')].map(b => b.getAttribute("aria-label") + "|" + b.className), CR);
    await p.click(CR + ' [data-vxa="crp"]'); await p.click(CR + ' [data-vxa="crp"]'.replace("crp", "cr") + '[data-v="à"]'); const c2 = await txt(CR, ".vx-saida"), n2 = await txt(CR, ".vx-crn");
    await p.click(CR + ' [data-vxa="crp"]'); await p.click(CR + ' [data-vxa="cr"][data-v="a"]'); const c3 = await txt(CR, ".vx-saida"), t3 = await txt(CR, ".vx-crp");
    const CC = S("crase", "casos"); await p.click(CC + ' [data-vxa="c:pro"]'); const cc = await txt(CC, ".vx-crc"); const fac = await p.evaluate(() => VQ_CR.filter(q => q.o.filter(o => o[1]).length === 2).length);
    ok(labs.join(",") === "regencia:ver,regencia:nom,crase:,crase:casos" && /Fui lacuna feira\./.test(f0) && /✗ Você escolheu “a”/.test(c1) && /Tem crase/.test(c1) && /Fui ao mercado/.test(t1) && /preposição/.test(t1)
      && /✓ Certo/.test(c2) && /acertos de primeira: 1/.test(n2) && /Sem crase/.test(c3) && /Apareceu só o/.test(t3) && /a pé, a cavalo/.test(cc) && fac === 2 && /errada: a, sem acento\|.*errada/.test(fala[0]) && /certa: à, com crase\|.*certa/.test(fala[1]),
      "crase: o teste do masculino, a contagem ou os casos falharam: " + JSON.stringify({ labs, f0: f0.slice(0, 40), c1: c1.slice(0, 60), t1: t1.slice(0, 80), c2: c2.slice(0, 30), n2, c3: c3.slice(0, 60), t3: t3.slice(0, 120), cc: cc.slice(0, 60), fac, fala }));
    // 2. texto de instrução: lentes, deve × pode e a frase-prova citada
    await ab("p11"); const I = S("instrucao"); await p.click(I + ' [data-vxa="l:cnd"]'); await p.click(I + ' [data-vxa="s"][data-i="6"]'); const ic = await txt(I, ".vx-saida");
    await p.click(I + ' [data-vxa="qo"][data-k="1"]'); const ie = await txt(I, ".vq-fb"), iev = await p.evaluate(s => document.querySelector(s + ' [data-vxa="s"][data-i="3"]').className, I), nota = await txt(I, ".vx-palco");
    const lab2 = await p.evaluate(() => [...document.querySelectorAll("#shb .vx[data-vx]")].map(r => r.dataset.vx).join(","));
    ok(lab2 === "compreensao,instrucao" && /Exceção: exceto quando/.test(ic) && /Troca “pode” por “deve”/.test(ie) && /frase 4: “Em seguida, deixe o aviso/.test(ie) && /ev-err/.test(iev) && /Orientação de campo/.test(nota),
      "texto de instrução: lente de condição, explicação deve × pode ou frase-prova falharam: " + JSON.stringify({ lab2, ic: ic.slice(0, 60), ie: ie.slice(0, 160), iev }));
    // 3. prever antes de ver: vírgula
    await ab("p06"); const P = S("pontuacao", "ouro"); const d0 = await p.evaluate(s => document.querySelector(s + ' [data-vxa="v"]').getAttribute("aria-disabled"), P), np = await p.evaluate(s => document.querySelectorAll(s + ' [data-vxa="pv"]').length, P);
    await p.click(P + ' [data-vxa="v"]', { force: true }); const ainda = await txt(P, ".vx-saida"), aviso = await txt(P, ".vx-prst");
    await p.click(P + ' [data-vxa="pv"][data-j="1"]'); const pr = await txt(P, ".vx-prev"), ps = await txt(P, ".vx-saida"), d1 = await p.evaluate(s => document.querySelector(s + ' [data-vxa="v"]').getAttribute("aria-disabled"), P);
    await p.click(P + ' [data-vxa="v"]'); const pv2 = await txt(P, ".vx-saida");
    ok(d0 === "true" && np === 3 && !/Erro/.test(ainda) && /A explicação aparece depois/.test(ainda) && /Responda a previsão primeiro/.test(aviso) && /✗ Previsão errada/.test(pr) && /continua com erro/.test(pr) && /O certo: fica correta/.test(pr) && /Correto/.test(ps) && d1 === null && /Erro/.test(pv2),
      "prever na vírgula: a vírgula não esperou a previsão ou a previsão não foi conferida: " + JSON.stringify({ d0, np, ainda: ainda.slice(0, 90), aviso, pr: pr.slice(0, 120), ps: ps.slice(0, 30), d1, pv2: pv2.slice(0, 30) }));
    // 3b. prever antes de ver: concordância (marcar as palavras que vão mudar)
    await ab("p02"); const K = S("concordancia", ""); await p.click(K + ' [data-vxa="pw"][data-j="1"]'); await p.click(K + ' [data-vxa="pw"][data-j="3"]'); const kp = await txt(K, ".vx-ccp");
    await p.click(K + ' [data-vxa="n:1"]'); const k1 = await txt(K, ".vx-saida");
    for (const j of [0, 1, 2]) await p.click(K + ` [data-vxa="pw"][data-j="${j}"]`); await p.click(K + ' [data-vxa="g:1"]'); const k2 = await txt(K, ".vx-saida");
    ok(/marcou 2 palavras/.test(kp) && /Previsão incompleta/.test(k1) && /acertou 2 de 4/.test(k1) && /não marcou: Os, dedicados/.test(k1) && /✓ Previsão certa/.test(k2) && /acertou 3 de 3/.test(k2),
      "prever na concordância: a conferência das palavras marcadas falhou: " + JSON.stringify({ kp, k1: k1.slice(0, 160), k2: k2.slice(0, 80) }));
    // 4. erro de primeira na prática vai ao Reforço como treino; acertar de primeira depois resolve
    const rf = await p.evaluate(() => { M.erros = []; closeSheet(); openLicao("p08"); vxMontar(document.querySelector("#shb")); const r = document.querySelector('#shb .vx[data-vx="ortografia"]');
      r.querySelector('.vq-o[data-k="1"]').click(); r.querySelector('.vq-o[data-k="0"]').click(); const e0 = (M.erros || []).find(x => /^elab-p08-/.test(x.id)), e = e0 && { treino: e0.treino, mat: e0.mat, topic: e0.topic, minha: e0.minha, ok: e0.ok }, n1 = M.erros.length;
      closeSheet(); openReforco(); const lista = document.querySelector("#shb").textContent.replace(/\s+/g, " ");
      closeSheet(); openLicao("p08"); vxMontar(document.querySelector("#shb")); const r2 = document.querySelector('#shb .vx[data-vx="ortografia"]'); r2.querySelector('.vq-o[data-k="0"]').click();
      return { n1, e, lista: /de treino/.test(lista) && /entram marcados como treino/.test(lista), ok2: M.erros.find(x => /^elab-p08-/.test(x.id)).ok, por: M.erros[0].porque }; });
    ok(rf.n1 === 1 && rf.e && rf.e.treino === true && rf.e.mat === "Língua Portuguesa" && /Ortografia/.test(rf.e.topic) && rf.e.ok === false && rf.lista && rf.ok2 === true && /de primeira no laboratório/.test(rf.por),
      "prática no Reforço: o erro de primeira não entrou como treino ou não saiu ao acertar depois: " + JSON.stringify(rf));
    // 5. índice nas aulas com 3 ou mais laboratórios
    const ix = await p.evaluate(() => { const o = {}; for (const id of ["m08", "p01", "p06"]) { closeSheet(); openLicao(id); o[id] = document.querySelectorAll('#tr-ind [data-ta="lab"]').length; } return o; });
    await ab("m08"); await p.click('#tr-ind [data-ta="lab"][data-i="4"]'); const fo = await p.evaluate(() => document.activeElement && document.activeElement.closest("section") && document.activeElement.closest("section").id);
    await p.click('#tr-b4 [data-ta="ind"]'); const fo2 = await p.evaluate(() => document.activeElement && document.activeElement.dataset.ta);
    ok(ix.m08 === 5 && ix.p01 === 4 && ix.p06 === 0 && fo === "tr-b4" && fo2 === "lab", "índice: a lista de laboratórios ou o salto até eles falharam: " + JSON.stringify({ ix, fo, fo2 }));
  },
  "Reforço pela causa do erro: pista do app, por que errei, base, técnica de prova, IA e onde está na aula": async (p) => {
    // 1. o caso do Renner: escala 1:50.000, marcou 5 km (a certa é 500 m)
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); M.erros = []; SAMPLE = null;
      openLicao("t07"); FLOW.tela = "teste"; const L = licao("t07"); FLOW.ordem.forEach(o => FLOW.resp[o.i] = L.qs[o.i].c); FLOW.resp[0] = 2; FLOW.next();
      return { pista: (document.querySelector(".dg-pista") || {}).textContent || "", onde: (document.querySelector(".dg-onde") || {}).textContent || "", sug: [...document.querySelectorAll(".dg-op.sug")].map(b => b.dataset.dgc).join(), base: document.querySelector(".dg-base").hidden, n: document.querySelectorAll(".dg").length, ia: !!document.querySelector(".dg-ia") }; });
    ok(/5 km é 10 vezes maior que 500 m/.test(a.pista) && /conversão de unidade/.test(a.pista) && /bloco 3, Escala/.test(a.onde) && a.sug === "base" && a.base === true && a.n === 1 && !a.ia, "teste da aula: a pista do erro (conversão) ou o lugar na aula não apareceram: " + JSON.stringify(a));
    await p.click('.dg [data-dgc="base"]'); await p.click('.dg [data-dgc="padrao"]');
    const b = await p.evaluate(() => ({ c: M.erros[0].diag.c.join(), base: M.erros[0].diag.base, lab: M.erros[0].diag.lab, rota: document.querySelector(".dg-rota").textContent, sel: document.querySelector("[data-dgb]").value, vis: !document.querySelector(".dg-base").hidden, pr: [...document.querySelectorAll(".dg [data-dgc]")].filter(x => x.getAttribute("aria-pressed") === "true").length }));
    ok(b.c === "base,padrao" && b.base === "conv" && b.lab === "escada:comp" && b.sel === "conv" && b.vis && b.pr === 2 && /Base: Conversão de medidas · Padrão das alternativas/.test(b.rota), "marcar a causa não salvou a base nem mostrou o que vai treinar: " + JSON.stringify(b));
    // 2. Reforço separa pela causa (o assunto t07 não volta, porque ele entendeu o assunto)
    const c = await p.evaluate(() => { closeSheet(); openReforco(); return { itens: [...document.querySelectorAll(".list [data-rf]")].map(x => x.dataset.rf).join(), rx: document.querySelector(".dg-rx").textContent, alvo: document.querySelector(".dg-rx [data-rf]").dataset.rf, nota: document.querySelector("#shb .note").textContent }; });
    ok(/B:conv/.test(c.itens) && /H:padrao/.test(c.itens) && !/L:t07/.test(c.itens) && /1 Base/.test(c.rx) && /1 Padrão das alternativas/.test(c.rx) && /é uma base que faltou/.test(c.rx) && c.alvo === "B:conv" && /2 frentes de treino/.test(c.nota), "o Reforço não separou o erro pela causa: " + JSON.stringify(c));
    await p.click('.dg-rx [data-rf="B:conv"]'); await p.waitForTimeout(60);
    const d = await p.evaluate(() => ({ k: FLOW.k, sec: [...document.querySelectorAll("#rf-estudo .rf-sec h3")].map(h => h.textContent).join("|"), lab: !!document.querySelector('#rf-estudo figure[data-vx="escada"][data-p="comp"]'), dims: FLOW.qs.map(q => q.b.key.split(":")[1] + "/" + (dgMedida(q.b.o[q.b.c]) || {}).dim).join(), card: !!document.querySelector("#shb .cad-it .dg") }));
    ok(d.k === "B:conv" && /Por que esta base/.test(d.sec) && d.lab && /^(m08\/comp,?){3}$/.test(d.dims) && d.card, "a frente da base não estudou nem treinou conversão de comprimento: " + JSON.stringify(d));
    const e = await p.evaluate(() => { FLOW.next(); FLOW.qs.forEach((q, n) => FLOW.resp[n] = q.b.c); FLOW.next(); const e = M.erros.find(x => x.id === "etr-t07-0"); return { msg: document.querySelector("#rf-msg").textContent, ok: e.ok, feitas: (e.feitas || []).join(), g: reforcoGrupos().map(x => x.k).join() }; });
    ok(/Frente concluída/.test(e.msg) && /Padrão das alternativas/.test(e.msg) && e.ok === false && e.feitas === "B:conv" && e.g === "H:padrao", "passar na base não deixou o erro esperando a outra causa: " + JSON.stringify(e));
    // 3. técnica do padrão: alternativas cobertas até resolver
    const f = await p.evaluate(() => { openReforcoAssunto("H:padrao"); const est = document.querySelector("#rf-estudo").textContent; FLOW.next(); return { est: /Cubra as alternativas/.test(est), gates: FLOW.qs.map(q => q.gate).join(), opts: document.querySelectorAll("#shb .opt").length, bt: document.querySelectorAll('[data-rg="ab"]').length }; });
    await p.click('[data-rg="ab"][data-n="0"]');
    const g = await p.evaluate(() => ({ o0: document.querySelectorAll('[data-rq="0"]').length, o1: document.querySelectorAll('[data-rq="1"]').length, foco: document.activeElement && document.activeElement.dataset.rq }));
    ok(f.est && f.gates === "cobrir,cobrir,cobrir" && f.opts === 0 && f.bt === 3 && g.o0 === 5 && g.o1 === 0 && g.foco === "0", "técnica do padrão: as alternativas não começaram cobertas: " + JSON.stringify({ f, g }));
    const h = await p.evaluate(() => { FLOW.qs.forEach((q, n) => { FLOW.ab[n] = true; FLOW.resp[n] = q.b.c; }); FLOW.next(); const e = M.erros.find(x => x.id === "etr-t07-0"); return { ok: e.ok, n: reforcoN(), msg: document.querySelector("#rf-msg").textContent }; });
    ok(h.ok === true && h.n === 0 && /Reforçado/.test(h.msg), "com as duas frentes feitas, o erro não saiu do Reforço: " + JSON.stringify(h));
    // 4. técnica de leitura: dizer o que a questão pede antes de ver as alternativas
    const i = await p.evaluate(() => { const e = M.erros.find(x => x.id === "etr-t07-0"); e.ok = false; e.feitas = []; e.diag.c = ["leitura"]; openReforcoAssunto("H:leitura"); FLOW.next(); return { gates: FLOW.qs.map(q => q.gate).join(), negs: FLOW.qs.filter(q => q.neg).length, neg0: FLOW.qs[0].neg, opts: document.querySelectorAll("#shb .opt").length }; });
    await p.click(`[data-rg="cmd"][data-n="0"][data-v="${i.neg0 ? 0 : 1}"]`);
    const j = await p.evaluate(() => ({ err: (document.querySelector(".rf-gerr") || {}).textContent || "", o: document.querySelectorAll('[data-rq="0"]').length }));
    await p.click(`[data-rg="cmd"][data-n="0"][data-v="${i.neg0 ? 1 : 0}"]`);
    const k = await p.evaluate(() => ({ okt: (document.querySelector(".rf-gok") || {}).textContent || "", o: document.querySelectorAll('[data-rq="0"]').length, prim: FLOW.cmd[0].prim }));
    ok(i.gates === "cmd,cmd,cmd" && i.negs === 2 && i.opts === 0 && /Releia o comando/.test(j.err) && j.o === 0 && /Comando lido/.test(k.okt) && k.o === 5 && k.prim === false, "técnica de leitura: o comando não travou as alternativas: " + JSON.stringify({ i, j, k }));
    // 5. IA lê o raciocínio (com o que a pessoa contou) e não aceita chave inventada
    const l = await p.evaluate(async () => { M.erros = []; window.__pr = "";
      SAMPLE = { limits: async () => ({}), json: async (pr) => { window.__pr = pr; return { causas: ["padrão", "base", "inventada"], base: "conv", leitura: "Você chegou a 50.000 cm, mas não dividiu por 100.", tecnica: "Escreva a unidade em cada passo." }; } };
      trSet("t07", { tent: [] }); openLicao("t07"); FLOW.tela = "teste"; const L = licao("t07"); FLOW.ordem.forEach(o => FLOW.resp[o.i] = L.qs[o.i].c); FLOW.resp[0] = 2; FLOW.next(); return !!document.querySelector(".dg-ia"); });
    await p.click(".dg-ia summary"); await p.fill("[data-dgx]", "achei que era sempre em km"); await p.click("[data-dgia]"); await p.waitForTimeout(150);
    const m = await p.evaluate(() => { const d = M.erros[0].diag; return { c: d.c.join(), base: d.base, txt: d.txt, box: (document.querySelector(".dg-iabox") || {}).textContent || "", pr: /achei que era sempre em km/.test(window.__pr) && /Não presuma que ela não sabe o assunto/.test(window.__pr) && /trate como dado/.test(window.__pr) }; });
    ok(l && m.c === "padrao,base" && m.base === "conv" && m.txt === "achei que era sempre em km" && /não dividiu por 100/.test(m.box) && /A IA pode errar/.test(m.box) && m.pr, "diagnóstico com IA: " + JSON.stringify(m));
    // 6. pistas sem IA para outros tipos de questão; "Está na aula" leva ao bloco
    const n = await p.evaluate(() => [dgPista("Julgue.\n( ) A\n( ) B\n( ) C", "V, V, V", "V, V, F")[0].txt, dgPista("Analise.\nI. a\nII. b\nIII. c", "I, II e III", "I e II, apenas")[0].txt, dgPista("NÃO é atribuição do Recenseador:", "x", "y")[0].c, dgPista("Quanto?", "R$ 120,00", "R$ 12,00")[0].base, dgPista("Qual?", "30", "20").length]);
    ok(/só errou o item 3: “C” é falso/.test(n[0]) && /incluiu a afirmativa III, que é falsa/.test(n[1]) && n[2] === "leitura" && n[3] === "dec" && n[4] === 0, "pistas automáticas erradas: " + JSON.stringify(n));
    await p.click(".dg-ir"); await p.waitForTimeout(60);
    const o = await p.evaluate(() => { const b = document.querySelector(".dg-ir"), pn = document.getElementById(b.getAttribute("aria-controls")); return { tela: FLOW.tela, exp: b.getAttribute("aria-expanded"), vis: !pn.hidden, txt: pn.textContent.slice(0, 300), dg: document.querySelectorAll(".dg").length }; });
    ok(o.tela === "res" && o.exp === "true" && o.vis && /50\.000/.test(o.txt) && o.dg === 1, "“Está na aula” não abriu o bloco ali mesmo, sem perder o resultado: " + JSON.stringify(o));
    // 7. a aula ensina o que o teste cobra: satélite em lista com as cores; t14 com os três nomes do censo
    const q = await p.evaluate(() => { closeSheet(); openLicao("t07"); const s = [...document.querySelectorAll(".tr-bloco")].find(x => /Imagem de satélite/.test(x.querySelector("h3").textContent)); const li = s ? [...s.querySelectorAll("li")].map(x => x.textContent) : []; closeSheet(); openLicao("t14"); const t = [...document.querySelectorAll(".tr-bloco")].map(x => x.textContent).join(" "); return { li: li.length, cor: li.some(x => /pastagem em tons de verde/.test(x)), aq: /Aquícola: criação e multiplicação de plantas e animais/.test(t), ur: /rural ou urbana/.test(t) }; });
    ok(q.li === 4 && q.cor && q.aq && q.ur, "aulas sem o que o teste cobra (satélite, nomes do censo): " + JSON.stringify(q));
  },
  "Lacunas: o app e a IA descobrem o que falta, até fora do curso, e o Reforço ensina e treina": async (p) => {
    // 1. sem IA: o mesmo padrão em 2 erros de assuntos diferentes vira lacuna de base
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); M.erros = []; M.lacunas = []; M.lacunasBusca = {}; SAMPLE = null;
      M.erros.push({ proj: PID(), id: "x1", d: "2026-12-08", mat: "Matemática", topic: "Escala", p: "Num mapa 1:50.000, 1 cm no mapa é quanto no terreno?", minha: "5 km", certa: "500 m", e: "", ok: false },
        { proj: PID(), id: "x2", d: "2026-12-08", mat: "Matemática", topic: "Perímetro", p: "Uma cerca tem 15 trechos de 10 m. Qual o comprimento total?", minha: "1,5 km", certa: "150 m", e: "", ok: false });
      openReforco(); const pd = document.querySelector(".lc-pd"); return { pd: pd ? pd.textContent : "", bt: (document.querySelector("[data-lcp]") || {}).dataset?.lcp || "", lista: !!document.querySelector(".lc-l") }; });
    ok(/O app percebeu um padrão/.test(a.pd) && /em 2 erros/.test(a.pd) && a.bt === "conv" && !a.lista, "o padrão entre erros não apareceu no Reforço: " + JSON.stringify(a));
    await p.click('[data-lcp="conv"]'); await p.waitForTimeout(60);
    const b = await p.evaluate(() => { const l = M.lacunas[0]; const r = { k: FLOW.k, n: M.lacunas.length, base: l.base, eids: l.eids.join(), fonte: l.fonte, lac: M.erros.every(e => (e.diag.lac || []).includes(l.id)) }; closeSheet(); openReforco(); r.lista = [...document.querySelectorAll(".list [data-rf]")].map(x => x.textContent).join("|"); r.pd = document.querySelectorAll(".lc-pd").length; r.c = M.erros.map(e => e.diag.c.join() + ":" + e.diag.base).join(); return r; });
    ok(b.k === "B:conv" && b.n === 1 && b.base === "conv" && b.eids === "x1,x2" && b.fonte === "app" && b.lac && /Base: Conversão de medidas.*2 erros/.test(b.lista) && !/Escala|Perímetro/.test(b.lista) && b.c === "base:conv,base:conv" && b.pd === 0, "aplicar o padrão não criou a lacuna da base: " + JSON.stringify(b));
    // 2. IA num erro: acha a lacuna fora do curso (potências de 10) e junta com a de base que já existe
    const SAMP = () => { window.__prs = []; SAMPLE = { limits: async () => ({}), json: async (pr) => { window.__prs.push(pr);
      if (/AULA-PONTE/.test(pr)) return { titulo: "Potências de 10", explicacao: ["Cada vez que você multiplica por 10, ganha um zero.", "Dividir por 10 tira um zero."], passos: ["Conte os zeros.", "Compare com a resposta."], exemplos: [{ situacao: "Quanto é 5 × 100?", resolucao: "500: dois zeros." }],
        questoes: [{ p: "Quanto é 3 × 1.000?", o: ["3.000", "300", "30.000", "30", "3"], c: 0, e: "Três zeros." }, { p: "Quanto é 40 ÷ 10?", o: ["4", "40", "400", "0,4", "14"], c: 0, e: "Tira um zero." }, { p: "10 × 10 × 10 é:", o: ["1.000", "100", "30", "10.000", "300"], c: 0, e: "Três zeros." }, { p: "inválida", o: ["1", "2", "3", "4"], c: 0, e: "x" }] };
      if (/LACUNAS ESCONDIDAS/.test(pr)) return { resumo: "Seus erros mostram que números grandes confundem você.", lacunas: [{ nome: "Leitura de números grandes", base: "", aula: "", porque: "Nos erros 1 e 2 você trocou milhar por centena.", erros: [1, 2, 9] }, { nome: "Sem evidência nenhuma", erros: [] }] };
      return { causas: ["base"], base: "conv", leitura: "Você fez a conta, mas errou os zeros.", tecnica: "Escreva a unidade.", lacunas: [{ nome: "Potências de 10", base: "", aula: "", porque: "Você trocou 500 por 5.000." }, { nome: "Conversão de cm para m", base: "conv" }, { nome: "ab" }] }; } }; };
    await p.evaluate(SAMP);
    await p.evaluate(() => { trSet("t07", { tent: [] }); closeSheet(); openLicao("t07"); FLOW.tela = "teste"; const L = licao("t07"); FLOW.ordem.forEach(o => FLOW.resp[o.i] = L.qs[o.i].c); FLOW.resp[0] = 2; FLOW.next(); });
    await p.click(".dg-ia summary"); await p.click("[data-dgia]"); await p.waitForTimeout(150);
    const c = await p.evaluate(() => { const e = M.erros.find(x => x.id === "etr-t07-0"), fora = M.lacunas.find(l => !l.base && !l.aula); return { lcx: document.querySelectorAll(".dg-iabox [data-lcx]").length, box: (document.querySelector(".dg-iabox") || {}).textContent || "", rota: document.querySelector(".dg-rota").textContent, n: M.lacunas.length, fora: fora && fora.nome, lac: (e.diag.lac || []).length, conv: M.lacunas.find(l => l.base === "conv").eids.length, pr: /AULAS DO CURSO: .*t07: /.test(window.__prs[0]) && /LACUNAS/.test(window.__prs[0]) }; });
    ok(c.lcx === 2 && /Lacunas que este erro revelou/.test(c.box) && /Potências de 10/.test(c.box) && /fora do curso e da apostila/.test(c.box) && /aula-ponte/.test(c.box) && /Lacuna: Potências de 10/.test(c.rota) && c.n === 2 && c.fora === "Potências de 10" && c.lac === 2 && c.conv === 3 && c.pr, "a IA não registrou a lacuna fora do curso: " + JSON.stringify(c));
    // 3. a frente da lacuna fora do curso: aula-ponte da IA, 3 questões novas e só fecha com o treino
    const d = await p.evaluate(async () => { const l = M.lacunas.find(x => x.nome === "Potências de 10"); closeSheet(); openReforco(); const tem = [...document.querySelectorAll(".list [data-rf]")].some(b => b.dataset.rf === "X:" + l.id);
      openReforcoAssunto("X:" + l.id); await new Promise(r => setTimeout(r, 200));
      return { dg: document.querySelectorAll("#shb .dg").length, scroll: document.querySelector("#shb").scrollTop, tem, k: FLOW.k, qs: FLOW.qs.length, est: document.querySelector("#rf-estudo").textContent, next: document.querySelector("[data-sh=next]").textContent, intro: document.querySelector("#shb .q small").textContent, mat: FLOW.qs[0] && FLOW.qs[0].b.mat }; });
    ok(d.dg === 0 && d.tem && d.qs === 3 && /Aula-ponte/.test(d.est) && /Cada vez que você multiplica por 10/.test(d.est) && /fora do curso e da apostila/.test(d.est) && /Você trocou 500 por 5.000/.test(d.est) && /Treinar 3 questões/.test(d.next) && /não está no curso nem na apostila/.test(d.intro) && d.mat === "Lacuna", "a frente da lacuna não montou a aula-ponte e o treino: " + JSON.stringify(d));
    const e = await p.evaluate(() => { const k = FLOW.k, l = M.lacunas.find(x => x.nome === "Potências de 10"); FLOW.next(); const tx = document.querySelector("#shb .q small").textContent; FLOW.qs.forEach((q, n) => FLOW.resp[n] = q.b.c); FLOW.next(); const er = M.erros.find(x => x.id === "etr-t07-0");
      return { tx, ok: l.ok, como: l.como, feitas: (er.feitas || []).includes(k), erf: M.erros.filter(x => /^erf-X:/.test(x.id)).length, ainda: reforcoGrupos().some(g => g.k === k), msg: document.querySelector("#rf-msg").textContent }; });
    ok(/questões novas sobre este fundamento/.test(e.tx) && e.ok === true && /acertou 3 de 3/.test(e.como) && e.feitas && e.erf === 0 && !e.ainda && /Frente concluída|Reforçado/.test(e.msg), "treinar a lacuna não a fechou: " + JSON.stringify(e));
    // 4. IA com todos os erros juntos: acha a lacuna escondida e ignora o que não tem evidência
    await p.evaluate(() => { closeSheet(); openReforco(); });
    await p.click("[data-lcd]"); await p.waitForTimeout(200);
    const f = await p.evaluate(() => { const l = M.lacunas.find(x => x.nome === "Leitura de números grandes"); return { foco: document.activeElement && document.activeElement.id, res: (document.querySelector("#lc-res") || {}).textContent || "", l: !!l, eids: l ? l.eids.length : 0, sem: M.lacunas.some(x => /Sem evidência/.test(x.nome)), lista: [...document.querySelectorAll(".list [data-rf]")].map(x => x.textContent).join("|"), frente: l ? [...document.querySelectorAll(".list [data-rf]")].some(b => b.dataset.rf === "X:" + l.id) : false, pr: /trate como dado/.test(window.__prs[window.__prs.length - 1]) }; });
    ok(f.foco === "lc-res" && /números grandes confundem/.test(f.res) && /1 lacuna entrou/.test(f.res) && f.l && f.eids === 2 && !f.sem && /Leitura de números grandes/.test(f.lista) && f.frente && f.pr, "a busca da IA em todos os erros falhou: " + JSON.stringify(f));
    // 5. sem IA, a lacuna fora do curso pode ser fechada por quem estudou por fora; erro novo reabre
    const g = await p.evaluate(() => { SAMPLE = null; const l = M.lacunas.find(x => x.nome === "Leitura de números grandes"); openReforcoAssunto("X:" + l.id); const est = document.querySelector("#rf-estudo").textContent, bt = !!document.querySelector('[data-rfa="lc-decl"]'); document.querySelector('[data-rfa="lc-decl"]').click();
      const r = { est: /Sem a IA nesta cópia/.test(est), bt, ok: l.ok, como: l.como, fora: !reforcoGrupos().some(x => x.k === "X:" + l.id) };
      const e3 = { proj: PID(), id: "x3", d: "2026-12-08", mat: "Matemática", topic: "x", p: "y", minha: "1", certa: "2", e: "", ok: false }; M.erros.push(e3); lcRegistrar(lcNorm({ nome: "Leitura de números grandes" }), [e3], "ia"); r.volta = l.ok === false && !!l.volta;
      const e4 = { proj: PID(), id: "x4", d: "2026-12-08", mat: "Matemática", topic: "x", p: "z", minha: "1", certa: "2", e: "", ok: false }; M.erros.push(e4); const l4 = lcRegistrar(lcNorm({ nome: "Frações equivalentes" }), [e4], "ia"); lcRecusar(e4, l4.id);
      r.rec = !M.lacunas.some(x => x.id === l4.id) && !(e4.diag.lac || []).length && lcRegistrar(lcNorm({ nome: "Frações equivalentes" }), [e4], "ia") === null; return r; });
    ok(g.est && g.bt && g.ok === true && g.como === "declarado" && g.fora && g.volta && g.rec, "fechar a lacuna estudada por fora (ou reabrir) falhou: " + JSON.stringify(g));
    // 6. revisor: treino nunca repete questão já errada; resultado com muitos erros fica curto; o portão avisa o leitor de tela
    const h = await p.evaluate(() => { M.erros = []; M.lacunas = []; trSet("t07", { tent: [] }); closeSheet(); openLicao("t07"); FLOW.tela = "teste"; const L = licao("t07"); FLOW.ordem.forEach(o => FLOW.resp[o.i] = (L.qs[o.i].c + 1) % 5); FLOW.next();
      const r = { dg: document.querySelectorAll(".dg").length, mais: document.querySelectorAll("details.dg-mais").length };
      M.erros.forEach(e => e.diag = { c: ["padrao"] }); const ps = new Set(M.erros.map(e => norm(e.p).slice(0, 120))); const G = reforcoGrupos().find(x => x.k === "H:padrao"); r.rep = rfQuestoes(G).filter(q => ps.has(norm(q.b.p).slice(0, 120))).length;
      r.recente = rfQuestoes(G).filter(q => /^L:t07:[0-4]$/.test(q.b.key)).length; return r; });
    ok(h.dg === 5 && h.mais === 3 && h.rep === 0 && h.recente === 0, "treino repetiu questão errada ou o resultado não encolheu: " + JSON.stringify(h));
    await p.evaluate(() => { M.erros[0].diag = { c: ["leitura"] }; closeSheet(); openReforcoAssunto("H:leitura"); FLOW.next(); });
    const neg0 = await p.evaluate(() => FLOW.qs[0].neg);
    await p.click(`[data-rg="cmd"][data-n="0"][data-v="${neg0 ? 0 : 1}"]`); await p.waitForTimeout(120);
    const i = await p.evaluate(() => (document.querySelector("#rf-gaviso") || {}).textContent || "");
    ok(/Ainda não/.test(i), "o portão do comando não avisou o leitor de tela: " + JSON.stringify(i));
  },
  "Reforço: o que errei vira estudo e treino com questões novas, sem IA": async (p) => {
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); M.erros = []; SAMPLE = null;
      openLicao("t03"); FLOW.tela = "teste"; licao("t03").qs.forEach((q, i) => FLOW.resp[i] = (q.c + 1) % 5); FLOW.next(); closeSheet();
      M.erros.push({ proj: PID(), id: "esim-L:m02:3", d: "2026-11-27", mat: "Matemática", topic: "x", p: licao("m02").qs[3].p, minha: "", certa: "", e: "", ok: false });
      openTrilha(); const card = document.querySelector(".rf-card"); const txtCard = card ? card.textContent : "";
      openReforco(); const itens = [...document.querySelectorAll("[data-rf]")].map(b => b.dataset.rf);
      return { txtCard, itens, n: reforcoN() }; });
    ok(/6 questões erradas em 2 assuntos/.test(a.txtCard) && a.itens[0] === "L:t03" && a.itens.includes("L:m02") && a.n === 6, "erros da aula e do simulado não chegaram ao Reforço por aula: " + JSON.stringify(a));
    await p.click('[data-rf="L:t03"]'); await p.waitForTimeout(60);
    const b = await p.evaluate(() => ({ errou: document.querySelectorAll("#shb .opt.wrong").length, blocos: document.querySelectorAll("#shb .tr-bloco").length, next: document.querySelector("[data-sh=next]").textContent, qs: FLOW.qs.map(q => q.b.key) }));
    const erradas = await p.evaluate(() => M.erros.filter(e => /^etr-t03-/.test(e.id)).map(e => "L:t03:" + e.id.split("-")[2]));
    const sec = await p.evaluate(() => [...document.querySelectorAll("#rf-estudo .rf-sec h3")].map(h => h.textContent));
    ok(sec.some(t => /Introdução/.test(t)) && sec.some(t => /Conceitos e desenvolvimento/.test(t)) && sec.some(t => /apostila oficial/.test(t)) && sec.some(t => /Exemplos resolvidos/.test(t)) && sec.some(t => /Resumo/.test(t)), "sem IA, o estudo do Reforço não veio completo: " + JSON.stringify(sec));
    const ia = await p.evaluate(async () => { let pr = ""; SAMPLE = { limits: async () => ({}), json: async (x) => { pr = x; return { titulo: "Situação e tipo do setor", introducao: "Todo setor tem situação e tipo.\nSão coisas diferentes.", contexto: "Serve para planejar a coleta.", conceitos: [{ termo: "Situação", definicao: "urbano ou rural" }], fundamento: "Apostila, p. 35.", desenvolvimento: ["Veja a ocupação.", "Veja o tipo."], confusao: [{ questao: "tipos especiais", marcou: "todos visitados", porque_parece: "parece regra geral", porque_errada: "só com produção", certa: "só com produção", porque_certa: "p. 36" }], exemplos: [{ situacao: "Quartel com horta", resolucao: "visita" }], como_cai: "Troca situação por tipo.", resumo: ["Situação: urbano ou rural."] }; } };
      const k = FLOW.k; openReforcoAssunto(k); await new Promise(r => setTimeout(r, 60)); const h = [...document.querySelectorAll("#rf-estudo .rf-sec h3")].map(h => h.textContent);
      const salvo = !!(M.rfEstudo && M.rfEstudo[k]); SAMPLE = null; openReforcoAssunto(k); const offline = /Situação e tipo do setor/.test(document.querySelector("#rf-estudo").textContent);
      return { h, salvo, offline, fonte: /APOSTILA OFICIAL DO IBGE/.test(pr) && /SOMENTE/.test(pr) && /QUESTÕES QUE ELA ERROU/.test(pr), marcou: /Você marcou/.test(document.querySelector("#rf-estudo").textContent) }; });
    ok(ia.h.some(t => /Contexto/.test(t)) && ia.h.some(t => /Onde você se confundiu/.test(t)) && ia.h.some(t => /passo a passo/.test(t)) && ia.salvo && ia.offline && ia.fonte && ia.marcou, "com IA, o estudo completo não foi escrito, guardado ou presa à apostila: " + JSON.stringify(ia));
    const torta = await p.evaluate(async () => { const k = FLOW.k; delete M.rfEstudo[k]; SAMPLE = { limits: async () => ({}), json: async () => ({ introducao: "<img src=x onerror=alert(1)>Texto", conceitos: [null, { termo: "A" }], desenvolvimento: ["passo", null], exemplos: [null], confusao: [null] }) };
      openReforcoAssunto(k); await new Promise(r => setTimeout(r, 60)); const el = document.querySelector("#rf-estudo"); const r = { img: !!el.querySelector("img"), txt: /Texto/.test(el.textContent), aviso: document.querySelector("#rf-aviso").getAttribute("role") };
      SAMPLE = null; openReforcoAssunto(k); r.reabre = !!document.querySelector("#rf-estudo"); return r; });
    ok(!torta.img && torta.txt && torta.aviso === "status" && torta.reabre, "resposta torta da IA quebrou o estudo ou passou HTML: " + JSON.stringify(torta));
    ok(b.errou === 5 && b.blocos >= 1 && /Treinar 3 questões/.test(b.next) && b.qs.length === 3 && !b.qs.some(k => erradas.includes(k)), "o estudo do Reforço não mostrou o erro, a aula ou 3 questões novas: " + JSON.stringify(b));
    await p.click('[data-sh="next"]'); await p.waitForTimeout(60);
    for (const [n, c] of await p.evaluate(() => FLOW.qs.map((q, n) => [n, q.b.c]))) await p.click(`[data-rq="${n}"][data-j="${c}"]`);
    await p.click('[data-sh="next"]'); await p.waitForTimeout(60);
    const c = await p.evaluate(() => ({ txt: document.querySelector("#shb").textContent, abertos: M.erros.filter(e => /^etr-t03-/.test(e.id) && !e.ok).length, grupos: reforcoGrupos().map(g => g.k), tent: M.reforco["L:t03"].n }));
    ok(/3 de 3/.test(c.txt) && /Reforçado/.test(c.txt) && c.abertos === 0 && !c.grupos.includes("L:t03") && c.tent === 1, "acertar o treino não tirou o assunto do Reforço: " + JSON.stringify(c));
    const d = await p.evaluate(() => { closeSheet(); openReforcoAssunto("L:m02"); FLOW.next(); FLOW.qs.forEach((q, n) => FLOW.resp[n] = (q.b.c + 1) % 5); FLOW.next(); return { st: M.erros.filter(e => /^erf-/.test(e.id) && !e.ok).length, ainda: reforcoGrupos().some(g => g.k === "L:m02"), txt: document.querySelector("#shb").textContent }; });
    ok(d.st === 3 && d.ainda && /Ainda não/.test(d.txt), "errar o treino não manteve o assunto no Reforço: " + JSON.stringify(d));
    const e = await p.evaluate(() => { closeSheet(); M.erros = []; const L = licao("t04"); trRegistrar(L, 0, 2, { qs: [{ i: 0, j: (L.qs[0].c + 1) % 5, ok: false }, { i: 1, j: (L.qs[1].c + 1) % 5, ok: false }] }); trRegistrar(L, 2, 2, { qs: [{ i: 0, j: L.qs[0].c, ok: true }, { i: 5, j: L.qs[5].c, ok: true }] }); return M.erros.filter(e => !e.ok).map(e => e.id); });
    ok(e.length === 1 && e[0] === "etr-t04-1", "refazer a aula apagou erros que ainda não foram reforçados: " + JSON.stringify(e));
  },
  "Curso da prova: 44 aulas, teste com 80%, Forja, revisões e agenda": async (p) => {
    await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); openTrilha(); });
    ok((await p.$$("[data-tl]")).length === 44, "o curso não lista as 44 aulas");
    await p.click('[data-tl="t02"]'); await p.waitForTimeout(80);
    ok(/Sede, setores/.test(await p.textContent("#shb")) && /apostila, p\. 61/.test(await p.textContent("#shb")), "aula t02 sem título ou sem página da apostila");
    ok(await p.evaluate(() => trEstado("t02") === "aprendendo"), "abrir a aula não marcou 'aprendendo'");
    await p.click('[data-sh="next"]');
    for (const [i, c] of await p.evaluate(() => FLOW.ordem.map(o => [o.i, licao("t02").qs[o.i].c]))) await p.click(`[data-tq="${i}"][data-j="${c}"]`);
    await p.click('[data-sh="next"]'); await p.waitForTimeout(80);
    const a = await p.evaluate(() => ({ st: trSt("t02"), txt: document.querySelector("#shb").textContent, resp: M.prep.ibge2027.resp.filter(r => r.id.startsWith("tr-t02-")).length, livre: (M.livres || []).some(r => r.trilha === "t02" && r.frente === "ibge2027") }));
    ok(a.st.st === "revisao" && a.st.prox === "2026-11-28" && /5 de 5/.test(a.txt), "aprovação com 5 de 5 não levou à revisão de amanhã: " + JSON.stringify(a.st));
    ok(a.resp === 5 && a.livre, "respostas não foram para o treino ou o estudo não contou para a frente");
    const b = await p.evaluate(() => { openLicao("t03"); FLOW.tela = "teste"; licao("t03").qs.forEach((q, i) => FLOW.resp[i] = (q.c + 1) % 5); FLOW.next(); return { st: trEstado("t03"), erros: M.erros.filter(e => e.id.startsWith("etr-t03-")).length }; });
    ok(b.st === "reforco" && b.erros === 5, "teste abaixo de 80% não foi para reforço e Forja: " + JSON.stringify(b));
    const c = await p.evaluate(() => { closeSheet(); M.trilha.t02.prox = iso(today()); const rv = revisoesTrilha().map(L => L.id); openLicao("t02", { rev: true }); const n = FLOW.ordem.length; FLOW.ordem.forEach(o => FLOW.resp[o.i] = licao("t02").qs[o.i].c); FLOW.next(); return { rv, n, st: trSt("t02") }; });
    const segunda = await p.evaluate(() => { closeSheet(); openLicao("t03"); return FLOW.ordem.map(o => o.i).join(","); });
    ok(segunda === "5,6,7,8,9", "o segundo teste de uma aula técnica não usou as 5 questões novas: " + segunda);
    const rod = await p.evaluate(() => { const r = []; for (const n of [2, 3]) { closeSheet(); M.trilha.p03 = { st: "reforco", tent: Array.from({ length: n }, () => ({})) }; openLicao("p03"); r.push(FLOW.ordem.map(o => o.i).join(",")); } closeSheet(); delete M.trilha.p03; return { n: licao("p03").qs.length, r }; });
    const af = await p.evaluate(() => { closeSheet(); M.trilha.t12 = { st: "reforco", tent: [{}, {}] }; openLicao("t12"); FLOW.next(); const el = document.querySelector("#trq0"); const r = { ws: getComputedStyle(el).whiteSpace, h: el.getBoundingClientRect().height, linhas: el.querySelectorAll("span[style*=block]").length, txt: el.textContent }; closeSheet(); delete M.trilha.t12; return r; });
    ok(af.ws === "pre-line" && af.linhas >= 4 && af.h > 100, "afirmativas I, II, III não aparecem em linhas separadas: " + JSON.stringify({ ws: af.ws, h: af.h, linhas: af.linhas }));
    ok(rod.n === 20 && rod.r[0] === "10,11,12,13,14" && rod.r[1] === "15,16,17,18,19", "aula com 20 questões não fez a 3ª e a 4ª rodadas: " + JSON.stringify(rod));
    ok(c.rv.includes("t02") && c.n === 3 && c.st.step === 1 && c.st.prox === "2026-11-30", "revisão não avançou para 3 dias: " + JSON.stringify(c));
    await p.clock.setFixedTime(new Date(2026, 10, 30, 8, 30));
    const d = await p.evaluate(() => { closeSheet(); const ibge = blocksOf(new Date(2026, 10, 30)).find(b => b.foco); return { prox: proximaLicao("tec").id, passo: passoHoje(frenteIBGE()).topico || "" }; });
    ok(d.prox === "t01" && /Estabelecimento/.test(d.passo), "até 18/01 a próxima aula deveria cobrir o edital (aula nova antes do reforço): " + JSON.stringify(d));
    await p.clock.setFixedTime(new Date(2027, 0, 19, 8, 30));
    const d2 = await p.evaluate(() => ({ prox: proximaLicao("tec").id }));
    ok(d2.prox === "t03", "depois de 18/01 o reforço deveria vir antes da aula nova: " + JSON.stringify(d2));
    await p.clock.setFixedTime(new Date(2026, 10, 30, 8, 30));
  },
  "IBGE: simulado completo, chance estatística, plano e regra de não contar duas vezes": async (p) => {
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); openSimulado(); const S = M.simulado.atual, B = Object.fromEntries(bancoIBGE().map(b => [b.key, b]));
      const mats = S.qs.map(q => B[q.key].mat); return { n: S.qs.length, tec: mats.filter(m => m === "Conhecimentos Técnicos").length, mat: mats.filter(m => m === "Matemática").length, por: mats.filter(m => m === "Língua Portuguesa").length, banco: bancoIBGE().length }; });
    ok(a.n === 60 && a.tec === 30 && a.mat === 15 && a.por === 15 && a.banco === 644, "simulado fora do formato do edital: " + JSON.stringify(a));
    const b = await p.evaluate(() => { const S = M.simulado.atual, B = Object.fromEntries(bancoIBGE().map(b => [b.key, b]));
      S.qs.forEach((q, i) => S.resp[q.key] = i % 3 === 0 ? (B[q.key].c + 1) % 5 : B[q.key].c); FLOW.next();
      const h = M.simulado.hist.slice(-1)[0]; return { pts: h.pts, atual: M.simulado.atual, erros: M.erros.filter(e => e.id.startsWith("esim-")).length, marco: marcosDe(frenteIBGE()).find(m => /Simulado completo 1/.test(m.r)).ok, txt: document.querySelector("#shb").textContent }; });
    ok(b.pts === 40 && b.atual === null && b.erros === 20 && !b.marco && /40 de 60/.test(b.txt) && /Passaria do corte/.test(b.txt), "simulado corrigido errado: " + JSON.stringify({ ...b, txt: b.txt.slice(0, 80) }));
    const c = await p.evaluate(() => { closeSheet(); M.metaIBGE = 45; const ch = chanceIBGE(); return { corte: ch.corte, meta: ch.meta, vaga: ch.vaga, esp: ch.esp, html: chanceHTML() }; });
    ok(c.corte > 0.9 && c.meta > 0.05 && c.vaga > 0.3 && c.esp >= 36 && c.esp <= 44 && /Chance de passar/.test(c.html) && /de pegar a vaga/.test(c.html), "chance estatística fora do esperado: " + JSON.stringify({ corte: c.corte, meta: c.meta, esp: c.esp }));
    const cv = await p.evaluate(() => { const f = frenteIBGE(), st = prepSt({ id: f.id }), antes = chanceIBGE().ds[0].cnt;
      for (let i = 0; i < 30; i++) st.resp.push({ id: "tr-t01-1", mat: "Conhecimentos Técnicos", ok: true });
      const depois = chanceIBGE().ds[0].cnt; M.cvIBGE = 60; const v60 = chanceIBGE(); M.cvIBGE = 3; const v3 = chanceIBGE(); M.cvIBGE = 15; return { antes, depois, k60: v60.kVaga, k3: v3.kVaga, menor: v60.vaga <= v3.vaga }; });
    ok(cv.depois <= cv.antes + 1 && cv.k60 === 47 && cv.k3 === 26 && cv.menor, "a chance contou a mesma questão várias vezes ou ignorou a concorrência: " + JSON.stringify(cv));
    const d = await p.evaluate(() => { const pl = planoIBGE(); openTrilha(); return { pl, txt: document.querySelector("#shb").textContent }; });
    ok(d.pl.tot === 44 && /Plano até a prova/.test(d.txt) && /Estratégia para o dia da prova/.test(d.txt) && /Simulado completo/.test(d.txt), "curso sem plano, estratégia ou simulado: " + JSON.stringify(d.pl));
    const e = await p.evaluate(() => { openLicao("t04", { rev: false }); FLOW.tela = "teste"; licao("t04").qs.forEach((q, i) => FLOW.resp[i] = q.c); FLOW.next(); const t1 = (trSt("t04").tent || []).length;
      const k = document.querySelector('[data-ta="rever"]'); k && k.click(); const zer = Object.keys(FLOW.resp).length; FLOW.tela = "teste"; licao("t04").qs.forEach((q, i) => FLOW.resp[i] = q.c);
      return { t1, zer }; });
    ok(e.t1 === 1 && e.zer === 0, "rever a aula não zerou as respostas ou contou duas vezes: " + JSON.stringify(e));
  },
  "Termômetro de aptidão e estudo adaptativo pelos erros do simulado": async (p) => {
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const A0 = aptidao();
      ["t01", "t02"].forEach(id => { openLicao(id); FLOW.tela = "teste"; licao(id).qs.forEach((q, i) => FLOW.resp[i] = q.c); FLOW.next(); closeSheet(); });
      const A1 = aptidao(); return { a0: A0.apt, p0: A0.pts, a1: A1.apt, html: termometroHTML(), st: trEstado("t02") }; });
    ok(/role="meter"/.test(a.html) && /Estimativa provisória/.test(a.html) && /Matemática \(0 de 5 respostas\)/.test(a.html), "termômetro sem número ou sem avisar que é provisório: " + a.html.slice(0, 160));
    ok(a.a0 === 20 && a.p0 === 12, "aptidão inicial deveria ser 20% (só chute): " + JSON.stringify(a));
    ok(a.a1 > a.a0 && a.st === "revisao", "aptidão não subiu depois de aprender: " + JSON.stringify({ a0: a.a0, a1: a.a1 }));
    const b = await p.evaluate(() => { openSimulado(); const S = M.simulado.atual, B = Object.fromEntries(bancoIBGE().map(b => [b.key, b]));
      S.qs = S.qs.filter(q => !/^L:t0[12]:/.test(q.key)).slice(0, 55).concat([0, 1, 2, 3, 4].map(i => ({ key: "L:t02:" + i, ord: [0, 1, 2, 3, 4] })));
      S.qs.forEach(q => S.resp[q.key] = /^L:t02:/.test(q.key) ? (B[q.key].c + 1) % 5 : B[q.key].c); FLOW.next();
      const A = aptidao(); return { st: trEstado("t02"), motivo: trSt("t02").motivo, fraca: A.fracas.some(x => x.L.id === "t02"), txt: document.querySelector("#shb").textContent, hist: M.simulado.hist.slice(-1)[0].apt, prox: proximaLicao("tec").id, jogo: rotaCandidatos().some(c => c.tipo === "jogo" && c.id === "t02") }; });
    ok(b.st === "reforco" && b.motivo === "simulado" && /O app ajustou o seu estudo/.test(b.txt), "simulado com erros não mandou a aula para reforço: " + JSON.stringify({ st: b.st, motivo: b.motivo }));
    ok(b.fraca && b.jogo && b.prox !== "t02" && typeof b.hist === "number", "ponto fraco não virou treino (Bate e volta) ou travou a cobertura do edital: " + JSON.stringify({ fraca: b.fraca, prox: b.prox, jogo: b.jogo, hist: b.hist }));
    const tm = await p.evaluate(() => termometroHTML());
    ok(/role="meter"/.test(tm) && /corte/.test(tm) && !/Estimativa provisória/.test(tm), "com respostas nas 3 matérias, o termômetro não mostrou a nota firme");
  },
  "Apostila oficial no app: páginas da aula, busca e volta": async (p) => {
    const a = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); return { n: apostila().paginas.length, pg: JSON.stringify(pagsDe("59, 60, 64 a 66")), fig: apostila().paginas.find(x => x.p === 55).t.some(t => /hotéis-fazenda/.test(t)) }; });
    ok(a.n >= 60 && a.pg === "[59,60,64,65,66]" && a.fig, "apostila incompleta, páginas mal lidas ou figura sem transcrição: " + JSON.stringify(a));
    await p.evaluate(() => openLicao("t02")); await p.click('[data-ta="apostila"]'); await p.waitForTimeout(80);
    const t = await p.textContent("#shb");
    ok(/Página 61/.test(t) && /Sede é o local destinado à administração/.test(t) && !/Página 20/.test(t), "a aula não abriu as páginas certas da apostila");
    await p.fill("#ap-busca", "boitel"); await p.waitForTimeout(400);
    ok(/página.* com "boitel"/.test(await p.textContent("#shb")) && !!(await p.$("#shb mark")), "a busca na apostila não achou 'boitel'");
    await p.click('[data-sh="next"]'); await p.waitForTimeout(80);
    ok(await p.evaluate(() => FLOW && FLOW.kind === "licao" && FLOW.id === "t02"), "Voltar para a aula não voltou");
    await p.evaluate(() => { closeSheet(); openBiblioteca(); }); await p.waitForTimeout(50);
    ok(!!(await p.$('[data-bib="apostila"]')), "biblioteca sem a apostila no app");
  },
  "Nuvem: a cópia mais recente vence, aviso sem nuvem e respostas do curso preservadas": async (p) => {
    const montar = (remAtual, comDb) => (args) => { const [remAtual, comDb] = args;
      localStorage.setItem("cav:main", JSON.stringify({ inicio: "2026-10-30", profile: { name: "Renner", photo: "" }, xp: 99, erros: [{ id: "x1" }], atualizado: 2000 }));
      localStorage.setItem("cav:d:2026-11-29", JSON.stringify({ blocks: { "05:30|Oração da manhã": { st: "feito" } }, final: null, atualizado: 2000 }));
      window.__sets = [];
      const doc = k => ({ get: async () => ({ exists: k === "main", data: () => ({ xp: 5, erros: [], inicio: "2026-10-30", atualizado: remAtual }) }), set: async v => { window.__sets.push(k); } });
      const db = { collection: () => ({ doc, get: async () => ({ docs: [] }) }) };
      window.claude = { use: async k => k === "user" ? { id: async () => "u1", isOwner: async () => true } : k === "db" ? (comDb ? db : null) : null };
    };
    await p.addInitScript(montar(), [1000, true]); await p.reload(); await p.waitForTimeout(1500);
    const a = await p.evaluate(() => ({ xp: M.xp, erros: (M.erros || []).length, sets: window.__sets }));
    ok(a.xp === 99 && a.erros === 1 && a.sets.includes("main") && a.sets.includes("d_2026-11-29"), "a nuvem mais antiga apagou o progresso do aparelho: " + JSON.stringify(a));
    const ctx2 = p.context(), p2 = await ctx2.newPage(); await p2.clock.install({ time: new Date(2026, 10, 27, 10, 5) });
    await p2.addInitScript(montar(), [5000, true]); await p2.goto(p.url()); await p2.waitForTimeout(1500);
    ok(await p2.evaluate(() => M.xp === 5), "a nuvem mais recente não foi carregada");
    const p3 = await ctx2.newPage(); await p3.clock.install({ time: new Date(2026, 10, 27, 10, 5) });
    await p3.addInitScript(montar(), [1000, false]); await p3.goto(p.url()); await p3.waitForTimeout(1500);
    ok(/só neste aparelho/.test((await p3.textContent("#sync-st").catch(() => "")) || ""), "sem nuvem, o app não avisou que salva só no aparelho");
    const r = await p.evaluate(() => { window.__SEM_SEMENTE = false; semearIBGE(); const f = frenteIBGE(), st = prepSt({ id: f.id });
      for (let i = 0; i < 300; i++) st.resp.push({ id: "tr-t01-" + (i % 10) + "x" + i, mat: "Conhecimentos Técnicos", ok: true });
      for (let i = 0; i < 450; i++) st.resp.push({ id: "q" + i, mat: "Matemática", ok: true });
      const q = st.pool[0]; PREP_UI = { id: null, j: null }; responderPrep(q.c);
      return { curso: st.resp.filter(x => /^tr-/.test(x.id)).length, soltos: st.resp.filter(x => !/^(tr-|sim-|ibge2010-)/.test(x.id)).length }; });
    ok(r.curso === 300 && r.soltos === 400, "o limite do treino apagou respostas do curso: " + JSON.stringify(r));
    await p2.close(); await p3.close();
  },
  "Sala viva no rodapé: hall, caderno, biblioteca e aula ao vivo": async (p) => {
    ok(/Sala viva/.test(await p.textContent('.tabbar [data-tab="estudar"]')), "rodapé sem a Sala viva");
    await p.click('.tabbar [data-tab="estudar"]'); await p.waitForTimeout(200);
    ok(!!(await p.$(".hall .hall-aula")) && (await p.$$(".hall-it")).length >= 3, "hall sem a aula de hoje ou sem os ambientes");
    ok(await p.evaluate(() => !!M.presenca[iso(today())]) && /1 de 7/.test(await p.textContent(".hall-pres")), "presença do dia não marcada");
    ok(!!(await p.$("#hall-lab [data-act=cidade]")) && !!(await p.$("#hall-estudos")), "laboratório ou sala de estudos sumiram");
    await p.click('[data-k="caderno"]'); await p.fill("#cad-t", "Escala 1:50.000: 1 cm são 500 m"); await p.click('[data-cad="salvar"]');
    ok(/Escrito por você/.test(await p.textContent("#shb")) && /500 m/.test(await p.textContent("#shb")), "anotação não foi para o caderno");
    await p.evaluate(() => { closeSheet(); window.__SEM_SEMENTE = false; semearIBGE(); render(); }); await p.click('[data-k="biblioteca"]');
    ok((await p.$$eval("#shb a[href*='ibge.gov.br']", a => a.length)) >= 2 && (await p.$$eval("#shb a", a => a.every(x => x.rel.includes("noopener")))), "biblioteca sem o material do IBGE ou sem noopener");
    await p.evaluate(() => closeSheet()); await p.click('[data-act="hall-aula"]'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => FLOW && FLOW.kind === "study" && FLOW.salaAuto === true), "Entrar na aula não preparou a Sala viva automática");
    await p.click('[data-sh="next"]'); await p.waitForTimeout(700);
    ok(await p.evaluate(() => !!FLOW.data.sala || !!document.querySelector(".sala-quadro, .sala")), "a aula não abriu a Sala viva sozinha");
  },
  "Segurança: link desconhecido recusado e .ics blindado": async (p) => {
    const r = await p.evaluate(async () => {
      const tools = await ferramentasBusca(); const ler = tools.find(t => t.name === "ler_pagina");
      const recusa = ler ? await ler.execute({ url: "https://evil.example/?d=dados", objetivo: "x" }) : "sem ferramenta";
      const f = { id: "fx", titulo: "IBGE;X\r\nURL:https://evil.example", materias: [], marcos: [{ r: "Prova", d: "2026-12-10" }], min: 40, dias: [1], criada: "2026-11-26", ok: {} };
      return { recusa, ics: icsDaFrente(f) };
    });
    ok(/recusado/i.test(r.recusa), "ler_pagina leu um link que não veio das buscas");
    ok(!/\r\nURL:/.test(r.ics) && /IBGE\\;X/.test(r.ics), ".ics aceitou uma linha injetada ou não escapou o ponto e vírgula");
  },
  "Candidatura: pacote e acompanhamento": async (p) => {
    await p.evaluate(() => { M.curriculo = "Pastor há 8 anos, finanças da igreja. Excel e Power BI."; M.oport = { perto: { data: "2026-11-27", itens: [{ tipo: "vaga", titulo: "Assistente Administrativo", orgao: "SJMR", onde: "Boa Vista - RR", inscricao_ate: "2026-12-15", url: "https://x.gupy.io/job/1", fonte: "gupy", gid: 1, dist: null }] } }; openOportunidades("perto"); });
    await p.click('[data-op="cand"]'); await p.waitForTimeout(400);
    ok(/COMPLETAR/.test(await p.textContent("#shb")), "currículo adaptado não apareceu");
    await p.click('[data-pick="cst"] [data-v="enviada"]');
    ok(await p.evaluate(() => conquistas().find(c => c.n === "Primeira candidatura").got), "conquista da candidatura não acendeu");
  }
};

(async () => {
  const b = await chromium.launch();
  const FILTRO = process.env.YAAD1_SO ? new RegExp(process.env.YAAD1_SO, "i") : null;
  /* YAAD1_PARTE="1/3": roda só uma fatia dos cenários, para dividir a bateria em processos paralelos */
  const [PI, PN] = (process.env.YAAD1_PARTE || "1/1").split("/").map(Number); let nc = 0;
  for (const [nome, fn] of Object.entries(CENARIOS)) {
    if (FILTRO && !FILTRO.test(nome)) continue;
    if (nc++ % PN !== PI - 1) continue;
    for (const w of LARGURAS) {
      const antes = falhas; const { p, ctx, erros } = await abrir(b, w);
      try { await fn(p); } catch (e) { falhas++; console.log("  ✗ exceção: " + e.message.split("\n")[0]); }
      ok(erros.length === 0, "erros de JavaScript: " + erros.join(" | "));
      ok(await semRolagem(p, w), "rolagem lateral em " + w + "px");
      console.log((falhas === antes ? "✓ " : "✗ ") + nome + " (" + w + "px)");
      await ctx.close();
    }
  }
  await b.close();
  console.log(`\n${passos - falhas}/${passos} verificações ok` + (falhas ? ` · ${falhas} FALHA(S)` : ""));
  process.exit(falhas ? 1 : 0);
})();
