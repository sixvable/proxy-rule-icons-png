// Offline fixtures only. Run with node --test tests/clash-desktop.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const js = fs.readFileSync(path.join(__dirname, '..', 'Clash_rules_desktop.js'), 'utf8');
const start = 'DOMAIN,cvr-prepend-end.invalid,DIRECT';
const end = 'DOMAIN,cvr-append-start.invalid,DIRECT';
const node = name => ({name, type: 'socks5', server: '127.0.0.1', port: 9});
const groups = output => Object.fromEntries(output['proxy-groups'].map(g => [g.name, g]));
const plain = data => JSON.parse(JSON.stringify(data));

function run(config = {}, logs = [], name = 'example', code = js) {
  const record = s => logs.push(s);
  const apply = vm.runInNewContext(code + '\nmain', {console: {info: record, warn: record}});
  const saved = plain(config);
  const result = apply(config, name);
  assert.deepEqual(config, saved);
  return result;
}

function checkGroups(out) {
  const all = groups(out);
  const names = new Set(['DIRECT', 'REJECT', 'REJECT-DROP', 'PASS',
    ...out.proxies.map(p => p.name), ...Object.keys(all)]);
  assert.equal(Object.keys(all).length, out['proxy-groups'].length);
  for (const g of Object.values(all)) {
    for (const target of g.proxies || []) assert.ok(names.has(target), g.name + ' -> ' + target);
    for (const provider of g.use || []) assert.ok(out['proxy-providers'][provider], provider);
    if (g.name.startsWith('Airport-Dependency::')) continue;
    if (g.type === 'select') assert.ok(g.proxies.includes(g['default-selected']), g.name);
    else assert.equal(g['empty-fallback'], 'REJECT', g.name);
  }
  for (const raw of out.rules) {
    const fields = raw.split(',').map(s => s.trim());
    for (const [, name] of raw.matchAll(/RULE-SET\s*,\s*([^,\s)]+)/g)) {
      assert.ok(Object.hasOwn(out['rule-providers'],name), raw);
    }
    if (fields.at(-1) === 'no-resolve') fields.pop();
    assert.ok(names.has(fields.at(-1)), raw);
  }
}

test('zero matches prune the region, both workers and all menu references and log the reason', () => {
  const logs = [];
  const out = run({proxies: ['HK01', 'TWN-2', '🇯🇵 03', '剩余流量 US', 'BROKER', 'GB 到期'].map(node)},logs);
  checkGroups(out);
  const g = groups(out);
  assert.deepEqual(plain(g.Proxy.proxies), ['HongKong','TaiWan','Japan','AllServer','DIRECT']);
  assert.deepEqual(plain(g['DNS-Global'].proxies), ['Proxy',...g.Proxy.proxies]);
  for (const name of ['America','US-Auto','US-FallBack','UnitedKingdom','UK-Auto','UK-FallBack',
    'Europe','EU-Auto','EU-FallBack','Korea','KR-Auto','KR-FallBack']) {
    assert.ok(!g[name], name);
    assert.ok(!Object.values(g).some(group=>group.proxies?.includes(name)), name);
  }
  assert.ok(logs.some(s=>s.includes('已精简 15 个地区（本次订阅无匹配节点）') && s.includes('UnitedKingdom')));
  assert.ok(logs.some(s=>s.includes('America=0')));
  assert.equal(Object.values(g).filter(g=>g.hidden).length,8);
  assert.equal(g.HongKong['default-selected'], 'HK-Auto');
  assert.equal(g.Proxy['default-selected'], 'HongKong');
  for (const name of ['DNS-Global', 'Final', 'Video-YouTube']) assert.equal(g[name]['default-selected'], 'Proxy');
  for (const name of ['AI-OpenAI', 'AI-Claude', 'AI-GlobalAI', 'Crypto-Binance']) {
    assert.equal(g[name]['default-selected'], 'TaiWan');
  }
  assert.equal(g['Protection-HTTPDNS']['default-selected'], 'REJECT-DROP');
  assert.equal(out.profile['store-selected'], true);
});

const regionOrder = ['HongKong','TaiWan','Japan','Singapore','America','Korea','Southeast.Asia',
  'UnitedKingdom','Canada','Australia','Germany','France','Netherlands','Europe','Oceania',
  'West.Asia','South.America','Africa'];

