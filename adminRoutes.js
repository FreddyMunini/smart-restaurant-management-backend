const express = require("express");
const router = express.Router();
const db = require("../config/db");

const {
    verifyToken,
    adminOnly
} = require("../middleware/authMiddleware");

// Dashboard Summary
router.get(
    "/dashboard",
    verifyToken,
    adminOnly,
    (req, res) => {

        db.query("SELECT COUNT(*) AS totalUsers FROM users", (err1, users) => {
            if (err1) {
                return res.status(500).json(err1);
            }

            db.query("SELECT COUNT(*) AS totalMenuItems FROM menu_items", (err2, menu) => {
                if (err2) {
                    return res.status(500).json(err2);
                }

                db.query("SELECT COUNT(*) AS totalOrders FROM orders", (err3, orders) => {
                    if (err3) {
                        return res.status(500).json(err3);
                    }

                    db.query("SELECT COUNT(*) AS totalReservations FROM reservations", (err4, reservations) => {
                        if (err4) {
                            return res.status(500).json(err4);
                        }

                        db.query("SELECT COUNT(*) AS totalEvents FROM events", (err5, events) => {
                            if (err5) {
                                return res.status(500).json(err5);
                            }

                            res.json({
                                totalUsers: users[0].totalUsers,
                                totalMenuItems: menu[0].totalMenuItems,
                                totalOrders: orders[0].totalOrders,
                                totalReservations: reservations[0].totalReservations,
                                totalEvents: events[0].totalEvents
                            });
                        });
                    });
                });
            });
        });
    }
);

module.exports = router;