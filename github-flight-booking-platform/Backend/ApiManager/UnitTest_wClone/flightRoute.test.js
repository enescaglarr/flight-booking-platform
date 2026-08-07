const mongoose = require('mongoose');
const supertest = require('supertest');
const createServer = require('./testServer.js');
const { authenticate } = require('./JWTtoken.js');
const dotenv = require('dotenv');
dotenv.config({ path: '../../.env' });
const { flightTable } = require('../../Models/Flight.js');

const generateAuthTokenForUser = (mail, password) => {
    return new Promise(async (resolve, reject) => {
        try {
            const token = await authenticate('signInWithPassword', mail, password);
            resolve(token);
        } catch (error) {
            console.error('Error generating auth token:', error.response ? error.response.data : error.message);
            reject(error);
        }
    });
};

jest.setTimeout(100000000); // Timeout in milliseconds

let app = null;
let mysqlConnection = null;
let mongoConnection = null;
let passengerJwt = null;
let adminJwt = null;
let crewJwt = null;
let pilotJwt = null;

beforeAll(async () => {
    app = await createServer(); // Initialize the app
    mysqlConnection = app.locals.mysqlConnection; // Capture the MySQL connection for cleanup
    mongoConnection = app.locals.mongoConnection; // Capture the MongoDB connection for cleanup

    // Function to generate auth token
    try {
        passengerJwt = await generateAuthTokenForUser(process.env.passenger_Name, process.env.passenger_Password);
        adminJwt = await generateAuthTokenForUser(process.env.admin_Name, process.env.admin_Password);
        crewJwt = await generateAuthTokenForUser(process.env.crew_Name, process.env.crew_Password);
        pilotJwt = await generateAuthTokenForUser(process.env.pilot_Name, process.env.pilot_Password);

        if (passengerJwt) console.log("passengerJwt generated");
        if (adminJwt) console.log("adminJwt generated");
        if (crewJwt) console.log("crewJwt generated");
        if (pilotJwt) console.log("pilotJwt generated");
    } catch (error) {
        console.error('Error in beforeAll setup:', error.message);
    }
});

afterAll(async () => {
    // Close the Mongoose connection
    if (mongoConnection) {
        await mongoose.connection.close();
    }

    // Close the MySQL connection
    if (mysqlConnection) {
        mysqlConnection.end(err => {
            if (err) console.error('Error closing MySQL connection:', err);
        });
    }
});

describe("Flight Route API", () => {
    describe("Create Flight", () => {
        it("should create a flight successfully", async () => {
            const uniqueFlightNumber = `TEST123`;
            const flightDetails1 = {
                destination: "MAO",
                source: "OMS",
                date_time: "2024-12-30T04:30:00.743Z",
                vehicleType: 3,
                flightNumber: uniqueFlightNumber
            };
            const response1 = await supertest(app)
                .post('/flight/first')
                .send(flightDetails1);
            console.log("Create Flight First Response:", response1.body);
            expect(response1.status).toBe(200);

            const flightDetails2 = {
                flight_number: response1.body.flightID,
                source: flightDetails1.source,
                destination: flightDetails1.destination,
                date_time: flightDetails1.date_time,
                vehicleType: flightDetails1.vehicleType,
                pilots: [],
                crew: [],
                shared_flight_company_id: null,
                shared_flight_company_name: null,
                planeID: "SK5418"
            };

            const response2 = await supertest(app)
                .post('/flight/second')
                .send(flightDetails2);
            console.log("Create Flight Second Response:", response2.body);
            expect(response2.status).toBe(201);
        });

        it("should return 409 for duplicate flight numbers", async () => {
            const uniqueFlightNumber = `TEST123`;
            const flightDetails1 = {
                destination: "MAO",
                source: "OMS",
                date_time: "2024-12-30T04:30:00.743Z",
                vehicleType: 3,
                flightNumber: uniqueFlightNumber
            };
        });

        it("should return 400 for missing required fields", async () => {
            const incompleteFlightDetails = {
                flightNumber: `TEST123`
            };
            const response = await supertest(app)
                .post('/flight/first')
                .send(incompleteFlightDetails);
            console.log("Incomplete Flight Response:", response.body);
            expect(response.status).toBe(400);
        });
    });

    describe("Get Flights", () => {
        it("should return all flights", async () => {
            const response = await supertest(app)
                .get('/flight');
            console.log("Get All Flights Response:", response.body);
            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        it("should return a flight by flight number", async () => {
            const response = await supertest(app)
                .get('/flight/SU1552');
            console.log("Get Flight by Number Response:", response.body);
            expect(response.status).toBe(200);
            expect(response.body.flightNumber).toEqual("SU1552");
        });

        it("should return 404 if flight is not found", async () => {
            const response = await supertest(app)
                .get('/flight/nonexistentID');
            console.log("Get Nonexistent Flight Response:", response.body);
            expect(response.status).toBe(404);
        });
    });

    describe("Delete Flight", () => {
        it("should delete a flight successfully", async () => {
            const uniqueFlightNumber = `TEST123 `;
            const flightDetails1 = {
                destination: "MAO",
                source: "OMS",
                date_time: "2024-12-30T04:30:00.743Z",
                vehicleType: 3,
                flightNumber: uniqueFlightNumber
            };
            await supertest(app)
                .post('/flight/first')
                .send(flightDetails1);

            const flightDetails2 = {
                flight_number: uniqueFlightNumber,
                source: flightDetails1.source,
                destination: flightDetails1.destination,
                date_time: flightDetails1.date_time,
                vehicleType: flightDetails1.vehicleType,
                pilots: [],
                crew: [],
                shared_flight_company_id: null,
                shared_flight_company_name: null,
                planeID: "SK5418"
            };
            await supertest(app)
                .post('/flight/second')
                .send(flightDetails2);

            const response = await supertest(app)
                .delete(`/flight/TEST123`);
            console.log("Delete Flight Response:", response.body);
            expect(response.status).toBe(200);
            expect(response.body.message).toEqual(`Deleted Flight with Flight Number TEST123.`);
        });

        it("should return 404 when the flight does not exist", async () => {
            const response = await supertest(app)
                .delete('/flight/nonexistentID');
            expect(response.status).toBe(404);
        });
    });
});