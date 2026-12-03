/* ---------- Firebase (কাউন্টারের জন্য) ---------- */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBordBjv2FqihN2fGmF7oaDUDvHO0r3Gz4",
  authDomain: "apvilo.firebaseapp.com",
  projectId: "apvilo",
  storageBucket: "apvilo.firebasestorage.app",
  messagingSenderId: "866481299292",
  appId: "1:866481299292:web:888128d32ea3c50d476b99"
};

/*
 * নতুন অ্যাপ যোগ করার সময়:
 *  - id   : ছোট হাতের ইংরেজি + হাইফেন (যেমন "raktiva"), অ্যাপের ভেতরের data-app-এর সাথে মিলতে হবে
 *  - apk  : GitHub Releases-এর সরাসরি APK লিংক (থাকলে "Download APK" বাটন আসবে ও ডাউনলোড গোনা হবে)
 *    যেমন: apk:"https://github.com/muminalmujahid1/raktiva/releases/latest/download/app-release.apk"
 */
const apps=[
 {id:"mumin-ai",name:"Mumin AI",category:"AI",icon:"✦",color:"#e9e4fa",description:"An AI assistant for everyday questions and useful help.",type:"Web app",url:"https://muminalmujahid1.github.io/mumin-ai/",action:"Open app"},
 {id:"mumin-calculator",name:"Mumin Calculator",category:"Tools",icon:"＋",color:"#e5f2df",description:"A simple calculator for everyday calculations.",type:"Web app",url:"#",action:"Coming soon"},
 {id:"mumin-clock",name:"Mumin Clock",category:"Tools",icon:"◷",color:"#e0eff5",description:"A clean clock and time utility.",type:"Web app",url:"#",action:"Coming soon"},
 {id:"islamic-library",name:"Islamic Library",category:"Islamic",icon:"☾",color:"#f7ecd6",description:"A home for useful Islamic reading and resources.",type:"Web app",url:"#",action:"Coming soon"},
 {id:"movie-watch",name:"Movie Watch",category:"Entertainment",icon:"▶",color:"#f8e2e3",description:"Your movie and video discovery project.",type:"Web app",url:"#",action:"Coming soon"},
 {id:"study-tools",name:"Study Tools",category:"Education",icon:"✎",color:"#e4e9f8",description:"Helpful tools for learning and study.",type:"Web app",url:"#",action:"Coming soon"}
];

/* ---------- কাউন্টার ---------- */
const counts={};
let fb=null;
const fmt=n=>Number(n||0).toLocaleString("en");
const isLive=a=>a.url!=="#"||!!a.apk;

async function initFirebase(){
  try{
    const base="https://www.gstatic.com/firebasejs/10.14.1/";
    const appMod=await import(base+"firebase-app.js");
    const fsMod=await import(base+"firebase-firestore.js");
    const db=fsMod.getFirestore(appMod.initializeApp(FIREBASE_CONFIG));
    fb={db,doc:fsMod.doc,setDoc:fsMod.setDoc,increment:fsMod.increment};
    fsMod.onSnapshot(fsMod.collection(db,"apps"),snap=>{
      snap.forEach(d=>{counts[d.id]=d.data();});
      render();
    },err=>console.warn("Counter read failed",err));
  }catch(e){console.warn("Firebase not loaded",e);}
}

async function countDownload(id){
  if(!fb)return;
  const key="apvilo_dl_"+id;
  try{if(localStorage.getItem(key))return;}catch(e){}
  try{
    await fb.setDoc(fb.doc(fb.db,"apps",id),{downloads:fb.increment(1)},{merge:true});
    try{localStorage.setItem(key,"1");}catch(e){}
  }catch(e){console.warn("Download count failed",e);}
}

/* ---------- স্টোর UI ---------- */
let selected="All";
const grid=document.getElementById("appGrid"),search=document.getElementById("searchInput"),count=document.getElementById("resultCount");
function render(){const q=search.value.trim().toLowerCase();const list=apps.filter(a=>(selected==="All"||a.category===selected)&&(a.name+" "+a.description+" "+a.category).toLowerCase().includes(q));count.textContent=list.length+" apps";grid.innerHTML=list.length?list.map((a,i)=>`<article class="app-card" data-index="${apps.indexOf(a)}"><div class="app-icon" style="background:${a.color}">${a.icon}</div><div class="app-info"><h3>${a.name}</h3><p>${a.description}</p><span class="tag">${a.category}</span> <span class="meta">· ${a.type}${isLive(a)?` · ${fmt((counts[a.id]||{}).installs)} users`:""}</span></div></article>`).join(""):'<div class="empty">No apps found. Try another search.</div>';}
document.getElementById("categories").addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;selected=b.dataset.category;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));render();});
search.addEventListener("input",render);
const dlg=document.getElementById("appDialog"),content=document.getElementById("dialogContent");
grid.addEventListener("click",e=>{const card=e.target.closest(".app-card");if(!card)return;const a=apps[Number(card.dataset.index)];const c=counts[a.id]||{};const stats=isLive(a)?`<p class="meta">${fmt(c.installs)} users · ${fmt(c.downloads)} downloads</p>`:"";const apkBtn=a.apk?`<a class="primary" data-dl="${a.id}" href="${a.apk}" target="_blank" rel="noopener">Download APK ↓</a> `:"";content.innerHTML=`<div class="dialog-icon">${a.icon}</div><span class="tag">${a.category}</span><h2>${a.name}</h2><p class="dialog-desc">${a.description}</p><p class="meta">${a.type} · Published by Mumin App Store</p>${stats}${apkBtn}${a.url!=="#" ? `<a class="primary" href="${a.url}" target="_blank" rel="noopener">Open app ↗</a>` : (a.apk?"":`<span class="primary" style="opacity:.65">${a.action}</span>`)}`;dlg.showModal();});
content.addEventListener("click",e=>{const b=e.target.closest("[data-dl]");if(b)countDownload(b.dataset.dl);});
document.getElementById("closeDialog").addEventListener("click",()=>dlg.close());
document.getElementById("year").textContent=new Date().getFullYear();
let deferredPrompt;const installBtn=document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;installBtn.hidden=false;});
installBtn.addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;installBtn.hidden=true;});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error));
render();
initFirebase();
