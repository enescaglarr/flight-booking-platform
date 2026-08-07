const { connectToDatabase, executeWithConnection } = require('../DatabaseConnection/sql-connection');
const mongoose = require('../DatabaseConnection/mongo-connection');
const h = require('../helper_functions');
const {assignSeats}=require('../Models/Flight');

//MAIN
async function randomSeatAssignment() {
    const connection = await connectToDatabase();
    // Query to get all flights
    const flightQuery = `
        SELECT f.flight_id, f.duration,f.date_time,p.passengerCapacity
        FROM Flights f
        INNER JOIN Planes p ON f.plane_id = p.plane_id
        LIMIT 250`;
    connection.query(flightQuery, (error, results) => {
        if (error) throw error;  
        results.forEach(flight => {
            const flight_id = flight.flight_id;
            const duration = flight.duration;
            const date_time = flight.date_time;
            const passengerCapacity=flight.passengerCapacity;
            const maxOffset = duration * 3600 * 1000; // Convert duration to milliseconds
            
            // Query to find available passengers
            const passengerQuery = `
                SELECT P.passenger_id,P.age,P.parentID1,P.parentID2
                FROM Passengers P 
                WHERE P.passenger_id NOT IN (SELECT passenger_id FROM Seats INNER JOIN Flights ON Seats.flight_id=Flights.flight_id
                    WHERE Flights.date_time BETWEEN ? AND ?)`;
            
            var minTime=new Date(date_time.getTime() - maxOffset);
            var maxTime=new Date(date_time.getTime() + maxOffset);

            let seatsArray=generateSeatArray(passengerCapacity); //that plane's seats array
            // Execute passengers query
            connection.query(passengerQuery,[minTime, maxTime], (error, passengerResults) => {
                if (error) throw error;
                               
                const families = getAllFamilies(passengerResults); //get all families available
                                
                const family_seats = assignSeatsToFamilies(families,seatsArray); // Now we have families, assign seats to them first
                                           
                const remainingPassengers = passengerResults.filter(result => !passengerExistsInFamilies(result.passenger_id,families));
                
                const final_seats = assignSeatsToTheRest(remainingPassengers,family_seats,seatsArray,passengerCapacity);

                assignSeats(flight_id, final_seats); //MONGODB
                for (let index = 0; index < final_seats.length; index++) {
                    let parentPassenger=final_seats[index][2];
                    let isChildSittingWithParent=final_seats[index][3];
                    if (parentPassenger!=null) {parentPassenger="'"+parentPassenger+"'";}
                    isChildSittingWithParent="'"+isChildSittingWithParent+"'";
                    let insertQuery=`
                        INSERT INTO Seats (flight_id, passenger_id,seat_number,parentPassenger,isChildSittingWithParent) 
                        VALUES ('${flight_id}', '${final_seats[index][0]}','${final_seats[index][1]}',${parentPassenger},${isChildSittingWithParent})`;
                    connection.query(insertQuery, (error) => {
                        if (error) throw error;
                        if (index === final_seats.length - 1) {console.log("All insertions completed for flight:", flight_id);}
                    });
                }
            });  
        });
    });
}

// Helper functions

function generateSeatArray(passengerCapacity) {
    const seatLetters = ["A", "B", "C", "D", "E", "F"]; // Seat letters in each row
    const seatArray = [];
    for (let row = 1; row <= passengerCapacity/6; row++) {
        seatLetters.forEach(letter => {
            seatArray.push(`${row}${letter}`);
        });
    }
    return seatArray;
}
// Helper function to get available seats
function getAvailableSeats(seats,allSeats) {
    const occupiedSeats = seats.map(seat => seat); // Copy seat numbers as strings
    return allSeats.filter(seat => !occupiedSeats.includes(seat));
}

