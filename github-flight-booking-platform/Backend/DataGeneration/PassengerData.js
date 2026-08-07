const faker = require('faker');
const h = require('../helper_functions.js');
const { getRandomInt } = require('../helper_functions.js');
const { connectToDatabase, executeWithConnection } = require('../DatabaseConnection/sql-connection');
const mongoConnection = require('../DatabaseConnection/mongo-connection.js');

const { passenger, insertpassenger } = require('../Models/Passenger.js');


const numberOfRecords = 3000;
const uniquePassengerIDs = new Set();
var i = 0;
while (uniquePassengerIDs.size < numberOfRecords) {
    passengerid = h.generateID("passenger")
    uniquePassengerIDs.add(passengerid);
    // console.log(`ID ${i + 1} inserted successfully: ${passengerid}`)
    // console.log(uniquePassengerIDs.size);
    i++;
}
var passenger_ids = Array.from(uniquePassengerIDs);
const adultlist = passenger_ids.slice(0, 2400);
var childlist = passenger_ids.slice(2400);
// console.log(adultlist.length)
// console.log(childlist)

// Configuration for your SQL Server connection
const nationalities = ["English", "German", "French", "Turkish", "Spanish", "Indian", "Chinese", "Japanese", "Czech", "Hungarian", "Russian", "Italian", "American", "Mexican", "Japanese", "Ukrainian", "Mongolian", "Australian", "Austrian", "Belgian", "Swedish", "Finnish", "Norwegian", "Danish", "Dutch", "Swiss", "Portuguese", "Polish", "Irish", "Greek", "Canadian", "Brazilian", "Bulgarian", "Israeli", "Thai", "Vietnamese", "Norwegian", "Slovak", "Estonian", "Lithuanian", "Latvian", "Maltese", "Luxembourgish", "Icelandic"];
function create_adult(adultlist, nationalities,connection) {
    
    for (let i = 0; i < adultlist.length; i++) {
        var passenger_id = adultlist[i];
        var firstName = faker.name.firstName();
        firstName = firstName.replace("'", " ");
        var lastName = faker.name.lastName();
        lastName = lastName.replace("'", " ");
        var name = `${firstName} ${lastName}`;
        var email = `${firstName.toLowerCase()}_${lastName.toLowerCase()}@gmail.com`;
        var gender = ["Male", "Female"][h.getRandomInt(0, 2)];
        var age = getRandomInt(18, 80); // Assuming adults are 18 and above
        var nationality = nationalities[h.getRandomInt(0, nationalities.length)];
        var budget = h.getRandomInt(100, 1000); // Assuming a minimum budget
        var parentID1 = null; // Assuming adults do not have parent IDs in this context
        var parentID2 = null;
        const insertQuery = `INSERT INTO Passengers (passenger_id, name, age, gender, nationality,parentID1, parentID2, email, budget) VALUES ('${passenger_id}','${name}', ${age}, '${gender}', '${nationality}', ${parentID1}, ${parentID2}, '${email}', ${budget})`;
        

        connection.query(insertQuery, (error) => {
            if (error) {
                console.error(error);
                return;
            }
            // console.log(`Record ${i + 1} inserted successfully.`);
        });
        const passengertoadd = new passenger(passenger_id, name, age, parentID1, parentID2, nationality, email, budget, gender);
        insertpassenger(passengertoadd);
    }
};

//create_adult(numberOfRecords,nationalities);
async function selectfemales(selectQuerymom,connection) {
    return new Promise((resolve, reject) => {
        const mom_list = [];
        connection.query(selectQuerymom, ["F"], (error, mom_result) => {
            if (error) {
                console.error(error);
                reject(error); // Reject the Promise if there's an error
                return;
            }
            mom_result.forEach(mom => {
                mom_list.push(mom);
            });
            // console.log("ok3");
            resolve(mom_list); // Resolve the Promise with the result
        });
    });
}

async function selectmales(selectQuerydad,connection) {
    return new Promise((resolve, reject) => {
        const dad_list = [];
        connection.query(selectQuerydad, ["M"], (error, dad_result) => {
            if (error) {
                console.error(error);
                reject(error); // Reject the Promise if there's an error
                return;
            }
            dad_result.forEach(dad => {
                dad_list.push(dad);
            });
            // console.log("ok2");
            resolve(dad_list); // Resolve the Promise with the result
        });
    });
}

