# 🗳️ Voting App with PostgreSQL Database - Complete Package

A full-stack voting application with Node.js backend, PostgreSQL database, and Kubernetes deployment ready for ArgoCD GitOps.

---

## 📦 What's Included

```
voting-app-complete/
├── server.js                    # Node.js backend with PostgreSQL
├── package.json                 # Dependencies (Express, pg, cors)
├── Dockerfile                   # Docker configuration
├── .dockerignore               # Docker ignore rules
├── public/
│   └── index.html              # Frontend with real-time voting
├── k8s-manifests/
│   ├── configmap.yaml          # Application configuration
│   ├── deployment.yaml         # Kubernetes deployment (v2 with database)
│   └── service.yaml            # LoadBalancer service
└── README.md                   # This file
```

---

## 🎯 Prerequisites

Before starting, make sure you have:

- ✅ Azure Kubernetes Service (AKS) cluster running
- ✅ ArgoCD installed in your AKS cluster
- ✅ Azure PostgreSQL Flexible Server created
- ✅ Database `voting_db` created in PostgreSQL
- ✅ Kubernetes secret `postgres-secret` created with:
  - `DB_HOST`: postgresqlprimary.postgres.database.azure.com
  - `DB_PORT`: 5432
  - `DB_NAME`: voting_db
  - `DB_USER`: zaheeradmin
  - `DB_PASSWORD`: your-password
- ✅ Docker installed locally
- ✅ GitHub repository created for manifests

---

## 🚀 Quick Start (10 Minutes)

### Step 1: Extract and Review (1 minute)

```bash
# You already unzipped the file
cd voting-app-complete

# Verify structure
ls -la
# Should see: server.js, package.json, Dockerfile, public/, k8s-manifests/
```

---

### Step 2: Create Kubernetes Secret (if not done) (2 minutes)

```bash
# Skip if you already created this!
kubectl create secret generic postgres-secret \
  --from-literal=DB_HOST=postgresqlprimary.postgres.database.azure.com \
  --from-literal=DB_PORT=5432 \
  --from-literal=DB_NAME=voting_db \
  --from-literal=DB_USER=zaheeradmin \
  --from-literal=DB_PASSWORD='YOUR_ACTUAL_PASSWORD'

# Verify
kubectl get secret postgres-secret
```

---

### Step 3: Build and Push Docker Image (5 minutes)

```bash
# Login to Docker Hub
docker login
# Enter username: zaheer886
# Enter password: <your-docker-password>

# Build the image
docker build -t zaheer886/k8s-argocd-project:v2 .

# This will:
# - Use Node.js 18 Alpine base
# - Install npm dependencies (express, pg, cors)
# - Copy server.js and public/index.html
# - Expose port 3000

# Push to Docker Hub
docker push zaheer886/k8s-argocd-project:v2

# Verify
docker images | grep k8s-argocd-project
```

**Alternative: Use Azure Container Registry (ACR)**
```bash
# If you prefer ACR instead of Docker Hub
export ACR_NAME="your-acr-name"
az acr login --name $ACR_NAME

# Build and push
docker build -t $ACR_NAME.azurecr.io/voting-app:v2 .
docker push $ACR_NAME.azurecr.io/voting-app:v2

# Then update deployment.yaml:
# image: <your-acr>.azurecr.io/voting-app:v2
```

---

### Step 4: Allow AKS to Access PostgreSQL (2 minutes)

```bash
# Get your resource group
az group list --output table

export RESOURCE_GROUP="your-resource-group-name"

# Create firewall rule
az postgres flexible-server firewall-rule create \
  --resource-group $RESOURCE_GROUP \
  --name postgresqlprimary \
  --rule-name "AllowAzureServices" \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0

# Verify
az postgres flexible-server firewall-rule list \
  --resource-group $RESOURCE_GROUP \
  --name postgresqlprimary \
  --output table
```

---

### Step 5: Push Manifests to GitHub (3 minutes)

```bash
# Navigate to k8s-manifests directory
cd k8s-manifests

# Initialize git (if not already a repo)
git init

# Add files
git add configmap.yaml deployment.yaml service.yaml

# Commit
git commit -m "Initial commit: Voting app with PostgreSQL backend"

# Add your GitHub repository as remote
# Create the repo first at https://github.com/new
git remote add origin https://github.com/YOUR_USERNAME/voting-app-k8s.git

# Push
git branch -M main
git push -u origin main
```

