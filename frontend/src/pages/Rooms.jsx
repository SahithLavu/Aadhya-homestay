import React, {useEffect,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {day,today,money,useList} from "./stay";
import {RoomPhotos} from "../components/Gallery";
import "./Stay.css";

function Icon({people=false}){
    return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor"
        fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
        {people ? <><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-8 14-8 14 0m-1-15a3 3 0 0 1 0 6m2 3q5 1 5 6"/></> :
        <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h2"/></>}
    </svg>;
}
function validDate(s){
    return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && day(s,0)===s;
}
export default function Rooms({plan=false,home=false}){
    const [params,setParams]=useSearchParams();
    return <Search key={plan?params.toString():"prices"} {...{home,plan,params,setParams}}/>;
}

function Search({home,plan,params,setParams}){
    const now=today();
    const initial=params.get("check_in");
    const first=validDate(initial) && initial>=now ? initial : now;
    const last=params.get("check_out");
    const [start,setStart]=useState(first);
    const [end,setEnd]=useState(validDate(last)&&last>first ? last : day(first,1));
    const [guests,setGuests]=useState(/^[1-9]\d?$/.test(params.get("guests")) ? params.get("guests") : "2");
    const [round,refresh]=useState(0);
    const [edited,edit]=useState(false);
    const query=new URLSearchParams({check_in:start,check_out:end,guests}).toString();
    const invalid=!validDate(start)||start<now ? "Choose a check-in date from today onwards."
        : !validDate(end)||end<=start ? "Check-out must be after check-in."
        : !/^[1-9]\d?$/.test(guests) ? "Enter a guest count from 1 to 99." : "";
    // Keep inputs mounted while replacing the URL so a guest can continue typing.
    useEffect(()=>{
        if(plan || !edited || invalid) return;
        const timer=setTimeout(()=>{
            if(params.toString()!==query) setParams(query,{replace:true});
            edit(false);
        },300);
        return ()=>clearTimeout(timer);
    },[plan,edited,invalid,params,query,setParams]);
    const {loading,error,rows}=useList(!edited && !invalid ? "availability?"+query+"&refresh="+round : "");
    const dateLabel=s=>new Date(s+"T00:00:00Z").toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"UTC"});
    function submit(e){
        e.preventDefault();
        if(!plan) return;
        if(params.toString()!==query) setParams(query);
        else {edit(false);refresh(n=>n+1);}
        requestAnimationFrame(()=>document.getElementById("rates")?.scrollIntoView({block:"start"}));
    }
    return <div className="ah">
        <header className="stayRatesTitle">
            <small>Aadhya Homestay · Hampi</small>
            <h1>{plan?"Plan your stay":"Room & prices"}</h1>
            <p>{plan?"Choose your dates and the number of guests sharing one room.":"Prices update automatically when you change the dates or guest count."}</p>
        </header>
        <form id="availability" className={plan?"ahSearch":"ahSearch autoPrices"} onSubmit={submit} onChange={()=>edit(true)}>
            <label><span><Icon/>Check-in</span><input type="date" required min={now} value={start} onChange={e=>{
                const value=e.target.value;setStart(value);
                if(value && end<=value)setEnd(day(value,1));
            }}/></label>
            <label><span><Icon/>Check-out</span><input type="date" required min={day(start||now,1)} value={end}
                onChange={e=>setEnd(e.target.value)}/></label>
            <div className="occupancy">
                <label htmlFor="guests"><span><Icon people/>Guests · 1 room</span></label>
                <div className="counter">
                    <button type="button" aria-label="Remove guest" disabled={Number(guests)<=1} onClick={()=>{edit(true);setGuests(String(Number(guests)-1));}}>−</button>
                    <input id="guests" type="number" min="1" max="99" required value={guests} onChange={e=>setGuests(e.target.value)}/>
                    <button type="button" aria-label="Add guest" disabled={Number(guests)>=99} onClick={()=>{edit(true);setGuests(String(Number(guests)+1));}}>+</button>
                </div>
            </div>
            {plan && <button disabled={!!loading}>{loading?"Checking…":"Check availability"} <span aria-hidden="true"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" style={{verticalAlign:"middle"}} stroke="currentColor" strokeWidth="1.8" fill="none"><path d="M4 16 16 4M4 4h12v12"/></svg></span></button>}
        </form>

        <section id="rates" className="ahBody" aria-live="polite">
            <small>Room &amp; prices</small>
            <div className="rateHeading"><h2>{home?"Choose your room":"Available stays"}</h2>
                {!edited && !invalid && <span>{dateLabel(start)} – {dateLabel(end)} · {guests} {guests==="1"?"guest":"guests"}</span>}
            </div>
            {invalid && <p role="alert">{invalid}</p>}
            {edited && !invalid && <p>{plan?"Submit your changes to see updated prices.":"Updating prices…"}</p>}
            {loading && <p>Checking available rooms…</p>}
            {error && <div role="alert"><p>{error.message}</p><button type="button" onClick={()=>refresh(n=>n+1)}>Try again</button></div>}
            {rows?.length===0 && <p>No rooms match this search. Try different dates or fewer guests.</p>}
            <div className="rateGrid">
            {rows?.map((r,i)=><article className="rateTile" key={r.id}>
                <RoomPhotos position={Number(r.id)-1}/>
                <div className="rateTop"><span><Icon people/> Up to {r.capacity} {r.capacity===1?"guest":"guests"}</span><b>{r.remaining} available</b></div>
                <h3>{r.room_type}</h3>
                <p>{r.description}</p>
                <div className="rateDivider"/>
                <span>{money(r.price_per_night)} / night × {r.nights} night{r.nights!==1?"s":""}</span>
                <strong>{money(r.total)} <span>total</span></strong>
                <Link className="ahAction" to={"/booking?"+query+"&room_id="+r.id}>Reserve room →</Link>
            </article>)}
            </div>
        </section>

    </div>;
}