function checkMenus(out, expected) {
  checkGroups(out);
  const g = groups(out);
  assert.deepEqual(Object.keys(g).filter(n => regionOrder.includes(n)), expected);
  const regions = [...expected, 'AllServer'];
  let checked = 0;
  for (const group of Object.values(g)) {
    const name = group.name;
    if (group.type !== 'select' || group.hidden || name === 'Apple TV 双语字幕' || regions.includes(name)) continue;
    const lead = name === 'Proxy' ? [] : ['Proxy'];
    const extra = ['Proxy','Final','DNS-Global','Meeting-Zoom'].includes(name)
      ? [] : ['Final','REJECT','REJECT-DROP','PASS'];
    assert.deepEqual(plain(group.proxies), [...lead,...regions,...extra,'DIRECT'], name);
    checked++;
  }
  assert.equal(checked,76);
}

test('all games use DIRECT and Grok, Gemini and both Copilots follow Proxy regardless of menu position', () => {
  for (const names of [['HK01','TW01','US01'], ['US01'], []]) {
    const out = run({proxies:names.map(node)});
    checkGroups(out);
    const g = groups(out);
    const games = Object.keys(g).filter(name => name.startsWith('Game-'));
    assert.equal(games.length,9);
    for (const name of games) {
      assert.equal(g[name]['default-selected'],'DIRECT',name);
      assert.equal(g[name].proxies.at(-1),'DIRECT',name);
    }
    for (const name of ['AI-Grok','AI-Gemini','AI-Copilot','AI-GitHubCopilot','DNS-Global','Final']) {
      assert.equal(g[name]['default-selected'],'Proxy',name);
    }
    assert.equal(g['AI-AppleAI']['default-selected'],'DIRECT');
    assert.equal(g['Protection-Hijacking']['default-selected'],'REJECT-DROP');
  }
});

test('every cross-region menu includes all matching regions in priority order, including Final', () => {
  const all = ['ZA','BR','AE','AU','NL','FR','DE','CA','UK','KR','US','SG','JP','TW','HK'].map(node);
  checkMenus(run({proxies:all}),regionOrder);
  checkMenus(run({'proxy-providers':{P:{type:'file',path:'./nodes.yaml'}}}),regionOrder);
  checkMenus(run({proxies:['BR','MY','CA','DE','US'].map(node)}),
    ['America','Southeast.Asia','Canada','Germany','Europe','South.America']);
  checkMenus(run(),[]);
  assert.equal(groups(run({proxies:['MY','US'].map(node)})).Proxy['default-selected'],'America');
});

test('static regional selectors keep Auto and FallBack first, all matching nodes next, DIRECT last', () => {
  const out = run({proxies:[node('HK02'),node('剩余流量 HK'),node('JP01'),node('HK01'),node('Unknown')]});
  checkMenus(out,['HongKong','Japan']);
  const g = groups(out);
  assert.deepEqual(plain(g.HongKong.proxies),['HK-Auto','HK-FallBack','HK01','HK02','DIRECT']);
  assert.deepEqual(plain(g.AllServer.proxies),['All-Auto','All-FallBack','HK01','HK02','JP01','Unknown','DIRECT']);
  assert.ok(!g.HongKong['include-all']);
  assert.ok(g['HK-Auto']['include-all'] && g['HK-FallBack']['include-all']);
  assert.equal(g['Apple TV 双语字幕']['default-selected'],'DIRECT');
});

test('no HK or TW, unclassified nodes and empty subscription never default Proxy to DIRECT', () => {
  for (const [names, expected] of [[['JP03'], 'Japan'], [['Unknown 1'], 'AllServer'], [[], 'AllServer']]) {
    const out = run({proxies: names.map(node)});
    checkGroups(out);
    const g = groups(out);
    assert.equal(g.Proxy['default-selected'], expected);
    assert.equal(g['AI-OpenAI']['default-selected'], 'Proxy');
    assert.equal(g['Crypto-Binance']['default-selected'], 'Proxy');
    assert.equal(g.AllServer['default-selected'], names.length ? 'All-Auto' : 'REJECT');
    if (!names.length) assert.deepEqual(plain(g.AllServer.proxies), ['REJECT']);
    assert.equal(g['All-Auto']['empty-fallback'], 'REJECT');
  }
});

