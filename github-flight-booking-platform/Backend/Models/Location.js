const mongoose = require("mongoose")

class FlightLocation {
    constructor(country, city, airport, airportCode, latitude, longitude) {
        this.country = country;
        this.city = city;
        this.airport = airport;
        this.airportCode = airportCode;
        this.latitude = latitude;
        this.longitude = longitude;
    }

    toString() {
        return `${this.country}, ${this.city}, ${this.airport} (${this.airportCode}) - Latitude: ${this.latitude}, Longitude: ${this.longitude}`;
    }
}

// Function to randomly choose an item from an array
function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}
// Define a schema for the location data for Mongo - same structer as SQL
const locationSchema = new mongoose.Schema({
    country_name: {
        type: String,
        required: true
    },
    city_name: {
        type: String,
        required: true
    },
    airport_name: {
        type: String,
        required: true
    },
    airport_code: {
        type: String,
        required: true,
        unique: true // Enforcing uniqueness for airport_code
    },
    latitude: {
        type: Number,
        required: true
    },
    longitude: {
        type: Number,
        required: true
    }
});


const locationTable = mongoose.model('Locations', locationSchema);

module.exports = { FlightLocation, getRandomItem, locationTable };

