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
let crewJwt= null;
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

describe("planeView", () => {
    it("should return 200 and get the plane view of flight with given flight_id", async () => {
        const flight_id = "SU2455";
        const { statusCode, body } = await supertest(app).get(`/planeView/${flight_id}`) ;
        expect(statusCode).toBe(200);
        expect(body).toEqual([
            [
              "1A",
              "Wyatt Schmitt",
              null,
              null,
              0
            ],
            [
              "1B",
              "Jazmin Waelchi",
              null,
              null,
              0
            ],
            [
              "1C",
              "Axel Monahan",
              null,
              null,
              0
            ],
            [
              "1E",
              "Raymond Thompson",
              null,
              null,
              0
            ],
            [
              "1F",
              "Jany Pfeffer",
              null,
              null,
              0
            ],
            [
              "2B",
              "Aaliyah Hyatt",
              null,
              null,
              0
            ],
            [
              "2D",
              "Jalon Bayer",
              null,
              null,
              0
            ],
            [
              "2E",
              "Santino Kassulke",
              null,
              null,
              0
            ],
            [
              "3B",
              "Vicky Sanford",
              null,
              null,
              0
            ],
            [
              "3D",
              "Brianne Steuber",
              null,
              null,
              0
            ],
            [
              "3E",
              "Vida Kuvalis",
              null,
              null,
              0
            ],
            [
              "4B",
              "Cecilia Runte",
              null,
              null,
              0
            ],
            [
              "4C",
              "Clement Koch",
              null,
              null,
              0
            ],
            [
              "4D",
              "Larissa Lueilwitz",
              null,
              null,
              0
            ],
            [
              "4F",
              "Shaun Schowalter",
              null,
              null,
              0
            ],
            [
              "5B",
              "Darryl Kris",
              null,
              null,
              0
            ],
            [
              "5C",
              "Sydnie Volkman",
              null,
              null,
              0
            ],
            [
              "5D",
              "Hanna Conroy",
              null,
              null,
              0
            ],
            [
              "5F",
              "Leo Barton",
              null,
              null,
              0
            ],
            [
              "6A",
              "Russell Douglas",
              "Marlene Douglas",
              40,
              1
            ],
            [
              "6B",
              "Jovani Haag",
              null,
              null,
              0
            ],
            [
              "6C",
              "Deanna Jacobi",
              "Jakayla Jacobi",
              33,
              1
            ],
            [
              "6D",
              "Kennedy Dickens",
              null,
              null,
              0
            ],
            [
              "6E",
              "Ella Leannon",
              "Ike Leannon",
              71,
              1
            ],
            [
              "6F",
              "Franz Flatley",
              null,
              null,
              0
            ],
            [
              "7A",
              "Leone Stroman",
              "Aileen Stroman",
              71,
              1
            ],
            [
              "7B",
              "Rosetta Ziemann",
              null,
              null,
              0
            ],
            [
              "7C",
              "Elda Dare",
              "Kirk Dare",
              45,
              1
            ],
            [
              "7D",
              "Raina Schowalter",
              null,
              null,
              0
            ],
            [
              "7E",
              "Reymundo Kirlin",
              "Verda Kirlin",
              31,
              1
            ],
            [
              "7F",
              "Rozella Luettgen",
              null,
              null,
              0
            ],
            [
              "8A",
              "Rhoda Mayert",
              "Aida Mayert",
              27,
              1
            ],
            [
              "8B",
              "Harry Vandervort",
              null,
              null,
              0
            ],
            [
              "8C",
              "Devyn Schmitt",
              "Eric Schmitt",
              55,
              1
            ],
            [
              "8D",
              "Olin Kiehn",
              null,
              null,
              0
            ],
            [
              "8E",
              "Rashawn Labadie",
              "Luther Labadie",
              78,
              1
            ],
            [
              "8F",
              "Sydni Dickens",
              null,
              null,
              0
            ],
            [
              "9A",
              "Kara Cormier",
              "Richie Cormier",
              20,
              1
            ],
            [
              "9B",
              "Fredrick Wyman",
              null,
              null,
              0
            ],
            [
              "9C",
              "Neha Ebert",
              "Raegan Ebert",
              77,
              1
            ],
            [
              "9D",
              "Rylan Bruen",
              null,
              null,
              0
            ],
            [
              "9E",
              "Ernesto Ullrich",
              "Beth Ullrich",
              66,
              1
            ],
            [
              "9F",
              "Sylvia Hane",
              null,
              null,
              0
            ],
            [
              "10A",
              "Julia Nolan",
              "Verner Nolan",
              77,
              1
            ],
            [
              "10B",
              "Brendan Johnson",
              null,
              null,
              0
            ],
            [
              "10C",
              "Junior Klocko",
              "Eduardo Klocko",
              43,
              1
            ],
            [
              "10D",
              "Bart Adams",
              null,
              null,
              0
            ],
            [
              "10E",
              "Rylee McClure",
              "Trycia McClure",
              69,
              1
            ],
            [
              "10F",
              "Neva Franecki",
              null,
              null,
              0
            ],
            [
              "11B",
              "Sarina Weimann",
              null,
              null,
              0
            ],
            [
              "11C",
              "Otilia Hammes",
              null,
              null,
              0
            ],
            [
              "11D",
              "Ellen Swift",
              null,
              null,
              0
            ],
            [
              "11E",
              "Rocky Wilderman",
              null,
              null,
              0
            ],
            [
              "12C",
              "Javon Friesen",
              null,
              null,
              0
            ],
            [
              "12E",
              "Raymundo Leannon",
              null,
              null,
              0
            ],
            [
              "12F",
              "Treva Pacocha",
              null,
              null,
              0
            ],
            [
              "13A",
              "Carley Dickens",
              null,
              null,
              0
            ],
            [
              "13C",
              "Teresa Carroll",
              null,
              null,
              0
            ],
            [
              "13D",
              "Jakayla Greenholt",
              null,
              null,
              0
            ],
            [
              "14B",
              "Caleigh Braun",
              null,
              null,
              0
            ],
            [
              "14C",
              "Evert Powlowski",
              null,
              null,
              0
            ],
            [
              "14F",
              "Weldon Tremblay",
              null,
              null,
              0
            ],
            [
              "15A",
              "Ellis Haley",
              null,
              null,
              0
            ],
            [
              "15B",
              "Domenick Hammes",
              null,
              null,
              0
            ],
            [
              "15D",
              "Wellington Funk",
              null,
              null,
              0
            ],
            [
              "15E",
              "Kaycee Collins",
              null,
              null,
              0
            ],
            [
              "15F",
              "Paula Walter",
              null,
              null,
              0
            ],
            [
              "16A",
              "Litzy Cole",
              null,
              null,
              0
            ],
            [
              "16B",
              "Elwin Collins",
              null,
              null,
              0
            ],
            [
              "16C",
              "Gerhard Larson",
              null,
              null,
              0
            ],
            [
              "16E",
              "Lucius O Reilly",
              null,
              null,
              0
            ],
            [
              "16F",
              "Waino Glover",
              null,
              null,
              0
            ],
            [
              "17A",
              "Monserrat Kreiger",
              null,
              null,
              0
            ],
            [
              "17C",
              "Mossie Kiehn",
              null,
              null,
              0
            ],
            [
              "17D",
              "Kevon Koss",
              null,
              null,
              0
            ],
            [
              "17F",
              "Andreanne Boyle",
              null,
              null,
              0
            ],
            [
              "18B",
              "Regan Flatley",
              null,
              null,
              0
            ],
            [
              "18C",
              "Ebony Wolff",
              null,
              null,
              0
            ],
            [
              "18D",
              "Carmella Glover",
              null,
              null,
              0
            ],
            [
              "18E",
              "Meghan Raynor",
              null,
              null,
              0
            ],
            [
              "19B",
              "Hershel Strosin",
              null,
              null,
              0
            ],
            [
              "19D",
              "Mabel Crona",
              null,
              null,
              0
            ],
            [
              "19E",
              "Aubrey Littel",
              null,
              null,
              0
            ],
            [
              "20A",
              "Ocie Kreiger",
              null,
              null,
              0
            ],
            [
              "20B",
              "Pansy Sporer",
              null,
              null,
              0
            ],
            [
              "20D",
              "Kyleigh Upton",
              null,
              null,
              0
            ],
            [
              "20E",
              "Earnest Hyatt",
              null,
              null,
              0
            ],
            [
              "20F",
              "Jerry Mraz",
              null,
              null,
              0
            ],
            [
              "21B",
              "Karli Huels",
              null,
              null,
              0
            ],
            [
              "21D",
              "Reggie Powlowski",
              null,
              null,
              0
            ],
            [
              "21E",
              "Nia Koepp",
              null,
              null,
              0
            ],
            [
              "21F",
              "Yessenia Pfeffer",
              null,
              null,
              0
            ],
            [
              "22A",
              "Yadira Frami",
              null,
              null,
              0
            ],
            [
              "22B",
              "Levi Hintz",
              null,
              null,
              0
            ],
            [
              "22C",
              "Micheal Crooks",
              null,
              null,
              0
            ],
            [
              "22E",
              "Garth Rodriguez",
              null,
              null,
              0
            ],
            [
              "22F",
              "Melody Kris",
              null,
              null,
              0
            ],
            [
              "23A",
              "Anastasia Kohler",
              null,
              null,
              0
            ],
            [
              "23B",
              "Opal Huel",
              null,
              null,
              0
            ],
            [
              "23D",
              "Martin Gulgowski",
              null,
              null,
              0
            ],
            [
              "23F",
              "Ezekiel Satterfield",
              null,
              null,
              0
            ],
            [
              "24A",
              "Amparo Hansen",
              null,
              null,
              0
            ],
            [
              "24B",
              "Philip Medhurst",
              null,
              null,
              0
            ],
            [
              "24E",
              "Breana D Amore",
              null,
              null,
              0
            ],
            [
              "24F",
              "Ottilie Bayer",
              null,
              null,
              0
            ],
            [
              "25A",
              "Helen Stamm",
              null,
              null,
              0
            ],
            [
              "25B",
              "Jarred Terry",
              null,
              null,
              0
            ],
            [
              "25C",
              "Sophie Bartell",
              null,
              null,
              0
            ],
            [
              "25D",
              "Shanelle White",
              null,
              null,
              0
            ],
            [
              "25F",
              "Douglas Ryan",
              null,
              null,
              0
            ],
            [
              "26B",
              "Amparo Kiehn",
              null,
              null,
              0
            ],
            [
              "26C",
              "Rigoberto Gislason",
              null,
              null,
              0
            ],
            [
              "26E",
              "Aubrey Mitchell",
              null,
              null,
              0
            ],
            [
              "26F",
              "Mohammed Von",
              null,
              null,
              0
            ],
            [
              "27A",
              "Missouri Leuschke",
              null,
              null,
              0
            ],
            [
              "27C",
              "Isom Heller",
              null,
              null,
              0
            ],
            [
              "27D",
              "Laisha Boyle",
              null,
              null,
              0
            ],
            [
              "27E",
              "Deon Corkery",
              null,
              null,
              0
            ],
            [
              "27F",
              "Francesca Mohr",
              null,
              null,
              0
            ],
            [
              "28A",
              "Herta Weimann",
              null,
              null,
              0
            ],
            [
              "28C",
              "Bernadette Osinski",
              null,
              null,
              0
            ],
            [
              "28E",
              "Dayne Douglas",
              null,
              null,
              0
            ],
            [
              "28F",
              "Morgan Bartoletti",
              null,
              null,
              0
            ],
            [
              "29B",
              "Mohammad Lakin",
              null,
              null,
              0
            ],
            [
              "29D",
              "Deshawn Waters",
              null,
              null,
              0
            ],
            [
              "29E",
              "Cora Christiansen",
              null,
              null,
              0
            ],
            [
              "30A",
              "Sonny Shanahan",
              null,
              null,
              0
            ],
            [
              "30C",
              "Katrina Hahn",
              null,
              null,
              0
            ],
            [
              "30D",
              "Dorthy Murray",
              null,
              null,
              0
            ],
            [
              "30F",
              "Valentin Batz",
              null,
              null,
              0
            ]
        ]);
    });  
    it("should return 200 and return empty array for the plane view of a non-existing flight", async () => {
        const flight_id="SU245";
        const { statusCode, body } = await supertest(app).get(`/planeView/${flight_id}`); 
        expect(statusCode).toBe(200);
        expect(body).toEqual([]);
    });  
});