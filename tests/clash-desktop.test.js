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
const empty = '无匹配节点 · REJECT';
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
    if (fields[0] === 'RULE-SET') assert.ok(out['rule-providers'][fields[1]], raw);
    if (fields.at(-1) === 'no-resolve') fields.pop();
    assert.ok(names.has(fields.at(-1)), raw);
  }
}

test('all regions keep their names and positions, with a reject-only label for zero matches', () => {
  const out = run({proxies: ['HK01', 'TWN-2', '🇯🇵 03', '剩余流量 US', 'BROKER', 'GB 到期'].map(node)});
  checkGroups(out);
  const g = groups(out);
  assert.equal(g.Proxy.proxies.length, 20);
  for (const name of ['America', 'UnitedKingdom', 'Europe', 'Korea']) {
    assert.ok(!g[name].hidden && g.Proxy.proxies.includes(name));
    assert.deepEqual(plain(g[name].proxies), [empty]);
    assert.equal(g[name]['default-selected'], empty);
    assert.ok(!g[name]['include-all']);
  }
  assert.equal(g[empty].hidden, true);
  assert.deepEqual(plain(g[empty].proxies), ['REJECT']);
  assert.ok(g['US-Auto'].hidden && g['US-FallBack'].hidden);
  assert.ok(!out.proxies.some(p => p.name === empty));
  assert.equal(g.HongKong['default-selected'], 'HK-Auto');
  assert.equal(g.Proxy['default-selected'], 'HongKong');
  for (const name of ['DNS-Global', 'Final', 'Video-YouTube']) assert.equal(g[name]['default-selected'], 'Proxy');
  for (const name of ['AI-OpenAI', 'AI-Claude', 'AI-Gemini', 'Crypto-Binance']) {
    assert.equal(g[name]['default-selected'], 'TaiWan');
  }
  assert.equal(g['Protection-HTTPDNS']['default-selected'], 'REJECT-DROP');
  assert.equal(out.profile['store-selected'], true);
});

test('no HK or TW, unclassified nodes and empty subscription never default Proxy to DIRECT', () => {
  for (const [names, expected] of [[['JP03'], 'Japan'], [['Unknown 1'], 'AllServer'], [[], 'AllServer']]) {
    const out = run({proxies: names.map(node)});
    checkGroups(out);
    const g = groups(out);
    assert.equal(g.Proxy['default-selected'], expected);
    assert.equal(g['AI-OpenAI']['default-selected'], 'Proxy');
    assert.equal(g['Crypto-Binance']['default-selected'], 'Proxy');
    assert.equal(g.AllServer['default-selected'], names.length ? 'All-Auto' : empty);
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
    assert.ok(!g[empty] && g.HongKong['include-all']);
    assert.equal(g.Proxy['default-selected'], 'HongKong');
    assert.ok(!logs.some(s => s.includes('HongKong=0')));
    assert.equal(g['HK-Auto']['empty-fallback'], 'REJECT');
  }
  const out = run({'proxy-providers':{P:{type:'inline', payload:[node('SG01')]}}});
  checkGroups(out);
  const g = groups(out);
  assert.ok(g.Singapore['include-all'] && g['Southeast.Asia']['include-all']);
  assert.equal(g.HongKong['default-selected'], empty);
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

test('a region can disappear from one subscription response and recover without a menu change', () => {
  const rule = 'DOMAIN,fixed.invalid,HongKong';
  const stages = [['HK01','JP01'], ['JP01'], ['HK02','JP01']].map(names =>
    run({proxies:names.map(node), rules:[rule,start,end]}));
  const [first, missing, restored] = stages.map(groups);
  for (const out of stages) {
    checkGroups(out);
    const g = groups(out);
    for (const key of ['Proxy','DNS-Global','AI-OpenAI','Meeting-Zoom']) {
      assert.deepEqual(plain(g[key].proxies), plain(first[key].proxies));
    }
    assert.equal(out.rules[6], rule);
  }
  assert.deepEqual(plain(missing.HongKong.proxies), [empty]);
  assert.equal(missing.Proxy['default-selected'], 'Japan');
  assert.deepEqual(plain(restored.HongKong), plain(first.HongKong));
  assert.equal(restored.Proxy['default-selected'], 'HongKong');
  assert.equal(restored.HongKong['default-selected'], 'HK-Auto');
});

test('opt-in compact business menus preserve main navigation and timed-out members', () => {
  const code = js.replace('var compactBusinessMenus = false;', 'var compactBusinessMenus = true;');
  const out = run({proxies:[{...node('TW01'),alive:false,delay:0}]}, [], 'test', code);
  checkGroups(out);
  const g = groups(out);
  assert.ok(g.HongKong && !g.HongKong.hidden && g.Proxy.proxies.includes('HongKong'));
  assert.ok(g['DNS-Global'].proxies.includes('HongKong'));
  assert.ok(!g['AI-OpenAI'].proxies.includes('HongKong'));
  assert.ok(g['AI-OpenAI'].proxies.includes('TaiWan'));
  assert.equal(g['AI-OpenAI']['default-selected'], 'TaiWan');
});

test('an existing node named like the empty label cannot intercept the reject path', () => {
  const out = run({proxies:[node(empty)]});
  checkGroups(out);
  const g = groups(out);
  const target = g.HongKong['default-selected'];
  assert.notEqual(target, empty);
  assert.deepEqual(plain(g[target].proxies), ['REJECT']);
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

test('node DNS and dialers keep their named destinations even with no matching nodes', () => {
  const out = run({proxies:[{...node('JP02'),'dialer-proxy':'TW-FallBack'}],
    dns:{'proxy-server-nameserver':'https://example.org/dns-query#TaiWan'}});
  checkGroups(out);
  const g = groups(out);
  assert.ok(!g.TaiWan.hidden);
  assert.equal(g.TaiWan['default-selected'],empty);
  assert.equal(out.proxies[0]['dialer-proxy'],'TW-FallBack');
  assert.equal(out.dns['proxy-server-nameserver'][0],'https://example.org/dns-query#TaiWan');
  assert.equal(g['TW-Auto']['empty-fallback'],'REJECT');
  assert.ok(g.Proxy.proxies.includes('TaiWan'));
  assert.equal(g['AI-OpenAI']['default-selected'],'Proxy');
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
  assert.equal(out.rules[6],rule);
  assert.equal(groups(out).HongKong['default-selected'],empty);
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
