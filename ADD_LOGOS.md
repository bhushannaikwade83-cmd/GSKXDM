# How to Add Your Company Logos

The CRM is ready to display your company logos! Follow these simple steps:

## Step 1: Add Logo Images to Project

Place your PNG/JPG logo files in a new folder:

```
GSKxDGT/
├── public/                    (Create this folder)
│   ├── gsk-logo.png          (Your GSK Core Tech logo)
│   └── digitrix-logo.png     (Your Digitrix Media logo)
├── src/
└── ...
```

## Step 2: Update Login Component

Edit `src/components/Login.jsx` and replace the company card sections with image logos:

### For GSK Core Tech:
```jsx
{/* GSK Core Tech */}
<motion.div
  className={`company-card ${selectedCompany === 'gsk' ? 'active' : ''}`}
  onClick={() => setSelectedCompany('gsk')}
  variants={logoVariants}
  whileHover="hover"
  whileTap={{ scale: 0.95 }}
>
  <motion.div className="logo-wrapper gsk-logo">
    <img src="/gsk-logo.png" alt="GSK Core Tech" className="company-logo" />
  </motion.div>
</motion.div>
```

### For Digitrix Media:
```jsx
{/* Digitrix Media */}
<motion.div
  className={`company-card ${selectedCompany === 'digitrix' ? 'active' : ''}`}
  onClick={() => setSelectedCompany('digitrix')}
  variants={logoVariants}
  whileHover="hover"
  whileTap={{ scale: 0.95 }}
>
  <motion.div className="logo-wrapper digitrix-logo">
    <img src="/digitrix-logo.png" alt="Digitrix Media" className="company-logo" />
  </motion.div>
</motion.div>
```

## Step 3: Update CSS for Images

Add this to `src/components/Login.css`:

```css
.company-logo {
  width: 90%;
  height: 90%;
  object-fit: contain;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
}
```

## Step 4: Update the Selector Title (Optional)

You can update the selector title to match your branding:

In `src/components/Login.jsx`, change:
```jsx
<h2 className="selector-title">Login to</h2>
```

To something like:
```jsx
<h2 className="selector-title">Choose Your Company</h2>
```

Or:
```jsx
<h2 className="selector-title">Select Organization</h2>
```

---

## Logo Best Practices

✅ **Recommended:**
- PNG format with transparent background
- Size: 400x400px or larger
- Square aspect ratio (1:1)
- High quality (300+ DPI)

❌ **Avoid:**
- Very small files (< 100px)
- Broken transparency
- Very large files (> 5MB)
- Non-square images

---

## Current Display

Currently, the login page shows:
```
┌──────────────────────────────┐
│      Login to                │
│                              │
│  [GSK]     [DIGITRIX]        │
│  Core Tech      Media        │
│                              │
│  Email:  [____________]      │
│  Pass:   [____________]      │
│  [Login Button]              │
└──────────────────────────────┘
```

## With Your Logos

After adding images, it will show:
```
┌──────────────────────────────┐
│      Login to                │
│                              │
│  [GSK LOGO]  [DIGITRIX LOGO] │
│                              │
│  Email:  [____________]      │
│  Pass:   [____________]      │
│  [Login Button]              │
└──────────────────────────────┘
```

---

## Troubleshooting

### Images not showing?
1. Check file path: `/gsk-logo.png`
2. Verify file exists in `public/` folder
3. Check file name spelling
4. Try: `npm run dev` again

### Images distorted?
1. Update CSS `object-fit: contain`
2. Try `object-fit: cover`
3. Adjust `width` and `height` in CSS

### Wrong size?
Edit in `Login.css`:
```css
.company-card {
  width: 150px;   /* Increase from 120px */
  height: 150px;  /* Increase from 120px */
}
```

---

## Alternative: Use URLs

If you don't want to add files, use image URLs:

```jsx
<img 
  src="https://your-domain.com/gsk-logo.png" 
  alt="GSK Core Tech" 
  className="company-logo" 
/>
```

---

## Complete Example

Here's a complete updated Login.jsx section:

```jsx
<motion.div className="company-cards">
  {/* GSK Core Tech */}
  <motion.div
    className={`company-card ${selectedCompany === 'gsk' ? 'active' : ''}`}
    onClick={() => setSelectedCompany('gsk')}
    variants={logoVariants}
    whileHover="hover"
    whileTap={{ scale: 0.95 }}
  >
    <motion.div className="logo-wrapper gsk-logo">
      <img 
        src="/gsk-logo.png" 
        alt="GSK Core Tech LLP" 
        className="company-logo" 
      />
    </motion.div>
  </motion.div>

  {/* Digitrix Media */}
  <motion.div
    className={`company-card ${selectedCompany === 'digitrix' ? 'active' : ''}`}
    onClick={() => setSelectedCompany('digitrix')}
    variants={logoVariants}
    whileHover="hover"
    whileTap={{ scale: 0.95 }}
  >
    <motion.div className="logo-wrapper digitrix-logo">
      <img 
        src="/digitrix-logo.png" 
        alt="Digitrix Media PVT LTD" 
        className="company-logo" 
      />
    </motion.div>
  </motion.div>
</motion.div>
```

---

## Need More Help?

1. Check `GETTING_STARTED.md` for general setup
2. Check `README.md` for full documentation
3. Run `npm run dev` to test changes
4. Check browser console for errors

---

That's it! Your logos will now display beautifully in the company selector! 🎉

Questions? Just update the file and refresh your browser (hot reload will handle it).
