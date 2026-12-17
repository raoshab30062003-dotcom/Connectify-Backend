import {
    Heart,
    MessageSquare,
    Send,
    Bookmark,
    MoreHorizontal,
    Trash2,
} from "lucide-react";

function PostCard({ post, onLike, onDelete }) {
    console.log("POST MEDIA:", post.media);
    console.log("POST MEDIA TYPE:", post.mediaType);

    return (
        <article className="bg-slate-900/95 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden mb-5 shadow-xl shadow-black/10 hover:border-slate-700/80 transition-all duration-300">

            {/* =========================
                POST HEADER
            ========================= */}
            <div className="flex items-center justify-between px-4 py-4">

                <div className="flex items-center gap-3 min-w-0">

                    {/* PROFILE IMAGE */}
                    <div className="relative shrink-0">
                        <img
                            src={post.avatar}
                            alt={post.name}
                            className="
                                w-10
                                h-10
                                rounded-full
                                object-cover
                                ring-2
                                ring-slate-800
                                hover:ring-indigo-500/40
                                transition-all
                                duration-200
                            "
                        />

                        {/* ONLINE STYLE DOT */}
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
                    </div>

                    {/* USER INFO */}
                    <div className="min-w-0">
                        <h3 className="text-white font-semibold text-sm truncate">
                            {post.name}
                        </h3>

                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                            @{post.username}
                        </p>
                    </div>
                </div>

                {/* =========================
                    MORE MENU
                ========================= */}
                <div className="relative group shrink-0">

                    <button
                        className="
                            w-9
                            h-9
                            rounded-xl
                            flex
                            items-center
                            justify-center
                            text-slate-500
                            hover:text-white
                            hover:bg-slate-800
                            transition-all
                            duration-200
                        "
                    >
                        <MoreHorizontal size={20} />
                    </button>

                    <div
                        className="
                            absolute
                            right-0
                            top-10
                            hidden
                            group-hover:block
                            z-20
                        "
                    >
                        <button
                            onClick={() => onDelete(post.id)}
                            className="
                                flex
                                items-center
                                gap-2
                                px-4
                                py-2.5
                                bg-slate-900
                                hover:bg-red-500/10
                                text-red-400
                                hover:text-red-300
                                rounded-xl
                                text-sm
                                font-medium
                                whitespace-nowrap
                                border
                                border-slate-800
                                hover:border-red-500/20
                                shadow-xl
                                shadow-black/30
                                transition-all
                                duration-200
                            "
                        >
                            <Trash2 size={15} />
                            Delete
                        </button>
                    </div>
                </div>
            </div>

            {/* =========================
                MEDIA
            ========================= */}
            {post.media &&
                post.mediaType === "IMAGE" && (
                    <div className="bg-slate-950 overflow-hidden">
                        <img
                            src={post.media}
                            alt="post"
                            className="
                                w-full
                                max-h-[700px]
                                object-contain
                                block
                                hover:scale-[1.01]
                                transition-transform
                                duration-500
                            "
                        />
                    </div>
                )}

            {post.media &&
                post.mediaType === "VIDEO" && (
                    <div className="bg-black overflow-hidden">
                        <video
                            src={post.media}
                            controls
                            className="
                                w-full
                                max-h-[700px]
                                object-contain
                                bg-black
                                block
                            "
                        />
                    </div>
                )}

            {/* =========================
                ACTIONS + CONTENT
            ========================= */}
            <div className="px-4 pt-3.5 pb-4">

                {/* ACTION ROW */}
                <div className="flex items-center justify-between">

                    {/* LEFT ACTIONS */}
                    <div className="flex items-center gap-1">

                        {/* LIKE */}
                        <button
                            onClick={() => onLike(post.id)}
                            className={`
                                group
                                flex
                                items-center
                                gap-1.5
                                px-2.5
                                py-2
                                rounded-xl
                                transition-all
                                duration-200
                                ${
                                    post.liked
                                        ? "text-red-500 bg-red-500/10"
                                        : "text-slate-400 hover:text-red-500 hover:bg-red-500/10"
                                }
                            `}
                        >
                            <Heart
                                size={21}
                                strokeWidth={2}
                                fill={
                                    post.liked
                                        ? "currentColor"
                                        : "none"
                                }
                                className="group-hover:scale-110 transition-transform duration-200"
                            />

                            <span className="text-sm font-medium">
                                {post.likes}
                            </span>
                        </button>

                        {/* COMMENT */}
                        <button
                            className="
                                group
                                flex
                                items-center
                                gap-1.5
                                px-2.5
                                py-2
                                rounded-xl
                                text-slate-400
                                hover:text-white
                                hover:bg-slate-800
                                transition-all
                                duration-200
                            "
                        >
                            <MessageSquare
                                size={20}
                                className="group-hover:scale-110 transition-transform duration-200"
                            />

                            <span className="text-sm font-medium">
                                {post.comments}
                            </span>
                        </button>

                        {/* SEND */}
                        <button
                            className="
                                group
                                w-10
                                h-10
                                rounded-xl
                                flex
                                items-center
                                justify-center
                                text-slate-400
                                hover:text-white
                                hover:bg-slate-800
                                transition-all
                                duration-200
                            "
                        >
                            <Send
                                size={19}
                                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                            />
                        </button>
                    </div>

                    {/* BOOKMARK */}
                    <button
                        className="
                            group
                            w-10
                            h-10
                            rounded-xl
                            flex
                            items-center
                            justify-center
                            text-slate-400
                            hover:text-white
                            hover:bg-slate-800
                            transition-all
                            duration-200
                        "
                    >
                        <Bookmark
                            size={20}
                            className="group-hover:scale-110 transition-transform duration-200"
                        />
                    </button>
                </div>

                {/* =========================
                    CAPTION
                ========================= */}
                {post.caption && (
                    <p className="text-slate-300 text-sm leading-6 mt-2.5">
                        <span className="font-semibold text-white mr-1">
                            {post.username}
                        </span>

                        {post.caption}
                    </p>
                )}

                {/* =========================
                    TIME
                ========================= */}
                <p className="text-[11px] text-slate-600 mt-2.5 uppercase tracking-wide">
                    {post.time}
                </p>
            </div>
        </article>
    );
}

export default PostCard;