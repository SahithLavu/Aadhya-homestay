
import React from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Rooms from "./pages/Rooms";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";

import Login from "./components/Login";
import Signup from "./components/Signup";

import "./App.css";

// Check authentication
function isAuthenticated() {
    return Boolean(localStorage.getItem("access_token"));
}

// Protect every resort page
function ProtectedRoute() {
    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

// Prevent logged-in users from opening Login and Signup
function GuestRoute() {
    if (isAuthenticated()) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

// Resort website layout
function PublicLayout() {
    return (
        <>
            <Navbar />

            <main>
                <Outlet />
            </main>

            <Footer />
        </>
    );
}

// Authentication layout
function AuthLayout() {
    return (
        <div className="auth-container">

            <div className="auth-left">
                <h1>Aditya Resort</h1>

                <h2>Experience Luxury & Comfort</h2>

                <p>
                    Discover beautiful destinations, relaxing stays,
                    and unforgettable experiences.
                </p>
            </div>

            <div className="auth-right">
                <Outlet />
            </div>

        </div>
    );
}

function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* Login and Signup */}
                <Route element={<GuestRoute />}>
                    <Route element={<AuthLayout />}>

                        <Route
                            path="/login"
                            element={<Login />}
                        />

                        <Route
                            path="/signup"
                            element={<Signup />}
                        />

                    </Route>
                </Route>

                {/* Protect ALL Resort Pages */}
                <Route element={<ProtectedRoute />}>

                    <Route element={<PublicLayout />}>

                        <Route
                            path="/"
                            element={<Home />}
                        />

                        <Route
                            path="/about"
                            element={<About />}
                        />

                        <Route
                            path="/rooms"
                            element={<Rooms />}
                        />

                        <Route
                            path="/booking"
                            element={<Booking />}
                        />

                        <Route
                            path="/my-bookings"
                            element={<MyBookings />}
                        />

                    </Route>

                </Route>

                {/* Invalid URL */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
