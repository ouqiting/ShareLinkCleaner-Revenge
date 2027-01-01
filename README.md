# ShareLinkCleaner (Revenge)

在 Discord 手机端发送消息前，自动净化抖音、B 站和 X 分享链接，防止泄露分享者信息。

| 发送前 | 发送后 |
|---|---|
| `https://v.douyin.com/xxxx/ :4pm 04/23 q@r.Eh fbA:/` | `https://www.douyin.com/note/<id>` |
| `https://b23.tv/xxxx` | `https://www.bilibili.com/video/<BV号>` |
| `https://www.bilibili.com/video/<BV号>/?share_source=copy_web&vd_source=...` | `https://www.bilibili.com/video/<BV号>` |
| `https://x.com/<user>/status/<id>?s=46&t=...` | `https://x.com/<user>/status/<id>` |

短链会先实际跳转一次以取得目标地址。解析失败时会阻止发送，并把原文复制到剪贴板。

## 安装

在 Revenge 中添加插件地址：

```
https://ouqiting.github.io/ShareLinkCleaner-Revenge/ShareLinkCleaner/
```
