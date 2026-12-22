
const INITIAL_CARDS = [["HOUSE → Almancası ve artikeli?", "das Haus — ev", "Cognates"], ["WATER → Almancası?", "das Wasser — su", "Cognates"], ["MOTHER → Almancası?", "die Mutter — anne", "Cognates"], ["FATHER → Almancası?", "der Vater — baba", "Cognates"], ["BROTHER → Almancası?", "der Bruder — erkek kardeş", "Cognates"], ["HAND → Almancası?", "die Hand — el", "Cognates"], ["FINGER → Almancası?", "der Finger — parmak", "Cognates"], ["BOOK → Almancası?", "das Buch — kitap", "Cognates"], ["NIGHT → Almancası?", "die Nacht — gece", "Cognates"], ["APPLE → Almancası?", "der Apfel — elma", "Cognates"], ["MUSIC → Almancası?", "die Musik — müzik", "Cognates"], ["INFORMATION → Almancası?", "die Information — bilgi", "Cognates"], ["German GIFT, English karşılığı nedir?", "Poison — zehir. Hediye değil!", "False Friends"], ["German BEKOMMEN, English karşılığı nedir?", "To receive — almak / edinmek. Become değil!", "False Friends"], ["German BALD ne demek?", "Soon — yakında. Kel değil!", "False Friends"], ["German ALSO ne demek?", "So / therefore — yani, demek ki.", "False Friends"], ["German EVENTUELL ne demek?", "Possibly — muhtemelen / ihtimal dahilinde. Eventually değil!", "False Friends"], ["German BRAV ne demek?", "Well-behaved — uslu, terbiyeli. Brave değil!", "False Friends"], ["German CHEF ne demek?", "Boss — patron / şef. Aşçı anlamındaki chef değil!", "False Friends"], ["German AKTUELL ne demek?", "Current / topical — güncel. Actual değil!", "False Friends"], ["SCHOOL → Almancası ve artikeli?", "die Schule — okul", "Cognates"], ["FRIEND → Almancası ve artikeli?", "der Freund / die Freundin — arkadaş", "Cognates"], ["WINTER → Almancası ve artikeli?", "der Winter — kış", "Cognates"], ["MILK → Almancası ve artikeli?", "die Milch — süt", "Cognates"], ["GOLD → Almancası ve artikeli?", "das Gold — altın", "Cognates"], ["German FAST, English karşılığı nedir?", "Almost — neredeyse. Hızlı anlamındaki fast değil!", "False Friends"], ["German GYMNASIUM ne demek?", "Academic secondary school — akademik lise; spor salonu değil!", "False Friends"], ["German SENSIBEL ne demek?", "Sensitive — hassas. Sensible (mantıklı) değil!", "False Friends"], ["German SYMPATHISCH ne demek?", "Likeable / nice — sevimli, hoş. Sympathetic değil!", "False Friends"], ["German RAT ne demek?", "Advice / council — tavsiye veya kurul. Sıçan değil; o Ratte!", "False Friends"]];
const $ = (s) => document.querySelector(s);
let cards = [];
let index = 0;
let revealed = false;
let filter = "All";
let stats = {known:0, again:0};
let due = [];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("wortkarten-data") || "null");
    cards = saved?.cards || INITIAL_CARDS.map((c,i)=>({id:i+1,front:c[0],back:c[1],category:c[2],known:0,again:0}));
    stats = saved?.stats || {known:0,again:0};
  } catch(e) {
    cards = INITIAL_CARDS.map((c,i)=>({id:i+1,front:c[0],back:c[1],category:c[2],known:0,again:0}));
  }
  render();
}
function save(){localStorage.setItem("wortkarten-data",JSON.stringify({cards,stats}));}
function pool(){return cards.filter(c=>filter==="All"||c.category===filter);}
function render(){
  const p=pool();
  if(index>=p.length) index=0;
  $("#count").textContent = `${p.length ? index+1 : 0} / ${p.length}`;
  $("#known").textContent=stats.known;
  $("#again").textContent=stats.again;
  $("#front").textContent=p[index]?.front || "Bu kategoride kart yok.";
  $("#back").textContent=p[index]?.back || "";
  $("#answer").classList.toggle("hidden",!revealed);
  $("#flip").textContent=revealed?"Cevabı gizle":"Cevabı göster";
  $("#progress").style.width=p.length?`${(index/p.length)*100}%`:"0%";
  $("#category").textContent=p[index]?.category || "";
}
function flip(){revealed=!revealed;render();}
function next(){const p=pool();if(!p.length)return;index=(index+1)%p.length;revealed=false;render();}
function rate(kind){
 const p=pool(); const c=p[index]; if(!c)return;
 if(kind==="known"){c.known++;stats.known++;} else {c.again++;stats.again++;}
 save(); next();
}
$("#flip").addEventListener("click",flip);
$("#card").addEventListener("click",flip);
$("#knownBtn").addEventListener("click",()=>rate("known"));
$("#againBtn").addEventListener("click",()=>rate("again"));
$("#next").addEventListener("click",next);
$("#filter").addEventListener("change",e=>{filter=e.target.value;index=0;revealed=false;render();});
$("#shuffle").addEventListener("click",()=>{const p=pool();for(let i=p.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]];}index=0;revealed=false;render();});
$("#export").addEventListener("click",()=>{
 const blob=new Blob([JSON.stringify({cards,stats},null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="almanca-kartlarim.json";a.click();URL.revokeObjectURL(a.href);
});
$("#import").addEventListener("change",async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const d=JSON.parse(await f.text());if(!Array.isArray(d.cards))throw Error();cards=d.cards;stats=d.stats||{known:0,again:0};save();index=0;render();alert("Kartlar içe aktarıldı.");}
 catch(err){alert("Dosya okunamadı. Uygulamanın dışa aktardığı JSON dosyasını seç.");}
 e.target.value="";
});
$("#addForm").addEventListener("submit",e=>{
 e.preventDefault();
 const front=$("#newFront").value.trim(),back=$("#newBack").value.trim(),category=$("#newCategory").value;
 if(!front||!back)return;
 cards.push({id:Date.now(),front,back,category,known:0,again:0});
 save();$("#newFront").value="";$("#newBack").value="";$("#addPanel").classList.add("hidden");
 filter="All";$("#filter").value="All";index=pool().length-1;revealed=false;render();
});
$("#addToggle").addEventListener("click",()=>$("#addPanel").classList.toggle("hidden"));
load();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
