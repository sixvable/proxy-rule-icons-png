# Clash Verge Rev 与 Stash 分流配置

两份配置都沿用原订阅的节点。按设备选择一份即可。仓库还提供[分流图标和来源](#icons)。

| 客户端 | 配置文件 | 使用方式 |
| --- | --- | --- |
| Clash Verge Rev 桌面版 | [Clash_rules_desktop.js](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Clash_rules_desktop.js) | 复制全文到「全局扩展脚本」 · [2.6.0 快捷规则](#连接详情快捷规则) |
| Stash 5.1.0+（iOS / iPadOS） | [Stash-Universal.stoverride](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Stash-Universal.stoverride) | [一键导入覆写](https://link.stash.ws/install-override/raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Stash-Universal.stoverride) |

使用旧地址 `stash-release/universal.stoverride` 的设备可以继续更新[保留订阅 DNS 的兼容版](stash-universal/README.md)。需要 5.1 版的 Smart 或覆写参数时，请停用旧覆写，再从上表导入新版。

## 分流查询

[**下载离线查询工具**](https://github.com/sixvable/proxy-rule-icons-png/raw/refs/heads/main/rule-explorer.html) · [文件页](rule-explorer.html) · [数据来源与更新方法](tools/README.md)

用新版 Safari、Chrome 或 Edge 打开保存的 `rule-explorer.html`。如果浏览器显示源码，请在文件页右上角选择 **Download raw file**。查询使用内置快照，不读取订阅、不发送查询内容。点击来源链接时才会访问对应网站。

[![Office 下载域名的匹配顺序。两端均先匹配 Apps-Microsoft，再列出 Apple 规则集中的共享后缀。](tools/lookup.svg)](rule-explorer.html)

- **模拟匹配**。粘贴域名、网址或 IP，对比两端首条命中、默认选择与后续重叠项。可补充解析 IP、协议、端口和桌面进程。
- **规则目录**。按平台、策略组或来源筛选。点击行号查看原始配置，点规则集名称查收录条目。
- **规则来源**。搜索上游作者、域名或网段，查看规则集类型、更新周期及引用位置。

以下速查表可直接在 GitHub 展开。点击策略组跳到配置对应行。规则按顺序命中，Stash 的预匹配规则优先。手动选择、解析结果和后续更新都可能影响实际连接。

<!-- ROUTE-INDEX -->

| 示例 | 查询地址 | Clash Verge Rev | Stash |
| --- | --- | --- | --- |
| GitHub 头像 | `github-avatars.oss-cn-hongkong.aliyuncs.com` | [Tool-GitHub · 32](Clash_rules_desktop.js#L311) | [Tool-GitHub · 44](Stash-Universal.stoverride#L3415) |
| Office 下载 | `officecdn.microsoft.com.edgesuite.net` | [Apps-Microsoft · 207](Clash_rules_desktop.js#L499) | [Apps-Microsoft · 254](Stash-Universal.stoverride#L3638) |
| Reddit 上传 | `reddituploads.com.cdn-cf.dropbox.com` | [Social-Reddit · 47](Clash_rules_desktop.js#L328) | [Social-Reddit · 77](Stash-Universal.stoverride#L3451) |
| Trae | `trae.ai` | [AI-GlobalAI · 179](Clash_rules_desktop.js#L469) | [AI-GlobalAI · 215](Stash-Universal.stoverride#L3596) |
| MarsCode | `marscode.com` | [AI-GlobalAI · 179](Clash_rules_desktop.js#L469) | [AI-GlobalAI · 215](Stash-Universal.stoverride#L3596) |
| 微软 Copilot | `copilot.microsoft.com` | [AI-Copilot · 174](Clash_rules_desktop.js#L464) | [AI-Copilot · 210](Stash-Universal.stoverride#L3591) |
| GitHub Copilot | `api.githubcopilot.com` | [AI-GitHubCopilot · 168](Clash_rules_desktop.js#L457) | [AI-GitHubCopilot · 204](Stash-Universal.stoverride#L3584) |
| Instagram | `www.instagram.com` | [Social-Facebook · 131](Clash_rules_desktop.js#L415) | [ShortVideo-Instagram · 147](Stash-Universal.stoverride#L3524) |
| 测速 | `fast.com` | [Speedtest · 30](Clash_rules_desktop.js#L308) | [Speedtest · 41](Stash-Universal.stoverride#L3411) |

展开下方分类可查默认选择和上游来源。序号链接指向该组首条配置，来源链接指向对应规则集。带有多个匹配条件的规则可在离线工具中逐项查看。

<details>
<summary>AI 与开发工具 · 13 组</summary>

| 策略组或动作 | 初始选择 | Clash Verge Rev | Stash |
| --- | --- | --- | --- |
| AI-AppleAI | DIRECT | [第 156 条](Clash_rules_desktop.js#L440) · [MetaCubeX apple-intelligence](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple-intelligence.list) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/AppleAI/AppleAI_Domain.yaml) | [第 187 条](Stash-Universal.stoverride#L3566) · [MetaCubeX apple-intelligence](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple-intelligence.list) |
| AI-Claude | TaiWan | [第 166 条](Clash_rules_desktop.js#L454) · [MetaCubeX anthropic](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/anthropic.list) | [第 202 条](Stash-Universal.stoverride#L3581) · [MetaCubeX anthropic](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/anthropic.list) |
| AI-Copilot | Proxy | [第 174 条](Clash_rules_desktop.js#L464) · [MetaCubeX bing](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/bing.list) · [GeoSite category-ai-!cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.list) | [第 210 条](Stash-Universal.stoverride#L3591) · [MetaCubeX bing](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/bing.list) · [MetaCubeX category-ai-!cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.list) |
| AI-Gemini | Proxy | [第 167 条](Clash_rules_desktop.js#L455) · [MetaCubeX google-deepmind](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/google-deepmind.list) | [第 203 条](Stash-Universal.stoverride#L3582) · [MetaCubeX google-deepmind](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/google-deepmind.list) |
| AI-GitHubCopilot | Proxy | [第 168 条](Clash_rules_desktop.js#L457) · [MetaCubeX github-copilot](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/github-copilot.list) | [第 204 条](Stash-Universal.stoverride#L3584) · [MetaCubeX github-copilot](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/github-copilot.list) |
| AI-GlobalAI | TaiWan | [第 125 条](Clash_rules_desktop.js#L409) · [MetaCubeX meta-ai](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/meta-ai.list) · [GeoSite category-ai-!cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.list) | [第 158 条](Stash-Universal.stoverride#L3536) · [MetaCubeX meta-ai](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/meta-ai.list) · [MetaCubeX category-ai-!cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.list) |
| AI-Grok | Proxy | [第 162 条](Clash_rules_desktop.js#L450) · [MetaCubeX xai](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/xai.list) | [第 195 条](Stash-Universal.stoverride#L3574) · [MetaCubeX xai](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/xai.list) |
| AI-OpenAI | TaiWan | [第 158 条](Clash_rules_desktop.js#L443) · [GeoSite openai](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.list) | [第 191 条](Stash-Universal.stoverride#L3570) · [MetaCubeX openai](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.list) |
| Tool-Adobe | DIRECT | [第 180 条](Clash_rules_desktop.js#L470) · [MetaCubeX adobe](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/adobe.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Adobe/Adobe.yaml) | — |
| Tool-BingEdge | DIRECT | [第 185 条](Clash_rules_desktop.js#L475) · [MetaCubeX bing](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/bing.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/MicrosoftEdge/MicrosoftEdge.yaml) | [第 222 条](Stash-Universal.stoverride#L3604) · [MetaCubeX bing](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/bing.list) |
| Tool-GitHub | DIRECT | [第 32 条](Clash_rules_desktop.js#L311) · [MetaCubeX github](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/github.list) | [第 44 条](Stash-Universal.stoverride#L3415) · [MetaCubeX github](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/github.list) |
| Tool-Notion | DIRECT | [第 187 条](Clash_rules_desktop.js#L477) · [MetaCubeX notion](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/notion.list) | — |
| Tool-Pinterest | Proxy | [第 189 条](Clash_rules_desktop.js#L479) · [MetaCubeX pinterest](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/pinterest.list) | — |

</details>

<details>
<summary>系统、网络与默认规则 · 17 组</summary>

| 策略组或动作 | 初始选择 | Clash Verge Rev | Stash |
| --- | --- | --- | --- |
| Apps-Amazon | Proxy | [第 99 条](Clash_rules_desktop.js#L382) · [GeoSite amazon](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/amazon.list) | [第 126 条](Stash-Universal.stoverride#L3503) · [MetaCubeX amazon](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/amazon.list) |
| Apps-Apple | DIRECT | [第 208 条](Clash_rules_desktop.js#L500) · [Accademia Apple_Domain](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/Apple/Apple_Domain.yaml) · [Accademia Apple_IP](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/Apple/Apple_IP.yaml) | [第 255 条](Stash-Universal.stoverride#L3639) · [本仓库 081](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/081-Apps-Apple-domain.mrs) |
| Apps-Google | Proxy | [第 203 条](Clash_rules_desktop.js#L494) · [GeoSite google](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/google.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Google/Google.yaml) | [第 241 条](Stash-Universal.stoverride#L3624) · [MetaCubeX google](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/google.list) · [本仓库 079](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/079-Apps-Google-domain.mrs) · [本仓库 079](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/079-Apps-Google-ip0.mrs) |
| Apps-Microsoft | DIRECT | [第 39 条](Clash_rules_desktop.js#L319) · [GeoSite microsoft](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/microsoft.list) | [第 68 条](Stash-Universal.stoverride#L3441) · [MetaCubeX microsoft](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/microsoft.list) |
| Country-China | DIRECT | [第 33 条](Clash_rules_desktop.js#L312) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/GeositeCN/GeositeCN_Domain.yaml) · [MetaCubeX cloudflare-cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cloudflare-cn.list) · [GeoSite amazon@cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/amazon@cn.list) · 内置 GeoIP | [第 45 条](Stash-Universal.stoverride#L3417) · [本仓库 GeositeCN_Domain](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/GeositeCN_Domain.mrs) · [MetaCubeX cloudflare-cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cloudflare-cn.list) · [MetaCubeX amazon@cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/amazon@cn.list) · 内置 GeoIP |
| DIRECT | DIRECT | [第 1 条](Clash_rules_desktop.js#L278) | [第 1 条](Stash-Universal.stoverride#L3370) |
| DNS-China | DIRECT | [第 21 条](Clash_rules_desktop.js#L298) · [Accademia ChinaDNS_Domain](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/ChinaDNS/ChinaDNS_Domain.yaml) · [Accademia ChinaDNS_IP](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/ChinaDNS/ChinaDNS_IP.yaml) | [第 32 条](Stash-Universal.stoverride#L3401) · [本仓库 006](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/006-DNS-China-domain.mrs) · [本仓库 008](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/008-DNS-China-ip0.mrs) |
| DNS-Global | Proxy | [第 22 条](Clash_rules_desktop.js#L299) · [Accademia GlobalDNS_Domain](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/GlobalDNS/GlobalDNS_Domain.yaml) · [Accademia GlobalDNS_IP](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/GlobalDNS/GlobalDNS_IP.yaml) | [第 33 条](Stash-Universal.stoverride#L3402) · [本仓库 007](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/007-DNS-Global-domain.mrs) · [本仓库 009](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/009-DNS-Global-ip0.mrs) |
| Final | Proxy | [第 222 条](Clash_rules_desktop.js#L515) | [第 269 条](Stash-Universal.stoverride#L3653) |
| NTP-China | DIRECT | [第 26 条](Clash_rules_desktop.js#L303) · 内置 GeoIP | [第 37 条](Stash-Universal.stoverride#L3406) · 内置 GeoIP |
| NTP-Global | DIRECT | [第 25 条](Clash_rules_desktop.js#L302) · 内置 GeoIP | [第 36 条](Stash-Universal.stoverride#L3405) · 内置 GeoIP |
| Network-LAN | DIRECT | [第 7 条](Clash_rules_desktop.js#L284) · [GeoSite private](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Lan/Lan.yaml) | [第 2 条](Stash-Universal.stoverride#L3371) · [本仓库 001](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/001-Network-LAN-domain.mrs) · [本仓库 001](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/001-Network-LAN-ip0.mrs) |
| Protection-HTTPDNS | REJECT-DROP | [第 9 条](Clash_rules_desktop.js#L286) · [MetaCubeX category-httpdns-cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-httpdns-cn.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/BlockHttpDNS/BlockHttpDNS.yaml) | [第 5 条](Stash-Universal.stoverride#L3374) · [MetaCubeX category-httpdns-cn](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-httpdns-cn.list) · [本仓库 002](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/002-Protection-HTTPDNS-ip0.mrs) |
| Protection-Hijacking | REJECT-DROP | [第 11 条](Clash_rules_desktop.js#L288) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Hijacking/Hijacking.yaml) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/HijackingPlus/HijackingPlus.yaml) | [第 8 条](Stash-Universal.stoverride#L3377) · [本仓库 003](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/003-Protection-Hijacking-domain.mrs) · [本仓库 003](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/003-Protection-Hijacking-ip0.mrs) |
| REJECT | REJECT | [第 2 条](Clash_rules_desktop.js#L279) | — |
| REJECT-DROP | REJECT-DROP | [第 13 条](Clash_rules_desktop.js#L290) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/PreRepairEasyPrivacy/PreRepairEasyPrivacy_REJECT.yaml) | [第 15 条](Stash-Universal.stoverride#L3384) · [本仓库 004](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/004-REJECT-DROP-domain.mrs) |
| Speedtest | DIRECT | [第 30 条](Clash_rules_desktop.js#L308) · [GeoSite category-speedtest](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-speedtest.list) | [第 41 条](Stash-Universal.stoverride#L3411) · [MetaCubeX category-speedtest](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-speedtest.list) |

</details>

<details>
<summary>影音、直播与短视频 · 14 组</summary>

| 策略组或动作 | 初始选择 | Clash Verge Rev | Stash |
| --- | --- | --- | --- |
| Apple TV 双语字幕 | DIRECT | [第 4 条](Clash_rules_desktop.js#L281) | — |
| Audio-Spotify | Proxy | [第 123 条](Clash_rules_desktop.js#L406) · [MetaCubeX spotify](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/spotify.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Spotify/Spotify.yaml) | [第 154 条](Stash-Universal.stoverride#L3531) · [MetaCubeX spotify](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/spotify.list) · [本仓库 050](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/050-Audio-Spotify-ip0.mrs) |
| Audio-YouTubeMusic | Proxy | [第 200 条](Clash_rules_desktop.js#L491) | [第 234 条](Stash-Universal.stoverride#L3617) |
| Live-Twitch | Proxy | [第 121 条](Clash_rules_desktop.js#L404) · [MetaCubeX twitch](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/twitch.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Twitch/Twitch.yaml) | [第 150 条](Stash-Universal.stoverride#L3527) · [MetaCubeX twitch](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/twitch.list) · [本仓库 049](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/049-Live-Twitch-ip0.mrs) |
| ShortVideo-Instagram | Proxy | — | [第 147 条](Stash-Universal.stoverride#L3524) · [MetaCubeX instagram](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/instagram.list) |
| ShortVideo-TikTok | Proxy | — | [第 216 条](Stash-Universal.stoverride#L3598) · [本仓库 047](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/047-ShortVideo-TikTok-domain.mrs) |
| Video-Adult | Proxy | [第 119 条](Clash_rules_desktop.js#L402) · [MetaCubeX pornhub](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/pornhub.list) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/Pornhub/Pornhub_Domain.yaml) | [第 143 条](Stash-Universal.stoverride#L3520) · [MetaCubeX pornhub](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/pornhub.list) · [本仓库 046](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/046-Video-Adult-domain.mrs) |
| Video-AppleTV | DIRECT | [第 14 条](Clash_rules_desktop.js#L291) · [MetaCubeX apple-tvplus](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple-tvplus.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/AppleTV/AppleTV.yaml) | [第 26 条](Stash-Universal.stoverride#L3395) · [MetaCubeX apple-tvplus](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple-tvplus.list) |
| Video-DisneyPlus | Proxy | [第 93 条](Clash_rules_desktop.js#L375) · [GeoSite disney](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/disney.list) | [第 121 条](Stash-Universal.stoverride#L3497) · [MetaCubeX disney](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/disney.list) |
| Video-FOX | Proxy | [第 116 条](Clash_rules_desktop.js#L399) · [MetaCubeX fox](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/fox.list) · [blackmatrix7 FOXPlus](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/FOXPlus/FOXPlus.yaml) · [blackmatrix7 FOXNOW](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/FOXNOW/FOXNOW.yaml) | [第 141 条](Stash-Universal.stoverride#L3518) · [MetaCubeX fox](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/fox.list) · [本仓库 045](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/045-Video-FOX-domain.mrs) |
| Video-HBO | Proxy | [第 107 条](Clash_rules_desktop.js#L390) · [MetaCubeX hbo](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/hbo.list) | [第 133 条](Stash-Universal.stoverride#L3510) · [MetaCubeX hbo](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/hbo.list) |
| Video-Netflix | Proxy | [第 87 条](Clash_rules_desktop.js#L369) · [GeoSite netflix](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/netflix.list) | [第 112 条](Stash-Universal.stoverride#L3488) · [MetaCubeX netflix](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/netflix.list) |
| Video-PrimeVideo | Proxy | [第 102 条](Clash_rules_desktop.js#L385) · [MetaCubeX primevideo](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/primevideo.list) | [第 129 条](Stash-Universal.stoverride#L3506) · [MetaCubeX primevideo](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/primevideo.list) |
| Video-YouTube | Proxy | [第 201 条](Clash_rules_desktop.js#L492) · [MetaCubeX youtube](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/youtube.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/YouTube/YouTube.yaml) | [第 235 条](Stash-Universal.stoverride#L3618) · [MetaCubeX youtube](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/youtube.list) · [本仓库 077](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/077-Video-YouTube-ip0.mrs) |

</details>

<details>
<summary>通讯、会议与百科 · 12 组</summary>

| 策略组或动作 | 初始选择 | Clash Verge Rev | Stash |
| --- | --- | --- | --- |
| Meeting-Zoom | DIRECT | [第 27 条](Clash_rules_desktop.js#L304) · [MetaCubeX zoom](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/zoom.list) · [Zoom IPv4](https://assets.zoom.us/docs/ipranges/ZoomMeetings.txt) · [Zoom IPv6](https://assets.zoom.us/docs/ipranges/ZoomMeetings-IPv6.txt) | [第 38 条](Stash-Universal.stoverride#L3408) · [MetaCubeX zoom](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/zoom.list) · [Zoom IPv4](https://assets.zoom.us/docs/ipranges/ZoomMeetings.txt) · [Zoom IPv6](https://assets.zoom.us/docs/ipranges/ZoomMeetings-IPv6.txt) |
| News-Wikipedia | Proxy | [第 155 条](Clash_rules_desktop.js#L439) · [MetaCubeX wikimedia](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/wikimedia.list) | [第 186 条](Stash-Universal.stoverride#L3564) · [MetaCubeX wikimedia](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/wikimedia.list) |
| Social-Clubhouse | Proxy | [第 151 条](Clash_rules_desktop.js#L435) · [MetaCubeX clubhouse](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/clubhouse.list) · [blackmatrix7 Clubhouse](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Clubhouse/Clubhouse.yaml) · [blackmatrix7 ClubhouseIP](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/ClubhouseIP/ClubhouseIP.yaml) | [第 182 条](Stash-Universal.stoverride#L3560) · [MetaCubeX clubhouse](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/clubhouse.list) · [本仓库 058](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/058-Social-Clubhouse-domain.mrs) · [本仓库 058](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/058-Social-Clubhouse-ip0.mrs) |
| Social-Discord | Proxy | [第 148 条](Clash_rules_desktop.js#L432) · [MetaCubeX discord](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/discord.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Discord/Discord.yaml) | [第 177 条](Stash-Universal.stoverride#L3555) · [MetaCubeX discord](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/discord.list) |
| Social-Facebook | Proxy | [第 130 条](Clash_rules_desktop.js#L414) · [MetaCubeX facebook](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/facebook.list) · [MetaCubeX instagram](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/instagram.list) · [MetaCubeX messenger](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/messenger.list) · [MetaCubeX facebook](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/facebook.list) | [第 161 条](Stash-Universal.stoverride#L3539) · [MetaCubeX facebook](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/facebook.list) · [MetaCubeX messenger](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/messenger.list) · [MetaCubeX facebook](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/facebook.list) |
| Social-LINE | Proxy | [第 146 条](Clash_rules_desktop.js#L430) · [MetaCubeX line](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/line.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Line/Line.yaml) | [第 174 条](Stash-Universal.stoverride#L3552) · [MetaCubeX line](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/line.list) · [本仓库 055](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/055-Social-LINE-ip0.mrs) |
| Social-LinkedIn | Proxy | [第 150 条](Clash_rules_desktop.js#L434) · [MetaCubeX linkedin](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/linkedin.list) | [第 181 条](Stash-Universal.stoverride#L3559) · [MetaCubeX linkedin](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/linkedin.list) |
| Social-Reddit | Proxy | [第 47 条](Clash_rules_desktop.js#L328) · [MetaCubeX reddit](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/reddit.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Reddit/Reddit.yaml) | [第 77 条](Stash-Universal.stoverride#L3451) · [MetaCubeX reddit](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/reddit.list) |
| Social-Signal | Proxy | [第 154 条](Clash_rules_desktop.js#L438) · [MetaCubeX signal](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/signal.list) | [第 185 条](Stash-Universal.stoverride#L3563) · [MetaCubeX signal](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/signal.list) |
| Social-Telegram | Proxy | [第 137 条](Clash_rules_desktop.js#L421) · [MetaCubeX telegram](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/telegram.list) · [Telegram](https://core.telegram.org/resources/cidr.txt) | [第 168 条](Stash-Universal.stoverride#L3546) · [MetaCubeX telegram](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/telegram.list) · [Telegram](https://core.telegram.org/resources/cidr.txt) |
| Social-Twitter | Proxy | [第 164 条](Clash_rules_desktop.js#L452) · [MetaCubeX twitter](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/twitter.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Twitter/Twitter.yaml) | [第 197 条](Stash-Universal.stoverride#L3576) · [MetaCubeX twitter](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/twitter.list) · [本仓库 064](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/064-Social-Twitter-ip0.mrs) |
| Social-WhatsApp | Proxy | [第 126 条](Clash_rules_desktop.js#L410) · [MetaCubeX whatsapp](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/whatsapp.list) | [第 159 条](Stash-Universal.stoverride#L3537) · [MetaCubeX whatsapp](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/whatsapp.list) |

</details>

<details>
<summary>云盘、家庭设备与存储 · 8 组</summary>

| 策略组或动作 | 初始选择 | Clash Verge Rev | Stash |
| --- | --- | --- | --- |
| Drive-Dropbox | Proxy | [第 48 条](Clash_rules_desktop.js#L329) · [MetaCubeX dropbox](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/dropbox.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Dropbox/Dropbox.yaml) | [第 78 条](Stash-Universal.stoverride#L3452) · [MetaCubeX dropbox](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/dropbox.list) |
| Drive-GoogleDrive | Proxy | [第 190 条](Clash_rules_desktop.js#L481) | [第 227 条](Stash-Universal.stoverride#L3610) |
| Drive-Imgur | Proxy | [第 52 条](Clash_rules_desktop.js#L333) · [MetaCubeX imgur](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/imgur.list) | [第 83 条](Stash-Universal.stoverride#L3457) · [MetaCubeX imgur](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/imgur.list) |
| Drive-InternetArchive | Proxy | [第 53 条](Clash_rules_desktop.js#L334) · [MetaCubeX internet-archive](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/internet-archive.list) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/WaybackMachine/WaybackMachine_IP.yaml) | [第 84 条](Stash-Universal.stoverride#L3458) · [MetaCubeX internet-archive](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/internet-archive.list) · [本仓库 020](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/020-Drive-InternetArchive-ip0.mrs) |
| Drive-MEGA | Proxy | [第 50 条](Clash_rules_desktop.js#L331) · [MetaCubeX mega](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/mega.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/MEGA/MEGA.yaml) | [第 81 条](Stash-Universal.stoverride#L3455) · [MetaCubeX mega](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/mega.list) · [本仓库 018](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/018-Drive-MEGA-ip0.mrs) |
| Drive-OneDrive | DIRECT | [第 44 条](Clash_rules_desktop.js#L324) · [GeoSite onedrive](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/onedrive.list) | [第 73 条](Stash-Universal.stoverride#L3446) · [MetaCubeX onedrive](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/onedrive.list) |
| Home-Aqara | DIRECT | [第 38 条](Clash_rules_desktop.js#L317) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/Aqara/AqaraGlobal.yaml) | [第 60 条](Stash-Universal.stoverride#L3432) · [本仓库 015](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/015-Home-Aqara-domain.mrs) · [本仓库 015](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/015-Home-Aqara-ip0.mrs) |
| NAS-Synology | DIRECT | [第 36 条](Clash_rules_desktop.js#L315) · [MetaCubeX synology](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/synology.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Synology/Synology.yaml) | [第 57 条](Stash-Universal.stoverride#L3429) · [MetaCubeX synology](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/synology.list) · [本仓库 014](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/014-NAS-Synology-domain.mrs) |

</details>

<details>
<summary>游戏、购物与金融 · 17 组</summary>

| 策略组或动作 | 初始选择 | Clash Verge Rev | Stash |
| --- | --- | --- | --- |
| Crypto-Binance | TaiWan | [第 59 条](Clash_rules_desktop.js#L340) · [MetaCubeX binance](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/binance.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Binance/Binance.yaml) | [第 90 条](Stash-Universal.stoverride#L3464) · [MetaCubeX binance](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/binance.list) · [本仓库 025](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/025-Crypto-Binance-domain.mrs) |
| Crypto-OKX | Proxy | [第 61 条](Clash_rules_desktop.js#L342) · [MetaCubeX okx](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/okx.list) | [第 92 条](Stash-Universal.stoverride#L3466) · [MetaCubeX okx](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/okx.list) |
| Finance-Monzo | Proxy | [第 62 条](Clash_rules_desktop.js#L343) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/VirtualFinance/Monzo.yaml) | [第 93 条](Stash-Universal.stoverride#L3467) |
| Finance-PayPal | Proxy | [第 55 条](Clash_rules_desktop.js#L336) · [MetaCubeX paypal](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/paypal.list) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/VirtualFinance/Paypal.yaml) | [第 86 条](Stash-Universal.stoverride#L3460) · [MetaCubeX paypal](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/paypal.list) |
| Finance-Revolut | Proxy | [第 63 条](Clash_rules_desktop.js#L344) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/VirtualFinance/Revolut.yaml) | [第 95 条](Stash-Universal.stoverride#L3469) |
| Finance-Wise | Proxy | [第 57 条](Clash_rules_desktop.js#L338) · [MetaCubeX wise](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/wise.list) · [Accademia](https://cdn.jsdelivr.net/gh/Accademia/Additional_Rule_For_Clash@latest/VirtualFinance/Wise.yaml) | [第 88 条](Stash-Universal.stoverride#L3462) · [MetaCubeX wise](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/wise.list) |
| Game-EA-Origin | DIRECT | [第 82 条](Clash_rules_desktop.js#L363) · [MetaCubeX ea](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/ea.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/EA/EA.yaml) · [MetaCubeX origin](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/origin.list) | — |
| Game-Epic | DIRECT | [第 77 条](Clash_rules_desktop.js#L358) · [GeoSite epicgames](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/epicgames.list) | — |
| Game-GOG | DIRECT | [第 78 条](Clash_rules_desktop.js#L359) · [MetaCubeX gog](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gog.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Gog/Gog.yaml) | — |
| Game-Nintendo | DIRECT | [第 72 条](Clash_rules_desktop.js#L353) · [MetaCubeX nintendo](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/nintendo.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Nintendo/Nintendo.yaml) | [第 100 条](Stash-Universal.stoverride#L3475) · [MetaCubeX nintendo](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/nintendo.list) |
| Game-PlayStation | DIRECT | [第 71 条](Clash_rules_desktop.js#L352) · [MetaCubeX playstation](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/playstation.list) | [第 99 条](Stash-Universal.stoverride#L3474) · [MetaCubeX playstation](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/playstation.list) |
| Game-Rockstar | DIRECT | [第 80 条](Clash_rules_desktop.js#L361) · [MetaCubeX rockstar](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/rockstar.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Rockstar/Rockstar.yaml) | — |
| Game-Steam | DIRECT | [第 74 条](Clash_rules_desktop.js#L355) · [MetaCubeX steam](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/steam.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/Steam/Steam.yaml) | [第 105 条](Stash-Universal.stoverride#L3480) · [MetaCubeX steam](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/steam.list) · [本仓库 035](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/035-Game-Steam-domain.mrs) · [本仓库 035](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v2/035-Game-Steam-ip0.mrs) |
| Game-Ubisoft | DIRECT | [第 85 条](Clash_rules_desktop.js#L366) · [MetaCubeX ubisoft](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/ubisoft.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/UBI/UBI.yaml) | — |
| Game-Xbox | DIRECT | [第 67 条](Clash_rules_desktop.js#L348) · [MetaCubeX xbox](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/xbox.list) | — |
| Shopping-Patreon | Proxy | [第 66 条](Clash_rules_desktop.js#L347) · [MetaCubeX patreon](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/patreon.list) | [第 98 条](Stash-Universal.stoverride#L3472) · [MetaCubeX patreon](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/patreon.list) |
| Shopping-eBay | Proxy | [第 64 条](Clash_rules_desktop.js#L345) · [MetaCubeX ebay](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/ebay.list) · [blackmatrix7](https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@latest/rule/Clash/eBay/eBay.yaml) | [第 96 条](Stash-Universal.stoverride#L3470) · [MetaCubeX ebay](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/ebay.list) · [本仓库 030](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/8aa695e8d3834873b4a62a3e53c932b430bf2c7e/rules-v3/030-Shopping-eBay-domain.mrs) |

</details>

<!-- /ROUTE-INDEX -->

## 默认出口

| 策略组 | 默认选择 | 使用建议 |
| --- | --- | --- |
| `DNS-Global` | `Proxy` | 切换 `Proxy` 的地区时，命中该组的 DNS 连接同步切换。单独更改某个应用的策略不会改变这个选择。 |
| `Proxy` | `HongKong` | 桌面脚本初始化时会跳过未匹配到节点的地区。Stash 缺少香港节点时请手动改选。 |
| `Meeting-Zoom` | `DIRECT` | Zoom 会议默认直连。需要代理时，可单独选择 `Proxy` 或某个地区。 |
| `Crypto-Binance` | `TaiWan` | 可独立选择其他地区。 |

**升级后请检查一次策略组。** 如果客户端记住了原先的选择，请手动将 `DNS-Global` 切到 `Proxy`。即使当前出口同为香港，直接选 `HongKong` 也不会跟随以后对 `Proxy` 的调整。

Zoom 规则在国内通用分流之前匹配，使用 [MetaCubeX 域名规则](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/zoom.list) 和 Zoom 官方会议网段（[IPv4](https://assets.zoom.us/docs/ipranges/ZoomMeetings.txt) · [IPv6](https://assets.zoom.us/docs/ipranges/ZoomMeetings-IPv6.txt)），更新间隔为 24 小时。网段规则使用 `no-resolve`，避免为了匹配 IP 额外解析域名。

## Clash Verge Rev 安装与更新

1. 保留原订阅，备份已有扩展。将 [JS 源码](Clash_rules_desktop.js) 全文粘贴到「全局扩展脚本」，把「全局扩展配置」设为 `{}`。
2. 停用重复替换策略组、DNS 或规则的旧扩展，保存并重新加载本地配置。无需重新拉取订阅。
3. 在规则模式下检查上表中的策略组。手动粘贴的脚本需要再次粘贴才能升级，在线规则集会按各自的间隔更新。

脚本保留原节点、代理提供商和节点域名解析设置。缺少可用的节点 DNS 时补入阿里 DoH。普通海外 DNS 上游使用 `#DNS-Global`，国内域名和直连解析另有策略。

Apple TV 字幕功能可选。未运行字幕工具时，请将「Apple TV 双语字幕」保留在 `DIRECT`。本机 `18767` 为直连出口，`18768` 为字幕桥接端口。

### 桌面版默认选择与菜单顺序

桌面版的 9 个 `Game-*` 组和 Zoom 默认直连。Grok、Gemini、微软 Copilot 和 GitHub Copilot 默认跟随 `Proxy`。OpenAI、Claude、GlobalAI 和 Binance 首选台湾。菜单位置与默认选择相互独立。Clash Verge Rev 会记住手动选择，升级后已有策略组可能沿用原出口。

所有跨地区菜单（含 `Final`、`DNS-Global` 和 Zoom）都会列出本次订阅匹配到的全部地区，使用同一顺序。

1. `Proxy`（主代理组自身跳过此项）
2. 香港 → 台湾 → 日本 → 新加坡 → 美国 → 韩国 → 东南亚 → 英国 → 加拿大 → 澳大利亚 → 德国 → 法国 → 荷兰 → 欧洲 → 大洋洲 → 西亚 → 南美洲 → 非洲
3. `AllServer`，再列出该组原有的 `Final`、`REJECT`、`REJECT-DROP`、`PASS` 等选项
4. `DIRECT`

纯静态订阅的地区组内部按 Auto → FallBack → 具体节点 → `DIRECT` 排列。使用节点提供商时，内核会把提供商节点追加到固定选项后。

### 桌面版如何分流

在规则模式下，连接采用第一条匹配的规则。可以在「连接」中查看目标域名、命中规则和实际出口。同一应用的登录、内容和支付可能分别使用不同服务。

| 连接 | 策略组与匹配范围 |
| --- | --- |
| 微软 Copilot | `AI-Copilot` 匹配 Bing 与海外 AI 分类的交集，另补 Sydney 和 Designer。普通 Bing 搜索与 Edge 服务走 `Tool-BingEdge`，微软共享登录走 `Apps-Microsoft`。 |
| GitHub Copilot | `AI-GitHubCopilot` 匹配代码建议、专用实时连接和用量报告。GitHub 网页、登录与通用 `api.github.com` 走 `Tool-GitHub`。 |
| 其他 AI | OpenAI、Claude、Grok、Gemini 和 Apple 智能优先匹配各自的组。AI Studio、NotebookLM 和 Antigravity 归入 Gemini。Meta AI 和其他命中海外 AI 分类的服务走 `AI-GlobalAI`。 |
| 共享服务 | Stripe 脚本、Cloudflare 验证等仅在识别出 ChatGPT 或 Codex 进程时随 OpenAI。Google 登录、通用 API 和公共图片由 Google 组处理。Drive、OneDrive 和 Xbox 各自匹配专用服务。 |
| 通讯 | WhatsApp 和 Meta AI 优先于 Facebook 的共享网段。Instagram、Messenger 归入 Facebook。Telegram 使用域名、客户端进程和[官方 IPv4 / IPv6 网段](https://core.telegram.org/resources/cidr.txt)。 |
| 视频和测速 | Netflix、Disney+、Prime Video、HBO 按服务和专用 CDN 匹配。Amazon 商城图片和通用 AWS 地址由 Amazon 组处理。国内外测速站及 Fast.com 优先走 `Speedtest`。 |
| 工具和资料 | Notion、Signal、Internet Archive 和 Wikimedia 使用各自的域名规则。Wikipedia 组也覆盖 Wikimedia Commons 和 Wikidata。 |

域名和网段优先使用 [MetaCubeX](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo) 的 MRS 文件。OpenAI、Netflix 等使用 GeoSite 保留正则匹配。仍需额外覆盖的规则沿用 [blackmatrix7](https://github.com/blackmatrix7/ios_rule_script) 和 [Accademia](https://github.com/Accademia/Additional_Rule_For_Clash)。桌面脚本配置的在线规则集和地理数据库每 24 小时检查更新。首次加载时需要能通过 `Proxy` 下载新规则集。

升级时如有自定义 `RULE-SET`，请核对名称。旧的 `Copilot_Domain`、`Gemini_Domain`、`OpenAI_Do_Resolve` 等已移除。手动指定单个网站的出口时，可直接将域名指向上表中的策略组。

### 何时精简地区组

桌面脚本按本次订阅中匹配到的节点名称决定是否显示地区。切换订阅或更新后会重新计算，`AllServer` 始终保留。

| 节点情况 | 地区和菜单如何变化 |
| --- | --- |
| 静态清单中匹配数为 0 | 移除地区组及配套的 Auto、FallBack，并从 `Proxy`、`DNS-Global` 和业务菜单中移除该地区。下次匹配到节点时自动恢复。 |
| 匹配到至少 1 个节点，包括全部测速超时 | 保留地区、Auto、FallBack 和节点列表。可以展开重测或手选节点。 |
| 有远程、文件或需要额外改名、过滤的节点提供商 | 脚本无法确定完整清单，保留全部 18 个地区，由内核加载和匹配节点。 |

在「订阅 → 全局扩展脚本 → 脚本控制台输出」查看匹配数量和本次精简的地区名单。例如 `Japan=2` 表示有两个匹配节点，即使两个都超时也会计入。若看到 `Japan=0`，可在 `AllServer` 核对节点是否改名。订阅端临时下架和永久移除在本次清单里都表现为缺少节点。

**出口与回退保护**

- `Proxy` 首选香港。未匹配到香港节点时，按上面的顺序选下一个有节点的地区，最后使用 `AllServer`。台湾地区缺失时，原本首选台湾的 AI 服务和 Binance 默认跟随 `Proxy`。
- Auto 和 FallBack 没有候选节点时使用 `REJECT`。静态清单中没有任何可用节点名称时，`AllServer` 也只提供 `REJECT`。
- 手动规则、节点 DNS 或链式代理显式引用已精简的地区及其自动组时，仅在生成的配置中将对应出口设为 `REJECT`。地区重新出现后恢复原引用。若之前在菜单里手选的地区消失，请检查客户端当前选择。

在 Node.js 18 或更高版本运行 `node --test tests/clash-desktop.test.js` 可用模拟节点离线验证上述行为。

### 在「编辑规则」中添加例外（可选）

每份需要自定义规则的订阅只需设置一次。只用内置分流可跳过本节。

#### 连接详情快捷规则

从 [Clash Verge Rev 2.6.0](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.6.0) 起，可以从一条连接直接为**当前订阅**添加例外。使用本仓库的全局 JS 时，请先加上下面的两条标记。

**首次设置**　在「订阅」中右键目标订阅，选择「编辑规则」→「高级」。空白配置可粘贴下方模板并保存。已有规则时保留原内容，只在 `prepend` **末尾**和 `append` **开头**各放一条对应标记，不要重复添加。

```yaml
prepend:
  - DOMAIN,cvr-prepend-end.invalid,DIRECT
append:
  - DOMAIN,cvr-append-start.invalid,DIRECT
delete: []
```

**添加和验证**

1. 在规则模式下访问目标网站。打开「连接」，找到对应请求，在连接详情中点「设置规则…」。
2. 选择匹配对象和出口，点「添加并应用」。只想改变一个主机时，选「域名」→「仅此域名」。例如为 `example.org` 选择 `Proxy`，会在前置列表顶部新增 `DOMAIN,example.org,Proxy`。
3. 到「规则」中搜索该域名，确认规则和顺序。重新建立连接后，在「连接」中核对命中规则和实际出口。离线查询工具只展示仓库快照，不包含本地例外。

域名规则会覆盖所选主机的所有路径。选择主域名还会影响子域名。按进程、源 IP 或目标 IP 网段匹配时，先确认范围，避免影响同一进程访问的其他网站或共用 IP 的服务。

**修改或撤销**　同一匹配条件再次打开时可更换出口，点「保存并应用」会保留原位置。撤销时，回到该订阅的「编辑规则」，移除相应的手动规则并保存，保留两条标记。

#### 手动规则的顺序

也可以在可视化编辑器中将 `DOMAIN-SUFFIX,example.org,Proxy` 加到前置列表顶部。两条标记只用于区分规则来源，不进入最终配置。若已保存却在「规则」中找不到例外，请先核对当前订阅。缺少标记、标记重复或顺序错误时，脚本会忽略编辑器规则，防止引入订阅自带的分流。

| 位置 | 匹配顺序 |
| --- | --- |
| `prepend` 标记之前 | 回环、字幕桥接和本地固定规则之后，其他内置规则之前 |
| 两个标记之间 | 订阅自带规则，全部忽略 |
| `append` 标记之后 | 内置业务规则之后，`GEOIP,CN` 和 `MATCH` 之前 |

支持 `DOMAIN`、`DOMAIN-SUFFIX`、`DOMAIN-KEYWORD`、`PROCESS-NAME`、`PROCESS-PATH`、`IP-CIDR`、`IP-CIDR6`、`SRC-IP-CIDR` 和已有的 `RULE-SET`。请使用最终配置中的策略组、静态节点或内置策略。相同条件保留第一条，未知目标或不支持的规则会跳过。固定地区的规则在该地区被精简期间使用 `REJECT`，恢复后无需手动改写。编辑器中的 `delete` 只处理订阅原规则。

也可以在本地脚本顶部的 `rulesByProfile` 按订阅名称配置前置规则，无需添加标记。编辑器前置规则优先于这里的规则。更新脚本前请备份个人设置。

## Stash 5.1 安装与更新

1. 保留原订阅。在「覆写」中导入上表地址，启用「通用分流｜原生订阅」。已导入同一地址时，直接更新这一份即可。
2. 停用其他完整分流覆写，重新连接。地区组默认使用 Auto，也可选择 FallBack 或具体节点。旧版用过 `*-Select` 的用户可在地区组内重新选择原节点。
3. 在覆写详情的「参数」中可以调整测速间隔（默认 5 分钟）、Auto 容差（默认 50 毫秒）和「DNS 遵循分流规则」（默认开启）。

香港、台湾、日本、新加坡和美国支持 Smart。以 `AI-OpenAI` 为例，选 `TaiWan` 会跟随台湾地区组，选 `TW-Smart` 则仅让该业务独立智能选路。需要固定出口时，请在地区组中手选具体节点。

### Stash 的默认出口和匹配范围

| 策略组 | 初始选择 | 匹配范围 |
| --- | --- | --- |
| Steam、PlayStation、Nintendo、Zoom | `DIRECT` | 手机端保留这三个游戏组。Zoom 会议域名和网段仍优先匹配。 |
| `AI-Grok`、`AI-Gemini` | `Proxy` | Gemini 包含 AI Studio、NotebookLM 和 Antigravity。Google 登录、通用 API、图片和云盘分开处理。 |
| `AI-Copilot` | `Proxy` | 微软 Copilot、Sydney 和 Designer。普通 Bing、Edge 和微软登录各走原有服务组。 |
| `AI-GitHubCopilot` | `Proxy` | GitHub Copilot 专用域名、实时连接与用量报告。普通 GitHub 网页和 API 走 `Tool-GitHub`。 |
| OpenAI、Claude、GlobalAI、Binance | `TaiWan` | Meta AI 和其他命中海外 AI 分类的服务走 GlobalAI。Instagram 仍有独立的短视频组。 |

**更新后请核对原有选择。** 覆写把初始选择排在首位，已记住的手动选择可能继续生效。其余地区按香港、台湾、日本、新加坡、美国等顺序排列。跨地区菜单和 `Final` 保留全部 18 个地区及 `AllServer`。直连未作为初始选择时排在末尾。Stash 使用固定地区菜单，某个地区没有节点时请手动改选。

测速规则优先于国内通用规则和 Netflix。Prime Video 与 Amazon 商城、通用 AWS 地址分开。Telegram 使用专用域名和[官方 IPv4 / IPv6 网段](https://core.telegram.org/resources/cidr.txt)。[iOS 不支持按进程匹配](https://stash.wiki/rules/rule-types)，共享支付、验证和客服域名按通用规则分流。

### 规则与 DNS 更新

[MetaCubeX 的 MRS 规则](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)以及 Zoom 和 Telegram 官方网段每 24 小时检查更新。部分基础和补充规则固定到仓库提交，每 7 天检查一次，切换版本时需更新覆写。若订阅的节点 DNS 策略引用了旧规则集，请核对名称。

本版启用 IPv6，替换普通 DNS 上游、策略组和规则，在原有节点 DNS 后追加阿里 DoH。关闭「DNS 遵循分流规则」后，普通 DNS 上游连接不再按分流规则选路。

在仓库根目录运行 `python3 tests/test_stash.py` 可离线检查菜单、默认值、规则引用和优先级。解析覆写需要 PyYAML 或 Ruby。

## jsDelivr

```text
https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/<name>.png
```

## Icons

| Name | PNG | Source |
| --- | --- | --- |
| region-asean | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/region-asean.png) | [source](https://cdn.jsdelivr.net/gh/lipis/flag-icons@main/flags/1x1/asean.svg) |
| region-north-america | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/region-north-america.png) | [source](https://commons.wikimedia.org/wiki/Special:FilePath/North_America_(orthographic_projection).svg) |
| region-east-asia | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/region-east-asia.png) | [source](https://commons.wikimedia.org/wiki/Special:FilePath/East_Asia_(orthographic_projection).svg) |
| region-west-asia | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/region-west-asia.png) | [source](https://commons.wikimedia.org/wiki/Special:FilePath/Western_Asia_(orthographic_projection).svg) |
| app-synology | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/app-synology.png) | [source](https://cdn.jsdelivr.net/gh/selfhst/icons/svg/synology.svg) |
| drive-dropbox | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-dropbox.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/dropbox.svg) |
| drive-mega | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-mega.png) | [source](https://cdn.jsdelivr.net/gh/selfhst/icons/svg/mega.svg) |
| drive-imgur | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-imgur.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/imgur.svg) |
| drive-internet-archive | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/drive-internet-archive.png) | [source](https://cdn.jsdelivr.net/gh/selfhst/icons/svg/internet-archive.svg) |
| finance-wise | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/finance-wise.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/wise.svg) |
| crypto-binance | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/crypto-binance.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/binance.svg) |
| crypto-okx | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/crypto-okx.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/okx.svg) |
| finance-monzo | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/finance-monzo.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/monzo.svg) |
| finance-revolut | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/finance-revolut.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/revolut.svg) |
| shopping-ebay | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/shopping-ebay.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/ebay.svg) |
| shopping-patreon | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/shopping-patreon.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/patreon.svg) |
| game-gog | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/game-gog.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/gogdotcom.svg) |
| game-rockstar | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/game-rockstar.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/rockstargames.svg) |
| game-ea | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/game-ea.png) | [source](https://cdn.jsdelivr.net/gh/selfhst/icons/svg/electronic-arts.svg) |
| game-ubisoft | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/game-ubisoft.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/ubisoft.svg) |
| short-kuaishou | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/short-kuaishou.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/kuaishou.svg) |
| showip-xiaohongshu | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/showip-xiaohongshu.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/xiaohongshu.svg) |
| showip-xigua | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/showip-xigua.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/bytedance.svg) |
| showip-tieba | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/showip-tieba.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/baidu.svg) |
| showip-douban | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/showip-douban.png) | [source](https://cdn.jsdelivr.net/gh/simple-icons/simple-icons@master/icons/douban.svg) |
| social-reddit | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/social-reddit.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/reddit.svg) |
| social-whatsapp | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/social-whatsapp.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/whatsapp.svg) |
| social-signal | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/social-signal.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/signal.svg) |
| news-wikipedia | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/news-wikipedia.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/wikipedia.svg) |
| ai-grok | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/ai-grok.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/grok.svg) |
| ai-gemini | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/ai-gemini.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/google-gemini.svg) |
| tool-adobe | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/tool-adobe.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/adobe.svg) |
| tool-pinterest | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/tool-pinterest.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/pinterest.svg) |
| remote-rustdesk | [png](https://cdn.jsdelivr.net/gh/sixvable/proxy-rule-icons-png@main/icons/remote-rustdesk.png) | [source](https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/rustdesk.svg) |
