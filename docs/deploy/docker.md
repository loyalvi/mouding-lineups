# Docker

MVP 使用 nginx 静态文件镜像部署前端。

```powershell
docker build -f docker/frontend.Dockerfile -t mouding-lineups-frontend .
docker run --rm -p 8080:80 mouding-lineups-frontend
```

后端暂未实现，不提供后端镜像。
