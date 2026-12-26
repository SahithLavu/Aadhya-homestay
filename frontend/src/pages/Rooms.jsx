
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Pages.css";

const API = import.meta.env.DEV
    ? "http://localhost:8000"
    : import.meta.env.VITE_API_URL;

// Different premium room images
const roomImages = {
    "Deluxe Room":
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&auto=format&fit=crop&q=85",

    "Luxury Suite":
        "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&auto=format&fit=crop&q=85",

    "Family Room":
        "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000&auto=format&fit=crop&q=85",

    "Executive Room":
        "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1000&auto=format&fit=crop&q=85",
};

const fallbackImages = [
    "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1000&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1000&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=1000&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1000&auto=format&fit=crop&q=85",
];

function Rooms() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const response = await fetch(`${API}/rooms/`);

                if (!response.ok) {
                    throw new Error("Unable to load rooms.");
                }

                const data = await response.json();

                const roomList = Array.isArray(data)
                    ? data
                    : data.rooms || [];

                setRooms(roomList);
            } catch (err) {
                console.error("Rooms API error:", err);
                setError(
                    "Unable to load rooms. Please check your server connection."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchRooms();
    }, []);

    const getRoomImage = (room, index) => {
        return (
            roomImages[room.room_type || room.name] ||
            room.image ||
            fallbackImages[index % fallbackImages.length]
        );
    };

    return (
        <div className="resort-page">

            {/* HERO SECTION */}
            <section className="inner-hero rooms-hero">
                <div>
                    <span>EXPERIENCE LUXURY & COMFORT</span>
                    <h1>Our Rooms & Suites</h1>
                    <p>
                        Beautiful spaces, exceptional comfort and
                        unforgettable resort experiences.
                    </p>
                </div>
            </section>

            {/* ROOMS SECTION */}
            <section className="page-section">

                <div className="section-heading">
                    <span>OUR ACCOMMODATION</span>
                    <h2>Find Your Perfect Stay</h2>
                    <p>
                        Discover thoughtfully designed rooms
                        for every kind of traveller.
                    </p>
                </div>

                {loading && (
                    <p className="info-message">
                        Loading our beautiful rooms...
                    </p>
                )}

                {error && (
                    <p className="info-message">
                        {error}
                    </p>
                )}

                {!loading && !error && rooms.length === 0 && (
                    <p className="info-message">
                        No rooms are currently available.
                    </p>
                )}

                <div className="room-grid">

                    {rooms.map((room, index) => {
                        const roomName =
                            room.room_type || room.name || "Resort Room";

                        const roomPrice =
                            room.price_per_night ?? room.price ?? 0;

                        const roomCapacity =
                            room.capacity || room.max_guests || 2;

                        return (
                            <article
                                className="room-card"
                                key={room.id}
                            >
                                <div className="room-image-wrapper">
                                    <img
                                        src={getRoomImage(room, index)}
                                        alt={`${roomName} at Aditya Resort`}
                                        loading="lazy"
                                    />

                                    <span className="room-image-label">
                                        ADITYA RESORT
                                    </span>
                                </div>

                                <div className="room-card-content">

                                    <h3>{roomName}</h3>

                                    <p>
                                        {room.description ||
                                            "Enjoy a relaxing stay with modern amenities and exceptional comfort."}
                                    </p>

                                    <div className="room-details">
                                        <span>
                                            👥 {roomCapacity} Guests
                                        </span>

                                        <span>
                                            ✨ Premium Comfort
                                        </span>
                                    </div>

                                    <div className="room-card-bottom">

                                        <strong>
                                            ₹{Number(roomPrice).toLocaleString("en-IN")}
                                            <small> / night</small>
                                        </strong>

                                        <Link
                                            to="/booking"
                                            state={{
                                                roomId: room.id,
                                                roomName: roomName,
                                            }}
                                        >
                                            Book Now →
                                        </Link>

                                    </div>
                                </div>
                            </article>
                        );
                    })}

                </div>
            </section>

            {/* CALL TO ACTION */}
            <section className="home-cta">
                <h2>Your Perfect Stay Awaits</h2>

                <p>
                    Experience comfort, luxury and memorable
                    moments at Aditya Resort.
                </p>

                <Link
                    to="/booking"
                    className="primary-btn"
                >
                    Book Your Stay
                </Link>
            </section>

        </div>
    );
}

export default Rooms;
