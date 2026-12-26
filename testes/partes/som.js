// Os sons: todo nome que o site manda tocar existe, e cada barulho da obra sai
// no volume certo e termina. Mede a onda calculada, sem precisar de alto-falante.
const fs = require("fs"), path = require("path");

module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  const nomes = new Set(["madeira", "ferro"]), raiz = path.join(__dirname, "..", "..", "js");
  (function olhar(pasta) {
    fs.readdirSync(pasta, { withFileTypes: true }).forEach((f) => {
      const p = path.join(pasta, f.name);
      if (f.isDirectory()) return olhar(p);
      if (!f.name.endsWith(".js")) return;
      for (const m of fs.readFileSync(p, "utf8").matchAll(/\b(?:som|somTocar|kit\.som)\(\s*"(\w+)"|baque\([^)]*"(\w+)"\)/g)) nomes.add(m[1] || m[2]);
    });
  })(raiz);
  const { pagina, erros } = await abrir(navegador, url, tamanhos[0][1]);
  await pagina.waitForFunction(() => window.somDaObra);
  const faltam = await pagina.evaluate((l) => l.filter((n) => !EFEITOS_SOM[n]), [...nomes]);
  if (faltam.length) falhou("som", "o site manda tocar e não existe: " + faltam.join(", "));
  const medidas = await pagina.evaluate(async () => {
    const S = 44100, r = {};
    for (const n of Object.keys(somDaObra.receitas)) {
      const c = new OfflineAudioContext(1, S * 5, S), g = c.createGain(); g.gain.value = 0.16; g.connect(c.destination);
      somDaObra.receitas[n][1](c, 0.01, g);
      const d = (await c.startRendering()).getChannelData(0); let pico = 0, fim = 0, ruim = 0;
      for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a !== a) ruim++; if (a > pico) pico = a; if (a > 0.004) fim = i / S; }
      r[n] = { pico: pico, fim: fim, ruim: ruim };
    }
    return r;
  });
  Object.entries(medidas).forEach(([n, m]) => {
    if (m.ruim || m.pico < 0.02 || m.pico > 0.4) falhou("som", n + ": pico fora do lugar (" + m.pico.toFixed(3) + ")");
    if (m.fim > 3.4) falhou("som", n + ": não termina (" + m.fim.toFixed(1) + " s)");
  });
  // sem o arquivo novo, os sinos de antes voltam
  const volta = await pagina.evaluate(() => Object.keys(RESERVA_SOM).filter((n) => !EFEITOS_SOM[RESERVA_SOM[n]]));
  if (volta.length) falhou("som", "sem reserva: " + volta.join(", "));
  erros.forEach((e) => falhou("som", e));
  await pagina.close();
};
