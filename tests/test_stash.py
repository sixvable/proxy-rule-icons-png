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
            "DIRECT": games | {"Meeting-Zoom", "AI-AppleAI", "Tool-BingEdge", "Tool-GitHub"},
            "Proxy": {"Final", "DNS-Global", "AI-Grok", "AI-Gemini", "AI-Copilot", "AI-GitHubCopilot"},
            "TaiWan": {"AI-OpenAI", "AI-Claude", "AI-GlobalAI", "Crypto-Binance"},
            "HongKong": {"Proxy"},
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
            if choices[0] != "DIRECT":
                self.assertEqual(choices[-1], "DIRECT", name)
            for country, smart in SMART.items():
                if smart in choices:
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
        self.assertEqual(len(sets), len({p["path"] for p in sets.values()}))
        for name, p in sets.items():
            self.assertIn((p["format"], p["behavior"]),
                          {("mrs", "domain"), ("mrs", "ipcidr"), ("text", "ipcidr")})
            self.assertTrue(p["url"].startswith("https://"))
            if name.startswith(("GeoSiteMRS-", "GeoIPMRS-", "Telegram-", "ZoomMeetings-")):
                self.assertEqual(p["interval"], 86400)
        self.assertEqual(sets["Telegram-CIDR"]["url"], "https://core.telegram.org/resources/cidr.txt")

    def test_mobile_settings(self):
        self.assertEqual(set(CFG["arguments"]), {"test_interval", "test_tolerance", "dns_follow_rule"})
        self.assertIn("proxy-server-nameserver: #!append", TEXT)
        self.assertIn("rule-set:GeositeCN_Domain", CFG["dns"]["nameserver-policy"])
        for section in ("rules", "proxy-groups", "rule-providers"):
            self.assertIn(section + ": #!replace", TEXT)
        self.assertEqual({k for k, g in GROUPS.items() if g["type"] == "smart"}, set(SMART.values()))
        for smart in SMART.values():
            self.assertIn(smart, GROUPS["AI-GitHubCopilot"]["proxies"])
        self.assertEqual([r for r in RULES if r.endswith(",pre-matching")],
                         ["RULE-SET,004-REJECT-DROP-domain,REJECT-DROP,pre-matching"])

    def test_precedence(self):
        def before(a, b):
            def pos(prefix):
                return next(i for i, r in enumerate(RULES) if r.startswith(prefix))
            self.assertLess(pos(a), pos(b), (a, b))

        ai = "RULE-SET,GeoSiteMRS-category-ai-!cn"
        for tag in ("github-copilot", "openai", "anthropic", "xai", "google-deepmind", "meta-ai"):
            before("RULE-SET,GeoSiteMRS-" + tag + ",", ai)
        before("AND,((RULE-SET,GeoSiteMRS-bing),(" + ai + ")),AI-Copilot", ai)
        for later in ("RULE-SET,GeoSiteMRS-github,", "RULE-SET,GeoSiteMRS-bing,", "RULE-SET,047-"):
            before(ai, later)
        before("DOMAIN-SUFFIX,reddituploads.com.cdn-cf.dropbox.com,", "RULE-SET,GeoSiteMRS-dropbox,")
        before("DOMAIN,github-avatars.oss-cn-hongkong.aliyuncs.com,", "RULE-SET,GeositeCN_Domain,")
        before("DOMAIN-SUFFIX,microsoft.com.edgesuite.net,", "RULE-SET,081-")
        before("DOMAIN,login.live.com,", "RULE-SET,GeoSiteMRS-onedrive,")
        before("RULE-SET,GeoSiteMRS-category-speedtest,", "RULE-SET,GeositeCN_Domain,")
        before("DOMAIN,www.amazon.com,Apps-Amazon", "RULE-SET,GeoSiteMRS-primevideo,")
        before("DOMAIN,drive.googleapis.com,", "RULE-SET,GeoSiteMRS-google,")
        for key in ("meta-ai,AI-GlobalAI", "whatsapp,Social-WhatsApp", "instagram,ShortVideo-Instagram"):
            before("RULE-SET,GeoSiteMRS-" + key, "RULE-SET,GeoIPMRS-facebook,")
        self.assertIn("RULE-SET,Telegram-CIDR,Social-Telegram,no-resolve", RULES)
        self.assertNotRegex("\n".join(RULES), r"IP-ASN,|DOMAIN-KEYWORD,(openai|github|speedtest),|,bintray\.com,")


if __name__ == "__main__":
    unittest.main()