test('incomplete provider inventories are unknown, only plain inline payloads can be counted', () => {
  for (const p of [{type:'http', url:'https://example.org/proxies'}, {type:'file', path:'./nodes.yaml'},
    {type:'inline', payload:[node('DE01')], override:{'additional-prefix':'UK-'}}]) {
    const logs = [];
    const out = run({proxies:[node('JP01')], 'proxy-providers': {P:p}}, logs);
    checkGroups(out);
    const g = groups(out);
    assert.ok(g.HongKong && g.TaiWan && g.Africa && g['SAM-FallBack']);
    assert.ok(g.HongKong['include-all']);
    assert.equal(g.Proxy.proxies.length, 20);
    assert.equal(Object.values(g).filter(x=>x.hidden).length, 38);
    assert.ok(logs.some(s=>s.includes('保留全部地区')));
    assert.equal(g.Proxy['default-selected'], 'HongKong');
    assert.ok(!logs.some(s => s.includes('HongKong=0')));
    assert.equal(g['HK-Auto']['empty-fallback'], 'REJECT');
  }
  const out = run({'proxy-providers':{P:{type:'inline', payload:[node('SG01')]}}});
  checkGroups(out);
  const g = groups(out);
  assert.ok(g.Singapore['include-all'] && g['Southeast.Asia']['include-all']);
  assert.ok(!g.HongKong && !g['HK-Auto'] && !g['HK-FallBack']);
  assert.deepEqual(plain(g.Proxy.proxies),['Singapore','Southeast.Asia','AllServer','DIRECT']);
});

test('timeout, delay, failed health checks and recovery never change the menus or defaults', () => {
  const proxies = ['HK-01', 'TW-01', 'TW-02', 'JP-01'].map(node);
  const expected = plain(run({proxies})['proxy-groups']);
  for (const state of [{alive:false, delay:0, history:[{delay:0}], timeout:true},
    {alive:false, delay:65535, status:'Timeout'}, {alive:true, delay:42}]) {
    const logs = [];
    const out = run({proxies:proxies.map(p => ({...p, ...state}))}, logs);
    checkGroups(out);
    assert.deepEqual(plain(out['proxy-groups']),expected);
    assert.ok(logs.some(s => s.includes('HongKong=1 TaiWan=2 Japan=1')));
    assert.doesNotMatch(logs.join(' '),/TW-01|JP-01/);
  }
});

test('a region removed upstream returns automatically with its workers, rules and menu positions', () => {
  const rule = 'DOMAIN,fixed.invalid,HongKong';
  const stages = [['HK01','JP01'], ['JP01'], ['HK02','JP01']].map(names =>
    run({proxies:names.map(node), rules:[rule,start,end]}));
  const [first, missing, restored] = stages.map(groups);
  stages.forEach(checkGroups);
  for (const key of ['Proxy','DNS-Global','AI-OpenAI','Meeting-Zoom']) {
    assert.deepEqual(plain(missing[key].proxies), plain(first[key].proxies).filter(n=>n!=='HongKong'));
    assert.deepEqual(plain(restored[key].proxies), plain(first[key].proxies));
  }
  assert.deepEqual(stages.map(out=>out.rules[6]),[rule,'DOMAIN,fixed.invalid,REJECT',rule]);
  assert.ok(!missing.HongKong && !missing['HK-Auto'] && !missing['HK-FallBack']);
  assert.ok(restored['HK-Auto'] && restored['HK-FallBack']);
  assert.equal(missing.Proxy['default-selected'], 'Japan');
  assert.deepEqual(plain(first.HongKong.proxies), ['HK-Auto','HK-FallBack','HK01','DIRECT']);
  assert.deepEqual(plain(restored.HongKong.proxies), ['HK-Auto','HK-FallBack','HK02','DIRECT']);
  assert.equal(restored.Proxy['default-selected'], 'HongKong');
  assert.equal(restored.HongKong['default-selected'], 'HK-Auto');
});

test('one remaining timed-out node is enough to keep a region and all menu entries', () => {
  const out = run({proxies:[{...node('TW01'),alive:false,delay:0}]});
  checkGroups(out);
  const g = groups(out);
  assert.deepEqual(plain(g.Proxy.proxies),['TaiWan','AllServer','DIRECT']);
  assert.ok(g['DNS-Global'].proxies.includes('TaiWan'));
  assert.equal(g.Proxy['default-selected'],'TaiWan');
  assert.ok(g['TW-Auto'] && g['TW-FallBack']);
  assert.ok(!g['AI-OpenAI'].proxies.includes('HongKong'));
  assert.ok(g['AI-OpenAI'].proxies.includes('TaiWan'));
  assert.equal(g['AI-OpenAI']['default-selected'], 'TaiWan');
});

