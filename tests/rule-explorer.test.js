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
  for(const c of clients) {
    const src=read(c.file), lines=src.split('\n');
    assert.equal(c.hash,crypto.createHash('sha256').update(src).digest('hex'),'Refresh snapshot for '+c.file);
    assert.equal(c.rules.at(-1).raw,'MATCH,Final');
    for(const r of c.rules) {
      const line=lines[r.line-1].replace(/\s*,\s*/g,',').trim();
      const part=line.startsWith('- ')?line.slice(2):line.split('"')[1];
      assert.ok(part && r.raw.startsWith(part),c.file+' L'+r.line);
      for(const name of r.refs) {
        const s=c.sources[name];
        assert.match(s.url,/^https:\/\//);
        assert.ok(db.blocks[s.id].length>0,name);
      }
    }
    for(const g of new Set(c.rules.map(r=>r.group)))assert.ok(md.includes('| '+g+' |'),g);
  }
});

test('both clients prefer the three narrow exceptions and preserve ordinary CDN matches',()=>{
  for(const [host,first,later] of [
    ['github-avatars.oss-cn-hongkong.aliyuncs.com','Tool-GitHub','Country-China'],
    ['officecdn.microsoft.com.edgesuite.net','Apps-Microsoft','Apps-Apple'],
    ['reddituploads.com.cdn-cf.dropbox.com','Social-Reddit','Drive-Dropbox'],
    ['trae.ai','AI-GlobalAI'],['marscode.com','AI-GlobalAI'],
    ['www.dropbox.com','Drive-Dropbox'],['other.oss-cn-hongkong.aliyuncs.com','Country-China'],
    ['other.edgesuite.net','Apps-Apple'],['fast.com','Speedtest','Video-Netflix'],
    ['api.githubcopilot.com','AI-GitHubCopilot','Tool-GitHub'],
    ['copilot.microsoft.com','AI-Copilot','Tool-BingEdge'],
    ['www.bing.com','Tool-BingEdge'],['api.github.com','Tool-GitHub'],
    ['accounts.google.com','Apps-Google'],['aistudio.google.com','AI-Gemini'],
    ['www.amazon.com','Apps-Amazon'],['www.amazon.cn','Country-China']
  ]){
    for(const hits of trace(host)){
      assert.equal(hits[0].rule.group,first,host);
      if(later)assert.ok(hits.slice(1).some(h=>h.rule.group===later),host);
    }
  }
  assert.equal(trace('trae.ai')[1][1].rule.group,'ShortVideo-TikTok');
});

test('URL parsing, subdomain boundaries, wildcards, regex, pre-matching and client-specific behavior',()=>{
  assert.deepEqual(winners('https://WWW.Instagram.COM:443/p/42?x=1'),['Social-Facebook','ShortVideo-Instagram']);
  assert.deepEqual(winners('copilot-reports-x.b01.azurefd.net'),Array(2).fill('AI-GitHubCopilot'));
  assert.deepEqual(winners('chatgpt-async-webps-prod-uk-2.webpubsub.azure.com'),Array(2).fill('AI-OpenAI'));
  assert.deepEqual(winners('notgithub.com'),['Final','Final']);
  assert.deepEqual(winners('js.stripe.com',{process:'ChatGPT'}),['AI-OpenAI','Final']);
  assert.deepEqual(winners('js.stripe.com'),['Final','Final']);
  assert.deepEqual(winners('uts-api.itunes.apple.com',{network:'udp'}),['REJECT','Video-AppleTV']);
  assert.equal(trace('hm.baidu.com')[1][0].rule.pre,true);
  assert.throws(()=>api.target('http://user:password@test.com/'));
  assert.throws(()=>api.target('999.300.1.2'));
  assert.throws(()=>api.target('bad url'));
  assert.throws(()=>api.target('test.me',{port:65536}));
});

test('IPv4/IPv6, CIDR boundaries and conditional routing use only supplied addresses',()=>{
  for(const host of ['2001:b28:f23d::1','[2001:b28:f23d::1]:443','149.154.167.51'])
    assert.deepEqual(winners(host),['Social-Telegram','Social-Telegram']);
  assert.deepEqual(winners('3.7.35.1'),['Meeting-Zoom','Meeting-Zoom']);
  assert.deepEqual(winners('8.8.8.8'),['DNS-Global','DNS-Global']);
  assert.deepEqual(winners('example.org',{address:'149.154.167.51'}),['Social-Telegram','Social-Telegram']);
  assert.equal(api.inNet(api.ip('3.7.35.127'),'3.7.35.0/25'),true);
  assert.equal(api.inNet(api.ip('3.7.35.128'),'3.7.35.0/25'),false);
  assert.equal(api.inNet(api.ip('2001:db8::1'),'2001:db8::/32'),true);
  assert.equal(api.inNet(api.ip('2001:db9::1'),'2001:db8::/32'),false);
  assert.deepEqual(winners('example.org',{network:'udp',port:123,address:'93.184.216.34'}),['NTP-Global','NTP-Global']);
  assert.deepEqual(winners('example.org',{network:'udp',port:123,address:'114.80.12.2'}),['NTP-China','NTP-China']);
});
