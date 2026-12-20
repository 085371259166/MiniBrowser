import { invoke } from "@tauri-apps/api/core";
let tabs=[{title:"Baru",url:"https://youtube.com"}], active=0;
const $=id=>document.getElementById(id);
function renderTabs(){ $("tabs").innerHTML=tabs.map((t,i)=>`<div class="tab ${i==active?'active':''}" data-i="${i}">${t.title} <span data-close="${i}">✕</span></div>`).join("")+`<button id="newTab">+</button>`;
 document.querySelectorAll(".tab").forEach(el=>el.onclick=e=>{ if(e.target.dataset.close!==undefined){tabs.splice(+e.target.dataset.close,1);active=0;}else active=+el.dataset.i; renderTabs(); $("url").value=tabs[active]?.url||"";});
 $("newTab").onclick=()=>{tabs.push({title:"Baru",url:"https://google.com"});active=tabs.length-1;renderTabs();};
}
function normalize(v){ v=v.trim(); if(!v) return "https://google.com"; if(v.includes(" ")||!v.includes(".")) return "https://www.google.com/search?q="+encodeURIComponent(v); if(!/^https?:\/\//.test(v)) v="https://"+v; return v; }
async function openUrl(v){ const url=normalize(v); tabs[active]={title:new URL(url).hostname,url}; renderTabs(); $("url").value=url;
 // Panggil Rust: buka WebView native + inject timezone/language/geolocation sesuai region
 try{ await invoke("open_tab",{url, region: window.__REGION__||null}); }catch(e){ window.open(url,"_blank"); }
}
$("go").onclick=()=>openUrl($("url").value);
$("url").addEventListener("keydown",e=>{if(e.key==="Enter")openUrl(e.target.value)});
document.querySelectorAll("#shortcuts button").forEach(b=>b.onclick=()=>openUrl(b.dataset.url));
$("home").onclick=()=>openUrl("https://google.com");
$("reload").onclick=()=>openUrl(tabs[active].url);
$("back").onclick=()=>invoke("go_back").catch(()=>history.back());
$("fwd").onclick=()=>invoke("go_forward").catch(()=>history.forward());
$("regionBtn").onclick=()=>$("regionPanel").classList.toggle("hidden");

// ===== AUTO REGION IKUT VPN =====
export async function detectRegion(){
  const mode=$("mode").value;
  if(mode==="off"){ window.__REGION__=null; $("regionInfo").textContent="Mode Off: pakai timezone asli perangkat."; $("regionBtn").textContent="🌐 Off"; return; }
  if(mode==="manual"){ const [tz,lang,lat,lon,cc]=$("manual").value.split("|"); setRegion({timezone:tz,language:lang,latitude:+lat,longitude:+lon,country_code:cc,city:tz}); return; }
  try{
    const r=await fetch("https://ipapi.co/json/"); const d=await r.json();
    // d: ip, country_code, country_name, city, timezone, latitude, longitude, languages
    setRegion({ip:d.ip,timezone:d.timezone,language:(d.languages||"en-US").split(",")[0],latitude:d.latitude,longitude:d.longitude,country_code:d.country_code,country:d.country_name,city:d.city});
  }catch(e){ $("regionInfo").textContent="Gagal cek IP. Pastikan internet/VPN aktif, lalu Refresh."; }
}
function setRegion(r){ window.__REGION__=r;
  const time=new Date().toLocaleString("en-US",{timeZone:r.timezone});
  $("regionInfo").innerHTML=`IP: ${r.ip||"-"}<br>Negara: ${r.country||r.country_code} - ${r.city}<br>Timezone: ${r.timezone}<br>Bahasa: ${r.language}<br>Jam region: ${time}`;
  $("regionBtn").textContent=`🌐 ${r.country_code} ${r.timezone.split("/")[1]||""}`;
}
$("refreshRegion").onclick=detectRegion;
$("mode").onchange=detectRegion; $("manual").onchange=detectRegion;
renderTabs(); detectRegion(); setInterval(detectRegion,60000); // cek tiap 60 detik, kalau VPN ganti otomatis update
