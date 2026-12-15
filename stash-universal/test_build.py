#!/usr/bin/env python3
import argparse,ipaddress,json,re,subprocess,tempfile,unittest
from pathlib import Path
from build import Compiler,minimized_domains,minimized_networks,graph_check,yaml_load,yaml_dump

# Treat the built override and recipe as public data. Never copy real profile
# domains or credentials into a denylist, fixtures or validation errors.
PUBLIC_HOSTS = {
 'raw.githubusercontent.com', 'cdn.jsdelivr.net', 'assets.zoom.us',
 'is1-ssl.mzstatic.com', 'img.icons8.com',
}
PRIVATE_FIELDS = {
 'auth','authentication','authorization','bearer','cookie','token','access-token',
 'password','passwd','secret','private-key','pre-shared-key','psk','username',
 'uuid','server','server-port','sni','subscription-url','proxy-providers',
 'proxy-server-nameserver','proxy-server-nameserver-policy',
}
PRIVATE_LINK = re.compile(
 r'(?i)(?:\b(?:ssr?|vless|vmess|trojan|hysteria2?|hy2|tuic|anytls|wireguard|snell)://'
 r'|/api/v\d+/client/subscribe\b|/(?:subscribe|subscription|sub|link)(?:[/?]|$)'
 r'|[?&](?:access[_-]?token|token|auth|key|secret|password|uuid)='
 r'|-----BEGIN (?:\w+ )?PRIVATE KEY-----|/Users/[^/]+/|/home/[^/]+/)')

UUID = re.compile(r'(?i)\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b')
# App Store artwork uses UUIDs as public asset IDs in the image path.
ARTWORK = re.compile(r'https://is1-ssl\.mzstatic\.com/image/thumb/[a-zA-Z0-9./_-]+/\d+x\d+bb\.jpg\b')

def check_public_data(value):
 from urllib.parse import unquote,urlsplit
 if isinstance(value,dict):
  for key,item in value.items():
   if str(key).lower().replace('_','-') in PRIVATE_FIELDS:
    raise AssertionError('Unexpected private field in public data')
   check_public_data(key)
   check_public_data(item)
 elif isinstance(value,(list,tuple)):
  for item in value:check_public_data(item)
 elif isinstance(value,str):
  decoded=unquote(value)
  if PRIVATE_LINK.search(decoded) or UUID.search(ARTWORK.sub('',decoded)):
   raise AssertionError('Possible subscription, credential or local path in public data')
  for raw_url in re.findall(r'(?i)\bhttps?://[^\s"<>]+',decoded):
   try:
    url=urlsplit(raw_url)
    valid=(url.scheme=='https' and url.netloc in PUBLIC_HOSTS
           and not url.query and not url.fragment)
   except ValueError:
    valid=False
   if not valid:raise AssertionError('Unexpected URL in public data')


