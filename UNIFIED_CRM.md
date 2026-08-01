# 🎯 Unified CRM Platform - GSK Core Tech × Digitrix Media

## Overview

This is a **SINGLE, UNIFIED CRM platform** that serves both companies:
- ✅ **ONE login system** (not separate per company)
- ✅ **ONE dashboard** (shared by both companies)
- ✅ **ONE database** (common customer & deal data)
- ✅ **Dual branding** (GSK logo × Digitrix logo shown together)

---

## Architecture

### Login Page
```
┌─────────────────────────────────┐
│  GSK Core Tech × Digitrix Media │
│    Unified CRM Platform         │
├─────────────────────────────────┤
│                                 │
│  Email:     [________________]  │
│  Password:  [________________]  │
│                                 │
│         [Login Button]          │
│                                 │
│  Demo: any@email.com / password │
└─────────────────────────────────┘
```

### Dashboard (After Login)
```
┌─────────────────────────────────┐
│ Unified CRM Dashboard           │
│ GSK Core Tech × Digitrix Media  │
├─────────────────────────────────┤
│ Email: user@example.com [Logout]│
├─────────────────────────────────┤
│ [Customers] [Deals] [Revenue]   │
│    1,234      42      $524K     │
├─────────────────────────────────┤
│ Getting Started                 │
│ • Manage Contacts              │
│ • Track Deals                  │
│ • Generate Reports             │
└─────────────────────────────────┘
```

---

## Technology Structure

```
GSKxDGT CRM/
│
├── Authentication Layer
│   └── Single Login Form
│       └── All users login same way
│
├── Dashboard Layer  
│   └── Unified Dashboard
│       └── Shows combined data
│
├── Data Layer (Supabase)
│   ├── Users Table
│   │   └── All users (from both companies)
│   ├── Customers Table
│   │   └── Shared customer database
│   ├── Deals Table
│   │   └── All company deals
│   └── Companies Table
│       ├── GSK Core Tech LLP
│       └── Digitrix Media PVT LTD
│
└── Frontend (React + Vite)
    ├── Login.jsx (unified form)
    └── Dashboard.jsx (unified view)
```

---

## How It Works

### 1. User Logs In
- User enters email & password
- System authenticates against single user database
- User can be from either company (or neutral)
- Session created for that user

### 2. User Sees Dashboard
- Unified CRM interface loads
- Shows: "GSK Core Tech × Digitrix Media"
- Displays company-agnostic data
- User sees all relevant contacts & deals

### 3. Data Management
- All customer data is centralized
- All deals tracked in one place
- Team members from both companies see same data
- Collaboration happens across companies

---

## Use Cases

### Scenario 1: Combined Team
```
GSK Employee + Digitrix Employee = Same CRM
├── Both login with their credentials
├── Both see unified dashboard
├── Both manage customers together
└── Both track shared deals
```

### Scenario 2: Company-Specific Access (Optional)
```
If you want to restrict data by company:
├── Add "company_id" to customers table
├── Add RLS policy in Supabase
└── Users only see their company's data
```

### Scenario 3: Full Collaboration
```
All teams work together:
├── GSK handles customer X
├── Digitrix handles customer Y
├── Both see all customers
├── Create deals together
└── Share notes & updates
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE,
  full_name VARCHAR,
  role VARCHAR (admin, manager, user),
  created_at TIMESTAMP
);
```

### Companies Table
```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY,
  name VARCHAR,           -- "GSK Core Tech LLP"
  slug VARCHAR,          -- "gsk-core-tech"
  logo_url VARCHAR,
  color VARCHAR
);
```

### Customers Table (Shared)
```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY,
  name VARCHAR,
  email VARCHAR,
  phone VARCHAR,
  company_name VARCHAR,
  created_by UUID REFERENCES users,
  created_at TIMESTAMP
);
```

### Deals Table (Shared)
```sql
CREATE TABLE deals (
  id UUID PRIMARY KEY,
  customer_id UUID REFERENCES customers,
  title VARCHAR,
  amount DECIMAL,
  status VARCHAR,
  assigned_to UUID REFERENCES users,
  created_at TIMESTAMP
);
```

---

## Key Features

### 🔓 Single Authentication
- One email/password system
- No company selection needed
- All users login same way
- Simple and clean

### 👥 Shared Data
- All customers visible to all users
- All deals tracked together
- Centralized contact management
- Unified activity log

