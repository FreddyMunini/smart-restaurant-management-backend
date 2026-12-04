const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET all menu items
router.get("/", (req, res) => {
    db.query("SELECT * FROM menu_items", (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});

// GET single menu item
router.get("/:id", (req, res) => {
    db.query(
        "SELECT * FROM menu_items WHERE id = ?",
        [req.params.id],
        (err, results) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json(results);
        }
    );
});

// CREATE menu item
router.post("/", (req, res) => {
    const {
        name,
        category,
        description,
        ingredients,
        price,
        dietary_info
    } = req.body;

    // Validation
    if (!name || !price || price <= 0) {
        return res.status(400).json({
            message: "Valid menu name and price are required"
        });
    }

    const sql = `
        INSERT INTO menu_items
        (name, category, description, ingredients, price, dietary_info)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            name,
            category,
            description,
            ingredients,
            price,
            dietary_info
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "Menu item created successfully",
                id: result.insertId
            });
        }
    );
});

// UPDATE menu item
router.put("/:id", (req, res) => {
    const {
        name,
        category,
        description,
        ingredients,
        price,
        dietary_info
    } = req.body;

    if (!name || !price || price <= 0) {
        return res.status(400).json({
            message: "Valid menu name and price are required"
        });
    }

    db.query(
        `UPDATE menu_items
         SET name=?, category=?, description=?, ingredients=?, price=?, dietary_info=?
         WHERE id=?`,
        [
            name,
            category,
            description,
            ingredients,
            price,
            dietary_info,
            req.params.id
        ],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Menu item updated successfully"
            });
        }
    );
});

// DELETE menu item
router.delete("/:id", (req, res) => {
    db.query(
        "DELETE FROM menu_items WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Menu item deleted successfully"
            });
        }
    );
});

module.exports = router;