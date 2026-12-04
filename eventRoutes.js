const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET all events
router.get("/", (req, res) => {
    db.query("SELECT * FROM events", (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});

// CREATE event
router.post("/", (req, res) => {
    const {
        user_id,
        event_name,
        event_date,
        event_time,
        guests,
        requirements
    } = req.body;

    // Validation
    if (!event_name || !event_date || !guests) {
        return res.status(400).json({
            message: "Required event information is missing"
        });
    }

    if (guests < 1) {
        return res.status(400).json({
            message: "Guests must be at least 1"
        });
    }

    db.query(
        `INSERT INTO events
        (user_id, event_name, event_date, event_time, guests, requirements)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            user_id,
            event_name,
            event_date,
            event_time,
            guests,
            requirements
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "Event created successfully",
                id: result.insertId
            });
        }
    );
});

// UPDATE event
router.put("/:id", (req, res) => {
    const {
        event_name,
        guests,
        requirements
    } = req.body;

    if (guests && guests < 1) {
        return res.status(400).json({
            message: "Guests must be at least 1"
        });
    }

    db.query(
        "UPDATE events SET event_name=?, guests=?, requirements=? WHERE id=?",
        [
            event_name,
            guests,
            requirements,
            req.params.id
        ],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Event updated successfully"
            });
        }
    );
});

// DELETE event
router.delete("/:id", (req, res) => {
    db.query(
        "DELETE FROM events WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Event deleted successfully"
            });
        }
    );
});

module.exports = router;