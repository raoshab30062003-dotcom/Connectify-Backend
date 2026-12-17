const FriendService = require("../Services/friendService");

class FriendController {

    static async sendRequest(req, res) {

        try {

            const { receiverId } = req.body;

            const senderId = req.user;

            const data = await FriendService.sendRequest(
                senderId,
                receiverId
            );

            res.status(201).json({
                message: "Friend request sent successfully",
                data:data
            });

        } catch (error) {

            res.status(400).json({
                message: error.message
            });
        }
    }

    static async getIncomingRequests(req,res){
        try{
            const data=await FriendService.getIncomingRequests(req.user)
            res.status(200).json({
                data:data
            })
        }
        catch(error){
            res.status(500).json({
                message:error.message
            })
        }
    }

    static async acceptRequest(req,res){
        try{
            const {requestId}=req.params;

             console.log("REQUEST ID:", requestId);
             console.log("USER ID:", req.user);
             
            const data=await FriendService.acceptRequest(requestId,req.user)

            res.status(200).json({
                message:"Friend request accept successfully",
                data:data
            })

    }
        catch(error){
            res.status(400).json({
            message: error.message
        });
        }
    }

    static async rejectRequest(req, res) {

    try {

        const { requestId } = req.params;

        const data = await FriendService.rejectRequest(
            requestId,
            req.user
        );

        res.status(200).json({
            message: "Friend request rejected successfully",
            data:data
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
    }

    static async getFriends(req, res) {

    try {

        const data = await FriendService.getFriends(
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
   
}

module.exports = FriendController;