const mongoose = require('mongoose');

class AdminClass {
    constructor(firebase_id) {
        this.firebase_id = firebase_id;
    }

}


const adminSchema = new mongoose.Schema({
    firebase_id: {
        type: String,
        required: true
    }
}, {
    versionKey: false
});


const adminTable = mongoose.model('Admins', adminSchema);


async function insertAdmin(fid) {
    try {
        await adminTable.create({
            firebase_id: fid
        });
        console.log(`Mongo admin inserted`);
    } catch (error) {
        console.error('Error inserting admin:', error);
    }
}


module.exports = { AdminClass, adminTable, insertAdmin};