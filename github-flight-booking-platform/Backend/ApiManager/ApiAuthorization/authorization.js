const { crewTable } = require("../../Models/CabinCrew.js")
const { pilotTable } = require("../../Models/Pilot.js")
const { passengerTable } = require("../../Models/Passenger.js")
const { adminTable } = require("../../Models/Admin.js")
const { search } = require("../routes/classRoutes/passengerRoute.js")

async function isAdmin(req, res, searchID) {
    let result
    try {
        //console.log(searchID);
        result = await adminTable.findOne({ "firebase_id": searchID });
        if (result != null && result.firebase_id != null) { 
            req.admin = true; 
            return result
        }
    } catch (error) {
        console.log(`An error occured during check operation  for admin table: ${error}`);
    }
    return null
}

async function isPilot(req, res, searchID) {
    let result
    try {
        result = await pilotTable.findOne({ "firebase_id": searchID });
        if (result != null && result.firebase_id != null) { 
            req.pilot = true; 
            return result
        }

    } catch (error) {
        console.log(`An error occured during check operation  for pilot table: ${error}`);
    }
    return null
}

async function isCrew(req, res, searchID) {
    try {
        const result = await crewTable.findOne({ "firebase_id": searchID });
        if (result != null && result.firebase_id != null) {
            req.crew = true;
            return result
        } else {
            req.crew = false;
        }
        return null;
    } catch (error) {
        console.log(`An error occurred during check operation for crew table: ${error}`);
        res.status(500).send("Internal Server Error");
    }
}

// 1- admin access required 
// give permission  to admin only
const adminAccess = async (req, res, next) => {
    let admin = await isAdmin(req, res, req.user.uid);
    if (!admin) // if it is not an admin
    {
        return res.status(401).json({ msg: 'Authorization denied' });
    }
    next();
};

// 2- crew member access required
// give permission to crew member or above (pilot, crew member and admin)
const crewAccess = async (req, res, next) => {
    let admin = await isAdmin(req, res, req.user.uid);
    let crew = await isCrew(req, res, req.user.uid);
    if (!(admin ||crew )) // if it is neither admin nor crew 
    {
        return res.status(401).json({ msg: 'Authorization denied' });
    }
    next();
};

// 3- passenger exclusive
// give permission to admin or passengers
const passengerAccess = async (req, res, next) => {
    let crew = await isCrew(req, res, req.user.uid);
    if (crew)  
    {
        return res.status(401).json({ msg: 'Authorization denied' });
    }
    next();
};

module.exports = {
    passengerAccess,
    crewAccess,
    adminAccess
};