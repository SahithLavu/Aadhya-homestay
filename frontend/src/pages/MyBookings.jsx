
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Pages.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function MyBookings() {
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchBookings() {
            const token = localStorage.getItem("access_token");

            if (!token) {
                navigate("/login", { replace: true });
                return;
            }

            try {
                const response = await fetch(`${API}/bookings/my-bookings`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json().catch(() => ({}));

                if (response.status === 401) {
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("user");
                    navigate("/login", { replace: true });
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        typeof data.detail === "string"
                            ? data.detail
                            : "Unable to load your bookings."
                    );
                }

                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data.bookings)
                        ? data.bookings
                        : [];

                setBookings(list);

            } catch (err) {
                setError(err.message || "Unable to connect to the server.");
            } finally {
                setLoading(false);
            }
        }

        fetchBookings();
    }, [navigate]);

    function getStatusClass(status) {
        const value = String(status || "pending").toLowerCase();

        if (value === "confirmed") return "status-confirmed";
        if (value === "cancelled") return "status-cancelled";
        if (value === "completed") return "status-completed";

        return "status-pending";
    }

    return (
        <div className="resort-page">
            <section className="inner-hero bookings-hero">
                <div>
                    <span>YOUR RESORT EXPERIENCE</span>
                    <h1>My Bookings</h1>
                    <p>View and manage your reservation details.</p>
                </div>
            </section>

            <section className="page-section my-bookings-section">
                <div className="section-heading">
                    <span>RESERVATIONS</span>
                    <h2>Your Booking History</h2>
                </div>

                {loading && <p className="info-message">Loading your bookings...</p>}

                {!loading && error && (
                    <div className="form-message error">{error}</div>
                )}

                {!loading && !error && bookings.length === 0 && (
                    <div className="empty-bookings">
                        <div>🛎️</div>
                        <h3>No Bookings Yet</h3>
                        <p>You haven't made a reservation yet.</p>
                        <Link to="/rooms" className="primary-btn">Explore Rooms</Link>
                    </div>
                )}

                {!loading && !error && bookings.length > 0 && (
                    <div className="bookings-list">
                        {bookings.map((booking) => (
                            <article className="booking-card" key={booking.id || booking.booking_id}>
                                <div className="booking-card-top">
                                    <div>
                                        <span className="booking-id">
                                            Booking #{booking.id || booking.booking_id}
                                        </span>
                                        <h3>{booking.room_name || booking.room?.name || `Room ${booking.room_id || ""}`}</h3>
                                    </div>

                                    <span className={`booking-status ${getStatusClass(booking.status)}`}>
                                        {booking.status || "Pending"}
                                    </span>
                                </div>

                                <div className="booking-card-details">
                                    <div>
                                        <span>CHECK-IN</span>
                                        <strong>{booking.check_in || booking.check_in_date || "—"}</strong>
                                    </div>
                                    <div>
                                        <span>CHECK-OUT</span>
                                        <strong>{booking.check_out || booking.check_out_date || "—"}</strong>
                                    </div>
                                    <div>
                                        <span>GUESTS</span>
                                        <strong>{booking.guests || booking.number_of_guests || "—"}</strong>
                                    </div>
                                    <div>
                                        <span>TOTAL PRICE</span>
                                        <strong>
                                            {booking.total_price != null
                                                ? `₹${Number(booking.total_price).toLocaleString("en-IN")}`
                                                : "To be confirmed"}
                                        </strong>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default MyBookings
