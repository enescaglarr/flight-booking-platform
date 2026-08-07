const request = require("supertest");
const app = require("../../UnitTests/testServer.js"); 
const {
  planeTable,
} = require("../../Models/Plane.js");

describe("Plane Class API Test", () => {
  let createdPlaneIds = [];


  const uniqueId = () => Math.random().toString(36).substr(2, 9);

  afterEach(async () => {

    await planeTable.deleteMany({ plane_id: { $in: createdPlaneIds } });
    createdPlaneIds = [];
  });

  describe("Get Plane Route", () => {
    describe("Plane does not exist", () => {
      it("should return 404", async () => {
        const response = await request(app).get("/plane/nonexistent-plane-id");
        expect(response.status).toBe(404);
        expect(response.body.message).toBe(
          "No plane with ID nonexistent-plane-id can be found."
        );
      });
    });
  });

  describe("Get All Planes", () => {
    it("should return 200 and all planes", async () => {
      const response = await request(app).get("/plane");
      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
    });

    it("should return 500 if there is an error", async () => {
      jest.spyOn(planeTable, "find").mockImplementation(() => {
        throw new Error("Database error");
      });
      const response = await request(app).get("/plane");
      expect(response.status).toBe(500);
      expect(response.body.message).toBe("Database error");
      planeTable.find.mockRestore();
    });
  });

  describe("Create Plane", () => {
    it("should create a new plane and return 201", async () => {
      const newPlaneId = `plane-${uniqueId()}`;
      const newPlane = {
        plane_id: newPlaneId,
        type: "Boeing",
        level: 1,
        passengerCapacity: 200,
        crewCapacity: 10,
        seatCapacity: 210,
      };
      const response = await request(app).post("/plane").send(newPlane);
      expect(response.status).toBe(201);
      expect(response.body.plane_id).toBe(newPlane.plane_id);
      createdPlaneIds.push(newPlaneId);
    });

    it("should return 409 if plane already exists", async () => {
      const existingPlaneId = `existing-plane-${uniqueId()}`;
      const existingPlane = {
        plane_id: existingPlaneId,
        type: "Boeing",
        level: 1,
        passengerCapacity: 200,
        crewCapacity: 10,
        seatCapacity: 210,
      };
      await planeTable.create(existingPlane);
      createdPlaneIds.push(existingPlaneId);
      const response = await request(app).post("/plane").send(existingPlane);
      expect(response.status).toBe(409);
      expect(response.body.message).toBe(
        `A plane with ID ${existingPlane.plane_id} already exists.`
      );
    });

    it("should return 400 if there is a validation error", async () => {
      const invalidPlane = { plane_id: `plane-${uniqueId()}` }; // Missing required fields
      const response = await request(app).post("/plane").send(invalidPlane);
      expect(response.status).toBe(400);
    });
  });

  describe("Update Plane", () => {
    it("should update the plane and return 200", async () => {
      const existingPlaneId = `existing-plane-${uniqueId()}`;
      const existingPlane = await planeTable.create({
        plane_id: existingPlaneId,
        type: "Boeing",
        level: 1,
        passengerCapacity: 200,
        crewCapacity: 10,
        seatCapacity: 210,
      });
      createdPlaneIds.push(existingPlaneId);
      const updateData = { type: "Airbus", level: 2 };
      const response = await request(app)
        .patch(`/plane/${existingPlane.plane_id}`)
        .send(updateData);
      expect(response.status).toBe(200);
      expect(response.body.type).toBe(updateData.type);
      expect(response.body.level).toBe(updateData.level);
    });

    it("should return 404 if plane does not exist", async () => {
      const response = await request(app)
        .patch("/plane/nonexistent-plane-id")
        .send({ type: "Airbus" });
      expect(response.status).toBe(404);
      expect(response.body.message).toBe(
        "No plane with ID nonexistent-plane-id can be found."
      );
    });

    it("should return 400 if there is a validation error", async () => {
      const existingPlaneId = `existing-plane-${uniqueId()}`;
      const existingPlane = await planeTable.create({
        plane_id: existingPlaneId,
        type: "Boeing",
        level: 1,
        passengerCapacity: 200,
        crewCapacity: 10,
        seatCapacity: 210,
      });
      createdPlaneIds.push(existingPlaneId);
      const response = await request(app)
        .patch(`/plane/${existingPlane.plane_id}`)
        .send({ type: null });
      expect(response.status).toBe(400);
    });
  });

  describe("Delete Plane", () => {
    it("should delete the plane and return 200", async () => {
      const existingPlaneId = `existing-plane-${uniqueId()}`;
      const existingPlane = await planeTable.create({
        plane_id: existingPlaneId,
        type: "Boeing",
        level: 1,
        passengerCapacity: 200,
        crewCapacity: 10,
        seatCapacity: 210,
      });
      createdPlaneIds.push(existingPlaneId);
      const response = await request(app).delete(
        `/plane/${existingPlane.plane_id}`
      );
      expect(response.status).toBe(200);
      expect(response.body.message).toBe(
        `Deleted Plane with ID ${existingPlane.plane_id}.`
      );
    });

    it("should return 404 if plane does not exist", async () => {
      const response = await request(app).delete("/plane/nonexistent-plane-id");
      expect(response.status).toBe(404);
      expect(response.body.message).toBe(
        "No plane with ID nonexistent-plane-id can be found."
      );
    });
  });
});
