# Deployment

Serviqo runs on an AWS EC2 server (Ubuntu 24.04, eu-north-1) next to other small apps.

```
Browser ──HTTPS──> CloudFront ──HTTP :8082──> Nginx ──┬── /api, /uploads ──> Node API (PM2 "serviqo-api", :5100) ──> MongoDB (local)
                                                       └── everything else ──> /var/www/serviqo/current (built React app)
```

- **CloudFront** gives the site HTTPS, which browsers require for the microphone.
- The security group only lets CloudFront reach port 8082.

## Auto-deploy from GitHub

`serviqo-deploy.timer` runs [`update.sh`](update.sh) every minute. When the `main` branch on GitHub has a new commit, it:

1. pulls the commit into `/home/ubuntu/Serviqo`;
2. if `backend/` changed: reinstalls packages and reloads the API with no downtime;
3. if `frontend/` changed: builds the site into a new folder, then switches `current` to it in one step.

A frontend change goes live in about 1–3 minutes. If a build fails, the previous version keeps running, and that commit is skipped until a newer one arrives. The server needs no GitHub credentials because the repository is public.

## Useful commands (on the server)

```bash
cd ~/Serviqo
journalctl -u serviqo-deploy -n 50 --no-pager   # recent deploys and any build errors
pm2 logs serviqo-api --lines 100                 # API log
pm2 status                                       # all apps on this server
bash deploy/update.sh --force                    # redeploy the current commit now
cat .deployed                                    # commit that is live
```

**Roll back** to the previous website build:

```bash
cd /var/www/serviqo
ls -t releases                                   # newest first
ln -sfn /var/www/serviqo/releases/<older> current
```

To roll back the API, push a revert commit to `main`.

**Production settings** are in `~/Serviqo/backend/.env`, which is not in Git. After changing it, run `pm2 reload serviqo-api --update-env`. Important values:

| Variable | Production value |
|---|---|
| `NODE_ENV` | `production` (secure cookies) |
| `PORT` | `5100` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/serviqo` |
| `FRONTEND_ORIGIN` | The CloudFront URL |
| `JWT_SECRET` | A long random string, unique to production |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | AI features (`gemini-3.5-flash-lite`) |
| `CLOUDINARY_*` | Uploads |

**Demo data:** `cd ~/Serviqo/backend && npm run seed` resets the demo accounts, workers and reviews. Real accounts are kept.

## Setting up a server from scratch

Requirements: Ubuntu with Node.js 20.19+ or 22, npm, PM2 (`sudo npm i -g pm2`), Nginx and MongoDB.

```bash
git clone https://github.com/HumayunSaghir/RoshanRozgar.git ~/Serviqo
cd ~/Serviqo
cp backend/.env.example backend/.env     # then fill in the production values above
bash deploy/setup.sh                      # PM2, Nginx site, auto-deploy timer, first build
(cd backend && npm run seed)              # demo data
```

Then:
1. In the EC2 security group, allow inbound TCP 8082 from the CloudFront prefix list (`com.amazonaws.global.cloudfront.origin-facing`).
2. Create a CloudFront distribution:
   - **Origin:** the instance's public DNS name, HTTP only, port 8082.
   - **Viewer protocol:** redirect HTTP to HTTPS.
   - **Allowed methods:** all.
   - **Cache policy:** CachingDisabled.
   - **Origin request policy:** AllViewerExceptHostHeader.
3. Set `FRONTEND_ORIGIN` in `backend/.env` to the CloudFront URL.
