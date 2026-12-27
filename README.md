# chat-generator

[关于](https://chat.yunyoujun.cn/about)

## Collections

- [Joker](https://chat.yunyoujun.cn/dataset/joker): 结局选择器
- [表格投稿](https://yunlefun.feishu.cn/wiki/CP3LwoFW8idLg9kmTxhcPuLSnBf?sheet=6a7dc9)

## TODO

- [未来计划](https://chat.yunyoujun.cn/about#%E6%9C%AA%E6%9D%A5%E8%AE%A1%E5%88%92)
- Joker
  - Gif 生成器

## 页面直达检查

`edgeone.json` 使用 [EdgeOne 的 SPA 回退规则](https://pages.edgeone.ai/document/edgeone-json#spa-frontend-routing)。保留 `/*` 到 `/index.html` 的固定写法，静态文件和函数仍优先匹配。

运行 `node scripts/check-routes.mjs https://chat.yunyoujun.cn` 校验线上页面、合集、尾斜线、头像分享参数及静态文件。省略域名时检查本机 3000 端口。直接发起 HTTP 请求可以避免已安装的 PWA 掩盖服务端 404。
