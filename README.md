<div align="center">
  <img src="./client/public/logo/foolad-parsin-logo.png" alt="Foolad Parsin" width="80" />

  <h1>Foolad Parsin</h1>

  <p><b>Enterprise B2B Steel Products Platform</b></p>

  <p>
    A production-ready, trilingual B2B platform for the steel industry —<br />
    3,000+ products, automated daily pricing, and a full admin suite.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white" alt="React" />
    <img src="https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/i18n-FA_·_EN_·_AR-FF6B00?style=flat" alt="i18n" />
  </p>

  <p>
    <a href="#-getting-started">View Repository</a>
    ·
    <a href="https://github.com/arvinameri/foolad-parsin/issues">Report Bug</a>
    ·
    <a href="https://www.linkedin.com/in/arvinameri">Connect on LinkedIn</a>
  </p>
</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/home.png" alt="Homepage hero slider" />
      <p align="center"><b>Homepage</b> — Hero slider & product highlights</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/products-menu.png" alt="Nested category navigation" />
      <p align="center"><b>Category Menu</b> — Multi-level nested navigation</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/products-list.png" alt="Product listing table" />
      <p align="center"><b>Product Catalog</b> — Searchable & filterable table</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/quote-request.png" alt="Quote request form" />
      <p align="center"><b>Quote Request</b> — Guided multi-step RFQ form</p>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./docs/screenshots/contact.png" alt="Contact form" width="50%" />
      <p align="center"><b>Contact</b> — Inquiry & support form</p>
    </td>
  </tr>
</table>

---

## 🧭 Overview

**Foolad Parsin** is a full-stack B2B web platform built for a steel trading company serving buyers, exporters, and distributors across Iran, the Middle East, and international markets.

The platform combines a high-performance multilingual storefront with a complete admin back-office. An automated daily scraper keeps pricing data current across ~3,000 products without any manual work — scraping 10+ data dimensions per product and archiving history for trend analysis.

|                          |                                                                             |
| ------------------------ | --------------------------------------------------------------------------- |
| 🌍 **Trilingual**        | Persian (RTL), English (LTR), Arabic (RTL) with dynamic direction switching |
| 📦 **3,000+ Products**   | Rebar, beams, sheets, pipes, profiles, wire, ingots, raw materials          |
| 🤖 **Automated Pricing** | Daily scheduled scraper with JSON archiving and history                     |
| 🛠️ **Full Admin Suite**  | Dashboard, products, orders, blog, users, settings, inquiries               |
| 📝 **Sales Pipeline**    | Quote request system + contact management                                   |

---

## 🧱 Tech Stack

| Layer            | Technologies                                                        |
| ---------------- | -------------------------------------------------------------------- |
| **Frontend**     | React 18, Vite, Tailwind CSS, React Router v6, Framer Motion, Axios  |
| **Backend**      | Node.js, Express.js, REST API (18 route modules)                    |
| **Database**     | MongoDB, Mongoose ODM (15 models)                                    |
| **Auth**         | JWT access tokens, bcrypt password hashing                          |
| **Scraper**      | Node.js custom crawler, node-cron scheduler, JSON archiving          |
| **i18n**         | Custom React Context — FA/EN/AR with RTL/LTR auto-switching          |
| **File Uploads** | Multer (image management)                                            |
| **Email**        | Nodemailer + Gmail SMTP                                               |

---

## ✨ Key Features

### Public Storefront

- Multilingual UI with dynamic RTL/LTR layout switching
- Product catalog with advanced filtering by category, size, weight, and grade
- Real-time market prices updated automatically every day
- Multi-step quote request (RFQ) system for B2B buyers
- Blog & news section managed through the admin CMS
- Export information page for international trade inquiries
- Contact form with email delivery

### Admin Panel

- Analytics dashboard — orders, inquiries, revenue, and user stats
- Full product CRUD — image upload, category assignment, price management
- Hierarchical category tree builder
- Order tracking and status management
- Blog CMS with rich content editing
- Role-based user management (Admin / User)
- Global site settings panel
- Inquiry inbox with response management

### Automated Scraper

- Scrapes ~3,000 products daily across 10+ dimensions (size, weight, grade, factory, unit, state…)
- Covers: Rebar, Beams, Pipes, Steel Sheets, Profiles, Wire Products, Ingots
- Structured JSON output with timestamped archives for price history
- Fully automated via scheduler — zero manual intervention

---

## 📁 Project Structure

```text
foolad-parsin/
├── client/                   # React frontend (Vite)
│   └── src/
│       ├── api/              # Axios API layer — 12 service modules
│       ├── components/
│       │   ├── admin/        # Admin layout (header, sidebar)
│       │   ├── home/         # Homepage sections (hero, stats, CTA...)
│       │   └── layout/       # Header, Footer, MainLayout
│       ├── context/          # AuthContext, LanguageContext
│       ├── hooks/            # useDebounce and custom hooks
│       ├── pages/
│       │   ├── admin/        # 10 admin pages
│       │   └── public/       # 12 public pages
│       └── utils/            # Translation helpers, category tree builder
│
├── server/                   # Node.js backend
│   ├── config/               # Database configuration
│   ├── controllers/          # 15 route controllers
│   ├── middleware/           # Auth, upload middleware
│   ├── models/               # 15 Mongoose schemas
│   ├── routes/               # 18 Express route files
│   ├── i18n/                 # Server-side FA/EN/AR translations
│   ├── scripts/              # Seeders, importers, automation
│   └── utils/                # Scraper engine, email, JSON importer
│
└── scraper/                  # Standalone scraper module
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- MongoDB (local or Atlas)
- npm

### 1 — Clone

```bash
git clone https://github.com/arvinameri/foolad-parsin.git
cd foolad-parsin
```

### 2 — Backend setup

```bash
cd server
npm install
cp .env.example .env
# Open .env and fill in your values
npm start
```

### 3 — Frontend setup

```bash
cd ../client
npm install
npm run dev
```

*Access the app at **http://localhost:5173** and the API at **http://localhost:5000***

---

## 🔐 Environment Variables

All required keys are documented in `server/.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
FROM_EMAIL=noreply@yourdomain.com
```

---

## 🌐 Multilingual Architecture

The platform implements a custom i18n system — no external library — using React Context with a centralized `translations.js` file and server-side translation modules for product categories, factory names, and column labels.

| Language | Code | Direction |
| -------- | ---- | --------- |
| Persian  | `fa` | RTL       |
| English  | `en` | LTR       |
| Arabic   | `ar` | RTL       |

RTL/LTR layout switching is handled automatically at the HTML level when the active language changes.

---

## 🛡️ Security

- JWT-based auth with protected routes and role checks
- Passwords hashed with **bcrypt**
- All secrets stored in environment variables — never hardcoded
- File upload validation via **Multer**
- CORS configured per environment

---

## 🗺️ Roadmap

- [ ] Live deployment with CI/CD pipeline
- [ ] PDF quote generation
- [ ] Customer account portal with order history
- [ ] Advanced admin analytics with chart exports
- [ ] Additional language packs

---

## 📄 License

This project was developed as a client freelance project. Source code is shared for portfolio purposes.

---

<div align="center">
  <h3>Built by Arvin Ameri</h3>

  <p>📍 Zanjan, Iran &nbsp;|&nbsp; Full-Stack Developer</p>

  <p>
    <a href="https://www.linkedin.com/in/arvinameri">
      <img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
    </a>
    <a href="https://github.com/arvinameri/foolad-parsin">
      <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
    </a>
  </p>
</div>
