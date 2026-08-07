const mongoose = require('mongoose');
const supertest = require('supertest');
const createServer = require('./testServer.js');
const { authenticate } = require('./JWTtoken.js');
const dotenv = require('dotenv');
dotenv.config({ path: '../../.env' });
const { locationTable } = require('../../Models/Location.js');
//////////////////////////////////////////////////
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
    pilotJwt = await generateAuthTokenForUser(process.env.pilot_Name, process.env.pilot_Password);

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

///create a cabin crew
describe("Create CabinCrew", () => {
    it("should create a crew successfully", async () => {
        const crewDetails = {
            "crewID": "TestCrew3",
            "name": "TestCrew3",
            "age": 27,
            "gender": "M",
            "nationality": "TESTNATIONALITY",
            "attendant_type": "C",
            "veh_rest": 1,
            "email": "TestCrew@gmail.com",
            "knownLanguages": ["English", "Turkish"],
            "menu": [5, 6, 7, 8],
            "firebase_id": "firebaseidtest1",
            "flights": ["SU1050", "SU7762", "SU9166", "SU4315"]

        };
        const { statusCode, body } = await supertest(app).post('/cabinCrew').send(crewDetails);
        expect(statusCode).toBe(201);
        expect(body.name).toEqual("TestCrew3");
    });

    it("should return 409 for duplicate crew numbers", async () => {
        const crewDetails = {
            "crewID": "TestCrew3",
            "name": "TestCrew3",
            "age": 27,
            "gender": "M",
            "nationality": "TESTNATIONALITY",
            "attendant_type": "C",
            "veh_rest": 1,
            "email": "TestCrew@gmail.com",
            "knownLanguages": ["English", "Turkish"],
            "menu": [5, 6, 7, 8],
            "firebase_id": "firebaseidtest1",
            "flights": ["SU1050", "SU7762", "SU9166", "SU4315"]
        };
        const { statusCode, body } = await supertest(app).post('/cabinCrew').send(crewDetails);
        expect(statusCode).toBe(409);
        expect(body.message).toMatch("A crew attendant with ID TestCrew3 already exists.");
    });
});
//update a cabin crew
describe("Update crew", () => {
    it("should update a crew successfully", async () => {
        const pilotUpdates = {
            name: "Efe",
            age: 22, // Updating age
            nationality: "Izmir" // Adding a new language

        };
        const { statusCode, body } = await supertest(app)
            .patch('/cabinCrew/TestCrew3')
            .send(pilotUpdates);
        expect(statusCode).toBe(200);
    });


    it("should return 404 when the pilot does not exist", async () => {
        const pilotUpdates = {
            age: 40
        };
        const { statusCode, body } = await supertest(app)
            .patch('/cabinCrew/nonexistentID')
            .send(pilotUpdates);
        expect(statusCode).toBe(404);
        expect(body.message).toMatch("No crew attendant with ID nonexistentID can be found.");
    });
});

///delete a cabin crew
describe("Delete Pilot", () => {
    it("should delete a crew successfully", async () => {
        // Assuming pilotID 'pilot10' exists
        const { statusCode, body } = await supertest(app).delete('/cabinCrew/TestCrew3');
        expect(statusCode).toBe(200);
        expect(body.message).toEqual("Deleted CabinCrew with ID TestCrew3.");
    });

    it("should return 404 when the crew does not exist", async () => {
        const { statusCode, body } = await supertest(app).delete('/cabinCrew/nonexistentID');
        expect(statusCode).toBe(404);
        expect(body.message).toMatch("No crew attendant with ID nonexistentID can be found.");
    });
});