class OptimizerTests(unittest.TestCase):
 def test_recipe_only_contains_public_data(self):
  check_public_data(json.loads(Path(__file__).with_name('recipe.json').read_text()))

 def test_public_data_rejects_private_inputs(self):
  for invalid in [
    {'nested':[{'password':'dummy'}]}, {'UUID':'dummy'}, {'proxy-providers':{}},
    {'proxy_server_nameserver':['https://resolver.invalid/dns-query']},
    'https://service.invalid/path', 'https://user:demo@cdn.jsdelivr.net/file',
    'https://raw.githubusercontent.com/demo/file?token=dummy',
    'https://cdn.jsdelivr.net/api/v1/client/subscribe',
    'vmess://example', 'ss%3A%2F%2Fexample', '00000000-0000-4000-8000-000000000000',
  ]:
   with self.assertRaises(AssertionError):check_public_data(invalid)
  check_public_data({'proxies':['DIRECT','Proxy'],'url':'https://cdn.jsdelivr.net/gh/example/repo/rule.mrs'})


 def test_exact_domain_does_not_remove_subdomain(self):
  self.assertEqual(minimized_domains(['example.com','api.example.com']),['api.example.com','example.com'])
 def test_suffix_covers_apex_and_descendants(self):
  self.assertEqual(minimized_domains(['+.example.com','example.com','api.example.com','+.nested.example.com','unrelated.example']),['+.example.com','unrelated.example'])
 def test_network_collapse_preserves_families_and_holes(self):
  result=minimized_networks(['192.0.2.0/25','192.0.2.128/25','2001:db8::/127','2001:db8::2/127','198.51.100.0/25'])
  self.assertEqual(set(result),{'192.0.2.0/24','2001:db8::/126','198.51.100.0/25'})
  self.assertFalse(any(ipaddress.ip_address('198.51.100.200') in ipaddress.ip_network(x) for x in result if ':' not in x))
 def test_cycle_rejected(self):
  with self.assertRaises(AssertionError):graph_check([{'name':'A','proxies':['B']},{'name':'B','proxies':['A']}])

 def test_embedded_reject_action_is_not_emitted_twice(self):
  name='PreRepairEasyPrivacy_REJECT_Do_Resolve'
  recipe={'providers':{name:{'behavior':'classical'}}}
  sources={name:{'payload':['DOMAIN-KEYWORD,app-analytics,REJECT-DROP','DOMAIN-SUFFIX,example.invalid,REJECT-DROP']}}
  compiler=Compiler(recipe,sources,Path('.'),'unused')
  self.assertEqual(compiler.expand('RULE-SET,'+name,[]),[('DOMAIN-KEYWORD,app-analytics',()),('DOMAIN-SUFFIX,example.invalid',())])
 def test_region_filter_matches_example_names_and_excludes_metadata(self):
  recipe=json.loads(Path(__file__).with_name('recipe.json').read_text())
  groups={g['name']:g for g in recipe['groups']}
  for name,samples in {'HongKong':['🇭🇰 香港示例 | [HK] 90','Hong Kong 90'],'America':['🇺🇸 美国示例 90','US LAX 90'],'TaiWan':['Taiwan 90','🇹🇼 台湾示例 90']}.items():
   regex=re.compile(groups[name]['filter'])
   for sample in samples:self.assertIsNotNone(regex.search(sample),sample)
   self.assertIsNone(regex.search('官网 '+samples[0]))
 def test_latest_rule_priorities_and_removed_groups(self):
  recipe=json.loads(Path(__file__).with_name('recipe.json').read_text())
  rules=recipe['rules'];names=[g['name'] for g in recipe['groups']]
  self.assertEqual(len(names),113);self.assertEqual(len(rules),171)
  self.assertLess(names.index('All-FallBack'),names.index('Video-AppleTV'))
  self.assertLess(names.index('Video-AppleTV'),names.index('Network-LAN'))
  self.assertLess(rules.index('GEOSITE,private,Network-LAN'),rules.index('GEOSITE,apple-tvplus,Video-AppleTV'))
  self.assertLess(rules.index('RULE-SET,ChinaDNS_Domain,DNS-China'),rules.index('RULE-SET,GlobalDNS_IP,DNS-Global,no-resolve'))
  self.assertFalse(set(names)&{'Global-CDN','DNS-Global-Auto','AppleTV-Media-IPv6','Apple TV 双语字幕'})
  self.assertFalse(any('DST-PORT,53' in r or 'DST-PORT,853' in r for r in rules))
  self.assertFalse(any('DOMAIN-SUFFIX,onedrive.live.com,' in r for r in rules))

 def test_zoom_precedes_domestic_routing(self):
  recipe=json.loads(Path(__file__).with_name('recipe.json').read_text())
  check_zoom(recipe['groups'],recipe['rules'],recipe['remote_rule_providers'])

 def test_filter_cannot_drop_an_explicit_menu_choice(self):
  with self.assertRaisesRegex(AssertionError,'Filter excludes menu choice'):
   graph_check([{'name':'A','type':'select','include-all':True,'filter':'HK','proxies':['DIRECT']}])
  self.assertEqual(graph_check([{'name':'A','type':'select','include-all':True,'filter':'HK|^DIRECT$','proxies':['DIRECT']}]),{'A'})
 def test_flat_region_menus_and_dns_region_choices(self):
  recipe=json.loads(Path(__file__).with_name('recipe.json').read_text())
  graph_check(recipe['groups'])
  groups={g['name']:g for g in recipe['groups']}
  self.assertFalse(any(n.endswith('-Manual') for n in groups))
  regions={'HongKong':'HK','TaiWan':'TW','Japan':'JP','Singapore':'SG','Southeast.Asia':'SEA','America':'US','UnitedKingdom':'UK','Germany':'DE','Europe':'EU','AllServer':'All'}
  samples=['香港 01','HK 02','美国 01','US LAX 01','Taiwan 01','Japan 01','Singapore 01','UK London 01','DE Frankfurt 01','France 01','官网 香港','邀请美国','订阅到期']
  for name,prefix in regions.items():
   with self.subTest(region=name):
    menu=groups[name]
    self.assertEqual(menu['proxies'],[prefix+'-Auto',prefix+'-FallBack','DIRECT'])
    self.assertTrue(menu['include-all'])
    pattern=re.compile(menu['filter'])
    for member in menu['proxies']:self.assertIsNotNone(pattern.search(member))
    raw=re.compile(groups[prefix+'-Auto']['filter'])
    self.assertEqual([n for n in samples if pattern.search(n)],[n for n in samples if raw.search(n)])
    for suffix,kind in [('-Auto','url-test'),('-FallBack','fallback')]:
     worker=groups[prefix+suffix]
     self.assertEqual(worker['type'],kind)
     self.assertFalse(worker.get('hidden',False))
     self.assertTrue(worker['include-all'])
     self.assertEqual(worker['filter'],groups[prefix+'-Auto']['filter'])
  self.assertEqual(groups['DNS-Global']['proxies'],['Proxy','HongKong','America','Japan','Singapore','AllServer','DIRECT'])
  self.assertNotIn('include-all',groups['DNS-Global'])
  self.assertNotIn('filter',groups['DNS-Global'])
  hk=re.compile(groups['HongKong']['filter'])
  self.assertEqual([n for n in samples if hk.search(n)],['香港 01','HK 02'])

