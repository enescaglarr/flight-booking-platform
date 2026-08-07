const express = require('express');
const router = express.Router();
const authentication = require("../../ApiAuthentication/verifyToken.js");
const { adminAccess, crewAccess, passengerAccess } = require("../../ApiAuthorization/authorization.js");
const { passengerTable } = require("../../../Models/Passenger.js");
const { crewTable } = require("../../../Models/CabinCrew.js");
const { flightTable } = require("../../../Models/Flight.js");
const { pilotTable } = require("../../../Models/Pilot.js");
/////////////////////////////////////////////////////////////////////////////////////////////



router.get('/Upcoming', authentication, async (req, res) => {
    const firebaseId = req.user.uid;
    const date_time = req.query.date_time;
    try {
        let crew;
        let pilot;
        let passenger = await passengerTable.findOne({ firebase_id: firebaseId });
        if (!passenger) {
            (console.log("here"));
            crew = await crewTable.findOne({ firebase_id: firebaseId });
            if (!crew) {
                pilot = await pilotTable.findOne({ firebase_id: firebaseId });
                if (!passenger && !crew && !pilot) {
                    return res.status(404).json({ message: "Passenger or Crew or Pilot Member not found" });
                }
            }

        }
        let flights = []
        if (crew) {
            flights = crew.flights;
        }
        if (passenger) {
            flights = passenger.flights;
        }
        if (pilot) {
            flights = pilot.flights;
        }


        const test_date = new Date(date_time);
        let flightDetails = await Promise.all(flights.map(flightNumber =>
            flightTable.findOne({ flightNumber: flightNumber })
        ));
        items_to_send = []
        for (i in flightDetails) {
            let flight_date = new Date(flightDetails[i].date_time)
            //For each flight: flight id, date, departure time, arrival time, duration, source, destination
            if (flight_date > test_date) {
                const hours_dep = flight_date.getHours();
                const minutes_dep = flight_date.getMinutes();
                let f_duration = flightDetails[i].duration
                let hours = parseInt(f_duration)
                let minutes = parseInt((f_duration - hours) * 60)
                let arv = flight_date
                arv.setHours(arv.getHours() + hours)
                arv.setMinutes(arv.getMinutes() + minutes)
                hours_arv = arv.getHours()
                minutes_arv = arv.getMinutes()
                const timeString_dep = `${hours_dep}:${minutes_dep}`
                const timeString_arv = `${hours_arv}:${minutes_arv}`
                item = {
                    flightNumber: flightDetails[i].flightNumber,
                    destination: flightDetails[i].destination,
                    source: flightDetails[i].source,
                    date_time: flightDetails[i].date_time,
                    departure_time: timeString_dep,
                    duration: flightDetails[i].duration,
                    arrival_time: timeString_arv
                }
                items_to_send.push(item)
            }

        }

        // Filter out any undefined or null entries in case some flights weren't found
        flightDetails = flightDetails.filter(flight => flight != null);

        res.json({ flightdetails: items_to_send });
    } catch (err) {
        console.error("Error fetching passenger or flights:", err.message);
        res.status(500).json({ message: err.message });
    }
});

router.get('/Previous', authentication, async (req, res) => {
    const firebaseId = req.user.uid;
    const date_time = req.query.date_time;

    try {
        let crew;
        let pilot;
        let passenger = await passengerTable.findOne({ firebase_id: firebaseId });
        if (!passenger) {
            (console.log("here"));
            crew = await crewTable.findOne({ firebase_id: firebaseId });
            if (!crew) {
                pilot = await pilotTable.findOne({ firebase_id: firebaseId });
                if (!passenger && !crew && !pilot) {
                    return res.status(404).json({ message: "Passenger or Crew Member or Pilot not found" });
                }
            }


        }
        let flights = []
        if (crew) {
            flights = crew.flights;

        }
        if (passenger) {
            flights = passenger.flights;
        }

        if (pilot) {
            flights = pilot.flights;
        }


        const test_date = new Date(date_time);
        let flightDetails = await Promise.all(flights.map(flightNumber =>
            flightTable.findOne({ flightNumber: flightNumber })
        ));
        items_to_send = []
        for (i in flightDetails) {
            let flight_date = new Date(flightDetails[i].date_time)
            //For each flight: flight id, date, departure time, arrival time, duration, source, destination
            if (flight_date < test_date) {
                const hours_dep = flight_date.getHours();
                const minutes_dep = flight_date.getMinutes();
                let f_duration = flightDetails[i].duration
                let hours = parseInt(f_duration)
                let minutes = parseInt((f_duration - hours) * 60)
                let arv = flight_date
                arv.setHours(arv.getHours() + hours)
                arv.setMinutes(arv.getMinutes() + minutes)
                hours_arv = arv.getHours()
                minutes_arv = arv.getMinutes()
                const timeString_dep = `${hours_dep}:${minutes_dep}`
                const timeString_arv = `${hours_arv}:${minutes_arv}`
                item = {
                    flightNumber: flightDetails[i].flightNumber,
                    destination: flightDetails[i].destination,
                    source: flightDetails[i].source,
                    date_time: flightDetails[i].date_time,
                    departure_time: timeString_dep,
                    duration: flightDetails[i].duration,
                    arrival_time: timeString_arv
                }
                items_to_send.push(item)
            }

        }

        // Filter out any undefined or null entries in case some flights weren't found
        flightDetails = flightDetails.filter(flight => flight != null);

        res.json({ flightdetails: items_to_send });
    } catch (err) {
        console.error("Error fetching passenger or flights:", err.message);
        res.status(500).json({ message: err.message });
    }
});


module.exports = router
