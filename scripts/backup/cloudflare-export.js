// Run only in the authenticated dashboard. GET-only; no cookies/tokens are exported.
if (location.origin !== "https://dash.cloudflare.com") throw new Error("Wrong dashboard origin");
window.__jgBackupExport = {state:'running'};
(async()=>{
 const read = async(path)=>{const r=await fetch('/api/v4'+path,{credentials:'same-origin',method:'GET'});const j=await r.json();return {status:r.status,success:j.success,result:j.result,result_info:j.result_info,error_codes:(j.errors||[]).map(e=>e.code)}};
 const zones=await read('/zones?name=jaredgoldberg.ca');
 if(!zones.success||zones.result.length!==1)throw new Error('Zone lookup failed');
 const zone=zones.result[0];if(zone.name!=='jaredgoldberg.ca')throw new Error('Zone mismatch');
 const base='/zones/'+zone.id;
 const data={zone,observed_at_utc:new Date().toISOString(),source:'authenticated-existing-Chrome-session',read_only:true};
 for(const [name,path] of Object.entries({dns_records:'/dns_records?per_page=5000',settings:'/settings',page_rules:'/pagerules?per_page=100',rulesets:'/rulesets',workers_routes:'/workers/routes'})){data[name]=await read(base+path)}
 data.ruleset_details=[];
 if(data.rulesets.success)for(const rule of data.rulesets.result)data.ruleset_details.push(await read(base+'/rulesets/'+rule.id));
 window.__jgBackupExport={state:'complete',data};
})().catch(()=>{window.__jgBackupExport={state:'error'}});
'Cloudflare read-only export started'
