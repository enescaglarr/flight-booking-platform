const request = require("supertest");
const { app, connection } = require("../../UnitTests/testServer.js");

jest.mock("../../ApiAuthentication/verifyToken.js", () => (req, res, next) => {
  req.user = { uid: "test-user-id" }; // Mock user ID
  next();
});

jest.mock("../../ApiAuthorization/authorization.js", () => ({
  passengerAccess: (req, res, next) => next(),
  adminAccess: (req, res, next) => next(),
}));

const { passengerTable } = require("../../Models/Passenger.js");
const { flightTable } = require("../../Models/Flight.js");

function queryAsync(query, values) {
  return new Promise((resolve, reject) => {
    connection.query(query, values, (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    });
  });
}

const passengerData = [
  { passenger_id: "AJD125KT", name: "Test User", firebase_id: "test-user-id" },
];
const seatData = [
  {
    flight_id: "SU1024",
    passenger_id: "AJD125KT",
    seat_number: "21A",
    parentPassenger: null,
    isChildSittingWithParent: 0,
  },
];


beforeAll(async () => {
  await queryAsync("DELETE FROM Seats WHERE passenger_id IN ('AJD125KT')");
  await queryAsync("DELETE FROM Passengers WHERE passenger_id IN ('AJD125KT')");

  for (const data of passengerData) {
    const query = `
      INSERT INTO Passengers (passenger_id, name, firebase_id)
      VALUES (?, ?, ?)
    `;
    const values = [data.passenger_id, data.name, data.firebase_id];
    await queryAsync(query, values);
  }

  for (const data of seatData) {
    const query = `
      INSERT INTO Seats (flight_id, passenger_id, seat_number, parentPassenger, isChildSittingWithParent)
      VALUES (?, ?, ?, ?, ?)
    `;
    const values = [
      data.flight_id,
      data.passenger_id,
      data.seat_number,
      data.parentPassenger,
      data.isChildSittingWithParent,
    ];
    await queryAsync(query, values);
  }

  await passengerTable.insertMany(
    passengerData.map((data) => ({
      passenger_id: data.passenger_id,
      firebase_id: data.firebase_id,
      flights: [seatData[0].flight_id],
    }))
  );

  await flightTable.insertMany([
    {
      flightNumber: seatData[0].flight_id,
      seats: [seatData[0].passenger_id],
    },
  ]);
}, 20000); // Increased timeout to 20000 ms

// Clean up database after tests
afterAll(async () => {
  await queryAsync("DELETE FROM Seats WHERE passenger_id IN ('AJD125KT')");
  await queryAsync("DELETE FROM Passengers WHERE passenger_id IN ('AJD125KT')");
  await passengerTable.deleteMany({ passenger_id: { $in: ["AJD125KT"] } });
  await flightTable.deleteMany({ flightNumber: { $in: ["SU1024"] } });
  connection.end();
});

const authToken =
  "eyJhbGciOiJSUzI1NiIsImtpZCI6IjNjOTNjMWEyNGNhZjgyN2I4ZGRlOWY4MmQyMzE1MzY1MDg4YWU2MTIiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3NlY3VyZXRva2VuLmdvb2dsZS5jb20vY3MzMDgtZWY0NmIiLCJhdWQiOiJjczMwOC1lZjQ2YiIsImF1dGhfdGltZSI6MTcxNjMwODU4OSwidXNlcl9pZCI6IjA4UlBySmJwMEFYRlhRMkVMODUyNnUweHJDeTEiLCJzdWIiOiIwOFJQckpicDBBWEZYUTJFTDg1MjZ1MHhyQ3kxIiwiaWF0IjoxNzE2MzA4NTg5LCJleHAiOjE3MTYzMTIxODksImVtYWlsIjoidGltdXJAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOmZhbHNlLCJmaXJlYmFzZSI6eyJpZGVudGl0aWVzIjp7ImVtYWlsIjpbInRpbXVyQGdtYWlsLmNvbSJdfSwic2lnbl9pbl9wcm92aWRyIjoicGFzc3dvcmQifX0.E5TAfTN0KDCiMA2T1FqBmyPThbxlYORAC_uFggSeGlI1QYh3kKkc3SpZIR1Qal2xlRFqGr9kfL5nOpl_QsD-XhoFZj1k6aWzRJkuXnE_nDXZJFbymxOjj6E9LqW08LY6TXLpqyNW3vsNzN20LEdV4Qhm02KA5oxmHZH60VUlWiYPLrLRZoatFE9LAzdXNy2SjoHqJLcVQ9VjujEiMDwhmV6H5Yo4WdYPLnHcuoKpveS3EfoUY0Bvpy-q_-HDQV3hAFqOqAK8_MDLp1fyM31Ncr2t4pXqtUH6e5D9BHQnsmGVCwXW98J4v6GhIqg9dg6JmNknlhHOPAO1ulJoJqnNlw";

describe("DELETE /cancelFlight/:flightId", () => {
  it("should cancel the flight and delete the seat for a normal passenger", async () => {
    const response = await request(app)
      .delete("/cancelFlight/SU1024")
      .set("Accept", "application/json")
      .set("Authorization", `Bearer ${authToken}`); // Add the authorization header

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty(
      "message",
      "Seat deleted and flight removed from passenger's flights list successfully"
    );

    // Verify that the seat has been deleted from the database
    const verifyQuery = "SELECT * FROM Seats WHERE passenger_id = ?";
    const verifyValues = ["AJD125KT"];

    const results = await queryAsync(verifyQuery, verifyValues);
    expect(results.length).toBe(0);

    console.log(
      "cancelFlight successfully cancelled SU1024 for Passenger AJD125KT"
    );
  }, 20000); // Increased timeout to 20000 ms
});
