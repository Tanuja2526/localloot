# LocalLoot Backend API

A comprehensive backend API for the LocalLoot local deals platform built with Node.js, Express.js, and PostgreSQL.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Support for users, shop owners, and admins
- **Shop Management**: CRUD operations for shops with area-based organization
- **Offer Management**: Create and manage deals with categories and expiration
- **Bookmarking System**: Users can save favorite offers
- **Search & Filtering**: Advanced filtering by area, category, discount, etc.
- **Security**: Password hashing, rate limiting, CORS protection
- **Validation**: Comprehensive input validation and error handling

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs, helmet, express-rate-limit
- **Validation**: express-validator, Joi
- **Environment**: dotenv

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Setup

Copy the example environment file and configure your settings:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=localloot
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

### 3. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE localloot;
```

Run the migration script to create tables and seed initial data:

```bash
npm run migrate
```

This will create:
- All necessary database tables
- Default admin user: `admin@localloot.com` / `admin123`
- Sample categories and areas

### 4. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login user | Public |
| GET | `/auth/me` | Get current user | Private |
| PUT | `/auth/profile` | Update profile | Private |
| PUT | `/auth/change-password` | Change password | Private |
| POST | `/auth/logout` | Logout user | Private |

### User Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/users` | Get all users | Admin |
| GET | `/users/:id` | Get user by ID | Self/Admin |
| PUT | `/users/:id` | Update user | Self/Admin |
| DELETE | `/users/:id` | Deactivate user | Admin |
| GET | `/users/:id/bookmarks` | Get user bookmarks | Self/Admin |
| GET | `/users/:id/shops` | Get user shops | Self/Admin |

### Shop Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/shops` | Get all shops | Public |
| GET | `/shops/:id` | Get shop by ID | Public |
| POST | `/shops` | Create shop | Owner/Admin |
| PUT | `/shops/:id` | Update shop | Owner/Admin |
| DELETE | `/shops/:id` | Delete shop | Owner/Admin |

### Offer Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/offers` | Get all offers | Public |
| GET | `/offers/:id` | Get offer by ID | Public |
| POST | `/offers` | Create offer | Owner/Admin |
| PUT | `/offers/:id` | Update offer | Owner/Admin |
| DELETE | `/offers/:id` | Delete offer | Owner/Admin |
| POST | `/offers/:id/bookmark` | Bookmark offer | Private |
| DELETE | `/offers/:id/bookmark` | Remove bookmark | Private |

### Category Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/categories` | Get all categories | Public |
| GET | `/categories/:id` | Get category by ID | Public |
| POST | `/categories` | Create category | Admin |
| PUT | `/categories/:id` | Update category | Admin |
| DELETE | `/categories/:id` | Delete category | Admin |

### Area Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/areas` | Get all areas | Public |
| GET | `/areas/:id` | Get area by ID | Public |
| POST | `/areas` | Create area | Admin |
| PUT | `/areas/:id` | Update area | Admin |
| DELETE | `/areas/:id` | Delete area | Admin |

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📊 Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `name` (VARCHAR)
- `email` (VARCHAR, Unique)
- `password_hash` (VARCHAR)
- `role` (ENUM: user, owner, admin)
- `phone` (VARCHAR)
- `is_active` (BOOLEAN)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Shops Table
- `id` (UUID, Primary Key)
- `name` (VARCHAR)
- `area_id` (UUID, Foreign Key)
- `owner_id` (UUID, Foreign Key)
- `logo_url` (TEXT)
- `address` (TEXT)
- `phone` (VARCHAR)
- `description` (TEXT)
- `is_active` (BOOLEAN)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Offers Table
- `id` (UUID, Primary Key)
- `shop_id` (UUID, Foreign Key)
- `category_id` (UUID, Foreign Key)
- `title` (VARCHAR)
- `description` (TEXT)
- `discount_percentage` (DECIMAL)
- `valid_till` (DATE)
- `image_url` (TEXT)
- `is_active` (BOOLEAN)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## 🔍 Query Parameters

### Pagination
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 50)

### Filtering
- `area`: Filter by area ID
- `category`: Filter by category ID
- `search`: Search in titles/descriptions
- `min_discount`: Minimum discount percentage
- `max_discount`: Maximum discount percentage

## 🛡️ Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Configurable origin restrictions
- **Input Validation**: Comprehensive validation on all inputs
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Helmet.js security headers

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_NAME` | Database name | localloot |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | password |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRES_IN` | Token expiration | 7d |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |

## 🚀 Deployment

### Using PM2

```bash
# Install PM2 globally
npm install -g pm2

# Start the application
pm2 start server.js --name "localloot-api"

# Save PM2 configuration
pm2 save
pm2 startup
```

### Using Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@localloot.com or create an issue in the repository.
