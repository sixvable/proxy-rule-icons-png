// 2026-12-15 · 专项服务优先。仅精简静态订阅中匹配数为零的地区，测速超时和动态源保留。
// 游戏和 Zoom 默认直连。Grok、Gemini、两组 Copilot 和 DNS-Global 跟随 Proxy。地区菜单末项为 DIRECT。
// 分流查询与来源 https://github.com/sixvable/proxy-rule-icons-png#分流查询
// 完整全局扩展脚本。全部复制到 Clash Verge Rev 的全局扩展脚本。
// 全局扩展配置使用 {}。不需要刷新机场订阅。
// Proxy 首选香港，Crypto-Binance 首选台湾。保留字幕直连和订阅的节点 DNS，缺失时补齐阿里 DoH。
// 可选的手动规则标记及顺序见 README。
function main(config, profileName) {
  var source = config || {};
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
    [0,"Network-LAN",icon("WiFi"),fullMenu],
    [0,"Protection-HTTPDNS",icon("Hijacking"),fullMenu],
    [0,"Protection-Hijacking",icon("Hijacking"),fullMenu],
    [0,"DNS-China",icon("China"),fullMenu],
    [0,"DNS-Global",icon("World_Map"),compactMenu],
    [0,"NTP-Global",icon("World_Map"),fullMenu],
    [0,"NTP-China",icon("China"),fullMenu],
    [0,"Meeting-Zoom","https://raw.githubusercontent.com/homarr-labs/dashboard-icons/main/png/zoom.png",compactMenu],
    [0,"Country-China",icon("China"),fullMenu],
    [0,"Speedtest",icon("Speedtest"),fullMenu],
    [0,"NAS-Synology","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/app-synology.png",fullMenu],
    [0,"Home-Aqara","https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/41/94/7e/41947edf-870c-ac6a-218a-6d72b8886715/AppIcon-0-0-1x_U007emarketing-0-8-0-sRGB-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Drive-OneDrive",icon("OneDrive"),fullMenu],
    [0,"Drive-Dropbox","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-dropbox.png",fullMenu],
    [0,"Drive-MEGA","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-mega.png",fullMenu],
    [0,"Drive-Imgur","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-imgur.png",fullMenu],
    [0,"Drive-InternetArchive","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-internet-archive.png",fullMenu],
    [0,"Finance-PayPal",icon("PayPal"),fullMenu],
    [0,"Finance-Wise","https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/b9/0c/1d/b90c1d16-7473-6596-8bf6-609cc4af01c4/AppIcon-0-0-1x_U007epad-0-1-0-sRGB-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Crypto-Binance","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/ae/3b/3f/ae3b3f2e-d4db-4a89-fbe8-2a6fd2d8e2c6/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Crypto-OKX","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/03/aa/a0/03aaa030-4c0d-b75c-d9a3-49f4125b8331/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Finance-Monzo","https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/53/e9/17/53e9176c-a48d-f03e-0bc9-097f225a28d4/AppIconProd-0-0-1x_U007ephone-0-1-0-0-sRGB-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Finance-Revolut","https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/db/e3/5a/dbe35a64-c880-15fe-46ce-81f70e920e8d/AppIcon-Production-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg",fullMenu],
    [0,"Shopping-eBay","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/shopping-ebay.png",fullMenu],
    [0,"Shopping-Patreon","https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/bd/40/c6/bd40c6aa-793c-ca87-14fb-34313e30f01a/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png/512x512bb.jpg",fullMenu],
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
    [0,"Social-Clubhouse",icon("Clubhouse"),fullMenu],
    [0,"Social-Signal","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/social-signal.png",fullMenu],
    [0,"News-Wikipedia","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/news-wikipedia.png",fullMenu],
    [0,"AI-AppleAI",icon("Apple_2"),fullMenu],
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
    [0,"Tool-Pinterest","https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/tool-pinterest.png",fullMenu],
    [0,"Drive-GoogleDrive",icon("Google_Drive"),fullMenu],
    [0,"Video-YouTube",icon("YouTube"),fullMenu],
    [0,"Audio-YouTubeMusic",icon("YouTube_Music"),fullMenu],
    [0,"Apps-Google",icon("Google"),fullMenu],
    [0,"Apps-Amazon",icon("Amazon"),fullMenu],
    [0,"Apps-Apple",icon("Apple"),fullMenu],
    [0,"Apps-Microsoft",icon("Microsoft"),fullMenu],
  ]);
  // 业务策略默认跟随 Proxy，以下为例外。菜单顺序和初始选择独立维护。
  var defaults = Object.create(null);
  function prefer(target, names) {
    list(names).forEach(function (name) { defaults[name] = target; });
  }
  prefer("HongKong", "Proxy");
  prefer("Proxy", "Final,DNS-Global,AI-Grok,AI-Gemini,AI-Copilot,AI-GitHubCopilot");
  prefer("DIRECT", "Video-AppleTV,Apple TV 双语字幕,Network-LAN,DNS-China,NTP-Global,NTP-China,Meeting-Zoom,Country-China,Speedtest,NAS-Synology,Home-Aqara,Drive-OneDrive");
  prefer("DIRECT", "AI-AppleAI,Tool-Adobe,Tool-GitHub,Tool-BingEdge,Tool-Notion,Apps-Apple,Apps-Microsoft");
  prefer("REJECT-DROP", "Protection-HTTPDNS,Protection-Hijacking");
  prefer("TaiWan", "Crypto-Binance,AI-OpenAI,AI-Claude,AI-GlobalAI");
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
  var ruleBases = ["https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/","https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/"];
  var yamlRules = [
    ["GlobalDNS_Domain","d",0,"GlobalDNS/GlobalDNS_Domain"],
    ["GlobalDNS_IP","i",0,"GlobalDNS/GlobalDNS_IP"],
    ["ChinaDNS_Domain","d",0,"ChinaDNS/ChinaDNS_Domain"],
    ["ChinaDNS_IP","i",0,"ChinaDNS/ChinaDNS_IP"],
    ["Lan_Do_Resolve","c",1,"Lan/Lan"],
    ["BlockHttpDNS_Do_Resolve","c",1,"BlockHttpDNS/BlockHttpDNS"],
    ["Hijacking_Do_Resolve","c",1,"Hijacking/Hijacking"],
    ["HijackingPlus_Do_Resolve","c",0,"HijackingPlus/HijackingPlus"],
    ["PreRepairEasyPrivacy_REJECT_Do_Resolve","c",0,"PreRepairEasyPrivacy/PreRepairEasyPrivacy_REJECT"],
    ["GeositeCN_Domain","d",0,"GeositeCN/GeositeCN_Domain"],
    ["Synology_Do_Resolve","c",1,"Synology/Synology"],
    ["AqaraGlobal_Do_Resolve","c",0,"Aqara/AqaraGlobal"],
    ["Dropbox_Do_Resolve","c",1,"Dropbox/Dropbox"],
    ["MEGA_Do_Resolve","c",1,"MEGA/MEGA"],
    ["WaybackMachine_IP","i",0,"WaybackMachine/WaybackMachine_IP"],
    ["Paypal_Do_Resolve","c",0,"VirtualFinance/Paypal"],
    ["Wise_Do_Resolve","c",0,"VirtualFinance/Wise"],
    ["Binance_Do_Resolve","c",1,"Binance/Binance"],
    ["Monzo_Do_Resolve","c",0,"VirtualFinance/Monzo"],
    ["Revolut_Do_Resolve","c",0,"VirtualFinance/Revolut"],
    ["eBay_Do_Resolve","c",1,"eBay/eBay"],
    ["Nintendo_Do_Resolve","c",1,"Nintendo/Nintendo"],
    ["Steam_Do_Resolve","c",1,"Steam/Steam"],
    ["GOG_Do_Resolve","c",1,"Gog/Gog","GOG"],
    ["RockStar_Do_Resolve","c",1,"Rockstar/Rockstar","RockStar"],
    ["EA_Do_Resolve","c",1,"EA/EA"],
    ["UBI_Do_Resolve","c",1,"UBI/UBI"],
    ["YouTube_Do_Resolve","c",1,"YouTube/YouTube"],
    ["FOXPlus_Do_Resolve","c",1,"FOXPlus/FOXPlus"],
    ["FOXNOW_Do_Resolve","c",1,"FOXNOW/FOXNOW"],
    ["AppleTV_Do_Resolve","c",1,"AppleTV/AppleTV"],
    ["Pornhub_Domain","d",0,"Pornhub/Pornhub_Domain"],
    ["Twitch_Do_Resolve","c",1,"Twitch/Twitch"],
    ["Spotify_Do_Resolve","c",1,"Spotify/Spotify"],
    ["Twitter_Do_Resolve","c",1,"Twitter/Twitter"],
    ["Line_Do_Resolve","c",1,"Line/Line"],
    ["Reddit_Do_Resolve","c",1,"Reddit/Reddit"],
    ["Discord_Do_Resolve","c",1,"Discord/Discord"],
    ["Clubhouse_Do_Resolve","c",1,"Clubhouse/Clubhouse"],
    ["ClubhouseIP_Do_Resolve","c",1,"ClubhouseIP/ClubhouseIP"],
    ["AppleAI_Domain","d",0,"AppleAI/AppleAI_Domain"],
    ["Adobe_Do_Resolve","c",1,"Adobe/Adobe"],
    ["MicrosoftEdge_Do_Resolve","c",1,"MicrosoftEdge/MicrosoftEdge"],
    ["Google_Do_Resolve","c",1,"Google/Google"],
    ["Apple_Domain","d",0,"Apple/Apple_Domain"],
    ["Apple_IP","i",0,"Apple/Apple_IP"],
  ];
  yamlRules.forEach(function (r) {
    var filename = r[4] || r[3].split("/").pop();
    ruleProviders[r[0]] = {
      type:"http", behavior:{d:"domain",c:"classical",i:"ipcidr"}[r[1]],
      format:"yaml", interval:86400, proxy:"Proxy",
      url:ruleBases[r[2]] + r[3] + ".yaml", path:"./ruleset/" + filename + ".yaml"
    };
  });
  // GeoSite 域名与 GeoIP 网段分目录缓存，避免同名文件（例如 facebook）相互覆盖。
  function addMrs(tag, isIP) {
    var folder = isIP ? "geoip/" : "geosite/";
    var filename = folder + tag + ".mrs";
    ruleProviders[(isIP ? "GeoIPMRS-" : "GeoSiteMRS-") + tag] = {
      type:"http", behavior:isIP ? "ipcidr" : "domain", format:"mrs", interval:86400, proxy:"Proxy",
      url:"https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/" + filename,
      path:"./ruleset/" + filename
    };
  }
  ruleProviders["Telegram-CIDR"] = {
    type:"http", behavior:"ipcidr", format:"text", interval:86400, proxy:"Proxy",
    url:"https://core.telegram.org/resources/cidr.txt", path:"./ruleset/telegram-cidr.txt"
  };
  // 直接读取 Zoom Meetings 和 Webinars 的 IPv4、IPv6 列表。
  [["ZoomMeetings-IPv4","ZoomMeetings.txt"],["ZoomMeetings-IPv6","ZoomMeetings-IPv6.txt"]].forEach(function (r) {
    ruleProviders[r[0]] = {
      type:"http", behavior:"ipcidr", format:"text", interval:86400, proxy:"Proxy",
      url:"https://assets.zoom.us/docs/ipranges/" + r[1], path:"./ruleset/" + r[1]
    };
  });
  var desktopOverride = {
    "keep-alive-interval":60,
    "find-process-mode":"strict",
    "tcp-concurrent":true,
    "geodata-mode":false,
    "geo-auto-update":true,
    "geo-update-interval":24,
    "geox-url":{"geoip":"https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat","geosite":"https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat","mmdb":"https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb","asn":"https://github.com/xishang0128/geoip/releases/download/latest/GeoLite2-ASN.mmdb"},
    "profile":{"store-selected":true},
    "sniffer":{"enable":true,"override-destination":false,"sniff":{"HTTP":{"ports":[80,"8080-8880"],"override-destination":true},"TLS":{"ports":[443,8443]},"QUIC":{"ports":[443,8443]}},"force-domain":["+.v2ex.com"],"skip-domain":["Mijia Cloud","dlg.io.mi.com","+.apple.com","+.icloud.com","+.wechat.com","+.qpic.cn","+.qq.com","+.wechatapp.com","+.vivox.com","+.oray.com","+.sunlogin.net"]},
    "ntp":{"enable":true,"write-to-system":false,"server":"time.apple.com","port":123},
    "hosts":{"+.clash.dev":"127.0.0.1","+.stash.dev":"127.0.0.1"},
    "dns":{"enable":true,"cache-algorithm":"arc","prefer-h3":false,"ipv6":true,"listen":"0.0.0.0:53","enhanced-mode":"redir-host","use-hosts":true,"use-system-hosts":true,"respect-rules":false,"default-nameserver":["https://223.5.5.5/dns-query#DIRECT","https://223.6.6.6/dns-query#DIRECT"],"direct-nameserver":["https://223.5.5.5/dns-query#DIRECT","https://223.6.6.6/dns-query#DIRECT"],"direct-nameserver-follow-policy":true,"nameserver":["https://dns.google/dns-query#DNS-Global","https://cloudflare-dns.com/dns-query#DNS-Global"],"fallback":[],"nameserver-policy":{"geosite:private":["system"],"rule-set:GeositeCN_Domain":["https://223.5.5.5/dns-query#DIRECT","https://223.6.6.6/dns-query#DIRECT"]}},
    "listeners":[{"name":"Apple TV 字幕直连出口","type":"mixed","listen":"127.0.0.1","port":18767,"proxy":"DIRECT"}],
    "proxy-providers":{"AppleTV 字幕桥接节点":{"type":"inline","payload":[{"name":"Apple TV 字幕桥接","type":"http","server":"127.0.0.1","port":18768,"udp":false}],"health-check":{"enable":false}}},
    "proxy-groups":groups,
    "rule-providers":ruleProviders,
    "rules":[
      "IP-CIDR         , 127.0.0.0/8                                  , DIRECT , no-resolve",
      "AND,((NETWORK,UDP),(DST-PORT,443),(DOMAIN,uts-api.itunes.apple.com)),REJECT",
      "AND,((NETWORK,UDP),(DST-PORT,443),(DOMAIN,hls-amt.itunes.apple.com)),REJECT",
      "DOMAIN          , uts-api.itunes.apple.com                     , Apple TV 双语字幕",
      "DOMAIN          , hls-amt.itunes.apple.com                     , Apple TV 双语字幕",
      "IP-CIDR         , 10.103.30.33/32                              , DIRECT , no-resolve",
      "GEOSITE         , private                                    , Network-LAN",
      "RULE-SET        , Lan_Do_Resolve                             , Network-LAN,no-resolve",
      "RULE-SET,GeoSiteMRS-category-httpdns-cn,Protection-HTTPDNS",
      "RULE-SET        , BlockHttpDNS_Do_Resolve                    , Protection-HTTPDNS,no-resolve",
      "RULE-SET        , Hijacking_Do_Resolve                       , Protection-Hijacking,no-resolve",
      "RULE-SET        , HijackingPlus_Do_Resolve                   , Protection-Hijacking,no-resolve",
      "RULE-SET        , PreRepairEasyPrivacy_REJECT_Do_Resolve     , REJECT-DROP",
      "RULE-SET,GeoSiteMRS-apple-tvplus,Video-AppleTV",
      "RULE-SET        , AppleTV_Do_Resolve                         , Video-AppleTV",
      "DOMAIN          , tv.g.apple.com                             , Video-AppleTV",
      "DOMAIN          , linear.tv.apple.com                        , Video-AppleTV",
      "DOMAIN          , ocvideo.apple.com                          , Video-AppleTV",
      "DOMAIN          , hls-svod.itunes.apple.com                  , Video-AppleTV",
      "DOMAIN-SUFFIX   , itunes.g.aaplimg.com                       , Video-AppleTV",
      "RULE-SET        , ChinaDNS_Domain                            , DNS-China",
      "RULE-SET        , GlobalDNS_Domain                           , DNS-Global",
      "RULE-SET        , ChinaDNS_IP                                , DNS-China,no-resolve",
      "RULE-SET        , GlobalDNS_IP                               , DNS-Global,no-resolve",
      "AND,((NETWORK,udp),(DST-PORT,123),(NOT,((GEOIP,CN))))        , NTP-Global",
      "AND,((NETWORK,udp),(DST-PORT,123),(GEOIP,CN))                , NTP-China",
      "RULE-SET,GeoSiteMRS-zoom,Meeting-Zoom",
      "RULE-SET,ZoomMeetings-IPv4,Meeting-Zoom,no-resolve",
      "RULE-SET,ZoomMeetings-IPv6,Meeting-Zoom,no-resolve",
      // 先识别测速站点，国内站点和 fast.com 也能单独选择测速出口。
      "GEOSITE,category-speedtest,Speedtest",
      "DOMAIN-SUFFIX,oca.nflxvideo.net,Speedtest",
      // 国内规则包含整个香港 OSS 后缀。只提前匹配 GitHub 的头像域名。
      "DOMAIN,github-avatars.oss-cn-hongkong.aliyuncs.com,Tool-GitHub",
      "RULE-SET        , GeositeCN_Domain                           , Country-China",
      "RULE-SET,GeoSiteMRS-cloudflare-cn,Country-China",
      "GEOSITE         , amazon@cn                                  , Country-China",
      "RULE-SET,GeoSiteMRS-synology,NAS-Synology",
      "RULE-SET        , Synology_Do_Resolve                        , NAS-Synology",
      "RULE-SET        , AqaraGlobal_Do_Resolve                     , Home-Aqara",
      // 微软共享登录、配置与遥测不随 Xbox 或网盘切换。先处理域名，再匹配客户端进程。
      "DOMAIN,login.live.com,Apps-Microsoft",
      "DOMAIN,logincdn.msauth.net,Apps-Microsoft",
      "DOMAIN,login.microsoftonline.com,Apps-Microsoft",
      "DOMAIN-SUFFIX,events.data.microsoft.com,Apps-Microsoft",
      "DOMAIN-SUFFIX,ecs.office.com,Apps-Microsoft",
      "GEOSITE,onedrive,Drive-OneDrive",
      "PROCESS-NAME,OneDrive,Drive-OneDrive",
      "PROCESS-NAME,OneDriveUpdater,Drive-OneDrive",
      // Reddit 规则集中的上传子域位于 dropbox.com 下，普通 Dropbox 服务仍走网盘组。
      "DOMAIN-SUFFIX,reddituploads.com.cdn-cf.dropbox.com,Social-Reddit",
      "RULE-SET,GeoSiteMRS-dropbox,Drive-Dropbox",
      "RULE-SET        , Dropbox_Do_Resolve                         , Drive-Dropbox",
      "RULE-SET,GeoSiteMRS-mega,Drive-MEGA",
      "RULE-SET        , MEGA_Do_Resolve                            , Drive-MEGA",
      "RULE-SET,GeoSiteMRS-imgur,Drive-Imgur",
      "RULE-SET,GeoSiteMRS-internet-archive,Drive-InternetArchive",
      "RULE-SET,WaybackMachine_IP,Drive-InternetArchive,no-resolve",
      "RULE-SET,GeoSiteMRS-paypal,Finance-PayPal",
      "RULE-SET        , Paypal_Do_Resolve                          , Finance-PayPal",
      "RULE-SET,GeoSiteMRS-wise,Finance-Wise",
      "RULE-SET        , Wise_Do_Resolve                            , Finance-Wise",
      "RULE-SET,GeoSiteMRS-binance,Crypto-Binance",
      "RULE-SET        , Binance_Do_Resolve                         , Crypto-Binance",
      "RULE-SET,GeoSiteMRS-okx,Crypto-OKX",
      "RULE-SET        , Monzo_Do_Resolve                           , Finance-Monzo",
      "RULE-SET        , Revolut_Do_Resolve                         , Finance-Revolut",
      "RULE-SET,GeoSiteMRS-ebay,Shopping-eBay",
      "RULE-SET        , eBay_Do_Resolve                            , Shopping-eBay",
      "RULE-SET,GeoSiteMRS-patreon,Shopping-Patreon",
      "RULE-SET,GeoSiteMRS-xbox,Game-Xbox",
      "DOMAIN-SUFFIX,msgamestudios.com,Game-Xbox",
      "DOMAIN-SUFFIX,xboxab.net,Game-Xbox",
      "DOMAIN-SUFFIX,xboxservice.com,Game-Xbox",
      "RULE-SET,GeoSiteMRS-playstation,Game-PlayStation",
      "RULE-SET,GeoSiteMRS-nintendo,Game-Nintendo",
      "RULE-SET        , Nintendo_Do_Resolve                        , Game-Nintendo",
      "RULE-SET,GeoSiteMRS-steam,Game-Steam",
      "RULE-SET        , Steam_Do_Resolve                           , Game-Steam",
      "DOMAIN-SUFFIX   , steamserver.net                            , Game-Steam",
      "GEOSITE         , epicgames                                  , Game-Epic",
      "RULE-SET,GeoSiteMRS-gog,Game-GOG",
      "RULE-SET        , GOG_Do_Resolve                             , Game-GOG",
      "RULE-SET,GeoSiteMRS-rockstar,Game-Rockstar",
      "RULE-SET        , RockStar_Do_Resolve                        , Game-Rockstar",
      "RULE-SET,GeoSiteMRS-ea,Game-EA-Origin",
      "RULE-SET        , EA_Do_Resolve                              , Game-EA-Origin",
      "RULE-SET,GeoSiteMRS-origin,Game-EA-Origin",
      "RULE-SET,GeoSiteMRS-ubisoft,Game-Ubisoft",
      "RULE-SET        , UBI_Do_Resolve                             , Game-Ubisoft",
      // 保留 GeoSite 中的 CDN 正则和服务专用地址。公共 AWS 区域及 API 网关留给后续规则。
      "GEOSITE,netflix,Video-Netflix",
      "DOMAIN,e13252.dscg.akamaiedge.net,Video-Netflix",
      "DOMAIN,h-netflix.online-metrix.net,Video-Netflix",
      "DOMAIN-SUFFIX,netflix.com.au,Video-Netflix",
      "DOMAIN-SUFFIX,netflixstudios.com,Video-Netflix",
      "PROCESS-NAME,com.netflix.mediaclient,Video-Netflix",
      "GEOSITE,disney,Video-DisneyPlus",
      "DOMAIN-SUFFIX,dlp-media.com,Video-DisneyPlus",
      "DOMAIN-SUFFIX,dssedge.com,Video-DisneyPlus",
      "DOMAIN,disney.my.sentry.io,Video-DisneyPlus",
      "PROCESS-NAME,com.disney.datg.videoplatforms.android.abc,Video-DisneyPlus",
      "PROCESS-NAME,com.disney.disneyplus,Video-DisneyPlus",
      // Prime Video 分类也包含购物站图片。对共享域名单独指向 Amazon。
      "DOMAIN,www.amazon.com,Apps-Amazon",
      "DOMAIN-SUFFIX,media-amazon.com,Apps-Amazon",
      "DOMAIN-SUFFIX,ssl-images-amazon.com,Apps-Amazon",
      "RULE-SET,GeoSiteMRS-primevideo,Video-PrimeVideo",
      "DOMAIN,atv-ps.amazon.com,Video-PrimeVideo",
      "DOMAIN,avodmp4s3ww-a.akamaihd.net,Video-PrimeVideo",
      "DOMAIN-SUFFIX,aiv-delivery.net,Video-PrimeVideo",
      "PROCESS-NAME,com.amazon.avod.thirdpartyclient,Video-PrimeVideo",
      "RULE-SET,GeoSiteMRS-hbo,Video-HBO",
      "DOMAIN,bcbolthboa-a.akamaihd.net,Video-HBO",
      "DOMAIN,hboasialive.akamaized.net,Video-HBO",
      "DOMAIN,hbogoprod-vod.akamaized.net,Video-HBO",
      "DOMAIN,hbogeo.cust.footprint.net,Video-HBO",
      "DOMAIN,hbolb.onwardsmg.com,Video-HBO",
      "DOMAIN,hbounify-prod.evergent.com,Video-HBO",
      "DOMAIN-WILDCARD,hboasia*-i.akamaihd.net,Video-HBO",
      "PROCESS-NAME,com.hbo.hbonow,Video-HBO",
      "RULE-SET,GeoSiteMRS-fox,Video-FOX",
      "RULE-SET        , FOXPlus_Do_Resolve                         , Video-FOX",
      "RULE-SET        , FOXNOW_Do_Resolve                          , Video-FOX",
      "RULE-SET,GeoSiteMRS-pornhub,Video-Adult",
      "RULE-SET        , Pornhub_Domain                             , Video-Adult",
      "RULE-SET,GeoSiteMRS-twitch,Live-Twitch",
      "RULE-SET        , Twitch_Do_Resolve                          , Live-Twitch",
      "RULE-SET,GeoSiteMRS-spotify,Audio-Spotify",
      "RULE-SET        , Spotify_Do_Resolve                         , Audio-Spotify",
      // 专属域名先于 Meta 的共享域名和 IP。IP 规则只匹配已有地址，避免触发无关 DNS 查询。
      "RULE-SET,GeoSiteMRS-meta-ai,AI-GlobalAI",
      "RULE-SET,GeoSiteMRS-whatsapp,Social-WhatsApp",
      "DOMAIN-SUFFIX,whatsapp.biz,Social-WhatsApp",
      "PROCESS-NAME,WhatsApp,Social-WhatsApp",
      "PROCESS-NAME,WhatsApp.exe,Social-WhatsApp",
      "RULE-SET,GeoSiteMRS-facebook,Social-Facebook",
      "RULE-SET,GeoSiteMRS-instagram,Social-Facebook",
      "RULE-SET,GeoSiteMRS-messenger,Social-Facebook",
      "DOMAIN-SUFFIX,meta.com,Social-Facebook",
      "RULE-SET,GeoIPMRS-facebook,Social-Facebook,no-resolve",
      "RULE-SET,GeoSiteMRS-reddit,Social-Reddit",
      "RULE-SET,Reddit_Do_Resolve,Social-Reddit",
      "RULE-SET,GeoSiteMRS-telegram,Social-Telegram",
      "RULE-SET,Telegram-CIDR,Social-Telegram,no-resolve",
      "DOMAIN-SUFFIX,telegramdownload.com,Social-Telegram",
      "DOMAIN-SUFFIX,legra.ph,Social-Telegram",
      "DOMAIN-SUFFIX,stel.com,Social-Telegram",
      "DOMAIN,api.swiftgram.app,Social-Telegram",
      "PROCESS-NAME,Telegram,Social-Telegram",
      "PROCESS-NAME,Telegram.exe,Social-Telegram",
      "PROCESS-NAME,telegram-desktop,Social-Telegram",
      "RULE-SET,GeoSiteMRS-line,Social-LINE",
      "RULE-SET        , Line_Do_Resolve                            , Social-LINE",
      "RULE-SET,GeoSiteMRS-discord,Social-Discord",
      "RULE-SET        , Discord_Do_Resolve                         , Social-Discord",
      "RULE-SET,GeoSiteMRS-linkedin,Social-LinkedIn",
      "RULE-SET,GeoSiteMRS-clubhouse,Social-Clubhouse",
      "RULE-SET        , Clubhouse_Do_Resolve                       , Social-Clubhouse",
      "RULE-SET        , ClubhouseIP_Do_Resolve                     , Social-Clubhouse",
      "RULE-SET,GeoSiteMRS-signal,Social-Signal",
      "RULE-SET,GeoSiteMRS-wikimedia,News-Wikipedia",
      "RULE-SET,GeoSiteMRS-apple-intelligence,AI-AppleAI",
      "RULE-SET        , AppleAI_Domain                             , AI-AppleAI",
      // OpenAI 的 GeoSite 含动态 WebSocket 主机正则。仅补充服务专属域名和客户端内的共享依赖。
      "GEOSITE,openai,AI-OpenAI",
      "DOMAIN,chat.openai.com.cdn.cloudflare.net,AI-OpenAI",
      "DOMAIN,openai-api.arkoselabs.com,AI-OpenAI",
      "AND,((OR,((DOMAIN,js.stripe.com),(DOMAIN,challenges.cloudflare.com)," +
        "(DOMAIN,cdn.workos.com),(DOMAIN,forwarder.workos.com),(DOMAIN,frontend-apps-multi-region.workos.com)," +
        "(DOMAIN,images.workoscdn.com),(DOMAIN-SUFFIX,intercom.io),(DOMAIN-SUFFIX,intercomcdn.com)))," +
        "(OR,((PROCESS-NAME,ChatGPT),(PROCESS-NAME,Codex),(PROCESS-NAME,codex)))),AI-OpenAI",
      "RULE-SET,GeoSiteMRS-xai,AI-Grok",
      "DOMAIN-SUFFIX,xai.chronosphere.io,AI-Grok",
      "RULE-SET,GeoSiteMRS-twitter,Social-Twitter",
      "RULE-SET,Twitter_Do_Resolve,Social-Twitter",
      "RULE-SET,GeoSiteMRS-anthropic,AI-Claude",
      "RULE-SET,GeoSiteMRS-google-deepmind,AI-Gemini",
      // 代码补全与实时会话独立选路。github.com 和 api.github.com 等共享登录接口留给 Tool-GitHub。
      "RULE-SET,GeoSiteMRS-github-copilot,AI-GitHubCopilot",
      "DOMAIN,origin-tracker.githubusercontent.com,AI-GitHubCopilot",
      "DOMAIN,copilot-reports.github.com,AI-GitHubCopilot",
      "DOMAIN-WILDCARD,copilot-reports-*.b01.azurefd.net,AI-GitHubCopilot",
      "DOMAIN,production-copilot-host.webpubsub.azure.com,AI-GitHubCopilot",
      "DOMAIN-WILDCARD,production-copilot-host-*.webpubsub.azure.com,AI-GitHubCopilot",
      // 微软 Copilot 对应 Bing 与海外 AI 的交集。普通搜索及 Edge 交给后面的 BingEdge。
      "AND,((RULE-SET,GeoSiteMRS-bing),(GEOSITE,category-ai-!cn)),AI-Copilot",
      "DOMAIN,sydney.bing.com,AI-Copilot",
      "DOMAIN-SUFFIX,designer.microsoft.com,AI-Copilot",
      "DOMAIN-SUFFIX,designerapp.osi.office.net,AI-Copilot",
      "DOMAIN-SUFFIX,designerapp.officeapps.live.com,AI-Copilot",
      "GEOSITE,category-ai-!cn,AI-GlobalAI",
      "RULE-SET,GeoSiteMRS-adobe,Tool-Adobe",
      "RULE-SET        , Adobe_Do_Resolve                           , Tool-Adobe",
      "RULE-SET,GeoSiteMRS-github,Tool-GitHub",
      "DOMAIN,github-atom-io-herokuapp-com.freetls.fastly.net,Tool-GitHub",
      "DOMAIN,github-cloud.s3.amazonaws.com,Tool-GitHub",
      "RULE-SET,GeoSiteMRS-bing,Tool-BingEdge",
      "RULE-SET        , MicrosoftEdge_Do_Resolve                   , Tool-BingEdge",
      "RULE-SET,GeoSiteMRS-notion,Tool-Notion",
      "DOMAIN,http-inputs-notion.splunkcloud.com,Tool-Notion",
      "RULE-SET,GeoSiteMRS-pinterest,Tool-Pinterest",
      // 不把 Google 登录、搜索、通用 API、字体和图片资源全部交给 Gemini 或 Drive。
      "DOMAIN-SUFFIX,docs.google.com,Drive-GoogleDrive",
      "DOMAIN-SUFFIX,drive.google.com,Drive-GoogleDrive",
      "DOMAIN-SUFFIX,googledrive.com,Drive-GoogleDrive",
      "DOMAIN,drive.googleapis.com,Drive-GoogleDrive",
      "DOMAIN,drive.usercontent.google.com,Drive-GoogleDrive",
      "DOMAIN,drive.googleusercontent.com,Drive-GoogleDrive",
      "DOMAIN,drive-thirdparty.googleusercontent.com,Drive-GoogleDrive",
      "PROCESS-NAME,BackupandSync,Drive-GoogleDrive",
      "PROCESS-NAME,GoogleDriveFS,Drive-GoogleDrive",
      "PROCESS-NAME,GoogleDriveFS.exe,Drive-GoogleDrive",
      "DOMAIN,music.youtube.com,Audio-YouTubeMusic",
      "RULE-SET,GeoSiteMRS-youtube,Video-YouTube",
      "RULE-SET        , YouTube_Do_Resolve                         , Video-YouTube",
      "GEOSITE         , google                                     , Apps-Google",
      "RULE-SET        , Google_Do_Resolve                          , Apps-Google",
      "GEOSITE         , amazon                                     , Apps-Amazon",
      "DOMAIN-SUFFIX,awscloud.com,Apps-Amazon",
      // Apple_Domain 包含 edgesuite.net，先匹配 Office 使用的微软专属子域。
      "DOMAIN-SUFFIX,microsoft.com.edgesuite.net,Apps-Microsoft",
      "RULE-SET        , Apple_Domain                               , Apps-Apple",
      "RULE-SET        , Apple_IP                                   , Apps-Apple",
      // 共享微软服务后置，避免抢走 Xbox、OneDrive、Copilot、GitHub 和 Bing 的连接。
      "GEOSITE,microsoft,Apps-Microsoft",
      "DOMAIN-SUFFIX,cloud.microsoft,Apps-Microsoft",
      "DOMAIN-SUFFIX,lync.com,Apps-Microsoft",
      "DOMAIN-SUFFIX,microsoftonline-p.net,Apps-Microsoft",
      "DOMAIN-SUFFIX,onmicrosoft.com,Apps-Microsoft",
      "DOMAIN-SUFFIX,microsoftusercontent.com,Apps-Microsoft",
      "DOMAIN-SUFFIX,msauthimages.net,Apps-Microsoft",
      "DOMAIN-SUFFIX,phonefactor.net,Apps-Microsoft",
      "DOMAIN-SUFFIX,msftidentity.com,Apps-Microsoft",
      "DOMAIN-SUFFIX,microsoft-com.akamaized.net,Apps-Microsoft",
      "DOMAIN-SUFFIX,msn-com.akamaized.net,Apps-Microsoft",
      "GEOIP,CN,Country-China",
      "MATCH                                                        , Final",
    ],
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
    seen[key] = true;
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
    result.rules = base.slice(0, 6).concat(collect(before), base.slice(6, -2), collect(after), base.slice(-2));
  }

  if (typeof console !== 'undefined' && console) {
    if (typeof console.info === 'function') {
      console.info('[Clash-Desktop] 策略组 ' + result['proxy-groups'].length + '，自定义规则 ' + stats.custom +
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
