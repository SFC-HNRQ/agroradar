import { textoVisivel, AGENTE } from './tools/radar-lib.mjs';
const cab={'user-agent':AGENTE}, g=async(u,o)=>{try{const r=await fetch(u,{headers:cab,signal:AbortSignal.timeout(60000),...o});const b=Buffer.from(await r.arrayBuffer());return [r.status,r.headers.get('content-type'),b.length,b]}catch(e){return ['erro',String(e.cause&&e.cause.code||e.name),0,Buffer.from('')]}};
const l=await g('https://normas.leg.br/api/public/normas?urn=urn:lex:br:federal:lei:1997-01-08;9433&tipo_documento=maior-detalhe');
const j=JSON.parse(l[3].toString());console.log(Object.keys(j).join(' '));console.log(JSON.stringify(j.encoding||j.workExample||'',null,0).slice(0,1500));console.log(JSON.stringify(j.hasPart||'').slice(0,800));
const u=[...l[3].toString().matchAll(/"contentUrl":"([^"]+)"/g)].map(m=>m[1]);
for(const x of u){for(const y of [x,x.replace('/api/binario','/api/public/binario')]){const r=await g(y);console.log(y,r[0],r[1],r[2],textoVisivel(r[3].toString()).slice(0,200));await new Promise(z=>setTimeout(z,1500))}}
const v=async(u,ps)=>{const r=await g(u);const t=textoVisivel(r[3].toString());console.log('\n##',u,r[0],r[1],t.length,t.slice(0,200));for(const p of ps){let i=-1,n=0;while((i=t.indexOf(p,i+1))>=0&&n++<3)console.log('  ['+p+']',t.slice(Math.max(0,i-150),i+150))}};
await v('https://www.in.gov.br/en/web/dou/-/portaria-mapa-n-298-de-22-de-setembro-de-2021-347039095',['metros','sipeagro','298']);
await v('https://developers.google.com/earth-engine/guides/noncommercial_tiers',['restrict','exceed']);
await v('https://developers.google.com/earth-engine/apidocs/ee-imagecollection-filterdate',['exclusive','end']);
await v('https://conama.mma.gov.br/robots.txt',[]);await v('https://arquivos.ana.gov.br/robots.txt',[]);await v('https://cetesb.sp.gov.br/robots.txt',[]);
const c=await g('https://cetesb.sp.gov.br/areas-contaminadas/wp-content/uploads/sites/17/2025/08/Cap-1-Introducao-ao-Gerenciamento-de-Areas-Contaminadas.pdf');console.log('\n## cetesb',c[0],c[1],c[3].toString().replace(/\s+/g,' ').slice(0,1200));
await v('https://edisciplinas.usp.br/mod/resource/view.php?id=4795356',[]);
