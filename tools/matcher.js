'use strict';
// A local, deterministic rule trace. No DNS, socket, geolocation or subscription access.
const RuleExplorer = (() => {
  const types = {'DOMAIN':'D','DOMAIN-SUFFIX':'S','DOMAIN-KEYWORD':'K','DOMAIN-REGEX':'R',
    'DOMAIN-WILDCARD':'W','IP-CIDR':'I','IP-CIDR6':'I','PROCESS-NAME':'P'};
  const lan = ['10.0.0.0/8','127.0.0.0/8','169.254.0.0/16','172.16.0.0/12','192.168.0.0/16','::1/128','fc00::/7','fe80::/10'];
  const netCache = new Map();
  function ip(text) {
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(text) && text.split('.').every(s=>+s<=255)) {
      return {bits:32, n:text.split('.').reduce((n,x)=>(n<<8n)+BigInt(x),0n)};
    }
    if(!text.includes(':'))return null;
    let v;
    try { v = new URL('http://['+text+']/').hostname.slice(1,-1); } catch {return null;}
    const [left,right] = v.split('::').map(s=>s?s.split(':'):[]);
    const groups=right ? left.concat(Array(8-left.length-right.length).fill('0'),right):left;
    return {bits:128,n:groups.reduce((n,x)=>(n<<16n)+BigInt('0x'+x),0n)};
  }
  function inNet(addr,cidr) {
    if(!addr) return false;
    if(!netCache.has(cidr)) {
      const [s,p]=cidr.split('/'), base=ip(s);
      if(!base || !(+p>=0 && +p<=base.bits))throw Error('无效网段 '+cidr);
      const shift=BigInt(base.bits-Number(p));
      netCache.set(cidr,{shift,bits:base.bits,prefix:base.n>>shift});
    }
    const net=netCache.get(cidr);
    return addr.bits===net.bits && (addr.n>>net.shift)===net.prefix;
  }
  function target(value,opts={}) {
    let host, port=443;
    const text=value.trim();
    if(!text || /[\s\\]/.test(text) || text.length>4096)throw Error('请输入有效域名、网址、IPv4 或 IPv6。');
    try {
      const uri=ip(text)?.bits===128?'['+text+']':text;
      const u=new URL(/^[a-z]+:\/\//i.test(uri)?uri:'https://'+uri);
      if(!/^https?:$/.test(u.protocol) || u.username || u.password)throw Error();
      host=u.hostname.toLowerCase().replace(/^\[|\]$|\.$/g,'');
      if(!host || host.length>253 || (!ip(host) && !/^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(host)))throw Error();
      port=Number(u.port || (u.protocol==='http:'?80:443));
    } catch { throw Error('请检查域名或 IP 格式。网址仅支持 HTTP 和 HTTPS。'); }
    if(opts.port)port=Number(opts.port);
    if(!Number.isInteger(port)||port<1||port>65535)throw Error('端口范围为 1–65535。');
    const asn=String(opts.asn||'').trim().replace(/^AS/i,'');
    if(asn && (!/^\d+$/.test(asn)||+asn<1||+asn>4294967295))throw Error('请输入有效的 ASN 编号。');
    const numeric=ip(host), addr=opts.address?ip(opts.address.trim()):null;
    if(opts.address && !addr)throw Error('请检查解析 IP 的格式。');
    return {host,asn,domain:numeric?'':host,addr:numeric||addr,port,network:opts.network||'tcp',process:(opts.process||'').trim().toLowerCase()};
  }

  // Split only outer commas. The rule value itself can contain regex quantifiers or nested conditions.
  function parts(raw) {
    const text=raw.replace(/,(no-resolve|pre-matching)$/,'');
    const cut=text.lastIndexOf(',');
    const body=text.slice(0,cut);
    return {body,group:text.slice(cut+1),kind:body.split(',')[0],pre:raw.endsWith(',pre-matching')};
  }
  function children(body) {
    if(!body.startsWith('(')||!body.endsWith(')'))throw Error(body);
    const list=[];let depth=0,start;
    for(let i=1;i<body.length-1;i++){
      if(body[i]==='(' && depth++===0)start=i+1;
      if(body[i]===')' && --depth===0)list.push(body.slice(start,i));
    }
    if(depth || !list.length)throw Error(body);
    return list;
  }
  function wild(s,labels) {
    let rx='';
    for(const c of s) rx+=c==='*'?(labels?'[^.]+':'.*'):c==='?'?'.':/[\w-]/.test(c)?c:'\\'+c;
    return new RegExp('^'+rx+'$','i');
  }
  function atom(kind,value) {
    const v=value.toLowerCase(),suffix=kind==='S';
    if(kind==='I')return t=>inNet(t.addr,v);
    if(kind==='P')return t=>t.process===v;
    if(kind==='K')return t=>!!t.domain && t.domain.includes(v);
    if(kind==='R'||kind==='W'||v.includes('*')){
      const re=kind==='R'?new RegExp(value.replace(/^\(\?i\)/,''),'i'):wild(v,kind!=='W');
      return t=>!!t.domain && (re.test(t.domain) || (suffix && t.domain.split('.').some((_,i,arr)=>re.test(arr.slice(i).join('.')))));
    }
    if(kind==='S')return t=>t.domain===v||t.domain.endsWith('.'+v);
    if(kind==='D')return t=>t.domain===v;
    throw Error('未知规则类型 '+kind);
  }
  function index(rows) {
    const exact=new Map(),suffix=new Map(),other=[],nets=[];
    for(const row of rows){
      const k=row[0],v=row.slice(1);
      if((k==='S'||k==='D')&&!v.includes('*'))(k==='S'?suffix:exact).set(v.toLowerCase(),row);
      else (k==='I'?nets:other).push([atom(k,v),row]);
    }
    return t=>{
      let hit=exact.get(t.domain);
      if(!hit && suffix.size && t.domain) {
        let d=t.domain;
        while(d) {
          if((hit=suffix.get(d)))break;
          const i=d.indexOf('.');
          if(i<0)break;
          d=d.slice(i+1);
        }
      }
      if(!hit)hit=other.find(([test])=>test(t))?.[1];
      if(!hit && t.addr)hit=nets.find(([test])=>test(t))?.[1];
      return hit || null;
    };
  }
  function describe(row) {
    return ({S:'后缀 ',D:'域名 ',K:'关键词 ',R:'正则 ',I:'网段 ',W:'通配 ',P:'进程 '}[row[0]]||'')+row.slice(1);
  }
  function compile(db) {
    const blocks=db.blocks.map(index);
    return db.clients.map(client=>{
      const rules=client.rules.map(([raw,line],i)=>{
        const r={raw,line,n:i+1,...parts(raw),refs:[]};
        function evaluate(body) {
          body=body.replace(/,no-resolve$/,'');
          const pos=body.indexOf(','),kind=pos<0?body:body.slice(0,pos), val=body.slice(pos+1);
          if(['AND','OR','NOT'].includes(kind)) {
            const tests=children(val).map(evaluate);
            return t=>{
              if(kind==='NOT' && !t.addr && val.includes('GEOIP,'))return null;
              const hits=tests.map(f=>f(t));
              if(kind==='NOT')return hits[0]?null:'排除 '+val;
              if(kind==='OR')return hits.find(Boolean)||null;
              return hits.every(Boolean)?hits.join(' + '):null;
            };
          }
          if(kind==='IP-ASN')return t=>t.asn===val?'AS'+val:null;
          if(kind==='MATCH') return ()=>'其余连接';
          if(kind==='GEOIP' && val==='LAN')return t=>lan.some(n=>inNet(t.addr,n))?'局域网地址':null;
          if(['RULE-SET','GEOSITE','GEOIP'].includes(kind)) {
            const key=kind==='RULE-SET'?val:kind+':'+val;
            const src=client.sources[key];
            if(!src)throw Error('找不到规则集 '+key);
            r.refs.push(key);
            return t=>{
              const entry=blocks[src.id](t);
              return entry?describe(entry):null;
            };
          }
          if(kind==='NETWORK')return t=>t.network===val.toLowerCase()?val.toUpperCase():null;
          if(kind==='DST-PORT')return t=>t.port===Number(val)?'端口 '+val:null;
          const test=atom(types[kind],val);
          return t=>test(t)?describe(types[kind]+val):null;
        }
        r.test=evaluate(r.body);
        r.choice=client.defaults[r.group]||r.group;
        r.href=db.repo+'/blob/main/'+client.file+'#L'+line;
        r.owners=[...new Set(r.refs.map(k=>client.sources[k].owner))];
        if(!r.owners.length)r.owners=['本仓库'];
        r.search=[raw,r.choice,...r.owners,...r.refs].join(' ').toLowerCase();
        return r;
      });
      const ordered=[...rules.filter(r=>r.pre),...rules.filter(r=>!r.pre)];
      function trace(input) {
        const t=client.mobile?{...input,process:''}:input;
        const hits=[];
        for(const rule of ordered) {
          const reason=rule.test(t);
          if(reason)hits.push({rule,reason});
        }
        return hits;
      }
      return {...client,rules,trace};
    });
  }
  return {target,compile,describe,ip,inNet};
})();
if(typeof module!=='undefined')module.exports=RuleExplorer;
