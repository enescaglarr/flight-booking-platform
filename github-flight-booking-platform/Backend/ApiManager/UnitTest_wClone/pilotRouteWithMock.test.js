const supertest = require('supertest');
const express = require('express');
const { pilotTable } = require('../../Models/Pilot');
const pilotRoute = require('../routes/classRoutes/pilotRoute');

const app = express();
app.use(express.json());

const mockQuery = jest.fn();
const mockConnection = {
    query: mockQuery,
};

app.use((req, res, next) => {
    req.mysqlConnection = mockConnection;
    next();
});

jest.mock('../../Models/Pilot', () => ({
    pilotTable: {
        find: jest.fn(),
        findOne: jest.fn()
    },
}));

app.use('/pilot', pilotRoute);

describe('Pilot Route', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /pilot', () => {
        test('should respond with a 200 status code and get all pilots', async () => {
            const pilots = [
                // Example array of pilot objects
                [
                    {
                        "_id": "6634d0925558511fd14e1a08",
                        "pilotID": "P-89578",
                        "name": "Gardner Lubowitz",
                        "age": 48,
                        "gender": "F",
                        "nationality": "English",
                        "sen_level": "T",
                        "veh_rest": 2,
                        "maxRange": 10000,
                        "email": "gardner.lubowitz@sabanciuniv.edu",
                        "knownLanguages": [
                            "English",
                            "Finnish",
                            "Thai"
                        ],
                        "flights": [],
                        "firebase_id": null
                    },
                    {
                        "_id": "6634d0925558511fd14e1a0b",
                        "pilotID": "P-19855",
                        "name": "Josiane Oberbrunner",
                        "age": 32,
                        "gender": "F",
                        "nationality": "Portuguese",
                        "sen_level": "J",
                        "veh_rest": 2,
                        "maxRange": 15000,
                        "email": "josiane.oberbrunner@sabanciuniv.edu",
                        "knownLanguages": [
                            "English",
                            "Portuguese",
                            "Greek",
                            "Mandarin"
                        ],
                        "flights": [
                            "SU8704"
                        ],
                        "firebase_id": null
                    },
                    {
                        "_id": "6634d0925558511fd14e1a0c",
                        "pilotID": "P-11844",
                        "name": "Joelle Pfannerstill",
                        "age": 47,
                        "gender": "M",
                        "nationality": "Vietnamese",
                        "sen_level": "J",
                        "veh_rest": 1,
                        "maxRange": 19000,
                        "email": "joelle.pfannerstill@sabanciuniv.edu",
                        "knownLanguages": [
                            "English",
                            "Vietnamese",
                            "Italian",
                            "German"
                        ],
                        "flights": [
                            "SU3476"
                        ],
                        "firebase_id": null
                    }]
            ];
            pilotTable.find.mockResolvedValue(pilots);

            const response = await supertest(app).get('/pilot');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(pilots);
        });

        test('should respond with a 500 status code when there is an internal error', async () => {
            pilotTable.find.mockRejectedValue(new Error("Internal server error"));

            const response = await supertest(app).get('/pilot');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ message: "Internal server error" });
        });
    });

    describe('GET /pilot/:pilotid', () => {
        test('should respond with a 200 status code and the requested pilot', async () => {
            const pilot = {
                "_id": "6634d0925558511fd14e1a08",
                "pilotID": "P-89578",
                "name": "Gardner Lubowitz",
                "age": 48,
                "gender": "F",
                "nationality": "English",
                "sen_level": "T",
                "veh_rest": 2,
                "maxRange": 10000,
                "email": "gardner.lubowitz@sabanciuniv.edu",
                "knownLanguages": [
                    "English",
                    "Finnish",
                    "Thai"
                ],
                "flights": [],
                "firebase_id": null
            };

            pilotTable.findOne.mockResolvedValue(pilot);

            const response = await supertest(app).get('/pilot/P-89578');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(pilot);
        });

        test('should respond with a 404 status code if the pilot is not found', async () => {
            pilotTable.findOne.mockResolvedValue(null);

            const response = await supertest(app).get('/pilot/404');
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ message: 'No Pilot with ID 404 can be found.' });
        });

        test('should handle internal server errors', async () => {
            pilotTable.findOne.mockRejectedValue(new Error('Internal server error'));

            const response = await supertest(app).get('/pilot/500');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ message: 'Internal server error' });
        });
    });
});
////////////////////////////////

