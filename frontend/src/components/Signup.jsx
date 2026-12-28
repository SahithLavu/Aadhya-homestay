import {useLocation} from "react-router-dom";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Handle API responses
async function getResponseData(response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        let errorMessage = "Something went wrong.";

        if (typeof data.detail === "string") {
            errorMessage = data.detail;
        } else if (Array.isArray(data.detail)) {
            errorMessage = data.detail
                .map((item) => item.msg)
                .join(", ");
        }

        throw new Error(errorMessage);
    }

    return data;
}

function Signup() {
    const navigate = useNavigate();
    const location = useLocation();

    const [step, setStep] = useState("signup");

    // Form fields
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [registeredEmail, setRegisteredEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [otp, setOtp] = useState("");

    // Show / Hide
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showOTP, setShowOTP] = useState(false);

    // Loading and messages
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");

    const normalizedEmail = email.trim().toLowerCase();

    const displayMessage = (text, type = "error") => {
        setMessage(text);
        setMessageType(type);
    };

    // Send or resend OTP
    const sendOTP = async (targetEmail) => {
        const response = await fetch(`${API}/auth/email/send-otp`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: targetEmail,
            }),
        });

        return getResponseData(response);
    };

    // Register account
    const handleSignup = async (e) => {
        e.preventDefault();

        if (loading) return;

        setMessage("");

        if (!fullName.trim()) {
            displayMessage("Please enter your full name.");
            return;
        }

        if (!normalizedEmail) {
            displayMessage("Please enter your email address.");
            return;
        }

        if (password.length < 8) {
            displayMessage("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            displayMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            // 1. Register user
            const response = await fetch(`${API}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    full_name: fullName.trim(),
                    email: normalizedEmail,
                    password,
                }),
            });

            await getResponseData(response);

            // Save the registered email separately
            setRegisteredEmail(normalizedEmail);

            // Clear password fields
            setPassword("");
            setConfirmPassword("");
            setShowPassword(false);
            setShowConfirmPassword(false);

            // Move to OTP screen immediately.
            // If sending fails, user can use Resend OTP.
            setStep("verify");
            setOtp("");
            setShowOTP(false);

            try {
                await sendOTP(normalizedEmail);

                displayMessage(
                    "OTP sent successfully to your email.",
                    "success"
                );
            } catch (error) {
                displayMessage(
                    `Account created, but OTP sending failed: ${error.message}. Please use Resend OTP.`
                );
            }

        } catch (error) {
            displayMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    // Verify OTP
    const handleVerifyOTP = async (e) => {
        e.preventDefault();

        if (loading) return;

        setMessage("");

        if (!/^\d{6}$/.test(otp)) {
            displayMessage("Please enter a valid 6-digit OTP.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${API}/auth/email/verify-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: registeredEmail,
                        otp,
                    }),
                }
            );

            await getResponseData(response);

            setOtp("");
            setShowOTP(false);
            setStep("success");

            displayMessage(
                "Your email has been verified successfully.",
                "success"
            );

        } catch (error) {
            displayMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    // Resend OTP
    const handleResendOTP = async () => {
        if (loading) return;

        setMessage("");
        setLoading(true);

        try {
            await sendOTP(registeredEmail);

            setOtp("");
            setShowOTP(false);

            displayMessage(
                "A new OTP has been sent to your email.",
                "success"
            );

        } catch (error) {
            displayMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    // Message component
    const Message = () => {
        if (!message) return null;

        return (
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
        );
    };

    return (
        <div className="auth-card">

            {/* SIGNUP PAGE */}
            {step === "signup" && (
                <>
                    <div className="auth-heading">
                        <span className="auth-icon">✦</span>
                        <h2>Create Account</h2>
                        <p>Join Aadhya Homestay today</p>
                    </div>

                    <form onSubmit={handleSignup}>

                        {/* FULL NAME */}
                        <div className="form-group">
                            <label htmlFor="signup-name">
                                Full Name
                            </label>

                            <input
                                id="signup-name"
                                type="text"
                                placeholder="Enter your full name"
                                value={fullName}
                                onChange={(e) =>
                                    setFullName(e.target.value)
                                }
                                autoComplete="name"
                                required
                                disabled={loading}
                            />
                        </div>

                        {/* EMAIL */}
                        <div className="form-group">
                            <label htmlFor="signup-email">
                                Email Address
                            </label>

                            <input
                                id="signup-email"
                                type="email"
                                placeholder="Enter your email address"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                autoComplete="email"
                                required
                                disabled={loading}
                            />
                        </div>

                        {/* PASSWORD */}
                        <div className="form-group">
                            <label htmlFor="signup-password">
                                Password
                            </label>

                            <div className="password-input-wrapper">
                                <input
                                    id="signup-password"
                                    type={
                                        showPassword ? "text" : "password"
                                    }
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    autoComplete="new-password"
                                    minLength={8}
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

                        {/* CONFIRM PASSWORD */}
                        <div className="form-group">
                            <label htmlFor="confirm-password">
                                Confirm Password
                            </label>

                            <div className="password-input-wrapper">
                                <input
                                    id="confirm-password"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Confirm your password"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    autoComplete="new-password"
                                    required
                                    disabled={loading}
                                />

                                <button
                                    type="button"
                                    className="show-password-button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            (previous) => !previous
                                        )
                                    }
                                    disabled={loading}
                                >
                                    {showConfirmPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <Message />

                        {/* CREATE ACCOUNT */}
                        <button
                            type="submit"
                            className="auth-button"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>

                    </form>

                    {/* LOGIN LINK */}
                    <p className="auth-switch">
                        Already have an account?{" "}

                        <button
                            type="button"
                            className="link-button"
                            onClick={() => navigate("/login", {state: location.state})}
                            disabled={loading}
                        >
                            Login
                        </button>
                    </p>
                </>
            )}

            {/* OTP VERIFICATION */}
            {step === "verify" && (
                <>
                    <div className="auth-heading">
                        <span className="auth-icon">✉</span>
                        <h2>Verify Your Email</h2>

                        <p>
                            Enter the 6-digit OTP sent to your email.
                        </p>

                        <p className="otp-email">
                            {registeredEmail}
                        </p>
                    </div>

                    <form onSubmit={handleVerifyOTP}>

                        <div className="form-group">
                            <label htmlFor="signup-otp">
                                Enter OTP
                            </label>

                            <div className="password-input-wrapper">
                                <input
                                    id="signup-otp"
                                    type={showOTP ? "text" : "password"}
                                    placeholder="Enter 6-digit OTP"
                                    value={otp}
                                    onChange={(e) =>
                                        setOtp(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 6)
                                        )
                                    }
                                    inputMode="numeric"
                                    maxLength={6}
                                    autoComplete="one-time-code"
                                    required
                                    disabled={loading}
                                />

                                <button
                                    type="button"
                                    className="show-password-button"
                                    onClick={() =>
                                        setShowOTP((previous) => !previous)
                                    }
                                    disabled={loading}
                                >
                                    {showOTP ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <Message />

                        <button
                            type="submit"
                            className="auth-button"
                            disabled={loading}
                        >
                            {loading ? "Verifying..." : "Verify Email"}
                        </button>

                    </form>

                    <p className="auth-switch">
                        Didn't receive the OTP?{" "}

                        <button
                            type="button"
                            className="link-button"
                            onClick={handleResendOTP}
                            disabled={loading}
                        >
                            {loading ? "Sending..." : "Resend OTP"}
                        </button>
                    </p>
                </>
            )}

            {/* SUCCESS PAGE */}
            {step === "success" && (
                <div className="verification-success">

                    <div className="success-icon">✓</div>

                    <h2>Email Verified!</h2>

                    <p>
                        Your Aadhya Homestay account has been
                        successfully verified.
                    </p>

                    <button
                        type="button"
                        className="auth-button"
                        onClick={() => navigate("/login", { replace: true })}
                    >
                        Continue to Login
                    </button>

                </div>
            )}

        </div>
    );
}

export default Signup;
