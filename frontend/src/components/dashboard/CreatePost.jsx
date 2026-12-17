import {
    Image as ImageIcon,
    Video,
    X,
} from "lucide-react";

function CreatePost({
    selectedFile,
    caption,
    posting,
    postMessage,
    onFileChange,
    onCaptionChange,
    onCreatePost,
    onRemoveFile,
}) {

    return (
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 mb-6">

            <div className="flex gap-3">

                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold">
                        +
                    </span>
                </div>

                <div className="flex-1">

                    <textarea
                        value={caption}
                        onChange={(e) =>
                            onCaptionChange(e.target.value)
                        }
                        placeholder="What's on your mind?"
                        rows="2"
                        className="w-full bg-transparent text-white placeholder:text-slate-500 resize-none outline-none"
                    />

                    {/* Selected File */}

                    {selectedFile && (
                        <div className="relative mt-3 bg-slate-800 rounded-xl p-3 flex items-center gap-3">

                            {selectedFile.type.startsWith("image/") ? (
                                <ImageIcon
                                    size={20}
                                    className="text-indigo-400"
                                />
                            ) : (
                                <Video
                                    size={20}
                                    className="text-indigo-400"
                                />
                            )}

                            <span className="text-sm text-slate-300 truncate">
                                {selectedFile.name}
                            </span>

                            <button
                                type="button"
                                onClick={onRemoveFile}
                                className="ml-auto p-1 text-slate-400 hover:text-white"
                            >
                                <X size={18} />
                            </button>

                        </div>
                    )}

                    {/* Message */}

                    {postMessage && (
                        <p className="text-sm text-green-400 mt-3">
                            {postMessage}
                        </p>
                    )}

                    <div className="border-t border-slate-800 mt-4 pt-4 flex items-center justify-between gap-3">

                        <div>

                            <label className="cursor-pointer flex items-center gap-2 text-slate-400 hover:text-white transition">

                                <ImageIcon size={19} />

                                <span className="hidden sm:inline text-sm">
                                    Photo / Video
                                </span>

                                <input
                                    type="file"
                                    accept="image/*,video/*"
                                    onChange={onFileChange}
                                    className="hidden"
                                />

                            </label>

                        </div>

                        <button
                            type="button"
                            onClick={onCreatePost}
                            disabled={posting}
                            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition"
                        >
                            {posting ? "Posting..." : "Post"}
                        </button>

                    </div>

                </div>

            </div>

        </section>
    );
}

export default CreatePost;