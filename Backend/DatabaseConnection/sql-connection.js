const mysql = require('mysql2');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });
const DB_PASSWORD = process.env.DB_PASSWORD;

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Function to establish database connection asynchronously
async function connectToDatabase() {
    return new Promise((resolve, reject) => {
        connection.connect((err) => {
            if (err) {
                console.error('Error connecting to database:', err.stack);
                reject(err); // Reject the promise if there's an error
            } else {
                console.log('Connected to database');
                resolve(connection); // Resolve the promise with the connection object if connection is successful
            }
        });
    });
}


// Initialize the connection and execute other functions dependent on the connection
async function executeWithConnection(callback) {
    try {
        const connection = await connectToDatabase();
        await callback(connection);
    } catch (error) {
        console.error('Error establishing database connection:', error);
        throw error; // Re-throw the error to be caught by the caller
    }
}



module.exports = { connectToDatabase, executeWithConnection };
