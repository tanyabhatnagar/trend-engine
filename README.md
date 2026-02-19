# The Trend-Catcher Engine 🧥📈

A production-grade, serverless backend system for tracking fashion product prices across e-commerce platforms (H&M, Myntra). built with the MERN stack and designed for Vercel.

## 🚀 Key Features

- **Multi-Platform Scraping**: Supports H&M and Myntra using intelligent Strategy Pattern.
- **Serverless Architecture**: Fully compatible with Vercel Serverless Functions.
- **Lazy Scheduling**: No always-on servers. Uses a "check-on-demand" strategy triggered by crons/API.
- **Distributed Job Queue**: MongoDB-backed queue system (pending -> processing -> completed).
- **Price Intelligence**: Automatically detects `cheaper`, `costlier`, or `same` price changes.
- **Scalable**: Processes small batches to avoid timeouts and supports thousands of products.

## 🏗 Architecture

### No Long-Running Processes
Since Vercel functions have a timeout (10s-60s), we cannot run a continuous loop.
Instead, we use a **Batch Processing Endpoint** (`POST /api/scrape/batch`) that:
1. Identifies `N` products due for checking.
2. Pushes them to a `ScrapeJobs` collection.
3. Locks and processes a small batch (e.g., 5 products).
4. Updates `PriceHistory` and releases the lock.

This endpoint is meant to be called frequently (e.g., every 5 minutes) via **Vercel Cron**.

### Tech Stack
- **Runtime**: Node.js
- **Database**: MongoDB Atlas (Mongoose)
- **Scraping**: `axios` + `cheerio` (Fast, lightweight, no headless browser overhead)
- **Deployment**: Vercel

## 📂 Folder Structure

- `/api`: Vercel Serverless Function entry points.
- `/lib`: Database connection and core configurations.
- `/models`: Mongoose schemas (`Product`, `PriceHistory`, `ScrapeJob`).
- `/scrapers`: Plug-and-play scraper strategies.
- `/services`: Business logic (`PriceService`, `JobQueueService`).
- `/utils`: Helpers like price normalization.

## 🛠 Local Setup

1. **Clone & Install**
   ```bash
   git clone <repo>
   npm install
   ```

2. **Environment Variables**
   Create `.env` (or `.env.local` for Vercel):
   ```
   MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/trend-engine
   ```

3. **Run Locally**
   ```bash
   # Simulate Vercel dev environment (if vercel-cli installed)
   vercel dev
   
   # OR just run a script to test scraping
   node manual-test.js
   ```

## 🚀 Deployment

1. Push to GitHub.
2. Import project into Vercel.
3. Add `MONGODB_URI` to Vercel Environment Variables.
4. Deploy!
5. (Optional) Check "Cron Jobs" tab in Vercel to see the scheduler in action.

## ✅ How to Verify Deployment

Once deployed, you will get a Vercel URL (e.g., `https://trend-engine.vercel.app`). You can test it using **Postman** or **Terminal**:

### 1. Add a Product
```bash
curl -X POST https://YOUR-VERCEL-URL.vercel.app/api/products \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.myntra.com/sarees/sangria/sangria-floral-embroidered-net-saree/24780750/buy"}'
```

### 2. Trigger Scrape Manually (or wait for Cron)
```bash
curl -X POST https://YOUR-VERCEL-URL.vercel.app/api/scrape/batch
```
*Response should show `jobsCreated` and `processed` count.*

### 3. Check Price History
```bash
# Get the ID from step 1 response, then:
curl https://YOUR-VERCEL-URL.vercel.app/api/products/PRODUCT_ID_HERE/history
```

## ⚠️ Trade-offs & Assumptions

- **Scraping Method**: We use HTTP requests (`axios`) which are fast but can be blocked by heavy WAFs or fail on purely client-side rendered (CSR) sites. 
  - *Mitigation*: We target sites like H&M/Myntra which expose JSON-LD or SSR content. For amazon, a proxy network would be needed in production.
- **Queue**: Using MongoDB as a queue is fine for <10k products. For millions, we'd need Redis (upstash) or SQS.
- **Concurrency**: Vercel limits concurrent serverless functions. We must keep batch sizes small to avoid hitting connection limits on MongoDB.

## 🔐 Design Decisions

- **Why no Redis?** To keep the stack simple and within the "No Docker/No Persistent Workers" constraint.
- **Why Strategy Pattern?** To allow adding `AmazonScraper` or `ZaraScraper` without touching core logic.
- **Why JSON-LD?** It's the most robust way to scrape e-commerce sites as it's intended for Google/SEO and changes less often than HTML classes.

---
**Author**: Antigravity (Google Deepmind)
**License**: MIT
