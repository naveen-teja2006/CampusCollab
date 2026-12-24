let profileModel = require('../models/profileModel');
exports.createProfile = async (req, res) => {
    const userId = req.user.userId; // Assuming you have user authentication and the user ID is available in req.user
    const profileData = req.body;
    try {
        // Check if the user has already completed their profile
        const isProfileCompleted = await profileModel.checkProfile(userId);
        if (isProfileCompleted) {
            return res.status(400).json({ message: 'Profile already completed.' });
        }
        else {
            // Create a new profile for the user
            const result = await profileModel.createProfile(userId, profileData);
            return res.status(201).json({ message: 'Profile created successfully.', profileId: result.insertId });
        }
    }
    catch (error) {
        console.error("Error creating profile:", error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

exports.getProfile = async (req, res) => {
    try {
        let userId = req.user.userId;
        // Assuming you have user authentication and the user ID 
        // is available in req.user
        const profile = await profileModel.getProfileByUserId(userId);
        if (!profile) {
            return res.status(404).json({ message: "Profile not found" })
        }
        return res.status(200).json({ message: "Profile fetched successfully", profile: profile });
    }
    catch (error) {
        console.log("Dashboard Error", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

exports.updateProfile = async (req, res) => {
    try {
        // Get user id from jwt token
        let userId = req.user.userId;
        // GEt Profile Data
        let profileData = req.body;
        // Check profile existence first
        console.log("Logged in User ID:", userId);
        const exisitingProfile = await profileModel.getProfileByUserId(userId);
        if(!exisitingProfile){
            return res.status(404).json({message : "Profile not found"})
        }
        // Update Profile here no variable required because no returning value
        await profileModel.updateProfile(userId, profileData); // Only update no returning 
        return res.status(200).json({ message: 'Profile Updated succefully' });
    }
    catch(error){
        return res.status(500).json({message : "Internal server error"});
    }
}