const express = require("express");
const mongoose = require('mongoose');
const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config({ path: '../../.env' });

async function createServer() {

    const app = express();
    app.use(express.json());

    try {
        await mongoose.connect(process.env.URI_TEST);
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        throw error;
    }

    const DB_PASSWORD = process.env.DB_PASSWORD_TEST;

    if (!DB_PASSWORD) {
        console.error('DB_PASSWORD not found in environment variables. Cannot establish MySQL connection.');
        throw new Error('DB_PASSWORD not found');
    }
    console.log(process.env.DB_NAME_TEST);
    function createConnection() {
        return mysql.createConnection({
            host: process.env.DB_HOST_TEST,
            port: process.env.DB_PORT_TEST,
            user: process.env.DB_USER_TEST,
            password: DB_PASSWORD,
            database: process.env.DB_NAME_TEST
        });
    }

    const connection = createConnection();

    await new Promise((resolve, reject) => {
        connection.connect((err) => {
            if (err) {
                console.error('Error connecting to MySQL:', err);
                reject(err);
            } else {
                console.log('Connected to MySQL Database');
                resolve();
            }
        });
    });

    app.locals.mysqlConnection = connection;
    app.locals.mongoConnection = mongoose.connection;

    app.use((req, res, next) => {
        req.mysqlConnection = connection;
        next();
    });

    // Register routes here
    const passengerRouter = require("../routes/classRoutes/passengerRoute.js");
    app.use('/passengers', passengerRouter);

    const cabinCrewRouter = require("../routes/classRoutes/cabinCrewRoute.js");
    app.use('/cabinCrew', cabinCrewRouter);

    const pilotRouter = require("../routes/classRoutes/pilotRoute.js");
    app.use('/pilot', pilotRouter);

    const planeRouter = require("../routes/classRoutes/planeRoute.js");
    app.use('/plane', planeRouter);

    const flightRouter = require("../routes/classRoutes/flightRoute.js");
    app.use('/flight', flightRouter);

    const tabularViewRouter = require("../routes/viewRoutes/tabularViewRoute.js");
    app.use('/tabularView', tabularViewRouter);

    const planeViewRouter = require("../routes/viewRoutes/planeViewRoute.js");
    app.use('/planeView', planeViewRouter);

    const extendedViewRouter = require("../routes/viewRoutes/extendedViewRoute.js");
    app.use('/extendedView', extendedViewRouter);

    const loginRouter = require("../routes/authorizationRoutes/loginRoute.js");
    app.use('/login', loginRouter);

    const addToBalanceRouter = require("../routes/generalRoutes/addToBalance.js");
    app.use('/addToBalance', addToBalanceRouter);

    const getUserBalanceRouter = require("../routes/generalRoutes/getUserBalance.js");
    app.use('/getUserBalance', getUserBalanceRouter);

    const getUserFlightsRouter = require("../routes/generalRoutes/getUserFlights.js");
    app.use('/getUserFlights', getUserFlightsRouter);

    const locationRouter = require("../routes/classRoutes/locationRoute.js");
    app.use('/location', locationRouter);

    const getFlightsFromToOnRouter = require("../routes/generalRoutes/getFlightsFromToOn.js");
    app.use('/getFlightsFromToOn', getFlightsFromToOnRouter);

    const bookTicketRouter = require("../routes/generalRoutes/bookTicket.js");
    app.use('/bookTicket', bookTicketRouter);

    return app;
}

module.exports = createServer;