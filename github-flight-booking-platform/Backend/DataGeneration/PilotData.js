const h = require('../helper_functions')

// Import the initializeConnection function from the database module
const { connectToDatabase, executeWithConnection } = require('../DatabaseConnection/sql-connection');

const { Mongoose_Connection, mongoose } = require("../DatabaseConnection/mongo-connection");
const { PilotClass, insertPilot, pilotTable, generatePilotData } = require("../Models/Pilot");



/* Main Start */


// Function to perform database operations


async function pilotDatabaseOperations() {
    try {
        // Establish database connection
        const connection = await connectToDatabase();


        const mode = "i"; // Possible values are 'i' for insert and 'd' for delete 
        var queryToComplete = 120; // Use this variable to limit how many instances you want to insert


        if (mode == "d") {
            queryToComplete = 1;

            deleteQueries =
                [
                    "DELETE FROM Pilots WHERE personel_id LIKE 'P%'",
                    "DELETE FROM Personels WHERE personel_id LIKE 'P%'",
                    "DELETE FROM KnownLanguages WHERE personel_id LIKE 'P%'"
                ]

            for (const query of deleteQueries) {
                connection.query(query, null, (error, results) => {
                    if (error) {
                        console.error('Error executing INSERT query: ' + error.stack);
                        return;
                    }
                });

            }

            pilotTable.deleteMany({});

        }
        else if (mode == "i") {

            const personelInsertQuery = "INSERT INTO Personels SET ?;"
            const pilotInsertQuery = "INSERT INTO Pilots SET ?;"
            const languageInsertQuery = "INSERT INTO KnownLanguages (personel_id, language) VALUES (?, ?);"


            const IDSet = new Set();
            while (IDSet.size < queryToComplete) {
                const pilotID = h.generateID("pilot");
                IDSet.add(pilotID);
            }

            var IDArr = Array.from(IDSet);

            for (var i = 0; i < queryToComplete; i++) {

                var pilotID = IDArr[i];
                const { personelDict, pilotDict, languagesSpoken } = generatePilotData(pilotID);

                connection.query(personelInsertQuery, personelDict, (error, results) => {
                    if (error) {
                        console.error('Error executing INSERT query: ' + error.stack);
                        return;
                    }

                });

                connection.query(pilotInsertQuery, pilotDict, (error, results) => {
                    if (error) {
                        console.error('Error executing INSERT query: ' + error.stack);
                        return;
                    }
                });

                languagesSpoken.forEach(language => {
                    connection.query(languageInsertQuery, [pilotID, language], (error, results) => {
                        if (error) {
                            console.error('Error executing INSERT query: ' + error.stack);
                            return;
                        }
                    });
                });



                let pilotInstance = new PilotClass(pilotID, personelDict["name"], personelDict["age"], personelDict["gender"], pilotDict["sen_level"], personelDict["veh_rest"], personelDict["nationality"], pilotDict["max_range"], personelDict["email"], languagesSpoken, []);
                insertPilot(pilotInstance);

            }
        }


    } catch (error) {
        console.error('Error establishing database connection:', error);
        // Handle error
    }
}

pilotDatabaseOperations();