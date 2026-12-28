import React from "react";
const social = [
    ["Instagram", import.meta.env.VITE_INSTAGRAM_URL, <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.5" cy="6.6" r="1.2" fill="currentColor" stroke="none"/></g>],
    ["YouTube", import.meta.env.VITE_YOUTUBE_URL, <path fillRule="evenodd" d="M12 4C2 4 1 4.5 1 12s1 8 11 8 11-.5 11-8S22 4 12 4ZM10 8.5v7l6-3.5Z"/>],
    ["Facebook", import.meta.env.VITE_FACEBOOK_URL, <path d="M14 22V13.7h3l.5-3.5H14V8c0-1 .3-1.8 1.9-1.8H18V3a25 25 0 0 0-3.1-.2c-3.1 0-5 1.9-5 5v2.4H7v3.5h2.9V22Z"/>]
];

export default function SocialLinks(){
    const pending=social.some(([,url])=>!url?.trim());
    return <section aria-label="Social media">
                <div className="sfSocial">{social.map(([name,url,icon])=>{
                    const label=<><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{icon}</svg>{name}</>;
                    return url?.trim() ? <a key={name} href={url.trim()} target="_blank" rel="noopener noreferrer">{label}</a>
                        : <span key={name} aria-label={name+" coming soon"}>{label}</span>;
                })}</div>
                {pending && <small className="sfNote">{social.every(([,url])=>!url?.trim()) ? "Social profiles coming soon" : "Coming soon · " + social.filter(([,url])=>!url?.trim()).map(([name])=>name).join(" · ")}</small>}
            </section>;
}
