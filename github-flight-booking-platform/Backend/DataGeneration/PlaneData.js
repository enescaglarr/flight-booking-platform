const faker = require("faker");
const h = require("../helper_functions");
const { connectToDatabase } = require("../DatabaseConnection/sql-connection");
const {Mongoose_Connection,mongoose} = require("../DatabaseConnection/mongo-connection");
const { planeTable } = require("../Models/Plane");

async function generatePlanes() {
  const uniquePlaneIDs = new Set();
  while (uniquePlaneIDs.size < 40) {
    const PlaneID = h.generateID("plane");
    uniquePlaneIDs.add(PlaneID);
  }
  
  console.log("Unique PlaneID's are generated");
  const planeIDs = Array.from(uniquePlaneIDs);

  const planeDataArray = [];
  for (let count = 0; count < planeIDs.length; count++) {
    const PlaneID = planeIDs[count];
    const PlaneType = [
      "Boeing 767",
      "Boeing 777",
      "Airbus A380",
      "Airbus A350",
    ][h.getRandomInt(0, 4)];

    let CrewLimit, PassengerLimit, SeniorityRestriction;

    switch (PlaneType) {
      case "Boeing 767":
        CrewLimit = 9;
        PassengerLimit = 120;
        SeniorityRestriction = 1;
        break;
      case "Boeing 777":
        CrewLimit = 15;
        PassengerLimit = 180;
        SeniorityRestriction = 2;
        break;
      case "Airbus A380":
        CrewLimit = 21;
        PassengerLimit = 240;
        SeniorityRestriction = 3;
        break;
      case "Airbus A350":
        CrewLimit = 26;
        PassengerLimit = 300;
        SeniorityRestriction = 4;
        break;
    }

    const seatLimit = CrewLimit + PassengerLimit;
    const planeData = {
      plane_id: PlaneID,
      type: PlaneType,
      level: SeniorityRestriction,
      passengerCapacity: PassengerLimit,
      crewCapacity: CrewLimit,
      seatCapacity: seatLimit,
    };

    planeDataArray.push(planeData);
    console.log(planeDataArray[count]);
  }

  await insertPlanesIntoDatabase(planeDataArray);
}

async function insertPlanesIntoDatabase(planeDataArray) {
  const connection = await connectToDatabase();

  try {
    for (const planeData of planeDataArray) {
      const {
        plane_id,
        type,
        level,
        passengerCapacity,
        crewCapacity,
        seatCapacity,
      } = planeData;
      const sql = `
         INSERT INTO Planes (plane_id, type, level, passengerCapacity, crewCapacity, seatCapacity)
         VALUES (?, ?, ?, ?, ?, ?);
       `;
      await new Promise((resolve, reject) => {
        connection.query(
          sql,
          [
            plane_id,
            type,
            level,
            passengerCapacity,
            crewCapacity,
            seatCapacity,
          ],
          (err, results) => {
            if (err) {
              console.error("Failed to insert plane data:", err);
              reject(err);
            } else {
              //console.log("Plane data inserted:", results);
              resolve();
            }
          }
        );
      });
    }
  } catch (error) {
    console.error("Error while inserting plane data into database:", error);
    throw error;
  } finally {
    connection.end();
  }
  await insertPlanesIntoMongoDB(planeDataArray);

  async function insertPlanesIntoMongoDB(planeDataArray) {
    try {
      await planeTable.insertMany(planeDataArray);
      //console.log("Plane data successfully inserted into MongoDB");
    } catch (error) {
      //console.error("Error while inserting plane data into MongoDB:", error);
      throw error;
    }
  }
}
generatePlanes();
