import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const API = import.meta.env.DEV
    ? "http://localhost:8000"
    : import.meta.env.VITE_API_URL;

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from;

    const redirectTo =
        from && ["/booking", "/my-bookings"].includes(from.pathname)
            ? from.pathname + from.search + from.hash
            : "/";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        if (loading) return;

        setMessage("");
        setMessageType("");

        if (!email.trim() || !password) {
            setMessage("Please enter your email and password.");
            setMessageType("error");
            return;
        }

        setLoading(true);

        try {
            let publicIP = "";

            // Optional public IP detection
            try {
                const ipResponse = await fetch(
                    "https://api.ipify.org?format=json"
                );

                if (ipResponse.ok) {
                    const ipData = await ipResponse.json();
                    publicIP = ipData.ip || "";
                }
            } catch (error) {
                console.warn("IP detection failed:", error);
            }

            const headers = {
                "Content-Type": "application/json",
            };

            if (publicIP) {
                headers["X-Client-Public-IP"] = publicIP;
            }

            // Login API
            const response = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers,
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    password,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                let errorMessage =
                    "Login failed. Please check your credentials.";

                if (typeof data.detail === "string") {
                    errorMessage = data.detail;
                } else if (Array.isArray(data.detail)) {
                    errorMessage = data.detail
                        .map((item) => item.msg)
                        .join(", ");
                }

                throw new Error(errorMessage);
            }

            if (!data.access_token) {
                throw new Error("Access token was not received.");
            }

            // Store JWT token
            localStorage.setItem("access_token", data.access_token);

            // Store user information
            if (data.user) {
                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );
            }

            console.log("Login successful!");
            console.log("User:", data.user);
            console.log("Public IP:", publicIP);
            console.log("Location:", data.location);
            console.log("Session ID:", data.session_id);

            setMessage("Login successful! Redirecting...");
            setMessageType("success");

            setPassword("");
            setShowPassword(false);

            // Navigate to Home after successful login
            setTimeout(() => {
                navigate(redirectTo, {
                    replace: true,
                    state: from?.state
                });
            }, 700);

        } catch (error) {
            console.error("Login error:", error);

            setMessage(error.message || "Login failed.");
            setMessageType("error");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-card">

            <div className="auth-heading">
                <span className="auth-icon">✦</span>
                <h2>Welcome Back!</h2>
                <p>Login to your Aadhya Homestay account.</p>
            </div>

            <form onSubmit={handleLogin}>

                {/* EMAIL */}
                <div className="form-group">
                    <label htmlFor="login-email">
                        Email Address
                    </label>

                    <input
                        id="login-email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                        disabled={loading}
                    />
                </div>

                {/* PASSWORD */}
                <div className="form-group">
                    <label htmlFor="login-password">
                        Password
                    </label>

                    <div className="password-input-wrapper">
                        <input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                            disabled={loading}
                        />

                        <button
                            type="button"
                            className="show-password-button"
                            onClick={() =>
                                setShowPassword((previous) => !previous)
                            }
                            disabled={loading}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                {/* MESSAGE */}
                {message && (
                    <div
                        className={`auth-message ${messageType === "success"
                            ? "message-success"
                            : "message-error"
                            }`}
                        role="status"
                        aria-live="polite"
                    >
                        {message}
                    </div>
                )}

                {/* LOGIN BUTTON */}
                <button
                    type="submit"
                    className="auth-button"
                    disabled={loading}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

            </form>

            {/* SIGNUP LINK */}
            <p className="auth-switch">
                Don't have an account?{" "}

                <button
                    type="button"
                    className="link-button"
                    onClick={() =>
                        navigate("/signup", {
                            state: location.state
                        })
                    }
                    disabled={loading}
                >
                    Create Account
                </button>
            </p>

        </div>
    );
}

export default Login;