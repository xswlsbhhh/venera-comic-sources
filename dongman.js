// 咚漫（www.dongmanmanhua.cn）漫画源
// 全部接口均为站点 PC 网页公开接口，无需登录、无需签名，国内网络可直连。
// 接口实测时间：2026-12-16
//   搜索      /search?keyword=xx&page=1            -> SSR HTML，结果条数写在「相关搜索结果为N」
//   详情+目录 /episodeList?titleNo=xx[&page=N]      -> SSR HTML，含 og: 元信息与全部章节链接
//   阅读      /{GENRE}/{slug}/{话名}/viewer?title_no=xx&episode_no=N -> HTML 内 class="_images" 的 data-url
//   图片      cdn.dongmanmanhua.cn/...             -> 直接可下，无需 referer

class Dongman extends ComicSource {
    name = "咚漫"
    key = "dongman"
    version = "1.0.0"
    minAppVersion = "1.0.0"
    url = "https://github.com/xswlsbhhh/venera-comic-sources"

    host = "https://www.dongmanmanhua.cn"
    ua = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

    weekdays = [
        ["MONDAY", "周一更新"],
        ["TUESDAY", "周二更新"],
        ["WEDNESDAY", "周三更新"],
        ["THURSDAY", "周四更新"],
        ["FRIDAY", "周五更新"],
        ["SATURDAY", "周六更新"],
        ["SUNDAY", "周日更新"],
    ]

    async getHtml(path) {
        const url = path.startsWith("http") ? path : this.host + path
        const res = await Network.get(url, {
            headers: {
                "User-Agent": this.ua,
                "Referer": this.host + "/",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "zh-CN,zh;q=0.9",
            },
        })
        if (res.status !== 200) throw "HTTP " + res.status + " " + url
        return res.body
    }

