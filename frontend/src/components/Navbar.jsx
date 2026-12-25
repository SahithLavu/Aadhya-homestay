
import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();

    const token = localStorage.getItem("access_token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        closeMenu();
        navigate("/login", { replace: true });
    };

    const navClass = ({ isActive }) =>
        isActive ? "nav-link active" : "nav-link";

    return (
        <header className="navbar">
            <div className="navbar-container">

                {/* Logo */}
                <Link to="/" className="navbar-logo" onClick={closeMenu}>
                    <span className="logo-icon">✦</span>
                    <span>
                        ADITYA
                        <small>RESORT & STAYS</small>
                    </span>
                </Link>

                {/* Mobile Menu Button */}
                <button
                    className="menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? "✕" : "☰"}
                </button>

                {/* Navigation Links */}
                <nav className={`navbar-menu ${menuOpen ? "show" : ""}`}>

                    <NavLink to="/" end className={navClass} onClick={closeMenu}>
                        Home
                    </NavLink>

                    <NavLink to="/about" className={navClass} onClick={closeMenu}>
                        About
                    </NavLink>

                    <NavLink to="/rooms" className={navClass} onClick={closeMenu}>
                        Rooms
                    </NavLink>

                    <NavLink to="/booking" className={navClass} onClick={closeMenu}>
                        Booking
                    </NavLink>

                    {token && (
                        <NavLink
                            to="/my-bookings"
                            className={navClass}
                            onClick={closeMenu}
                        >
                            My Bookings
                        </NavLink>
                    )}

                    {token ? (
                        <div className="navbar-auth">
                            <span className="navbar-user">
                                Hi, {user?.full_name || user?.name || "Guest"}
                            </span>

                            <button
                                className="logout-button"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="navbar-auth">
                            <Link
                                to="/login"
                                className="login-nav-button"
                                onClick={closeMenu}
                            >
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="signup-nav-button"
                                onClick={closeMenu}
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}

                </nav>
            </div>
        </header>
    );
}

export default Navbar;
