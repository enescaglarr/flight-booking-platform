const express = require('express')
const router = express.Router()
const { passengerTable } = require("../../../Models/Passenger.js")



const getPassenger = async (req, res, next) => {
    let passenger
    try {
        passenger = await passengerTable.findOne({ "passenger_id": req.params.passenger_id })
        if (!passenger) {
            return res.status(404).json({ message: `Passenger with ID ${req.params.passenger_id} is not found.` })
        }
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
    res.passenger = passenger
    next()
}


//Getting all passengers
router.get('/', async (req, res) => {
    try {
        const passengers = await passengerTable.find()
        res.json(passengers)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }

})

//Getting one passenger
router.get('/:passenger_id', getPassenger, async (req, res) => {
    res.send(res.passenger)
})



//Updating a passenger
router.patch('/:passenger_id', getPassenger, async (req, res) => {
    if (req.body.parent1 != null) {
        res.passenger.parent1 = req.body.parent1


        const parentValid = await passengerTable.findOne({ "passenger_id": req.body.parent1 })
        if (parentValid == null) // if there is no such passenger to be the parent
        {
            res.status(404).json({ message: `Parent with ID ${req.body.parent1} cannot be found. Update failed. Please check again.` })
            console.log("Cannot update parentID1 information.");
            return
        }
        const updateQuery = `UPDATE Passengers SET parentID1 = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.parent1, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Parent1 information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }
    if (req.body.parent2 != null) {
        res.passenger.parent2 = req.body.parent2

        const parentValid = await passengerTable.findOne({ "passenger_id": req.body.parent2 })
        if (parentValid == null) // if there is no such passenger to be the parent
        {
            res.status(404).json({ message: `Parent with ID ${req.body.parent2} cannot be found. Update failed. Please check again.` })
            console.log("Cannot update parentID2 information.");
            return
        }

        const updateQuery = `UPDATE Passengers SET parentID2 = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.parent2, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Parent2 information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }
    
    
    if (req.body.name != null) {
        res.passenger.name = req.body.name

        const updateQuery = `UPDATE Passengers SET name = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.name, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Name information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }
    if (req.body.age != null) {
        res.passenger.age = req.body.age

        const updateQuery = `UPDATE Passengers SET age = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.age, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Age information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }
    if (req.body.gender != null) {
        res.passenger.gender = req.body.gender

        const updateQuery = `UPDATE Passengers SET gender = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.gender, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Gender information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }
    if (req.body.nationality != null) {
        res.passenger.nationality = req.body.nationality

        const updateQuery = `UPDATE Passengers SET nationality = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.nationality, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Nationality information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }
    
    if (req.body.email != null) {
        res.passenger.email = req.body.email

        const updateQuery = `UPDATE Passengers SET email = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.email, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Email information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }
    if (req.body.budget != null) {
        res.passenger.budget = req.body.budget

        const updateQuery = `UPDATE Passengers SET budget = ? WHERE passenger_id = ?`;
        await req.mysqlConnection.query(updateQuery, [req.body.budget, req.params.passenger_id], (error, results) => {
            if (error) {
                console.error('Error updating Passenger in MySQL:', error);
                return res.status(500).json({ message: 'Error updating Passenger in MySQL.' });
            }
            console.log(`Budget information for Passenger with ID ${req.params.passenger_id} is updated in MySQL.`);
        });
    }

    try {
        const updatedPassenger = await res.passenger.save()
        res.json(updatedPassenger)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }


})

//Deleting a passenger
router.delete('/:passenger_id', getPassenger, async (req, res) => {
    try {
        const alreadyExisting = await passengerTable.findOne({ "passenger_id": req.params.passenger_id });
        if (alreadyExisting == null) {
            res.status(404).json({ message: `A Passenger with ID ${req.params.passenger_id} cannot be found for deletion` })
        }
        else {
            // Delete from Mongo Database
            const result = await passengerTable.deleteOne({ "passenger_id": req.params.passenger_id });
            if (result.deletedCount === 1) {
                console.log(`Passenger with ID ${req.params.passenger_id} deleted successfully from Mongo.`);
            }

            // Delete from MySQL Database
            const deletePassengerQuery = `DELETE FROM Passengers WHERE passenger_id LIKE '${req.params.passenger_id}%'`
            await req.mysqlConnection.query(deletePassengerQuery, (error, results) => {
                if (error) {
                    console.error('Error deleting Passenger from MySQL:', error);
                    return res.status(500).json({ message: 'Error deleting Passenger from MySQL.' });
                }
                console.log(`Passenger deleted with ID ${req.params.passenger_id} from MySQL.`);
            });
        }

        return res.json({ message: `Deleted Passenger with ID ${req.params.passenger_id}.` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})


module.exports = router