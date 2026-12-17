const express = require("express");
const router = express.Router();
const multer = require("multer");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const passport = require("passport");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const { avatarStorage } = require("../cloudConfig.js");

const userController = require("../controllers/users.js");
const accountController = require("../controllers/account.js");

// Profile photo upload: one image, JPG, PNG or WebP, 5 MB at most
const avatarUpload = multer({
    storage: avatarStorage,
    limits: { files: 1, fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) return cb(null, true);
        cb(new ExpressError(400, "Profile photos must be JPG, PNG or WebP."));
    },
});

const uploadAvatar = (req, res, next) => {
    avatarUpload.single("avatar")(req, res, (err) => {
        if (!err) return next();
        let message = err.message || "Photo upload failed.";
        if (err.code === "LIMIT_FILE_SIZE") message = "Your photo must be 5 MB or smaller.";
        req.flash("error", message);
        res.redirect("/profile");
    });
};

router
    .route("/signup")
        .get(userController.renderSignupForm)
        .post(wrapAsync(userController.signup));

router
    .route("/login")
        .get(userController.renderLoginForm)
        .post(
            saveRedirectUrl,
            passport.authenticate("local", {
                failureRedirect: "/login",
                failureFlash: true,
            }),
            userController.login
        );

router.get("/logout", userController.logout);

// ---- Google and Facebook login ----
const providerReady = (label, ...vars) => (req, res, next) => {
    if (vars.every((v) => process.env[v])) return next();
    req.flash("error", `${label} login is not set up yet.`);
    res.redirect("/login");
};

// If the user was already logged in, Google or Facebook is being connected, not used to log in
const markLinking = (req, res, next) => {
    res.locals.linking = Boolean(req.user);
    next();
};
const socialDone = (req, res) => {
    if (res.locals.linking) {
        req.flash("success", "Your account is now connected.");
        return res.redirect("/profile");
    }
    return userController.login(req, res);
};

router.get("/auth/google",
    providerReady("Google", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"),
    passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/auth/google/callback",
    saveRedirectUrl,
    markLinking,
    passport.authenticate("google", { failureRedirect: "/login", failureFlash: true }),
    socialDone);

router.get("/auth/facebook",
    providerReady("Facebook", "FACEBOOK_APP_ID", "FACEBOOK_APP_SECRET"),
    passport.authenticate("facebook", { scope: ["email"] }));
router.get("/auth/facebook/callback",
    saveRedirectUrl,
    markLinking,
    passport.authenticate("facebook", { failureRedirect: "/login", failureFlash: true }),
    socialDone);

router.get("/verify-notice", userController.renderVerifyNotice);
router.get("/verify-email/:token", wrapAsync(userController.verifyEmail));

router
    .route("/resend-verification")
        .get(userController.renderResendForm)
        .post(wrapAsync(userController.resendVerification));

router
    .route("/forgot-password")
        .get(userController.renderForgotForm)
        .post(wrapAsync(userController.forgotPassword));

router
    .route("/reset-password/:token")
        .get(wrapAsync(userController.renderResetForm))
        .post(wrapAsync(userController.resetPassword));

// My listings and Favourites (login required)
router.get("/mylistings", isLoggedIn, wrapAsync(accountController.myListings));
router.get("/favourites", isLoggedIn, wrapAsync(accountController.favourites));

// Edit profile (login required)
router
    .route("/profile")
        .get(isLoggedIn, wrapAsync(accountController.renderProfile))
        .put(isLoggedIn, uploadAvatar, wrapAsync(accountController.updateProfile))
        .delete(isLoggedIn, wrapAsync(accountController.deleteAccount));

router.post("/profile/verify-email", isLoggedIn, wrapAsync(accountController.sendVerification));

module.exports = router;