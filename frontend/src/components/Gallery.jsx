import React,{useEffect,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {photos as originals} from "./photos";
import {usePhotos,listing} from "./airbnb";
import "./Gallery.css";

function swipe(step) {
    let start;
    return {
        onTouchStart:e=>{start=e.touches.length===1 ? e.touches[0] : null;},
        onTouchEnd:e=>{
            if(!start || e.touches.length) return;
            const dx=e.changedTouches[0].clientX-start.clientX;
            const dy=e.changedTouches[0].clientY-start.clientY;
            if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3) step(dx<0?1:-1);
            start=null;
        }
    };
}
function Arrow({back=false}){
    return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={back?"M15 5l-7 7 7 7":"M9 5l7 7-7 7"}/>
    </svg>;
}
function Controls({step}){
    return <div className="photoArrows">
        <button type="button" aria-label="Previous photo" onClick={()=>step(-1)}><Arrow back/></button>
        <button type="button" aria-label="Next photo" onClick={()=>step(1)}><Arrow/></button>
    </div>;
}
function Viewer({items,initial,exit}){
    const dialog=useRef(null);
    const [index,setIndex]=useState(initial);
    const photo=items[index];
    const step=by=>setIndex(old=>(old+by+items.length)%items.length);
    useEffect(()=>{
        const modal=dialog.current;
        const overflow=document.body.style.overflow;
        document.body.style.overflow="hidden";
        modal.showModal();
        return ()=>{modal.close();document.body.style.overflow=overflow;};
    },[]);
    useEffect(()=>{
        dialog.current.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"nearest",inline:"center"});
    },[index]);
    return <dialog className="photoViewer" aria-label="Aadhya Homestay photos" ref={dialog}
        onCancel={exit} onKeyDown={e=>{
            if(e.key==="ArrowLeft")step(-1);
            if(e.key==="ArrowRight")step(1);
        }}>
        <div className="photoBar">
            <span>{photo.group} · {index+1} / {items.length}</span>
            <button type="button" aria-label="Close photos" onClick={exit}>×</button>
        </div>
        <div className="photoStage" {...swipe(step)}>
            <img referrerPolicy="no-referrer" src={photo.src} alt={photo.caption}/>
            <Controls step={step}/>
        </div>
        <div className="photoCaption" aria-live="polite">{photo.caption}</div>
        <div className="photoRail">
            {items.map((p,i)=><button key={i} type="button" aria-pressed={i===index}
                aria-label={p.caption} onClick={()=>setIndex(i)}>
                <img referrerPolicy="no-referrer" alt="" src={p.src} loading="lazy"/></button>)}
        </div>
    </dialog>;
}

export function Cover({home,plan}){
    const photos=usePhotos();
    const [index,setIndex]=useState(home?0:plan?1:3);
    const [open,setOpen]=useState(false);
    const step=by=>setIndex(i=>(i+by+photos.length)%photos.length);
    const photo=photos[index];
    return <header className="propertyIntro">
        <div className="coverGrid">
            <div className="heroText">
                <small>Hampi &nbsp; / &nbsp; Karnataka</small>
                <h1>{home?<>Wake up in <em>Hampi.</em></>:plan?"Plan your stay":"Room & prices"}</h1>
                <p>{home?"Start your morning on the veranda at Aadhya Homestay, with a view across the palms and fields to Hampi’s rocky hills.":"Choose dates and the number of guests sharing one room."}</p>
                {home && <div className="heroChoices">
                    <Link to="/rooms" className="ahAction">Room &amp; prices →</Link>
                    <button className="reviewsJump" type="button" onClick={()=>{
                        const panel=document.getElementById("guest-reviews");
                        if(!panel) return;
                        panel.focus({preventScroll:true});
                        const offset=(document.querySelector(".ahTop")?.offsetHeight || 0)+16;
                        window.scrollTo({top:panel.getBoundingClientRect().top+window.scrollY-offset,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
                    }}>
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="#ffd166" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1z"/></svg>
                        Guest reviews
                    </button>
                </div>}
            </div>
            <div className="photoCover" {...swipe(step)}>
                <button type="button" className="openCover" onClick={()=>setOpen(true)} aria-label="Open property photos">
                    <img referrerPolicy="no-referrer" src={photo.src} alt={photo.caption} fetchpriority="high"/>
                    <span className="photoBadge"><svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2" y="3" width="16" height="14" rx="3"/><path d="m3 14 5-5 4 4 2-2 4 4"/><circle cx="13" cy="7" r="1"/></svg>
                    View {photos.length} photos</span>
                </button>
                <Controls step={step}/>
                <span className="photoIndex" aria-live="polite">{index+1} / {photos.length}</span>
            </div>
        </div>
        {open && <Viewer items={photos} initial={index} exit={()=>setOpen(false)}/>}
    </header>;
}

export default function Gallery({children}){
    const photos=usePhotos();
    const [group,filter]=useState("All");
    const [index,show]=useState(null);
    const [expanded,expand]=useState(false);
    const items=group==="All"?photos:photos.filter(x=>group==="Airbnb"?x.airbnb:x.group===group);
    const groups=["All","Bedrooms","Garden","Views","Living spaces","Bathrooms"];
    if(photos.length>originals.length) groups.push("Airbnb");
    return <section className="propertyPhotos" id="gallery">
        <small>Aadhya Homestay</small>
        <h2>Explore the homestay</h2>
        {children}
        <div className="photoTabs" aria-label="Photo categories">
            {groups.map(name=><button type="button" key={name} aria-pressed={name===group}
                onClick={()=>{filter(name);expand(false);}}>{name}</button>)}
        </div>
        <div className="photoGrid">
            {items.slice(0,expanded?items.length:6).map((p,i)=><button key={p.src} type="button"
                onClick={()=>show(i)} aria-label={"Enlarge "+p.caption}>
                <img referrerPolicy="no-referrer" src={p.src} alt={p.caption} loading="lazy"/>
            </button>)}
        </div>
        {items.length>6 && <button type="button" className="expandPhotos" onClick={()=>{
            if(expanded)document.getElementById("gallery")?.scrollIntoView();
            expand(!expanded);
        }}>{expanded?"Show fewer photos":"Show all "+items.length+" photos"}</button>}
        <a className="tourLink" href={listing} target="_blank" rel="noopener noreferrer">See the home on Airbnb ↗</a>
        {index!==null && <Viewer items={items} initial={index} exit={()=>show(null)}/>}
    </section>;
}

const bedroomPhotos=originals.filter(p=>p.group==="Bedrooms");
export function RoomPhotos({position}){
    const [open,setOpen]=useState(false);
    const index=position%bedroomPhotos.length;
    const photo=bedroomPhotos[index];
    return <>
        <button className="roomPhoto" type="button" aria-label="Browse example bedrooms" onClick={()=>setOpen(true)}>
            <img referrerPolicy="no-referrer" src={photo.src} alt={photo.caption}/>
            <span>Example bedroom · {bedroomPhotos.length} photos</span>
        </button>
        {open && <Viewer items={bedroomPhotos} initial={index} exit={()=>setOpen(false)}/>}
    </>;
}
