const express = require('express');
const router = express.Router()


// Helper Function to Get Passengers
const getPassenger = async function (req, res) {
    let passengersArray = [];

    const flight_id = req.params.flightid;

    const searchQuery = "SELECT s.flight_id, s.passenger_id, p.name, s.seat_number, s.isChildSittingWithParent, p.age, p2.passenger_id AS parent_passenger_id, p2.name AS parent_name, p2.age AS parent_age FROM Seats s LEFT JOIN Passengers p ON s.passenger_id = p.passenger_id LEFT JOIN Passengers p2 ON s.parentPassenger = p2.passenger_id WHERE s.flight_id = ?;"

    const searchResults = await new Promise((resolve, reject) => {
        req.mysqlConnection.query(searchQuery, flight_id, (idError, idResults) => {
            if (idError) {
                console.error('Error retrieving Passenger ID from MySQL:', idError);
                reject(idError);
            } else {
                resolve(idResults);
            }
        });
    });


    searchResults.forEach(row => {
        let temp = []

        let seat_number = row["seat_number"]
        let passenger_name = row["name"]
        let parent_name = row["parent_name"]
        let parent_age = row["parent_age"]
        let isChildSittingWithParent = row["isChildSittingWithParent"]
        let passenger_age = row["age"]

        temp.push(seat_number);
        temp.push(passenger_name);
        temp.push(parent_name);
        temp.push(parent_age);
        temp.push(isChildSittingWithParent);
        temp.push(passenger_age);

        passengersArray.push(temp);
    });

    // Passengers Array is formatted here
    sortPassengers(passengersArray);
    return passengersArray;
};

function sortPassengers(passengers) {
    function sortBySeatNumber(a, b) {
        // Extract the seat numbers from the passenger entries
        const seatA = a[0];
        const seatB = b[0];

        // Extract the seat number digits and letters
        const numA = parseInt(seatA.slice(0, -1));
        const letterA = seatA.slice(-1);
        const numB = parseInt(seatB.slice(0, -1));
        const letterB = seatB.slice(-1);

        // Compare seat numbers first
        if (numA < numB) return -1;
        if (numA > numB) return 1;

        // If seat numbers are equal, compare letters
        if (letterA < letterB) return -1;
        if (letterA > letterB) return 1;

        // If both seat numbers and letters are equal, maintain original order
        return 0;
    }

    // Sort the array of passenger information based on seat number
    passengers.sort(sortBySeatNumber);

    // Return the sorted array
    return passengers;
}



router.get('/:flightid', async (req, res) => {

    // Get Information For Passengers in a Sorted Manner
    const passengers = await getPassenger(req, res); 
    
    const capacityQuery = "SELECT Planes.plane_id, Planes.passengerCapacity / 6 as `RowCount` FROM Planes LEFT JOIN Flights ON Flights.plane_id = Planes.plane_id WHERE Flights.flight_id = ?"

    const searchResults = await new Promise((resolve, reject) => {
        req.mysqlConnection.query(capacityQuery, req.params.flightid, (idError, idResults) => {
            if (idError) {
                console.error('Error retrieving Passenger ID from MySQL:', idError);
                reject(idError);
            } else {
                resolve(idResults);
            }
        });
    });


    const returnDict = {
        "passengers": passengers,
        "rowCount": searchResults[0]["RowCount"]
    };

    res.json(returnDict)
    console.log(returnDict);

    // console.log(searchResults[0]["RowCount"]);

    // passengers.forEach(element => {
    //     console.log(element);
    // });
    // res.json(passengers)
})



module.exports = router