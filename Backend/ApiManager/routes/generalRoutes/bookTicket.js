const express = require('express');
const router = express.Router();

const { passengerTable } = require("../../../Models/Passenger.js"); 
const { flightTable } = require("../../../Models/Flight.js"); 
const { planeTable } = require("../../../Models/Plane.js"); 

const authentication = require("../../ApiAuthentication/verifyToken.js");
const { adminAccess, crewAccess, passengerAccess } = require("../../ApiAuthorization/authorization.js");

const validSeatLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

// Pricing: a real airline charges by route distance, cabin class, and add-ons.
// Computed server-side so a client can't just send an arbitrary totalPrice.
const RATE_PER_KM = 0.35; // TL per km, economy base fare
const BUSINESS_MULTIPLIER = 2.2;
const BAGGAGE_FEE_PER_BAG = 150; // TL, each extra bag beyond the free allowance
const MAX_EXTRA_BAGGAGE = 3; // matches real airlines' online checked-bag caps (e.g. American Airlines)
const WINDOW_AISLE_ROWS = { A: 'window', F: 'window', C: 'aisle', D: 'aisle', B: 'middle', E: 'middle' };
const SEAT_TYPE_FEES = { window: 150, aisle: 100, middle: 50 };
const EXIT_ROWS = [1, 6]; // front row of business (1) and front row of economy (6): extra legroom
const EXIT_ROW_FEE = 150;

function calculateTotalPrice({ distance, isBusiness, seatNumber, seatLetter, extraBaggageCount }) {
    const baseFare = distance * RATE_PER_KM * (isBusiness ? BUSINESS_MULTIPLIER : 1);
    const baggageFee = extraBaggageCount * BAGGAGE_FEE_PER_BAG;

    let seatFee = 0;
    if (seatLetter) {
        seatFee += SEAT_TYPE_FEES[WINDOW_AISLE_ROWS[seatLetter]] || 0;
        if (EXIT_ROWS.includes(seatNumber)) {
            seatFee += EXIT_ROW_FEE;
        }
    }

    return Math.round(baseFare + baggageFee + seatFee);
}

