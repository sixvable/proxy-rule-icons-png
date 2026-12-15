'use strict';
const {compile,target}=require('./matcher');
const fs=require('node:fs');
const path=require('node:path');

function preview(clients,db) {
  const host='officecdn.microsoft.com.edgesuite.net';
  const cards=clients.map((client,i)=>{
    const hits=client.trace(target(host)), a=hits[0].rule, b=hits.find(h=>h.rule.group==='Apps-Apple').rule;
    const x=i*516+26;
    return [
      '<g transform="translate('+x+',88)">',
      '<rect width="500" height="158" fill="white" stroke="#d8e3ef" rx="13"/>',
      '<text x="22" y="32" font-size="19" font-weight="700">'+client.name+'</text>',
      '<text x="478" y="32" text-anchor="end" fill="#5c6d80" font-size="15">'+client.rules.length+' 条规则</text>',
      '<rect x="16" y="47" width="468" height="52" rx="8" fill="#e4f6f0"/>',
      '<circle cx="36" cy="73" r="5" fill="#007568"/><path d="M36 81V119" stroke="#b1c6d8" stroke-width="2"/>',
      '<circle cx="36" cy="126" r="5" fill="#fff" stroke="#99adbd" stroke-width="2"/>',
      '<g fill="#006b5c" font-weight="600"><text x="51" y="79">首条命中</text>',
      '<text x="147" y="79" class="code">#'+a.n+'  '+a.group+'</text>',
      '<text x="469" y="79" text-anchor="end" class="code">→ '+a.choice+'</text></g>',
      '<g fill="#536a7b"><text x="51" y="132">后续匹配</text>',
      '<text x="147" y="132" class="code">#'+b.n+'  '+b.group+'</text>',
      '<text x="469" y="132" text-anchor="end">'+b.owners[0]+'</text></g></g>'
    ].join('\n');
  }).join('\n');
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1068" height="272" viewBox="0 0 1068 272">',
    '<title>Office 下载域名在两端均先命中微软专属规则</title>',
    '<style>text{font-family:system-ui,"PingFang SC","Microsoft YaHei",sans-serif}.code{font-family:ui-monospace,Menlo,Consolas,monospace}</style>',
    '<rect width="1068" height="272" rx="17" fill="#f2f6fa"/>',
    '<g font-size="16" fill="#142942">',
    '<rect x="26" y="22" width="1016" height="50" rx="10" fill="#fff" stroke="#d8e3ef"/>',
    '<circle cx="53" cy="45" r="8" fill="none" stroke="#395575" stroke-width="2"/><path d="m59 51 7 7" stroke="#395575" stroke-width="2"/>',
    '<text x="82" y="54" font-size="19" class="code">'+host+'</text>',
    '<text x="1018" y="53" font-size="15" text-anchor="end" fill="#5b6f83">'+db.date+' · TCP / 443</text>',
    cards,'</g></svg>',''
  ].join('\n');
}

function buildCatalog(base,db) {
  const cs=compile(db);
  const md=path.join(base,'README.md');
  const src=fs.readFileSync(md,'utf8');
  const open='<!-- ROUTE-INDEX -->', close='<!-- /ROUTE-INDEX -->';
  if(!src.includes(open)||!src.includes(close))throw Error('README index markers missing');
  const link=(client,r,label)=>'['+label+']('+client.file+'#L'+r.line+')';
  const examples=[
    ['GitHub 头像','github-avatars.oss-cn-hongkong.aliyuncs.com'],
    ['Office 下载','officecdn.microsoft.com.edgesuite.net'],
    ['Reddit 上传','reddituploads.com.cdn-cf.dropbox.com'],
    ['Trae','trae.ai'],['MarsCode','marscode.com'],['微软 Copilot','copilot.microsoft.com'],
    ['GitHub Copilot','api.githubcopilot.com'],['Instagram','www.instagram.com'],['测速','fast.com']
  ];
  const out=['| 示例 | 查询地址 | Clash Verge Rev | Stash |','| --- | --- | --- | --- |'];
  for(const [label,h] of examples) {
    const cells=cs.map(c=>{const r=c.trace(target(h))[0].rule;return link(c,r,r.group+' · '+r.n);});
    out.push('| '+[label,'\x60'+h+'\x60',...cells].join(' | ')+' |');
  }
  const groups=[...new Set(cs.flatMap(c=>c.rules.map(r=>r.group)))].sort();
  out.push('','展开下方分类可查默认选择和上游来源。序号链接指向该组首条配置，来源链接指向对应规则集。带有多个匹配条件的规则可在离线工具中逐项查看。','');
  const sections=[
    ['AI 与开发工具',/^(AI|Tool)-/],
    ['系统、网络与默认规则',/^(Apps-|Network-|Country-|DNS-|NTP-|Protection-|REJECT|DIRECT|Final|Speedtest)/],
    ['影音、直播与短视频',/^(Apple TV|Video-|Live-|Audio-|ShortVideo-)/],
    ['通讯、会议与百科',/^(Social-|Meeting-|News-)/],
    ['云盘、家庭设备与存储',/^(Drive-|NAS-|Home-)/],
    ['游戏、购物与金融',/^(Game-|Shopping-|Finance-|Crypto-)/]
  ];
  for(const group of groups) if(sections.filter(([,r])=>r.test(group)).length!==1)throw Error('Missing category for '+group);
  for(const [name,rx] of sections) {
    const subset=groups.filter(g=>rx.test(g));
    out.push('<details>','<summary>'+name+' · '+subset.length+' 组</summary>','',
      '| 策略组或动作 | 初始选择 | Clash Verge Rev | Stash |','| --- | --- | --- | --- |');
    for(const key of subset) {
      const choices=new Set();
      const refs=cs.map(client=>{
        const rules=client.rules.filter(r=>r.group===key);
        if(!rules.length)return '—';
        choices.add(rules[0].choice);
        const sets=[...new Set(rules.flatMap(r=>r.refs))];
        const links=sets.map(k=>{
          const a=client.sources[k];
          if(k==='GEOIP:CN')return '内置 GeoIP';
          let label=a.owner;
          if(a.owner==='sixvable') label='本仓库 '+k.split('-')[0];
          else if(a.owner==='MetaCubeX')label=(k.startsWith('GEOSITE:')?'GeoSite ':'MetaCubeX ')+k.replace(/^(GeoSiteMRS-|GeoIPMRS-|GEOSITE:)/,'');
          else if(a.owner==='Zoom')label='Zoom '+k.split('-').pop();
          else if(sets.filter(n=>client.sources[n].owner===a.owner).length>1)label+=' '+k.replace(/_Do_Resolve$/,'');
          const readable=a.preview || (a.format==='mrs'&&a.owner==='MetaCubeX'?a.url.replace(/\.mrs$/,'.list'):a.url);
          return '['+label+']('+readable+')';
        });
        return [link(client,rules[0],'第 '+rules[0].n+' 条'),...new Set(links)].join(' · ');
      });
      out.push('| '+[key,[...choices].join(' / '),...refs].join(' | ')+' |');
    }
    out.push('','</details>','');
  }
  fs.writeFileSync(md,src.slice(0,src.indexOf(open)+open.length)+'\n\n'+out.join('\n')+'\n'+src.slice(src.indexOf(close)));
  fs.writeFileSync(path.join(base,'tools','lookup.svg'),preview(cs,db));
}
module.exports=buildCatalog;
