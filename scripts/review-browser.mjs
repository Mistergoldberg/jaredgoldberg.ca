// Test-only credentials are scoped to QA; never put them in URLs or reports.
import {chromium,firefox,webkit} from 'playwright';
import {readFile} from 'node:fs/promises';
export async function launchReviewBrowser(){
 const name=process.env.REVIEW_BROWSER||'chromium';
 const engine={chromium,firefox,webkit}[name];if(!engine)throw Error('Unknown review browser');
 let auth;
 if(process.env.QA_CREDENTIALS_FILE){
  const origin='https://qa.jaredgoldberg.ca';
  if(new URL(process.env.PREVIEW_URL||'http://127.0.0.1:4173').origin!==origin)throw Error('QA credentials require the exact QA origin');
  const c=JSON.parse(await readFile(process.env.QA_CREDENTIALS_FILE,'utf8'));
  if(c.origin!==origin)throw Error('Credential origin mismatch');
  auth={username:c.username,password:c.password,origin};
 }
 const browser=await engine.launch(name==='chromium'?{channel:'chrome',headless:true}:{headless:true});
 for(const method of ['newContext','newPage']){
  const original=browser[method].bind(browser);
  browser[method]=options=>original({...options,...(auth?{httpCredentials:auth}:{})});
 }
 return browser;
}
