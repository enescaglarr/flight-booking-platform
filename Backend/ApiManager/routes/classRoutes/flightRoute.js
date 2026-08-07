const { calculateDistance, calculateDuration, getRandomInt, generateID } = require("../../../helper_functions");
const { assignToFlight } = require("../../../Models/Flight")
const { flightTable } = require("../../../Models/Flight")
const express = require('express')
const router = express.Router()

const getFlight = async (req, res, next) => {
    let flight
    try {
        flight = await flightTable.findOne({ "flightNumber": req.params.flightno })
        if (!flight) {
            return res.status(404).json({ message: `No Flight with Flight Number ${req.params.flightno} can be found.` })
        }
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
    res.flight = flight
    next()
};

//Getting all flights
router.get('/', async (req, res) => {
    try {
        const flights = await flightTable.find(); // Await the result of flightTable.find()
        res.json(flights);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

//Getting one Flight
router.get('/:flightno', getFlight, async (req, res) => {
    res.send(res.flight)
});

async function assignCrewAndPilotsToFlights(connection, pilotArr, crewArr, flight_id, duration, distance, date, plane_level, plane_id, shared_company_id, shared_company_name, source, destination) {

    // Query to get info about plane 
    const planeQuery = `
        SELECT p.level,p.crewCapacity,p.passengerCapacity
        FROM Planes p
        WHERE p.plane_id = ? `;

    // Execute query to get the flights
    connection.query(planeQuery, plane_id, (error, results) => {
        if (error) throw error;
        // Iterate through flights
        results.forEach(plane => {

            const crewCapacity = plane["crewCapacity"];
            const passengerCapacity = plane["passengerCapacity"];



            const maxOffset = duration * 3600 * 1000; // Convert duration to milliseconds
            // Query to find available crew members
            const crewQuery = `
                SELECT C.personel_id,C.att_type 
                FROM Personels P 
                INNER JOIN CabinCrew C ON P.personel_id=C.personel_id
                WHERE P.veh_rest >= ${plane_level}
                AND C.personel_id NOT IN (SELECT personel_id FROM FlightCrew INNER JOIN Flights ON FlightCrew.flight_id=Flights.flight_id
                    WHERE Flights.date_time BETWEEN ? AND ?)`;

            var minTime = new Date(new Date(date).getTime() - maxOffset);
            var maxTime = new Date(new Date(date).getTime() + maxOffset);
            // Execute crew query
            connection.query(crewQuery, [minTime, maxTime], (error, crewResults) => {
                if (error) throw error;
                // Find the available senior,junior and chef crew members
                let seniorCrewIds = [];
                let juniorCrewIds = [];
                let chefCrewIds = [];
                crewResults.forEach(crew => {
                    if (crew.att_type === 'S') {
                        seniorCrewIds.push(crew.personel_id);
                    }
                    else if (crew.att_type === 'J') {
                        juniorCrewIds.push(crew.personel_id);
                    }
                    else {
                        chefCrewIds.push(crew.personel_id);
                    }
                });
                let chefCount = 0;
                /* if flight duration is less than 4 hours, no food service is available */
                let seniorCount = 0;
                if (passengerCapacity == 120) { seniorCount = 1; }
                else if (passengerCapacity == 180) { seniorCount = 2; }
                else if (passengerCapacity == 240) { seniorCount = 3; }
                else { seniorCount = 4; }
                let juniorCount = 4 * seniorCount;

                if (duration >= 4) {
                    chefCount = 1;
                    if (duration >= 12) { chefCount = 2; }
                }
                if ((seniorCrewIds.length < seniorCount) || (juniorCrewIds.length < juniorCount) || (chefCrewIds.length < chefCount)) {
                    console.error("Cant assign to flight", flight_id, "due to limited number of available crew member.");
                    return -1;
                }
                let crewToInsert = [];
                //Select senior attendant             
                for (let index = 0; index < seniorCount; index++) {
                    let seniorToPush = seniorCrewIds[getRandomInt(0, seniorCrewIds.length)];
                    crewToInsert.push(seniorToPush);
                    let seniorIndex = seniorCrewIds.indexOf(seniorToPush);
                    if (seniorIndex !== -1) { seniorCrewIds.splice(seniorIndex, 1); }
                }
                //Select junior attendant
                for (let index = 0; index < juniorCount; index++) {
                    let juniorToPush = juniorCrewIds[getRandomInt(0, juniorCrewIds.length)];
                    crewToInsert.push(juniorToPush);
                    let juniorIndex = juniorCrewIds.indexOf(juniorToPush);
                    if (juniorIndex !== -1) { juniorCrewIds.splice(juniorIndex, 1); }
                }
                //Select 0-2 chefs    
                for (let index = 0; index < chefCount; index++) {
                    let chefToPush = chefCrewIds[getRandomInt(0, chefCrewIds.length)];
                    crewToInsert.push(chefToPush);
                    let chefIndex = chefCrewIds.indexOf(chefToPush);
                    if (chefIndex !== -1) { chefCrewIds.splice(chefIndex, 1); }
                }

                // Query to find available pilots
                const pilotQuery = `
                SELECT Pl.personel_id,Pl.sen_level 
                FROM Personels P
                INNER JOIN Pilots Pl ON P.personel_id = Pl.personel_id 
                WHERE Pl.max_range >= ${distance} AND P.veh_rest = ${plane_level}
                AND Pl.personel_id NOT IN (SELECT personel_id FROM FlightCrew INNER JOIN Flights ON FlightCrew.flight_id=Flights.flight_id
                  WHERE Flights.date_time BETWEEN ? AND ?)`;

                // Execute pilot query
                connection.query(pilotQuery, [minTime, maxTime], async (error, pilotResults) => {
                    if (error) throw error;
                    // Find the available senior,junior and trainee pilots
                    let seniorPilotIds = [];
                    let juniorPilotIds = [];
                    let traineePilotIds = [];
                    pilotResults.forEach(pilot => {
                        if (pilot.sen_level === 'S') { seniorPilotIds.push(pilot.personel_id); }
                        else if (pilot.sen_level === 'J') { juniorPilotIds.push(pilot.personel_id); }
                        else { traineePilotIds.push(pilot.personel_id); }
                    });
                    if ((seniorPilotIds.length < 1) || (juniorPilotIds.length < 1)) {
                        console.error("Cant assign to flight", flight_id, "due to limited number of available pilots.");
                        return -1;
                    }
                    let pilotsToInsert = [];
                    //Select senior pilot
                    let seniorToPush = seniorPilotIds[getRandomInt(0, seniorPilotIds.length)];
                    pilotsToInsert.push(seniorToPush);
                    let seniorIndex = seniorPilotIds.indexOf(seniorToPush);
                    if (seniorIndex !== -1) seniorPilotIds.splice(seniorIndex, 1);

                    //Select junior pilot
                    let juniorToPush = juniorPilotIds[getRandomInt(0, juniorPilotIds.length)];
                    pilotsToInsert.push(juniorToPush);
                    let juniorIndex = juniorPilotIds.indexOf(juniorToPush);
                    if (juniorIndex !== -1) juniorPilotIds.splice(juniorIndex, 1);

                    //Select at most two trainee pilots     
                    let currentAvailableCrewNum = crewCapacity - 2 - crewToInsert.length;
                    let traineeCount = 2;
                    if (currentAvailableCrewNum <= 0 || traineePilotIds.length == 0) { traineeCount = 0; }
                    else if (currentAvailableCrewNum == 1 || traineePilotIds.length == 1) { traineeCount = 1; }

                    for (let index = 0; index < traineeCount; index++) {
                        let traineeToPush = traineePilotIds[getRandomInt(0, traineePilotIds.length)];
                        pilotsToInsert.push(traineeToPush);
                        let traineeIndex = traineePilotIds.indexOf(traineeToPush);
                        if (traineeIndex !== -1) { traineePilotIds.splice(traineeIndex, 1); }
                    }
                    //Plane's crew capacity check
                    if (pilotsToInsert.length + crewToInsert.length > crewCapacity) {
                        console.error("Cant assign to flight", flight_id, "due crewCapacity being low.", crewCapacity, "<", pilotsToInsert.length + crewToInsert.length);
                        return -1;
                    }

                    // Insert crew and pilot into FlightCrew table

                    const newFlight = await flightTable.create({
                        flightNumber: flight_id,
                        destination: destination,
                        source: source,
                        duration: duration,
                        distance: distance,
                        date_time: date,
                        plane_id: plane_id,
                        shared_flight_company_id: shared_company_id,
                        shared_flight_company_name: shared_company_name,

                        crew: [],
                        pilots: [],
                        seats: []
                    });

                    crewArr = (crewArr.length == 0) ? crewToInsert : crewArr;
                    pilotArr = (pilotArr.length == 0) ? pilotsToInsert : pilotArr;

                    //MongoDB insertion
                    assignToFlight(flight_id, crewArr, pilotArr);

                    //MySQL Flight Creation
                    const flightQuery = "INSERT INTO Flights (flight_id, destination, source, duration, distance, date_time, plane_id, shared_flight_company, shared_flight_company_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);";
                    const insertResults = await new Promise((resolve, reject) => {
                        connection.query(flightQuery, [flight_id, destination, source, duration, distance, date, plane_id, shared_company_id, shared_company_name], (error, results) => {
                            if (error) {
                                console.error('Error inserting new flight: ' + error.stack);
                                reject(error);
                            }
                            else {
                                resolve(results);
                            }
                        });
                    });



                    for (let i = 0; i < pilotArr.length; i++) {
                        const pilot_id = pilotArr[i];
                        const insertQuery = `
                            INSERT INTO FlightCrew (flight_id, personel_id) 
                            VALUES ('${flight_id}', '${pilot_id}')`;
                        connection.query(insertQuery, (error) => {
                            if (error) throw error;
                        });
                    }

                    for (let index = 0; index < crewArr.length; index++) {
                        const crew_id = crewArr[index];
                        const insertQuery = `
                            INSERT INTO FlightCrew (flight_id, personel_id) 
                            VALUES ('${flight_id}', '${crew_id}')`;
                        connection.query(insertQuery, (error) => {
                            if (error) throw error;
                        });
                    }

                });
            });
        });
        return 1
    });
};

// Gather basic information about new flight 
router.post('/first', async (req, res) => {
    try {
        const { source, destination, vehicleType, date_time } = req.body;

        // Get information about source
        const locationQuery = "SELECT * FROM Locations WHERE airport_code = ?;";
        const sourceResults = await new Promise((resolve, reject) => {
            req.mysqlConnection.query(locationQuery, source, (error, results) => {
                if (error) {
                    console.error('Error executing retriving information about source location query: ' + error.stack);
                    reject(error);
                }
                else {
                    resolve(results);
                }
            });
        });

        // Get information about destination
        const destinationResult = await new Promise((resolve, reject) => {
            req.mysqlConnection.query(locationQuery, destination, (error, results) => {
                if (error) {
                    console.error('Error executing retriving information about source location query: ' + error.stack);
                    reject(error);
                }
                else {
                    resolve(results);
                }
            });
        });

        // Get Coordinate Information
        const src_lat = sourceResults[0]["latitude"];
        const src_lon = sourceResults[0]["longitude"];
        const des_lat = destinationResult[0]["latitude"];
        const des_lon = destinationResult[0]["longitude"];

        // Calculate Distance and
        const dist = calculateDistance([src_lat, src_lon, des_lat, des_lon])
        const duration = calculateDuration(dist)

        // Generate 10 random Flight ID's (pick one unique [never used before], repeat until one is found)
        let distinctFound = false;
        let flightID;
        const uniqueFlightIDs = new Set();
        const idQuery = "SELECT DISTINCT flight_id FROM (SELECT ? AS flight_id UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ?) AS new_flights WHERE new_flights.flight_id NOT IN (SELECT flight_id FROM Flights);";

        while (!distinctFound) {
            while (uniqueFlightIDs.size < 10) {
                uniqueFlightIDs.add(generateID("flight")); // This will automatically handle duplicate prevention
            }
            const idResult = await new Promise((resolve, reject) => {
                req.mysqlConnection.query(idQuery, Array.from(uniqueFlightIDs), (error, results) => {
                    if (error) {
                        console.error('Error executing retriving information about ID query: ' + error.stack);
                        reject(error);
                    }
                    else {
                        resolve(results);
                    }
                });
            });

            if (idResult.length >= 1) {
                flightID = idResult[getRandomInt(0, idResult.length)]["flight_id"]
                distinctFound = true;
            }
        }

        const maxOffset = duration * 3600 * 1000;
        var minTime = new Date(new Date(date_time).getTime() - maxOffset);
        var maxTime = new Date(new Date(date_time).getTime() + maxOffset);

        // Look for available pilot

        const pilotQuery = `
                SELECT Pl.personel_id,Pl.sen_level, Pl.max_range
                FROM Personels P
                INNER JOIN Pilots Pl ON P.personel_id = Pl.personel_id 
                WHERE Pl.max_range >= ${dist} AND P.veh_rest = ${vehicleType}
                AND Pl.personel_id NOT IN (SELECT personel_id FROM FlightCrew INNER JOIN Flights ON FlightCrew.flight_id=Flights.flight_id
                  WHERE Flights.date_time BETWEEN ? AND ?)`;



        const pilotResults = await new Promise((resolve, reject) => {
            req.mysqlConnection.query(pilotQuery, [minTime, maxTime], (error, results) => {
                if (error) {
                    console.error('Error executing SELECT query: ' + error.stack);
                    reject(error);
                } else {
                    resolve(results);
                }
            });
        });

        let pilotArray = [];

        pilotResults.forEach(element => {


            let personel_id = element["personel_id"]
            let sen_level = element["sen_level"]
            let max_range = element["max_range"]

            let temp = {
                "personel_id": personel_id,
                "sen_level": sen_level,
                "max_range": max_range
            }
            pilotArray.push(temp)
        });

        if (pilotResults.length == 0) {
            res.status(404).json({ error: 'There is no available pilot for these conditions please change your parameters' });
            return
        }


        // Look for available crew

        const crewQuery = `
                SELECT C.personel_id,C.att_type, P.veh_rest
                FROM Personels P 
                INNER JOIN CabinCrew C ON P.personel_id=C.personel_id
                WHERE P.veh_rest >= ${vehicleType}
                AND C.personel_id NOT IN (SELECT personel_id FROM FlightCrew INNER JOIN Flights ON FlightCrew.flight_id=Flights.flight_id
                    WHERE Flights.date_time BETWEEN ? AND ?)`;



        const crewResults = await new Promise((resolve, reject) => {
            req.mysqlConnection.query(crewQuery, [minTime, maxTime], (error, results) => {
                if (error) {
                    console.error('Error executing SELECT query: ' + error.stack);
                    reject(error);
                } else {
                    resolve(results);
                }
            });
        });

        let crewArray = [];


        crewResults.forEach(element => {


            let personel_id = element["personel_id"]
            let att_type = element["att_type"]
            let veh_rest = element["veh_rest"]

            let temp = {
                "personel_id": personel_id,
                "att_type": att_type,
                "veh_rest": veh_rest
            }
            crewArray.push(temp)
        });

        if (crewResults.length == 0) {
            res.status(404).json({ error: 'There is no available crew for these conditions please change your parameters' });
            return
        }

        // Look for Available Plane

        const planeQuery = `SELECT plane_id FROM Planes WHERE plane_id NOT IN (SELECT plane_id FROM Flights WHERE date_time BETWEEN ? AND ? AND level = ${vehicleType})`

        const planeResults = await new Promise((resolve, reject) => {
            req.mysqlConnection.query(planeQuery, [minTime, maxTime], (error, results) => {
                if (error) {
                    console.error('Error executing SELECT query: ' + error.stack);
                    reject(error);
                } else {
                    resolve(results);
                }
            });
        });


        let plane_id

        if (planeResults.length == 0) {
            res.status(404).json({ error: 'There is no available plane for these conditions please change your parameters' });
            return
        }
        else {
            plane_id = planeResults[getRandomInt(0, planeResults.length)]["plane_id"]
        }

        res.json({
            flightID: flightID,
            plane_id: plane_id,
            duration: duration,
            distance: dist,
            pilots: pilotArray,
            crews: crewArray,
            nextStepUrl: `/second`,
        });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while creating the flight.' });
        return
    }


});
function formatDateTime(isoString) {
    const date = new Date(isoString);

    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();

    let hours = date.getUTCHours() + 3;
    if (hours >= 24) {
        hours -= 24;
        date.setUTCDate(date.getUTCDate() + 1);
    }
    hours = String(hours).padStart(2, '0');

    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');

    return `${year}-${month}-${date.getUTCDate().toString().padStart(2, '0')} ${hours}:${minutes}:${seconds}`;
}



// Post all information to database about new flight
router.post('/second', async (req, res) => {
    try {

        let pilotArr = req.body.pilots;
        let crewArr = req.body.crew;
        let flight_id = req.body.flight_number;
        let duration = req.body.duration;
        let distance = req.body.distance;
        let date = formatDateTime(req.body.date);
        let plane_level = req.body.vehicleType;
        let plane_id = req.body.planeID;
        let shared_company_id = req.body.shared_flight_company_id;
        let shared_company_name = req.body.shared_flight_company_name;
        let source = req.body.source;
        let destination = req.body.destination;

        const result = assignCrewAndPilotsToFlights(req.mysqlConnection, pilotArr, crewArr, flight_id, duration, distance, date, plane_level, plane_id, shared_company_id, shared_company_name, source, destination)
        if (result == -1) {
            res.status(404).json({ error: "We are not able to make a valid assignment with the given conditions. Please change your parameters and try again." })
        }
        else {
            res.status(201).json({ message: `Flight ${flight_id} created successfully.` })
        }

    } catch (error) {
        res.status(500).json({ error: 'An error occurred while retrieving flight details.' });
    }
});



module.exports = router;