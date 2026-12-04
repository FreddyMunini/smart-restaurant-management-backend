const express = require("express");
const router = express.Router();
const db = require("../config/db");

const {
    verifyToken,
    adminOnly
} = require("../middleware/authMiddleware");

// GET all users (Admin Only)
router.get(
    "/",
    verifyToken,
    adminOnly,
    (req, res) => {
        db.query(
            "SELECT id, full_name, email, role, created_at FROM users",
            (err, results) => {
                if (err) {
                    return res.status(500).json(err);
                }

                res.json(results);
            }
        );
    }
);

// GET single user
router.get("/:id", (req, res) => {
    db.query(
        "SELECT id, full_name, email, role, created_at FROM users WHERE id = ?",
        [req.params.id],
        (err, results) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json(results);
        }
    );
});

// CREATE user
router.post("/", (req, res) => {
    const { full_name, email, password, role } = req.body;

    const sql =
        "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)";

    db.query(
        sql,
        [full_name, email, password, role || "customer"],
        (err, result) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "User created successfully",
                id: result.insertId
            });
        }
    );
});

// UPDATE user
router.put("/:id", (req, res) => {
    const { full_name, email, role } = req.body;

    db.query(
        "UPDATE users SET full_name = ?, email = ?, role = ? WHERE id = ?",
        [full_name, email, role, req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "User updated successfully"
            });
        }
    );
});

// DELETE user (Admin Only)
router.delete(
    "/:id",
    verifyToken,
    adminOnly,
    (req, res) => {
        db.query(
            "DELETE FROM users WHERE id = ?",
            [req.params.id],
            (err) => {
                if (err) {
                    return res.status(500).json(err);
                }

                res.json({
                    message: "User deleted successfully"
                });
            }
        );
    }
);

module.exports = router;