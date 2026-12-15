# venera-comic-sources（自用底色）

> **自用仓库。** 纯个人自用，非公开服务、不欢迎也不建议他人添加。源随时可能因站点改版而失效，不保证修、不保证能看。
>
> **底层来源（必须说明）：** 仓库里 10 个源的代码并非全部本人原创，而是一手自己写、一手从开源社区移植、修整、实测后合入（详见下一节）。如涉及授权，均沿用上游许可证（Apache-2.0）并在文件头保留 SPDX 标记与上游链接。

仅供个人在 Venera（一个开源漫画阅读器）里加载使用。所有源均指向**公开网页 / 公开接口**，不绕过付费、不破解登录、不内置任何账号。

---

## 一、底层来源分层

| 层次 | 来源 | 用在本仓库哪里 |
| --- | --- | --- |
| 自写 | 本人基于站点公开页面/接口逆出的脚本 | mkzhan、dongman、komiic、zaimanhua、hotmanga、kanman、zymk（共 7 个） |
| 社区移植 | [handahao666-boop/venera_comic_source](https://github.com/handahao666-boop/venera_comic_source) | hipmh（捧皮漫畫）、manhuashe（漫画社）、mh1234（漫画1234） |
| 再上游 | [keiyoushi/extensions-source](https://github.com/keiyoushi/extensions-source)（Mihon/Tachiyomi 扩展集，Apache-2.0） | manhuashe、mh1234 的解析逻辑来自其 `src/zh/manhuashe`、`src/zh/mh1234` |
| 参考（未直接使用代码） | [venera-app/venera-configs](https://github.com/venera-app/venera-configs)（官方源仓） | 源接口写法、`ComicSource` 字段规范 |

移植时只做了三类必要修改，并在文件头注明：① `url` / `updateUrl` 改指本仓库；② `ComicDetails.chapters` 统一转成 `Map`（上游有些源直接给普通对象，Venera 拿不到目录）；③ 修正社区源里与当前站点不一致的少量选择器。

---

## 二、怎么导入（直接照抄地址）

Venera → 漫画源 → 仓库地址，填下面这条：

```
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@7c52923a807525602809edd322f74cdc95b9b72f/index.json
```

这是**固定版本地址**（带 commit sha），一次写入永不滞后，也不会因为之后我改文件而突然变成旧清单。实测 200 / 10 条。

备选（前面那条不通时按顺序换）：

```
https://fastly.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@7c52923a807525602809edd322f74cdc95b9b72f/index.json
https://gcore.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@7c52923a807525602809edd322f74cdc95b9b72f/index.json
https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/7c52923a807525602809edd322f74cdc95b9b72f/index.json
https://ghproxy.net/https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/7c52923a807525602809edd322f74cdc95b9b72f/index.json
```

> 上面四条均已在 2026-12-16 实测 200。五条都不通时，可在链接前加 `https://ghproxy.net/` 自行拼一个代理前缀。

### 为什么不要用这几种地址

我在此之前给过的下面这类地址，就是 App 里一直在转圈的原因，**请不要再填**：

| 地址形式 | 问题 |
| --- | --- |
| `raw.githack.com/.../main/index.json` | CDN 缓存长期不更新，返回旧清单；网络不好时直接 `RhttpTimeoutException` |
| `cdn.jsdelivr.net/gh/...@main/index.json` | 同样会滞后（实测一边是 10 条、一边还停在 5 条），强制刷新缓存无效 |
| 任意不带 `@<sha>` 的地址 | 只要仓库刚改过，就可能拿到几天前的版本 |

### 只想要某一个源

Venera 支持“使用配置文件”导入单个 js：把下面这个文件地址粘进去就行（同样带固定版本）。

```
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@7c52923a807525602809edd322f74cdc95b9b72f/hipmh.js
```

把文件名换成下表里的任何一个即可。

---

## 三、源清单（10 个）

| 名称 | 文件 | 站点 | 平台版本要求 | 搜索 |
| --- | --- | --- | --- | --- |
| 漫客栈 | `mkzhan.js` | comic.mkzhan.com | ≥ 1.0 | 有 |
| 咚漫 | `dongman.js` | www.dongmanmanhua.cn | ≥ 1.0 | 有 |
| Komiic | `komiic.js` | komiic.com | ≥ 1.0 | 有 |
| 再漫画 | `zaimanhua.js` | www.zaimanhua.com | ≥ 1.0 | 无（站方接口已死） |
| 热辣漫画 | `hotmanga.js` | www.manga2026.com | ≥ 1.0 | 有 |
| 看漫画 | `kanman.js` | m.kanman.com | ≥ 1.0 | 无（站方已下线） |
| 知音漫客 | `zymk.js` | m.zymk.cn | ≥ 1.0 | 无（站方已下线） |
| 捧皮漫畫 | `hipmh.js` | m.hipmh.com | **≥ 1.6.0** | 有 |
| 漫画社 | `manhuashe.js` | www.311s.com | **≥ 1.6.3** | 有 |
| 漫画1234 | `mh1234.js` | m.wmh1234.com | **≥ 1.6.3** | 有 |

后三个源声明了 `minAppVersion`。**如果你的 Venera 低于对应版本，它们在列表里不会出现**（不是加载失败）。看漫画/再漫画/知音漫客没有搜索，是因为站方自己把搜索接口关了，不是源写坏。

---

## 四、实测记录

口径说明：2026-12-16，青海西宁家用宽带，**无任何代理、不走科学上网**。用 node 22 自建测试桩（jsdom 模拟 Venera 的 `HtmlDocument` / `Network` / `Comic` 等接口），从**仓库线上文件**拉取后跑完整链路（首页 → 分类 → 搜索 → 详情 → 目录 → 章节图片），不是只看 HTTP 200。

| 源 | 首页/分类首屏 | 搜索 | 目录话数 | 章节图 | 首图 | 全链耗时 |
| --- | --- | --- | --- | --- | --- | --- |
| 漫客栈 | 正常 | 正常 | 正常 | 正常 | 200 | — |
| 咚漫 | 正常 | 正常 | 正常 | 正常 | 200 | — |
| Komiic | 正常 | 正常 | 正常 | 正常 | 200 | — |
| 再漫画 | 正常 | 搜索停用 | 正常 | 正常 | 200 | — |
| 热辣漫画 | 正常 | 正常 | 正常 | 正常 | 200 | — |
| 看漫画 | 24 分类 | 搜索停用 | 正常 | 正常 | 200 | — |
| 知音漫客 | 23 分类 | 搜索停用 | 正常 | 正常 | 200 | — |
| 捧皮漫畫 | 6 区块（10/6/6/6/6/12） | 20 条 | 602 话 | 19 张 | 200 / 173KB | 22s |
| 漫画社 | 20 条 + 最近更新 20 条 | 10 条 | 3 话（作品不同） | 35 张 | 200 / 258KB | 9s |
| 漫画1234 | 21 条 + 最近更新 21 条 | 18 条 | 179 话 | 23 张 | 200 / 183KB | 5s |

已知限制（如实写，不掩饰）：

- 捧皮/漫画社/漫画1234 的目录是分页拉的，长漫首次打开慢（捧皮 602 话里内部按 50 条一页并发拉取），属于站点限制，不是源死。
- 漫画1234 部分新话只有 App 端更新，网页未开放，此时源会直接提示“该章目前由原站 App 捧先发布”，不是报错。
- 各站都可能随时改版，失效后需要重写选择器。

---

## 五、试过但没写进来的站（避免重复劳动）

| 站点 | 结论 | 原因 |
| --- | --- | --- |
| 云漫 Mangayun（mangayun.com） | 不收录 | 它是聚合器，POST 接口需 `x-ym-sign` / `x-ym-pow` 签名（sha256 + 暴力前缀），属于必须复刻反爬，不做。它下游的捧皮线路已单独做成 `hipmh.js` |
| 漫画之家（manhuazhijia.cc） | 已移除 | 页面全通，但图片 CDN `s1/s2.bzcdn.net` 在国内大量 ECONNRESET，抽检 6 部仅 2 部能出图，不能算可用 |
| 拷贝漫画（mangacopy.com） | 未做 | 章节图片需解 `contentKey` 加密包 |
| 漫画屋 / 漫画人 / 漫画柜 / dm5 / B 漫 / 快看 / 腾讯动漫 / 117mh / tuku | 未收录 | Cloudflare 拦截、403、需登录，或已下架对应作品 |
| 社区源里 FAIL 的站 | 未收录 | 包子漫、哥大、6漫画、manben、mh160、jisumanhua 等，实测接口已死或返回空内容 |

---

## 六、说明

- 本仓库所有源仅做页面解析，下载与缓存均由 Venera 客户端完成，仓库不存任何图片、不提供任何内容。
- 所有作品版权归原作者及原站所有。请支持正版，勿用于任何商业用途。
- 自用仓库，不接 issue、不做适配、不保证更新。
