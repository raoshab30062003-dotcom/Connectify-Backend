import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    User,
    Mail,
    Calendar,
    Loader2,
    Heart,
    MessageCircle,
    Play,
} from "lucide-react";

import {
    getProfile,
    getUserProfile,
    getUserPosts,
    followUser,
    unfollowUser,
    getFollowStatus,
    getFollowersCount,
    getFollowingCount,
    updateProfile,
} from "../services/api";


const BASE_URL = "http://localhost:3000";


const Profile = () => {

    const navigate = useNavigate();
    const { userId } = useParams();


    // =========================
    // STATES
    // =========================

    const [profile, setProfile] = useState(null);

    const [currentUser, setCurrentUser] = useState(null);

    const [posts, setPosts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [postsLoading, setPostsLoading] = useState(true);

    const [error, setError] = useState("");

    const [isFollowing, setIsFollowing] = useState(false);

    const [followers, setFollowers] = useState(0);

    const [following, setFollowing] = useState(0);

    const [followLoading, setFollowLoading] = useState(false);


    // =========================
    // PROFILE IMAGE STATES
    // =========================

    const [showImageModal, setShowImageModal] = useState(false);

    const [selectedImage, setSelectedImage] = useState(null);

    const [previewImage, setPreviewImage] = useState(null);

    const [updateLoading, setUpdateLoading] = useState(false);

    const fileInputRef = useRef(null);


    // =========================
    // CHECK OWN PROFILE
    // =========================

    const isOwnProfile =
        currentUser &&
        Number(currentUser.id) === Number(userId);


    // =========================
    // FETCH CURRENT USER
    // =========================

    const fetchCurrentUser = async () => {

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


    // =========================
    // FETCH FOLLOW DATA
    // =========================

    const fetchFollowData = async () => {

        try {

            const [
                statusResponse,
                followersResponse,
                followingResponse,
            ] = await Promise.all([

                getFollowStatus(userId),

                getFollowersCount(userId),

                getFollowingCount(userId),

            ]);


            setIsFollowing(
                statusResponse.data.data.isFollowing
            );


            setFollowers(
                followersResponse.data.followers
            );


            setFollowing(
                followingResponse.data.following
            );

        } catch (error) {

            console.error(
                "Failed to fetch follow data:",
                error
            );

        }

    };


    // =========================
    // PROFILE IMAGE
    // =========================

    const getProfileImage = (image) => {

        if (!image) {
            return null;
        }

        if (image.startsWith("http")) {
            return image;
        }

        return `${BASE_URL}${image}`;

    };


    // =========================
    // POST MEDIA
    // =========================

    const getPostMedia = (media) => {

        if (!media) {
            return "";
        }

        if (media.startsWith("http")) {
            return media;
        }

        return `${BASE_URL}${media}`;

    };


    // =========================
    // DATE FORMAT
    // =========================

    const formatDate = (date) => {

        if (!date) {
            return "Unknown";
        }

        return new Date(date).toLocaleDateString(
            "en-US",
            {
                month: "long",
                year: "numeric",
            }
        );

    };


    // =========================
    // FETCH PROFILE
    // =========================

    const fetchProfile = async () => {

        try {

            setLoading(true);

            setError("");

            const response = await getUserProfile(userId);

            setProfile(response.data.data);

        } catch (error) {

            console.error(
                "Profile Error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load profile"
            );

        } finally {

            setLoading(false);

        }

    };


    // =========================
    // FETCH USER POSTS
    // =========================

    const fetchPosts = async () => {

        try {

            setPostsLoading(true);

            const response = await getUserPosts(userId);

            setPosts(
                response.data.posts || []
            );

        } catch (error) {

            console.error(
                "Posts Error:",
                error
            );

        } finally {

            setPostsLoading(false);

        }

    };


    // =========================
    // FOLLOW / UNFOLLOW
    // =========================

    const handleFollow = async () => {

        if (followLoading) {
            return;
        }

        try {

            setFollowLoading(true);

            if (isFollowing) {

                await unfollowUser(userId);

                setIsFollowing(false);

                setFollowers(
                    (prev) => prev - 1
                );

            } else {

                await followUser(userId);

                setIsFollowing(true);

                setFollowers(
                    (prev) => prev + 1
                );

            }

        } catch (error) {

            console.error(
                "Follow action failed:",
                error
            );

        } finally {

            setFollowLoading(false);

        }

    };


    // =========================
    // SELECT PROFILE IMAGE
    // =========================

    const handleImageSelect = (event) => {

        const file = event.target.files?.[0];

        if (!file) {
            return;
        }


        if (!file.type.startsWith("image/")) {

            alert("Please select an image file.");

            return;

        }


        // Remove previous preview URL
        if (previewImage) {
            URL.revokeObjectURL(previewImage);
        }


        const imagePreview = URL.createObjectURL(file);

        setSelectedImage(file);

        setPreviewImage(imagePreview);

    };


    // =========================
    // UPDATE PROFILE IMAGE
    // =========================

    const handleUpdateProfileImage = async () => {

        if (!selectedImage) {
            return;
        }

        try {

            setUpdateLoading(true);


            await updateProfile(
                profile.name,
                selectedImage
            );


            // Get updated profile from backend
            await fetchProfile();

            await fetchCurrentUser();


            // Close modal
            setShowImageModal(false);


            setSelectedImage(null);


            if (previewImage) {
                URL.revokeObjectURL(previewImage);
            }

            setPreviewImage(null);


            // Reset input
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

        } catch (error) {

            console.error(
                "Profile image update failed:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to update profile picture."
            );

        } finally {

            setUpdateLoading(false);

        }

    };


    // =========================
    // CLOSE IMAGE MODAL
    // =========================

    const handleCloseImageModal = () => {

        if (updateLoading) {
            return;
        }


        setShowImageModal(false);

        setSelectedImage(null);


        if (previewImage) {
            URL.revokeObjectURL(previewImage);
        }


        setPreviewImage(null);


        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

    };


    // =========================
    // LOAD DATA
    // =========================

    useEffect(() => {

        if (userId) {

            fetchCurrentUser();

            fetchProfile();

            fetchPosts();

            fetchFollowData();

        }

    }, [userId]);


    // =========================
    // LOADING
    // =========================

    if (loading) {

        return (

            <div className="min-h-screen bg-slate-950 flex items-center justify-center">

                <Loader2
                    size={32}
                    className="text-indigo-500 animate-spin"
                />

            </div>

        );

    }


    // =========================
    // ERROR
    // =========================

    if (error || !profile) {

        return (

            <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center px-4">

                <User
                    size={50}
                    className="text-slate-600 mb-4"
                />

                <h2 className="text-xl font-semibold mb-2">
                    Profile not found
                </h2>

                <p className="text-slate-400 mb-6">
                    {error || "Unable to load this profile"}
                </p>

                <button
                    onClick={() => navigate(-1)}
                    className="
                        px-5
                        py-2.5
                        rounded-xl
                        bg-indigo-600
                        hover:bg-indigo-500
                        transition
                    "
                >
                    Go Back
                </button>

            </div>

        );

    }


    // =========================
    // MAIN UI
    // =========================

    return (

        <div className="min-h-screen bg-slate-950 text-white">


            {/* =========================
                HIDDEN FILE INPUT
            ========================= */}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
            />


            {/* =========================
                TOP BAR
            ========================= */}

            <div
                className="
                    sticky
                    top-0
                    z-50
                    h-16
                    border-b
                    border-slate-800
                    bg-slate-950/90
                    backdrop-blur-xl
                "
            >

                <div
                    className="
                        max-w-5xl
                        mx-auto
                        h-full
                        px-4
                        flex
                        items-center
                    "
                >

                    <button
                        onClick={() => navigate(-1)}
                        className="
                            w-10
                            h-10
                            rounded-full
                            flex
                            items-center
                            justify-center
                            hover:bg-slate-800
                            transition
                        "
                    >

                        <ArrowLeft size={21} />

                    </button>


                    <h1 className="ml-3 text-lg font-semibold">
                        Profile
                    </h1>

                </div>

            </div>


            {/* =========================
                PROFILE CONTENT
            ========================= */}

            <main className="max-w-5xl mx-auto px-4">


                {/* =========================
                    PROFILE HEADER
                ========================= */}

                <section className="py-8 md:py-10">

                    <div
                        className="
                            flex
                            flex-col
                            sm:flex-row
                            gap-7
                            md:gap-12
                            items-center
                            sm:items-start
                        "
                    >


                        {/* =========================
                            PROFILE IMAGE
                        ========================= */}

                        <div className="shrink-0">

                            <button
                                type="button"
                                onClick={() => {

                                    if (isOwnProfile) {
                                        setShowImageModal(true);
                                    }

                                }}
                                disabled={!isOwnProfile}
                                className={`
                                    relative
                                    w-28
                                    h-28
                                    md:w-36
                                    md:h-36
                                    rounded-full
                                    p-[3px]
                                    bg-gradient-to-tr
                                    from-indigo-500
                                    via-purple-500
                                    to-pink-500
                                    ${
                                        isOwnProfile
                                            ? "cursor-pointer group"
                                            : "cursor-default"
                                    }
                                `}
                            >

                                <div
                                    className="
                                        w-full
                                        h-full
                                        rounded-full
                                        bg-slate-900
                                        border-4
                                        border-slate-950
                                        overflow-hidden
                                        flex
                                        items-center
                                        justify-center
                                    "
                                >

                                    {getProfileImage(
                                        profile.profile_image
                                    ) ? (

                                        <img
                                            src={getProfileImage(
                                                profile.profile_image
                                            )}
                                            alt={profile.name}
                                            className="
                                                w-full
                                                h-full
                                                object-cover
                                            "
                                        />

                                    ) : (

                                        <User
                                            size={50}
                                            className="text-slate-500"
                                        />

                                    )}

                                </div>


                                {/* EDIT OVERLAY */}

                                {isOwnProfile && (

                                    <div
                                        className="
                                            absolute
                                            inset-0
                                            rounded-full
                                            bg-black/60
                                            opacity-0
                                            group-hover:opacity-100
                                            transition
                                            flex
                                            items-center
                                            justify-center
                                        "
                                    >

                                        <span
                                            className="
                                                text-white
                                                text-xs
                                                font-semibold
                                            "
                                        >
                                            Change Photo
                                        </span>

                                    </div>

                                )}

                            </button>

                        </div>


                        {/* =========================
                            PROFILE DETAILS
                        ========================= */}

                        <div className="flex-1 w-full">


                            {/* NAME + BUTTONS */}

                            <div
                                className="
                                    flex
                                    flex-col
                                    md:flex-row
                                    md:items-center
                                    gap-4
                                "
                            >

                                <h2 className="text-2xl font-semibold">
                                    {profile.name}
                                </h2>


                                {/* =========================
                                    OWN PROFILE
                                ========================= */}

                                {isOwnProfile ? (

                                    <button
                                        onClick={() =>
                                            setShowImageModal(true)
                                        }
                                        className="
                                            px-6
                                            py-2.5
                                            rounded-xl
                                            bg-slate-800
                                            hover:bg-slate-700
                                            border
                                            border-slate-700
                                            font-semibold
                                            transition
                                        "
                                    >
                                        Edit Profile
                                    </button>

                                ) : (

                                    /* =========================
                                        OTHER USER PROFILE
                                    ========================= */

                                    <div className="flex gap-2">


                                        {/* FOLLOW / UNFOLLOW */}

                                        <button
                                            onClick={handleFollow}
                                            disabled={followLoading}
                                            className={`
                                                px-6
                                                py-2.5
                                                rounded-xl
                                                font-semibold
                                                transition-all
                                                duration-200

                                                ${
                                                    isFollowing
                                                        ? `
                                                            bg-slate-800
                                                            text-white
                                                            border
                                                            border-slate-700
                                                            hover:bg-red-500/10
                                                            hover:text-red-400
                                                            hover:border-red-500/30
                                                        `
                                                        : `
                                                            bg-indigo-600
                                                            text-white
                                                            hover:bg-indigo-500
                                                        `
                                                }
                                            `}
                                        >

                                            {followLoading
                                                ? "Please wait..."
                                                : isFollowing
                                                    ? "Unfollow"
                                                    : "Follow"
                                            }

                                        </button>


                                        {/* MESSAGE */}

                                        <button
                                            className="
                                                flex-1
                                                md:flex-none
                                                px-6
                                                py-2
                                                rounded-lg
                                                bg-slate-800
                                                hover:bg-slate-700
                                                border
                                                border-slate-700
                                                font-medium
                                                transition
                                            "
                                        >
                                            Message
                                        </button>

                                    </div>

                                )}

                            </div>


                            {/* =========================
                                STATS
                            ========================= */}

                            <div
                                className="
                                    flex
                                    items-center
                                    gap-7
                                    md:gap-10
                                    mt-6
                                "
                            >

                                <div className="text-center sm:text-left">

                                    <p className="font-semibold text-lg">
                                        {posts.length}
                                    </p>

                                    <p className="text-sm text-slate-400">
                                        Posts
                                    </p>

                                </div>


                                <div>

                                    <p className="text-xl font-bold text-white">
                                        {followers}
                                    </p>

                                    <p className="text-sm text-slate-400">
                                        Followers
                                    </p>

                                </div>


                                <div>

                                    <p className="text-xl font-bold text-white">
                                        {following}
                                    </p>

                                    <p className="text-sm text-slate-400">
                                        Following
                                    </p>

                                </div>

                            </div>


                            {/* =========================
                                USER INFO
                            ========================= */}

                            <div className="mt-6 space-y-2">

                                <p className="font-medium">
                                    {profile.name}
                                </p>


                                <div
                                    className="
                                        flex
                                        items-center
                                        gap-2
                                        text-sm
                                        text-slate-400
                                    "
                                >

                                    <Mail size={15} />

                                    <span>
                                        {profile.email}
                                    </span>

                                </div>


                                <div
                                    className="
                                        flex
                                        items-center
                                        gap-2
                                        text-sm
                                        text-slate-400
                                    "
                                >

                                    <Calendar size={15} />

                                    <span>
                                        Joined{" "}
                                        {formatDate(
                                            profile.created_at
                                        )}
                                    </span>

                                </div>

                            </div>

                        </div>

                    </div>

                </section>


                {/* =========================
                    POSTS HEADER
                ========================= */}

                <div className="border-t border-slate-800">

                    <div
                        className="
                            h-14
                            flex
                            items-center
                            justify-center
                            gap-2
                            text-sm
                            font-semibold
                            uppercase
                            tracking-wider
                        "
                    >

                        <div
                            className="
                                h-full
                                flex
                                items-center
                                gap-2
                                border-t-2
                                border-white
                            "
                        >

                            <span className="pt-[2px]">
                                Posts
                            </span>

                        </div>

                    </div>

                </div>


                {/* =========================
                    POSTS
                ========================= */}

                {postsLoading ? (

                    <div className="py-20 flex justify-center">

                        <Loader2
                            size={30}
                            className="
                                animate-spin
                                text-indigo-500
                            "
                        />

                    </div>

                ) : posts.length === 0 ? (

                    <div
                        className="
                            py-20
                            flex
                            flex-col
                            items-center
                            text-center
                        "
                    >

                        <div
                            className="
                                w-16
                                h-16
                                rounded-full
                                border
                                border-slate-700
                                flex
                                items-center
                                justify-center
                                mb-4
                            "
                        >

                            <User
                                size={28}
                                className="text-slate-500"
                            />

                        </div>


                        <h3 className="text-xl font-semibold">
                            No Posts Yet
                        </h3>


                        <p className="text-slate-500 mt-1">
                            This user hasn't posted anything yet.
                        </p>

                    </div>

                ) : (

                    <div
                        className="
                            grid
                            grid-cols-3
                            gap-1
                            md:gap-2
                            pb-10
                        "
                    >

                        {posts.map((post) => (

                            <div
                                key={post.id}
                                className="
                                    relative
                                    aspect-square
                                    bg-slate-900
                                    overflow-hidden
                                    group
                                "
                            >


                                {/* IMAGE */}

                                {post.media_type === "IMAGE" && (

                                    <img
                                        src={getPostMedia(
                                            post.media_url
                                        )}
                                        alt="Post"
                                        className="
                                            w-full
                                            h-full
                                            object-cover
                                            transition
                                            duration-500
                                            group-hover:scale-105
                                        "
                                    />

                                )}


                                {/* VIDEO */}

                                {post.media_type === "video" && (

                                    <>

                                        <video
                                            src={getPostMedia(
                                                post.media_url
                                            )}
                                            className="
                                                w-full
                                                h-full
                                                object-cover
                                            "
                                        />


                                        <div
                                            className="
                                                absolute
                                                top-3
                                                right-3
                                                bg-black/60
                                                rounded-full
                                                p-1.5
                                            "
                                        >

                                            <Play
                                                size={15}
                                                fill="white"
                                            />

                                        </div>

                                    </>

                                )}


                                {/* HOVER */}

                                <div
                                    className="
                                        absolute
                                        inset-0
                                        bg-black/50
                                        opacity-0
                                        group-hover:opacity-100
                                        transition
                                        flex
                                        items-center
                                        justify-center
                                    "
                                >

                                    <div
                                        className="
                                            flex
                                            items-center
                                            gap-5
                                            font-semibold
                                        "
                                    >

                                        <div className="flex items-center gap-2">

                                            <Heart
                                                size={20}
                                                fill="white"
                                            />

                                            <span>
                                                {post.like_count}
                                            </span>

                                        </div>


                                        <div className="flex items-center gap-2">

                                            <MessageCircle
                                                size={20}
                                                fill="white"
                                            />

                                            <span>
                                                {post.comment_count}
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </main>


            {/* =====================================================
                CHANGE PROFILE IMAGE MODAL
            ===================================================== */}

            {showImageModal && (

                <div
                    className="
                        fixed
                        inset-0
                        z-[100]
                        bg-black/70
                        backdrop-blur-sm
                        flex
                        items-center
                        justify-center
                        px-4
                    "
                    onClick={handleCloseImageModal}
                >

                    <div
                        className="
                            w-full
                            max-w-md
                            bg-slate-900
                            border
                            border-slate-800
                            rounded-2xl
                            p-6
                            shadow-2xl
                        "
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >


                        {/* HEADER */}

                        <div className="flex items-center justify-between mb-6">

                            <div>

                                <h3 className="text-xl font-semibold">
                                    Change Profile Photo
                                </h3>

                                <p className="text-sm text-slate-400 mt-1">
                                    Choose a new profile picture
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={handleCloseImageModal}
                                disabled={updateLoading}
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
                                ✕
                            </button>

                        </div>


                        {/* PREVIEW */}

                        <div className="flex justify-center mb-6">

                            <div
                                className="
                                    w-40
                                    h-40
                                    rounded-full
                                    p-[3px]
                                    bg-gradient-to-tr
                                    from-indigo-500
                                    via-purple-500
                                    to-pink-500
                                "
                            >

                                <div
                                    className="
                                        w-full
                                        h-full
                                        rounded-full
                                        overflow-hidden
                                        bg-slate-950
                                        border-4
                                        border-slate-900
                                        flex
                                        items-center
                                        justify-center
                                    "
                                >

                                    {previewImage ? (

                                        <img
                                            src={previewImage}
                                            alt="Preview"
                                            className="
                                                w-full
                                                h-full
                                                object-cover
                                            "
                                        />

                                    ) : getProfileImage(
                                        profile.profile_image
                                    ) ? (

                                        <img
                                            src={getProfileImage(
                                                profile.profile_image
                                            )}
                                            alt={profile.name}
                                            className="
                                                w-full
                                                h-full
                                                object-cover
                                            "
                                        />

                                    ) : (

                                        <User
                                            size={55}
                                            className="text-slate-600"
                                        />

                                    )}

                                </div>

                            </div>

                        </div>


                        {/* CHOOSE IMAGE */}

                        <button
                            type="button"
                            onClick={() =>
                                fileInputRef.current?.click()
                            }
                            disabled={updateLoading}
                            className="
                                w-full
                                py-3
                                rounded-xl
                                border
                                border-slate-700
                                bg-slate-800
                                hover:bg-slate-700
                                text-white
                                font-semibold
                                transition
                            "
                        >

                            {selectedImage
                                ? "Choose Different Photo"
                                : "Choose Photo"
                            }

                        </button>


                        {/* FILE NAME */}

                        {selectedImage && (

                            <p
                                className="
                                    text-center
                                    text-xs
                                    text-slate-400
                                    mt-3
                                    truncate
                                "
                            >
                                {selectedImage.name}
                            </p>

                        )}


                        {/* ACTIONS */}

                        <div className="flex gap-3 mt-6">

                            <button
                                type="button"
                                onClick={handleCloseImageModal}
                                disabled={updateLoading}
                                className="
                                    flex-1
                                    py-3
                                    rounded-xl
                                    bg-slate-800
                                    hover:bg-slate-700
                                    border
                                    border-slate-700
                                    font-semibold
                                    transition
                                "
                            >
                                Cancel
                            </button>


                            <button
                                type="button"
                                onClick={handleUpdateProfileImage}
                                disabled={
                                    !selectedImage ||
                                    updateLoading
                                }
                                className="
                                    flex-1
                                    py-3
                                    rounded-xl
                                    bg-indigo-600
                                    hover:bg-indigo-500
                                    disabled:opacity-50
                                    disabled:cursor-not-allowed
                                    font-semibold
                                    transition
                                "
                            >

                                {updateLoading
                                    ? "Uploading..."
                                    : "Save Photo"
                                }

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

};


export default Profile;