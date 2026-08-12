const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../../.env') });

const options = {
  socketTimeoutMS: 30000, // Example: 30 seconds
};

// Establish the Mongoose connection
mongoose.connect(process.env.URI,options)
  .then(() => {
      console.log('Connected to MongoDB Database');
      const { seedDatabase } = require('../DataGeneration/seedData');
      seedDatabase();
  })
  .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
  });

// Export the Mongoose connection
module.exports = mongoose;
