const { chromium } = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');
const fs = require('node:fs');
(async () => {
  fs.mkdirSync('qa-output', { recursive: true });
  const browser = await chromium.launch();
  const reports = [];
  let failed = false;
  try {
    for (const width of [320, 390, 768, 1440]) {
      const context = await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.hostname === '127.0.0.1' ? route.continue() : route.abort();
      });
      await page.goto('http://127.0.0.1:8080/', {waitUntil:'networkidle'});
      await page.evaluate(() => document.fonts.ready);
      const checks = await page.evaluate(() => ({
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        h1: document.querySelectorAll('h1').length,
        brokenImages: Array.from(document.images).filter(i => i.complete && !i.naturalWidth).map(i => i.src),
        missingAnchors: Array.from(document.querySelectorAll('a[href^="#"]')).map(a => a.hash.slice(1)).filter(id => id && !document.getElementById(id))
      }));
      await page.screenshot({path:'qa-output/home-'+width+'.png',fullPage:true,animations:'disabled'});
      const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      const violations = axe.violations.map(v => ({id:v.id,impact:v.impact,nodes:v.nodes.map(n => n.target)}));
      const menu = page.locator('#menu-toggle');
      if (await menu.isVisible()) {
        await menu.click();
        if (await menu.getAttribute('aria-expanded') !== 'true') errors.push('Mobile menu did not open');
        await page.keyboard.press('Escape');
        if (await menu.getAttribute('aria-expanded') !== 'false') errors.push('Mobile menu did not close');
      }
      const capability = page.locator('.ed-capability-list summary').first();
      if (await capability.count()) {
        await capability.click();
        if (await page.locator('.ed-capability-list details').first().getAttribute('open') === null) errors.push('Capability accordion did not open');
      } else if (await page.locator('main.studio').count()) {
        if (await page.locator('#proyectos article a').count() !== 2) errors.push('Missing case links');
        if (await page.locator('.method ol li').count() !== 4) errors.push('Missing method steps');
        if (await page.locator('#soluciones article').count() !== 4) errors.push('Missing studio services');
        await page.emulateMedia({reducedMotion:'no-preference'});
        await page.locator('#inicio').scrollIntoViewIfNeeded();
        await page.evaluate(() => window.scrollTo({top: 240, behavior:'instant'}));
        await page.waitForFunction(() => Number(document.querySelector('.opening').style.getPropertyValue('--progress')) > 0);
        await page.emulateMedia({reducedMotion:'reduce'});
      } else {
        if (await page.locator('.xp-service').count() !== 5) errors.push('Expected five capability chapters');
        await page.locator('#metodologia summary').click();
        if (await page.locator('#metodologia').getAttribute('open') === null) errors.push('Methodology accordion did not open');
      }
      if(await page.locator('.motion-chapter-nav').count()){
        const jump=page.locator('.motion-chapter-nav a').nth(2);
        await jump.click();
        await page.waitForFunction(()=>location.hash==='#capacidad-3');
        await page.waitForFunction(()=>document.querySelector('.motion-chapter-nav a[href="#capacidad-3"]').getAttribute('aria-current')==='location');
        if(await page.locator('.motion-enter').count()) errors.push('Motion must not animate with reduced-motion enabled');
        await page.emulateMedia({reducedMotion:'no-preference'});
        await page.locator('#capacidad-4').scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>document.querySelector('#capacidad-4 .xp-art').classList.contains('motion-enter'));
      }
      if(await page.locator('.studio-lab').count()){
        await page.locator('.lab-choice').nth(3).click();
        if(await page.locator('.lab-choice').nth(3).getAttribute('aria-pressed')!=='true') errors.push('Lab selection failed');
        if(await page.locator('.lab-panel a').getAttribute('href')!=='#capacidad-4') errors.push('Lab link failed');
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.waitForFunction(()=>document.querySelector('#studio-pause').disabled);
        await page.emulateMedia({reducedMotion:'no-preference'});
        await page.waitForFunction(()=>!document.querySelector('#studio-pause').disabled);
        await page.locator('#studio-pause').click();
        if(await page.locator('#studio-pause').getAttribute('aria-pressed')!=='true') errors.push('Hero pause failed');
      }
      if(await page.locator('.film-home').count()){
        if(await page.locator('main button').count()) errors.push('Unexpected application controls');
        if(await page.locator('.film-chapter').count()!==5) errors.push('Missing editorial chapter');
        await page.emulateMedia({reducedMotion:'no-preference'});
        await page.locator('#capacidad-3 [data-reveal]').scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>document.querySelector('#capacidad-3 [data-reveal]').classList.contains('film-arrive'));
        await page.emulateMedia({reducedMotion:'reduce'});
        if(await page.locator('#capacidad-3 [data-reveal]').evaluate(el=>getComputedStyle(el).animationName)!=='none') errors.push('Reduced motion not respected');
      }
      reports.push({width,checks,errors,violations});
      failed ||= checks.scrollWidth > width || checks.h1 !== 1 || checks.brokenImages.length > 0 || checks.missingAnchors.length > 0 || errors.length > 0 || violations.some(v=>['critical','serious'].includes(v.impact));
      console.log(JSON.stringify(reports[reports.length-1]));
      await context.close();
    }
  } finally {
    fs.writeFileSync('qa-output/report.json',JSON.stringify(reports,null,2));
    await browser.close();
  }
  if(failed) process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
