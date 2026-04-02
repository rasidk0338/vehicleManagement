const User = require("../models/User");
const bcrypt = require("bcrypt");

exports.getSignup = (req, res) => {
  res.render("auth/signup", { isLoggedIn: false });
};

// exports.postSignup = async (req, res) => {
//   try {
//     const { name, email, password, confirmPassword } = req.body;
//     console.log(req.body);
//     // password match
//     if (password !== confirmPassword) {
//       req.flash("error", "Passwords do not match");
//       return res.redirect("/signup");
//     }
//     // If User Exist
//     const existUser = await User.findOne({ email });
//     if (existUser) {
//       req.flash("error", "User already exists");
//       return res.redirect("/signup");
//     }

//     // hashed password
//     const hashedPass = await bcrypt.hash(password, 10);

//     // save user
//     const user = await User.create({
//       name,
//       email,
//       password: hashedPass,
//     });

//     // Success message
//     req.flash("success", "Account created successfully 🎉");

//     // session create
//     req.session.user = user._id;
//     res.redirect("/");
//   } catch (err) {
//     console.log(err);
//     req.flash("error", "Somthing went wrong!");
//     res.redirect("/signup");
//   }
// };

exports.postSignup = async (req, res) => {
  try {
    const { name, mobileNumber, email, password, confirmPassword } = req.body;

    // ✅ Basic validation
    if (!name || !email || !password || !confirmPassword) {
      req.flash("error", "All fields are required");
      return res.redirect("/signup");
    }

    // ✅ Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      req.flash("error", "Invalid email format");
      return res.redirect("/signup");
    }

    // ✅ Password length
    if (password.length < 6) {
      req.flash("error", "Password must be at least 6 characters");
      return res.redirect("/signup");
    }

    // ✅ Match password
    if (password !== confirmPassword) {
      req.flash("error", "Passwords do not match");
      return res.redirect("/signup");
    }

    const existUser = await User.findOne({ email });
    if (existUser) {
      req.flash("error", "User already exists");
      return res.redirect("/signup");
    }

    const hashedPass = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      mobileNumber,
      password: hashedPass,
    });

    req.flash("success", "Account created successfully 🎉");

    req.session.user = {
      _id: user._id,
      name: user.name,
      mobileNumber: user.mobileNumber,
    };
    req.session.isLoggedIn = true;
    req.session.save((err) => {
      if (err) {
        console.log(err);
        return res.redirect("/signup");
      }
      res.redirect("/");
    });
  } catch (err) {
    console.log(err);
    req.flash("error", "Something went wrong!");
    res.redirect("/signup");
  }
};
exports.getLogin = (req, res) => {
  res.render("auth/login.ejs");
};
// exports.postLogin = async (req, res) => {
//   const { email, password } = req.body;
//   console.log(req.body);
//   const user = await User.findOne({ email });
//   if (!user) {
//     req.flash("error", "User not found");
//     return res.redirect("/login");
//   }
//   console.log("Entered Password:", password);
//   console.log("DB Hashed Password:", user.password);

//   const isMatch = await bcrypt.compare(password, user.password);
//   console.log("Password Match:", isMatch);
//   if (!isMatch) {
//     return res.status(422).render("auth/login.ejs", {
//       pageTitle: "login",
//       oldInput: { email },
//     });
//   }
//   // console.log(req.body);
//   req.session.isLoggedIn = true;
//   req.session.user = user;
//   req.session.save(() => {
//     req.flash("success", "Login successful 🎉");
//     res.redirect("/");
//   });
// };

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ validation
    if (!email || !password) {
      req.flash("error", "All fields are required");
      return res.redirect("/login");
    }

    const user = await User.findOne({ email });

    if (!user) {
      req.flash("error", "Invalid email or password");
      return res.redirect("/login");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      req.flash("error", "Invalid email or password");
      return res.redirect("/login");
    }

    req.session.isLoggedIn = true;
    req.session.user = {
      _id: user._id,
      name: user.name,
    };

    req.flash("success", "Login successful 🎉");
    req.session.save(() => {
      res.redirect("/");
    });
  } catch (err) {
    console.log(err);
    req.flash("error", "Something went wrong!");
    res.redirect("/login");
  }
};
exports.logout = (req, res) => {
  req.flash("success", "Loging out!");
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
      return res.redirect("/");
    }
    res.redirect("/login");
  });
};
