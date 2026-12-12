# Job Companion — Career Portal & Freelance Marketplace

**Course:** Web Application Design (CSE 256), UITS  
**Team Members:**
- KM Jakaria (ID: 037)
- Tamim Hossain (ID: 039)
- Imran Islam (ID: 042)
- Sumon Mia (ID: 048)

---

## Overview

**Job Companion** is a multi-page, responsive job portal built with semantic **HTML5**, modular **CSS3**, **Bootstrap 5**, and **Vanilla JavaScript**. It connects job seekers and freelancers with employers across categories, featuring live job search, sortable freelancer tables, multi-criteria candidate filtering, alphabetical company browsing, a two-step job posting workflow, FAQ accordion, and authentication pages.

---

## Project Structure

```text
Web-Application-Design-Lab-Project/
├── index.html                      # Landing page (Hero, Freelancers Table, Services, Latest Jobs)
├── pages/
│   ├── candidates.html             # Candidate directory with live location, skill, category & sort filters
│   ├── companies.html              # Alphabetical (A–Z) company directory
│   ├── contact.html                # Embedded campus map & contact form
│   ├── help.html                   # Help Center & accessible FAQ accordion
│   ├── login.html                  # User login page
│   ├── post-job.html               # Post a Job — Step 1 (Pricing plans)
│   ├── post-job-details.html       # Post a Job — Step 2 (Company & job form)
│   └── signup.html                 # User registration page
├── assets/
│   ├── css/
│   │   ├── main.css                # Global design tokens, shared header/navbar, shared footer, utilities
│   │   ├── home.css                # Landing page styles
│   │   ├── candidates.css          # Candidates page styles
│   │   ├── companies.css           # Companies page styles
│   │   ├── contact.css             # Contact page styles
│   │   ├── help.css                # Help / FAQ page styles
│   │   ├── post-job.css            # Job posting flow styles
│   │   └── auth.css                # Login & Sign Up styles
│   ├── js/
│   │   └── main.js                 # Navigation, filters, sorting, form validation & reveal animations
│   └── images/
│       ├── brand/                  # Brand logos
│       ├── backgrounds/            # Hero, banner, job card, and footer backgrounds
│       └── candidates/             # Candidate avatar images
├── docs/
│   └── HTML-PROJECT-REPORT.docx    # Course project report
├── .editorconfig
├── .gitignore
├── package.json
└── README.md
```

---

## Local Development

Run any static HTTP server from the repository root:

```bash
# Option 1: Python built-in server
python3 -m http.server 3000

# Option 2: Node.js static server
npm start
```

Then open `http://localhost:3000` in your browser (or use the **Live Server** extension in VS Code on `index.html`).

---

## How to Deploy

Because this is a pure static site with relative asset paths (`index.html` at the root), it deploys with zero build configuration:

### Option 1: GitHub Pages (Free & Easiest)
1. Push your updated branch to GitHub (`git push origin update1` or merge into `main`).
2. Open your repository on GitHub → **Settings** → **Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose your branch (`main` or `update1`) and folder **`/ (root)`**, then click **Save**.
5. Your live URL (`https://<username>.github.io/<repo-name>/`) will be ready in ~1–2 minutes.

### Option 2: Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New → Project** and import your GitHub repository.
3. Leave Framework Preset as **Other** and Output Directory empty (serves root `index.html`).
4. Click **Deploy**.

### Option 3: Netlify
1. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project**.
2. Connect GitHub and select your repository.
3. Leave **Build command** empty and set **Publish directory** to `.` (or leave blank).
4. Click **Deploy site**.
