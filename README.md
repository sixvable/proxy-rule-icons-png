# Clash Verge Rev 与 Stash 分流配置

两份配置都沿用原订阅的节点。按设备选择一份即可。仓库还提供[分流图标和来源](#icons)。

| 客户端 | 配置文件 | 使用方式 |
| --- | --- | --- |
| Clash Verge Rev 桌面版 | [Clash_rules_desktop.js](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Clash_rules_desktop.js) | 复制全文到「全局扩展脚本」 |
| Stash 5.1.0+（iOS / iPadOS） | [Stash-Universal.stoverride](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Stash-Universal.stoverride) | [一键导入覆写](https://link.stash.ws/install-override/raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Stash-Universal.stoverride) |

使用旧地址 `stash-release/universal.stoverride` 的设备可以继续更新[保留订阅 DNS 的兼容版](stash-universal/README.md)。需要 5.1 版的 Smart 或覆写参数时，请停用旧覆写，再从上表导入新版。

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

不添加自定义规则时无需设置。首次使用时，在对应订阅的「编辑规则」中切换到高级模式。空白配置可直接使用下方模板。已有规则时，请保留原内容，只在 `prepend` **末尾**和 `append` **开头**各加一条对应的标记。

```yaml
prepend:
  - DOMAIN,cvr-prepend-end.invalid,DIRECT
append:
  - DOMAIN,cvr-append-start.invalid,DIRECT
delete: []
```

保存后，可以回到可视化编辑器添加规则。例如将 `DOMAIN-SUFFIX,example.org,Proxy` 加到前置列表顶部。标记只用于区分来源，不写入最终配置。缺少任一标记、标记重复或次序错误时，脚本会忽略编辑器规则，防止误导入整份订阅的分流。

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
