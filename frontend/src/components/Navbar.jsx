import React, {useState} from "react";
import {Link, NavLink, useNavigate, useLocation} from "react-router-dom";

import logo from "../assets/aadhya-logo.png";

export default function Navbar() {
    const navigate = useNavigate();
    const [busy,setBusy] = useState(false);
    const token = localStorage.getItem("access_token");
    let user;
    try { user = JSON.parse(localStorage.getItem("user")); } catch { user = null; }

    async function logout() {
        if (busy) return;
        setBusy(true);
        const api = import.meta.env.DEV ? "http://localhost:8000" :
            (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
        try {
            if (!api) throw Error("Missing API URL");
            const response = await fetch(api+"/auth/logout", {
                method:"POST", headers:{Authorization:"Bearer "+token},
                signal:AbortSignal.timeout(10000)
            });
            if (!response.ok && response.status!==401) throw Error("Logout unavailable");
        } catch {
            window.alert("Signed out locally. Server logout could not be confirmed.");
        } finally {
            if(localStorage.getItem("access_token")===token){
                localStorage.removeItem("access_token");
                localStorage.removeItem("user");
            }
            setBusy(false);
            navigate("/",{replace:true});
        }
    }
    const {pathname,search}=useLocation();
    React.useEffect(()=>{if(!search)window.scrollTo(0,0)},[pathname,search]);
    const active = pathname==="/host"?3:pathname==="/about"?-1:
        ["/plan","/booking","/my-bookings"].includes(pathname)?2:pathname==="/rooms"?1:0;
    const tabs = [["Home","/"],["Rooms","/rooms"],["Book","/plan"],["Host","/host"]];
    return <><header className="ahTop">
        <Link className="ahWord" to="/" aria-label="Aadhya Homestay home">
            <span className="ahBrandMark"><img src={logo} alt=""/></span>
            <span>Aadhya<small>HOMESTAY</small></span>
        </Link>
        <nav aria-label="Main">
            <NavLink to="/" end>Home</NavLink>
            
            <NavLink to="/rooms">Room &amp; prices</NavLink>
            <NavLink className="ahAbout" to="/about">About</NavLink>
            <NavLink to="/host">Host</NavLink>
            {token && <><NavLink to="/my-bookings">My Bookings</NavLink>
                {user?.full_name && <span>Hi, {user.full_name}</span>}
                <button disabled={busy} onClick={logout}>{busy?"Signing out…":"Logout"}</button></>}
        </nav>
        <Link className="ahFind" to="/plan">Plan a stay <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" style={{verticalAlign:"middle"}} stroke="currentColor" strokeWidth="1.8" fill="none"><path d="M4 16 16 4M4 4h12v12"/></svg></Link>
    </header>
    <nav className="sunDock" aria-label="Mobile navigation">
        <i aria-hidden="true" style={{opacity:active<0?0:1,transform:'translateX('+active*100+'%)'}}/>
        {tabs.map(([name,path],n)=><Link key={name} to={path} aria-current={active===n?"page":undefined}>
            {icons[n]}{name}
        </Link>)}
    </nav></>;
}

const icons=[
<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#fff9de" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"><defs><linearGradient id="g0" x2="0.6" y2="1"><stop stopColor="white"/><stop offset=".55" stopColor="#ffedce"/><stop offset="1" stopColor="#c99659"/></linearGradient><linearGradient id="t0" x2=".5" y2="1"><stop stopColor="#FFD166"/><stop offset=".6" stopColor="#ff9c4d"/><stop offset="1" stopColor="#913621"/></linearGradient></defs><path d="M9 22V41H39V22" fill="url(#g0)"/><path d="M3 23L24 5L45 23L40 27L24 14L8 27Z" fill="url(#t0)"/><path className="move" d="M19 41V28Q24 22 29 28V41Z" fill="#ffcc74"/></svg>,
<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#fff9de" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"><defs><linearGradient id="g1" x2="0.6" y2="1"><stop stopColor="white"/><stop offset=".55" stopColor="#ffedce"/><stop offset="1" stopColor="#c99659"/></linearGradient><linearGradient id="t1" x2=".5" y2="1"><stop stopColor="#FFD166"/><stop offset=".6" stopColor="#ff9c4d"/><stop offset="1" stopColor="#913621"/></linearGradient></defs><rect x="5" y="10" width="38" height="26" rx="5" fill="url(#t1)"/><g className="move" fill="url(#g1)"><rect x="8" y="15" width="15" height="11" rx="4"/><rect x="25" y="15" width="15" height="11" rx="4"/></g><path fill="url(#g1)" d="M7 24H41L46 35V40H2V35Z"/><path d="M3 34H45"/></svg>,
<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#fff9de" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"><defs><linearGradient id="g2" x2="0.6" y2="1"><stop stopColor="white"/><stop offset=".55" stopColor="#ffedce"/><stop offset="1" stopColor="#c99659"/></linearGradient><linearGradient id="t2" x2=".5" y2="1"><stop stopColor="#FFD166"/><stop offset=".6" stopColor="#ff9c4d"/><stop offset="1" stopColor="#913621"/></linearGradient></defs><rect x="6" y="9" width="36" height="33" rx="7" fill="url(#t2)"/><rect className="move" x="6" y="17" width="36" height="25" rx="6" fill="url(#g2)"/><path d="M15 5V13M33 5V13" strokeWidth="4"/><path d="M17 29L22 34L32 24" stroke="#973d21" strokeWidth="3.5" fill="none"/></svg>,
<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#fff9de" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"><defs><linearGradient id="g3" x2="0.6" y2="1"><stop stopColor="white"/><stop offset=".55" stopColor="#ffedce"/><stop offset="1" stopColor="#c99659"/></linearGradient><linearGradient id="t3" x2=".5" y2="1"><stop stopColor="#FFD166"/><stop offset=".6" stopColor="#ff9c4d"/><stop offset="1" stopColor="#913621"/></linearGradient></defs><g className="move"><circle cx="24" cy="14" r="10" fill="url(#g3)"/><path d="M6 41Q7 27 24 27T42 41Z" fill="url(#t3)"/></g></svg>
];
