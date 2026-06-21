# Static Site Deploy

MVP 先按静态站部署。

## 本地

```powershell
cd frontend
pnpm build
pnpm preview
```

## 内网预览

优先部署到内网 Ubuntu，通过局域网或 Tailscale 访问。

## 公开访问

如需公开，再考虑外网服务器 + Caddy。管理接口默认不公网暴露。
