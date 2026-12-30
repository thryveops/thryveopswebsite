# ThryveOps Reply Worker

Cloudflare Worker powering [reply.thryveops.com](https://reply.thryveops.com) (official Instagram API with Instagram Login comment-to-DM automation).

## Local Checks

```bash
cd workers/reply
bun install
bun run typecheck
bun test
```

## Deploy

Store Cloudflare credentials and Worker secrets outside git at `~/.config/thryveops/reply.env` (`chmod 600`).

```bash
set -a && source ~/.config/thryveops/reply.env && set +a && bun run deploy
```

## Assets

- `assets/app-icon-1024.png`: 1024x1024 app icon for the Meta App dashboard.
