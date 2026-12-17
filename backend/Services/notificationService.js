const Notification = require("../model/Notification");
let ioInstance = null;
const setIO = (io) => { ioInstance = io; };

class NotificationService {

static async createNotification(senderId, receiverId, type, postId, requestId, message) {
    if (senderId === receiverId) return;

    const result = await Notification.create(senderId, receiverId, type, postId, requestId, message);

    if (ioInstance) {
        const sender = await User.findById(senderId); // { id, name, email, profile_image }

        ioInstance.to(`user_${receiverId}`).emit('new_notification', {
            id: result.insertId,
            sender_id: senderId,
            sender_name: sender?.name || 'Someone',
            sender_profile_image: sender?.profile_image || null,
            type,
            message,
            created_at: new Date(),
        });
    }

    return result;
}


    
    static async createNotification(
    senderId,
    receiverId,
    type,
    postId,
    requestId,
    message
) {
    console.log("NOTIFICATION DATA:", {
        senderId,
        receiverId,
        type,
        postId,
        requestId,
        message
    });

    if (senderId === receiverId) {
        return;
    }

    const result = await Notification.create(
        senderId,
        receiverId,
        type,
        postId,
        requestId,
        message
    );

    console.log("NOTIFICATION CREATED:", result);

    return result;
    }

    static async getNotifications(userId) {

        const notifications =
            await Notification.getNotifications(userId);

        return notifications;
    }

    static async markAsRead(notificationId, userId) {

    const result = await Notification.markAsRead(
        notificationId,
        userId
    );

    if (result.affectedRows === 0) {
        throw new Error(
            "Notification not found"
        );
    }

    return result;
     }

     static async getUnreadCount(userId) {

    const count = await Notification.getUnreadCount(userId);

    return count;
     }

     static async deleteNotification(notificationId, userId) {

    const result = await Notification.delete(
        notificationId,
        userId
    );

    if (result.affectedRows === 0) {
        throw new Error("Notification not found");
    }

    return result;
     }

    

}

module.exports = NotificationService;
module.exports = NotificationService;
module.exports.setIO = setIO;