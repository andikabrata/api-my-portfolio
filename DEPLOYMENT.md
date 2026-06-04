# Deployment & Environment Configuration

## Environment Setup

### Local Development

Gunakan file `.env` dengan konfigurasi berikut:

```env
# CMS Configuration
CMS_BASE_URL=http://localhost:8080/my_portfolio/cms

# Database Configuration
DB_CONNECTION=mysql
DB_HOST=localhost
DB_DATABASE=my_portofolio
DB_USERNAME=root
DB_PASSWORD=
DB_PORT=3306

# Server Port
PORT=3001

# Node Environment
NODE_ENV=development
```

**Database:** PHPMyAdmin (XAMPP)  
**Server:** Node.js (Port 3001)  
**URL:** `http://localhost:3001`

---

### Production / Release (Railway)

Set environment variables di Railway Dashboard:

```env
DB_CONNECTION=mysql
DB_HOST=mysql-portofolio-my-portofolio.l.aivencloud.com
DB_DATABASE=defaultdb
DB_USERNAME=avnadmin
DB_PASSWORD=<set-via-environment-variables>
DB_PORT=19983
NODE_ENV=production
CMS_BASE_URL=https://myportfolio-production-ab99.up.railway.app
PORT=8000
```

**Database:** Aiven Cloud (MySQL)  
**Platform:** Railway  
**URL:** `https://api-my-portofolio.up.railway.app`

---

## Local Development Setup

### Prerequisites

- Node.js 18.x
- npm 9.x
- MySQL (XAMPP)

### Installation

1. Clone repository:

   ```bash
   git clone <repo-url>
   cd api-my-portfolio
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` file:

   ```bash
   cp .env.example .env
   ```

4. Update `.env` dengan kredensial MySQL Anda (jika ada password):

   ```env
   DB_PASSWORD=your_mysql_password
   ```

5. Start server:

   ```bash
   npm start
   ```

6. Test endpoint:
   ```
   http://localhost:3001/
   http://localhost:3001/profile
   http://localhost:3001/health
   ```

---

## Production Deployment (Railway)

### Step 1: Push ke GitHub

```bash
git add .
git commit -m "Deploy to Railway"
git push origin main
```

### Step 2: Connect Railway

1. Login ke Railway (https://railway.app)
2. Create New Project
3. Select "Deploy from GitHub"
4. Connect repository

### Step 3: Add Environment Variables

Di Railway Dashboard, buka project settings dan add variables:

| Variable       | Value                                             |
| -------------- | ------------------------------------------------- |
| `DB_HOST`      | `mysql-portofolio-my-portofolio.l.aivencloud.com` |
| `DB_DATABASE`  | `defaultdb`                                       |
| `DB_USERNAME`  | `avnadmin`                                        |
| `DB_PASSWORD`  | (paste dari Aiven)                                |
| `DB_PORT`      | `19983`                                           |
| `NODE_ENV`     | `production`                                      |
| `CMS_BASE_URL` | (CMS production URL)                              |

### Step 4: Deploy

Railway akan otomatis detect `Procfile` dan start aplikasi.

---

## Database Configuration

### Local Database

- **Type:** MySQL (XAMPP)
- **Host:** localhost
- **Port:** 3306
- **Database:** my_portofolio
- **User:** root
- **Tool:** PHPMyAdmin (http://localhost/phpmyadmin)

### Production Database

- **Type:** MySQL (Aiven Cloud)
- **Host:** mysql-portofolio-my-portofolio.l.aivencloud.com
- **Port:** 19983
- **Database:** defaultdb
- **User:** avnadmin
- **Connection String:**
  ```
  mysql -h mysql-portofolio-my-portofolio.l.aivencloud.com \
    -P 19983 \
    -u avnadmin \
    -p defaultdb
  ```

---

## API Endpoints

### Health Check

- `GET /` - API status and endpoints list
- `GET /health` - Database connection status
- `GET /debug` - Environment and database configuration (development only)

### Portfolio Data

- `GET /profile` - Get profile information
- `GET /skills` - Get all skills
- `GET /experiences` - Get work experiences
- `GET /projects` - Get all projects
- `GET /projects/:id` - Get specific project
- `GET /categories` - Get skill categories
- `GET /contact` - Get contact information

---

## Troubleshooting

### Error: "Database error"

1. Check `/debug` endpoint untuk error details
2. Verify environment variables di `.env` (local) atau Railway Dashboard (production)
3. Pastikan database server accessible dan credentials benar

### Error: "Port already in use"

```bash
# Find process using port 3001
netstat -ano | findstr :3001

# Kill process (Windows)
taskkill /PID <PID> /F
```

### Error: "Cannot find module 'dotenv'"

```bash
npm install dotenv
```

---

## Important Notes

- **`.env` file tidak dipush ke Git** (sudah di `.gitignore`)
- **`.env.example` adalah template** untuk dokumentasi
- **Railway loads env variables dari Dashboard**, bukan dari file
- Ensure `NODE_ENV=development` untuk local, `NODE_ENV=production` untuk Railway