/////////////////////////////////
async function create_child(childlist, nationalities,connection) {
    //const connection = await initializeConnection();
    var males = [];
    var females = [];
    const selectQuerydad = 'SELECT passenger_id, nationality,name,email, budget, gender FROM Passengers WHERE gender = ?;'//baba id nat soyad ve mail
    const selectQuerymom = 'SELECT passenger_id, nationality,name,email, budget, gender FROM Passengers WHERE gender = ?;'//anne id  
    try {
        females = await selectfemales(selectQuerymom,connection);
    } catch (error) {
        console.error('Failed to fetch females:', error);
    }
    try {
        males = await selectmales(selectQuerydad,connection);
    } catch (error) {
        console.error('Failed to fetch makes:', error);
    }
    var placed = 0;
    var current_indx = 0;
    var NumberOfChildren = childlist.length;
    var num = childlist.length;
    while (NumberOfChildren > 0) {
        var number_of_childs = getRandomInt(1, 4); // To potentially include 3 children
        if (males.length > 0 && females.length > 0) {
            var parent_1 = males[getRandomInt(0, males.length)];
            var parent_2 = females[getRandomInt(0, females.length)];
            // Remove parents from the pool to avoid re-selection
            males = males.filter(m => m !== parent_1);
            females = females.filter(f => f !== parent_2);
            for (let i = 0; i < number_of_childs && NumberOfChildren > 0; i++) {
                var num = i
                var passenger_id = childlist[i]
                var firstName = faker.name.firstName();
                firstName = firstName.replace("'", " ");
                var lastName = parent_1.name.split(" ")[1]; // Assuming the last name is the second part
                var email;
                var age = getRandomInt(0, 19);
                var name = `${firstName} ${lastName}`;
                if (age <= 2) {
                    email = parent_1.email; // Child shares email with parent_1
                    var parentID1 = parent_1.passenger_id;
                    var parentID2 = parent_2 ? parent_2.passenger_id : null;
                } else {
                    email = `${firstName.toLowerCase()}_${lastName.toLowerCase()}@gmail.com`;
                    var parentID1 = null;
                    var parentID2 = null;
                }
                var gender = ["Male", "Female"][getRandomInt(0, 2)];
                var nationality = parent_1.nationality;
                var budget = age <= 12 ? parent_1.budget : getRandomInt(100, 1000);
                // Log or handle the new child's details here
                // console.log(passenger_id, name, email, gender, nationality, budget, parentID1, parentID2, age);
                if (typeof (passenger_id) != 'undefined') {
                    const insertQuery = `INSERT INTO Passengers (passenger_id, name, age, gender, nationality,parentID1, parentID2, email, budget) VALUES ('${passenger_id}','${name}', ${age}, '${gender}', '${nationality}', ${parentID1 ? `'${parentID1}'` : null}, ${parentID2 ? `'${parentID2}'` : null}, '${email}', ${budget})`;
                    connection.query(insertQuery, (error) => {
                        if (error) {
                            console.error(error);
                            return;
                        }
                        // console.log(`Record ${placed + 1} inserted successfully.`);
                        current_indx += 1
                        // console.log(current_indx)
                    });
                    const passengertoadd = new passenger(passenger_id, name, age, parentID1, parentID2, nationality, email, budget, gender);
                    insertpassenger(passengertoadd);
                }
            }
            childlist.splice(0, number_of_childs);
        } else if (males.length > 0 || females.length > 0) {
            for (let i = 0; i < number_of_childs; i++) {
                var passenger_id = childlist[i]
                childlist.splice(0, 1);
                var firstName = faker.name.firstName();
                firstName = firstName.replace("'", " ");
                var lastName = parent_1.name.split(" ")[1]; // Assuming last name is the second part
                var age = getRandomInt(0, 19);
                var name = `${firstName} ${lastName}`;
                var email;
                if (age <= 2) {
                    email = parent_1.email; // Child shares email with parent_1
                    var parentID1 = parent_1.passenger_id;
                    var parentID2 = null;
                } else {
                    email = `${firstName.toLowerCase()}_${lastName.toLowerCase()}@gmail.com`;
                    var parentID1 = null;
                    var parentID2 = null;
                }
                var gender = ["Male", "Female"][getRandomInt(0, 2)];
                var nationality = parent_1.nationality;
                var budget = age <= 12 ? parent_1.budget : getRandomInt(100, 1000);
                // Log or handle the new child's details here
                // console.log(passenger_id, name, email, gender, nationality, budget, parentID1, parentID2, age);
                if (typeof (passenger_id) != 'undefined') {
                    const insertQuery = `INSERT INTO Passengers (passenger_id, name, age, gender, nationality,  parentID1, parentID2, email, budget) VALUES ('${passenger_id}','${name}', ${age}, '${gender}', '${nationality}', '${parentID1}', '${parentID2}', '${email}', ${budget})`;
                    connection.query(insertQuery, (error) => {
                        if (error) {
                            console.error(error);
                            return;
                        }
                        // console.log(passengertoadd.parent1);
                        // console.log(passengertoadd.parent2);
                        console.log(`Record ${placed + 1} inserted successfully.`);
                        current_indx += 1
                        // console.log(current_indx)
                    });
                    const passengertoadd = new passenger(passenger_id, name, age, parentID1, parentID2, nationality, email, budget, gender);
                    insertpassenger(passengertoadd);
                }

            }
            childlist.splice(0, number_of_childs);
        } else {
            // console.log("No more pairs available.");
            break;
        }
        num =
            NumberOfChildren -= number_of_childs;
        placed += number_of_childs;
    }
}
async function pilotDatabaseOperations() {
    const connection = await connectToDatabase();
    create_adult(adultlist, nationalities,connection);
    create_child(childlist, nationalities,connection);
}
pilotDatabaseOperations();