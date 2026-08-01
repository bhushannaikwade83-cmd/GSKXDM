# GSK Core CRM

A modern CRM (Customer Relationship Management) platform built with React, Vite, and Supabase. Features a beautiful login interface supporting both GSK Core Tech LLP and Digitrix Media PVT LTD.

## Features

✨ **Beautiful UI with Animations**
- Smooth Framer Motion animations
- Responsive design
- Modern gradient backgrounds
- Interactive company selector

🔐 **Authentication**
- Email/Password login
- Company-based access
- Session management
- Secure token handling

📊 **CRM Dashboard**
- Customer management
- Deal tracking
- Revenue analytics
- Team collaboration

🎨 **Design**
- Custom CSS styling
- Animated components
- Dark/Light mode ready
- Mobile responsive

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: CSS3 + Framer Motion
- **Backend**: Supabase (PostgreSQL)
- **Routing**: React Router v6
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
```bash
cd GSKxDGT
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
# Create .env.local file
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Start development server**
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
GSKxDGT/
├── src/
│   ├── components/
│   │   ├── Login.jsx           # Login page with animations
│   │   ├── Login.css
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   └── Dashboard.css
│   ├── App.jsx                 # Main app component
│   ├── App.css
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── index.html                  # HTML template
├── vite.config.js              # Vite configuration
├── package.json                # Dependencies
└── README.md                   # This file
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Login Credentials

For demo purposes, use any email and password:
- Email: `demo@example.com`
- Password: `password123`

## Features Documentation

### Login Page
- Dual company selection (GSK Core Tech & Digitrix Media)
- Beautiful animated transitions
- Form validation
- Error handling
- Loading states

### Dashboard
- Welcome section with user info
- Stats cards showing KPIs
- Feature list and getting started guide
- User profile and logout functionality

## Supabase Integration

### Setting up Supabase

1. Create a Supabase account at https://supabase.com
2. Create a new project
3. Get your API URL and Anon Key
4. Add to `.env.local`:

```
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_key
```

### Database Schema

The application uses the following tables:
- `users` - User authentication and profile data
- `companies` - Company information
- `customers` - Customer records
- `deals` - Sales deals and opportunities

## Customization

### Change Company Colors

Edit the color values in `Login.css`:
```css
.gsk-logo circle {
  fill: #FF6B35; /* Change GSK color */
}

.digitrix-logo {
  fill: #FFD700; /* Change Digitrix color */
}
```

### Add More Features

To add new pages:
1. Create component in `src/components/`
2. Add route in `App.jsx`
3. Implement authentication check

## Performance

- Optimized bundle size
- Code splitting with Vite
- Lazy loading components
- Smooth animations with Framer Motion

## Security

- Environment variables for sensitive data
- Secure API communication with Supabase
- Token-based authentication
- Protected routes and components

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Port already in use
```bash
npm run dev -- --port 3000
```

### Dependencies issues
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build errors
```bash
npm run build
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT License - feel free to use this project for commercial and personal purposes.

## Support

For issues and questions, please open an issue in the repository.

## Version History

- **v0.0.1** - Initial release with login page and dashboard

## Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced analytics
- [ ] Customer segmentation
- [ ] Email integration
- [ ] Mobile app
- [ ] API webhooks
- [ ] Custom workflows
- [ ] Report generation

## Authors

- Built with ❤️ for GSK Core Tech LLP and Digitrix Media PVT LTD

---

Happy coding! 🚀
