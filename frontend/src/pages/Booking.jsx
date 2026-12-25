
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Pages.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Booking() {
    const location = useLocation();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        room_id: location.state?.roomId || "",
        check_in: "",
        check_out: "",
        guests: "2"
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleBooking(event) {
        event.preventDefault();

        setMessage("");
        setMessageType("");

        const token = localStorage.getItem("access_token");

        if (!token) {
            navigate("/login", { state: { from: "/booking" } });
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const checkIn = new Date(`${form.check_in}T00:00:00`);
        const checkOut = new Date(`${form.check_out}T00:00:00`);

        if (checkIn < today) {
            setMessage("Check-in date cannot be in the past.");
            setMessageType("error");
            return;
        }

        if (checkOut <= checkIn) {
            setMessage("Check-out must be after check-in.");
            setMessageType("error");
            return;
        }

        if (!form.room_id) {
            setMessage("Please select a room.");
            setMessageType("error");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${API}/bookings`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    room_id: Number(form.room_id),
                    check_in: form.check_in,
                    check_out: form.check_out,
                    guests: Number(form.guests)
                })
            });

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Booking failed. Please check your details."
                );
            }

            setMessage("Your booking request was submitted successfully!");
            setMessageType("success");

            setTimeout(() => {
                navigate("/my-bookings");
            }, 1200);

        } catch (error) {
            setMessage(error.message || "Unable to connect to the server.");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="resort-page">
            <section className="inner-hero booking-hero">
                <div>
                    <span>PLAN YOUR GETAWAY</span>
                    <h1>Book Your Stay</h1>
                    <p>Your relaxing resort experience starts here.</p>
                </div>
            </section>

            <section className="page-section booking-section">
                <div className="booking-info">
                    <span className="section-label">RESERVATION</span>
                    <h2>Make Your Reservation</h2>
                    <p>
                        Complete the form to submit your booking request.
                        Our resort team will take care of your stay.
                    </p>
                    <div className="booking-benefit">
                        <span>✓</span> Comfortable accommodation
                    </div>
                    <div className="booking-benefit">
                        <span>✓</span> Friendly guest support
                    </div>
                    <div className="booking-benefit">
                        <span>✓</span> Easy booking management
                    </div>
                    <p className="booking-help">
                        Need help? <Link to="/rooms">Explore our rooms</Link>.
                    </p>
                </div>

                <form className="booking-form" onSubmit={handleBooking}>
                    <h2>Booking Details</h2>

                    {location.state?.roomName && (
                        <p className="selected-room">
                            Selected room: <strong>{location.state.roomName}</strong>
                        </p>
                    )}

                    {message && (
                        <div className={`form-message ${messageType}`}>
                            {message}
                        </div>
                    )}

                    <label htmlFor="room_id">Room ID</label>
                    <input
                        id="room_id"
                        type="number"
                        name="room_id"
                        min="1"
                        value={form.room_id}
                        onChange={handleChange}
                        placeholder="Enter room ID"
                        required
                    />

                    <label htmlFor="check_in">Check-in Date</label>
                    <input
                        id="check_in"
                        type="date"
                        name="check_in"
                        value={form.check_in}
                        onChange={handleChange}
                        min={new Date().toISOString().split("T")[0]}
                        required
                    />

                    <label htmlFor="check_out">Check-out Date</label>
                    <input
                        id="check_out"
                        type="date"
                        name="check_out"
                        value={form.check_out}
                        onChange={handleChange}
                        min={form.check_in || new Date().toISOString().split("T")[0]}
                        required
                    />

                    <label htmlFor="guests">Number of Guests</label>
                    <select
                        id="guests"
                        name="guests"
                        value={form.guests}
                        onChange={handleChange}
                        required
                    >
                        {[1, 2, 3, 4, 5, 6].map((number) => (
                            <option key={number} value={number}>
                                {number} {number === 1 ? "Guest" : "Guests"}
                            </option>
                        ))}
                    </select>

                    <button className="primary-btn booking-submit" type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Confirm Booking"}
                    </button>

                    <p className="form-footnote">
                        Your booking is subject to availability and server confirmation.
                    </p>
                </form>
            </section>
        </div>
    );
}

export default Booking