test('a region worker that no longer exists cannot fall through to an unrelated exit', () => {
  const out = run({proxies:[node('JP01')], rules:['DOMAIN,a.invalid,HK-Auto',
    'DOMAIN,b.invalid,TW-FallBack',start,end,'DOMAIN,c.invalid,UK-Auto']});
  checkGroups(out);
  assert.equal(out.rules[6],'DOMAIN,a.invalid,REJECT');
  assert.equal(out.rules[7],'DOMAIN,b.invalid,REJECT');
  assert.equal(out.rules.at(-3),'DOMAIN,c.invalid,REJECT');
});

test('node DNS, dialer and original dependency names survive collisions without aliasing inputs', () => {
  const config = {
    proxies: [node('Proxy'), {...node('JP02'), 'dialer-proxy':'upstream'}],
    'proxy-groups': [{name:'upstream',type:'select',proxies:['Proxy','DIRECT']}],
    'proxy-providers': {'AppleTV 字幕桥接节点':{type:'inline',payload:[node('UK01')]}},
    'rule-providers': {'ZoomMeetings-IPv4':{type:'http', path:'./ruleset/ZoomMeetings.txt',
      url:'https://example.org/list', behavior:'domain'}},
    dns: {'proxy-server-nameserver':['https://example.org/dns-query#upstream&h3=true'],
      'proxy-server-nameserver-policy':{'rule-set:ZoomMeetings-IPv4':['system']}},
    tun:{enable:true}
  };
  const out = run(config);
  checkGroups(out);
  const dep = 'Airport-Dependency::upstream';
  assert.equal(out.proxies[1]['dialer-proxy'],dep);
  assert.equal(groups(out)[dep].hidden,true);
  assert.equal(groups(out)[dep].proxies[0], 'Airport-Node::Proxy');
  assert.match(out.dns['proxy-server-nameserver'][0],/#Airport-Dependency::upstream&h3=true$/);
  const policy = Object.keys(out.dns['proxy-server-nameserver-policy'])[0].slice('rule-set:'.length);
  assert.notEqual(policy,'ZoomMeetings-IPv4');
  assert.notEqual(out['rule-providers'][policy].path, out['rule-providers']['ZoomMeetings-IPv4'].path);
  out.tun.enable = false;
  out.proxies[0].name = 'modified';
  out['proxy-providers']['Airport-Provider::AppleTV 字幕桥接节点'].payload[0].name = 'modified';
  assert.equal(config.tun.enable, true);
  assert.equal(config.proxies[0].name, 'Proxy');
  assert.equal(config['proxy-providers']['AppleTV 字幕桥接节点'].payload[0].name, 'UK01');
});

test('node DNS and dialers reject missing regions and restore them on the next subscription', () => {
  const config = {proxies:[{...node('JP02'),'dialer-proxy':'TW-FallBack'}],
    dns:{'proxy-server-nameserver':'https://example.org/dns-query#TaiWan&h3=true'}};
  const out = run(config);
  checkGroups(out);
  const g = groups(out);
  assert.ok(!g.TaiWan && !g['TW-FallBack']);
  assert.equal(out.proxies[0]['dialer-proxy'],'REJECT');
  assert.equal(out.dns['proxy-server-nameserver'][0],'https://example.org/dns-query#REJECT&h3=true');
  assert.equal(g['AI-OpenAI']['default-selected'],'Proxy');
  const restored = run({...config,proxies:config.proxies.concat(node('TW01'))});
  checkGroups(restored);
  assert.equal(restored.proxies[0]['dialer-proxy'],'TW-FallBack');
  assert.equal(restored.dns['proxy-server-nameserver'][0],config.dns['proxy-server-nameserver']);
  assert.equal(groups(restored)['AI-OpenAI']['default-selected'],'TaiWan');
});

test('Zoom stays ahead of general China routing, subtitle bridge and DNS defaults remain intact', () => {
  const out = run();
  const g = groups(out);
  for (const name of ['Video-AppleTV','Apple TV 双语字幕','Meeting-Zoom','DNS-China']) {
    assert.equal(g[name]['default-selected'],'DIRECT');
  }
  assert.equal(out.listeners[0].port,18767);
  assert.equal(out['proxy-providers']['AppleTV 字幕桥接节点'].payload[0].port,18768);
  assert.ok(out.dns.nameserver.every(s => s.endsWith('#DNS-Global')));
  assert.equal(out.dns['proxy-server-nameserver'].length,2);
  const zoom = out.rules.filter(r => r.includes('Meeting-Zoom'));
  assert.equal(zoom.length,3);
  assert.equal(zoom.filter(r => r.endsWith(',no-resolve')).length,2);
  assert.ok(out.rules.indexOf(zoom.at(-1)) < out.rules.findIndex(r => r.includes('Country-China')));
});

test('only explicitly bounded rules enter, after bridge rules and before the final catch-alls', () => {
  const base = run().rules;
  const pre = ['DOMAIN,alpha.invalid,Proxy','PROCESS-PATH,/Sample App/tool,Meeting-Zoom',
    'IP-CIDR6,2001:db8::1/128,DIRECT,no-resolve','SRC-IP-CIDR,192.0.2.1/32,Proxy'];
  const post = 'DOMAIN-SUFFIX,omega.invalid,Proxy';
  const input = [...pre, start, 'DOMAIN,airport.invalid,DIRECT', 'MATCH,DIRECT', end, post];
  const out = run({rules:input});
  assert.deepEqual(plain(out.rules), plain([...base.slice(0,6),...pre,...base.slice(6,-2),post,...base.slice(-2)]));
  checkGroups(out);
});

test('missing, duplicate and reversed markers never import the subscription', () => {
  const base = plain(run().rules);
  const airport = 'DOMAIN,airport.invalid,DIRECT';
  for (const rules of [[airport],[airport,start],[end,airport],[end,airport,start],
    [airport,start,start,end],[start,end,end,airport]]) {
    assert.deepEqual(plain(run({rules}).rules),base);
  }
});

test('malformed, duplicate and missing targets are skipped, empty regions reject and logs are redacted', () => {
  const logs = [];
  const rule = 'DOMAIN,private.invalid,HongKong';
  const out = run({proxies:[node('secret JP01')],rules:[rule,rule,'MATCH,DIRECT',
    'IP-CIDR,999.0.0.1/32,Proxy','IP-CIDR6,abcd::xyz/128,Proxy','DOMAIN,secret.invalid,missing',
    'RULE-SET,missing,Proxy','DOMAIN,empty.invalid,DIRECT,extra',start,end]},logs,'secret profile');
  assert.equal(out.rules[6],'DOMAIN,private.invalid,REJECT');
  assert.ok(!groups(out).HongKong);
  assert.equal(out.rules.length,run().rules.length+1);
  assert.ok(logs.some(s => s.includes('REJECT')));
  assert.doesNotMatch(logs.join(' '),/secret|private\.invalid|missing|JP01/);
});

test('local profile rules only apply to the intended subscription', () => {
  const rule = 'DOMAIN,example.org,Proxy';
  const custom = js.replace('var rulesByProfile = {', 'var rulesByProfile = { "Work": ["' + rule + '"],');
  assert.equal(run({},[],'Work',custom).rules[6],rule);
  assert.ok(!run({},[],'Other',custom).rules.includes(rule));
  assert.ok(!run({},[],'constructor',custom).rules.includes(rule));
});

const compactRules = out => Array.from(out.rules, r => r.split(',').map(s => s.trim()).join(','));

function ordered(rules, ...expected) {
  let prev = -1;
  for (const entry of expected) {
    const index = rules.indexOf(entry);
    assert.ok(index >= 0, 'missing ' + entry);
    assert.ok(index > prev, entry + ' must follow ' + rules[prev]);
    prev = index;
  }
}

test('each rule source has a unique file, an HTTPS URL and a consumer, including nested rules', () => {
  const out = run();
  checkGroups(out);
  const sources = out['rule-providers'];
  const used = new Set(compactRules(out).flatMap(r => Array.from(r.matchAll(/RULE-SET,([^,)]+)/g), m => m[1])));
  assert.deepEqual(new Set(Object.keys(sources)),used);
  const paths = new Set(), urls = new Set();
  for (const [name,p] of Object.entries(sources)) {
    assert.equal(p.type,'http');
    assert.equal(p.interval,86400);
    assert.equal(p.proxy,'Proxy');
    assert.equal(new URL(p.url).protocol,'https:');
    assert.ok(!paths.has(p.path) && !urls.has(p.url),name);
    paths.add(p.path);
    urls.add(p.url);
    if (p.format !== 'mrs') continue;
    const ip = name.startsWith('GeoIPMRS-');
    const file = (ip ? 'geoip/' : 'geosite/') + name.split('-').slice(1).join('-') + '.mrs';
    assert.equal(p.path,'./ruleset/' + file);
    assert.equal(p.url,'https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/' + file);
    assert.equal(p.behavior, ip ? 'ipcidr' : 'domain');
  }
  assert.equal(out['geo-auto-update'],true);
  assert.equal(out['geo-update-interval'],24);
});

