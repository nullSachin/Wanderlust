if(process.env.NODE_ENV != "production") {
    require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const pagesRouter = require("./routes/pages.js");

const dbUrl = process.env.ATLASDB_URL;

main().then(() => {
    console.log("connected to DB");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

const store = MongoStore.create({
    mongoUrl: dbUrl,
    collectionName: "sessions_new",
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR IN MONGO SESSION STORE", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};

// app.get("/", (req, res) => {
//     res.send("Hii, I am root");
// });

app.use(session(sessionOptions));
app.use(flash());
// Wait for the session to be saved before redirecting,
// so flash messages appear on the page you are sent to
app.use((req, res, next) => {
    const originalRedirect = res.redirect.bind(res);
    res.redirect = function (...args) {
        req.session.save(() => originalRedirect(...args));
    };
    next();
});

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy({ passReqToCallback: true }, async (req, identifier, password, done) => {
    try {
        const id = identifier.trim();
        const user = await User.findOne({
            $or: [{ username: id }, { email: id.toLowerCase() }],
        });

        const failMessage = "Incorrect username/email or password.";
        if (!user) return done(null, false, { message: failMessage });

        const result = await user.authenticate(password);
        if (!result.user) return done(null, false, { message: failMessage });

        if (!user.isVerified) {
            // Tells the login page to show the "Resend it" link this one time
            req.flash("needsVerification", "1");
            return done(null, false, {
                message: "Please verify your email before logging in. Check your inbox and spam folder.",
            });
        }
        return done(null, user);
    } catch (err) {
        return done(err);
    }
}));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.needsVerification = req.flash("needsVerification").length > 0;
    res.locals.currUser = req.user;
    next();
});

app.get("/", (req, res) => {
    res.redirect("/listings");
});
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);
app.use("/", pagesRouter);

["/mylistings", "/profile", "/favourites"].forEach((path) => {
    app.get(path, (req, res) => {
        req.flash("error", "This page is coming soon");
        res.redirect(req.get("Referer") || "/listings");
    });
});

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
    res.locals.currUser = req.user || null;
    res.locals.success = res.locals.success || [];
    res.locals.error = res.locals.error || [];

    let { statusCode = 500, message = "Something went wrong!" } = err;

    // On the live site, never show technical details for server errors
    if (statusCode >= 500 && process.env.NODE_ENV === "production") {
        message = "Something went wrong on our side. Please try again in a moment.";
    }

    res.status(statusCode).render("error.ejs", { message, statusCode });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log(`server is listening on port ${port}`);
});