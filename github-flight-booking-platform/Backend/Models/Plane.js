const mongoose = require("mongoose");

class Plane {
  constructor(
    planeID,
    planeType,
    crewLimit,
    passengerLimit,
    seniorityRestriction
  ) {
    this.planeID = planeID;
    this.planeType = planeType;
    this.crewLimit = crewLimit;
    this.passengerLimit = passengerLimit;
    this.seatCapacity = crewLimit + passengerLimit;
    this.seniorityRestriction = seniorityRestriction;
  }


}

const planeSchema = new mongoose.Schema({
  plane_id: String,
  type: String,
  level: Number,
  passengerCapacity: Number,
  crewCapacity: Number,
  seatCapacity: Number,
});

const planeTable = mongoose.model("Plane", planeSchema);

module.exports = {Plane, planeTable};