---

### Step 6: Deploy with ArgoCD (2 minutes)

#### Option A: Via ArgoCD UI (Recommended)

1. Open ArgoCD UI:
   ```bash
   kubectl port-forward svc/argocd-server -n argocd 8080:443
   # Open: https://localhost:8080
   ```

2. Login with admin credentials

3. Click **"+ NEW APP"**

4. Fill in:
   - **Application Name**: `voting-app`
   - **Project**: `default`
   - **Sync Policy**: `Automatic`
   - Enable:
     - ✅ **PRUNE RESOURCES**
     - ✅ **SELF HEAL**
   - **Repository URL**: `https://github.com/YOUR_USERNAME/voting-app-k8s.git`
   - **Path**: `.` (or folder where manifests are)
   - **Cluster**: `https://kubernetes.default.svc`
   - **Namespace**: `default`

5. Click **"CREATE"**

#### Option B: Via kubectl

```bash
cat > argocd-app.yaml <<EOF
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: voting-app
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/YOUR_USERNAME/voting-app-k8s.git
    targetRevision: HEAD
    path: .
  destination:
    server: https://kubernetes.default.svc
    namespace: default
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
EOF

kubectl apply -f argocd-app.yaml
```

---

### Step 7: Watch Deployment (3 minutes)

```bash
# Watch pods being created
kubectl get pods -w

# Wait for all 3 pods to be Running
# Press Ctrl+C when done

# Check logs
kubectl logs -l app=voting-app --tail=50

# You should see:
# ✅ Database initialized successfully
# 🚀 Voting app server running on port 3000
# 📊 Database: postgresqlprimary.postgres.database.azure.com/voting_db
```

---

### Step 8: Access and Test! (2 minutes)

```bash
# Get external IP
kubectl get svc voting-app-service

# Wait for EXTERNAL-IP to appear (2-5 minutes)
# Then open in browser: http://<EXTERNAL-IP>
```

**Test voting:**
1. Vote for Pet Hamster 🐹 or Black Hole 🌌
2. **Refresh page** - vote persists! ✅
3. **Open in another browser** - same vote count! ✅
4. **Vote from another device** - all users see same totals! ✅

---

## 🗄️ Verify Database

```bash
# Connect to PostgreSQL
export PGHOST=postgresqlprimary.postgres.database.azure.com
export PGUSER=zaheeradmin
export PGDATABASE=voting_db
export PGPASSWORD='your-password'

psql

# In psql:
\dt                    # List tables (should see 'votes')
SELECT * FROM votes;   # View all votes
\q                     # Exit
```

---

## 📊 Architecture

```
┌─────────────┐
│   Users     │
│  (Browser)  │
└──────┬──────┘
       │ HTTP
       ▼
┌─────────────────────┐
│  LoadBalancer       │
│  (External IP)      │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Service            │
│  voting-app-service │
│  Port: 80 → 3000    │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  Deployment (3 replicas)        │
│  ┌─────────┐ ┌─────────┐       │
│  │ Pod 1   │ │ Pod 2   │ ...   │
│  │ Node.js │ │ Node.js │       │
│  │ :3000   │ │ :3000   │       │
│  └────┬────┘ └────┬────┘       │
└───────┼───────────┼─────────────┘
        │           │
        │ SQL Query │
        ▼           ▼
┌─────────────────────────────────┐
│  Azure PostgreSQL               │
│  postgresqlprimary              │
│  Database: voting_db            │
│  Table: votes                   │
└─────────────────────────────────┘
```

---

## 🔧 Application Details

### Backend API (server.js)

**Endpoints:**
- `GET /health` - Health check
- `GET /api/votes` - Get current vote counts
- `POST /api/vote` - Cast a vote (body: `{"option": "hamster"}`)
- `POST /api/reset` - Reset all votes (for testing)

