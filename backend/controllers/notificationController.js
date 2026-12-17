const NotificationService = require("../Services/notificationService");

class NotificationController {

    static async getNotifications(req, res) {

        try {

            const data =
                await NotificationService.getNotifications(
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

    static async markAsRead(req, res) {

    try {

        const { notificationId } = req.params;
        const userId = req.user;

        const data =
            await NotificationService.markAsRead(
                notificationId,
                userId
            );

        res.status(200).json({
            message: "Notification marked as read",
            data: data
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
    }


    static async getUnreadCount(req, res) {

    try {

        const count =
            await NotificationService.getUnreadCount(
                req.user
            );

        res.status(200).json({
            unreadCount: count
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
    }
    static async deleteNotification(req, res) {

    try {

        const { notificationId } = req.params;
        const userId = req.user;

        const data =
            await NotificationService.deleteNotification(
                notificationId,
                userId
            );

        res.status(200).json({
            message: "Notification deleted successfully",
            data: data
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
}

}

module.exports = NotificationController;