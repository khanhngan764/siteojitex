const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');
const URL = require('./test-url.js');
const fs = require('fs');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  await page.goto(URL, { waitUntil: 'load' });
  await waitReady(page);
  await page.waitForTimeout(600);
  const report = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
    const dupIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    const internalAnchors = [...document.querySelectorAll('a[href^="#"]')].map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim().slice(0, 40) }));
    const badAnchors = internalAnchors.filter(a => a.href !== '#' && !document.getElementById(a.href.slice(1)));
    const hashOnly = internalAnchors.filter(a => a.href === '#');
    const externals = [...document.querySelectorAll('a[href^="http"]')].map(a => ({ href: a.href, target: a.target, rel: a.rel }));
    const externalBlankNoRel = externals.filter(a => a.target === '_blank' && !/noopener/.test(a.rel));
    const svgUses = [...document.querySelectorAll('use')].map(u => (u.getAttribute('href') || u.getAttribute('xlink:href') || ''));
    const missingSymbols = [...new Set(svgUses.filter(h => h.startsWith('#') && !document.querySelector(h)))];
    const namelessButtons = [...document.querySelectorAll('button')].filter(b => !(b.textContent.trim() || b.getAttribute('aria-label') || b.getAttribute('title'))).map(b => b.outerHTML.slice(0, 100));
    const namelessLinks = [...document.querySelectorAll('a')].filter(a => !(a.textContent.trim() || a.getAttribute('aria-label') || a.getAttribute('title'))).map(a => a.outerHTML.slice(0, 100));
    const controls = [...document.querySelectorAll('input:not([type="hidden"]), select, textarea')].map(c => ({
      id: c.id, type: c.type || c.tagName,
      labelled: !!(c.labels && c.labels.length) || !!c.getAttribute('aria-label') || !!c.getAttribute('aria-labelledby')
    }));
    const unlabelled = controls.filter(c => !c.labelled);
    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => h.tagName + ' ' + h.textContent.trim().replace(/\s+/g, ' ').slice(0, 55));
    return {
      title: document.title,
      lang: document.documentElement.lang,
      h1Count: document.querySelectorAll('h1').length,
      main: !!document.querySelector('main'),
      footer: !!document.querySelector('footer'),
      navs: document.querySelectorAll('nav').length,
      dupIds, badAnchors, hashOnly, externals, externalBlankNoRel, missingSymbols, namelessButtons, namelessLinks, unlabelled: unlabelled.filter(c => c.type !== 'checkbox'), headings,
      targetBlankInternal: [...document.querySelectorAll('a[target="_blank"]')].map(a => a.getAttribute('href'))
    };
  });
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})();
