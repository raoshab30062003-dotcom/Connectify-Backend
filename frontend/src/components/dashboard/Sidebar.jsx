import {
    Home,
    Search,
    Users,
    Bell,
    MessageCircle,
    PlusSquare,
    User,
    Settings,
    LogOut,
    Trash2,
    X,
    Check,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getProfile,
    getNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    deleteNotification,
    getFriendRequests,
    acceptFriendRequest,
    rejectFriendRequest,
} from "../../services/api";

const BASE_URL = "http://localhost:3000";


function Sidebar({ onLogout }) {

    const navigate = useNavigate();

    const [currentUser, setCurrentUser] = useState(null);


    // =====================================================
    // NOTIFICATION STATE
    // =====================================================

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notificationsLoading, setNotificationsLoading] = useState(false);


    // =====================================================
    // FRIEND REQUESTS STATE
    // =====================================================

    const [requests, setRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(false);
    const [processingId, setProcessingId] = useState(null);
    const [showFriendRequests, setShowFriendRequests] = useState(false);


    // Fetch logged-in user's profile
    useEffect(() => {

        const fetchProfile = async () => {

            try {

                const response = await getProfile();

                setCurrentUser(response.data.data);

            } catch (error) {

                console.error(
                    "Failed to fetch current user:",
                    error
                );

            }

        };

        fetchProfile();

    }, []);


    // =====================================================
    // FETCH NOTIFICATIONS
    // =====================================================

    const fetchNotifications = async () => {

        try {

            setNotificationsLoading(true);

            const response = await getNotifications();

            const data = response.data.data || [];

            setNotifications(data);

        } catch (error) {

            console.error(
                "Notification Fetch Error:",
                error
            );

        } finally {

            setNotificationsLoading(false);

        }

    };


    const fetchUnreadCount = async () => {

        try {

            const response =
                await getUnreadNotificationCount();

            setUnreadCount(
                response.data.unreadCount || 0
            );

        } catch (error) {

            console.error(
                "Unread Count Error:",
                error
            );

        }

    };


    // =====================================================
    // FETCH FRIEND REQUESTS
    // =====================================================

    const fetchRequests = async () => {

        try {

            setRequestsLoading(true);

            const response = await getFriendRequests();

            const requestData =
                Array.isArray(response.data.data)
                    ? response.data.data
                    : [];

            setRequests(requestData);

        } catch (error) {

            console.error(
                "Friend Requests Error:",
                error
            );

            setRequests([]);

        } finally {

            setRequestsLoading(false);

        }

    };


    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {

        fetchNotifications();
        fetchUnreadCount();
        fetchRequests();

    }, []);


    // =====================================================
    // NOTIFICATION HANDLERS
    // =====================================================

    const handleNotificationClick = async (notification) => {

        try {

            if (!notification.is_read) {

                await markNotificationAsRead(
                    notification.id
                );

                setNotifications((prev) =>
                    prev.map((item) =>
                        item.id === notification.id
                            ? { ...item, is_read: 1 }
                            : item
                    )
                );

                fetchUnreadCount();

            }

        } catch (error) {

            console.error(
                "Mark Notification Read Error:",
                error.response?.data || error.message
            );

        }

    };


    const handleDeleteNotification = async (notificationId) => {

        try {

            await deleteNotification(notificationId);

            setNotifications((prev) =>
                prev.filter(
                    (item) => item.id !== notificationId
                )
            );

            fetchUnreadCount();

        } catch (error) {

            console.error(
                "Delete Notification Error:",
                error.response?.data || error.message
            );

        }

    };


    // =====================================================
    // FRIEND REQUEST HANDLERS
    // =====================================================

    const handleAccept = async (requestId) => {

        try {

            setProcessingId(requestId);

            await acceptFriendRequest(requestId);

            setRequests((currentRequests) =>
                currentRequests.filter(
                    (request) => request.id !== requestId
                )
            );

        } catch (error) {

            console.error(
                "Accept Request Error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Failed to accept request"
            );

        } finally {

            setProcessingId(null);

        }

    };


    const handleReject = async (requestId) => {

        try {

            setProcessingId(requestId);

            await rejectFriendRequest(requestId);

            setRequests((currentRequests) =>
                currentRequests.filter(
                    (request) => request.id !== requestId
                )
            );

        } catch (error) {

            console.error(
                "Reject Request Error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Failed to reject request"
            );

        } finally {

            setProcessingId(null);

        }

    };


    const getAvatarUrl = (image) => {

        if (!image) {
            return null;
        }

        return image.startsWith("http")
            ? image
            : `${BASE_URL}${image}`;

    };


    const sidebarItems = [
        {
            icon: Home,
            label: "Home",
        },
        {
            icon: Search,
            label: "Search",
        },
        {
            icon: Users,
            label: "Friends",
        },
        {
            icon: Bell,
            label: "Notifications",
        },
        {
            icon: MessageCircle,
            label: "Messages",
        },
        {
            icon: PlusSquare,
            label: "Create",
        },
        {
            icon: User,
            label: "Profile",
        },
        {
            icon: Settings,
            label: "Settings",
        },
    ];


    // Handle navigation
    const handleNavigation = (label) => {

        if (label === "Home") {
            navigate("/dashboard");
        }

        if (label === "Search") {
            navigate("/search");
        }

        if (label === "Profile") {
            if (currentUser) {
                navigate(`/profile/${currentUser.id}`);
            }
        }

        if (label === "Notifications") {

            setShowFriendRequests(false);

            setShowNotifications((prev) => {

                const next = !prev;

                if (next) {
                    fetchNotifications();
                }

                return next;

            });

            return;

        }

        if (label === "Friends") {

            setShowNotifications(false);

            setShowFriendRequests((prev) => {

                const next = !prev;

                if (next) {
                    fetchRequests();
                }

                return next;

            });

            return;

        }

        // Any other nav item closes both panels
        setShowNotifications(false);
        setShowFriendRequests(false);

    };


    return (

        <>

            <aside
                className="
                    hidden
                    lg:flex
                    fixed
                    left-0
                    top-0
                    bottom-0
                    w-64
                    bg-slate-950/95
                    backdrop-blur-xl
                    border-r
                    border-slate-800/80
                    flex-col
                    px-5
                    py-6
                    z-50
                "
            >

                {/* BRAND */}

                <div className="px-3 mb-15">
                </div>


                {/* NAVIGATION */}

                <nav className="space-y-1.5">

                    {sidebarItems.map((item) => (

                        <SidebarItem
                            key={item.label}
                            icon={item.icon}
                            label={item.label}
                            active={
                                (item.label === "Notifications" &&
                                    showNotifications) ||
                                (item.label === "Friends" &&
                                    showFriendRequests)
                            }
                            badge={
                                item.label === "Notifications" &&
                                unreadCount > 0
                                    ? unreadCount
                                    : item.label === "Friends" &&
                                      requests.length > 0
                                    ? requests.length
                                    : null
                            }
                            onClick={() =>
                                handleNavigation(item.label)
                            }
                        />

                    ))}

                </nav>


                {/* DIVIDER */}

                <div
                    className="
                        mt-auto
                        pt-5
                        border-t
                        border-slate-800/70
                    "
                >

                    {/* LOGOUT */}

                    <button
                        onClick={onLogout}
                        className="
                            group
                            w-full
                            flex
                            items-center
                            gap-3
                            px-4
                            py-3
                            rounded-xl
                            text-slate-400
                            hover:text-red-400
                            hover:bg-red-500/10
                            transition-all
                            duration-200
                        "
                    >

                        <LogOut
                            size={20}
                            className="
                                transition-transform
                                duration-200
                                group-hover:-translate-x-0.5
                            "
                        />

                        <span className="font-medium">
                            Logout
                        </span>

                    </button>

                </div>

            </aside>


            {/* =====================================================
                INSTAGRAM-STYLE NOTIFICATIONS PANEL
            ===================================================== */}

            {showNotifications && (

                <div
                    className="
                        hidden
                        lg:flex
                        fixed
                        left-64
                        top-0
                        bottom-0
                        w-[380px]
                        bg-slate-950
                        border-r
                        border-slate-800/80
                        flex-col
                        z-40
                        shadow-2xl
                        shadow-black/40
                    "
                >

                    {/* HEADER */}

                    <div
                        className="
                            h-16
                            shrink-0
                            px-5
                            border-b
                            border-slate-800/80
                            flex
                            items-center
                            justify-between
                        "
                    >

                        <h2 className="text-white font-semibold text-lg">
                            Notifications
                        </h2>

                        <button
                            onClick={() =>
                                setShowNotifications(false)
                            }
                            className="
                                w-9
                                h-9
                                rounded-full
                                flex
                                items-center
                                justify-center
                                text-slate-400
                                hover:text-white
                                hover:bg-slate-800
                                transition
                            "
                        >
                            <X size={20} />
                        </button>

                    </div>


                    {/* LIST */}

                    <div className="flex-1 overflow-y-auto">

                        {notificationsLoading ? (

                            <div className="px-4 py-10 flex items-center justify-center gap-3">

                                <div className="w-5 h-5 rounded-full border-2 border-slate-700 border-t-indigo-500 animate-spin" />

                                <span className="text-sm text-slate-400">
                                    Loading...
                                </span>

                            </div>

                        ) : notifications.length === 0 ? (

                            <div className="px-4 py-16 text-center">

                                <div className="w-14 h-14 rounded-2xl bg-slate-800/70 mx-auto mb-4 flex items-center justify-center">

                                    <Bell
                                        size={26}
                                        className="text-slate-600"
                                    />

                                </div>

                                <p className="text-sm font-medium text-slate-400">
                                    No notifications yet
                                </p>

                                <p className="text-xs text-slate-600 mt-1">
                                    You're all caught up
                                </p>

                            </div>

                        ) : (

                            notifications.map((notification) => (

                                <div
                                    key={notification.id}
                                    onClick={() =>
                                        handleNotificationClick(
                                            notification
                                        )
                                    }
                                    className={`
                                        px-5
                                        py-4
                                        border-b
                                        border-slate-800/70
                                        hover:bg-slate-900
                                        transition-all
                                        duration-200
                                        cursor-pointer
                                        flex
                                        gap-3
                                        ${
                                            !notification.is_read
                                                ? "bg-indigo-500/[0.06]"
                                                : ""
                                        }
                                    `}
                                >

                                    <div
                                        className={`
                                            w-10
                                            h-10
                                            rounded-full
                                            flex
                                            items-center
                                            justify-center
                                            shrink-0
                                            ${
                                                !notification.is_read
                                                    ? "bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/20"
                                                    : "bg-slate-800 text-slate-500"
                                            }
                                        `}
                                    >
                                        <User size={18} />
                                    </div>

                                    <div className="flex-1 min-w-0">

                                        <p className="text-sm text-slate-200 leading-5">
                                            {notification.message}
                                        </p>

                                        {!notification.is_read && (

                                            <span
                                                className="
                                                    inline-block
                                                    mt-1.5
                                                    w-2
                                                    h-2
                                                    rounded-full
                                                    bg-indigo-500
                                                "
                                            />

                                        )}

                                    </div>

                                    <button
                                        onClick={(event) => {

                                            event.stopPropagation();

                                            handleDeleteNotification(
                                                notification.id
                                            );

                                        }}
                                        className="
                                            w-8
                                            h-8
                                            rounded-lg
                                            flex
                                            items-center
                                            justify-center
                                            text-slate-600
                                            hover:text-red-400
                                            hover:bg-red-500/10
                                            transition-all
                                            shrink-0
                                            self-start
                                        "
                                    >
                                        <Trash2 size={15} />
                                    </button>

                                </div>

                            ))

                        )}

                    </div>

                </div>

            )}


            {/* =====================================================
                INSTAGRAM-STYLE FRIEND REQUESTS PANEL
            ===================================================== */}

            {showFriendRequests && (

                <div
                    className="
                        hidden
                        lg:flex
                        fixed
                        left-64
                        top-0
                        bottom-0
                        w-[380px]
                        bg-slate-950
                        border-r
                        border-slate-800/80
                        flex-col
                        z-40
                        shadow-2xl
                        shadow-black/40
                    "
                >

                    {/* HEADER */}

                    <div
                        className="
                            h-16
                            shrink-0
                            px-5
                            border-b
                            border-slate-800/80
                            flex
                            items-center
                            justify-between
                        "
                    >

                        <div className="flex items-center gap-2.5">

                            <h2 className="text-white font-semibold text-lg">
                                Friend Requests
                            </h2>

                            {requests.length > 0 && (

                                <span className="text-[11px] font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full">
                                    {requests.length} pending
                                </span>

                            )}

                        </div>

                        <button
                            onClick={() =>
                                setShowFriendRequests(false)
                            }
                            className="
                                w-9
                                h-9
                                rounded-full
                                flex
                                items-center
                                justify-center
                                text-slate-400
                                hover:text-white
                                hover:bg-slate-800
                                transition
                            "
                        >
                            <X size={20} />
                        </button>

                    </div>


                    {/* LIST */}

                    <div className="flex-1 overflow-y-auto px-2 py-2">

                        {requestsLoading ? (

                            <div className="px-4 py-10 flex items-center justify-center gap-3">

                                <div className="w-5 h-5 rounded-full border-2 border-slate-700 border-t-indigo-500 animate-spin" />

                                <span className="text-sm text-slate-400">
                                    Loading...
                                </span>

                            </div>

                        ) : requests.length === 0 ? (

                            <div className="px-4 py-16 text-center">

                                <div className="w-14 h-14 rounded-2xl bg-slate-800/70 mx-auto mb-4 flex items-center justify-center">

                                    <Users
                                        size={26}
                                        className="text-slate-600"
                                    />

                                </div>

                                <p className="text-sm font-medium text-slate-400">
                                    No friend requests
                                </p>

                                <p className="text-xs text-slate-600 mt-1">
                                    You're all caught up
                                </p>

                            </div>

                        ) : (

                            requests.map((request) => {

                                const avatarUrl =
                                    getAvatarUrl(
                                        request.sender_profile_image
                                    );

                                const isProcessing =
                                    processingId === request.id;

                                return (

                                    <div
                                        key={request.id}
                                        className="
                                            flex
                                            items-center
                                            gap-3
                                            px-3
                                            py-3
                                            rounded-xl
                                            hover:bg-slate-900
                                            transition-colors
                                            duration-200
                                        "
                                    >

                                        {/* PROFILE IMAGE */}

                                        {avatarUrl ? (

                                            <img
                                                src={avatarUrl}
                                                alt={
                                                    request.sender_name ||
                                                    "User"
                                                }
                                                className="
                                                    w-11
                                                    h-11
                                                    rounded-full
                                                    object-cover
                                                    shrink-0
                                                    ring-1
                                                    ring-slate-800
                                                "
                                            />

                                        ) : (

                                            <div
                                                className="
                                                    w-11
                                                    h-11
                                                    rounded-full
                                                    bg-indigo-600
                                                    flex
                                                    items-center
                                                    justify-center
                                                    text-white
                                                    font-semibold
                                                    shrink-0
                                                "
                                            >
                                                {request.sender_name
                                                    ?.charAt(0)
                                                    ?.toUpperCase() ||
                                                    "U"}
                                            </div>

                                        )}


                                        {/* USER INFO */}

                                        <div className="flex-1 min-w-0">

                                            <h3 className="text-sm text-white font-medium truncate">
                                                {request.sender_name ||
                                                    "Unknown User"}
                                            </h3>

                                            <p className="text-xs text-slate-500 truncate">
                                                sent you a friend request
                                            </p>

                                        </div>


                                        {/* ACTIONS */}

                                        <div className="flex items-center gap-2 shrink-0">

                                            <button
                                                onClick={() =>
                                                    handleAccept(
                                                        request.id
                                                    )
                                                }
                                                disabled={
                                                    isProcessing
                                                }
                                                className="
                                                    w-9
                                                    h-9
                                                    rounded-lg
                                                    bg-emerald-500/10
                                                    text-emerald-400
                                                    hover:bg-emerald-500/20
                                                    flex
                                                    items-center
                                                    justify-center
                                                    transition
                                                    disabled:opacity-50
                                                    disabled:cursor-not-allowed
                                                "
                                            >
                                                <Check size={17} />
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleReject(
                                                        request.id
                                                    )
                                                }
                                                disabled={
                                                    isProcessing
                                                }
                                                className="
                                                    w-9
                                                    h-9
                                                    rounded-lg
                                                    bg-red-500/10
                                                    text-red-400
                                                    hover:bg-red-500/20
                                                    flex
                                                    items-center
                                                    justify-center
                                                    transition
                                                    disabled:opacity-50
                                                    disabled:cursor-not-allowed
                                                "
                                            >
                                                <X size={17} />
                                            </button>

                                        </div>

                                    </div>

                                );

                            })

                        )}

                    </div>

                </div>

            )}

        </>

    );

}


