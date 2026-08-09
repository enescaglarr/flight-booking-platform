// Hardcoded, idempotent seed data for local/demo use.
// Runs automatically every time the backend starts (see mongo-connection.js)
// so there is always something to search/book without a manual data-gen step.

const { locationTable } = require("../Models/Location");
const { planeTable } = require("../Models/Plane");
const { flightTable } = require("../Models/Flight");
const { passengerTable } = require("../Models/Passenger");
const { connectToDatabase } = require("../DatabaseConnection/sql-connection");

const AIRPORTS = [
  { country_name: "Turkiye", city_name: "Istanbul", airport_name: "Istanbul Airport", airport_code: "IST", latitude: 41.2753, longitude: 28.7519 },
  { country_name: "United Kingdom", city_name: "London", airport_name: "Heathrow Airport", airport_code: "LHR", latitude: 51.4700, longitude: -0.4543 },
  { country_name: "France", city_name: "Paris", airport_name: "Charles de Gaulle Airport", airport_code: "CDG", latitude: 49.0097, longitude: 2.5479 },
  { country_name: "United States", city_name: "New York", airport_name: "John F. Kennedy Intl Airport", airport_code: "JFK", latitude: 40.6413, longitude: -73.7781 },
];

// Simple Istanbul hub-and-spoke network.
const PLANES = [
  { plane_id: "PLN0001", type: "Boeing 767", level: 1, passengerCapacity: 120, crewCapacity: 9, seatCapacity: 129 },
  { plane_id: "PLN0002", type: "Boeing 777", level: 2, passengerCapacity: 180, crewCapacity: 15, seatCapacity: 195 },
  { plane_id: "PLN0003", type: "Airbus A380", level: 3, passengerCapacity: 240, crewCapacity: 21, seatCapacity: 261 },
];

const ROUTES = [
  { source: "IST", destination: "LHR", distance: 2500, duration: 3.9, plane_id: "PLN0001" },
  { source: "LHR", destination: "IST", distance: 2500, duration: 4.0, plane_id: "PLN0001" },
  { source: "IST", destination: "CDG", distance: 2250, duration: 3.6, plane_id: "PLN0002" },
  { source: "CDG", destination: "IST", distance: 2250, duration: 3.7, plane_id: "PLN0002" },
  { source: "IST", destination: "JFK", distance: 8050, duration: 10.8, plane_id: "PLN0003" },
  { source: "JFK", destination: "IST", distance: 8050, duration: 10.5, plane_id: "PLN0003" },
];

// How many days ahead (from "now", recomputed on every server start) to keep flights available for.
const DAYS_AHEAD = 10;

// A handful of fake passengers + a few pre-taken seats per (otherwise empty) flight,
// purely so the seat map looks realistic instead of completely empty. Never touches
// a flight that already has a real booking on it (see seedTakenSeats below).
const DEMO_PASSENGERS = [
  { passenger_id: "DP000001", name: "Ayse Yilmaz", age: 34, gender: "F", nationality: "Turkish", email: "demo1@suflight.test", budget: 1000 },
  { passenger_id: "DP000002", name: "Mehmet Kaya", age: 41, gender: "M", nationality: "Turkish", email: "demo2@suflight.test", budget: 1000 },
  { passenger_id: "DP000003", name: "John Smith", age: 29, gender: "M", nationality: "British", email: "demo3@suflight.test", budget: 1000 },
  { passenger_id: "DP000004", name: "Emma Brown", age: 37, gender: "F", nationality: "British", email: "demo4@suflight.test", budget: 1000 },
  { passenger_id: "DP000005", name: "Pierre Dubois", age: 52, gender: "M", nationality: "French", email: "demo5@suflight.test", budget: 1000 },
  { passenger_id: "DP000006", name: "Sophie Martin", age: 26, gender: "F", nationality: "French", email: "demo6@suflight.test", budget: 1000 },
  { passenger_id: "DP000007", name: "James Wilson", age: 45, gender: "M", nationality: "American", email: "demo7@suflight.test", budget: 1000 },
  { passenger_id: "DP000008", name: "Olivia Davis", age: 31, gender: "F", nationality: "American", email: "demo8@suflight.test", budget: 1000 },
];

// Rows chosen to fit every seeded plane (smallest has 20 rows): a couple of
// business seats (rows 1-5) and a spread of economy seats.
const TAKEN_SEAT_NUMBERS = ["3A", "3D", "7B", "10C", "10D", "14F", "18A"];

