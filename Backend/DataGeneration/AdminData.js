// Promotes a Firebase user to admin. Usage:
//   node Backend/DataGeneration/AdminData.js <firebase-uid>
// Find a user's Firebase UID in Firebase Console -> Authentication -> Users.
const { connectToDatabase, executeWithConnection } = require('../DatabaseConnection/sql-connection');
const { insertAdmin} = require('../Models/Admin');
const { mongoose } = require("../DatabaseConnection/mongo-connection");

async function insertAdminToDatabase() {
    const fid = process.argv[2];
    if (!fid) {
        console.error('Usage: node Backend/DataGeneration/AdminData.js <firebase-uid>');
        process.exit(1);
    }

    const sqlConnection = await connectToDatabase();
    const adminInsertQuery = "INSERT INTO Admins (firebase_id) VALUES (?);";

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