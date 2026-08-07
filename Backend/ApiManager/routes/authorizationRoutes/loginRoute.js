const express = require('express')
const router = express.Router()
const { crewTable } = require("../../../Models/CabinCrew.js")
const { pilotTable } = require("../../../Models/Pilot.js")
const { passengerTable } = require("../../../Models/Passenger.js")
const { adminTable } = require("../../../Models/Admin.js")

const auth = require("../../ApiAuthentication/verifyToken.js")


async function isAdmin(req, res, searchID) {
    let result
    try {
        result = await adminTable.findOne({ "firebase_id": searchID });
        if (result) { req.admin = true; }
    } catch (error) {
        console.log(`An error occured during check operation  for admin table: ${error}`);
    }
    return result
}

async function isPilot(req, res, searchID) {
    let result
    try {
        result = await pilotTable.findOne({ "firebase_id": searchID });
        if (result) { req.pilot = true; }

    } catch (error) {
        console.log(`An error occured during check operation  for pilot table: ${error}`);
    }
    return result
}

async function isCrew(req, res, searchID) {
    let result
    try {
        result = await crewTable.findOne({ "firebase_id": searchID });
        if (result) { req.crew = true; }

    } catch (error) {
        console.log(`An error occured during check operation for crew table: ${error}`);
    }
    return result
}

async function isPassenger(req, res, searchID) {
    let result
    try {
        result = await passengerTable.findOne({ "firebase_id": searchID });
        if (result) { req.passenger = true; }

    } catch (error) {
        console.log(`An error occured during check operation for crew table: ${error}`);
    }
    return result
}




async function query(connection, table, param)
{
    const infoQuery = `SELECT name, age FROM ${table} WHERE firebase_id = '${param}';`
    const infoResult = await new Promise((resolve, reject) => {
        connection.query(infoQuery, (error, results) => {
            if (error) {
                console.error('Error executing retriving information about info query: ' + error.stack);
                reject(error);
            }
            else {
                resolve(results);
            }
        });
    });

    const row = infoResult[0];
    let name = row["name"];
    let age = row["age"];
    
    return [name, age]
}



//Getting the Type of the Person With Given Firebase ID
router.get('/', auth, async (req, res) => {
    try {
        const searchID = req.user.uid;

        req.admin = false;
        req.pilot = false;
        req.crew = false;
        req.passenger = false;

        result = await isAdmin(req, res, searchID);
        if (result != null) {
            
            return res.status(200).json({ role: "admin", name: "Admin", age: 25 });
        }
        // Not in admin, continue searching

        result = await isPilot(req, res, searchID);
        if (result != null) {

            let ret = await query(req.mysqlConnection, "Personels", searchID)

            let name = ret[0];
            let age = ret[1];

            return res.status(200).json({ role: "pilot", name: name, age: age });
        }
        // Not in pilot, continue searching

        result = await isCrew(req, res, searchID);
        if (result != null) {

            let ret = await query(req.mysqlConnection, "Personels", searchID)

            let name = ret[0];
            let age = ret[1];

            return res.status(200).json({ role: "crew", name: name, age: age });
        }
        // Not in crew, continue searching

        result = await isPassenger(req, res, searchID);
        if (result != null) {

            let ret = await query(req.mysqlConnection, "Passengers", searchID)

            let name = ret[0];
            let age = ret[1];

            return res.status(200).json({ role: "passenger", name: name, age: age });

        }
        // Not in Passenger, return error message

        return res.status(404).json({ role: "No person found with the given firebase_id. Please check the given information", name : null, age : null });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})


module.exports = router