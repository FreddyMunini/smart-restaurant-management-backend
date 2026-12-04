const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET all reservations
router.get("/", (req, res) => {
    db.query("SELECT * FROM reservations", (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});

// CREATE reservation
router.post("/", (req, res) => {
    const {
        user_id,
        reservation_date,
        reservation_time,
        guests,
        reservation_type
    } = req.body;

    // Validation
    if (
        !user_id ||
        !reservation_date ||
        !reservation_time ||
        !guests
    ) {
        return res.status(400).json({
            message: "All reservation fields are required"
        });
    }

    if (guests < 1) {
        return res.status(400).json({
            message: "Guests must be at least 1"
        });
    }

    // Double booking check
    db.query(
        `SELECT * FROM reservations
         WHERE reservation_date = ?
         AND reservation_time = ?`,
        [reservation_date, reservation_time],
        (err, results) => {
            if (err) {
                return res.status(500).json(err);
            }

            if (results.length > 0) {
                return res.status(400).json({
                    message: "Reservation slot already booked"
                });
            }

            db.query(
                `INSERT INTO reservations
                (user_id, reservation_date, reservation_time, guests, reservation_type)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    user_id,
                    reservation_date,
                    reservation_time,
                    guests,
                    reservation_type
                ],
                (err, result) => {
                    if (err) {
                        return res.status(500).json(err);
                    }

                    res.status(201).json({
                        message: "Reservation created",
                        id: result.insertId
                    });
                }
            );
        }
    );
});

// UPDATE reservation
router.put("/:id", (req, res) => {
    const { guests, reservation_type } = req.body;

    if (guests && guests < 1) {
        return res.status(400).json({
            message: "Guests must be at least 1"
        });
    }

    db.query(
        "UPDATE reservations SET guests=?, reservation_type=? WHERE id=?",
        [guests, reservation_type, req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Reservation updated"
            });
        }
    );
});

// DELETE reservation
router.delete("/:id", (req, res) => {
    db.query(
        "DELETE FROM reservations WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Reservation deleted"
            });
        }
    );
});

module.exports = router;