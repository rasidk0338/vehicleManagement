const express = require("express");
const vehicleRouter = express.Router();
const vehicleController = require("../controllre/vehicleController");
// FOR DASHBOARD
vehicleRouter.get("/dashboard", vehicleController.getDashboard);

// FOR ADD-VEHICLE
vehicleRouter.get("/add-vehicle", vehicleController.getAddVehicle);
vehicleRouter.post("/add-vehicle", vehicleController.postAddVehicle);

// EDIT
vehicleRouter.get("/edit-vehicle/:id", vehicleController.getEditVehicle);
vehicleRouter.post("/edit-vehicle/:id", vehicleController.postEditVehicle);

// DELETE
vehicleRouter.post("/delete-vehicle/:id", vehicleController.deleteVehicle);

module.exports = vehicleRouter;
