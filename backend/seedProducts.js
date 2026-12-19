
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

const products = [
    {
        id: 1,
        name: "Running Shoes",
        category: "Footwear",
        price: 1499,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 2,
        name: "Women's Fashion",
        category: "Fashion",
        price: 999,
        rating: 4.2,
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500"
    },
    {
        id: 3,
        name: "Wireless Headphones",
        category: "Electronics",
        price: 1999,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        id: 4,
        name: "Classic Watch",
        category: "Accessories",
        price: 2499,
        rating: 4.4,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 5,
        name: "Casual Sneakers",
        category: "Footwear",
        price: 1299,
        rating: 4.3,
        image: "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=500"
    },
    {
        id: 6,
        name: "Smart Headphones",
        category: "Electronics",
        price: 1799,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500"
    },
    {
        id: 7,
        name: "Stylish Handbag",
        category: "Fashion",
        price: 1599,
        rating: 4.1,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500"
    },
    {
        id: 8,
        name: "Digital Watch",
        category: "Accessories",
        price: 2199,
        rating: 4.3,
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500"
    }
];

const seedProducts = async () => {
    try {
        await connectDB();

        await Product.insertMany(products);

        console.log("All 8 products added successfully!");
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.connection.close();
    }
};

seedProducts();
