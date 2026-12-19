
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const connectDB = require("./config/db");
const Product = require("./models/Product");
const Order = require("./models/Order");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());

// ================= AUTHENTICATION =================

const authenticateUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// Admin Authorization
const requireAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admins only!"
        });
    }

    next();
};

// ================= REGISTER =================

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: "customer"
        });

        await user.save();

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ================= LOGIN =================

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ================= CURRENT USER =================

app.get("/api/me", authenticateUser, (req, res) => {
    res.json({
        user: req.user
    });
});

// ================= PRODUCTS =================

// Get All Products (Public)
app.get("/api/products", async (req, res) => {
    try {
        const products = await Product.find().sort({ id: 1 });
        res.json(products);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get Single Product (Public)
app.get("/api/products/:id", async (req, res) => {
    try {
        const productId = Number(req.params.id);

        if (!Number.isInteger(productId)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await Product.findOne({
            id: productId
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json(product);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get Reviews for a Product
app.get("/api/products/:id/reviews", async (req, res) => {
    try {
        const productId = Number(req.params.id);

        const product = await Product.findOne({ id: productId });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const reviews = [...product.reviews].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        res.json(reviews);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching reviews",
            error: error.message
        });
    }
});


// Add Review for a Product (Login Required)
app.post("/api/products/:id/reviews", authenticateUser, async (req, res) => {
    try {
        const productId = Number(req.params.id);
        const { rating, comment } = req.body;

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5"
            });
        }

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                message: "Please enter a review comment"
            });
        }

        if (comment.trim().length > 500) {
            return res.status(400).json({
                message: "Review cannot exceed 500 characters"
            });
        }

        const product = await Product.findOne({ id: productId });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const existingReview = product.reviews.find(
            review => review.userId.toString() === req.user._id.toString()
        );

        if (existingReview) {
            return res.status(409).json({
                message: "You have already reviewed this product"
            });
        }

        product.reviews.push({
            userId: req.user._id,
            userName: req.user.name,
            rating,
            comment: comment.trim()
        });

        await product.save();

        res.status(201).json({
            message: "Review added successfully",
            review: product.reviews[product.reviews.length - 1]
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding review",
            error: error.message
        });
    }
});
// Add Product (Admin Only)
app.post(
    "/api/products",
    authenticateUser,
    requireAdmin,
    async (req, res) => {
        try {
            const { name, category, price, rating, image } = req.body;

            if (!name || !category || !image ||
                !Number.isFinite(price) || price <= 0 ||
                !Number.isFinite(rating) || rating < 1 || rating > 5) {
                return res.status(400).json({
                    message: "Please provide valid product details"
                });
            }

            const lastProduct = await Product.findOne().sort({ id: -1 });
            const nextId = lastProduct ? Number(lastProduct.id) + 1 : 1;

            const product = new Product({
                id: nextId,
                name: name.trim(),
                category: category.trim(),
                price,
                rating,
                image: image.trim()
            });

            await product.save();

            res.status(201).json({
                message: "Product added successfully!",
                product
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Update Product (Admin Only)
app.put(
    "/api/products/:id",
    authenticateUser,
    requireAdmin,
    async (req, res) => {
        try {
            const productId = Number(req.params.id);
            const { name, category, price, rating, image } = req.body;

            if (!Number.isInteger(productId)) {
                return res.status(400).json({
                    message: "Invalid product ID"
                });
            }

            if (!name || !category || !image ||
                !Number.isFinite(price) || price <= 0 ||
                !Number.isFinite(rating) || rating < 1 || rating > 5) {
                return res.status(400).json({
                    message: "Please provide valid product details"
                });
            }

            const product = await Product.findOneAndUpdate(
                { id: productId },
                {
                    name: name.trim(),
                    category: category.trim(),
                    price,
                    rating,
                    image: image.trim()
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!product) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            res.json({
                message: "Product updated successfully!",
                product
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Delete Product (Admin Only)
app.delete(
    "/api/products/:id",
    authenticateUser,
    requireAdmin,
    async (req, res) => {
        try {
            const productId = Number(req.params.id);

            if (!Number.isInteger(productId)) {
                return res.status(400).json({
                    message: "Invalid product ID"
                });
            }

            const product = await Product.findOneAndDelete({
                id: productId
            });

            if (!product) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            res.json({
                message: "Product deleted successfully!"
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// ================= CUSTOMER ORDERS =================

// Place Order
app.post("/api/orders", authenticateUser, async (req, res) => {
    try {
        const {
            phone,
            address,
            city,
            pincode,
            paymentMethod,
            products
        } = req.body;

        if (
            !phone || !address || !city ||
            !pincode || !paymentMethod ||
            !products || products.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all order details"
            });
        }

        const subtotal = products.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const delivery = 50;
        const totalAmount = subtotal + delivery;

        const order = new Order({
            userId: req.user._id,
            customerName: req.user.name,
            email: req.user.email,
            phone,
            address,
            city,
            pincode,
            paymentMethod,
            products,
            totalAmount
        });

        await order.save();

        res.status(201).json({
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get My Orders
app.get("/api/orders/my-orders", authenticateUser, async (req, res) => {
    try {
        const orders = await Order.find({
            userId: req.user._id
        }).sort({ orderDate: -1 });

        res.json(orders);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ================= ADMIN ORDERS =================

// Get All Customer Orders
app.get(
    "/api/admin/orders",
    authenticateUser,
    requireAdmin,
    async (req, res) => {
        try {
            const orders = await Order.find().sort({ orderDate: -1 });
            res.json(orders);

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Update Order Status (Admin Only)
app.put(
    "/api/orders/:id/status",
    authenticateUser,
    requireAdmin,
    async (req, res) => {
        try {
            const { status } = req.body;

            const allowedStatuses = [
                "Pending",
                "Processing",
                "Shipped",
                "Delivered"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid order status"
                });
            }

            const order = await Order.findById(req.params.id);

            if (!order) {
                return res.status(404).json({
                    message: "Order not found"
                });
            }

            order.status = status;
            await order.save();

            res.json({
                message: "Order status updated successfully!",
                order
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// ================= SERVER =================

const PORT = 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`ShopEase server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.log("Server startup failed:", error.message);
    });
