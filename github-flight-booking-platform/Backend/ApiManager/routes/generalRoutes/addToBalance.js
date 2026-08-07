const express = require('express');
const router = express.Router();
const { passengerTable } = require("../../../Models/Passenger");
const authentication = require("../../ApiAuthentication/verifyToken.js");
const { adminAccess, crewAccess, passengerAccess } = require("../../ApiAuthorization/authorization.js");

// Add the amount of money desired to the user logged in
router.post('/', authentication, passengerAccess, async (req, res) => {
    const { amount } = req.body;
    const firebaseId = req.user.uid;

    console.log("Request Body:", req.body);
    console.log("Firebase UID:", firebaseId);
    console.log("Amount:", amount);

    if (amount === undefined) {
        return res.status(400).json({ message: "Amount is required" });
    }

    try {
        // Find the passenger in MongoDB using their Firebase ID
        const passenger = await passengerTable.findOne({ firebase_id: firebaseId });
        if (!passenger) {
            return res.status(404).json({ message: "Passenger not found for firebase_id: " + firebaseId });
        }

        const passengerId = passenger.passenger_id;

        // Update the balance in MongoDB
        const updatedPassenger = await passengerTable.findOneAndUpdate(
            { passenger_id: passengerId },
            { $inc: { budget: amount } },
            { new: true }
        );

        if (!updatedPassenger) {
            return res.status(404).json({ message: "Passenger not found after update: " + passengerId });
        }

        // Update the balance in MySQL
        const query = 'UPDATE Passengers SET budget = budget + ? WHERE passenger_id = ?';
        req.mysqlConnection.query(query, [amount, passengerId], (err, result) => {
            if (err) {
                console.error('MySQL error:', err);
                return res.status(500).json({ message: 'MySQL error' });
            }


            res.json({ message: `Balance: ${updatedPassenger.budget} `});

        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Deduct a specific amount of money from the balance of a passenger
router.post('/deductBalance', authentication, passengerAccess, async (req, res) => {
    const { amount } = req.body;
    const firebaseId = req.user.uid;

    console.log("Request Body:", req.body);
    console.log("Firebase UID:", firebaseId);
    console.log("Amount:", amount);

    if (!amount) {
        return res.status(400).json({ message: "Amount is required" });
    }

    try {
        // Find the passenger ID using the firebaseId
        const passenger = await passengerTable.findOne({ firebase_id: firebaseId });
        if (!passenger) {
            return res.status(404).json({ message: "Passenger not found for firebase_id: " + firebaseId });
        }

        const passengerId = passenger.passenger_id;

        console.log("Passenger found:", passenger);
        console.log("Passenger ID:", passengerId);

        // Update the balance in MongoDB
        const updatedPassenger = await passengerTable.findOneAndUpdate(
            { passenger_id: passengerId },
            { $inc: { budget: -amount } },
            { new: true }
        );

        if (!updatedPassenger) {
            return res.status(404).json({ message: "Passenger not found after update: " + passengerId });
        }

        // Update the balance in MySQL
        const query = 'UPDATE Passengers SET budget = budget - ? WHERE passenger_id = ?';
        req.mysqlConnection.query(query, [amount, passengerId], (err, result) => {
            if (err) {
                console.error('MySQL error:', err);
                return res.status(500).json({ message: 'MySQL error' });
            }


            res.json({ message: `Balance: ${updatedPassenger.budget} `});

        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

