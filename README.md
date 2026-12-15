# Venera 漫画源（个人自用）

> **自用声明**：本仓库是个人自用的漫画源备份，不为任何人提供阅读服务，也不对源的可用性、合法性做任何承诺。仓库可随时删除或转私有。

> **来源说明（底层来源）**
> 1. 源格式与 API 写法参考 Venera 官方项目及其源仓库：`venera-app/venera`、`venera-app/venera-configs`。
> 2. `mkzhan.js`（漫客栈）由本人之前收集的 Legado / 阅读格式书源重写。
> 3. `dongman.js`（咚漫）对照站点网页与公开接口手写。
> 4. `komiic.js`、`zaimanhua.js`、`hotmanga.js` 的接口路径与字段映射参考了官方源仓库中的同名源，代码按本仓库源 API 重写，仅保留匿名可用部分（不含登录 / 签到 / 收藏）。
> 5. **`kanman.js`（看漫画）、`zymk.js`（知音漫客）代码主体来自社区仓库 [token1008/venera-cn-64bit](https://github.com/token1008/venera-cn-64bit) 的 `sources-direct/`，本仓库只做了适配：`url` 指向本仓库、站内搜索（站点已下线）改为直接提示。原仓库无 LICENSE，此处保留出处声明。**
> 6. 所有请求都发向各网站自己的公开接口，仓库内**不含、不分发任何漫画图片或正文**。版权归各网站及作者，侵权请联系删除。

**只收国内网络可直连、且公开接口不需要登录 / 不需要签名计算的站。**（本机＝西宁、国内家宽、无代理，每个源都是在这台机器上跑通才写进来的）

## 一、怎么导入（先看这段，加载不出来多半是缓存）

### 推荐：用固定版本地址（不会拉到旧内容）

```
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@41262258b22f94e112a325962808196e7e800df2/index.json
```

这个地址把版本钉在具体一次提交上（本次：7 个源），内容不会变、也不会被 CDN 缓存坑。仓库下次更新后我会换新的固定地址。

### 次选：raw 地址（总是最新，但部分网络会被 TLS 重置）

```
https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/main/index.json
```

### 备选（**会滞后，慎用**）

```
https://raw.githack.com/xswlsbhhh/venera-comic-sources/main/index.json
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/index.json
```

> 2026-12-16 实测：`@main` 与 githack 这两个「跟随分支」的地址会长时间返回旧清单。当天我改了 `index.json` 后，`raw` 立刻是 7 条，`@main` 和 githack 在**连续两次 purge、等了 50 秒后仍然只给 5 条**，而且那 5 条里恰好含着当时写坏的两个旧版源。**这正是“仓库加载不出来 / 加载出旧源报错”的直接原因**。

步骤：Venera → 首页「漫画源」→ 添加漫画源 → 「漫画源列表」→「仓库地址」清空后粘贴 → 刷新 → 选右侧「添加」。

### 如果还是不行

1. **把旧的仓库条目删掉再加**。旧条目缓存的坏列表会一直跟着你。
2. 先用手机/电脑浏览器直接打开那个 `index.json`：能看到 `[` 开头的 JSON、里面有 7 个条目，就说明仓库侧正常，问题在 App 侧。
3. App 侧优先查两件事：输入的仓库地址有没有残留旧的那条（拼接成两个 URL），以及 App 版本是否低于源的 `minAppVersion`（本仓库均为 `1.0.0`）。

> 仓库若转私有，上面所有地址都取不到文件，只能去 GitHub 页面手动下载 js 后「使用配置文件」导入。

## 二、仓库内容

| 文件 | 站点 | 内容特点 | 来源 |
| --- | --- | --- | --- |
| `index.json` | — | 源列表清单（Venera 认的就是这个） | 自建 |
| `mkzhan.js` | comic.mkzhan.com | 漫客栈，偏国产漫画，可搜 | Legado 书源改写 |
| `dongman.js` | www.dongmanmanhua.cn | 咚漫，官方正版，韩漫为主，可搜 | 对照官网接口手写 |
| `komiic.js` | komiic.com | Komiic，日漫/国漫，GraphQL 单接口，可搜 | 参考官方源接口后重写 |
| `zaimanhua.js` | www.zaimanhua.com | 再漫画，国漫 + 日漫，仅分类（搜索已停用） | 参考官方源接口后重写 |
| `hotmanga.js` | www.manga2026.com | 热辣漫画，库量 5 万+，可搜 | 参考官方源接口后重写 |
| `kanman.js` | m.kanman.com | 看漫画（小明太极），24 分类，仅分类 | 移植自 token1008/venera-cn-64bit |
| `zymk.js` | m.zymk.cn | 知音漫客（小明太极），23 分类，仅分类 | 移植自 token1008/venera-cn-64bit |

## 三、各源实测记录（均在本机国内网络、无代理下跑通）

验证方式：用 Node 写了一套模拟 Venera 运行时的环境（stub 掉 `ComicSource`/`Comic`/`ComicDetails`/`Network`/`HtmlDocument`），把源文件原样 `vm` 加载进去，依次跑「分类列表 → 详情/目录 → 读图」，并**真的下载第一张图看字节数**。下表是 2026-12-16 用**线上固定地址**跑出的结果（全部通）：

| 源 | 分类首屏 | 目录话数 | 读图张数 | 首图 | 耗时 |
| --- | --- | --- | --- | --- | --- |
| 漫客栈 | 12 | 981 | 14 | 200 / 117KB | 2.2s |
| 咚漫 | 24 | 10 | 81 | 200 / 41KB | 5.3s |
| Komiic | 20 | 171 | 222 | 200 / 307KB | 2.5s |
| 再漫画 | 20 | 152 | 73 | 200 / 295KB | 1.4s |
| 热辣漫画 | 30 | 2（卷） | 34 | 200 / 126KB | 3.4s |
| 看漫画 | 25 | 35 | 31 | 200 / 324KB | 1.2s |
| 知音漫客 | 17 | 28 | 31 | 200 / 101KB | 1.3s |

各源细节与坑：

- **漫客栈**：搜索 `/search/keyword/`、分类 `/search/filter/`、详情 `/comic/info/`、目录 `/chapter/`、图片 `/chapter/content/v1/`（`sign=0` 直出）。
- **咚漫**：搜索 `/search?keyword=`、更新日历 `/dailySchedule`、详情+目录 `/episodeList?titleNo=`、阅读页 `_images` 节点的 `data-url`、CDN `cdn.dongmanmanhua.cn`。付费/需登录时页面不含图片节点，源会直接报错。
- **Komiic**：`POST /api/query`（带 `Referer`/`Origin`），列表/搜索/目录/图片表均 200；图片 `/api/image/{kid}` 需章节页 Referer。坑：GraphQL 请求体的 `operationName` 必须与 `query` 里的操作名一致，否则报 `no operation with name ...`（v1.0.1 已修正）。
- **再漫画**：`v4api.zaimanhua.com/app/v1/`，移动端 UA + 空 `Bearer`；列表接口不返回 errno。局限：`search/index` 返回的 `id` 传给 `comic/detail` 一律 `errno=2`，所以 v1.0.1 直接停用搜索。
- **热辣漫画**：固定头 `platform: 3`、`version: 2024.04.28`、`X-Requested-With: com.manga2020.app`（均为公开常量）；列表 `total` 52404。
- **看漫画**：`m.kanman.com/api/getsortlist/`，24 个分类都有数据；图片 CDN 必须带站点 Referer（`onImageLoad` 已处理）。局限：站内搜索接口已下线（带 `search_key` 恒定返 0 条），搜索时直接提示你去分类里找。
- **知音漫客**：`m.zymk.cn/apinew/getsortlist_new?type=<分类>&client-type=wap`，23 个分类；图片 CDN `mhpic.yyhao.com` 直连可读。与看漫画同源（小明太极），搜索同样下线。

## 四、想看更多源？可直接导入这两个社区仓库

本仓库只放自己验过的小而精的源；觉得不够，下面两个是社区里维护得较好的，**同样是 Venera（不是 VeneraNext）格式，可以直接当源仓库地址导入**：

| 仓库 | 地址 | 说明 |
| --- | --- | --- |
| token1008/venera-cn-64bit | `https://cdn.jsdelivr.net/gh/token1008/venera-cn-64bit@main/index.json` | 43 个条目，作者按「【直连】/【需代理】」实测分类，其中 28 个标为国内直连；本仓库的看漫画/知音漫客就来自这里 |
| Junkrat9527/venera-sources | `https://cdn.jsdelivr.net/gh/Junkrat9527/venera-sources@main/index.json` | 聚合型，8 个仓库去重后 100+ 源，适合一次拉齐 |

> 这两个仓库里的「需代理」类（包子、ehentai、禁漫、漫蛙等）在本机直连不通，我没收；成人向内容也不在本仓库范围内。

## 五、其它国内可直连的源（来自官方源仓库）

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

> 上面只是**域名级可达测试**（GET 首页得 200/301/302），不代表其接口能跑通；本仓库只对自己实测全链路的 7 个源负责。

## 六、试过但没写进来的站

| 站点 | 卡在哪 |
| --- | --- |
| 快看漫画 | 页面数据前端渲染，JSON 接口 `/v2/pweb/*` 直接 403 |
| 哔哩哔哩漫画 | twirp 接口要签名/设备指纹，不带就 `code:99` |
| 腾讯动漫 | API 空返回，网页需登录态；社区源能拉到目录（456 话）但图片列表需额外解码，本机未跑到底 |
| 极速漫画 1kkk / 动漫屋 dm5 | 分类与搜索页可爬（21/22 条），但详情页不内联章节列表（无 `chapteritem` 节点，实测目录 0 话），章节要走別的接口，受限章节还需成年确认 |
| 漫画柜（读图） | 章节页返回反爬空壳，图片列表不在 HTML 里 |
| 漫画人（读图） | 章节页 packer 打包，需自己写解包器（本仓库未做） |
| 动漫啦 / 国漫吧 / 178漫画网 | 本机实测：动漫啦 fetch 直接失败，国漫吧 403，178 图片列表解码失败 |
| 漫漫漫画 | 详情页报「获取章节列表失败」（需登录/付费） |
| 大魔兔 | 可用但首次加载极慢（本机 111 秒），体验太差 |
| 优酷漫画 / MYCOMIC / 包子漫画 / 爱看漫 | 国内直接 403 或整站 Cloudflare 人机验证 |
| 动漫之家 / 漫蛙吧 | 超时不可达 |

## 七、关于原来那 95 条书源

Legado 的 `bookSource.json` 是「阅读」专有格式，Venera 没有任何入口能直接读它，只能逐站重写。不是每条都能搬：依赖远程 `<js>` 脚本取 sign/token 的、需 App 登录（VIP/付费）才给图的、图片加密的、已关站的，都不适合。

## 八、免责

仅个人自用；仓库里只有网站公开接口的请求配置，不包含、不分发任何漫画内容；版权归各网站与作者。如有侵权，删库处理。
