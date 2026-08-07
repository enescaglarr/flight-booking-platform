const supertest = require('supertest');
const express = require('express');
const flightRoute = require('../routes/classRoutes/flightRoute.js');
const { flightTable } = require('../../Models/Flight.js');
const { locationTable } = require('../../Models/Location.js');

// Create an Express application
const app = express();
app.use(express.json());

// Mock MySQL connection
const mockQuery = jest.fn();
const mockConnection = {
    query: mockQuery,
};

app.use((req, res, next) => {
    req.mysqlConnection = mockConnection;
    next();
});
app.use('/flight', flightRoute);

// Mock the flightTable 
jest.mock('../../Models/Flight.js', () => ({
    flightTable: {
        findOne: jest.fn(),
        find: jest.fn(),
        create: jest.fn(),
        deleteOne: jest.fn(),
    },
}));

// Mock the locationTable 
jest.mock('../../Models/Location.js', () => ({
    locationTable: {
        findOne: jest.fn(),
    },
}));

describe('Flight Route', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /flight', () => {
        test('should respond with a 200 status code and get all flights', async () => {
            const flights = [{ flightNumber: 'ABC123', destination: 'JFK', source: 'LAX' }];
            flightTable.find.mockResolvedValue(flights);

            const response = await supertest(app).get('/flight');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(flights);
        });
    });

    describe('GET /flight/:flightno', () => {
        test('should respond with a 200 status code and get a particular flight by ID', async () => {
            const flight = { flightNumber: 'ABC123', destination: 'JFK', source: 'LAX' };
            flightTable.findOne.mockResolvedValue(flight);

            const response = await supertest(app).get('/flight/ABC123');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(flight);
        });

        test('should respond with a 404 status code if flight is not found', async () => {
            flightTable.findOne.mockResolvedValue(null);

            const response = await supertest(app).get('/flight/XYZ789');
            expect(response.status).toBe(404);
            expect(response.body.message).toBe('No Flight with Flight Number XYZ789 can be found.');
        });
    });

    describe('POST /flight', () => {
        describe('given complete flight details', () => {
            test('should respond with a 201 status code and create a new flight', async () => {
                const src = { airport_code: 'LAX', latitude: 33.9416, longitude: -118.4085 };
                const destination = { airport_code: 'JFK', latitude: 40.6413, longitude: -73.7781 };
                locationTable.findOne.mockResolvedValueOnce(src).mockResolvedValueOnce(destination);

                const newFlight = {
                    flightNumber: 'ABC123',
                    source: 'LAX',
                    destination: 'JFK',
                    date_time: '2023-05-20T10:00:00Z',
                    minCapacity: 100,
                    shared_flight_company_id: 'SFC123',
                    shared_flight_company_name: 'Shared Flight Co.',
                    crew: [],
                    pilots: [],
                };

                const createdFlight = { ...newFlight, duration: 5, distance: 3983, plane_id: 'PLN123' };
                flightTable.findOne.mockResolvedValue(null); // Ensure no conflict
                flightTable.create.mockResolvedValue(createdFlight);

                // Mock MySQL query for plane availability and insert operation
                mockQuery.mockImplementation((query, values, callback) => {
                    if (query.includes('SELECT plane_id FROM Planes')) {
                        callback(null, [{ plane_id: 'PLN123' }]);
                    } else if (query.includes('INSERT INTO Flights')) {
                        callback(null, {}); // Simulate successful insert
                    } else {
                        callback(null, []);
                    }
                });

                const response = await supertest(app)
                    .post('/flight')
                    .send(newFlight);

                console.log(response.body); // Add logging to debug
                expect(response.status).toBe(201);
                expect(response.body).toEqual(createdFlight);
            });

            test('should respond with a 409 status code if flight already exists', async () => {
                const newFlight = {
                    flightNumber: 'ABC123',
                    source: 'LAX',
                    destination: 'JFK',
                    date_time: '2023-05-20T10:00:00Z',
                    minCapacity: 100,
                    shared_flight_company_id: 'SFC123',
                    shared_flight_company_name: 'Shared Flight Co.',
                    crew: [],
                    pilots: [],
                };

                flightTable.findOne.mockResolvedValue(newFlight); // Flight already exists

                const response = await supertest(app)
                    .post('/flight')
                    .send(newFlight);

                console.log(response.body); // Add logging to debug
                expect(response.status).toBe(409);
                expect(response.body.message).toBe(`A flight with flight number ${newFlight.flightNumber} already exists.`);
            });

            test('should respond with a 400 status code if required fields are missing', async () => {
                const newFlight = {
                    source: 'LAX',
                    destination: 'JFK',
                    date_time: '2023-05-20T10:00:00Z',
                    minCapacity: 100,
                };

                const response = await supertest(app)
                    .post('/flight')
                    .send(newFlight);

                console.log(response.body); // Add logging to debug
                expect(response.status).toBe(400);
                expect(response.body.message).toBe('Validation error: missing required fields.');
            });
        });
    });

    describe('DELETE /flight/:flightno', () => {
        test('should respond with a 200 status code and delete the flight', async () => {
            const flightNumber = 'ABC123';
            flightTable.findOne.mockResolvedValue({ flightNumber });
            flightTable.deleteOne.mockResolvedValue({ deletedCount: 1 });

            const response = await supertest(app).delete(`/flight/${flightNumber}`);

            
            // Mock MySQL delete operation
            mockQuery.mockImplementation((query, values, callback) => {
                if (query.includes(`DELETE FROM Flights WHERE flight_id LIKE '${flightNumber}%'`)) {
                    callback(null, {}); // Simulate successful delete
                } else {
                    callback(null, []);
                }
            });

            console.log(response.body); // Add logging to debug
            expect(response.status).toBe(200);
            expect(response.body.message).toBe(`Deleted Flight with ID ${flightNumber}.`);
        });

        test('should respond with a 404 status code if flight is not found', async () => {
            flightTable.findOne.mockResolvedValue(null);

            const response = await supertest(app).delete('/flight/XYZ789');
            expect(response.status).toBe(404);
            expect(response.body.message).toBe('No Flight with Flight Number XYZ789 can be found.');
        });

        test('should respond with a 500 status code if there is a server error', async () => {
            flightTable.findOne.mockRejectedValue(new Error('Database error'));

            const response = await supertest(app).delete('/flight/ABC123');
            expect(response.status).toBe(500);
            expect(response.body.message).toBe('Database error');
        });
    });
});
