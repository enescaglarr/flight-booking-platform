const express = require("express");
const router = express.Router();
const authentication = require("../../ApiAuthentication/verifyToken.js");
const { passengerAccess } = require("../../ApiAuthorization/authorization.js");

const { passengerTable } = require("../../../Models/Passenger.js");
const { flightTable } = require("../../../Models/Flight.js");
//Helper Functions

const getSeatInformation = (passengerId, flightId, connection, callback) => {
  const query =
    "SELECT * FROM Seats WHERE (passenger_id = ? OR parentPassenger = ?) AND flight_id = ?";
  connection.query(
    query,
    [passengerId, passengerId, flightId],
    (error, results) => {
      if (error) {
        console.error("Error executing query:", error);
        return callback(error, null);
      }
      callback(null, results);
    }
  );
};

const deleteSeatPassenger = (passengerId, flightId, connection, callback) => {
  const query = "DELETE FROM Seats WHERE passenger_id = ? AND flight_id = ?";
  connection.query(query, [passengerId, flightId], (error, results) => {
    if (error) {
      console.error("Error executing query:", error);
      return callback(error, null);
    }
    callback(null, results.affectedRows); // Return the number of rows affected
  });
};

const deleteSeatParent = (parentPassenger, flightId, connection, callback) => {
  const query = "DELETE FROM Seats WHERE parentPassenger = ? AND flight_id = ?";
  connection.query(query, [parentPassenger, flightId], (error, results) => {
    if (error) {
      console.error("Error executing query:", error);
      return callback(error, null);
    }
    callback(null, results.affectedRows); // Return the number of rows affected
  });
};

const updateSeatInfo = (flightId, passengerId, connection, callback) => {
  const query = `
    UPDATE Seats
    SET passenger_id = parentPassenger,
        parentPassenger = NULL,
        isChildSittingWithParent = NULL
    WHERE flight_id = ? AND passenger_id = ?;
  `;

  connection.query(query, [flightId, passengerId], (error, results) => {
    if (error) {
      console.error("Error executing query:", error);
      return callback(error, null);
    }
    callback(null, results);
  });
};

const removeFlightFromPassenger = async (passengerId, flightId) => {
  //MongoDB Passenger flights classi duzenliyor
  try {
    const result = await passengerTable.updateOne(
      { passenger_id: passengerId },
      { $pull: { flights: flightId } }
    );
    console.log(`Flight ID ${flightId} removed from passenger ${passengerId}`);
    return result;
  } catch (error) {
    console.error("Error removing flight ID from passenger:", error);
    throw error;
  }
};

const removeFlightFromPassengersUsingParent = async (passengerId, flightId) => {
  try {
    // MongoDB Passenger flights classi duzenliyor
    const passenger = await passengerTable.findOne({
      passenger_id: passengerId,
    });
    console.log("burada");

    const result = await passengerTable.updateOne(
      { $or: [{ parent1: passengerId }, { parent2: passengerId }] },
      { $pull: { flights: flightId } }
    );

    const result2 = await passengerTable.updateOne(
      { passenger_id: passengerId },
      { $pull: { flights: flightId } }
    );
    //console.log(result);
    console.log(
      `Flight ID ${flightId} removed from passenger with parent ID ${passengerId}`
    );
    return result;
  } catch (error) {
    console.error("Error removing flight ID from passenger:", error);
    throw error;
  }
};

const removeSeatFromFlight = async (flightId, passengerId) => {
  try {
    await flightTable.updateOne(
      { flightNumber: flightId },
      { $pull: { seats: { $in: [passengerId] } } }
    );
    console.log(
      `Seat for passenger ID ${passengerId} removed from flight ${flightId}`
    );
  } catch (error) {
    console.error("Error removing seat from flight:", error);
    throw error;
  }
};

const updateSeatFromFlight = async (flightId, passengerId) => {
  try {
    //console.log(passengerId);
    let temp = await flightTable.findOne({
      flightNumber: flightId,
      seats: { $elemMatch: { $elemMatch: { $eq: passengerId } } },
    });

    //console.log(`temp ${temp}`);

    // console.log(temp["seats"]);

    let tempArr;
    let tempArrIndex;

    // Find the index of the inner array that contains the passengerId
    temp["seats"].forEach((row, index) => {
      if (row[0] == passengerId) {
        //console.log(row);
        tempArr = row;
        tempArrIndex = index;
      }
    });

    if (!tempArr) {
      console.log(`No seat found with passengerId ${passengerId}`);
      return;
    }

    // Modify the tempArr as needed
    tempArr[0] = tempArr[2];
    tempArr[2] = null;
    tempArr[3] = null;

    //console.log(tempArr);

    // Update the specific nested array element within the seats array
    let updateQuery = {};
    updateQuery[`seats.${tempArrIndex}`] = tempArr;

    await flightTable.updateOne({ _id: temp._id }, { $set: updateQuery });

    return;
    console.log(
      `Seat for passenger ID ${passengerId} removed from flight ${flightId}`
    );
  } catch (error) {
    console.error("Error removing seat from flight:", error);
    throw error;
  }
};

