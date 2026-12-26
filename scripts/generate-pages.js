import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const withoutQuery=value=>String(value||"").split("?")[0];
const absoluteUrl=(origin,value)=>value?.startsWith("http")?value:`${origin}${value||"/assets/ui/favicon.png"}`;
const formatUpdatedDate=(value,locale)=>new Intl.DateTimeFormat(locale,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(value));

const localeCopy={
  en:{lang:"en",dir:"en",home:"/en",homeLabel:"Home",brandAria:"67Codes home",menu:"Open menu",search:"Search games",searchPlaceholder:"Search games...",searchUrl:"/en#search",communityUrl:"/en#community",codesId:"codes",codes:"Codes",skip:"Skip to codes",guideId:"game-guide",guide:"Guide",skipGuide:"Skip to the game guide",viewGuide:"View guide",guideKicker:"Game guide",guideTitle:title=>`${title} beginner guide`,progression:"Progression",mechanics:"Core mechanics",resources:"Resources and planning",noCodeNote:title=>`${title} does not currently provide a promotional code system. This guide focuses on the gameplay information that is useful right now.`,official:"Open the official game on Roblox",languageAria:"Change language",languageLabel:"English",breadcrumb:"Breadcrumb",games:"Games",verified:"Editorially reviewed",viewCodes:"View codes",openRoblox:"Open on Roblox",lastUpdated:"Last reviewed",updatedBy:"Updated by",reviewedBy:"Reviewed by",report:"Report a correction",activeCodes:"Active Codes",updated:"Updated just now",loading:"Loading codes...",missing:"Don't see a code? Join our",missingEnd:" for exclusive codes!",advertisement:"Advertisement",tips:"Tips",fallbackTip:"Redeem codes as soon as possible.",tutorialId:"redeem-tutorial",tutorialKicker:"Complete tutorial",enlarge:"Enlarge tutorial image",discordTitle:"Join our Discord community",discordDescription:"Get exclusive codes, announcements, and connect with other players!",discordButton:"Join Discord",affiliation:"Not affiliated with Roblox Corporation.",guidesUrl:"/en/guides",guides:"Guides",aboutUrl:"/en/about",about:"About",editorialUrl:"/en/editorial-policy",editorial:"Editorial Policy",contactUrl:"/en/contact",contact:"Contact",authorUrl:"/en/authors/67codes-team",team:"Editorial Team",privacyUrl:"/en/privacy",privacy:"Privacy Policy",termsUrl:"/en/terms",terms:"Terms of Use",lightbox:"Enlarged tutorial image",close:"Close image"},
  "pt-BR":{lang:"pt-BR",dir:"pt-br",home:"/pt-br",homeLabel:"Início",brandAria:"Página inicial do 67Codes",menu:"Abrir menu",search:"Pesquisar jogos",searchPlaceholder:"Pesquisar jogos...",searchUrl:"/pt-br#pesquisa",communityUrl:"/pt-br#comunidade",codesId:"codigos",codes:"Códigos",skip:"Pular para os códigos",guideId:"guia-do-jogo",guide:"Guia",skipGuide:"Pular para o guia do jogo",viewGuide:"Ver guia",guideKicker:"Guia do jogo",guideTitle:title=>`Guia para começar em ${title}`,progression:"Progressão",mechanics:"Mecânicas principais",resources:"Recursos e planejamento",noCodeNote:title=>`${title} não possui atualmente um sistema de códigos promocionais. Este guia reúne as informações de jogo que são úteis agora.`,official:"Abrir o jogo oficial no Roblox",languageAria:"Alterar idioma",languageLabel:"Português",breadcrumb:"Navegação estrutural",games:"Jogos",verified:"Revisado editorialmente",viewCodes:"Ver códigos",openRoblox:"Abrir no Roblox",lastUpdated:"Última revisão",updatedBy:"Atualizado por",reviewedBy:"Revisado por",report:"Informar correção",activeCodes:"Códigos ativos",updated:"Atualizado agora",loading:"Carregando códigos...",missing:"Não encontrou um código? Entre no nosso",missingEnd:"!",advertisement:"Publicidade",tips:"Dicas",fallbackTip:"Resgate os códigos assim que possível.",tutorialId:"tutorial-resgate",tutorialKicker:"Tutorial completo",enlarge:"Ampliar imagem do tutorial",discordTitle:"Entre na comunidade do Discord",discordDescription:"Receba códigos exclusivos, novidades e converse com outros jogadores!",discordButton:"Entrar no Discord",affiliation:"Não afiliado à Roblox Corporation.",guidesUrl:"/pt-br/guias",guides:"Guias",aboutUrl:"/pt-br/sobre",about:"Sobre",editorialUrl:"/pt-br/politica-editorial",editorial:"Política Editorial",contactUrl:"/pt-br/contato",contact:"Contato",authorUrl:"/pt-br/autores/equipe-67codes",team:"Equipe Editorial",privacyUrl:"/pt-br/privacidade",privacy:"Política de Privacidade",termsUrl:"/pt-br/termos",terms:"Termos de Uso",lightbox:"Imagem ampliada do tutorial",close:"Fechar imagem"}
};

