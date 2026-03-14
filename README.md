# 🌾 FarmDirect

> **Status: 🚧 Under Active Development** — Many features are still being built. The Admin Panel has been completed. Contributions and feedback are welcome!

FarmDirect is a full-stack web platform that directly connects **farmers** with **customers**, eliminating middlemen and enabling fair-price trade of fresh agricultural produce. The platform supports multiple user roles (Admin, Farmer, Worker, Customer) with role-specific dashboards and workflows.

---

## ⚠️ Development Status

| Module | Status |
|---|---|
| 🔐 Authentication (Register / Login / JWT) | ✅ Complete |
| 🛡️ Admin Panel | 🚧 In Progress |
| 🧑‍🌾 Farmer Dashboard & Product Management | ✅ Complete |
| 🛒 Product Listing & Cart | ✅ Complete |
| 📦 Order Management (Farmer / Customer / Worker) | ✅ Complete |
| 💳 Checkout Flow | ✅ Complete |
| 👷 Worker Dashboard | ✅ Complete |
| ⭐ Reviews & Ratings | 🚧 In Progress |
| 💬 Real-time Chat (Socket.io) | 🚧 In Progress |
| 📊 Analytics & Stats | 🚧 In Progress |
| 📧 Email Notifications (Nodemailer) | 🚧 In Progress |
| 💰 Payment Gateway Integration | ⏳ Planned |
| 🌍 Deployment | ⏳ Planned |

---

## 🏗️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js v5
- **Database:** MongoDB (Mongoose ODM)
- **Authentication:** JWT (jsonwebtoken) + bcryptjs
- **File Uploads:** Multer + Cloudinary
- **Real-time:** Socket.io
- **Email:** Nodemailer
- **Security:** Helmet, express-rate-limit, CORS

### Frontend
- **Framework:** React 19 (Vite)
- **Routing:** React Router DOM v7
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **HTTP Client:** Axios
- **Real-time:** Socket.io Client

---

## 📁 Project Structure

```
FarmDirect/
├── backend/
│   ├── config/          # DB & Cloudinary configuration
│   ├── controllers/     # Route handler logic
│   ├── middleware/      # Auth & error middleware
│   ├── models/          # Mongoose models (User, Product, Order, Review)
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic / helper services
│   ├── socket/          # Socket.io event handlers
│   ├── scripts/         # Utility / seed scripts
│   ├── server.js        # App entry point
│   └── .env.example     # Environment variable template
│
└── frontend/
    └── src/
        ├── components/  # Reusable UI components
        ├── pages/       # Route-level page components
        ├── context/     # React context (Auth, Cart, etc.)
        ├── services/    # API call functions
        ├── utils/       # Helper utilities
        └── App.jsx      # Root component & routing
```

---

## 🚀 Getting Started (Local Setup)

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/FarmDirect.git
cd FarmDirect
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your values in .env
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173` and the backend on `http://localhost:5000` (or your configured port).

---

## 🔑 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the following:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password
```

> ⚠️ Never commit your `.env` file. It is already included in `.gitignore`.

---

## 👤 User Roles

| Role | Capabilities |
|---|---|
| **Admin** | Full platform control, user management, stats |
| **Farmer** | Add/manage products, view & fulfill orders |
| **Worker** | Assist with order processing and delivery |
| **Customer** | Browse products, add to cart, place & track orders |

---

## 🤝 Contributing

This project is under active development. If you'd like to contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes
4. Push and open a Pull Request

---

## 📄 License

This project is for personal/educational purposes. License to be added upon project completion.

---

*Made with ❤️ — FarmDirect Team*
