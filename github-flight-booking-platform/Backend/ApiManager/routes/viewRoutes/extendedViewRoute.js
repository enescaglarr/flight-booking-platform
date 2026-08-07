const express = require('express');
const router = express.Router()


// Helper Function to Sort Passengers Based on Seat Number
function sortPassengers(passengers) {
    function sortBySeatNumber(a, b) {
        // Extract the seat numbers from the passenger entries
        const seatA = a[1];
        const seatB = b[1];

        // Extract the seat number digits and letters
        const numA = parseInt(seatA.slice(0, -1));
        const letterA = seatA.slice(-1);
        const numB = parseInt(seatB.slice(0, -1));
        const letterB = seatB.slice(-1);

        // Compare seat numbers first
        if (numA < numB) return -1;
        if (numA > numB) return 1;

        // If seat numbers are equal, compare letters
        if (letterA < letterB) return -1;
        if (letterA > letterB) return 1;

        // If both seat numbers and letters are equal, maintain original order
        return 0;
    }

    // Sort the array of passenger information based on seat number
    passengers.sort(sortBySeatNumber);

    // Return the sorted array
    return passengers;
}


// Helper Function to Get Pilots
const getPilots = async function (req, res) {

    const pilotQuery = "SELECT F.personel_id AS PERSONEL_ID, P.NAME AS NAME, P.AGE AS AGE, P.GENDER AS GENDER, P.NATIONALITY AS NATIONALITY, P.VEH_REST AS VEH_REST, PI.sen_level AS SEN_LEVEL, PI.max_range AS MAX_RANGE FROM FlightCrew F LEFT JOIN Personels P ON F.personel_id = P.personel_id LEFT JOIN Pilots PI ON P.personel_id = PI.personel_id WHERE F.flight_id = ? AND P.personel_id LIKE 'P-%' ORDER BY SEN_LEVEL;"
    const searchID = req.params.flightid;

    let pilotArray = [];

    const pilotResults = await new Promise((resolve, reject) => {
        req.mysqlConnection.query(pilotQuery, searchID, (idError, idResults) => {
            if (idError) {
                console.error('Error retrieving Pilot information from MySQL:', idError);
                reject(idError);
            } else {
                resolve(idResults);
            }
        });
    });



    pilotResults.forEach(row => {
        let temp = [];
        let PERSONEL_ID = row["PERSONEL_ID"];
        let NAME = row["NAME"];
        let AGE = row["AGE"];
        let GENDER = row["GENDER"];
        let NATIONALITY = row["NATIONALITY"];
        let VEH_REST = row["VEH_REST"];
        let MAX_RANGE = row["MAX_RANGE"];
        let sen_level

        switch (row["seniority_level"]) {
            case "S":
                sen_level = "Pilot (Senior)"
                break;
            case "J":
                sen_level = "Pilot (Junior)"
                break;
            case "T":
                sen_level = "Pilot (Trainee)"
                break;
        }


        temp.push(PERSONEL_ID);
        temp.push(NAME);
        temp.push(AGE);
        temp.push(GENDER);
        temp.push(NATIONALITY);
        temp.push(VEH_REST);
        temp.push(MAX_RANGE);

        pilotArray.push(temp)
    });


    return pilotArray;
};

// Helper Function to Get Cabin Crew
const getCrew = async function (req, res) {

    const crewQuery = "SELECT F.personel_id AS PERSONEL_ID, P.name AS NAME, P.age AS AGE, P.GENDER AS GENDER, P.NATIONALITY AS NATIONALITY, P.VEH_REST AS VEH_REST, C.att_type AS ATT_TYPE FROM FlightCrew F LEFT JOIN Personels P ON F.personel_id = P.personel_id LEFT JOIN CabinCrew C ON P.personel_id = C.personel_id WHERE F.flight_id = ? AND P.personel_id LIKE 'C-%' ORDER BY ATT_TYPE;"
    const searchID = req.params.flightid;

    let crewArray = [];

    const crewResults = await new Promise((resolve, reject) => {
        req.mysqlConnection.query(crewQuery, searchID, (idError, idResults) => {
            if (idError) {
                console.error('Error retrieving Crew ID from MySQL:', idError);
                reject(idError);
            } else {
                resolve(idResults);
            }
        });
    });

    crewResults.forEach(row => {
        let temp = [];
        let PERSONEL_ID = row["PERSONEL_ID"];
        let NAME = row["NAME"];
        let AGE = row["AGE"];
        let GENDER = row["GENDER"];
        let NATIONALITY = row["NATIONALITY"];
        let VEH_REST = row["VEH_REST"];
        let ATT_TYPE

        switch (row["ATT_TYPE"]) {
            case "S":
                ATT_TYPE = "Crew (Senior)"
                break;
            case "J":
                ATT_TYPE = "Crew (Junior)"
                break;
            case "C":
                ATT_TYPE = "Crew (Chef)"
                break;
        }

        temp.push(PERSONEL_ID);
        temp.push(NAME);
        temp.push(AGE);
        temp.push(GENDER);
        temp.push(NATIONALITY);
        temp.push(VEH_REST);
        temp.push(ATT_TYPE);

        crewArray.push(temp)
    });

    return crewArray;
};

// Helper Function to Get Passengers bu kalıcak
const getPassenger = async function (req, res) {

    const passengerQuery = "SELECT P.passenger_id AS PASSENGERID, S.seat_number AS SEATNUMBER, P.NAME AS NAME, P.AGE AS AGE, P.GENDER AS GENDER, P.NATIONALITY AS NATIONALITY, P.PARENTID1 AS PARENT1ID, P.PARENTID2 AS PARENT2ID FROM Seats S LEFT JOIN Passengers P ON (S.passenger_id = P.passenger_id OR S.parentPassenger = P.passenger_id) WHERE flight_id = ?;"
    const searchID = req.params.flightid;

    let passengerArray = [];

    const passengerResults = await new Promise((resolve, reject) => {
        req.mysqlConnection.query(passengerQuery, searchID, (idError, idResults) => {
            if (idError) {
                console.error('Error retrieving Passenger information from MySQL:', idError);
                reject(idError);
            } else {
                resolve(idResults);
            }
        });
    });

    // json uzerinde dene hemen goruntusunu etkiliyor sadece tomur soyle


    passengerResults.forEach(row => {

        let temp = [];
        let PASSENGERID = row["PASSENGERID"];
        let SEATNUMBER = row["SEATNUMBER"];
        let NAME = row["NAME"];
        let AGE = row["AGE"];
        let GENDER = row["GENDER"];
        let NATIONALITY = row["NATIONALITY"];
        let PARENT1ID = row["PARENT1ID"];
        let PARENT2ID = row["PARENT2ID"];


        temp.push(PASSENGERID);
        temp.push(SEATNUMBER);
        temp.push(NAME);
        temp.push(AGE);
        temp.push(GENDER);
        temp.push(NATIONALITY);
        temp.push(PARENT1ID);
        temp.push(PARENT2ID);

        passengerArray.push(temp)
    });


    sortPassengers(passengerArray);
    return passengerArray;
};




router.get('/:flightid', async (req, res) => {

    // Get Information For Pilots
    const pilots = await getPilots(req, res);


    // Get Information For Cabin Crew
    const crew = await getCrew(req, res);


    // Get Information For Passengers
    const passengers = await getPassenger(req, res);

    const returnDict = {
        "pilots": pilots,
        "crew": crew,
        "passengers": passengers
    };

    res.json(returnDict)
})



module.exports = router