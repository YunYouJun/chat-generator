# chat-generator

[关于](https://chat.yunyoujun.cn/about)

## Collections

- [Joker](https://chat.yunyoujun.cn/dataset/joker): 结局选择器
- [表格投稿](https://yunlefun.feishu.cn/wiki/CP3LwoFW8idLg9kmTxhcPuLSnBf?sheet=6a7dc9)

## TODO

- [未来计划](https://chat.yunyoujun.cn/about#%E6%9C%AA%E6%9D%A5%E8%AE%A1%E5%88%92)
- Joker
  - Gif 生成器

## 云乐坊 Web 与原生导航

[Chat 配置](./app/config/navigation.ts) 定义合集、编辑、随机、设置，以及帮助和外观操作。浏览器与云乐坊 iOS 共用这份配置。支持原生导航的宿主确认接管后，网页收起对应控件。普通浏览器和旧版宿主继续显示网页导航。

[导航组件与接入示例](https://github.com/YunLeFun/design/blob/main/packages/ui/README.md) 由 `@yunlefun/ui` 提供。Chat 从 `@yunlefun/ui/navigation/vue` 引入 `CloudNavigationBar`，在 Nuxt 中按顺序加载 `@yunlefun/ui/css` 和 `@yunlefun/ui/navigation.css`。运行 `pnpm test:navigation` 验证页面归属、原生菜单、外观偏好与事件分发。

## 页面直达检查

Nuxt 为固定页面和 `packages/datasets/toc.json` 中的每个合集生成独立的 `index.html`。新增固定页面时同步更新 `nuxt.config.ts` 中的 `nitro.prerender.routes`。

保留 `/404/index.html` 作为前端页面，避免在产物根目录生成 [会干扰 EdgeOne 前端路由的 `404.html`](https://pages.edgeone.ai/document/custom-404-page)。`edgeone.json` 为未匹配的请求提供 [SPA 回退](https://pages.edgeone.ai/document/edgeone-json#spa-frontend-routing)。

用普通静态服务器检查构建产物，避免开发服务器的回退规则掩盖缺失的页面入口。

```sh
pnpm generate
python3 -m http.server 3000 --bind 127.0.0.1 --directory .output/public
# 另开终端
node scripts/check-routes.mjs
```

运行 `node scripts/check-routes.mjs https://chat.yunyoujun.cn` 校验线上页面、合集、尾斜线、头像分享参数及静态文件。省略域名时检查本机 3000 端口。直接发起 HTTP 请求可以避免已安装的 PWA 掩盖服务端 404。
