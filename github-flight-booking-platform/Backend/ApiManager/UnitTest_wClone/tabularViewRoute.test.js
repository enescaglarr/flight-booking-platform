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
let crewJwt=null;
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

describe("tabularViewRoute", () => {
    it("should return 200 and get the tabular view of given flight_id", async () => {
        const flight_id="SU2455";
        const { statusCode, body } = await supertest(app).get(`/tabularView/${flight_id}`); 
        expect(statusCode).toBe(200);
        expect(body).toEqual({
            "pilots": [
              [
                "P-23392",
                "Jimmy Grant",
                "Pilot (Junior)"
              ],
              [
                "P-26760",
                "Miller O'Conner",
                "Pilot (Senior)"
              ]
            ],
            "crew": [
              [
                "C-15522",
                "Marcelina Cronin",
                "Crew (Junior)"
              ],
              [
                "C-36729",
                "Esther Grimes",
                "Crew (Junior)"
              ],
              [
                "C-37168",
                "Kellen Herman",
                "Crew (Junior)"
              ],
              [
                "C-45075",
                "Angel Bins",
                "Crew (Chef)"
              ],
              [
                "C-49005",
                "Mona Wiza",
                "Crew (Senior)"
              ],
              [
                "C-49290",
                "Bridgette O'Kon",
                "Crew (Junior)"
              ],
              [
                "C-64773",
                "Norval VonRueden",
                "Crew (Senior)"
              ],
              [
                "C-82824",
                "Rosella Dibbert",
                "Crew (Junior)"
              ],
              [
                "C-82832",
                "Anastasia Quitzon",
                "Crew (Junior)"
              ],
              [
                "C-92506",
                "Antonio Becker",
                "Crew (Junior)"
              ],
              [
                "C-93656",
                "Talon Rice",
                "Crew (Junior)"
              ],
              [
                "C-99214",
                "Emmalee Friesen",
                "Crew (Chef)"
              ]
            ],
            "passengers": [
              [
                "AJQ652AX",
                "Litzy Cole",
                66,
                "Passenger"
              ],
              [
                "SND266MJ",
                "Raegan Ebert",
                77,
                "Passenger"
              ],
              [
                "AJQ692IC",
                "Neha Ebert",
                2,
                "Passenger (Kid)"
              ],
              [
                "AVB385JC",
                "Santino Kassulke",
                69,
                "Passenger"
              ],
              [
                "AWF403FX",
                "Jazmin Waelchi",
                20,
                "Passenger"
              ],
              [
                "BAM712GQ",
                "Amparo Kiehn",
                3,
                "Passenger"
              ],
              [
                "BBR222EF",
                "Francesca Mohr",
                16,
                "Passenger"
              ],
              [
                "BCY822PD",
                "Pansy Sporer",
                74,
                "Passenger"
              ],
              [
                "BHX126PG",
                "Laisha Boyle",
                10,
                "Passenger"
              ],
              [
                "BKQ734BN",
                "Cora Christiansen",
                31,
                "Passenger"
              ],
              [
                "BLX335OQ",
                "Ellis Haley",
                70,
                "Passenger"
              ],
              [
                "BOB382IR",
                "Lucius O Reilly",
                43,
                "Passenger"
              ],
              [
                "FAP323KW",
                "Ike Leannon",
                71,
                "Passenger"
              ],
              [
                "BUH717GN",
                "Ella Leannon",
                0,
                "Passenger (Kid)"
              ],
              [
                "BWB531YO",
                "Raina Schowalter",
                69,
                "Passenger"
              ],
              [
                "BYC847VY",
                "Jalon Bayer",
                49,
                "Passenger"
              ],
              [
                "CBF506SN",
                "Treva Pacocha",
                61,
                "Passenger"
              ],
              [
                "CBH662NQ",
                "Rigoberto Gislason",
                52,
                "Passenger"
              ],
              [
                "SFB990DH",
                "Eduardo Klocko",
                43,
                "Passenger"
              ],
              [
                "CCI131TJ",
                "Junior Klocko",
                1,
                "Passenger (Kid)"
              ],
              [
                "DTX275XB",
                "Luther Labadie",
                78,
                "Passenger"
              ],
              [
                "CER740IF",
                "Rashawn Labadie",
                1,
                "Passenger (Kid)"
              ],
              [
                "CIA728TO",
                "Raymundo Leannon",
                27,
                "Passenger"
              ],
              [
                "WMW610CE",
                "Aileen Stroman",
                71,
                "Passenger"
              ],
              [
                "CKN362AW",
                "Leone Stroman",
                0,
                "Passenger (Kid)"
              ],
              [
                "CMP875WE",
                "Ottilie Bayer",
                44,
                "Passenger"
              ],
              [
                "CPM929PB",
                "Philip Medhurst",
                7,
                "Passenger"
              ],
              [
                "CYX870XT",
                "Kevon Koss",
                19,
                "Passenger"
              ],
              [
                "DNQ394OT",
                "Leo Barton",
                50,
                "Passenger"
              ],
              [
                "DNW949SE",
                "Micheal Crooks",
                58,
                "Passenger"
              ],
              [
                "DPN275KN",
                "Rosetta Ziemann",
                77,
                "Passenger"
              ],
              [
                "EBP207LW",
                "Martin Gulgowski",
                10,
                "Passenger"
              ],
              [
                "EEL976PI",
                "Sonny Shanahan",
                18,
                "Passenger"
              ],
              [
                "EFY656EV",
                "Hershel Strosin",
                52,
                "Passenger"
              ],
              [
                "EMC450NQ",
                "Hanna Conroy",
                34,
                "Passenger"
              ],
              [
                "EMO891TN",
                "Regan Flatley",
                14,
                "Passenger"
              ],
              [
                "XMH979WK",
                "Jakayla Jacobi",
                33,
                "Passenger"
              ],
              [
                "EMV252ED",
                "Deanna Jacobi",
                1,
                "Passenger (Kid)"
              ],
              [
                "ERJ893JK",
                "Shanelle White",
                36,
                "Passenger"
              ],
              [
                "EWG737RU",
                "Mossie Kiehn",
                53,
                "Passenger"
              ],
              [
                "VIK958ET",
                "Marlene Douglas",
                40,
                "Passenger"
              ],
              [
                "FGO150AS",
                "Russell Douglas",
                1,
                "Passenger (Kid)"
              ],
              [
                "FHR697NU",
                "Javon Friesen",
                35,
                "Passenger"
              ],
              [
                "IPN695IG",
                "Beth Ullrich",
                66,
                "Passenger"
              ],
              [
                "FIS500KH",
                "Ernesto Ullrich",
                1,
                "Passenger (Kid)"
              ],
              [
                "FJK244LT",
                "Evert Powlowski",
                47,
                "Passenger"
              ],
              [
                "FUJ113DU",
                "Shaun Schowalter",
                45,
                "Passenger"
              ],
              [
                "GEP817HW",
                "Mohammed Von",
                54,
                "Passenger"
              ],
              [
                "GER437BN",
                "Amparo Hansen",
                29,
                "Passenger"
              ],
              [
                "BSS178RL",
                "Aida Mayert",
                27,
                "Passenger"
              ],
              [
                "GIV533TY",
                "Rhoda Mayert",
                1,
                "Passenger (Kid)"
              ],
              [
                "GKS215YH",
                "Mohammad Lakin",
                14,
                "Passenger"
              ],
              [
                "GSG942KG",
                "Cecilia Runte",
                29,
                "Passenger"
              ],
              [
                "HAL722IW",
                "Deshawn Waters",
                53,
                "Passenger"
              ],
              [
                "HBT647CM",
                "Valentin Batz",
                13,
                "Passenger"
              ],
              [
                "HPU355MF",
                "Gerhard Larson",
                15,
                "Passenger"
              ],
              [
                "HQG816MY",
                "Anastasia Kohler",
                24,
                "Passenger"
              ],
              [
                "IBO727SA",
                "Wellington Funk",
                52,
                "Passenger"
              ],
              [
                "IBY589WI",
                "Aubrey Littel",
                58,
                "Passenger"
              ],
              [
                "ICW192YJ",
                "Ellen Swift",
                9,
                "Passenger"
              ],
              [
                "IOW411UV",
                "Mabel Crona",
                32,
                "Passenger"
              ],
              [
                "IPK457EW",
                "Domenick Hammes",
                47,
                "Passenger"
              ],
              [
                "ITY158GN",
                "Sophie Bartell",
                55,
                "Passenger"
              ],
              [
                "JBH564PK",
                "Monserrat Kreiger",
                65,
                "Passenger"
              ],
              [
                "JIT494TM",
                "Darryl Kris",
                51,
                "Passenger"
              ],
              [
                "JKB979KC",
                "Morgan Bartoletti",
                3,
                "Passenger"
              ],
              [
                "JTR337GP",
                "Sydnie Volkman",
                71,
                "Passenger"
              ],
              [
                "JYN800FQ",
                "Waino Glover",
                62,
                "Passenger"
              ],
              [
                "KGX258FJ",
                "Katrina Hahn",
                68,
                "Passenger"
              ],
              [
                "KNK888OV",
                "Reggie Powlowski",
                64,
                "Passenger"
              ],
              [
                "KQQ975JE",
                "Andreanne Boyle",
                47,
                "Passenger"
              ],
              [
                "KRG293EE",
                "Brendan Johnson",
                19,
                "Passenger"
              ],
              [
                "KXA677LD",
                "Kaycee Collins",
                46,
                "Passenger"
              ],
              [
                "LBH400YV",
                "Missouri Leuschke",
                62,
                "Passenger"
              ],
              [
                "LMN453TO",
                "Ezekiel Satterfield",
                6,
                "Passenger"
              ],
              [
                "IRP958GH",
                "Verda Kirlin",
                31,
                "Passenger"
              ],
              [
                "LRL912OT",
                "Reymundo Kirlin",
                0,
                "Passenger (Kid)"
              ],
              [
                "LVG656VK",
                "Garth Rodriguez",
                55,
                "Passenger"
              ],
              [
                "KCQ624PP",
                "Trycia McClure",
                69,
                "Passenger"
              ],
              [
                "LYP813DG",
                "Rylee McClure",
                0,
                "Passenger (Kid)"
              ],
              [
                "MLQ897GQ",
                "Kyleigh Upton",
                53,
                "Passenger"
              ],
              [
                "MNV327HY",
                "Neva Franecki",
                63,
                "Passenger"
              ],
              [
                "MOA401QL",
                "Sydni Dickens",
                38,
                "Passenger"
              ],
              [
                "MPV965RK",
                "Bernadette Osinski",
                41,
                "Passenger"
              ],
              [
                "MYO260YK",
                "Ebony Wolff",
                48,
                "Passenger"
              ],
              [
                "NCS813DB",
                "Wyatt Schmitt",
                72,
                "Passenger"
              ],
              [
                "NIB741BJ",
                "Larissa Lueilwitz",
                9,
                "Passenger"
              ],
              [
                "NNQ773YQ",
                "Brianne Steuber",
                66,
                "Passenger"
              ],
              [
                "NPT263OR",
                "Earnest Hyatt",
                28,
                "Passenger"
              ],
              [
                "NTI890CF",
                "Vida Kuvalis",
                75,
                "Passenger"
              ],
              [
                "OIH454SL",
                "Rozella Luettgen",
                74,
                "Passenger"
              ],
              [
                "OIW625BV",
                "Levi Hintz",
                24,
                "Passenger"
              ],
              [
                "OLN653MA",
                "Breana D Amore",
                56,
                "Passenger"
              ],
              [
                "OSB386JC",
                "Deon Corkery",
                75,
                "Passenger"
              ],
              [
                "OTB242WS",
                "Kennedy Dickens",
                46,
                "Passenger"
              ],
              [
                "OXV706LE",
                "Rylan Bruen",
                24,
                "Passenger"
              ],
              [
                "PAM992FQ",
                "Yessenia Pfeffer",
                16,
                "Passenger"
              ],
              [
                "PFY507NQ",
                "Meghan Raynor",
                68,
                "Passenger"
              ],
              [
                "PHE438SQ",
                "Raymond Thompson",
                27,
                "Passenger"
              ],
              [
                "PQA977CC",
                "Aaliyah Hyatt",
                58,
                "Passenger"
              ],
              [
                "PRV991RL",
                "Caleigh Braun",
                42,
                "Passenger"
              ],
              [
                "PSE433VI",
                "Yadira Frami",
                27,
                "Passenger"
              ],
              [
                "RWH829EN",
                "Kirk Dare",
                45,
                "Passenger"
              ],
              [
                "PXO756PP",
                "Elda Dare",
                0,
                "Passenger (Kid)"
              ],
              [
                "QGH681DX",
                "Jany Pfeffer",
                64,
                "Passenger"
              ],
              [
                "QMJ230RW",
                "Harry Vandervort",
                75,
                "Passenger"
              ],
              [
                "QYP475VA",
                "Jarred Terry",
                53,
                "Passenger"
              ],
              [
                "QYU715JK",
                "Rocky Wilderman",
                75,
                "Passenger"
              ],
              [
                "RBL387NU",
                "Elwin Collins",
                69,
                "Passenger"
              ],
              [
                "RCV937QV",
                "Dorthy Murray",
                30,
                "Passenger"
              ],
              [
                "RFD593CN",
                "Jakayla Greenholt",
                13,
                "Passenger"
              ],
              [
                "RNY199WF",
                "Jerry Mraz",
                14,
                "Passenger"
              ],
              [
                "RPS275SV",
                "Dayne Douglas",
                38,
                "Passenger"
              ],
              [
                "RUG282BC",
                "Otilia Hammes",
                53,
                "Passenger"
              ],
              [
                "RWT190SE",
                "Ocie Kreiger",
                79,
                "Passenger"
              ],
              [
                "YHK303ME",
                "Eric Schmitt",
                55,
                "Passenger"
              ],
              [
                "RYR162DB",
                "Devyn Schmitt",
                1,
                "Passenger (Kid)"
              ],
              [
                "SWW440WL",
                "Nia Koepp",
                48,
                "Passenger"
              ],
              [
                "SXG494JS",
                "Vicky Sanford",
                28,
                "Passenger"
              ],
              [
                "UAD153VY",
                "Isom Heller",
                66,
                "Passenger"
              ],
              [
                "UCN920CP",
                "Karli Huels",
                18,
                "Passenger"
              ],
              [
                "UEP192OG",
                "Paula Walter",
                32,
                "Passenger"
              ],
              [
                "UOO881WV",
                "Herta Weimann",
                18,
                "Passenger"
              ],
              [
                "USL558BN",
                "Weldon Tremblay",
                25,
                "Passenger"
              ],
              [
                "VBL674MT",
                "Carley Dickens",
                12,
                "Passenger"
              ],
              [
                "VFW949BJ",
                "Franz Flatley",
                75,
                "Passenger"
              ],
              [
                "VKX691PX",
                "Aubrey Mitchell",
                6,
                "Passenger"
              ],
              [
                "VYR360JM",
                "Fredrick Wyman",
                79,
                "Passenger"
              ],
              [
                "WCK102GP",
                "Jovani Haag",
                49,
                "Passenger"
              ],
              [
                "WHT450DV",
                "Opal Huel",
                49,
                "Passenger"
              ],
              [
                "WMR580QO",
                "Carmella Glover",
                38,
                "Passenger"
              ],
              [
                "AVO869DH",
                "Richie Cormier",
                20,
                "Passenger"
              ],
              [
                "WNN329PL",
                "Kara Cormier",
                2,
                "Passenger (Kid)"
              ],
              [
                "WOW598XC",
                "Clement Koch",
                23,
                "Passenger"
              ],
              [
                "WTE529SL",
                "Bart Adams",
                44,
                "Passenger"
              ],
              [
                "XBJ946WP",
                "Olin Kiehn",
                63,
                "Passenger"
              ],
              [
                "XBM579AX",
                "Melody Kris",
                59,
                "Passenger"
              ],
              [
                "XCC875JX",
                "Teresa Carroll",
                32,
                "Passenger"
              ],
              [
                "XNQ526CT",
                "Helen Stamm",
                79,
                "Passenger"
              ],
              [
                "FVW350CR",
                "Verner Nolan",
                77,
                "Passenger"
              ],
              [
                "YAG152LO",
                "Julia Nolan",
                2,
                "Passenger (Kid)"
              ],
              [
                "YEX332RY",
                "Sylvia Hane",
                26,
                "Passenger"
              ],
              [
                "YJV191DA",
                "Douglas Ryan",
                49,
                "Passenger"
              ],
              [
                "YXS587NL",
                "Axel Monahan",
                18,
                "Passenger"
              ],
              [
                "YYH743BG",
                "Sarina Weimann",
                60,
                "Passenger"
              ]
            ]
        });
    });  
    it("should return 200 and return empty arrays for the tabular view of a non-existing flight", async () => {
        const flight_id="SU245";
        const { statusCode, body } = await supertest(app).get(`/tabularView/${flight_id}`); 
        expect(statusCode).toBe(200);
        expect(body).toEqual({
            "pilots": [],
            "crew": [],
            "passengers": []
        });
    }); 
     
});