const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');

const lavori = [
  // [svg, destinazione, lato]
  ['icona.svg', 'www/icone/icona-32.png', 32],
  ['icona.svg', 'www/icone/icona-180.png', 180],
  ['icona.svg', 'www/icone/icona-192.png', 192],
  ['icona.svg', 'www/icone/icona-512.png', 512],
  ['icona.svg', 'arte/out/icona-1024.png', 1024],
  ['foreground.svg', 'arte/out/foreground-432.png', 432],
  ['background.svg', 'arte/out/background-432.png', 432],
];

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pagina = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [svg, dest, lato] of lavori) {
    const sorgente = fs.readFileSync(path.join('arte', svg), 'utf8');
    await pagina.setViewportSize({ width: lato, height: lato });
    await pagina.setContent(
      `<style>html,body{margin:0;padding:0;background:transparent}svg{display:block;width:${lato}px;height:${lato}px}</style>` + sorgente,
      { waitUntil: 'load' });
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    await pagina.screenshot({ path: dest, omitBackground: true });
    console.log(dest, lato + 'px');
  }
  await browser.close();
})();
