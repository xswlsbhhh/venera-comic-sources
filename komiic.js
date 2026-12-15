// Komiic 漫画源（个人自用）
// 站点：https://komiic.com  接口：GraphQL /api/query（匿名可用，登录可选）
// 2026-12-16 在用户本机网络（西宁/国内直连，无代理）实测：
//   列表 recentUpdate 200、搜索 searchComicsAndAuthors 200、
//   章节 chaptersByComicId 200、图片 imagesByChapterId 200、
//   图片文件 /api/image/{kid} 200 image/jpeg
// 注：GraphQL 要求 document 内操作名与 operationName 完全一致，否则报 no operation with name
class Komiic extends ComicSource {
    name = "Komiic"
    key = "komiic"
    version = "1.0.1"
    minAppVersion = "1.0.0"
    url = "https://github.com/xswlsbhhh/venera-comic-sources"

    api = "https://komiic.com/api/query"
    ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"

    get headers() {
        return {
            "User-Agent": this.ua,
            "Referer": "https://komiic.com/",
            "Origin": "https://komiic.com",
            "Content-Type": "application/json",
        }
    }

    async gql(operationName, variables, query) {
        const res = await Network.post(
            this.api,
            this.headers,
            JSON.stringify({ operationName: operationName, variables: variables, query: query })
        )
        if (res.status !== 200) throw "Komiic 返回状态码 " + res.status
        let json
        try {
            json = JSON.parse(res.body)
        } catch (e) {
            throw "Komiic 返回内容不是 JSON"
        }
        if (json.errors) throw (json.errors[0].message || "Komiic 接口报错")
        return json.data
    }

    listFields = `
        id
        title
        status
        year
        imageUrl
        authors { id name }
        categories { id name }
        dateUpdated
    `

    toComic(c) {
        const authors = (c.authors || []).map((a) => a.name).join(" / ")
        const tags = (c.categories || []).map((t) => t.name)
        const parts = []
        if (authors) parts.push(authors)
        if (c.dateUpdated) parts.push("更新于 " + String(c.dateUpdated).slice(0, 10))
        return new Comic({
            id: String(c.id),
            title: c.title || "",
            cover: c.imageUrl || "",
            tags: tags,
            description: parts.join(" · "),
        })
    }

    async loadList(kind, page) {
        const pageSize = 20
        const pagination = {
            limit: pageSize,
            offset: (page - 1) * pageSize,
            orderBy: kind === "hot" ? "MONTH_VIEWS" : "DATE_UPDATED",
            status: "",
            asc: true,
        }
        const op = kind === "hot" ? "hotComics" : "recentUpdate"
        const data = await this.gql(
            op,
            { pagination: pagination },
            "query " + op + "($pagination: Pagination!) { " + op + "(pagination: $pagination) {" +
            this.listFields + "} }"
        )
        const list = data[op] || []
        return {
            comics: list.map((e) => this.toComic(e)),
            // 站点没有给出总页数，返回 null 表示可以继续翻
            maxPage: list.length < pageSize ? page : null,
        }
    }

    explore = [
        {
            title: "最近更新",
            type: "multiPageComicList",
            load: async (page) => await this.loadList("recent", page),
        },
        {
            title: "本月热门",
            type: "multiPageComicList",
            load: async (page) => await this.loadList("hot", page),
        },
    ]

    search = {
        load: async (keyword, options, page) => {
            const data = await this.gql(
                "searchComicAndAuthorQuery",
                { keyword: keyword },
                "query searchComicAndAuthorQuery($keyword: String!) { searchComicsAndAuthors(keyword: $keyword) { comics {" +
                this.listFields + "} } }"
            )
            const list = (data.searchComicsAndAuthors && data.searchComicsAndAuthors.comics) || []
            return {
                comics: list.map((e) => this.toComic(e)),
                // 搜索接口没有分页
                maxPage: 1,
            }
        },
        optionList: [],
    }

    comic = {
        loadInfo: async (id) => {
            const infoData = await this.gql(
                "comicByIds",
                { comicIds: [String(id)] },
                "query comicByIds($comicIds: [ID]!) { comicByIds(comicIds: $comicIds) {" +
                this.listFields + "} }"
            )
            const info = (infoData.comicByIds || [])[0]
            if (!info) throw "Komiic 找不到该漫画"

            const chapterData = await this.gql(
                "chapterByComicId",
                { comicId: String(id) },
                "query chapterByComicId($comicId: ID!) { chaptersByComicId(comicId: $comicId) { id serial type dateCreated size } }"
            )
            const all = chapterData.chaptersByComicId || []
            const chapters = new Map()
            for (const c of all) {
                if (c.type === "book") {
                    chapters.set(String(c.id), "卷 " + c.serial)
                } else {
                    chapters.set(String(c.id), "第 " + c.serial + " 话")
                }
            }

            const tags = {}
            const authors = (info.authors || []).map((a) => a.name)
            if (authors.length > 0) tags["作者"] = authors
            const cats = (info.categories || []).map((t) => t.name)
            if (cats.length > 0) tags["标签"] = cats
            if (info.status) tags["状态"] = [info.status === "END" ? "已完结" : "连载中"]
            if (info.year) tags["年份"] = [String(info.year)]

            return {
                title: info.title || "",
                cover: info.imageUrl || "",
                description: (authors.length > 0 ? "作者：" + authors.join(" / ") + "\n" : "") +
                    (info.dateUpdated ? "最近更新：" + String(info.dateUpdated).slice(0, 10) : ""),
                tags: tags,
                chapters: chapters,
                recommend: [],
            }
        },

        loadEp: async (comicId, epId) => {
            const data = await this.gql(
                "imagesByChapterId",
                { chapterId: String(epId) },
                "query imagesByChapterId($chapterId: ID!) { imagesByChapterId(chapterId: $chapterId) { id kid height width } }"
            )
            const imgs = data.imagesByChapterId || []
            if (imgs.length === 0) throw "该章没有图片，可能需要登录或有阅读限制"
            return { images: imgs.map((i) => "https://komiic.com/api/image/" + i.kid) }
        },

        onImageLoad: (url, comicId, epId) => {
            return {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                    "Referer": "https://komiic.com/comic/" + comicId + "/chapter/" + epId + "/images/all",
                },
            }
        },

        idMatch: "^(\\d+)$",

        link: {
            domains: ["komiic.com", "www.komiic.com"],
            linkToId: (url) => {
                const m = String(url).match(/\/comic\/(\d+)/)
                return m ? m[1] : null
            },
        },
    }
}
