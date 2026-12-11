const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = process.argv[2], PORT = 8985;
const MIME = {".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml"};
const srv = http.createServer((q,r)=>{ const f=path.join(RAIZ, decodeURIComponent(q.url.split("?")[0]).replace(/^\//,"")||"index.html");
  fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{"content-type":MIME[path.extname(f)]||"application/octet-stream"}); r.end(d); }); });
(async () => {
  await new Promise((ok)=>srv.listen(PORT, ok));
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof window.j9L8T1R2Build === "function", null, { timeout: 20000 });
  const r = await p.evaluate(() => {
    const vistos = {}; const firmas = new Set();
    for (let i = 0; i < 20; i++) {
      const m = window.j9L8T1R2Build().mural;
      firmas.add(m.map((x) => x.tipo.id + "@" + x.caja.x + "," + x.caja.y).join("|"));
      m.forEach((x) => { (vistos[x.tipo.id] = vistos[x.tipo.id] || new Set()).add(x.caja.x + "," + x.caja.y); });
    }
    const o = {}; Object.keys(vistos).forEach((k) => { o[k] = vistos[k].size; });
    return { firmas: firmas.size, huecosPorTipo: o };
  });
  let mal = 0;
  console.log("  murales distintos en 20 partidas: " + r.firmas + (r.firmas >= 15 ? " ✓" : " ✗"));
  if (r.firmas < 15) mal++;
  Object.keys(r.huecosPorTipo).forEach((k) => {
    const n = r.huecosPorTipo[k];
    console.log("  " + k.padEnd(14) + " ocupo " + n + "/5 huecos " + (n === 5 ? "✓" : "✗"));
    if (n < 5) mal++;
  });
  console.log(mal ? "FALLA  " + mal : "OK  el mural se baraja");
  await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
