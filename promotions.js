const campaigns = [
  {id:"outfits-central-01", title:"Outfits Central [OC]", url:"https://www.roblox.com/join/ztfin"}
];
// Numeric display unit ID, not the AdSense publisher ID. Empty = house ads only.
const displayUnit = "";

export function chooseCampaign(list, slug, random = Math.random){
  const eligible = list.filter(item => {
    if(item.id === slug || !/^[a-z0-9-]+$/.test(item.id)) return false;
    try {
      const link = new URL(item.url);
      return link.protocol === "https:" && /^(www\.)?roblox\.com$/.test(link.hostname)
        && (/^\/join\/[a-z0-9_-]+\/?$/i.test(link.pathname) ||
            /^\/games\/\d+/.test(link.pathname) || (link.pathname === "/share" && link.searchParams.get("code")));
    } catch { return false; }
  });
  return eligible[Math.floor(random()*eligible.length)];
}

function track(card, campaign, slot){
  const send = event => (window.dataLayer ||= []).push({
    event, campaign_id:campaign.id, placement:slot.dataset.adSlot,
    game:document.body.dataset.gameSlug, language:document.documentElement.lang
  });
  card.addEventListener("click",()=>send("house_click"));
  if(!window.IntersectionObserver) return;
  const observer = new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio < 0.5 || document.hidden) return;
    observer.disconnect();
    send("house_impression");
  },{threshold:0.5});
  observer.observe(card);
}

function houseBanner(slot, campaign){
  if(campaign.id.startsWith("outfits-central-"))return showSpotlight(slot,campaign);
  const pt = document.documentElement.lang === "pt-BR";
  const card = document.createElement("a");
  card.className = "house-banner";
  card.href = campaign.url;
  card.target = "_blank";
  card.rel = "noopener sponsored";
  card.innerHTML = '<img alt="" loading="lazy"><span><small></small><strong></strong></span><b></b>';
  const image = card.querySelector("img");
  image.onerror = ()=>{image.hidden=true};
  image.src = "/assets/promos/"+campaign.id+".webp";
  card.querySelector("small").textContent = pt?"Publicidade · Nosso jogo":"Ad · Our game";
  card.querySelector("strong").textContent = campaign.title;
  card.querySelector("b").textContent = pt?"Jogar no Roblox ↗":"Play on Roblox ↗";
  slot.append(card);
  track(card,campaign,slot);
}

export function mountPromotion(slot, campaign, unit){
  if(!slot || slot.children.length) return;
  if(!/^\d+$/.test(unit)){
    if(campaign) houseBanner(slot,campaign);
    return;
  }
  const ad = document.createElement("ins");
  ad.className = "adsbygoogle";
  ad.style.display = "block";
  ad.dataset.adClient = "ca-pub-4069856205850989";
  ad.dataset.adSlot = unit;
  ad.dataset.adFormat = "auto";
  ad.dataset.fullWidthResponsive = "true";
  const observer = new MutationObserver(()=>{
    const status = ad.dataset.adStatus;
    if(status === "unfilled" && campaign && !slot.querySelector(".house-banner")) houseBanner(slot,campaign);
    if(status !== "unfilled") slot.querySelector(".house-banner")?.remove();
  });
  observer.observe(ad,{attributes:true,attributeFilter:["data-ad-status"]});
  slot.append(ad);
  (window.adsbygoogle ||= []).push({});
}

function showSpotlight(slot,campaign){
  const key="67codes.oc.seen";
  try{if(sessionStorage.getItem(key))return}catch{return}
  const pt=document.documentElement.lang==="pt-BR";
  const dialog=document.createElement("dialog");
  dialog.className="oc-spotlight";
  dialog.setAttribute("aria-label","Outfits Central");
  dialog.autofocus=true;
  dialog.innerHTML=`<button type="button" class="lightbox-close"></button>
    <a target="_blank" rel="noopener noreferrer sponsored">
      <div class="oc-art"><img alt="" width="1183" height="481"></div>
      <div class="oc-info"><small></small><strong>Outfits Central [OC]</strong>
        <span>${pt?"Por":"By"} Outfits Central.</span>
        <b><svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M5 3.6Q5 1.8 6.6 2.7L21 11.1Q22.5 12 21 12.9L6.6 21.3Q5 22.2 5 20.4Z"/></svg>${pt?"Jogar no Roblox":"Play on Roblox"}</b>
      </div>
    </a>`;
  const close=dialog.querySelector("button"),link=dialog.querySelector("a"),img=dialog.querySelector("img");
  close.ariaLabel=pt?"Fechar":"Close";
  function dismiss(){
    if(!dialog.open||dialog.classList.contains("leaving"))return;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return dialog.close();
    dialog.classList.add("leaving");
    const finish=()=>{if(dialog.open)dialog.close()};
    dialog.addEventListener("animationend",e=>{if(e.animationName==="oc-exit")finish()});
    setTimeout(finish,280);
  }
  close.onclick=dismiss;
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  dialog.onclick=e=>{if(e.target===dialog)dismiss()};
  dialog.onclose=()=>dialog.remove();
  link.href=campaign.url;
  link.querySelector("small").textContent=pt?"Nosso jogo":"Our game";
  link.onclick=()=>setTimeout(dismiss,0);
  img.onload=()=>{
    if(document.hidden||document.querySelector("dialog[open]")||location.hash||
      window.scrollY>40||slot.querySelector('ins:not([data-ad-status="unfilled"])'))return;
    document.body.append(dialog);
    dialog.showModal();
    track(link,campaign,slot);
    try{sessionStorage.setItem(key,"1")}catch{}
  };
  img.src="/assets/promos/oc-preview.png";
}

if(typeof document !== "undefined"){
  const slot = document.querySelector(".ad-slot-guide:not(.content-hidden), .ad-slot-codes:not(.content-hidden)");
  mountPromotion(slot,chooseCampaign(campaigns,document.body.dataset.gameSlug),displayUnit);
}
