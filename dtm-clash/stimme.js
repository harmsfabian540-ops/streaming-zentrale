// Funk mit Stimme: nutzt die Sprachausgabe des Geräts, bevorzugt Stimmen, die ohne Internet laufen
const Stimme=(()=>{ const S=window.speechSynthesis; let v=null,wann=-9e9,bis=0,wach=null;
  const waehle=()=>{ try{ const l=S.getVoices().filter(x=>/^de/i.test(x.lang)); v=l.find(x=>x.localService&&/premium|enhanced|anna|markus|petra|katja|conrad|hedda|stefan/i.test(x.name))||l.find(x=>x.localService)||l[0]||null; }catch{} };
  if(S){ waehle(); S.addEventListener?.('voiceschanged',waehle); }
  const sauber=t=>t.replace(/[„“"…]/g,'').replace(/\bP(\d+)\b/g,'Platz $1').replace(/(\d),(\d+) s\b/g,'$1 Komma $2 Sekunden').replace(/\s%/g,' Prozent').replace(/\s+/g,' ').trim();
  // wichtig: unterbricht den letzten Satz. Alles andere wartet nicht, sondern fällt weg, damit nichts verspätet kommt
  let laut=()=>1; function sprich(t,{wichtig=false,hoch=.92,klick}={}){ if(!S||!v)return false; const j=performance.now(); if(S.speaking&&j<bis){ if(!wichtig)return false; S.cancel(); } else if(!wichtig&&j-wann<3500)return false; if(S.speaking||S.pending)S.cancel();
    const u=wach=new SpeechSynthesisUtterance(sauber(t)); u.voice=v;u.lang=v.lang;u.rate=1.12;u.pitch=hoch;u.volume=laut(); u.onend=()=>klick?.(); u.onerror=()=>{}; wann=j; bis=j+1200+t.length*85; klick?.(); try{S.speak(u);}catch{return false;} return true; }
  return {sprich,set laut(f){laut=f;},aus:()=>{try{S?.cancel();}catch{}},get da(){ if(!v&&S)waehle(); return !!v; }};
})();