function getAllFamilies(passengerResults) {
    let families = [];
    passengerResults.forEach(passenger => {
        if (passenger.age <=2)
        {
            let foundFamily = families.find(family =>
                family.some(member => member.passenger_id === passenger.parentID1) ||
                family.some(member => member.passenger_id === passenger.parentID2)
            );

                
            // If passenger does not belong to an existing family, create a new family
            if (!foundFamily) {
                familyToPush=[passenger];
                if (passenger.parentID1 !=null){
                    let parent = passengerResults.find(p => p.passenger_id === passenger.parentID1);
                    familyToPush.push(parent);
                    if (passenger.parentID2 !=null){
                        parent = passengerResults.find(p => p.passenger_id === passenger.parentID2);
                        familyToPush.push(parent);
                    }
                }
                else {
                    let parent = passengerResults.find(p => p.passenger_id === passenger.parentID2);
                    familyToPush.push(parent);
                }
                families.push(familyToPush);
            }
            else {
                // Add the current passenger to the existing family
                foundFamily.push(passenger);
            }
        }
    });
    return families;
}

function assignSeatsToFamilies(families,seatsArray){
    let seats=[];
    let reducedFamilies=shuffleArray(families);
    if (reducedFamilies.length >= 15){ reducedFamilies = reducedFamilies.slice(0, 15); }//to not fill the plane with just families

    reducedFamilies.forEach(family => {
        let adults = [];
        let children = [];
        family.forEach(psg => {
            if (psg.age > 2){adults.push(psg);}
            else {children.push(psg);}
        });
        const availableSeats = getAvailableSeats(seats.map(subarray => subarray[1]),seatsArray); // Extract the 0th index from each subarray, then pass through
        const seatsNeeded =family.length - Math.min(children.length,adults.length);
        if (availableSeats.length < seatsNeeded) {
            throw new Error(`Not enough available seats for family: ${family.join(', ')}`);
        }

        // Assign seats for family members
        for (let i = 0; i < seatsNeeded; i++) { 
            let seat = [];
            if (!adults[i]){
                seat = [children[i].passenger_id,availableSeats[i+30],adults[0].passenger_id,0];
            }
            else if (!children[i]){
                seat = [adults[i].passenger_id,availableSeats[i+30], null,0];
            }
            else{
                seat = [children[i].passenger_id,availableSeats[i+30], adults[i].passenger_id,1];
            }
            seats.push(seat);
        }
    });
    return seats;
}

function assignSeatsToTheRest(unassignedPassengers,seats,seatsArray,psgCapacity){
    
    let reducedUnassignedPassengers = shuffleArray(unassignedPassengers);
    switch (psgCapacity) {
        case 120:
            reducedUnassignedPassengers=reducedUnassignedPassengers.slice(0,50);
            break;
        case 180:
            reducedUnassignedPassengers=reducedUnassignedPassengers.slice(0,100);
            break;
        case 240:
            reducedUnassignedPassengers=reducedUnassignedPassengers.slice(0,150);
            break;
        case 300:
            reducedUnassignedPassengers=reducedUnassignedPassengers.slice(0,200);
            break;
    }
    reducedUnassignedPassengers.forEach(passenger => {
        const availableSeats = getAvailableSeats(seats.map(subarray => subarray[1]), seatsArray);
    
        if (availableSeats.length === 0) {
            throw new Error("No available seats for remaining passengers.");
        }
    
        // Choose a random available seat
        const randomSeatIndex =  h.getRandomInt(0, availableSeats.length);
        const randomSeat = availableSeats[randomSeatIndex];
        // Assign passenger to the random seat
        seats.push([passenger.passenger_id,randomSeat, null,0]);
    });
    return seats;
}

function passengerExistsInFamilies(passengerId,families) {
    for (let family of families) {
      for (let member of family) {
        if (member.passenger_id === passengerId) {
          return true; // Passenger ID exists in this family
        }
      }
    }
    return false; // Passenger ID not found in any family
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

randomSeatAssignment(); //MAIN