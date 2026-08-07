const express = require('express');
const router = express.Router();
const { passengerTable } = require("../../../Models/Passenger");
const authentication = require("../../ApiAuthentication/verifyToken.js");
const { adminAccess, crewAccess, passengerAccess } = require("../../ApiAuthorization/authorization.js");

// GET route to retrieve a passenger's balance by their Firebase ID
router.get('/', authentication, passengerAccess, async (req, res) => {
    const firebaseId = req.user.uid;

    console.log("Firebase ID:", firebaseId);

    try {
        const passenger = await passengerTable.findOne({ firebase_id: firebaseId });
        if (!passenger) {
            return res.status(404).json({ message: "Passenger not found" });
        }

        res.json({ balance: passenger.budget });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET route to retrieve a specific passenger by their Firebase ID
router.get('/:firebase_id', authentication, adminAccess, async (req, res) => {
    const { firebase_id } = req.params;

    console.log("Passenger Firebase ID parameter received:", firebase_id);
    
    try {
        const sanitizedFirebaseId = firebase_id.replace(/[{}]/g, '');
        console.log("Sanitized Firebase ID:", sanitizedFirebaseId);
        
        const passenger = await passengerTable.findOne({ firebase_id: sanitizedFirebaseId });
        console.log("Passenger found:", passenger);
        if (!passenger) {
            return res.status(404).json({ message: "Passenger not found" });
        }

        const { name, passenger_id, budget } = passenger;
        res.json({ message: `${passenger_id} Balance: ${budget}` });
    } catch (err) {
        console.log("Error querying database:", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
