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
let crewJwt =null;

beforeAll(async () => {
    app = await createServer(); // Initialize the app
    mysqlConnection = app.locals.mysqlConnection; // Capture the MySQL connection for cleanup
    mongoConnection = app.locals.mongoConnection; // Capture the MongoDB connection for cleanup


    // Function to generate auth token
    passengerJwt = await generateAuthTokenForUser(process.env.passenger_Name, process.env.passenger_Password);
    adminJwt = await generateAuthTokenForUser(process.env.admin_Name, process.env.admin_Password);
    crewJwt = await generateAuthTokenForUser(process.env.crew_Name, process.env.crew_Password);

    if(passengerJwt){console.log("passengerJwt");}
    if(adminJwt){console.log("adminJwt");}
    if(crewJwt){console.log("crewJwt");}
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

describe("getFlightsFromToOn", () => {
    it("should return 200 and get all the flights between (source-destination) on given date_time", async () => {
        const { statusCode, body } = await supertest(app).get(`/getFlightsFromToOn/?source=HAM&destination=YEI&date_time=2024-08-13`);
        expect(statusCode).toBe(200);
        expect(body).toEqual({
            "flights": [
                {
                "_id": "6637c8ac33b4c02acbc02768",
                "flightNumber": "SU9706",
                "destination": "YEI",
                "source": "HAM",
                "duration": 3.44,
                "distance": 2089.21,
                "date_time": "2024-08-13 22:43:05",
                "plane_id": "SK5145",
                "shared_flight_company_id": null,
                "shared_flight_company_name": null,
                "crew": [
                    "C-29807",
                    "C-69017",
                    "C-54249",
                    "C-13087",
                    "C-64762",
                    "C-29630",
                    "C-85963",
                    "C-11334",
                    "C-88134",
                    "C-91821",
                    "C-45488",
                    "C-46052",
                    "C-55221",
                    "C-54357",
                    "C-46364",
                    "C-36999",
                    "C-46439",
                    "C-33901",
                    "C-68962",
                    "C-37677"
                ],
                "pilots": [
                    "P-75889",
                    "P-25670",
                    "P-67334",
                    "P-81209"
                ],
                "seats": [
                    [
                    "PASS2TES",
                    "45A",
                    "",
                    "false"
                    ],
                    [
                    "EXA185EN",
                    "1F",
                    "",
                    "false"
                    ]
                ]
                }
            ]
        });
    });
    it("should return 200 and return an empty array when there is flight between given airports but no flight found on that time", async () => {
        const { statusCode, body } = await supertest(app).get(`/getFlightsFromToOn/?source=HAM&destination=YEI&date_time=2025-08-13`); 
        expect(statusCode).toBe(200);
        expect(body).toEqual({"flights": []});
    });
    it("should return 200 and return an empty array when no flight found found between given airports", async () => {
        const { statusCode, body } = await supertest(app).get(`/getFlightsFromToOn/?source=BSB&destination=PLZ&date_time=2025-08-13`); 
        expect(statusCode).toBe(200);
        expect(body).toEqual({"flights": []});
    });
});