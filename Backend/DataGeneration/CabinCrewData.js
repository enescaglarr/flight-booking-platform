const faker = require("faker");
const mongoose = require('mongoose');
const { connectToDatabase, executeWithConnection } = require('../DatabaseConnection/sql-connection');
const h = require('../helper_functions')
const { CabinCrewClass, LanguageClass, insertCabinCrew, insertLanguage, updateCabinCrewMenu, clearMenuArrays } = require("../Models/CabinCrew");
const { Mongoose_Connection } = require("../DatabaseConnection/mongo-connection");

//mode for insertion to start
var update = true; //update and assign menu to each chef 
var insertSQL= false // start insertion for mySQL
var insertMongo = false; // start insertion for Mongo
var clearMenus = false; // clear menus from mongo

//number of cabincrew to insert into mongo and MySQL
var numberOfInstances = 1; 


const uniqueIDs = new Set();
// generating flight IDs
while (uniqueIDs.size < numberOfInstances) {
    uniqueIDs.add(h.generateID("crew")); // This will automatically handle duplicate prevention
}
// Convert the set to an array
const crewIDs = Array.from(uniqueIDs);




(async () => {
        const MySQL_connection = await connectToDatabase();
        // Const Possible Values
        const nationalities = ["English", "German", "French", "Turkish", "Spanish", "Indian", "Chinese", "Japanese", "Czech", "Hungarian", "Russian", "Italian", "American", "Mexican", "Japanese", "Ukrainian", "Mongolian", "Australian", "Austrian", "Belgian", "Swedish", "Finnish", "Norwegian", "Danish", "Dutch", "Swiss", "Portuguese", "Polish", "Irish", "Greek", "Canadian", "Brazilian", "Bulgarian", "Israeli", "Thai", "Vietnamese", "Norwegian", "Slovak", "Estonian", "Lithuanian", "Latvian", "Maltese", "Luxembourgish", "Icelandic"];
        const languages = ["English", "German", "French", "Turkish", "Spanish", "Chinese", "Japanese", "Czech", "Hungarian", "Russian", "Italian", "Swedish", "Finnish", "Norwegian", "Danish", "Dutch", "Portuguese", "Polish", "Irish", "Greek", "Thai", "Vietnamese", "Slovak", "Estonian", "Lithuanian", "Latvian", "Maltese", "Icelandic", "Arabic", "Hindi", "Korean", "Swahili", "Bengali", "Mandarin"];

        // MySQL Insert Queries
        const personelQuery = 'INSERT INTO Personels (personel_id, name, age, gender,nationality, veh_rest, email) VALUES (?,?,?,?,?,?,?)';
        const cabinCrewQuery = 'INSERT INTO CabinCrew (personel_id, att_type) VALUES (?,?)';
        const languageQuery = 'INSERT INTO KnownLanguages (personel_id, language) VALUES (?,?)';
        
     
            
        for (var i = 0; i < numberOfInstances; i++) {
            // Generate Random Data
            var crewID = crewIDs[i];
            var firstName = faker.name.firstName();
            var lastName = faker.name.lastName();
            var name = firstName + " " + lastName;
            var age = h.getRandomInt(22, 50);
            var gender = ["M", "F"].at(h.getRandomInt(0, 2));
            var attendant_type = ["S", "J", "C"].at(h.getRandomInt(0, 3)); // Senior, Junior, Chef
            var nationality = nationalities.at(h.getRandomInt(0, nationalities.length));
            var email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@sabanciuniv.edu`;

            const menuArr = (attendant_type == "C") ? [] : null; 

            const veh_rest = h.getRandomInt(1, 5); 

            var english_main_bool = ["English", "Australian", "Canadian", "Irish", "Indian", "American"].includes(nationality);
            var languagesSpoken = english_main_bool ? ["English"] : ["English", nationality];
            var randomCount = english_main_bool ? h.getRandomInt(1, 4) : h.getRandomInt(0, 3);

            for (var j = 0; j < randomCount; j++) {
                do {
                    var randomLanguage = languages.at(h.getRandomInt(0, languages.length));
                } while (languagesSpoken.includes(randomLanguage));
                languagesSpoken.push(randomLanguage);
            }
            //Insertion for MySQL
            if (insertSQL) {
                try {
                    //Insert personel data
                    const personelResult = await MySQL_connection.query(personelQuery, [crewID, name, age, gender, nationality, veh_rest, email]);
           
                    // Insert cabin crew data
                    const cabinCrewResult = await MySQL_connection.query(cabinCrewQuery, [crewID, attendant_type]);
                    console.log('Cabin crew inserted:', cabinCrewQuery, [crewID, attendant_type]);

                    // Insert languages spoken
                    for (var k = 0; k < languagesSpoken.length; k++) {
                        const languageResult = await MySQL_connection.query(languageQuery, [crewID, languagesSpoken[k]]);
                    }
                } catch (error) {
                    console.error('Error:', error);
                }        
            }


            // Insertion for MongoDB Atlas
            if (insertMongo) {
                const crewToAdd = new CabinCrewClass(crewID, name, age, gender, attendant_type, veh_rest, nationality, email, languagesSpoken, menuArr);
                insertCabinCrew(crewToAdd);
            }

            if(update){
                //Get the ID's of chefs from MySQL
                const menuQuery = `
                SELECT cm.chef_id, cc.personel_id AS chef_id, cm.menu_id
                FROM ChefsMenus cm
                JOIN CabinCrew cc ON cc.personel_id = cm.chef_id
                WHERE cc.att_type = 'C';`;
            
                MySQL_connection.query(menuQuery, async (error, results, fields) => {
                    if (error) {
                        console.error('Error executing SQL query: ' + error.stack);
                        return;
                    }
            
                    const menuMappings = results.map(row => ({ chef_id: row.chef_id, menu_id: row.menu_id }));
            
                    // Update MongoDB with the menu mappings
                    for (const mapping of menuMappings) {
                        const { chef_id, menu_id } = mapping;
                        await updateCabinCrewMenu(chef_id, menu_id);
                    }

                    const menuArr = results.map(row => ({ chef_id: row.chef_id, menu_id: row.menu_id }));
                    console.log("Menu Array:", menuArr);
                });
            }

            if (clearMenus) {
                await clearMenuArrays(); // This clears all menu arrays when the mode is set to clearMenus
            }
            
        
        }
        
})();



