# Commands

前端命令在 `frontend/` 下运行：

```powershell
cd frontend
pnpm dev
pnpm generate:dictionaries
pnpm test
pnpm build
pnpm preview
```

`pnpm generate:dictionaries` 会从当前 `data/seed/teams.json` 抽取武将、战法、阵型、装备、马匹和韬略占位字典。运行后需要再执行 `pnpm test`。

命令不存在时，不要在变更说明里写已验证。
