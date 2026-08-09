# 河牌教练

简体中文 | [English](./README.md)

河牌教练是一门面向德州扑克零基础用户的互动规则课程。完整学习流程包括八章课程、25 个即时练习、三手提示逐步减少的引导实战、一手独立结业牌局，以及根据错误主题生成的学习总结。

本项目只用于规则教学，不包含账号、支付、真钱牌局、虚拟货币购买或随机匹配。

## 功能特点

- 八章课程覆盖牌桌组成、牌型、牌型比较、牌局阶段、玩家行动、盲注、行动顺序与最佳五张牌。
- 内置确定性的五张牌评估器与七选五规则引擎。
- 即时反馈明确区分回答正确、回答错误、行动合法但偏离目标，以及当前不可执行。
- 三手提示递减的引导实战，随后独立完成结业牌局。
- 自动保存学习进度，安全清洗损坏的本地数据，并支持按高错误主题复习。
- 使用 i18next 与 react-i18next 提供简体中文和英文界面。
- 同时适配手机与桌面，支持纯键盘操作、减少动态效果和无障碍标签。

## 技术栈

- React 19 与 TypeScript 7
- Vite 8 与 Tailwind CSS 4
- 使用 hash history 的 TanStack Router
- Zustand 与 localStorage 持久化
- i18next 与 react-i18next
- Bun Test 与 Playwright
- Oxlint 与 Oxfmt

## 本地运行

项目通过 `.bun-version` 固定使用 Bun 1.3.14，依赖版本由 `bun.lock` 锁定。

```sh
bun install
bun run dev
```

打开 Vite 输出的本地地址即可。应用默认显示简体中文，可以通过界面中的语言按钮切换为英文；语言偏好会保存在本地。

## 可用命令

```sh
bun run dev           # 启动 Vite 开发服务器
bun run build         # 类型检查并生成生产构建
bun run typecheck     # 执行 TypeScript 项目检查
bun test              # 运行单元测试
bun run test:e2e      # 运行 Playwright 端到端测试
bun run lint          # 运行 Oxlint
bun run format        # 使用 Oxfmt 格式化项目
bun run format:check  # 只检查格式，不修改文件
```

首次运行端到端测试前，请安装项目锁定版本的 Chromium：

```sh
bunx playwright install chromium
```

Playwright 会启动本地 Vite 服务器，并分别以 1440×1000 的桌面 Chromium 和 390×844 的移动 Chromium 运行测试。测试失败时才保留截图与 trace；生成的报告和测试产物已由 Git 忽略。

## 页面路由

应用使用 TanStack Router 的 hash history，因此静态构建不依赖服务器 rewrite 规则。

- `#/`：首页
- `#/course`：八章课程地图
- `#/chapter/:chapterId`：第 1 至 7 章规则练习
- `#/chapter/:chapterId/summary`：章节总结，包含第 8 章
- `#/guided`：第 8 章引导实战
- `#/graduation`：独立结业牌局
- `#/learning-summary`：学习结果与按错误主题复习

路由守卫会阻止用户在完成前置内容之前打开尚未解锁的章节或结业活动。

## 项目结构

```text
src/
├── components/   扑克牌、牌桌、页头和规则帮助等共享界面
├── content/      课程章节、练习与教学示例
├── domain/       牌型评估、玩家行动、牌局流程与进度校验
├── i18n/         i18next 配置与简体中文、英文资源
├── pages/        路由页面
└── store/        Zustand 课程与牌局状态
tests/e2e/        Playwright 用户流程、响应式、无障碍与视觉测试
```

领域层不依赖 React、Zustand 或浏览器 API。课程和牌局进度由 Zustand 管理，URL 导航状态由 TanStack Router 管理。

## 国际化

- 简体中文文案：`src/i18n/messages.ts`
- 英文文案：`src/i18n/en-US.ts`
- i18next 初始化与语言偏好持久化：`src/i18n/index.tsx`
- 课程与牌局内容本地化：`src/i18n/content.ts`

两份语言资源共用语义化翻译键。单元测试会检查两种语言的键是否一致，并确保所有面向用户的课程与牌局文案都有翻译键。切换语言时，页面语言、标题、描述、无障碍名称、即时反馈与扑克术语都会同步更新。

## 测试

当前测试套件包含 51 个 Bun 单元测试和 29 个 Playwright 端到端测试。

单元测试覆盖课程内容完整性、牌型评估、最佳五张选择、合法行动、引导与结业牌局结果、章节完成顺序、持久化数据清洗，以及翻译资源完整性。

端到端测试覆盖完整课程主流程、中英文切换与持久化、路由守卫、刷新恢复、响应式布局、交互反馈、动效控制、纯键盘操作、axe 无障碍扫描，以及确定性视觉回归。

执行完整质量检查：

```sh
bun run typecheck
bun test
bun run lint
bun run format:check
bun run build
bun run test:e2e
```

## 补充文档

- [产品需求说明](./需求说明.md)
- [技术选型说明](./技术选型.md)
