const UserService=require('../Services/userService')
class UserController {

static async getProfile(req,res){
    try{
        const data=await UserService.getProfile(req.user)

        res.status(200).json({
            data:data
        })
    }
    catch(error){
        res.status(500).json(
            {
                message:error.message
            }
        )
    }
}

static async updateProfile(req,res){
    try{
        const {name}=req.body
        const profileImage=req.file?`/uploads/images/${req.file.filename}`:null;
        
        const data=await UserService.updateProfile(
            req.user,
            name,
            profileImage
        );
        res.status(200).json({
            message: "Profile updated successfully",
            data:data
        });
    }
    catch(error){
      res.status(500).json({
            message: error.message
        });
    }

}

static async getUserProfile(req, res) {
    try {
        const { userId } = req.params;

        const data = await UserService.getProfile(userId);

        res.status(200).json({
            data: data
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

static async searchUsers(req, res) {

    try {

        const { search } = req.query;

        const data = await UserService.searchUsers(
            search,
            req.user
        );

        res.status(200).json({
            data:data
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
}

static async getSuggestions(req, res) {
    try {
        const data = await UserService.getSuggestions(req.user);

        res.status(200).json({
            data:data
        });

    } catch (error) {
        console.error("Suggestions Error:", error);

        res.status(500).json({
            message: "Failed to get suggestions"
        });
    }
}


}

module.exports = UserController;