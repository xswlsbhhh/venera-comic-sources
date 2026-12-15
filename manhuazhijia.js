// ---------------------------------------------------------------------------
// 自用源 · 漫画之家（www.manhuazhijia.cc）
// 站点为普通 SSR 网页，无需登录、无需签名、国内网络可直连（本机实测 <2s）。
// 与「云漫」等聚合站的 API 不同：这里直接爬站点 HTML，公开页面。
// ---------------------------------------------------------------------------
class ManHuaZhiJia extends ComicSource {
  name = "漫画之家"

  key = "manhuazhijia"

  version = "1.0.0"

  minAppVersion = "1.0.0"

  url = "https://cdn.jsdelivr.net/gh/xswlsbhhh/venera-comic-sources@main/manhuazhijia.js"

  static baseUrl = "https://www.manhuazhijia.cc"

  static ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"

  static themes = [
    "全部", "恋爱", "纯爱", "古风", "异能", "悬疑", "剧情", "科幻", "奇幻", "玄幻",
    "穿越", "冒险", "推理", "武侠", "格斗", "战争", "热血", "搞笑", "大女主", "都市",
    "总裁", "后宫", "日常", "韩漫", "少年", "其它",
  ]

  static regions = ["全部", "国漫", "日本", "韩国", "欧美", "港台"]

  get headers() {
    return {
      "User-Agent": ManHuaZhiJia.ua,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9",
    }
  }

  get pageHeaders() {
    return {
      "User-Agent": ManHuaZhiJia.ua,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9",
      "Referer": ManHuaZhiJia.baseUrl + "/",
    }
  }

  async getHtml(path) {
    const res = await Network.get(ManHuaZhiJia.baseUrl + path, { headers: this.pageHeaders })
    if (res.status !== 200) throw `Invalid status code: ${res.status}`
    return res.body
  }

  static slugOf(href) {
    if (!href) return null
    let m = String(href).match(/\/comic\/([A-Za-z0-9\-_]+)/)
    return m ? m[1] : null
  }

  static idOfChapter(href) {
    if (href === null || href === undefined) return null
    const s = String(href)
    let m = s.match(/\/chapter\/(\d+)/)
    if (m) return m[1]
    m = s.match(/^(\d+)$/)
    return m ? m[1] : null
  }

  // 封面取自 lain.bgm.tv（邦谷图床，国内可直连）；没有则留空
  _comicFromCard(a) {
    const id = ManHuaZhiJia.slugOf(a.attributes["href"])
    if (!id) return null
    const img = a.querySelector("img")
    let title = null
    for (const s of [".update-title", ".title", "h3", ".rank-info h3"]) {
      const el = a.querySelector(s)
      if (el && el.text.trim()) { title = el.text.trim(); break }
    }
    if (!title && img && img.attributes["alt"]) title = img.attributes["alt"].trim()
    if (!title && a.attributes["title"]) title = a.attributes["title"].trim()
    if (!title) return null
    let desc = null
    const chap = a.querySelector(".update-chap") || a.querySelector(".rank-info p:nth-of-type(2)")
    if (chap && chap.text.trim()) desc = chap.text.trim()
    return new Comic({
      id: id,
      title: title,
      cover: img ? (img.attributes["src"] || img.attributes["data-src"] || "") : "",
      description: desc || undefined,
    })
  }

  _parseCards(html) {
    const doc = new HtmlDocument(html)
    const out = []
    const seen = {}
    for (const sel of ["a.comics-card", "a.rank-item", "a.update-card"]) {
      for (const a of doc.querySelectorAll(sel)) {
        const c = this._comicFromCard(a)
        if (!c || seen[c.id]) continue
        seen[c.id] = true
        out.push(c)
      }
    }
    return out
  }

  explore = [
    {
      title: "最近更新",
      type: "multiPageComicList",
      load: async (page) => {
        if (page > 1) return { comics: [], maxPage: 1 }
        const comics = this._parseCards(await this.getHtml("/update"))
        return { comics: comics, maxPage: 1 }
      },
    },
    {
      title: "排行榜",
      type: "multiPageComicList",
      load: async (page) => {
        if (page > 1) return { comics: [], maxPage: 1 }
        const comics = this._parseCards(await this.getHtml("/top"))
        return { comics: comics, maxPage: 1 }
      },
    },
    {
      title: "全部漫画",
      type: "multiPageComicList",
      load: async (page) => {
        const url = `/category?theme=${encodeURIComponent("全部")}&region=${encodeURIComponent("全部")}&page=${page}`
        const comics = this._parseCards(await this.getHtml(url))
        return { comics: comics, maxPage: comics.length > 0 ? page + 1 : page }
      },
    },
  ]

