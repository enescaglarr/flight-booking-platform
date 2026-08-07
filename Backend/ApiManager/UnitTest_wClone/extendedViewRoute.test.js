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

describe("extendedView", () => {
    it("should return 200 and get the extended view of flight with given flight_id", async () => {
        const flight_id = "SU2455";
        const { statusCode, body } = await supertest(app).get(`/extendedView/${flight_id}`);
        expect(statusCode).toBe(200);
        expect(body).toEqual({
            "pilots": [
              [
                "P-23392",
                "Jimmy Grant",
                37,
                "F",
                "Swiss",
                2,
                19000
              ],
              [
                "P-26760",
                "Miller O'Conner",
                49,
                "F",
                "Israeli",
                2,
                22000
              ]
            ],
            "crew": [
              [
                "C-45075",
                "Angel Bins",
                26,
                "M",
                "Bulgarian",
                3,
                "Crew (Chef)"
              ],
              [
                "C-99214",
                "Emmalee Friesen",
                49,
                "M",
                "Turkish",
                2,
                "Crew (Chef)"
              ],
              [
                "C-15522",
                "Marcelina Cronin",
                44,
                "M",
                "Lithuanian",
                3,
                "Crew (Junior)"
              ],
              [
                "C-36729",
                "Esther Grimes",
                49,
                "F",
                "Irish",
                2,
                "Crew (Junior)"
              ],
              [
                "C-37168",
                "Kellen Herman",
                40,
                "F",
                "Latvian",
                4,
                "Crew (Junior)"
              ],
              [
                "C-49290",
                "Bridgette O'Kon",
                33,
                "F",
                "Austrian",
                4,
                "Crew (Junior)"
              ],
              [
                "C-82824",
                "Rosella Dibbert",
                48,
                "F",
                "Dutch",
                3,
                "Crew (Junior)"
              ],
              [
                "C-82832",
                "Anastasia Quitzon",
                37,
                "M",
                "Israeli",
                3,
                "Crew (Junior)"
              ],
              [
                "C-92506",
                "Antonio Becker",
                35,
                "M",
                "Vietnamese",
                3,
                "Crew (Junior)"
              ],
              [
                "C-93656",
                "Talon Rice",
                41,
                "M",
                "Norwegian",
                3,
                "Crew (Junior)"
              ],
              [
                "C-49005",
                "Mona Wiza",
                39,
                "F",
                "Japanese",
                4,
                "Crew (Senior)"
              ],
              [
                "C-64773",
                "Norval VonRueden",
                42,
                "M",
                "Latvian",
                4,
                "Crew (Senior)"
              ]
            ],
            "passengers": [
              [
                "NCS813DB",
                "1A",
                "Wyatt Schmitt",
                72,
                "M",
                "Slovak",
                null,
                null
              ],
              [
                "AWF403FX",
                "1B",
                "Jazmin Waelchi",
                20,
                "F",
                "German",
                null,
                null
              ],
              [
                "YXS587NL",
                "1C",
                "Axel Monahan",
                18,
                "M",
                "Norwegian",
                null,
                null
              ],
              [
                "PHE438SQ",
                "1E",
                "Raymond Thompson",
                27,
                "M",
                "Swedish",
                null,
                null
              ],
              [
                "QGH681DX",
                "1F",
                "Jany Pfeffer",
                64,
                "F",
                "Maltese",
                null,
                null
              ],
              [
                "PQA977CC",
                "2B",
                "Aaliyah Hyatt",
                58,
                "M",
                "German",
                null,
                null
              ],
              [
                "BYC847VY",
                "2D",
                "Jalon Bayer",
                49,
                "F",
                "Russian",
                null,
                null
              ],
              [
                "AVB385JC",
                "2E",
                "Santino Kassulke",
                69,
                "M",
                "Chinese",
                null,
                null
              ],
              [
                "SXG494JS",
                "3B",
                "Vicky Sanford",
                28,
                "F",
                "Maltese",
                null,
                null
              ],
              [
                "NNQ773YQ",
                "3D",
                "Brianne Steuber",
                66,
                "M",
                "Slovak",
                null,
                null
              ],
              [
                "NTI890CF",
                "3E",
                "Vida Kuvalis",
                75,
                "M",
                "Australian",
                null,
                null
              ],
              [
                "GSG942KG",
                "4B",
                "Cecilia Runte",
                29,
                "F",
                "Slovak",
                null,
                null
              ],
              [
                "WOW598XC",
                "4C",
                "Clement Koch",
                23,
                "M",
                "Dutch",
                null,
                null
              ],
              [
                "NIB741BJ",
                "4D",
                "Larissa Lueilwitz",
                9,
                "M",
                "German",
                null,
                null
              ],
              [
                "FUJ113DU",
                "4F",
                "Shaun Schowalter",
                45,
                "M",
                "Brazilian",
                null,
                null
              ],
              [
                "JIT494TM",
                "5B",
                "Darryl Kris",
                51,
                "M",
                "Irish",
                null,
                null
              ],
              [
                "JTR337GP",
                "5C",
                "Sydnie Volkman",
                71,
                "M",
                "Slovak",
                null,
                null
              ],
              [
                "EMC450NQ",
                "5D",
                "Hanna Conroy",
                34,
                "F",
                "Finnish",
                null,
                null
              ],
              [
                "DNQ394OT",
                "5F",
                "Leo Barton",
                50,
                "F",
                "Finnish",
                null,
                null
              ],
              [
                "FGO150AS",
                "6A",
                "Russell Douglas",
                1,
                "F",
                "Dutch",
                "VIK958ET",
                "WCK102GP"
              ],
              [
                "FGO150AS",
                "6A",
                "Marlene Douglas",
                40,
                "M",
                "Dutch",
                null,
                null
              ],
              [
                "WCK102GP",
                "6B",
                "Jovani Haag",
                49,
                "F",
                "Icelandic",
                null,
                null
              ],
              [
                "EMV252ED",
                "6C",
                "Deanna Jacobi",
                1,
                "M",
                "Japanese",
                "XMH979WK",
                "OTB242WS"
              ],
              [
                "EMV252ED",
                "6C",
                "Jakayla Jacobi",
                33,
                "M",
                "Japanese",
                null,
                null
              ],
              [
                "OTB242WS",
                "6D",
                "Kennedy Dickens",
                46,
                "F",
                "Lithuanian",
                null,
                null
              ],
              [
                "BUH717GN",
                "6E",
                "Ella Leannon",
                0,
                "F",
                "Austrian",
                "FAP323KW",
                "VFW949BJ"
              ],
              [
                "BUH717GN",
                "6E",
                "Ike Leannon",
                71,
                "M",
                "Austrian",
                null,
                null
              ],
              [
                "VFW949BJ",
                "6F",
                "Franz Flatley",
                75,
                "F",
                "Canadian",
                null,
                null
              ],
              [
                "CKN362AW",
                "7A",
                "Leone Stroman",
                0,
                "F",
                "Indian",
                "WMW610CE",
                "DPN275KN"
              ],
              [
                "CKN362AW",
                "7A",
                "Aileen Stroman",
                71,
                "M",
                "Indian",
                null,
                null
              ],
              [
                "DPN275KN",
                "7B",
                "Rosetta Ziemann",
                77,
                "F",
                "Icelandic",
                null,
                null
              ],
              [
                "PXO756PP",
                "7C",
                "Elda Dare",
                0,
                "M",
                "Thai",
                "RWH829EN",
                "BWB531YO"
              ],
              [
                "PXO756PP",
                "7C",
                "Kirk Dare",
                45,
                "M",
                "Thai",
                null,
                null
              ],
              [
                "BWB531YO",
                "7D",
                "Raina Schowalter",
                69,
                "F",
                "Swiss",
                null,
                null
              ],
              [
                "LRL912OT",
                "7E",
                "Verda Kirlin",
                31,
                "M",
                "Canadian",
                null,
                null
              ],
              [
                "LRL912OT",
                "7E",
                "Reymundo Kirlin",
                0,
                "M",
                "Canadian",
                "IRP958GH",
                "OIH454SL"
              ],
              [
                "OIH454SL",
                "7F",
                "Rozella Luettgen",
                74,
                "F",
                "Belgian",
                null,
                null
              ],
              [
                "GIV533TY",
                "8A",
                "Aida Mayert",
                27,
                "M",
                "Polish",
                null,
                null
              ],
              [
                "GIV533TY",
                "8A",
                "Rhoda Mayert",
                1,
                "M",
                "Polish",
                "BSS178RL",
                "QMJ230RW"
              ],
              [
                "QMJ230RW",
                "8B",
                "Harry Vandervort",
                75,
                "F",
                "Portuguese",
                null,
                null
              ],
              [
                "RYR162DB",
                "8C",
                "Devyn Schmitt",
                1,
                "M",
                "Hungarian",
                "YHK303ME",
                "XBJ946WP"
              ],
              [
                "RYR162DB",
                "8C",
                "Eric Schmitt",
                55,
                "M",
                "Hungarian",
                null,
                null
              ],
              [
                "XBJ946WP",
                "8D",
                "Olin Kiehn",
                63,
                "F",
                "Thai",
                null,
                null
              ],
              [
                "CER740IF",
                "8E",
                "Rashawn Labadie",
                1,
                "F",
                "Israeli",
                "DTX275XB",
                "MOA401QL"
              ],
              [
                "CER740IF",
                "8E",
                "Luther Labadie",
                78,
                "M",
                "Israeli",
                null,
                null
              ],
              [
                "MOA401QL",
                "8F",
                "Sydni Dickens",
                38,
                "F",
                "Australian",
                null,
                null
              ],
              [
                "WNN329PL",
                "9A",
                "Richie Cormier",
                20,
                "M",
                "Norwegian",
                null,
                null
              ],
              [
                "WNN329PL",
                "9A",
                "Kara Cormier",
                2,
                "M",
                "Norwegian",
                "AVO869DH",
                "VYR360JM"
              ],
              [
                "VYR360JM",
                "9B",
                "Fredrick Wyman",
                79,
                "F",
                "Icelandic",
                null,
                null
              ],
              [
                "AJQ692IC",
                "9C",
                "Neha Ebert",
                2,
                "F",
                "Turkish",
                "SND266MJ",
                "OXV706LE"
              ],
              [
                "AJQ692IC",
                "9C",
                "Raegan Ebert",
                77,
                "M",
                "Turkish",
                null,
                null
              ],
              [
                "OXV706LE",
                "9D",
                "Rylan Bruen",
                24,
                "F",
                "English",
                null,
                null
              ],
              [
                "FIS500KH",
                "9E",
                "Ernesto Ullrich",
                1,
                "F",
                "Norwegian",
                "IPN695IG",
                "YEX332RY"
              ],
              [
                "FIS500KH",
                "9E",
                "Beth Ullrich",
                66,
                "M",
                "Norwegian",
                null,
                null
              ],
              [
                "YEX332RY",
                "9F",
                "Sylvia Hane",
                26,
                "F",
                "Luxembourgish",
                null,
                null
              ],
              [
                "YAG152LO",
                "10A",
                "Verner Nolan",
                77,
                "M",
                "Russian",
                null,
                null
              ],
              [
                "YAG152LO",
                "10A",
                "Julia Nolan",
                2,
                "F",
                "Russian",
                "FVW350CR",
                "KRG293EE"
              ],
              [
                "KRG293EE",
                "10B",
                "Brendan Johnson",
                19,
                "F",
                "Luxembourgish",
                null,
                null
              ],
              [
                "CCI131TJ",
                "10C",
                "Junior Klocko",
                1,
                "F",
                "Greek",
                "SFB990DH",
                "WTE529SL"
              ],
              [
                "CCI131TJ",
                "10C",
                "Eduardo Klocko",
                43,
                "M",
                "Greek",
                null,
                null
              ],
              [
                "WTE529SL",
                "10D",
                "Bart Adams",
                44,
                "F",
                "American",
                null,
                null
              ],
              [
                "LYP813DG",
                "10E",
                "Trycia McClure",
                69,
                "M",
                "American",
                null,
                null
              ],
              [
                "LYP813DG",
                "10E",
                "Rylee McClure",
                0,
                "M",
                "American",
                "KCQ624PP",
                "MNV327HY"
              ],
              [
                "MNV327HY",
                "10F",
                "Neva Franecki",
                63,
                "F",
                "English",
                null,
                null
              ],
              [
                "YYH743BG",
                "11B",
                "Sarina Weimann",
                60,
                "F",
                "Maltese",
                null,
                null
              ],
              [
                "RUG282BC",
                "11C",
                "Otilia Hammes",
                53,
                "F",
                "Japanese",
                null,
                null
              ],
              [
                "ICW192YJ",
                "11D",
                "Ellen Swift",
                9,
                "F",
                "Vietnamese",
                null,
                null
              ],
              [
                "QYU715JK",
                "11E",
                "Rocky Wilderman",
                75,
                "F",
                "French",
                null,
                null
              ],
              [
                "FHR697NU",
                "12C",
                "Javon Friesen",
                35,
                "F",
                "Mexican",
                null,
                null
              ],
              [
                "CIA728TO",
                "12E",
                "Raymundo Leannon",
                27,
                "F",
                "Belgian",
                null,
                null
              ],
              [
                "CBF506SN",
                "12F",
                "Treva Pacocha",
                61,
                "F",
                "Brazilian",
                null,
                null
              ],
              [
                "VBL674MT",
                "13A",
                "Carley Dickens",
                12,
                "F",
                "Maltese",
                null,
                null
              ],
              [
                "XCC875JX",
                "13C",
                "Teresa Carroll",
                32,
                "F",
                "Ukrainian",
                null,
                null
              ],
              [
                "RFD593CN",
                "13D",
                "Jakayla Greenholt",
                13,
                "M",
                "Estonian",
                null,
                null
              ],
              [
                "PRV991RL",
                "14B",
                "Caleigh Braun",
                42,
                "F",
                "Norwegian",
                null,
                null
              ],
              [
                "FJK244LT",
                "14C",
                "Evert Powlowski",
                47,
                "M",
                "Latvian",
                null,
                null
              ],
              [
                "USL558BN",
                "14F",
                "Weldon Tremblay",
                25,
                "F",
                "Russian",
                null,
                null
              ],
              [
                "BLX335OQ",
                "15A",
                "Ellis Haley",
                70,
                "F",
                "Turkish",
                null,
                null
              ],
              [
                "IPK457EW",
                "15B",
                "Domenick Hammes",
                47,
                "F",
                "Dutch",
                null,
                null
              ],
              [
                "IBO727SA",
                "15D",
                "Wellington Funk",
                52,
                "F",
                "Israeli",
                null,
                null
              ],
              [
                "KXA677LD",
                "15E",
                "Kaycee Collins",
                46,
                "M",
                "Japanese",
                null,
                null
              ],
              [
                "UEP192OG",
                "15F",
                "Paula Walter",
                32,
                "F",
                "Italian",
                null,
                null
              ],
              [
                "AJQ652AX",
                "16A",
                "Litzy Cole",
                66,
                "M",
                "Spanish",
                null,
                null
              ],
              [
                "RBL387NU",
                "16B",
                "Elwin Collins",
                69,
                "M",
                "Ukrainian",
                null,
                null
              ],
              [
                "HPU355MF",
                "16C",
                "Gerhard Larson",
                15,
                "M",
                "Latvian",
                null,
                null
              ],
              [
                "BOB382IR",
                "16E",
                "Lucius O Reilly",
                43,
                "M",
                "Bulgarian",
                null,
                null
              ],
              [
                "JYN800FQ",
                "16F",
                "Waino Glover",
                62,
                "F",
                "Lithuanian",
                null,
                null
              ],
              [
                "JBH564PK",
                "17A",
                "Monserrat Kreiger",
                65,
                "F",
                "French",
                null,
                null
              ],
              [
                "EWG737RU",
                "17C",
                "Mossie Kiehn",
                53,
                "F",
                "Ukrainian",
                null,
                null
              ],
              [
                "CYX870XT",
                "17D",
                "Kevon Koss",
                19,
                "M",
                "Latvian",
                null,
                null
              ],
              [
                "KQQ975JE",
                "17F",
                "Andreanne Boyle",
                47,
                "F",
                "Japanese",
                null,
                null
              ],
              [
                "EMO891TN",
                "18B",
                "Regan Flatley",
                14,
                "M",
                "Mongolian",
                null,
                null
              ],
              [
                "MYO260YK",
                "18C",
                "Ebony Wolff",
                48,
                "M",
                "Lithuanian",
                null,
                null
              ],
              [
                "WMR580QO",
                "18D",
                "Carmella Glover",
                38,
                "F",
                "English",
                null,
                null
              ],
              [
                "PFY507NQ",
                "18E",
                "Meghan Raynor",
                68,
                "M",
                "Austrian",
                null,
                null
              ],
              [
                "EFY656EV",
                "19B",
                "Hershel Strosin",
                52,
                "F",
                "Icelandic",
                null,
                null
              ],
              [
                "IOW411UV",
                "19D",
                "Mabel Crona",
                32,
                "M",
                "Slovak",
                null,
                null
              ],
              [
                "IBY589WI",
                "19E",
                "Aubrey Littel",
                58,
                "F",
                "Czech",
                null,
                null
              ],
              [
                "RWT190SE",
                "20A",
                "Ocie Kreiger",
                79,
                "F",
                "Italian",
                null,
                null
              ],
              [
                "BCY822PD",
                "20B",
                "Pansy Sporer",
                74,
                "M",
                "Spanish",
                null,
                null
              ],
              [
                "MLQ897GQ",
                "20D",
                "Kyleigh Upton",
                53,
                "M",
                "Norwegian",
                null,
                null
              ],
              [
                "NPT263OR",
                "20E",
                "Earnest Hyatt",
                28,
                "M",
                "Canadian",
                null,
                null
              ],
              [
                "RNY199WF",
                "20F",
                "Jerry Mraz",
                14,
                "F",
                "Bulgarian",
                null,
                null
              ],
              [
                "UCN920CP",
                "21B",
                "Karli Huels",
                18,
                "M",
                "Brazilian",
                null,
                null
              ],
              [
                "KNK888OV",
                "21D",
                "Reggie Powlowski",
                64,
                "M",
                "Latvian",
                null,
                null
              ],
              [
                "SWW440WL",
                "21E",
                "Nia Koepp",
                48,
                "F",
                "Belgian",
                null,
                null
              ],
              [
                "PAM992FQ",
                "21F",
                "Yessenia Pfeffer",
                16,
                "M",
                "Mongolian",
                null,
                null
              ],
              [
                "PSE433VI",
                "22A",
                "Yadira Frami",
                27,
                "F",
                "Portuguese",
                null,
                null
              ],
              [
                "OIW625BV",
                "22B",
                "Levi Hintz",
                24,
                "M",
                "Lithuanian",
                null,
                null
              ],
              [
                "DNW949SE",
                "22C",
                "Micheal Crooks",
                58,
                "M",
                "Vietnamese",
                null,
                null
              ],
              [
                "LVG656VK",
                "22E",
                "Garth Rodriguez",
                55,
                "M",
                "Finnish",
                null,
                null
              ],
              [
                "XBM579AX",
                "22F",
                "Melody Kris",
                59,
                "M",
                "Lithuanian",
                null,
                null
              ],
              [
                "HQG816MY",
                "23A",
                "Anastasia Kohler",
                24,
                "F",
                "Slovak",
                null,
                null
              ],
              [
                "WHT450DV",
                "23B",
                "Opal Huel",
                49,
                "F",
                "Hungarian",
                null,
                null
              ],
              [
                "EBP207LW",
                "23D",
                "Martin Gulgowski",
                10,
                "F",
                "Latvian",
                null,
                null
              ],
              [
                "LMN453TO",
                "23F",
                "Ezekiel Satterfield",
                6,
                "M",
                "Irish",
                null,
                null
              ],
              [
                "GER437BN",
                "24A",
                "Amparo Hansen",
                29,
                "M",
                "Italian",
                null,
                null
              ],
              [
                "CPM929PB",
                "24B",
                "Philip Medhurst",
                7,
                "M",
                "Norwegian",
                null,
                null
              ],
              [
                "OLN653MA",
                "24E",
                "Breana D Amore",
                56,
                "F",
                "Indian",
                null,
                null
              ],
              [
                "CMP875WE",
                "24F",
                "Ottilie Bayer",
                44,
                "M",
                "Dutch",
                null,
                null
              ],
              [
                "XNQ526CT",
                "25A",
                "Helen Stamm",
                79,
                "M",
                "German",
                null,
                null
              ],
              [
                "QYP475VA",
                "25B",
                "Jarred Terry",
                53,
                "M",
                "Thai",
                null,
                null
              ],
              [
                "ITY158GN",
                "25C",
                "Sophie Bartell",
                55,
                "F",
                "French",
                null,
                null
              ],
              [
                "ERJ893JK",
                "25D",
                "Shanelle White",
                36,
                "F",
                "Israeli",
                null,
                null
              ],
              [
                "YJV191DA",
                "25F",
                "Douglas Ryan",
                49,
                "M",
                "Slovak",
                null,
                null
              ],
              [
                "BAM712GQ",
                "26B",
                "Amparo Kiehn",
                3,
                "M",
                "Latvian",
                null,
                null
              ],
              [
                "CBH662NQ",
                "26C",
                "Rigoberto Gislason",
                52,
                "F",
                "Vietnamese",
                null,
                null
              ],
              [
                "VKX691PX",
                "26E",
                "Aubrey Mitchell",
                6,
                "F",
                "Swedish",
                null,
                null
              ],
              [
                "GEP817HW",
                "26F",
                "Mohammed Von",
                54,
                "F",
                "Lithuanian",
                null,
                null
              ],
              [
                "LBH400YV",
                "27A",
                "Missouri Leuschke",
                62,
                "F",
                "Canadian",
                null,
                null
              ],
              [
                "UAD153VY",
                "27C",
                "Isom Heller",
                66,
                "F",
                "French",
                null,
                null
              ],
              [
                "BHX126PG",
                "27D",
                "Laisha Boyle",
                10,
                "M",
                "English",
                null,
                null
              ],
              [
                "OSB386JC",
                "27E",
                "Deon Corkery",
                75,
                "F",
                "Danish",
                null,
                null
              ],
              [
                "BBR222EF",
                "27F",
                "Francesca Mohr",
                16,
                "F",
                "Norwegian",
                null,
                null
              ],
              [
                "UOO881WV",
                "28A",
                "Herta Weimann",
                18,
                "M",
                "Russian",
                null,
                null
              ],
              [
                "MPV965RK",
                "28C",
                "Bernadette Osinski",
                41,
                "M",
                "Dutch",
                null,
                null
              ],
              [
                "RPS275SV",
                "28E",
                "Dayne Douglas",
                38,
                "M",
                "Chinese",
                null,
                null
              ],
              [
                "JKB979KC",
                "28F",
                "Morgan Bartoletti",
                3,
                "F",
                "Swedish",
                null,
                null
              ],
              [
                "GKS215YH",
                "29B",
                "Mohammad Lakin",
                14,
                "M",
                "Czech",
                null,
                null
              ],
              [
                "HAL722IW",
                "29D",
                "Deshawn Waters",
                53,
                "F",
                "Lithuanian",
                null,
                null
              ],
              [
                "BKQ734BN",
                "29E",
                "Cora Christiansen",
                31,
                "M",
                "Bulgarian",
                null,
                null
              ],
              [
                "EEL976PI",
                "30A",
                "Sonny Shanahan",
                18,
                "F",
                "Greek",
                null,
                null
              ],
              [
                "KGX258FJ",
                "30C",
                "Katrina Hahn",
                68,
                "F",
                "Austrian",
                null,
                null
              ],
              [
                "RCV937QV",
                "30D",
                "Dorthy Murray",
                30,
                "F",
                "Australian",
                null,
                null
              ],
              [
                "HBT647CM",
                "30F",
                "Valentin Batz",
                13,
                "M",
                "Maltese",
                null,
                null
              ]
            ]
        });
    });    
    it("should return 200 and return empty arrays for the extended view of a non-existing flight", async () => {
        const flight_id="SU245";
        const { statusCode, body } = await supertest(app).get(`/extendedView/${flight_id}`); 
        expect(statusCode).toBe(200);
        expect(body).toEqual({
          "pilots": [],
          "crew": [],
          "passengers": []
        });
    }); 
});