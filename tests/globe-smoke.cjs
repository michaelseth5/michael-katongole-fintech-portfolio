/* Browser integration smoke test for the existing static HTML portfolio.
   Trade and GDP responses in this test are fixtures, never production data. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const root = path.resolve(__dirname, '..');
  const mime = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.geojson':'application/geo+json','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.avif':'image/avif'};
  const server = http.createServer((req,res) => {
    const url = new URL(req.url, 'http://localhost');
    if ((url.pathname === '/api/markets' || url.pathname === '/api/financial')) {
      res.setHeader('Content-Type','application/json');
      const year=Number(url.searchParams.get('year') || 2024);
      if (url.searchParams.get('dataset')==='gdp') {
        res.end(JSON.stringify({country:url.searchParams.get('country'),value:1500000000000,year,source:'TEST FIXTURE'}));
        return;
      }
      if (url.searchParams.get('dataset')==='trade') {
        res.end(JSON.stringify({reporter:Number(url.searchParams.get('reporter')),year,source:'TEST FIXTURE',flows:[
          {from:842,to:124,flow:'X',usd:1200000000,year,partner:'Canada'},
          {from:124,to:842,flow:'M',usd:2400000000,year,partner:'Canada'},
          {from:842,to:826,flow:'X',usd:900000000,year,partner:'United Kingdom'}
        ]}));
        return;
      }
      res.end(JSON.stringify({quotes:{
        '^GSPC':{price:6100,previousClose:6000,source:'TEST FIXTURE'},
        '^DJI':{price:41000,previousClose:42000,source:'TEST FIXTURE'},
        'BTC-USD':{price:98000,previousClose:96000,source:'TEST FIXTURE'},
        'ETH-USD':{price:3100,previousClose:3200,source:'TEST FIXTURE'},
        '^FVX':{price:38.2,previousClose:37.5,yieldPercent:3.82,source:'TEST FIXTURE'}
      },updatedAt:new Date().toISOString()}));return;
    }
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    if (!file.startsWith(root+path.sep)) {res.writeHead(403);res.end();return;}
    fs.readFile(file,(err,data)=>{
      if(err){res.writeHead(404);res.end('Not found');return;}
      res.setHeader('Content-Type',mime[path.extname(file)] || 'application/octet-stream');
      res.end(data);
    });
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const address='http://127.0.0.1:'+server.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const page=await browser.newPage({viewport:{width:1280,height:850}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(address,{waitUntil:'domcontentloaded',timeout:60000});
    await page.locator('#mtv-choice[open] [data-mtv-choice="instant"]').click({timeout:20000});
    await page.locator('#mtv-choice[open]').waitFor({state:'hidden'});
    await page.locator('#financial-globe canvas').waitFor({timeout:60000});
    await page.waitForFunction(()=>/United States/i.test(document.querySelector('.gf-panel h3')?.textContent||''));
    assert.equal(await page.locator('#home .home-profile-name').isVisible(),true);
    assert.match(await page.locator('#home .home-profile-name').innerText(),/Michael Katongole/);
    assert.equal(await page.locator('#home .home-profile-photo').isVisible(),true);
    const layout=await page.evaluate(()=>{
      const profile=document.querySelector('.home-profile-v2').getBoundingClientRect();
      const globe=document.querySelector('.globe-wrap').getBoundingClientRect();
      const panel=document.querySelector('.gf-panel').getBoundingClientRect();
      return {profileRight:profile.right,profileBottom:profile.bottom,globeLeft:globe.left,
        globeTop:globe.top,globeBottom:globe.bottom,panelTop:panel.top};
    });
    assert.ok(layout.profileRight <= layout.globeLeft || layout.profileBottom <= layout.globeTop,
      'The globe should not overlap the hero identity');
    assert.ok(layout.panelTop >= layout.globeBottom,'Trade details should sit below the globe');
    assert.match(await page.locator('.gf-panel').innerText(),/Exports/);
    assert.match(await page.locator('.gf-panel').innerText(),/Imports/);
    assert.equal(await page.locator('.gf-expand').count(),1);
    // Interaction checks: compare rendered WebGL canvas pixels, not merely visibility.
    await page.mouse.move(0,0);
    const globeCanvas=page.locator('#financial-globe canvas');
    const rect=await globeCanvas.boundingBox();
    assert.ok(rect&&rect.width>100&&rect.height>100,'Globe canvas has measurable dimensions');
    const px=rect.x+rect.width*.53,py=rect.y+rect.height*.58;
    await page.waitForTimeout(550);
    const pixelsBefore=await globeCanvas.screenshot();
    await page.mouse.move(px,py);
    await page.mouse.down();
    await page.mouse.move(px+Math.min(100,rect.width*.18),py+35,{steps:12});
    await page.mouse.up();
    await page.waitForTimeout(650);
    const pixelsAfterDrag=await globeCanvas.screenshot();
    assert.notEqual(Buffer.compare(pixelsBefore,pixelsAfterDrag),0,'Drag should visually rotate the globe');
    await page.mouse.move(px,py);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0,-300);
    await page.keyboard.up('Control');
    await page.waitForTimeout(700);
    const pixelsAfterZoom=await globeCanvas.screenshot();
    assert.notEqual(Buffer.compare(pixelsAfterDrag,pixelsAfterZoom),0,'Control plus wheel should visually zoom the globe');
    await page.locator('.gf-expand').click();
    await page.waitForFunction(()=>Boolean(document.fullscreenElement),{timeout:7000});
    await page.locator('.gf-expand').click();
    await page.waitForFunction(()=>!document.fullscreenElement,{timeout:7000});
    assert.match(await page.locator('.gf-panel h3').innerText(),/United States/i);
    assert.equal(await page.locator('.gf-panel').isVisible(),true);
    await page.waitForFunction(()=>innerWidth===1280);
    await Promise.all([
      page.waitForEvent('domcontentloaded'),
      page.setViewportSize({width:390,height:844})
    ]);
    await page.waitForFunction(()=>document.documentElement.classList.contains('mobile-classic'));
    await page.locator('.mk-mobile-menu-button').waitFor();
    assert.equal(await page.locator('#financial-globe canvas').count(),0,'Mobile uses its lightweight layout');
    await page.setViewportSize({width:1440,height:900});
    try {
      await page.waitForFunction(()=>document.body?.classList.contains('tv-mode'),null,{timeout:30000});
    } catch(error) {
      console.log(await page.evaluate(()=>({width:innerWidth,screen:screen.width,root:document.documentElement.className,body:document.body?.className,ready:document.readyState,returned:window.__mkResponsiveReturn})));
      throw error;
    }
    await page.locator('#financial-globe canvas').waitFor({timeout:60000});
    await page.waitForFunction(()=>{
      const mount=document.getElementById('financial-globe');
      const canvas=mount?.querySelector('canvas');
      if(!canvas)return false;
      const box=mount.getBoundingClientRect(), rendered=canvas.getBoundingClientRect();
      return box.width>100 && box.height>100 &&
        Math.abs(box.width-rendered.width)<3 && Math.abs(box.height-rendered.height)<3;
    });
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex, nofollow, noarchive, nosnippet');
    await page.locator('.mk-skip-link').focus();
    assert.equal(await page.evaluate(()=>document.activeElement?.className),'mk-skip-link');
    await page.screenshot({path:'globe-smoke.png',fullPage:false});
    const globeErrors=errors.filter(m=>/globe|three|webgl|financial/i.test(m));
    assert.deepEqual(globeErrors,[],'Globe console errors: '+globeErrors.join('; '));
    console.log('PASS: globe renders trade details, rotates, zooms, enters fullscreen, and resizes on desktop return');
  } finally {
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(err=>{console.error(err);process.exitCode=1});