test('Copilot products are independent of GitHub, Bing and general Microsoft traffic', () => {
  const out = run({proxies:[node('AI-GitHubCopilot'),node('TW01')]});
  checkGroups(out);
  assert.ok(!out.proxies.some(n => n.name === 'AI-GitHubCopilot'));
  const rules = compactRules(out);
  const general = 'GEOSITE,category-ai-!cn,AI-GlobalAI';
  const microsoft = 'GEOSITE,microsoft,Apps-Microsoft';
  ordered(rules,'RULE-SET,GeoSiteMRS-github-copilot,AI-GitHubCopilot',
    'DOMAIN,origin-tracker.githubusercontent.com,AI-GitHubCopilot',
    'DOMAIN-WILDCARD,production-copilot-host-*.webpubsub.azure.com,AI-GitHubCopilot',
    general,'RULE-SET,GeoSiteMRS-github,Tool-GitHub',microsoft);
  ordered(rules,'AND,((RULE-SET,GeoSiteMRS-bing),(GEOSITE,category-ai-!cn)),AI-Copilot',
    'DOMAIN,sydney.bing.com,AI-Copilot',general,'RULE-SET,GeoSiteMRS-bing,Tool-BingEdge',microsoft);
  assert.ok(!rules.some(r => /,(github\.com|api\.github\.com|www\.bing\.com|edgeservices\.bing\.com),AI-/.test(r)));
  assert.ok(!Object.hasOwn(out['rule-providers'],'Copilot_Domain'));
});

