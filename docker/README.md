# Docker

MVP 按静态站部署，只构建 `frontend/` 的 Vite 产物。

示例：

```powershell
docker build -f docker/frontend.Dockerfile -t mouding-lineups-frontend .
docker run --rm -p 8080:80 mouding-lineups-frontend
```

后端暂未实现，不提供后端镜像。
