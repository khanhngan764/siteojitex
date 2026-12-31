const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const svg = fs.readFileSync('frontend/public/assets/images/vietnam-map.svg','utf8');
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  const pins = [
    ['Hai Phong', 106.68, 20.86], ['Bac Ninh', 105.98, 21.18], ['Ha Nam', 105.92, 20.54], ['Vinh Phuc', 105.6, 21.3],
    ['Bien Hoa', 106.83, 10.95], ['Binh Duong', 106.65, 11.05], ['Long Thanh', 107.0, 10.78], ['Cu Chi', 106.49, 10.97]
  ];
  await page.setContent(`<html><body style="margin:0;background:#eef2ec">${svg.replace('<path','<path id="vnpath"')}</body></html>`);
  const bbox = await page.evaluate(() => { const b = document.getElementById('vnpath').getBBox(); return {x:b.x,y:b.y,w:b.width,h:b.height}; });
  console.log('bbox', bbox);
  // project lat/lon linear on bbox, lon 102.1..109.6 lat 8.2..23.5
  const px = (lon, lat) => ({ x: bbox.x + (lon-102.1)/(109.6-102.1)*bbox.w, y: bbox.y + (23.5-lat)/(23.5-8.2)*bbox.h });
  await page.evaluate(({pins, bbox}) => {
    const svg = document.querySelector('svg');
    svg.setAttribute('viewBox', '0 0 1000 1000');
    // grid overlay
    let g = '';
    for (let i=100;i<1000;i+=100){ g += `<line x1="${i}" y1="0" x2="${i}" y2="1000" stroke="#f00" stroke-width="0.8" opacity=".35"/><text x="${i+3}" y="24" font-size="18" fill="#c00">${i}</text>`; }
    for (let i=100;i<1000;i+=100){ g += `<line x1="0" y1="${i}" x2="1000" y2="${i}" stroke="#00c" stroke-width="0.8" opacity=".3"/><text x="4" y="${i-4}" font-size="18" fill="#00c">${i}</text>`; }
    svg.insertAdjacentHTML('beforeend', g);
    pins.forEach(([n,lon,lat]) => {
      const x = bbox.x + (lon-102.1)/(109.6-102.1)*bbox.w;
      const y = bbox.y + (23.5-lat)/(23.5-8.2)*bbox.h;
      svg.insertAdjacentHTML('beforeend', `<circle cx="${x}" cy="${y}" r="9" fill="#e33"/><text x="${x+12}" y="${y+5}" font-size="24" fill="#111">${n}</text>`);
    });
  }, {pins, bbox});
  await page.screenshot({ path: 'preview/map-test.png' });
  await browser.close();
})();
