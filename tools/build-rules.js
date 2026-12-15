// Build the standalone explorer from the two published configs and public rules only.
// Node 20+, yaml 2, Mihomo. See tools/README.md.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {gzipSync} = require('node:zlib');
const {execFileSync} = require('node:child_process');
const YAML = require('yaml');
const assert = require('node:assert/strict');
const base = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(base, name), 'utf8');
const cache = path.resolve(process.argv[2] || require('node:os').tmpdir() + '/public-proxy-rules');
const meta = 'https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/';
const repo = 'https://github.com/sixvable/proxy-rule-icons-png';
const stamp = process.env.SNAPSHOT_DATE || new Date().toISOString().slice(0,10);
const db = {date:stamp,repo,clients:[],blocks:[]};
const sources = new Map(), paths = new Map();
const compact = s => s.replace(/\s*,\s*/g, ',').trim();
const digest = content => crypto.createHash('sha256').update(content).digest('hex');
const short = {'DOMAIN':'D','DOMAIN-SUFFIX':'S','DOMAIN-KEYWORD':'K','DOMAIN-REGEX':'R',
  'IP-CIDR':'I','IP-CIDR6':'I','PROCESS-NAME':'P','DOMAIN-WILDCARD':'W'};

async function file(name, url) {
  const f=path.resolve(cache,name);
  assert(f.startsWith(cache+path.sep) && url.startsWith('https://'), 'invalid public path');
  if (paths.has(f)) assert.equal(paths.get(f),url);
  paths.set(f,url);
  if (!fs.existsSync(f)) {
    if (process.env.OFFLINE) throw Error('Missing public source '+name);
    const r = await fetch(url,{signal:AbortSignal.timeout(45000)});
    if(!r.ok) throw Error(url+' HTTP '+r.status);
    const data = Buffer.from(await r.arrayBuffer());
    assert(data.length>0 && !data.subarray(0,80).toString().includes('<html'));
    fs.mkdirSync(path.dirname(f),{recursive:true});
    fs.writeFileSync(f,data);
  }
  return f;
}

function terms(payload,behavior) {
  return payload.map(v=>v.trim()).filter(v=>v && !/^(#|;|\/\/)/.test(v)).map(s=>{
    if (behavior==='ipcidr') return 'I'+s;
    if (behavior==='domain') {
      if(s.startsWith('+.')) return 'S'+s.slice(2);
      if(s.startsWith('.')) return 'W*'+s;
      return 'D'+s;
    }
    const [kind,value]=compact(s).split(',');
    assert(short[kind] && value,'Unsupported rule '+s);
    return short[kind]+value;
  });
}
async function loadProvider(p) {
  if(sources.has(p.url)) return sources.get(p.url);
  const f=await file(p.path,p.url);
  let raw;
  if(p.format==='mrs') {
    const dest=f+'.decoded';
    execFileSync(process.env.MIHOMO || 'mihomo',['convert-ruleset',p.behavior,'mrs',f,dest],{stdio:'pipe'});
    raw=fs.readFileSync(dest,'utf8').split(/\r?\n/);
    fs.unlinkSync(dest);
  } else {
    const s=fs.readFileSync(f,'utf8');
    raw=p.format==='text'?s.split(/\r?\n/):YAML.parse(s).payload;
  }
  const rows=terms(raw,p.behavior);
  assert(rows.length>0,'Empty '+p.url);
  const id=db.blocks.push(rows)-1;
  sources.set(p.url,id);
  return id;
}

// GeoSiteList contains nested length-delimited records and varints. Keep the
// actual regex/keyword records and attributes that are absent from domain MRS.
function* fields(buf) {
  let i=0;
  function uint() {
    let v=0, f=1;
    for(;;) {
      assert(i<buf.length && f<2**53,'Bad GeoSite varint');
      const v8=buf[i++];
      v+=(v8&127)*f;
      if(v8<128) return v;
      f*=128;
    }
  }
  while(i<buf.length) {
    const key=uint(),tag=key>>3,wire=key&7,n=uint();
    if(wire===0) yield [tag,n];
    else {
      assert(wire===2 && i+n<=buf.length,'Bad GeoSite field');
      const start=i; i+=n;
      yield [tag,buf.subarray(start,i)];
    }
  }
}
function geoSites(file,names) {
  const result={};
  for (const [,record] of fields(fs.readFileSync(file))) {
    const tag=fields(record).next().value[1].toString().toLowerCase();
    const keys=names.filter(k=>k.split('@')[0]===tag);
    if(!keys.length) continue;
    for(const k of keys) result[k]=[];
    for(const [field,domain] of fields(record)) {
      if(field!==2) continue;
      let t=0,value; const attrs=[];
      for (const [n,v] of fields(domain)) {
        if(n===1)t=v;
        if(n===2)value=v.toString();
        if(n===3)attrs.push(fields(v).next().value[1].toString().toLowerCase());
      }
      assert(t>=0 && t<=3 && value);
      for(const k of keys) if(!k.includes('@') || attrs.includes(k.split('@')[1]))
        result[k].push('KRSD'[t]+value);
    }
  }
  for(const k of names) assert(result[k]?.length,'Missing GeoSite '+k);
  return result;
}

