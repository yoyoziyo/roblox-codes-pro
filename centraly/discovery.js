const categories={"top-trending":"Em alta","up-and-coming":"Em ascensão","top-earning":"Maior faturamento"};
const stages=["Não verificado","Em análise","Possui códigos","Sem códigos ativos","Sem sistema","Ver depois","Ignorado"];
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function mergeRows(rows,ids,file){
  const map=new Map(rows.map(r=>[r.id,r]));
  const backup=file.format==="67queue1";
  const items=backup?file.rows:Object.keys(categories).flatMap(k=>(file.charts?.[k]||[]).map(x=>({...x,id:String(x.url).match(/^https:\/\/(?:www\.)?roblox\.com\/games\/(\d+)(?:\/.*)?$/)?.[1],categories:[k]})));
  if(!items?.length||items.length>10000)throw Error("Arquivo incompatível.");
  for(const {id,nome,genero,categories:cats,stage} of items){
    if(typeof id!=="string"||!/^\d{1,20}$/.test(id)||typeof nome!=="string"||!nome.trim()||!Array.isArray(cats))throw Error("Jogo inválido.");
    if(ids.includes(id))continue;
    const old=map.get(id);
    map.set(id,{id,nome:nome.trim().slice(0,160),genero:String(genero||"").slice(0,70),
      categories:[...new Set([...(old?.categories||[]),...cats.filter(k=>Object.hasOwn(categories,k))])],
      stage:backup&&stages.includes(stage)?stage:old?.stage||stages[0]});
  }
  return [...map.values()];
}
export function initDiscovery(api,getGames,start){
 const $=id=>document.getElementById(id),note=t=>$("queue-note").textContent=t;
 const node=(tag,label)=>{const n=document.createElement(tag);n.textContent=label;return n};
 let rows,ids,page=0;
 const key="67.discovery.v1",snapshot=()=>JSON.stringify({format:"67queue1",rows});
 function save(){try{localStorage.setItem(key,snapshot())}catch{note("Falha ao salvar neste navegador. Exporte a fila.")}}
 function mode(open){
   $("queue").hidden=!open;
   document.querySelector(".dashboard-grid").hidden=open;
   $("discover").setAttribute("aria-pressed",open);
   $("edit-mode").setAttribute("aria-pressed",!open);
 }
 $("edit-mode").onclick=()=>mode(false);
 $("discover").onclick=async()=>{
   mode(true);
   if(rows)return;
   note("Carregando fila…");
   try{
     const data=await api("/api/admin/discovery");
     ids=data.ids;
     const saved=localStorage.getItem(key);
     rows=saved?mergeRows(data.rows,ids,JSON.parse(saved)):data.rows;
     note("");render();
   }catch{note("Não foi possível carregar a fila. Entre novamente e tente de novo.")}
 };
 for(const [value,label] of Object.entries(categories))$("category").add(new Option(label,value));
 for(const s of stages)$("stage").add(new Option(s,s));
 function render(){
   if(!rows)return;
   const query=norm($("find").value.trim()),cat=$("category").value,stage=$("stage").value;
   const matches=rows.filter(r=>(!cat||r.categories.includes(cat))&&(!stage?r.stage!=="Ignorado":(r.stage||stages[0])===stage)&&norm(r.nome+" "+r.genero+" "+r.id).includes(query));
   const pages=Math.max(1,Math.ceil(matches.length/20));
   page=Math.min(page,pages-1);
   $("count").textContent=matches.length+" resultados · "+rows.length+" candidatos";
   $("page").textContent=(page+1)+" / "+pages;
   $("prev").disabled=!page;$("next").disabled=page+1>=pages;
   $("candidates").replaceChildren(...matches.slice(page*20,page*20+20).map(r=>{
     const card=node("div",""),info=node("div",""),link=node("a","Roblox ↗"),select=node("select",""),button=node("button","Cadastrar");
     info.append(node("strong",r.nome),node("small",[r.genero,...r.categories.map(k=>categories[k])].filter(Boolean).join(" · ")));
     link.href="https://www.roblox.com/games/"+r.id;link.target="_blank";link.rel="noopener noreferrer";
     stages.forEach(s=>select.add(new Option(s,s)));select.value=r.stage||stages[0];
     select.setAttribute("aria-label","Status de "+r.nome);
     select.onchange=()=>{r.stage=select.value;save();render()};
     button.onclick=()=>{
       if(!start(r))return;
       if(!r.stage||r.stage===stages[0])r.stage="Em análise";
       save();render();mode(false);window.scrollTo(0,0);
     };
     card.append(info,select,link,button);return card;
   }));
 }
 for(const id of ["find","category","stage"])$(id).oninput=()=>{page=0;render()};
 for(const id of ["prev","next"])$(id).onclick=()=>{page+=id==="prev"?-1:1;render();$("queue").scrollIntoView()};
 $("import").onclick=()=>{if(rows)$("charts-file").click()};
 $("charts-file").onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   try{
     if(file.size>5000000)throw Error();
     const before=rows.length,data=JSON.parse(await file.text());
     if(data.format==="67queue1"&&!confirm("Restaurar as marcações deste backup?"))return;
     rows=mergeRows(rows,ids,data);page=0;note((rows.length-before)+" novos candidatos.");save();render();
   }catch{note("Importação cancelada. Confira o JSON do Charts ou o backup (até 5 MB).")}
   finally{e.target.value=""}
 };
 $("backup").onclick=()=>{
   if(!rows)return;
   const a=node("a","");a.href=URL.createObjectURL(new Blob([snapshot()],{type:"application/json"}));
   a.download="67codes-fila.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
}
