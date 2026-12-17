import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { sendFriendRequest } from "../../services/api";

const BASE_URL = "http://localhost:3000";

function RightSidebar({ profile, suggestions }) {
    const navigate = useNavigate();

    const [suggestedUsers, setSuggestedUsers] = useState([]);
    const [requestingUser, setRequestingUser] = useState(null);

    // =====================================================
    // UPDATE SUGGESTIONS
    // =====================================================

    useEffect(() => {
        console.log("SUGGESTIONS PROP:", suggestions);

        setSuggestedUsers(
            Array.isArray(suggestions)
                ? suggestions
                : []
        );
    }, [suggestions]);

    // =====================================================
    // SEND FRIEND REQUEST
    // =====================================================

    const handleSendRequest = async (receiverId) => {
        try {
            setRequestingUser(receiverId);

            await sendFriendRequest(receiverId);

            // Remove user after request is successfully sent
            setSuggestedUsers((currentUsers) =>
                currentUsers.filter(
                    (user) => user.id !== receiverId
                )
            );
        } catch (error) {
            console.error(
                "Friend Request Error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Failed to send friend request"
            );
        } finally {
            setRequestingUser(null);
        }
    };

    // =====================================================
    // PROFILE NAVIGATION
    // =====================================================

    const handleProfileClick = (userId) => {
        navigate(`/profile/${userId}`);
    };

    // =====================================================
    // PROFILE IMAGE
    // =====================================================

    const getImageUrl = (image) => {
        if (!image) return null;

        if (image.startsWith("http")) {
            return image;
        }

        return `${BASE_URL}${image}`;
    };

    return (
        <aside className="hidden lg:block w-72 xl:w-80 shrink-0">

            {/* =================================================
                PROFILE
            ================================================= */}

            {profile && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-5">

                    <div
                        className="flex items-center gap-3 cursor-pointer"
                        onClick={() =>
                            handleProfileClick(profile.id)
                        }
                    >
                        {profile.profile_image ? (
                            <img
                                src={getImageUrl(
                                    profile.profile_image
                                )}
                                alt={profile.name}
                                className="w-12 h-12 rounded-full object-cover"
                            />
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold">
                                {profile.name
                                    ?.charAt(0)
                                    ?.toUpperCase()}
                            </div>
                        )}

                        <div className="min-w-0">
                            <h3 className="text-white font-semibold truncate">
                                {profile.name}
                            </h3>

                            <p className="text-xs text-slate-500 truncate">
                                {profile.email}
                            </p>
                        </div>
                    </div>

                </div>
            )}

            {/* =================================================
                SUGGESTIONS
            ================================================= */}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">

                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-white font-semibold">
                        Suggested for you
                    </h2>

                    {suggestedUsers.length > 0 && (
                        <span className="text-xs text-slate-500">
                            {suggestedUsers.length}
                        </span>
                    )}
                </div>

                {suggestedUsers.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        No suggestions available
                    </p>
                ) : (
                    <div className="space-y-4">

                        {suggestedUsers.map((suggestion) => (

                            <div
                                key={suggestion.id}
                                className="flex items-center gap-3"
                            >

                                {/* =================================
                                    PROFILE IMAGE
                                ================================= */}

                                <div
                                    className="cursor-pointer shrink-0"
                                    onClick={() =>
                                        handleProfileClick(
                                            suggestion.id
                                        )
                                    }
                                >
                                    {suggestion.profile_image ? (
                                        <img
                                            src={getImageUrl(
                                                suggestion.profile_image
                                            )}
                                            alt={suggestion.name}
                                            className="w-10 h-10 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold">
                                            {suggestion.name
                                                ?.charAt(0)
                                                ?.toUpperCase()}
                                        </div>
                                    )}
                                </div>

                                {/* =================================
                                    USER INFO
                                ================================= */}

                                <div
                                    className="flex-1 min-w-0 cursor-pointer"
                                    onClick={() =>
                                        handleProfileClick(
                                            suggestion.id
                                        )
                                    }
                                >
                                    <h3 className="text-sm text-white font-medium truncate">
                                        {suggestion.name}
                                    </h3>

                                    <p className="text-xs text-slate-500 truncate">
                                        {suggestion.email}
                                    </p>
                                </div>

                                {/* =================================
                                    ADD FRIEND
                                ================================= */}

                                <button
                                    onClick={() =>
                                        handleSendRequest(
                                            suggestion.id
                                        )
                                    }
                                    disabled={
                                        requestingUser ===
                                        suggestion.id
                                    }
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-indigo-400 hover:bg-indigo-500/10 hover:text-indigo-300 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                                >
                                    <UserPlus size={18} />
                                </button>

                            </div>

                        ))}

                    </div>
                )}

            </div>

        </aside>
    );
}

export default RightSidebar;