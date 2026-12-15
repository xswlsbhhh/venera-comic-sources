# Venera 漫画源（个人自用）

> **自用声明**：本仓库是个人自用的漫画源备份，不为任何人提供阅读服务，也不对源的可用性、合法性做任何承诺。请勿将其理解为推荐或引导；若你使用，风险自负。仓库可随时删除或转私有。

> **来源说明（底层来源）**
> 1. 源格式与 API 写法参考 Venera 官方项目及其源仓库：`venera-app/venera`（客户端，含 `ComicSource` 等源 API）与 `venera-app/venera-configs`（官方源集合）。本仓库的 `.js` 均按同一套源接口手写，未直接复制官方源文件。
> 2. `mkzhan.js`（漫客栈）由本人此前收集的「阅读 / Legado」格式书源（`bookSource.json`）中的对应条目，重写为 Venera 可加载的 JS 源。
> 3. `dongman.js`（咚漫）是本人直接对照站点 PC 网页与公开接口手写，非搬运他人源。
> 4. `komiic.js`、`zaimanhua.js`、`hotmanga.js` 的接口路径与字段映射参考了官方源仓库中的同名源，代码按本仓库源 API 重写，仅保留匿名可用的部分（不含登录 / 签到 / 账号收藏）。
> 5. 所有请求都发向各网站自己的公开接口（详情/目录/图片 CDN），仓库内**不含、不分发任何漫画图片或正文**。版权归各网站及作者，侵权请联系删除。

**只收国内网络可直连、且公开接口不需要登录 / 不需要签名计算的站。**

## 一、怎么导入

### 导入地址（推荐 jsDelivr，国内可访问）

```
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/index.json
```

> 2026-12-16 实测：`raw.githubusercontent.com` 在部分家宽/移动网络会被 TLS 重置（连接直接断开），而 `cdn.jsdelivr.net` 可正常拉取。所以请优先用上面这个地址；jsDelivr 对 `@main` 有缓存，改了文件后最多等几小时生效。

如果 jsDelivr 打不开，再试 raw：

```
https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/main/index.json
```

Venera → 首页「漫画源」→ 添加漫画源 → 「漫画源列表」→ 在「仓库地址」框里清空后粘贴上面的地址 → 刷新 → 列表出现「漫客栈」「咚漫」「Komiic」「再漫画」「热辣漫画」→ 右侧「添加」。

> 仓库为私有后，jsDelivr / raw 都取不到文件，只能走下面的方法二。

### 方法二：单文件导入

```
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/mkzhan.js
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/dongman.js
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/komiic.js
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/zaimanhua.js
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/hotmanga.js
```

用浏览器打开并保存到手机 → Venera → 添加漫画源 → 「使用配置文件」→ 选刚存的文件。

## 二、仓库内容

| 文件 | 站点 | 内容特点 | 来源 |
| --- | --- | --- | --- |
| `index.json` | — | 源列表清单（Venera 认的就是这个） | 自建 |
| `mkzhan.js` | comic.mkzhan.com | 漫客栈，偏国产漫画 | Legado 书源改写 |
| `dongman.js` | www.dongmanmanhua.cn | 咚漫，官方正版，韩漫为主 | 对照官网接口手写 |
| `komiic.js` | komiic.com | Komiic，日漫/国漫都有，GraphQL 单接口 | 参考官方源接口后重写 |
| `zaimanhua.js` | www.zaimanhua.com | 再漫画，国漫 + 日漫 | 参考官方源接口后重写 |
| `hotmanga.js` | www.manga2026.com | 热辣漫画，日漫/港台漫为主，库量 5 万+ | 参考官方源接口后重写 |

## 三、各源已实测的接口

### 漫客栈 `mkzhan.js`

2026-11-23 逐个请求确认：搜索 `/search/keyword/`、分类 `/search/filter/`、详情 `/comic/info/`、目录 `/chapter/`、图片 `/chapter/content/v1/`（`sign=0` 直出）。

### 咚漫 `dongman.js`

2026-12-16 确认：搜索 `/search?keyword=`、更新日历 `/dailySchedule`、详情+目录 `/episodeList?titleNo=`、阅读页 `_images` 节点的 `data-url`、CDN `cdn.dongmanmanhua.cn`（带不带 Referer 都 200）。付费/需登录的话页面不含图片节点，源会直接报错。

### Komiic `komiic.js`（v1.0.1）

2026-12-16 在本机（西宁、国内网络、无代理）实测：

- `POST /api/query`，需 `Referer: https://komiic.com/`、`Origin: https://komiic.com`
- 最近更新 `recentUpdate`、热门 `hotComics`：200，返回真实条目（id 1491 等）
- 搜索 `searchComicsAndAuthors`：200
- 目录 `chaptersByComicId`：200（实测某漫画 171 条，卷/话混排，`type=book` 记作「卷 N」）
- 图片表 `imagesByChapterId`：200（实测某话 36 张）
- 图片文件 `/api/image/{kid}`：带章节页 Referer 200 `image/jpeg` 301KB

