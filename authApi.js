const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
    verifyToken
} = require("../middleware/authMiddleware");

// REGISTER USER
router.post("/register", async (req, res) => {
    const { full_name, email, password, role } = req.body;

    // Validation
    if (!full_name || !email || !password) {
        return res.status(400).json({
            message: "Please provide all required fields"
        });
    }

    try {
        // Check if email already exists
        db.query(
            "SELECT * FROM users WHERE email = ?",
            [email],
            async (err, results) => {
                if (err) {
                    return res.status(500).json(err);
                }

                if (results.length > 0) {
                    return res.status(400).json({
                        message: "Email already exists"
                    });
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                db.query(
                    "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)",
                    [
                        full_name,
                        email,
                        hashedPassword,
                        role || "customer"
                    ],
                    (err, result) => {
                        if (err) {
                            return res.status(500).json(err);
                        }

                        res.status(201).json({
                            message: "User registered successfully",
                            userId: result.insertId
                        });
                    }
                );
            }
        );
    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

// LOGIN USER
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {
            if (err) {
                return res.status(500).json(err);
            }

            if (results.length === 0) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const user = results[0];

            const validPassword = await bcrypt.compare(
                password,
                user.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    role: user.role
                },
                "restaurant_secret",
                {
                    expiresIn: "1d"
                }
            );

            res.status(200).json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    full_name: user.full_name,
                    email: user.email,
                    role: user.role
                }
            });
        }
    );
});

// TEST AUTH ROUTE
router.get("/test", (req, res) => {
    res.json({
        message: "Authentication routes are working"
    });
});

// PROTECTED PROFILE ROUTE
router.get(
    "/profile",
    verifyToken,
    (req, res) => {
        res.json({
            message: "Protected route working",
            user: req.user
        });
    }
);

module.exports = router;