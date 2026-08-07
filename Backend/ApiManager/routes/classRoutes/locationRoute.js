const express = require('express')
const router = express.Router()
const { locationTable } = require("../../../Models/Location")
//////////////////////////////////////////////////////////////


const getLocation = async (req, res, next) => {
    let location
    try {
        location = await locationTable.findOne({ "airport_code": req.params.airport_code })
        if (!location) {
            return res.status(404).json({ message: `No location with Airport code ${req.params.crewid} can be found.` })
        }
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
    res.flightLocation = location
    next()
}

router.get('/', async (req, res) => {
    try {
        const locations = await locationTable.find();
        res.json(locations);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:airport_code', getLocation, async (req, res) => {
    res.send(res.flightLocation)
})
/////
router.post('/', async (req, res) => {

    // Check if any 
    const alreadyExisting = await locationTable.findOne({ "airport_code": req.body.airport_code });
    if (alreadyExisting != null) {
        res.status(409).json({ message: `A location with airport code ${req.body.airport_code} already exists.` })
    }
    else {
        try {
            const newlocation = await locationTable.create({
                country_name: req.body.country_name,
                city_name: req.body.city_name,
                airport_name: req.body.airport_name,
                airport_code: req.body.airport_code,
                latitude: req.body.latitude,
                longitude: req.body.longitude,
            });


            // Insert  into MySQL database
            const LocationQuery = `INSERT INTO Locations (country_name, city_name, airport_name, airport_code, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)`;
            const LocationValues = [req.body.country_name, req.body.city_name, req.body.airport_name, req.body.airport_code, req.body.latitude, req.body.longitude];

            await req.mysqlConnection.query(LocationQuery, LocationValues, (error, results) => {
                if (error) {
                    console.error('Error inserting data into MySQL:', error);
                    return res.status(500).json({ message: 'Error inserting data into MySQL Locations Table.' });
                }
                console.log('Data inserted into Locations Table');
            });


            res.status(201).json(newlocation);

        } catch (err) {
            res.status(400).json({ message: err.message });
        }

    }
});
router.patch('/:airport_code', getLocation, async (req, res) => {
    if (req.body.airport_name != null) {
        res.flightLocation.airport_name = req.body.airport_name


        const updateQuery = `UPDATE Locations SET airport_name = ? WHERE airport_code = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.airport_name, req.params.airport_code], (error, results) => {
            if (error) {
                console.error('Error updating Locations in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Locations in MySQL.' });
            }
            console.log(`Name information for Locations with airport_code ${req.params.airport_code} is updated in MySQL.`);
        });
    }
    try {
        // Mongo Update
        const updatedflightLocation = await res.flightLocation.save()
        res.json(updatedflightLocation)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
})


module.exports = router


/////////////////////////////////////////////


