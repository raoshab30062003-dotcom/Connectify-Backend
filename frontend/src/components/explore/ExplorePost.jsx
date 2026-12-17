import { useEffect, useRef, useState } from "react";

import {
    useLocation,
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    Heart,
    MessageCircle,
    X,
    Send,
    Trash2,
} from "lucide-react";

import {
    likePost,
    unlikePost,
    getComments,
    createComment,
    deleteComment,
    getProfile,
} from "../../services/api";

const BASE_URL = "http://localhost:3000";

function ExplorePost() {

    const location = useLocation();
    const navigate = useNavigate();
    const { postId } = useParams();

    const posts = location.state?.posts || [];

    const viewerRef = useRef(null);
    const videoRefs = useRef([]);


    // =====================================================
    // LIKE STATE
    // =====================================================

    const [likedPosts, setLikedPosts] = useState({});
    const [likeCounts, setLikeCounts] = useState({});
    const [likeLoading, setLikeLoading] = useState(null);


    // =====================================================
    // COMMENT STATE
    // =====================================================

    const [showComments, setShowComments] = useState(false);

    const [selectedPostId, setSelectedPostId] =
        useState(null);

    const [comments, setComments] =
        useState([]);

    const [commentText, setCommentText] =
        useState("");

    const [commentsLoading, setCommentsLoading] =
        useState(false);

    const [commentSubmitting, setCommentSubmitting] =
        useState(false);

    const [commentCounts, setCommentCounts] =
        useState({});

    const [currentUser, setCurrentUser] =
        useState(null);

    const [replyingTo, setReplyingTo] =
        useState(null);

    const [commentDeleting, setCommentDeleting] =
        useState(null);


    // =====================================================
    // IMAGE / VIDEO URL
    // =====================================================

    const getImageUrl = (mediaUrl) => {

        if (!mediaUrl) {
            return "";
        }

        if (mediaUrl.startsWith("http")) {
            return mediaUrl;
        }

        return `${BASE_URL}${mediaUrl}`;
    };


    // =====================================================
    // FETCH CURRENT USER
    // =====================================================

   useEffect(() => {
    if (!posts.length) {
        return;
    }

    const liked = {};

    posts.forEach((post) => {
        // adjust the field name to whatever your API actually returns
        liked[post.id] = Boolean(
            post.is_liked ?? post.liked ?? post.user_has_liked ?? false
        );
    });

    setLikedPosts(liked);

}, [posts]);


    // =====================================================
    // INITIALIZE LIKE COUNTS
    // =====================================================

    useEffect(() => {

        if (!posts.length) {
            return;
        }

        const counts = {};

        posts.forEach((post) => {

            counts[post.id] =
                Number(post.like_count) || 0;

        });

        setLikeCounts(counts);

    }, [posts]);


    // =====================================================
    // INITIALIZE COMMENT COUNTS
    // =====================================================

    useEffect(() => {

        if (!posts.length) {
            return;
        }

        const counts = {};

        posts.forEach((post) => {

            counts[post.id] =
                Number(post.comment_count) || 0;

        });

        setCommentCounts(counts);

    }, [posts]);


    // =====================================================
    // OPEN EXACTLY ON CLICKED POST
    // =====================================================

    useEffect(() => {

        if (!posts.length || !postId) {
            return;
        }

        const postIndex =
            posts.findIndex(
                (post) =>
                    Number(post.id) ===
                    Number(postId)
            );

        if (postIndex === -1) {
            return;
        }

        const timer = setTimeout(() => {

            const postElement =
                document.getElementById(
                    `post-${postId}`
                );

            if (postElement) {

                postElement.scrollIntoView({
                    behavior: "instant",
                    block: "start",
                });

            }

        }, 100);

        return () =>
            clearTimeout(timer);

    }, [posts, postId]);


    // =====================================================
    // VIDEO AUTOPLAY / PAUSE
    // =====================================================

    useEffect(() => {

        if (!posts.length) {
            return;
        }

        const observer =
            new IntersectionObserver(
                (entries) => {

                    entries.forEach((entry) => {

                        const video =
                            entry.target;

                        if (entry.isIntersecting) {

                            videoRefs.current.forEach(
                                (otherVideo) => {

                                    if (
                                        otherVideo &&
                                        otherVideo !== video
                                    ) {

                                        otherVideo.pause();

                                    }

                                }
                            );

                            video
                                .play()
                                .catch(() => {
                                    // Browser may block autoplay
                                });

                        } else {

                            video.pause();

                        }

                    });

                },
                {
                    threshold: 0.7,
                }
            );


        videoRefs.current.forEach(
            (video) => {

                if (video) {
                    observer.observe(video);
                }

            }
        );


        return () => {
            observer.disconnect();
        };

    }, [posts]);


    // =====================================================
    // LIKE / UNLIKE
    // =====================================================

  const handleLike = async (postId) => {
    if (likeLoading === postId) {
        return;
    }

    try {
        setLikeLoading(postId);

        const isLiked = likedPosts[postId];

        if (isLiked) {
            await unlikePost(postId);
            setLikedPosts((prev) => ({ ...prev, [postId]: false }));
            setLikeCounts((prev) => ({
                ...prev,
                [postId]: Math.max(0, (prev[postId] || 0) - 1),
            }));
        } else {
            await likePost(postId);
            setLikedPosts((prev) => ({ ...prev, [postId]: true }));
            setLikeCounts((prev) => ({
                ...prev,
                [postId]: (prev[postId] || 0) + 1,
            }));
        }
    } catch (error) {
        console.error("Like Error:", error);

        // If the backend says "already liked" / "not liked", resync
        // instead of silently doing nothing:
        const message = error?.response?.data?.message;

        if (message?.toLowerCase().includes("already liked")) {
            setLikedPosts((prev) => ({ ...prev, [postId]: true }));
        } else if (message?.toLowerCase().includes("not liked") || message?.toLowerCase().includes("not found")) {
            setLikedPosts((prev) => ({ ...prev, [postId]: false }));
        } else {
            alert(message || "Failed to update like");
        }
    } finally {
        setLikeLoading(null);
    }
};


    // =====================================================
    // OPEN COMMENTS
    // =====================================================

    const handleOpenComments = async (postId) => {

        try {

            setSelectedPostId(postId);

            setShowComments(true);

            setCommentsLoading(true);

            setCommentText("");

            setReplyingTo(null);


            const response =
                await getComments(postId);


            console.log(
                "COMMENTS RESPONSE:",
                response.data
            );


            setComments(
                response.data.comments ||
                response.data.data ||
                []
            );

        } catch (error) {

            console.error(
                "Get Comments Error:",
                error
            );

            setComments([]);

        } finally {

            setCommentsLoading(false);

        }

    };


    // =====================================================
    // CLOSE COMMENTS
    // =====================================================

    const handleCloseComments = () => {

        setShowComments(false);

        setSelectedPostId(null);

        setComments([]);

        setCommentText("");

        setReplyingTo(null);

    };


    // =====================================================
    // REPLY COMMENT
    // =====================================================

    const handleReply = (comment) => {

        setReplyingTo(comment);

        setCommentText("");

    };


    // =====================================================
    // DELETE COMMENT
    // =====================================================

    const handleDeleteComment = async (
        commentId
    ) => {

        if (commentDeleting) {
            return;
        }

        try {

            setCommentDeleting(commentId);

            await deleteComment(
                commentId
            );


            // Remove deleted comment
            // and its direct replies

            setComments(
                (prevComments) =>
                    prevComments.filter(
                        (comment) =>
                            Number(comment.id) !==
                                Number(commentId) &&
                            Number(
                                comment.parent_comment_id
                            ) !==
                                Number(commentId)
                    )
            );


            // Update comment count

            setCommentCounts((prev) => ({
                ...prev,

                [selectedPostId]:
                    Math.max(
                        0,
                        (prev[selectedPostId] || 0) - 1
                    ),
            }));


        } catch (error) {

            console.error(
                "Delete Comment Error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Failed to delete comment"
            );

        } finally {

            setCommentDeleting(null);

        }

    };


    // =====================================================
    // CREATE COMMENT / REPLY
    // =====================================================

    const handleCreateComment = async () => {

        if (
            !commentText.trim() ||
            !selectedPostId ||
            commentSubmitting
        ) {
            return;
        }

        try {

            setCommentSubmitting(true);


            const response =
                await createComment(
                    selectedPostId,
                    commentText.trim(),
                    replyingTo
                        ? replyingTo.id
                        : null
                );


            console.log(
                "CREATE COMMENT RESPONSE:",
                response.data
            );


            setCommentText("");

            setReplyingTo(null);


            // Fetch latest comments

            const commentsResponse =
                await getComments(
                    selectedPostId
                );


            const updatedComments =
                commentsResponse.data.comments ||
                commentsResponse.data.data ||
                [];


            setComments(
                updatedComments
            );


            // Update count

            setCommentCounts((prev) => ({
                ...prev,

                [selectedPostId]:
                    updatedComments.length,
            }));


        } catch (error) {

            console.error(
                "Create Comment Error:",
                error
            );

        } finally {

            setCommentSubmitting(false);

        }

    };


    // =====================================================
    // ENTER KEY FOR COMMENT
    // =====================================================

    const handleCommentKeyDown = (event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            handleCreateComment();

        }

    };


    // =====================================================
    // PARENT COMMENTS
    // =====================================================

    const parentComments =
        comments.filter(
            (comment) =>
                comment.parent_comment_id === null
        );


    // =====================================================
    // GET REPLIES
    // =====================================================

    const getReplies = (commentId) => {

        return comments.filter(
            (comment) =>
                Number(
                    comment.parent_comment_id
                ) === Number(commentId)
        );

    };


    // =====================================================
    // POSTS NOT FOUND
    // =====================================================

    if (!posts.length) {

        return (

            <div className="
                min-h-screen
                bg-black
                flex
                items-center
                justify-center
            ">

                <div className="text-center">

                    <p className="
                        text-white
                        text-lg
                        mb-4
                    ">
                        Posts not found
                    </p>


                    <button
                        onClick={() =>
                            navigate("/search")
                        }
                        className="
                            px-5
                            py-2
                            rounded-lg
                            bg-indigo-600
                            hover:bg-indigo-500
                            text-white
                            transition
                        "
                    >
                        Back to Explore
                    </button>

                </div>

            </div>

        );

    }


    // =====================================================
    // MAIN UI
    // =====================================================

    return (

        <div
            ref={viewerRef}
            className="
                fixed
                inset-0
                bg-black
                text-white
                overflow-y-auto
                snap-y
                snap-mandatory
                scroll-smooth
            "
        >


            {/* =================================================
                BACK BUTTON
            ================================================= */}

            <button
                onClick={() =>
                    navigate("/search")
                }
                className="
                    fixed
                    top-5
                    left-5
                    z-50
                    w-11
                    h-11
                    rounded-full
                    bg-black/60
                    backdrop-blur-md
                    border
                    border-white/10
                    flex
                    items-center
                    justify-center
                    hover:bg-white/10
                    transition
                "
            >
                <ArrowLeft size={22} />
            </button>


            {/* =================================================
                POSTS
            ================================================= */}

            {posts.map((post, index) => (

                <section
                    key={post.id}
                    id={`post-${post.id}`}
                    className="
                        min-h-screen
                        w-full
                        snap-start
                        flex
                        items-center
                        justify-center
                        relative
                        px-4
                        py-10
                    "
                >


                    {/* =================================================
                        MEDIA
                    ================================================= */}

                    <div
                        className="
                            relative
                            flex
                            items-center
                            justify-center
                        "
                    >

                        {post.media_type === "VIDEO" ? (

                            <video
                                ref={(element) => {

                                    videoRefs.current[index] =
                                        element;

                                }}
                                src={getImageUrl(
                                    post.media_url
                                )}
                                loop
                                playsInline
                                controls
                                preload="metadata"
                                className="
                                    max-w-[70vw]
                                    max-h-[80vh]
                                    w-auto
                                    h-auto
                                    object-contain
                                    rounded-2xl
                                    shadow-2xl
                                "
                            />

                        ) : (

                            <img
                                src={getImageUrl(
                                    post.media_url
                                )}
                                alt={
                                    post.caption ||
                                    "Post"
                                }
                                className="
                                    max-w-[70vw]
                                    max-h-[80vh]
                                    w-auto
                                    h-auto
                                    object-contain
                                    rounded-2xl
                                    shadow-2xl
                                "
                            />

                        )}

                    </div>


                    {/* =================================================
                        RIGHT ACTIONS
                    ================================================= */}

                    <div
                        className="
                            absolute
                            right-[8vw]
                            bottom-28
                            flex
                            flex-col
                            items-center
                            gap-6
                        "
                    >


                        {/* LIKE */}

                        <button
                            onClick={() =>
                                handleLike(
                                    post.id
                                )
                            }
                            disabled={
                                likeLoading ===
                                post.id
                            }
                            className="
                                flex
                                flex-col
                                items-center
                                gap-1
                                text-white
                                transition
                                hover:scale-110
                                disabled:opacity-50
                            "
                        >

                            <Heart
                                size={28}
                                className={
                                    likedPosts[
                                        post.id
                                    ]
                                        ? "fill-red-500 text-red-500"
                                        : "text-white"
                                }
                            />

                            <span className="text-xs">
                                {
                                    likeCounts[
                                        post.id
                                    ] || 0
                                }
                            </span>

                        </button>


                        {/* COMMENTS */}

                        <button
                            onClick={() =>
                                handleOpenComments(
                                    post.id
                                )
                            }
                            className="
                                flex
                                flex-col
                                items-center
                                gap-1
                                text-white
                                transition
                                hover:scale-110
                            "
                        >

                            <MessageCircle
                                size={28}
                            />

                            <span className="text-xs">
                                {
                                    commentCounts[
                                        post.id
                                    ] || 0
                                }
                            </span>

                        </button>

                    </div>


                    {/* =================================================
                        POST INFORMATION
                    ================================================= */}

                    <div
                        className="
                            absolute
                            left-[15vw]
                            bottom-12
                            max-w-[50vw]
                        "
                    >


                        {/* USER */}

                        <div
                            onClick={() =>
                                navigate(
                                    `/profile/${post.user_id}`
                                )
                            }
                            className="
                                flex
                                items-center
                                gap-3
                                cursor-pointer
                                mb-3
                            "
                        >

                            {post.profile_image ? (

                                <img
                                    src={getImageUrl(
                                        post.profile_image
                                    )}
                                    alt={post.name}
                                    className="
                                        w-10
                                        h-10
                                        rounded-full
                                        object-cover
                                        border
                                        border-white/20
                                    "
                                />

                            ) : (

                                <div
                                    className="
                                        w-10
                                        h-10
                                        rounded-full
                                        bg-indigo-600
                                        flex
                                        items-center
                                        justify-center
                                        text-white
                                        font-semibold
                                    "
                                >
                                    {post.name
                                        ?.charAt(0)
                                        ?.toUpperCase()}
                                </div>

                            )}


                            <span
                                className="
                                    text-sm
                                    font-semibold
                                    hover:underline
                                "
                            >
                                {post.name}
                            </span>

                        </div>


                        {/* CAPTION */}

                        {post.caption && (

                            <p
                                className="
                                    text-sm
                                    text-slate-200
                                    leading-relaxed
                                "
                            >
                                {post.caption}
                            </p>

                        )}

                    </div>

                </section>

            ))}


            {/* =====================================================
                COMMENTS PANEL
            ===================================================== */}

            {showComments && (

                <div
                    className="
                        fixed
                        inset-0
                        z-[100]
                        bg-black/50
                        backdrop-blur-sm
                        flex
                        justify-end
                    "
                    onClick={
                        handleCloseComments
                    }
                >

                    <div
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                        className="
                            w-full
                            sm:w-[420px]
                            h-full
                            bg-slate-950
                            border-l
                            border-slate-800
                            flex
                            flex-col
                            shadow-2xl
                        "
                    >


                        {/* =================================================
                            COMMENTS HEADER
                        ================================================= */}

                        <div
                            className="
                                h-16
                                shrink-0
                                px-5
                                border-b
                                border-slate-800
                                flex
                                items-center
                                justify-between
                            "
                        >

                            <h2
                                className="
                                    text-white
                                    font-semibold
                                    text-lg
                                "
                            >
                                Comments
                            </h2>


                            <button
                                onClick={
                                    handleCloseComments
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


                        {/* =================================================
                            COMMENTS LIST
                        ================================================= */}

                        <div
                            className="
                                flex-1
                                overflow-y-auto
                                px-5
                                py-5
                                space-y-5
                            "
                        >

                            {commentsLoading ? (

                                <div
                                    className="
                                        flex
                                        justify-center
                                        py-10
                                    "
                                >

                                    <div
                                        className="
                                            w-6
                                            h-6
                                            border-2
                                            border-slate-600
                                            border-t-indigo-500
                                            rounded-full
                                            animate-spin
                                        "
                                    />

                                </div>

                            ) : comments.length === 0 ? (

                                <div
                                    className="
                                        h-full
                                        flex
                                        flex-col
                                        items-center
                                        justify-center
                                        text-center
                                    "
                                >

                                    <MessageCircle
                                        size={42}
                                        className="
                                            text-slate-700
                                            mb-3
                                        "
                                    />

                                    <p
                                        className="
                                            text-slate-400
                                            text-sm
                                        "
                                    >
                                        No comments yet
                                    </p>

                                    <p
                                        className="
                                            text-slate-600
                                            text-xs
                                            mt-1
                                        "
                                    >
                                        Be the first to comment
                                    </p>

                                </div>

                            ) : (

                                parentComments.map(
                                    (comment) => {

                                        const replies =
                                            getReplies(
                                                comment.id
                                            );

                                        const isCommentOwner =
                                            Number(
                                                comment.user_id
                                            ) ===
                                            Number(
                                                currentUser?.id
                                            );


                                        return (

                                            <div
                                                key={
                                                    comment.id
                                                }
                                                className="
                                                    space-y-3
                                                "
                                            >


                                                {/* =========================
                                                    MAIN COMMENT
                                                ========================= */}

                                                <div
                                                    className="
                                                        flex
                                                        gap-3
                                                    "
                                                >

                                                    {/* PROFILE IMAGE */}

                                                    {comment.profile_image ? (

                                                        <img
                                                            src={getImageUrl(
                                                                comment.profile_image
                                                            )}
                                                            alt={
                                                                comment.name
                                                            }
                                                            className="
                                                                w-9
                                                                h-9
                                                                rounded-full
                                                                object-cover
                                                                shrink-0
                                                            "
                                                        />

                                                    ) : (

                                                        <div
                                                            className="
                                                                w-9
                                                                h-9
                                                                rounded-full
                                                                bg-indigo-600
                                                                flex
                                                                items-center
                                                                justify-center
                                                                text-white
                                                                text-sm
                                                                font-semibold
                                                                shrink-0
                                                            "
                                                        >
                                                            {comment.name
                                                                ?.charAt(
                                                                    0
                                                                )
                                                                ?.toUpperCase()}
                                                        </div>

                                                    )}


                                                    {/* COMMENT CONTENT */}

                                                    <div
                                                        className="
                                                            min-w-0
                                                            flex-1
                                                        "
                                                    >

                                                        <p
                                                            className="
                                                                text-sm
                                                                text-white
                                                                font-medium
                                                            "
                                                        >
                                                            {comment.name}
                                                        </p>


                                                        <p
                                                            className="
                                                                text-sm
                                                                text-slate-400
                                                                mt-0.5
                                                                break-words
                                                            "
                                                        >
                                                            {comment.comment}
                                                        </p>


                                                        {/* ACTIONS */}

                                                        <div
                                                            className="
                                                                flex
                                                                items-center
                                                                gap-4
                                                                mt-2
                                                            "
                                                        >

                                                            <button
                                                                onClick={() =>
                                                                    handleReply(
                                                                        comment
                                                                    )
                                                                }
                                                                className="
                                                                    text-xs
                                                                    font-medium
                                                                    text-slate-400
                                                                    hover:text-white
                                                                    transition
                                                                "
                                                            >
                                                                Reply
                                                            </button>


                                                            {isCommentOwner && (

                                                                <button
                                                                    onClick={() =>
                                                                        handleDeleteComment(
                                                                            comment.id
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        commentDeleting ===
                                                                        comment.id
                                                                    }
                                                                    className="
                                                                        flex
                                                                        items-center
                                                                        gap-1
                                                                        text-xs
                                                                        font-medium
                                                                        text-red-400
                                                                        hover:text-red-300
                                                                        transition
                                                                        disabled:opacity-50
                                                                    "
                                                                >

                                                                    <Trash2
                                                                        size={13}
                                                                    />

                                                                    {commentDeleting ===
                                                                    comment.id
                                                                        ? "Deleting..."
                                                                        : "Delete"}

                                                                </button>

                                                            )}

                                                        </div>

                                                    </div>

                                                </div>


                                                {/* =================================================
                                                    REPLIES
                                                ================================================= */}

                                                {replies.length > 0 && (

                                                    <div
                                                        className="
                                                            ml-12
                                                            space-y-3
                                                        "
                                                    >

                                                        {replies.map(
                                                            (reply) => {

                                                                const isReplyOwner =
                                                                    Number(
                                                                        reply.user_id
                                                                    ) ===
                                                                    Number(
                                                                        currentUser?.id
                                                                    );


                                                                return (

                                                                    <div
                                                                        key={
                                                                            reply.id
                                                                        }
                                                                        className="
                                                                            flex
                                                                            gap-3
                                                                        "
                                                                    >


                                                                        {/* REPLY PROFILE */}

                                                                        {reply.profile_image ? (

                                                                            <img
                                                                                src={getImageUrl(
                                                                                    reply.profile_image
                                                                                )}
                                                                                alt={
                                                                                    reply.name
                                                                                }
                                                                                className="
                                                                                    w-8
                                                                                    h-8
                                                                                    rounded-full
                                                                                    object-cover
                                                                                    shrink-0
                                                                                "
                                                                            />

                                                                        ) : (

                                                                            <div
                                                                                className="
                                                                                    w-8
                                                                                    h-8
                                                                                    rounded-full
                                                                                    bg-indigo-600
                                                                                    flex
                                                                                    items-center
                                                                                    justify-center
                                                                                    text-white
                                                                                    text-xs
                                                                                    font-semibold
                                                                                    shrink-0
                                                                                "
                                                                            >
                                                                                {reply.name
                                                                                    ?.charAt(
                                                                                        0
                                                                                    )
                                                                                    ?.toUpperCase()}
                                                                            </div>

                                                                        )}


                                                                        {/* REPLY CONTENT */}

                                                                        <div
                                                                            className="
                                                                                flex-1
                                                                                min-w-0
                                                                            "
                                                                        >

                                                                            <p
                                                                                className="
                                                                                    text-sm
                                                                                    text-white
                                                                                    font-medium
                                                                                "
                                                                            >
                                                                                {reply.name}
                                                                            </p>


                                                                            <p
                                                                                className="
                                                                                    text-sm
                                                                                    text-slate-400
                                                                                    mt-0.5
                                                                                    break-words
                                                                                "
                                                                            >
                                                                                {reply.comment}
                                                                            </p>


                                                                            {/* REPLY ACTIONS */}

                                                                            <div
                                                                                className="
                                                                                    flex
                                                                                    items-center
                                                                                    gap-4
                                                                                    mt-2
                                                                                "
                                                                            >

                                                                                <button
                                                                                    onClick={() =>
                                                                                        handleReply(
                                                                                            comment
                                                                                        )
                                                                                    }
                                                                                    className="
                                                                                        text-xs
                                                                                        font-medium
                                                                                        text-slate-400
                                                                                        hover:text-white
                                                                                        transition
                                                                                    "
                                                                                >
                                                                                    Reply
                                                                                </button>


                                                                                {isReplyOwner && (

                                                                                    <button
                                                                                        onClick={() =>
                                                                                            handleDeleteComment(
                                                                                                reply.id
                                                                                            )
                                                                                        }
                                                                                        disabled={
                                                                                            commentDeleting ===
                                                                                            reply.id
                                                                                        }
                                                                                        className="
                                                                                            flex
                                                                                            items-center
                                                                                            gap-1
                                                                                            text-xs
                                                                                            font-medium
                                                                                            text-red-400
                                                                                            hover:text-red-300
                                                                                            transition
                                                                                            disabled:opacity-50
                                                                                        "
                                                                                    >

                                                                                        <Trash2
                                                                                            size={13}
                                                                                        />

                                                                                        {commentDeleting ===
                                                                                        reply.id
                                                                                            ? "Deleting..."
                                                                                            : "Delete"}

                                                                                    </button>

                                                                                )}

                                                                            </div>

                                                                        </div>

                                                                    </div>

                                                                );

                                                            }
                                                        )}

                                                    </div>

                                                )}

                                            </div>

                                        );

                                    }
                                )

                            )}

                        </div>


                        {/* =================================================
                            COMMENT INPUT
                        ================================================= */}

                        <div
                            className="
                                shrink-0
                                p-4
                                border-t
                                border-slate-800
                            "
                        >


                            {/* REPLYING TO */}

                            {replyingTo && (

                                <div
                                    className="
                                        flex
                                        items-center
                                        justify-between
                                        mb-3
                                        px-3
                                        py-2
                                        rounded-lg
                                        bg-slate-900
                                    "
                                >

                                    <div
                                        className="
                                            text-xs
                                            text-slate-400
                                        "
                                    >

                                        Replying to{" "}

                                        <span
                                            className="
                                                text-white
                                                font-medium
                                            "
                                        >
                                            {replyingTo.name}
                                        </span>

                                    </div>


                                    <button
                                        onClick={() => {

                                            setReplyingTo(
                                                null
                                            );

                                            setCommentText(
                                                ""
                                            );

                                        }}
                                        className="
                                            text-slate-500
                                            hover:text-white
                                        "
                                    >
                                        <X size={15} />
                                    </button>

                                </div>

                            )}


                            {/* INPUT */}

                            <div
                                className="
                                    flex
                                    items-center
                                    gap-2
                                    bg-slate-900
                                    border
                                    border-slate-800
                                    rounded-2xl
                                    px-4
                                    py-2
                                "
                            >

                                <input
                                    type="text"
                                    value={
                                        commentText
                                    }
                                    onChange={(event) =>
                                        setCommentText(
                                            event.target.value
                                        )
                                    }
                                    onKeyDown={
                                        handleCommentKeyDown
                                    }
                                    placeholder={
                                        replyingTo
                                            ? `Reply to ${replyingTo.name}...`
                                            : "Add a comment..."
                                    }
                                    className="
                                        flex-1
                                        bg-transparent
                                        outline-none
                                        text-sm
                                        text-white
                                        placeholder:text-slate-600
                                    "
                                />


                                <button
                                    onClick={
                                        handleCreateComment
                                    }
                                    disabled={
                                        !commentText.trim() ||
                                        commentSubmitting
                                    }
                                    className="
                                        w-9
                                        h-9
                                        rounded-xl
                                        flex
                                        items-center
                                        justify-center
                                        text-indigo-400
                                        hover:bg-indigo-500/10
                                        hover:text-indigo-300
                                        disabled:opacity-30
                                        disabled:cursor-not-allowed
                                        transition
                                    "
                                >
                                    <Send size={18} />
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default ExplorePost;
