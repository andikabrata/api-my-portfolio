# My Portfolio API (Express + MySQL)

Express API server serving portfolio data with MySQL database integration.

## Endpoints

### Health Check

- `GET /` - API health check and available endpoints list
- `GET /health` - Detailed health check with database connection status

### Portfolio Data

All endpoints use simplified paths **without** `/api/` prefix:

| Endpoint       | Path            |
| -------------- | --------------- |
| Profile        | `/profile`      |
| Skills         | `/skills`       |
| Experiences    | `/experiences`  |
| Projects       | `/projects`     |
| Project Detail | `/projects/:id` |
| Categories     | `/categories`   |
| Contact        | `/contact`      |

**Examples:**

```
https://api-my-portofolio.up.railway.app/profile
https://api-my-portofolio.up.railway.app/skills
https://api-my-portofolio.up.railway.app/experiences
https://api-my-portofolio.up.railway.app/projects
```

## Local Development

### Prerequisites

- Node.js 18.x or higher
- MySQL database

### Setup

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file (reference `.env.example`):

```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=my_portofolio
CMS_BASE_URL=http://localhost:8080/my_portfolio/cms
PORT=3001
```

5. Start the server:

```bash
npm start
```

The server will run on `http://localhost:3001`

## Railway Deployment

### Prerequisites

- Railway account (https://railway.app)
- Git repository
- MySQL database (can use Railway's MySQL plugin or external database)

### Deployment Steps

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/api-my-portfolio.git
   git push -u origin main
   ```

2. **Connect to Railway**
   - Log in to Railway dashboard
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Connect your GitHub account and select this repository

3. **Add Environment Variables**
   - In Railway project settings, add these variables:
     - `DB_HOST` - Your MySQL host
     - `DB_USER` - Database username
     - `DB_PASSWORD` - Database password
     - `DB_NAME` - Database name (e.g., `my_portofolio`)
     - `CMS_BASE_URL` - Your CMS base URL
     - `NODE_ENV` - Set to `production`

4. **Add MySQL Database (Optional)**
   - If using Railway's MySQL plugin:
     - Click "Add" in Railway dashboard
     - Select "MySQL"
     - Railway will automatically add `DB_*` environment variables

5. **Deploy**
   - Railway will automatically detect the Procfile and start the application
   - Your API will be available at: `https://api-my-portfolio-<random>.railway.app`

### Testing After Deployment

1. **Check if server is running:**

   ```
   https://your-railway-url.railway.app/
   ```

2. **Check database connection:**

   ```
   https://your-railway-url.railway.app/health
   ```

3. **Access API endpoints:**
   ```
   https://your-railway-url.railway.app/profile
   https://your-railway-url.railway.app/skills
   https://your-railway-url.railway.app/experiences
   https://your-railway-url.railway.app/projects
   ```

### Troubleshooting

**Issue: "Cannot GET /profile"**

- ✅ Both paths now work:
  - `https://your-app.railway.app/profile`
  - Use simplified paths without `/api/`:
  - `https://your-app.railway.app/profile`
  - `https://your-app.railway.app/skills`
  - `https://your-app.railway.app/projectsnse)\*\*

- Verify `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` in Railway environment variables
- Check if database server is accessible from Railway
- Test with `/health` endpoint to see connection status

**Issue: Build failed on Railway**

- Ensure `package.json` is in the root directory
- Check that all environment variables are set
- Review Railway logs for detailed error messages

### Important Notes

- The `PORT` environment variable is set by Railway (default: 3001)
- Database connection must be from external or Railway's MySQL plugin
- Ensure all required environment variables are set before deployment
- Check Railway logs for any deployment errors

## Environment Variables

See `.env.example` for all available configuration options.
