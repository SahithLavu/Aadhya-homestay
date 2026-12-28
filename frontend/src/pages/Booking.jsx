import veranda from "../photos/aadhya-homes.webp";
import React, {useState} from "react";
import {Link,Navigate,useNavigate,useLocation} from "react-router-dom";
import {money,request,useList} from "./stay";
import "./Stay.css";
import {StayDates} from "./Welcome";

export default function Booking(){
    const location=useLocation(), navigate=useNavigate();
    const params=new URLSearchParams(location.search);
    const id=params.get("room_id");
    params.delete("room_id");
    const query=params.toString();
    const {rows,error,loading}=useList(id?"availability?"+query:"");
    const room=rows?.find(r=>String(r.id)===id);
    const [busy,setBusy]=useState(false);
    const [problem,setProblem]=useState("");
    if(!id) return <Navigate to="/rooms" replace/>;
    async function confirm(){
        if(busy || !room) return;
        setBusy(true);
        try {
            const result=await request("reserve",{
                method:"POST",headers:{"Content-Type":"application/json",
                    Authorization:"Bearer "+localStorage.getItem("access_token")},
                body:JSON.stringify({room_id:room.id, check_in:params.get("check_in"),
                    check_out:params.get("check_out"), guests:Number(params.get("guests")),quoted_total:room.total})
            });
            navigate("/my-bookings",{replace:true,state:{pending:result.id}});
        } catch(e){
            if(e.status===401){
                localStorage.removeItem("access_token");
                localStorage.removeItem("user");
                navigate("/login",{replace:true,state:{from:location}});
            } else setProblem(e.status && e.status<500 ? e.message :
                "We could not confirm the result. Check My Bookings before trying again.");
        } finally {setBusy(false);}
    }
    return <div className="ah trip"><section className="ahBody">
        <small>Hampi · Review → Payment → Welcome</small><h1>Your stay at Aadhya</h1>
        {loading ? <p>Checking availability…</p> : !room ?
            <p role="alert">{error?.message || "This room is no longer available for your dates."}</p> :
            <article className="tripCard">
                <img src={veranda} alt="Aadhya Homestay veranda"/>
                <div className="tripInfo">
                    <small>Your room</small>
                    <h2>{room.room_type}</h2>
                    <p>1 room · {params.get("guests")} {params.get("guests")==="1"?"guest":"guests"}</p>
                    <StayDates arrival={params.get("check_in")} departure={params.get("check_out")}/>
                    <div className="tripPrice">
                        <span>{money(room.price_per_night)} × {room.nights} {room.nights===1?"night":"nights"}</span>
                        <strong>{money(room.total)}</strong>
                    </div>
                    <p>We’ll hold your room for 15 minutes while you complete the test payment.</p>
                    <button onClick={confirm} disabled={busy||!!problem}>{busy?"Reserving…":"Hold for 15 minutes"}</button>
                </div>
            </article>}
        {problem && <p role="alert">{problem} <Link to="/my-bookings">My Bookings</Link></p>}
        <Link to={"/rooms?"+query}>← Change room or dates</Link>
    </section></div>;
}
