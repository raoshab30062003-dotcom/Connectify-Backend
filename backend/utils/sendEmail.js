const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendResetEmail = async (toEmail, resetLink) => {
    await transporter.sendMail({
        from: `"Instagram Clone" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: "Reset your password",
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Reset your password</h2>
                <p>Click the link below to reset your password. This link expires in 15 minutes.</p>
                <a href="${resetLink}" style="display:inline-block;padding:10px 20px;background:#111;color:#fff;text-decoration:none;border-radius:6px;">
                    Reset Password
                </a>
                <p>If you didn't request this, you can ignore this email.</p>
            </div>
        `,
    });
};

module.exports = sendResetEmail;