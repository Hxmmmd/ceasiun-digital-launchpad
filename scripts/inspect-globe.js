const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  
  const data = await page.evaluate(() => {
    const section = document.querySelector('[data-slot="testimonial-globe"]');
    const stage = section ? section.querySelector(':scope > div:nth-child(2)') : null;
    const globeBox = document.querySelector('[data-globe-box]');
    const header = section ? section.querySelector('header') : null;
    const card = document.querySelector('[data-quote-region]');
    const canvas = document.querySelector('canvas');
    const pins = Array.from(document.querySelectorAll('[data-pin]')).map(p => ({
      index: p.dataset.pin,
      rect: p.getBoundingClientRect(),
      style: p.style.cssText,
    }));
    
    return {
      sectionRect: section ? section.getBoundingClientRect() : null,
      stageRect: stage ? stage.getBoundingClientRect() : null,
      stageDisplay: stage ? getComputedStyle(stage).display : null,
      stageGridCols: stage ? getComputedStyle(stage).gridTemplateColumns : null,
      globeBoxRect: globeBox ? globeBox.getBoundingClientRect() : null,
      globeBoxGridArea: globeBox ? {
        gridColumnStart: getComputedStyle(globeBox).gridColumnStart,
        gridRowStart: getComputedStyle(globeBox).gridRowStart,
        width: getComputedStyle(globeBox).width,
        height: getComputedStyle(globeBox).height,
      } : null,
      headerRect: header ? header.getBoundingClientRect() : null,
      canvasRect: canvas ? canvas.getBoundingClientRect() : null,
      canvasSize: canvas ? { width: canvas.width, height: canvas.height } : null,
      pins: pins.slice(0, 3),
    };
  });
  
  console.log(JSON.stringify(data, null, 2));
  await browser.close();
})();

