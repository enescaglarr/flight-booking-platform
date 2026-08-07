const { connectToDatabase, executeWithConnection } = require('../DatabaseConnection/sql-connection');
const { insertAdmin} = require('../Models/Admin');
const { mongoose } = require("../DatabaseConnection/mongo-connection");

async function insertAdminToDatabase() {
    const sqlConnection = await connectToDatabase();
    const adminInsertQuery = "INSERT INTO Admins (firebase_id) VALUES (?);";
    const fid = "LEPQWvDQDmRlgnFwq8guCOvBwEG2"; // Enter the Firebase ID would like to insert into database

    try {
        await new Promise((resolve, reject) => {
            sqlConnection.query(adminInsertQuery, fid, (err, results) => {
                if (err) {
                    reject(err); // Failed to execute the query
                    return;
                }
                resolve(results); // Query executed successfully
            });
        });

        console.log(`Inserted new admin record to MySQL.`);
        sqlConnection.end();

        await insertAdmin(fid);

        console.log(`Inserted new admin record to MongoDB.`);
        mongoose.connection.close()
            .then(() => {
                console.log('MongoDB connection closed successfully.');
            })
            .catch((error) => {
                console.error('Error closing the MongoDB connection:', error);
            });
    } catch (error) {
        console.log(error);
    }

}

insertAdminToDatabase();