const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");

const userController = require("../controllers/users.js");
const accountController = require("../controllers/account.js");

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

module.exports = router;