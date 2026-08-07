const express = require('express')
const router = express.Router()
const { crewTable } = require("../../../Models/CabinCrew")

const authentication = require("../../ApiAuthentication/verifyToken.js");
const { adminAccess } = require('../../ApiAuthorization/authorization.js');


const getCabinCrew = async (req, res, next) => {
    let crew
    try {
        crew = await crewTable.findOne({ "crewID": req.params.crewid })
        if (!crew) {
            return res.status(404).json({ message: `No crew attendant with ID ${req.params.crewid} can be found.` })
        }
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
    res.crew = crew
    next()
}

//Getting all cabinCrew
router.get('/', async (req, res) => {
    try {
        const cabinCrew = await crewTable.find(); // Await the result of crewTable.find()
        res.json(cabinCrew);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


//Getting one cabinCrew

router.get('/:crewid', authentication, adminAccess, getCabinCrew, async (req, res) => {

    res.send(res.crew)
})

//Creating a cabinCrew
router.post('/', async (req, res) => {

    // Check if any Crew Attendant already exists with the given ID
    const alreadyExisting = await crewTable.findOne({ "crewID": req.body.crewID });
    if (alreadyExisting != null) {
        res.status(409).json({ message: `A crew attendant with ID ${req.body.crewID} already exists.` })
    }
    else {
        try {

            const newCabinCrew = await crewTable.create({
                crewID: req.body.crewID,
                name: req.body.name,
                age: req.body.age,
                gender: req.body.gender,
                nationality: req.body.nationality, // Assign a default value if nationality is null
                attendant_type: req.body.attendant_type,
                veh_rest: req.body.veh_rest || 0, // Assign a default value if veh_rest is null
                email: req.body.email || 'Unknown', // Assign a default value if email is null
                knownLanguages: req.body.knownLanguages || [], // Assign an empty array if knownLanguages is null
                menu: req.body.menu || [],
                firebase_id: req.body.firebase_id,
                flights: req.body.flights
            });


            // Insert as personel into MySQL database
            const personelQuery = `INSERT INTO Personels (personel_id, name, age, gender, nationality, veh_rest, email, firebase_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
            const personelValues = [req.body.crewID, req.body.name, req.body.age, req.body.gender, req.body.nationality, req.body.veh_rest, req.body.email, req.body.firebase_id];

            await req.mysqlConnection.query(personelQuery, personelValues, (error, results) => {
                if (error) {
                    console.error('Error inserting data into MySQL:', error);
                    return res.status(500).json({ message: 'Error inserting data into MySQL Personel Table.' });
                }

            });

            // Insert as Cabin Attendant into MySQL database
            const crewQuery = `INSERT INTO CabinCrew (personel_id, att_type) VALUES (?, ?)`;
            const crewValues = [req.body.crewID, req.body.attendant_type];
            await req.mysqlConnection.query(crewQuery, crewValues, (error, results) => {
                if (error) {
                    console.error('Error inserting data into MySQL:', error);
                    return res.status(500).json({ message: 'Error inserting data into MySQL CabinCrew Table.' });
                }

            });

            const languageQuery = `INSERT INTO KnownLanguages (personel_id, language) VALUES (?, ?)`;
            for (let languageIdx in req.body.knownLanguages) {
                await req.mysqlConnection.query(languageQuery, [req.body.crewID, req.body.knownLanguages[languageIdx]], (error, results) => {
                    if (error) {
                        console.error('Error inserting data into MySQL:', error);
                        return res.status(500).json({ message: 'Error inserting data into MySQL KnownLanguages Table.' });
                    }

                });
            }

            if (req.body.attendant_type == "C") {
                const menuQuery = `INSERT INTO ChefsMenus (chef_id, menu_id) VALUES (?, ?)`;
                for (let menuIdx in req.body.menu) {
                    await req.mysqlConnection.query(menuQuery, [req.body.crewID, req.body.menu[menuIdx]], (error, results) => {
                        if (error) {
                            console.error('Error inserting data into MySQL:', error);
                            return res.status(500).json({ message: 'Error inserting data into MySQL ChefsMenus Table.' });
                        }

                    });
                }
            }

            // Insert language information into MySQL Database

            res.status(201).json(newCabinCrew);

        } catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
});


//Updating a cabinCrew
router.patch('/:crewid', getCabinCrew, async (req, res) => {
    if (req.body.name != null) {
        res.crew.name = req.body.name


        const updateQuery = `UPDATE Personels SET name = ? WHERE personel_id = ?`;
        // const updateQuery = `UPDATE CabinCrew SET name = ?, age = ?, gender = ?, nationality = ?, attendant_type = ?, veh_rest = ?, email = ?, knownLanguages = ?, menu = ? WHERE crewID = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.name, req.params.crewid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }

        });
    }
    if (req.body.age != null) {
        res.crew.age = req.body.age

        const updateQuery = `UPDATE Personels SET age = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.age, req.params.crewid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }

        });

    }
    if (req.body.gender != null) {
        res.crew.gender = req.body.gender

        const updateQuery = `UPDATE Personels SET gender = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.gender, req.params.crewid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }

        });

    }
    if (req.body.nationality != null) {
        res.crew.nationality = req.body.nationality

        const updateQuery = `UPDATE Personels SET nationality = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.nationality, req.params.crewid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }

        });

    }
    if (req.body.email != null) {
        res.crew.email = req.body.email

        const updateQuery = `UPDATE Personels SET email = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.email, req.params.crewid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }

        });

    }
    if (req.body.veh_rest != null) {
        res.crew.veh_rest = req.body.veh_rest

        const updateQuery = `UPDATE Personels SET veh_rest = ? WHERE personel_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.veh_rest, req.params.crewid], (error, results) => {
            if (error) {
                console.error('Error updating Personel in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
            }

        });

    }

    // if (req.body.attendant_type != null) {
    //     res.crew.attendant_type = req.body.attendant_type
    // attendant type değişirse menu eklemek veya çıkarmak gerekebilir kolay olması için bırakıyorum
    //     const updateQuery = `UPDATE CabinCrew SET att_type = ? WHERE personel_id = ?`;
    //     await req.mysqlConnection.query(updateQuery, [req.body.veh_rest, req.params.crewid], (error, results) => {
    //         if (error) {
    //             console.error('Error updating Personel in MySQL:', error);
    //             return res.status(500).json({ message: 'Error updating Personel in MySQL.' });
    //         }
    //         console.log(`Attendant typ for Personel with ID ${req.params.crewid} is updated in MySQL.`);
    //     });
    // }

    // Buraları da çıkardım çünkü mongo da kolay ama sql de 
    // daha detaylı yapmak lazım kolay tutmaya çalışıyorum

    // if (req.body.knownLanguages != null) {
    //     res.crew.knownLanguages = req.body.knownLanguages
    // }
    // if (req.body.menu != null) {
    //     res.crew.menu = req.body.menu
    // }

    try {
        // Mongo Update
        const updatedCabinCrew = await res.crew.save()
        res.json(updatedCabinCrew)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
})

// Deleting a cabinCrew
router.delete('/:crewid', getCabinCrew, async (req, res) => {
    try {

        const alreadyExisting = await crewTable.findOne({ "crewID": req.params.crewid });
        if (alreadyExisting == null) {
            res.status(404).json({ message: `A crew attendant with ID ${req.params.crewid} cannot be found for deletion.` })
        }
        else {
            // Delete from Mongo Database
            const result = await crewTable.deleteOne({ "crewID": req.params.crewid });
            if (result.deletedCount === 1) {

            }

            // Delete from MySQL Database
            const deleteCrewQuery = `DELETE FROM Personels WHERE personel_id LIKE '${req.params.crewid}%'`
            await req.mysqlConnection.query(deleteCrewQuery, (error, results) => {
                if (error) {
                    console.error('Error deleting Personel from MySQL:', error);
                    return res.status(500).json({ message: 'Error deleting Personel from MySQL.' });
                }

            });
        }

        return res.json({ message: `Deleted CabinCrew with ID ${req.params.crewid}.` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


module.exports = router