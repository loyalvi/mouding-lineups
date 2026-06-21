# 0002 Keep Project Cockpit In Obnotes

## Decision

项目想法、取舍、路线图和复盘继续放在 Obsidian 知识库；代码仓库只放工程事实。

## Reason

知识库用于发掘需求和记录长期判断，代码仓库用于实现和验证。混在一起会让 README 和项目页都变得难维护。

## Consequence

- 本仓库 README 和 docs 必须跟代码保持一致。
- 重要产品取舍需要回写 Obsidian 项目页。
- 可复用技术经验再提炼到 Obsidian `Codes/`。
