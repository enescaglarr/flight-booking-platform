const express = require("express");
const router = express.Router();
const { planeTable } = require("../../../Models/Plane.js");

const getPlane = async (req, res, next) => {
  let plane;
  try {
    plane = await planeTable.findOne({ plane_id: req.params.planeid });
    if (!plane) {
      return res.status(404).json({
        message: `No plane with ID ${req.params.planeid} can be found.`,
      });
    }
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
  res.plane = plane;
  next();
};

// Getting all planes
router.get("/", async (req, res) => {
  try {
    const planes = await planeTable.find();
    res.json(planes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Getting one Plane
router.get("/:planeid", getPlane, async (req, res) => {
  res.send(res.plane);
});

// Creating a Plane
router.post("/", async (req, res) => {
  const {
    plane_id,
    type,
    level,
    passengerCapacity,
    crewCapacity,
    seatCapacity,
  } = req.body;

  if (
    !plane_id ||
    !type ||
    !level ||
    !passengerCapacity ||
    !crewCapacity ||
    !seatCapacity
  ) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const alreadyExisting = await planeTable.findOne({ plane_id: plane_id });
  if (alreadyExisting != null) {
    return res
      .status(409)
      .json({ message: `A plane with ID ${plane_id} already exists.` });
  }

  try {
    const newPlane = await planeTable.create({
      plane_id,
      type,
      level,
      passengerCapacity,
      crewCapacity,
      seatCapacity,
    });

    const planeQuery = `INSERT INTO Planes (plane_id, type, level, passengerCapacity, crewCapacity, seatCapacity) VALUES (?, ?, ?, ?, ?, ?)`;
    const planeValues = [
      plane_id,
      type,
      level,
      passengerCapacity,
      crewCapacity,
      seatCapacity,
    ];

    req.mysqlConnection.query(planeQuery, planeValues, (error, results) => {
      if (error) {
        console.error("Error inserting data into MySQL:", error);
        return res
          .status(500)
          .json({ message: "Error inserting data into MySQL Plane Table." });
      }
      console.log("Data inserted into Plane Table");
      res.status(201).json(newPlane); // Move the response here to ensure it's sent only once
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Updating a Plane
router.patch("/:planeid", getPlane, async (req, res) => {
  const { type, level } = req.body;

  if (type == null && level == null) {
    return res
      .status(400)
      .json({ message: "At least one field to update must be provided." });
  }

  try {
    if (type != null) {
      res.plane.type = type;
      const updateQuery = `UPDATE Planes SET type = ? WHERE plane_id = ?`;
      await req.mysqlConnection.query(
        updateQuery,
        [type, req.params.planeid],
        (error, results) => {
          if (error) {
            console.error("Error updating Plane in MySQL:", error);
            return res
              .status(500)
              .json({ message: "Error updating Plane in MySQL." });
          }
          console.log(
            `Type information for Plane with ID ${req.params.planeid} is updated in MySQL.`
          );
        }
      );
    }

    if (level != null) {
      res.plane.level = level;
      const updateQuery = `UPDATE Planes SET level = ? WHERE plane_id = ?`;
      await req.mysqlConnection.query(
        updateQuery,
        [level, req.params.planeid],
        (error, results) => {
          if (error) {
            console.error("Error updating Plane in MySQL:", error);
            return res
              .status(500)
              .json({ message: "Error updating Plane in MySQL." });
          }
          console.log(
            `Level information for Plane with ID ${req.params.planeid} is updated in MySQL.`
          );
        }
      );
    }

    const updatedPlane = await res.plane.save();
    res.json(updatedPlane);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Deleting a Plane
router.delete("/:planeid", getPlane, async (req, res) => {
  try {
    const result = await planeTable.deleteOne({ plane_id: req.params.planeid });
    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: `A plane with ID ${req.params.planeid} cannot be found for deletion.`,
      });
    }

    const deleteCrewQuery = `DELETE FROM Planes WHERE plane_id = ?`;
    req.mysqlConnection.query(
      deleteCrewQuery,
      [req.params.planeid],
      (error, results) => {
        if (error) {
          console.error("Error deleting Plane from MySQL:", error);
          return res
            .status(500)
            .json({ message: "Error deleting Plane from MySQL." });
        }
        console.log(`Plane deleted with ID ${req.params.planeid}.`);
        res.json({ message: `Deleted Plane with ID ${req.params.planeid}.` }); // Move the response here to ensure it's sent only once
      }
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
