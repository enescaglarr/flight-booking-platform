const mongoose = require('mongoose');
let insertionCount = 0; // Global counter for tracking successful insertions
let updateCount = 0;  //for updating menu array 


class CabinCrewClass {
    constructor(id, name, age, gender, attendant_type, veh_rest, nationality, email, knownLanguages, menu) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.gender = gender;
        this.attendant_type = attendant_type; //senior, junior, chef
        this.veh_rest = veh_rest; //multiple
        this.nationality = nationality;
        this.email = email;
        this.knownLanguages = knownLanguages;
        this.menu = menu;
    }

    displayCabinCrewInfo() {
        console.log(`Cabin Crew ID: ${this.id}`);
        console.log(`Cabin Crew Name: ${this.name}`);
        console.log(`Cabin Crew Gender: ${this.gender}`);
        console.log(`Cabin Crew Nationality: ${this.nationality}`);
        console.log(`Cabin Crew Attendant Type: ${this.sen_level}`);
        console.log(`Cabin Crew Vehicle Restriction: ${this.veh_rest}`);
        console.log(`Cabin Crew Email: ${this.email}\n`);
        if (this.attendant_type == 'C') {
            console.log(`Cabin Crew menu: ${this.menu}\n`);
        }
    }
}


class CabinCrewLanguageClass {
    constructor(crewID, language) {
        this.crewID = crewID;
        this.language = language;
    }
}



const cabinCrewSchema = new mongoose.Schema({
    crewID: String,
    name: String,
    age: Number,
    gender: String,
    nationality: String,
    attendant_type: String,
    veh_rest: Number, // Update to accept an array of numbers
    email: String,
    knownLanguages: [String],
    menu: [String],
    firebase_id: String,
    flights: [String]
}, {
    versionKey: false
});


const crewTable = mongoose.model('CabinCrew', cabinCrewSchema);


async function insertCabinCrew(crewInstance) {
    try {
        await crewTable.create({
            crewID: crewInstance.id,
            name: crewInstance.name,
            age: crewInstance.age,
            gender: crewInstance.gender,
            nationality: crewInstance.nationality,
            attendant_type: crewInstance.attendant_type,
            veh_rest: crewInstance.veh_rest,
            email: crewInstance.email,
            knownLanguages: crewInstance.knownLanguages, // Pass knownLanguages array
            menu: crewInstance.menu,
            firebase_id: crewInstance.firebase_id,
            flights: crewInstance.flights
        });
        insertionCount++; // Increment the counter after successful insertion
        console.log(`Mongo cabin crew insertion: ${insertionCount}`);
    } catch (error) {
        console.error('Error inserting Cabin Crew:', error);
    }
}


async function clearMenuArrays() {
    try {
        const result = await crewTable.updateMany(
            { menu: { $exists: true, $not: { $size: 0 } } }, // Matches documents where menu is an array and not empty
            { $set: { menu: [] } } // Sets 'menu' to an empty array for matched documents
        );
    } catch (error) {
        console.error('Error clearing menu arrays:', error);
    }
}

async function updateCabinCrewMenu(chef_id, menu_id) {
    try {
        const existingCrew = await crewTable.findOne({ crewID: chef_id });

        if (existingCrew) {
            // Check if the menu_id already exists in the menu array
            if (!existingCrew.menu.includes(menu_id)) {
                // Update the cabin crew menu
                const result = await crewTable.findOneAndUpdate(
                    { crewID: chef_id }, // criteria
                    { $push: { menu: menu_id } }, // update
                    { new: true } // options
                );
                if (result) {
                    updateCount++;  // Increment on successful database operation
                    console.log(`Menu mapping updated in MongoDB. Total updates: ${updateCount}`);
                }
            }
        }
    } catch (error) {
        console.error("Error updating menu mapping in MongoDB:", error);
    }
}




module.exports = { CabinCrewClass, CabinCrewLanguageClass, insertCabinCrew, updateCabinCrewMenu, clearMenuArrays, crewTable };

