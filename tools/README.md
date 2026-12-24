# 维护离线分流查询

[项目首页](../README.md) · [分流查询](../README.md#分流查询) · [单文件工具](../rule-explorer.html)

## 数据范围

生成器读取仓库根目录的 JS、Stash 覆写和 `VERSION`，使用香港、台湾、日本、新加坡、美国五个模拟节点分别执行桌面脚本的 macOS 和 Windows 分支。Stash 使用覆写内的默认参数。不会读取本机订阅、代理口令或当前选择。

离线页显示每个平台的规则顺序、默认出口和规则来源。Stash 预匹配先于普通规则。桌面进程只供桌面端判断。查询时不访问网络，主机名不会自动解析。仅在提供地址或 ASN 时匹配相应条件。GeoIP 和 GeoSite 使用公开快照，实际客户端的数据版本可能不同。

## 重新生成

在仓库根目录使用 Node.js 20+、支持 `convert-ruleset` 的 Mihomo、Python 3。Node 生成器可使用 `yaml` 2.x，Python 测试可使用 PyYAML。在 macOS 上两者也可以调用 Ruby 自带的 YAML 解析器。

```sh
workdir="$(mktemp -d)"
export MIHOMO="$(command -v mihomo)"
node tools/build-rules.js "$workdir/cache"
node --test tests/*.test.js
python3 tests/test_stash.py
```

使用新目录刷新公开数据。设置 `OFFLINE=1` 可禁止下载，`SNAPSHOT_DATE=YYYY-MM-DD` 可指定快照日期。重复使用缓存时应保持原数据日期。新脚本、覆写和 VERSION 的版本号必须一致。

- [build-rules.js](build-rules.js) 读取内嵌规则，下载并解码配置列出的在线规则集，提取 GeoSite 分类和属性。两套桌面规则共享同一批资源。
- [matcher.js](matcher.js) 处理域名、网段、逻辑条件、端口、协议、用户填写的 ASN 和桌面进程。
- [viewer.html](viewer.html) 是离线页模板。内嵌数据仅来自公开的规则与示例配置。
- [catalog.js](catalog.js) 更新 README 的 `ROUTE-INDEX` 区间和预览图。调整 JS 规则数组的书写格式后，应核对三端的源码行号。

发布前检查测试结果、内嵌资源来源和样例路由。在同一批提交中同步配置、版本号、查询页和说明。请勿提交下载缓存、个人订阅、真实节点或运行日志。
