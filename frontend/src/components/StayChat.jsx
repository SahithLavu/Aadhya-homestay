import {request,money,today,day} from "../pages/stay";
import React,{useState,useRef,useEffect} from "react";
import {Link} from "react-router-dom";
import {Mark} from "./Horizon";
import photo from "../photos/570357285.webp";
import "./StayChat.css";

const address="Aadhya Homestay Hampi, Gvt, Huligi - Gangavathi Rd, Shivapur, Hampi, Karnataka 583234";
const host=["Ask Sri Harsha","/host"], rooms=["Explore rooms","/rooms"];
const answers=[
 [/contact|phone|call|email|whatsapp|speak|human|message/,"Sri Harsha is your host. Check the Host page for contact options. If you booked through Airbnb or Booking.com, you can also message him through your reservation.",host],
 [/negative|complaint|downsides?|bad review|dislike|problem|bathroom|shower/,"Todkar (7/10, Dec 2024) liked the space and support but found two bathrooms inconvenient for seven people. They also said water spread across the bathroom after showers. Ask the host about the current setup.",host],
 [/host|harsha|owner/,"Sri Harsha hosts Aadhya Homestay. His profile lists him as an Airbnb Superhost with 72 reviews and a 4.94/5 average.\n\nRajesh wrote, “Host was really nice and caring, always there for any help or support needed.”",["Meet Sri Harsha","/host"]],
 [/famil|kids|children|group/,"Families have mentioned spacious rooms and helpful staff. Todkar recommended the space for four or five people, but found two bathrooms inconvenient for seven. Check room capacity for your group.",rooms],
 [/review|rating|feedback|testimonial|guests say|experience/,"Guests often mention the views, clean rooms and warm hosts. Here are two Booking.com excerpts.\n\n“Excellent ambience, stunning views and a sense of nostalgia that is unparalleled.”\nSanjeev · 10/10 · Dec 2025\n\n“The hosts were extremely warm and it felt like home away from home!”\nJyothi · 10/10 · Jun 2024",["Any downsides?","more"]],
 [/early|late check|extra bed|airport|pickup|pick up|wheelchair|swimming|pool|allerg|alcohol|smok|lunch|dinner|vegan/,"I don’t have a confirmed answer for that request. Please check with Sri Harsha before making plans.",host],
 [/check *in|check *out|arrival|departure|timing/,"Check-in starts at noon and checkout is by 10 am, both in Hampi local time."],
 [/where|locat|address|direction|map|reach/ ,address,["Open Google Maps","https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address)]],
 [/park|garage/,"Free parking is available on the premises."],
 [/breakfast|food|meal/,"The homestay lists breakfast as included. Namitha wrote, “The breakfast was too good.” Ask Sri Harsha about specific dietary needs.",host],
 [/pets?|dogs?|cats?/,"Pets are welcome according to the property’s facilities list. Check any restrictions or fees with Sri Harsha.",host],
 [/cancel|refund/,"The listed policy offers a full refund up to 5 days before check-in. After that, cancelling before check-in gives a 50% refund minus the first night and service fee. Check the terms on your reservation for your exact refund."],
 [/discount|weekly|monthly/,"The listed discount is 10% for stays longer than a week or 20% for stays longer than a month. Confirm the final rate when booking.",rooms],
 [/my booking|my reservation|my payment|payment status/,"I can’t access personal reservations. Sign in to see your bookings.",["My bookings","/my-bookings"]],
 [/price|cost|tariff|rates?|available|availability|book|room|night|guests?|charge/,"Choose your dates and guest count on the Rooms page to see matching stays. I can’t confirm live prices or reserve a room in chat.",rooms],
 [/facilit|amenit|wi *fi|internet|kitchen|air condition|\bac\b|hot water|washing|caretaker|television/,"Facilities include Wi-Fi, air conditioning, an equipped kitchen, a washing machine, hot water, TV, caretaker support and free parking.",["See facilities","/about"]],
 [/^(hi|hello|hey|help)\b/,"Hello! What would you like to know about your stay in Hampi?"],
 [/thank/,"You’re very welcome. Enjoy Hampi!"]
];
function answer(question){
 const q=question.toLowerCase().replace(/[-_]/g," ");
 if(/password|\botp\b|card number|\bpin\b/.test(q))return ["Please keep passwords, OTPs and payment details private."];
 const matches=answers.filter(([pattern])=>pattern.test(q));
 if(!matches.length)return ["I’m not sure about that. I can help with guest reviews, amenities, the host or check-in times. For anything else, please ask Sri Harsha.",host];
 const [,text,link]=matches[0];
 const extra=matches.slice(1).find(item=>[answers[6],answers[8],answers[9]].includes(item));
 return [text+(extra?"\n\n"+extra[1]:""),link];
}
const ideas=["Room prices","Guest reviews","Meet the host","Check-in & out","Facilities","Directions"];
export default function StayChat({initial=false}){
 const [messages,set]=useState([]),dialog=useRef(),log=useRef(),input=useRef();
 useEffect(()=>{if(initial)dialog.current.showModal()},[initial]);
 useEffect(()=>{log.current.scrollTop=log.current.scrollHeight},[messages]);
 const [busy,wait]=useState(false),[dates,pick]=useState(false);
 const sequence=useRef(0);
 useEffect(()=>{log.current.scrollTop=log.current.scrollHeight},[busy,dates]);
 function reset(){
  sequence.current++;
  set([]);wait(false);pick(false);input.current.value="";
 }
 async function run(q,work){
  if(busy)return;
  const id=++sequence.current;
  pick(false);wait(true);
  set(m=>[...m.slice(-38),[q]]);
  const result=await work();
  if(id!==sequence.current)return;
  set(m=>[...m,result]);
  pick(result[2]==="dates");wait(false);
 }
 function ask(s){
  const q=s.trim();if(!q||busy)return;
  input.current.value="";
  if(/\b(otp|password|pin|cvv)\b|(?:\d[ -]?){10,}/i.test(q)){
   run("Private details hidden",async()=>["Please keep personal and payment information out of chat."]);return;
  }
  run(q,async()=>{
   const lower=q.toLowerCase();
   if(/^(bye|goodbye|see you|good night)[!. ]*$/.test(lower))return ["Goodbye! We hope to see you in Hampi."];
   if(/\b(waterfalls?|attractions?|sightseeing|places to visit)\b/.test(lower))return ["For a day in Hampi, you could ask Sri Harsha about Virupaksha Temple and the Stone Chariot at Vittala Temple. I don’t have verified waterfall routes or current access details.",host];
   if(/my booking|my reservation|payment|refund|cancel|discount|weekly|monthly/.test(lower))return answer(q);
   if(/\b(prices?|costs?|rates?|tariff|availability|vacancy|booking|reserve|book|how much)\b|rooms? available|available rooms?/i.test(q))
    return ["Choose dates and guests for one room. I’ll check the current rates.",null,"dates"];
   if(/\b(pool|swimming|roof\w*|covered|shaded|ev|charging|security|guarded|speed|mbps|garage)\b/i.test(q))return ["I don’t have that specific detail. Please check with Sri Harsha.",host];
   if(/contact|call|whatsapp|complaint|negative|downside|family|families|bathroom|early|late check|breakfast|meal|facilit|amenit|direction|location|address|\bmap\b|\bpets?\b|\bdogs?\b|\bcats?\b|kitchen|check-in & out|^thanks|^hello$|^hi$/.test(lower))return answer(q);
   const base=import.meta.env.DEV?"http://127.0.0.1:8001":import.meta.env.VITE_CHAT_URL;
   if(!base)return answer(q);
   try{
    const res=await fetch(base+"/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q}),signal:AbortSignal.timeout(9000)});
    if(!res.ok)throw Error();
    const data=await res.json();
    if(typeof data.answer!=="string")throw Error();
    if(data.topic==="reviews"||lower==="guest reviews")return answer("reviews");
    if(data.topic==="host"||lower==="meet the host")return answer("host");
    return [data.answer,data.topic?null:host];
   }catch{
    const [text,link]=answer(q);
    return ["Using the offline FAQ. "+text,link];
   }
  });
 }
 function search(e){
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  const start=data.get("check_in"),end=data.get("check_out"),guests=data.get("guests");
  const params=new URLSearchParams(data).toString();
  run(start+" → "+end+" · "+guests+" guest(s)",async()=>{
   if(start<today()||end<=start)return ["Choose a future checkout after your arrival.",null,"dates"];
   try{
    const rows=await request("availability?"+params,{signal:AbortSignal.timeout(15000)});
    if(!Array.isArray(rows))throw Error();
    if(!rows.length)return ["No matching rooms for this group and these dates. Try another search.",null,"dates"];
    const lines=rows.slice(0,5).map(r=>r.room_type+" · "+money(r.price_per_night)+"/night · "+money(r.total)+" total");
    return ["Available for "+rows[0].nights+" night(s)\n\n"+lines.join("\n\n")+"\n\nAvailability may change until you reserve.",["View matching rooms","/rooms?"+params]];
   }catch{return ["I couldn’t reach the room service. Try again or check Rooms.",rooms,"dates"]}
  });
 }
 return <><button className="askAadhya" onClick={()=>dialog.current.showModal()}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 18Q2 16 2 11C2 0 22 0 22 11Q22 20 11 20L4 22Z"/><path d="M7 10h10M7 14h6"/></svg>Ask Aadhya</button>
 <dialog className="stayChat" aria-label="Ask Aadhya" ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
 <div className="scPanel">
 <div className="scHead"><Mark/><div><b>Ask Aadhya</b><small>Homestay guide · Hampi</small></div><button aria-label="Clear chat" onClick={reset}>↺</button><button aria-label="Close chat" onClick={()=>dialog.current.close()}>×</button></div>
 <div className="scLog" ref={log} role="log">
 <div className="scPhoto" style={{backgroundImage:'linear-gradient(0deg,#210f07aa,transparent 80%),url('+photo+')'}}>Welcome to Hampi</div>
 <div className="scBubble">Hi! I’m Aadhya’s automated guide. Ask me about the stay, Sri Harsha or what guests loved.</div>
 {!messages.length&&<div className="scIdeas">{ideas.map(x=><button key={x} onClick={()=>ask(x)}>{x}</button>)}</div>}
 {messages.map(([text,link],i)=><div key={i} className={'scBubble '+(i%2?'':'scMine')}>{text}{link&&(link[1]==='more'?<button onClick={()=>ask(link[0])}>{link[0]}</button>:link[1].startsWith('https')?<a href={link[1]} target="_blank" rel="noreferrer">{link[0]} ↗</a>:<Link to={link[1]} onClick={()=>dialog.current.close()}>{link[0]} →</Link>)}</div>)}
 {busy&&<p role="status" className="scReply">Checking…</p>}
 {dates&&<form className="scDates" onSubmit={search}>
 <label>Check-in<input type="date" name="check_in" min={today()} required/></label>
 <label>Check-out<input type="date" name="check_out" min={day(today(),1)} required/></label>
 <label>Guests<input type="number" name="guests" min="1" max="99" defaultValue="2" required/></label>
 <button>Check rates</button></form>}
 </div>
 {messages.length>0&&<div className="scIdeas scRail">{ideas.map(x=><button key={x} onClick={()=>ask(x)}>{x}</button>)}</div>}
 <form onSubmit={e=>{e.preventDefault();ask(input.current.value)}}><input ref={input} aria-label="Your question" placeholder="Ask about your stay…" maxLength={300} autoComplete="off"/><button disabled={busy} aria-label="Send question">↑</button></form>
 <small className="scNote">Automated guide · Keep personal details private</small>
 </div></dialog></>
}
