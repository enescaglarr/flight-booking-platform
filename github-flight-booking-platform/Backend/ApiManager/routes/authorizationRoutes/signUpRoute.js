//Creating a passenger
//Sign Up will be handled here

const express = require('express')
const router = express.Router()
const { passengerTable } = require("../../../Models/Passenger.js")
const { getRandomInt, generateID } = require("../../../helper_functions.js")

const auth = require("../../ApiAuthentication/verifyToken")

router.post('/', auth, async (req, res) => {
    console.log(req.user.uid);
    console.log(req.body);


    // Generate 10 random Flight ID's (pick one unique [never used before], repeat until one is found)
    let distinctFound = false;
    let passengerID;
    const uniquePassengerIDs = new Set();
    const idQuery = "SELECT DISTINCT passenger_id FROM (SELECT ? AS passenger_id UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ? UNION ALL SELECT ?) AS new_passenger WHERE new_passenger.passenger_id NOT IN (SELECT passenger_id FROM Passengers);";

    while (!distinctFound) {
        while (uniquePassengerIDs.size < 10) {
            uniquePassengerIDs.add(generateID("passenger")); // This will automatically handle duplicate prevention
        }
        const idResult = await new Promise((resolve, reject) => {
            req.mysqlConnection.query(idQuery, Array.from(uniquePassengerIDs), (error, results) => {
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
            passengerID = idResult[getRandomInt(0, idResult.length)]["passenger_id"]
            distinctFound = true;
        }
    }

    let nationality = req.body.nationality.charAt(0).toUpperCase() + req.body.nationality.slice(1).toLowerCase();

    // Check if any Passenger already exists with the given ID
    const alreadyExisting = await passengerTable.findOne({ "passenger_id": passengerID });
    if (alreadyExisting != null) {
        res.status(409).json({ message: `A Passenger with ID ${passengerID} already exists.` })
    }
    else {
        try {
            // Insert into MongoDB
            const newPassenger = await passengerTable.create({
                passenger_id: passengerID,
                name: req.body.name,
                age: req.body.age,
                gender: req.body.gender,
                nationality: nationality,
                parent1: null,
                parent2: null,
                email: req.body.email,
                budget: 1000,
                firebase_id: req.user.uid
            });



            const insertPassengerQuery = "INSERT INTO Passengers (passenger_id, name, age, gender, nationality, parentID1, parentID2, email, budget, firebase_id) VALUES (?,?,?,?,?,?,?,?,?,?);"
            await new Promise((resolve, reject) => {
                req.mysqlConnection.query(insertPassengerQuery, [passengerID, req.body.name, req.body.age, req.body.gender, nationality, null, null, req.body.email, 1000, req.user.uid], (error, results) => {
                    if (error) {
                        console.error('Error executing INSERT query: ' + error.stack);
                        reject(error);
                    }
                    else {
                        console.log(`Passenger with ID ${req.body.passenger_id} is inserted into MySQL database.`);
                        resolve(results);
                    }
                });
            });

            res.status(201).json(newPassenger)

        } catch (err) {
            res.status(400).json({ message: err.message });
        }
    }

})

module.exports = router