# ShopEase – Full Stack E-Commerce Website

ShopEase is a full-stack e-commerce web application developed using HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB. It allows customers to browse products, search and filter items, manage their cart and wishlist, place orders, and submit product reviews. It also includes an admin dashboard for managing products and orders.

## Features

### Customer Features
- User registration and login with password encryption.
- JWT-based authentication.
- Browse and view product details.
- Search products by name and category.
- Filter products by category.
- Sort products by price.
- Add and remove products from the shopping cart.
- Manage wishlist.
- Add product ratings and reviews.
- Checkout and place orders.
- View order confirmation.
- View personal order history.
- Responsive design for different screen sizes.

### Admin Features
- Admin authentication.
- Admin dashboard.
- Add, update, and delete products.
- View customer orders.
- Update order status.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB
- Mongoose

**Authentication**
- JSON Web Token (JWT)
- bcryptjs

**Tools**
- Visual Studio Code
- Postman
- MongoDB Compass
- Git and GitHub

## Project Structure

```text
shopEase/
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── script.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   ├── checkout.js
│   │   ├── order-success.js
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── forgot-password.js
│   │   ├── auth.js
│   │   ├── product-details.js
│   │   ├── order-history.js
│   │   ├── admin.js
│   │   └── wishlist.js
│   │
│   ├── index.html
│   ├── products.html
│   ├── product-details.html
│   ├── cart.html
│   ├── checkout.html
│   ├── order-success.html
│   ├── login.html
│   ├── register.html
│   ├── forgot-password.html
│   ├── order-history.html
│   ├── admin.html
│   └── wishlist.html
│
└── backend/
    ├── config/
    │   └── db.js
    ├── models/
    │   ├── Product.js
    │   ├── Order.js
    │   └── User.js
    ├── server.js
    ├── seedProducts.js
    ├── package.json
    └── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Backend Folder

```bash
cd shopEase/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start MongoDB

Make sure MongoDB Server is installed and running on your system.

The application connects to:

```text
mongodb://127.0.0.1:27017/shopease
```

### 5. Configure Environment Variables

Create a `.env` file inside the backend folder.

Add:

```env
PORT=5000
JWT_SECRET=your_secret_key
```

Keep your actual secret private. Never upload your `.env` file to GitHub.

### 6. Start the Backend Server

```bash
node server.js
```

The backend runs at:

```text
http://localhost:5000
```

### 7. Run the Frontend

Open the `frontend` folder in Visual Studio Code and run `index.html` using the Live Server extension.

## Database

ShopEase uses MongoDB with the database name `shopease`.

The application stores:
- User accounts
- Product information
- Customer orders
- Product reviews and ratings

## Future Enhancements

- Online payment gateway integration.
- Product image upload functionality.
- Email notifications for order updates.
- Enhanced product recommendations.

## Author

**Dayala Veekshitha Priya**

B.Tech – Computer Science and Engineering (2025)

Portfolio: https://veekshitha-dayala.github.io/