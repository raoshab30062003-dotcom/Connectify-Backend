const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const bcrypt = require("bcrypt");
const User = require("../model/User");
const generateToken = require("../utils/generateToken");
const sendResetEmail = require("../utils/sendEmail");
const crypto = require("crypto");


class AuthService{
    static async signup(name,email,password){
        // 1.check if user already exists
        const existingUser=await User.findByEmail(email)
        if(existingUser){
            throw new Error("Email already registered");
        }

        // 2.Hash password
        const hashedPassword=await bcrypt.hash(password,10)

        // 3.Create User
        
        const result=await User.create(
            name,
            email,
            hashedPassword
        )

        return {
            id:result.insertId,
            name,
            email
        }
    }

    static async login(email,password){

        // find user by email

        const user=await User.findByEmail(email); 
         
        if(!user){
            throw new Error ('Invalid email or password');
        }

        // compare entered password with hashed password

        const isMatch=await bcrypt.compare(
            password,
            user.password
        );

        if(!isMatch){
            throw new Error("Invalid Password")
        }

        // generate Token

         const token=generateToken(user.id);

        // return user data and token
         return {
            token,
            user:{
                id:user.id,
                name:user.name,
                email:user.email
            }
         }

    }


// ... existing signup/login methods ...

static async forgotPassword(email) {
    const user = await User.findByEmail(email);

    if (!user) {
        return; // silently ignore
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await User.setResetToken(email, token, expires);

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    try {
        await sendResetEmail(email, resetLink);
    } catch (emailError) {
        // Log karo apne liye debugging ke liye, lekin user ko error mat dikhao
        console.error("Failed to send reset email:", emailError.message);
        // Kuch mat throw karo — user ko wahi generic success message milna chahiye
    }
}

static async resetPassword(token, newPassword) {
    const user = await User.findByResetToken(token);

    if (!user) {
        throw new Error("Invalid or expired reset link");
    }

    if (new Date(user.reset_token_expires) < new Date()) {
        throw new Error("Reset link has expired");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.updatePasswordAndClearToken(user.id, hashedPassword);
}


static async googleLogin(idToken) {
    try {
        // Verify Google's ID token
        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();

        if (!payload) {
            throw new Error("Invalid Google token");
        }

        const {
            sub: googleId,
            email,
            name,
            picture
        } = payload;

        if (!googleId || !email) {
            throw new Error("Invalid Google account information");
        }

        // Check if Google user already exists
        let user = await User.findByGoogleId(googleId);

        // If Google user does not exist
        if (!user) {
            // Check whether this email already belongs to
            // a normal email/password account
            user = await User.findByEmail(email);

            if (user) {
                throw new Error(
                    "An account with this email already exists. Please log in with password."
                );
            }

            // Create new Google user
            const result = await User.createGoogleUser(
                name,
                email,
                googleId,
                picture
            );

            user = {
                id: result.insertId,
                name,
                email
            };
        }

        // Make sure we actually have a user ID
        if (!user || !user.id) {
            throw new Error("Google user ID not found");
        }

        // Generate JWT
        const token = generateToken(user.id);

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        };

    } catch (error) {
        console.error("Google login error:", error.message);
        throw new Error(error.message || "Google login failed");
    }
}
}

module.exports=AuthService;