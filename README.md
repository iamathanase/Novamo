# Novamo - Global Affiliate Marketing Platform

A modern, feature-rich affiliate marketing platform built with HTML, CSS, JavaScript (frontend), PHP (backend), and MySQL (database). Features a stunning dark theme with glassmorphism effects, comprehensive dashboard system, and world-class user experience.

## 🌟 Live Demo

Open `front_end/index.html` directly in your browser - no server required for frontend!

## 📁 Project Structure

```
├── front_end/              # Frontend files
│   ├── css/                # Stylesheets
│   │   ├── style.css       # Main styles
│   │   ├── theme.css       # Theme variables
│   │   ├── dashboard.css   # Dashboard styles
│   │   ├── admin.css       # Admin panel styles
│   │   └── app.css         # App-specific styles
│   ├── js/                 # JavaScript files
│   │   ├── app.js          # Core app functionality
│   │   ├── auth.js         # Authentication
│   │   ├── buttons.js      # Button interactions
│   │   ├── effects.js      # Visual effects & confetti
│   │   ├── sounds.js       # Sound effects
│   │   ├── ai-insights.js  # AI-powered insights
│   │   ├── voice.js        # Voice commands
│   │   └── ...             # More feature modules
│   ├── images/             # Images and assets
│   ├── dashboard-*.html    # User dashboard pages (9 pages)
│   ├── admin-*.html        # Admin panel pages (7 pages)
│   └── *.html              # Public pages
│
├── back_end/               # Backend PHP files
│   ├── api/                # API endpoints
│   │   ├── auth.php        # Complete auth system
│   │   ├── login.php       # User login
│   │   ├── register.php    # User registration
│   │   └── ...             # More endpoints
│   └── config/             # Configuration files
│
└── database/               # Database files
    ├── afriearn_db.sql     # Complete database schema
    └── README.md           # Database setup guide
```

## ✨ Features

### 🎨 Modern Design
- **Dark Theme** with purple primary (#8b5cf6) and green accent (#22c55e)
- **Glassmorphism Effects** with backdrop blur and transparency
- **Smooth Animations** and micro-interactions
- **Fully Responsive** - Works on all devices
- **PWA Ready** - Installable as an app

### 👤 User Dashboard (9 Pages)
- **Dashboard** - Overview with stats, charts, and quick actions
- **Programs** - Browse 500+ affiliate programs with filters
- **My Links** - Create and manage affiliate links
- **Analytics** - Real-time performance tracking
- **Wallet** - View earnings and withdraw funds
- **Payouts** - Manage payment methods and history
- **Academy** - 200+ free learning resources
- **Community** - Connect with other affiliates
- **Achievements** - Gamification with badges and XP

### 👑 Admin Panel (7 Pages)
- **Admin Dashboard** - Platform overview and metrics
- **Users** - Manage all users with filters
- **Programs** - Manage affiliate programs
- **Payouts** - Process withdrawal requests
- **Analytics** - Platform-wide analytics
- **Content** - Manage academy content
- **Settings** - Platform configuration

### 🎓 Academy (200+ Resources)
- **Beginner** - Getting started guides and courses
- **Amazon** - Amazon Associates & FBA tutorials
- **SEO** - Search engine optimization
- **Social Media** - TikTok, Instagram, Pinterest, Facebook
- **Email Marketing** - List building and automation
- **YouTube** - Video marketing strategies
- **Blogging** - Content creation and WordPress
- **Tools** - 50+ essential affiliate tools
- **Advanced** - Scaling and automation strategies

### 🚀 World-Class Features
- **Voice Commands** - Control with voice
- **AI Insights** - Smart recommendations
- **Confetti Celebrations** - Visual feedback
- **Sound Effects** - Audio feedback
- **Push Notifications** - Stay updated
- **Keyboard Shortcuts** - Power user features
- **Real-time Collaboration** - Live presence
- **3D Particle Effects** - Premium visuals

### 🔐 Authentication System
- Email/Password login
- Google OAuth
- Facebook OAuth
- Two-Factor Authentication (2FA)
- Email verification
- Password reset
- Session management
- JWT refresh tokens

## 🛠️ Installation

### Quick Start (Frontend Only)
Simply open `front_end/index.html` in your browser!

### Full Installation

#### 1. Database Setup
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE afriearn_db"

# Import schema
mysql -u root -p afriearn_db < database/afriearn_db.sql
```

#### 2. Backend Configuration
Edit `back_end/config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'afriearn_db');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
```

#### 3. Web Server
**XAMPP/WAMP/MAMP:**
1. Copy project to `htdocs`
2. Start Apache and MySQL
3. Visit `http://localhost/novamo/front_end/`