    decode(s) {
        if (!s) return ""
        return s
            .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(parseInt(d, 10)))
            .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&quot;/g, "\"")
            .replace(/&apos;/g, "'")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
    }

    fixUrl(u) {
        if (!u) return ""
        if (u.startsWith("//")) return "https:" + u
        if (u.startsWith("http://")) return "https://" + u.slice(7)
        if (u.startsWith("https://")) return u
        return this.host + u
    }

    meta(html, prop) {
        const re = new RegExp('<meta[^>]*property="' + prop + '"[^>]*content="([^"]*)"')
        const m = html.match(re)
        return m ? this.decode(m[1]).trim() : ""
    }

    // 解析列表片段：每条是 <li id="title_li_xxxx" data-title-no="xxxx"> ... </li>
    parseItems(segment) {
        const out = []
        const parts = segment.split('<li id="title_li_')
        for (let i = 1; i < parts.length; i++) {
            const p = parts[i]
            const idM = p.match(/^(\d+)/)
            const titleM = p.match(/<p class="subj">([^<]*)<\/p>/)
            if (!idM || !titleM) continue
            const imgM = p.match(/<img[^>]*src="([^"]*)"/)
            const authorM = p.match(/<p class="author">([^<]*)<\/p>/)
            const genreM = p.match(/<p class="genre[^"]*">([^<]*)<\/p>/)
            const tags = []
            if (genreM) {
                const g = this.decode(genreM[1]).trim()
                if (g) tags.push(g)
            }
            out.push(new Comic({
                id: idM[1],
                title: this.decode(titleM[1]).trim(),
                cover: imgM ? this.fixUrl(imgM[1]) : "",
                tags: tags,
                description: authorM ? this.decode(authorM[1]).trim() : "",
            }))
        }
        return out
    }

    // 更新日历整页较大，按星期切成 7 段；一次抓取后缓存，避免每次翻页重复下载
    async getSchedule() {
        if (!this._schedule) this._schedule = await this.getHtml("/dailySchedule")
        return this._schedule
    }

    async loadWeekday(day, page, pageSize) {
        const html = await this.getSchedule()
        const re = new RegExp('<div class="daily_section\\s+_list_' + day + '">')
        const m = html.match(re)
        if (!m) return { comics: [], maxPage: 1 }
        const rest = html.slice(m.index + m[0].length)
        const nextM = rest.match(/<div class="daily_section\s+_list_[A-Z]+">/)
        const seg = nextM ? rest.slice(0, nextM.index) : rest
        const all = this.parseItems(seg)
        const start = (page - 1) * pageSize
        return {
            comics: all.slice(start, start + pageSize),
            maxPage: Math.max(1, Math.ceil(all.length / pageSize)),
        }
    }

    explore = [
        {
            title: "周一更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadWeekday("MONDAY", page, 24),
        },
        {
            title: "周二更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadWeekday("TUESDAY", page, 24),
        },
        {
            title: "周三更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadWeekday("WEDNESDAY", page, 24),
        },
        {
            title: "周四更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadWeekday("THURSDAY", page, 24),
        },
        {
            title: "周五更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadWeekday("FRIDAY", page, 24),
        },
        {
            title: "周六更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadWeekday("SATURDAY", page, 24),
        },
        {
            title: "周日更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadWeekday("SUNDAY", page, 24),
        },
    ]

    search = {
        load: async (keyword, options, page) => {
            const html = await this.getHtml(
                "/search?keyword=" + encodeURIComponent(keyword) + "&page=" + page
            )
            const items = this.parseItems(html)
            // 站点搜索不分页（结果一次给全），页数固定为 1
            return { comics: items, maxPage: 1 }
        },
    }

    comic = {
        loadInfo: async (id) => {
            let first = ""
            const seen = {}
            const items = []
            for (let page = 1; page <= 20; page++) {
                const html = await this.getHtml("/episodeList?titleNo=" + id + "&page=" + page)
                if (page === 1) first = html
                const re = /href="\/\/(www\.dongmanmanhua\.cn\/[^"]*viewer\?title_no=\d+&(?:amp;)?episode_no=(\d+))"[\s\S]{0,900}?<span class="subj"><span>([^<]*)<\/span>/g
                let m
                let added = 0
                while ((m = re.exec(html)) !== null) {
                    const path = m[1]
                    if (seen[path]) continue
                    seen[path] = 1
                    items.push({
                        ep: parseInt(m[2], 10),
                        path: "/" + path.replace(/^www\.dongmanmanhua\.cn\//, ""),
                        name: this.decode(m[3]).trim(),
                    })
                    added++
                }
                if (added === 0) break
            }

            items.sort((a, b) => a.ep - b.ep)
            const chapters = new Map()
            for (const e of items) {
                chapters.set(e.path, e.name || ("第" + e.ep + "话"))
            }

            const rawTitle = this.meta(first, "og:title")
            const title = rawTitle.replace(/_官方在线漫画阅读.*$/, "").trim()

            const author = this.meta(first, "com-dongman:webtoon:author")
            const dayM = first.match(/<p class="day_info">([^<]*)<\/p>/)
            const day = dayM ? this.decode(dayM[1]).trim() : ""

            const genres = []
            const gre = /class="genre g_[a-z0-9]+">([^<]*)</g
            let gm
            while ((gm = gre.exec(first)) !== null) {
                const g = this.decode(gm[1]).trim()
                if (g && genres.indexOf(g) < 0) genres.push(g)
            }

            const statusM = first.match(/serial_status:([A-Z_]+)/)
            const statusMap = { "SERIES": "连载中", "TERMINATION": "已完结", "REST": "休载中" }
            const status = statusM && statusMap[statusM[1]] ? statusMap[statusM[1]] : ""

            const tags = {}
            if (author) tags["作者"] = [author]
            if (genres.length > 0) tags["题材"] = genres.slice(0, 4)
            if (day) tags["更新"] = [day.replace(/^在/, "")]
            if (status) tags["状态"] = [status]

            return {
                title: title,
                cover: this.fixUrl(this.meta(first, "og:image")),
                description: this.meta(first, "og:description"),
                tags: tags,
                chapters: chapters,
                recommend: [],
            }
        },

        loadEp: async (comicId, epId) => {
            const html = await this.getHtml(epId)
            const images = []
            // 正片图片统一是 class="_images" + data-url；章节选择器里的封面是 class="_thumbnailImages"，不会被匹配
            const re = /class="_images[^"]*"[\s\S]{0,400}?data-url="([^"]+)"/g
            let m
            while ((m = re.exec(html)) !== null) {
                const u = this.fixUrl(this.decode(m[1]))
                if (images.indexOf(u) < 0) images.push(u)
            }
            if (images.length === 0) throw "该话可能需要登录/付费，或已下架"
            return { images: images }
        },

        onImageLoad: (url, comicId, epId) => {
            return {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
                    "Referer": "https://www.dongmanmanhua.cn/",
                },
            }
        },

        idMatch: "^(\\d+)$",

        link: {
            domains: ["www.dongmanmanhua.cn", "dongmanmanhua.cn", "m.dongmanmanhua.cn"],
            linkToId: (url) => {
                const m = url.match(/title_?[nN]o=(\d+)/)
                return m ? m[1] : null
            },
        },
    }
}
