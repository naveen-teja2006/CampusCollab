const signInModel = require("../models/signInModel.js");
const profileModel = require("../models/profileModel.js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const crypto = require("crypto");
const { Resend } = require("resend");

// Load environment variables first
dotenv.config();

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);
// Send otp's to user mail
await resend.emails.send({
    from: "Campus Collab <onboarding@resend.dev>",
    to: email,
    subject: "Your Campus Collab OTP",
    html: `
        <h2>Campus Collab Verification</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
    `
});
// Transporter verification 
transporter.verify((error, success) => {
    if (error) {
        console.log("Email configuration error:", error);
    } else {
        console.log("Gmail transporter is ready!");
    }
});
// Temporary requirement
console.log("Email loaded:", Boolean(process.env.EMAIL_USER));
console.log("Email:", process.env.EMAIL_USER);
console.log(
    "App password loaded:",
    Boolean(process.env.EMAIL_APP_PASSWORD)
);
console.log(
    "App password length:",
    process.env.EMAIL_APP_PASSWORD?.replace(/\s/g, "").length
);
// Get the user by email
exports.getAllUsers = async (req, res) => {
    try {
        let { email, password } = req.body;
        let results = await signInModel.getAllUsers(email);

        // 1. Check if email and password are provided
        if (!email || !password) {
            res.status(400).json({ message: "Provide Email and Password" });
            return;
        }

        // 2.User Not Exist
        if (results.length === 0) {
            return res.status(404).json({ message: "User Not Found Create Account" });
        }
        let user = results[0];
        console.log(user);
        // 3.Compare password with hashed password
        let isPasswordCorrect = await bcrypt.compare(password, user.password);

        // 4.Incorrect password
        if (!isPasswordCorrect) {
            return res.status(401).json({ message: "Invalid Credentials" });
        }
        // Check if the user has completed their profile
        let isProfileCompleted = await profileModel.checkProfile(user.id);

        // 5.Create Json Web Token
        let token = jwt.sign({
            userId: user.id,
            email: user.email,
            username: user.username
        },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        )
        console.log("TOKEN IS IN SIGNIN", token)
        // 6.Successfull signin
        return res.status(200).json({
            message: "Login Successful",
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profileCompleted: isProfileCompleted
            }
        }
        );
    }

    // 7.Server Error
    catch (error) {
        return res.status(500).json({ error: "Server Error" });
    }
}

// Send OTP 
exports.sendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await signInModel.findUserByEmail(email);

        // Don't reveal whether an account exists
        if (!user) {
            return res.status(200).json({
                message: "If the account exists, an OTP will be sent."
            });
        }

        // Generate six-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Hash OTP
        const otpHash = crypto
            .createHmac("sha256", process.env.OTP_SECRET)
            .update(otp)
            .digest("hex");

        // Save OTP in database
        await signInModel.createOtp(user.id, otpHash);

        // Send OTP through Resend
        try {
            const { data, error } = await resend.emails.send({
                from: "Campus Collab <onboarding@resend.dev>",
                to: [user.email],
                subject: "Campus Collab - Login OTP",
                html: `
            <div style="font-family: Arial, sans-serif;">
                <h2>Campus Collab Verification</h2>
                <p>Your login OTP is:</p>
                <h1 style="letter-spacing: 5px;">${otp}</h1>
                <p>This OTP expires in 5 minutes.</p>
                <p>Please do not share this OTP with anyone.</p>
            </div>
        `
            });

            if (error) {
                throw error;
            }

            console.log("OTP email sent successfully:", data?.id);

        } catch (emailError) {
            console.error("Resend email error:", emailError);

            // Invalidate OTP if email delivery fails
            await signInModel.invalidateLatestOtp(user.id);

            return res.status(500).json({
                message: "Unable to send OTP. Please try again."
            });
        }

        return res.status(200).json({
            message: "If the account exists, an OTP will be sent."
        });

    } catch (error) {
        console.error("Send OTP Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                message: "Invalid OTP format"
            });
        }

        const user = await signInModel.findUserByEmail(email);

        if (!user) {
            return res.status(401).json({
                message: "Invalid or expired OTP"
            });
        }

        const savedOtp = await signInModel.getLatestOtp(user.id);

        if (
            !savedOtp ||
            savedOtp.used ||
            !savedOtp.is_valid ||
            savedOtp.attempts >= 5
        ) {
            return res.status(401).json({
                message: "Invalid or expired OTP"
            });
        }

        const otpHash = crypto
            .createHmac("sha256", process.env.OTP_SECRET)
            .update(String(otp))
            .digest("hex");

        // Incorrect OTP
        if (otpHash !== savedOtp.otp_hash) {
            await signInModel.incrementOtpAttempts(savedOtp.id);

            return res.status(401).json({
                message: "Invalid or expired OTP"
            });
        }

        // Consume OTP exactly once
        const isConsumed = await signInModel.consumeOtp(
            savedOtp.id,
            otpHash
        );

        if (!isConsumed) {
            return res.status(401).json({
                message: "Invalid or expired OTP"
            });
        }

        const isProfileCompleted = await profileModel.checkProfile(user.id);

        // Generate JWT
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                username: user.username
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        return res.status(200).json({
            message: "Login Successful",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profileCompleted: isProfileCompleted
            }
        });

    } catch (error) {
        console.error("Verify OTP Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};