# Deployment (AWS EC2 + CloudFront)

The app runs on one EC2 instance (Amazon Linux 2023): nginx on port 80 routes `/api` and `/uploads` to the
Express API (port 5000) and everything else to the React app served by Node.js (port 3000). CloudFront sits in front for HTTPS
(required for microphone access) and is the only thing allowed to reach port 80.

The web service should run `npm start` in `frontend/`. The React client defaults to same-origin `/api` and `/uploads`.

## Auto-deploy from GitHub
`rr-deploy.timer` runs `deploy/poll-deploy.sh` every minute. When `origin/main` has a new commit the server:

1. checks it out in `/opt/rr`,
2. runs `deploy/post-deploy.sh`, which reinstalls dependencies and rebuilds only the part that changed
   (backend: install + restart; frontend: install + `vite build` + restart).

So pushing to `main` updates the live site within a few minutes (a frontend change takes about 3-5 minutes to build).
The server holds no GitHub credentials (public repo) and GitHub holds no AWS credentials.

Server files that are not in git: `backend/.env`, `frontend/.env.local`, `backend/uploads/`.

Useful commands (via AWS Systems Manager Session Manager):
```
journalctl -u rr-deploy -n 50      # deploy log
journalctl -u rr-api -f            # API log
systemctl status rr-api rr-web nginx
```

## Public booking demo

Use a dedicated MongoDB database for the demo deployment, with `DEMO_LOGIN=true` and a deployment-specific `JWT_SECRET`. Run `npm run seed` from `backend/` against that database to create the synthetic accounts and booking fixtures. The demo is ready to share after the public health endpoint responds and both demo roles complete the booking walkthrough.

## Existing deployment endpoints
- Site: https://ddquhjrd71t1i.cloudfront.net
- API health: https://ddquhjrd71t1i.cloudfront.net/api/health
