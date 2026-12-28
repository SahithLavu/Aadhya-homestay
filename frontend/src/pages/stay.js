import {useEffect, useState} from "react";

const api = import.meta.env.DEV ? "http://localhost:8000" :
    (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

export const money = n => Number(n).toLocaleString("en-IN", {
    style:"currency",currency:"INR",minimumFractionDigits:0,maximumFractionDigits:2
});
export const day = (iso, add) => new Date(Date.parse(iso)+86400000*add).toISOString().slice(0,10);
export function today() {
    return new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Kolkata"}).format(new Date());
}
export async function request(path, options={}, prefix="stay") {
    if (!api) throw Error("Configure VITE_API_URL.");
    const res = await fetch(api + "/" + prefix + "/" + path, options);
    const data = await res.json().catch(()=>null);
    if (!res.ok || !data) {
        const message = typeof data?.detail === "string" ? data.detail :
            "Unable to complete request (HTTP " + res.status + ").";
        throw Object.assign(Error(message), {status:res.status});
    }
    return data;
}

export function useList(path, token) {
    const [state,set] = useState({});
    useEffect(()=>{
        if (!path) return;
        const controller = new AbortController();
        set({path,loading:true});
        request(path,{signal:controller.signal,headers:token?{Authorization:"Bearer "+token}:{}})
            .then(rows=>{
                if (!Array.isArray(rows)) throw Error("Unexpected server response.");
                if (!controller.signal.aborted) set({path,rows});
            })
            .catch(error=>{if (!controller.signal.aborted) set({path,error});});
        return ()=>controller.abort();
    },[path,token]);
    return state.path === path ? state : {loading:!!path};
}
