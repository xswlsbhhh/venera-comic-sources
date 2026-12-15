# Venera 漫画源（个人自用）

> **自用声明**：本仓库是个人自用的漫画源备份，不为任何人提供阅读服务，也不对源的可用性、合法性做任何承诺。仓库可随时删除或转私有。

> **来源说明（底层来源）**
> 1. 源格式与 API 写法参考 Venera 官方项目及其源仓库：`venera-app/venera`、`venera-app/venera-configs`。本仓库的 `.js` 均按同一套源接口手写，未直接复制官方源文件。
> 2. `mkzhan.js`（漫客栈）由本人之前收集的 Legado / 阅读格式书源重写。
> 3. `dongman.js`（咚漫）对照站点网页与公开接口手写。
> 4. `komiic.js`、`zaimanhua.js`、`hotmanga.js` 的接口路径与字段映射参考了官方源仓库中的同名源，代码按本仓库源 API 重写，仅保留匿名可用部分（不含登录 / 签到 / 收藏）。
> 5. 所有请求都发向各网站自己的公开接口，仓库内**不含、不分发任何漫画图片或正文**。版权归各网站及作者，侵权请联系删除。

**只收国内网络可直连、且公开接口不需要登录 / 不需要签名计算的站。**

## 一、怎么导入

### 首选（最新，国内可访问）

```
https://raw.githack.com/xswlsbhhh/venera-comic-sources/main/index.json
```

备选（如果上一个打不开）：

```
https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/main/index.json
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/index.json
```

> 2026-12-16 在本人电脑（西宁、国内家宽、无代理）实测：`raw.githack.com` 推送后立即生效；`raw.githubusercontent.com` 部分网络会被 TLS 重置（时通时不通）；`cdn.jsdelivr.net` 能通但 `@main` 有缓存，改文件后会滞后几个小时（本文实测曾滞后 1.0.0 → 1.0.1）。
> 如果拉到旧内容，先在浏览器打开 `https://purge.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/index.json` 刷一下缓存，或直接用 githack 那个地址。

步骤：Venera → 首页「漫画源」→ 添加漫画源 → 「漫画源列表」→「仓库地址」清空后粘贴 → 刷新 → 选右侧「添加」。

> 仓库若转私有，上面三个地址都取不到文件，只能去 GitHub 页面手动下载 js 后「使用配置文件」导入。

## 二、仓库内容

| 文件 | 站点 | 内容特点 | 来源 |
| --- | --- | --- | --- |
| `index.json` | — | 源列表清单（Venera 认的就是这个） | 自建 |
| `mkzhan.js` | comic.mkzhan.com | 漫客栈，偏国产漫画 | Legado 书源改写 |
| `dongman.js` | www.dongmanmanhua.cn | 咚漫，官方正版，韩漫为主 | 对照官网接口手写 |
| `komiic.js` | komiic.com | Komiic，日漫/国漫，GraphQL 单接口 | 参考官方源接口后重写 |
| `zaimanhua.js` | www.zaimanhua.com | 再漫画，国漫 + 日漫 | 参考官方源接口后重写 |
| `hotmanga.js` | www.manga2026.com | 热辣漫画，库量 5 万+ | 参考官方源接口后重写 |

## 三、各源实测记录（均在本机国内网络、无代理下跑通）

### 漫客栈 `mkzhan.js`

2026-11-23 逐个请求确认：搜索 `/search/keyword/`、分类 `/search/filter/`、详情 `/comic/info/`、目录 `/chapter/`、图片 `/chapter/content/v1/`（`sign=0` 直出）。

### 咚漫 `dongman.js`

2026-12-16 确认：搜索 `/search?keyword=`、更新日历 `/dailySchedule`、详情+目录 `/episodeList?titleNo=`、阅读页 `_images` 节点的 `data-url`、CDN `cdn.dongmanmanhua.cn`。付费/需登录时页面不含图片节点，源会直接报错。

### Komiic `komiic.js`

2026-12-16 实测：`POST /api/query`（带 `Referer`/`Origin`）→ 最近更新 / 热门 / 搜索 / 目录 / 图片表均 200；图片文件 `/api/image/{kid}` 带章节页 Referer 200 `image/jpeg`。实测一例：详情 171 章节、单话 36 张、首图 301KB。

> 坑：GraphQL 请求体里的 `operationName` 必须与 `query` 里的操作名完全一致，否则报 `no operation with name ...`（v1.0.1 已修正）。

### 再漫画 `zaimanhua.js`

