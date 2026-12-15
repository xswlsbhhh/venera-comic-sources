// 再漫画 漫画源（个人自用）
// 站点：https://www.zaimanhua.com  接口：https://v4api.zaimanhua.com/app/v1/
// 2026-12-16 在用户本机网络（西宁/国内直连，无代理）实测：
//   更新列表 comic/update/list 200（匿名，authorization 为空串）
//   详情 comic/detail/64175?channel=android 200 errno=0（10 组章节 / 145 话）
//   章节图片 comic/chapter/64175/126993 200，page_url_hd 共 73 张
//   图片文件 images.zaimanhua.com 200 image/jpeg
// 账号相关（登录/收藏/签到）未实现，匿名即可阅读免费章节
class Zaimanhua extends ComicSource {
    name = "再漫画"
    key = "zaimanhua"
    version = "1.0.0"
    minAppVersion = "1.0.0"
    url = "https://github.com/xswlsbhhh/venera-comic-sources"

    api = "https://v4api.zaimanhua.com/app/v1/"
    site = "https://www.zaimanhua.com"
    ua = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

    get headers() {
        return {
            "User-Agent": this.ua,
            "authorization": "Bearer " + (this.loadData("token") || ""),
        }
    }

    async getJson(path) {
        const res = await Network.get(this.api + path, { headers: this.headers })
        if (res.status !== 200) throw "再漫画返回状态码 " + res.status
        let json
        try {
            json = JSON.parse(res.body)
        } catch (e) {
            throw "再漫画返回内容不是 JSON"
        }
        if (json.errno !== 0) throw (json.errmsg || "再漫画接口报错")
        return json.data
    }

    toComic(item) {
        const parts = []
        if (item.authors) parts.push(item.authors)
        if (item.last_update_chapter_name) parts.push("更新至 " + item.last_update_chapter_name)
        return new Comic({
            id: String(item.comic_id || item.id),
            title: item.title || item.name || "",
            cover: item.cover || "",
            description: parts.join(" · "),
        })
    }

    explore = [
        {
            title: "最近更新",
            type: "multiPageComicList",
            load: async (page) => {
                const data = await this.getJson("comic/update/list/0/" + page)
                const list = data || []
                return {
                    comics: list.map((e) => this.toComic(e)),
                    // 接口没给总页数，返回 null 表示可继续翻
                    maxPage: list.length < 20 ? page : null,
                }
            },
        },
    ]

    search = {
        load: async (keyword, options, page) => {
            const data = await this.getJson(
                "search/index?keyword=" + encodeURIComponent(keyword) +
                "&page=" + page + "&sort=0&size=20"
            )
            const list = (data && data.list) || []
            return {
                comics: list.map((e) => this.toComic(e)),
                maxPage: list.length < 20 ? page : null,
            }
        },
        optionList: [],
    }

    comic = {
        loadInfo: async (id) => {
            const info = await this.getJson("comic/detail/" + id + "?channel=android")
            const data = info.data || info

            const chapters = new Map()
            for (const group of (data.chapters || [])) {
                const list = (group.data || []).slice().reverse()
                for (const ch of list) {
                    let name = String(ch.chapter_title || "").trim()
                    const m = name.match(/^(?:\u8fde\u8f7d\u7248?)?(\d+(?:\.\d+)?)([\u8bdd\u5377\u8bdd]?)$/)
                    if (m) name = "\u7b2c" + m[1] + (m[2] || "\u8bdd")
                    chapters.set(String(ch.chapter_id), name)
                }
            }

            const pick = (arr) => (arr || []).map((t) => t.tag_name).filter((x) => !!x)
            const tags = {}
            const authors = pick(data.authors)
            if (authors.length > 0) tags["作者"] = authors
            const status = pick(data.status)
            if (data.last_update_chapter_name) status.push("更新至 " + data.last_update_chapter_name)
            if (status.length > 0) tags["状态"] = status
            const types = pick(data.types)
            if (types.length > 0) tags["标签"] = types

            return {
                title: data.title || "",
                cover: data.cover || "",
                description: data.description || "",
                tags: tags,
                chapters: chapters,
                recommend: [],
            }
        },

        loadEp: async (comicId, epId) => {
            const data = await this.getJson("comic/chapter/" + comicId + "/" + epId)
            const page = (data && data.data) || {}
            const images = page.page_url_hd || page.page_url || []
            if (images.length === 0) throw "该章没有返回图片，可能需要登录或有阅读限制"
            return { images: images }
        },

        onImageLoad: (url, comicId, epId) => {
            return {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
                    "Referer": "https://www.zaimanhua.com/",
                },
            }
        },

        idMatch: "^(\\d+)$",

        link: {
            domains: ["www.zaimanhua.com", "zaimanhua.com", "m.zaimanhua.com"],
            linkToId: (url) => {
                const m = String(url).match(/\/details?\/(\d+)/) || String(url).match(/comic\/(\d+)/)
                return m ? m[1] : null
            },
        },
    }
}
