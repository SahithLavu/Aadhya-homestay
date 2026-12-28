import {useState,useEffect} from "react";
import {photos} from "./photos";

const id="1180258072643195594";
export const listing="https://www.airbnb.co.in/rooms/"+id;
export const portrait="https://a0.muscache.com/im/pictures/user/User/original/7992e0e9-d0d2-4cc9-b94c-0ce77657aa9d.jpeg?im_w=240";

export const extraPhotos=[
    ["hosting","b090f9df-3cfd-46b0-a3d7-8eec2bb72ec7","Living spaces","A wider view of the kitchen and its wooden ceiling"],
    ["miso","f3b57621-2d19-40b7-ae08-9071d9be585a","Views","Sun over the paddy fields and rooftops",480],
    ["hosting","264e9ea1-faf9-48a1-8b09-6d7bdf6b168e","Garden","Shaded seating along the veranda"],
    ["miso","2bc65f32-4e19-4306-8337-12be2f6a31af","Views","Looking out from the swing towards the palms"],
    ["hosting","d6e103b1-c946-422d-ac1c-c3befed44fcb","Bathrooms","The second bathroom with a dark vanity"],
    ["miso","ec6054d7-9a68-4258-8dcf-3ec2bb26dd40","Living spaces","Plant shelves between the living area and kitchen",480]
].map(([folder,key,group,caption,width=720])=>({
    src:`https://a0.muscache.com/im/pictures/${folder}/Hosting-${id}/original/${key}.jpeg?im_w=${width}`,
    group,caption,airbnb:true
}));

// Both the cover and gallery get the same ordered list. Keep the first 28
// positions stable even on slow connections or when a remote link expires.
function check(photo){
    return new Promise(resolve=>{
        const img=new Image();
        const timeout=setTimeout(()=>finish(null),8500);
        function finish(value){
            clearTimeout(timeout);
            img.onload=img.onerror=null;
            resolve(value);
        }
        img.referrerPolicy="no-referrer";
        img.onload=()=>finish(img.naturalWidth ? photo : null);
        img.onerror=()=>finish(null);
        img.src=photo.src;
    });
}
let pending;
export function usePhotos(){
    const [items,setItems]=useState(photos);
    useEffect(()=>{
        let active=true;
        if(!pending)pending=Promise.all(extraPhotos.map(check)).then(rows=>photos.concat(rows.filter(Boolean)));
        pending.then(rows=>{if(active)setItems(rows)});
        return ()=>{active=false};
    },[]);
    return items;
}