test('AI services win over catch-alls and shared OpenAI dependencies require a client process', () => {
  const rules = compactRules(run());
  const general = 'GEOSITE,category-ai-!cn,AI-GlobalAI';
  for (const specific of ['GEOSITE,openai,AI-OpenAI','RULE-SET,GeoSiteMRS-anthropic,AI-Claude',
    'RULE-SET,GeoSiteMRS-google-deepmind,AI-Gemini','RULE-SET,GeoSiteMRS-apple-intelligence,AI-AppleAI']) {
    ordered(rules,specific,general,'GEOSITE,google,Apps-Google');
  }
  ordered(rules,'RULE-SET,GeoSiteMRS-xai,AI-Grok','RULE-SET,GeoSiteMRS-twitter,Social-Twitter',general);
  const shared = rules.filter(r => /js\.stripe\.com|challenges\.cloudflare\.com|intercom\.io|cdn\.workos\.com/.test(r));
  assert.equal(shared.length,1);
  assert.ok(shared[0].startsWith('AND,') && shared[0].endsWith(',AI-OpenAI'));
  for (const app of ['ChatGPT','Codex','codex']) assert.ok(shared[0].includes('(PROCESS-NAME,' + app + ')'));
  assert.ok(!rules.some(r => /IP-ASN,20473|DOMAIN-SUFFIX,(stripe\.com|sentry\.io|cloudflare\.com),/.test(r)));
});

