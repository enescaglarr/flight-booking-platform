const express = require("express");
const router = express.Router();
const authentication = require("../../ApiAuthentication/verifyToken.js");
const { passengerAccess } = require("../../ApiAuthorization/authorization.js");

const { passengerTable } = require("../../../Models/Passenger.js");
const { flightTable } = require("../../../Models/Flight.js");

function query(connection, sql, params) {
  return new Promise((resolve, reject) => {
    connection.query(sql, params, (error, results) => {
      if (error) reject(error);
      else resolve(results);
    });
  });
}

router.delete(
  "/:flightId",
  authentication,
  passengerAccess,
  async (req, res) => {
    const { flightId } = req.params;
    const firebaseId = req.user.uid;
    try {
      const passenger = await passengerTable.findOne({
        firebase_id: firebaseId,
      });

      if (!passenger) {
        return res.status(404).json({
          message: "Passenger not found for firebase_id: " + firebaseId,
        });
      }

      const passengerId = passenger.passenger_id;

      const deleteResult = await query(
        req.mysqlConnection,
        "DELETE FROM Seats WHERE passenger_id = ? AND flight_id = ?",
        [passengerId, flightId]
      );

      if (deleteResult.affectedRows === 0) {
        return res.status(404).json({ message: "Seat not found" });
      }

      await passengerTable.updateOne(
        { passenger_id: passengerId },
        { $pull: { flights: flightId } }
      );

      // `seats` is an array of [passengerId, seatNumber, ...] tuples, so a
      // plain $pull query operator can't reliably match "element[0] === X"
      // for nested arrays — filter and write back instead.
      const flight = await flightTable.findOne({ flightNumber: flightId });
      if (flight) {
        const remainingSeats = flight.seats.filter(
          (seatEntry) => seatEntry[0] !== passengerId
        );
        await flightTable.updateOne(
          { flightNumber: flightId },
          { $set: { seats: remainingSeats } }
        );
      }

      res.json({
        message:
          "Seat deleted and flight removed from passenger's flights list successfully",
      });
    } catch (error) {
      console.error("Error canceling flight:", error);
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;
