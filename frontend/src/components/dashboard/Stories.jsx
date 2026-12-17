import {
    Plus,
    X,
    ChevronLeft,
    ChevronRight,
    Eye,
    Trash2,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    getStoryViewers,
    viewStory,
    createStory,
    deleteStory,
    getProfile,
} from "../../services/api";


const BASE_URL = "http://localhost:3000";


const getMediaUrl = (url) => {
    if (!url) {
        return "";
    }

    if (url.startsWith("http")) {
        return url;
    }

    return `${BASE_URL}${url}`;
};


function Stories({ stories, onStoryPosted }) {

    const [selectedStory, setSelectedStory] = useState(null);

    const [selectedUserStories, setSelectedUserStories] =
        useState([]);

    const [currentIndex, setCurrentIndex] =
        useState(0);

    const [viewers, setViewers] =
        useState([]);

    const [showViewers, setShowViewers] =
        useState(false);

    const [uploading, setUploading] =
        useState(false);

    const [progress, setProgress] =
        useState(0);

    const [currentUser, setCurrentUser] =
        useState(null);


    // =========================================================
    // GET CURRENT USER
    // =========================================================

    useEffect(() => {

        const fetchCurrentUser = async () => {

            try {

                const response =
                    await getProfile();

                setCurrentUser(
                    response.data.data
                );

            } catch (error) {

                console.error(
                    "GET CURRENT USER ERROR:",
                    error.response?.data ||
                    error.message
                );

            }

        };

        fetchCurrentUser();

    }, []);


    // =========================================================
    // GROUP STORIES BY USER
    // =========================================================

    const groupedStories = useMemo(() => {

        const groups = {};

        stories.forEach((story) => {

            if (!groups[story.user_id]) {

                groups[story.user_id] = {

                    user_id: story.user_id,

                    name: story.name,

                    profile_image:
                        story.profile_image,

                    stories: [],
                };

            }

            groups[story.user_id]
                .stories
                .push(story);

        });

        return Object.values(groups);

    }, [stories]);


    // =========================================================
    // CURRENT USER STORY GROUP
    // =========================================================

    const myStoryGroup = useMemo(() => {

        if (!currentUser) {
            return null;
        }

        return groupedStories.find(
            (group) =>
                Number(group.user_id) ===
                Number(currentUser.id)
        );

    }, [
        groupedStories,
        currentUser,
    ]);


    // =========================================================
    // CHECK WHETHER SELECTED STORY BELONGS TO CURRENT USER
    // =========================================================

    const isOwnStory =
        currentUser &&
        selectedStory &&
        Number(selectedStory.user_id) ===
        Number(currentUser.id);


    // =========================================================
    // OPEN STORY
    // =========================================================

    const openStory = async (userStories) => {

        if (
            !userStories ||
            userStories.length === 0
        ) {
            return;
        }

        const firstStory =
            userStories[0];

        setSelectedUserStories(
            userStories
        );

        setCurrentIndex(0);

        setSelectedStory(
            firstStory
        );

        setProgress(0);

        setShowViewers(false);

        setViewers([]);


        // Record view

        try {

            await viewStory(
                firstStory.id
            );

            console.log(
                "STORY VIEWED:",
                firstStory.id
            );

        } catch (error) {

            console.error(
                "VIEW STORY ERROR:",
                error.response?.data ||
                error.message
            );

        }

    };


    // =========================================================
    // CLOSE STORY
    // =========================================================

    const closeStory = () => {

        setSelectedStory(null);

        setSelectedUserStories([]);

        setCurrentIndex(0);

        setProgress(0);

        setShowViewers(false);

        setViewers([]);

    };


    // =========================================================
    // NEXT STORY
    // =========================================================

    const nextStory = async () => {

        if (
            currentIndex <
            selectedUserStories.length - 1
        ) {

            const nextIndex =
                currentIndex + 1;

            const next =
                selectedUserStories[
                    nextIndex
                ];

            setCurrentIndex(
                nextIndex
            );

            setSelectedStory(
                next
            );

            setProgress(0);

            setShowViewers(false);

            try {

                await viewStory(
                    next.id
                );

                console.log(
                    "STORY VIEWED:",
                    next.id
                );

            } catch (error) {

                console.error(
                    "VIEW STORY ERROR:",
                    error.response?.data ||
                    error.message
                );

            }

        } else {

            closeStory();

        }

    };


    // =========================================================
    // PREVIOUS STORY
    // =========================================================

    const previousStory = async () => {

        if (currentIndex > 0) {

            const previousIndex =
                currentIndex - 1;

            const previous =
                selectedUserStories[
                    previousIndex
                ];

            setCurrentIndex(
                previousIndex
            );

            setSelectedStory(
                previous
            );

            setProgress(0);

            setShowViewers(false);


            try {

                await viewStory(
                    previous.id
                );

                console.log(
                    "STORY VIEWED:",
                    previous.id
                );

            } catch (error) {

                console.error(
                    "VIEW STORY ERROR:",
                    error.response?.data ||
                    error.message
                );

            }

        }

    };


    // =========================================================
    // IMAGE STORY PROGRESS
    // =========================================================

    useEffect(() => {

        if (!selectedStory) {
            return;
        }

        if (
            selectedStory.media_type ===
            "video"
        ) {
            return;
        }


        setProgress(0);


        const duration = 5000;

        const intervalTime = 50;

        let elapsed = 0;


        const interval = setInterval(() => {

            elapsed += intervalTime;

            const percentage =
                Math.min(
                    (elapsed / duration) *
                    100,
                    100
                );

            setProgress(
                percentage
            );


            if (elapsed >= duration) {

                clearInterval(
                    interval
                );

                nextStory();

            }

        }, intervalTime);


        return () => {
            clearInterval(interval);
        };

    }, [
        selectedStory,
        currentIndex,
    ]);


    // =========================================================
    // VIDEO PROGRESS
    // =========================================================

    const handleVideoTimeUpdate = (
        event
    ) => {

        const video =
            event.currentTarget;

        if (!video.duration) {
            return;
        }

        const percentage =
            (video.currentTime /
                video.duration) *
            100;

        setProgress(
            percentage
        );

    };


    // =========================================================
    // VIDEO ENDED
    // =========================================================

    const handleVideoEnded = () => {

        setProgress(100);

        nextStory();

    };


    // =========================================================
    // OPEN VIEWERS
    // =========================================================

    const openViewers = async () => {

        if (!selectedStory) {
            return;
        }

        try {

            const response =
                await getStoryViewers(
                    selectedStory.id
                );

            const viewerData =
                response.data.data || [];

            setViewers(
                viewerData
            );

            setShowViewers(true);

        } catch (error) {

            console.error(
                "GET STORY VIEWERS ERROR:",
                error.response?.data ||
                error.message
            );

        }

    };


    // =========================================================
    // POST STORY
    // =========================================================

    const handlePostStory = async (
        event
    ) => {

        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }


        // Only image/video

        if (
            !file.type.startsWith(
                "image/"
            ) &&
            !file.type.startsWith(
                "video/"
            )
        ) {

            console.error(
                "Only image and video files are allowed"
            );

            event.target.value = "";

            return;
        }


        try {

            setUploading(true);


            console.log(
                "UPLOADING STORY:",
                file
            );


            await createStory(
                file
            );


            console.log(
                "STORY POSTED SUCCESSFULLY"
            );


            // Refresh stories

            await onStoryPosted();


            event.target.value = "";


        } catch (error) {

            console.error(
                "POST STORY ERROR:",
                error.response?.data ||
                error.message
            );

        } finally {

            setUploading(false);

        }

    };


    // =========================================================
    // DELETE STORY
    // =========================================================

    const handleDeleteStory = async () => {

        if (!selectedStory) {
            return;
        }


        const confirmed =
            window.confirm(
                "Are you sure you want to delete this story?"
            );


        if (!confirmed) {
            return;
        }


        try {

            await deleteStory(
                selectedStory.id
            );


            console.log(
                "STORY DELETED:",
                selectedStory.id
            );


            // Close viewer

            closeStory();


            // Refresh stories

            await onStoryPosted();


        } catch (error) {

            console.error(
                "DELETE STORY ERROR:",
                error.response?.data ||
                error.message
            );

        }

    };


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <>

            {/* =================================================
                STORIES HORIZONTAL LIST
            ================================================= */}

            <div className="w-full overflow-x-auto scrollbar-hide">

                <div className="flex gap-4 min-w-max">


                    {/* =================================================
                        YOUR STORY
                    ================================================= */}

                    <div className="flex-shrink-0 text-center">

                        <div className="relative w-16 h-16">


                            {/* YOUR STORY CIRCLE */}

                            <button
                                onClick={() => {

                                    if (
                                        myStoryGroup
                                    ) {

                                        openStory(
                                            myStoryGroup.stories
                                        );

                                    }

                                }}
                                className={`
                                    w-16
                                    h-16
                                    rounded-full
                                    overflow-hidden
                                    transition
                                    ${
                                        myStoryGroup
                                            ? "p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600"
                                            : "bg-slate-800 border-2 border-dashed border-slate-600 hover:bg-slate-700"
                                    }
                                `}
                            >

                                {myStoryGroup ? (

                                    <img
                                        src={
                                            myStoryGroup.profile_image
                                                ? getMediaUrl(
                                                    myStoryGroup.profile_image
                                                )
                                                : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                    myStoryGroup.name ||
                                                    currentUser?.name ||
                                                    "User"
                                                )}`
                                        }
                                        alt="Your Story"
                                        className="
                                            w-full
                                            h-full
                                            rounded-full
                                            object-cover
                                            border-2
                                            border-slate-950
                                        "
                                    />

                                ) : (

                                    <div className="w-full h-full flex items-center justify-center">

                                        {uploading ? (

                                            <span className="text-xs text-slate-400">
                                                ...
                                            </span>

                                        ) : (

                                            <Plus
                                                size={24}
                                                className="text-slate-400"
                                            />

                                        )}

                                    </div>

                                )}

                            </button>


                            {/* =================================================
                                SMALL PLUS BUTTON
                            ================================================= */}

                            <label
                                htmlFor="story-upload"
                                className="
                                    absolute
                                    -bottom-1
                                    -right-1
                                    w-6
                                    h-6
                                    rounded-full
                                    bg-blue-500
                                    border-2
                                    border-slate-950
                                    flex
                                    items-center
                                    justify-center
                                    cursor-pointer
                                    hover:bg-blue-400
                                    transition
                                    z-10
                                "
                            >

                                <Plus
                                    size={14}
                                    className="text-white"
                                />

                            </label>


                            {/* =================================================
                                FILE INPUT
                            ================================================= */}

                            <input
                                id="story-upload"
                                type="file"
                                accept="image/*,video/*"
                                onChange={
                                    handlePostStory
                                }
                                className="hidden"
                            />

                        </div>


                        <p className="
                            text-xs
                            text-slate-400
                            mt-2
                            truncate
                            w-16
                        ">

                            {uploading
                                ? "Posting..."
                                : "Your Story"}

                        </p>

                    </div>


                    {/* =================================================
                        OTHER USERS STORIES
                    ================================================= */}

                    {groupedStories
                        .filter(
                            (group) =>
                                !currentUser ||
                                Number(
                                    group.user_id
                                ) !==
                                Number(
                                    currentUser.id
                                )
                        )
                        .map((group) => (

                            <button
                                key={
                                    group.user_id
                                }
                                onClick={() =>
                                    openStory(
                                        group.stories
                                    )
                                }
                                className="
                                    flex-shrink-0
                                    text-center
                                "
                            >

                                {/* STORY CIRCLE */}

                                <div className="
                                    w-16
                                    h-16
                                    rounded-full
                                    p-[2px]
                                    bg-gradient-to-tr
                                    from-yellow-400
                                    via-pink-500
                                    to-purple-600
                                ">

                                    <div className="
                                        w-full
                                        h-full
                                        rounded-full
                                        bg-slate-950
                                        p-[2px]
                                    ">

                                        <img
                                            src={
                                                group.profile_image
                                                    ? getMediaUrl(
                                                        group.profile_image
                                                    )
                                                    : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        group.name ||
                                                        "User"
                                                    )}`
                                            }
                                            alt={
                                                group.name
                                            }
                                            className="
                                                w-full
                                                h-full
                                                rounded-full
                                                object-cover
                                            "
                                        />

                                    </div>

                                </div>


                                {/* USER NAME */}

                                <p className="
                                    text-xs
                                    text-slate-400
                                    mt-2
                                    truncate
                                    w-16
                                ">

                                    {group.name}

                                </p>

                            </button>

                        ))}

                </div>

            </div>


            {/* =========================================================
                STORY VIEWER
            ========================================================= */}

            {selectedStory && (

                <div className="
                    fixed
                    inset-0
                    z-50
                    bg-black
                    flex
                    items-center
                    justify-center
                ">


                    {/* =================================================
                        STORY CONTENT
                    ================================================= */}

                    <div className="
                        relative
                        w-full
                        h-full
                        sm:max-w-md
                        sm:h-[90vh]
                        sm:rounded-xl
                        overflow-hidden
                        bg-black
                    ">


                        {/* =================================================
                            PROGRESS BAR
                        ================================================= */}

                        <div className="
                            absolute
                            top-3
                            left-3
                            right-3
                            z-40
                            flex
                            gap-1
                        ">

                            {selectedUserStories.map(
                                (story, index) => (

                                    <div
                                        key={
                                            story.id
                                        }
                                        className="
                                            flex-1
                                            h-1
                                            rounded-full
                                            bg-white/30
                                            overflow-hidden
                                        "
                                    >

                                        <div
                                            className="
                                                h-full
                                                bg-white
                                                transition-all
                                            "
                                            style={{
                                                width:
                                                    index <
                                                    currentIndex
                                                        ? "100%"
                                                        : index ===
                                                          currentIndex
                                                        ? `${progress}%`
                                                        : "0%",
                                            }}
                                        />

                                    </div>

                                )
                            )}

                        </div>


                        {/* =================================================
                            TOP USER INFO
                        ================================================= */}

                        <div className="
                            absolute
                            top-8
                            left-4
                            z-40
                            flex
                            items-center
                            gap-3
                        ">

                            <img
                                src={
                                    selectedStory.profile_image
                                        ? getMediaUrl(
                                            selectedStory.profile_image
                                        )
                                        : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                            selectedStory.name ||
                                            "User"
                                        )}`
                                }
                                alt={
                                    selectedStory.name
                                }
                                className="
                                    w-9
                                    h-9
                                    rounded-full
                                    object-cover
                                    border
                                    border-white/30
                                "
                            />

                            <span className="
                                text-white
                                text-sm
                                font-medium
                            ">

                                {selectedStory.name}

                            </span>

                        </div>


                        {/* =================================================
                            DELETE BUTTON
                        ================================================= */}

                        {isOwnStory && (

                            <button
                                onClick={
                                    handleDeleteStory
                                }
                                className="
                                    absolute
                                    top-5
                                    right-20
                                    z-50
                                    text-red-400
                                    bg-black/40
                                    rounded-full
                                    p-2
                                    hover:bg-red-500/20
                                    transition
                                "
                                title="Delete story"
                            >

                                <Trash2
                                    size={22}
                                />

                            </button>

                        )}


                        {/* =================================================
                            CLOSE BUTTON
                        ================================================= */}

                        <button
                            onClick={
                                closeStory
                            }
                            className="
                                absolute
                                top-5
                                right-4
                                z-50
                                text-white
                                bg-black/40
                                rounded-full
                                p-2
                                hover:bg-black/70
                                transition
                            "
                        >

                            <X
                                size={24}
                            />

                        </button>


                        {/* =================================================
                            STORY MEDIA
                        ================================================= */}

                        {selectedStory.media_type ===
                        "video" ? (

                            <video
                                key={
                                    selectedStory.id
                                }
                                src={
                                    getMediaUrl(
                                        selectedStory.media_url
                                    )
                                }
                                autoPlay
                                playsInline
                                onTimeUpdate={
                                    handleVideoTimeUpdate
                                }
                                onEnded={
                                    handleVideoEnded
                                }
                                className="
                                    w-full
                                    h-full
                                    object-contain
                                    bg-black
                                "
                            />

                        ) : (

                            <img
                                src={
                                    getMediaUrl(
                                        selectedStory.media_url
                                    )
                                }
                                alt="Story"
                                className="
                                    w-full
                                    h-full
                                    object-contain
                                    bg-black
                                "
                            />

                        )}


                        {/* =================================================
                            PREVIOUS BUTTON
                        ================================================= */}

                        {currentIndex > 0 && (

                            <button
                                onClick={
                                    previousStory
                                }
                                className="
                                    absolute
                                    left-3
                                    top-1/2
                                    -translate-y-1/2
                                    z-40
                                    w-10
                                    h-10
                                    rounded-full
                                    bg-black/40
                                    hover:bg-black/70
                                    flex
                                    items-center
                                    justify-center
                                    text-white
                                    transition
                                "
                            >

                                <ChevronLeft
                                    size={24}
                                />

                            </button>

                        )}


                        {/* =================================================
                            NEXT BUTTON
                        ================================================= */}

                        <button
                            onClick={
                                nextStory
                            }
                            className="
                                absolute
                                right-3
                                top-1/2
                                -translate-y-1/2
                                z-40
                                w-10
                                h-10
                                rounded-full
                                bg-black/40
                                hover:bg-black/70
                                flex
                                items-center
                                justify-center
                                text-white
                                transition
                            "
                        >

                            <ChevronRight
                                size={24}
                            />

                        </button>


                        {/* =================================================
                            VIEWERS BUTTON
                        ================================================= */}

                        {isOwnStory && (

                            <button
                                onClick={
                                    openViewers
                                }
                                className="
                                    absolute
                                    bottom-6
                                    left-1/2
                                    -translate-x-1/2
                                    z-50
                                    flex
                                    items-center
                                    gap-2
                                    px-4
                                    py-2
                                    rounded-full
                                    bg-black/50
                                    hover:bg-black/70
                                    text-white
                                    backdrop-blur-sm
                                    transition
                                "
                            >

                                <Eye
                                    size={18}
                                />

                                <span className="text-sm">
                                    Viewers
                                </span>

                            </button>

                        )}


                        {/* =================================================
                            VIEWERS PANEL
                        ================================================= */}

                        {showViewers && (

                            <div className="
                                absolute
                                inset-x-4
                                bottom-16
                                z-50
                                max-h-[50vh]
                                overflow-y-auto
                                bg-slate-900/95
                                backdrop-blur-md
                                rounded-xl
                                border
                                border-slate-700
                                p-4
                            ">

                                <div className="
                                    flex
                                    items-center
                                    justify-between
                                    mb-4
                                ">

                                    <h3 className="
                                        text-white
                                        font-semibold
                                    ">

                                        Story Viewers

                                    </h3>


                                    <button
                                        onClick={() =>
                                            setShowViewers(
                                                false
                                            )
                                        }
                                        className="
                                            text-slate-400
                                            hover:text-white
                                        "
                                    >

                                        <X
                                            size={20}
                                        />

                                    </button>

                                </div>


                                {viewers.length ===
                                0 ? (

                                    <p className="
                                        text-sm
                                        text-slate-400
                                        text-center
                                        py-5
                                    ">

                                        No viewers yet

                                    </p>

                                ) : (

                                    <div className="space-y-3">

                                        {viewers.map(
                                            (viewer) => (

                                                <div
                                                    key={
                                                        viewer.viewer_id ||
                                                        viewer.id
                                                    }
                                                    className="
                                                        flex
                                                        items-center
                                                        gap-3
                                                    "
                                                >

                                                    <img
                                                        src={
                                                            viewer.profile_image
                                                                ? getMediaUrl(
                                                                    viewer.profile_image
                                                                )
                                                                : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                    viewer.name ||
                                                                    "User"
                                                                )}`
                                                        }
                                                        alt={
                                                            viewer.name
                                                        }
                                                        className="
                                                            w-9
                                                            h-9
                                                            rounded-full
                                                            object-cover
                                                        "
                                                    />

                                                    <span className="
                                                        text-sm
                                                        text-white
                                                    ">

                                                        {
                                                            viewer.name
                                                        }

                                                    </span>

                                                </div>

                                            )
                                        )}

                                    </div>

                                )}

                            </div>

                        )}

                    </div>

                </div>

            )}

        </>

    );

}


export default Stories;