// API endpoint for booking a flight ticket
// Affiliated Passenger exits as the child
router.post('/', authentication, passengerAccess, async (req, res) => {
    const firebaseId = req.user.uid;
    try {
        const {
            flightId = null,
            seatInfo = null,
            affPassExists = null,
            affiliatedPassengerId = null,
            isBusiness = null,
            extraBaggage = 0
        } = req.body;
        const extraBaggageCount = Math.min(MAX_EXTRA_BAGGAGE, Math.max(0, parseInt(extraBaggage) || 0));

        const firebaseId = req.user.uid;

        // Find the logged-in passenger using the Firebase ID
        const passenger = await passengerTable.findOne({ firebase_id: firebaseId });
        if (!passenger) {
            return res.status(404).json({ message: "Passenger not found for firebase_id: " + firebaseId });
        }

        // Find the affiliated passenger
        const affiliatedPassenger = await passengerTable.findOne({ passenger_id: affiliatedPassengerId });
        if (affPassExists && !affiliatedPassenger) {
            return res.status(404).json({ message: "No such Affiliated Passenger: " + affiliatedPassengerId });
        
        }

        // Check if the passenger is the parent of the aff. passenger if there is one
        if(affPassExists && !(affiliatedPassenger.parent1 == passenger.passenger_id || affiliatedPassenger.parent2 == passenger.passenger_id)){
            return res.status(400).json({ message: "Affiliated Passenger is not the child of: " + passenger.passenger_id });
        }

        // Check if the flight exits
        const flight = await flightTable.findOne({ flightNumber: flightId });
        if (!flight) {
            return res.status(404).json({ message: "No such flight with: " + flightId });
        } 

        const thisFlight = flight;

        // Data Generation Error
        const plane = await planeTable.findOne({ plane_id: thisFlight.plane_id });
        if (!plane) {
            return res.status(404).json({ message: "Plane not found for flight: " +  thisFlight.plane_id});
        }

        const seatCapacity = plane.passengerCapacity;
        let seatNumber = null;
        let seatLetter = null;
        if(seatInfo){
            const seatInfoRegex = /^(\d+)([a-z])$/i; // Regex for "Nx" format where N is a number and x is a valid seat letter
            const match = seatInfo.match(seatInfoRegex);
            if (!match) {
                return res.status(400).json({ message: "Invalid seat format" });
            }
            seatNumber = parseInt(match[1]);
            seatLetter = match[2].toUpperCase();
            if (seatNumber <= 0 || seatNumber > seatCapacity / 6) {
                return res.status(400).json({ message: "Invalid seat number for the flight: " + seatNumber});
            }
            if (!validSeatLetters.includes(seatLetter)) {
                return res.status(400).json({ message: "Invalid seat letter: " + seatLetter });
            }
        }

        const totalPrice = calculateTotalPrice({
            distance: thisFlight.distance,
            isBusiness,
            seatNumber,
            seatLetter,
            extraBaggageCount
        });

        const bookedSeats = thisFlight.seats;
        if (seatCapacity - bookedSeats.length == 0) {
            return res.status(406).json({ message: "Flight capacity is full" });
        }

        if (passenger.budget < totalPrice) {
            return res.status(400).json({ message: "Insufficient balance, Price of Flight: " + totalPrice + ", Avaliable Budget: " + passenger.budget});
        }

        seatToBuy = seatInfo
        const boookedSeatInfos = bookedSeats.map(seatArray => seatArray[1]);

        // If there a desired seat
        if(seatInfo){
            if (boookedSeatInfos.includes(seatInfo)) {
                return res.status(406).json({ message: "Seat is not empty: " + seatInfo });
            }
        }
        // If no seat selection, give a random ticket according to the economy or business class
        else {
            // find empty seats
            const availableSeats = [];
            for (let i = 1; i <= seatCapacity / 6; i++) {
                for (const letter of validSeatLetters) {
                    const seatInfo = `${i}${letter}`;
                    if (!boookedSeatInfos.includes(seatInfo)) {
                        availableSeats.push(seatInfo);
                    }
                }
            }
            // find available seats
            const businessSeatPattern = /^[1-5][A-F]$/;
            const businessSeats = availableSeats.filter(seat => businessSeatPattern.test(seat));
            const economySeats = availableSeats.filter(seat => !businessSeats.includes(seat)); 
            // business flights
            if (isBusiness) {           
                if (businessSeats.length > 0) {
                    const randomSeatIndex = Math.floor(Math.random() * businessSeats.length);
                    seatToBuy = businessSeats[randomSeatIndex];
                } else {
                    return res.status(400).json({ message: "There is no available business class seat to book."});
                }
            } 
            // economy flights         
            else{                
                if (economySeats.length > 0) {
                    const randomSeatIndex = Math.floor(Math.random() * economySeats.length);
                    seatToBuy = economySeats[randomSeatIndex];
                }
                else {
                    return res.status(400).json({ message: "There is no available economic class seat to book."});
                }
            }
        }

        // Check if the passenger already has a flight with the given flight
        passengerFlights = passenger.flights;
        if(passengerFlights.includes(flightId)){
            return res.status(400).json({ message: "Passenger already has a ticket for the flight: " + flightId});
        }
        
        if(affPassExists){
            passengerFlights = affiliatedPassenger.flights;
            if(passengerFlights.includes(flightId)){
                return res.status(400).json({ message: "Affiliated passenger already has a ticket for the flight: " + flightId});
            }            
        }
        
        // If no error, buy ticket - update the database
        // isChildSittingWithParent is NOT NULL in MySQL; affPassExists is null/undefined
        // for the common case with no affiliated passenger, so it must be coerced.
        const isChildSittingWithParent = Boolean(affPassExists);
        let updatedFlight = null;
        if(affPassExists){
            // Update the flight in Mongo
            updatedFlight = await flightTable.findOneAndUpdate(
                { flightNumber: flightId },
                { $push: { seats: [affiliatedPassengerId, seatToBuy, passenger.passenger_id, isChildSittingWithParent] } },
                { new: true }
            );

            // Update the seats in MySQL
            const queryUpdateSeats = 'INSERT INTO Seats (flight_id, passenger_id, seat_number, parentPassenger, isChildSittingWithParent) VALUES (?, ?, ?, ?, ?)';
            await new Promise((resolve, reject) => {
                req.mysqlConnection.query(queryUpdateSeats, [flightId, affiliatedPassengerId, seatToBuy, passenger.passenger_id, isChildSittingWithParent], (err, result) => {
                    if (err) {
                        console.error('MySQL error:', err);
                        return reject(err);
                    }
                    resolve(result);
                });
            });
            console.log('Seats updated successfully');
        }
        else{
            // Update the flight in Mongo
            updatedFlight = await flightTable.findOneAndUpdate(
                { flightNumber: flightId },
                { $push: { seats: [passenger.passenger_id, seatToBuy, affiliatedPassengerId, isChildSittingWithParent] } },
                { new: true }
            );

            // Update the seats in MySQL
            const queryUpdateSeats = 'INSERT INTO Seats (flight_id, passenger_id, seat_number, parentPassenger, isChildSittingWithParent) VALUES (?, ?, ?, ?, ?)';
            await new Promise((resolve, reject) => {
                req.mysqlConnection.query(queryUpdateSeats, [flightId, passenger.passenger_id, seatToBuy, affiliatedPassengerId, isChildSittingWithParent], (err, result) => {
                    if (err) {
                        console.error('MySQL error:', err);
                        return reject(err);
                    }
                    resolve(result);
                });
            });
            console.log('Seats updated successfully');
        }
        
        // Update passenger in Mongo (deduct price from parent)
        const updatedPassenger = await passengerTable.findOneAndUpdate(
            { passenger_id: passenger.passenger_id },
            { 
                $inc: { budget: -totalPrice },
                $push: { flights: flightId }
            },
            { new: true }
        );     

        if(affPassExists){
            // also add the flight to the child
            await passengerTable.findOneAndUpdate(
                { passenger_id: affiliatedPassengerId },
                { 
                    $push: { flights: flightId }
                },
                { new: true }
            );
        }   

        // Update the balance in MySQL
        const queryUpdateBudget = 'UPDATE Passengers SET budget = budget - ? WHERE passenger_id = ?';
        await new Promise((resolve, reject) => {
            req.mysqlConnection.query(queryUpdateBudget, [totalPrice, passenger.passenger_id], (err, result) => {
                if (err) {
                    console.error('MySQL error:', err);
                    return reject(err);
                }
                resolve(result);
            });
        });

        console.log('Balance updated successfully');
           
        const { date_time, duration, distance, source, destination } = updatedFlight;
        res.json({
            flightInfo: {
                date_time,
                duration,
                distance,
                source,
                destination
            },
            userSeatNumber: seatToBuy,
            totalPrice
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});

module.exports = router;