  category = {
    title: "分类",
    parts: [
      {
        name: "题材",
        type: "fixed",
        categories: ManHuaZhiJia.themes,
        itemType: "category",
        categoryParams: ManHuaZhiJia.themes.map((t) => `theme=${t}`),
      },
      {
        name: "地区",
        type: "fixed",
        categories: ManHuaZhiJia.regions,
        itemType: "category",
        categoryParams: ManHuaZhiJia.regions.map((r) => `region=${r}`),
      },
    ],
    enableRankingPage: false,
  }

  categoryComics = {
    load: async (category, param, options, page) => {
      let theme = "全部"
      let region = "全部"
      const p = param || ""
      const tm = p.match(/theme=([^&]+)/)
      const rm = p.match(/region=([^&]+)/)
      if (tm) theme = tm[1]
      if (rm) region = rm[1]
      const url = `/category?theme=${encodeURIComponent(theme)}&region=${encodeURIComponent(region)}&page=${page}`
      const comics = this._parseCards(await this.getHtml(url))
      return { comics: comics, maxPage: comics.length > 0 ? page + 1 : page }
    },
  }

  search = {
    // 站内搜索为服务端渲染，实测一页 8 条、page 参数无效
    load: async (keyword, options, page) => {
      if (page > 1) return { comics: [], maxPage: 1 }
      const comics = this._parseCards(await this.getHtml("/search?q=" + encodeURIComponent(keyword)))
      return { comics: comics, maxPage: 1 }
    },
  }

  comic = {
    loadInfo: async (id) => {
      const slug = ManHuaZhiJia.slugOf(id) || String(id)
      const url = `/comic/${slug}`
      const doc = new HtmlDocument(await this.getHtml(url))

      const h1 = doc.querySelector("h1")
      const title = h1 ? h1.text.trim() : ""
      if (!title) throw "漫画不存在或已下架"

      let cover = ""
      const coverEl = doc.querySelector(".cover-wrapper img") || doc.querySelector(".detail-box img")
      if (coverEl) cover = coverEl.attributes["src"] || coverEl.attributes["data-src"] || ""

      let author = null
      let status = null
      for (const el of doc.querySelectorAll(".meta-item")) {
        const t = el.text.trim()
        const b = el.querySelector("b")
        const v = b ? b.text.trim() : t
        if (t.indexOf("作者") === 0) author = v
        else if (t.indexOf("状态") === 0) status = v
      }

      let desc = null
      const summary = doc.querySelector(".summary")
      if (summary) desc = summary.text.trim().replace(/^简介：/, "")

      const items = []
      for (const a of doc.querySelectorAll("a.chapter-item")) {
        const cid = ManHuaZhiJia.idOfChapter(a.attributes["href"])
        if (!cid) continue
        let name = (a.attributes["title"] || a.text || "").trim()
        if (!name) name = "第" + cid + "话"
        items.push([cid, name])
      }
      if (!items.length) throw "未获取到章节列表"
      // 详情页默认最新话在前，反转成阅读顺序
      items.reverse()
      const chapters = new Map()
      for (const it of items) chapters.set(it[0], it[1])

      const tags = {}
      if (author) tags["作者"] = [author]
      if (status) tags["状态"] = [status]

      return new ComicDetails({
        title: title,
        subtitle: null,
        cover: cover,
        description: desc,
        tags: tags,
        chapters: chapters,
        url: ManHuaZhiJia.baseUrl + url,
      })
    },

    loadEp: async (comicId, epId) => {
      const cid = ManHuaZhiJia.idOfChapter(epId)
      if (!cid) throw "无效的章节ID"
      const doc = new HtmlDocument(await this.getHtml("/chapter/" + cid))
      const images = []
      for (const img of doc.querySelectorAll("img.manga-img")) {
        let u = img.attributes["data-src"] || img.attributes["src"] || ""
        if (!u || u.indexOf("data:") === 0) u = img.attributes["data-original"] || ""
        if (!u || u.indexOf("http") !== 0) continue
        if (images.indexOf(u) < 0) images.push(u)
      }
      if (!images.length) throw "本章暂无图片（可能已下架或需要付费）"
      return { images: images }
    },

    onImageLoad: (url, comicId, epId) => {
      // 图片在 s1.bzcdn.net，站点用 referrerpolicy=no-referrer，不带 Referer 也能取
      return {
        headers: {
          "User-Agent": ManHuaZhiJia.ua,
          "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
          "Referer": ManHuaZhiJia.baseUrl + "/",
        },
      }
    },

    idMatch: "^[A-Za-z0-9\\-_]+$",

    link: {
      domains: ["www.manhuazhijia.cc", "manhuazhijia.cc"],
      linkToId: (url) => ManHuaZhiJia.slugOf(url),
    },
  }
}
