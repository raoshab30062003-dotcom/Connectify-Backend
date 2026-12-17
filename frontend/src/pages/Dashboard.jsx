import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import TopNavbar from "../components/dashboard/TopNavbar";
import Stories from "../components/dashboard/Stories";
import CreatePost from "../components/dashboard/CreatePost";
import PostCard from "../components/dashboard/PostCard";
import RightSidebar from "../components/dashboard/RightSidebar";
import MobileBottomNav from "../components/dashboard/MobileBottomNav";
import FriendRequests from "../components/dashboard/FriendRequests";

import {
    getProfile,
    createPost,
    getSuggestions,
    getFeedPosts,
    getStories,
    deletePost,
    likePost,
    unlikePost,
} from "../services/api";

import { useAuth } from "../Context/AuthContext";
import formatPostTime from "../utils/formatPostTime";

const BASE_URL = "http://localhost:3000";

function Dashboard() {
    const navigate = useNavigate();

    const { user, logout } = useAuth();

    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [stories, setStories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedFile, setSelectedFile] = useState(null);
    const [caption, setCaption] = useState("");
    const [posting, setPosting] = useState(false);
    const [postMessage, setPostMessage] = useState("");

    // =====================================================
    // HANDLE LIKE
    // =====================================================

    const handleLike = async (postId) => {
        try {
            const post = posts.find(
                (post) => post.id === postId
            );

            if (!post) return;

            if (post.liked) {
                await unlikePost(postId);

                setPosts((prevPosts) =>
                    prevPosts.map((post) =>
                        post.id === postId
                            ? {
                                  ...post,
                                  liked: false,
                                  likes: post.likes - 1,
                              }
                            : post
                    )
                );
            } else {
                await likePost(postId);

                setPosts((prevPosts) =>
                    prevPosts.map((post) =>
                        post.id === postId
                            ? {
                                  ...post,
                                  liked: true,
                                  likes: post.likes + 1,
                              }
                            : post
                    )
                );
            }
        } catch (error) {
            console.error(
                "Like error:",
                error
            );

            alert(
                error.response?.data?.message ||
                    "Something went wrong"
            );
        }
    };

    // =====================================================
    // HANDLE DELETE
    // =====================================================

    const handleDelete = async (postId) => {
        try {
            const confirmed = window.confirm(
                "Are you sure you want to delete this post?"
            );

            if (!confirmed) return;

            await deletePost(postId);

            setPosts((prevPosts) =>
                prevPosts.filter(
                    (post) => post.id !== postId
                )
            );
        } catch (error) {
            console.error(
                "Delete post error:",
                error
            );

            alert(
                error.response?.data?.message ||
                    "Failed to delete post"
            );
        }
    };

    // =====================================================
    // FORMAT POSTS
    // =====================================================

    const formatPosts = (backendPosts) => {
        return backendPosts.map((post) => ({
            id: post.id,

            name: post.name,

            username:
                post.name
                    ?.toLowerCase()
                    .replace(/\s+/g, "_") ||
                "user",

            avatar: post.profile_image
                ? `${BASE_URL}${post.profile_image}`
                : `https://i.pravatar.cc/150?u=${post.user_id}`,

            media: post.media_url
                ? `${BASE_URL}${post.media_url}`
                : "",

            mediaType: post.media_type,

            likes:
                Number(post.like_count) || 0,

            liked:
                Boolean(post.is_liked),

            caption:
                post.caption || "",

            comments:
                Number(post.comment_count) || 0,

            time:
                formatPostTime(
                    post.created_at
                ),
        }));
    };

    // =====================================================
    // FETCH DASHBOARD DATA
    // =====================================================

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                profileResponse,
                feedResponse,
                suggestionsResponse,
                storiesResponse,
            ] = await Promise.all([
                getProfile(),
                getFeedPosts(),
                getSuggestions(),
                getStories(),
            ]);

            // -----------------------------
            // PROFILE
            // -----------------------------

            const profileData =
                profileResponse.data.data ||
                profileResponse.data;

            // -----------------------------
            // POSTS
            // -----------------------------

            const backendPosts =
                feedResponse.data.posts || [];

            // -----------------------------
            // SUGGESTIONS
            // -----------------------------

            const suggestionUsers =
                suggestionsResponse.data.data ||
                [];

            // -----------------------------
            // STORIES
            // -----------------------------

            const storyData =
                storiesResponse.data.data ||
                [];

            setProfile(profileData);

            setPosts(
                formatPosts(
                    backendPosts
                )
            );

            setSuggestions(
                suggestionUsers
            );

            setStories(
                storyData
            );

            console.log(
                "STORIES RESPONSE:",
                storiesResponse.data.data
            );
        } catch (error) {
            console.error(
                "Dashboard Error:",
                error
            );

            setError(
                error?.response?.data?.message ||
                    "Failed to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // CREATE POST
    // =====================================================

    const handleFileChange = (event) => {
        const file =
            event.target.files?.[0];

        if (!file) return;

        setSelectedFile(file);
        setPostMessage("");
    };

    const handleCreatePost = async () => {
        if (!selectedFile) {
            setPostMessage(
                "Please select an image or video"
            );

            return;
        }

        try {
            setPosting(true);
            setPostMessage("");

            const response =
                await createPost(
                    selectedFile,
                    caption
                );

            console.log(
                "CREATE POST RESPONSE:",
                response.data
            );

            const feedResponse =
                await getFeedPosts();

            const backendPosts =
                feedResponse.data.posts ||
                [];

            setPosts(
                formatPosts(
                    backendPosts
                )
            );

            setSelectedFile(null);
            setCaption("");

            setPostMessage(
                "Post created successfully!"
            );
        } catch (error) {
            console.error(
                "Create Post Error:",
                error
            );

            setPostMessage(
                error?.response?.data?.message ||
                    "Failed to create post"
            );
        } finally {
            setPosting(false);
        }
    };

    // =====================================================
    // REMOVE SELECTED FILE
    // =====================================================

    const removeSelectedFile = () => {
        setSelectedFile(null);
    };

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // =====================================================
    // REFRESH STORIES
    // =====================================================

    const refreshStories = async () => {
        try {
            const response =
                await getStories();

            const storyData =
                response.data.data ||
                [];

            setStories(storyData);

            console.log(
                "STORIES REFRESHED:",
                storyData
            );
        } catch (error) {
            console.error(
                "REFRESH STORIES ERROR:",
                error.response?.data ||
                    error.message
            );
        }
    };

    // =====================================================
    // INITIAL DASHBOARD LOAD
    // =====================================================

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div
                className="
                    min-h-screen
                    bg-slate-950
                    text-white
                    flex
                    items-center
                    justify-center
                    px-4
                "
            >
                <div className="text-center">

                    <div
                        className="
                            w-10
                            h-10
                            mx-auto
                            mb-4
                            rounded-full
                            border-4
                            border-slate-800
                            border-t-indigo-500
                            animate-spin
                        "
                    />

                    <p className="text-slate-400 text-sm">
                        Loading your dashboard...
                    </p>

                </div>
            </div>
        );
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error) {
        return (
            <div
                className="
                    min-h-screen
                    bg-slate-950
                    text-white
                    flex
                    items-center
                    justify-center
                    px-4
                "
            >
                <div
                    className="
                        w-full
                        max-w-md
                        bg-slate-900
                        border
                        border-slate-800
                        rounded-3xl
                        p-8
                        text-center
                        shadow-2xl
                    "
                >
                    <p className="text-red-400 mb-4">
                        {error}
                    </p>

                    <button
                        onClick={
                            fetchDashboardData
                        }
                        className="
                            px-5
                            py-2.5
                            rounded-xl
                            bg-indigo-600
                            hover:bg-indigo-500
                            text-white
                            text-sm
                            font-medium
                            transition
                        "
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    // =====================================================
    // UI
    // =====================================================

    return (
        <div
            className="
                min-h-screen
                bg-slate-950
                text-white
                overflow-x-hidden
            "
        >

            {/* =========================================
                BACKGROUND DECORATION
            ========================================= */}

            <div
                className="
                    fixed
                    inset-0
                    pointer-events-none
                    overflow-hidden
                "
            >
                <div
                    className="
                        absolute
                        -top-48
                        left-1/3
                        w-[500px]
                        h-[500px]
                        bg-indigo-600/5
                        rounded-full
                        blur-3xl
                    "
                />

                <div
                    className="
                        absolute
                        top-1/2
                        -right-48
                        w-[500px]
                        h-[500px]
                        bg-purple-600/5
                        rounded-full
                        blur-3xl
                    "
                />
            </div>

            {/* =========================================
                SIDEBAR
            ========================================= */}

            <Sidebar
                onLogout={handleLogout}
            />

            {/* =========================================
                TOP NAVBAR
            ========================================= */}

            <TopNavbar
                profile={profile}
            />

            {/* =========================================
                MAIN
            ========================================= */}

            <main
                className="
                    relative
                    lg:pl-64
                    pt-16
                    pb-20
                    lg:pb-8
                "
            >

                <div
                    className="
                        max-w-7xl
                        mx-auto
                        px-3
                        sm:px-5
                        lg:px-6
                        py-5
                        lg:py-7
                    "
                >

                    {/* =====================================
                        THREE COLUMN DASHBOARD
                    ===================================== */}

                    <div
                        className="
                            grid
                            grid-cols-1
                            xl:grid-cols-[minmax(0,1fr)_310px]
                            gap-6
                            items-start
                        "
                    >

                        {/* =================================
                            MAIN FEED
                        ================================= */}

                        <div
                            className="
                                w-full
                                max-w-2xl
                                mx-auto
                                xl:mx-0
                            "
                        >

                            {/* =================================
                                STORIES
                            ================================= */}

                            <section
                                className="
                                    mb-5
                                    rounded-2xl
                                    overflow-hidden
                                "
                            >
                                <Stories
                                    stories={stories}
                                    onStoryPosted={
                                        refreshStories
                                    }
                                />
                            </section>

                            {/* =================================
                                FRIEND REQUESTS
                                
                                IMPORTANT:
                                Kept available exactly
                                as before.
                            ================================= */}

                            <section className="mb-5">
                                {/* <FriendRequests /> */}
                            </section>

                            {/* =================================
                                CREATE POST
                            ================================= */}

                            <section
                                className="
                                    mb-6
                                    rounded-2xl
                                "
                            >
                                <CreatePost
                                    selectedFile={
                                        selectedFile
                                    }

                                    caption={
                                        caption
                                    }

                                    posting={
                                        posting
                                    }

                                    postMessage={
                                        postMessage
                                    }

                                    onFileChange={
                                        handleFileChange
                                    }

                                    onCaptionChange={
                                        setCaption
                                    }

                                    onCreatePost={
                                        handleCreatePost
                                    }

                                    onRemoveFile={
                                        removeSelectedFile
                                    }
                                />
                            </section>

                            {/* =================================
                                FEED TITLE
                            ================================= */}

                            {posts.length > 0 && (
                                <div
                                    className="
                                        flex
                                        items-center
                                        justify-between
                                        mb-4
                                        px-1
                                    "
                                >
                                    <div>
                                        <h2
                                            className="
                                                text-lg
                                                font-semibold
                                                text-white
                                            "
                                        >
                                            Your Feed
                                        </h2>

                                        <p
                                            className="
                                                text-xs
                                                text-slate-500
                                                mt-1
                                            "
                                        >
                                            Latest posts from
                                            your connections
                                        </p>
                                    </div>

                                    <div
                                        className="
                                            hidden
                                            sm:flex
                                            items-center
                                            px-3
                                            py-1.5
                                            rounded-lg
                                            bg-slate-900
                                            border
                                            border-slate-800
                                            text-xs
                                            text-slate-500
                                        "
                                    >
                                        {posts.length}{" "}
                                        {posts.length === 1
                                            ? "post"
                                            : "posts"}
                                    </div>
                                </div>
                            )}

                            {/* =================================
                                POSTS
                            ================================= */}

                            {posts.length === 0 ? (
                                <div
                                    className="
                                        bg-slate-900
                                        border
                                        border-slate-800
                                        rounded-2xl
                                        p-10
                                        text-center
                                        shadow-lg
                                    "
                                >
                                    <p
                                        className="
                                            text-slate-500
                                            text-sm
                                        "
                                    >
                                        No posts yet.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-5">

                                    {posts.map(
                                        (post) => (
                                            <div
                                                key={
                                                    post.id
                                                }
                                                className="
                                                    rounded-2xl
                                                    overflow-hidden
                                                "
                                            >
                                                <PostCard
                                                    post={
                                                        post
                                                    }

                                                    onLike={
                                                        handleLike
                                                    }

                                                    onDelete={
                                                        handleDelete
                                                    }
                                                />
                                            </div>
                                        )
                                    )}

                                </div>
                            )}

                        </div>

                        {/* =================================
                            RIGHT SIDEBAR
                        ================================= */}

                        <aside
                            className="
                                hidden
                                xl:block
                                sticky
                                top-24
                                w-full
                            "
                        >
                            <RightSidebar
                                profile={
                                    profile
                                }

                                suggestions={
                                    suggestions
                                }
                            />
                        </aside>

                    </div>

                </div>

            </main>

            {/* =========================================
                MOBILE BOTTOM NAV
            ========================================= */}

            <MobileBottomNav />

        </div>
    );
}

export default Dashboard;