**Database Schema:**
```sql
CREATE TABLE votes (
    id SERIAL PRIMARY KEY,
    option VARCHAR(50) NOT NULL,
    voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Frontend (public/index.html)

- Real-time vote counting
- Auto-refresh every 5 seconds
- Responsive design
- Visual progress bars
- Connection status indicator

---

## 🧪 Testing Disaster Recovery

### Test 1: Pod Deletion
```bash
kubectl delete pod -l app=voting-app --force
kubectl get pods -w
# New pod starts, votes still in database! ✅
```

### Test 2: Scale Down and Up
```bash
kubectl scale deployment voting-app --replicas=1
kubectl scale deployment voting-app --replicas=3
# All votes preserved! ✅
```

### Test 3: GitOps Update
```bash
# Edit deployment.yaml in GitHub
# Change replicas: 3 to replicas: 5
git add deployment.yaml
git commit -m "Scale to 5"
git push

# ArgoCD auto-deploys!
kubectl get pods -w
# Should see 5 pods! ✅
```

---

## 🐛 Troubleshooting

### Pods in CrashLoopBackOff?

```bash
# Check logs
kubectl logs -l app=voting-app --tail=100

# Common issues:
# 1. Wrong database credentials
# 2. Firewall blocking connection
# 3. Database doesn't exist
```

**Fix:**
```bash
# Verify secret
kubectl get secret postgres-secret -o yaml

# Test database connection
kubectl run -it --rm test-db --image=postgres:15 --restart=Never -- \
  psql -h postgresqlprimary.postgres.database.azure.com \
       -U zaheeradmin \
       -d voting_db
```

### Can't Access Application?

```bash
# Check service
kubectl get svc voting-app-service

# Check pods
kubectl get pods

# Check logs
kubectl logs -l app=voting-app -f
```

### Image Not Found?

```bash
# Verify image exists
docker images | grep k8s-argocd-project

# Or check Docker Hub
docker pull zaheer886/k8s-argocd-project:v2
```

---

## 🔄 Update Workflow

When you want to make changes:

1. **Update code locally**
2. **Build new version**:
   ```bash
   docker build -t zaheer886/k8s-argocd-project:v3 .
   docker push zaheer886/k8s-argocd-project:v3
   ```
3. **Update deployment.yaml**:
   ```yaml
   image: zaheer886/k8s-argocd-project:v3
   ```
4. **Commit and push to GitHub**:
   ```bash
   git add deployment.yaml
   git commit -m "Update to v3"
   git push
   ```
5. **ArgoCD automatically deploys!** 🚀

---

## 📋 Checklist

After deployment, verify:

- [ ] Pods running: `kubectl get pods`
- [ ] Service has external IP: `kubectl get svc`
- [ ] Database connected: `kubectl logs -l app=voting-app | grep "Database initialized"`
- [ ] Votes table exists: `psql -c "\dt"`
- [ ] App accessible in browser
- [ ] Votes persist after refresh
- [ ] All users see same vote counts

---

## 🔐 Security Notes

**Current Setup (Good for Learning):**
- ✅ Kubernetes secrets for credentials
- ✅ SSL connection to PostgreSQL
- ✅ No hardcoded passwords

**Production Recommendations:**
- Use Azure Key Vault with CSI driver
- Enable network policies
- Use private endpoints for PostgreSQL
- Implement authentication/authorization
- Add rate limiting
- Use HTTPS/TLS for frontend

---

## 🎯 What You Have Now

✅ **Full-stack application**
- Node.js backend
- React-like frontend
- PostgreSQL database

✅ **Cloud-native deployment**
- Kubernetes orchestration
- LoadBalancer service
- Health checks
- Resource limits

✅ **GitOps workflow**
- ArgoCD automation
- Git as source of truth
- Auto-sync and self-heal

✅ **Production-ready**
- Database persistence
- Multi-user support
- Disaster recovery
- Horizontal scaling

---

## 📞 Support

If you encounter issues:

1. Check logs: `kubectl logs -l app=voting-app`
2. Verify secret: `kubectl get secret postgres-secret`
3. Check database: `psql -h postgresqlprimary... -U zaheeradmin -d voting_db`
4. Test connection: `kubectl run -it test...`

---

## 🎉 Success!

You now have a production-ready, cloud-native voting application with:
- Real-time multi-user voting
- Database persistence
- Automatic disaster recovery
- GitOps deployment

**Congratulations!** 🚀

---

## 📚 Next Steps

- Add user authentication
- Implement vote limits (1 vote per user)
- Add WebSocket for real-time updates
- Set up monitoring with Prometheus
- Add logging with ELK stack
- Create CI/CD pipeline
- Add backup/restore procedures

---

**Built with ❤️ for Kubernetes disaster recovery testing**
