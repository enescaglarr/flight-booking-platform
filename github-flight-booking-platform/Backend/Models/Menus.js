const mongoose = require('mongoose');

class MenuClass {
    
    constructor(id, name, is_vegan, is_halal, price) {
        this.id = id;
        this.name = name;
        this.is_vegan = is_vegan;
        this.is_halal = is_halal;
        this.price = price;
        
    }

    displayMenuInfo(){
        console.log(`Menu ID: ${this.id}`);
        console.log(`Menu Name: ${this.name}`);
        if(this.is_halal){
            console.log("This menu is halal");
        }
        if(this.is_vegan){
            console.log("This menu is vegan");
        }
        console.log(`Price: ${this.price}`);
    }
}

const menuSchema = new mongoose.Schema({
    menuID: String,
    name: String,
    vegan: Boolean,
    halal: Boolean,
    price: Number,
}, {
    versionKey: false
});

const menuTable = mongoose.model('Menu', menuSchema);
async function insertMenu(menuInstance) {
    try {
        await menuTable.create({
            menuID: menuInstance.id,
            name: menuInstance.name,
            vegan: menuInstance.is_vegan,
            halal: menuInstance.is_halal,
            price: menuInstance.price,
        });
        console.log('Menu inserted successfully');
    } catch (error) {
        console.error('Error inserting Menu:', error);
    }
}

module.exports = {MenuClass, insertMenu, menuTable};
