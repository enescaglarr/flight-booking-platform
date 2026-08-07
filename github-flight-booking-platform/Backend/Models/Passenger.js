const mongoose = require('mongoose');
class passenger {
    constructor(passenger_id, name, age, parent1, parent2, nationality, email, budget, gender) {
        this.passenger_id = passenger_id
        this.name = name;
        this.parent1 = age < 18 ? parent1 : null;
        this.parent2 = age < 18 ? parent2 : null;
        this.nationality = nationality;
        this.age = age;
        this.email = email;
        this.budget = budget < 2 ? 0 : budget;
        this.gender = gender;

    }
    displayInfo() {
        console.log(`passenger id: ${this.passenger_id}`);
        console.log(`age: ${this.age}`);
        console.log(`parent1: ${this.parent1}`);
        console.log(`parent2: ${this.parent2}`);
        console.log(`nationality: ${this.nationality}`);
        console.log(`email: ${this.email}`);

    }

}
const passengerSchema = new mongoose.Schema({
    passenger_id: String,
    name: String,
    age: Number,
    gender: String,
    nationality: String,
    parent1: String,
    parent2: String,
    email: String,
    budget: Number,
    flights: [String],
    firebase_id: String
}, {
    versionKey: false
});
const passengerTable = mongoose.model('passenger', passengerSchema);

async function insertpassenger(passengerInstance) {
    passengerTable.create({
        passenger_id: passengerInstance.passenger_id,
        flight_id: passengerInstance.flight_id,
        name: passengerInstance.name,
        age: passengerInstance.age,
        gender: passengerInstance.gender,
        nationality: passengerInstance.nationality,
        parent1: passengerInstance.parent1,
        parent2: passengerInstance.parent2,
        budget: passengerInstance.budget,
        email: passengerInstance.email,
        flights:[]
    });
}
module.exports = { passenger, passengerTable, insertpassenger };