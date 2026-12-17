const AuthService = require("../Services/authService");


class AuthController{

    static async signup(req,res){
        try{
            const {name,email,password}=req.body

            const data=await AuthService.signup(name,email,password)

            res.status(200).json({
                message:'Signup successful',
                data:data
            })
        }
        catch(error){

             res.status(400).json({
                message: error.message
            });
            
        }
    }

    static async login(req,res){

        try{

         const {email,password}=req.body;

         const result=await AuthService.login(email,password);

         console.log(result)
         res.status(200).json({
            message:"Login successfully",
            ...result
         })

        }

        catch(error){

          res.status(401).json({
            message:error.message
          })

        }
    }

    static async forgotPassword(req, res) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        await AuthService.forgotPassword(email);

        // Always return success message, even if email doesn't exist (security best practice)
        res.status(200).json({
            message: "If that email exists, a reset link has been sent"
        });
    } catch (error) {
        res.status(500).json({ message: "Something went wrong" });
    }
}

     static async resetPassword(req, res) {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        await AuthService.resetPassword(token, newPassword);

        res.status(200).json({ message: "Password reset successful" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
    }
    
    static async googleLogin(req, res) {
    try {
        const { idToken } = req.body;
        const result = await AuthService.googleLogin(idToken);
        res.status(200).json(
            { message: "Google login successful",
                 ...result }
                );
    } catch (error) {
        res.status(400).json(
            { message: error.message }
        );
    }
    }
}
module.exports=AuthController;