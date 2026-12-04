const express = require("express");
const cors = require("cors");
const session = require("express-session");
const db = require("./config/db");

const authApi = require("./routes/authApi");
const userRoutes = require("./routes/users");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const eventRoutes = require("./routes/eventRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// Session Management
app.use(
  session({
    secret: "restaurant_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    }
  })
);

// API Routes
app.use("/api/auth", authApi);
app.use("/api/users", userRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/admin", adminRoutes);

// Welcome Route
app.get("/", (req, res) => {
  res.json({
    message: "Smart Restaurant Management System API is running!"
  });
});

// Health Check Route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Backend server is working correctly."
  });
});

module.exports = app;