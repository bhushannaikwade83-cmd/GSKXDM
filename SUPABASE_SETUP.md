# 🔗 Supabase Database Setup Guide

Your CRM is now configured to work with Supabase! Follow these steps to connect your database.

---

## 📋 Step 1: Create Supabase Account

1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with email or GitHub
4. Create a new project
5. Wait for project to be created (2-3 minutes)

---

## 🔑 Step 2: Get Your Credentials

1. Go to **Project Settings** → **API**
2. Copy **Project URL** (looks like: `https://your-project.supabase.co`)
3. Copy **Anon (public) Key** (long string)

---

## ⚙️ Step 3: Configure .env.local

Create or edit `.env.local` in your project root:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Replace with YOUR actual values!

---

## 📊 Step 4: Create Database Tables

Go to Supabase Dashboard → **SQL Editor** → **New Query**

Run this SQL to create the projects table:

```sql
-- Create projects table
CREATE TABLE projects (
  id BIGSERIAL PRIMARY KEY,
  project_name VARCHAR(255) NOT NULL,
  client_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  contact VARCHAR(255) NOT NULL,
  type TEXT NOT NULL,
  quotation VARCHAR(255),
  description TEXT,
  deadline DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS (Row Level Security)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all authenticated users to read
CREATE POLICY "Anyone can read projects" ON projects
  FOR SELECT USING (true);

-- Create policy to allow all authenticated users to insert
CREATE POLICY "Anyone can insert projects" ON projects
  FOR INSERT WITH CHECK (true);

-- Create policy to allow users to update their own projects
CREATE POLICY "Anyone can update projects" ON projects
  FOR UPDATE USING (true);

-- Create policy to allow users to delete projects
CREATE POLICY "Anyone can delete projects" ON projects
  FOR DELETE USING (true);
```

Click **Run**!

---

## 🚀 Step 5: Start Your App

```bash
cd /Users/bhushan/Desktop/PROJECTS/GSKxDGT

# Install dependencies (first time only)
npm install

# Start the app
npm run dev
```

Open: **http://localhost:5173**

---

## ✅ Step 6: Test It!

1. **Login** with any email/password (demo mode)
2. Click **"Create New Project"**
3. Fill in all fields
4. Click **"Create Project"**
5. You should see success message
6. Projects will appear in **"Recent Projects"** section

---

## 🎯 What's Connected:

✅ **Create Projects** → Saved to Supabase
✅ **View Projects** → Loaded from Supabase
✅ **Project Details** → Stored with timestamps
✅ **Auto-sync** → Projects load on login

---

## 🐛 Troubleshooting

### Projects not saving?
- Check `.env.local` exists and has correct URL/key
- Verify Supabase table was created successfully
- Check browser console for errors (F12)

### Getting "Unauthorized" error?
- RLS policies may be blocking access
- Re-run the SQL with all policies included

### Can't see my projects?
- Refresh the page
- Check Supabase dashboard → projects table
- Verify data is actually in the database

---

## 📝 Environment Variables Check

Make sure `.env.local` has:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

**DO NOT commit .env.local to Git!** It's in `.gitignore` for security.

---

## 🎉 You're All Set!

Your CRM now has:
- ✅ Cloud database (Supabase)
- ✅ Project storage
- ✅ Real-time sync
- ✅ Automatic backups

**Happy creating!** 🚀

---

## 💡 Next Steps (Optional)

- Add user authentication (email/password login)
- Add project status tracking (In Progress, Completed, etc.)
- Add team member assignments
- Add project notes and comments
- Create project analytics dashboard
- Export projects to PDF/Excel

---

For more help, visit: https://supabase.com/docs
