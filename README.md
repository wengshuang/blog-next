# Weng Lab

[打开 Weng Lab](https://wengshuang.github.io/) · 基于 Next.js 和 React 的交互实验集。首页默认展示四季输入框，可通过顶部导航切换示例。

## 在线体验

- [四季输入框](https://wengshuang.github.io/season-input)：切换花园、海洋、落叶和飘雪场景。点击 `＋` 插入当季灵感，按 `Enter` 记录，按 `Shift + Enter` 换行。记录仅保留在当前页面，刷新后清空。
- [语音山丘](https://wengshuang.github.io/voice-mound)：用字符或圆点呈现声音的起伏。演示模式无需麦克风，也可授权麦克风后用自己的声音驱动动画。
- [液态日历](https://wengshuang.github.io/calendar)：切换月份，点击日期多选或取消选择。相邻选区会融合，点击 `Clear` 清空当月选择。

## 本地开发

使用 Node.js 20 和 Yarn 1.x，在仓库根目录运行：

```sh
yarn install --frozen-lockfile
yarn dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 构建与发布

`yarn deploy` 在本地执行 `next build` 和 `next export`，将静态文件输出到 `out/`，不会上传到线上。

推送到 `master` 后，[GitHub Actions](.github/workflows/main.yml) 自动构建并发布到 GitHub Pages。当前站点使用根路径 `/`，无需添加仓库名前缀或启动 PM2 服务。
