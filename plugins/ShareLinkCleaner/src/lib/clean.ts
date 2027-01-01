// Short link, optionally followed by Douyin's share code like " :4pm 04/23 q@r.Eh fbA:/"
const SHORT_LINK_RE = /(https?:\/\/(?:b23\.tv|v\.douyin\.com)\/[\w-]+\/?)(?:[ \t]+(?:(?!https?:)[\w@.:/ \t]){0,60}?:\/)?/gi;
const BILIBILI_VIDEO_RE = /https?:\/\/(?:(?:www|m)\.)?bilibili\.com\/video\/(BV[0-9A-Za-z]{10}|av\d+)(?:[/?#][\w\-.~:/?#@!$&'*+,;=%]*)?/gi;
const X_QUERY_RE = /(https?:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/[\w\-./%]*)\?[\w\-.~:/?#@!$&'*+,;=%]*/gi;
const SHORT_HOST_RE = /^https?:\/\/(?:b23\.tv|v\.douyin\.com)\//i;
const DOUYIN_SHARE_RE = /^https?:\/\/[^/?#]*douyin\.com\/share\/(\w+)\/(\d+)/i;
// Hermes' URL polyfill lacks hostname/pathname, so split manually
const URL_PARTS_RE = /^(https?:\/\/[^/?#]+)([^?#]*)/i;

const RESOLVE_TIMEOUT = 8000;

function cleanResolvedUrl(url: string) {
    const douyinShare = url.match(DOUYIN_SHARE_RE);
    if (douyinShare) return `https://www.douyin.com/${douyinShare[1]}/${douyinShare[2]}`;

    const parts = url.match(URL_PARTS_RE);
    if (!parts) throw new Error(`Unexpected resolved url: ${url}`);
    return parts[1] + parts[2];
}

// RN fetch follows redirects and has no CORS, so the final url is the resolved one
async function resolveShortLink(link: string) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Timed out resolving ${link}`)), RESOLVE_TIMEOUT);
    });

    try {
        const res = await Promise.race([fetch(link.replace(/^http:/i, "https:"), { method: "HEAD" }), timeout]);
        if (!res.url || SHORT_HOST_RE.test(res.url)) throw new Error(`No redirect for ${link}`);
        return cleanResolvedUrl(res.url);
    } finally {
        clearTimeout(timer);
    }
}

export function hasUrl(content: string) {
    return /https?:\/\//i.test(content);
}

export async function cleanContent(content: string) {
    const links = new Set<string>();
    content.replace(SHORT_LINK_RE, (match, link: string) => {
        links.add(link);
        return match;
    });

    const resolved = new Map<string, string>();
    await Promise.all(Array.from(links, async link => {
        resolved.set(link, await resolveShortLink(link));
    }));

    return content
        .replace(SHORT_LINK_RE, (_, link: string) => resolved.get(link)!)
        .replace(BILIBILI_VIDEO_RE, (_, id: string) => `https://www.bilibili.com/video/${id}`)
        .replace(X_QUERY_RE, "$1");
}