function formatDateTime(date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function buildFlights() {
  const flights = [];
  let counter = 1;
  for (const route of ROUTES) {
    for (let dayOffset = 0; dayOffset < DAYS_AHEAD; dayOffset++) {
      const departure = new Date();
      departure.setDate(departure.getDate() + dayOffset);
      departure.setHours(9, 0, 0, 0);

      flights.push({
        flightNumber: `SD${String(counter).padStart(4, "0")}`,
        destination: route.destination,
        source: route.source,
        duration: route.duration,
        distance: route.distance,
        date_time: formatDateTime(departure),
        plane_id: route.plane_id,
        shared_flight_company_id: null,
        shared_flight_company_name: null,
      });
      counter++;
    }
  }
  return flights;
}

async function seedLocationsMongo() {
  for (const airport of AIRPORTS) {
    await locationTable.updateOne(
      { airport_code: airport.airport_code },
      { $setOnInsert: airport },
      { upsert: true }
    );
  }
}

async function seedPlanesMongo() {
  for (const plane of PLANES) {
    await planeTable.updateOne(
      { plane_id: plane.plane_id },
      { $setOnInsert: plane },
      { upsert: true }
    );
  }
}

async function seedFlightsMongo(flights) {
  for (const flight of flights) {
    await flightTable.updateOne(
      { flightNumber: flight.flightNumber },
      {
        $set: {
          destination: flight.destination,
          source: flight.source,
          duration: flight.duration,
          distance: flight.distance,
          date_time: flight.date_time,
          plane_id: flight.plane_id,
          shared_flight_company_id: flight.shared_flight_company_id,
          shared_flight_company_name: flight.shared_flight_company_name,
        },
        // Never touch live booking state on an existing flight.
        $setOnInsert: { crew: [], pilots: [], seats: [] },
      },
      { upsert: true }
    );
  }
}

async function seedPassengersMongo() {
  for (const p of DEMO_PASSENGERS) {
    await passengerTable.updateOne(
      { passenger_id: p.passenger_id },
      {
        $setOnInsert: {
          ...p,
          parent1: null,
          parent2: null,
          flights: [],
          firebase_id: null,
        },
      },
      { upsert: true }
    );
  }
}

async function seedPassengersSQL(connection) {
  for (const p of DEMO_PASSENGERS) {
    await query(
      connection,
      `INSERT IGNORE INTO Passengers (passenger_id, name, age, gender, nationality, email, budget, firebase_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.passenger_id, p.name, p.age, p.gender, p.nationality, p.email, p.budget, null]
    );
  }
}

// Only seeds fake "taken" seats onto a flight that has ZERO existing seats
// (i.e. nobody, real or fake, has booked it yet) so a real test booking is
// never touched, duplicated, or double-booked into the same seat.
async function seedTakenSeats(flights, connection) {
  for (let i = 0; i < flights.length; i++) {
    const flight = await flightTable.findOne({ flightNumber: flights[i].flightNumber });
    if (!flight || flight.seats.length > 0) continue;

    const newSeats = TAKEN_SEAT_NUMBERS.map((seatNumber, seatIdx) => {
      const passenger = DEMO_PASSENGERS[(i + seatIdx) % DEMO_PASSENGERS.length];
      return { seatNumber, passenger };
    });

    await flightTable.updateOne(
      { flightNumber: flights[i].flightNumber, seats: { $size: 0 } },
      { $push: { seats: { $each: newSeats.map(s => [s.passenger.passenger_id, s.seatNumber, null, false]) } } }
    );

    for (const { seatNumber, passenger } of newSeats) {
      await query(
        connection,
        `INSERT IGNORE INTO Seats (flight_id, passenger_id, seat_number, parentPassenger, isChildSittingWithParent)
         VALUES (?, ?, ?, ?, ?)`,
        [flights[i].flightNumber, passenger.passenger_id, seatNumber, null, false]
      );
    }
  }
}

function query(connection, sql, params) {
  return new Promise((resolve, reject) => {
    connection.query(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

async function seedLocationsSQL(connection) {
  for (const a of AIRPORTS) {
    await query(
      connection,
      `INSERT IGNORE INTO Locations (country_name, city_name, airport_name, airport_code, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [a.country_name, a.city_name, a.airport_name, a.airport_code, a.latitude, a.longitude]
    );
  }
}

async function seedPlanesSQL(connection) {
  for (const p of PLANES) {
    await query(
      connection,
      `INSERT IGNORE INTO Planes (plane_id, type, level, passengerCapacity, crewCapacity, seatCapacity)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [p.plane_id, p.type, p.level, p.passengerCapacity, p.crewCapacity, p.seatCapacity]
    );
  }
}

async function seedFlightsSQL(connection, flights) {
  for (const f of flights) {
    await query(
      connection,
      `INSERT INTO Flights (flight_id, destination, source, duration, distance, date_time, plane_id, shared_flight_company, shared_flight_company_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         destination = VALUES(destination),
         source = VALUES(source),
         duration = VALUES(duration),
         distance = VALUES(distance),
         date_time = VALUES(date_time),
         plane_id = VALUES(plane_id),
         shared_flight_company = VALUES(shared_flight_company),
         shared_flight_company_name = VALUES(shared_flight_company_name)`,
      [
        f.flightNumber,
        f.destination,
        f.source,
        f.duration,
        f.distance,
        f.date_time,
        f.plane_id,
        null,
        f.shared_flight_company_name,
      ]
    );
  }
}

async function seedDatabase() {
  const flights = buildFlights();

  try {
    await seedLocationsMongo();
    await seedPlanesMongo();
    await seedPassengersMongo();
    await seedFlightsMongo(flights);
  } catch (error) {
    console.error("Error seeding MongoDB demo data:", error);
  }

  let connection;
  try {
    connection = await connectToDatabase();
    await seedLocationsSQL(connection);
    await seedPlanesSQL(connection);
    await seedPassengersSQL(connection);
    await seedFlightsSQL(connection, flights);
    await seedTakenSeats(flights, connection);
    console.log(`Seed data ready: ${AIRPORTS.length} airports, ${flights.length} flights over the next ${DAYS_AHEAD} days.`);
  } catch (error) {
    console.error("Error seeding MySQL demo data:", error);
  } finally {
    if (connection) connection.end();
  }
}

module.exports = { seedDatabase };
