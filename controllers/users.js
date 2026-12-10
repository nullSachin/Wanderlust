const User = require("../models/user");
const { signupSchema } = require("../schema.js");
const { passwordProblems } = require("../utils/passwordRules.js");
const { sendVerificationEmail, hashToken } = require("../utils/verification.js");
const { sendResetEmail } = require("../utils/passwordReset.js");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res) => {
    const { error, value } = signupSchema.validate(req.body);
    if (error) {
        req.flash("error", error.details[0].message);
        return res.redirect("/signup");
    }
    const { username, email, password } = value;

    const problems = passwordProblems(password);
    if (problems.length) {
        req.flash("error", "Password must include: " + problems.join(", ") + ".");
        return res.redirect("/signup");
    }

    if (await User.findOne({ email })) {
        req.flash("error", "An account with this email already exists. Try logging in.");
        return res.redirect("/signup");
    }

    let user;
    try {
        user = await User.register(new User({ username, email }), password);
    } catch (e) {
        let message = e.message;
        if (e.name === "UserExistsError") message = "That username is already taken.";
        if (e.code === 11000) message = "An account with this email already exists.";
        req.flash("error", message);
        return res.redirect("/signup");
    }

    try {
        await sendVerificationEmail(user);
    } catch (e) {
        console.error("Verification email failed:", e.message);
        req.flash("error", "Your account was created, but we could not send the verification email. Please request a new link.");
        return res.redirect("/resend-verification");
    }

    req.flash("success", "Account created! Check your email to verify it.");
    res.redirect("/verify-notice");
};

module.exports.renderVerifyNotice = (req, res) => {
    res.render("users/verify-notice.ejs");
};

module.exports.verifyEmail = async (req, res) => {
    const user = await User.findOne({
        verificationTokenHash: hashToken(req.params.token),
        verificationExpires: { $gt: Date.now() },
    });

    if (!user) {
        req.flash("error", "This verification link is invalid or has expired. If you already verified, just log in. Otherwise, request a new link.");
        return res.redirect("/resend-verification");
    }

    user.isVerified = true;
    user.verificationTokenHash = undefined;
    user.verificationExpires = undefined;
    await user.save();

    req.flash("success", "Email verified! You can now log in.");
    res.redirect("/login");
};

module.exports.renderResendForm = (req, res) => {
    res.render("users/resend.ejs");
};

module.exports.resendVerification = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const user = email ? await User.findOne({ email }) : null;

    if (user && !user.isVerified) {
        const waited = Date.now() - (user.verificationSentAt || 0);
        if (waited > 60 * 1000) {
            try {
                await sendVerificationEmail(user);
            } catch (e) {
                console.error("Resend failed:", e.message);
            }
        }
    }

    req.flash("success", "If that email belongs to an unverified account, we have sent a new link. Check your inbox and spam folder.");
    res.redirect("/verify-notice");
};

// ===== Forgot / reset password =====

const findUserByResetToken = (token) =>
    User.findOne({
        resetTokenHash: hashToken(token),
        resetExpires: { $gt: Date.now() },
    });

module.exports.renderForgotForm = (req, res) => {
    res.render("users/forgot.ejs");
};

module.exports.forgotPassword = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const user = email ? await User.findOne({ email }) : null;

    // Only send if the account exists and 60 seconds have passed since the last link
    if (user) {
        const waited = Date.now() - (user.resetSentAt || 0);
        if (waited > 60 * 1000) {
            try {
                await sendResetEmail(user);
            } catch (e) {
                console.error("Reset email failed:", e.message);
            }
        }
    }

    // Same message every time, so nobody can find out which emails have accounts
    req.flash("success", "If an account exists for that email, we have sent a password reset link. Check your inbox and spam folder.");
    res.redirect("/login");
};

module.exports.renderResetForm = async (req, res) => {
    const user = await findUserByResetToken(req.params.token);
    if (!user) {
        req.flash("error", "This reset link is invalid or has expired. Please request a new one.");
        return res.redirect("/forgot-password");
    }
    res.render("users/reset.ejs", { token: req.params.token });
};

module.exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const user = await findUserByResetToken(token);
    if (!user) {
        req.flash("error", "This reset link is invalid or has expired. Please request a new one.");
        return res.redirect("/forgot-password");
    }

    const { password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        req.flash("error", "The two passwords do not match.");
        return res.redirect(`/reset-password/${token}`);
    }

    const problems = passwordProblems(password || "");
    if (problems.length) {
        req.flash("error", "Password must include: " + problems.join(", ") + ".");
        return res.redirect(`/reset-password/${token}`);
    }

    await user.setPassword(password);
    user.resetTokenHash = undefined;
    user.resetExpires = undefined;
    user.resetSentAt = undefined;
    user.isVerified = true; // they proved they own this inbox
    await user.save();

    req.flash("success", "Password updated! You can now log in with your new password.");
    res.redirect("/login");
};

// ===== Login / logout =====

module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
    req.flash("success", "Welcome back to Wanderlust!");
    if (!req.user.isVerified) {
        req.flash("error", "Your email is not verified yet. Verify it from Edit profile to host places and leave reviews.");
    }
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "you are logged out!");
        res.redirect("/listings");
    });
};