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
//////////////////////////////////////////////////////////////////////
/// create a pilot
describe("Create Pilot", () => {
    it("should create a pilot successfully", async () => {
        const pilotDetails = {
            "pilotID": "pilot10",
            "name": "pilot10",
            "age": 25,
            "gender": "F",
            "nationality": "TESTNATIONALITY",
            "sen_level": "J",
            "veh_rest": 2,
            "email": "pilot10@gmail.com",
            "knownLanguages": ["English", "German", "Spanish"],
            "flights": [],
            "max_range": 20000,

        };
        const { statusCode, body } = await supertest(app).post('/pilot').send(pilotDetails);
        expect(statusCode).toBe(201);
        expect(body.name).toEqual("pilot10");
    });

    it("should return 409 for duplicate pilot numbers", async () => {
        const pilotDetails = {
            "pilotID": "pilot10",
            "name": "pilot10",
            "age": 25,
            "gender": "F",
            "nationality": "TESTNATIONALITY",
            "sen_level": "J",
            "veh_rest": 2,
            "email": "pilot1@gmail.com",
            "knownLanguages": ["English", "German", "Spanish"],
            "flights": [],
            "max_range": 20000,
            "firebase_id": "Ig5Cp7Wcv5h0FbgO9JoVq3YtUph1"
        };
        const { statusCode, body } = await supertest(app).post('/pilot').send(pilotDetails);
        expect(statusCode).toBe(409);
        expect(body.message).toMatch("A Pilot with ID pilot10 already exists.");
    });
});

/////////////////
/// delete a pilot
describe("Delete Pilot", () => {
    it("should delete a pilot successfully", async () => {
        // Assuming pilotID 'pilot10' exists
        const { statusCode, body } = await supertest(app).delete('/pilot/PILOT5');
        expect(statusCode).toBe(200);
        expect(body.message).toEqual("Deleted Pilot with ID PILOT5.");
    });

    it("should return 404 when the pilot does not exist", async () => {
        const { statusCode, body } = await supertest(app).delete('/pilot/nonexistentID');
        expect(statusCode).toBe(404);
        expect(body.message).toMatch("No Pilot with ID nonexistentID can be found.");
    });

    /*it("should return 403 if the user is unauthorized to delete a pilot", async () => {
        // Assuming authorization token is required
        const { statusCode, body } = await supertest(app)
            .delete('/pilot/pilot10')
            .set('Authorization', `Bearer wrong_or_expired_token`);
        expect(statusCode).toBe(403);
        expect(body.message).toMatch("Unauthorized to delete pilot.");
    });*/
});
/// update a pilot 
describe("Update Pilot", () => {
    it("should update a pilot successfully", async () => {
        const pilotUpdates = {
            name: "Mert",
            age: 22, // Updating age
            nationality: "Bulgarian" // Adding a new language

        };
        const { statusCode, body } = await supertest(app)
            .patch('/pilot/PILOT4')
            .send(pilotUpdates);
        expect(statusCode).toBe(200);
    });


    it("should return 404 when the pilot does not exist", async () => {
        const pilotUpdates = {
            age: 40
        };
        const { statusCode, body } = await supertest(app)
            .patch('/pilot/nonexistentID')
            .send(pilotUpdates);
        expect(statusCode).toBe(404);
        expect(body.message).toMatch("No Pilot with ID nonexistentID can be found.");
    });

    /*it("should return 403 if the user is unauthorized to update a pilot", async () => {
        const pilotUpdates = {
            age: 35
        };
        const { statusCode, body } = await supertest(app)
            .patch('/pilot/pilot10')
            .set('Authorization', `Bearer wrong_or_expired_token`);
        expect(statusCode).toBe(403);
        expect(body.message).toMatch("Unauthorized to update pilot.");
    });*/
});