test('Telegram uses the official CIDR feed and WhatsApp and Meta AI precede common Meta endpoints', () => {
  const out = run(), rules = compactRules(out);
  const tg = out['rule-providers']['Telegram-CIDR'];
  assert.equal(tg.url,'https://core.telegram.org/resources/cidr.txt');
  assert.equal(tg.format,'text');
  assert.equal(tg.behavior,'ipcidr');
  ordered(rules,'RULE-SET,GeoSiteMRS-telegram,Social-Telegram','RULE-SET,Telegram-CIDR,Social-Telegram,no-resolve');
  ordered(rules,'RULE-SET,GeoSiteMRS-meta-ai,AI-GlobalAI','RULE-SET,GeoSiteMRS-whatsapp,Social-WhatsApp',
    'PROCESS-NAME,WhatsApp,Social-WhatsApp','RULE-SET,GeoSiteMRS-facebook,Social-Facebook',
    'RULE-SET,GeoSiteMRS-instagram,Social-Facebook','RULE-SET,GeoSiteMRS-messenger,Social-Facebook',
    'RULE-SET,GeoIPMRS-facebook,Social-Facebook,no-resolve');
  for (const name of ['Telegram_Do_Resolve','Whatsapp_Do_Resolve','Facebook_Do_Resolve']) {
    assert.ok(!Object.hasOwn(out['rule-providers'],name));
  }
});

test('dedicated GitHub, Reddit and Office hosts precede broader CDN suffixes', () => {
  const rules = compactRules(run());
  for (const [specific, broad] of [
    ['DOMAIN-SUFFIX,reddituploads.com.cdn-cf.dropbox.com,Social-Reddit', 'RULE-SET,GeoSiteMRS-dropbox,Drive-Dropbox'],
    ['DOMAIN,github-avatars.oss-cn-hongkong.aliyuncs.com,Tool-GitHub', 'RULE-SET,GeositeCN_Domain,Country-China'],
    ['DOMAIN-SUFFIX,microsoft.com.edgesuite.net,Apps-Microsoft', 'RULE-SET,Apple_Domain,Apps-Apple']
  ]) {
    ordered(rules, specific, broad);
    assert.equal(rules.filter(r => r === specific).length, 1);
  }
});

test('shared logins, cloud storage, games, video and measurement endpoints retain distinct routes', () => {
  const out = run(), rules = compactRules(out);
  ordered(rules,'DOMAIN,login.live.com,Apps-Microsoft','GEOSITE,onedrive,Drive-OneDrive',
    'PROCESS-NAME,OneDrive,Drive-OneDrive','RULE-SET,GeoSiteMRS-xbox,Game-Xbox',
    'GEOSITE,epicgames,Game-Epic','GEOSITE,microsoft,Apps-Microsoft');
  ordered(rules,'DOMAIN,drive.googleapis.com,Drive-GoogleDrive','PROCESS-NAME,GoogleDriveFS,Drive-GoogleDrive',
    'DOMAIN,music.youtube.com,Audio-YouTubeMusic','RULE-SET,GeoSiteMRS-youtube,Video-YouTube','GEOSITE,google,Apps-Google');
  ordered(rules,'GEOSITE,category-speedtest,Speedtest','DOMAIN-SUFFIX,oca.nflxvideo.net,Speedtest',
    'RULE-SET,GeositeCN_Domain,Country-China','GEOSITE,netflix,Video-Netflix','GEOSITE,disney,Video-DisneyPlus');
  ordered(rules,'DOMAIN,www.amazon.com,Apps-Amazon','DOMAIN-SUFFIX,media-amazon.com,Apps-Amazon',
    'RULE-SET,GeoSiteMRS-primevideo,Video-PrimeVideo','RULE-SET,GeoSiteMRS-hbo,Video-HBO','GEOSITE,amazon,Apps-Amazon');
  ordered(rules,'RULE-SET,GeoSiteMRS-internet-archive,Drive-InternetArchive',
    'RULE-SET,WaybackMachine_IP,Drive-InternetArchive,no-resolve');
  for (const m of ['wikimedia,News-Wikipedia','signal,Social-Signal','notion,Tool-Notion']) {
    assert.ok(rules.includes('RULE-SET,GeoSiteMRS-' + m));
  }
  for (const name of ['OpenAI_Do_Resolve','Grok_Domain','Claude_Do_Resolve','Gemini_Domain',
    'GoogleDrive_Do_Resolve','Xbox_Do_Resolve','Netflix_Do_Resolve','Disney_Do_Resolve','HBO_Do_Resolve',
    'PrimeVideo_Do_Resolve','Amazon_Do_Resolve','MicrosoftAPPs_Domain','GitHub_Do_Resolve']) {
    assert.ok(!Object.hasOwn(out['rule-providers'],name));
  }
});