**PHP Built-in Server:**
```bash
php -S localhost:8000 -t front_end
```

## 🔑 Demo Credentials

### Admin Access
- **Email:** `athanase.abayo@gmail.com` or `Otto@gmail.com`
- **Password:** `Otto@2023`

### User Access
- **Email:** Any sample email
- **Password:** `User@2023`

## 📱 Pages Overview

### Public Pages
| Page | File | Description |
|------|------|-------------|
| Home | index.html | Landing page |
| How It Works | how-it-works.html | Platform guide |
| For Affiliates | for-affiliates.html | Affiliate benefits |
| For Businesses | for-businesses.html | Business benefits |
| Learning Hub | learning.html | Course preview |
| Success Stories | success-stories.html | Testimonials |
| About | about.html | Company info |
| Contact | contact.html | Contact form |
| Login | login.html | User login |
| Register | register.html | Registration |

### Dashboard Pages
| Page | File | Description |
|------|------|-------------|
| Dashboard | dashboard.html | Main overview |
| Programs | dashboard-programs.html | Browse programs |
| Links | dashboard-links.html | Manage links |
| Analytics | dashboard-analytics.html | Performance stats |
| Wallet | dashboard-wallet.html | Earnings & withdrawals |
| Payouts | dashboard-payouts.html | Payment methods |
| Academy | dashboard-academy.html | Learning resources |
| Community | dashboard-community.html | Social features |
| Achievements | dashboard-achievements.html | Badges & XP |
| Settings | dashboard-settings.html | Account settings |

### Admin Pages
| Page | File | Description |
|------|------|-------------|
| Dashboard | admin-dashboard.html | Admin overview |
| Users | admin-users.html | User management |
| Programs | admin-programs.html | Program management |
| Payouts | admin-payouts.html | Payout processing |
| Analytics | admin-analytics.html | Platform analytics |
| Content | admin-content.html | Content management |
| Settings | admin-settings.html | Platform settings |

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth.php` | POST | Complete auth (login, register, 2FA, OAuth) |
| `/api/login.php` | POST | User login |
| `/api/register.php` | POST | User registration |
| `/api/logout.php` | POST | User logout |
| `/api/contact.php` | POST | Contact form |
| `/api/user.php` | GET/PUT | User profile |

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `G` + `D` | Go to Dashboard |
| `G` + `P` | Go to Programs |
| `G` + `L` | Go to Links |
| `G` + `A` | Go to Analytics |
| `G` + `W` | Go to Wallet |
| `G` + `S` | Go to Settings |
| `/` | Focus search |
| `T` | Toggle theme |
| `Esc` | Close modals |
| `?` | Show shortcuts |

## 🎨 Design System

### Colors
- **Primary:** #8b5cf6 (Purple)
- **Accent:** #22c55e (Green)
- **Background:** #0a0a0a (Dark)
- **Card:** #141414
- **Border:** #262626

### Typography
- **Font:** Plus Jakarta Sans
- **Weights:** 400, 500, 600, 700

## 💻 Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript (ES6+)
- CSS Custom Properties
- Flexbox & Grid
- Web APIs (Speech, Notifications, Clipboard)

**Backend:**
- PHP 7.4+
- PDO Database Access
- JWT Authentication
- OAuth 2.0

**Database:**
- MySQL 5.7+
- InnoDB Engine
- UTF-8 Encoding

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## 📄 License

Proprietary software. All rights reserved.

## 📧 Support

For support: hello@novamo.com

---

Built with 💜 by Novamo Team