### 🎯 Unified Dashboard
- One interface for both companies
- No switching between systems
- Collaboration across teams
- Real-time updates

### 📊 Combined Analytics
- Total customer count (both companies)
- Total deals in pipeline
- Revenue from both sources
- Team member overview

### 🔐 Optional: Company Restrictions
- Can add company_id filtering later
- Use Supabase RLS policies
- Restrict data by company if needed
- Flexible architecture

---

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development
```bash
npm run dev
```

### 3. Login
- Email: `demo@example.com`
- Password: `password123`
- (Any email/password works in demo)

### 4. Explore Unified Dashboard
- See company logos together
- View analytics cards
- Check feature list

---

## Customization

### Add Company Logos
See `ADD_LOGOS.md` for instructions to add:
- `gsk-logo.png`
- `digitrix-logo.png`

### Change Theme Colors
Edit `src/components/Dashboard.css`:
```css
.dashboard-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

### Customize Dashboard Text
Edit `src/components/Dashboard.jsx`:
```jsx
<h1>Unified CRM Dashboard</h1>
<p>GSK Core Tech × Digitrix Media</p>
```

---

## API Endpoints (Ready to Implement)

Once Supabase is set up:

```javascript
// User Authentication
POST /auth/signup - Register new user
POST /auth/signin - Login user
POST /auth/logout - Logout user

// Customers (Unified)
GET /customers - Get all customers
POST /customers - Add new customer
PUT /customers/:id - Update customer
DELETE /customers/:id - Delete customer

// Deals (Unified)
GET /deals - Get all deals
POST /deals - Create new deal
PUT /deals/:id - Update deal status
DELETE /deals/:id - Remove deal

// Users
GET /users - Get all team members
POST /users - Add new user
PUT /users/:id - Update user info
```

---

## Security Considerations

### ✅ Current Setup (Demo)
- No real authentication
- Any email/password accepted
- For testing/development only

### 🔒 Production Setup
1. Enable Supabase authentication
2. Use Row Level Security (RLS)
3. Set password requirements
4. Enable HTTPS
5. Add email verification
6. Add two-factor authentication

---

## Scaling Options

### Option 1: Current (Unified)
✅ Single database for both companies
✅ Full data sharing
✅ Maximum collaboration
❌ No data isolation

### Option 2: Add Company Filtering
✅ Keep single database
✅ Filter by company_id
✅ Maintain collaboration
✅ Add data access controls

### Option 3: Separate Systems
✅ Completely separate databases
✅ Full isolation
❌ No collaboration
❌ Duplicate data

---

## Workflow Example

### Day 1: Customer Inquiry
1. GSK team member logs in
2. Adds customer "Acme Corp"
3. Creates deal: "$100K Contract"

### Day 2: Digitrix Team
1. Digitrix team member logs in
2. Sees "Acme Corp" customer
3. Adds quote to same deal
4. Updates status to "Proposal Sent"

### Day 3: Close Deal
1. GSK team member logs in
2. Sees Digitrix's updates
3. Marks deal as "Closed Won"
4. Both teams see completion

---

## Dashboard Features

### Statistics Cards
- **Customers**: Total from both companies
- **Active Deals**: All opportunities
- **Revenue**: Combined income
- **Team Members**: All users

### Feature List
- Manage Contacts
- Track Deals
- Generate Reports

### User Profile
- Email display
- Quick logout
- Session info

---

## Future Enhancements

🔮 Planned features:
- [ ] Real-time notifications
- [ ] Advanced filters by company (optional)
- [ ] Bulk import/export
- [ ] Custom fields
- [ ] Email integration
- [ ] Calendar sync
- [ ] Mobile app
- [ ] API webhooks
- [ ] Custom workflows
- [ ] Advanced reporting

---

## Support & Documentation

📚 Files to read:
1. `GETTING_STARTED.md` - Quick start
2. `SETUP.md` - Detailed setup
3. `README.md` - Full features
4. `ADD_LOGOS.md` - Adding logos
5. This file - Architecture

---

## Summary

✨ You have a **unified CRM** that:
- Serves both GSK Core Tech & Digitrix Media
- Uses a single login system
- Shares data across companies
- Provides collaborative features
- Shows both logos on login page
- Is ready to scale

Ready to launch! 🚀

---

**Questions?** Check the documentation files or contact support.
