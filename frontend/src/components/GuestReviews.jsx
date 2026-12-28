import React, {useEffect, useRef, useState} from "react";
import sunset from "../photos/569600475.webp";
import "./GuestReviews.css";
import {listing as airbnb} from "./airbnb";

// Selected excerpts. The two platforms use different scoring scales.
const guests = [
    {name:"Saini", country:"India", month:"October 2024", nights:3, score:10,
     text:"The location is surrounded by scenic views, which makes it perfect for a peaceful getaway."},
    {name:"Rucha", airbnb:true, month:"September 2026", score:5,
     text:"The host was extremely responsive and suggested good places."},
    {name:"Sanjeev", country:"United States", month:"December 2025", nights:3, score:10,
     text:"Excellent ambience, stunning views and a sense of nostalgia that is unparalleled."},
    {name:"Nisitha", country:"India", month:"August 2024", nights:1, score:10,
     text:"We loved the stay and the complimentary food was just so homely"},
    {name:"Aneesh", airbnb:true, month:"November 2026", score:5,
     text:"The property was luxurious, beautifully maintained, and exceptionally clean."},
    {name:"Rajesh", country:"India", month:"October 2025", nights:2, score:10,
     text:"Host was really nice and caring, always there for any help or support needed."},
    {name:"Namitha", country:"India", month:"December 2025", nights:1, score:10,
     text:"We had an amazing stay. Clean rooms. All facilities were provided. Friendly staffs. It felt like home away from home."},
    {name:"Patel", country:"India", month:"October 2025", nights:1, score:8,
     text:"owners are very nice and cooperative persons."},
    {name:"Patush", airbnb:true, month:"August 2026", score:5, text:"Great Stay"},
    {name:"Jyothi", country:"India", month:"June 2024", nights:3, score:10,
     text:"The hosts were extremely warm and it felt like home away from home!"}
];
const reduce = "(prefers-reduced-motion: reduce)";
const listing = "https://www.booking.com/hotel/in/aadhya-home-stay-hampi.en-gb.html#tab-reviews";

function Control({label, path, onClick}){
    return <button type="button" aria-label={label} title={label} onClick={onClick}>
        <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={path}/>
        </svg>
    </button>;
}

export default function GuestReviews(){
    const stage=useRef(null);
    const start=useRef(null);
    const [slide,setSlide]=useState({index:0, direction:1});
    const current=guests[slide.index];
    const [reduced,setReduced]=useState(()=>window.matchMedia(reduce).matches);
    const [inView,setInView]=useState(false);
    const [visible,setVisible]=useState(()=>!document.hidden);
    const [touching,setTouching]=useState(false);
    const running=inView && visible && !reduced && !touching;


    function move(direction){
        setSlide(old=>({previous:old.index, index:(old.index+direction+guests.length)%guests.length, direction}));
    }
    useEffect(()=>{
        const motion=window.matchMedia(reduce);
        const update=()=>setReduced(motion.matches);
        const visibility=()=>setVisible(!document.hidden);
        const observer=new IntersectionObserver(([entry])=>setInView(entry.intersectionRatio>=.4), {threshold:[0,.4]});
        observer.observe(stage.current);
        document.addEventListener("visibilitychange",visibility);
        motion.addEventListener("change",update);
        return ()=>{
            observer.disconnect();
            document.removeEventListener("visibilitychange",visibility);
            motion.removeEventListener("change",update);
        };
    },[]);
    useEffect(()=>{
        if(!running) return;
        const timer=window.setTimeout(()=>move(1),7000);
        return ()=>window.clearTimeout(timer);
    },[running,slide]);

    function finish(e){
        setTouching(false);
        if(!start.current || e.touches.length) return;
        const dx=e.changedTouches[0].clientX-start.current.x;
        const dy=e.changedTouches[0].clientY-start.current.y;
        start.current=null;
        if(Math.abs(dx)>40 && Math.abs(dx)>1.3*Math.abs(dy)) move(dx<0?1:-1);
    }

    return <section className="guestBook" id="guest-reviews" tabIndex={-1}
        aria-roledescription="carousel" aria-labelledby="reviews-heading"
        
        onKeyDown={e=>{
            if(["ArrowLeft","ArrowRight"].includes(e.key)){
                e.preventDefault();
                move(e.key==="ArrowLeft"?-1:1);
            }
        }}>
        <img className="guestView" src={sunset} loading="lazy" alt="The wooden swing on the veranda at sunset"/>
        <div className="guestPanel" ref={stage}>
            <div className="guestHeader">
                <small>Guest reviews</small>
                <a href={current.airbnb?airbnb+"/reviews":listing} target="_blank" rel="noopener noreferrer">{current.airbnb?"Airbnb":"Booking.com"} <svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 14L14 2M3 2h11v11"/></svg></a>
            </div>
            <h2 id="reviews-heading">In our guests’ words</h2>
            <div className="guestWindow" aria-live={running?"off":"polite"} aria-atomic="true"
                onTouchStart={e=>{
                    setTouching(true);
                    const t=e.touches[0];
                    start.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null;
                }}
                onTouchCancel={()=>{start.current=null;setTouching(false)}}
                onTouchEnd={finish}>
                {guests.map((guest,i)=><div key={guest.name} role="group" aria-roledescription="slide"
                    aria-hidden={slide.index!==i}
                    aria-label={`${i+1} of ${guests.length}`}
                    className={"guestSlide "+(i===slide.index?"arrive":i===slide.previous?"depart":"")} style={{"--entry":slide.direction>0?"100%":"-100%"}}>
                    <blockquote>“{guest.text}”</blockquote>
                    <div className="guestByline">
                        <span className="guestInitial" aria-hidden="true">{guest.name[0]}</span>
                        <div><b>{guest.name}</b> · {guest.airbnb?"Airbnb":guest.country}
                            <div>{guest.nights ? guest.nights+(guest.nights===1?" night · ":" nights · "):""}{guest.month}</div>
                        </div>
                        <span className="guestScore" aria-label={guest.score+" out of "+(guest.airbnb?5:10)}>{guest.score}<span>/{guest.airbnb?5:10}</span></span>
                    </div>
                </div>)}
            </div>
            <div className="guestControls">
                <div className="guestSteps" aria-hidden="true">
                    {guests.map((item,i)=><span key={item.name} className={i===slide.index?"current":""}/>)}
                </div>
                <Control label="Previous review" path="M15 5l-7 7 7 7" onClick={()=>move(-1)}/>
                <Control label="Next review" path="M9 5l7 7-7 7" onClick={()=>move(1)}/>
            </div>
            <div className="guestSource">Selected reviews from Airbnb and Booking.com</div>
        </div>
    </section>;
}
