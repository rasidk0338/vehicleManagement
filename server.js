const express = require("express");
const app = express();
const path = require("path");
const session = require("express-session");
const flash = require("connect-flash");
const MongoStore = require("connect-mongo").default;

require("dotenv").config();

const connectDB = require("./config/db");
const authRouter = require("./router/authRouter");
const vehicleRouter = require("./router/vehicleRouter");
connectDB();

const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Setup
app.use(
  session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions",
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  }),
);
app.use(flash());

// Global variables (EJS me use karne ke liye)
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.isActive = (path) => req.path === path;
  res.locals.isLoggedIn = req.session.isLoggedIn || false;
  if (req.session.user && req.session.user.name) {
    res.locals.user = req.session.user;
  } else {
    res.locals.user = null;
    res.locals.isLoggedIn = false; // sync fix
  }

  next();
});

// EJS set karo
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.get("/", (req, res) => {
  res.render("service/home");
});

app.use(authRouter);
app.use(vehicleRouter);

// app.post("/signup", (req, res, next) => {
//   const data = req.body;
//   console.log(data);
//   res.send("Registration succesfull");
// });

app.listen(process.env.PORT, () => {
  console.log(`app is listening on port ${PORT}`);
});