2026-12-16 实测：`v4api.zaimanhua.com/app/v1/`，移动端 UA + 空 `Bearer` 即可。

- 更新列表 `comic/update/list/0/{page}`：200（该接口不返回 errno，返回的是数组）
- 详情 `comic/detail/{comic_id}?channel=android`：200，实测一本 152 话
- 读图 `comic/chapter/{comicId}/{epId}`：200，取 `page_url_hd`，实测 73 张
- 图片：带 `Referer: https://www.zaimanhua.com/` 200 `image/jpeg` 302KB

> 局限：搜索接口 `search/index` 能返回结果，但返回的 `id` 传给 `comic/detail` 一律 `errno=2`（漫画不存在），所以 v1.0.1 把搜索直接停用并给出提示，不返回点了打不开的假结果。

### 热辣漫画 `hotmanga.js`

2026-12-16 实测（固定头 `platform: 3`、`version: 2024.04.28`、`X-Requested-With: com.manga2020.app`，均为公开常量）：

- 列表 `/api/v3/comics?free_type=1&ordering=-datetime_updated|-popular`：200，`total` 52404，分页正常
- 搜索 `/api/v3/search/comic?platform=3&q=`：200
- 详情 `/api/v3/comic2/{path_word}?in_mainland=true&platform=3`：200，作者/题材/状态/地区/简介齐全
- 目录 `/api/v3/comic/{path_word}/group/default/chapters`：200，实测 17 卷
- 读图 `/api/v3/comic/{path_word}/chapter/{uuid}?platform=3&_update=true`：200，实测 94 张，首图 291KB `image/webp`

## 四、其它国内可直连的源（来自官方源仓库）

2026-12-16 对官方 `venera-app/venera-configs` 全部 33 个源的域名逐个 GET，下表只列**非成人向且域名可访问**的。直接把官方 index 当源仓库导入，可以一次拿全：

```
https://cdn.jsdelivr.net/gh/venera-app/venera-configs@main/index.json
```

| 源 | 主域 | 域名可达 | 备注 |
| --- | --- | --- | --- |
| 拷贝漫画 | www.copy20.com | 200 | 官方源的 API 域名已不可靠，需它自己选路 |
| 漫画柜 | www.manhuagui.com | 200 | 详情页正常，章节页返回 5.9KB 反爬空壳（本机实测） |
| 漫画人 | www.manhuaren.com | 200 | 章节页用 packer 打包，图片在打包 JS 里 |
| 漫小肆 | www.mxshm.top 等 4 个镜像 | 200 | 官方源需选镜像 |
| CCC 追漫台 | www.creative-comic.tw | 200 | 台湾正版平台，API 域 403 |
| 少年ジャンプ＋ | shonenjumpplus.com | 200 | 日区，部分内容需日区网络/账号 |
| comick | comick.art | 200 | 英文源 |
| Lanraragi / Komga | 自建服务器 | — | 需自己填服务器地址 |

> 上面只是**域名级可达测试**（GET 首页得 200/301/302），不代表其接口能跑通；本仓库只对自己实测全链路的 5 个源负责。

## 五、试过但没写进来的站

| 站点 | 卡在哪 |
| --- | --- |
| 快看漫画 | 页面数据前端渲染，JSON 接口 `/v2/pweb/*` 直接 403 |
| 哔哩哔哩漫画 | twirp 接口要签名/设备指纹，不带就 `code:99` |
| 腾讯动漫 | API 无返回，网页需登录态 |
| 动漫屋 dm5 / 极速漫画 1kkk | 章节图片要 `DM5_VIEWSIGN` 之类的 md5 key 计算 |
| 漫画柜（读图） | 章节页返回反爬空壳，图片列表不在 HTML 里 |
| 漫画人（读图） | 章节页 packer 打包，需自己写解包器（本仓库未做） |
| 优酷漫画 / MYCOMIC / 包子漫画 | 国内直接 403 |
| 爱看漫 / 嗨皮漫画 / 漫画1234 | SSL 握手失败或连接重置 |
| 动漫之家 / 漫蛙吧 | 超时不可达 |

## 六、关于原来那 95 条书源

Legado 的 `bookSource.json` 是「阅读」专有格式，Venera 没有任何入口能直接读它，只能逐站重写。不是每条都能搬：依赖远程 `<js>` 脚本取 sign/token 的、需 App 登录（VIP/付费）才给图的、图片加密的、已关站的，都不适合。

## 七、免责

仅个人自用；仓库里只有网站公开接口的请求配置，不包含、不分发任何漫画内容；版权归各网站与作者。如有侵权，删库处理。
