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

describe("Add to Balance API", () => {
    describe("when user is logged in", () => {
        describe("if they can add the amount in MySQL and MongoDB", () => {
            it("should return 200 and update the balance", async () => {
                const { statusCode, body } = await supertest(app).post('/addToBalance')
                    .set('Authorization', `Bearer ${passengerJwt}`)
                    .send({ amount: 100 });
                console.log("Response:", body);
                expect(statusCode).toBe(200);
                expect(body.message).toMatch(/Balance: \d+/);
            });
        });

        describe("if they are authorized or not", () => {
            it("should return 401 if not authorized", async () => {
                const { statusCode, body } = await supertest(app).post('/addToBalance')
                    .send({ amount: 100 });
                console.log("Response:", body);
                expect(statusCode).toBe(401);
                expect(body.msg).toMatch(/No token, authorization denied/);
            });
        });

        describe("if they deduct money", () => {
            it("should return 200 and deduct the amount", async () => {
                const { statusCode, body } = await supertest(app).post('/addToBalance/deductBalance')
                    .set('Authorization', `Bearer ${passengerJwt}`)
                    .send({ amount: 50 });
                console.log("Response:", body);
                expect(statusCode).toBe(200);
                expect(body.message).toMatch(/Balance: \d+/);

            });
        });
    });
});