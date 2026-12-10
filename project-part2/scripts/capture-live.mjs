import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
const url='https://assignment-1-portfolio-site-1.onrender.com/';
const expected=process.env.EXPECTED_RELEASE==='after'?'Assignment 4 release':'Final release: secure account management';
const output=process.env.EVIDENCE_DIR||'evidence';
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 const page=await context.newPage();
 let matched=false;
 for(let i=0;i<30;i++){
  try{
   await page.goto(url,{waitUntil:'networkidle',timeout:25000});
   await page.getByText(expected,{exact:false}).first().waitFor({timeout:4000});
   matched=true;break;
  }catch(e){console.log('Waiting for expected live release',i+1);await new Promise(r=>setTimeout(r,5000));}
 }
 if(!matched)throw Error('Expected live release did not appear');
 await page.getByText('PortfolioForge',{exact:true}).first().waitFor();
 await page.screenshot({path:output+'/home.png',fullPage:true});
 const api=await context.request.get(url+'api/health');
 const projects=await context.request.get(url+'api/projects');
 const metrics=await page.evaluate(()=>({navigation:performance.getEntriesByType('navigation').map(x=>({domContentLoadedMs:x.domContentLoadedEventEnd,loadMs:x.loadEventEnd,transferBytes:x.transferSize})),resources:performance.getEntriesByType('resource').map(x=>({url:x.name,transferBytes:x.transferSize,encodedBytes:x.encodedBodySize,durationMs:x.duration}))}));
 const assets=await page.locator('script[src],link[rel=stylesheet]').evaluateAll(els=>els.map(x=>x.src||x.href));
 const headers=[];
 for(const asset of assets){const a=await context.request.get(asset);headers.push({url:asset,status:a.status(),cacheControl:a.headers()['cache-control']||''});}
 await page.reload({waitUntil:'networkidle'});
 const repeat=await page.evaluate(()=>performance.getEntriesByType('resource').map(x=>({url:x.name,transferBytes:x.transferSize,encodedBytes:x.encodedBodySize})));
 await page.getByRole('button',{name:'Projects',exact:true}).click();
 await page.getByRole('heading',{name:'Projects',exact:true}).first().waitFor();
 await page.waitForTimeout(1000);await page.screenshot({path:output+'/projects.png',fullPage:true});
 await page.getByRole('button',{name:'Education',exact:true}).click();await page.waitForTimeout(1000);await page.screenshot({path:output+'/education.png',fullPage:true});
 await page.getByRole('button',{name:'Contact',exact:true}).click();await page.waitForTimeout(1000);await page.screenshot({path:output+'/contact.png',fullPage:true});
 await page.getByRole('button',{name:'Sign in',exact:true}).first().click();await page.waitForTimeout(500);await page.screenshot({path:output+'/signin.png',fullPage:true});
 const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});await phone.goto(url,{waitUntil:'networkidle'});await phone.screenshot({path:output+'/mobile.png',fullPage:true});
 const result={url,expected,checkedAt:new Date().toISOString(),healthStatus:api.status(),health:await api.json(),projectsStatus:projects.status(),projectCount:(await projects.json()).length,metrics,headers,repeat};
 await fs.writeFile(output+'/measurements.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 if(api.status()!==200||projects.status()!==200)throw Error('API failed');
 if(process.env.EXPECTED_RELEASE==='after'&&!headers.some(x=>x.cacheControl.includes('immutable')))throw Error('Optimized caching not visible');
}finally{await browser.close();}
