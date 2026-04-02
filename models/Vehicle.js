const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vehicleNumber: String,
    ownerName: String,
    mobileNumber: String,
    companyName: String,
    chassisNumber: String,
    insuranceExpiry: Date,
    pucExpiry: Date,
    taxExpiry: Date,
    fitnessExpiry: Date,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