function origin(url) {
  if(url.includes('/MetaCubeX/'))return 'MetaCubeX';
  if(url.includes('/blackmatrix7/'))return 'blackmatrix7';
  if(url.includes('/Accademia/'))return 'Accademia';
  if(url.includes('assets.zoom.us/'))return 'Zoom';
  if(url.includes('core.telegram.org/'))return 'Telegram';
  if(url.includes('/sixvable/'))return 'sixvable';
  throw Error('Label the new upstream '+url);
}
async function buildClient(mobile) {
  const filename=mobile?'Stash-Universal.stoverride':'Clash_rules_desktop.js';
  const src=read(filename);
  const cfg=mobile?YAML.parse(src):vm.runInNewContext(src+'\nmain({proxies:[{name:"HK 01",type:"socks5"},{name:"TW 01",type:"socks5"}]})',{}, {timeout:2000});
  const c={file:filename,hash:digest(src),name:mobile?'Stash':'Clash Verge Rev',mobile,defaults:{},sources:{},rules:[]};
  for(const g of cfg['proxy-groups']) {
    const pref=mobile?g.proxies?.[0]:g['default-selected'] || g.proxies?.[0];
    if(pref)c.defaults[g.name]=pref;
  }
  const lines=src.split('\n').map(v=>compact(v));
  for(const rule of cfg.rules) {
    const r=compact(rule);
    const at=lines.findIndex(line=>mobile?line==='- '+r:line.startsWith('"'+r+'"') ||
      (line.endsWith('" +') && r.startsWith(line.slice(1,-3))));
    assert(at>=0,'Missing source line for '+r);
    c.rules.push([r,at+1]);
  }
  for (const [key,p] of Object.entries(cfg['rule-providers'])) {
    c.sources[key]={id:await loadProvider(p),url:p.url,owner:origin(p.url),interval:p.interval,format:p.format,behavior:p.behavior};
  }
  if(!mobile) {
    const gs=[...new Set(c.rules.flatMap(([str])=>Array.from(str.matchAll(/GEOSITE,([^,)]+)/g),m=>m[1])))];
    const url=cfg['geox-url'].geosite;
    for(const [tag,rows] of Object.entries(geoSites(await file('geosite.dat',url),gs)))
      c.sources['GEOSITE:'+tag]={id:db.blocks.push(rows)-1,url,owner:'MetaCubeX',format:'GeoSite',behavior:'domain',interval:86400,preview:meta+'geosite/'+tag+'.list'};
  }
  const url=meta+'geoip/cn.mrs';
  c.sources['GEOIP:CN']={id:await loadProvider({path:'cn.mrs',url,format:'mrs',behavior:'ipcidr'}),
    url,owner:'MetaCubeX',format:'GeoIP 参考',behavior:'ipcidr',preview:meta+'geoip/cn.list'};
  db.clients.push(c);
  console.log(c.name,c.rules.length,'rules',Object.keys(cfg['rule-providers']).length,'providers');
}
async function main() {
  await buildClient(false);
  await buildClient(true);
  require('./catalog')(base,db);
  const payload=gzipSync(Buffer.from(JSON.stringify(db)),{level:9}).toString('base64');
  const html=read('tools/viewer.html')
    .replace('/* MATCHER */',()=>read('tools/matcher.js'))
    .replace('SNAPSHOT_BASE64',()=>payload);
  fs.writeFileSync(path.join(base,'rule-explorer.html'),html);
  console.log('Unique blocks',db.blocks.length,'entries',db.blocks.reduce((n,x)=>n+x.length,0),'base64',payload.length);
}
main().catch(err=>{ console.error(err); process.exitCode=1; });