router.delete(
  "/:flightId",
  authentication,
  passengerAccess,
  async (req, res) => {
    const { flightId } = req.params; // Corrected to match the route path
    const firebaseId = req.user.uid;
    try {
      // Find the passenger ID using the firebaseId

      const passenger = await passengerTable.findOne({
        firebase_id: firebaseId,
      });

      if (!passenger) {
        return res.status(404).json({
          message: "Passenger not found for firebase_id: " + firebaseId,
        });
      }

      var passengerId = passenger.passenger_id;
      //console.log(flightId); We can get flightId TESTED
      //console.log(passengerId); We can get passengerId TESTED
      getSeatInformation(
        passengerId,
        flightId,
        req.mysqlConnection,
        (error, seatInfo) => {
          if (error) {
            return res.status(500).json({ message: "Internal Server Error" });
          }
          const seatInformation = seatInfo[0];
          console.log(seatInfo);

          seatInfo.forEach((element) => {
            //

            if (element["parentPassenger"] == null) {
              // tek başına gidiyor satırı sil
              // parent yok komple satırı sil

              deleteSeatPassenger(
                passengerId,
                flightId,
                req.mysqlConnection,
                (deleteError, affectedRows) => {
                  if (deleteError) {
                    return res
                      .status(500)
                      .json({ message: "Internal Server Error" });
                  }
                  if (affectedRows === 0) {
                    return res.status(404).json({ message: "Seat not found" });
                  }
                  console.log(`Deleted ${affectedRows} row(s)`);
                  //res.json({ message: "Seat deleted successfully" });
                }
              );
              try {
                const removeResult = removeFlightFromPassenger(
                  passengerId,
                  flightId
                );
                console.log(
                  `Removed flight from passenger's flights list:`,
                  removeResult
                );
                const mongoSeatRemove = removeSeatFromFlight(
                  flightId,
                  passengerId
                );
                console.log(
                  `Removed seats from flight Seats:`,
                  mongoSeatRemove
                );

                res.json({
                  message:
                    "Seat deleted and flight removed from passenger's flights list successfully",
                });
              } catch (removeError) {
                res.status(500).json({ message: "Internal Server Error" });
              }
            } else if (element["passenger_id"] == passengerId) {
              // parent var çocuğu silicek

              if (element["isChildSittingWithParent"] == 0) {
                // parenttan ayrı oturuyor satırı sil

                deleteSeatPassenger(
                  passengerId,
                  flightId,
                  req.mysqlConnection,
                  (deleteError, affectedRows) => {
                    if (deleteError) {
                      return res
                        .status(500)
                        .json({ message: "Internal Server Error" });
                    }
                    if (affectedRows === 0) {
                      return res
                        .status(404)
                        .json({ message: "Seat not found" });
                    }
                    console.log(`Deleted ${affectedRows} row(s)`);
                    //res.json({ message: "Seat deleted successfully" });
                  }
                );
                try {
                  const removeResult = removeFlightFromPassenger(
                    passengerId,
                    flightId
                  );
                  console.log(
                    `Removed flight from passenger's flights list:`,
                    removeResult
                  );
                  const mongoSeatRemove = removeSeatFromFlight(
                    flightId,
                    passengerId
                  );
                  console.log(
                    `Removed seats from flight Seats:`,
                    mongoSeatRemove
                  );

                  res.json({
                    message:
                      "Seat deleted and flight removed from passenger's flights list successfully",
                  });
                } catch (removeError) {
                  res.status(500).json({ message: "Internal Server Error" });
                }
              } else if (element["isChildSittingWithParent"] == 1) {
                // parent passenger id yi passenger id yerine koy
                // parent ile alakalı diğer bilgilri null yap
                // tek başına oturuyormuş gibi değiştir yani

                // FIX: this passed a bare `connection` variable, which is never defined
                // anywhere in this file (every other call here correctly uses
                // req.mysqlConnection) - it threw ReferenceError: connection is not
                // defined whenever this branch ran (a child cancels their own seat while
                // still sitting with a parent), leaving the request hanging with no
                // response.
                const updateParentSQL = updateSeatInfo(
                  flightId,
                  passengerId,
                  req.mysqlConnection,
                  (error, results) => {
                    if (error) {
                      console.error("Error:", error);
                    } else {
                      console.log("Update Results:", results);
                    }
                  }
                );

                try {
                  const updateParent = updateSeatFromFlight(
                    flightId,
                    passengerId
                  ); //Seats update ediyor

                  const removeResult = removeFlightFromPassenger(
                    passengerId,
                    flightId
                  );
                } catch (removeError) {
                  res.status(500).json({ message: "Internal Server Error" });
                }
              }
            } else if (element["parentPassenger"] == passengerId) {
              // parent var parent ı silicek (cocuk da gıdıcek)
              // parent siliyorsun komple satırı sil

              deleteSeatParent(
                passengerId,
                flightId,
                req.mysqlConnection,
                (error, affectedRows) => {
                  if (error) {
                    console.error("Error deleting seat parent info:", error);
                  } else {
                    console.log(
                      `Successfully deleted ${affectedRows} row(s) for parent passenger ${passengerId} on flight ${flightId}`
                    );
                  }
                }
              );

              const mongoSeatRemove = removeSeatFromFlight(
                flightId,
                passengerId
              );
              console.log(`Removed seats from flight Seats:`, mongoSeatRemove);

              removeFlightFromPassengersUsingParent(passengerId, flightId);
            }
          });
        }
      );
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;