def check_zoom(groups,rules,remote):
 menus={g['name']:g for g in groups}
 assert menus['DNS-Global']['proxies'][0]=='Proxy'
 assert menus['Proxy']['proxies'][0]=='HongKong'
 assert menus['Meeting-Zoom']['proxies'][:2]==['DIRECT','Proxy']
 expected={
  'GeoSiteMRS-zoom':('domain','mrs','https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/zoom.mrs'),
  'ZoomMeetings-IPv4':('ipcidr','text','https://assets.zoom.us/docs/ipranges/ZoomMeetings.txt'),
  'ZoomMeetings-IPv6':('ipcidr','text','https://assets.zoom.us/docs/ipranges/ZoomMeetings-IPv6.txt'),
 }
 assert remote.keys()==expected.keys()
 before=rules.index('RULE-SET,GeositeCN_Domain,Country-China')
 for name,(behavior,fmt,url) in expected.items():
  provider=remote[name]
  assert (provider['behavior'],provider['format'],provider['url'])==(behavior,fmt,url)
  assert provider['interval']==86400
  rule='RULE-SET,'+name+',Meeting-Zoom'+(',no-resolve' if behavior=='ipcidr' else '')
  assert rules.count(rule)==1 and rules.index(rule)<before

def validate_dist(dist,mihomo):
 cfg=yaml_load((dist/'通用分流_保留机场DNS.stoverride').read_text());report=json.loads((dist/'build-report.json').read_text())
 text=(dist/'通用分流_保留机场DNS.stoverride').read_text()
 assert text.splitlines()[0]=='#SUBSCRIBED https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/stash-release/universal.stoverride'
 assert (dist/'universal.stoverride').read_text()==text
 assert not Path(__file__).with_name('可选_开启IPv6.stoverride').exists()
 assert not {'dns','ipv6','proxies','proxy-providers','hosts','listeners','port','socks-port','mixed-port','http','script'}&set(cfg)
 assert len(cfg['rules'])<500
 assert not any(p['behavior']=='classical' for p in cfg['rule-providers'].values())
 remote=report['remote_rule_providers']
 check_zoom(cfg['proxy-groups'],cfg['rules'],remote)
 assert all(cfg['rule-providers'][key]==v for key,v in remote.items())
 compiled={k:v for k,v in cfg['rule-providers'].items() if k not in remote}
 assert len(compiled)==report['mrs_providers'] and len(compiled)>0
 assert all(p['format']=='mrs' and '/rules-v2/' in p['url'] and '/universal-stash-v2/' in p['path'] for p in compiled.values())
 assert not any(',REJECT-DROP,REJECT-DROP' in r for r in cfg['rules'])
 graph_check(cfg['proxy-groups'])
 assert cfg['rules'][0]=='GEOIP,LAN,DIRECT,no-resolve'
 apple=next(i for i,r in enumerate(cfg['rules']) if ',Video-AppleTV' in r)
 china=next(i for i,r in enumerate(cfg['rules']) if ',Country-China' in r)
 assert apple<china
 assert next(i for i,r in enumerate(cfg['rules']) if r=='GEOIP,CN,Country-China')>next(i for i,r in enumerate(cfg['rules']) if ',Video-YouTube' in r)
 assert next(g for g in cfg['proxy-groups'] if g['name']=='Video-AppleTV')['proxies'][0]=='DIRECT'
 raw=json.dumps(cfg,ensure_ascii=False)
 assert '18767' not in raw and '18768' not in raw and 'Apple TV 双语字幕' not in raw
 check_public_data(cfg)
 check_public_data(text)
 # Parse every generated MRS in an isolated file-only config, without nodes or network listeners.
 providers={n:{'type':'file','behavior':v['behavior'],'format':'mrs','path':'./rules/'+n+'.mrs'} for n,v in compiled.items()}
 probe={'mode':'rule','log-level':'info','dns':{'enable':False},'rule-providers':providers,'rules':['RULE-SET,'+n+',DIRECT' for n in providers]+['MATCH,DIRECT']}
 f=dist/'mrs-validation.yaml';f.write_text(yaml_dump(probe))
 p=subprocess.run([mihomo,'-t','-d',str(dist.resolve()),'-f',str(f.resolve())],capture_output=True,text=True)
 (dist/'mrs-validation.log').write_text(p.stdout+p.stderr)
 assert p.returncode==0,p.stdout+p.stderr
 assert not re.search(r'level=(error|fatal|warning)',p.stdout+p.stderr,re.I),p.stdout+p.stderr
 print(json.dumps({'mrs_parse_passed':len(providers),'routing_rows':len(cfg['rules']),'native_stash_runtime_tested':False}))

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--dist',type=Path,required=True);p.add_argument('--mihomo',required=True);a=p.parse_args()
 result=unittest.TextTestRunner().run(unittest.defaultTestLoader.loadTestsFromTestCase(OptimizerTests))
 if not result.wasSuccessful():raise SystemExit(1)
 validate_dist(a.dist,a.mihomo)