function structuredData({origin,slug,title,description,image,robloxUrl,locale,lastUpdated,author,reviewer}){
  const pageUrl=`${origin}/${localeCopy[locale].dir}/games/${slug}`;
  const homeUrl=`${origin}${localeCopy[locale].home}`;
  const data={"@context":"https://schema.org","@graph":[
    {"@type":"WebPage","@id":`${pageUrl}#webpage`,url:pageUrl,name:title,description,inLanguage:locale,image,dateModified:lastUpdated,author:{"@type":author.type,name:author.name,url:`${origin}${author.url}`},reviewedBy:{"@type":reviewer.type,name:reviewer.name,url:`${origin}${reviewer.url}`},about:{"@type":"VideoGame",name:title,url:robloxUrl,sameAs:robloxUrl},isPartOf:{"@type":"WebSite","@id":`${origin}/#website`,url:`${origin}/`,name:"67Codes"}},
    {"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:locale==="pt-BR"?"Início":"Home",item:homeUrl},{"@type":"ListItem",position:2,name:locale==="pt-BR"?"Jogos":"Games",item:localeCopy[locale].searchUrl.startsWith("/")?`${origin}${localeCopy[locale].searchUrl}`:localeCopy[locale].searchUrl},{"@type":"ListItem",position:3,name:title,item:pageUrl}]}
  ]};
  return JSON.stringify(data).replaceAll("<","\\u003c");
}

function renderGuide({copy,title,guide,robloxUrl}){
  const topic=(heading,items)=>`<article class="guide-topic"><h3>${escapeHtml(heading)}</h3><ul>${items.map(item=>`<li>${escapeHtml(item)}</li>`).join("")}</ul></article>`;
  return `<div class="guide-intro"><span class="section-kicker">${escapeHtml(copy.guideKicker)}</span><h2>${escapeHtml(copy.guideTitle(title))}</h2><p>${escapeHtml(guide.introduction)}</p><p class="no-code-note">${escapeHtml(copy.noCodeNote(title))}</p></div><div class="guide-topic-grid">${topic(copy.progression,guide.progression)}${topic(copy.mechanics,guide.mechanics)}${topic(copy.resources,guide.resources)}</div><p class="guide-official"><a href="${escapeHtml(robloxUrl)}" target="_blank" rel="noopener">${escapeHtml(copy.official)} →</a></p>`;
}

function render(template,values){
  return template.replace(/\{\{([A-Z_]+)\}\}/g,(match,key)=>["CODE_ROWS","COMMUNITY_HIDDEN","STRUCTURED_DATA","GUIDE_CONTENT","EN_CURRENT","PT_CURRENT"].includes(key)?values[key]:escapeHtml(values[key]));
}

export async function generateGamePages(){
  const [template,site,index,authorIndex]=await Promise.all([
    fs.readFile(path.join(root,"templates/game.html"),"utf8"),
    fs.readFile(path.join(root,"data/site.json"),"utf8").then(JSON.parse),
    fs.readFile(path.join(root,"data/index.json"),"utf8").then(JSON.parse),
    fs.readFile(path.join(root,"data/authors/index.json"),"utf8").then(JSON.parse)
  ]);
  const origin=site.origin.replace(/\/$/,"");
  let generated=0;
  for(const item of index.games.filter(game=>game.status==="active")){
    const game=JSON.parse(await fs.readFile(path.join(root,"data/games",`${item.slug}.json`),"utf8"));
    const authorId=item.authorId||site.defaultAuthorId||authorIndex.authors[0];
    const authorData=JSON.parse(await fs.readFile(path.join(root,"data/authors",`${authorId}.json`),"utf8"));
    const reviewerId=item.reviewedBy||site.defaultReviewerId||authorId;
    const reviewerData=JSON.parse(await fs.readFile(path.join(root,"data/authors",`${reviewerId}.json`),"utf8"));
    if(game.slug!==item.slug)throw new Error(`Slug divergente em ${item.slug}`);
    for(const locale of ["en","pt-BR"]){
      const copy=localeCopy[locale];
      const translation=game.translations[locale];
      const title=translation.title;
      const description=translation.description;
      const thumbnail=withoutQuery(game.assets.thumbnail||game.assets.icon||"/assets/ui/favicon.png");
      const image=absoluteUrl(origin,thumbnail);
      const pagePath=`/${copy.dir}/games/${game.slug}`;
      const noSystem=game.codeStatus==="no-code-system",noActive=game.codeStatus==="no-active-codes";
      const guide=translation.guide||{introduction:"",progression:[],mechanics:[],resources:[]};
      const seoTitle=noSystem?(locale==="pt-BR"?`Guia de ${title} — 67Codes`:`${title} Guide — 67Codes`):(locale==="pt-BR"?`Códigos de ${title} — 67Codes`:`${title} Codes — 67Codes`);
      const seoDescription=noSystem?guide.introduction:noActive?(locale==="pt-BR"?`Não há códigos ativos de ${title} no momento. Confira informações e dicas do jogo.`:`There are no active ${title} codes right now. Find game information and tips.`):(locale==="pt-BR"?`Confira códigos ativos de ${title}, veja como resgatá-los e encontre dicas úteis para jogar.`:`Find active ${title} codes, learn how to redeem them, and get helpful gameplay tips.`);
      const ogDescription=seoDescription;
      const lastUpdated=item.lastUpdated;
      const updatedDate=formatUpdatedDate(lastUpdated,locale);
      const authorName=authorData.translations[locale].name,reviewerName=reviewerData.translations[locale].name;
      const authorUrl=`/${copy.dir}/${locale==="en"?"authors":"autores"}/${authorData.translations[locale].slug}`;
      const reviewerUrl=`/${copy.dir}/${locale==="en"?"authors":"autores"}/${reviewerData.translations[locale].slug}`;
      const reportSubject=encodeURIComponent(`${locale==="pt-BR"?"Correção":"Correction"}: ${title}`);
      const reportBody=encodeURIComponent(`${locale==="pt-BR"?"Página":"Page"}: ${origin}${pagePath}\n\n${locale==="pt-BR"?"Descreva a correção":"Describe the correction"}: `);
      const values={
        LANG:copy.lang,SEO_TITLE:seoTitle,SEO_DESCRIPTION:seoDescription,OG_DESCRIPTION:ogDescription,ABSOLUTE_IMAGE:image,LAST_UPDATED_ISO:lastUpdated,LAST_UPDATED_LABEL:copy.lastUpdated,LAST_UPDATED_DATE:updatedDate,UPDATED_BY:copy.updatedBy,REVIEWED_BY:copy.reviewedBy,EDITOR_URL:authorUrl,AUTHOR_NAME:authorName,REVIEWER_URL:reviewerUrl,REVIEWER_NAME:reviewerName,TEAM_URL:copy.authorUrl,REPORT_URL:`mailto:${site.editorialEmail}?subject=${reportSubject}&body=${reportBody}`,REPORT_LABEL:copy.report,CANONICAL:`${origin}${pagePath}`,EN_URL:`${origin}/en/games/${game.slug}`,PT_URL:`${origin}/pt-br/games/${game.slug}`,STRUCTURED_DATA:structuredData({origin,slug:game.slug,title,description:seoDescription,image,robloxUrl:game.robloxUrl,locale,lastUpdated,author:{type:authorData.type,name:authorName,url:authorUrl},reviewer:{type:reviewerData.type,name:reviewerName,url:reviewerUrl}}),SLUG:game.slug,CODES_ID:copy.codesId,PRIMARY_ID:noSystem?copy.guideId:copy.codesId,SKIP_PRIMARY:noSystem?copy.skipGuide:copy.skip,PRIMARY_LABEL:noSystem?copy.guide:copy.codes,PRIMARY_ACTION:noSystem?copy.viewGuide:copy.viewCodes,GUIDE_ID:copy.guideId,GUIDE_CONTENT:noSystem?renderGuide({copy,title,guide,robloxUrl:game.robloxUrl}):"",GUIDE_PANEL_CLASS:noSystem?"":"content-hidden",CODES_PANEL_CLASS:noSystem?"content-hidden":"",TUTORIAL_PANEL_CLASS:noSystem?"content-hidden":"",NAV_ARIA:copy.breadcrumb,HOME_URL:copy.home,BRAND_ARIA:copy.brandAria,MENU_LABEL:copy.menu,HOME_LABEL:copy.homeLabel,SEARCH_URL:copy.searchUrl,SEARCH_LABEL:copy.search,COMMUNITY_URL:copy.communityUrl,SEARCH_PLACEHOLDER:copy.searchPlaceholder,LANGUAGE_ARIA:copy.languageAria,LANGUAGE_LABEL:copy.languageLabel,EN_URL_PATH:`/en/games/${game.slug}`,PT_URL_PATH:`/pt-br/games/${game.slug}`,EN_CURRENT:locale==="en"?' aria-current="true"':"",PT_CURRENT:locale==="pt-BR"?' aria-current="true"':"",BREADCRUMB_ARIA:copy.breadcrumb,GAMES_LABEL:copy.games,THUMBNAIL:thumbnail,TITLE:title,VERIFIED_LABEL:copy.verified,DESCRIPTION:description,ROBLOX_URL:game.robloxUrl,OPEN_ROBLOX:copy.openRoblox,ACTIVE_CODES:copy.activeCodes,LOADING_CODES:copy.loading,MISSING_CODE:copy.missing,MISSING_CODE_END:copy.missingEnd,ADVERTISEMENT:copy.advertisement,TIPS_LABEL:copy.tips,FALLBACK_TIP:copy.fallbackTip,TUTORIAL_ID:copy.tutorialId,TUTORIAL_KICKER:copy.tutorialKicker,TUTORIAL_TITLE:translation.tutorials.redeem.title,TUTORIAL_DESCRIPTION:translation.tutorials.redeem.description,ENLARGE_IMAGE:copy.enlarge,DISCORD_TITLE:copy.discordTitle,DISCORD_DESCRIPTION:copy.discordDescription,DISCORD_BUTTON:copy.discordButton,AFFILIATION:copy.affiliation,GUIDES_URL:copy.guidesUrl,GUIDES_LABEL:copy.guides,ABOUT_URL:copy.aboutUrl,ABOUT_LABEL:copy.about,EDITORIAL_URL:copy.editorialUrl,EDITORIAL_LABEL:copy.editorial,CONTACT_URL:copy.contactUrl,CONTACT_LABEL:copy.contact,TEAM_LABEL:copy.team,PRIVACY_URL:copy.privacyUrl,PRIVACY_LABEL:copy.privacy,TERMS_URL:copy.termsUrl,TERMS_LABEL:copy.terms,LIGHTBOX_ARIA:copy.lightbox,CLOSE_IMAGE:copy.close
      };
      values.SHARE_LABEL=locale==="pt-BR"?"Compartilhar esta página":"Share this page";
      values.SHARED_LABEL=locale==="pt-BR"?"Link copiado":"Link copied";
      const messages=JSON.parse(await fs.readFile(path.join(root,"data/i18n",locale+".json"),"utf8")).game;
      const codes=noActive||noSystem?[]:game.codes;
      values.COMMUNITY_HIDDEN=codes.length?"":" hidden";
      if(!codes.length)values.ACTIVE_CODES=noSystem?messages.noCodeSystemTitle:messages.noActiveCodesTitle;
      values.CODE_ROWS=codes.length?codes.map(value=>{
        const code=escapeHtml(value),label=escapeHtml(messages.copy);
        return `<div class="code-row"><div class="code-copy-group"><img class="code-icon" src="/assets/ui/code-item.webp" alt=""><div class="code-info"><code class="code-value">${code}</code></div><button type="button" class="copy-button" aria-label="${label} ${code}" aria-pressed="false">${label}</button></div></div>`;
      }).join(""):`<div class="codes-empty"><p>${escapeHtml((noSystem?messages.noCodeSystemDescription:messages.noActiveCodesDescription).replace("{game}",title))}</p></div>`;
      if(!noSystem&&game.expiredCodes?.length){
        values.CODE_ROWS+=`<p class="expired-list"><strong>${locale==="pt-BR"?"Códigos expirados":"Expired codes"}:</strong> ${game.expiredCodes.map(escapeHtml).join(", ")}</p>`;
      }
      const output=render(template,values);
      if(output.includes("{{"))throw new Error(`Token não resolvido em ${game.slug} (${locale})`);
      const target=path.join(root,copy.dir,"games",`${game.slug}.html`);
      await fs.mkdir(path.dirname(target),{recursive:true});
      await fs.writeFile(target,output);
      generated++;
    }
  }
  console.log(`${generated} game pages generated`);
}

const invoked=process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url;
if(invoked)await generateGamePages();
