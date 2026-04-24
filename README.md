# TikTok SMM Panel - Complete Deployment Guide

## Project Overview
A full-stack TikTok Social Media Marketing panel with:
- **User Site**: Place orders for followers, likes, comments, shares
- **Admin Site**: Manage orders, payment details, custom messages
- **Owner Site**: Master control - add/remove admins, live monitoring, pricing, reviews, complaints

## Tech Stack
- Frontend: React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui + Framer Motion
- Backend: Express.js (Node.js)
- Storage: JSON files (no database required)
- Animations: Particle background, glowing effects, smooth transitions

## Default Credentials
| Panel | Username | Password | URL Path |
|-------|----------|----------|----------|
| Owner | `shadow` | `1234` | `/owner` |
| Admin | (any admin username) | (set by owner) | `/admin/:username` |

## File Structure
```
app/
├── server/
│   ├── index.js              # Express server entry
│   ├── utils.js              # JSON read/write helpers
│   ├── routes/
│   │   ├── owner.js          # Owner API routes
│   │   ├── admin.js          # Admin API routes
│   │   └── user.js           # User API routes
│   └── data/
│       ├── config.json       # Owner credentials, pricing, WhatsApp
│       ├── admins.json       # Admin accounts
│       ├── orders.json       # All orders
│       ├── reviews.json      # Customer reviews
│       └── complaints.json   # Customer complaints
├── src/
│   ├── pages/
│   │   ├── UserPage.tsx      # User order panel
│   │   ├── AdminLoginPage.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── OwnerLoginPage.tsx
│   │   └── OwnerDashboard.tsx
│   ├── components/
│   │   └── ParticlesBg.tsx   # Animated particle background
│   ├── App.tsx               # Routes
│   └── main.tsx              # Entry point
├── dist/                     # Built frontend (generated)
├── package.json
├── vite.config.ts
└── railway.json              # Railway deployment config
```

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (runs both frontend + backend)
npm run dev

# Frontend: http://localhost:5173
# Backend:  http://localhost:3000
```

## Production Build

```bash
# Build frontend (outputs to dist/)
npm run build

# Start production server (serves frontend + API)
npm start
```

## Railway Deployment Steps

### Step 1: Create Railway Account
1. Go to https://railway.app
2. Sign up with GitHub or email

### Step 2: Create New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Connect your GitHub account
4. Select this repository

### Step 3: Deploy
1. Railway will auto-detect the Node.js project
2. It will run `npm install` and `npm run build` automatically
3. The `railway.json` config tells it to run `node server/index.js`
4. Click "Deploy"

### Step 4: Get Your URL
1. After deployment, Railway gives you a URL like:
   `https://your-project-name.up.railway.app`
2. This is your main website URL

### Step 5: Access Owner Panel
1. Go to: `https://your-project-name.up.railway.app/owner`
2. Login with: **Username: `shadow` | Password: `1234`**

## How to Use (Complete Workflow)

### 1. Owner Actions
1. **Login**: Visit `/owner` and login with default credentials
2. **Add Admin**: Go to "Admins" tab → Click "Add Admin" → Fill details
   - Example: username `john`, password `1234`
   - Admin gets unique link: `/?admin=john`
3. **Set Pricing**: Go to "Settings" tab → Edit prices per unit
4. **Change Password**: Go to "Settings" tab → Update credentials
5. **Set WhatsApp**: Go to "Settings" tab → Add your WhatsApp number
6. **Monitor**: Go to "Live Monitor" tab → See real-time admin stats
7. **Reviews**: Go to "Reviews" tab → See all customer reviews
8. **Complaints**: Go to "Complaints" tab → Handle issues

### 2. Admin Actions
1. **Login**: Visit `/admin/john` (replace with admin username)
2. **Setup Payment**: Click "Payment Setup" → Add JazzCash/EasyPaisa details
3. **Get User Link**: Copy your unique link and share with customers
4. **Manage Orders**: View orders, confirm payments, complete orders
5. **Send Messages**: Click any order → Type custom message → Send

### 3. User Actions
1. **Visit Site**: Click admin's unique link (e.g., `/?admin=john`)
2. **Enter TikTok Username**: Type exact username (no @)
3. **Select Service**: Choose followers/likes/comments/shares
4. **Enter Quantity**: Type amount (min 10)
5. **See Price**: Auto-calculated in PKR
6. **Pay**: Send payment to shown JazzCash/EasyPaisa number
7. **Submit Proof**: Enter Transaction ID + upload screenshot
8. **Wait**: Admin confirms → Order completes
9. **Review**: After completion, submit star rating + comment
10. **Complain**: Use WhatsApp button or complaint form

## Important JSON Files (Where Data Lives)

All data is stored in `/server/data/` folder:

| File | What it stores | How to modify |
|------|--------------|---------------|
| `config.json` | Owner login, pricing, WhatsApp | Via Owner Settings UI |
| `admins.json` | All admin accounts | Via Owner Admins UI |
| `orders.json` | All orders | Auto-generated |
| `reviews.json` | Customer reviews | Auto-generated |
| `complaints.json` | Customer complaints | Auto-generated |

## Changing Owner Credentials Manually

If you get locked out, edit `server/data/config.json`:
```json
{
  "ownerCredentials": {
    "username": "your-new-username",
    "password": "your-new-password"
  }
}
```

## Changing Pricing Manually

Edit `server/data/config.json`:
```json
{
  "pricing": {
    "followers": 3,
    "likes": 1,
    "comments": 5,
    "shares": 2
  }
}
```

## Environment Variables (Optional)

Create `.env` file if needed:
```
PORT=3000
```

## Features List

### User Panel
- Animated particle background
- Step-by-step order flow (5 steps)
- Auto price calculation
- Payment screenshot upload
- Order status tracking
- Custom admin messages
- Review submission (1-5 stars)
- Complaint submission
- WhatsApp integration

### Admin Panel
- Secure login per admin
- Real-time order notifications
- Payment setup (JazzCash/EasyPaisa)
- Order status management (pending → paid → completed)
- Custom user messages
- Unique referral link generation
- Order statistics dashboard
- Auto-refresh every 10 seconds

### Owner Panel
- Secure master login
- Admin add/remove management
- Live monitoring with pulse indicators
- Order completion progress bars
- All reviews with admin tracking
- All complaints with status
- Dynamic pricing configuration
- Owner credential changes
- WhatsApp number configuration
- Beautiful glass-morphism UI

## Troubleshooting

### Build fails?
```bash
rm -rf node_modules dist
npm install
npm run build
```

### Server won't start?
- Check port 3000 isn't in use
- Verify `dist/` folder exists after build
- Check JSON files are valid in `server/data/`

### Lost owner password?
- Edit `server/data/config.json` directly
- Restart the server

## Support

For issues or questions, contact via WhatsApp or submit a complaint through the panel.
