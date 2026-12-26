
import React from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Rooms from "./pages/Rooms";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";

import Login from "./components/Login";
import Signup from "./components/signup";

import "./App.css";

// ==========================================
// CHECK AUTHENTICATION
// ==========================================

function isAuthenticated() {
    return Boolean(localStorage.getItem("access_token"));
}

// ==========================================
// PROTECTED ROUTES
// ==========================================

function ProtectedRoute() {
    const location = useLocation();

    if (!isAuthenticated()) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return <Outlet />;
}

// ==========================================
// GUEST ROUTES
// ==========================================

function GuestRoute() {
    const location = useLocation();

    if (isAuthenticated()) {
        const from = location.state?.from;

        const redirectTo = from
            ? from.pathname + from.search + from.hash
            : "/";

        return <Navigate to={redirectTo} replace />;
    }

    return <Outlet />;
}

// ==========================================
// PUBLIC RESORT LAYOUT
// ==========================================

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

// ==========================================
// AUTHENTICATION LAYOUT
// ==========================================

function AuthLayout() {
    return (
        <div className="auth-container">

            <div className="auth-left">

                <h1>Aditya Resort</h1>

                <h2>Experience Luxury & Comfort</h2>

                <p>
                    Discover beautiful destinations,
                    relaxing stays, and unforgettable
                    experiences.
                </p>

            </div>

            <div className="auth-right">
                <Outlet />
            </div>

        </div>
    );
}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* PUBLIC RESORT PAGES */}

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

                    {/* LOGIN REQUIRED */}

                    <Route element={<ProtectedRoute />}>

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

                {/* LOGIN AND SIGNUP */}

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

                {/* INVALID URL */}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
