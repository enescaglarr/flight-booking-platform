const supertest = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const getUserBalanceRouter = require('../routes/generalRoutes/getUserBalance.js');
const { passengerTable } = require('../../Models/Passenger.js');
const verifyToken = require('../ApiAuthentication/verifyToken');
const { adminAccess, crewAccess, passengerAccess } = require('../ApiAuthorization/authorization');

// Mock the database operations
jest.mock('../../Models/Passenger.js');
jest.mock('../ApiAuthentication/verifyToken.js', () => jest.fn());
jest.mock('../ApiAuthorization/authorization.js', () => ({
    adminAccess: jest.fn(),
    crewAccess: jest.fn(),
    passengerAccess: jest.fn()
}));

// Create an instance of the app
const app = express();
app.use(express.json());
app.use('/', getUserBalanceRouter);

// Function to generate a mock auth token
const generateAuthToken = (role = 'passenger') => {
    const payload = { uid: 'mockFirebaseUID', role };
    return jwt.sign(payload, 'your-secret-key');
};

// Reset mocks and set up default behavior before each test
beforeEach(() => {
    passengerTable.findOne.mockReset();

    // Mock the verifyToken middleware to set req.user
    verifyToken.mockImplementation((req, res, next) => {
        req.user = { uid: 'mockFirebaseUID', role: req.headers['role'] || 'passenger' };
        console.log("verifyToken middleware: req.user", req.user);
        next();
    });

    // Mock role-based access control middleware
    adminAccess.mockImplementation((req, res, next) => {
        if (req.user.role === 'admin') {
            next();
        } else {
            res.status(401).json({ message: 'Unauthorized' });
        }
    });

    passengerAccess.mockImplementation((req, res, next) => {
        if (req.user.role === 'passenger' || req.user.role === 'admin') {
            next();
        } else {
            res.status(401).json({ message: 'Unauthorized' });
        }
    });

    crewAccess.mockImplementation((req, res, next) => {
        if (req.user.role === 'crew' || req.user.role === 'admin') {
            next();
        } else {
            res.status(401).json({ message: 'Unauthorized' });
        }
    });
});

describe('GET /', () => {
    it('should get balance for authenticated passenger', async () => {
        const token = generateAuthToken('passenger'); // Ensure token role is consistent
        const passenger = { passenger_id: 'PASS2TES', firebase_id: 'mockFirebaseUID', budget: 100 };

        // Mock database response
        passengerTable.findOne.mockResolvedValue(passenger);

        const response = await supertest(app)
            .get('/')
            .set('Authorization', `Bearer ${token}`)
            .set('role', 'passenger');

        console.log("Response body:", response.body); // Add this line to debug the response

        expect(response.status).toBe(200); // Check the status code
        expect(response.body).toEqual({ balance: 100 });
    });

    it('should return 404 if passenger not found', async () => {
        const token = generateAuthToken('passenger'); // Ensure token role is consistent

        // Mock database response to return null
        passengerTable.findOne.mockResolvedValue(null);

        const response = await supertest(app)
            .get('/')
            .set('Authorization', `Bearer ${token}`)
            .set('role', 'passenger');

        console.log("Response body:", response.body); // Add this line to debug the response

        expect(response.status).toBe(404); // Check the status code
        expect(response.body).toEqual({ message: "Passenger not found" });
    });


    it('should NOT get balance for authenticated crew', async () => {
        const token = generateAuthToken('crew'); // Ensure token role is consistent

        const response = await supertest(app)
            .get('/')
            .set('Authorization', `Bearer ${token}`)
            .set('role', 'crew');

        console.log("Response body:", response.body); // Add this line to debug the response

        expect(response.status).toBe(401); // Unauthorized
        expect(response.body).toEqual({ message: 'Unauthorized' });
    });

    
});
