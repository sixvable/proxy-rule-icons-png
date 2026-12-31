"""Offline checks for the Stash 5.1 override. Run python3 tests/test_stash.py."""
import json
import re
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEXT = (ROOT / "Stash-Universal.stoverride").read_text(encoding="utf-8")
try:
    import yaml
except ImportError:
    # macOS ships Ruby and Psych, so this also works without a pip install.
    CFG = json.loads(subprocess.check_output(
        ["ruby", "-ryaml", "-rjson", "-e", "puts JSON.generate(YAML.safe_load(STDIN.read))"],
        input=TEXT, text=True))
else:
    CFG = yaml.safe_load(TEXT)

GROUPS = {g["name"]: g for g in CFG["proxy-groups"]}
RULES = CFG["rules"]
REGIONS = ("HongKong TaiWan Japan Singapore America Korea Southeast.Asia UnitedKingdom "
           "Canada Australia Germany France Netherlands Europe Oceania West.Asia "
           "South.America Africa AllServer").split()
SMART = dict(zip(REGIONS, "HK-Smart TW-Smart JP-Smart SG-Smart US-Smart".split()))
BUILTINS = {"DIRECT", "REJECT", "REJECT-DROP"}


class StashTests(unittest.TestCase):
    def test_mobile_choices(self):
        games = {name for name in GROUPS if name.startswith("Game-")}
        self.assertEqual(games, {"Game-Steam", "Game-PlayStation", "Game-Nintendo"})
        for first, names in {
            "DIRECT": games | {"Meeting-Zoom", "Speedtest", "Tool-BingEdge", "Tool-GitHub"},
            "Proxy": {"Final", "AI-Grok", "AI-Gemini", "AI-Copilot", "AI-GitHubCopilot"},
            "TaiWan": {"AI-OpenAI", "AI-Claude", "AI-GlobalAI", "Crypto-Binance"},
            "HongKong": {"Proxy"},
            "America": {"News-Apple", "AI-AppleAI"},
            "Final": {"Download"},
        }.items():
            for name in names:
                self.assertEqual(GROUPS[name]["proxies"][0], first, name)
        self.assertFalse({"Apple TV 双语字幕", "Tool-Adobe", "Tool-Notion", "Tool-Pinterest"} & GROUPS.keys())
        self.assertNotRegex(TEXT, r"PROCESS-(NAME|PATH)|default-selected:|rulesByProfile|1876[78]")

    def test_region_menus(self):
        self.assertEqual([n for n in GROUPS if n in REGIONS], REGIONS)
        for name, group in GROUPS.items():
            if group["type"] != "select" or name in REGIONS:
                continue
            choices = group["proxies"]
            order = [c for c in choices if c in REGIONS]
            expected = list(REGIONS)
            if choices[0] in REGIONS:
                expected.insert(0, expected.pop(expected.index(choices[0])))
            self.assertEqual(order, expected, name)
            self.assertIn("DIRECT", choices)
            if "DIRECT" not in choices[:2]:
                self.assertEqual(choices[-1], "DIRECT", name)
            for country, smart in SMART.items():
                if smart in choices:
                    # Apple AI pins the US selector and DIRECT before the region menu.
                    if name == "AI-AppleAI" and country == "America":
                        self.assertEqual(choices[:3], ["America", "DIRECT", "Proxy"])
                        self.assertEqual(choices[choices.index("SG-Smart") + 1], smart)
                    else:
                        self.assertEqual(choices[choices.index(country) + 1], smart, name)

    def test_no_cycles_or_dangling_references(self):
        self.assertEqual(len(GROUPS), len(CFG["proxy-groups"]))
        done = set(BUILTINS)

        def visit(name, stack):
            if name in done:
                return
            self.assertIn(name, GROUPS)
            self.assertNotIn(name, stack)
            items = GROUPS[name].get("proxies", [])
            self.assertEqual(len(items), len(set(items)), name)
            for child in items:
                visit(child, stack + [name])
            done.add(name)

        for name in GROUPS:
            visit(name, [])
        for rule in RULES:
            target = re.sub(r",(no-resolve|pre-matching)$", "", rule).rsplit(",", 1)[1]
            self.assertIn(target, done, rule)
        self.assertEqual(RULES[-1], "MATCH,Final")

    def test_remote_sets(self):
        sets = CFG["rule-providers"]
        refs = set(re.findall(r"RULE-SET,([^,)]+)", "\n".join(RULES)))
        self.assertEqual(refs, sets.keys())
        remote = [p for p in sets.values() if "url" in p]
        self.assertEqual(len(remote), 84)
        self.assertEqual(len(remote), len({p["path"] for p in remote}))
        for name, p in sets.items():
            if p.get("type") == "inline":
                self.assertIn(p["behavior"], ("domain", "ipcidr"))
                self.assertTrue(p["payload"])
                self.assertNotIn("url", p)
                continue
            self.assertIn(p["format"], ("mrs", "text", "yaml"))
            self.assertIn(p["behavior"], ("domain", "ipcidr", "classical"))
            self.assertTrue(p["url"].startswith("https://"))
            self.assertEqual(p["interval"], "${args.rule_interval}")
        self.assertEqual(sets["Telegram-CIDR"]["url"], "https://core.telegram.org/resources/cidr.txt")

    def test_apple_tv_dns(self):
        dns = CFG["dns"]
        self.assertTrue(CFG["arguments"]["dns_follow_rule"]["default"])
        self.assertEqual(dns["follow-rule"], "${args.dns_follow_rule}")
        self.assertEqual(dns["nameserver"], ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"])
        policy = dns["nameserver-policy"]
        hosts = {"vod-ap-aoc.tv.apple.com", "vod-ap1-aoc.tv.apple.com"}
        self.assertEqual({h for h in policy if h.endswith("tv.apple.com")}, hosts)
        for host in hosts:
            self.assertEqual(policy[host], ["https://cloudflare-dns.com/dns-query"])
        rule = "AND,((DOMAIN,cloudflare-dns.com),(DST-PORT,443)),Video-AppleTV"
        self.assertLess(RULES.index(rule), RULES.index("RULE-SET,GlobalDNS_Domain,Proxy"))
        self.assertEqual(GROUPS["Video-AppleTV"]["proxies"][0], "DIRECT")
        self.assertIn("America", GROUPS["Video-AppleTV"]["proxies"])
        self.assertNotIn("#Video-AppleTV", TEXT)

    def test_mobile_settings(self):
        self.assertEqual(set(CFG["arguments"]), {"test_interval", "test_tolerance", "dns_follow_rule", "rule_interval"})
        self.assertIn("proxy-server-nameserver: #!append", TEXT)
        self.assertIn("rule-set:GeoSiteMRS-cn", CFG["dns"]["nameserver-policy"])
        for section in ("rules", "proxy-groups", "rule-providers"):
            self.assertIn(section + ": #!replace", TEXT)
        self.assertEqual({k for k, g in GROUPS.items() if g["type"] == "smart"}, set(SMART.values()))
        for smart in SMART.values():
            self.assertIn(smart, GROUPS["AI-GitHubCopilot"]["proxies"])
        self.assertEqual([r for r in RULES if r.endswith(",pre-matching")],
                         ["RULE-SET,Tracker_Domain,REJECT-DROP,pre-matching"])

    def test_precedence(self):
        def pos(fragment, group):
            return next(i for i, r in enumerate(RULES)
                        if fragment in r and r.endswith("," + group))
        apple = pos("Apple_Domain", "Apps-Apple")
        self.assertLess(pos("AppleNews_Domain", "News-Apple"), apple)
        self.assertLess(pos("AppleAI_Supplement", "AI-AppleAI"), apple)
        general = pos("category-ai-!cn", "AI-GlobalAI")
        for pattern, group in (("github-copilot", "AI-GitHubCopilot"), ("GeoSiteMRS-openai", "AI-OpenAI"),
                               ("Copilot_Domain", "AI-Copilot"), ("anthropic", "AI-Claude"),
                               ("google-deepmind", "AI-Gemini")):
            self.assertLess(pos(pattern, group), general)
        china = pos("Sukka-Download", "Country-China")
        self.assertIn("Sukka-Speedtest", RULES[china])
        self.assertIn("NOT,", RULES[china])
        for group in ("Apps-Google", "Apps-Microsoft", "Apps-Amazon", "Finance-PayPal"):
            self.assertLess(pos("", group), china)
        self.assertLess(pos("Sukka-Speedtest", "Speedtest"), pos("Sukka-Download", "Download"))
        self.assertLess(pos("Sukka-Download", "Download"), RULES.index("GEOIP,CN,Country-China"))
        self.assertIn("RULE-SET,Telegram-CIDR,Social-Telegram", RULES)

    def test_apple_ai_suffixes(self):
        hosts = CFG["rule-providers"]["AppleAI_Supplement"]["payload"]
        for name in ("apple-relay.apple.com", "apple-relay.cloudflare.com",
                     "apple-relay.fastly-edge.com", "apple-relay.mask.apple-dns.net",
                     "cp4.cloudflare.com"):
            self.assertEqual(hosts.count("+." + name), 1)
            self.assertNotIn(name, hosts)
        self.assertIn("mask-api.fe2.apple-dns.net", hosts)
        self.assertNotIn("mask-api.icloud.com", hosts)
        self.assertNotIn("DOMAIN,gspe1-ssl.ls.apple.com,AI-AppleAI", RULES)
        priority = RULES.index("RULE-SET,GeoSiteMRS-apple-intelligence,AI-AppleAI")
        for name in ("ls.apple.com", "mask.icloud.com", "mask-h2.icloud.com",
                     "mask-api.icloud.com", "mask-api.fe.apple-dns.net",
                     "mask.apple-dns.net", "mask-t.apple-dns.net"):
            rule = "DOMAIN-SUFFIX," + name + ",AI-AppleAI"
            self.assertEqual(RULES.count(rule), 1)
            self.assertLess(RULES.index(rule), priority)

    def test_version_and_news(self):
        self.assertEqual(CFG["version"], (ROOT / "VERSION").read_text().strip())
        news = CFG["rule-providers"]["AppleNews_Domain"]
        self.assertEqual((news["type"], news["behavior"]), ("inline", "domain"))
        self.assertEqual(len(news["payload"]), 11)
        self.assertEqual([v for v in news["payload"] if not v.startswith("+.")],
                         ["gateway.icloud.com", "gateway.fe2.apple-dns.net"])


if __name__ == "__main__":
    unittest.main()
