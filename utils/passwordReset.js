const crypto = require("crypto");
const { sendEmail } = require("./email.js");
const { hashToken } = require("./verification.js");

module.exports.sendResetEmail = async (user) => {
    const token = crypto.randomBytes(32).toString("hex");

    // Only the hash is stored in the database
    user.resetTokenHash = hashToken(token);
    user.resetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    user.resetSentAt = Date.now();
    await user.save();

    const baseUrl = (process.env.BASE_URL || "http://localhost:8080").replace(/\/$/, "");
    const link = `${baseUrl}/reset-password/${token}`;

    await sendEmail({
        to: user.email,
        subject: "Reset your WanderLust password",
        html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#222">
            <h2 style="color:#fe424d">WanderLust</h2>
            <p>Hi ${user.username},</p>
            <p>We received a request to reset your password. Click the button below to choose a new one.</p>
            <p><a href="${link}" style="display:inline-block;background:#e0313c;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">Reset my password</a></p>
            <p style="font-size:13px;color:#717171">This link expires in 1 hour and can be used once. If the button does not work, copy this link into your browser:<br>${link}</p>
            <p style="font-size:13px;color:#717171">If you did not ask for this, you can ignore this email. Your password will not change.</p>
        </div>`,
    });
};