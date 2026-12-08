// Gera png/figNN.png de cada figNN.html (2,5x). Uso, da raiz do repo:
//   node docs/tcc/modelagem/figuras/foto.cjs fig01 fig02 ...   (sem argumentos: todas)
// Usa o Playwright de frontend/node_modules; CHROMIUM=<caminho> escolhe outro navegador.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../frontend/node_modules/playwright'));
(async () => {
  const dir = __dirname, saida = path.join(dir, 'png');
  fs.mkdirSync(saida, { recursive: true });
  const nomes = process.argv.slice(2).length ? process.argv.slice(2)
    : fs.readdirSync(dir).filter(f => /^fig\d+\.html$/.test(f)).map(f => f.replace('.html', ''));
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage({ viewport: { width: 1200, height: 3200 }, deviceScaleFactor: 2.5 });
  for (const f of nomes) {
    await p.goto('file://' + path.join(dir, f + '.html'));
    await p.waitForFunction(() => window.__ok === 1);
    await p.waitForTimeout(200);
    await (await p.$('#fig')).screenshot({ path: path.join(saida, f + '.png') });
    console.log('ok', f);
  }
  await b.close();
})();
