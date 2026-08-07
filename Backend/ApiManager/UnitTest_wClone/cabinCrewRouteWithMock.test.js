const supertest = require('supertest');
const express = require('express');
const { crewTable } = require('../../Models/CabinCrew');
const cabinCrewRoute = require('../routes/classRoutes/cabinCrewRoute');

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

jest.mock('../../Models/CabinCrew', () => ({
    crewTable: {
        find: jest.fn(),
        findOne: jest.fn()
    },
}));

app.use('/cabinCrew', cabinCrewRoute);

describe('Cabin Crew Route', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /cabinCrew', () => {
        test('should respond with a 200 status code and get all cabin crews', async () => {
            const crew = [
                // Example array of cabin crew objects
                [{
                    "_id": "6634d26680d62e1bb4c6b017",
                    "crewID": "C-30720",
                    "name": "Lisette Herzog",
                    "age": 33,
                    "gender": "M",
                    "nationality": "Belgian",
                    "attendant_type": "J",
                    "veh_rest": 3,
                    "email": "lisette.herzog@sabanciuniv.edu",
                    "knownLanguages": [
                        "English",
                        "Belgian"
                    ],
                    "menu": null,
                    "flights": [],
                    "firebase_id": null
                },
                {
                    "_id": "6634d26680d62e1bb4c6b01a",
                    "crewID": "C-75495",
                    "name": "Chaya Renner",
                    "age": 48,
                    "gender": "M",
                    "nationality": "Slovak",
                    "attendant_type": "C",
                    "veh_rest": 3,
                    "email": "chaya.renner@sabanciuniv.edu",
                    "knownLanguages": [
                        "English",
                        "Slovak",
                        "Greek"
                    ],
                    "menu": [
                        "12",
                        "15",
                        "24",
                        "30"
                    ],
                    "flights": [],
                    "firebase_id": null
                }]
            ];
            crewTable.find.mockResolvedValue(crew);

            const response = await supertest(app).get('/CabinCrew');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(crew);
        });

        test('should respond with a 500 status code when there is an internal error', async () => {
            crewTable.find.mockRejectedValue(new Error("Internal server error"));

            const response = await supertest(app).get('/CabinCrew');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ message: "Internal server error" });
        });
    });

    describe('GET /CabinCrew/:crewId', () => {
        test('should respond with a 200 status code and the requested cabin crew', async () => {
            const crew = {
                "_id": "6634d26680d62e1bb4c6b017",
                "crewID": "C-30720",
                "name": "Lisette Herzog",
                "age": 33,
                "gender": "M",
                "nationality": "Belgian",
                "attendant_type": "J",
                "veh_rest": 3,
                "email": "lisette.herzog@sabanciuniv.edu",
                "knownLanguages": [
                    "English",
                    "Belgian"
                ],
                "menu": null,
                "flights": [],
                "firebase_id": null
            };

            crewTable.findOne.mockResolvedValue(crew);

            const response = await supertest(app).get('/CabinCrew/C-30720');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(crew);
        });

        test('should respond with a 404 status code if the cabin crew is not found', async () => {
            crewTable.findOne.mockResolvedValue(null);

            const response = await supertest(app).get('/CabinCrew/404');
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ message: 'No crew attendant with ID 404 can be found.' });
        });

        test('should handle internal server errors', async () => {
            crewTable.findOne.mockRejectedValue(new Error('Internal server error'));

            const response = await supertest(app).get('/CabinCrew/500');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ message: 'Internal server error' });
        });
    });
});
////////////////////////////////
