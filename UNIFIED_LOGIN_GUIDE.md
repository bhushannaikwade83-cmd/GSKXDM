# Unified CRM - Single Login for Both Companies

## ✅ What Changed

### ❌ OLD (Company Selector)
```
┌─────────────────────────────┐
│  Select Company             │
│                             │
│  [GSK Card] [DIGITRIX Card] │
│   Click to select           │
│                             │
│  Then Login Form Below      │
└─────────────────────────────┘
```

### ✅ NEW (Unified Login)
```
┌─────────────────────────────┐
│  GSK Core Tech × Digitrix   │
│  Unified CRM Platform       │
│                             │
│  Email:    [____________]   │
│  Password: [____________]   │
│                             │
│  [Login Button]             │
│                             │
│  Demo: any@email / password │
└─────────────────────────────┘
```

---

## 🎯 Key Differences

| Feature | Old | New |
|---------|-----|-----|
| Company Selection | ✅ Yes (selector) | ❌ No (unified) |
| Login Forms | ✅ 2 (per company) | ❌ 1 (shared) |
| Database | ✅ Separate | ❌ Single/Shared |
| Teams | ❌ Isolated | ✅ Collaborative |
| Logos | ✅ Select one | ✅ Both displayed |

---

## 🔄 How It Works Now

### Step 1: See Login Page
- Shows both company logos together
- Text says "Unified CRM Platform"
- One simple login form

### Step 2: Enter Credentials
- Email: `demo@example.com`
- Password: `password123`
- (Any email/password works in demo)

### Step 3: View Dashboard
- Unified dashboard loads
- Shows "GSK Core Tech × Digitrix Media"
- One shared CRM for both companies
- All employees see same data

---

## 💡 Why Unified?

✅ **Benefits:**
- Single login for all users
- Teams work together
- Shared customer data
- No switching between systems
- Easier to manage
- Better collaboration
- Cost effective

---

## 📊 Data Structure

### Single Database (Shared)
```
┌─────────────────────────────┐
│      Unified Database       │
├─────────────────────────────┤
│                             │
│  All Users                  │
│  ├── GSK employees          │
│  ├── Digitrix employees     │
│  └── Shared team members    │
│                             │
│  All Customers              │
│  ├── Managed by GSK         │
│  ├── Managed by Digitrix    │
│  └── Managed by both        │
│                             │
│  All Deals                  │
│  ├── GSK deals              │
│  ├── Digitrix deals         │
│  └── Joint ventures         │
│                             │
└─────────────────────────────┘
```

---

## 🚀 Quick Start

### 1. Install
```bash
cd /Users/bhushan/Desktop/PROJECTS/GSKxDGT
npm install
```

### 2. Run
```bash
npm run dev
```

### 3. Open Browser
```
http://localhost:5173
```

### 4. Login
```
Email: demo@example.com
Password: password123
(Or use any email/password)
```

### 5. See Unified Dashboard
```
✅ One dashboard for both companies
✅ All data is shared
✅ All employees see same CRM
```

---

## 📝 What You See

### On Login Page
- **Header**: "GSK Core Tech × Digitrix Media"
- **Subtitle**: "Unified CRM Platform"
- **Logos**: Both shown together
- **Form**: Single login (email + password)
- **Demo Text**: "Demo credentials: any@email / password"

### On Dashboard
- **Title**: "Unified CRM Dashboard"
- **Subtitle**: "GSK Core Tech × Digitrix Media"
- **User Email**: Displayed in top right
- **Cards**: All statistics (unified totals)
- **Features**: Common CRM features

---

## 🎨 Customization

### Add Your Real Logos
See `ADD_LOGOS.md` for steps to add:
- `public/gsk-logo.png`
- `public/digitrix-logo.png`

### Update Text
In `src/components/Dashboard.jsx`:
```jsx
<h1>Unified CRM Dashboard</h1>
<p>GSK Core Tech × Digitrix Media</p>
```

Change to your branding:
```jsx
<h1>Company CRM Portal</h1>
<p>Global Operations Center</p>
```

### Change Colors
In `src/components/Dashboard.css`:
```css
.dashboard-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

---

## 📚 Documentation

Read these in order:
1. **GETTING_STARTED.md** ← Start here
2. **UNIFIED_CRM.md** ← Detailed architecture
3. **SETUP.md** ← Backend setup
4. **README.md** ← Full features

---

## 🔐 Authentication Flow

```
User Opens App
    ↓
[Login Page]
(GSK × Digitrix shown)
    ↓
User Enters: email + password
    ↓
[Login Button Clicked]
    ↓
Authentication Verified
    ↓
[Dashboard Loads]
(Unified for both companies)
    ↓
User Sees Combined Data
```

---

## 💼 Real-World Usage

### Example 1: Daily Operations
```
Monday:
- GSK team logs in
- Sees all customers
- Updates deals
- Adds notes

Tuesday:
- Digitrix team logs in
- Sees SAME customers
- Sees GSK's updates
- Continues work

Wednesday:
- Combined team works
- On shared deals
- Same dashboard
- Real-time collab
```

### Example 2: Project Collaboration
```
Project: "Acme Corp Deal"
├── GSK Owner: Ram (added customer)
├── Digitrix Lead: Priya (added quote)
├── Both see updates
├── Both work on deal
└── Deal closes (both celebrate! 🎉)
```

---

## ✨ Features

✅ Single unified login
✅ Shared customer database
✅ Combined deal tracking
✅ Team collaboration
✅ Both company logos displayed
✅ One dashboard interface
✅ Real-time data sync
✅ Professional UI
✅ Responsive design
✅ Smooth animations

---

## 🔧 Technical Stack

- **Frontend**: React 18 + Vite
- **Backend**: Supabase (ready to connect)
- **Database**: PostgreSQL (via Supabase)
- **Animations**: Framer Motion
- **Styling**: CSS3

---

## 📞 Support

Questions about:
- **Login**: See `GETTING_STARTED.md`
- **Setup**: See `SETUP.md`
- **Architecture**: See `UNIFIED_CRM.md`
- **Features**: See `README.md`
- **Logos**: See `ADD_LOGOS.md`

---

## ✅ You're All Set!

Your unified CRM is ready to use:

```bash
npm install && npm run dev
```

Then visit: **http://localhost:5173**

Enjoy your unified CRM platform! 🚀

---

**One Login. One Dashboard. Two Companies. Infinite Possibilities!**
