const express = require("express");
const app = express();
const cors = require('cors')
app.use(cors());

const mysql = require('mysql2');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const Mongoose_Connection = require("../DatabaseConnection/mongo-connection");

// Check if DB_PASSWORD is available in environment variables
const DB_HOST = process.env.DB_HOST;
const DB_PORT = process.env.DB_PORT;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;

// Ensure DB_PASSWORD is available before establishing the connection
if (DB_HOST && DB_PORT && DB_USER && DB_PASSWORD && DB_NAME) {

    // Function to create MySQL connection
    function createConnection() {
        return mysql.createConnection({
            host: DB_HOST,
            port: DB_PORT,
            user: DB_USER,
            password: DB_PASSWORD,
            database: DB_NAME
        });
    }

    // Establish MySQL connection
    const connection = createConnection();

    // Connect to the database
    connection.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL:', err);
            return;
        }
        console.log('Connected to MySQL Database');
    });

    // Pass the connection object to route handlers
    app.use((req, res, next) => {
        req.mysqlConnection = connection;
        next();
    });

} else {
    console.error('DB_PASSWORD not found in environment variables. Cannot establish MySQL connection.');
}

app.use(express.json());

const passengerRouter = require("./routes/classRoutes/passengerRoute.js");
app.use('/passengers', passengerRouter);

const cabinCrewRouter = require("./routes/classRoutes/cabinCrewRoute.js");
app.use('/cabinCrew', cabinCrewRouter);

const pilotRouter = require("./routes/classRoutes/pilotRoute.js");
app.use('/pilot', pilotRouter);

const planeRouter = require("./routes/classRoutes/planeRoute.js");
app.use('/plane', planeRouter);

const flightRouter = require("./routes/classRoutes/flightRoute.js");
app.use('/flight', flightRouter);

const tabularViewRouter = require("./routes/viewRoutes/tabularViewRoute.js");
app.use('/tabularView', tabularViewRouter);

const planeViewRouter = require("./routes/viewRoutes/planeViewRoute.js");
app.use('/planeView', planeViewRouter);

const extendedViewRouter = require("./routes/viewRoutes/extendedViewRoute.js");
app.use('/extendedView', extendedViewRouter);

const loginRouter = require("./routes/authorizationRoutes/loginRoute.js");
app.use('/login', loginRouter);

const addToBalanceRouter = require("./routes/generalRoutes/addToBalance.js");
app.use('/addToBalance', addToBalanceRouter);

const getUserBalanceRouter = require("./routes/generalRoutes/getUserBalance.js");
app.use('/getUserBalance', getUserBalanceRouter);

const getUserFlightsRouter = require("./routes/generalRoutes/getUserFlights.js");
app.use('/getUserFlights', getUserFlightsRouter);

const locationRouter = require("./routes/classRoutes/locationRoute.js");
app.use('/location', locationRouter);

const getFlightsFromToOnRouter = require("./routes/generalRoutes/getFlightsFromToOn.js");
app.use('/getFlightsFromToOn', getFlightsFromToOnRouter);

const bookTicketRouter = require("./routes/generalRoutes/bookTicket.js");
app.use('/bookTicket', bookTicketRouter);


const cancelFlight = require("./routes/generalRoutes/cancelFlight.js");
app.use("/cancelFlight", cancelFlight);



const signUpRouter = require("./routes/authorizationRoutes/signUpRoute.js");
app.use('/signUp', signUpRouter);

app.listen(3000, () => console.log('Server Started'));

