// connection settings
const initializeConnection = require('../DatabaseConnection/sql-connection');
const mongoConnection = require('../DatabaseConnection/mongo-connection.js');

// data arrays
const { cityAirports, countryCities } = require('./fakerLocationData.js');
// class and randomize function
const { FlightLocation, getRandomItem, locationTable } = require('../Models/Location.js');

// Generate a location - no need for async since it is only read
function generateFlightLocations(numInserts, insertedAirportCodes) {
    let FlighLocations = [];

    for (let i = 0; i < numInserts; i++) {
        let randomCountry;
        let randomCity;
        let airportsInCity;
        let randomAirport;
        let airportExists = true;

        // Keep generating a random airport until a unique one is found
        while (airportExists) {
            //console.log("Inserted Airport Code: ", insertedAirportCodes);
            // Choose a country
            randomCountry = getRandomItem(Object.keys(countryCities));
            citiesInCountry = countryCities[randomCountry];

            // Choose a city
            randomCity = getRandomItem(citiesInCountry);
            airportsInCity = cityAirports[randomCity];

            // Choose an airport
            randomAirport = getRandomItem(airportsInCity);

            if (!insertedAirportCodes.includes(randomAirport.code)) {
                airportExists = false;
                insertedAirportCodes.push(randomAirport.code);
            }
        }
        // Create a FlightLocation object
        const flightLocation = new FlightLocation(
            randomCountry,
            randomCity,
            randomAirport.name,
            randomAirport.code,
            randomAirport.latitude,
            randomAirport.longitude
        );
        FlighLocations.push(flightLocation);
    }
    return FlighLocations;
}

// Function to insert data to Mongo
async function insertLocationMongo(FlighLocations) {
    // Create a Mongoose model for the locations using the schema
    try {
        // Extracting documents from FlighLocations
        const newLocations = FlighLocations.map(location => ({
            country_name: location.country,
            city_name: location.city,
            airport_name: location.airport,
            airport_code: location.airportCode,
            latitude: location.latitude,
            longitude: location.longitude
        }));
        console.log("Data to be inserted into MongoDB:");
        console.log(newLocations);
        await locationTable.insertMany(newLocations);
        // Inserting multiple documents into the "Locations" collection        
        console.log(`Entries are inserted into MongoDB`);

    } catch (error) {
        console.error('\nError inserting data to MongoDB\n', error);
    }
}

// Function to insert data to SQL
async function insertLocationSQL(locations,mysqlConnection) {
    for (let i = 0; i < locations.length; i++) {
        const flightLocation = locations[i];
        console.log("Data to be inserted to SQL : ", flightLocation.toString());
        // Insert data into the Locations table
        const insertQuery = `INSERT INTO Locations (country_name, city_name, airport_name, airport_code, latitude, longitude) 
                                VALUES (?, ?, ?, ?, ?, ?)`;
        const values = [flightLocation.country, flightLocation.city, flightLocation.airport, flightLocation.airportCode, flightLocation.latitude, flightLocation.longitude];

        try {
            const result = await new Promise((resolve, reject) => {
                mysqlConnection.query(insertQuery, values, (err, result) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    console.log(`Data ${i + 1} inserted successfully\n`, flightLocation.toString(),'\n');
                    resolve(result);
                });
            });
        } catch (err) {
            console.error('\nError inserting data to SQL\n', err);
        }
    }
}

// Delete Entries from SQL
async function deleteAllEntriesFromSQL(mysqlConnection) {
    const deleteQuery = "DELETE FROM Locations";
    return new Promise((resolve, reject) => {
        mysqlConnection.query(deleteQuery, (err, result) => {
            if (err) {
                reject(err);
            } else {
                console.log('All entries deleted successfully from SQL\n');
                resolve();
            }
        });
    });
}

// Delete Entries from Mongo
async function deleteAllEntriesFromMongo() {
    try {
        await locationTable.deleteMany({});
        console.log("All entries deleted successfully from Mongo\n");
    } catch (error) {
        console.error('Error deleting entries from Locations collection:', error);
    }
}

// Function to fetch flight location already exits in the database
async function fetchExistingAirportCodes(mysqlConnection) {
    const existingAirportCodesQuery = "SELECT airport_code FROM Locations";
    return new Promise((resolve, reject) => {
        mysqlConnection.query(existingAirportCodesQuery, (err, results) => {
            if (err) {
                reject(err);
            } else {
                const airportCodes = results.map(row => row.airport_code);
                resolve(airportCodes);
            }
        });
    });
}

// MAIN

const MODE = "NO";

// MAIN
(async () => {
    try {
        const mysqlConnection = await initializeConnection();
        // Fetch existing airport codes from MySQL
        const insertedAirportCodes = await fetchExistingAirportCodes(mysqlConnection);
        console.log("Existing airport codes:", insertedAirportCodes);

        // Delete entries from MongoDB if MODE is "D"
        if (MODE === "D") {
            await deleteAllEntriesFromSQL(mysqlConnection);
            await deleteAllEntriesFromMongo();
        }

        console.log(`\nGenerating Flight Location Data...`);
        let flightLocations = generateFlightLocations(5, insertedAirportCodes);
        console.log(`Flight Location Data is Generated\n`);

        console.log(flightLocations);

        // Insert the generated data into SQL
        await insertLocationSQL(flightLocations,mysqlConnection);

        // Insert the generated data into MongoDB
        await insertLocationMongo(flightLocations);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        // Close connections after all operations are completed
        //mysqlConnection.end();
        await mongoConnection.disconnect();
    }
})();