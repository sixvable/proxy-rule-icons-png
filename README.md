# Clash Verge Rev 与 Stash 分流规则

**v2026.12.31.3**　·　[选择文件](#安装)　·　[默认出口](#默认出口)　·　[分流查询](#分流查询)　·　[更新与回退](#更新与回退)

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
| Apple TV 点播、直播及播放会话 | `Video-AppleTV` | 直连 |
| Apple 智能与 Siri | `AI-AppleAI` | macOS 和 Stash 选美国，Windows 直连 |
| Apple News 与 News+ | `News-Apple` | macOS 和 Stash 选美国，Windows 不设此组 |
| ChatGPT、Claude、通用 AI | `AI-OpenAI` / `AI-Claude` / `AI-GlobalAI` | 台湾 |
| 微软 Copilot、GitHub Copilot | `AI-Copilot` / `AI-GitHubCopilot` | 跟随 `Proxy`，可分别更改 |
| 测速、下载 | `Speedtest` / `Download` | 直连 / 跟随 `Final` |

**macOS、iPhone 和 iPad 上的 Siri 与 Apple 智能** 使用 `AI-AppleAI`。两份配置都按后缀匹配 `cp4.cloudflare.com`、`apple-relay.apple.com`、`apple-relay.cloudflare.com`、`apple-relay.fastly-edge.com` 和 `apple-relay.mask.apple-dns.net`。

只有 macOS 额外按进程匹配 `assistantd`、`Siri`、`SiriPreferenceExtension`、`BlackPowderInferenceExtension`、`generativeexperiencesd` 和 `modelmanagerd`。这些规则排在通用 Apple 规则之前。

`ls.apple.com`、`mask.icloud.com`、`mask-h2.icloud.com`、`mask-api.icloud.com`、`mask-api.fe.apple-dns.net`、`mask.apple-dns.net` 和 `mask-t.apple-dns.net` 及其子域名也走 `AI-AppleAI`。这一选择会影响地图、天气、定位和 iCloud 私密代理的相关连接。原有的 `mask-api.fe2.apple-dns.net` 仍按完整主机名匹配。

**Apple TV** 的点播和直播都由 `Video-AppleTV` 选路。播放会话补充匹配 `sps-media.apple.com`、`sps-media-anon.itunes.apple.com`、`play-edge-anon.itunes.apple.com` 和 `play-anon.itunes.apple.com`。桌面端的 `uts-api` 和 `hls-amt` 继续使用双语字幕策略，Stash 上这两个域名跟随视频组。

仅 `vod-ap-aoc.tv.apple.com` 和 `vod-ap1-aoc.tv.apple.com` 指定 Cloudflare DoH，`vod-ak`、`vod-fa` 和 `linear` 沿用原 DNS 策略。桌面端的专用解析跟随视频组。Stash 请保持「DNS 遵循分流规则」开启，所有访问 `cloudflare-dns.com:443` 的连接都会使用视频组，通用上游 `1.1.1.1` 和 `8.8.8.8` 仍走 `Proxy`。切换出口后，已有连接与缓存可能暂时保留原结果。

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
| Apple News | `gateway.icloud.com` | [News-Apple · 40](Clash_rules_desktop.js#L1005) | [Apps-Apple · 156](Clash_rules_desktop.js#L1152) | [News-Apple · 30](Stash-Universal.stoverride#L3933) |
| Siri | `api-siri-prod.apple.com` | [AI-AppleAI · 32](Clash_rules_desktop.js#L995) | [Apps-Apple · 156](Clash_rules_desktop.js#L1152) | [AI-AppleAI · 28](Stash-Universal.stoverride#L3931) |
| GitHub 头像 | `github-avatars.oss-cn-hongkong.aliyuncs.com` | [Tool-GitHub · 138](Clash_rules_desktop.js#L1123) | [Tool-GitHub · 125](Clash_rules_desktop.js#L1123) | [Tool-GitHub · 114](Stash-Universal.stoverride#L4017) |
| Office 下载 | `officecdn.microsoft.com.edgesuite.net` | [Apps-Microsoft · 157](Clash_rules_desktop.js#L1148) | [Apps-Microsoft · 144](Clash_rules_desktop.js#L1148) | [Apps-Microsoft · 131](Stash-Universal.stoverride#L4034) |
| Reddit 上传 | `reddituploads.com.cdn-cf.dropbox.com` | [Drive-Dropbox · 50](Clash_rules_desktop.js#L1019) | [Drive-Dropbox · 37](Clash_rules_desktop.js#L1019) | [Drive-Dropbox · 40](Stash-Universal.stoverride#L3943) |
| Trae | `trae.ai` | [AI-GlobalAI · 135](Clash_rules_desktop.js#L1119) | [AI-GlobalAI · 122](Clash_rules_desktop.js#L1119) | [AI-GlobalAI · 113](Stash-Universal.stoverride#L4016) |
| MarsCode | `marscode.com` | [AI-GlobalAI · 135](Clash_rules_desktop.js#L1119) | [AI-GlobalAI · 122](Clash_rules_desktop.js#L1119) | [AI-GlobalAI · 113](Stash-Universal.stoverride#L4016) |
| 微软 Copilot | `copilot.microsoft.com` | [AI-Copilot · 133](Clash_rules_desktop.js#L1116) | [AI-Copilot · 120](Clash_rules_desktop.js#L1116) | [AI-Copilot · 111](Stash-Universal.stoverride#L4014) |
| GitHub Copilot | `api.githubcopilot.com` | [AI-GitHubCopilot · 128](Clash_rules_desktop.js#L1111) | [AI-GitHubCopilot · 115](Clash_rules_desktop.js#L1111) | [AI-GitHubCopilot · 106](Stash-Universal.stoverride#L4009) |
| 测速 | `fast.com` | [Speedtest · 43](Clash_rules_desktop.js#L1010) | [Speedtest · 30](Clash_rules_desktop.js#L1010) | [Speedtest · 33](Stash-Universal.stoverride#L3936) |

展开分类可查默认选择和规则位置。序号指向该组的首条配置。默认值按 macOS、Windows、Stash 顺序去重。所有来源和匹配条件都可以在离线工具中查看。

<details>
<summary>AI 与开发工具 · 12 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| AI-AppleAI | America / DIRECT | [第 24 条](Clash_rules_desktop.js#L986) | [第 25 条](Clash_rules_desktop.js#L994) | [第 20 条](Stash-Universal.stoverride#L3923) |
| AI-Claude | TaiWan | [第 121 条](Clash_rules_desktop.js#L1104) | [第 108 条](Clash_rules_desktop.js#L1104) | [第 104 条](Stash-Universal.stoverride#L4007) |
| AI-Copilot | Proxy | [第 133 条](Clash_rules_desktop.js#L1116) | [第 120 条](Clash_rules_desktop.js#L1116) | [第 111 条](Stash-Universal.stoverride#L4014) |
| AI-Gemini | Proxy | [第 127 条](Clash_rules_desktop.js#L1110) | [第 114 条](Clash_rules_desktop.js#L1110) | [第 105 条](Stash-Universal.stoverride#L4008) |
| AI-GitHubCopilot | Proxy | [第 128 条](Clash_rules_desktop.js#L1111) | [第 115 条](Clash_rules_desktop.js#L1111) | [第 106 条](Stash-Universal.stoverride#L4009) |
| AI-GlobalAI | TaiWan | [第 99 条](Clash_rules_desktop.js#L1077) | [第 86 条](Clash_rules_desktop.js#L1077) | [第 80 条](Stash-Universal.stoverride#L3983) |
| AI-Grok | Proxy | [第 124 条](Clash_rules_desktop.js#L1107) | [第 111 条](Clash_rules_desktop.js#L1107) | [第 102 条](Stash-Universal.stoverride#L4005) |
| AI-OpenAI | TaiWan | [第 120 条](Clash_rules_desktop.js#L1102) | [第 107 条](Clash_rules_desktop.js#L1102) | [第 100 条](Stash-Universal.stoverride#L4003) |
| Tool-Adobe | DIRECT | [第 136 条](Clash_rules_desktop.js#L1121) | [第 123 条](Clash_rules_desktop.js#L1121) | — |
| Tool-BingEdge | DIRECT | [第 140 条](Clash_rules_desktop.js#L1125) | [第 127 条](Clash_rules_desktop.js#L1125) | [第 116 条](Stash-Universal.stoverride#L4019) |
| Tool-GitHub | DIRECT | [第 138 条](Clash_rules_desktop.js#L1123) | [第 125 条](Clash_rules_desktop.js#L1123) | [第 114 条](Stash-Universal.stoverride#L4017) |
| Tool-Notion | DIRECT | [第 142 条](Clash_rules_desktop.js#L1127) | [第 129 条](Clash_rules_desktop.js#L1127) | — |

</details>

<details>
<summary>系统、网络与默认规则 · 12 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Apps-Amazon | Proxy | [第 79 条](Clash_rules_desktop.js#L1052) | [第 66 条](Clash_rules_desktop.js#L1052) | [第 60 条](Stash-Universal.stoverride#L3963) |
| Apps-Apple | DIRECT | [第 149 条](Clash_rules_desktop.js#L1137) | [第 24 条](Clash_rules_desktop.js#L993) | [第 122 条](Stash-Universal.stoverride#L4025) |
| Apps-Google | Proxy | [第 145 条](Clash_rules_desktop.js#L1130) | [第 132 条](Clash_rules_desktop.js#L1130) | [第 118 条](Stash-Universal.stoverride#L4021) |
| Apps-Microsoft | DIRECT | [第 47 条](Clash_rules_desktop.js#L1016) | [第 34 条](Clash_rules_desktop.js#L1016) | [第 37 条](Stash-Universal.stoverride#L3940) |
| Country-China | DIRECT | [第 158 条](Clash_rules_desktop.js#L1149) | [第 145 条](Clash_rules_desktop.js#L1149) | [第 132 条](Stash-Universal.stoverride#L4035) |
| DIRECT | DIRECT | [第 1 条](Clash_rules_desktop.js#L957) | [第 1 条](Clash_rules_desktop.js#L957) | [第 1 条](Stash-Universal.stoverride#L3901) |
| Download | Final | [第 179 条](Clash_rules_desktop.js#L1166) | [第 166 条](Clash_rules_desktop.js#L1166) | [第 139 条](Stash-Universal.stoverride#L4044) |
| Final | Proxy | [第 194 条](Clash_rules_desktop.js#L1186) | [第 180 条](Clash_rules_desktop.js#L1186) | [第 153 条](Stash-Universal.stoverride#L4058) |
| Proxy | HongKong | [第 21 条](Clash_rules_desktop.js#L979) | [第 21 条](Clash_rules_desktop.js#L979) | [第 17 条](Stash-Universal.stoverride#L3918) |
| REJECT | REJECT | [第 2 条](Clash_rules_desktop.js#L958) | [第 2 条](Clash_rules_desktop.js#L958) | [第 8 条](Stash-Universal.stoverride#L3908) |
| REJECT-DROP | REJECT-DROP | [第 12 条](Clash_rules_desktop.js#L970) | [第 12 条](Clash_rules_desktop.js#L970) | [第 7 条](Stash-Universal.stoverride#L3907) |
| Speedtest | DIRECT | [第 43 条](Clash_rules_desktop.js#L1010) | [第 30 条](Clash_rules_desktop.js#L1010) | [第 33 条](Stash-Universal.stoverride#L3936) |

</details>

<details>
<summary>影音、直播与短视频 · 11 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Apple TV 双语字幕 | DIRECT | [第 4 条](Clash_rules_desktop.js#L960) | [第 4 条](Clash_rules_desktop.js#L960) | — |
| Audio-Spotify | Proxy | [第 97 条](Clash_rules_desktop.js#L1073) | [第 84 条](Clash_rules_desktop.js#L1073) | [第 78 条](Stash-Universal.stoverride#L3981) |
| Live-Twitch | Proxy | [第 95 条](Clash_rules_desktop.js#L1071) | [第 82 条](Clash_rules_desktop.js#L1071) | [第 76 条](Stash-Universal.stoverride#L3979) |
| Video-Adult | Proxy | [第 91 条](Clash_rules_desktop.js#L1066) | [第 78 条](Clash_rules_desktop.js#L1066) | [第 72 条](Stash-Universal.stoverride#L3975) |
| Video-AppleTV | DIRECT | [第 22 条](Clash_rules_desktop.js#L982) | [第 22 条](Clash_rules_desktop.js#L982) | [第 16 条](Stash-Universal.stoverride#L3917) |
| Video-DisneyPlus | Proxy | [第 77 条](Clash_rules_desktop.js#L1050) | [第 64 条](Clash_rules_desktop.js#L1050) | [第 58 条](Stash-Universal.stoverride#L3961) |
| Video-FOX | Proxy | [第 89 条](Clash_rules_desktop.js#L1064) | [第 76 条](Clash_rules_desktop.js#L1064) | [第 70 条](Stash-Universal.stoverride#L3973) |
| Video-HBO | Proxy | [第 86 条](Clash_rules_desktop.js#L1061) | [第 73 条](Clash_rules_desktop.js#L1061) | [第 67 条](Stash-Universal.stoverride#L3970) |
| Video-Netflix | Proxy | [第 75 条](Clash_rules_desktop.js#L1047) | [第 62 条](Clash_rules_desktop.js#L1047) | [第 56 条](Stash-Universal.stoverride#L3959) |
| Video-PrimeVideo | Proxy | [第 82 条](Clash_rules_desktop.js#L1055) | [第 69 条](Clash_rules_desktop.js#L1055) | [第 63 条](Stash-Universal.stoverride#L3966) |
| Video-YouTube | Proxy | [第 146 条](Clash_rules_desktop.js#L1132) | [第 133 条](Clash_rules_desktop.js#L1132) | [第 119 条](Stash-Universal.stoverride#L4022) |

</details>

<details>
<summary>通讯、会议与百科 · 11 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Meeting-Zoom | DIRECT | [第 41 条](Clash_rules_desktop.js#L1007) | [第 28 条](Clash_rules_desktop.js#L1007) | [第 31 条](Stash-Universal.stoverride#L3934) |
| News-Apple | America | [第 40 条](Clash_rules_desktop.js#L1005) | — | [第 30 条](Stash-Universal.stoverride#L3933) |
| News-Wikipedia | Proxy | [第 118 条](Clash_rules_desktop.js#L1098) | [第 105 条](Clash_rules_desktop.js#L1098) | [第 98 条](Stash-Universal.stoverride#L4001) |
| Social-Discord | Proxy | [第 115 条](Clash_rules_desktop.js#L1095) | [第 102 条](Clash_rules_desktop.js#L1095) | [第 95 条](Stash-Universal.stoverride#L3998) |
| Social-Facebook | Proxy | [第 104 条](Clash_rules_desktop.js#L1084) | [第 91 条](Clash_rules_desktop.js#L1084) | [第 84 条](Stash-Universal.stoverride#L3987) |
| Social-LINE | Proxy | [第 114 条](Clash_rules_desktop.js#L1094) | [第 101 条](Clash_rules_desktop.js#L1094) | [第 94 条](Stash-Universal.stoverride#L3997) |
| Social-LinkedIn | Proxy | [第 116 条](Clash_rules_desktop.js#L1096) | [第 103 条](Clash_rules_desktop.js#L1096) | [第 96 条](Stash-Universal.stoverride#L3999) |
| Social-Reddit | Proxy | [第 108 条](Clash_rules_desktop.js#L1088) | [第 95 条](Clash_rules_desktop.js#L1088) | [第 88 条](Stash-Universal.stoverride#L3991) |
| Social-Telegram | Proxy | [第 110 条](Clash_rules_desktop.js#L1090) | [第 97 条](Clash_rules_desktop.js#L1090) | [第 90 条](Stash-Universal.stoverride#L3993) |
| Social-Twitter | Proxy | [第 125 条](Clash_rules_desktop.js#L1108) | [第 112 条](Clash_rules_desktop.js#L1108) | [第 103 条](Stash-Universal.stoverride#L4006) |
| Social-WhatsApp | Proxy | [第 100 条](Clash_rules_desktop.js#L1078) | [第 87 条](Clash_rules_desktop.js#L1078) | [第 81 条](Stash-Universal.stoverride#L3984) |

</details>

<details>
<summary>云盘、家庭设备与存储 · 4 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Drive-Dropbox | Proxy | [第 50 条](Clash_rules_desktop.js#L1019) | [第 37 条](Clash_rules_desktop.js#L1019) | [第 40 条](Stash-Universal.stoverride#L3943) |
| Drive-OneDrive | DIRECT | [第 48 条](Clash_rules_desktop.js#L1017) | [第 35 条](Clash_rules_desktop.js#L1017) | [第 38 条](Stash-Universal.stoverride#L3941) |
| Home-Aqara | DIRECT | [第 45 条](Clash_rules_desktop.js#L1012) | [第 32 条](Clash_rules_desktop.js#L1012) | [第 35 条](Stash-Universal.stoverride#L3938) |
| NAS-Synology | DIRECT | [第 44 条](Clash_rules_desktop.js#L1011) | [第 31 条](Clash_rules_desktop.js#L1011) | [第 34 条](Stash-Universal.stoverride#L3937) |

</details>

<details>
<summary>游戏、购物与金融 · 14 组</summary>

| 策略组或动作 | 初始选择 | macOS | Windows | Stash |
| --- | --- | --- | --- | --- |
| Crypto-Binance | TaiWan | [第 56 条](Clash_rules_desktop.js#L1025) | [第 43 条](Clash_rules_desktop.js#L1025) | [第 46 条](Stash-Universal.stoverride#L3949) |
| Crypto-OKX | Proxy | [第 57 条](Clash_rules_desktop.js#L1026) | [第 44 条](Clash_rules_desktop.js#L1026) | [第 47 条](Stash-Universal.stoverride#L3950) |
| Finance-PayPal | Proxy | [第 52 条](Clash_rules_desktop.js#L1021) | [第 39 条](Clash_rules_desktop.js#L1021) | [第 42 条](Stash-Universal.stoverride#L3945) |
| Finance-Wise | Proxy | [第 55 条](Clash_rules_desktop.js#L1024) | [第 42 条](Clash_rules_desktop.js#L1024) | [第 45 条](Stash-Universal.stoverride#L3948) |
| Game-EA-Origin | DIRECT | [第 71 条](Clash_rules_desktop.js#L1042) | [第 58 条](Clash_rules_desktop.js#L1042) | — |
| Game-Epic | DIRECT | [第 68 条](Clash_rules_desktop.js#L1039) | [第 55 条](Clash_rules_desktop.js#L1039) | — |
| Game-GOG | DIRECT | [第 69 条](Clash_rules_desktop.js#L1040) | [第 56 条](Clash_rules_desktop.js#L1040) | — |
| Game-Nintendo | DIRECT | [第 65 条](Clash_rules_desktop.js#L1036) | [第 52 条](Clash_rules_desktop.js#L1036) | [第 53 条](Stash-Universal.stoverride#L3956) |
| Game-PlayStation | DIRECT | [第 63 条](Clash_rules_desktop.js#L1034) | [第 50 条](Clash_rules_desktop.js#L1034) | [第 51 条](Stash-Universal.stoverride#L3954) |
| Game-Rockstar | DIRECT | [第 70 条](Clash_rules_desktop.js#L1041) | [第 57 条](Clash_rules_desktop.js#L1041) | — |
| Game-Steam | DIRECT | [第 67 条](Clash_rules_desktop.js#L1038) | [第 54 条](Clash_rules_desktop.js#L1038) | [第 55 条](Stash-Universal.stoverride#L3958) |
| Game-Ubisoft | DIRECT | [第 72 条](Clash_rules_desktop.js#L1043) | [第 59 条](Clash_rules_desktop.js#L1043) | — |
| Game-Xbox | DIRECT | [第 61 条](Clash_rules_desktop.js#L1032) | [第 48 条](Clash_rules_desktop.js#L1032) | — |
| Shopping-eBay | Proxy | [第 58 条](Clash_rules_desktop.js#L1027) | [第 45 条](Clash_rules_desktop.js#L1027) | [第 48 条](Stash-Universal.stoverride#L3951) |

</details>

<!-- /ROUTE-INDEX -->

## 更新与回退

**v2026.12.31.3** 将 Stash 的五个 Apple 智能中继域名改为后缀匹配，新增七条定位和私密代理域名后缀规则，统一走 `AI-AppleAI`。保留原有 Fake IP、DNS、UDP 和策略组选项。桌面脚本仅同步版本号。

**v2026.12.31.2** 扩展 macOS 上的 Siri、Apple 智能、地理服务和私密代理分流。Fake IP 例外与 UDP 策略保持不变。Windows 规则不变，Stash 仅同步版本号。

**v2026.12.28.1** 同步 Apple TV 播放会话和点播解析，补入 7 条斗鱼 P2P 精确拦截规则。

**v2026.12.24.6** 是两端首次统一编号的版本。按 `年.月.日.当日修订号` 递增。可在 [VERSION](VERSION)、桌面脚本首行和 Stash 的 `version` 字段核对。规则集默认每天检查更新。脚本和覆写本身需要另行更新，已有配置不会因仓库提交而自动替换。

| 文件 | 上版固定下载 | SHA-256 |
| --- | --- | --- |
| 桌面 JS | [v2026.12.31.2](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/63e0bb89e1f8811ead37ce9de4a2dd2dfe93fb6a/Clash_rules_desktop.js) | `cc8711f76e356fec286a4764aa0992507b070b3e73c287bffd02beac753361c9` |
| Stash 覆写 | [v2026.12.31.2](https://raw.githubusercontent.com/sixvable/proxy-rule-icons-png/63e0bb89e1f8811ead37ce9de4a2dd2dfe93fb6a/Stash-Universal.stoverride) | `fdb41011250592d630617300b33ce7df478c41f6725006e07c3a506d9599ecce` |

更新时使用页首的最新版链接。回退时从[版本记录](https://github.com/sixvable/proxy-rule-icons-png/commits/main/VERSION)选择对应提交，按安装步骤替换同一版本的文件，或恢复自己的备份。固定链接锁定配置内容，上游在线规则数据仍按各自周期更新。

使用旧地址 `stash-release/universal.stoverride` 的设备可继续参照[兼容版说明](stash-universal/README.md)。兼容版有单独的发布流程。

## 规则与图标来源

- 域名和 IP 分类主要来自 [MetaCubeX](https://github.com/MetaCubeX/meta-rules-dat)。测速和下载使用 [Sukka](https://ruleset.skk.moe/) 的在线清单。Telegram 和 Zoom 采用各自公布的网段。各文件中的具体 URL 和内嵌条目可以在离线页的「规则来源」中查询。
- Apple 专项规则参考 [MacOverseas](https://github.com/yushu-ing/MacOverseas/blob/v1.4.8/rules.json)、[iRingo News](https://github.com/NSRingo/News/blob/4b222f8691decf799d01107ce69935f776b6acaf/template/stash.handlebars) 及 Apple 网络文档。
- 客户端说明可见 [Clash Verge Rev 全局扩展脚本](https://www.clashverge.dev/guide/script.html)、[Stash 覆写](https://stash.wiki/configuration/override)和[规则集](https://stash.wiki/rules/rule-set)。

<a id="icons"></a>

[图标目录](icons/) · [图标来源和 jsDelivr 地址](manifest.json) · [旧版配置记录](https://github.com/sixvable/proxy-rule-icons-png/tree/9bab6e49fd92d8cdc03cb7f2f262277a02402811)

图标、商标和上游数据归原权利人所有，使用时请遵循相应许可。
