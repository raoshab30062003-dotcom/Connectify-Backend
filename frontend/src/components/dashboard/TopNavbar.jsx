import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, User } from "lucide-react";

import { searchUsers } from "../../services/api";

const BASE_URL = "http://localhost:3000";

const TopNavbar = () => {
    // =========================
    // SEARCH STATES
    // =========================

    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);

    const navigate = useNavigate();

    // =========================
    // SEARCH
    // =========================

    const handleSearch = async (value) => {
        setSearch(value);

        if (!value.trim()) {
            setSearchResults([]);
            setShowSearchResults(false);
            return;
        }

        try {
            setSearchLoading(true);

            const response = await searchUsers(value);

            const users = response.data.data || [];

            setSearchResults(users);
            setShowSearchResults(true);
        } catch (error) {
            console.error(
                "Search Users Error:",
                error.response?.data || error.message
            );

            setSearchResults([]);
            setShowSearchResults(true);
        } finally {
            setSearchLoading(false);
        }
    };

    // =========================
    // PROFILE IMAGE
    // =========================

    const getProfileImage = (profileImage) => {
        if (!profileImage) {
            return null;
        }

        if (profileImage.startsWith("http")) {
            return profileImage;
        }

        return `${BASE_URL}${profileImage}`;
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800/80 shadow-lg shadow-black/10">

            <div className="h-full px-4 md:px-6 flex items-center justify-between gap-4">

                {/* =========================
                    LOGO
                ========================= */}

                <div className="flex items-center shrink-0">

                    <div className="flex items-center gap-2.5 group cursor-default">

                        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 transition-transform duration-200 group-hover:scale-105">

                            <span className="text-white font-bold text-base">
                                C
                            </span>

                        </div>

                        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                            CONNECTIFY
                        </h1>

                    </div>

                </div>

                {/* =========================
                    DESKTOP SEARCH
                ========================= */}

                <div className="hidden md:flex items-center flex-1 max-w-lg mx-auto">

                    <div className="relative w-full">

                        {/* SEARCH ICON */}

                        <Search
                            size={19}
                            strokeWidth={2}
                            className="
                                absolute
                                left-4
                                top-1/2
                                -translate-y-1/2
                                text-slate-500
                                pointer-events-none
                            "
                        />

                        {/* SEARCH INPUT */}

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                handleSearch(
                                    e.target.value
                                )
                            }
                            placeholder="Search people..."
                            className="
                                w-full
                                h-10.5
                                bg-slate-900/80
                                border
                                border-slate-800
                                rounded-xl
                                pl-11
                                pr-4
                                text-sm
                                text-white
                                placeholder:text-slate-500
                                outline-none
                                transition-all
                                duration-200
                                hover:border-slate-700
                                focus:border-indigo-500
                                focus:ring-2
                                focus:ring-indigo-500/10
                            "
                        />

                        {/* =========================
                            SEARCH RESULTS DROPDOWN
                        ========================= */}

                        {showSearchResults && (
                            <div
                                className="
                                    absolute
                                    top-12
                                    left-0
                                    w-full
                                    bg-slate-900/95
                                    backdrop-blur-xl
                                    border
                                    border-slate-800
                                    rounded-2xl
                                    shadow-2xl
                                    shadow-black/40
                                    overflow-hidden
                                    z-50
                                "
                            >

                                {/* SEARCH HEADER */}

                                <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-950/30">

                                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                                        Search results
                                    </p>

                                </div>

                                {/* LOADING */}

                                {searchLoading && (
                                    <div className="px-4 py-5 flex items-center gap-3">

                                        <div className="w-4 h-4 rounded-full border-2 border-slate-700 border-t-indigo-500 animate-spin" />

                                        <span className="text-sm text-slate-400">
                                            Searching...
                                        </span>

                                    </div>
                                )}

                                {/* NO RESULTS */}

                                {!searchLoading &&
                                    searchResults.length ===
                                        0 && (
                                        <div className="px-4 py-8 text-center">

                                            <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-slate-800/70 flex items-center justify-center">

                                                <Search
                                                    size={18}
                                                    className="text-slate-600"
                                                />

                                            </div>

                                            <p className="text-sm text-slate-500">
                                                No users found
                                            </p>

                                        </div>
                                    )}

                                {/* RESULTS */}

                                {!searchLoading &&
                                    searchResults.map(
                                        (user) => (
                                            <div
                                                key={user.id}
                                                onClick={() => {
                                                    navigate(`/profile/${user.id}`);

                                                    setSearch("");
                                                    setSearchResults([]);
                                                    setShowSearchResults(false);
                                                }}
                                                className="
                                                    flex
                                                    items-center
                                                    gap-3
                                                    px-4
                                                    py-3
                                                    border-b
                                                    border-slate-800/60
                                                    last:border-b-0
                                                    hover:bg-slate-800/60
                                                    cursor-pointer
                                                    transition-all
                                                    duration-200
                                                    group
                                                "
                                            >

                                                {/* PROFILE IMAGE */}

                                                {getProfileImage(
                                                    user.profile_image
                                                ) ? (
                                                    <img
                                                        src={getProfileImage(
                                                            user.profile_image
                                                        )}
                                                        alt={
                                                            user.name
                                                        }
                                                        className="
                                                            w-10
                                                            h-10
                                                            rounded-full
                                                            object-cover
                                                            shrink-0
                                                            ring-2
                                                            ring-slate-800
                                                            group-hover:ring-indigo-500/40
                                                            transition-all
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
                                                            shrink-0
                                                            shadow-md
                                                            shadow-indigo-600/10
                                                        "
                                                    >
                                                        <User
                                                            size={
                                                                18
                                                            }
                                                        />
                                                    </div>
                                                )}

                                                {/* USER INFO */}

                                                <div className="min-w-0 flex-1">

                                                    <p className="text-sm font-medium text-white truncate group-hover:text-indigo-300 transition-colors">
                                                        {
                                                            user.name
                                                        }
                                                    </p>

                                                    <p className="text-xs text-slate-500 truncate mt-0.5">
                                                        {
                                                            user.email
                                                        }
                                                    </p>

                                                </div>

                                                <div className="w-7 h-7 rounded-lg bg-slate-800/70 flex items-center justify-center text-slate-600 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-all">

                                                    <Search
                                                        size={
                                                            13
                                                        }
                                                    />

                                                </div>

                                            </div>
                                        )
                                    )}

                            </div>
                        )}

                    </div>

                </div>

                {/* MOBILE SEARCH (kept, since notification/message icons are removed) */}

                <div className="flex items-center gap-1.5 shrink-0">

                    <button
                        className="
                            md:hidden
                            w-10
                            h-10
                            rounded-xl
                            flex
                            items-center
                            justify-center
                            text-slate-400
                            hover:bg-slate-900
                            hover:text-white
                            hover:scale-105
                            transition-all
                            duration-200
                        "
                    >
                        <Search size={21} />
                    </button>

                </div>

            </div>

        </nav>
    );
};

export default TopNavbar;