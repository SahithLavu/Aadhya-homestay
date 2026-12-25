
import React from "react";
import { Link } from "react-router-dom";
import "./Pages.css";

function Home() {
    const facilities = [
        { icon: "🏊", title: "Swimming Pool", text: "Relax and refresh in our beautiful swimming pool." },
        { icon: "🍽️", title: "Restaurant", text: "Enjoy delicious meals prepared by expert chefs." },
        { icon: "🛏️", title: "Luxury Rooms", text: "Experience comfort in our elegant rooms." },
        { icon: "🌳", title: "Nature & Garden", text: "Enjoy peaceful surroundings and beautiful gardens." }
    ];

    const featuredRooms = [
        {
            name: "Deluxe Room",
            price: "₹2,500",
            image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=900",
            description: "A comfortable room with modern facilities."
        },
        {
            name: "Luxury Suite",
            price: "₹4,500",
            image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900",
            description: "A spacious suite for a luxurious stay."
        },
        {
            name: "Family Room",
            price: "₹5,500",
            image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=900",
            description: "A perfect space for your family vacation."
        }
    ];

    return (
        <div className="resort-page">
            <section className="home-hero">
                <div className="hero-overlay">
                    <div className="hero-content">
                        <span className="hero-tag">WELCOME TO ADITYA RESORT</span>
                        <h1>Experience Luxury, Comfort & Nature</h1>
                        <p>
                            Escape your everyday routine and enjoy a peaceful,
                            unforgettable stay with us.
                        </p>
                        <div className="hero-buttons">
                            <Link to="/rooms" className="primary-btn">Explore Rooms</Link>
                            <Link to="/about" className="outline-btn">Discover More</Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="page-section welcome-section">
                <div className="section-heading">
                    <span>WELCOME</span>
                    <h2>Your Perfect Resort Getaway</h2>
                    <p>
                        Aditya Resort brings together comfortable accommodation,
                        excellent hospitality and relaxing experiences.
                    </p>
                </div>
                <div className="welcome-content">
                    <img
                        src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1000"
                        alt="Beautiful resort swimming pool"
                    />
                    <div>
                        <h3>Relax. Refresh. Reconnect.</h3>
                        <p>
                            Whether you are planning a family holiday, a romantic
                            escape or a relaxing weekend, Aditya Resort is a place
                            to make wonderful memories.
                        </p>
                        <Link to="/about" className="text-link">Learn About Us →</Link>
                    </div>
                </div>
            </section>

            <section className="page-section facilities-section">
                <div className="section-heading">
                    <span>OUR FACILITIES</span>
                    <h2>Everything You Need for a Perfect Stay</h2>
                </div>
                <div className="facility-grid">
                    {facilities.map((facility) => (
                        <div className="facility-card" key={facility.title}>
                            <div className="facility-icon">{facility.icon}</div>
                            <h3>{facility.title}</h3>
                            <p>{facility.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="page-section">
                <div className="section-heading">
                    <span>ACCOMMODATION</span>
                    <h2>Our Featured Rooms</h2>
                    <p>Find the perfect room for your next getaway.</p>
                </div>
                <div className="room-grid">
                    {featuredRooms.map((room) => (
                        <article className="room-card" key={room.name}>
                            <img src={room.image} alt={room.name} />
                            <div className="room-card-content">
                                <h3>{room.name}</h3>
                                <p>{room.description}</p>
                                <div className="room-card-bottom">
                                    <strong>{room.price} <small>/ night</small></strong>
                                    <Link to="/rooms">View Room</Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                <div className="center-button">
                    <Link to="/rooms" className="primary-btn">View All Rooms</Link>
                </div>
            </section>

            <section className="home-cta">
                <h2>Make Your Next Stay Special</h2>
                <p>Book your experience at Aditya Resort today.</p>
                <Link to="/booking" className="primary-btn">Book Your Stay</Link>
            </section>
        </div>
    );
}

export default Home;
