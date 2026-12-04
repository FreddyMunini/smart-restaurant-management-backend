const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET all orders
router.get("/", (req, res) => {
    db.query("SELECT * FROM orders", (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});

// CREATE order
router.post("/", (req, res) => {
    const { user_id, status, total } = req.body;

    // Validation
    if (!user_id) {
        return res.status(400).json({
            message: "User ID is required"
        });
    }

    if (total < 0) {
        return res.status(400).json({
            message: "Order total cannot be negative"
        });
    }

    db.query(
        "INSERT INTO orders (user_id, status, total) VALUES (?, ?, ?)",
        [user_id, status || "Pending", total || 0],
        (err, result) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "Order created successfully",
                id: result.insertId
            });
        }
    );
});

// UPDATE order
router.put("/:id", (req, res) => {
    const { status, total } = req.body;

    if (total < 0) {
        return res.status(400).json({
            message: "Order total cannot be negative"
        });
    }

    db.query(
        "UPDATE orders SET status = ?, total = ? WHERE id = ?",
        [status, total, req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Order updated successfully"
            });
        }
    );
});

// DELETE order
router.delete("/:id", (req, res) => {
    db.query(
        "DELETE FROM orders WHERE id = ?",
        [req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Order deleted successfully"
            });
        }
    );
});

module.exports = router;