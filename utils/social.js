const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const User = require("../models/user.js");

// Keep only names that pass the same rule as Edit profile
const cleanName = (s) => {
    const v = (s || "").trim().slice(0, 40);
    return /^[\p{L}][\p{L}\s'’.-]*$/u.test(v) ? v : "";
};

// Make a unique username (3-30 letters, numbers, dots, dashes or underscores)
const makeUsername = async (base) => {
    let name = (base || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    if (name.length < 3) name = "traveler" + name;
    name = name.slice(0, 24);
    let candidate = name;
    while (await User.exists({ username: candidate })) {
        candidate = name + Math.floor(1000 + Math.random() * 9000);
    }
    return candidate;
};

module.exports = function setupSocialLogin(passport) {
    const base = process.env.BASE_URL;

    // ---------- Google ----------
    if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
        passport.use(new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                callbackURL: `${base}/auth/google/callback`,
                state: true,
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    let user = await User.findOne({ googleId: profile.id });
                    if (user) return done(null, user);

                    const entry = (profile.emails && profile.emails[0]) || {};
                    const email = (entry.value || "").toLowerCase();
                    const verified = entry.verified === true || entry.verified === "true";
                    if (!email || !verified) {
                        return done(null, false, { message: "Google did not share a verified email address, so we could not sign you in." });
                    }

                    // Same verified email: link Google to the existing account
                    user = await User.findOne({ email });
                    if (user) {
                        user.googleId = profile.id;
                        user.isVerified = true;
                        await user.save();
                        return done(null, user);
                    }

                    const name = profile.name || {};
                    user = new User({
                        username: await makeUsername(email.split("@")[0]),
                        email,
                        firstName: cleanName(name.givenName),
                        lastName: cleanName(name.familyName),
                        isVerified: true,
                        googleId: profile.id,
                    });
                    await user.save();
                    return done(null, user);
                } catch (err) {
                    return done(err);
                }
            }
        ));
    }

    // ---------- Facebook ----------
    if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
        passport.use(new FacebookStrategy(
            {
                clientID: process.env.FACEBOOK_APP_ID,
                clientSecret: process.env.FACEBOOK_APP_SECRET,
                callbackURL: `${base}/auth/facebook/callback`,
                profileFields: ["id", "displayName", "name", "emails"],
                state: true,
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    let user = await User.findOne({ facebookId: profile.id });
                    if (user) return done(null, user);

                    const email = ((profile.emails && profile.emails[0] && profile.emails[0].value) || "").toLowerCase();
                    if (!email) {
                        return done(null, false, { message: "Facebook did not share an email address. Please use another way to sign in." });
                    }

                    // Never merge by email: a Facebook email is not always verified
                    if (await User.findOne({ email })) {
                        return done(null, false, { message: "An account with this email already exists. Please log in with your username or email and password." });
                    }

                    const name = profile.name || {};
                    user = new User({
                        username: await makeUsername(email.split("@")[0]),
                        email,
                        firstName: cleanName(name.givenName),
                        lastName: cleanName(name.familyName),
                        isVerified: false, // they can verify from Edit profile
                        facebookId: profile.id,
                    });
                    await user.save();
                    return done(null, user);
                } catch (err) {
                    return done(err);
                }
            }
        ));
    }
};