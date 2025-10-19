# LocalLoot - Complete Backend & Frontend Setup Guide

This guide will help you set up the complete LocalLoot application with both frontend and backend from scratch.

## 🏗️ Project Overview

LocalLoot is a local deals platform with:
- **Frontend**: React.js with Vite
- **Backend**: Node.js with Express.js and PostgreSQL
- **Authentication**: JWT-based with role management
- **Features**: User management, shop management, offer management, bookmarking

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

Run the setup script:

```bash
node setup-backend.js
```

This will:
- Check system requirements
- Install all dependencies
- Create configuration files
- Guide you through the next steps

### Option 2: Manual Setup

Follow the detailed steps below.

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn**

## 🗄️ Database Setup

### 1. Install PostgreSQL

**Windows:**
- Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- Follow installation wizard
- Remember the password you set for the `postgres` user

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Create Database

Connect to PostgreSQL and create the database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE localloot;

# Exit
\q
```

## 🔧 Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy the example environment file:

```bash
cp env.example .env
```

Edit `.env` with your database credentials:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=localloot
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

### 4. Run Database Migration

```bash
npm run migrate
```

This will:
- Create all database tables
- Insert sample data (categories, areas)
- Create default admin user

### 5. Start Backend Server

```bash
npm run dev
```

The backend will be available at `http://localhost:5000`

## 🎨 Frontend Setup

### 1. Install Dependencies

```bash
# From project root
npm install
```

### 2. Start Frontend Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 🔐 Default Credentials

After running the migration, you can login with:

- **Email**: `admin@localloot.com`
- **Password**: `admin123`
- **Role**: Admin

## 📊 Database Schema

The application uses the following main tables:

- **users**: User accounts with roles (user, owner, admin)
- **areas**: Geographic areas (Koregaon Park, Kothrud, etc.)
- **categories**: Offer categories (Electronics, Fashion, etc.)
- **shops**: Shop information linked to areas and owners
- **offers**: Deals and offers linked to shops and categories
- **user_bookmarks**: User's saved offers

## 🛠️ Development Commands

### Backend Commands

```bash
cd backend

# Start development server
npm run dev

# Start production server
npm start

# Run database migration
npm run migrate

# Run tests
npm test
```

### Frontend Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🔧 API Endpoints

The backend provides the following API endpoints:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Data Management
- `GET /api/shops` - Get all shops
- `GET /api/offers` - Get all offers
- `GET /api/categories` - Get all categories
- `GET /api/areas` - Get all areas

See `backend/README.md` for complete API documentation.

## 🚀 Deployment

### Backend Deployment

1. **Environment Variables**: Set production environment variables
2. **Database**: Use production PostgreSQL instance
3. **Process Manager**: Use PM2 or similar
4. **Reverse Proxy**: Use Nginx or Apache

### Frontend Deployment

1. **Build**: `npm run build`
2. **Host**: Deploy `dist` folder to static hosting
3. **Environment**: Update API URLs for production

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error:**
- Check PostgreSQL is running
- Verify database credentials in `.env`
- Ensure database `localloot` exists

**Port Already in Use:**
- Change `PORT` in `.env` file
- Kill process using the port: `lsof -ti:5000 | xargs kill -9`

**CORS Issues:**
- Check `FRONTEND_URL` in backend `.env`
- Ensure frontend and backend URLs match

**Migration Fails:**
- Check database permissions
- Ensure PostgreSQL user can create tables
- Check for existing tables that might conflict

### Getting Help

1. Check the console logs for error messages
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check database connection and permissions

## 📁 Project Structure

```
localloot/
├── backend/                 # Backend API
│   ├── config/             # Database configuration
│   ├── middleware/         # Express middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── scripts/            # Database migration
│   ├── server.js           # Main server file
│   └── package.json        # Backend dependencies
├── src/                    # Frontend React app
│   ├── components/         # React components
│   ├── context/            # React context (Auth)
│   ├── pages/              # Page components
│   ├── services/           # API service layer
│   └── styles/             # CSS styles
├── setup-backend.js        # Setup script
└── package.json            # Frontend dependencies
```

## 🎯 Next Steps

1. **Test the Application**: Login with admin credentials and explore
2. **Create Test Data**: Add shops, offers, and users
3. **Customize**: Modify the UI and add new features
4. **Deploy**: Follow deployment guide for production

## 📚 Additional Resources

- [Backend API Documentation](backend/README.md)
- [React Documentation](https://reactjs.org/docs)
- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

**Happy Coding! 🎉**

If you encounter any issues, please check the troubleshooting section or create an issue in the repository.
