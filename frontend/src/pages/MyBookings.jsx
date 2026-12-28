import React,{useState} from "react";
import Welcome from "./Welcome";
import {Link,useLocation} from "react-router-dom";
import {useList,money,request} from "./stay";
import "./Stay.css";

async function loadCheckout(){
    if(window.Razorpay) return;
    await new Promise((resolve,reject)=>{
        const script=document.createElement("script");
        script.src="https://checkout.razorpay.com/v1/checkout.js";
        script.onload=resolve;
        script.onerror=()=>reject(Error("Could not load checkout."));
        document.head.append(script);
    });
}

export default function MyBookings(){
    // Remember which reservation the guest is paying for.
    const location = useLocation();
    const [selected, select] = useState(location.state?.pending);
    const [version,refresh]=useState(0);
    const [busy,setBusy]=useState(false);
    const [message,setMessage]=useState("");
    const token=localStorage.getItem("access_token");
    const {loading,error,rows}=useList("mine?v="+version,token);
    const post=(id,action)=>request(id+"/"+action,{method:"POST",
        headers:{Authorization:"Bearer "+token}},"bookings");
    async function sync(id){
        select(id);
        setBusy(true);
        try{
            const data=await post(id,"sync");
            setMessage(data.payment_status==="paid"? "":
                data.payment_status==="review"?"Payment needs staff review. Do not pay again.":
                "Payment not yet verified. Refresh status before retrying.");
        }catch(e){setMessage(e.message);}
        finally{refresh(v=>v+1);setBusy(false);}
    }
    async function pay(id){
        select(id);
        setBusy(true);
        setMessage("");
        try{
            await loadCheckout();
            const options=await post(id,"order");
            new window.Razorpay({...options,name:"Aadhya Homestay",
                handler:()=>sync(id),modal:{ondismiss:()=>setBusy(false)}}).open();
        }catch(e){setMessage(e.message);setBusy(false);refresh(v=>v+1);}
    }
    const current = rows?.find(row => row.id === selected);
    return <div className="ah trip"><section className="ahBody">
        <small>AADHYA HOMESTAY · TEST MODE</small><h1>My bookings</h1>
        {current && <Welcome booking={current}/>}
        {current?.payment_status === "paid" && current.status === "pending" &&
            <p role="status">Payment received. Your reservation is still pending. Please don’t pay again.</p>}
        <p role="status">{message}</p>
        {loading && <p>Loading…</p>}
        {error && <p role="alert">{error.message}</p>}
        {rows?.length===0 && <p>No reservations yet.</p>}
        {rows?.filter(r => r !== current || r.status !== "confirmed" || r.payment_status !== "paid").map(r=><article key={r.id} className="ahRow">
            <small>#{r.id} · {r.status}</small><h3>Room type #{r.room_id} · {r.room_type}</h3>
            <p>{r.check_in} → {r.check_out} · {r.guests} guest(s)</p>
            <strong>{money(r.total_amount)}</strong><p>Payment · {r.payment_status}</p>
            {r.payment_status==="pending" && <>
                {r.status==="pending" && <>
                    <p>Hold ends {new Date(r.expires_at).toLocaleString()}</p>
                    <button disabled={busy} onClick={()=>pay(r.id)}>Pay in test mode</button>{" "}
                </>}
                <button disabled={busy} onClick={()=>sync(r.id)}>Check payment</button>
            </>}
            {["unknown","review"].includes(r.payment_status) && <p>Contact staff before paying.</p>}
        </article>)}
        <Link to="/rooms">Check availability →</Link>
    </section></div>;
}
