const express = require("express");
const router = express.Router();
const Vehicle = require("../models/Vehicle");

//helper function (controller ke upar add kar)
function isExpiredOrExpiring(date, days = 30) {
  if (!date) return false;

  const today = new Date();
  const expiry = new Date(date);

  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

  // expired OR within 30 days
  return diffDays <= days;
}

//  EXPIRY CALCULATOR FUNCTION
function getExpiryStatus(date) {
  if (!date) return { text: "No date", class: "text-gray-400" };

  const today = new Date();
  const expiry = new Date(date);

  // remove time issue
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { text: "Expired", class: "text-red-400", icon: "fa-circle-xmark" };
  } else if (diffDays === 0) {
    return {
      text: "Expires Today",
      class: "text-yellow-400",
      icon: "fa-triangle-exclamation",
    };
  } else if (diffDays <= 7) {
    return {
      text: `${diffDays} days left`,
      class: "text-yellow-400",
      icon: "fa-clock",
    };
  } else {
    return {
      text: `${diffDays} days left`,
      class: "text-green-400",
      icon: "fa-circle-check",
    };
  }
}

// WHATSAPP MESSAGE GENERATOR
function generateMessage(v, user) {
  return `Hello ${v.ownerName},

 Vehicle No: ${v.vehicleNumber}

 Expiry Reminder:

• Insurance: ${v.insuranceStatus.text}
• PUC: ${v.pucStatus.text}
• Tax: ${v.taxStatus.text}
• Fitness: ${v.fitnessStatus.text}

Kripya time par renew kar lein to avoid penalty.

Thanks & Regards,
${user.name}`;
}

// DASHBOARD
exports.getDashboard = async (req, res) => {
  try {
    const search = req.query.search || "";
    const filterType = req.query.type || ""; // insurance / puc / tax / fitness

    let query = {
      userId: req.session.user._id,
    };

    // Search
    if (search) {
      query.$or = [
        { vehicleNumber: { $regex: search, $options: "i" } },
        { ownerName: { $regex: search, $options: "i" } },
      ];
    }

    let vehicles = await Vehicle.find(query);

    vehicles = vehicles.map((v) => {
      const obj = v.toObject();

      obj.insuranceStatus = getExpiryStatus(v.insuranceExpiry);
      obj.pucStatus = getExpiryStatus(v.pucExpiry);
      obj.taxStatus = getExpiryStatus(v.taxExpiry);
      obj.fitnessStatus = getExpiryStatus(v.fitnessExpiry);

      return obj;
    });

    //APPLY FILTER
    if (filterType) {
      vehicles = vehicles.filter((v) => {
        if (filterType === "insurance")
          return isExpiredOrExpiring(v.insuranceExpiry);

        if (filterType === "puc") return isExpiredOrExpiring(v.pucExpiry);

        if (filterType === "tax") return isExpiredOrExpiring(v.taxExpiry);

        if (filterType === "fitness")
          return isExpiredOrExpiring(v.fitnessExpiry);

        return true;
      });
    }

    res.render("service/dashboard", {
      vehicles,
      user: req.session.user,
      generateMessage,
      userAgent: req.headers["user-agent"],
      search,
      filterType,
    });
  } catch (err) {
    console.log(err);
  }
};

// ADD VEHICLE PAGE
exports.getAddVehicle = (req, res) => {
  res.render("service/addVehicle");
};

// ADD VEHICLE
exports.postAddVehicle = async (req, res) => {
  try {
    const {
      vehicleNumber,
      ownerName,
      mobileNumber,
      companyName,
      chassisNumber,
      insuranceExpiry,
      pucExpiry,
      taxExpiry,
      fitnessExpiry,
    } = req.body;

    const newVehicle = new Vehicle({
      vehicleNumber,
      ownerName,
      mobileNumber,
      companyName,
      chassisNumber,
      insuranceExpiry,
      pucExpiry,
      taxExpiry,
      fitnessExpiry,
      userId: req.session.user,
    });

    await newVehicle.save();

    res.redirect("/dashboard");
  } catch (err) {
    console.log("Error while Adding vehicle : ", err);
  }
};

// EDIT PAGE LOAD
exports.getEditVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    res.render("service/editVehicle", { vehicle });
  } catch (err) {
    console.log("Edit load error:", err);
  }
};

// UPDATE VEHICLE
exports.postEditVehicle = async (req, res) => {
  try {
    const {
      vehicleNumber,
      ownerName,
      mobileNumber,
      companyName,
      chassisNumber,
      insuranceExpiry,
      pucExpiry,
      taxExpiry,
      fitnessExpiry,
    } = req.body;

    await Vehicle.findByIdAndUpdate(req.params.id, {
      vehicleNumber,
      ownerName,
      mobileNumber,
      companyName,
      chassisNumber,
      insuranceExpiry,
      pucExpiry,
      taxExpiry,
      fitnessExpiry,
    });

    res.redirect("/dashboard");
  } catch (err) {
    console.log("Update error:", err);
  }
};

// DELETE VEHICLE
exports.deleteVehicle = async (req, res) => {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.redirect("/dashboard");
  } catch (err) {
    console.log("Delete error:", err);
  }
};