> 注意：GraphQL 要求请求体里的 `operationName` 与 `query` 里的操作名完全一致，否则返回 `no operation with name ...`。v1.0.1 已修正。

### 再漫画 `zaimanhua.js`

2026-12-16 实测：`v4api.zaimanhua.com/app/v1/` + 移动端 UA，`authorization: Bearer `（空串）即可；更新列表 `comic/update/list/0/{page}`、搜索 `search/index`、详情 `comic/detail/{id}?channel=android`、读图 `comic/chapter/{comicId}/{epId}`（取 `page_url_hd`，实测某话 73 张）、图片带 `Referer: https://www.zaimanhua.com/` 200 `image/jpeg` 302KB。

### 热辣漫画 `hotmanga.js`

2026-12-16 实测（需固定头 `platform: 3`、`version: 2024.04.28`、`X-Requested-With: com.manga2020.app`，均为公开常量，不需登录）：

- 列表 `/api/v3/comics?free_type=1&ordering=-datetime_updated|-popular`：200，`total` 52404
- 搜索 `/api/v3/search/comic?platform=3&q=`：200
- 详情 `/api/v3/comic2/{path_word}?in_mainland=true&platform=3`：200，作者/题材/状态/地区/封面齐全
- 目录 `/api/v3/comic/{path_word}/group/default/chapters`：200（实测 17 卷 94 话）
- 读图 `/api/v3/comic/{path_word}/chapter/{uuid}?platform=3&_update=true`：200（94 张），图片带 `Referer: https://www.manga2026.com/` 200 `image/webp` 291KB

## 四、其它国内可直连的源（来自官方源仓库）

2026-12-16 用本机网络对官方 `venera-app/venera-configs` 全部 33 个源的域名逐个 GET。下表只列**非成人向且域名可访问**的，可直接把官方 index 当源仓库导入一次拿全：

```
https://cdn.jsdelivr.net/gh/venera-app/venera-configs@main/index.json
```

| 源 | 主域 | 域名可达 | 备注 |
| --- | --- | --- | --- |
| 拷贝漫画 | www.copy20.com | 200 | 官方源的 API 域名已不可靠，需它自己选路 |
| 漫画柜 | www.manhuagui.com | 200 | 详情页正常，但章节页返回 5.9KB 反爬空壳（本机实测） |
| 漫画人 | www.manhuaren.com | 200 | 章节页用 packer 打包 + 需解包，图片在打包 JS 里 |
| 漫小肆 | www.mxshm.top 等 4 个镜像 | 200 | 官方源需选镜像 |
| CCC 追漫台 | www.creative-comic.tw | 200 | 台湾正版平台，API 域 403 |
| 少年ジャンプ＋ | shonenjumpplus.com | 200 | 日区，部分内容需日区网络/账号 |
| comick | comick.art | 200 | 英文源 |
| Lanraragi / Komga | 自建服务器 | — | 需自己填服务器地址，不适用 |

> 上面只是**域名级可达测试**（GET 首页得 200/301/302），不代表其接口能在本仓库的源里跑通；本仓库只对自己实测全链路的 5 个源负责。

## 五、试过但没写进来的站

| 站点 | 卡在哪 |
| --- | --- |
| 快看漫画 | 页面数据前端渲染，JSON 接口 `/v2/pweb/*` 直接 403 |
| 哔哩哔哩漫画 | twirp 接口要签名/设备指纹，不带就 `code:99` |
| 腾讯动漫 | API 无返回，网页需登录态 |
| 动漫屋 dm5 / 极速漫画 1kkk | 章节图片要 `DM5_VIEWSIGN` 之类的 md5 key 计算 |
| 漫画柜（章节） | 章节页返回反爬空壳，图片列表不在 HTML 里 |
| 漫画人（读图） | 章节页 packer 打包，需实现解包器（本仓库未做） |
| 优酷漫画 / MYCOMIC / 包子漫画 | 国内直接 403 |
| 爱看漫 / 嗨皮漫画 / 漫画1234 | SSL 握手失败或连接重置 |
| 动漫之家 / 漫蛙吧 | 超时不可达 |

## 六、关于原来那 95 条书源

Legado 的 `bookSource.json` 是「阅读」专有格式，Venera 没有任何入口能直接读它，只能逐站重写。不是每条都能搬：

- 依赖远程 `<js>` 脚本、`java.ajax` / `java.put` / `cache` 取 sign、token 的站；
- 需要 App 内登录（VIP / 付费账号）才给图的站；
- 图片加密、需特制请求头签名的站；
- 已关站或域名失效的源。

## 七、免责

仅个人自用；仓库里只有网站公开接口的请求配置，不包含、不分发任何漫画内容；版权归各网站与作者。如有侵权，删库处理。
