
import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer">

            <div className="footer-container">

                {/* Resort Information */}
                <div className="footer-column footer-about">
                    <h2>✦ ADITYA RESORT</h2>

                    <p>
                        Experience luxury, comfort and unforgettable
                        memories. Discover a peaceful stay with
                        exceptional hospitality at Aditya Resort.
                    </p>
                </div>

                {/* Quick Links */}
                <div className="footer-column">
                    <h3>Quick Links</h3>

                    <Link to="/">Home</Link>
                    <Link to="/about">About Us</Link>
                    <Link to="/rooms">Our Rooms</Link>
                    <Link to="/booking">Book a Room</Link>
                    <Link to="/my-bookings">My Bookings</Link>
                </div>

                {/* Contact Information */}
                <div className="footer-column">
                    <h3>Contact Us</h3>

                    <p>📍 Your Resort Location</p>
                    <p>📞 +91 XXXXX XXXXX</p>
                    <p>✉️ info@adityaresort.com</p>
                </div>

                {/* Social Media */}
                <div className="footer-column">
                    <h3>Follow Us</h3>

                    <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                        Instagram
                    </a>

                    <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
                        Facebook
                    </a>

                    <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
                        YouTube
                    </a>
                </div>

            </div>

            <div className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} Aditya Resort.
                    All Rights Reserved.
                </p>

                <p>Designed with ❤️ for a memorable stay.</p>
            </div>

        </footer>
    );
}

export default Footer;
