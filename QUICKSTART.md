# ⚡ Quick Start Guide

## 📥 After Unzipping

You have these files:

```
voting-app-complete/
├── server.js              # Backend
├── package.json           # Dependencies
├── Dockerfile             # Docker config
├── .dockerignore         # Docker ignore
├── public/
│   └── index.html        # Frontend
├── k8s-manifests/
│   ├── configmap.yaml    # Config
│   ├── deployment.yaml   # Deployment
│   └── service.yaml      # Service
└── README.md             # Full documentation
```

---

## ⚡ Super Quick Deploy (Copy-Paste)

```bash
# 1. Extract
unzip voting-app-complete.zip
cd voting-app-complete

# 2. Create secret (if not done)
kubectl create secret generic postgres-secret \
  --from-literal=DB_HOST=postgresqlprimary.postgres.database.azure.com \
  --from-literal=DB_PORT=5432 \
  --from-literal=DB_NAME=voting_db \
  --from-literal=DB_USER=zaheeradmin \
  --from-literal=DB_PASSWORD='YOUR_PASSWORD'

# 3. Build and push Docker image
docker login
docker build -t zaheer886/k8s-argocd-project:v2 .
docker push zaheer886/k8s-argocd-project:v2

# 4. Allow AKS → PostgreSQL
az postgres flexible-server firewall-rule create \
  --resource-group YOUR_RG \
  --name postgresqlprimary \
  --rule-name "AllowAzure" \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0

# 5. Push manifests to GitHub
cd k8s-manifests
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/voting-app-k8s.git
git push -u origin main

# 6. Deploy with ArgoCD (via UI or kubectl)
# See README.md Step 6 for details

# 7. Get app URL
kubectl get svc voting-app-service
# Open http://<EXTERNAL-IP>
```

---

## ✅ What to Replace

Before running commands, replace:
- `YOUR_PASSWORD` → Your actual PostgreSQL password
- `YOUR_RG` → Your Azure resource group name
- `YOUR_USERNAME` → Your GitHub username

---

## 🎯 Result

After these steps:
- ✅ App running on AKS
- ✅ Connected to PostgreSQL
- ✅ All users see same votes
- ✅ GitOps enabled with ArgoCD

---

## 📖 Need More Details?

Read the full **README.md** in this folder for:
- Detailed explanations
- Troubleshooting
- Testing procedures
- Architecture diagrams
- Update workflows

---

**Total time: ~10 minutes** 🚀
