# Venera 漫画源（个人自用）

> **自用声明**：本仓库是个人自用、自用的漫画源备份，不为任何人提供阅读服务，也不对源的可用性、合法性做任何承诺。请勿将其理解为推荐或引导；若你使用，风险自负。仓库可随时删除或转私有。

> **来源说明（底层来源）**
> 1. 源格式与 API 写法参考 Venera 官方项目及其源仓库：`venera-app/venera`（客户端，含 `ComicSource` 等源 API）与 `venera-app/venera-configs`（官方源集合）。本仓库的 `.js` 均按同一套源接口手写，未直接复制官方源文件。
> 2. `mkzhan.js`（漫客栈）由本人此前收集的「阅读 / Legado」格式书源（`bookSource.json`）中的对应条目，重写为 Venera 可加载的 JS 源。
> 3. `dongman.js`（咚漫）是本人直接对照站点 PC 网页与公开接口手写，非搬运他人源。
> 4. 所有请求都发向各网站自己的公开接口（详情/目录/图片 CDN），仓库内**不含、不分发任何漫画图片或正文**。版权归各网站及作者，侵权请联系删除。

**只收国内网络可直连、且网页公开接口不需要登录 / 不需要签名计算的站。**

## 一、怎么导入

### 方法一：仓库地址（需仓库为公开）

Venera → 首页「漫画源」→ 添加漫画源 → 点「漫画源列表」，在「仓库地址」框里清空后粘贴：

```
https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/index.json
```

刷新不出内容就换：

```
https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/main/index.json
```

点「刷新」→ 列表出现「漫客栈」「咚漫」→ 右侧「添加」→ 回到「发现」页即可。

> 仓库若设为私有，jsDelivr / raw 都取不到文件，此方法失效，只能用方法二。

### 方法二：直接用单个源文件

```
https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/main/dongman.js
https://raw.githubusercontent.com/xswlsbhhh/venera-comic-sources/main/mkzhan.js
```

用浏览器打开并保存到手机 → Venera → 添加漫画源 → 点「使用配置文件」→ 选刚存的文件。

## 二、仓库内容

| 文件 | 说明 | 来源 |
| --- | --- | --- |
| `index.json` | 源列表清单（Venera 认的就是这个） | 自建 |
| `mkzhan.js` | 漫客栈（comic.mkzhan.com），偏国产漫画 | Legado 书源改写 |
| `dongman.js` | 咚漫（www.dongmanmanhua.cn），官方正版，韩漫为主 + 部分国漫 | 对照官网接口手写 |

## 三、各源已实测的接口

### 漫客栈 `mkzhan.js`

2026-11-23 逐个请求确认：

- 搜索：`/search/keyword/`
- 分类筛选：`/search/filter/`
- 漫画详情：`/comic/info/`
- 章节目录：`/chapter/`
- 章节图片：`/chapter/content/v1/`（`sign=0` 即可直出图片链接）

功能：发现页（热门 / 最近更新）、分类（排序 + 25 个题材）、搜索、详情、目录、逐话读图、粘贴链接识别。

### 咚漫 `dongman.js`

2026-12-16 逐个请求确认（`curl` 实际返回 200 且内容解析正确）：

- 搜索：`/search?keyword=xx&page=1`，服务端渲染，条数写在「相关搜索结果为 N」；站点搜索不分页
- 更新日历：`/dailySchedule`，按 `_list_MONDAY` … `_list_SUNDAY` 分 7 段，对应「发现」页 7 个入口
- 详情 + 目录：`/episodeList?titleNo=xx&page=N`，标题/封面/简介/作者取自 `og:` 与 `com-dongman` 元信息，章节取自章节列表链接
- 阅读：`/{分类}/{slug}/{话名}/viewer?title_no=xx&episode_no=N`，正片图片在 `class="_images"` 的 `data-url` 里
- 图片 CDN：`cdn.dongmanmanhua.cn`，带不带 Referer 都返回 200

注：`loadEp` 取的是网页里 `_images` 节点的 `data-url` 列表，条数以页面实际给出的为准（实测某话 195 张），不做猜测性拼接。若某话需要登录 / 付费，页面不含这些节点，源会直接报「可能需要登录/付费」。

## 四、为什么目前只有两个源

以下站都试过，但都不满足「国内直连 + 无需签名」，所以没写进来：

| 站点 | 卡在哪 |
| --- | --- |
| 快看漫画 | 页面数据前端渲染，JSON 接口 `/v2/pweb/*` 直接 403（WAF） |
| 哔哩哔哩漫画 | twirp 接口要签名/设备指纹，不带就 `code:99` |
| 腾讯动漫 | `api.ac.qq.com` 无返回，网页返回「错误提示」，需登录态 |
| 动漫屋 dm5 / 极速漫画 1kkk | 章节图片要 `DM5_VIEWSIGN` 之类的 md5 key 计算 |
| 动漫之家 / 拷贝 / 漫画柜 / 包子 / MangaBz | 请求直接 503 或 502，未验证通过就不写 |

## 五、关于原来那 95 条书源

Legado 的 `bookSource.json` 是「阅读」专有格式，Venera 没有任何入口能直接读它，只能逐站重写。不是每条都能搬：

- 依赖远程 `<js>` 脚本、`java.ajax` / `java.put` / `cache` 取 sign、token 的站，需要逐个手写等价逻辑；
- 需要 App 内登录（WebView 登录、VIP / 付费账号）才给图的站，不写账号体系就拿不到图；
- 图片加密、需特制请求头签名的站；
- 已关站或域名失效的源。

## 六、免责

仅个人自用；仓库里只有网站公开接口的请求配置，不包含、不分发任何漫画内容；版权归各网站与作者。如有侵权，删库处理。
