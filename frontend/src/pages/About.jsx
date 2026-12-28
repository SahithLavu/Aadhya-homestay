import React from "react";
import {Link} from "react-router-dom";
import Gallery from "../components/Gallery";
import {HostSocial} from "../components/Host";
import veranda from "../photos/aadhya-homes.webp";
import {listing} from "../components/airbnb";

const facilities=[
    ["Breakfast included","M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z M17 9h2a3 3 0 0 1 0 6h-2 M6 3v2M10 2v3M14 3v2"],
    ["Wi-Fi","M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-3.5 8 0M12 20h.1"],
    ["Air conditioning","M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4"],
    ["Free garage parking","M2 11l3-7h14l3 7v8H2zM2 11h20M6 15h2m8 0h2M4 19v2M20 19v2"],
    ["Equipped kitchen","M5 3v6q0 3 3 3t3-3V3 M8 3v18 M19 21V3q-5 3-4 11h4"],
    ["Washing machine","M4 2h16v20H4z M4 7h16 M7 4.5h1 M17 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M7 14q3-2 5 0t5 0"],
    ["Pets welcome","M7 15q5-9 10 0 5 8-5 5-10 3-5-5ZM7 6a1.7 2.5 0 1 0 3 0 1.7 2.5 0 1 0-3 0M14 6a1.7 2.5 0 1 0 3 0 1.7 2.5 0 1 0-3 0M2 11a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0M19 11a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0"],
    ["Caretaker support","M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7z"],
    ["Hot water","M4 20V7a4 4 0 0 1 8 0M7 12a5 5 0 0 1 10 0zM9 15v1M12 15v2M15 15v1M10 20v1M14 20v1"],
    ["Television","M2 4h20v14H2zM8 21h8M12 18v3"],
    ["Outdoor dining","M6 11h12M12 11v10M8 21h8M2 8v8h5v5M2 16v5M22 8v8h-5v5M22 16v5M12 3v4M9 5h6"],
    ["Garden swing","M2 3h20M6 3v12M18 3v12M3 15h18v4H3z"]
];

export default function About(){
    return <div className="ah aboutStay">
        <section className="hostLayout aboutWelcome">
            <div>
                <small>Shivapur · North of Hampi</small>
                <h1>About <em>Aadhya</em></h1>
                <p>Our ground-floor home sits beside paddy fields, near Anjanadri Betta and Sanapur Lake. Have breakfast together, then take your coffee out to the swing on the veranda.</p>
                <div className="aboutFacts">2 bedrooms <span>·</span> 3 beds <span>·</span> 2 bathrooms</div>
            </div>
            <img src={veranda} alt="Aadhya Homestay’s front lawn and covered veranda"/>
        </section>
        <section className="amenities">
            <small>Facilities</small>
            <h2>What’s at the homestay</h2>
            <p>These amenities are listed for an entire-home stay on Airbnb. Check with Sri Harsha about what’s included when booking an individual room.</p>
            <ul>{facilities.map(([name,path])=><li key={name}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
                {name}
            </li>)}</ul>
            <details>
                <summary>More about the house and arrival</summary>
                <p>The kitchen has a fridge, a cooker, an oven and a microwave. There’s also a kettle, a toaster and a rice cooker. Each bedroom has its own bathroom.</p>
                <p>Staff can help with check-in. Ask about terrace access before heading upstairs, as it depends on who’s staying there.</p>
                <p>Exterior cameras cover the entrances and rear corridor. Airbnb lists smoke and carbon monoxide alarms as unavailable.</p>
                <a href={listing} target="_blank" rel="noopener noreferrer">View the full Airbnb listing ↗</a>
            </details>
        </section>
        <Gallery/>
        <section className="stayStory">
            <h2>Plan your visit</h2>
            <Link className="ahAction" to="/rooms">Check dates and prices →</Link>
        </section>
        <HostSocial/>
    </div>;
}
