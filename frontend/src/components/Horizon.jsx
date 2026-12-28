import React from "react";

// Decorative geometry only. No photographs or external assets.
export function Mark(){
    return <svg viewBox="0 0 54 48" aria-hidden="true" width="48" height="44" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 29a15 15 0 0 1 30 0" fill="#FFD166"/>
        {Array.from({length:9},(_,i)=><path key={i} d="M27 4v5" transform={"rotate("+(i*22.5-90)+" 27 29)"}/>)}
        <path d="M3 30Q15 26 27 31T51 30M7 36Q16 32 27 37T47 36M14 42Q19 40 27 43T41 42"/>
    </svg>;
}

export function Horizon(){
    return <svg className="sky" viewBox="0 0 860 500" fill="none" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
        <defs>
            <linearGradient id="disc" x2="0" y2="1">
                <stop stopColor="#FFFBE3"/><stop offset=".54" stopColor="#FFD166"/><stop offset="1" stopColor="#ff9037"/>
            </linearGradient>
            <linearGradient id="ridge" x2="1" y2=".1">
                <stop stopColor="#ffdab6" stopOpacity="0"/><stop offset=".55" stopColor="#ffa962"/><stop offset="1" stopColor="#fa864b"/>
            </linearGradient>
            <linearGradient id="hill" x2=".9" y2=".3">
                <stop stopColor="#ffd166" stopOpacity="0"/><stop offset=".5" stopColor="#ffa05c"/><stop offset="1" stopColor="#ea6634"/>
            </linearGradient>
        </defs>
        <g stroke="#fffcf0" opacity=".55" strokeWidth="1.1">
            {[154,178,207,245].map(r=><circle key={r} cx="530" cy="248" r={r}/>)}
        </g>
        <circle cx="530" cy="248" r="135" fill="url(#disc)"/>
        <path d="M45 430Q125 300 230 320T448 318Q583 248 676 280T860 205V500H45" fill="url(#ridge)"/>
        <path d="M160 465Q275 284 465 348T860 286V500H160" fill="#ffcb7d"/>
        <path d="M0 487Q191 357 360 399T635 351T860 299V500H0" fill="url(#hill)"/>
        <path d="M260 500Q464 361 596 408T860 353V500" fill="url(#ridge)"/>
        <g stroke="#fff4db" opacity=".7">{[0,9,18,27,36].map(d=><path key={d} transform={"translate(0 "+d+")"} d="M485 444Q599 320 718 337T866 316"/>)}</g>
        <g stroke="#713c29" strokeWidth="2.2" strokeLinecap="round">
            <path d="M313 168q11-1 17 7q4-13 18-17M361 133q7-1 13 5q4-9 12-11M283 151q6 0 11 5q3-7 11-10"/>
        </g>
    </svg>;
}
