// 热辣漫画 漫画源（个人自用）
// 站点：https://www.manga2026.com  接口：https://api.2024manga.com/api/v3/
// 2026-12-16 在用户本机网络（西宁/国内直连，无代理）实测：
//   搜索 search/comic 200、列表 comics 200（total 52404）、人气排序 ordering=-popular 200
//   详情 comic2/xysg?in_mainland=true 200（status/theme/region/author/cover 齐全）
//   目录 comic/xysg/group/default/chapters 200（17 卷 / 94 话）
//   读图 comic/xysg/chapter/{uuid} 200（94 张），图片文件 200 image/webp 291KB
// 需要固定请求头 platform:3 / version / X-Requested-With，均为公开常量，不需登录
class HotManga extends ComicSource {
    name = "热辣漫画"
    key = "hotmanga"
    version = "1.0.0"
    minAppVersion = "1.0.0"
    url = "https://github.com/xswlsbhhh/venera-comic-sources"

    api = "https://api.2024manga.com"
    ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"

    get headers() {
        return {
            "Accept": "application/json",
            "webp": "1",
            "platform": "3",
            "version": "2024.04.28",
            "X-Requested-With": "com.manga2020.app",
            "User-Agent": this.ua,
        }
    }

    async getJson(path) {
        const res = await Network.get(this.api + path, this.headers)
        if (res.status !== 200) throw "热辣漫画返回状态码 " + res.status
        let json
        try {
            json = JSON.parse(res.body)
        } catch (e) {
            throw "热辣漫画返回内容不是 JSON"
        }
        if (json.code !== 200) throw (json.message || "热辣漫画接口报错")
        return json.results || {}
    }

    toComic(item) {
        const authors = (item.author || []).map((a) => a.name).join(" / ")
        const tags = (item.theme || []).map((t) => t.name)
        const parts = []
        if (authors) parts.push(authors)
        if (item.last_chapter && item.last_chapter.name) parts.push("更新至 " + item.last_chapter.name)
        return new Comic({
            id: item.path_word,
            title: item.name || "",
            cover: item.cover || "",
            tags: tags,
            description: parts.join(" · "),
        })
    }

    async loadList(ordering, page) {
        const size = 30
        const data = await this.getJson(
            "/api/v3/comics?free_type=1&limit=" + size + "&offset=" + (page - 1) * size + "&ordering=" + ordering
        )
        const list = data.list || []
        const total = data.total || 0
        return {
            comics: list.map((e) => this.toComic(e)),
            maxPage: total > 0 ? Math.ceil(total / size) : (list.length < size ? page : null),
        }
    }

    explore = [
        {
            title: "最近更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadList("-datetime_updated", page),
        },
        {
            title: "人气漫画",
            type: "multiPageComicList",
            load: async (page) => await this.loadList("-popular", page),
        },
    ]

    search = {
        load: async (keyword, options, page) => {
            const size = 20
            const data = await this.getJson(
                "/api/v3/search/comic?platform=3&q=" + encodeURIComponent(keyword) +
                "&limit=" + size + "&offset=" + (page - 1) * size + "&free_type=1&_update=true"
            )
            const list = data.list || []
            const total = data.total || 0
            return {
                comics: list.map((e) => this.toComic(e)),
                maxPage: total > 0 ? Math.ceil(total / size) : (list.length < size ? page : null),
            }
        },
        optionList: [],
    }

    comic = {
        loadInfo: async (id) => {
            const data = await this.getJson("/api/v3/comic2/" + id + "?in_mainland=true&platform=3")
            const info = data.comic || {}
            if (!info.path_word) throw "热辣漫画找不到该漫画"

            const chapters = new Map()
            const size = 100
            for (let page = 0; page < 10; page++) {
                const res = await this.getJson(
                    "/api/v3/comic/" + id + "/group/default/chapters?limit=" + size + "&offset=" + page * size
                )
                const list = res.list || []
                for (const ch of list) {
                    chapters.set(String(ch.uuid), ch.name || ("第 " + (ch.index + 1) + " 话"))
                }
                if (list.length < size) break
            }

            const tags = {}
            const authors = (info.author || []).map((a) => a.name)
            if (authors.length > 0) tags["作者"] = authors
            const themes = (info.theme || []).map((t) => t.name)
            if (themes.length > 0) tags["题材"] = themes
            if (info.status && info.status.display) tags["状态"] = [info.status.display]
            if (info.region && info.region.display) tags["地区"] = [info.region.display]

            return {
                title: info.name || "",
                cover: info.cover || "",
                description: (info.brief || "").trim(),
                tags: tags,
                chapters: chapters,
                recommend: [],
            }
        },

        loadEp: async (comicId, epId) => {
            const data = await this.getJson("/api/v3/comic/" + comicId + "/chapter/" + epId + "?platform=3&_update=true")
            const chapter = data.chapter || {}
            const list = (chapter.contents || []).map((c) => c.url).filter((u) => !!u)
            if (list.length === 0) throw "该章没有返回图片，可能需要登录或为付费章节"
            return { images: list }
        },

        onImageLoad: (url, comicId, epId) => {
            return {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                    "Referer": "https://www.manga2026.com/",
                },
            }
        },

        idMatch: "^[a-zA-Z0-9_-]+$",

        link: {
            domains: ["www.manga2026.com", "manga2026.com", "m.manga2026.com"],
            linkToId: (url) => {
                const m = String(url).match(/\/comic\/([a-zA-Z0-9_-]+)/)
                return m ? m[1] : null
            },
        },
    }
}
