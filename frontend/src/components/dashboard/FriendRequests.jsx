import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

import {
    getFriendRequests,
    acceptFriendRequest,
    rejectFriendRequest,
} from "../../services/api";

const BASE_URL = "http://localhost:3000";

function FriendRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    // =====================================================
    // FETCH FRIEND REQUESTS
    // =====================================================

    const fetchRequests = async () => {
        try {
            setLoading(true);

            const response = await getFriendRequests();

            console.log(
                "FRIEND REQUEST API:",
                response.data
            );

            // Backend response:
            // {
            //     data: [...]
            // }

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
            setLoading(false);
        }
    };

    // =====================================================
    // ACCEPT REQUEST
    // =====================================================

    const handleAccept = async (requestId) => {
        try {
            setProcessingId(requestId);

            await acceptFriendRequest(requestId);

            // Remove accepted request from UI
            setRequests((currentRequests) =>
                currentRequests.filter(
                    (request) =>
                        request.id !== requestId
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

    // =====================================================
    // REJECT REQUEST
    // =====================================================

    const handleReject = async (requestId) => {
        try {
            setProcessingId(requestId);

            await rejectFriendRequest(requestId);

            // Remove rejected request from UI
            setRequests((currentRequests) =>
                currentRequests.filter(
                    (request) =>
                        request.id !== requestId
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

    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {
        fetchRequests();
    }, []);

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-5">
                <p className="text-sm text-slate-500">
                    Loading friend requests...
                </p>
            </div>
        );
    }

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-5">

            {/* HEADER */}

            <div className="flex items-center justify-between mb-5">

                <h2 className="text-white font-semibold">
                    Friend Requests
                </h2>

                {requests.length > 0 && (
                    <span className="text-xs text-indigo-400">
                        {requests.length} pending
                    </span>
                )}

            </div>

            {/* EMPTY STATE */}

            {requests.length === 0 ? (

                <p className="text-sm text-slate-500">
                    No friend requests
                </p>

            ) : (

                <div className="space-y-4">

                    {requests.map((request) => (

                        <div
                            key={request.id}
                            className="flex items-center gap-3"
                        >

                            {/* PROFILE IMAGE */}

                            {request.sender_profile_image ? (

                                <img
                                    src={
                                        request.sender_profile_image.startsWith(
                                            "http"
                                        )
                                            ? request.sender_profile_image
                                            : `${BASE_URL}${request.sender_profile_image}`
                                    }
                                    alt={
                                        request.sender_name ||
                                        "User"
                                    }
                                    className="w-10 h-10 rounded-full object-cover shrink-0"
                                />

                            ) : (

                                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold shrink-0">

                                    {request.sender_name
                                        ?.charAt(0)
                                        ?.toUpperCase() || "U"}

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

                            <div className="flex items-center gap-2">

                                {/* ACCEPT */}

                                <button
                                    onClick={() =>
                                        handleAccept(
                                            request.id
                                        )
                                    }
                                    disabled={
                                        processingId ===
                                        request.id
                                    }
                                    className="w-8 h-8 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Check size={17} />
                                </button>

                                {/* REJECT */}

                                <button
                                    onClick={() =>
                                        handleReject(
                                            request.id
                                        )
                                    }
                                    disabled={
                                        processingId ===
                                        request.id
                                    }
                                    className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <X size={17} />
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default FriendRequests;