// @version 2026.12.31.2
// 2026-12-31 · macOS / Windows · Fake IP 精简版 C · Clash Verge Rev 2.6.0 / Mihomo 1.19.35
// 完整桌面扩展脚本。全局扩展配置为 {}。TUN、顶层 IPv6 和 DNS 劫持由 Verge 管理。
// 专属域名、客户端和平台规则优先于新增测速与下载。国内域名分类对这两份清单让行，IP 和 ASN 只补查未分类流量。
// 主机归属和防火墙放行清单分开判断。共享的证书、登录、验证和云地址不能代表单一服务。
// 国内 DNS 直连，境外 DNS 使用 Proxy。保留订阅自带的节点解析策略。
// 规则每 24 小时更新。优先复用磁盘缓存。首次使用时请确认在线规则已加载。
// 语音 IP 及常用的 52 份在线表完全由上游提供。其余补充表按需保留短名单。
// 完整脚本，单独启用。保留本地网络、DNS、语音端口及手写规则的原优先级。测速与下载重叠时优先测速。
// 注意不同软件的规则语法并不通用。此文件供 Verge 的桌面扩展 JavaScript 使用。
function main(config, profileName) {
  var source = config || {};
  // Verge 2.6 会先写入本地控制接口。只在 macOS 的用户临时目录启用，Windows 与未识别环境沿用原配置。
  var appleOnMac = !source["external-controller-pipe"] &&
    /^\/(?:private\/)?var\/folders\//.test(source["external-controller-unix"] || "");
  var result = {};
  // 可选：按订阅名称提供额外的前置规则。名称只用于本地匹配，不写入日志。
  var rulesByProfile = {
    // "示例订阅": ["DOMAIN-SUFFIX,example.org,Proxy"]
  };
  var stats = {custom: 0, skipped: 0, blocked: 0, badMarkers: false};
  var airportDns = source.dns || {};
  function list(s) { return s ? s.split(",") : []; }
  function icon(s) { return "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/" + s + ".png"; }
  var excludeFilter = "(?i)^(Apple TV 字幕桥接)$|流量|剩余|剩餘|到期|过期|過期|官网|官網|更新客户端|更新客戶端|订阅地址|訂閱地址|\\b(?:Traffic|Expir(?:e[ds]?|y|ation)|Remaining|Reset)\\b";
  var filters = {
    "HongKong":"(?i)香港|港|🇭🇰|Hong\\s*Kong|(?<![A-Z])(?:HK|HKG)[0-9]*(?![A-Z])",
    "TaiWan":"(?i)台|台湾|台灣|臺灣|湾|灣|🇹🇼|Taiwan|Taipei|Hinet|CHT|(?<![A-Z])(?:TW|TWN)[0-9]*(?![A-Z])",
    "Japan":"(?i)日本|东京|東京|大阪|🇯🇵|Japan|Tokyo|Osaka|(?<![A-Z])(?:JP|JPN|TYO|NRT|KIX)[0-9]*(?![A-Z])",
    "Singapore":"(?i)新加坡|坡|狮城|獅城|🇸🇬|Singapore|Singa|(?<![A-Z])(?:SG|SGP)[0-9]*(?![A-Z])",
    "Southeast.Asia":"(?i)东南亚|東南亞|东南亞|東南亚|新马泰|新馬泰|马来|馬來|马来西亚|馬來西亞|吉隆坡|泰国|泰國|曼谷|越南|胡志明|河内|河內|印尼|印度尼西亚|印度尼西亞|雅加达|雅加達|菲律宾|菲律賓|马尼拉|馬尼拉|柬埔寨|金边|金邊|老挝|老撾|寮国|寮國|缅甸|緬甸|仰光|文莱|汶萊|新加坡|狮城|獅城|🇸🇬|🇲🇾|🇹🇭|🇻🇳|🇮🇩|🇵🇭|🇰🇭|🇱🇦|🇲🇲|🇧🇳|Singapore|Malaysia|Kuala\\s*Lumpur|Thailand|Bangkok|Vietnam|Ho\\s*Chi\\s*Minh|Hanoi|Indonesia|Jakarta|Philippines|Manila|Cambodia|Phnom\\s*Penh|Laos|Myanmar|Burma|Yangon|Brunei|Southeast\\s*Asia|South\\s*East\\s*Asia|SE\\s*Asia|(?<![A-Z])(?:SG|SGP|MY|MYS|TH|THA|VN|VNM|ID|IDN|PH|PHL|KH|KHM|LAO|MM|MMR|BN|BRN)[0-9]*(?![A-Z])",
    "America":"(?i)美国|美國|美西|美东|美東|洛杉矶|洛杉磯|圣何塞|聖何塞|旧金山|舊金山|纽约|紐約|西雅图|西雅圖|🇺🇸|🇺🇲|United\\s*States|Los\\s*Angeles|San\\s*Jose|San\\s*Francisco|New\\s*York|Seattle|(?<![A-Z])(?:US|USA|LAX|SJC|SFO|NYC|SEA|IAD)[0-9]*(?![A-Z])",
    "Canada":"(?i)加拿大|🇨🇦|Canada|Toronto|Vancouver|(?<![A-Z])(?:CA|CAN|YYZ|YVR)[0-9]*(?![A-Z])",
    "UnitedKingdom":"(?i)英国|英國|🇬🇧|United\\s*Kingdom|Britain|London|(?<![A-Z])(?:UK|GB|GBR|LHR)[0-9]*(?![A-Z])",
    "Australia":"(?i)澳洲|澳大利亚|澳大利亞|澳州|🇦🇺|Australia|Sydney|Melbourne|(?<![A-Z])(?:AU|AUS|SYD|MEL)[0-9]*(?![A-Z])",
    "Germany":"(?i)德国|德國|🇩🇪|Germany|Frankfurt|Berlin|(?<![A-Z])(?:DE|DEU|FRA)[0-9]*(?![A-Z])",
    "Netherlands":"(?i)荷兰|荷蘭|尼德兰|尼德蘭|🇳🇱|Netherlands|Holland|Amsterdam|(?<![A-Z])(?:NL|NLD|AMS)[0-9]*(?![A-Z])",
    "France":"(?i)法国|法國|🇫🇷|France|Paris|(?<![A-Z])(?:FR|CDG)[0-9]*(?![A-Z])",
    "Korea":"(?i)韩国|韓國|首尔|首爾|🇰🇷|Korea|Seoul|(?<![A-Z])(?:KR|KOR|ICN)[0-9]*(?![A-Z])",
    "Europe":"(?i)欧洲|歐洲|欧盟|歐盟|🇪🇺|🇬🇧|🇩🇪|🇳🇱|🇫🇷|🇨🇭|🇸🇪|🇳🇴|🇫🇮|🇩🇰|🇮🇸|🇮🇪|🇪🇸|🇵🇹|🇮🇹|🇦🇹|🇧🇪|🇱🇺|🇨🇿|🇵🇱|🇭🇺|🇷🇴|🇧🇬|🇬🇷|Europe|European|英国|英國|德国|德國|法国|法國|荷兰|荷蘭|瑞士|瑞典|挪威|芬兰|芬蘭|丹麦|丹麥|冰岛|冰島|爱尔兰|愛爾蘭|西班牙|葡萄牙|意大利|奥地利|奧地利|比利时|比利時|卢森堡|盧森堡|捷克|波兰|波蘭|匈牙利|罗马尼亚|羅馬尼亞|保加利亚|保加利亞|希腊|希臘|United\\s*Kingdom|Britain|Germany|Netherlands|Holland|France|Switzerland|Sweden|Norway|Finland|Denmark|Iceland|Ireland|Spain|Portugal|Italy|Austria|Belgium|Luxembourg|Czech|Poland|Hungary|Romania|Bulgaria|Greece|London|Frankfurt|Berlin|Amsterdam|Paris|Zurich|Stockholm|Oslo|Helsinki|Copenhagen|Dublin|Madrid|Milan|Vienna|Brussels|Warsaw|Prague|(?<![A-Z])(?:EU|EUR|UK|GB|GBR|DE|DEU|NL|NLD|FR|FRA|CH|CHE|SE|SWE|NO|NOR|FI|FIN|DK|DNK|IS|ISL|IE|IRL|ES|ESP|PT|PRT|IT|ITA|AT|AUT|BE|BEL|LU|LUX|CZ|CZE|PL|POL|HU|HUN|RO|ROU|BG|BGR|GR|GRC|LHR|AMS|CDG|ZRH)[0-9]*(?![A-Z])",
    "Oceania":"(?i)大洋洲|澳洲|澳大利亚|澳大利亞|澳州|新西兰|新西蘭|纽西兰|紐西蘭|🇦🇺|🇳🇿|Oceania|Australia|New\\s*Zealand|Sydney|Melbourne|Auckland|Wellington|(?<![A-Z])(?:AU|AUS|NZ|NZL|SYD|MEL|AKL|WLG)[0-9]*(?![A-Z])",
    "West.Asia":"(?i)(^|[\\s\\[\\]()|/_-])西[亚亞]([\\s\\[\\]()|/_-]|$)|中东|中東|中亚|中亞|阿联酋|阿聯酋|迪拜|土耳其|伊斯坦布尔|伊斯坦堡|以色列|特拉维夫|特拉維夫|沙特|沙特阿拉伯|卡塔尔|卡塔爾|科威特|巴林|阿曼|约旦|約旦|黎巴嫩|伊朗|伊拉克|叙利亚|敘利亞|格鲁吉亚|格魯吉亞|亚美尼亚|亞美尼亞|阿塞拜疆|🇦🇪|🇹🇷|🇮🇱|🇸🇦|🇶🇦|🇰🇼|🇧🇭|🇴🇲|🇯🇴|🇱🇧|West\\s*Asia|Middle\\s*East|Dubai|Istanbul|Tel\\s*Aviv|Riyadh|Doha|(?<![A-Z])(?:AE|UAE|TR|TUR|IL|ISR|SAU|QA|QAT|KW|KWT|BH|BHR|OM|OMN|JO|JOR|LB|LBN|IR|IRN|IQ|IRQ|GE|GEO|AM|ARM|AZ|AZE)[0-9]*(?![A-Z])",
    "Africa":"(?i)非洲|南非|埃及|尼日利亚|尼日利亞|肯尼亚|肯尼亞|摩洛哥|阿尔及利亚|阿爾及利亞|突尼斯|加纳|加納|埃塞俄比亚|埃塞俄比亞|安哥拉|乌干达|烏干達|喀麦隆|喀麥隆|塞内加尔|塞內加爾|🇿🇦|🇪🇬|🇳🇬|🇰🇪|🇲🇦|Africa|South\\s*Africa|Egypt|Nigeria|Kenya|Morocco|Johannesburg|Cape\\s*Town|Cairo|Lagos|Nairobi|Casablanca|(?<![A-Z])(?:ZA|ZAF|EG|EGY|NG|NGA|KE|KEN|MA|MAR|DZ|DZA|TN|TUN|GH|GHA|ET|ETH|AO|AGO|UG|UGA|CM|CMR|SN|SEN)[0-9]*(?![A-Z])",
    "South.America":"(?i)南美|南美洲|拉美|拉丁美洲|巴西|阿根廷|智利|哥伦比亚|哥倫比亞|秘鲁|秘魯|乌拉圭|烏拉圭|巴拉圭|玻利维亚|玻利維亞|厄瓜多尔|厄瓜多爾|委内瑞拉|委內瑞拉|🇧🇷|🇦🇷|🇨🇱|🇨🇴|🇵🇪|South\\s*America|Latin\\s*America|Brazil|Argentina|Chile|Colombia|Peru|Sao\\s*Paulo|São\\s*Paulo|Rio|Buenos\\s*Aires|Santiago|Bogota|Lima|(?<![A-Z])(?:BR|BRA|AR|ARG|CL|CHL|CO|COL|PE|PER|UY|URY|PY|PRY|BO|BOL|EC|ECU|VE|VEN)[0-9]*(?![A-Z])",
    "AllServer":".+",
  };
  var groupTemplates = [
    {"name":null,"type":"select","icon":null,"proxies":null},
    {"name":null,"type":"select","icon":null,"include-all":true,"proxies":null,"filter":null,"exclude-filter":excludeFilter},
    {"name":null,"type":"url-test","include-all":true,"url":"https://www.gstatic.com/generate_204","interval":300,"lazy":true,"hidden":true,"expected-status":"204","tolerance":50,"filter":null,"exclude-filter":excludeFilter},
    {"name":null,"type":"fallback","include-all":true,"url":"https://www.gstatic.com/generate_204","interval":300,"lazy":true,"hidden":true,"expected-status":"204","filter":null,"exclude-filter":excludeFilter},
    {"name":null,"type":"select","icon":null,"proxies":null,"use":["AppleTV 字幕桥接节点"]},
  ];
  // 顶层地区、业务菜单和 Proxy 的缺区回退顺序共用这份列表。AllServer 始终保留。
  var regions = [
    ["HongKong", "HK", icon("Hong_Kong")],
    ["TaiWan", "TW", icon("Taiwan")],
    ["Japan", "JP", icon("Japan")],
    ["Singapore", "SG", icon("Singapore")],
    ["America", "US", icon("United_States")],
    ["Korea", "KR", icon("Korea")],
    ["Southeast.Asia", "SEA", "https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/region-asean.png"],
    ["UnitedKingdom", "UK", icon("United_Kingdom")],
    ["Canada", "CA", icon("Canada")],
    ["Australia", "AU", icon("Australia")],
    ["Germany", "DE", icon("Germany")],
    ["France", "FR", icon("France")],
    ["Netherlands", "NL", "https://flagcdn.com/w80/nl.png"],
    ["Europe", "EU", icon("Europe_Map")],
    ["Oceania", "OC", icon("Oceania_Map")],
    ["West.Asia", "WA", icon("Asia_Map")],
    ["South.America", "SAM", icon("LA_Map")],
    ["Africa", "AF", icon("Africa_Map")],
    ["AllServer", "All", icon("Airport")],
  ];
  var regionNames = regions.map(function (r) { return r[0]; });
  var compactMenu = ["Proxy"].concat(regionNames, "DIRECT");
  var fullMenu = ["Proxy"].concat(regionNames, "Final", "REJECT", "REJECT-DROP", "PASS", "DIRECT");
  var groupRows = [
    [0,"Proxy",icon("Rocket"),regionNames.concat("DIRECT")],
    [0,"Final",icon("Final"),compactMenu],
  ];
  regions.forEach(function (r) {
    groupRows.push([1,r[0],r[2],[r[1] + "-Auto", r[1] + "-FallBack", "DIRECT"],filters[r[0]]]);
  });
  regions.forEach(function (r) { groupRows.push([2,r[1] + "-Auto",filters[r[0]]]); });
  regions.forEach(function (r) { groupRows.push([3,r[1] + "-FallBack",filters[r[0]]]); });
  groupRows = groupRows.concat([
    [0,"Video-AppleTV",icon("Apple_TV"),fullMenu],
    [4,"Apple TV 双语字幕",icon("Apple_TV"),list("DIRECT")],
    [0,"Meeting-Zoom","https://raw.githubusercontent.com/homarr-labs/dashboard-icons/main/png/zoom.png",compactMenu],
    [0,"Country-China",icon("China"),fullMenu],
    [0,"Speedtest",icon("Speedtest"),fullMenu],
    [0,"Download",icon("Download"),fullMenu],
    [0,"NAS-Synology","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/app-synology.png",fullMenu],
    [0,"Home-Aqara","https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/41/94/7e/41947edf-870c-ac6a-218a-6d72b8886715/AppIcon-0-0-1x_U007emarketing-0-8-0-sRGB-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Drive-OneDrive",icon("OneDrive"),fullMenu],
    [0,"Drive-Dropbox","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-dropbox.png",fullMenu],
    [0,"Finance-PayPal",icon("PayPal"),fullMenu],
    [0,"Finance-Wise","https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/b9/0c/1d/b90c1d16-7473-6596-8bf6-609cc4af01c4/AppIcon-0-0-1x_U007epad-0-1-0-sRGB-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Crypto-Binance","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/ae/3b/3f/ae3b3f2e-d4db-4a89-fbe8-2a6fd2d8e2c6/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Crypto-OKX","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/03/aa/a0/03aaa030-4c0d-b75c-d9a3-49f4125b8331/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Shopping-eBay","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/shopping-ebay.png",fullMenu],
    [0,"Game-Xbox",icon("Xbox"),fullMenu],
    [0,"Game-PlayStation",icon("PlayStation"),fullMenu],
    [0,"Game-Nintendo",icon("Nintendo"),fullMenu],
    [0,"Game-Steam",icon("Steam"),fullMenu],
    [0,"Game-Epic",icon("Epic_Games"),fullMenu],
    [0,"Game-GOG","https://img.icons8.com/fluency/512/gog-galaxy.png",fullMenu],
    [0,"Game-Rockstar","https://img.icons8.com/nolan/512/rockstar-games.png",fullMenu],
    [0,"Game-EA-Origin","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/game-ea.png",fullMenu],
    [0,"Game-Ubisoft","https://img.icons8.com/doodle/512/ubisoft-connect.png",fullMenu],
    [0,"Video-Netflix",icon("Netflix"),fullMenu],
    [0,"Video-DisneyPlus",icon("Disney+"),fullMenu],
    [0,"Video-PrimeVideo",icon("Prime_Video"),fullMenu],
    [0,"Video-HBO",icon("HBO"),fullMenu],
    [0,"Video-FOX",icon("FOX"),fullMenu],
    [0,"Video-Adult",icon("Pornhub"),fullMenu],
    [0,"Live-Twitch",icon("Twitch"),fullMenu],
    [0,"Audio-Spotify",icon("Spotify"),fullMenu],
    [0,"Social-Facebook",icon("Facebook"),fullMenu],
    [0,"Social-Reddit","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/social-reddit.png",fullMenu],
    [0,"Social-Telegram",icon("Telegram"),fullMenu],
    [0,"Social-WhatsApp","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/social-whatsapp.png",fullMenu],
    [0,"Social-LINE",icon("Line"),fullMenu],
    [0,"Social-Discord",icon("Discord"),fullMenu],
    [0,"Social-LinkedIn",icon("Linkedin"),fullMenu],
    [0,"News-Wikipedia","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/news-wikipedia.png",fullMenu],
    [0,"AI-AppleAI","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@d0fbf966d05a8c2ebbd4f5f8ef60bbd845cfe8ee/icons/ai-apple-siri.png",fullMenu],
    [0,"AI-OpenAI","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/cf/c8/33/cfc83360-f210-5c47-cee1-ef9458924dfa/AppIcon-0-0-1x_U007epad-0-0-0-1-0-P3-85-220.png/512x512bb.jpg",fullMenu],
    [0,"AI-Grok","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/8b/4f/c6/8b4fc632-ad34-0bf5-6003-0fa5a4723145/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-P3-0-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Social-Twitter",icon("X"),fullMenu],
    [0,"AI-Claude","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/bd/6d/22/bd6d2240-8ddf-6cd4-f55a-fc74122c96a4/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg",fullMenu],
    [0,"AI-Gemini","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/ai-gemini.png",fullMenu],
    [0,"AI-Copilot",icon("Copilot"),fullMenu],
    [0,"AI-GitHubCopilot","https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons@main/png/github-copilot.png",fullMenu],
    [0,"AI-GlobalAI",icon("AI"),fullMenu],
    [0,"Tool-Adobe","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/tool-adobe.png",fullMenu],
    [0,"Tool-GitHub",icon("GitHub"),fullMenu],
    [0,"Tool-BingEdge","https://cdn.jsdelivr.net/gh/shindgewongxj/WHATSINStash@master/icon/bing.png",fullMenu],
    [0,"Tool-Notion",icon("Notion"),fullMenu],
    [0,"Video-YouTube",icon("YouTube"),fullMenu],
    [0,"Apps-Google",icon("Google"),fullMenu],
    [0,"Apps-Amazon",icon("Amazon"),fullMenu],
    [0,"Apps-Apple",icon("Apple"),fullMenu],
    [0,"Apps-Microsoft",icon("Microsoft"),fullMenu],
  ]);
  if (appleOnMac) groupRows.push([0,"News-Apple","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/news-apple.png",compactMenu]);
  // 业务策略默认跟随 Proxy，以下为例外。菜单顺序和初始选择独立维护。
  var defaults = Object.create(null);
  function prefer(target, names) {
    list(names).forEach(function (name) { defaults[name] = target; });
  }
  prefer("HongKong", "Proxy");
  prefer("Final", "Download");
  prefer("Proxy", "Final,AI-Grok,AI-Gemini,AI-Copilot,AI-GitHubCopilot");
  prefer("DIRECT", "Video-AppleTV,Apple TV 双语字幕,Meeting-Zoom,Country-China,Speedtest,NAS-Synology,Home-Aqara,Drive-OneDrive");
  prefer("DIRECT", "AI-AppleAI,Tool-Adobe,Tool-GitHub,Tool-BingEdge,Tool-Notion,Apps-Apple,Apps-Microsoft");
  prefer("TaiWan", "Crypto-Binance,AI-OpenAI,AI-Claude,AI-GlobalAI");
  if (appleOnMac) prefer("America", "AI-AppleAI,News-Apple");
  var groups = groupRows.map(function (row) {
    var g = Object.assign({}, groupTemplates[row[0]]);
    var i = 1;
    ["name","icon","proxies","filter"].forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(g, key)) g[key] = row[i++];
    });
    if (g.name.indexOf("Game-") === 0) defaults[g.name] = "DIRECT";
    if (row[0] === 1) defaults[g.name] = g.proxies[0]; // 地区首选对应的 Auto
    if (g.type === "url-test" || g.type === "fallback") g["empty-fallback"] = "REJECT";
    return g;
  });
  var ruleProviders = {};
  function domains(name, values) {
    ruleProviders[name] = {type:"inline", behavior:"domain", payload:values};
  }
  function networks(name, values) {
    ruleProviders[name] = {type:"inline", behavior:"ipcidr", payload:values};
  }
  // 主规则与补充表分开。这里仅登记仍参与匹配或用于补充表首次启动的条目。
  var startup = Object.create(null);
  function pieces(name, behavior, keep, seed) {
    if (keep.length) ruleProviders[name] = {type:"inline", behavior:behavior, payload:keep};
    startup[name] = seed;
  }
  function remote(name, source, mode, format, url, seed) {
    var direct = url.indexOf("https://ruleset.skk.moe/") === 0 ||
      (url.indexOf("https://cdn.jsdelivr.net/gh/") === 0 && name !== "Netflix_Supplement-CDN");
    var ref = ruleProviders[name] = {
      type:"http", behavior:mode, format:format, interval:86400, proxy:direct ? "DIRECT" : "Proxy",
      url:url, path:"./ruleset/verified-v1/" + name + (format === "text" ? ".txt" : "." + format)
    };
    var values = seed || (source && startup[source]);
    if (values && values.length) {
      ref.payload = mode !== "classical" ? values.slice() : values.map(function (s) {
        return s.indexOf("+.") === 0 ? "DOMAIN-SUFFIX," + s.slice(2) : "DOMAIN," + s;
      });
    }
    return "RULE-SET," + name;
  }
  function logic(op, terms) { return op + ",((" + terms.join("),(") + "))"; }
  function any() { return logic("OR", Array.prototype.slice.call(arguments)); }
  function all() { return logic("AND", Array.prototype.slice.call(arguments)); }
  function exclude(term) { return logic("NOT", [term]); }
  function subdomainsOnly(name) {
    return all("DOMAIN-SUFFIX," + name, exclude("DOMAIN," + name));
  }
  function exactHosts(names) {
    return logic("OR", names.map(function (name) { return "DOMAIN," + name; }));
  }
  function twoOfThree(a, b, c) {
    // 仅在至少两项判断都认可目标 时匹配。独立缓存，不把备用快照永久并入新表。
    return any(all(a, b), all(a, c), all(b, c));
  }

  // GitHub 与 jsDelivr 分别更新。两条下载路径一致时按新值处理，原表仅在结果不一致时决定去留。
  // 一条路径误发空表不会删掉已核验的域名。两条都撤下时，旧值不能单独命中。
  function guardedDomains(primary, replica, group) {
    var refs = startup[group].map(function (s) {
      return s.indexOf("+.") === 0 ? "DOMAIN-SUFFIX," + s.slice(2) : "DOMAIN," + s;
    });
    return twoOfThree(primary, replica, refs.length === 1 ? refs[0] : logic("OR", refs));
  }

  // 小写裸域名仅精确匹配。+. 同时覆盖根和下级域名。域名与网段分开，避免提前触发解析。
  domains("Lan_Supplement", [
    "+.acl4.ssr", "p.to", "+.routerlogin.com", "+.routerlogin.net", "+.tplogin.cn", "+.wifi.cmcc", "+.home"
  ]);
  // 仅保留小范围的专有追踪端点。避免用 analytics. 等词阻断管理后台和无关产品。
  domains("Tracker_Domain", [
    "+.app-analytics-services.com", "+.app-analytics-services-att.com", "+.google-analytics.com",
    "+.hm.baidu.com", "+.fclog.baidu.com", "+.tcbox.baidu.com"
  ]);
  // 旧表有七项把 IPv6 主机写成 /64，改为 /128，补 DNSPod 的第二个 IPv6 解析地址。
  domains("ChinaDNS_Domain", [
    "dns.alidns.com", "dns.pub", "doh.pub", "sm2.doh.pub", "dot.pub", "dns.baidu.com", "dns.360.cn",
    "doh.360.cn", "dot.360.cn", "dns.360.net", "doh.360.net", "dot.360.net", "doh.onedns.net",
    "doh-pure.onedns.net", "dot.onedns.net", "dot-pure.onedns.net"
  ]);
  networks("ChinaDNS_IP", [
    "114.114.114.114/32", "114.114.115.115/32", "1.2.4.8/32", "210.2.4.8/32", "240c::6666/128",
    "240c::6644/128", "2001:dc7:1000::1/128", "223.5.5.5/32", "223.6.6.6/32", "2400:3200::1/128",
    "2400:3200:baba::1/128", "119.29.29.29/32", "2402:4e00::/128", "1.12.12.12/32", "120.53.53.53/32",
    "180.76.76.76/32", "2400:da00::6666/128", "101.198.198.198/32", "101.198.199.200/32", "101.226.4.6/32",
    "218.30.118.6/32", "123.125.81.6/32", "140.207.198.6/32", "117.50.11.11/32", "117.50.22.22/32",
    "117.50.10.10/32", "117.50.20.20/32", "52.80.52.52/32", "52.80.66.66/32", "2400:7fc0:849e:200::8/128",
    "2404:c2c0:85d8:901::8/128", "2400:7fc0:849e:200::4/128", "2404:c2c0:85d8:901::4/128", "101.6.6.6/32",
    "2001:da8::666/128", "2402:4e00:1::/128"
  ]);
  // 仅给可以带配置标识的解析器等使用后缀。去除 +.+. 误写、重复项和明显不是专用解析接口的上级域。
  // 含 NextDNS 客户端的两条备用入口与 Chromium 收录的加密解析主机。
  domains("GlobalDNS_Domain", [
    "+.dns.google", "+.cloudflare-dns.com", "+.dns.nextdns.io", "+.dns.controld.com",
    "+.freedns.controld.com", "+.dns.adguard-dns.com", "+.family.adguard-dns.com",
    "+.unfiltered.adguard-dns.com", "8888.google", "dns.google.com", "dns.cloudflare.com", "one.one.one.one",
    "dns.quad9.net", "dns10.quad9.net", "dns11.quad9.net", "dns9.quad9.net", "dns.umbrella.com",
    "doh.familyshield.opendns.com", "doh.opendns.com", "dns-family.adguard.com", "dns-unfiltered.adguard.com",
    "dns.adguard.com", "doh.cleanbrowsing.org", "security-filter-dns.cleanbrowsing.org", "dns.sb",
    "doh.dns.sb", "doh.sb", "dot.sb", "dns.watch", "uncensoreddns.org", "family.canadianshield.cira.ca",
    "private.canadianshield.cira.ca", "protected.canadianshield.cira.ca", "doh.xfinity.com", "dns.twnic.tw",
    "dns.hinet.net", "doh.hinet.net", "dns.telekom.de", "doh-01.spectrum.com", "doh-02.spectrum.com",
    "ordns.he.net", "doh.powerdns.org", "doh.dnsfilter.com", "doh.safedns.com", "child-noads.joindns4.eu",
    "child.joindns4.eu", "noads.joindns4.eu", "protective.joindns4.eu", "unfiltered.joindns4.eu",
    "doh.libredns.gr", "libredns.gr", "adblock.doh.mullvad.net", "dns.mullvad.net", "doh.mullvad.net",
    "dns.surfshark.com", "basic.rethinkdns.com", "doh.42l.fr", "dns-nyc.aaflalo.me", "dns.aaflalo.me",
    "dns.aa.net.uk", "doh.alternate-dns.com", "doh.applied-privacy.net", "doh.armadillodns.net",
    "doh-de.blahdns.com", "doh-fi.blahdns.com", "doh-jp.blahdns.com", "doh.blahdns.com", "dns.blokada.org",
    "dns.circl.lu", "dns.cmrg.net", "dns.containerpi.com", "dohdot.coxlab.net", "doh.dnswarden.com",
    "dns.dns-over-https.com", "dns.dnsoverhttps.net", "adblock.dns.dnswarden.com", "dns1.dnscrypt.ca",
    "dnscrypt.ca", "doh.crypto.sx", "doh.li", "rdns.faelix.net", "doh.ffmuc.net", "dns.flatuslifir.is",
    "query.hdns.io", "dns.hostux.net", "ibuki.cgnat.net", "public.dns.iij.jp", "dns1.in-berlin.de",
    "dns2.in-berlin.de", "jcdns.fun", "dns.keweon.center", "us1.dns.lavate.ch", "eu1.dns.lavate.ch",
    "adblock.mydns.network", "freedom.mydns.network", "odvr.nic.cz", "doh.centraleu.pi-dns.com",
    "doh.eastus.pi-dns.com", "doh.northeu.pi-dns.com", "doh.westus.pi-dns.com", "doh.seby.io",
    "doh.securedns.eu", "dns.switch.ch", "dns.t53.de", "doh.tiar.app", "doh.tiarap.org", "jp.tiar.app",
    "jp.tiarap.org", "dns.tin-fan.com", "adfree.usableprivacy.net", "wikimedia-dns.org", "yeti-dns.org",
    "max.rethinkdns.com", "sky.rethinkdns.com", "dns.decloudus.com", "doh.nl.ahadns.net", "doh.la.ahadns.net",
    "dns.dnswarden.com", "jp01.dns4me.net", "sg01.dns4me.net", "sin03.dnscry.pt", "tyo02.dnscry.pt",
    "dns12.quad9.net", "familyshield.opendns.com", "family-filter-dns.cleanbrowsing.org",
    "adult-filter-dns.cleanbrowsing.org", "+.dns1.nextdns.io", "+.dns2.nextdns.io", "dns.opendns.com",
    "sandbox.opendns.com", "adblock.dns.mullvad.net", "base.dns.mullvad.net", "extended.dns.mullvad.net",
    "family.dns.mullvad.net", "all.dns.mullvad.net", "dnsforge.de", "clean.dnsforge.de", "hard.dnsforge.de",
    "blank.dnsforge.de", "dns.levonet.sk", "doh.cox.net", "doh.quickline.ch", "dot.cox.net",
    "dot.quickline.ch", "dot.xfinity.com"
  ]);
  // 已核对的境外 DNS 地址。仅限历史端口的旧名单已移除。
  // Control D 仅收录其官方 DNS 的 4 段专用前缀，排除透明代理和网站、API 网络。
  // 复核 DNS4EU、DNS.SB、OpenDNS、Mullvad、CIRA 等现行双栈地址。旧 DNS.SB 两地址不再列入。
  networks("GlobalDNS_IP", [
    "8.8.4.4/32", "8.8.8.8/32", "2001:4860:4860::8844/128", "2001:4860:4860::8888/128", "1.0.0.1/32",
    "1.0.0.2/32", "1.0.0.3/32", "1.1.1.1/32", "1.1.1.2/32", "1.1.1.3/32", "2606:4700:4700::1001/128",
    "2606:4700:4700::1111/128", "2606:4700:4700::1112/128", "149.112.112.10/32", "149.112.112.11/32",
    "149.112.112.112/32", "149.112.112.12/32", "149.112.112.9/32", "9.9.9.10/32", "9.9.9.11/32",
    "9.9.9.12/32", "9.9.9.9/32", "2620:fe::10/128", "2620:fe::11/128", "2620:fe::9/128", "2620:fe::fe/128",
    "2620:fe::fe:10/128", "2620:fe::fe:11/128", "2620:fe::fe:9/128", "146.112.41.2/32", "208.67.220.220/32",
    "208.67.222.222/32", "2620:119:fc::2/128", "94.140.14.14/32", "94.140.14.140/32", "94.140.14.141/32",
    "94.140.14.15/32", "94.140.15.15/32", "94.140.15.16/32", "2a10:50c0::1:ff/128", "2a10:50c0::2:ff/128",
    "2a10:50c0::ad1:ff/128", "2a10:50c0::ad2:ff/128", "2a10:50c0::bad1:ff/128", "2a10:50c0::bad2:ff/128",
    "45.90.28.0/32", "45.90.30.0/32", "2a07:a8c0::/128", "2a07:a8c1::/128", "185.228.168.10/32",
    "185.228.168.168/32", "185.228.168.199/32", "185.228.168.9/32", "185.228.169.11/32", "185.228.169.168/32",
    "185.228.169.9/32", "2a0d:2a00:1::/128", "2a0d:2a00:1::1/128", "2a0d:2a00:1::2/128", "2a0d:2a00:2::/128",
    "2a0d:2a00:2::1/128", "2a0d:2a00:2::2/128", "4.2.2.1/32", "4.2.2.2/32", "4.2.2.3/32", "4.2.2.4/32",
    "4.2.2.5/32", "4.2.2.6/32", "185.222.222.222/32", "45.11.45.11/32", "2a09::/128", "84.200.69.80/32",
    "84.200.70.40/32", "89.233.43.71/32", "2a01:3a0:53:53::/128", "101.101.101.101/32", "101.102.103.104/32",
    "2001:de4::101/128", "2001:de4::102/128", "74.82.42.42/32", "116.202.176.26/32", "78.46.244.143/32",
    "8.20.247.20/32", "8.26.56.26/32", "128.127.104.108/32", "185.107.80.84/32", "198.7.58.227/32",
    "209.58.147.36/32", "64.120.5.251/32", "217.169.20.22/32", "217.169.20.23/32", "185.95.218.42/32",
    "185.95.218.43/32", "2a05:fc84::42/128", "2a05:fc84::43/128", "130.59.31.248/32", "130.59.31.251/32",
    "2001:620:0:ff::2/128", "2001:620:0:ff::3/128", "86.54.11.1/32", "2a13:1001::86:54:11:1/128",
    "86.54.11.100/32", "2a13:1001::86:54:11:100/128", "176.9.1.117/32", "176.9.93.198/32",
    "2a01:4f8:141:316d::117/128", "2a01:4f8:151:34aa::198/128", "185.150.99.255/32", "5.1.66.255/32",
    "2001:678:e68:f000::/128", "2001:678:ed0:f000::/128", "174.138.29.175/32", "158.64.1.29/32",
    "2001:a18:1::29/128", "46.226.108.173/32", "46.226.109.82/32", "185.43.135.1/32", "193.17.47.1/32",
    "2001:148f:fffe::1/128", "2001:148f:ffff::1/128", "103.2.57.5/32", "163.172.180.125/32",
    "157.20.105.115/32", "2606:fc40:4003:f::a/128", "103.179.45.6/32", "2001:4860:4860::64/128",
    "2001:4860:4860::6464/128", "2606:4700:4700::64/128", "2606:4700:4700::6400/128",
    "2606:4700:4700::1002/128", "2606:4700:4700::1113/128", "2606:4700:4700::1003/128", "2620:119:35::35/128",
    "2620:119:53::53/128", "208.67.222.123/32", "208.67.220.123/32", "2620:fe::12/128", "2620:fe::fe:12/128",
    "76.76.2.0/24", "76.76.10.0/24", "2606:1a40::/48", "2606:1a40:1::/48", "86.54.11.201/32",
    "2a13:1001::86:54:11:201/128", "86.54.11.12/32", "2a13:1001::86:54:11:12/128", "86.54.11.212/32",
    "2a13:1001::86:54:11:212/128", "86.54.11.11/32", "2a13:1001::86:54:11:11/128", "86.54.11.211/32",
    "2a13:1001::86:54:11:211/128", "86.54.11.13/32", "2a13:1001::86:54:11:13/128", "86.54.11.213/32",
    "2a13:1001::86:54:11:213/128", "86.54.11.200/32", "2a13:1001::86:54:11:200/128", "2620:119:35::123/128",
    "2620:119:53::123/128", "208.67.222.2/32", "208.67.220.2/32", "2620:0:ccc::2/128", "2620:0:ccd::2/128",
    "2a11::/128", "194.242.2.2/32", "2a07:e340::2/128", "194.242.2.3/32", "2a07:e340::3/128",
    "194.242.2.4/32", "2a07:e340::4/128", "194.242.2.5/32", "2a07:e340::5/128", "194.242.2.6/32",
    "2a07:e340::6/128", "194.242.2.9/32", "2a07:e340::9/128", "149.112.121.10/32", "149.112.122.10/32",
    "2620:10a:80bb::10/128", "2620:10a:80bc::10/128", "149.112.121.20/32", "149.112.122.20/32",
    "2620:10a:80bb::20/128", "2620:10a:80bc::20/128", "149.112.121.30/32", "149.112.122.30/32",
    "2620:10a:80bb::30/128", "2620:10a:80bc::30/128", "103.247.36.36/32", "103.247.37.37/32",
    "103.247.36.9/32", "103.247.37.9/32", "2402:5c40:5c40::3636/128", "2402:5c40:5c41::3737/128",
    "49.12.67.122/32", "91.99.154.175/32", "2a01:4f8:c013:29d::122/128", "2a01:4f8:c010:8c35::175/128",
    "49.12.223.2/32", "49.12.43.208/32", "2a01:4f8:c17:4fbc::2/128", "2a01:4f8:c012:ed89::208/128",
    "49.12.222.213/32", "88.198.122.154/32", "2a01:4f8:c17:2c61::213/128", "2a01:4f8:c013:5ec0::154/128",
    "138.199.149.249/32", "78.47.71.194/32", "2a01:4f8:c17:7aa5::249/128", "2a01:4f8:c013:aae9::194/128",
    "168.95.192.1/32", "168.95.1.1/32", "2001:b000:168::1/128", "2001:b000:168::2/128", "195.46.39.39/32",
    "195.46.39.40/32", "103.247.36.150/32", "103.247.37.150/32"
  ]);
  // 国内主表由 GEOSITE,cn 负责。这些额外域名也用于选择 DNS。
  domains("China_Supplement", [
    "+.2345.com", "+.4paradigm.com", "+.53kf.com", "+.admin5.com", "+.aliapp.org", "+.alimama.com",
    "+.alipaylog.com", "+.anquan.org", "+.baidustatic.com", "+.baifendian.com", "+.bambulab.com",
    "+.bytedapm.com", "+.byteglb.com", "+.bytevcloudapi.com", "+.bytexopen.com", "+.cnzz.com", "+.cuniq.com",
    "+.dewu-inc.com", "+.dewu-inner.com", "+.dewu-inner.net", "+.dewu.co", "+.dewuhd.com", "+.dewuhui.com",
    "+.dewuyouhui.com", "+.duapp.com", "+.duapps.com", "+.duomai.com", "+.duote.com", "+.getfeishu.com",
    "+.jpush.io", "+.jpushoa.com", "+.lufax.com", "+.manhuatai.com", "+.meiqia.com", "+.miaozhen.com",
    "+.mmstat.com", "+.mob.com", "+.moegirl.org", "+.ntalker.com", "+.oppocoloros.com",
    "+.pangolin-dsp-toutiao-b.com", "+.pangolin-dsp-toutiao.com", "+.panplayable-toutiao-b.com",
    "+.panplayable-toutiao.com", "+.poizon-inner.com", "+.poizon-inner.net", "+.poizon-support.com",
    "+.snssdk.com", "+.talkingdata.com", "+.talkinggame.com", "+.tanx.com", "+.tapimg.net",
    "+.tendcloud.com", "+.tingyun.com", "+.toutiaopage.com", "+.ttwebview.com", "+.umtrack.com",
    "+.volcenginapi.com", "+.volctrack.com", "+.weixing.com", "+.whalecloud.com", "+.zhanzhang.net",
    "+.365dmp.com", "+.51zmt.top", "+.9xu.com", "+.adxvip.com", "+.biddingx.com", "+.bobo.com", "+.dopa.com",
    "+.dw2.co", "+.fugetech.com", "+.gtags.net", "+.hao222.com", "+.hiido.com", "+.imacos.top", "+.jmlk.co",
    "+.laomaotao.net", "+.linkvans.com", "+.oadz.com", "+.oneapm.com", "+.poizon.net", "+.pushcfg.com",
    "+.rtbasia.com", "+.rumt-zh.com", "+.shizhuang-inc.net", "+.trustutn.org", "+.uc123.com", "+.uyunad.com",
    "+.videojj.com", "+.webterren.com", "+.wrating.com", "+.wumii.com", "+.yiqifa.com", "+.yunshipei.com",
    "+.zhiziyun.com", "+.172.com", "+.2345.cc", "+.88cha.com", "+.ai-indeed.com", "+.airchinalimited.com",
    "+.alihive.com", "+.appmiaoda.com", "+.arknights.com", "+.baozoumanhua.com", "+.bayescom.com",
    "+.csjplatform.com", "+.develenv.com", "+.du8.ltd", "+.dui88.com", "+.easyliao.com",
    "+.easytomessage.com", "+.echooai.com", "+.eufycn.com", "+.favonis.cloud", "+.favonis.com",
    "+.favonis.space", "+.fazhipro.com", "+.gdpass.com", "+.gmanhua.com", "+.hnol.net", "+.httpdns.pro",
    "+.jingxiaoling.com", "+.letsign.com", "+.luyong.com", "+.mappcloud.com", "+.nia-teams.com",
    "+.octavedge.com", "+.openinstall.io", "+.qifu.com", "+.qifu.tech", "+.ro.com", "+.saasfz.com",
    "+.senseavatar.com", "+.shenzhenmc.com", "+.shuwen.com", "+.stzy.com", "+.tabbit.com", "+.tacool.com",
    "+.tencentmiying.com", "+.tenpayglobal.com", "+.tidesight.com", "+.to8to.com", "+.upsort.com",
    "+.vemarsweb.com", "+.xhsrcdn.com", "+.ydshengxue.com", "+.youkuhonor.com", "+.yqbmall.com",
    "+.yundouxueyuan.com", "end-api.shallow.ink", "end.shallow.ink"
  ]);
  domains("CN_ExcludeTLD", [
    "+.ms", "+.wang", "+.full"
  ]);
  // 服务专用补充。上级域属于 CDN、对象存储或身份平台时优先精确匹配。
  domains("AppleTV_Supplement", [
    "sps-media.apple.com", "sps-media-anon.itunes.apple.com",
    "play-edge-anon.itunes.apple.com", "play-anon.itunes.apple.com",
    "tv.g.apple.com", "ocvideo.apple.com", "hls-svod.itunes.apple.com", "hls-amt-ve.itunes.g.aaplimg.com",
    "hls-svod-ve.itunes.g.aaplimg.com", "linear.tv.apple.com.edgesuite.net",
    "uts-api.itunes.apple.com.edgesuite.net", "tv-cdn.itunes-apple.com.akadns.net",
    "tv-cdn-row.itunes-apple.com.akadns.net", "linear.tv-apple.com.akadns.net",
    "uts-api-cdn.itunes-apple.com.akadns.net"
  ]);
  pieces("Zoom_Supplement", "domain", [
    "+.zoomapp.cloud", "+.zoomstatus.com", "+.zoomconnector.com"
  ], [
    "+.zoomgov.com"
  ]);
  domains("Aqara_Supplement", [
    "+.aqara.com", "+.aqara.cn", "aiot-rpc.ankasa.cn"
  ]);
  // Mac 上的 PCC 中继按后缀匹配，授权主机保留精确匹配。
  var appleAIHosts = ["+.smoot.apple.com", "guzzoni.apple.com"];
  if (appleOnMac) {
    appleAIHosts.push(
      "api-siri-prod.apple.com", "+.siri.apple.com",
      "guzzoni-apple-com.v.aaplimg.com",
      "apple-carry-relay.cloudflare.com", "apple-relay.akamaized.net",
      "mask-api.fe2.apple-dns.net", "ropes.apple.com",
      "inference.issuer.apple.com", "waitlist.issuer.apple.com",
      "compute.issuer.apple.com", "premium-inference.issuer.apple.com",
      "+.apple-relay.apple.com", "+.apple-relay.cloudflare.com",
      "+.apple-relay.fastly-edge.com", "+.apple-relay.mask.apple-dns.net", "+.cp4.cloudflare.com"
    );
    // News 专用域名按后缀匹配。共享网关只匹配下列两个完整主机名。
    domains("AppleNews_Domain", [
      "+.news-edge.apple.com", "+.news-todayconfig-edge.apple.com",
      "+.news-client.apple.com", "+.news-client-search.apple.com",
      "+.news-events.apple.com", "+.news-sports-events.apple.com",
      "+.news-assets.apple.com", "+.news.apple.com",
      "+.apple.news",
      "gateway.icloud.com", "gateway.fe2.apple-dns.net"
    ]);
  }
  pieces("AppleAI_Supplement", "domain", appleAIHosts, ["cp4.cloudflare.com"]);
  pieces("OneDrive_Supplement", "domain", [], [
    "+.1drv.ms", "+.onedrive.co", "+.onedrive.co.uk", "+.onedrive.eu", "+.onedrive.net", "+.onedrive.org"
  ]);
  pieces("Disney_Streaming", "domain", [
    "+.disneyplus.com", "+.disney-plus.net", "+.disneyplus.bn5x.net", "+.disneystreaming.com",
    "+.streamingdisney.net", "+.disneysubscription.com", "+.disneyaccount.com", "+.my.disney.com",
    "+.registerdisney.go.com", "+.dssott.com", "+.dssedge.com", "+.dlp-media.com", "+.bamgrid.com",
    "+.bamtech.net", "+.dilcdn.com", "+.huluim.com", "+.hulustream.com", "+.huluplus.com", "+.huluapp.com",
    "+.hulunetwork.com", "+.hulusports.com", "+.registerhulu.com", "+.payhulu.com", "+.myhulu.com",
    "+.watchespn.com", "+.espncdn.com", "disneyplus.com.ssl.sc.omtrdc.net", "cws-hulu.conviva.com"
  ], [
    "+.hotstar.com", "+.hotstar-cdn.net", "+.hotstar-labs.com", "+.hotstarext.com",
    "hsprepack.akamaized.net"
  ]);
  domains("FOX_Nonmedia", [
    "+.foxbet.com", "+.foxcareers.com", "+.foxcincy.jobs", "+.foxaffiliateportal.com",
    "+.fox-corporation.com", "+.foxcorporation.com", "+.foxnewsaffiliates.com", "+.foxnewsb2b.com"
  ]);
  pieces("GlobalAI_Supplement", "domain", [
    "lovable.app", "installs.lovable.app", "lovableproject.com", "cloud.zed.dev"
  ], [
    "+.bolt.new", "+.lovable.dev", "+.suno.ai", "+.suno.com", "+.v0.app", "+.v0.dev"
  ]);
  domains("Microsoft_Shared", [
    "login.live.com", "logincdn.msauth.net", "login.microsoftonline.com", "+.events.data.microsoft.com",
    "+.ecs.office.com"
  ]);
  pieces("Xbox_Supplement", "domain", [
    "+.msgamestudios.com", "xbox.ipv6.microsoft.com"
  ], [
    "+.xboxab.net", "+.xboxservice.com"
  ]);
  domains("PlayStation_Supplement", [
    "+.gaikai.com", "+.scea.com"
  ]);
  pieces("Nintendo_Supplement", "domain", [], [
    "+.nintendo.com.au", "+.nintendo.jp", "+.nintendowifi.net"
  ]);
  pieces("Netflix_Supplement", "domain", [], [
    "h-netflix.online-metrix.net", "+.netflix.com.au", "+.netflixstudios.com"
  ]);
  pieces("HBO_Supplement", "domain", [], [
    "bcbolthboa-a.akamaihd.net", "hboasialive.akamaized.net", "hbogoprod-vod.akamaized.net"
  ]);
  pieces("FOX_Supplement", "domain", [
    "+.foxone.com"
  ], [
    "cdn-fox-networks-group-green.akamaized.net", "foxsports01-i.akamaihd.net", "foxsports02-i.akamaihd.net",
    "foxsports03-i.akamaihd.net", "staticasiafox.akamaized.net"
  ]);
  domains("Adult_Supplement", [
    "+.hanime.tv", "+.hanime1.me", "+.hanime1.com", "+.hanimeone.me", "+.hembed.com", "+.kbnmnl.com",
    "+.surrit.com"
  ]);
  // Twitch 推流目录 https://ingest.twitch.tv/ingests （2026-12-20）。
  // 与其他 Amazon IVS 用户共享后缀。只收录目录内完整主机，目录变化时按主机复核。
  domains("Twitch_Supplement", [
    "+.twitch-shadow.net", "+.twitchcdn-shadow.net",
    "ingest.global-contribute.live-video.net",
    "apn10.contribute.live-video.net",
    "apn20.contribute.live-video.net",
    "aps10.contribute.live-video.net",
    "aps20.contribute.live-video.net",
    "aps30.contribute.live-video.net",
    "euc10.contribute.live-video.net",
    "eun10.contribute.live-video.net",
    "euw10.contribute.live-video.net",
    "euw30.contribute.live-video.net",
    "sae10.contribute.live-video.net",
    "use10.contribute.live-video.net",
    "use20.contribute.live-video.net",
    "usw20.contribute.live-video.net"
  ]);
  pieces("Spotify_Supplement", "domain", [
    "spotify.app.link", "+.spotify.dev"
  ], [
    "+.spotifynewsroom.jp", "+.spotilocal.com"
  ]);
  pieces("Meta_Supplement", "domain", [
    "+.meta.com", "+.fbpigeon.com"
  ], [
    "+.instagr.am"
  ]);
  domains("OpenAI_Shared", [
    "js.stripe.com", "challenges.cloudflare.com", "cdn.workos.com", "forwarder.workos.com",
    "frontend-apps-multi-region.workos.com", "images.workoscdn.com", "setup.workos.com", "workos.imgix.net",
    "humb.apple.com", "+.ct.sendgrid.net", "+.intercom.io", "+.intercomcdn.com",
    "rum.browser-intake-datadoghq.com", "browser-intake-datadoghq.com", "+.host.livekit.cloud",
    "+.turn.livekit.cloud"
  ]);
  domains("Claude_Shared", [
    "challenges.cloudflare.com", "+.hcaptcha.com", "http-intake.logs.us5.datadoghq.com",
    "browser-intake-us5-datadoghq.com"
  ]);
  domains("Copilot_Domain", [
    "+.copilot.microsoft.com", "+.copilot.cloud.microsoft", "+.copilot.com", "+.copilot-stg.com",
    "sydney.bing.com", "+.designer.microsoft.com", "+.designerapp.osi.office.net",
    "+.designerapp.officeapps.live.com", "+.m365copilotapp.svc.cloud.microsoft"
  ]);
  pieces("GitHubCopilot_Supplement", "domain", [
    "copilot.github.com"
  ], [
    "origin-tracker.githubusercontent.com", "copilot-reports.github.com",
    "production-copilot-host.webpubsub.azure.com"
  ]);
  domains("Adobe_Supplement", [
    "+.adobe-identity.com", "+.adobe-services.com", "+.adobecces.com", "+.adobegenuine.com",
    "+.adobesunbreak.com", "+.adobesensei.io", "+.adobe.net", "adobe-api.arkoselabs.com",
    "adobe-verify.arkoselabs.com", "cc-ext-prod-pkgs.s3.amazonaws.com",
    "adobe-oobe-prod-data-store-ue1.s3.amazonaws.com", "adobesparkpost.app.link", "+.frame.io",
    "+.frameusercontent.com", "+.f.io", "+.adbephotos.com", "+.astockcdn.net", "+.myportfolio.com",
    "+.prosite.com", "aep-cs-blobstore-prod-va6-data.s3.amazonaws.com",
    "fotolia-prod-3dobjects.s3.amazonaws.com", "fotolia-prod-audios-originals.s3.amazonaws.com",
    "fotolia-prod-templates.s3.amazonaws.com", "fotolia-prod-vectors.s3.eu-west-1.amazonaws.com",
    "fotolia-prod-videos-0.s3.eu-west-1.amazonaws.com",
    "frameio-application-production.s3-accelerate.amazonaws.com",
    "frameio-assets-production-euc1.s3-accelerate.amazonaws.com",
    "frameio-assets-production.s3-accelerate.amazonaws.com", "frameio-assets.s3.amazonaws.com",
    "frameio-ephemeral-exports-production-euc1.s3-accelerate.amazonaws.com",
    "frameio-ephemeral-exports-production.s3-accelerate.amazonaws.com",
    "frameio-uploads-production-euc1.s3-accelerate.amazonaws.com",
    "frameio-uploads-production.s3-accelerate.amazonaws.com", "oz-prod-asset-aux.s3.us-west-2.amazonaws.com",
    "oz-prod-cr-params.s3.us-west-2.amazonaws.com", "oz-prod-masters.s3.us-west-2.amazonaws.com",
    "oz-prod-proxies-video-1080p-bt709.s3.us-west-2.amazonaws.com",
    "oz-prod-proxies-video-1080p.s3.us-west-2.amazonaws.com",
    "oz-prod-proxies-video-1080p709.s3.us-west-2.amazonaws.com",
    "oz-prod-proxies-video-360p.s3.us-west-2.amazonaws.com",
    "oz-prod-proxies-video-fullsize.s3.us-west-2.amazonaws.com", "oz-prod-proxies.s3.us-west-2.amazonaws.com",
    "oz-prod-versions.s3.us-west-2.amazonaws.com", "phonos-recordings-production.s3-accelerate.amazonaws.com",
    "phonos-recordings-production.s3.amazonaws.com", "pre-signed-firefly-prod.s3-accelerate.amazonaws.com",
    "pre-signed-firefly-prod.s3.amazonaws.com", "revel-prod-us-west-2.s3.us-west-2.amazonaws.com",
    "sharedcloud-production-us-east-1-data-asset.s3.amazonaws.com",
    "sharedcloud-production-us-east-1-data-temp.s3.amazonaws.com",
    "stock-apex-images-prod-ew1.s3.eu-west-1.amazonaws.com",
    "stock-vip-processed-prod-irl1.s3.eu-west-1.amazonaws.com",
    "tron-prod-customized-user-packages.s3.amazonaws.com"
  ]);
  pieces("Edge_Supplement", "domain", [
    "+.edge.microsoft.com", "config.edge.skype.com", "edgepasskeysenclave.microsoft.com", "+.bingviz.com",
    "msedge.b.dl.delivery.mp.microsoft.com", "msedge.b.tlu.dl.delivery.mp.microsoft.com",
    "msedge.f.dl.delivery.mp.microsoft.com", "msedge.f.tlu.dl.delivery.mp.microsoft.com",
    "msedge.sb.dl.delivery.mp.microsoft.com", "msedge.sb.tlu.dl.delivery.mp.microsoft.com",
    "msedge.sf.dl.delivery.mp.microsoft.com", "msedge.sf.tlu.dl.delivery.mp.microsoft.com",
    "msedgeextensions.b.dl.delivery.mp.microsoft.com", "msedgeextensions.b.tlu.dl.delivery.mp.microsoft.com",
    "msedgeextensions.f.dl.delivery.mp.microsoft.com", "msedgeextensions.f.tlu.dl.delivery.mp.microsoft.com",
    "msedgeextensions.sb.dl.delivery.mp.microsoft.com",
    "msedgeextensions.sb.tlu.dl.delivery.mp.microsoft.com",
    "msedgeextensions.sf.dl.delivery.mp.microsoft.com",
    "msedgeextensions.sf.tlu.dl.delivery.mp.microsoft.com"
  ], [
    "edge.activity.windows.com", "iecvlist.microsoft.com", "msedge.api.cdp.microsoft.com"
  ]);
  // Drive 只匹配专用域名。共享的 googleusercontent.com 和 www.googleapis.com 仍交给后续规则。
  domains("GoogleDrive_Domain", [
    "drive.googleapis.com", "drive.usercontent.google.com", "drive.googleusercontent.com",
    "drive-thirdparty.googleusercontent.com", "drive-data-export.usercontent.google.com",
    "sheets.google.com", "slides.google.com",
    "+.docs.google.com", "+.drive.google.com", "+.googledrive.com"
  ]);
  pieces("Apple_Domain", "domain", [
    "+.apple", "+.apple.com", "+.icloud.com", "+.me.com", "+.mac.com", "+.icloud-content.com",
    "+.apple-cloudkit.com", "+.apple-dns.net", "+.apple-livephotoskit.com", "+.apple-mapkit.com",
    "+.itunes.com", "+.aaplimg.com", "+.cdn-apple.com", "+.mzstatic.com", "+.appstore.com", "+.appsto.re",
    "+.apple.news", "+.apzones.com", "+.organicfruitapps.com", "+.appleschoolcontent.com",
    "+.axm-usercontent-apple.com", "+.shazam.com", "+.applepay.com", "+.apple.com.akadns.net",
    "+.push-apple.com.akadns.net", "+.origin-apple.com.akadns.net", "+.itunes-apple.com.akadns.net",
    "+.apple-support.akadns.net", "+.ls-apple.com.akadns.net", "+.apple.com.edgekey.net",
    "+.apple.com.edgekey.net.globalredir.akadns.net", "+.apple.com.edgesuite.net",
    "+.cdn-apple.com.akadns.net", "p-events-delivery.akamaized.net",
    "notary-submissions-prod.s3-accelerate.amazonaws.com",
    "notary-submissions-prod.s3.us-west-2.amazonaws.com", "+.icloud.com.akadns.net",
    "+.icloud.com.edgekey.net", "+.courier-push-apple.com.akadns.net"
  ], [
    "+.apple.co", "+.applemusic.com.au", "+.apple.ae", "+.apple.at", "+.apple.be", "+.apple.bg",
    "+.apple.bs", "+.apple.ca", "+.apple.ch", "+.apple.cl", "+.apple.cm", "+.apple.co.cr", "+.apple.co.hu",
    "+.apple.co.jp", "+.apple.co.kr", "+.apple.co.mz", "+.apple.co.nz", "+.apple.co.th", "+.apple.co.uk",
    "+.apple.com.af", "+.apple.com.au", "+.apple.com.bo", "+.apple.com.br", "+.apple.com.co",
    "+.apple.com.de", "+.apple.com.do", "+.apple.com.gr", "+.apple.com.gy", "+.apple.com.jm",
    "+.apple.com.lk", "+.apple.com.mg", "+.apple.com.mx", "+.apple.com.my", "+.apple.com.pa",
    "+.apple.com.pe", "+.apple.com.pl", "+.apple.com.pr", "+.apple.com.pt", "+.apple.com.py",
    "+.apple.com.sg", "+.apple.com.sv", "+.apple.com.tr", "+.apple.com.tw", "+.apple.com.uy", "+.apple.cz",
    "+.apple.de", "+.apple.dk", "+.apple.ee", "+.apple.es", "+.apple.eu", "+.apple.fi", "+.apple.fr",
    "+.apple.hn", "+.apple.hr", "+.apple.hu", "+.apple.ie", "+.apple.in", "+.apple.is", "+.apple.it",
    "+.apple.jo", "+.apple.jp", "+.apple.kr", "+.apple.lk", "+.apple.lt", "+.apple.lv", "+.apple.me",
    "+.apple.my", "+.apple.net.gr", "+.apple.nl", "+.apple.no", "+.apple.pk", "+.apple.pl", "+.apple.pt",
    "+.apple.ro", "+.apple.rs", "+.apple.ru", "+.apple.sa", "+.apple.se", "+.apple.sg", "+.apple.si",
    "+.apple.sk", "+.apple.so", "+.apple.tt", "+.apple.uk", "+.apple.us", "+.icloud.ch", "+.icloud.de",
    "+.icloud.ee", "+.icloud.fi", "+.icloud.fr", "+.icloud.hu", "+.icloud.ie", "+.icloud.is", "+.icloud.jp",
    "+.icloud.lv", "+.icloud.om", "+.icloud.pt", "+.icloud.ro", "+.icloud.se", "+.icloud.si", "+.icloud.sk",
    "+.icloud.vn", "+.itunes.ca", "+.itunes.co", "+.itunes.co.th", "+.itunes.hk", "+.itunes.mx",
    "+.itunes.us"
  ]);
  domains("Microsoft_Supplement", [
    "+.lync.com", "+.microsoftonline-p.net", "+.onmicrosoft.com", "+.microsoftusercontent.com",
    "+.msauthimages.net", "+.phonefactor.net", "+.msftidentity.com", "+.azurerms.com", "+.acompli.net",
    "+.outlookmobile.com", "login.windows-ppe.net", "partnerservices.getmicrosoftkey.com",
    "+.yammerusercontent.com", "+.assets-yammer.com", "eus-www.sway-extensions.com",
    "wus-www.sway-extensions.com", "+.azure-apim.net", "+.powerapps.com", "+.cortana.ai",
    "+.microsoft.com.edgesuite.net"
  ]);
  pieces("Google_Supplement", "domain", [
    "+.abc.xyz", "+.androidtv.com", "+.capitalg.com", "+.chromeexperiments.com", "+.crbug.com",
    "+.creativelab5.com", "+.crrev.com", "+.deja.com", "+.digisfera.com", "+.digitalattackmap.com",
    "+.googlemashups.com", "+.googlescholar.com", "+.gv.com", "+.neverware.com", "+.redhotlabs.com",
    "+.teachparentstech.org", "+.verily.com", "+.waymo.com", "+.zynamics.com", "+.googlegroups.com"
  ], [
    "+.apps5.oingo.com", "+.avail.googleflights.net", "+.clickserve.cc-dt.com", "+.dartsearch-cn.net",
    "+.gongyichuangyi.net", "+.googleapis-cn.com", "+.googleapps-cn.com", "+.googleflights-cn.net",
    "+.gstatic-cn.com", "+.qiao-cn.com", "+.qpx.googleflights.net", "+.recaptcha-cn.net", "+.recaptcha.net"
  ]);
  // Apple 官方 17/8 及 APNs IPv6 段。Google 自有地址最多识别到平台，不能从 AS15169 推断 YouTube。
  networks("Apple_IP", [
    "17.0.0.0/8", "2620:149:a44::/48", "2403:300:a42::/48", "2403:300:a51::/48", "2a01:b740:a42::/48"
  ]);
  pieces("Google_IP", "ipcidr", [], [
    "173.194.0.0/16", "74.125.0.0/16", "172.110.32.0/21", "216.73.80.0/20", "2620:120:e000::/40"
  ]);
  // GeoSite 域名与 GeoIP 网段分目录缓存，避免同名文件（例如 facebook）相互覆盖。
  function addMrs(tag, isIP) {
    var folder = isIP ? "geoip/" : "geosite/";
    var filename = folder + tag + ".mrs";
    // geo-lite 的 private 与旧 LAN 表 18 段等价，标准版还会包括其他保留地址。
    var lite = isIP && tag === "private";
    var version = lite ? "geo-lite/" : "geo/";
    // 两份出现过直连拒绝的文件使用 GitHub 原地址。
    var viaProxy = !isIP && (tag === "wikimedia" || tag === "wise");
    var base = viaProxy ? "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/"
                        : "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/";
    ruleProviders[(isIP ? "GeoIPMRS-" : "GeoSiteMRS-") + tag] = {
      type:"http", behavior:isIP ? "ipcidr" : "domain", format:"mrs", interval:86400,
      proxy:viaProxy ? "Proxy" : "DIRECT", url:base + version + filename,
      path:"./ruleset/" + (lite ? "geo-lite/" : "") + filename
    };
  }
  // Telegram 官网是唯一在线来源。首次启动还没有缓存时使用这 14 个网段。
  var telegramNetworks = remote("Telegram-CIDR", null, "ipcidr", "text",
    "https://core.telegram.org/resources/cidr.txt", [
    "91.108.56.0/22", "91.108.4.0/22", "91.108.8.0/22", "91.108.16.0/22", "91.108.12.0/22",
    "149.154.160.0/20", "91.105.192.0/23", "91.108.20.0/22", "185.76.151.0/24", "2001:b28:f23d::/48",
    "2001:b28:f23f::/48", "2001:67c:4e8::/48", "2001:b28:f23c::/48", "2a0a:f280::/32"
  ]);
  // 保留六对有分歧判断的补充表。主文件经 Proxy，副本优先直连。
  var zoomAdditional = remote("Zoom-Extra", "Zoom_Supplement", "domain", "mrs",
    "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/Zoom_domain.mrs");
  var appleAIExtra = remote("AppleIntelligence-Extra", "AppleAI_Supplement", "domain", "text",
    "https://raw.githubusercontent.com/SynlenceLab/SynlenceRule/main/Rules/Clash/AppleIntelligence/AppleIntelligence_Domain.txt");
  var appleAIExtraCDN = remote("AppleIntelligence-Extra-CDN", "AppleAI_Supplement", "domain", "yaml",
    "https://cdn.jsdelivr.net/gh/SynlenceLab/SynlenceRule@main/Rules/Clash/AppleIntelligence/AppleIntelligence_Domain.yaml");
  var oneDriveExtra = remote("OneDrive_Supplement", "OneDrive_Supplement", "domain", "mrs",
    "https://cdn.jsdelivr.net/gh/Beginner-tl/Mihomo-rules@main/mihomo/domain/OneDrive.mrs");
  var hotstarMedia = remote("Hotstar-Media", "Disney_Streaming", "domain", "mrs",
    "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/hotstar.mrs");
  var updatedAI = remote("AI-Updated", "GlobalAI_Supplement", "domain", "mrs",
    "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/category-ai-!cn.mrs");
  var xboxExtra = remote("Xbox-Extra", "Xbox_Supplement", "domain", "mrs",
    "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/Xbox_domain.mrs");
  var nintendoExtra = remote("Nintendo_Supplement", "Nintendo_Supplement", "domain", "mrs",
    "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/Nintendo_domain.mrs");
  var netflixExtra = remote("Netflix_Supplement", "Netflix_Supplement", "domain", "text",
    "https://raw.githubusercontent.com/SynlenceLab/SynlenceRule/main/Rules/Clash/Netflix/Netflix_Domain.txt");
  var netflixExtraCDN = remote("Netflix_Supplement-CDN", "Netflix_Supplement", "domain", "yaml",
    "https://cdn.jsdelivr.net/gh/SynlenceLab/SynlenceRule@main/Rules/Clash/Netflix/Netflix_Domain.yaml");
  var hboExtra = remote("HBO_Supplement", "HBO_Supplement", "domain", "mrs",
    "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/HBO_GO_HKG_domain.mrs");
  var foxExtra = remote("FOX-Media", "FOX_Supplement", "domain", "text",
    "https://raw.githubusercontent.com/SynlenceLab/SynlenceRule/main/Rules/Clash/FOXPlus/FOXPlus_Domain.txt");
  var foxExtraCDN = remote("FOX-Media-CDN", "FOX_Supplement", "domain", "yaml",
    "https://cdn.jsdelivr.net/gh/SynlenceLab/SynlenceRule@main/Rules/Clash/FOXPlus/FOXPlus_Domain.yaml");
  var spotifyExtra = remote("Spotify-Extra", "Spotify_Supplement", "domain", "text",
    "https://raw.githubusercontent.com/SynlenceLab/SynlenceRule/main/Rules/Clash/Spotify/Spotify_Domain.txt");
  var spotifyExtraCDN = remote("Spotify-Extra-CDN", "Spotify_Supplement", "domain", "yaml",
    "https://cdn.jsdelivr.net/gh/SynlenceLab/SynlenceRule@main/Rules/Clash/Spotify/Spotify_Domain.yaml");
  var instagramExtra = remote("Instagram-Extra", "Meta_Supplement", "domain", "mrs",
    "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/Instagram_domain.mrs");
  var githubCopilotExtra = remote("GitHubCopilot-Extra", "GitHubCopilot_Supplement", "classical", "yaml",
    "https://raw.githubusercontent.com/PuthsenTaylor/Mihomo-RuleSets/main/Github/Copilot_Domain.yaml");
  var githubCopilotExtraCDN = remote("GitHubCopilot-Extra-CDN", "GitHubCopilot_Supplement", "classical", "yaml",
    "https://cdn.jsdelivr.net/gh/PuthsenTaylor/Mihomo-RuleSets@main/Github/Copilot_Domain.yaml");
  var edgeExtra = remote("Edge-Extra", "Edge_Supplement", "domain", "text",
    "https://raw.githubusercontent.com/SynlenceLab/SynlenceRule/main/Rules/Clash/MicrosoftEdge/MicrosoftEdge_Domain.txt");
  var edgeExtraCDN = remote("Edge-Extra-CDN", "Edge_Supplement", "domain", "yaml",
    "https://cdn.jsdelivr.net/gh/SynlenceLab/SynlenceRule@main/Rules/Clash/MicrosoftEdge/MicrosoftEdge_Domain.yaml");
  var appleRegional = remote("Apple-Regional", "Apple_Domain", "domain", "mrs",
    "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/apple.mrs");
  var googleRegional = remote("Google-Regional", "Google_Supplement", "domain", "mrs",
    "https://raw.githubusercontent.com/DustinWin/ruleset_geodata/mihomo-ruleset/google-cn.mrs");
  var googleNetworkExtra = remote("Google_IP", "Google_IP", "ipcidr", "mrs",
    "https://cdn.jsdelivr.net/gh/hutufeng/rule.Clash@mrs/Google-ip.mrs");
  // 每天同步 OpenAI 的 chatgpt-voice.json，使用转换好的 Mihomo 文本表。
  var voiceIPs = remote("OpenAI_Voice_IP", null, "classical", "text",
    "https://raw.githubusercontent.com/KevinChen222/rule-/main/chatgpt-voice/ChatGPTVoice.list");

  // 来源和使用范围分开。先判断域名集合，再检查服务边界，避免通用 CDN 或共享子域抢走其他业务。
  var cnServiceTags = "getui growingio qihoo360@ads category-food-cn tencent@ads bootcdn category-logistics-cn 58tongcheng staticfile chinamobile ku6 juejin kuwo bilibili skyworth ishumei dingtalk amap meitu@telemetry lagou xunlei citic kuaikan midea snodehome".split(" ");
  var cnSubsets = logic("OR", cnServiceTags.map(function (tag) { return "GEOSITE," + tag; }));
  var zoomServices = any("RULE-SET,Zoom_Supplement", zoomAdditional);
  var appleAI = any("RULE-SET,AppleAI_Supplement",
    all(guardedDomains(appleAIExtra, appleAIExtraCDN, "AppleAI_Supplement"), "DOMAIN-REGEX,^(cp[0-9]+\\.cloudflare\\.com|apple-relay\\.[a-z0-9.-]+)$"));
  var xboxServices = any("RULE-SET,Xbox_Supplement", xboxExtra);
  var disneyMedia = any("RULE-SET,Disney_Streaming", "GEOSITE,starplus",
    all("GEOSITE,hulu", "DOMAIN-REGEX,(^|\\.)hulu\\.[a-z][a-z][a-z]?$"),
    all(hotstarMedia, exclude("DOMAIN-REGEX,^.+\\.hsprepack\\.akamaized\\.net$")));
  var netflixMedia = all(guardedDomains(netflixExtra, netflixExtraCDN, "Netflix_Supplement"),
    "DOMAIN-REGEX,(^|\\.)[a-z0-9-]*(netflix|nflx)[a-z0-9-]*\\.(com\\.au|com|net|org|[a-z][a-z]|online-metrix\\.net)$");
  var hboMedia = all(hboExtra, "DOMAIN-REGEX,^[a-z0-9-]*hbo[a-z0-9-]*\\.(akamaihd|akamaized)\\.net$");
  var foxMedia = any("RULE-SET,FOX_Supplement",
    all(guardedDomains(foxExtra, foxExtraCDN, "FOX_Supplement"), "DOMAIN-REGEX,^[a-z0-9-]*fox[a-z0-9-]*\\.(akamaihd|akamaized)\\.net$"));
  var spotifyServices = any("RULE-SET,Spotify_Supplement",
    all(guardedDomains(spotifyExtra, spotifyExtraCDN, "Spotify_Supplement"), "DOMAIN-REGEX,(^|\\.)spoti[a-z0-9-]+\\.(com|net|org|[a-z][a-z])$"));
  var metaServices = any("RULE-SET,Meta_Supplement",
    all(instagramExtra, "DOMAIN-REGEX,(^|\\.)(instagr|[a-z0-9-]*instagram[a-z0-9-]*)\\.(com|net|org|[a-z][a-z])$"));
  // GitHub 的 Copilot 端点不应把通用的 GitHub、Azure 或其他公司的 Copilot 纳入。
  var copilotServices = any("RULE-SET,GitHubCopilot_Supplement",
    all("DOMAIN-REGEX,^([a-z0-9-]*copilot[a-z0-9-]*|origin-tracker)\\.(github\\.com|githubusercontent\\.com|webpubsub\\.azure\\.com)$",
      guardedDomains(githubCopilotExtra, githubCopilotExtraCDN, "GitHubCopilot_Supplement")));
  var sharedAI = any("RULE-SET,OpenAI_Shared", "RULE-SET,Claude_Shared",
    "DOMAIN-SUFFIX,lovable.app", "DOMAIN-SUFFIX,lovableproject.com");
  var globalAI = all(any("GEOSITE,category-ai-!cn", updatedAI), exclude(sharedAI));
  var edgeServices = any("RULE-SET,Edge_Supplement",
    all(guardedDomains(edgeExtra, edgeExtraCDN, "Edge_Supplement"), "DOMAIN-REGEX,^(edge|edge[a-z0-9-]+|iecvlist|msedge[a-z0-9-]*)(\\.[a-z0-9-]+)*\\.(microsoft|windows)\\.com$"));
  // 地区主站同时满足品牌、域名结构和在线归属。未通过前次归属核验的例外继续排除。
  // 国内排除与最终平台匹配复用同一条件。不能把整个 Apple 或整个 Google 中国区表提前。
  var appleServices = any("RULE-SET,Apple_Domain", "GEOSITE,apple-podcasts",
    all("GEOSITE,apple-music", "DOMAIN-REGEX,(^|\\.)(applemusic[a-z0-9-]*|musickit)\\.(com|net)$"),
    all(appleRegional, "DOMAIN-REGEX,(^|\\.)(apple|icloud|itunes|applemusic)\\.((co|com|net)\\.)?[a-z][a-z]$",
      exclude(any("DOMAIN-SUFFIX,cn", "DOMAIN-SUFFIX,apple.tw", "DOMAIN-SUFFIX,applemusic.co"))));
  var googleServices = any("RULE-SET,Google_Supplement", all(googleRegional,
    exclude(any("DOMAIN-SUFFIX,gtm.oasisfeng.com", "DOMAIN-SUFFIX,www.destinationurl.com", "DOMAIN-SUFFIX,www.pxcc.com"))));
  var preservePlatforms = exclude(any("RULE-SET,CN_ExcludeTLD", appleServices, "GEOSITE,google",
    googleServices, "GEOSITE,amazon", "RULE-SET,GeoSiteMRS-microsoft", "RULE-SET,Microsoft_Supplement"));
  // 通用国内域名和各应用补充标签共用平台排除条件。
  var mainlandSites = all(any("GEOSITE,cn", cnSubsets), preservePlatforms);
  var googleNetworks = googleNetworkExtra;
  // 语音单独限定在 UDP 3478，不能把 Azure 共享地址的 443 或其他端口当作 ChatGPT。
  var voiceMedia = all("NETWORK,UDP", "DST-PORT,3478", voiceIPs);

  // 直接读取 Zoom Meetings 和 Webinars 的 IPv4、IPv6 列表。
  [["ZoomMeetings-IPv4","ZoomMeetings.txt"],["ZoomMeetings-IPv6","ZoomMeetings-IPv6.txt"]].forEach(function (r) {
    ruleProviders[r[0]] = {
      type:"http", behavior:"ipcidr", format:"text", interval:86400, proxy:"DIRECT",
      url:"https://assets.zoom.us/docs/ipranges/" + r[1], path:"./ruleset/" + r[1]
    };
  });
  // 只给必须知道实际地址的应用返回 Real IP。DNS 的回答方式与最终出口分开设置。
  // 例如 hls-amt 和 hls-svod 可能共用地址，不能把整个 Apple 或 CDN 域名加入例外。
  var directDoh = [
    "https://223.5.5.5/dns-query#DIRECT",
    "https://223.6.6.6/dns-query#DIRECT"
  ];
  var globalDoh = [
    "https://dns.google/dns-query#Proxy",
    "https://cloudflare-dns.com/dns-query#Proxy"
  ];
  var appleTVDoh = ["https://cloudflare-dns.com/dns-query#Video-AppleTV"];
  var dnsPolicy = {
    "vod-ap-aoc.tv.apple.com": appleTVDoh.slice(),
    "vod-ap1-aoc.tv.apple.com": appleTVDoh.slice(),
    "geosite:private": ["system"],
    "rule-set:Lan_Supplement": ["system"],
    "rule-set:CN_ExcludeTLD": globalDoh.slice(),
    "geosite:cn": directDoh.slice(),
    "rule-set:China_Supplement": directDoh.slice()
  };
  dnsPolicy["geosite:" + cnServiceTags.join(",")] = directDoh.slice();
  var realIpRules = [
    "GEOSITE,private,real-ip",
    "RULE-SET,Lan_Supplement,real-ip"
  ];
  // 仅用于域名后缀。支持在下面的列表中增加本地 NAS 或内网专用后缀。
  function localSuffixes(names, resolvers) {
    names.forEach(function (name) {
      realIpRules.push("DOMAIN-SUFFIX," + name + ",real-ip");
      dnsPolicy["+." + name] = resolvers.slice();
    });
  }
  localSuffixes(["localhost", "local", "lan", "localdomain", "home.arpa", "internal"], ["system"]);
  // 登录门户和操作系统连通性检查要能看到当前网络的回答。
  localSuffixes(["msftconnecttest.com", "msftncsi.com"], ["system"]);
  realIpRules.push("DOMAIN,captive.apple.com,real-ip");
  dnsPolicy["captive.apple.com"] = ["system"];

  // 授时、NAT 探测及联机服务。仅覆盖这些用途的主机，普通游戏、下载和影音仍用 Fake IP。
  localSuffixes(["pool.ntp.org", "ntp.org.cn", "time.edu.cn"], directDoh);
  ["time.apple.com", "time.*.apple.com", "time.windows.com", "time1.cloud.tencent.com", "ntp.aliyun.com"].forEach(function (name) {
    dnsPolicy[name] = directDoh.slice();
  });
  realIpRules.push(
    "DOMAIN-REGEX,^(time|ntp)[0-9]*\\.[^.]+\\..+$,real-ip",
    "DOMAIN-REGEX,(^|\\.)(stun|stuns|turn|turns|teredo)[0-9]*\\.[^.]+\\..+$,real-ip",
    "DOMAIN-SUFFIX,srv.nintendo.net,real-ip",
    "DOMAIN-SUFFIX,stun.playstation.net,real-ip",
    "DOMAIN,xbox.ipv6.microsoft.com,real-ip",
    "MATCH,fake-ip"
  );

  // Verge 管理顶层 IPv6 和 TUN 开关。仅本机监听，避免把本机虚拟地址发给其他设备。
  var desktopDns = {
    "enable": true,
    "listen": "127.0.0.1:53",
    "ipv6": source.ipv6 !== false,
    "cache-algorithm": "arc",
    "prefer-h3": false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter-mode": "rule",
    "fake-ip-filter": realIpRules,
    "use-hosts": true,
    "use-system-hosts": true,
    // 各解析器显式指定出口，避免 DNS 查询再次进入普通分流。节点 DNS 由后面的订阅逻辑处理。
    "respect-rules": false,
    "default-nameserver": directDoh.slice(),
    "direct-nameserver": directDoh.slice(),
    "direct-nameserver-follow-policy": true,
    "nameserver": globalDoh.slice(),
    "fallback": [],
    "nameserver-policy": dnsPolicy
  };
  if (desktopDns.ipv6) desktopDns["fake-ip-range6"] = "fdfe:dcba:9876::1/64";

  // 两类测速站与通用平台域名重叠。主机名也用于首次无缓存时的快照。
  var h2TestHosts = ["de-lg.h2.nexus", "pl-lg.h2.nexus"];
  var nasTestHosts = ["hoyalclub.synology.me", "wrlcc.synology.me"];
  // SukkaW 官方发布的 Mihomo domain/text 清单，按原有 HTTP 周期分别更新。
  // 以下少量备用条目仅用于首次下载失败且没有缓存的情形。更新成功后由整份远端表替代。
  var sukkaSpeedtest = remote("Sukka-Speedtest", null, "domain", "text",
    "https://ruleset.skk.moe/Clash/domainset/speedtest.txt",
    (
      "speedtest.0dayhost.com +.speedtest.pni.tw +.speed.misaka.one +.speedtest.i3d.net " +
      "speedtest.ams.t-mobile.nl speedtest.lax.hivelocity.net speedtest.nyc.elcro.digital " +
      "speedtest.singapore.globalxtreme.net"
    ).split(" ").concat(h2TestHosts, nasTestHosts));
  var sukkaDownload = remote("Sukka-Download", null, "domain", "text",
    "https://ruleset.skk.moe/Clash/domainset/download.txt",
    (
      "+.allawnofs.com +.archive.ubuntu.com +.cloudflare.docker.com +.crates.io +.deb.debian.org " +
      "+.debian.map.fastlydns.net +.getcomposer.org +.jitpack.io +.k8s.io +.mvnrepository.com +.packagist.org " +
      "+.pypi.org +.pythonhosted.org +.releases.hashicorp.com +.repo.anaconda.com +.yarnpkg.com " +
      "binaries.prisma.sh cdn.cocoapods.org cpan.metacpan.org deb.nodesource.com dl-cdn.alpinelinux.org " +
      "download.opensuse.org formulae.brew.sh index.rubygems.org mirrors.fedoraproject.org packagecloud.io " +
      "plugins-artifacts.gradle.org ppa.launchpad.net registry.bower.io registry.terraform.io " +
      "repo.maven.apache.org repo1.maven.org rubygems.org security.debian.org security.ubuntu.com " +
      "static.rust-lang.org dl.wechat.com"
    ).split(" "));

  // 专用测速入口优先于平台分类。四个站点仍须在当前 Sukka 表中，更新移除后自动让回原组。
  // Apple 的 networkQuality 使用独立主机。Synology 短地址仅将 TCP 8080 归入测速组。
  var h2TestName = exactHosts(h2TestHosts);
  var nasTestName = exactHosts(nasTestHosts);
  var dedicatedSpeedtest = any(
    all("GEOSITE,category-speedtest", exclude(any(h2TestName, nasTestName))),
    "DOMAIN,mensura.cdn-apple.com",
    all(any(h2TestName, all(nasTestName, "NETWORK,TCP", "DST-PORT,8080")), sukkaSpeedtest)
  );

  // 共享认证、支付与托管的原有例外同时用于国内分类和最终匹配，避免放过未被接管的域名。
  var allowSupplement = exclude(any("RULE-SET,OpenAI_Shared", "RULE-SET,Claude_Shared",
    "RULE-SET,FOX_Nonmedia", "DOMAIN-SUFFIX,lovable.app", "DOMAIN-SUFFIX,lovableproject.com"));
  var speedtestRule = all(sukkaSpeedtest, allowSupplement) + ",Speedtest";
  var downloadRule = all(sukkaDownload, allowSupplement) + ",Download";
  var ordinaryTraffic = exclude(all(any(sukkaSpeedtest, sukkaDownload), allowSupplement));

  // 保留国内分类与通用进程的原有先后关系，测速和下载仍按原有条件豁免。
  var chinaTerms = any("GEOSITE,tld-cn", "RULE-SET,China_Supplement", "GEOSITE,amazon@cn");
  var domesticMatch = all(ordinaryTraffic, any(chinaTerms, mainlandSites));

  // macOS 和 Windows 只匹配专属程序名。此列表也用于平台域名为应用进程让行的判断。
  var processRules = [
    any("PROCESS-NAME,TV", "PROCESS-NAME,AppleTV.exe") + ",Video-AppleTV",
    any("PROCESS-NAME,OneDrive", "PROCESS-NAME,OneDriveUpdater",
      "PROCESS-NAME,OneDrive.exe", "PROCESS-NAME,OneDriveStandaloneUpdater.exe") + ",Drive-OneDrive",
    any("PROCESS-NAME,Spotify", "PROCESS-NAME,Spotify.exe") + ",Audio-Spotify",
    "PROCESS-NAME,WhatsApp,Social-WhatsApp",
    "PROCESS-NAME,WhatsApp.exe,Social-WhatsApp",
    "PROCESS-NAME,Telegram,Social-Telegram",
    "PROCESS-NAME,Telegram.exe,Social-Telegram",
    any("PROCESS-NAME,Google Drive", "PROCESS-NAME,GoogleDriveFS") + ",Apps-Google",
    "PROCESS-NAME,GoogleDriveFS.exe,Apps-Google"
  ];

  // 两次 Amazon 平台匹配共用相同的域名范围。
  var googleDomains = any("GEOSITE,google", googleServices);
  var amazonExtraDomains = any("DOMAIN-SUFFIX,awscloud.com", "DOMAIN-SUFFIX,live-video.net");
  var amazonDomains = any("GEOSITE,amazon", amazonExtraDomains);
  var microsoftDomains = any("RULE-SET,GeoSiteMRS-microsoft", "RULE-SET,Microsoft_Supplement");

  // 原本会被国内分类接管的请求直接交给对应平台。其他请求保留进程及 Apple 的原优先级。
  var knownProcess = logic("OR", processRules.map(function (rule) {
    return rule.slice(0, rule.lastIndexOf(","));
  }));
  // mainlandSites 已排除 Google 和 Microsoft。Amazon 额外两个后缀仍需完整的国内判断。
  var platformDomesticMatch = all(ordinaryTraffic, chinaTerms);
  var afterDomestic = exclude(any(appleServices, knownProcess));
  var googleFirst = any(platformDomesticMatch, exclude(knownProcess));
  var amazonFirst = any(domesticMatch, afterDomestic);
  var microsoftFirst = any(platformDomesticMatch, afterDomestic);

  // 私有地址表尚未下载时，局域网、链路本地、IPv6 回环和共享地址仍能直连。
  var coreLanRanges = [
    "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16",
    "fc00::/7", "fe80::/10", "::1/128", "100.64.0.0/10"
  ];
  function lanAddresses(early) {
    // 第一次只看已知地址。末尾允许对尚未分类的域名解析后再检查。
    var suffix = early ? ",no-resolve" : "";
    var terms = coreLanRanges.map(function (cidr) { return "IP-CIDR," + cidr + suffix; });
    terms.push("RULE-SET,GeoIPMRS-private" + suffix);
    return logic("OR", terms);
  }

  var desktopOverride = {
    "keep-alive-interval":60,
    "find-process-mode":"strict",
    "tcp-concurrent":true,
    "geodata-mode":false,
    "geo-auto-update":true,
    "geo-update-interval":24,
    "geox-url":{"geoip":"https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat","geosite":"https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat","mmdb":"https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb","asn":"https://github.com/xishang0128/geoip/releases/download/latest/GeoLite2-ASN.mmdb"},
    "profile":{"store-selected":true,"store-fake-ip":true},
    // 已知私网地址和 APNs 不嗅探。只用可见的 TLS / QUIC 主机名分类，保留客户端原始目标地址。
    // 某些入口共用 Apple IP。整站跳过会让字幕、普通视频、Siri 都落入 Apple 网络兜底。
    "sniffer":{
      "enable":true, "override-destination":false,
      "sniff":{
        "HTTP":{"ports":[80,8080,8081,8880],"override-destination":true},
        "TLS":{"ports":[443,8443]}, "QUIC":{"ports":[443,8443]}
      },
      // 保留 APNs 和 iCloud 专用代理的排除项。允许识别其余 iCloud 主机和 wechat.com 下的可见主机名。
      "skip-domain":["dlg.io.mi.com","+.push.apple.com","mask.icloud.com","mask-h2.icloud.com","+.qpic.cn",
        "+.qq.com","+.wechatapp.com","+.vivox.com","+.oray.com","+.sunlogin.net"],
      "skip-dst-address":[
        "0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12",
        "192.168.0.0/16", "224.0.0.0/3", "::/127", "fc00::/7", "fe80::/10", "ff00::/8"
      ]
    },
    "ntp":{"enable":true,"write-to-system":false,"server":"time.apple.com","port":123},
    "hosts":{"+.clash.dev":"127.0.0.1","+.stash.dev":"127.0.0.1"},
    "dns":desktopDns,
    "listeners":[{"name":"Apple TV 字幕直连出口","type":"mixed","listen":"127.0.0.1","port":18767,"proxy":"DIRECT"}],
    "proxy-providers":{"AppleTV 字幕桥接节点":{"type":"inline","payload":[{"name":"Apple TV 字幕桥接","type":"http","server":"127.0.0.1","port":18768,"udp":false}],"health-check":{"enable":false}}},
    "proxy-groups":groups,
    "rule-providers":ruleProviders,
    // 六条固定规则始终排在用户标记前。UDP 拦截只针对两个需要字幕桥接的主机。
    "rules":[
      "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
      "AND,((NETWORK,UDP),(DST-PORT,443),(DOMAIN,uts-api.itunes.apple.com)),REJECT",
      "AND,((NETWORK,UDP),(DST-PORT,443),(DOMAIN,hls-amt.itunes.apple.com)),REJECT",
      "DOMAIN,uts-api.itunes.apple.com,Apple TV 双语字幕",
      "DOMAIN,hls-amt.itunes.apple.com,Apple TV 双语字幕",
      "IP-CIDR,10.103.30.33/32,DIRECT,no-resolve",

      // 已知局域网地址优先，域名不因这里的地址判断而提前解析。
      "GEOSITE,private,DIRECT",
      "RULE-SET,Lan_Supplement,DIRECT",
      lanAddresses(true) + ",DIRECT",
      "AND,((NETWORK,UDP),(DST-PORT,123)),DIRECT",
      "OR,((DOMAIN,captive.apple.com),(DOMAIN-SUFFIX,msftconnecttest.com),(DOMAIN-SUFFIX,msftncsi.com)),DIRECT",
      "RULE-SET,Tracker_Domain,REJECT-DROP",
      "DOMAIN,dyp2p-ali.douyucdn.cn,REJECT",
      "DOMAIN,dyp2p-hw.douyucdn.cn,REJECT",
      "DOMAIN,p2pchunk-hw.douyucdn.cn,REJECT",
      "DOMAIN,p2pchunk-table.douyucdn.cn,REJECT",
      "DOMAIN,p2pchunk-ws.douyucdn.cn,REJECT",
      "DOMAIN,p2plive-ali.douyucdn.cn,REJECT",
      "DOMAIN,p2plive-ws.douyucdn.cn,REJECT",
      "RULE-SET,ChinaDNS_Domain,DIRECT",
      "RULE-SET,GlobalDNS_Domain,Proxy",

      // 字幕的两个精确入口已在上方。App Store 等也使用 itunes.g.aaplimg.com，不按整个后缀判为视频。
      "RULE-SET,GeoSiteMRS-apple-tvplus,Video-AppleTV",
      "RULE-SET,AppleTV_Supplement,Video-AppleTV",
    ].concat(appleOnMac ? [
      // Mac 的地理服务和私密代理按 MacOverseas 的后缀清单分流。
      "DOMAIN-SUFFIX,ls.apple.com,AI-AppleAI",
      "DOMAIN-SUFFIX,mask.icloud.com,AI-AppleAI",
      "DOMAIN-SUFFIX,mask-h2.icloud.com,AI-AppleAI",
      "DOMAIN-SUFFIX,mask-api.icloud.com,AI-AppleAI",
      "DOMAIN-SUFFIX,mask-api.fe.apple-dns.net,AI-AppleAI",
      "DOMAIN-SUFFIX,mask.apple-dns.net,AI-AppleAI",
      "DOMAIN-SUFFIX,mask-t.apple-dns.net,AI-AppleAI",
    ] : ["DOMAIN,gspe1-ssl.ls.apple.com,Apps-Apple"], [
      "RULE-SET,GeoSiteMRS-apple-intelligence,AI-AppleAI",
      appleAI + ",AI-AppleAI",
      "DOMAIN,api.smoot.apple.cn,AI-AppleAI",
    ], appleOnMac ? [
      // Siri 与 Apple 智能后台进程优先于通用 Apple 域名和 IP 规则。
      "PROCESS-NAME,assistantd,AI-AppleAI",
      "PROCESS-NAME,Siri,AI-AppleAI",
      "PROCESS-NAME,SiriPreferenceExtension,AI-AppleAI",
      "PROCESS-NAME,BlackPowderInferenceExtension,AI-AppleAI",
      "PROCESS-NAME,generativeexperiencesd,AI-AppleAI",
      "PROCESS-NAME,modelmanagerd,AI-AppleAI",
      "RULE-SET,AppleNews_Domain,News-Apple"
    ] : [], [
      "RULE-SET,GeoSiteMRS-zoom,Meeting-Zoom",
      zoomServices + ",Meeting-Zoom",
      // fast.com 的页面归测速。普通视频与 FAST 测速都可能使用 Netflix OCA，媒体请求统一归 Netflix。
      dedicatedSpeedtest + ",Speedtest",
      "RULE-SET,GeoSiteMRS-synology,NAS-Synology",
      "RULE-SET,Aqara_Supplement,Home-Aqara",
      "DOMAIN-REGEX,^aqara-camera-(usa|ru|kr|ger|au|sg|cn)\\.s3([.-][a-z0-9-]+)?\\.amazonaws\\.com$,Home-Aqara",

      // 共享登录、配置和遥测保持微软平台出口。OneDrive 用纯域名 MRS，避免 1drv 等关键字误判。
      "RULE-SET,Microsoft_Shared,Apps-Microsoft",
      "RULE-SET,GeoSiteMRS-onedrive,Drive-OneDrive",
      oneDriveExtra + ",Drive-OneDrive",
      "RULE-SET,GeoSiteMRS-dropbox,Drive-Dropbox",
      "DOMAIN,dropbox-api.arkoselabs.com,Drive-Dropbox",
      "RULE-SET,GeoSiteMRS-paypal,Finance-PayPal",
      "DOMAIN-SUFFIX,paypal-mktg.com,Finance-PayPal",
      exactHosts(["paypal.cn", "www.paypal.cn", "objects.paypal.cn"]) + ",Finance-PayPal",
      "RULE-SET,GeoSiteMRS-wise,Finance-Wise",
      "RULE-SET,GeoSiteMRS-binance,Crypto-Binance",
      "RULE-SET,GeoSiteMRS-okx,Crypto-OKX",
      "RULE-SET,GeoSiteMRS-ebay,Shopping-eBay",
      "DOMAIN-SUFFIX,ebaydesc.com,Shopping-eBay",
      "DOMAIN-SUFFIX,ebayadservices.com,Shopping-eBay",

      // 专属游戏和下载域名先于地域、平台以及客户端的通用流量。
      "RULE-SET,GeoSiteMRS-xbox,Game-Xbox",
      xboxServices + ",Game-Xbox",
      "RULE-SET,GeoSiteMRS-playstation,Game-PlayStation",
      "RULE-SET,PlayStation_Supplement,Game-PlayStation",
      "RULE-SET,GeoSiteMRS-nintendo,Game-Nintendo",
      nintendoExtra + ",Game-Nintendo",
      "RULE-SET,GeoSiteMRS-steam,Game-Steam",
      "GEOSITE,epicgames,Game-Epic",
      "RULE-SET,GeoSiteMRS-gog,Game-GOG",
      "RULE-SET,GeoSiteMRS-rockstar,Game-Rockstar",
      "RULE-SET,GeoSiteMRS-ea,Game-EA-Origin",
      "RULE-SET,GeoSiteMRS-ubisoft,Game-Ubisoft",
      "DOMAIN-SUFFIX,ubisoft.fr,Game-Ubisoft",
      "DOMAIN-SUFFIX,ubisoft.org,Game-Ubisoft",

      "GEOSITE,netflix,Video-Netflix",
      netflixMedia + ",Video-Netflix",
      // Disney 集团大表还覆盖乐园、招聘、商店和新闻。仅合并视频、流媒体账号和已识别的媒体主机。
      disneyMedia + ",Video-DisneyPlus",
      "DOMAIN-REGEX,^hses[1-7]?\\.akamaized\\.net$,Video-DisneyPlus",
      "DOMAIN,www.amazon.com,Apps-Amazon",
      "DOMAIN-SUFFIX,media-amazon.com,Apps-Amazon",
      "DOMAIN-SUFFIX,ssl-images-amazon.com,Apps-Amazon",
      "RULE-SET,GeoSiteMRS-primevideo,Video-PrimeVideo",
      // 仅补齐已核对的 Prime Video 区域 API。商城与共享图片仍按前面的 Amazon 规则处理。
      exactHosts(["atv-ps.amazon.com", "atv-ps-eu.amazon.com", "atv-ps-eu.amazon.co.uk",
        "atv-ps-eu.amazon.de", "atv-ps-fe.amazon.com", "atv-ps-fe.amazon.co.jp"]) + ",Video-PrimeVideo",
      "DOMAIN,avodmp4s3ww-a.akamaihd.net,Video-PrimeVideo",
      "DOMAIN-SUFFIX,aiv-delivery.net,Video-PrimeVideo",
      "RULE-SET,GeoSiteMRS-hbo,Video-HBO",
      hboMedia + ",Video-HBO",
      "DOMAIN-REGEX,^hboasia[a-z0-9-]*-i\\.akamaihd\\.net$,Video-HBO",
      "AND,((RULE-SET,GeoSiteMRS-fox),(NOT,((RULE-SET,FOX_Nonmedia)))),Video-FOX",
      foxMedia + ",Video-FOX",
      "RULE-SET,GeoSiteMRS-pornhub,Video-Adult",
      "GEOSITE,missav,Video-Adult",
      "DOMAIN-SUFFIX,e-hentai.org,Video-Adult",
      "RULE-SET,Adult_Supplement,Video-Adult",
      // live-video.net 也是 Amazon IVS 的基础设施，仅保留 Twitch 的专用推流入口及客户端例外。
      "AND,((RULE-SET,GeoSiteMRS-twitch),(NOT,((DOMAIN-SUFFIX,live-video.net)))),Live-Twitch",
      "RULE-SET,Twitch_Supplement,Live-Twitch",
      "RULE-SET,GeoSiteMRS-spotify,Audio-Spotify",
      spotifyServices + ",Audio-Spotify",

      // Meta AI、WhatsApp 与共享 Graph 服务的先后关系。
      "RULE-SET,GeoSiteMRS-meta-ai,AI-GlobalAI",
      "RULE-SET,GeoSiteMRS-whatsapp,Social-WhatsApp",
      "DOMAIN-SUFFIX,whatsapp.biz,Social-WhatsApp",
      "DOMAIN-SUFFIX,wl.co,Social-WhatsApp",
      "AND,((OR,((RULE-SET,GeoSiteMRS-facebook),(RULE-SET,GeoSiteMRS-instagram)," +
        "(RULE-SET,GeoSiteMRS-messenger),(" + metaServices + ")))," +
        "(OR,((PROCESS-NAME,WhatsApp),(PROCESS-NAME,WhatsApp.exe)))),Social-WhatsApp",
      "RULE-SET,GeoSiteMRS-facebook,Social-Facebook",
      "RULE-SET,GeoSiteMRS-instagram,Social-Facebook",
      "RULE-SET,GeoSiteMRS-messenger,Social-Facebook",
      metaServices + ",Social-Facebook",
      "RULE-SET,GeoSiteMRS-reddit,Social-Reddit",
      "DOMAIN-SUFFIX,reddituploads.com,Social-Reddit",
      "RULE-SET,GeoSiteMRS-telegram,Social-Telegram",
      "DOMAIN-SUFFIX,legra.ph,Social-Telegram",
      "DOMAIN-SUFFIX,stel.com,Social-Telegram",
      "DOMAIN,api.swiftgram.app,Social-Telegram",
      "RULE-SET,GeoSiteMRS-line,Social-LINE",
      "RULE-SET,GeoSiteMRS-discord,Social-Discord",
      "RULE-SET,GeoSiteMRS-linkedin,Social-LinkedIn",
      "DOMAIN-SUFFIX,linkedinmobileapp.com,Social-LinkedIn",
      "RULE-SET,GeoSiteMRS-wikimedia,News-Wikipedia",
      "DOMAIN-SUFFIX,wikipedia.com,News-Wikipedia",

      // 共享登录、验证、LiveKit 和遥测必须有客户端上下文。再排除 AI 总表对它们的二次匹配。
      all("RULE-SET,OpenAI_Shared", any("PROCESS-NAME,ChatGPT", "PROCESS-NAME,ChatGPT.exe",
        "PROCESS-NAME,Codex", "PROCESS-NAME,Codex.exe")) + ",AI-OpenAI",
      all("RULE-SET,Claude_Shared", any("PROCESS-NAME,Claude", "PROCESS-NAME,Claude.exe")) + ",AI-Claude",
      "AND,((GEOSITE,openai),(NOT,((RULE-SET,OpenAI_Shared)))),AI-OpenAI",
      "DOMAIN,openai-api.arkoselabs.com,AI-OpenAI",
      "RULE-SET,GeoSiteMRS-xai,AI-Grok",
      "RULE-SET,GeoSiteMRS-twitter,Social-Twitter",
      "AND,((RULE-SET,GeoSiteMRS-anthropic),(NOT,((RULE-SET,Claude_Shared)))),AI-Claude",
      "RULE-SET,GeoSiteMRS-google-deepmind,AI-Gemini",
      "RULE-SET,GeoSiteMRS-github-copilot,AI-GitHubCopilot",
      copilotServices + ",AI-GitHubCopilot",
      "DOMAIN-REGEX,^copilot-reports-[a-z0-9-]+\\.b01\\.azurefd\\.net$,AI-GitHubCopilot",
      "DOMAIN-REGEX,^production-copilot-host-[a-z0-9-]+\\.webpubsub\\.azure\\.com$,AI-GitHubCopilot",
      "DOMAIN-REGEX,^copilot-proxy\\.[a-z0-9-]+\\.ghe\\.com$,AI-GitHubCopilot",
      "RULE-SET,Copilot_Domain,AI-Copilot",
      // 只将 Lovable 的入口和工具域放入 AI，避免匹配用户发布到 *.lovable.app 的所有网站。
      "RULE-SET,GlobalAI_Supplement,AI-GlobalAI",
      globalAI + ",AI-GlobalAI",

      "RULE-SET,GeoSiteMRS-adobe,Tool-Adobe",
      "RULE-SET,Adobe_Supplement,Tool-Adobe",
      "DOMAIN,github-avatars.oss-cn-hongkong.aliyuncs.com,Tool-GitHub",
      "RULE-SET,GeoSiteMRS-github,Tool-GitHub",
      "RULE-SET,GeoSiteMRS-bing,Tool-BingEdge",
      edgeServices + ",Tool-BingEdge",
      "RULE-SET,GeoSiteMRS-notion,Tool-Notion",
      "DOMAIN-SUFFIX,notion-custom.com,Tool-Notion",
      "DOMAIN,http-inputs-notion.splunkcloud.com,Tool-Notion",
      "RULE-SET,GoogleDrive_Domain,Apps-Google",
      // 共享照片域由 Google 接管，YouTube 专用头像优先。
      "DOMAIN-REGEX,^yt[0-9]+\\.ggpht\\.(com|cn)$,Video-YouTube",
      "AND,((RULE-SET,GeoSiteMRS-youtube),(NOT,((OR,((DOMAIN-SUFFIX,ggpht.com),(DOMAIN-SUFFIX,ggpht.cn)))))),Video-YouTube",
      "DOMAIN,video.google.com,Video-YouTube",

      // 仅精确匹配大陆官网和商店的五个入口。iCloud 范围与 icloud.cn 的原分流保持不变。
      exactHosts(["apple.com.cn", "www.apple.com.cn", "apple.cn", "www.apple.cn", "store.apple.com.cn"]) + ",Apps-Apple",
      "DOMAIN-SUFFIX,icloud.com.cn,Apps-Apple",
      subdomainsOnly("icloud-content.com.cn") + ",Apps-Apple",
      // 世纪互联 Microsoft 365 端点集 17 和 7 中的以下三项只匹配子域。共享认证和 OneDrive 专属规则仍优先。
      subdomainsOnly("auth.microsoft.cn") + ",Apps-Microsoft",
      subdomainsOnly("partner.microsoftonline-m-i.net.cn") + ",Apps-Microsoft",
      subdomainsOnly("partner.microsoftonline-m.net.cn") + ",Apps-Microsoft",

      // 专属应用先行，随后是 Google、Amazon、Microsoft 的平台域名，再判断国内域名。
      all(googleDomains, googleFirst) + ",Apps-Google",
      all(amazonDomains, amazonFirst) + ",Apps-Amazon",
      all(microsoftDomains, microsoftFirst) + ",Apps-Microsoft"
    ], domesticMatch + ",Country-China", processRules, [
      // 前后条件互斥。已为进程或 Apple 让行的流量在 PASS 等情况下仍可回到原平台。
      all(googleDomains, exclude(googleFirst)) + ",Apps-Google",
      appleServices + ",Apps-Apple",
      all(amazonDomains, exclude(amazonFirst)) + ",Apps-Amazon",
      all(microsoftDomains, exclude(microsoftFirst)) + ",Apps-Microsoft",

      // 仅此处允许为尚未分类的域名解析目标地址。重新检查本地网段后，由具体地址到平台网络。
      "IP-CIDR,127.0.0.0/8,DIRECT",
      "IP-CIDR,10.103.30.33/32,DIRECT",
      lanAddresses(false) + ",DIRECT",
      "RULE-SET,ChinaDNS_IP,DIRECT",
      "RULE-SET,GlobalDNS_IP,Proxy",
      voiceMedia + ",AI-OpenAI",

      // 保留专属域名、进程、本地地址、DNS 与语音协议的优先级。平台 IP 和 ASN 无法单独证明访问的是哪种业务。
      speedtestRule,
      downloadRule,
      "RULE-SET,ZoomMeetings-IPv4,Meeting-Zoom",
      "RULE-SET,ZoomMeetings-IPv6,Meeting-Zoom",
      // 官方防火墙说明及 Zoom-IPv6.txt 另列此段，当前 ZoomMeetings-IPv6.txt 缺失。
      "IP-CIDR6,2407:c280::/32,Meeting-Zoom",
      telegramNetworks + ",Social-Telegram",
      "RULE-SET,GeoIPMRS-facebook,Social-Facebook",
      "RULE-SET,GeoIPMRS-twitter,Social-Twitter",
      // ASN 根据本机 GeoLite2-ASN 判断所处网络。它不表示该地址只服务某个产品。
      "IP-ASN,32590,Game-Steam",
      "IP-ASN,38631,Social-LINE",
      "IP-ASN,2906,Video-Netflix",
      googleNetworks + ",Apps-Google",
    ], appleOnMac ? [
      // 仅补查 Mac 搜索进程访问已知 Apple 地址的 443 连接，不触发额外解析。
      all("PROCESS-NAME,searchtoold", "DST-PORT,443", "RULE-SET,Apple_IP,no-resolve") + ",AI-AppleAI",
    ] : [], [
      "RULE-SET,Apple_IP,Apps-Apple",
      "IP-ASN,714,Apps-Apple",
      "GEOIP,CN,Country-China",
      "MATCH,Final",
    ]),
  };
  // 从内置规则收集 MRS 引用（含 AND 中的子规则），相同文件只注册一次。
  desktopOverride.rules.forEach(function (rule) {
    var pattern = /RULE-SET\s*,\s*(GeoSiteMRS-|GeoIPMRS-)([a-z0-9@.!-]+)/g;
    var match;
    while ((match = pattern.exec(rule)) !== null) {
      if (!ruleProviders[match[1] + match[2]]) addMrs(match[2], match[1] === "GeoIPMRS-");
    }
  });

  // 只复制要保留的订阅字段。规则和未被引用的原策略组不参与深拷贝。
  Object.keys(source).forEach(function (key) {
    if (own(desktopOverride, key) || key === 'proxies' || key === '__proto__') return;
    var value = source[key];
    result[key] = value && typeof value === 'object' ? copy(value) : value;
  });
  Object.keys(desktopOverride).forEach(function (key) {
    result[key] = desktopOverride[key];
  });

  function own(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }
  function copy(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function fail(message) {
    throw new Error('Clash-Desktop: ' + message);
  }
  var builtins = Object.create(null);
  ['DIRECT', 'REJECT', 'REJECT-DROP', 'PASS', 'PASS-RULE', 'COMPATIBLE', 'GLOBAL'].forEach(function (name) {
    builtins[name] = true;
  });
  var used = Object.create(null);
  Object.keys(builtins).forEach(function (name) { used[name] = true; });
  desktopOverride['proxy-groups'].forEach(function (g) { used[g.name] = true; });
  used['Apple TV 字幕桥接'] = true;
  var nodes = Array.isArray(source.proxies) ? copy(source.proxies) : [];
  var oldGroups = Object.create(null);
  (Array.isArray(source['proxy-groups']) ? source['proxy-groups'] : []).forEach(function (g) {
    if (!g || typeof g.name !== 'string') fail('机场策略组缺少有效名称');
    if (own(oldGroups, g.name)) fail('机场策略组名称重复：' + g.name);
    oldGroups[g.name] = g;
  });
  var nodeNames = Object.create(null);
  nodes.forEach(function (node) {
    if (!node || typeof node.name !== 'string') fail('机场节点缺少有效名称');
    if (own(nodeNames, node.name)) fail('机场节点名称重复：' + node.name);
    nodeNames[node.name] = node.name;
  });
  Object.keys(nodeNames).forEach(function (name) { used[name] = true; });
  Object.keys(oldGroups).forEach(function (name) { used[name] = true; });
  function unique(prefix, name) {
    var candidate = prefix + name;
    var suffix = 2;
    while (own(used, candidate)) candidate = prefix + name + ' #' + suffix++;
    used[candidate] = true;
    return candidate;
  }
  var desktopNames = Object.create(null);
  desktopOverride['proxy-groups'].forEach(function (g) { desktopNames[g.name] = true; });
  nodes.forEach(function (node) {
    var name = node.name;
    if (own(desktopNames, name) || own(builtins, name) || name === 'Apple TV 字幕桥接') {
      nodeNames[name] = unique('Airport-Node::', name);
      node.name = nodeNames[name];
    }
  });

  var originalProviders = copy(source['proxy-providers'] || {});
  var providers = Object.create(null);
  var providerNames = Object.create(null);
  Object.keys(originalProviders).forEach(function (name) { used[name] = true; });
  Object.keys(desktopOverride['proxy-providers']).forEach(function (name) {
    used[name] = true;
    providers[name] = desktopOverride['proxy-providers'][name];
  });
  Object.keys(originalProviders).forEach(function (name) {
    var mapped = own(providers, name) ? unique('Airport-Provider::', name) : name;
    providerNames[name] = mapped;
    providers[mapped] = originalProviders[name];
  });

  // 仅完整静态清单能证明某个地区匹配数为零。动态、改名或二次过滤的源交给内核。
  // 这里不读取 delay、alive 或 history，测速全超时也不影响节点数。
  function matchRegionNodes() {
    var candidates = nodes.map(function (node) { return node.name; });
    var incomplete = Object.keys(originalProviders).some(function (name) {
      var p = originalProviders[name];
      if (!p || p.type !== 'inline' || !Array.isArray(p.payload) || p.override ||
          p.filter || p['exclude-filter'] || p['exclude-type']) return true;
      return p.payload.some(function (node) {
        if (!node || typeof node.name !== 'string' || !node.name) return true;
        candidates.push(node.name);
        return false;
      });
    });
    if (incomplete) return null;
    function matcher(pattern) {
      // 只需判断是否匹配，将行内修饰符和后顾转成兼容的 JS 表达式。
      return new RegExp(pattern.replace(/^\(\?i\)/, '').split('(?<![A-Z])').join('(?:^|[^A-Z])'), 'i');
    }
    try {
      var excluded = matcher(excludeFilter);
      candidates = candidates.filter(function (name) { return !excluded.test(name); }).sort();
      var members = Object.create(null);
      regionNames.forEach(function (region) {
        var matches = matcher(filters[region]);
        members[region] = candidates.filter(function (name) { return matches.test(name); });
      });
      return members;
    } catch (e) {
      // JS 无法编译某个过滤条件时，保留所有地区供内核匹配。
      return null;
    }
  }
  var members = matchRegionNodes();
  var staticNodesOnly = members && Object.keys(originalProviders).length === 0;
  var emptyRegions = [];
  var removed = Object.create(null);
  groups.forEach(function (g) {
    if (!members || g.type !== 'select' || !g['include-all'] ||
        g.name === 'AllServer' || members[g.name].length !== 0) return;
    emptyRegions.push(g.name);
    removed[g.name] = true;
    // 与地区绑定的 Auto、FallBack 同步精简，保留 DIRECT 等内置出口。
    g.proxies.forEach(function (name) {
      if (own(desktopNames, name)) removed[name] = true;
    });
  });

  var groupNames = Object.create(null);
  var visiting = Object.create(null);
  var retained = [];
  function resolveReference(name, context) {
    if (typeof name !== 'string' || !name) fail(context + ' 缺少有效的代理名称');
    if (own(oldGroups, name)) return retainGroup(name);
    if (own(nodeNames, name)) return nodeNames[name];
    // 显式依赖已精简地区的 DNS、链式代理和提供商不能静默改走其他出口。
    if (removed[name]) return 'REJECT';
    if (own(builtins, name) || own(desktopNames, name)) return name;
    fail(context + ' 引用了不存在的代理或策略组：' + name);
  }
  function retainGroup(name) {
    if (visiting[name]) fail('机场策略组依赖形成循环：' + name);
    if (own(groupNames, name)) return groupNames[name];
    visiting[name] = true;
    var group = copy(oldGroups[name]);
    group.name = unique('Airport-Dependency::', name);
    groupNames[name] = group.name;
    group.hidden = true;
    if (Array.isArray(group.proxies)) {
      group.proxies = group.proxies.map(function (target) {
        return resolveReference(target, '机场依赖组 ' + name);
      });
    }
    if (Array.isArray(group.use)) {
      group.use = group.use.map(function (provider) {
        if (!own(providerNames, provider)) fail('机场依赖组 ' + name + ' 引用了不存在的 provider：' + provider);
        return providerNames[provider];
      });
    }
    if (group['default-selected']) {
      var selected = group['default-selected'];
      if (own(oldGroups, selected) || own(nodeNames, selected) || own(desktopNames, selected)) {
        group['default-selected'] = resolveReference(selected, '机场依赖组的默认选择');
      }
    }
    if (group['empty-fallback'] && own(nodeNames, group['empty-fallback'])) {
      group['empty-fallback'] = nodeNames[group['empty-fallback']];
    }
    if (group['include-all'] || group['include-all-proxies'] || group['include-all-providers']) {
      var exclude = group['exclude-filter'];
      group['exclude-filter'] = (exclude ? '(?:' + exclude + ')|' : '') + '^(Apple TV 字幕桥接)$';
    }
    visiting[name] = false;
    retained.push(group);
    return group.name;
  }
  function rewriteNode(node, context) {
    if (node && node['dialer-proxy']) {
      node['dialer-proxy'] = resolveReference(node['dialer-proxy'], context + ' dialer-proxy');
    }
  }
  nodes.forEach(function (node) { rewriteNode(node, '机场节点 ' + node.name); });
  Object.keys(originalProviders).forEach(function (name) {
    var provider = providers[providerNames[name]];
    if (!provider || typeof provider !== 'object') fail('无效的机场 provider：' + name);
    if (provider.proxy) provider.proxy = resolveReference(provider.proxy, '机场 provider ' + name);
    if (provider.override) rewriteNode(provider.override, '机场 provider ' + name + ' override');
    if (Array.isArray(provider.payload)) {
      provider.payload.forEach(function (node) { rewriteNode(node, '机场 provider ' + name + ' 节点'); });
    }
  });
  result.proxies = nodes;
  result['proxy-providers'] = providers;

  // Preserve node DNS, including transport-policy dependencies when supplied.
  function rewriteDns(value) {
    if (Array.isArray(value)) return value.map(rewriteDns);
    if (typeof value !== 'string') return value;
    var hash = value.indexOf('#');
    if (hash < 0) return value;
    var tail = value.slice(hash + 1);
    var amp = tail.indexOf('&');
    var transport = amp < 0 ? tail : tail.slice(0, amp);
    if (!own(oldGroups, transport) && !own(nodeNames, transport) && !own(desktopNames, transport)) return value;
    return value.slice(0, hash + 1) + resolveReference(transport, '机场节点 DNS') + (amp < 0 ? '' : tail.slice(amp));
  }
  // Node DNS policies may depend on airport rule providers, not only proxy groups.
  var airportRuleProviders = source['rule-providers'] || {};
  var dnsRuleNames = Object.create(null);
  var rulePaths = Object.create(null);
  function cachePath(path) {
    return typeof path === 'string' ? path.replace(/\\/g, '/').replace(/^\.\//, '') : '';
  }
  Object.keys(result['rule-providers']).forEach(function (name) {
    used[name] = true;
    var path = cachePath(result['rule-providers'][name].path);
    if (path) rulePaths[path] = true;
  });
  Object.keys(airportRuleProviders).forEach(function (name) { used[name] = true; });
  function retainDnsRule(name) {
    if (own(dnsRuleNames, name)) return dnsRuleNames[name];
    if (!name || !own(airportRuleProviders, name)) fail('机场节点 DNS policy 引用了不存在的规则集：' + name);
    var provider = copy(airportRuleProviders[name]);
    if (!provider || typeof provider !== 'object' || Array.isArray(provider)) fail('无效的机场节点 DNS 规则集：' + name);
    // DNS policy keys use ':' as a separator, so generated rule-set names must not.
    var mapped = own(result['rule-providers'], name) ? unique('Airport-DNS-RuleSet-', name) : name;
    dnsRuleNames[name] = mapped;
    if (provider.proxy) provider.proxy = resolveReference(provider.proxy, '机场节点 DNS 规则集 ' + name);
    var path = cachePath(provider.path);
    if (path && own(rulePaths, path)) {
      if (provider.type !== 'http') fail('机场节点 DNS 规则集缓存路径冲突：' + provider.path);
      var stem = './ruleset/airport-node-dns/' + encodeURIComponent(mapped);
      var suffix = provider.format === 'mrs' ? '.mrs' : provider.format === 'text' ? '.txt' : '.yaml';
      provider.path = stem + suffix;
      var sequence = 2;
      while (own(rulePaths, cachePath(provider.path))) provider.path = stem + '-' + sequence++ + suffix;
      path = cachePath(provider.path);
    }
    if (path) rulePaths[path] = true;
    Object.defineProperty(result['rule-providers'], mapped, {value:provider, enumerable:true, writable:true, configurable:true});
    return mapped;
  }
  function rewriteNodeDnsPolicyKey(key) {
    if (key.indexOf('rule-set:') !== 0) return key;
    return 'rule-set:' + key.slice(9).split(',').map(function (name) {
      return retainDnsRule(name.trim());
    }).join(',');
  }
  // Keep the airport's resolvers when present. This is a configuration default,
  // not an append list or a runtime DNS failure fallback.
  function normalizeNodeDns(value) {
    if (value === undefined || value === null) return [];
    if (typeof value === 'string') value = [value];
    if (!Array.isArray(value)) fail('dns.proxy-server-nameserver 必须为字符串或字符串数组');
    var servers = [];
    value.forEach(function (server) {
      if (server === undefined || server === null) return;
      if (typeof server !== 'string') fail('dns.proxy-server-nameserver 中的非空条目必须为字符串');
      server = server.trim();
      if (server) servers.push(server);
    });
    return servers;
  }
  var nodeDns = normalizeNodeDns(airportDns['proxy-server-nameserver']);
  if (nodeDns.length > 0) {
    result.dns['proxy-server-nameserver'] = rewriteDns(nodeDns);
  } else {
    result.dns['proxy-server-nameserver'] = [
      'https://223.5.5.5/dns-query#DIRECT',
      'https://223.6.6.6/dns-query#DIRECT'
    ];
  }
  var nodeDnsPolicy = airportDns['proxy-server-nameserver-policy'];
  if (nodeDnsPolicy && typeof nodeDnsPolicy === 'object' && !Array.isArray(nodeDnsPolicy)) {
    var policies = Object.create(null);
    Object.keys(nodeDnsPolicy).forEach(function (name) {
      policies[rewriteNodeDnsPolicyKey(name)] = rewriteDns(nodeDnsPolicy[name]);
    });
    result.dns['proxy-server-nameserver-policy'] = policies;
  }

  // 同一份精简清单用于顶层地区、隐藏组和所有选择菜单，保持其余项的相对顺序。
  var keptGroups = groups.filter(function (g) { return !removed[g.name]; });
  keptGroups.forEach(function (g) {
    if (g.type !== 'select') return;
    g.proxies = g.proxies.filter(function (name) { return !removed[name]; });
    var target = defaults[g.name] || 'Proxy';
    var emptyAll = g.name === 'AllServer' && members && members.AllServer.length === 0;
    if (emptyAll || (staticNodesOnly && g['include-all'])) {
      // include-all 会把节点追加到 DIRECT 后。静态订阅直接列出节点，提供商仍由内核动态加载。
      if (emptyAll) {
        g.proxies = ['REJECT'];
        target = 'REJECT';
      } else {
        g.proxies = g.proxies.slice(0, -1).concat(members[g.name], 'DIRECT');
      }
      delete g['include-all'];
      delete g.filter;
      delete g['exclude-filter'];
    } else if (removed[target]) {
      // 香港缺失时 Proxy 依次选下一个匹配地区或 AllServer，台湾缺失时相关业务跟随 Proxy。
      target = g.name === 'Proxy' ? g.proxies[0] : 'Proxy';
    }
    if (g.proxies.indexOf(target) === -1) fail('默认策略不在菜单中：' + g.name);
    g['default-selected'] = target;
  });
  result['proxy-groups'] = keptGroups.concat(retained);

  // Clash Verge 合并后的规则没有来源标签。仅接收标记外侧的前置和后置规则。
  // 两个标记都必须唯一且顺序正确。中间的订阅规则（包括 MATCH）一律不导入。
  var input = Array.isArray(source.rules) ? source.rules : [];
  var start = -1, end = -1;
  input.forEach(function (raw, i) {
    if (typeof raw !== 'string' || raw.indexOf('cvr-') === -1) return;
    var rule = raw.trim().replace(/\s*,\s*/g, ',');
    if (rule === 'DOMAIN,cvr-prepend-end.invalid,DIRECT') {
      if (start !== -1) stats.badMarkers = true;
      start = i;
    } else if (rule === 'DOMAIN,cvr-append-start.invalid,DIRECT') {
      if (end !== -1) stats.badMarkers = true;
      end = i;
    }
  });
  if ((start !== -1 || end !== -1) && (start < 0 || end <= start)) stats.badMarkers = true;
  var marked = !stats.badMarkers && start !== -1;
  var before = marked ? input.slice(0, start) : [];
  var after = marked ? input.slice(end + 1) : [];
  if (typeof profileName === 'string' && own(rulesByProfile, profileName)) {
    before = before.concat(rulesByProfile[profileName]);
  }

  function validCidr(value, type) {
    var pair = value.split('/');
    if (pair.length !== 2 || !/^\d{1,3}$/.test(pair[1])) return false;
    var addr = pair[0], mask = Number(pair[1]);
    if (addr.indexOf(':') === -1) {
      var bytes = addr.split('.');
      return type !== 'IP-CIDR6' && mask <= 32 && bytes.length === 4 &&
        bytes.every(function (b) { return /^(0|[1-9]\d{0,2})$/.test(b) && Number(b) <= 255; });
    }
    if (mask > 128 || addr.indexOf(':::') !== -1) return false;
    var halves = addr.split('::');
    var parts = [];
    halves.forEach(function (half) { if (half) parts = parts.concat(half.split(':')); });
    return (halves.length === 1 ? parts.length === 8 : halves.length === 2 && parts.length < 8) &&
      parts.every(function (part) { return /^[\da-f]{1,4}$/i.test(part); });
  }
  var seen = Object.create(null);
  function manualRule(raw) {
    if (typeof raw !== 'string' || /[\r\n\0]/.test(raw)) return null;
    var parts = raw.split(',').map(function (s) { return s.trim(); });
    var type = parts[0].toUpperCase(), value = parts[1], target = parts[2];
    var ip = /^(IP-CIDR6?|SRC-IP-CIDR)$/.test(type);
    if (!value || !target || (parts.length !== 3 &&
        !(parts.length === 4 && parts[3] === 'no-resolve' && (ip || type === 'RULE-SET')))) return null;
    if (ip) {
      if (!validCidr(value, type)) return null;
    } else if (type === 'RULE-SET') {
      if (!own(ruleProviders, value)) return null;
    } else if (/^DOMAIN(-SUFFIX|-KEYWORD)?$/.test(type)) {
      if (/[\s/:]/.test(value)) return null;
    } else if (type !== 'PROCESS-NAME' && type !== 'PROCESS-PATH') {
      return null;
    }
    var key = type + ',' + value;
    if (seen[key]) return null;
    // 仅改写生成的配置，订阅重新出现该地区时自动恢复原规则。
    if (removed[target]) {
      target = 'REJECT';
      stats.blocked++;
    } else if (!own(desktopNames, target) && !own(builtins, target)) {
      if (!own(nodeNames, target)) return null;
      target = nodeNames[target];
    }
    seen[type + ',' + value] = true;
    return key + ',' + target + (parts.length === 4 ? ',no-resolve' : '');
  }
  function collect(rules) {
    var accepted = [];
    rules.forEach(function (raw) {
      var rule = manualRule(raw);
      if (rule) accepted.push(rule);
      else stats.skipped++;
    });
    stats.custom += accepted.length;
    return accepted;
  }
  if (before.length || after.length) {
    // 保留回环、字幕桥接和本地直连；后置规则只在业务规则未命中时参与兜底。
    var base = result.rules;
    var prepend = collect(before), append = collect(after);
    if (append.length) {
      // 后置规则原本先于这两组、晚于平台 IP。只让两组跳过平台 IP，保持其余请求的后置顺序。
      var pos = base.indexOf(speedtestRule);
      var networkFallback = base.slice(pos + 2, -2).map(function (rule) {
        var comma = rule.lastIndexOf(",");
        return all(ordinaryTraffic, rule.slice(0, comma)) + rule.slice(comma);
      });
      result.rules = base.slice(0, 6).concat(prepend, base.slice(6, pos), networkFallback,
        append, [speedtestRule, downloadRule], base.slice(-2));
    } else {
      result.rules = base.slice(0, 6).concat(prepend, base.slice(6));
    }
  }

  if (typeof console !== 'undefined' && console) {
    if (typeof console.info === 'function') {
      console.info('[Clash-Desktop] Fake IP Slim · 策略组 ' + result['proxy-groups'].length + '，自定义规则 ' + stats.custom +
        '，节点 DNS ' + (nodeDns.length ? '沿用订阅' : '补入 DoH'));
      if (members) {
        console.info('[Clash-Desktop] 按名称匹配的节点数（包含测速超时的节点） ' +
          regionNames.map(function (name) { return name + '=' + members[name].length; }).join(' '));
        console.info(emptyRegions.length
          ? '[Clash-Desktop] 已精简 ' + emptyRegions.length + ' 个地区（本次订阅无匹配节点） ' + emptyRegions.join('、')
          : '[Clash-Desktop] 所有地区均有匹配节点，未精简。');
      } else {
        console.info('[Clash-Desktop] 节点列表需由内核加载或匹配，保留全部地区。');
      }
    }
    if (typeof console.warn === 'function' && (stats.badMarkers || stats.skipped || stats.blocked)) {
      console.warn('[Clash-Desktop] ' + (stats.badMarkers ? '标记缺失、重复或顺序错误，未导入编辑器规则。' : '') +
        '跳过无效或重复规则 ' + stats.skipped + '，固定地区无匹配节点转 REJECT ' + stats.blocked);
    }
  }
  return result;
}

// END — 完整脚本结束
