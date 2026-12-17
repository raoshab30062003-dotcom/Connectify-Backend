const User=require('../model/User')

class UserService{

    static async getProfile(userId){
     const user=await User.findById(userId);
     return user;
    }

    static async updateProfile(userId,name,profileImage){
        const result=await User.updateProfile(
            userId,
            name,
            profileImage
        );
        return result;
    }

    static async searchUsers(search, userId) {

    const users = await User.searchUsers(
        search,
        userId
    );

    return users;
    }
    
     static async getSuggestions(userId) {
            // console.log("🔥 SUGGESTIONS USER ID:", userId);
        const users = await User.getSuggestions(userId);
            //    console.log(" 🔥 SUGGESTIONS RESULT:", users);
        return users;
    }

}
module.exports=UserService;