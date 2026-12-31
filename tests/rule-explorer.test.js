// Uses only the checked-in public snapshot. Run node --test tests/*.test.js.
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {gunzipSync}=require('node:zlib');
const api=require('../tools/matcher');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('rule-explorer.html');
const encoded=html.match(/id="snapshot"[^>]*>([A-Za-z0-9+/=]+)<\/script>/)[1];
const db=JSON.parse(gunzipSync(Buffer.from(encoded,'base64')));
const clients=api.compile(db);
const trace=(input,opts)=>clients.map(c=>c.trace(api.target(input,opts)));
const winners=(input,opts)=>trace(input,opts).map(t=>t[0].rule.group);

test('the published page embeds the current matcher, template, configs and source lines',()=>{
  const expected=read('tools/viewer.html').replace('/* MATCHER */',()=>read('tools/matcher.js'))
    .replace('SNAPSHOT_BASE64',encoded);
  assert.equal(html===expected,true,'Rebuild rule-explorer.html');
  assert.doesNotThrow(()=>new Function(html.split('<script>')[1].split('</script>')[0]));
  assert.match(html,/connect-src 'none'/);
  const md=read('README.md');
  assert.equal(db.version,read('VERSION').trim());
  assert.deepEqual(clients.map(c=>[c.name,c.rules.length]),[['macOS',194],['Windows',180],['Stash',153]]);
  for(const c of clients) {
    const src=read(c.file), lines=src.split('\n');
    assert.equal(c.hash,crypto.createHash('sha256').update(src).digest('hex'),'Refresh snapshot for '+c.file);
    assert.equal(c.rules.at(-1).raw,'MATCH,Final');
    for(const r of c.rules) {
      const line=lines[r.line-1].replace(/\s*,\s*/g,',').trim();
      assert.ok(line && !line.startsWith('//'),c.file+' L'+r.line);
      if(c.mobile) assert.equal(line,'- '+r.raw);
      else if(line.startsWith('] : ["')) assert.equal(line,'] : ['+JSON.stringify(r.raw)+'],[');
      else if(line.startsWith('"') && line.endsWith('",') && !line.includes(' + '))
        assert.equal(JSON.parse(line.slice(0,-1)),r.raw);
      else assert.match(line,/^(?:["a-zA-Z]|\]\s*[.,])/);
      for(const name of r.refs) {
        const s=c.sources[name];
        assert.match(s.url,/^https:\/\//);
        assert.ok(db.blocks[s.id].length>0,name);
      }
    }
    for(const g of new Set(c.rules.map(r=>r.group)))assert.ok(md.includes('| '+g+' |'),g);
  }
});

test('application, platform, CDN and speed rules across three platforms',()=>{
  for(const [host,first,later] of [
    ['github-avatars.oss-cn-hongkong.aliyuncs.com','Tool-GitHub','Download'],
    ['officecdn.microsoft.com.edgesuite.net','Apps-Microsoft'],
    ['reddituploads.com.cdn-cf.dropbox.com','Drive-Dropbox'],
    ['trae.ai','AI-GlobalAI'],['marscode.com','AI-GlobalAI'],
    ['www.dropbox.com','Drive-Dropbox'],['other.oss-cn-hongkong.aliyuncs.com','Download'],
    ['other.edgesuite.net','Final'],['fast.com','Speedtest','Video-Netflix'],
    ['api.githubcopilot.com','AI-GitHubCopilot','Tool-GitHub'],
    ['copilot.microsoft.com','AI-Copilot','Tool-BingEdge'],
    ['www.bing.com','Tool-BingEdge'],['api.github.com','Tool-GitHub'],
    ['accounts.google.com','Apps-Google'],['aistudio.google.com','AI-Gemini'],
    ['www.amazon.com','Apps-Amazon'],['www.amazon.cn','Apps-Amazon','Country-China']
  ]){
    for(const hits of trace(host)){
      assert.equal(hits[0].rule.group,first,host);
      if(later)assert.ok(hits.slice(1).some(h=>h.rule.group===later),host);
    }
  }
  assert.deepEqual(winners('paypal.cn'),Array(3).fill('Finance-PayPal'));
  assert.deepEqual(winners('dl.google.com'),Array(3).fill('Apps-Google'));
});

test('Apple TV VOD, live and session routes work without process names and preserve desktop subtitles',()=>{
  for(const h of ['sps-media.apple.com','sps-media-anon.itunes.apple.com',
    'play-edge-anon.itunes.apple.com','play-anon.itunes.apple.com','vod-ap-aoc.tv.apple.com',
    'vod-ap1-aoc.tv.apple.com','vod-ak-aoc.tv.apple.com','vod-fa-aoc.tv.apple.com',
    'linear.tv.apple.com','linear-ak-aoc.tv.apple.com']) {
    assert.deepEqual(winners(h), Array(3).fill('Video-AppleTV'), h);
  }
  for(const h of ['uts-api.itunes.apple.com','hls-amt.itunes.apple.com']) {
    assert.deepEqual(winners(h),['Apple TV 双语字幕','Apple TV 双语字幕','Video-AppleTV']);
  }
  for(const h of ['play.itunes.apple.com','s.mzstatic.com']) {
    assert.deepEqual(winners(h),Array(3).fill('Apps-Apple'));
  }
  assert.deepEqual(winners('cloudflare-dns.com',{port:443}),['Proxy','Proxy','Video-AppleTV']);
  assert.deepEqual(winners('cloudflare-dns.com',{port:853}),Array(3).fill('Proxy'));
  for(const h of ['family.cloudflare-dns.com','1.1.1.1','8.8.8.8']) {
    assert.deepEqual(winners(h,{port:443}),Array(3).fill('Proxy'));
  }
});

test('only named Douyu P2P hosts take the dedicated reject rules',()=>{
  for(const label of ['dyp2p-ali','dyp2p-hw','p2pchunk-hw','p2pchunk-table','p2pchunk-ws',
    'p2plive-ali','p2plive-ws']) {
    assert.deepEqual(winners(label+'.douyucdn.cn'),Array(3).fill('REJECT'));
  }
  assert.ok(winners('www.douyucdn.cn').every(g=>g!=='REJECT'));
});

test('URL parsing, subdomain boundaries, wildcards, regex, pre-matching and client-specific behavior',()=>{
  assert.deepEqual(winners('https://WWW.Instagram.COM:443/p/42?x=1'),Array(3).fill('Social-Facebook'));
  assert.deepEqual(winners('copilot-reports-x.b01.azurefd.net'),Array(3).fill('AI-GitHubCopilot'));
  assert.deepEqual(winners('chatgpt-async-webps-prod-uk-2.webpubsub.azure.com'),Array(3).fill('AI-OpenAI'));
  assert.deepEqual(winners('notgithub.com'),Array(3).fill('Final'));
  assert.deepEqual(winners('js.stripe.com',{process:'ChatGPT'}),['AI-OpenAI','AI-OpenAI','Final']);
  assert.deepEqual(winners('js.stripe.com'),Array(3).fill('Final'));
  assert.deepEqual(winners('uts-api.itunes.apple.com',{network:'udp'}),['REJECT','REJECT','Video-AppleTV']);
  assert.equal(trace('hm.baidu.com')[2][0].rule.pre,true);
  assert.throws(()=>api.target('http://user:password@test.com/'));
  assert.throws(()=>api.target('999.300.1.2'));
  assert.throws(()=>api.target('bad url'));
  assert.throws(()=>api.target('test.me',{port:65536}));
});

test('IPv4/IPv6, CIDR boundaries and conditional routing use only supplied addresses',()=>{
  for(const host of ['2001:b28:f23d::1','[2001:b28:f23d::1]:443','149.154.167.51'])
    assert.deepEqual(winners(host),Array(3).fill('Social-Telegram'));
  assert.deepEqual(winners('3.7.35.1'),Array(3).fill('Meeting-Zoom'));
  assert.deepEqual(winners('8.8.8.8'),Array(3).fill('Proxy'));
  assert.deepEqual(winners('example.org',{address:'149.154.167.51'}),Array(3).fill('Social-Telegram'));
  assert.equal(api.inNet(api.ip('3.7.35.127'),'3.7.35.0/25'),true);
  assert.equal(api.inNet(api.ip('3.7.35.128'),'3.7.35.0/25'),false);
  assert.equal(api.inNet(api.ip('2001:db8::1'),'2001:db8::/32'),true);
  assert.equal(api.inNet(api.ip('2001:db9::1'),'2001:db8::/32'),false);
  assert.deepEqual(winners('example.org',{network:'udp',port:123,address:'93.184.216.34'}),Array(3).fill('DIRECT'));
  assert.deepEqual(winners('example.org',{network:'udp',port:123,address:'114.80.12.2'}),Array(3).fill('DIRECT'));
});

test('both News gateways are exact, and Windows keeps its own Apple defaults',()=>{
  for(const h of ['gateway.icloud.com','gateway.fe2.apple-dns.net']){
    assert.deepEqual(winners(h,{address:'223.5.1.1'}),['News-Apple','Apps-Apple','News-Apple']);
    assert.ok(winners('x.'+h).every(k=>k!=='News-Apple'));
    assert.ok(winners(h+'.cn').every(k=>k!=='News-Apple'));
  }
  assert.deepEqual(winners('api-siri-prod.apple.com'),['AI-AppleAI','Apps-Apple','AI-AppleAI']);
  assert.deepEqual(winners('example.org',{asn:'AS714'}), Array(3).fill('Apps-Apple'));
  assert.throws(()=>api.target('example.org',{asn:'ASx'}));
});

test('macOS and Stash route both relay and location suffixes over TCP and UDP',()=>{
  const ai='AI-AppleAI';
  const shared=['ls.apple.com','mask.icloud.com','mask-h2.icloud.com','mask-api.icloud.com',
    'mask-api.fe.apple-dns.net','mask.apple-dns.net','mask-t.apple-dns.net'];
  const relays=['apple-relay.apple.com','apple-relay.cloudflare.com',
    'apple-relay.fastly-edge.com','apple-relay.mask.apple-dns.net','cp4.cloudflare.com'];
  for(const suffix of [...shared,...relays]) {
    for(const host of [suffix,'test.'+suffix]) {
      for(const network of ['tcp','udp']) {
        const [mac,win,stash]=trace(host,{network,port:443});
        for(const hits of [mac,stash]) {
          assert.equal(hits[0].rule.group,ai,host+' '+network);
          if(shared.includes(suffix))
            assert.equal(hits[0].rule.raw,'DOMAIN-SUFFIX,'+suffix+','+ai,host);
        }
        if(shared.includes(suffix))assert.notEqual(win[0].rule.group,ai,host);
      }
    }
  }
  for(const h of ['gspe1-ssl.ls.apple.com','gspe21-ssl.ls.apple.com','mask-api.fe2.apple-dns.net']){
    assert.deepEqual(winners(h),[ai,'Apps-Apple',ai],h);
  }
  for(const h of ['other.mask-api.fe2.apple-dns.net','notls.apple.com','notmask.icloud.com']){
    assert.deepEqual(winners(h),Array(3).fill('Apps-Apple'),h);
  }
});

test('Siri process rules are specific to macOS',()=>{
  const ai='AI-AppleAI';
  for(const process of ['assistantd','Siri','SiriPreferenceExtension',
    'BlackPowderInferenceExtension','generativeexperiencesd','modelmanagerd']){
    const [mac,win,stash]=trace('example.org',{process,asn:'AS714'});
    assert.equal(mac[0].rule.raw,'PROCESS-NAME,'+process+','+ai,process);
    assert.equal(win[0].rule.group,'Apps-Apple');
    assert.equal(stash[0].rule.group,'Apps-Apple');
  }
});
