# Stash 兼容版 · 保留订阅 DNS

适用于 Stash 3.6+。这份覆写沿用原订阅的节点、DNS、hosts 和 IPv6 设置，替换策略组、规则集和分流规则。需要 Smart、测速参数或统一 DNS 时，请使用[主仓库的 Stash 5.1 版](https://github.com/sixvable/proxy-rule-icons-png#readme)。两版只启用一份。

[一键导入兼容版](https://link.stash.ws/install-override/raw.githubusercontent.com/sixvable/proxy-rule-icons-png/stash-release/universal.stoverride) · [查看覆写原文](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/stash-release/universal.stoverride)

## 安装与升级

1. 选择原始订阅，导入并启用「通用分流｜保留机场 DNS」。已使用此地址的设备直接更新原覆写即可。
2. 停用其他完整分流覆写和旧的「可选｜保留原 DNS 并开启 IPv6」覆写，重新连接。
3. 检查下表中的默认项。如保留了历史选择，请在对应组手动切换一次。

## 2026-12-12 更新

| 策略组 | 默认选择 | 用法 |
| --- | --- | --- |
| `DNS-Global` | `Proxy` | 命中本组的 DNS 服务连接跟随总策略，也可指定地区、`AllServer` 或 `DIRECT`。 |
| `Proxy` | `HongKong` | 从有可用节点的地区中选择。 |
| `Meeting-Zoom` | `DIRECT` | Zoom 默认直连，也可跟随 `Proxy` 或选定地区。 |

Zoom 域名及会议 IPv4、IPv6 网段在国内通用规则之前匹配。客户端每 24 小时检查一次 [MetaCubeX 域名列表](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/zoom.list) 和 Zoom 官方会议网段（[IPv4](https://assets.zoom.us/docs/ipranges/ZoomMeetings.txt) · [IPv6](https://assets.zoom.us/docs/ipranges/ZoomMeetings-IPv6.txt)）。两条网段规则均使用 `no-resolve`。

## DNS 与地区选择

- 兼容版保留订阅的 `dns.follow-rule` 和 `proxy-server-nameserver`。Stash 内部 DNS 是否按分流规则转发取决于主配置。只切换 `DNS-Global` 不会替你开启 `follow-rule`。
- 在 `HongKong` 等地区组内可以选择 Auto、FallBack、DIRECT 或具体节点。其他地区的节点可在 `AllServer` 中查找。
- 普通 Apple TV 播放流量使用 `Video-AppleTV`。本版不包含 Mac 字幕桥接端口。

## 发布与维护

`main/stash-universal` 保存构建脚本和 [recipe.json](https://github.com/sixvable/proxy-rule-icons-png/blob/main/stash-universal/recipe.json)。GitHub Actions 每天按北京时间 06:17 的计划获取公开规则，合并、去重并编译为 MRS。通过检查后再更新 `stash-release`，实际执行时间可能延后。两份文件 `universal.stoverride` 和 `通用分流_保留机场DNS.stoverride` 的内容相同。

已编译的规则发布在 `rules-v2/`，缓存目录为 `./ruleset/universal-stash-v2/`。Zoom 的三份外部规则由客户端直接更新，不占用原有 MRS 编号。规则集的更新间隔与主覆写的刷新时间相互独立。

自动检查包括策略组引用、循环依赖、默认选择、分流顺序、Zoom 来源和本地编译的 MRS 文件解析。完整统计见 [build-report.json](https://github.com/sixvable/proxy-rule-icons-png/blob/stash-release/build-report.json)。

## 来源

公开规则来自 [Accademia/Additional_Rule_For_Clash](https://github.com/Accademia/Additional_Rule_For_Clash)、[blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script)、[MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat)，遵循各自许可。

官方文档：[覆写合并](https://stash.wiki/configuration/override)、[规则集合与 MRS](https://stash.wiki/rules/rule-set)、[策略组](https://stash.wiki/proxy-protocols/proxy-groups)、[DNS](https://stash.wiki/features/dns-server)、[高效配置](https://stash.wiki/faq/effective-stash)。
