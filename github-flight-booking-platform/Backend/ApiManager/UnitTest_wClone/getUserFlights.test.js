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
let pilotJwt = null;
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

describe("getUserFlights", () => {
  describe("given the user is logged in", () => {
    describe("given the user is passenger", () => {
      it("should return 200 and get the upcoming flights from that date", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Upcoming?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${passengerJwt}`)
        expect(statusCode).toBe(200);
        expect(body).toEqual({
          "flightdetails": [
            {
              "flightNumber": "SU5837",
              "destination": "ICN",
              "source": "YEI",
              "date_time": "2025-05-02 19:57:06",
              "departure_time": "19:57",
              "duration": 12.02,
              "arrival_time": "7:58"
            },
            {
              "flightNumber": "SU7326",
              "destination": "SLA",
              "source": "LYS",
              "date_time": "2025-04-05 16:40:15",
              "departure_time": "16:40",
              "duration": 12.75,
              "arrival_time": "5:25"
            }
          ]
        });
      });
      it("should return 200 and get the previous flights before that date", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Previous?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${passengerJwt}`)
        expect(statusCode).toBe(200);
        expect(body).toEqual({
          "flightdetails": [
            {
              "flightNumber": "SU7907",
              "destination": "PUS",
              "source": "OMS",
              "date_time": "2024-07-30 05:53:41",
              "departure_time": "5:53",
              "duration": 7.24,
              "arrival_time": "13:7"
            },
            {
              "flightNumber": "SU9641",
              "destination": "ICN",
              "source": "BOS",
              "date_time": "2024-10-24 13:08:35",
              "departure_time": "13:8",
              "duration": 13.25,
              "arrival_time": "2:23"
            },
            {
              "flightNumber": "SU9201",
              "destination": "ELS",
              "source": "OMS",
              "date_time": "2024-12-13 05:09:53",
              "departure_time": "5:9",
              "duration": 12.45,
              "arrival_time": "17:35"
            }
          ]
        });
      });

    });

    describe("given the user is crew", () => {
      it("should return 200 and get the upcoming flights from that date", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Upcoming?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${crewJwt}`)
        expect(statusCode).toBe(200);
        expect(body).toEqual({
          "flightdetails": [
            {
              "flightNumber": "SU7762",
              "destination": "BHX",
              "source": "FOR",
              "date_time": "2025-01-22 08:16:26",
              "departure_time": "8:16",
              "duration": 10.25,
              "arrival_time": "18:31"
            }
          ]
        });
      });
      it("should return 200 and get the previous flights before that date", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Previous?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${crewJwt}`)
        expect(statusCode).toBe(200);
        expect(body).toEqual({
          "flightdetails": [
            {
              "flightNumber": "SU1050",
              "destination": "FUK",
              "source": "BOD",
              "date_time": "2024-09-20 01:03:26",
              "departure_time": "1:3",
              "duration": 12.23,
              "arrival_time": "13:16"
            },
            {
              "flightNumber": "SU9166",
              "destination": "SXB",
              "source": "FOR",
              "date_time": "2024-09-29 22:12:44",
              "departure_time": "22:12",
              "duration": 11.19,
              "arrival_time": "9:23"
            },
            {
              "flightNumber": "SU4315",
              "destination": "BLQ",
              "source": "MAO",
              "date_time": "2024-06-10 09:00:28",
              "departure_time": "9:0",
              "duration": 13.46,
              "arrival_time": "22:27"
            }
          ]
        });
      });

    });
    describe("given the user is pilot", () => {
      it("should return 200 and get the upcoming flights from that date", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Upcoming?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${pilotJwt}`)
        expect(statusCode).toBe(200);
        expect(body).toEqual({
          "flightdetails": []
        });
      });
      it("should return 200 and get the previous flights before that date", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Previous?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${pilotJwt}`)
        expect(statusCode).toBe(200);
        expect(body).toEqual({
          "flightdetails": []
        });
      });

    });
    describe("given the user is admin", () => {
      it("should return 404 for Upcoming", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Upcoming?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${adminJwt}`)
        expect(statusCode).toBe(404);
      });
      it("should return 404 for Previous", async () => {
        const { statusCode, body } = await supertest(app).get(`/getUserFlights/Previous?date_time=2024-12-17%2014%3A00`)
          .set('Authorization', `Bearer ${adminJwt}`)
        expect(statusCode).toBe(404);
      });
    });

  });

  describe("given the user is not logged in", () => {
    it("should return 401 for Upcoming Flights", async () => {
      const { statusCode, body } = await supertest(app).get(`/getUserFlights/Upcoming?date_time=2024-12-17%2014%3A00`);
      expect(statusCode).toBe(401);
    });
    it("should return 401 for Previous Flights", async () => {
      const { statusCode, body } = await supertest(app).get(`/getUserFlights/Previous?date_time=2024-12-17%2014%3A00`);
      expect(statusCode).toBe(401);
    });
  });
});