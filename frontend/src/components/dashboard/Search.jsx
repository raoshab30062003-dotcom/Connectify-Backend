import { useEffect, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Sidebar from "./Sidebar";
import {
    searchUsers,
    getExplorePosts,
} from "../../services/api";


const BASE_URL = "http://localhost:3000";

function Search() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [explorePosts, setExplorePosts] = useState([]);
    const [exploreLoading, setExploreLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            if (!search.trim()) {
                setSearchResults([]);
                return;
            }

            try {
                setLoading(true);

                const response = await searchUsers(search);

                setSearchResults(
                    response.data.data || []
                );

            } catch (error) {
                console.error(
                    "Search Users Error:",
                    error
                );

                setSearchResults([]);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(() => {
            fetchUsers();
        }, 400);

        return () => clearTimeout(timer);

    }, [search]);

    useEffect(() => {

    const fetchExplorePosts = async () => {
        try {

            setExploreLoading(true);

            const response =
                await getExplorePosts();

            setExplorePosts(
                response.data.posts || []
            );

        } catch (error) {

            console.error(
                "Explore Posts Error:",
                error
            );

        } finally {

            setExploreLoading(false);

        }
    };

    fetchExplorePosts();

     }, []);

    const handleExploreClick = (post) => {
    navigate(`/explore/${post.id}`, {
        state: {
            posts: explorePosts
        }
    });
};

    const getImageUrl = (image) => {
        if (!image) return null;

        if (image.startsWith("http")) {
            return image;
        }

        return `${BASE_URL}${image}`;
    };

    const handleProfileClick = (userId) => {
        navigate(`/profile/${userId}`);

        setSearch("");
        setSearchResults([]);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* SIDEBAR */}
            <Sidebar />

            {/* MAIN */}
            <main className="lg:ml-64 min-h-screen">

                <div className="max-w-4xl mx-auto px-5 py-8">

                    {/* TITLE */}
                    <h1 className="text-2xl font-bold mb-6">
                        Search
                    </h1>

                    {/* SEARCH BAR */}
                    <div className="relative">

                        <SearchIcon
                            size={20}
                            className="
                                absolute
                                left-4
                                top-1/2
                                -translate-y-1/2
                                text-slate-500
                            "
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search users..."
                            className="
                                w-full
                                bg-slate-900
                                border
                                border-slate-800
                                rounded-xl
                                pl-12
                                pr-4
                                py-3
                                text-white
                                placeholder:text-slate-500
                                outline-none
                                focus:border-indigo-500
                                transition
                            "
                        />

                    </div>

                    {/* SEARCH RESULTS */}
                    {search.trim() && (
                        <div className="mt-6">

                            <h2 className="
                                text-sm
                                font-semibold
                                text-slate-400
                                mb-4
                            ">
                                Search Results
                            </h2>

                            {loading ? (

                                <p className="text-sm text-slate-500">
                                    Searching...
                                </p>

                            ) : searchResults.length === 0 ? (

                                <p className="text-sm text-slate-500">
                                    No users found.
                                </p>

                            ) : (

                                <div className="space-y-2">

                                    {searchResults.map((user) => (

                                        <div
                                            key={user.id}
                                            onClick={() =>
                                                handleProfileClick(
                                                    user.id
                                                )
                                            }
                                            className="
                                                flex
                                                items-center
                                                gap-3
                                                p-3
                                                rounded-xl
                                                bg-slate-900
                                                border
                                                border-slate-800
                                                hover:bg-slate-800
                                                cursor-pointer
                                                transition
                                            "
                                        >

                                            {/* PROFILE IMAGE */}
                                            {user.profile_image ? (

                                                <img
                                                    src={getImageUrl(
                                                        user.profile_image
                                                    )}
                                                    alt={user.name}
                                                    className="
                                                        w-11
                                                        h-11
                                                        rounded-full
                                                        object-cover
                                                    "
                                                />

                                            ) : (

                                                <div className="
                                                    w-11
                                                    h-11
                                                    rounded-full
                                                    bg-indigo-600
                                                    flex
                                                    items-center
                                                    justify-center
                                                    text-white
                                                    font-semibold
                                                ">
                                                    {user.name
                                                        ?.charAt(0)
                                                        ?.toUpperCase()}
                                                </div>

                                            )}

                                            {/* USER INFO */}
                                            <div className="min-w-0">

                                                <h3 className="
                                                    text-sm
                                                    font-semibold
                                                    text-white
                                                ">
                                                    {user.name}
                                                </h3>

                                                <p className="
                                                    text-xs
                                                    text-slate-500
                                                    truncate
                                                ">
                                                    {user.email}
                                                </p>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>
                    )}

                    {/* EXPLORE */}
{!search.trim() && (
    <div className="mt-10">

        <h2 className="
            text-lg
            font-semibold
            text-white
            mb-5
        ">
            Explore
        </h2>

        {exploreLoading ? (

            <div className="
                text-sm
                text-slate-500
            ">
                Loading posts...
            </div>

        ) : explorePosts.length === 0 ? (

            <div className="
                text-sm
                text-slate-500
            ">
                No posts available.
            </div>

        ) : (

            <div className="
                grid
                grid-cols-2
                sm:grid-cols-3
                gap-2
            ">

                {explorePosts.map((post) => (

                    <div
                        key={post.id}
                         onClick={() =>
                           handleExploreClick(post)
                         }
                        className="
                            aspect-square
                            rounded-xl
                            overflow-hidden
                            bg-slate-900
                            border
                            border-slate-800
                            cursor-pointer
                            group
                        "
                    >

                        {post.media_type === "VIDEO" ? (

                            <video
                                src={`${BASE_URL}${post.media_url}`}
                                className="
                                    w-full
                                    h-full
                                    object-cover
                                    group-hover:scale-105
                                    transition
                                    duration-300
                                "
                                muted
                                playsInline
                            />

                        ) : (

                            <img
                                src={`${BASE_URL}${post.media_url}`}
                                alt={post.caption || "Post"}
                                className="
                                    w-full
                                    h-full
                                    object-cover
                                    group-hover:scale-105
                                    transition
                                    duration-300
                                "
                            />

                        )}

                    </div>

                ))}

            </div>

        )}

    </div>
)}

                </div>

            </main>

        </div>
    );
}

export default Search;