const mongoose = require("mongoose");
const { crewTable } = require("../Models/CabinCrew");
const { pilotTable } = require("../Models/Pilot");
const { passengerTable } = require("../Models/Passenger");

class FlightClass {
    constructor(flightNumber, destination, source, duration, distance, date_time, plane_id, shared_flight_company_id, shared_flight_company_name, crew, pilots) {
        this.flightNumber = flightNumber;
        this.destination = destination;
        this.source = source;
        this.duration = duration;
        this.distance = distance;
        this.date_time = date_time;
        this.plane_id = plane_id;
        this.shared_flight_company_id = shared_flight_company_id;
        this.shared_flight_company_name = shared_flight_company_name;
        this.crew = crew;
        this.pilots = pilots

    }
}

const flightSchema = new mongoose.Schema({
    flightNumber: String,
    destination: String,
    source: String,
    duration: Number,
    distance: Number,
    date_time: String,
    plane_id: String,
    shared_flight_company_id: String,
    shared_flight_company_name: String,
    crew: [String],
    pilots: [String],
    seats: [[String]]
}, {
    versionKey: false
});

const flightTable = mongoose.model('Flights', flightSchema);

async function insertFlight(flightInstance) {
    flightTable.create({
        flightNumber: flightInstance.flightNumber,
        destination: flightInstance.destination,
        source: flightInstance.source,
        duration: flightInstance.duration,
        distance: flightInstance.distance,
        date_time: flightInstance.date_time,
        plane_id: flightInstance.plane_id,
        shared_flight_company_id: flightInstance.shared_flight_company_id,
        shared_flight_company_name: flightInstance.shared_flight_company_name,
        crew: flightInstance.crew,
        pilots: flightInstance.pilots,
        seats : []
    });
}

async function assignToFlight(flight_id, crewArr, pilotsArr) {
    try {


        const flight = await flightTable.findOne({ flightNumber: flight_id });
        if (!flight) {
            throw new Error('Flight not found');
        }
       

        // Assign crew and pilots to flight
        await flightTable.updateOne(
            { flightNumber: flight_id },
            {
                $set: {
                    crew: crewArr,
                    pilots: pilotsArr
                }
            }
        );
        for (const crew of crewArr) {
            await crewTable.updateOne(
                { crewID: crew },
                { $push: { flights: flight_id } }
            );
        }
        for (const pilot of pilotsArr) {
            await pilotTable.updateOne(
                { pilotID: pilot },
                { $push: { flights: flight_id } }
            );
        }

    } catch (error) {
        console.error('Error assigning crew and pilots to flight:', flight_id, error);
    }
}

async function assignSeats(flight_id, seats) {
    try {

        const flight = await flightTable.findOne({ flightNumber: flight_id });
        if (!flight) {
            throw new Error('Flight not found');
        }

        // Assign seats array to flight
        await flightTable.updateOne(
            { flightNumber: flight_id },
            {
                $set: {
                    seats: seats
                }
            }
        );

        //Add flight number to passenger's flight list
        for (const seat of seats) {

            await passengerTable.updateOne(
                { passenger_id: seat[0] },
                { $push: { flights: flight_id } }
            );

            if (seat[2] != null) {
                await passengerTable.updateOne(
                    { passenger_id: seat[2] },
                    { $push: { flights: flight_id } }
                );
            }
        }
        console.log('Assigned passengers to flight', flight_id, 'successfully.(MONGODB)');
    } catch (error) {
        console.error('Error assigning passangers to flight:', flight_id, error);
    }
}

module.exports = { FlightClass, flightTable, insertFlight, mongoose, assignToFlight, assignSeats };