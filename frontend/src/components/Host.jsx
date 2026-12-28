import React,{useState} from "react";
import {Link} from "react-router-dom";
import {listing,portrait} from "./airbnb";
import SocialLinks from "./SocialLinks";
import "./Host.css";

const publicPhone=(import.meta.env.VITE_HOST_PHONE || "").trim();
const publicEmail=(import.meta.env.VITE_HOST_EMAIL || "").trim();

function DirectContact(){
    const dial=publicPhone.replace(/[ ()-]/g,"");
    const phoneOK=/^\+?[0-9]{7,15}$/.test(dial);
    const emailOK=!/@example\.com$/i.test(publicEmail) && /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(publicEmail);
    const gmailCompose=emailOK
        ? "https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(publicEmail)
        : null;
    const entries=[
        {name:"Phone",placeholder:"+91 XXXXX XXXXX",value:phoneOK?publicPhone:null,url:phoneOK?"tel:"+dial:null,
         icon:<path d="M7 3H4a2 2 0 0 0-2 2c0 9 8 17 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a17 17 0 0 1-7-7l2-2z"/>},
        {name:"Email",placeholder:"host@example.com",value:emailOK?publicEmail:null,url:gmailCompose,newTab:true,
         icon:<><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></>}
    ];
    return <address className="hostContacts" aria-label="Contact Sri Harsha">
        {entries.map(({name,value,url,newTab,icon,placeholder})=>{
            const content=<>
                <span className="contactIcon"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none" aria-hidden="true">{icon}</svg></span>
                <span><span className="contactLabel">{name}{!url && " · Coming soon"}</span>{value || placeholder}</span>
            </>;
            return url ? <a className="contactLine" key={name} href={url} target={newTab?"_blank":undefined}
                rel={newTab?"noopener noreferrer":undefined}>{content}</a>
                : <div className="contactLine" key={name}>{content}</div>;
        })}
    </address>;
}

function StayQuestions(){
    return <section className="stayQuestions" aria-labelledby="questionsHeading">
        <h2 id="questionsHeading">Most travellers ask about</h2>
        <div className="questionGrid">
            <article>
                <h3><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>Getting there</h3>
                <p>Free parking is available on the premises.</p>
                <dl className="stayTimes">
                    <div><dt>Check-in</dt><dd>From 12:00 pm</dd></div>
                    <div><dt>Check-out</dt><dd>By 10:00 am</dd></div>
                </dl>
            </article>
            <article>
                <h3><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 10h18M8 15l3 3 5-5"/></svg>Price and availability</h3>
                <p>Save <b>10%</b> on stays longer than a week or <b>20%</b> on stays longer than a month.</p>
                <p>Cancel at least <b>5 days before check-in</b> for a full refund. If you cancel later but before check-in, you’ll receive a 50% refund minus the first night and the service fee.</p>
                <Link to="/rooms">Room &amp; prices →</Link>
            </article>
        </div>
    </section>;
}

export function HostCard(){
    const [loaded,setLoaded]=useState(false);
    return <section className="hostCard" aria-labelledby="meetHost">
        <small id="meetHost">Meet your host</small>
        <div className="hostIdentity">
            <div className="hostFace">
                <span aria-hidden="true">SH</span>
                <img src={portrait} alt="Sri Harsha" referrerPolicy="no-referrer" onLoad={()=>setLoaded(true)}
                    onError={()=>setLoaded(false)} style={{opacity:loaded?1:0}}/>
            </div>
            <div><h2>Sri Harsha</h2>
                <a className="hostBadge" href={listing} rel="noopener noreferrer" target="_blank">
                    <svg width="17" height="19" viewBox="0 0 20 22" aria-hidden="true" fill="currentColor">
                        <path d="M3 2h14l-4 7H7z"/><circle cx="10" cy="14" r="7"/>
                        <path d="m10 9.5 1.3 2.9 3.1.3-2.3 2 .8 3.1-2.9-1.6-2.9 1.6.8-3.1-2.3-2 3.1-.3z" fill="white"/>
                    </svg>Airbnb Superhost
                </a>
            </div>
        </div>
        <dl className="hostNumbers">
            <div><dt>Reviews</dt><dd>72</dd></div>
            <div><dt>Host rating</dt><dd>4.94<span>/5</span></dd></div>
            <div><dt>Years hosting</dt><dd>3</dd></div>
        </dl>
        <DirectContact/>
    </section>;
}

export function HostSocial(){
    return <div className="aboutSocial">
        <h3>Follow Aadhya Homestay</h3>
        <SocialLinks/>
    </div>;
}

export function Host(){
    return <div className="ah hostProfile">
        <div className="hostLayout">
            <section className="profileWelcome">
                <small>Aadhya Homestay · Hampi</small>
                <h1>Your host <em>in Hampi</em></h1>
                <p>Ask Sri Harsha about directions, sleeping arrangements or arriving with a group.</p>
                <Link className="ahAction" to="/my-bookings">{localStorage.getItem("access_token")?"My bookings":"Sign in to view bookings"}</Link>
                <Link className="hostMore" to="/about">Explore the facilities →</Link>
            </section>
            <HostCard/>
        </div>
        <StayQuestions/>
        <HostSocial/>
    </div>;
}
