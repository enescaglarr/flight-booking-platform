const express = require('express');
const { passenger } = require('../../../Models/Passenger');
const router = express.Router()



// Helper Function to Get Pilots
const getPilots = async function (req, res) {

    const pilotQuery = "SELECT Pilots.personel_id AS pilotID, Personels.name AS name, Pilots.sen_level AS seniority_level, Personels.age as age FROM FlightCrew JOIN Pilots ON FlightCrew.personel_id = Pilots.personel_id JOIN Personels ON Pilots.personel_id = Personels.personel_id WHERE FlightCrew.flight_id = ?;"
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
        let pilotID = row["pilotID"];
        let name = row["name"];
        let age = row["age"];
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

        temp.push(pilotID);
        temp.push(name);
        temp.push(sen_level);
        temp.push(age);

        pilotArray.push(temp)
    });


    return pilotArray;
};

// Helper Function to Get Cabin Crew
const getCrew = async function (req, res) {

    const crewQuery = "SELECT CabinCrew.personel_id AS crewID, Personels.name AS name, CabinCrew.att_type AS crew_type, Personels.age as age FROM CabinCrew JOIN Personels ON CabinCrew.personel_id = Personels.personel_id JOIN FlightCrew ON CabinCrew.personel_id = FlightCrew.personel_id WHERE FlightCrew.flight_id = ? ORDER BY CabinCrew.personel_id;"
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
        let crewID = row["crewID"];
        let name = row["name"];
        let age = row["age"];
        let crew_type

        switch (row["crew_type"]) {
            case "S":
                crew_type = "Crew (Senior)"
                break;
            case "J":
                crew_type = "Crew (Junior)"
                break;
            case "C":
                crew_type = "Crew (Chef)"
                break;
        }

        temp.push(crewID);
        temp.push(name);
        temp.push(crew_type);
        temp.push(age);

        crewArray.push(temp)
    });

    return crewArray;
};

// Helper Function to Get Passengers
const getPassenger = async function (req, res) {

    const passengerQuery = "SELECT P.passenger_id AS passenger_id, P.name AS passenger_name, P.age AS passenger_age, PR.name AS parent_name, PR.passenger_id as parent_id, PR.age AS parent_age FROM Passengers AS P JOIN Seats AS S ON P.passenger_id = S.passenger_id LEFT JOIN Passengers AS PR ON S.parentPassenger = PR.passenger_id WHERE S.flight_id = ?;"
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

    passengerResults.forEach(row => {

        let temp = [];
        let passenger_id = row["passenger_id"];
        let name = row["passenger_name"];
        let age = row["passenger_age"];
        
        if(row["parent_name"]) // if passenger has a parent
            {
                let tempParent = []
                let parent_name = row["parent_name"]
                let parentPassengerType = "Passenger"
                let parent_age = row["parent_age"]
                let parent_id = row["parent_id"]

                tempParent.push(parent_id);
                tempParent.push(parent_name);
                tempParent.push(parentPassengerType);
                tempParent.push(parent_age);

                passengerArray.push(tempParent)
            }
        let passenger_type = (age <= 2)? "Passenger (Kid)": "Passenger";

        temp.push(passenger_id);
        temp.push(name);
        temp.push(passenger_type);
        temp.push(age);

        passengerArray.push(temp)
    });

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