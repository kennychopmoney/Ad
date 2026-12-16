# JASMINE ALUMINIUM Website

A responsive React, Express and MySQL advertising platform for JASMINE ALUMINIUM.

## Features

- Social-media-style advertisement feed
- Product and service categories
- Featured projects and testimonials
- Product search and filtering
- WhatsApp enquiry links with prefilling
- Contact form and Google Maps embed
- Administrator dashboard
- REST API with bcrypt authentication, JWT authorization, rate limiting and secure uploads

## Requirements

- Node.js 20 or newer
- MySQL 8 or newer

## Installation

1. Install frontend dependencies:

   ```powershell
   cd client
   npm install
   ```

2. Install backend dependencies:

   ```powershell
   cd ..\server
   npm install
   Copy-Item .env.example .env
   ```

3. Create the MySQL database and tables:

   ```powershell
   mysql -u root -p < ..\database\schema.sql
   ```

4. Update `server\.env` with your MySQL credentials and a strong `JWT_SECRET`.

## Run locally

Start the backend:

```powershell
cd server
npm run dev
```

Start the frontend in another terminal:

```powershell
cd client
npm run dev
```

Open `http://localhost:5173`.

## Administrator

The dashboard is available at `http://localhost:5173/admin`. Create an account through `POST /api/auth/register` or insert a bcrypt password hash directly for an administrator seed. Set the user's role to `admin` before using protected dashboard routes.

Do not use the placeholder login in production. The dashboard UI is a frontend demonstration until an administrator account is provisioned through the secure API.

## API

- `GET /api/health`
- `POST /api/enquiries`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/products`
- `GET /api/advertisements`
- `GET /api/admin/enquiries` — administrator JWT required
- `POST /api/admin/media` — administrator JWT required
