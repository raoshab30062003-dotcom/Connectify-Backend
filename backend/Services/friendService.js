const FriendRequest = require("../model/FriendRequest");
const NotificationService = require("./notificationService");
class FriendService {

   static async sendRequest(senderId, receiverId) {

    if (senderId === receiverId) {
        throw new Error(
            "You cannot send friend request to yourself"
        );
    }

    const existingRelationship =
        await FriendRequest.findActiveRelationship(
            senderId,
            receiverId
        );

    if (existingRelationship) {

        if (existingRelationship.status === "accepted") {
            throw new Error(
                "You are already friends with this user"
            );
        }

        if (existingRelationship.status === "pending") {
            throw new Error(
                "Friend request already exists"
            );
        }
    }

    const result = await FriendRequest.create(
        senderId,
        receiverId
    );

const requestId = result.insertId;

   await NotificationService.createNotification(
    senderId,
    receiverId,
    "friend_request",
    null,
    requestId,
    "You received a new friend request"
);

    return result;
}

    static async getIncomingRequests(userId) { 

    const requests = await FriendRequest.getIncomingRequests(
        userId
    );

    return requests;
    }

    static async acceptRequest(requestId,userId){

    console.log("STEP 1 - Finding request");

    const request = await FriendRequest.findById(
      requestId,
      userId
    );

    if (!request) {
        throw new Error(
        "Friend request not found or already processed"
        );
    }

     console.log("STEP 2 - Accepting request");

        const result=await FriendRequest.acceptRequest(
            requestId,
            userId
        );

         console.log("UPDATE RESULT:", result);

        if(result.affectedRows===0){
            throw new Error("Friend request not found or already processed")
        };

         console.log("STEP 3 - Creating notification");

         await NotificationService.createNotification(
        userId,
        request.sender_id,
        "friend_accept",
        null,
        null,
        "Your friend request was accepted"
        );

 console.log("STEP 4 - Everything successful");

        return result;
        
    }

    static async rejectRequest(requestId, userId) {

    const result = await FriendRequest.rejectRequest(
        requestId,
        userId
    );

    if (result.affectedRows === 0) {
        throw new Error(
            "Friend request not found or already processed"
        );
    }

    return result;
    }
    
    static async getFriends(userId){

        const friends=await FriendRequest.getFriends(userId)

        return friends;
        
    }

}

module.exports = FriendService;