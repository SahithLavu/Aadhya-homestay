import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

const API =
    import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const navigate = useNavigate();

    const token = localStorage.getItem("access_token");

    let user = null;

    try {
        user = JSON.parse(
            localStorage.getItem("user") || "null"
        );
    } catch {
        user = null;
    }

    const closeMenu = () => setMenuOpen(false);

    // Logout user
    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);

        const accessToken =
            localStorage.getItem("access_token");

        try {
            if (accessToken) {
                const response = await fetch(
                    `${API}/auth/logout`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                    }
                );

                if (!response.ok) {
                    console.warn("Server logout failed");
                }
            }
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            localStorage.removeItem("access_token");
            localStorage.removeItem("user");

            closeMenu();
            setLoggingOut(false);

            navigate("/", { replace: true });
        }
    };

    const navClass = ({ isActive }) =>
        isActive ? "nav-link active" : "nav-link";

    return (
        <header className="navbar">
            <div className="navbar-container">

                {/* Resort Logo */}
                <Link
                    to="/"
                    className="navbar-logo"
                    onClick={closeMenu}
                >
                    <span className="logo-icon">✦</span>

                    <span>
                        ADITYA
                        <small>RESORT & STAYS</small>
                    </span>
                </Link>

                {/* Mobile Menu */}
                <button
                    type="button"
                    className="menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? "✕" : "☰"}
                </button>

                {/* Navigation */}
                <nav
                    className={`navbar-menu ${menuOpen ? "show" : ""
                        }`}
                >

                    <NavLink
                        to="/"
                        end
                        className={navClass}
                        onClick={closeMenu}
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/about"
                        className={navClass}
                        onClick={closeMenu}
                    >
                        About
                    </NavLink>

                    <NavLink
                        to="/rooms"
                        className={navClass}
                        onClick={closeMenu}
                    >
                        Rooms
                    </NavLink>

                    {/* Authenticated users only */}
                    {token && (
                        <NavLink
                            to="/my-bookings"
                            className={navClass}
                            onClick={closeMenu}
                        >
                            My Bookings
                        </NavLink>
                    )}

                    {/* Book Now */}
                    <Link
                        to="/booking"
                        className="signup-nav-button"
                        onClick={closeMenu}
                    >
                        Book Now
                    </Link>

                    {/* User information */}
                    {token && (
                        <div className="navbar-auth">

                            <span className="navbar-user">
                                Hi, {user?.full_name ||
                                    user?.name ||
                                    "Guest"}
                            </span>

                            <button
                                type="button"
                                className="logout-button"
                                onClick={handleLogout}
                                disabled={loggingOut}
                            >
                                {loggingOut
                                    ? "Logging out..."
                                    : "Logout"}
                            </button>

                        </div>
                    )}

                </nav>
            </div>
        </header>
    );
}

export default Navbar;