// Only add links created for this site in Roblox Creator Hub.
const campaigns = [
  {id:"outfits-central", title:"Outfits Central", url:""},
  {id:"animation-packs", title:"Animation Packs", url:""}
];
// Numeric display unit ID, not the AdSense publisher ID. Empty = house ads only.
const displayUnit = "";

export function chooseCampaign(list, slug, random = Math.random){
  const eligible = list.filter(item => {
    if(item.id === slug || !/^[a-z0-9-]+$/.test(item.id)) return false;
    try {
      const link = new URL(item.url);
      return link.protocol === "https:" && /^(www\.)?roblox\.com$/.test(link.hostname)
        && (/^\/games\/\d+/.test(link.pathname) || (link.pathname === "/share" && link.searchParams.get("code")));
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

if(typeof document !== "undefined"){
  const slot = document.querySelector(".ad-slot-guide:not(.content-hidden), .ad-slot-codes:not(.content-hidden)");
  mountPromotion(slot,chooseCampaign(campaigns,document.body.dataset.gameSlug),displayUnit);
}
