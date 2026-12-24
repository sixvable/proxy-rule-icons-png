# Clash Verge Rev 与 Stash 分流规则

**v2026.12.24.6**　·　[选择文件](#安装)　·　[默认出口](#默认出口)　·　[分流查询](#分流查询)　·　[更新与回退](#更新与回退)

用已有订阅提供节点，按应用、网站和网络用途选择出口。桌面端使用一份跨平台脚本，移动端使用 Stash 原生覆写。两份文件共用版本号，菜单和规则会按平台调整。

## 安装

| 设备 | 最新文件 | 使用位置 |
| --- | --- | --- |
| macOS、Windows | [下载桌面 JS](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Clash_rules_desktop.js) · [查看源码](Clash_rules_desktop.js) | Clash Verge Rev 的「全局扩展脚本」 |
| iPhone、iPad | [一键导入 Stash](https://link.stash.ws/install-override/raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Stash-Universal.stoverride) · [下载覆写](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/main/Stash-Universal.stoverride) | Stash 5.1+ 的「覆写」 |

> 配置不含可用的订阅节点。先导入自己的订阅，保存旧配置，再启用对应文件。首次加载需要联网下载规则集。请使用规则模式。

### macOS 和 Windows

1. 在「订阅」中打开「全局扩展脚本」，粘贴桌面 JS 全文并保存。只启用一份完整分流脚本。如果全局扩展配置中另有 DNS、策略组或规则，先核对是否重复。
2. 应用订阅，在「代理」中检查 `Proxy` 和 `Final`。有美国节点时，Mac 用户还可以分别设置 `AI-AppleAI` 和 `News-Apple`。
3. 在「连接」中查看应用新建的连接，核对命中规则和最终节点。系统代理或 TUN 是否接管流量由客户端设置决定。

桌面脚本以 Clash Verge Rev 2.6.0 和 Mihomo 1.19.35 为验证基线。脚本根据 Verge 提供的本地控制接口识别 macOS。Windows 和无法识别的平台不启用 Mac 专属规则。可读取完整节点清单时，脚本会隐藏没有匹配节点的地区。仅因测速超时不会删组。

<details>
<summary>桌面端可选设置 · 连接详情快捷规则</summary>

在目标订阅的「编辑规则」高级模式下，保留已有手动规则。将第一条标记放在 `prepend` 的末尾，将第二条放在 `append` 的开头。空白配置可以直接使用下面的模板。

```yaml
prepend:
  - DOMAIN,cvr-prepend-end.invalid,DIRECT
append:
  - DOMAIN,cvr-append-start.invalid,DIRECT
```

之后可在连接详情中选择「设置规则」。前置例外在回环、字幕和本机直连保护之后生效。后置例外供未匹配的连接使用。两条标记必须各出现一次且顺序正确。撤销例外时删掉自定义条目即可。

桌面版保留 Apple TV 双语字幕接口，默认直连。只有本机已经运行对应字幕服务时才需要选择桥接出口。使用的回环端口为 `18767` 和 `18768`。

</details>

### iPhone 和 iPad

1. 用上表的链接导入覆写。若已通过 iCloud 使用同一份本地文件，检查版本号即可，避免重复导入。
2. 在「覆写」中启用 **通用分流｜Fake IP C**，停用旧的完整分流覆写。此文件会替换策略组、规则集和规则，保留基础配置的节点。天气等专项覆写可放在它之后。
3. 重新应用配置并检查策略组。香港、台湾、日本、新加坡和美国提供 Smart 选项。需要固定出口时选择具体节点。

| 覆写参数 | 默认值 | 作用 |
| --- | --- | --- |
| 测速间隔 | 300 秒 | 控制 Auto 和 FallBack 的按需检测 |
| 测速容差 | 50 毫秒 | 减少小幅延迟波动造成的切换 |
| DNS 遵循分流 | 开启 | 解析请求按配置的规则选择出口 |
| 规则集更新间隔 | 24 小时 | 控制远程规则集的检查频率 |

## 默认出口

下表适用于对应地区节点存在、没有沿用已保存选择的情况。切换分组后，请用新连接验证。

| 访问内容 | 策略组 | 初始选择 |
| --- | --- | --- |
| 通用代理、未分类连接 | `Proxy` / `Final` | 香港 / 跟随 `Proxy` |
| 国内流量、普通 Apple 服务、Microsoft | `Country-China` / `Apps-Apple` / `Apps-Microsoft` | 直连 |
| Google、Amazon | `Apps-Google` / `Apps-Amazon` | 跟随 `Proxy` |
| Apple 智能与 Siri | `AI-AppleAI` | macOS 和 Stash 选美国，Windows 直连 |
| Apple News 与 News+ | `News-Apple` | macOS 和 Stash 选美国，Windows 不设此组 |
| ChatGPT、Claude、通用 AI | `AI-OpenAI` / `AI-Claude` / `AI-GlobalAI` | 台湾 |
| 微软 Copilot、GitHub Copilot | `AI-Copilot` / `AI-GitHubCopilot` | 跟随 `Proxy`，可分别更改 |
| 测速、下载 | `Speedtest` / `Download` | 直连 / 跟随 `Final` |

**Apple News 的 11 项规则**覆盖 9 个新闻域名后缀和 2 个精确主机名。仅 `gateway.icloud.com` 和 `gateway.fe2.apple-dns.net` 这两个完整地址会触发新增的网关规则，子域名和 `gateway.icloud.com.cn` 不在其内。其他服务若访问相同网关，也会使用新闻组。Apple 将该网关列为共享的 [CloudKit 服务](https://support.apple.com/zh-cn/101555)。分流只控制网络出口，功能能否使用还与设备、系统、账户、地区和订阅资格有关。

**测速和下载**优先保留已有应用的专属域名。通用测速和下载清单重叠时，测速优先。国内域名分类为符合条件的测速和下载请求让行，避免被国内 IP 兜底提前接管。

**DNS 与 Fake IP** 由各平台分别配置。桌面版启用 Fake IP，国内解析使用直连，境外解析跟随 `Proxy`，并保留订阅的节点解析配置。Stash 使用原生 DNS 设置和 Fake IP 排除列表。局域网发现、授时等请求保留例外。

## 分流查询

[下载离线查询页](https://github.com/sixvable/proxy-rule-icons-png/raw/refs/heads/main/rule-explorer.html)　·　[查看更新方法](tools/README.md)

用新版 Safari、Chrome 或 Edge 打开下载的 HTML。输入域名或 IP，可并排查看 macOS、Windows、Stash 的第一条命中以及后续重叠规则。查询在浏览器本地完成，使用公开规则快照和示例节点。可自填解析 IP、ASN、协议、端口和桌面进程。实际连接以客户端记录为准。

[![两个平台上的新闻网关先命中 News-Apple，随后才是通用 Apple 规则](tools/lookup.svg)](rule-explorer.html)

<!-- ROUTE-INDEX -->

| 示例 | 查询地址 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Apple News | `gateway.icloud.com` | [News-Apple · 21](Clash_rules_desktop.js#L977) | [Apps-Apple · 149](Clash_rules_desktop.js#L1123) | [News-Apple · 16](Stash-Universal.stoverride#L3910) |
| Siri | `api-siri-prod.apple.com` | [AI-AppleAI · 19](Clash_rules_desktop.js#L975) | [Apps-Apple · 149](Clash_rules_desktop.js#L1123) | [AI-AppleAI · 14](Stash-Universal.stoverride#L3908) |
| GitHub 头像 | `github-avatars.oss-cn-hongkong.aliyuncs.com` | [Tool-GitHub · 119](Clash_rules_desktop.js#L1094) | [Tool-GitHub · 118](Clash_rules_desktop.js#L1094) | [Tool-GitHub · 100](Stash-Universal.stoverride#L3994) |
| Office 下载 | `officecdn.microsoft.com.edgesuite.net` | [Apps-Microsoft · 138](Clash_rules_desktop.js#L1119) | [Apps-Microsoft · 137](Clash_rules_desktop.js#L1119) | [Apps-Microsoft · 117](Stash-Universal.stoverride#L4011) |
| Reddit 上传 | `reddituploads.com.cdn-cf.dropbox.com` | [Drive-Dropbox · 31](Clash_rules_desktop.js#L990) | [Drive-Dropbox · 30](Clash_rules_desktop.js#L990) | [Drive-Dropbox · 26](Stash-Universal.stoverride#L3920) |
| Trae | `trae.ai` | [AI-GlobalAI · 116](Clash_rules_desktop.js#L1090) | [AI-GlobalAI · 115](Clash_rules_desktop.js#L1090) | [AI-GlobalAI · 99](Stash-Universal.stoverride#L3993) |
| MarsCode | `marscode.com` | [AI-GlobalAI · 116](Clash_rules_desktop.js#L1090) | [AI-GlobalAI · 115](Clash_rules_desktop.js#L1090) | [AI-GlobalAI · 99](Stash-Universal.stoverride#L3993) |
| 微软 Copilot | `copilot.microsoft.com` | [AI-Copilot · 114](Clash_rules_desktop.js#L1087) | [AI-Copilot · 113](Clash_rules_desktop.js#L1087) | [AI-Copilot · 97](Stash-Universal.stoverride#L3991) |
| GitHub Copilot | `api.githubcopilot.com` | [AI-GitHubCopilot · 109](Clash_rules_desktop.js#L1082) | [AI-GitHubCopilot · 108](Clash_rules_desktop.js#L1082) | [AI-GitHubCopilot · 92](Stash-Universal.stoverride#L3986) |
| 测速 | `fast.com` | [Speedtest · 24](Clash_rules_desktop.js#L981) | [Speedtest · 23](Clash_rules_desktop.js#L981) | [Speedtest · 19](Stash-Universal.stoverride#L3913) |

展开分类可查默认选择和规则位置。序号指向该组的首条配置。默认值按 macOS、Windows、Stash 顺序去重。所有来源和匹配条件都可以在离线工具中查看。

<details>
<summary>AI 与开发工具 · 12 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| AI-AppleAI | America / DIRECT | [第 17 条](Clash_rules_desktop.js#L973) | [第 18 条](Clash_rules_desktop.js#L974) | [第 12 条](Stash-Universal.stoverride#L3906) |
| AI-Claude | TaiWan | [第 102 条](Clash_rules_desktop.js#L1075) | [第 101 条](Clash_rules_desktop.js#L1075) | [第 90 条](Stash-Universal.stoverride#L3984) |
| AI-Copilot | Proxy | [第 114 条](Clash_rules_desktop.js#L1087) | [第 113 条](Clash_rules_desktop.js#L1087) | [第 97 条](Stash-Universal.stoverride#L3991) |
| AI-Gemini | Proxy | [第 108 条](Clash_rules_desktop.js#L1081) | [第 107 条](Clash_rules_desktop.js#L1081) | [第 91 条](Stash-Universal.stoverride#L3985) |
| AI-GitHubCopilot | Proxy | [第 109 条](Clash_rules_desktop.js#L1082) | [第 108 条](Clash_rules_desktop.js#L1082) | [第 92 条](Stash-Universal.stoverride#L3986) |
| AI-GlobalAI | TaiWan | [第 80 条](Clash_rules_desktop.js#L1048) | [第 79 条](Clash_rules_desktop.js#L1048) | [第 66 条](Stash-Universal.stoverride#L3960) |
| AI-Grok | Proxy | [第 105 条](Clash_rules_desktop.js#L1078) | [第 104 条](Clash_rules_desktop.js#L1078) | [第 88 条](Stash-Universal.stoverride#L3982) |
| AI-OpenAI | TaiWan | [第 101 条](Clash_rules_desktop.js#L1073) | [第 100 条](Clash_rules_desktop.js#L1073) | [第 86 条](Stash-Universal.stoverride#L3980) |
| Tool-Adobe | DIRECT | [第 117 条](Clash_rules_desktop.js#L1092) | [第 116 条](Clash_rules_desktop.js#L1092) | — |
| Tool-BingEdge | DIRECT | [第 121 条](Clash_rules_desktop.js#L1096) | [第 120 条](Clash_rules_desktop.js#L1096) | [第 102 条](Stash-Universal.stoverride#L3996) |
| Tool-GitHub | DIRECT | [第 119 条](Clash_rules_desktop.js#L1094) | [第 118 条](Clash_rules_desktop.js#L1094) | [第 100 条](Stash-Universal.stoverride#L3994) |
| Tool-Notion | DIRECT | [第 123 条](Clash_rules_desktop.js#L1098) | [第 122 条](Clash_rules_desktop.js#L1098) | — |

</details>

<details>
<summary>系统、网络与默认规则 · 12 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Apps-Amazon | Proxy | [第 60 条](Clash_rules_desktop.js#L1023) | [第 59 条](Clash_rules_desktop.js#L1023) | [第 46 条](Stash-Universal.stoverride#L3940) |
| Apps-Apple | DIRECT | [第 130 条](Clash_rules_desktop.js#L1108) | [第 17 条](Clash_rules_desktop.js#L973) | [第 108 条](Stash-Universal.stoverride#L4002) |
| Apps-Google | Proxy | [第 126 条](Clash_rules_desktop.js#L1101) | [第 125 条](Clash_rules_desktop.js#L1101) | [第 104 条](Stash-Universal.stoverride#L3998) |
| Apps-Microsoft | DIRECT | [第 28 条](Clash_rules_desktop.js#L987) | [第 27 条](Clash_rules_desktop.js#L987) | [第 23 条](Stash-Universal.stoverride#L3917) |
| Country-China | DIRECT | [第 139 条](Clash_rules_desktop.js#L1120) | [第 138 条](Clash_rules_desktop.js#L1120) | [第 118 条](Stash-Universal.stoverride#L4012) |
| DIRECT | DIRECT | [第 1 条](Clash_rules_desktop.js#L952) | [第 1 条](Clash_rules_desktop.js#L952) | [第 1 条](Stash-Universal.stoverride#L3893) |
| Download | Final | [第 160 条](Clash_rules_desktop.js#L1137) | [第 159 条](Clash_rules_desktop.js#L1137) | [第 125 条](Stash-Universal.stoverride#L4021) |
| Final | Proxy | [第 175 条](Clash_rules_desktop.js#L1157) | [第 173 条](Clash_rules_desktop.js#L1157) | [第 139 条](Stash-Universal.stoverride#L4035) |
| Proxy | HongKong | [第 14 条](Clash_rules_desktop.js#L967) | [第 14 条](Clash_rules_desktop.js#L967) | [第 9 条](Stash-Universal.stoverride#L3901) |
| REJECT | REJECT | [第 2 条](Clash_rules_desktop.js#L953) | [第 2 条](Clash_rules_desktop.js#L953) | — |
| REJECT-DROP | REJECT-DROP | [第 12 条](Clash_rules_desktop.js#L965) | [第 12 条](Clash_rules_desktop.js#L965) | [第 7 条](Stash-Universal.stoverride#L3899) |
| Speedtest | DIRECT | [第 24 条](Clash_rules_desktop.js#L981) | [第 23 条](Clash_rules_desktop.js#L981) | [第 19 条](Stash-Universal.stoverride#L3913) |

</details>

<details>
<summary>影音、直播与短视频 · 11 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Apple TV 双语字幕 | DIRECT | [第 4 条](Clash_rules_desktop.js#L955) | [第 4 条](Clash_rules_desktop.js#L955) | — |
| Audio-Spotify | Proxy | [第 78 条](Clash_rules_desktop.js#L1044) | [第 77 条](Clash_rules_desktop.js#L1044) | [第 64 条](Stash-Universal.stoverride#L3958) |
| Live-Twitch | Proxy | [第 76 条](Clash_rules_desktop.js#L1042) | [第 75 条](Clash_rules_desktop.js#L1042) | [第 62 条](Stash-Universal.stoverride#L3956) |
| Video-Adult | Proxy | [第 72 条](Clash_rules_desktop.js#L1037) | [第 71 条](Clash_rules_desktop.js#L1037) | [第 58 条](Stash-Universal.stoverride#L3952) |
| Video-AppleTV | DIRECT | [第 15 条](Clash_rules_desktop.js#L970) | [第 15 条](Clash_rules_desktop.js#L970) | [第 10 条](Stash-Universal.stoverride#L3904) |
| Video-DisneyPlus | Proxy | [第 58 条](Clash_rules_desktop.js#L1021) | [第 57 条](Clash_rules_desktop.js#L1021) | [第 44 条](Stash-Universal.stoverride#L3938) |
| Video-FOX | Proxy | [第 70 条](Clash_rules_desktop.js#L1035) | [第 69 条](Clash_rules_desktop.js#L1035) | [第 56 条](Stash-Universal.stoverride#L3950) |
| Video-HBO | Proxy | [第 67 条](Clash_rules_desktop.js#L1032) | [第 66 条](Clash_rules_desktop.js#L1032) | [第 53 条](Stash-Universal.stoverride#L3947) |
| Video-Netflix | Proxy | [第 56 条](Clash_rules_desktop.js#L1018) | [第 55 条](Clash_rules_desktop.js#L1018) | [第 42 条](Stash-Universal.stoverride#L3936) |
| Video-PrimeVideo | Proxy | [第 63 条](Clash_rules_desktop.js#L1026) | [第 62 条](Clash_rules_desktop.js#L1026) | [第 49 条](Stash-Universal.stoverride#L3943) |
| Video-YouTube | Proxy | [第 127 条](Clash_rules_desktop.js#L1103) | [第 126 条](Clash_rules_desktop.js#L1103) | [第 105 条](Stash-Universal.stoverride#L3999) |

</details>

<details>
<summary>通讯、会议与百科 · 11 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Meeting-Zoom | DIRECT | [第 22 条](Clash_rules_desktop.js#L978) | [第 21 条](Clash_rules_desktop.js#L978) | [第 17 条](Stash-Universal.stoverride#L3911) |
| News-Apple | America | [第 21 条](Clash_rules_desktop.js#L977) | — | [第 16 条](Stash-Universal.stoverride#L3910) |
| News-Wikipedia | Proxy | [第 99 条](Clash_rules_desktop.js#L1069) | [第 98 条](Clash_rules_desktop.js#L1069) | [第 84 条](Stash-Universal.stoverride#L3978) |
| Social-Discord | Proxy | [第 96 条](Clash_rules_desktop.js#L1066) | [第 95 条](Clash_rules_desktop.js#L1066) | [第 81 条](Stash-Universal.stoverride#L3975) |
| Social-Facebook | Proxy | [第 85 条](Clash_rules_desktop.js#L1055) | [第 84 条](Clash_rules_desktop.js#L1055) | [第 70 条](Stash-Universal.stoverride#L3964) |
| Social-LINE | Proxy | [第 95 条](Clash_rules_desktop.js#L1065) | [第 94 条](Clash_rules_desktop.js#L1065) | [第 80 条](Stash-Universal.stoverride#L3974) |
| Social-LinkedIn | Proxy | [第 97 条](Clash_rules_desktop.js#L1067) | [第 96 条](Clash_rules_desktop.js#L1067) | [第 82 条](Stash-Universal.stoverride#L3976) |
| Social-Reddit | Proxy | [第 89 条](Clash_rules_desktop.js#L1059) | [第 88 条](Clash_rules_desktop.js#L1059) | [第 74 条](Stash-Universal.stoverride#L3968) |
| Social-Telegram | Proxy | [第 91 条](Clash_rules_desktop.js#L1061) | [第 90 条](Clash_rules_desktop.js#L1061) | [第 76 条](Stash-Universal.stoverride#L3970) |
| Social-Twitter | Proxy | [第 106 条](Clash_rules_desktop.js#L1079) | [第 105 条](Clash_rules_desktop.js#L1079) | [第 89 条](Stash-Universal.stoverride#L3983) |
| Social-WhatsApp | Proxy | [第 81 条](Clash_rules_desktop.js#L1049) | [第 80 条](Clash_rules_desktop.js#L1049) | [第 67 条](Stash-Universal.stoverride#L3961) |

</details>

<details>
<summary>云盘、家庭设备与存储 · 4 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Drive-Dropbox | Proxy | [第 31 条](Clash_rules_desktop.js#L990) | [第 30 条](Clash_rules_desktop.js#L990) | [第 26 条](Stash-Universal.stoverride#L3920) |
| Drive-OneDrive | DIRECT | [第 29 条](Clash_rules_desktop.js#L988) | [第 28 条](Clash_rules_desktop.js#L988) | [第 24 条](Stash-Universal.stoverride#L3918) |
| Home-Aqara | DIRECT | [第 26 条](Clash_rules_desktop.js#L983) | [第 25 条](Clash_rules_desktop.js#L983) | [第 21 条](Stash-Universal.stoverride#L3915) |
| NAS-Synology | DIRECT | [第 25 条](Clash_rules_desktop.js#L982) | [第 24 条](Clash_rules_desktop.js#L982) | [第 20 条](Stash-Universal.stoverride#L3914) |

</details>

<details>
<summary>游戏、购物与金融 · 14 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Crypto-Binance | TaiWan | [第 37 条](Clash_rules_desktop.js#L996) | [第 36 条](Clash_rules_desktop.js#L996) | [第 32 条](Stash-Universal.stoverride#L3926) |
| Crypto-OKX | Proxy | [第 38 条](Clash_rules_desktop.js#L997) | [第 37 条](Clash_rules_desktop.js#L997) | [第 33 条](Stash-Universal.stoverride#L3927) |
| Finance-PayPal | Proxy | [第 33 条](Clash_rules_desktop.js#L992) | [第 32 条](Clash_rules_desktop.js#L992) | [第 28 条](Stash-Universal.stoverride#L3922) |
| Finance-Wise | Proxy | [第 36 条](Clash_rules_desktop.js#L995) | [第 35 条](Clash_rules_desktop.js#L995) | [第 31 条](Stash-Universal.stoverride#L3925) |
| Game-EA-Origin | DIRECT | [第 52 条](Clash_rules_desktop.js#L1013) | [第 51 条](Clash_rules_desktop.js#L1013) | — |
| Game-Epic | DIRECT | [第 49 条](Clash_rules_desktop.js#L1010) | [第 48 条](Clash_rules_desktop.js#L1010) | — |
| Game-GOG | DIRECT | [第 50 条](Clash_rules_desktop.js#L1011) | [第 49 条](Clash_rules_desktop.js#L1011) | — |
| Game-Nintendo | DIRECT | [第 46 条](Clash_rules_desktop.js#L1007) | [第 45 条](Clash_rules_desktop.js#L1007) | [第 39 条](Stash-Universal.stoverride#L3933) |
| Game-PlayStation | DIRECT | [第 44 条](Clash_rules_desktop.js#L1005) | [第 43 条](Clash_rules_desktop.js#L1005) | [第 37 条](Stash-Universal.stoverride#L3931) |
| Game-Rockstar | DIRECT | [第 51 条](Clash_rules_desktop.js#L1012) | [第 50 条](Clash_rules_desktop.js#L1012) | — |
| Game-Steam | DIRECT | [第 48 条](Clash_rules_desktop.js#L1009) | [第 47 条](Clash_rules_desktop.js#L1009) | [第 41 条](Stash-Universal.stoverride#L3935) |
| Game-Ubisoft | DIRECT | [第 53 条](Clash_rules_desktop.js#L1014) | [第 52 条](Clash_rules_desktop.js#L1014) | — |
| Game-Xbox | DIRECT | [第 42 条](Clash_rules_desktop.js#L1003) | [第 41 条](Clash_rules_desktop.js#L1003) | — |
| Shopping-eBay | Proxy | [第 39 条](Clash_rules_desktop.js#L998) | [第 38 条](Clash_rules_desktop.js#L998) | [第 34 条](Stash-Universal.stoverride#L3928) |

</details>

<!-- /ROUTE-INDEX -->

## 更新与回退

**v2026.12.24.6** 是两端首次统一编号的版本。按 `年.月.日.当日修订号` 递增。可在 [VERSION](VERSION)、桌面脚本首行和 Stash 的 `version` 字段核对。规则集默认每天检查更新。脚本和覆写本身需要另行更新，已有配置不会因仓库提交而自动替换。

| 文件 | 本版固定下载 | SHA-256 |
| --- | --- | --- |
| 桌面 JS | [v2026.12.24.6](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/f13ae9680111df241b5cbc19a3a45ca1cb480cbe/Clash_rules_desktop.js) | `5f544fd89ebf9da6f9599e88db181af83455bbdadf5243513fa71e9b57943cdd` |
| Stash 覆写 | [v2026.12.24.6](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/f13ae9680111df241b5cbc19a3a45ca1cb480cbe/Stash-Universal.stoverride) | `158436e1ea82320b6d7dac4e88be06b0947a13c8e5a8a6a9ebc0091ac3f1cd9a` |

更新时使用页首的最新版链接。回退时从[版本记录](https://github.com/sixvable/proxy-rule-icons-png/commits/main/VERSION)选择对应提交，按安装步骤替换同一版本的文件，或恢复自己的备份。固定链接锁定配置内容，上游在线规则数据仍按各自周期更新。

使用旧地址 `stash-release/universal.stoverride` 的设备可继续参照[兼容版说明](stash-universal/README.md)。兼容版有单独的发布流程。

## 规则与图标来源

- 域名和 IP 分类主要来自 [MetaCubeX](https://github.com/MetaCubeX/meta-rules-dat)。测速和下载使用 [Sukka](https://ruleset.skk.moe/) 的在线清单。Telegram 和 Zoom 采用各自公布的网段。各文件中的具体 URL 和内嵌条目可以在离线页的「规则来源」中查询。
- Apple 专项规则参考 [MacOverseas](https://github.com/yushu-ing/MacOverseas/blob/801cfdf294fcbcf7802dfe272beccde037b7dbab/rules.json)、[iRingo News](https://github.com/NSRingo/News/blob/4b222f8691decf799d01107ce69935f776b6acaf/template/stash.handlebars) 及 Apple 网络文档。
- 客户端说明可见 [Clash Verge Rev 全局扩展脚本](https://www.clashverge.dev/guide/script.html)、[Stash 覆写](https://stash.wiki/configuration/override)和[规则集](https://stash.wiki/rules/rule-set)。

<a id="icons"></a>

[图标目录](icons/) · [图标来源和 jsDelivr 地址](manifest.json) · [旧版配置记录](https://github.com/sixvable/proxy-rule-icons-png/tree/9bab6e49fd92d8cdc03cb7f2f262277a02402811)

图标、商标和上游数据归原权利人所有，使用时请遵循相应许可。
