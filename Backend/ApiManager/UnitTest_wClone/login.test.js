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

describe("Given the a valid autheroization token", () => {
    it("should return admin when the user is an admin", async () => {
        const response = await supertest(app).get('/login')
            .set('Authorization', `Bearer ${adminJwt}`)
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('ret_value', 'admin');
    });


    it("should return crew when the user is a crew member", async () => {
        const response = await supertest(app).get('/login') //     crewJwt
            .set('Authorization', `Bearer ${crewJwt}`)
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('ret_value', 'crew');
    });

    it("should return pilot when the user is a pilot", async () => {
        const response = await supertest(app).get('/login') //     crewJwt
            .set('Authorization', `Bearer ${pilotJwt}`)
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('ret_value', 'pilot');
    });

    

    it("should return passenger when the user is a passenger", async () => {
        const response = await supertest(app).get('/login') // passengerJwt
            .set('Authorization', `Bearer ${passengerJwt}`)
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('ret_value', 'passenger');
    });

    it("should return 404 when no person is found with the given Firebase ID", async () => {
        const invalidJwt = await generateAuthTokenForUser('emre@gmail.com', '123456');

        const response = await supertest(app).get('/login') // invalidJwt
            .set('Authorization', `Bearer ${invalidJwt}`)
        expect(response.status).toBe(404);
    });
});