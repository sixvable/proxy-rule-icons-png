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

### 如何区分没有匹配节点和测速超时

2026-12-15 起，桌面脚本固定保留 18 个地区组。切换订阅或更新节点时，`Proxy`、`DNS-Global` 和各业务菜单默认保留原来的地区顺序。

| 在「代理」页看到的情况 | 含义 | 可以怎么做 |
| --- | --- | --- |
| 展开地区后有具体节点，测速显示 `Timeout` | 节点在订阅中，本次测速超时。脚本不据此删组、切换国家或改走直连。 | 清除组内搜索条件后重测，或手选同地区的其他节点。 |
| 地区当前选择为「无匹配节点 · REJECT」 | 本次静态清单中没有名称匹配该地区的候选节点。选择此地区会拒绝连接。 | 到 `AllServer` 检查节点名称。下次更新匹配到节点时，该组恢复 Auto、FallBack 和手选列表。 |
| 脚本控制台提示由内核加载或匹配 | 远程、文件或带改名过滤的节点提供商尚需内核处理。脚本保留全部地区，无法预先统计数量。 | 展开地区查看实际成员。Auto 和 FallBack 在候选列表为空时走 `REJECT`。 |

在「订阅 → 全局扩展脚本 → 脚本控制台输出」查看按名称匹配的数量。例如 `Japan=2` 表示匹配到两个日本节点，即使两个都超时也会计入。数量为 0 也可能是订阅改了节点命名。不同地区可能重叠，例如新加坡节点也会计入东南亚。

首次选择时，`Proxy` 首选香港。如果静态清单没有香港节点，就按菜单顺序选择下一个有匹配节点的地区，最后使用 `AllServer`。首选台湾的 AI 服务和 Binance 缺少台湾节点时默认跟随 `Proxy`。已记住的手选出口和指定地区的规则仍指向原地区。该地区没有匹配节点时，连接会被拒绝。

如果希望缩短业务菜单，可在脚本顶部设置 `var compactBusinessMenus = true;`。这仅从业务菜单移除本次匹配数为 0 的地区，地区组本身、`Proxy` 和 `DNS-Global` 始终保留。默认值为 `false`。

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

支持 `DOMAIN`、`DOMAIN-SUFFIX`、`DOMAIN-KEYWORD`、`PROCESS-NAME`、`PROCESS-PATH`、`IP-CIDR`、`IP-CIDR6`、`SRC-IP-CIDR` 和已有的 `RULE-SET`。请使用最终配置中的策略组、静态节点或内置策略。相同条件保留第一条，未知目标或不支持的规则会跳过。固定地区的规则保留原目标，节点重新出现后无需改写规则。编辑器中的 `delete` 只处理订阅原规则。

也可以在本地脚本顶部的 `rulesByProfile` 按订阅名称配置前置规则，无需添加标记。编辑器前置规则优先于这里的规则。更新脚本前请备份个人设置。

## Stash 5.1 安装与更新

1. 保留原订阅。在「覆写」中导入上表地址，启用「通用分流｜原生订阅」。已导入同一地址时，直接更新这一份即可。
2. 停用其他完整分流覆写，重新连接。地区组默认使用 Auto，也可选择 FallBack 或具体节点。旧版用过 `*-Select` 的用户可在地区组内重新选择原节点。
3. 在覆写详情的「参数」中可以调整测速间隔（默认 5 分钟）、Auto 容差（默认 50 毫秒）和「DNS 遵循分流规则」（默认开启）。

香港、台湾、日本、新加坡和美国支持 Smart。以 `AI-OpenAI` 为例，选 `TaiWan` 会跟随台湾地区组，选 `TW-Smart` 则仅让该业务独立智能选路。需要固定出口时，请在地区组中手选具体节点。

本版启用 IPv6，替换普通 DNS 上游、策略组和规则，在原有节点 DNS 后追加阿里 DoH。关闭「DNS 遵循分流规则」后，普通 DNS 上游连接不再按分流规则选路。除 Zoom 外，MRS 规则固定到仓库提交，每 7 天检查一次。更新这些规则的版本时需同步更新覆写文件。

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
