
import React from "react";
import { Link } from "react-router-dom";
import "./Pages.css";

function About() {
    const amenities = [
        "Comfortable and spacious accommodation",
        "Restaurant and dining facilities",
        "Swimming pool and relaxation areas",
        "Friendly hospitality and guest support",
        "Beautiful outdoor surroundings",
        "Convenient facilities for families"
    ];

    return (
        <div className="resort-page">
            <section className="inner-hero about-hero">
                <div>
                    <span>GET TO KNOW US</span>
                    <h1>About Aditya Resort</h1>
                    <p>A place where comfort meets memorable experiences.</p>
                </div>
            </section>

            <section className="page-section welcome-content about-content">
                <img
                    src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1000"
                    alt="Aditya Resort style luxury hotel"
                />
                <div>
                    <span className="section-label">OUR STORY</span>
                    <h2>Welcome to Your Home Away From Home</h2>
                    <p>
                        Aditya Resort is designed to offer guests a relaxing
                        environment, comfortable accommodation and welcoming
                        hospitality.
                    </p>
                    <p>
                        Our goal is to make every visit special, whether you are
                        travelling with family, friends or enjoying a peaceful
                        break on your own.
                    </p>
                    <Link to="/rooms" className="primary-btn">Explore Our Rooms</Link>
                </div>
            </section>

            <section className="page-section about-values">
                <div className="section-heading">
                    <span>WHY CHOOSE US</span>
                    <h2>Our Promise to Every Guest</h2>
                </div>
                <div className="facility-grid">
                    <div className="facility-card">
                        <div className="facility-icon">🤝</div>
                        <h3>Warm Hospitality</h3>
                        <p>We aim to make every guest feel welcome and comfortable.</p>
                    </div>
                    <div className="facility-card">
                        <div className="facility-icon">✨</div>
                        <h3>Comfort</h3>
                        <p>Enjoy a relaxing atmosphere and thoughtfully designed spaces.</p>
                    </div>
                    <div className="facility-card">
                        <div className="facility-icon">🌿</div>
                        <h3>Peaceful Stay</h3>
                        <p>Take a break and enjoy time away from your busy routine.</p>
                    </div>
                </div>
            </section>

            <section className="page-section amenities-section">
                <div className="amenities-image">
                    <img
                        src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1000"
                        alt="Hotel resort amenities"
                    />
                </div>
                <div className="amenities-content">
                    <span className="section-label">OUR AMENITIES</span>
                    <h2>Designed Around Your Comfort</h2>
                    <ul>
                        {amenities.map((item) => (
                            <li key={item}>✓ {item}</li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="home-cta">
                <h2>We Look Forward to Welcoming You</h2>
                <p>Discover the comfort and hospitality of Aditya Resort.</p>
                <Link to="/booking" className="primary-btn">Book Your Stay</Link>
            </section>
        </div>
    );
}

export default About;
