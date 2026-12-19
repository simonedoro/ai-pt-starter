const enc=new TextEncoder();
async function signature(value,secret){const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return [...new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(value)))].map(x=>x.toString(16).padStart(2,'0')).join('')}
function equal(a,b){if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0}
const login=`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PT · Enter code</title><script>if(location.hash.startsWith("#pt-connect=")){sessionStorage.setItem("pt-pairing",location.hash.slice(12));history.replaceState(null,"",location.pathname)}</script><style>body{font:18px system-ui;max-width:360px;margin:15vh auto;padding:24px}input,button{font:inherit;min-height:48px;width:100%;box-sizing:border-box;margin:12px 0}button{background:#c4122f;color:white;border:0}h1{font-size:48px}</style><h1>PT</h1><p>Your training, ready when you are.</p><form method="post" action="/pt/login"><label for="code">Access code</label><input id="code" name="code" type="password" required maxlength="128" autocomplete="current-password"><button>Enter</button></form></html>`;
function response(body,status=200,extra={}){return new Response(body,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",...extra}})}
export default {async fetch(request,env){
 const url=new URL(request.url);if(url.pathname!=='/pt'&&!url.pathname.startsWith('/pt/'))return response('Not found',404);
 if(!env.APP_CODE||!env.SESSION_SECRET||env.SESSION_SECRET.length<32||!env.LOGIN_LIMIT)return response('Access is not configured yet.',503);
 if(url.pathname==='/pt')return response('',302,{Location:'/pt/'});
 if(url.pathname==='/pt/login'&&request.method==='POST'){
  if(request.headers.get('Origin')!==url.origin)return response('Request refused',403);
  const limit=await env.LOGIN_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});if(!limit.success)return response('Too many attempts. Try again in a minute.',429);
  if(Number(request.headers.get('Content-Length')||0)>1024)return response('Request too large',413);
  const raw=await request.text();if(raw.length>1024)return response('Request too large',413);
  const code=new URLSearchParams(raw).get('code')||'';
  if(!equal(await signature(code,env.SESSION_SECRET),await signature(env.APP_CODE,env.SESSION_SECRET)))return response(login.replace('Your training, ready when you are.','Incorrect code. Try again.'),401);
  const expires=String(Date.now()+7*86400e3),token=expires+'.'+await signature(expires,env.SESSION_SECRET);
  return response('',303,{Location:'/pt/','Set-Cookie':'__Secure-pt='+token+'; Path=/pt/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800'});
 }
 const token=(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('__Secure-pt='))?.slice(12)||'';
 const [expires,mac]=token.split('.');const valid=/^\d+$/.test(expires||'')&&Number(expires)>Date.now()&&Number(expires)<=Date.now()+7*86400e3&&equal(mac||'',await signature(expires,env.SESSION_SECRET));
 if(!valid)return url.pathname==='/pt/'?response(login):response('Enter your code at /pt/',401);

 if(url.pathname==='/pt/api/sync'||url.pathname==='/pt/api/connect-pt'){
  if(!env.TRAINING_DB||!env.SYNC_LIMIT)return response('Cloud storage not configured',503);
  const syncLimit=await env.SYNC_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});if(!syncLimit.success)return response('Sync rate limit reached; retry shortly',429);
  if(['PUT','POST'].includes(request.method)&&request.headers.get('Origin')!==url.origin)return response('Request refused',403);
  const key=request.headers.get('X-PT-Sync-Key')||'';if(!/^[a-f0-9]{64}$/.test(key))return response('Personal sync key required',401);
  const space=[...new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(key)))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const json=value=>new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

  if(url.pathname==='/pt/api/connect-pt'){
   if(request.method!=='POST')return response('Method not allowed',405);
   if(!env.PT_PAIRING_CODE)return response('PT connection is not configured',503);
   const raw=await request.text();if(raw.length>1024)return response('Invalid pairing request',400);let data;try{data=JSON.parse(raw)}catch{return response('Invalid JSON',400)}
   if(typeof data.code!=='string'||!equal(await signature(data.code,env.SESSION_SECRET),await signature(env.PT_PAIRING_CODE,env.SESSION_SECRET)))return response('Invalid PT pairing code',403);
   await env.TRAINING_DB.prepare("INSERT INTO pt_agent_link(name,space,linked_at) VALUES('owner',?,?) ON CONFLICT(name) DO NOTHING").bind(space,Date.now()).run();
   const owner=await env.TRAINING_DB.prepare("SELECT space FROM pt_agent_link WHERE name='owner'").first();if(owner.space!==space)return response('A different device space is already linked. Use your personal device-link key to connect another device.',409);
   return json({connected:true});
  }

  if(request.method==='GET'){const result=await env.TRAINING_DB.prepare('SELECT doc, body, updated FROM training_documents WHERE space = ?').bind(space).all();const owner=await env.TRAINING_DB.prepare("SELECT space FROM pt_agent_link WHERE name='owner'").first();return json({agentConnected:owner?.space===space,documents:Object.fromEntries(result.results.map(x=>[x.doc,{value:JSON.parse(x.body),updated:x.updated}]))})}
  if(request.method!=='PUT')return response('Method not allowed',405);
  const raw=await request.text();if(raw.length>2000000)return response('Backup too large',413);
  let data;try{data=JSON.parse(raw)}catch{return response('Invalid JSON',400)}
  const entries=Object.entries(data.documents||{});if(entries.length>500)return response('Too many documents',413);
  const statements=[];
  for(const[doc,item]of entries){if(!/^(logs|workouts)\/[a-zA-Z0-9_-]+$|^(plan|state|profile)\/current$/.test(doc)||!item||!Number.isSafeInteger(item.updated)||item.updated<0||item.updated>Date.now()+300000||!item.value||typeof item.value!=='object'||Array.isArray(item.value)||JSON.stringify(item.value).length>100000)return response('Invalid document',400);statements.push(env.TRAINING_DB.prepare('INSERT INTO training_documents (space,doc,body,updated) VALUES (?,?,?,?) ON CONFLICT(space,doc) DO UPDATE SET body=excluded.body,updated=excluded.updated WHERE excluded.updated > training_documents.updated').bind(space,doc,JSON.stringify(item.value),item.updated))}
  for(let i=0;i<statements.length;i+=50)await env.TRAINING_DB.batch(statements.slice(i,i+50));return json({saved:entries.length});
 }

 if(request.method!=='GET'&&request.method!=='HEAD')return response('Method not allowed',405);
 const assetUrl=new URL(request.url);assetUrl.pathname=url.pathname.slice(3)||'/';const asset=await env.ASSETS.fetch(new Request(assetUrl,request));const headers=new Headers(asset.headers);headers.set('Cache-Control','no-store');headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','no-referrer');headers.set('X-Frame-Options','DENY');headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://raw.githubusercontent.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");return new Response(asset.body,{status:asset.status,headers});
}};
