import {chromium} from 'playwright';
import fs from 'node:fs/promises';
await fs.mkdir('recordings',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:'recordings',size:{width:1280,height:800}}});
const page=await context.newPage();
try {
 await page.goto('https://assignment-1-portfolio-site-1.onrender.com/',{waitUntil:'networkidle',timeout:120000});
 await page.getByText('Assignment 4 release',{exact:false}).first().waitFor({timeout:30000});
 await page.waitForTimeout(5000);
 for (const tab of ['Projects','Education','Contact','Sign up','Sign in','Home']){
  await page.getByRole('button',{name:tab,exact:true}).first().click();
  await page.waitForTimeout(4500);
 }
 await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'}));
 await page.waitForTimeout(2000);
}finally{await context.close();await browser.close();}
