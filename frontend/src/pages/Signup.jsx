import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../services/api";

import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
} from "lucide-react";

import api from "../services/api";

function Signup() {
    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    

    const [agreeTerms, setAgreeTerms] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();

        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (!agreeTerms) {
            setError("Please accept the Terms & Conditions");
            return;
        }

        setLoading(true);

        try {
           const response = await signupUser(
             fullName,
             email,
             password
            );

            console.log("Signup response:", response.data);

            navigate("/login");
        } catch (error) {
            setError(
                error?.response?.data?.message ||
                    "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="
                min-h-screen
                w-full
                relative
                flex
                items-center
                justify-center
                overflow-y-auto
                px-4
                py-4
                sm:px-6
                sm:py-5
                bg-cover
                bg-center
            "
            style={{
                backgroundImage:
                    "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2400&q=90')",
            }}
        >
            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-slate-950/75" />

            {/* Purple Glow */}
            <div
                className="
                    absolute
                    -top-40
                    -left-40
                    w-80
                    h-80
                    sm:w-96
                    sm:h-96
                    rounded-full
                    bg-purple-600/20
                    blur-[120px]
                "
            />

            {/* Blue Glow */}
            <div
                className="
                    absolute
                    -bottom-40
                    -right-40
                    w-80
                    h-80
                    sm:w-96
                    sm:h-96
                    rounded-full
                    bg-blue-600/20
                    blur-[120px]
                "
            />

            {/* Signup Card */}
            <div
                className="
                    relative
                    z-10
                    w-full
                    max-w-[390px]
                    rounded-[20px]
                    border
                    border-slate-600/50
                    bg-slate-950/75
                    backdrop-blur-2xl
                    shadow-[0_20px_55px_rgba(0,0,0,0.65)]
                    px-4
                    py-4
                    sm:px-5
                    sm:py-4
                "
            >
                {/* Logo */}
                <div className="text-center">
                    <div
                        className="
                            mx-auto
                            flex
                            h-[48px]
                            w-[48px]
                            items-center
                            justify-center
                            rounded-[14px]
                            bg-gradient-to-br
                            from-pink-500
                            via-purple-600
                            to-blue-600
                            shadow-[0_8px_24px_rgba(147,51,234,0.35)]
                        "
                    >
                        <svg
                            viewBox="0 0 48 48"
                            className="h-6 w-6"
                            fill="none"
                        >
                            <circle
                                cx="17"
                                cy="16"
                                r="6"
                                fill="white"
                            />

                            <circle
                                cx="31"
                                cy="16"
                                r="6"
                                fill="white"
                            />

                            <path
                                d="M7 36C7 28.8 11.5 24 17 24C22.5 24 27 28.8 27 36V39H7V36Z"
                                fill="white"
                            />

                            <path
                                d="M21 36C21 28.8 25.5 24 31 24C36.5 24 41 28.8 41 36V39H21V36Z"
                                fill="white"
                            />
                        </svg>
                    </div>

                    <h1
                        className="
                            mt-1
                            text-[22px]
                            sm:text-[24px]
                            font-extrabold
                            tracking-tight
                            bg-gradient-to-r
                            from-pink-500
                            via-purple-500
                            to-blue-500
                            bg-clip-text
                            text-transparent
                        "
                    >
                        CONNECTIFY
                    </h1>

                    <p className="mt-0 text-[10px] sm:text-xs text-slate-200">
                        Connect. Share. Inspire.
                    </p>
                </div>

                {/* Heading */}
                <div className="mt-2 text-center">
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                        Create Account
                    </h2>

                    <p className="mt-0.5 text-[10px] sm:text-xs text-slate-400">
                        Join Connectify and start connecting
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div
                        className="
                            mt-2
                            rounded-lg
                            border
                            border-red-500/30
                            bg-red-500/10
                            px-3
                            py-1.5
                            text-[10px]
                            text-red-300
                        "
                    >
                        {error}
                    </div>
                )}

                {/* Form */}
                <form
                    onSubmit={handleSignup}
                    className="mt-2.5 space-y-1.5"
                >
                    {/* Full Name */}
                    <div
                        className="
                            flex
                            h-[40px]
                            sm:h-[42px]
                            items-center
                            gap-3
                            rounded-xl
                            border
                            border-slate-600/40
                            bg-slate-900/70
                            px-3
                            transition
                            focus-within:border-purple-500/70
                            focus-within:ring-2
                            focus-within:ring-purple-500/10
                        "
                    >
                        <User
                            size={17}
                            className="shrink-0 text-slate-300"
                        />

                        <input
                            type="text"
                            placeholder="Full name"
                            value={fullName}
                            onChange={(e) =>
                                setFullName(e.target.value)
                            }
                            className="
                                w-full
                                bg-transparent
                                text-sm
                                text-white
                                outline-none
                                placeholder:text-slate-500
                            "
                            required
                        />
                    </div>

                   

                    {/* Email */}
                    <div
                        className="
                            flex
                            h-[40px]
                            sm:h-[42px]
                            items-center
                            gap-3
                            rounded-xl
                            border
                            border-slate-600/40
                            bg-slate-900/70
                            px-3
                            transition
                            focus-within:border-purple-500/70
                            focus-within:ring-2
                            focus-within:ring-purple-500/10
                        "
                    >
                        <Mail
                            size={17}
                            className="shrink-0 text-slate-300"
                        />

                        <input
                            type="email"
                            placeholder="Email address"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            className="
                                w-full
                                bg-transparent
                                text-sm
                                text-white
                                outline-none
                                placeholder:text-slate-500
                            "
                            required
                        />
                    </div>

                    {/* Password */}
                    <div
                        className="
                            flex
                            h-[40px]
                            sm:h-[42px]
                            items-center
                            gap-3
                            rounded-xl
                            border
                            border-slate-600/40
                            bg-slate-900/70
                            px-3
                            transition
                            focus-within:border-purple-500/70
                            focus-within:ring-2
                            focus-within:ring-purple-500/10
                        "
                    >
                        <Lock
                            size={17}
                            className="shrink-0 text-slate-300"
                        />

                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            className="
                                w-full
                                bg-transparent
                                text-sm
                                text-white
                                outline-none
                                placeholder:text-slate-500
                            "
                            required
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                            className="
                                shrink-0
                                text-slate-400
                                transition
                                hover:text-white
                            "
                        >
                            {showPassword ? (
                                <EyeOff size={17} />
                            ) : (
                                <Eye size={17} />
                            )}
                        </button>
                    </div>

                    {/* Confirm Password */}
                    <div
                        className="
                            flex
                            h-[40px]
                            sm:h-[42px]
                            items-center
                            gap-3
                            rounded-xl
                            border
                            border-slate-600/40
                            bg-slate-900/70
                            px-3
                            transition
                            focus-within:border-purple-500/70
                            focus-within:ring-2
                            focus-within:ring-purple-500/10
                        "
                    >
                        <Lock
                            size={17}
                            className="shrink-0 text-slate-300"
                        />

                        <input
                            type={
                                showConfirmPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="Confirm password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(
                                    e.target.value
                                )
                            }
                            className="
                                w-full
                                bg-transparent
                                text-sm
                                text-white
                                outline-none
                                placeholder:text-slate-500
                            "
                            required
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowConfirmPassword(
                                    !showConfirmPassword
                                )
                            }
                            className="
                                shrink-0
                                text-slate-400
                                transition
                                hover:text-white
                            "
                        >
                            {showConfirmPassword ? (
                                <EyeOff size={17} />
                            ) : (
                                <Eye size={17} />
                            )}
                        </button>
                    </div>

                    {/* Terms */}
                    <label
                        className="
                            flex
                            cursor-pointer
                            items-start
                            gap-2
                            px-1
                            py-0.5
                            text-[10px]
                            sm:text-[11px]
                            text-slate-300
                        "
                    >
                        <input
                            type="checkbox"
                            checked={agreeTerms}
                            onChange={(e) =>
                                setAgreeTerms(
                                    e.target.checked
                                )
                            }
                            className="
                                mt-0.5
                                h-3.5
                                w-3.5
                                shrink-0
                                accent-purple-500
                            "
                        />

                        <span>
                            I agree to the{" "}
                            <button
                                type="button"
                                className="text-violet-400 hover:text-violet-300"
                            >
                                Terms & Conditions
                            </button>{" "}
                            and{" "}
                            <button
                                type="button"
                                className="text-violet-400 hover:text-violet-300"
                            >
                                Privacy Policy
                            </button>
                        </span>
                    </label>

                    {/* Create Account */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="
                            flex
                            h-[44px]
                            sm:h-[46px]
                            w-full
                            items-center
                            justify-center
                            gap-3
                            rounded-[13px]
                            bg-gradient-to-r
                            from-pink-500
                            via-purple-600
                            to-blue-600
                            text-sm
                            font-semibold
                            text-white
                            shadow-[0_8px_20px_rgba(99,102,241,0.28)]
                            transition
                            duration-200
                            hover:-translate-y-0.5
                            hover:shadow-[0_12px_25px_rgba(99,102,241,0.4)]
                            disabled:cursor-not-allowed
                            disabled:opacity-60
                        "
                    >
                        {loading
                            ? "Creating Account..."
                            : "Create Account"}

                        {!loading && (
                            <ArrowRight size={18} />
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div
                    className="
                        my-2.5
                        flex
                        items-center
                        gap-3
                    "
                >
                    <div className="h-px flex-1 bg-slate-600/60" />

                    <span
                        className="
                            whitespace-nowrap
                            text-[9px]
                            tracking-wide
                            text-slate-400
                        "
                    >
                        OR SIGN UP WITH
                    </span>

                    <div className="h-px flex-1 bg-slate-600/60" />
                </div>

                {/* Google */}
                <button
                    type="button"
                    className="
                        flex
                        h-[38px]
                        sm:h-[40px]
                        w-full
                        items-center
                        justify-center
                        gap-3
                        rounded-xl
                        border
                        border-slate-600/40
                        bg-slate-900/70
                        text-xs
                        font-medium
                        text-white
                        transition
                        hover:border-slate-500
                        hover:bg-slate-800/80
                    "
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                    >
                        <path
                            fill="#4285F4"
                            d="M21.35 12.27c0-.71-.06-1.39-.18-2.05H12v3.88h5.23a4.47 4.47 0 01-1.94 2.93v2.43h3.14c1.84-1.7 2.92-4.21 2.92-7.19z"
                        />

                        <path
                            fill="#34A853"
                            d="M12 21.75c2.63 0 4.84-.87 6.45-2.35l-3.14-2.43c-.87.58-1.98.92-3.31.92-2.55 0-4.71-1.72-5.49-4.03H3.27v2.5A9.75 9.75 0 0012 21.75z"
                        />

                        <path
                            fill="#FBBC05"
                            d="M6.51 13.86A5.86 5.86 0 016.2 12c0-.64.11-1.26.31-1.86v-2.5H3.27A9.75 9.75 0 002.25 12c0 1.57.38 3.05 1.02 4.36l3.24-2.5z"
                        />

                        <path
                            fill="#EA4335"
                            d="M12 6.11c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.83 3.18 14.63 2.25 12 2.25a9.75 9.75 0 00-8.73 5.39l3.24 2.5C7.29 7.83 9.45 6.11 12 6.11z"
                        />
                    </svg>

                    Continue with Google
                </button>

                {/* Apple */}
                <button
                    type="button"
                    className="
                        mt-1.5
                        flex
                        h-[38px]
                        sm:h-[40px]
                        w-full
                        items-center
                        justify-center
                        gap-3
                        rounded-xl
                        border
                        border-slate-600/40
                        bg-slate-900/70
                        text-xs
                        font-medium
                        text-white
                        transition
                        hover:border-slate-500
                        hover:bg-slate-800/80
                    "
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 fill-white"
                    >
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.35 1.8-3.12 1.87-2.38 5.97.48 7.12-.57 1.5-1.31 2.99-2.48 4.09z" />

                        <path d="M12.03 7.25C11.88 5.02 13.69 3.18 15.82 3c.29 2.58-2.34 4.5-3.79 4.25z" />
                    </svg>

                    Continue with Apple
                </button>

                {/* Login */}
                <div
                    className="
                        mt-2
                        flex
                        items-center
                        justify-center
                        gap-2
                        text-[10px]
                        sm:text-xs
                        text-slate-300
                    "
                >
                    <span>Already have an account?</span>

                    <Link
                        to="/login"
                        className="
                            font-semibold
                            text-violet-400
                            transition
                            hover:text-violet-300
                        "
                    >
                        Log in
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Signup;