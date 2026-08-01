# GSK CRM Setup Guide

## Quick Start (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Supabase

1. Go to https://supabase.com and create a new project
2. Get your credentials from Project Settings → API
3. Copy `.env.example` to `.env.local`
4. Fill in your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_url_here
   VITE_SUPABASE_ANON_KEY=your_key_here
   ```

### Step 3: Start Development Server
```bash
npm run dev
```

Open browser to `http://localhost:5173` 🎉

---

## Database Setup

### Create Tables in Supabase

Run these SQL commands in your Supabase dashboard (SQL Editor):

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  company VARCHAR(50) NOT NULL,
  full_name VARCHAR(255),
  avatar_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Companies Table
```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  color VARCHAR(7),
  logo_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Customers Table
```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  company_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Deals Table
```sql
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  amount DECIMAL(12, 2),
  status VARCHAR(50) DEFAULT 'open',
  stage VARCHAR(50) DEFAULT 'qualified',
  close_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Enable Row Level Security (RLS)

For each table, enable RLS:

```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
```

---

## Environment Variables

Create `.env.local` with:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_API_URL=http://localhost:5173
VITE_APP_ENV=development
```

---

## Running the Application

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

### Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

---

## Testing Login

### Demo Credentials
- Email: `demo@example.com`
- Password: `password123`

The app accepts any email/password for demo purposes. To enable real authentication, update the Login component with actual Supabase auth calls.

---

## Troubleshooting

### Issue: "Cannot find module @supabase/supabase-js"
**Solution:**
```bash
npm install @supabase/supabase-js
```

### Issue: Port 5173 already in use
**Solution:**
```bash
npm run dev -- --port 3000
```

### Issue: CORS errors
**Solution:** Check Supabase project URL and keys in `.env.local`

### Issue: Build fails
**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Project Structure

```
GSKxDGT/
├── src/
│   ├── components/
│   │   ├── Login.jsx          # Login page
│   │   ├── Dashboard.jsx      # Main dashboard
│   ├── lib/
│   │   └── supabase.js        # Supabase utilities
│   ├── App.jsx                # Main component
│   └── main.jsx               # Entry point
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Set up Supabase
3. ✅ Configure environment variables
4. ✅ Start development server
5. ✅ Test login functionality
6. 📝 Customize company logos and colors
7. 📝 Implement real backend APIs
8. 📝 Add more features (contacts, deals, etc.)
9. 📝 Set up CI/CD pipeline
10. 🚀 Deploy to production

---

## Support

Need help? Check:
- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)
- [Supabase Docs](https://supabase.com/docs)
- [Framer Motion Docs](https://www.framer.com/motion/)

Happy coding! 🚀
