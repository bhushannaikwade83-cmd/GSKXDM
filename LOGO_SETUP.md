# 🎨 Logo Setup Guide

Your CRM is now configured to display your actual company logos!

## 📁 Where to Place Your Logos

Create a `public/` folder in your project root and add your logos:

```
GSKxDGT/
├── public/                    ← Create this folder
│   ├── gsk-logo.png          ← Your GSK logo (PNG)
│   └── digitrix-logo.jpeg    ← Your Digitrix logo (JPEG)
├── src/
├── index.html
├── package.json
└── ... other files
```

## 📥 How to Add Your Logos

### Step 1: Create Public Folder
```bash
mkdir public
```

### Step 2: Add Your Logo Files
Copy your logo files to the `public/` folder:

- **GSK Logo**: `public/gsk-logo.png`
- **Digitrix Logo**: `public/digitrix-logo.jpeg`

### Step 3: Verify Files Exist
```bash
# Check that files are in public folder
ls -la public/
```

You should see:
```
public/gsk-logo.png          (your GSK logo)
public/digitrix-logo.jpeg    (your Digitrix logo)
```

## 🎯 Logo Requirements

### Recommended Specifications:
- **Format**: PNG or JPEG
- **Size**: 300x300px to 500x500px
- **Aspect Ratio**: Square (1:1) works best
- **Background**: Transparent (for PNG) or white
- **Quality**: High resolution (300+ DPI)

### File Size:
- PNG: ~100KB - 500KB
- JPEG: ~50KB - 300KB

## 🖼️ Preview

After adding logos, your login page will show:

```
┌──────────────────────────────┐
│                              │
│    [GSK Logo]  × [DIGITRIX]  │
│       Image       Image      │
│                              │
│    Unified CRM Platform      │
│                              │
│    Email:   [____________]   │
│    Password:[____________]   │
│                              │
│    [Login Button]            │
└──────────────────────────────┘
```

## 🔧 If Logos Don't Show

### Issue 1: "Image not loading"

**Solution**: Check file names and paths:
```
✅ Correct:
  /public/gsk-logo.png
  /public/digitrix-logo.jpeg

❌ Wrong:
  /public/GSK-logo.png (capital letters)
  /public/digitrix.png (wrong extension)
  /src/images/gsk-logo.png (wrong folder)
```

### Issue 2: "File not found"

**Solution**: Make sure folder structure is correct:
```bash
# Your current directory structure should be:
GSKxDGT/
├── public/           ← Folder must exist
│   ├── gsk-logo.png
│   └── digitrix-logo.jpeg
```

### Issue 3: "Image looks blurry or wrong size"

**Solution**: Check image dimensions:
```
Recommended: 400x400px or 500x500px
Too small: < 200x200px (will look blurry)
Too large: > 1000x1000px (slow to load)
```

### Issue 4: "Only one logo showing"

**Solution**: Check both files exist:
```bash
ls -la public/
# You should see both:
# gsk-logo.png
# digitrix-logo.jpeg
```

## 📝 File Name Reference

The app looks for these exact file names:

| Company | File Name | Format | Location |
|---------|-----------|--------|----------|
| GSK Core Tech | gsk-logo.png | PNG | public/ |
| Digitrix Media | digitrix-logo.jpeg | JPEG | public/ |

## 🔄 How to Change Logo Names

If your logos have different names, edit `src/components/Login.jsx`:

### Find this section:
```jsx
<img
  src="/gsk-logo.png"
  alt="GSK Core Tech LLP"
  className="company-logo"
/>
```

### Replace with your file name:
```jsx
<img
  src="/your-gsk-filename.png"
  alt="GSK Core Tech LLP"
  className="company-logo"
/>
```

### Same for Digitrix:
```jsx
<img
  src="/digitrix-logo.jpeg"
  alt="Digitrix Media PVT LTD"
  className="company-logo"
/>
```

## 🎨 Logo Styling

The logos are automatically styled with:
- **Size**: 90x90 pixels
- **Object-fit**: Contain (maintains aspect ratio)
- **Shadow**: Subtle drop shadow
- **Hover**: Scale effect (1.05x)

### To adjust size, edit `src/components/Login.css`:
```css
.company-logo {
  width: 90px;      /* Change this (default: 90px) */
  height: 90px;     /* Change this (default: 90px) */
  object-fit: contain;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.15));
}
```

## 📱 Responsive Logos

Logos automatically adapt to different screen sizes:
```
Desktop (large screens):   90px × 90px
Tablet (medium screens):   80px × 80px
Mobile (small screens):    70px × 70px
```

## ✅ Checklist

- [ ] Created `public/` folder in project root
- [ ] Added `gsk-logo.png` (or your PNG file)
- [ ] Added `digitrix-logo.jpeg` (or your JPEG file)
- [ ] File names match the code (or updated code)
- [ ] Files are in the correct location (`public/` folder)
- [ ] Run `npm run dev` to test
- [ ] Logos appear on login page

## 🚀 Testing

### Step 1: Start Development Server
```bash
npm run dev
```

### Step 2: Open Browser
```
http://localhost:5173
```

### Step 3: Check Login Page
- You should see both logos
- GSK logo on the left
- Digitrix logo on the right
- "×" symbol between them
- "Unified CRM Platform" text below

### Step 4: Test Hover Effect
- Move mouse over logos
- They should scale up slightly
- Smooth animation

## 💡 Tips

✅ **Use PNG for**:
- Logos with transparent backgrounds
- Graphics with sharp edges
- Better quality icons

✅ **Use JPEG for**:
- Photos
- Compressed images
- Faster loading

✅ **Best Practice**:
- Keep logos as separate, clean images
- Avoid text inside logo images
- Use consistent sizing for both

## 🎯 Logo Best Practices

✅ **Do**:
- Use high-quality images
- Keep consistent aspect ratio
- Use transparent PNG when possible
- Test on different screen sizes

❌ **Don't**:
- Use very small images (< 100px)
- Use images with poor quality
- Mix very different aspect ratios
- Use overly large files (> 2MB)

## 📞 Troubleshooting

**Logos not showing after adding files?**
1. Make sure `npm run dev` is running
2. Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
3. Check file names exactly match code
4. Verify files are in `public/` folder

**Logos look pixelated?**
1. Use higher resolution images (400x400px+)
2. Check image quality
3. Try PNG instead of JPEG

**Only one logo showing?**
1. Check both files exist in `public/`
2. Verify file names and extensions
3. Check console for errors (F12)

## 🎊 You're All Set!

Once your logos are in place:

```bash
npm run dev
```

Visit `http://localhost:5173` and see your beautiful logos on the login page! 🎉

---

**Need help?** 
Check the error messages in browser console (F12 → Console tab)
