import StayChat from "./components/StayChat";
import { Host } from "./components/Host";
import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation, Link } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Rooms from "./pages/Rooms";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import Account from "./components/Account";
import Signup from "./components/Signup";
import "./components/AadhyaHomestay.css";

import { request } from "./pages/stay";

function ProtectedRoute() {
    return <SessionGate />;
}

function AuthLayout() {
    return <SessionGate guestOnly />;
}

// A new navigation must never reuse a previous route's session check.
function SessionGate({ guestOnly = false }) {
    const location = useLocation();
    const [attempt, retry] = React.useReducer(n => n + 1, 0);
    const [result, setResult] = React.useState(null);
    const token = localStorage.getItem("access_token");

    React.useEffect(() => {
        function changed(event) {
            if (!event.key || event.key === "access_token") retry();
        }
        window.addEventListener("storage", changed);
        return () => window.removeEventListener("storage", changed);
    }, []);

    React.useEffect(() => {
        if (!token) return;
        const controller = new AbortController();
        let timer;
        let closed = false;
        const current = () => !closed && localStorage.getItem("access_token") === token;
        function signOut() {
            if (!current()) return;
            localStorage.removeItem("access_token");
            localStorage.removeItem("user");
            retry();
        }
        async function check() {
            const timeout = setTimeout(() => controller.abort(), 12000);
            try {
                const session = await request("session/current", {
                    headers: { Authorization: "Bearer " + token },
                    signal: controller.signal, cache: "no-store"
                }, "auth");
                if (!current()) return;
                const expiry = Date.parse(session.expires_at);
                if (!Number.isFinite(expiry) || !session.session_status) throw Error();
                if (session.session_status !== "active" || expiry <= Date.now()) return signOut();
                setResult({ location, attempt, token, valid: true });
                timer = setTimeout(retry, Math.min(expiry - Date.now(), 2147483647));
            } catch (error) {
                if (!current()) return;
                if ([401, 403].includes(error.status)) return signOut();
                setResult({ location, attempt, token, valid: false });
            } finally {
                clearTimeout(timeout);
            }
        }
        check();
        return () => {
            closed = true;
            controller.abort();
            clearTimeout(timer);
        };
    }, [location, token, attempt]);

    if (!token) {
        return guestOnly ? <Outlet /> :
            <Navigate to="/login" replace state={{ from: location }} />;
    }
    if (result?.location !== location || result.attempt !== attempt || result.token !== token)
        return <div className="ah"><section className="ahBody" role="status">Checking your session…</section></div>;
    if (!result.valid) return <div className="ah"><section className="ahBody">
        <p role="alert">We couldn’t check your session. Please try again.</p>
        <button onClick={retry}>Try again</button> <Link to="/">Home</Link>
    </section></div>;
    if (!guestOnly) return <Outlet />;
    const from = location.state?.from;
    const target = ["/booking", "/my-bookings"].includes(from?.pathname)
        ? from.pathname + (from.search || "") : "/";
    return <Navigate to={target} replace />;
}

function Layout() {
    return <><Navbar /><main><Outlet /></main><Footer /><StayChat /></>;
}

export default function App() {
    return <BrowserRouter><Routes>
        <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="plan" element={<Rooms plan />} />
            <Route path="host" element={<Host />} />
            <Route path="profile" element={<Navigate to="/host" replace />} />
            <Route path="rooms" element={<Rooms />} />
            <Route element={<ProtectedRoute />}>
                <Route path="booking" element={<Booking />} />
                <Route path="my-bookings" element={<MyBookings />} />
            </Route>
        </Route>
        <Route element={<AuthLayout />}>
            <Route path="login" element={<Account key="login" mode="login" />} />
            <Route path="forgot-password" element={<Account key="forgot" mode="forgot" />} />
            <Route path="signup" element={<Account key="signup" mode="signup" />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></BrowserRouter>;
}
