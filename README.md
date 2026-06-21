# Mouding Lineups

《三国：谋定天下》阵容资料站。MVP 先用前端静态 JSON 数据展示 UP 主、赛季版本、方案组和阵容卡片，后续再判断是否增加 SQLite、管理页和 OCR 辅助录入。

## 当前阶段

- 状态：prototype / MVP
- 前端：Vue 3 + Vite + TypeScript + Element Plus + Pinia
- 数据来源：本地攻略图识别样本
- 当前 UP：墨镜老表、君不见、春虫虫玩三谋
- 当前赛季：S15 中期
- 当前数据：10 个方案组，36 套阵容

## 快速开始

```powershell
cd frontend
pnpm install
pnpm dev
```

常规验证：

```powershell
pnpm test
pnpm build
```

## 目录

```text
docker/                # 静态站镜像和 nginx 配置
frontend/              # Vue 3 + Vite 前端工程
frontend/data/seed/    # 首批种子 JSON 数据
backend/               # 后端预留目录，MVP 暂不实现
docs/product/          # 产品需求、MVP、用户流程
docs/architecture/     # 架构和数据模型
docs/data/             # 数据来源、识别、复核和 schema
docs/dev/              # 开发环境、命令、测试
docs/deploy/           # 静态站点、Docker、内网预览
```

## 文档入口

- [MVP](docs/product/mvp.md)
- [开发计划](docs/product/development-plan.md)
- [需求说明](docs/product/requirements.md)
- [数据模型](docs/architecture/data-model.md)
- [种子数据说明](docs/data/seed-data.md)
- [复核规则](docs/data/review-rules.md)
- [开发环境](docs/dev/setup.md)
- [常用命令](docs/dev/commands.md)

## 知识库入口

项目想法、取舍、路线图和复盘继续维护在 Obsidian：

```text
F:\obnotes\Project\个人项目\Incubating\三国谋定天下.md
```

代码仓库只记录会随实现变化的工程事实。
