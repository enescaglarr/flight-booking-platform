const express = require('express')
const router = express.Router()
const { pilotTable } = require("../../../Models/Pilot")


const getPilot = async (req, res, next) => {
    let pilot
    try {
        pilot = await pilotTable.findOne({ "pilotID": req.params.pilotid })
        if (!pilot) {
            return res.status(404).json({ message: `No Pilot with ID ${req.params.pilotid} can be found.` })
        }
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
    res.pilot = pilot
    next()
}

//Getting all Pilots
router.get('/', async (req, res) => {
    try {
        const pilots = await pilotTable.find(); // Await the result of pilotTable.find()
        res.json(pilots);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


//Getting one cabinCrew
router.get('/:pilotid', getPilot, async (req, res) => {

    res.send(res.pilot)
})

//Creating a cabinCrew
router.post('/', async (req, res) => {

    // Check if any Crew Attendant already exists with the given ID
    const alreadyExisting = await pilotTable.findOne({ "pilotID": req.body.pilotID });
    if (alreadyExisting != null) {
        res.status(409).json({ message: `A Pilot with ID ${req.body.pilotID} already exists.` })
    }
    else {
        try {
            // Insert into MongoDB

            console.log(`req.body.max_range ${req.body.max_range}`);
            const newPilot = await pilotTable.create({
                pilotID: req.body.pilotID,
                name: req.body.name,
                age: req.body.age,
                gender: req.body.gender,
                nationality: req.body.nationality, // Assign a default value if nationality is null
                sen_level: req.body.sen_level || 0, // Assign a default value if veh_rest is null
                veh_rest: req.body.veh_rest || 0, // Assign a default value if veh_rest is null
                maxRange: req.body.max_range || 0, // Assign 0 as default value if maxRange is not provided
                email: req.body.email || 'Unknown', // Assign a default value if email is null
                knownLanguages: req.body.knownLanguages || [], // Assign an empty array if knownLanguages is null
                flights: req.body.flights || [],
                firebase_id: req.body.firebase_id
            });

            // Insert as personel into MySQL database
            const personelQuery = `INSERT INTO Personels (personel_id, name, age, gender, nationality, veh_rest, email, firebase_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
            const personelValues = [req.body.pilotID, req.body.name, req.body.age, req.body.gender, req.body.nationality, req.body.veh_rest, req.body.email, req.body.firebase_id];

            await req.mysqlConnection.query(personelQuery, personelValues, (error, results) => {
                if (error) {
                    console.error('Error inserting data into MySQL:', error);
                    return res.status(500).json({ message: 'Error inserting data into MySQL Personel Table.' });
                }
                console.log('Data inserted into Personel Table');
            });

            // Insert as Pilot into MySQL database
            const pilotQuery = `INSERT INTO Pilots (personel_id, sen_level, max_range) VALUES (?, ?, ?)`;
            const pilotValues = [req.body.pilotID, req.body.sen_level, req.body.max_range];
            await req.mysqlConnection.query(pilotQuery, pilotValues, (error, results) => {
                if (error) {
                    console.error('Error inserting data into MySQL:', error);
                    return res.status(500).json({ message: 'Error inserting data into MySQL Pilots Table.' });
                }
            });

            // Insert language information into MySQL Database
            const languageQuery = `INSERT INTO KnownLanguages (personel_id, language) VALUES (?, ?)`;
            for (let languageIdx in req.body.knownLanguages) {
                await req.mysqlConnection.query(languageQuery, [req.body.pilotID, req.body.knownLanguages[languageIdx]], (error, results) => {
                    if (error) {
                        console.error('Error inserting data into MySQL:', error);
                        return res.status(500).json({ message: 'Error inserting data into MySQL KnownLanguages Table.' });
                    }

                });
            }

            res.status(201).json(newPilot);

        } catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
});


//Updating a pilot
router.patch('/:pilotid', getPilot, async (req, res) => {
    if (req.body.name != null) {
        res.pilot.name = req.body.name

        const updateQuery = `UPDATE Personels SET name = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.name, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Name information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });
    }
    if (req.body.age != null) {
        res.pilot.age = req.body.age

        const updateQuery = `UPDATE Personels SET age = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.age, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Age information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });
    }
    if (req.body.gender != null) {
        res.pilot.gender = req.body.gender

        const updateQuery = `UPDATE Personels SET gender = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.gender, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Gender information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });
    }
    if (req.body.nationality != null) {
        res.pilot.nationality = req.body.nationality

        const updateQuery = `UPDATE Personels SET nationality = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.nationality, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Nationality information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });
    }
    if (req.body.sen_level != null) {
        res.pilot.sen_level = req.body.sen_level

        const updateQuery = `UPDATE Personels SET nationality = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.nationality, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Nationality information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });
    }
    if (req.body.veh_rest != null) {
        res.pilot.veh_rest = req.body.veh_rest

        const updateQuery = `UPDATE Personels SET veh_rest = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.veh_rest, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Vehicle restriction information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });
    }

    if (req.body.email != null) {
        res.pilot.email = req.body.email

        const updateQuery = `UPDATE Personels SET email = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.email, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Email information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });

    }
    if (req.body.max_range != null) {
        res.pilot.max_range = req.body.max_range

        const updateQuery = `UPDATE Pilots SET veh_rest = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.max_range, req.params.pilotid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }
            console.log(`Max range information for Personel with ID ${req.params.pilotid} is updated in MySQL.`);
        });
    }


    try {
        // Mongo Update
        const updatedPilot = await res.pilot.save()
        res.json(updatedPilot)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
})

// Deleting a cabinCrew
router.delete('/:pilotid', getPilot, async (req, res) => {
    try {

        const alreadyExisting = await pilotTable.findOne({ "pilotID": req.params.pilotid });
        if (alreadyExisting == null) {
            res.status(404).json({ message: `A Pilot with ID ${req.params.pilotid} cannot be found for deletion` })
        }
        else {
            // Delete from Mongo Database
            const result = await pilotTable.deleteOne({ "pilotID": req.params.pilotid });
            if (result.deletedCount === 1) {
                console.log(`Pilot with ID ${req.params.pilotid} deleted successfully from Mongo.`);
            }

            // Delete from MySQL Database
            const deletePilotQuery = `DELETE FROM Personels WHERE personel_id LIKE '${req.params.pilotid}%'`
            await req.mysqlConnection.query(deletePilotQuery, (error, results) => {
                if (error) {
                    console.error('Error deleting Personel from MySQL:', error);
                    return res.status(500).json({ message: 'Error deleting Personel from MySQL.' });
                }
                console.log(`Personel deleted with ID ${req.params.pilotid}.`);
            });
        }

        return res.json({ message: `Deleted Pilot with ID ${req.params.pilotid}.` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


module.exports = router