import React from "react";
import {Link} from "react-router-dom";
import {Mark} from "./Horizon";
import "./Footer.css";

import SocialLinks from "./SocialLinks";
export default function Footer(){
    return <footer className="sunFooter">
        <div className="sfInner">
            <div className="sfBrand"><Mark/><div>Aadhya Homestay<small>HAMPI · KARNATAKA</small></div></div>
            <SocialLinks/>
            <div className="sfBase"><span>© {new Date().getFullYear()} Aadhya Homestay</span>
                <Link to="/about">About our stay</Link><Link to="/rooms">Room &amp; prices</Link>
            </div>
        </div>
    </footer>;
}
