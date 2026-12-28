import React from "react";
import {Link} from "react-router-dom";
import {money} from "./stay";
import swing from "../photos/570357285.webp";
import "./Welcome.css";

const address = "Aadhya Homestay Hampi, Gvt, Huligi - Gangavathi Rd, Shivapur, Hampi, Karnataka 583234";
const directions = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address);

// Treat dates as calendar days, even if the guest is overseas.
function date(value) {
    return new Date(value + "T00:00:00Z").toLocaleDateString("en-IN", {
        timeZone: "UTC", day: "numeric", month: "short", year: "numeric"
    });
}

export function StayDates({arrival, departure}) {
    return <div className="tripDates">
        <div><small>Check-in</small><b>{date(arrival)}</b>From 12 pm</div>
        <div><small>Check-out</small><b>{date(departure)}</b>By 10 am</div>
    </div>;
}

export default function Welcome({booking}) {
    // Only show this card for a completed reservation returned by the server.
    const isConfirmed =
        booking.status === "confirmed" &&
        booking.payment_status === "paid";

    if (!isConfirmed) return null;

    return <article className="tripCard" role="status">
        <img src={swing} alt="The veranda swing at Aadhya Homestay"/>
        <div className="tripInfo">
            <small><span className="tripTick" aria-hidden="true">✓</span> Test booking confirmed</small>
            <h2>See you in Hampi!</h2>
            <p>Thank you for choosing Aadhya Homestay. We can’t wait to welcome you. For your first sunset, try the swing on the veranda.</p>
            <b>#{booking.id} · {booking.room_type} · {booking.guests} {booking.guests === 1 ? "guest" : "guests"}</b>
            <StayDates arrival={booking.check_in} departure={booking.check_out}/>
            <p>Test payment verified · {money(booking.total_amount)}</p>
            <a className="ahAction" href={directions} target="_blank" rel="noreferrer">Get directions ↗</a>
            <Link className="tripHost" to="/host">Meet your host</Link>
        </div>
    </article>;
}