function SidebarItem({
    icon: Icon,
    label,
    onClick,
    active,
    badge,
}) {

    const isHighlighted = label === "Home" || active;

    return (

        <button
            onClick={onClick}
            className={`
                group
                relative
                w-full
                flex
                items-center
                gap-3.5
                px-4
                py-3
                rounded-xl
                transition-all
                duration-200

                ${
                    isHighlighted
                        ? `
                            bg-indigo-600
                            text-white
                            shadow-lg
                            shadow-indigo-600/20
                        `
                        : `
                            text-slate-400
                            hover:bg-slate-900
                            hover:text-white
                        `
                }
            `}
        >

            {isHighlighted && (

                <span
                    className="
                        absolute
                        left-0
                        top-1/2
                        -translate-y-1/2
                        w-1
                        h-6
                        bg-white
                        rounded-r-full
                    "
                />

            )}

            <Icon
                size={20}
                strokeWidth={2}
                className={`
                    transition-all
                    duration-200

                    ${
                        isHighlighted
                            ? "text-white"
                            : `
                                group-hover:text-indigo-400
                                group-hover:scale-105
                            `
                    }
                `}
            />

            <span className="font-medium text-sm flex-1 text-left">
                {label}
            </span>

            {badge ? (

                <span
                    className="
                        text-[10px]
                        font-semibold
                        text-white
                        bg-red-500
                        rounded-full
                        min-w-[18px]
                        h-[18px]
                        px-1
                        flex
                        items-center
                        justify-center
                    "
                >
                    {badge > 99 ? "99+" : badge}
                </span>

            ) : null}

        </button>

    );

}


export default Sidebar;