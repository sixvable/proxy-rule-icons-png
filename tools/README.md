# 维护分流查询工具

[回到分流查询](../README.md#分流查询) · [单文件工具](../rule-explorer.html)

## 离线模拟的范围

- 从仓库桌面 JS 的 `main` 输出和 Stash 5.1 覆写中提取规则、策略组初始值和文件行号。用香港、台湾两个模拟节点还原首选地区。不会读取订阅、本机代理配置、历史选择或浏览记录。
- 模拟域名、通配符、正则、IPv4 / IPv6 网段、规则集、GeoSite、端口、协议、桌面进程和逻辑条件。Stash 预匹配在普通规则之前。首项之后的重叠规则只供解释。
- 网址仅提取主机和端口。默认按 TCP 443 处理，HTTP 网址默认 80。只有手动填写解析 IP 或直接输入 IP 时才判断网段，不会发出 DNS 查询。`no-resolve` 规则可使用已知 IP。未给 IP 的结果无法预测真实 DNS 解析、地理位置和纯 IP 连接。
- 局域网使用常见私有网段，国内 IP 参考 [MetaCubeX cn.mrs](https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs)。实际客户端使用自己的 GeoIP 数据。平台正则引擎、域名嗅探、应用进程、缓存和订阅前置规则都可能造成差异。最终请以客户端的「连接」为准。

## 上游来源

| 数据 | 来源 |
| --- | --- |
| 域名分类与网段 | [MetaCubeX](https://github.com/MetaCubeX/meta-rules-dat)，桌面端从 geosite.dat 提取所用分类及属性，MRS 使用 Mihomo 解码 |
| 补充规则 | [Accademia](https://github.com/Accademia/Additional_Rule_For_Clash)、[blackmatrix7](https://github.com/blackmatrix7/ios_rule_script)、[本仓库的固定版本](https://github.com/sixvable/proxy-rule-icons-png/tree/8aa695e8d3834873b4a62a3e53c932b430bf2c7e) |
| Zoom、Telegram | [Zoom IPv4](https://assets.zoom.us/docs/ipranges/ZoomMeetings.txt)、[Zoom IPv6](https://assets.zoom.us/docs/ipranges/ZoomMeetings-IPv6.txt)、[Telegram IPv4 和 IPv6](https://core.telegram.org/resources/cidr.txt) |

工具保留每份规则集的 URL，点击「规则来源」可以查看条目和对应配置行。源文件及文本参考链接会随上游更新，可能与内置快照不一致。数据使用遵循各上游仓库的许可。

## 重新生成

直接使用下载的 HTML 无需安装依赖。更新仓库快照时需要 Node.js 20+、`yaml` 2.x、支持 `convert-ruleset` 的 Mihomo。以下命令在仓库根目录执行，只向新建的临时目录安装依赖和下载公开数据。

```sh
workdir="$(mktemp -d)"
npm install --prefix "$workdir" yaml@2
export NODE_PATH="$workdir/node_modules"
export MIHOMO="$(command -v mihomo)"
node tools/build-rules.js "$workdir/cache"
node --test tests/*.test.js
python3 tests/test_stash.py
```

生成器更新 `rule-explorer.html`、`tools/lookup.svg` 及 README 的 `ROUTE-INDEX` 区间。使用空目录可刷新全部上游数据。重复构建会复用已有缓存，设置 `OFFLINE=1` 可禁止下载，`SNAPSHOT_DATE=YYYY-MM-DD` 可指定已知快照日期。使用旧缓存时请沿用对应的数据日期。

`tools/matcher.js` 实现匹配，`tools/viewer.html` 提供界面，`tools/catalog.js` 负责生成 README 索引。更新规则或上游快照后请运行测试，核对特例及普通域名后再一起提交。
