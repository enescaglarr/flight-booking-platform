const mongoose = require('mongoose');
const supertest = require('supertest');
const createServer = require('./testServer.js');
const { authenticate } = require('./JWTtoken.js');
const dotenv = require('dotenv');
dotenv.config({ path: '../../.env' });

const generateAuthTokenForUser = (mail, password) => {
    return new Promise(async (resolve, reject) => {
        try {
            const token = await authenticate('signInWithPassword', mail, password);
            resolve(token);
        } catch (error) {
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

beforeAll(async () => {
    app = await createServer(); // Initialize the app
    mysqlConnection = app.locals.mysqlConnection; // Capture the MySQL connection for cleanup
    mongoConnection = app.locals.mongoConnection; // Capture the MongoDB connection for cleanup

    // Function to generate auth token
    passengerJwt = await generateAuthTokenForUser(process.env.passenger_Name, process.env.passenger_Password);
    adminJwt = await generateAuthTokenForUser(process.env.admin_Name, process.env.admin_Password);
    crewJwt = await generateAuthTokenForUser(process.env.crew_Name, process.env.crew_Password);

    if(passengerJwt){ console.log("passengerJwt generated"); }
    if(adminJwt){ console.log("adminJwt generated"); }
    if(crewJwt){ console.log("crewJwt generated"); }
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

describe("Book Flight Ticket", () => {
        describe("when user is logged in", () => {
            describe("when affiliated passenger does not exist", () => {
                it("should return 404", async () => {
                    const flightDetails = {
                        flightId: "SU6967",
                        totalPrice: 200,
                        seatInfo: "12A",
                        affPassExists: "1",
                        affiliatedPassengerId: "NON_EXISTENT_ID",
                        isBusiness: "0"
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(404);
                    expect(body.message).toMatch(/No such Affiliated Passenger/);
                });
            });

            describe("when flight does not exist", () => {
                it("should return 404", async () => {
                    const flightDetails = {
                        flightId: "NON_EXISTENT_FLIGHT",
                        totalPrice: 200,
                        seatInfo: "12A",
                        affPassExists: false,
                        affiliatedPassengerId: null,
                        isBusiness: false
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(404);
                    expect(body.message).toMatch(/No such flight/);
                });
            });

            describe("when seat info is invalid", () => {
                it("should return 400 for invalid seat format", async () => {
                    const flightDetails = {
                        flightId: "SU6967",
                        totalPrice: 200,
                        seatInfo: "12Z", // Invalid seat letter
                        affPassExists: false,
                        affiliatedPassengerId: null,
                        isBusiness: false
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(400);
                    expect(body.message).toMatch(/Invalid seat letter/);
                });

                it("should return 400 for invalid seat number", async () => {
                    const flightDetails = {
                        flightId: "SU6967",
                        totalPrice: 200,
                        seatInfo: "999A", // Invalid seat number
                        affPassExists: false,
                        affiliatedPassengerId: null,
                        isBusiness: false
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(400);
                    expect(body.message).toMatch(/Invalid seat number/);
                });
            });

            describe("when seat is already taken", () => {
                it("should return 406", async () => {
                    const flightDetails = {
                        flightId: "SU5837",
                        totalPrice: 200,
                        seatInfo: "1A", // Assume this seat is already booked
                        affPassExists: false,
                        affiliatedPassengerId: null,
                        isBusiness: false
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(406);
                    expect(body.message).toMatch(/Seat is not empty/);
                });
            });

            describe("when passenger already has a ticket for the flight", () => {
                it("should return 400", async () => {
                    const flightDetails = {
                        flightId: "SU5837", // Assume the passenger already booked this flight
                        totalPrice: 200,
                        seatInfo: "12A",
                        affPassExists: false,
                        affiliatedPassengerId: null,
                        isBusiness: false
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(400);
                    expect(body.message).toMatch(/Passenger already has a ticket for the flight/);
                });
            });

            describe("when passenger already has a ticket for the flight", () => {
                it("should return 400", async () => {
                    const flightDetails = {
                        flightId: "SU5837", // Assume the passenger already booked this flight
                        totalPrice: 100000,
                        seatInfo: "2A",
                        affPassExists: false,
                        affiliatedPassengerId: null,
                        isBusiness: false
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(400);
                    expect(body.message).toMatch(/Insufficient balance/);
                });
            });

            /*
            describe("when all inputs are valid", () => {
                it("should return 200 and book the flight", async () => {
                    const flightDetails = {
                        flightId: "FL123",
                        totalPrice: 200,
                        seatInfo: "12A",
                        affPassExists: false,
                        affiliatedPassengerId: null,
                        isBusiness: false
                    };
                    const { statusCode, body } = await supertest(app).post('/bookTicket')
                        .set('Authorization', `Bearer ${passengerJwt}`)
                        .send(flightDetails);
                    console.log("Response:", body);
                    expect(statusCode).toBe(200);
                    expect(body).toHaveProperty('flightInfo');
                    expect(body).toHaveProperty('userSeatNumber', "12A");
                });
            });
            */
        });
});
