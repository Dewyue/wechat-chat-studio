// Original SVG geometry: WeUI Icon, MIT; see THIRD_PARTY_NOTICES.md.
export const weuiIcons = {
  "back": {
    "width": 12,
    "height": 24,
    "paths": [
      {
        "d": "M10 19.438L8.955 20.5l-7.666-7.79a1.02 1.02 0 010-1.42L8.955 3.5 10 4.563 2.682 12 10 19.438z",
        "rule": "evenodd",
        "opacity": 0.9
      }
    ]
  },
  "more": {
    "width": 24,
    "height": 24,
    "paths": [
      {
        "d": "M6.75 12a1.75 1.75 0 11-3.5 0 1.75 1.75 0 013.5 0zM12 10.25a1.75 1.75 0 110 3.5 1.75 1.75 0 010-3.5zm7 0a1.75 1.75 0 110 3.5 1.75 1.75 0 010-3.5z",
        "rule": "evenodd",
        "opacity": 0.9
      }
    ]
  },
  "voice": {
    "width": 24,
    "height": 24,
    "paths": [
      {
        "d": "M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-1.2a8.8 8.8 0 100-17.6 8.8 8.8 0 000 17.6zm.308-3.992A6.774 6.774 0 0014.3 12c0-1.83-.724-3.54-1.992-4.808l.849-.849A7.975 7.975 0 0115.5 12c0 2.21-.895 4.21-2.343 5.657l-.849-.849zm-1.98-1.98A3.983 3.983 0 0011.5 12a3.983 3.983 0 00-1.172-2.828l.849-.849A5.184 5.184 0 0112.7 12a5.184 5.184 0 01-1.523 3.677l-.849-.849zm-1.13-1.13L7.5 12l1.697-1.697c.434.434.703 1.034.703 1.697s-.269 1.263-.703 1.697z",
        "rule": "evenodd",
        "opacity": 0.9
      }
    ]
  },
  "sticker": {
    "width": 24,
    "height": 24,
    "paths": [
      {
        "d": "M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-1.2a8.8 8.8 0 100-17.6 8.8 8.8 0 000 17.6zm-6-8.3h12a6 6 0 11-12 0zm6 4.8a4.802 4.802 0 004.649-3.6H7.35A4.802 4.802 0 0012 17.3zm-3.5-6.8a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm7 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z",
        "rule": "evenodd",
        "opacity": 0.9
      }
    ]
  },
  "add2": {
    "width": 24,
    "height": 24,
    "paths": [
      {
        "d": "M11.4 11.4V7h1.2v4.4H17v1.2h-4.4V17h-1.2v-4.4H7v-1.2h4.4zM12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-1.2a8.8 8.8 0 100-17.6 8.8 8.8 0 000 17.6z",
        "rule": "evenodd",
        "opacity": 0.9
      }
    ]
  },
  "keyboard": {
    "width": 24,
    "height": 24,
    "paths": [
      {
        "d": "M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-1.2a8.8 8.8 0 100-17.6 8.8 8.8 0 000 17.6zM6.5 8h2v2h-2V8zm3 0h2v2h-2V8zm3 0h2v2h-2V8zm3 0h2v2h-2V8zm-9 3h2v2h-2v-2zm3 0h2v2h-2v-2zM9 15h6v2H9v-2zm3.5-4h2v2h-2v-2zm3 0h2v2h-2v-2z",
        "rule": "evenodd",
        "opacity": 0.9
      }
    ]
  }
};
export function drawWeuiIcon(context,name,x,y,width,height=width){
 const icon=weuiIcons[name];if(!icon)throw Error(`Unknown WeUI icon: ${name}`);
 context.save();
 try{context.translate(x,y);context.scale(width/icon.width,height/icon.height);context.fillStyle='#111111';
 for(const path of icon.paths){context.globalAlpha=path.opacity;context.fill(new Path2D(path.d),path.rule);}}
 finally{context.restore();}
}
