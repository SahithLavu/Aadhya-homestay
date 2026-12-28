import React from "react";
import {Link} from "react-router-dom";
import Gallery,{Cover} from "../components/Gallery";
import GuestReviews from "../components/GuestReviews";
import "./Stay.css";

const address = "Aadhya Homestay Hampi, Gvt, Huligi - Gangavathi Rd, Shivapur, Hampi, Karnataka 583234";
const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address);

export default function Home(){
    return <div className="ah visitHome">
        <address className="homeLocation">
            <a href={mapUrl}
                target="_blank" rel="noopener noreferrer" title="Show Aadhya Homestay on Google Maps">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z" fill="#ffdbc1"/>
                    <circle cx="12" cy="10" r="2.8" fill="#fff9f5"/>
                </svg>
                <span>{address}</span>
                <b>Show on Google Maps
                    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 14 14 2M3 2h11v11"/></svg>
                </b>
            </a>
        </address>
        <Cover home/>
        <Gallery>
            <p className="homeDetails">Aadhya is a two-bedroom home on the edge of the fields in Hampi. Inside, there’s a kitchen, a living area and air-conditioned bedrooms. Outside, the wooden swing on the veranda faces the hills. It’s a lovely spot to watch the sun go down.</p>
        </Gallery>
        <GuestReviews/>
        <section className="stayStory">
            <h2>When are you coming to Hampi?</h2>
            <Link className="ahAction" to="/rooms">Room &amp; prices →</Link>
        </section>
    </div>;
}
