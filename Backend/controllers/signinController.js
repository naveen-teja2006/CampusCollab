let signInModel = require("../models/signInModel.js");
let profileModel = require("../models/profileModel.js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
let dotenv = require("dotenv");
dotenv.config();
exports.getAllUsers = async (req, res) => {
    try {
        let { email, password } = req.body;
        let results = await signInModel.getAllUsers(email);

        // 1. Check if email and password are provided
        if(!email || !password){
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
            username:user.username
        },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        )
        console.log("TOKEN IS IN SIGNIN",token)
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
        return res.status(500).json({ error : "Server Error" });
    }
}