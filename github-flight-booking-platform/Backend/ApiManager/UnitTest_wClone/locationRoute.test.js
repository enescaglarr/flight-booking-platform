const supertest = require('supertest');
const express = require('express');
const { locationTable } = require('../../Models/Location.js');
const locationRoute = require('../routes/classRoutes/locationRoute.js');
///////////////////////////////////////////////////////////////////////////////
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

jest.mock('../../Models/Location.js', () => ({
    locationTable: {
        find: jest.fn(),
    },
}));

app.use('/location', locationRoute);

describe('Location Route', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /location', () => {
        test('should respond with a 200 status code and get all locations', async () => {
            const locations = [{
                "_id": "6634c963ff844ffe9c692a13",
                "country_name": "Australia",
                "city_name": "Sydney",
                "airport_name": "Sydney Kingsford Smith Airport",
                "airport_code": "SYD",
                "latitude": -33.9461,
                "longitude": 151.1772,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a1a",
                "country_name": "Brazil",
                "city_name": "Brasília",
                "airport_name": "Brasília International Airport",
                "airport_code": "BSB",
                "latitude": -15.8686,
                "longitude": -47.9186,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a1f",
                "country_name": "Italy",
                "city_name": "Bologna",
                "airport_name": "Bologna Guglielmo Marconi Airport",
                "airport_code": "BLQ",
                "latitude": 44.535,
                "longitude": 11.2887,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a22",
                "country_name": "Germany",
                "city_name": "Düsseldorf",
                "airport_name": "Düsseldorf Airport",
                "airport_code": "DUS",
                "latitude": 51.2807,
                "longitude": 6.7662,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a29",
                "country_name": "France",
                "city_name": "Bordeaux",
                "airport_name": "Bordeaux–Mérignac Airport",
                "airport_code": "BOD",
                "latitude": 44.8283,
                "longitude": -0.7158,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a2a",
                "country_name": "UK",
                "city_name": "Birmingham",
                "airport_name": "Birmingham Airport",
                "airport_code": "BHX",
                "latitude": 52.4539,
                "longitude": -1.748,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a0f",
                "country_name": "Russia",
                "city_name": "Omsk",
                "airport_name": "Omsk Tsentralny Airport",
                "airport_code": "OMS",
                "latitude": 54.9669,
                "longitude": 73.3103,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a15",
                "country_name": "Brazil",
                "city_name": "Fortaleza",
                "airport_name": "Pinto Martins – Fortaleza International Airport",
                "airport_code": "FOR",
                "latitude": -3.7761,
                "longitude": -38.5321,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a16",
                "country_name": "USA",
                "city_name": "Chicago",
                "airport_name": "Midway International Airport",
                "airport_code": "MDW",
                "latitude": 41.7868,
                "longitude": -87.7522,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a17",
                "country_name": "Japan",
                "city_name": "Fukuoka",
                "airport_name": "Fukuoka Airport",
                "airport_code": "FUK",
                "latitude": 33.586,
                "longitude": 130.4506,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a1b",
                "country_name": "Australia",
                "city_name": "Melbourne",
                "airport_name": "Melbourne Airport",
                "airport_code": "MEL",
                "latitude": -37.669,
                "longitude": 144.841,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a1c",
                "country_name": "Germany",
                "city_name": "Hamburg",
                "airport_name": "Hamburg Airport",
                "airport_code": "HAM",
                "latitude": 53.6304,
                "longitude": 9.9882,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a1d",
                "country_name": "USA",
                "city_name": "Boston",
                "airport_name": "Logan International Airport",
                "airport_code": "BOS",
                "latitude": 42.3656,
                "longitude": -71.0096,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a23",
                "country_name": "Argentina",
                "city_name": "Salta",
                "airport_name": "Martín Miguel de Güemes International Airport",
                "airport_code": "SLA",
                "latitude": -24.8558,
                "longitude": -65.4869,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a24",
                "country_name": "Canada",
                "city_name": "Ottawa",
                "airport_name": "Ottawa Macdonald-Cartier International Airport",
                "airport_code": "YOW",
                "latitude": 45.3226,
                "longitude": -75.6717,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a27",
                "country_name": "Mexico",
                "city_name": "Guadalajara",
                "airport_name": "Guadalajara International Airport",
                "airport_code": "GDL",
                "latitude": 20.5219,
                "longitude": -103.3108,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a2b",
                "country_name": "Argentina",
                "city_name": "San Miguel de Tucumán",
                "airport_name": "Teniente General Benjamín Matienzo International Airport",
                "airport_code": "TUC",
                "latitude": -26.8415,
                "longitude": -65.1059,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a0e",
                "country_name": "Brazil",
                "city_name": "Manaus",
                "airport_name": "Manaus/Eduardo Gomes International Airport",
                "airport_code": "MAO",
                "latitude": -3.0308,
                "longitude": -60.0497,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a12",
                "country_name": "USA",
                "city_name": "Miami",
                "airport_name": "Miami International Airport",
                "airport_code": "MIA",
                "latitude": 25.7959,
                "longitude": -80.287,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a14",
                "country_name": "Turkey",
                "city_name": "Konya",
                "airport_name": "Konya Airport",
                "airport_code": "KYA",
                "latitude": 37.9792,
                "longitude": 32.5622,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a18",
                "country_name": "South Korea",
                "city_name": "Incheon",
                "airport_name": "Incheon International Airport",
                "airport_code": "ICN",
                "latitude": 37.4692,
                "longitude": 126.4505,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a1e",
                "country_name": "France",
                "city_name": "Montpellier",
                "airport_name": "Montpellier–Méditerranée Airport",
                "airport_code": "MPL",
                "latitude": 43.5804,
                "longitude": 3.9579,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a10",
                "country_name": "USA",
                "city_name": "Seattle",
                "airport_name": "Boeing Field",
                "airport_code": "BFI",
                "latitude": 47.5294,
                "longitude": -122.302,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a11",
                "country_name": "Turkey",
                "city_name": "Bursa",
                "airport_name": "Yenişehir Airport",
                "airport_code": "YEI",
                "latitude": 40.2544,
                "longitude": 29.5647,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a19",
                "country_name": "South Africa",
                "city_name": "Port Elizabeth",
                "airport_name": "Port Elizabeth Airport",
                "airport_code": "PLZ",
                "latitude": -33.9849,
                "longitude": 25.6172,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a20",
                "country_name": "France",
                "city_name": "Strasbourg",
                "airport_name": "Strasbourg Airport",
                "airport_code": "SXB",
                "latitude": 48.5486,
                "longitude": 7.6277,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a21",
                "country_name": "China",
                "city_name": "Nanjing",
                "airport_name": "Nanjing Lukou International Airport",
                "airport_code": "NKG",
                "latitude": 31.742,
                "longitude": 118.8614,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a25",
                "country_name": "South Africa",
                "city_name": "East London",
                "airport_name": "East London Airport",
                "airport_code": "ELS",
                "latitude": -33.0363,
                "longitude": 27.8253,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a26",
                "country_name": "France",
                "city_name": "Lyon",
                "airport_name": "Lyon–Saint-Exupéry Airport",
                "airport_code": "LYS",
                "latitude": 45.7238,
                "longitude": 5.081,
                "__v": 0
            },
            {
                "_id": "6634c963ff844ffe9c692a28",
                "country_name": "South Korea",
                "city_name": "Busan",
                "airport_name": "Gimhae International Airport",
                "airport_code": "PUS",
                "latitude": 35.1794,
                "longitude": 128.9381,
                "__v": 0
            }];
            locationTable.find.mockResolvedValue(locations);

            const response = await supertest(app).get('/location');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(locations);
        });
    });
});

describe('GET /location', () => {
    // Test for successful response already provided

    test('should respond with a 500 status code when there is an internal error', async () => {
        // Mock the find method to throw an error
        locationTable.find.mockRejectedValue(new Error("Internal server error"));

        const response = await supertest(app).get('/location');
        expect(response.status).toBe(500);
        expect(response.body).toEqual({ message: "Internal server error" });
    });
});
