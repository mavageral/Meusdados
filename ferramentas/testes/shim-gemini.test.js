// Testa a IA grátis do site (Gemini direto do navegador) com o Gemini simulado.
// Uso: node ferramentas/testes/shim-gemini.test.js
const { chromium } = require("playwright");
const path = require("path");
const SHIM = path.resolve(__dirname, "../../projetos/yaad1-site/yaad1-shim.js");
let falhas = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) falhas++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const pedidos = [];
  await p.route("https://generativelanguage.googleapis.com/**", async (rota) => {
    const u = rota.request().url(), h = rota.request().headers(); pedidos.push({ u, k: h["x-goog-api-key"] });
    if (h["x-goog-api-key"] === "AIzaRUIM_000000000000000000000000000000") return rota.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: { message: "API key not valid. Please pass a valid API key." } }) });
    if (/gemini-3\.5-flash-lite/.test(u)) return rota.fulfill({ status: 404, contentType: "application/json", body: "{}" });
    return rota.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ candidates: [{ content: { parts: [{ text: "ok" }] }, finishReason: "STOP" }] }) });
  });
  await p.route("https://teste.yaad1.local/", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><html><head><meta name=\"yaad1-versao\" content=\"aaaaaaaaaaaa\"></head><body></body></html>" }));
  await p.route("https://teste.yaad1.local/versao.txt", (r) => r.fulfill({ status: 200, contentType: "text/plain", body: "bbbbbbbbbbbb\n" }));
  await p.goto("https://teste.yaad1.local/");
  await p.evaluate(() => { const cadeia = () => { const o = new Proxy(function () {}, { get: (t, k) => k === "then" ? (ok) => ok({ data: null, error: null }) : cadeia(), apply: () => cadeia() }); return o; };
    window.supabase = { createClient: () => ({ auth: { onAuthStateChange() {}, getSession: async () => ({ data: { session: { user: { id: "u1" }, access_token: "t" } } }), signOut: async () => {} }, from: () => cadeia(), rpc: () => cadeia(), storage: { from: () => cadeia() } }) }; });
  await p.addScriptTag({ path: SHIM }); await p.waitForTimeout(300);
  const ruim = await p.evaluate(() => window.YAAD_SALVAR_GEMINI("AIzaRUIM_000000000000000000000000000000"));
  ok(!ruim.ok && /não funcionou/.test(ruim.msg) && !(await p.evaluate(() => window.YAAD_GEMINI())), "chave inválida é recusada e não fica salva");
  const formato = await p.evaluate(() => window.YAAD_SALVAR_GEMINI("abc"));
  ok(!formato.ok && /AQ\./.test(formato.msg), "texto que não é chave é recusado sem chamar o Gemini");
  const bom = await p.evaluate(() => window.YAAD_SALVAR_GEMINI("AIzaBOA_1111111111111111111111111111111"));
  const modelo = await p.evaluate(() => localStorage.getItem("yaad1:gemini-modelo")); const porConta = await p.evaluate(() => !!localStorage.getItem("yaad1:gemini:u1"));
  ok(bom.ok && porConta && (await p.evaluate(() => window.YAAD_GEMINI())) && modelo === "gemini-3.8-flash", "chave boa é salva e o app passa ao modelo seguinte quando um some: " + JSON.stringify({ bom, modelo }));
  ok(pedidos.every((x) => !/[?&]key=/.test(x.u)) && pedidos.some((x) => x.k === "AIzaBOA_1111111111111111111111111111111"), "a chave vai no cabeçalho, não no endereço");
  const nova = await p.evaluate(() => window.YAAD_SALVAR_GEMINI("AQ.Ab8_formato_novo_de_teste_1234567890abcdef"));
  ok(nova.ok, "chave no formato novo (AQ.) é aceita: " + JSON.stringify(nova));
  await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await p.waitForTimeout(500);
  ok(await p.evaluate(() => /versão nova/.test((document.getElementById("yaad-nova-versao") || {}).textContent || "")), "versão nova no site mostra o aviso Atualizar");
  await p.evaluate(() => window.YAAD_REMOVER_GEMINI());
  ok(!(await p.evaluate(() => window.YAAD_GEMINI())), "remover a chave desliga o Gemini");
  await b.close();
  console.log(falhas ? `${falhas} falha(s)` : "tudo ok"); process.exit(falhas ? 1 : 0);
})();
