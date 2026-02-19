📦 E-Commerce Backend (Node.js + Express + MongoDB)

A fully featured backend for a modern e-commerce platform with authentication, product management, cart, wishlist, orders, and admin controls.

🚀 Features
🔐 Authentication

JWT authentication

Access & Refresh Tokens

Secure password hashing (bcrypt)

Forgot Password + Reset Password email system

🛍️ Product Module

Product CRUD (Admin only)

Image upload via Cloudinary

Reviews & Ratings

Search, filter, and pagination

🛒 Cart Module

Add / Remove items from cart

Update quantities

Automatic price calculations

❤️ Wishlist Module

Add / Remove wishlist items

Fetch user's wishlist

📦 Orders

Order creation

Stock management

Razorpay payment integration

Order status management (Admin)

🛡 Admin Panel Backend

Manage users

Manage products

Manage orders

📁 Project Folder Structure
backend/
│
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── product.controller.js
│   │   ├── cart.controller.js
│   │   ├── wishlist.controller.js
│   │   ├── order.controller.js
│   │   ├── admin.controller.js
│   │   └── upload.controller.js
│   │
│   ├── models/
│   │   ├── user.model.js
│   │   ├── product.model.js
│   │   ├── cart.model.js
│   │   ├── wishlist.model.js
│   │   ├── order.model.js
│   │   └── review.model.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── product.routes.js
│   │   ├── cart.routes.js
│   │   ├── wishlist.routes.js
│   │   ├── order.routes.js
│   │   └── admin.routes.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── admin.middleware.js
│   │   ├── error.middleware.js
│   │   └── asyncHandler.js
│   │
│   ├── utils/
│   │   ├── generateTokens.js
│   │   ├── upload.js
│   │   ├── apiFeatures.js
│   │   └── email.js
│   │
│   ├── services/
│   │   ├── payment.service.js
│   │   ├── order.service.js
│   │   └── product.service.js
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── package.json
└── README.md