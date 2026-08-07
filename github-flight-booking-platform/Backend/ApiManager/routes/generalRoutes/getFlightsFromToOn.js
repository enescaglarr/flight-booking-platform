const express = require('express');
const router = express.Router();
const authentication = require("../../ApiAuthentication/verifyToken.js");
const { adminAccess, crewAccess, passengerAccess } = require("../../ApiAuthorization/authorization.js");
const { passengerTable } = require("../../../Models/Passenger.js");
const { flightTable } = require("../../../Models/Flight.js");
const { planeTable } = require("../../../Models/Plane.js");

/*router.get('/', authentication, passengerAccess, async (req, res) => {
    const firebaseId = req.user.uid;
    console.log("Firebase ID:", firebaseId);
    const source = req.body.source
    const destination = req.body.destination
    const date = req.body.date_time

    try {
        const passenger = await flightTable.findOne({ firebase_id: firebaseId });
        if (!passenger) {
            return res.status(404).json({ message: "Passenger not found" });
        }
        let flights = passenger.flights
        console.log(flights)

        res.json({ flights: flights });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});*/
router.get('/', async (req, res) => {
    const source = req.query.source;
    const destination = req.query.destination;
    const date = req.query.date_time;
    try {
        const flights = await flightTable.find({
            destination: destination,
            source: source
        });
    
        requested_flights_1 = []
        for (f in flights) {
            if ((flights[f].date_time.split(" "))[0] == date) {
                requested_flights_1.push(flights[f])
            }
        }
        
        requested_flights_2 = []
        for (f in requested_flights_1) {
            const plane = await planeTable.findOne({
                plane_id: requested_flights_1[f].plane_id,

            });
            if (plane.passengerCapacity - requested_flights_1[f].seats.length != 0) {
                requested_flights_2.push(requested_flights_1[f])
            }
        }
        
        res.json({ flights: requested_flights_2 });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
