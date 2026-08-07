const mongoose = require('mongoose');
const faker = require('faker');
const { getRandomInt } = require("../helper_functions");



class PilotClass {

    constructor(id, name, age, gender, sen_level, veh_rest, nationality, maxRange, email, knownLanguages, flights, firebase_id) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.gender = gender;
        this.sen_level = sen_level;
        this.veh_rest = veh_rest;
        this.nationality = nationality;
        this.maxRange = maxRange;
        this.email = email;
        this.knownLanguages = knownLanguages; // Array (will be used in Mongo)
        this.flights = flights; // Array (will be used in Mongo)
        this.firebase_id = firebase_id;
    }

    

}


const pilotSchema = new mongoose.Schema({
    pilotID: String,
    name: String,
    age: Number,
    gender: String,
    nationality: String,
    sen_level: String,
    veh_rest: Number,
    maxRange: Number,
    email: String,
    knownLanguages: [String],
    flights: [String],
    firebase_id: String
}, {
    versionKey: false
});


const pilotTable = mongoose.model('pilots', pilotSchema);


async function insertPilot(pilotInstance) {
    pilotTable.create({
        pilotID: pilotInstance.id,
        name: pilotInstance.name,
        age: pilotInstance.age,
        gender: pilotInstance.gender,
        nationality: pilotInstance.nationality,
        sen_level: pilotInstance.sen_level,
        veh_rest: pilotInstance.veh_rest,
        maxRange: pilotInstance.maxRange,
        email: pilotInstance.email,
        knownLanguages: pilotInstance.knownLanguages,
        flights: pilotInstance.flights,
        firebase_id: pilotInstance.firebase_id
    });
}

function generatePilotData(id) {
    const nationalities = ["English", "German", "French", "Turkish", "Spanish", "Indian", "Chinese", "Japanese", "Czech", "Hungarian", "Russian", "Italian", "American", "Mexican", "Japanese", "Ukrainian", "Mongolian", "Australian", "Austrian", "Belgian", "Swedish", "Finnish", "Norwegian", "Danish", "Dutch", "Swiss", "Portuguese", "Polish", "Irish", "Greek", "Canadian", "Brazilian", "Bulgarian", "Israeli", "Thai", "Vietnamese", "Norwegian", "Slovak", "Estonian", "Lithuanian", "Latvian", "Maltese", "Luxembourgish", "Icelandic"];
    const languages = ["English", "German", "French", "Turkish", "Spanish", "Chinese", "Japanese", "Czech", "Hungarian", "Russian", "Italian", "Swedish", "Finnish", "Norwegian", "Danish", "Dutch", "Portuguese", "Polish", "Irish", "Greek", "Thai", "Vietnamese", "Slovak", "Estonian", "Lithuanian", "Latvian", "Maltese", "Icelandic", "Arabic", "Hindi", "Korean", "Swahili", "Bengali", "Mandarin"];
    const english_main = ["English", "Australian", "Canadian", "Irish", "Indian", "American"]

    const firstName = faker.name.firstName();
    const lastName = faker.name.lastName();
    const name = firstName + " " + lastName;
    const age = getRandomInt(30, 50);
    const gender = ["M", "F"].at(getRandomInt(0, 2));
    const sen_level = ["S", "J", "T"].at(getRandomInt(0, 3));
    const veh_rest = [1, 2, 3, 4].at(getRandomInt(0, 4));
    const nationality = nationalities.at(getRandomInt(0, nationalities.length));
    const maxRange = (sen_level == "S") ? (getRandomInt(20, 31) * 1000) : (sen_level == "J") ? (getRandomInt(15, 21) * 1000) : (getRandomInt(5, 15) * 1000);
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@sabanciuniv.edu`;

    // Language Generation
    const english_main_bool = english_main.includes(nationality);
    const languagesSpoken = (english_main_bool) ? ["English"] : ["English", nationality];
    const randomCount = (english_main_bool) ? getRandomInt(1, 4) : getRandomInt(0, 3);

    for (let j = 0; j < randomCount; j++) {
        do {
            var randomLanguage = languages.at(getRandomInt(0, languages.length));
        }
        while (languagesSpoken.includes(randomLanguage));
        languagesSpoken.push(randomLanguage);
    }


    const personelDict = {
        personel_id: id,
        name: name,
        age: age,
        gender: gender,
        nationality: nationality,
        veh_rest: veh_rest,
        email: email,
    }

    const pilotDict = {
        personel_id: id,
        sen_level: sen_level,
        max_range: maxRange,
    }

    return { personelDict, pilotDict, languagesSpoken };
}





module.exports = { PilotClass, insertPilot, pilotTable, generatePilotData };
