import {installHistory} from './dwp-history-r128.js';
import historyIndex from './dwp-history-index-r84.js';


import {writeMapHash} from '../dwp-renderer-dc838b4/dwp-map-host.mjs';
export function mountRuntime(root, options) {
const {embed, signal, cleanup, showPhotos, markerOutlines=true, collapsedCards=false, countPills=false, filterChips=false, listHeading=null, whenAll=false, selectedOutline=1, placeOutlinesURL=null, countryOutlinesURL=null}=options;
const pick=id=>root.querySelector('#'+CSS.escape(id));
function scopedListen(target,type,fn,params={}){
 target.addEventListener(type,fn,{...(typeof params==='boolean'?{capture:params}:params),signal});
}
function observe(Type,fn,node,params){
 const observer=new Type(fn);observer.observe(node,params);cleanup.push(()=>observer.disconnect());
}
const requestAnimationFrame=fn=>window.requestAnimationFrame(time=>{if(!signal.aborted)fn(time);});
const setTimeout=(fn,delay)=>window.setTimeout(()=>{if(!signal.aborted)fn();},delay);
const localMapLink=hash=>embed?.shareBase ? Object.assign(new URL(embed.shareBase),{hash}).href : hash;
const releaseContent=options.releaseContent;
const released=key=>structuredClone(releaseContent[key]);
const publishedSitePath=path=>new URL(path,options.publishedSiteBase).href;
if(!options.snapshot?.context||options.snapshot.records.length!==2){
 const heading=pick('case-heading');
 if(heading)heading.textContent='The map data could not load. Try refreshing.';
 delete options.snapshot;
 return;
}
const data=options.snapshot.records.flat(),search=pick('search'),level=pick('level'),stage=pick('map-stage'),list=pick('cases'),heading=pick('case-heading'),count=pick('result-count');let active=null,zoom=1,limit=75,selectedEvent=null;const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();function countryCodesFor(a){return [...new Set([a.country_code,...(a.country_codes||[])].filter(c=>/^[A-Z]{3}$/.test(c)))]}function countryName(code){return ({LIE:'Liechtenstein'})[code]||data.find(a=>a.country_code===code)?.country||code}function proposedRecord(a){return a.counting_status==='proposed_initiative'}function scheduledRecord(a){return a.counting_status==='scheduled_not_convened'}function discoverable(a){return scopeVisible(a)||proposedRecord(a)||scheduledRecord(a)}function scopeVisible(a){return a.sortition_included===true&&a.counting_status!=='non_additive_context'&&!scheduledRecord(a)&&['documented_random_selection','mixed_random_and_nonrandom'].includes(a.sortition_status)}function updateScopeMap(){stage.classList.toggle('programme-view',!!programmeFocus);const keys=new Set(data.filter(a=>programmeFocus?visible(a):discoverable(a)||(relatedVisible()&&relatedRecord(a)&&visible(a))).flatMap(a=>[a.map_key,...(a.map_alias_keys||[])]));root.querySelectorAll('[data-map-key]').forEach(el=>{const k=el.dataset.mapKey,on=programmeFocus&&el.matches('circle.city-marker')?programmeFocus.keys.includes(k):k.startsWith('nation:')||k.startsWith('county:')||k.startsWith('uk:')||keys.has(k)||(k.startsWith('country:')&&data.some(a=>discoverable(a)&&countryCodesFor(a).includes(k.slice(8))));el.classList.toggle('scope-inactive',!on);el.setAttribute('tabindex',on?'0':'-1')})}const eventTime=pick('event-time'),defaultWhen=options.defaultWhen==='past'?'past':whenAll?'all':'past';
// December 8 card review: two completed cases and two separate historical cases.
for(const [id,patch] of Object.entries(released("value1"))){const row=data.find(r=>r.id===id);if(!row)throw Error("Missing reviewed case "+id);Object.assign(row,patch);}
data.push(...released("value2"));
data.push(released("value3"));
data.push(...released("value4"));
data.push(...released("value5"));
{const row=data.find(r=>r.id==='new51-a688025e7b2d');if(row?.developments?.[0])Object.assign(row.developments[0],released("value6"));}
for(const [id,patch] of Object.entries(released("value7"))){
 const row=data.find(item=>item.id===id);
 if(row)Object.assign(row,patch);
}
for(const [id,fix] of Object.entries(released("value8"))){
 const row=data.find(item=>item.id===id);
 const i=row?.sources?.indexOf(fix.old)??-1;
 if(i>=0){
  row.sources=row.sources.slice(); row.sources[i]=fix.new;
  row.source_labels=(row.source_labels||[]).slice(); row.source_labels[i]=fix.label;
 }
}
// The Akron TEDx talk is commentary on the existing assembly, not a separate case.
const akronHousingCaseId='new51-bf8f4a10017f';
const akronHousingCase=data.find(row=>row.id===akronHousingCaseId);
const akronResponseOld='https://www.akronohio.gov/news_detail_T17_R527.php';
const akronResponseUrl='https://www.unifyakron.org/blog/govt-response-housing-2026';
const akronResponseLabel='Unify Akron: the city’s November response and next steps';
const responseIndex=akronHousingCase?.sources?.indexOf(akronResponseOld)??-1;
if(responseIndex>=0){
 akronHousingCase.sources=akronHousingCase.sources.slice();
 akronHousingCase.source_labels=(akronHousingCase.source_labels||[]).slice();
 akronHousingCase.sources[responseIndex]=akronResponseUrl;
 akronHousingCase.source_labels[responseIndex]=akronResponseLabel;
}
const akronFilmUrl='https://www.unifyakron.org/#block-yui_3_17_2_1_1796398858273_2923';
if(false&&akronHousingCase?.sources&&!akronHousingCase.sources.includes(akronFilmUrl)){
 akronHousingCase.sources=[akronFilmUrl,...akronHousingCase.sources];
 akronHousingCase.source_labels=['Watch Unify Akron’s civic assembly film (4:49)',...(akronHousingCase.source_labels||[])];
}
const akronTedxUrl='https://www.youtube.com/watch?v=LaeJ-qA8ffc';
if(akronHousingCase?.sources&&!akronHousingCase.sources.includes(akronTedxUrl)){
 akronHousingCase.sources=[...akronHousingCase.sources,akronTedxUrl,'https://www.akroncitycouncil.org/legislationminutes'];
 akronHousingCase.source_labels=[...(akronHousingCase.source_labels||[]),'Watch Harry Nathan Gottlieb’s TEDx talk on the Akron assembly','Akron City Council: November zoning change (Ordinance No. 335-2026)'];
}
// Display the recruitment locality, not a hotel, for the New Haven grouping.
const newHavenJury=data.find(row=>row.id==='sfb-66');
if(newHavenJury&&newHavenJury.map_key==='city:USA:New Haven'&&newHavenJury.place==='Greater New Haven, Connecticut; Park Plaza Hotel, New Haven'){
 const sourcePlace=newHavenJury.place;
 newHavenJury.search_aliases=[...new Set([...(newHavenJury.search_aliases||[]),sourcePlace])];
 newHavenJury.place='Greater New Haven, Connecticut';
 if(typeof newHavenJury.event_summary==='string'){
  newHavenJury.event_summary=newHavenJury.event_summary.replace('at New Haven’s Park Plaza Hotel on','in New Haven on');
 }
}
// Compute the local calendar date once per results refresh, not for every
// record tested by every rendered map feature.
const EU_SCOPE='scope:EU27',EU_TITLE='European Union · EU-wide panels';
const UK_CHIP_LONLAT=[-4.6,53.8],EU_CHIP_LONLAT=[3,52.6];
const euWidePanelIds=new Set(released("value9"));
function isEuWidePanel(a){return !!a&&euWidePanelIds.has(a.id)&&a.country_code==='EU';}
const kaunasDistrictRecord=data.find(a=>a.id==='md-4549525b735a');
if(kaunasDistrictRecord){
 kaunasDistrictRecord.location_precision='municipality_boundary';
 kaunasDistrictRecord.public_location_note="The outline marks Kaunas District Municipality, not a meeting venue. Boundary: Lithuania Address Register / Registrų centras, CC BY 4.0; simplified for this map.";
 kaunasDistrictRecord.sources.push("https://boundaries.biip.lt/v1/municipalities/52/geometry");
 kaunasDistrictRecord.source_labels.push('Kaunas District boundary source (CC BY 4.0)');
}
if(!data.some(row=>row.id==="proposal-global-citizens-assembly-ai"))data.push(released("value10"));
const aiAssemblyProposal=data.find(row=>row.id==="proposal-global-citizens-assembly-ai");
if(aiAssemblyProposal){
 const source="https://www.linkedin.com/feed/update/urn:li:activity:7533271665531633665/", label="Democracy R&D: December 10 briefing";
 const urls=Array.isArray(aiAssemblyProposal.sources)?[...aiAssemblyProposal.sources]:[];
 const labels=urls.map((url,i)=>aiAssemblyProposal.source_labels?.[i]||url);
 if(!urls.includes(source)){urls.push(source);labels.push(label);}
 const join='https://www.humanity-sets-the-pace.ai/join';
 if(!urls.includes(join)){urls.push(join);labels.push('Humanity Sets the Pace: sign up, volunteer, or register an organization');}
 aiAssemblyProposal.sources=urls; aiAssemblyProposal.source_labels=labels;
}
const locationCopy=Object.freeze(released("value11"));
const publicLocationCopy=a=>{
 const copy=Object.hasOwn(locationCopy,a.id)?locationCopy[a.id]:a.public_location_note;
 return copy?.replace(/(?:^|(?<=\. )|(?<=\.))\s*The (?:pin marks the city, not the building|pins mark (?:the )?cities, not (?:the )?buildings)\.(?=\s|$)/gi,'').trim();
};
const englishCardTitles=Object.freeze(released("value12"));
const displayCardTitle=a=>englishCardTitles[a.id]||a.name;
const comparisonRows=released("comparisonRows");
comparisonRows.push(released("value13"));
comparisonRows.push(released("value14"));
data.push(released("value15"));
data.push(...comparisonRows);
const plainEnglishFieldOverrides=released("plainEnglishFieldOverrides");
for(const row of data){if(Object.hasOwn(plainEnglishFieldOverrides,row.id))Object.assign(row,plainEnglishFieldOverrides[row.id]);}

let comparisonKinds=new Set(),comparisonOnly=false;
const comparisonMenu=pick('comparison-menu'),comparisonLegend=pick('comparison-legend');
const comparisonBoxes=[...comparisonMenu.querySelectorAll('input[type=checkbox][value]')];
const comparisonSwitch=pick('comparison-switch'),comparisonOnlyBox=pick('comparison-only');
const comparisonCountLabel=pick('comparison-count');
const comparisonOnlyActive=()=>comparisonOnly&&(comparisonKinds.size>0||relatedVisible())&&relatedAvailable();
const comparisonRecord=a=>!!a.comparison_selection;
const comparisonLabel=a=>a.comparison_selection==='none'?'No lottery':'Selection unverified';
const comparisonVisible=a=>comparisonKinds.has(a.comparison_selection)&&relatedAvailable();
let showRelated=false,relatedOnly=false,refreshRelatedViewport=()=>{};
const relatedButton=pick('related-deliberations'),relatedLegend=pick('related-legend');
function relatedRecord(a){return a.programme_context_only===true&&a.program_key==='wwviews2015'}
function relatedAvailable(){return !programmeFocus&&(eventTime.value==='past'||eventTime.value==='all')}
function relatedVisible(){return showRelated&&relatedAvailable()}
function relatedOnlyActive(){return relatedVisible()&&relatedOnly}
let programmeFocus=null,programmeGeneration=0,programmePointIndex=null;
const marseilleRecurring=data.find(r=>r.id==="04c59d320135");
if(marseilleRecurring)Object.assign(marseilleRecurring,released("value16"));
const lilleDemocracy=data.find(row=>row.id==="md-ed9d47a54758");
if(lilleDemocracy){
 const key="city:FRA:Lille";
 lilleDemocracy.map_alias_keys=[...new Set([...(lilleDemocracy.map_alias_keys||[]),key])];
 lilleDemocracy.map_alias_places={...(lilleDemocracy.map_alias_places||{}),[key]:'Lille'};
 lilleDemocracy.public_location_note='The French convention met at L’Atelier de Sciences Po Lille. The pin marks the city, not the building.';
 lilleDemocracy.sources=[...lilleDemocracy.sources,"https://newsroom.univ-lille.fr/actualite/une-convention-citoyenne-pour-repenser-la-democratie"];
 lilleDemocracy.source_labels=[...lilleDemocracy.source_labels,'University of Lille: host venue and national remit'];
}
const centreValDeLoirePanel=data.find(row=>row.id==="sfb-1734"),
 lotEtGaronneCouncil=data.find(row=>row.id==="md-fc2dc1fa9f3b");
if(centreValDeLoirePanel){
 const row=centreValDeLoirePanel;
 row.map_key="region:FRA:Centre-Val de Loire";row.scope_boundary_key="region:FRA:Centre-Val de Loire";row.program_key="centre-val-de-loire-cop-2019";
 row.meeting_locations=released("value17");
 row.map_alias_keys=[...new Set([...(row.map_alias_keys||[]).filter(key=>key!=="city:FRA:Centre-Val de Loire, France"),...row.meeting_locations.map(loc=>loc.key)])];
 row.public_location_note='The shaded area shows the region covered by the panel. The same 23 members met in Orléans, Blois and Tours and online. The pins mark cities, not buildings.';
 row.sources=[row.sources[0],"https://www.centre-valdeloire.fr/sites/default/files/media/document-ressource/2020-10/20_03_03_COP.pdf"];row.source_labels=[row.source_labels[0],'Regional agreement: panel meeting dates and locations'];
}
if(lotEtGaronneCouncil)lotEtGaronneCouncil.scope_boundary_key="region:FRA:Lot-et-Garonne";
const regionGeometryPatch=released("regionGeometryPatch");
const scopedOutlines=released("scopedOutlines");
const replacedScopePoints=new Map();
for(const [id,[from,to,who]] of Object.entries(scopedOutlines)){
 const row=data.find(row=>row.id===id);
 const metroScope=['rennes-permanent-assembly-2023','md-c857df9de9ec','md-d4e2f00241e3','new51-19eca02d57ec','new51-3cbc1b470391'].includes(id);
 if(!row||(row.level!=='regional'&&!(metroScope&&row.level==='local'))||(row.map_key!==from&&row.map_key!==to))continue;
 if(metroScope){row.level='regional';row.place=to.slice('region:FRA:'.length);}
 row.map_key=to;row.scope_boundary_key=to;
 if(id==='new51-5fa28398bc9f')row.place='North of Tyne';
 row.map_alias_keys=(row.map_alias_keys||[]).filter(k=>k!==from);
 row.public_location_note=metroScope?'The outline shows '+who+'.':'The outline covers '+who+', not a meeting venue.';
 if(!data.some(a=>a!==row&&(a.map_key===from||(a.map_alias_keys||[]).includes(from))))replacedScopePoints.set(from,to);
}
// The place line names the same kind of place as the title. Display only; the feed is unchanged.
const shownPlaces=Object.freeze({"new51-5fa28398bc9f": "North of Tyne area, northern England", "new51-062d372f3df4": "Wattens and Volders, Kaunergrat, Leutasch and Reith; Tyrol State", "11a477d6de21": "Luxembourg Province", "2a860b4e76e6": "Wallonia Region", "66efd6c21326": "North Paris Suburbs (Plaine Commune)", "cfcbfffa32c6": "Drenthe Province", "7017c3c7366f": "Zeeland Province", "50ea010a023c": "South Holland Province", "2208bc14630e": "Bududa District", "364b82b5b264": "Butaleja District", "sfb-146": "Gipuzkoa Province", "sfb-157": "Vorarlberg State", "sfb-320": "Lazio Region; meeting in Rome", "sfb-363": "Walloon Brabant Province", "sfb-746": "Haute-Garonne Area", "sfb-1150": "Vorarlberg State", "sfb-1181": "Vorarlberg State; meeting at Bildungshaus Arbogast, Götzis", "sfb-1184": "Montafon Valley, Vorarlberg State", "sfb-1185": "Vorarlberg State", "sfb-1194": "Vorarlberg State", "sfb-1195": "Vorarlberg State", "sfb-1198": "Vorarlberg State", "sfb-1200": "Vorarlberg State", "sfb-1201": "Vorarlberg State", "sfb-1203": "Vorarlberg State", "sfb-1207": "Vorarlberg State", "sfb-1210": "Vorarlberg State", "sfb-1353": "Rhineland-Palatinate State", "sfb-1356": "Landshut Area, Bavaria", "sfb-1357": "Wunsiedel District, Bavaria", "sfb-1359": "Flevoland Province", "sfb-1362": "Rhône-Alpes Region", "sfb-1363": "Wallonia Region", "sfb-1370": "Nord-Pas-de-Calais Region", "sfb-1371": "Poitou-Charentes Region", "sfb-1677": "Rural Friesland Province", "sfb-1734": "Centre-Val de Loire Region", "sfb-1738": "Baden-Württemberg State; Mannheim, Weingarten/Ravensburg and Ulm forums", "sfb-2198": "Grosseto Province, Tuscany; opening and closing in Grosseto", "new51-3b35170f2fe0": "Occitanie Region", "new51-58655efb4cdf": "Vorarlberg State", "new51-07c5226c0844": "Besaya Valley, Cantabria", "new51-67e0d29f1613": "South Tyrol Province", "new51-06f6965355e6": "East Paris Suburbs (Est Ensemble)", "new51-34b92e557048": "Saarland State", "new51-097f1f4d5e74": "Monterrey, Nuevo León State", "new51-8071e26e1b48": "Six cities in Baden-Württemberg State", "new51-ea8d01064b93": "Centre-Val de Loire Region", "new51-19979c738d25": "Gipuzkoa Province", "new51-ed6001aa24f5": "Debagoiena Valley", "new51-aec1a662c103": "Uusimaa Region; meetings in Helsinki", "md-1390441fa7b4": "Bourgogne-Franche-Comté Region", "md-fc2dc1fa9f3b": "Lot-et-Garonne Area", "md-fe9c0ae76267": "Friesland Province", "md-a934ada36f20": "Zaanstreek–Waterland Area", "md-af1d97d69a3e": "South Chungcheong Province", "md-2b3e69f689df": "Debagoiena Valley (meetings in Bergara)", "md-7afcc064ebee": "Aargau Canton", "audit75-bourgogne-citizensday2016": "Bourgogne-Franche-Comté Region", "audit75-zuidholland2023": "South Holland Province", "bde1b7544c14": "Vorarlberg State", "7b24c46668df": "Vorarlberg State", "daebdecf245e": "Vorarlberg State", "f1665778267e": "Vorarlberg State", "ccdc3ebfa70c": "Vorarlberg State", "los-lagos-climate-assembly-2023": "Los Lagos Region; opened in Puerto Montt", "sfb-435": "Nord-Pas-de-Calais Region", "pp-6815": "Rhône-Alpes Region", "drenthe-transport-2026": "Drenthe Province", "sfb-1322": "Salzburg State", "sfb-1323": "Salzburg State", "sfb-1324": "Salzburg State", "md-a0f264e9133e": "Salzburg State", "md-e901b87fff04": "Salzburg State", "md-53bae1202b27": "Salzburg City"});
const shownRegions=Object.freeze({"region:AUT:Vorarlberg": "Vorarlberg State", "region:AUT:Salzburg": "Salzburg State", "region:NLD:Drenthe": "Drenthe Province", "region:NLD:Zeeland": "Zeeland Province", "region:NLD:Flevoland": "Flevoland Province", "region:NLD:Zuid-Holland": "South Holland Province", "region:ESP:Gipuzkoa": "Gipuzkoa Province", "region:AUT:Oberösterreich": "Upper Austria", "region:DNK:Hovedstaden": "Capital Region", "region:DNK:Midtjylland": "Central Denmark Region", "region:DNK:Nordjylland": "North Denmark Region", "region:DNK:Sjælland": "Region Zealand", "region:FIN:Satakunta": "Satakunta Region", "region:BEL:Wallonie": "Wallonia Region", "region:BEL:Brabant wallon": "Walloon Brabant Province", "region:BEL:Province de Luxembourg": "Luxembourg Province", "region:FRA:Haute-Garonne": "Haute-Garonne Area", "region:FRA:Rhône-Alpes": "Rhône-Alpes Region", "region:DEU:Baden-Württemberg": "Baden-Württemberg State", "region:DEU:Rhineland-Palatinate": "Rhineland-Palatinate State", "region:ITA:Lazio": "Lazio Region", "region:FIN:Uusimaa": "Uusimaa Region", "region:KOR:South Chungcheong": "South Chungcheong Province", "region:CHE:Aargau": "Aargau Canton", "region:CHE:Geneva": "Canton of Geneva", "region:CHE:Neuchâtel": "Canton of Neuchâtel", "region:UGA:Bududa": "Bududa District", "region:UGA:Butaleja": "Butaleja District", "region:FRA:Est Ensemble": "East Paris Suburbs", "region:FRA:Occitanie": "Occitanie Region", "region:FRA:Lot-et-Garonne": "Lot-et-Garonne Area", "region:FRA:Centre-Val de Loire": "Centre-Val de Loire Region", "region:ESP:Besaya": "Besaya Valley", "region:ESP:Debagoiena": "Debagoiena Valley", "region:AUT:Montafon": "Montafon Valley", "region:BEL:Brussels-Capital": "Brussels-Capital Region"});
for(const row of data){
 if(shownPlaces[row.id])row.place=shownPlaces[row.id];
 // A second meeting place whose name still held its postcode.
 for(const [key,place] of Object.entries(row.map_alias_places||{}))if(/^Southwark, London SE1/.test(place))row.map_alias_places[key]='Southwark, London';
}
// Plain place lines: what readers see. The feed's own place text stays, and stays searchable.
const plainPlaces=Object.freeze({"jp-fujimi-jurors": "Fujimi, Saitama Prefecture", "jp-wako-large-projects": "Wako, Saitama Prefecture", "jp-higashimurayama-ordinance": "Higashimurayama, Tokyo", "jp-yuzawa-facilities-2018": "Yuzawa, Akita Prefecture", "jp-iwakura-school-meal-site-2017": "Iwakura, Aichi Prefecture", "jp-iwakura-comprehensive-plan-2019": "Iwakura, Aichi Prefecture", "jp-narashino-future-children-2007": "Narashino, Chiba Prefecture", "jp-koriyama-asmachi-2016": "Koriyama, Fukushima Prefecture", "jp-zama-comprehensive-plan-2009": "Zama, Kanagawa Prefecture", "JPN-mito-7th-comprehensive-plan-2022": "Mito, Ibaraki Prefecture", "JPN-koga-comprehensive-plan-2023": "Koga, Ibaraki Prefecture", "JPN-seki-town-planning-2023": "Seki, Gifu Prefecture", "JPN-kashiwa-comprehensive-plan-2023": "Kashiwa, Chiba Prefecture", "JPN-mizuho-comprehensive-plan-2024": "Mizuho, Gifu Prefecture", "JPN-akaiwa-future-design-2024": "Akaiwa, Okayama Prefecture", "JPN-toshima-ward-plan-2024": "Toshima, Tokyo", "ted-ishioka": "Ishioka, Ibaraki Prefecture", "ted-chitose": "Chitose, Hokkaido", "JPN-samukawa-2018-books": "Samukawa, Kanagawa Prefecture", "JPN-tama-climate-2025": "Tama, Tokyo", "JPN-kanagawa-regional-government-2009": "Yokohama, Kanagawa Prefecture", "ted-matsue": "Matsue, Shimane Prefecture", "ted-nara": "Eastern Nara, Nara Prefecture", "ted-kawasaki-ward-talks": "Kawasaki, Kanagawa Prefecture", "ted-kawasaki-wards-2014": "Kawasaki, Kanagawa Prefecture", "ted-kawasaki-public-buildings": "Kawasaki, Kanagawa Prefecture", "JPN-kawasaki-mirai-2024-south": "Kawasaki, Kanagawa Prefecture", "ted-sapporo-snow": "Sapporo, Hokkaido", "ted-sapporo-coming-of-age": "Sapporo, Hokkaido", "ted-sapporo-having-a-say": "Sapporo, Hokkaido", "ted-sapporo-ward-office": "Sapporo, Hokkaido", "JPN-sapporo-inclusive-city-2025": "Sapporo, Hokkaido", "JPN-sapporo-master-plan-2014": "Sapporo, Hokkaido", "ted-sapporo-vision-2011": "Sapporo, Hokkaido", "JPN-sapporo-community-development-2013": "Sapporo, Hokkaido", "JPN-sapporo-budget-review-2010": "Sapporo, Hokkaido", "ted-sapporo-program-review": "Sapporo, Hokkaido", "JPN-tawaramoto-fifth-plan-2025-2026": "Tawaramoto, Nara Prefecture", "ted-iyo": "Iyo, Ehime Prefecture", "ted-mitaka-kitano": "Mitaka, Tokyo", "ted-tajimi": "Tajimi, Gifu Prefecture", "ted-toyama": "Toyama, Toyama Prefecture", "ted-ami": "Ami, Ibaraki Prefecture", "ted-kumiyama": "Kumiyama, Kyoto Prefecture", "ted-chigasaki": "Chigasaki, Kanagawa Prefecture", "ted-musashino": "Musashino, Tokyo", "ted-takasaki-voice": "Takasaki, Gunma Prefecture", "ted-sagamihara-minami": "Sagamihara, Kanagawa Prefecture", "uk-elmbridge-climate-2025": "Elmbridge Borough, England", "nl-gelderland-climate-2022": "Gelderland Province", "jp-tokai-nuclear-own-issue-2020": "Tokai, Ibaraki Prefecture", "JPN-atsugi-climate-2023": "Atsugi, Kanagawa Prefecture", "JPN-tokachi-shimizu-plan-2019": "Shimizu, Hokkaido", "JPN-fujisawa-decarbonization-2025": "Fujisawa, Kanagawa Prefecture", "JPN-shizuoka-climate-2026": "Shizuoka, Shizuoka Prefecture", "ted-matsudo-climate": "Matsudo, Chiba Prefecture", "JPN-edogawa-climate-2022": "Edogawa, Tokyo", "ted-komaki": "Komaki, Aichi Prefecture", "JPN-fujisawa-choice-2010": "Fujisawa, Kanagawa Prefecture", "ted-voice-of-shizuoka": "Shizuoka, Shizuoka Prefecture", "JPN-ichihara-waste-2025": "Ichihara, Chiba Prefecture", "tachiarai-residents-council-2014": "Tachiarai, Fukuoka Prefecture", "sfb-44": "Planegg, near Munich", "sfb-233": "Albany, Western Australia", "sfb-206": "Geelong, Victoria", "sfb-161": "Lewisham, London", "correns-local-citizens-convention-2026": "Correns, a village in Provence", "11a477d6de21": "Luxembourg Province", "6593263c9a14": "Götzis, Vorarlberg", "5709fac5b9c0": "Portland, Oregon, and its suburbs", "sfb-31": "Berlin", "sfb-1285": "Upper Austria, meeting in Attnang-Puchheim", "sfb-1559": "Australian Capital Territory, meeting in Canberra", "sfb-1363": "Wallonia Region, Belgium", "sfb-1066": "Australian Capital Territory, meeting in Canberra", "sfb-745": "South Korea, meeting in Seoul", "sfb-1530": "South Korea, meeting in Seoul", "rennes-permanent-assembly-2023": "Rennes Métropole", "md-d133a15fe816": "Hackney, London", "md-a808159be45e": "Amager, Copenhagen", "sfb-1274": "South Australia, meeting in Adelaide", "sfb-1695": "Victoria, meeting in Melbourne", "sfb-337": "California, meeting in Torrance", "c5882d531224": "Zeguo", "sfb-1": "United Kingdom, meeting in Manchester", "sfb-212": "Canada Bay, Sydney", "sfb-219": "Scarborough, Perth", "sfb-235": "Perth", "md-2663f6181358": "Sursee-Mittelland", "d2244edcba79": "Albania, meeting in Tirana", "e6ff42f89b30": "Brussels", "b8a7b3a752e1": "California, meeting in Sacramento", "134d038bcab9": "Colorado, meeting in Denver", "sfb-13": "Cologne", "sfb-19": "Hanover", "sfb-41": "Munich", "sfb-54": "Minneapolis area, Minnesota", "sfb-62": "Washington, D.C.", "sfb-63": "Washington, D.C.", "sfb-65": "Winona, Minnesota", "sfb-67": "Twin Cities area, Minnesota", "sfb-68": "Rice County, Minnesota", "sfb-75": "River Falls, Wisconsin", "sfb-76": "Northfield, Minnesota", "sfb-86": "Jackson County, Oregon, meeting in Medford", "sfb-106": "Copenhagen", "sfb-114": "London", "sfb-131": "Valle del Samoggia", "sfb-132": "Dresden", "sfb-160": "Cambridge and Huntingdon area", "sfb-216": "Canberra", "sfb-218": "Perth area, Western Australia", "sfb-232": "Carine and nearby Perth suburbs", "sfb-241": "Waroona, Western Australia", "sfb-251": "Castelfranco di Sotto and nearby towns", "sfb-275": "Hunterdon County, New Jersey", "sfb-297": "Taipei and four regions", "sfb-305": "Zeguo Township, Zhejiang Province", "sfb-307": "Zeguo", "sfb-310": "Texas", "sfb-313": "Canberra", "sfb-315": "Philadelphia", "sfb-316": "17 communities", "sfb-320": "Lazio Region, meeting in Rome", "sfb-339": "Hokkaido", "sfb-348": "Tivaouane Peulh, near Dakar", "sfb-351": "North Macedonia, meeting in Skopje", "sfb-359": "Brussels", "sfb-365": "Copenhagen", "sfb-372": "West Northumberland County, Ontario", "sfb-373": "Mississauga and Halton, Ontario", "sfb-374": "Toronto area, Ontario", "sfb-377": "Ontario", "sfb-379": "Eastern Ontario", "sfb-384": "Ottawa, Ontario", "sfb-401": "Central and east Toronto, Ontario", "sfb-481": "Lille", "sfb-482": "Grenoble area", "sfb-596": "United Kingdom", "sfb-598": "Brussels", "sfb-607": "Rome", "sfb-622": "Brussels", "sfb-664": "Latvia", "sfb-817": "Lisbon", "sfb-857": "France", "sfb-921": "Lindau District, Bavaria", "sfb-957": "Oregon, meeting in Salem", "sfb-958": "Oregon, meeting in Salem", "sfb-959": "Oregon, meeting in Portland", "sfb-960": "Oregon, meeting in Salem", "sfb-961": "Oregon, meeting in Salem", "sfb-962": "Oregon, meeting in Salem", "sfb-963": "Oregon, meeting in Monmouth", "sfb-973": "Suhl, Thuringia", "sfb-974": "Tambach-Dietharz, Thuringia", "sfb-975": "Gera, Thuringia", "sfb-976": "Mühlhausen, Thuringia", "sfb-1036": "Columbus, Ohio", "sfb-1037": "Akron, Ohio", "sfb-1038": "Akron, Ohio", "sfb-1039": "Akron, Ohio", "sfb-1040": "Redwood County, Minnesota", "sfb-1045": "Syracuse, New York", "sfb-1054": "Massachusetts, meeting in Watertown", "sfb-1055": "Massachusetts, meeting in Watertown", "sfb-1075": "Munich area", "sfb-1076": "Braunschweig area", "sfb-1077": "Holzkirchen, Bavaria", "sfb-1082": "Greater Manchester, meeting in Manchester", "sfb-1088": "Perth, Scotland", "sfb-1124": "Frankfurt (Oder)", "sfb-1125": "Passau", "sfb-1132": "Brent, London", "sfb-1157": "Mauthausen, Langenstein and St. Georgen", "sfb-1162": "Mühlviertler Alm area, Upper Austria", "sfb-1169": "New South Wales, meeting in Canberra", "sfb-1178": "Hohenems, Vorarlberg", "sfb-1181": "Vorarlberg State, meeting in Götzis", "sfb-1183": "Alpine Rhine Valley", "sfb-1190": "Krumbach, Vorarlberg", "sfb-1197": "Nenzing and Frastanz, Vorarlberg", "sfb-1213": "Salvatierra (Agurain), Basque Country", "sfb-1228": "California, meeting in eight places", "sfb-1243": "Naturns, South Tyrol", "sfb-1281": "East Belgium", "sfb-1282": "East Belgium, meeting in Eupen and Bütgenbach", "sfb-1287": "Vöckla-Ager area, Upper Austria", "sfb-1288": "Traunstein area, Upper Austria", "sfb-1289": "Mühlviertler Kernland area, Upper Austria", "sfb-1351": "Sprengelkiez, Berlin", "sfb-1352": "Magdeburger Platz area, Berlin", "sfb-1354": "Cologne", "sfb-1358": "Toggenburg, St Gallen", "sfb-1361": "Szikszó area and Bódva Valley", "sfb-1364": "Bad Berleburg, North Rhine-Westphalia", "sfb-1365": "Rhône Valley and Languedoc", "sfb-1400": "Vienna", "sfb-1504": "Langenstein, Upper Austria", "sfb-1508": "Korsholm", "sfb-1532": "Tempelhof, Berlin", "sfb-1568": "Germany", "sfb-1583": "Ten cities", "sfb-1620": "Sutton Coldfield, England", "sfb-1622": "Gwangju, meeting in Hwasun", "sfb-1624": "Capital Region, meeting in Copenhagen", "sfb-1635": "North Denmark Region", "sfb-1636": "Region of Southern Denmark, meeting in Vejle", "sfb-1637": "North Denmark Region, meeting in Nørresundby", "sfb-1638": "Region Zealand", "sfb-1639": "Capital Region", "sfb-1642": "Daejeon", "sfb-1646": "Brussels-Capital Region", "sfb-1652": "Centre-Val de Loire Region", "sfb-1675": "Nantes area", "sfb-1684": "Amersfoort", "sfb-1685": "Amersfoort", "sfb-1686": "Borne", "sfb-1687": "Coevorden", "sfb-1688": "Eindhoven", "sfb-1691": "Nijmegen", "sfb-1692": "Schiedam", "sfb-1693": "Schiedam", "sfb-1694": "Steenwijkerland", "sfb-1716": "New Mexico", "sfb-1726": "Five towns in Baden-Württemberg State", "sfb-1738": "Baden-Württemberg State", "sfb-1754": "Braunschweig area", "sfb-1788": "Brussels, Spa and Wenduine", "sfb-1790": "Brussels", "sfb-1793": "Flanders, meeting in Brussels", "sfb-1796": "Brussels and Namur", "sfb-1802": "Canal area, Brussels", "sfb-1804": "Ottignies-Louvain-la-Neuve", "sfb-1805": "Ghent", "sfb-1807": "French-speaking Belgium, meeting in Brussels", "sfb-1808": "French-speaking Belgium, meeting in Brussels", "sfb-1811": "Belgium, meeting in Brussels", "sfb-1973": "Hikone area", "sfb-1977": "Kure", "sfb-2030": "Ichinomiya, Aichi Prefecture", "sfb-2031": "Moriyama, Shiga Prefecture", "sfb-2032": "Nagaokakyo, Kyoto Prefecture", "sfb-2034": "Wakayama", "sfb-2037": "Kanoya, Kagoshima Prefecture", "sfb-2041": "Goshogawara, Aomori Prefecture", "sfb-2079": "Zushi, Kanagawa Prefecture", "sfb-2081": "Toyama, Toyama Prefecture", "sfb-2082": "Kurobe, Toyama Prefecture", "sfb-2084": "Kakamigahara, Gifu Prefecture", "sfb-2086": "Komaki, Aichi Prefecture", "sfb-2087": "Moriyama, Shiga Prefecture", "sfb-2093": "Ginowan, Okinawa Prefecture", "sfb-2096": "Chitose, Hokkaido", "sfb-2097": "Ishikari, Hokkaido", "sfb-2098": "Goshogawara, Aomori Prefecture", "sfb-2101": "Ishioka, Ibaraki Prefecture", "sfb-2102": "Inashiki, Ibaraki Prefecture", "sfb-2153": "Oyama", "sfb-2154": "Itami", "sfb-2156": "Chigasaki", "sfb-2158": "Komaki", "sfb-2159": "Kumiyama Town", "sfb-2164": "Itabashi, Tokyo", "sfb-2165": "Kiyose, Tokyo", "sfb-2168": "Yamato, Kanagawa Prefecture", "sfb-2170": "Agliana, Tuscany", "sfb-2173": "Bagno a Ripoli", "sfb-2174": "Galliano, Tuscany", "sfb-2176": "Buonconvento", "sfb-2179": "Capannori", "sfb-2180": "Capannori", "sfb-2181": "Marina di Carrara, Tuscany", "sfb-2189": "Avane, Empoli", "sfb-2194": "Foiano della Chiana, Tuscany", "sfb-2198": "Grosseto Province, Tuscany", "sfb-2199": "Grosseto area, Tuscany", "sfb-2201": "North Livorno and Stagno, Tuscany", "sfb-2207": "Massarosa", "sfb-2208": "Montale, Tuscany", "sfb-2213": "Pietrasanta, Tuscany", "sfb-2216": "Pisa", "sfb-2218": "Poppi, Tuscany", "sfb-2219": "Prato", "sfb-2222": "Rosignano Solvay, Tuscany", "sfb-2231": "Serchio Valley, Tuscany", "sfb-2235": "San Miniato and Santa Croce sull’Arno", "new51-217b001db5a1": "New Hampshire, meeting in Concord", "new51-5974b16a2889": "Montrose County, Colorado", "new51-87048d80a79e": "Obolon District, Kyiv", "new51-f38ea0941fd0": "West Midlands, England", "new51-72d0da3863b8": "Bolzano", "new51-56da98e94552": "Southampton", "new51-cf0d0938f747": "Paris", "new51-ba31a1f504df": "Gothenburg", "new51-d9443dc89f1f": "Marzahn-Nord, Berlin", "new51-7d020fa654c1": "Glasgow", "new51-91c9aa3a1b29": "Shipley", "new51-a1052cd7a4fd": "Blackpool", "new51-2fc5bcf5905b": "Warwick", "new51-58a7d3d3ecfe": "Amsterdam", "new51-7f8988e63d24": "Barnet", "new51-5fbce506beeb": "Namur", "new51-05a10f51d1e0": "Rotterdam", "new51-e045e55e231a": "Romsey", "new51-07d291563554": "Osterburg, Saxony-Anhalt", "new51-d750e323d59b": "Duisburg", "new51-ef8e5b533d4c": "Marseille", "new51-472a0ee13258": "Leeds", "new51-5886da32891b": "Lambeth, London", "new51-8bdcb763e92c": "Blaenau Gwent", "new51-a7bf61d2bb69": "Norway", "new51-f93a2b35b792": "Blackburn", "new51-0c01ac2177c4": "Musashino, Tokyo", "new51-9f250b851845": "Fulda, Berlin and online", "new51-acbc673275cd": "Aarhus", "new51-ca35a69ce652": "Bologna", "new51-e82af765ef39": "Devon", "new51-25853b5adc4e": "Würzburg", "new51-097f1f4d5e74": "Nuevo León State, meeting in Monterrey", "new51-447ef33284d1": "Freiburg area", "new51-4cd4da79fd16": "Brighton & Hove", "new51-4f6068235ca2": "Sapporo, Hokkaido", "new51-931b9843e9b0": "Rudersdal", "new51-e997cccb9fad": "Nottingham, England", "new51-b1da64c8077d": "Leicester", "new51-5437a30e0e3d": "Copeland District", "new51-4a74b8b0ae95": "Zwolle", "new51-d825d6baa065": "Forest, Brussels", "new51-2173e234e22b": "Leiden", "new51-0d14dff8ed8d": "Medieval city center, Copenhagen", "new51-0a6bce209c3d": "Lancaster", "new51-6ce9755531ee": "Konstanz", "new51-cce27e96ab2a": "Nantes", "new51-d2460dcfea6f": "Milan", "new51-7750ea5231de": "London", "new51-2676baae3687": "Bonn", "new51-f80e6b70333b": "Kawasaki, Kanagawa", "new51-f8592774f396": "Tallinn", "new51-57ac49c513b7": "Westminster, London", "new51-dd123d623b53": "Paris", "new51-5ffa64baad1b": "Turku", "new51-c6f4dd29371b": "Birmingham and online", "new51-a5ab102e1d1d": "Preston, Lancashire", "new51-19eca02d57ec": "Métropole de Lyon", "new51-e292eef277a3": "Germany", "new51-270c28acfab5": "Capital Region and Southern Denmark", "new51-ffe1c76db804": "Brussels and online", "new51-ffeffa2c51e8": "Newham", "new51-cb6741eb7209": "North of England", "new51-fca6ca6af480": "Munich", "new51-6d31488bd3b9": "Kingston upon Thames, London", "new51-b905a613e56e": "Wandsworth, London", "new51-5fa28398bc9f": "North of Tyne area, England", "new51-d506fb396ccb": "Kassel", "new51-3cbc1b470391": "Lyon area", "new51-6c06e5159898": "Porirua", "new51-c3020431189d": "Southwark", "new51-a1744ea8c922": "Frankfurt", "new51-f024399a7034": "Villeurbanne, near Lyon", "new51-062d372f3df4": "Tyrol State", "new51-ac688370757d": "Kendal", "new51-662e69c6dba8": "Statenkwartier, The Hague", "new51-cfa2d24be572": "Érd", "new51-aec1a662c103": "Uusimaa Region, meeting in Helsinki", "md-13cd7889d31a": "Brussels and online", "md-090f9c3a144b": "Brussels and online", "md-d6589ab209cf": "Brussels and online", "md-87bb9fe891b0": "Brussels and online", "md-de39dc70a76d": "Brussels", "md-06a62f9adce8": "Athens, Florence, Vienna and online", "md-a7f6221a48c4": "Brussels and online", "md-5a4a3db738e9": "Brussels and online", "md-bb322cf65920": "Brussels and online", "md-6838de72d457": "Brussels and online", "md-fca2b23ba3b7": "Brussels and online", "md-084dd93d671d": "Austria, meeting in Innsbruck, Klagenfurt and Salzburg", "md-7017d6392a9e": "Eastern Austria, meeting in Vienna", "md-cbfd22777ca0": "Salzburg", "md-999b63a1a2f1": "Belgium", "md-4492e50b60d3": "Brussels", "md-d9cbb5892e32": "Odense and online", "md-7adbc7ea57f0": "Finland", "md-19f98e0a4842": "Luxembourg", "md-34794244169b": "Podgorica", "md-72d90f11dbc4": "Poland", "md-784cfb00c7c3": "Warsaw", "md-478a4547495e": "Seoul and Gwangju", "md-4f578b467308": "South Korea", "md-ba2a03d032c3": "Birmingham", "md-71b7adaf256e": "United Kingdom", "md-1323cb90dcbf": "Queensland", "md-fb2054ccff85": "Braunau am Inn, Upper Austria", "md-3b8f95205080": "Fußach, Vorarlberg", "md-841d8983ddb1": "Villach, Carinthia", "md-68e3f2df4ab3": "Wipptal Valley, Tyrol", "md-220400710864": "Wolkersdorf im Weinviertel, Lower Austria", "md-5d682ae10e99": "East Belgium", "md-0944702af64e": "East Belgium", "md-17b0c81564a1": "East Belgium", "md-8d962d704f10": "East Belgium", "md-d6cc4916a147": "East Belgium", "md-6262c2d0439b": "East Belgium", "md-a626a5e3513b": "East Belgium", "md-784458282b64": "East Belgium", "md-b941063f1ac2": "Auderghem", "md-410438881412": "Brussels-Capital Region", "md-4c39a6d7ef3e": "Eeklo", "md-934e5e5d935c": "Kessel-Lo, Leuven", "md-f888c3a8f94f": "Mechelen", "md-c5f24782c9e0": "Mechelen", "md-ec05352dcac1": "Saint-Gilles", "md-7a57f167246b": "Wichelen", "md-fe117e0a55d9": "King City, Ontario", "md-a6aa5e0d4561": "Aarhus", "md-191eef8ff1a9": "Lynetteholm, Copenhagen", "md-3a89ae7ab600": "Copenhagen", "md-12ec567065ba": "Odense", "md-eedc64f695c8": "Grenoble area", "md-a509dc219626": "Grenoble area", "md-d50edb54e768": "Rhône River basin", "md-0d017a9e15a8": "Bure area, Meuse", "md-d4e2f00241e3": "Nantes area", "md-343919feaab6": "Narbonne area", "md-c857df9de9ec": "Rennes Métropole", "md-e48ac8d043c8": "Les Lilas", "md-e6f461203147": "Belfast area, Northern Ireland", "md-bf843b831b22": "Barrow-in-Furness", "md-52f78c6e8a20": "Bude area", "md-d25d23e8fb85": "Cheshire East, England", "md-f65b014c0cd8": "Cumbria, England", "md-78794903d966": "Derry, Northern Ireland", "md-6bdac6d0d8e1": "Dudley and Brierley Hill, England", "md-385d773816b7": "Jersey", "md-fed4a1975ee4": "Headington, Oxford", "md-793cfaf76753": "South Yorkshire, England", "md-2209e28cb925": "West Midlands, England", "md-f867faadf182": "Budapest", "md-645da0e5ce19": "St. Michael, Eppan, South Tyrol", "md-84376f951418": "Meran, South Tyrol", "md-b4dd48c9ee2d": "Naturns, South Tyrol", "md-cd413434aa5d": "Ulten Valley, South Tyrol", "md-eb87e74dfe3c": "Vahrn, South Tyrol", "md-8778f48c554b": "Hamra, Beirut", "md-4549525b735a": "Kaunas District", "md-dab793323de4": "Amsterdam", "md-64d7548663b7": "Dronten", "md-e6c8aa71c8cb": "Sluis", "md-cebc884f2413": "Vliedberg, Vlijmen", "md-808b71c1a54b": "Grefsen and Kjelsås, Oslo", "md-2b3e69f689df": "Debagoiena Valley, meeting in Bergara", "md-e69ccf3c2c38": "Entre-Bois, Lausanne", "md-2663f6181358": "Sursee area", "audit75-cofoe-panel1-2021": "Strasbourg, Dublin and online", "audit75-cofoe-panel2-2021": "Strasbourg, Florence and online", "audit75-cofoe-panel3-2021": "Strasbourg, Warsaw and online", "audit75-cofoe-panel4-2021": "Strasbourg, Maastricht and online", "audit75-budapest-women-district6-2025": "District VI (Terézváros), Budapest", "audit75-queensland-plan-review-2014": "Queensland", "audit75-vorarlberg-energy-thueringen-2010": "Thüringen, Vorarlberg", "audit75-vorarlberg-energy-sulz-2010": "Sulz, Vorarlberg", "audit75-vorarlberg-energy-hittisau-2010": "Hittisau, Vorarlberg", "audit75-schenna-community-2021": "Schenna, South Tyrol", "audit75-schenna-landscape-2021": "Schenna, South Tyrol", "audit75-schenna-economy-2021": "Schenna, South Tyrol", "audit75-schenna-youth-2021": "Schenna, South Tyrol", "audit75-nhs-citizen-agenda-jury-2015": "Stoke-on-Trent, England", "audit-planning-rlp-2008-vallendar-pz1": "Vallendar", "audit-planning-rlp-2008-vallendar-pz2": "Vallendar", "audit-planning-rlp-2008-pirmasens-pz1": "Pirmasens", "audit-planning-rlp-2008-pirmasens-pz2": "Pirmasens", "audit-planning-rlp-2008-pruem-pz1": "Prüm", "audit-planning-rlp-2008-pruem-pz2": "Prüm", "audit-planning-enerwa-2015-pz1": "Wermelskirchen", "audit-planning-enerwa-2015-pz2": "Wermelskirchen", "audit75-bogota-cundinamarca-2025": "Bogotá, Soacha and Fusagasugá", "dip-quintanilla-school-2014": "Quintanilla, Cochabamba region", "firda-school-assembly-2025": "Friesland and northern Flevoland", "central-oregon-ai-2026": "Central Oregon, meeting in Redmond", "proposal-uk-in-one-room-nsp-2027": "United Kingdom", "proposal-greater-manchester-citizens-assembly-858": "Greater Manchester", "gm-live-well-citizens-assembly-2026": "Greater Manchester", "wwviews2015-context-philippines": "Quezon City", "euskadi-energy-climate-assembly-2027": "Basque Country", "my-budget-south-korea-2020-panel": "South Korea", "los-lagos-climate-assembly-2023": "Los Lagos Region", "south-carolina-forum-2026": "South Carolina, meeting in Columbia", "uk-rethinking-water-wharfe-2021": "River Wharfe area, Yorkshire", "uk-rethinking-water-estuary-2022": "Thames Estuary, England", "uk-rethinking-water-windermere-2022": "Windermere area, Cumbria", "sfb-104": "Copenhagen", "sfb-117": "Bern", "sfb-108": "Copenhagen", "sfb-109": "Copenhagen", "pp-13214": "Western Sydney", "gothenburg-streets-2026": "Gothenburg", "hungary-civilek-uj-alapon-assembly-2026": "Budapest", "proposal-global-citizens-assembly-ai": "Worldwide", "demo-deliberation-nesta": "United Kingdom", "demo-deliberation-tps": "Philadelphia, Pennsylvania", "deliberation-listening-to-the-city-2002": "New York City", "deliberation-new-orleans-recovery-2006": "New Orleans, Louisiana", "deliberation-nyc-first-pb-2011": "New York City", "deliberation-scotland-education-discussion-2022": "Scotland"});
for(const row of data){
 const plain=plainPlaces[row.id];
 if(plain){if(row.place)row.search_aliases=[...new Set([...(row.search_aliases||[]),row.place])];row.place=plain;}
 for(const [k,v] of Object.entries(row.map_alias_places||{}))if(/, Frankrig$/.test(v))row.map_alias_places={...row.map_alias_places,[k]:v.replace(/^.*\d{5} /,'').replace(', Frankrig','')};
}
const rouenCity=data.find(x=>x.id==='new51-d0387552cbb7');
const rouenBadKey="city:FRA:286 Bois d'Oissel, 27190 Glisolles, France";
if(rouenCity?.map_key===rouenBadKey){
 const to='city:FRA:Rouen';
 rouenCity.map_key=to;rouenCity.place='Rouen';rouenCity.lat=49.44369;rouenCity.lon=1.0872;
 rouenCity.map_alias_keys=(rouenCity.map_alias_keys||[]).filter(k=>k!==rouenBadKey&&k!==to);
 rouenCity.public_location_note='The pin marks Rouen. We don’t know the exact meeting site.';
 if(!data.some(a=>a!==rouenCity&&(a.map_key===rouenBadKey||(a.map_alias_keys||[]).includes(rouenBadKey))))replacedScopePoints.set(rouenBadKey,to);
}

const GRAND_DEBAT='sfb-857',GRAND_DEBAT_GROUP='grand-debat-2019';
const grandDebatCopy=released("grandDebatCopy");
const grandDebatParent=data.find(row=>row.id===GRAND_DEBAT);
if(grandDebatParent){grandDebatParent.program_key=GRAND_DEBAT_GROUP;grandDebatParent.event_summary=released("value18");}
const ELECTION_DAY_GROUP='election-deliberation-day-2004';
const electionDayParent=data.find(row=>row.id==='sfb-316');
if(electionDayParent)electionDayParent.program_key=ELECTION_DAY_GROUP;
// Existing multi-site parent records. Alias points stay as-is; this enables a view, not new records.
// Verified sites belong to their existing record, never separate case rows.
const verifiedMeetingSites= new Map();
for(const row of data){
 if(!Array.isArray(row.verified_meeting_sites)||!row.verified_meeting_sites.length||typeof row.program_key!=='string'||!/^[-a-z0-9]+$/.test(row.program_key)||typeof row.program_label!=='string'||!row.program_label.trim())continue;
 const seen=new Set();
 const sites=row.verified_meeting_sites.filter(s=>{
  if(!s||typeof s.id!=='string'||!/^[-a-z0-9]+$/.test(s.id)||typeof s.key!=='string'||!/^city:[A-Z]{3}:.+$/.test(s.key)||seen.has(s.id)||seen.has(s.key)||
     !Number.isFinite(s.lon)||Math.abs(s.lon)>180||!Number.isFinite(s.lat)||Math.abs(s.lat)>85||
     ![s.place,s.date,s.heading,s.summary].every(v=>typeof v==='string'&&v.trim())||
     !Array.isArray(s.sources)||!s.sources.length||!s.sources.every(item=>Array.isArray(item)&&item.length===2&&typeof item[0]==='string'&&typeof item[1]==='string'&&/^https?:\/\//.test(item[1])))return false;
  seen.add(s.id);seen.add(s.key);return true;
 });
 if(sites.length){
  verifiedMeetingSites.set(row.id,sites);
  row.map_alias_keys=[...new Set([...(row.map_alias_keys||[]),...sites.map(s=>s.key)])];
 }
}
const singleParentLocationGroups=Object.freeze(released("value19"));
for(const row of data){const group=singleParentLocationGroups[row.id];if(group)row.program_key=group[0];}
const programmeGroups=new Map(),programmeLabels={ [ELECTION_DAY_GROUP]:'By the People · 2004 Election Deliberation Day', "centre-val-de-loire-cop-2019":'Centre-Val de Loire Regional COP · Meeting locations', 'grand-debat-2019':'Grand Débat National · Citizen conferences',wwviews2015:'World Wide Views on Climate and Energy · 2015',ecc2009:'European Citizens’ Consultations · 2009','democratic-toolbox2009':'European Citizens’ Panel on participation','democracy-in-practice-bolivia-2014':'Democracy in Practice · Bolivia, 2014'};
for(const row of data)if(verifiedMeetingSites.has(row.id))programmeLabels[row.program_key]=row.program_label;
function programmeEligible(row){return discoverable(row)||relatedRecord(row)}
for(const row of data)if(typeof row.program_key==='string'&&row.program_key&&programmeEligible(row)){
 if(!programmeGroups.has(row.program_key))programmeGroups.set(row.program_key,[]);
 programmeGroups.get(row.program_key).push(row);
}
function programmePointsFor(row){
 if(row.id===GRAND_DEBAT){
  const documented=(row.meeting_locations||[]).filter(loc=>Object.hasOwn(grandDebatCopy,loc.key)).map(loc=>loc.key);
  if(realReady)return documented.filter(key=>pointFeatures.has(key));
  if(!programmePointIndex)programmePointIndex=new Map([...world.querySelectorAll('circle.city-marker')].map(el=>[el.dataset.mapKey,el]));
  return documented.filter(key=>programmePointIndex.has(key));
 }
 if(row.id==='sfb-316'&&realReady)return (row.map_alias_keys||[]).filter(key=>pointFeatures.has(key));
 if(realReady)return [...(recordPointKeys.get(row.id)||[])];
 if(!programmePointIndex)programmePointIndex=new Map([...world.querySelectorAll('circle.city-marker')].map(el=>[el.dataset.mapKey,el]));
 return [row.map_key,...(row.map_alias_keys||[])].filter(k=>programmePointIndex.has(k));
}
function programmeInfo(key){
 const rows=programmeGroups.get(key);
 if(!rows)return null;
 const keys=[...new Set(rows.flatMap(programmePointsFor))];
 return keys.length>=2?{rows,keys}:null;
}
for(const [key,label] of Object.values(singleParentLocationGroups))programmeLabels[key]=label;
programmeLabels['buergerforum-germany-2011']='Germany’s Citizens’ Forum · 2011';
function programmeTitle(key){return Object.hasOwn(programmeLabels,key)?programmeLabels[key]:'Event locations'}
function appendParentEventLink(card,row,label,group){
 const programme=document.createElement('p');programme.className='kind programme-parent';
 const link=document.createElement('a');link.className='programme-parent-link';link.textContent=label;
 const params=new URLSearchParams({dwp:'1'});
 params.set(group?'programme':'event',group||row.id);link.href='#'+params;
 link.onclick=e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(group){if(startProgramme(group,row.id))e.preventDefault();return}
  e.preventDefault();choose(row.map_key,row.id);selectSidebarEvent(row);
 };
 programme.append('Part of ',link);card.append(programme);
}
const WWVIEWS_TITLE='World Wide Views on Climate and Energy';
const wwviewsOverview=Object.freeze(released("value20"));
const baseProgrammeStories=Object.freeze({
 wwviews2015:wwviewsOverview,
 ecc2009:released("value21"),
 'democratic-toolbox2009':released("value22"),
 'democracy-in-practice-bolivia-2014':released("value23"),
 'buergerforum-germany-2011':released("value24")
});
function sharedLocationTreatment(row,site){
 return Object.hasOwn(baseProgrammeStories,row.program_key)||((row===electionDayParent||row===centreValDeLoirePanel)&&!!site);
}
function sharedLocationLead(row){
 return baseProgrammeStories[row.program_key]?.lead||'What should governments do about climate and energy ahead of the Paris talks?';
}
const centreVenueLeads=Object.freeze(released("value25"));
function appendLocationOverview(card,row){
 const group=row.program_key;
 const name=document.createElement('p');name.className='kind programme-parent';
 if(group==='wwviews2015'){
  const link=document.createElement('a');link.className='programme-parent-link';
  link.textContent=WWVIEWS_TITLE;link.href=localMapLink('#dwp=1&programme=wwviews2015&overview=1');
  link.onclick=e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   if(startProgramme(group,row.id,{fromShare:true,overview:true})){
    e.preventDefault();pick('wwviews-overview-title')?.focus({preventScroll:true});
   }
  };
  name.append('Part of ',link,' · 2015');
 }else if(row===electionDayParent){
  const link=document.createElement('a');link.className='programme-parent-link';
  link.textContent=programmeTitle(group);link.href=localMapLink('#'+new URLSearchParams({dwp:'1',event:row.id}));
  link.onclick=e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();clearProgramme();clearWorldSearch();choose(row.map_key,row.id);selectSidebarEvent(row,undefined,{animatePoint:false});
   const title=list.querySelector('.sidebar-event-select[data-event-id="'+row.id+'"]:not([data-site-id])');
   title?.focus({preventScroll:true});if(title)centerClickedSidebarTitle(title);
  };
  name.append('Part of ',link);
 }else name.textContent='Part of '+programmeTitle(group);
 card.append(name);
 const story=baseProgrammeStories[group]||editedEventStories[row.id];
 if(story){
  const details=document.createElement('details'),summary=document.createElement('summary');
  details.className='event-story programme-overview';summary.textContent='Event overview';details.append(summary);
  appendFullStory(details,null,{edited:story},'');placeStoryAndSelection(card,details);
 }
 if(programmeInfo(group)&&(!programmeFocus||active||selectedEvent)){
  const button=btn('Show all locations',()=>startProgramme(group,row.id));
  button.className='programme-focus-toggle';
  button.title='Zoom the map to the locations documented here';
  card.append(button);
 }
}
function appendLocationSources(card,sources){
 const details=document.createElement('details'),summary=document.createElement('summary');
 details.className='more-sources programme-sources';details.append(summary);
 for(const [label,url] of sources){
  if(!/^https?:\/\//.test(url))continue;
  const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  link.className='event-source-link';link.textContent=label+'\u00a0↗';link.dataset.mapSource='';details.append(link);
 }
 if(details.children.length>1){summary.textContent='Sources ('+(details.children.length-1)+')';card.append(details);}
}
function appendGroupedParentLink(card,row){
 if(row.id===GRAND_DEBAT||row.id===centreValDeLoirePanel?.id||row===electionDayParent||(Object.hasOwn(singleParentLocationGroups,row.id)||verifiedMeetingSites.has(row.id))||!row.program_key||
    (programmeFocus&&!selectedEvent&&!active)||!programmeInfo(row.program_key))return;
 appendParentEventLink(card,row,programmeTitle(row.program_key),row.program_key);
}
function addProgrammeButton(card,row){
 if(programmeFocus){
  if(!programmePointsFor(row).length){const note=document.createElement('p');note.className='kind';note.textContent='No meeting point mapped for this record.';card.append(note)}
  return;
 }
 if(!row.program_key||!programmeInfo(row.program_key))return;
 const label=Object.hasOwn(singleParentLocationGroups,row.id)||row===centreValDeLoirePanel?'Show all locations':'Show all locations for this event';
 const button=btn(label,()=>startProgramme(row.program_key,row.id));
 button.className='programme-focus-toggle';button.setAttribute('aria-label',label);button.title='Show the locations documented on this map, not a complete worldwide list';card.append(button);
}
let captureProgrammeMap=()=>null,restoreProgrammeMap=()=>{},fitProgrammeMap=keys=>{
 const points=keys.map(k=>programmePointIndex?.get(k)).filter(Boolean).map(markerPoint);
 if(!points.length)return;
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),left=Math.min(...xs),top=Math.min(...ys),
  w=Math.max(2,Math.max(...xs)-left),h=Math.max(2,Math.max(...ys)-top);
 setView(main,{x:left-w*.12,y:top-h*.18,w:w*1.24,h:h*1.36});
};
function copyProgrammeScene(scene){return {view:scene.view&&{...scene.view},spoke:scene.spoke,spokeKeys:scene.spokeKeys?.slice(),page:scene.page,returnState:scene.returnState}}
function clearProgramme(){
 if(!programmeFocus)return;
 backButton.hidden=programmeFocus.previous.backHidden;programmeFocus=null;programmeGeneration++;clearMapChooser();active=null;selectedEvent=null;sidebarFocus=null;viewPlaceKeys=new Set();countryNav.value='';
 main.spoke=null;main.spokeKeys=null;detail.spoke=null;detail.spokeKeys=null;detailPanel.hidden=true;
}
function fitAllProgrammeLocations(){
 if(!programmeFocus)return;
 programmeFocus.awaitingSidebarIntent=true;
 clearMapChooser();active=null;selectedEvent=null;sidebarFocus=null;viewPlaceKeys=new Set();countryNav.value='';
 detailPanel.hidden=true;main.spoke=null;main.spokeKeys=null;detail.spoke=null;detail.spokeKeys=null;
 render();draw();fitProgrammeMap(programmeFocus.keys);
 const panel=list.closest('.case-panel');if(panel)panel.scrollTop=0;
}
function startProgramme(key,triggerId=null,{fromShare=false,overview=false}={}){
 overview=key==='wwviews2015'&&overview;
 const info=programmeInfo(key);if(!info)return false;
 if(programmeFocus?.key===key){programmeFocus.overview=overview;fitAllProgrammeLocations();return true}
 if(programmeFocus)endProgramme({focus:false,scroll:false});
 const panel=list.closest('.case-panel');
 const openCards=[...list.querySelectorAll('.case')].flatMap(card=>{
  const button=card.querySelector('.sidebar-event-select');
  const open=[...card.querySelectorAll('details')].flatMap((el,i)=>el.open?[i]:[]);
  return button&&open.length?[{eventId:button.dataset.eventId,siteId:button.dataset.siteId,open}]:[];
 });
 const previous={openCards,active,selectedEvent,sidebarFocus:sidebarFocus&&{...sidebarFocus},search:search.value,level:level.value,topic:topic.value,power:powerFilter,result:resultFilter,powerEnabled,
  time:eventTime.value,country:countryNav.value,limit,viewKeys:viewPlaceKeys===null?null:new Set(viewPlaceKeys),
  main:copyProgrammeScene(main),detail:copyProgrammeScene(detail),detailHidden:detailPanel.hidden,history:history.slice(),
  backHidden:backButton.hidden,panelScroll:panel?.scrollTop||0,pageScroll:window.scrollY||0,note:pick('sidebar-location-note')?.textContent,ol:captureProgrammeMap()};
 programmeFocus={key,keys:info.keys,rows:info.rows,previous,triggerId,overview};const serial=++programmeGeneration;
 search.value='';level.value='all';topic.value='';setPowerFilters();eventTime.value='past';limit=75;backButton.hidden=false;
 fitAllProgrammeLocations();
 if(!fromShare){
  pick('programme-view-back')?.focus({preventScroll:true});
  if(!embed?.directHistory&&window.matchMedia('(max-width:700px)').matches)requestAnimationFrame(()=>{
   if(serial===programmeGeneration)stage.scrollIntoView({block:'start',behavior:'instant'});
  });
 }
 return true;
}
function endProgramme({focus=true,scroll=true}={}){
 if(!programmeFocus)return false;
 const {previous:p,triggerId}=programmeFocus;
 clearProgramme();const serial=programmeGeneration;
 active=p.active;selectedEvent=p.selectedEvent;sidebarFocus=p.sidebarFocus;search.value=p.search;level.value=p.level;topic.value=p.topic;setPowerFilters(p.power,p.result,p.powerEnabled);
 eventTime.value=p.time;countryNav.value=p.country;limit=p.limit;viewPlaceKeys=p.viewKeys;
 Object.assign(main,p.main);Object.assign(detail,p.detail);detailPanel.hidden=p.detailHidden;history=p.history;
 backButton.hidden=p.backHidden;
 if(main.view)world.setAttribute('viewBox',[main.view.x,main.view.y,main.view.w,main.view.h].join(' '));
 if(detail.svg&&detail.view)detail.svg.setAttribute('viewBox',[detail.view.x,detail.view.y,detail.view.w,detail.view.h].join(' '));
 render();draw();restoreProgrammeMap(p.ol);
 if(p.note!==undefined&&sidebarFocus){
  let note=pick('sidebar-location-note');
  if(!note){note=document.createElement('p');note.id='sidebar-location-note';note.setAttribute('role','status');stage.after(note)}
  note.textContent=p.note;
 }
 const panel=list.closest('.case-panel');
 const restoreOpenCards=()=>{
  if(!p.openCards.length)return;
  for(const card of list.querySelectorAll('.case')){
   const button=card.querySelector('.sidebar-event-select');
   const match=button&&p.openCards.find(x=>x.eventId===button.dataset.eventId&&x.siteId===button.dataset.siteId);
   if(match){const details=card.querySelectorAll('details');for(const i of match.open)if(details[i])details[i].open=true;}
  }
 };
 restoreOpenCards();
 if(scroll&&panel)panel.scrollTop=p.panelScroll;
 if(focus&&triggerId)Array.from(list.querySelectorAll('.programme-focus-toggle')).find(b=>b.closest('.case')?.querySelector('.sidebar-event-select')?.dataset.eventId===triggerId)?.focus({preventScroll:true});
 if(scroll)requestAnimationFrame(()=>{if(serial===programmeGeneration){restoreOpenCards();if(panel)panel.scrollTop=p.panelScroll;if(window.scrollY!==p.pageScroll)window.scrollTo({top:p.pageScroll,behavior:'instant'})}});
 return true;
}
function renderWwviewsOverview(){
 heading.textContent='Initiative overview';count.textContent='';count.dataset.relatedCount='0';
 renderAreaNav();
 const card=document.createElement('section');card.className='case wwviews-overview-card';
 const title=document.createElement('h3');title.id='wwviews-overview-title';title.tabIndex=-1;title.textContent=WWVIEWS_TITLE;
 const date=document.createElement('p');date.className='event-dates';date.textContent='6 June 2015 · Worldwide consultation';
 card.append(title,date);
 appendFullStory(card,null,{edited:wwviewsOverview},'');
 const locations=btn('Show all locations on this map',()=>{
  programmeFocus.overview=false;fitAllProgrammeLocations();
  pick('programme-view-back')?.focus({preventScroll:true});
 });
 locations.className='programme-focus-toggle';card.append(locations);consolidateCardSources(card);list.append(card);
}
function renderProgrammeNav(nav){
 const back=btn('Back to previous view',()=>endProgramme());back.id='programme-view-back';
 nav.append(back);
 if(programmeFocus.overview)return;
 if((active||selectedEvent)&&!(programmeFocus.key===GRAND_DEBAT_GROUP&&findLocalSite(grandDebatParent,sidebarFocus?.key)))nav.append(btn('Show all event locations',fitAllProgrammeLocations));
 const note=document.createElement('p');
 if(programmeFocus.key==='wwviews2015'){
  note.append('Partial map coverage. The organizers reported ');
  const report=document.createElement('a');report.href='https://climateandenergy.wwviews.org/wp-content/uploads/2015/09/WWviews-Result-Report_english_low.pdf';report.target='_blank';report.rel='noopener noreferrer';report.textContent='97 debates in 76 countries ↗';
  note.append(report,'. Dashed dots are participating locations, not counted sortition records.');
 }else if(programmeFocus.key===GRAND_DEBAT_GROUP){
  note.textContent='One programme: 19 conferences and two workshops. Only documented meeting locations have dots. Unplotted locations are listed in the overview.';
 }else if(programmeFocus.key==='centre-val-de-loire-cop-2019'){
  note.textContent='One regional citizen panel met in Orléans, Blois and Tours, and online. The pins mark cities, not separate panels.';
 }else if(programmeFocus.key==='democracy-in-practice-bolivia-2014'){
  note.textContent='Three school pilots are listed; only locations with a reliable map point have pins. These were school councils, not public offices.';
 }else note.textContent='Only locations with a mapped point are shown. The wider event may have included other meetings.';
 nav.append(note);
}

function localCalendarDate(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
let statusToday=localCalendarDate();
function currentEventStatus(a,today=statusToday){
 if(standingInstitution(a)||(standingBodies[a.id]&&!recentStanding(a)))return null;
 const status=String(a.status||'').toLowerCase();
 if(/completed|cancelled|canceled|rejected/.test(status))return null;
 if(status==='planned')return 'Upcoming';
 if(a.require_completion_verification&&status==='ongoing')return 'Ongoing';
 const dateEdge=(value,end)=>{
  const v=String(value||'');
  if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v;
  if(/^\d{4}-\d{2}$/.test(v)){const [y,m]=v.split('-').map(Number);return v+'-'+(end?new Date(y,m,0).getDate():'01');}
  return null;
 };
 const start=dateEdge(a.date_start,false),end=dateEdge(a.date_end,true);
 if(end&&end<today)return null;
 if(start&&start>today)return 'Upcoming';
 if(end&&start&&start<=today)return 'Ongoing';
 if(/^(ongoing|underway|continuing institution|continuing programme|established)$/.test(status))return 'Ongoing';
 return null;
}
function upcomingSortKey(a){
 const raw=String(a.date_start||'');
 if(/^\d{4}(-\d{2})?(-\d{2})?$/.test(raw))return Date.parse(raw.length===4?raw+'-01-01':raw.length===7?raw+'-01':raw);
 return Infinity;
}
function syncFilterLabels(){root.querySelectorAll('.map-filter-control').forEach(el=>el.classList.toggle('at-default',el.querySelector('select').value===el.dataset.default))}
function standingInstitution(a){return standingBodies[a.id]?.institution===true}
const activeStandingCycles=released("activeStandingCycles");
function currentStandingCycle(a,today=statusToday){
 const cycle=Object.hasOwn(activeStandingCycles,a.id)?activeStandingCycles[a.id]:null;
 return cycle&&cycle.start<=today&&today<=cycle.through?cycle:null;
}
function allListPriority(a){
 if(proposedRecord(a))return 3;
 if(currentStandingCycle(a)||currentEventStatus(a)==='Ongoing')return 0;
 if(scheduledRecord(a)){
  return /^\d{4}-\d{2}-\d{2}$/.test(String(a.date_start||''))&&a.date_start>=statusToday?1:2;
 }
 return currentEventStatus(a)==='Upcoming'?1:4;
}
function activityGroup(a,mode=eventTime.value,today=statusToday){
 if(mode==='ongoing')return currentStandingCycle(a,today)?'Active standing cycles':'One-off assemblies underway';
 if(mode!=='upcoming')return '';
 const date=String(a.date_start||'');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return 'Announced · dates pending';
 return date<today?'Scheduled start passed · awaiting confirmation':'Scheduled starts';
}
function timeMatches(a,mode=eventTime.value){
 if(mode==='all')return true;
 if(mode==='proposed')return proposedRecord(a);
 if(proposedRecord(a))return false;
 if(scheduledRecord(a))return mode==='upcoming';
 if(mode==='past-only'){
  // Time filter for map listings, not evidence that a panel met or implemented its advice.
  const state=String(a.status||'').trim();
  const completed=/^(?:completed|held)\b/i.test(state);
  if(standingInstitution(a)||currentStandingCycle(a)||(!completed&&recentStanding(a)))return false;
  if(/^(?:ongoing|underway|active|established|continuing|recurring|planned|scheduled|proposed|cancell?ed|rejected|research lead)\b/i.test(state))return false;
  if(currentEventStatus(a))return false;
  const dateLimit=(value,end)=>{
   const m=String(value||'').trim().match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
   if(!m)return null;
   const [,year,month,day]=m;
   if(!month)return year+(end?'-12-31':'-01-01');
   return year+'-'+month+'-'+(day||(end?String(new Date(Number(year),Number(month),0).getDate()):'01'));
  };
  const start=dateLimit(a.date_start,false)||dateLimit(a.source_start_date,false);
  const end=dateLimit(a.date_end,true)||dateLimit(a.source_end_date,true);
  if(start&&start>statusToday||end&&end>=statusToday)return false;
  if(completed||end)return true;
  const year=Number(a.year),calendarYear=Number(statusToday.slice(0,4));
  return Number.isInteger(year)&&year>0&&year<calendarYear||!!start&&Number(start.slice(0,4))<calendarYear;
 }
 if(mode==='standing'){
  if(historyLens?.browsing()){
   // In the timeline, show a standing body's documented launch instead of
   // treating a later topic panel used as a present-day marker as its start.
   if(historyIndex.standingStarts?.[a.id])return true;
   if(historyIndex.standingCycleProxies?.includes(a.id))return false;
  }
  return recentStanding(a);
 }
 if(mode==='ongoing')return !!currentStandingCycle(a)||!standingInstitution(a)&&currentEventStatus(a)==='Ongoing';
 if(mode==='upcoming')return !standingInstitution(a)&&currentEventStatus(a)==='Upcoming';
 return currentEventStatus(a)!=='Upcoming'; // Default overview includes standing institutions as well as finite events.
}
const topic=pick('event-topic');
let topicCountryScope=null;
const toritamaRecord=data.find(a=>a.id==="md-3bf28954325d");
if(toritamaRecord){
 toritamaRecord.search_aliases=[...(toritamaRecord.search_aliases||[]),"Assembleia Cidadã RespirAR Puro","Respirar Puro"];
 toritamaRecord.event_summary=released("value26");
 toritamaRecord.source_labels=["Delibera Brasil: organizer’s account (Portuguese)","Marco Zero: how denim supports Toritama households (reporting, Portuguese)"];
 toritamaRecord.sources=[toritamaRecord.sources[0],"https://marcozero.org/trabalho-precario-de-mulheres-sustenta-industria-do-jeans-em-toritama/"];
}
const topicById=released("topicById");
const powerEvidence=released("powerEvidence");
powerEvidence["deliberation-porto-alegre-participatory-budgeting"]=released("value27");
powerEvidence["md-3bf28954325d"]=released("value28");
const mariahilfResultsRecord=data.find(a=>a.id==="audit75-vienna-klimateam-mariahilf-2023");
if(mariahilfResultsRecord){
 mariahilfResultsRecord.search_aliases=[...(mariahilfResultsRecord.search_aliases||[]),'Wiener Klimateam','Corneliusgasse','Vienna Climate Team'];
}
powerEvidence["audit75-vienna-klimateam-mariahilf-2023"]=released("value31");
powerEvidence["barking-imagine-galleon-citizens-panel-2025"]=released("value32");
powerEvidence["deliberation-reykjavik-my-neighborhood-2023"]=released("value33");
powerEvidence["sfb-210"]=released("value34");
Object.assign(powerEvidence,released("value35"));
const powerCopyBackedit=released("powerCopyBackedit");
for(const [id,copy] of Object.entries(powerCopyBackedit))if(powerEvidence[id])powerEvidence[id][3]=copy;
powerEvidence["my-budget-south-korea-2020-panel"]=released("value36");
Object.assign(powerEvidence,{"md-23eef9e6dbe6": ["", "law", "Some proposals became law", "France passed a law on medical help to die in August 2026, after most of the convention backed the idea. Parliament wrote its own version, so it doesn’t follow every proposal. The first cases are expected in 2027.", "https://www.senat.fr/dossier-legislatif/ppl24-661.html", "French Senate: the bill’s path"], "sfb-589": ["", "law", "Some proposals became law", "Three of the 15 proposals had become law by the summer of 2014. Parliament must now consider any petition with 1,000 signatures, and a new party needs 500 members, down from 1,000.", "https://kogu.ee/wp-content/uploads/2013/01/Peoples-assembly_summary-by-Praxis_2014-1.pdf", "Praxis: what became law"], "md-784458282b64": ["", "law", "Some proposals became law", "East Belgium’s laws now require care homes to have a council of relatives and set out how complaints are handled. Both answer the assembly’s recommendations.", "https://static.buergerdialog.be/wp-content/uploads/bd-umsetzungderempfehlungen-bericht2019-2024as-1.pdf", "Progress report, 2019–2024 (German)"], "66a90733541d": ["", "practice", "Put into practice without a new law", "The government accepted the citizens’ choice within days, and building resumed. The first of the two reactors started up in April 2026.", "https://www.world-nuclear-news.org/articles/third-unit-at-koreas-saeul-plant-starts-up", "World Nuclear News: reactor starts up"], "new51-bf8f4a10017f": ["", "practice", "Put into practice without a new law", "Akron launched a public database of housing violations and help for first-time buyers. Other proposals are still in progress, and some of the work had begun before the assembly met.", "https://signalakron.org/akron-mayor-shammas-malik-outlines-progress-on-housing-recommendations/", "Signal Akron: the mayor’s progress report"], "sfb-1969": ["", "practice", "Put into practice without a new law", "Tajimi put a landslide map in its guide for new residents and changed a downtown bus route to connect with other lines. That is the city’s own account.", "https://www.city.tajimi.lg.jp/_res/projects/default_project/_page_/001/008/043/2010sinchoku27.pdf", "City progress report (Japanese)"], "md-1edb17203404": ["", "practice", "Put into practice without a new law", "Every Paris district now has a team that brings services together to help people living on the street, following the second group’s plan.", "https://www.paris.fr/pages/le-droit-de-suite-garantie-de-l-impact-de-l-assemblee-citoyenne-29054", "City of Paris: what became of the proposals"], "md-d20ba940bf26": ["", "practice", "Put into practice without a new law", "Slavutych handed out sorting guides and started a trial in one neighborhood. We haven’t found news of the new sorting stations being built.", "https://slavutych.info/news/novosti_slavuticha_i_regiona/31281-slavutic-vprovadzuje-persi-rekomendaciyi-gromadskoyi-asambleyi-shhodo-povodzennia-z-vidxodami.html", "Slavutych.info: the first results (Ukrainian)"], "e1460fb3e0a9": ["", "practice", "Put into practice without a new law", "The gallery removed the outdoor art cubes after residents said they put people off.", "https://apollo-magazine.com/citizens-assemblies-national-gallery-new-art-exchange-nottingham-birmingham-museums/", "Apollo: residents scrap the street gallery"]});
Object.assign(powerEvidence,{"md-5af156611e4e": ["", "practice", "Put into practice without a new law", "Wassenaar lowered the speed limit to 30 km/h on most village streets from February 27, 2026, after the assembly recommended it. The council approved the change 20 to 1.", "https://www.wassenaar.nl/30-kmu-in-wassenaar-0", "Municipality: 30 km/h in Wassenaar (Dutch)"], "md-59b3a714ff87": ["", "plan", "Adopted into a plan", "Heerenveen’s council adopted a plan for the town center in December 2019. It drew on projects from both residents and local businesses.", "https://www.heerenveen.nl/actueel/tijdlijn-centrumvisie/", "Municipality: timeline of the plan (Dutch)"], "sfb-1083": ["", "plan", "Adopted into a plan", "Councillors endorsed the assembly’s 17 proposals, which shaped Camden’s 2020–2025 climate plan. A panel of residents, which the assembly had asked for, kept watch on the plan until 2025.", "https://www.camden.gov.uk/the-story-of-climate-action-in-camden-so-far", "Camden Council: the story so far"], "new51-3b35170f2fe0": ["", "plan", "Adopted into a plan", "The regional council’s Green Pact, voted in November 2020, took in the assembly’s 52 priority measures.", "https://lelab.laregion.fr/Une-convention-citoyenne-pour-contribuer-au-Pacte-Vert-regional", "Occitanie region: the convention and the Green Pact (French)"], "md-77469575e8d1": ["", "plan", "Adopted into a plan", "Arnhem worked the assembly’s advice on waste into its cleaner-city program, which the council adopted in December 2025. Work began in 2026.", "https://arnhem.begroting-2027.nl/p67914/inzamelvoorzieningen", "City budget for 2027 (Dutch)"], "md-d4e2f00241e3": ["", "practice", "Put into practice without a new law", "Nantes Métropole answered the convention with 102 commitments. By June 2022 it said 29 were finished, 59 were underway and 14 hadn’t started.", "https://dialoguecitoyen.metropole.nantes.fr/blog/convention-citoyenne-quel-bilan-un-an-apres", "Nantes Métropole: one year on (French)"], "new51-b2fa5fe2c6b4": ["", "plan", "Adopted into a plan", "In November 2025, Fort Collins voters backed a plan for the old stadium site that supports the assembly’s recommendations. The park itself is still being designed.", "https://ourcity.fcgov.com/future-of-hughes", "City of Fort Collins: the future of Hughes"], "md-9d0ee6b334c7": ["", "practice", "Put into practice without a new law", "Jurors told researchers that some local projects began following the rules as they had advised, with better consultation and more open spending. A 2026 review found little lasting reform.", "https://europeandemocracyhub.epd.eu/exploring-worldwide-democratic-innovations-malawi/", "European Democracy Hub: the case study"]});
Object.assign(powerEvidence,{"3b7187a7dd7b": ["", "plan", "Adopted into a plan", "In May 2026 the cabinet took up 41 of the assembly’s 82 proposals. Many of those were already in the works.", "https://www.rijksoverheid.nl/actueel/nieuws/2026/05/29/kabinet-neemt-helft-van-het-nationale-burgerberaad-klimaat-meteen-over", "The cabinet’s answer, May 2026 (Dutch)"], "39afb7415bea": ["", "practice", "Put into practice without a new law", "Watercare, the city’s water company, built a small test plant for recycled drinking water. A full-size plant hasn’t been decided.", "https://www.waternz.org.nz/Story?Action=View&Story_id=2300", "Water New Zealand: building the test plant"], "sfb-909": ["", "practice", "Put into practice without a new law", "The city put more money into replacing old stoves, a million zlotys a year. A watchdog group counted 7 of the 55 ideas done by 2022.", "https://jawnylublin.pl/cztery-lata-po-panelu-obywatelskim-para-poszla-w-gwizdek/", "Jawny Lublin: seven of 55, April 2022 (Polish)"], "sfb-1438": ["", "practice", "Put into practice without a new law", "The council followed the residents’ vote for a tunnel under the town center. It opened in 2007, 16 years later.", "https://www.bpb.de/shop/zeitschriften/apuz/archiv/538942/mehr-mitentscheidung-in-der-demokratie-ist-moeglich/", "Organizer’s account of the decision (German)", "https://www.gevelsberg.de/Unsere-Stadt/Chronik/", "Town history: the tunnel’s opening (German)"], "new51-07d291563554": ["", "practice", "Put into practice without a new law", "Since September 2026, cyclists must follow the one-way rule on Osterburg’s Breite Straße during shopping hours, as the council of residents asked. That is one of its 21 recommendations.", "https://osterburg.de/Verwaltung-Politik/Mitteilungen/Neue-Einbahnstra%C3%9Fenregelung-f%C3%BCr-Radverkehr-ab-01-09-2026.php?ModID=255&FID=3971.42884.1&kat=3971.3", "Town of Osterburg: the new rule (German)"]});
Object.assign(powerEvidence,{"new51-8173d867234a": ["", "practice", "Put into practice without a new law", "A year after the assembly asked for it, the city opened an office giving advice on home energy. We don’t know whether it is still open.", "https://tervezzukmiskolcot.hu/hirek/energetikai-segitseg-miskolciaknak", "City of Miskolc: how the office came about (Hungarian)"]});
Object.assign(powerEvidence,{"sfb-73": ["", "plan", "Adopted into a plan", "The Jefferson Center, which ran the jury, says the jury’s recommendations went into Dakota County’s updated long-term plan.", "https://cndp.us/wp-content/uploads/2012/10/Chatfield-School-district.pdf", "Jefferson Center: what came of the jury (last page)"], "sfb-74": ["", "practice", "Put into practice without a new law", "In September 1998, Orono voters passed a property tax for their schools. The Jefferson Center, which ran the jury, says it included the jury’s recommendations.", "https://cndp.us/wp-content/uploads/2012/10/Chatfield-School-district.pdf", "Jefferson Center: what came of the jury (last page)"]});
Object.assign(powerEvidence,{"sfb-232": ["", "practice", "Put into practice without a new law", "The jury said to keep the exit open and make the road safer. The state accepted that and paid for the safety work. The plan was built, and the complaints stopped.", "https://participedia.net/case/4528", "Participedia: what the state promised, and what happened next"], "sfb-158": ["", "practice", "Put into practice without a new law", "Graz rebuilt the street. A city booklet says the plan came out of the residents’ process, and that it’s now calmer, with more room for people on foot.", "https://www.graz.at/cms/dokumente/10027232_8033447/1b0bd889/Verkehrsbrosch%C3%BCre%20dt%20NEU_150307.pdf", "City of Graz: the rebuilt street (PDF, German)"], "new51-19979c738d25": ["", "practice", "Put into practice without a new law", "The province set up grants so workers can cut their hours and farm, and reported them as part of its answer to the assembly. The first round, in 2025, paid €690,000 toward 13 projects.", "https://www.gipuzkoa.eus/documents/37117959/37888089/Asamblea%2BCiudadana%2Bde%2BGipuzkoa_Mayo%2B2025.pdf/0fdb6a99-9e38-110f-8c2b-40b057bac6d2", "Province of Gipuzkoa: what it did with each recommendation (PDF, Spanish)"], "redistricting-santa-clara-2021": ["", "law", "The city council adopted their map", "The city gave the commission the power to redraw the voting districts, with the council to pass its map into law. In March 2022 the council approved the map, unanimously.", "https://sanjosespotlight.com/santa-clara-revises-council-district-political-boundaries-redistricting-elections/", "San José Spotlight, March 2022: the council approves the map", "https://assets.ctfassets.net/neeknv90wybs/1bO8zJJNgGTodY7YYqEZRl/a405b93dc94db33a053bd02763a797f4/Santa_Clara_IRC.pdf", "City resolution: the commission’s powers (PDF)"]});
Object.assign(powerEvidence,{"pp-13253": ["", "effective", "Citizens’ decision took effect", "The residents choose who gets the money, and the foundation pays it. In 2026 they picked 38 projects.", "https://wnti.ch/a/kulturkomitee-wie-ein-zufaellig-ausgewaehltes-gremium-winterthurer-kultur-foerdert", "WNTI: how the committee works (German)"], "pp-6240": ["", "effective", "Citizens’ decision took effect", "The first panel wrote the rules and picked the winners. Thirteen groups got up to £10,000 each.", "https://www.involve.org.uk/news-opinion/opinion/what-citizen-participatory-grant-making-barking-and-dagenham", "Involve: inside the first panel"], "pp-4334": ["", "plan", "Adopted into a plan", "The council endorsed the first panel’s list of building projects, and used the second panel’s work for its 2014–15 budget.", "https://www.cgg.wa.gov.au/council-meetings/ordinary-council-meeting/27-may-2014/39/documents/8-cc158-attachment-a.pdf", "Council paper, May 2014 (PDF)"], "pp-6226": ["", "practice", "Put into practice without a new law", "The district opened an office for public participation, and called it a key result of the councils’ advice.", "https://www.berlin.de/ba-tempelhof-schoeneberg/_assets/politik-und-verwaltung/dialog-und-beteiligung/buerger-innenrat/tempelhof/ausfuehrliche-rueckmeldungen-buerger_innenrat-tempelhof.pdf", "The district’s reply (PDF, German)"], "sfb-1543": ["", "practice", "Put into practice without a new law", "The town built the park design most residents chose. It opened in 2007.", "https://www.montornes.cat/fitxer/12249/M%20Viu%2037.pdf", "The town’s magazine, 2007 (PDF, Catalan)"], "sfb-1210": ["", "plan", "Adopted into a plan", "The state’s 2023 farm plan passed without a vote against. The state calls the council’s work an important foundation for it, along with input from many others.", "https://vorarlberg.at/-/pr%C3%A4sentation-landwirtschaftsstrategie", "State of Vorarlberg: the new farm plan (German)"]});
Object.assign(powerEvidence,{"pp-14922": ["", "plan", "Adopted into a plan", "The company’s 2026 climate plan includes 70 measures from the group.", "https://www.francetvpro.fr/sites/default/files/telechargements/documents/Dossier%20Empreinte%20Carbone%20FTV%202026_0.pdf", "France Télévisions, 2026: the climate plan (PDF, French)"], "cfcbfffa32c6": ["", "law", "Written into the province’s rules", "The province wrote the option to split a house into separate homes into its rules. It says the assembly was part of the reason.", "https://www.provincie.drenthe.nl/publish/pages/147350/8-rapportage_opvolging_adviezen_burgerberaad_wonen.pdf", "Province of Drenthe: what became of each recommendation (PDF, Dutch)"]});
Object.assign(powerEvidence,{"new51-5fa28398bc9f": ["", "practice", "Put into practice without a new law", "Leaders approved up to £1 million for greener homes and businesses. The authority says the money was a result of the assembly.", "https://www.northeast-ca.gov.uk/downloads/1763/ntca-oscsupplementalagenda-19mar24.pdf", "The authority on what came of it, 2024 (PDF)"], "new51-b4f8734c4abd": ["", "plan", "Adopted into a plan", "The minister said most of the ideas were already in the county’s plan or had been worked into it.", "https://www.buergerrat.de/en/news/first-climate-assembly-in-estonia/", "Buergerrat.de: what followed"], "new51-a72ef2bf1c36": ["", "practice", "Put into practice without a new law", "The city set up the citizens’ group they asked for, to check that it keeps its word.", "https://clermont-ferrand.fr/docs/delib/CM05052023/CM05052023_001_annexe_0.pdf", "City council, March 2023 (PDF, French)"], "new51-062d372f3df4": ["", "practice", "Put into practice without a new law", "Two towns got a tree-lined path between them, and another area started an energy co-op.", "https://www.tirol.gv.at/presse/meldungen/meldung/ein-jahr-tiroler-klimaraete/", "Tyrol State: one year on (German)"]});
Object.assign(powerEvidence,{"redistricting-san-diego-county-2020": ["", "effective", "Citizens’ decision took effect", "The county’s five voting districts are the ones the commission drew. They took effect right away.", "https://timesofsandiego.com/politics/2021/12/15/san-diego-county-receives-independent-commissions-final-redistricting-map/", "Times of San Diego, 2021: the final map"], "redistricting-santa-barbara-county-2020": ["", "effective", "Citizens’ decision took effect", "The county’s five voting districts are the ones the commission drew. About 135,000 people ended up in a new one.", "https://www.independent.com/?p=351520", "Santa Barbara Independent: who won and who lost"]});
Object.assign(powerEvidence,{"sfb-1262": ["", "law", "Some proposals became law", "It backed same-sex marriage, and voters agreed in 2015. Dropping the ban on blasphemy followed in 2018.", "https://goodauthority.org/news/the-irish-vote-for-marriage-equality-started-at-a-constitutional-convention/", "Good Authority: how the convention led to the marriage vote"], "sfb-1364": ["", "practice", "Put into practice without a new law", "The square was rebuilt with a new fountain, and the old war memorial became a peace memorial, as the residents had asked.", "https://www.siwiarchiv.de/umgestaltung-des-denkmals-am-goetheplatz-zu-einem-friedensdenkmal/", "Local archives blog: the peace memorial, 2023 (German)"], "c5882d531224": ["", "practice", "Put into practice without a new law", "All 12 of the building projects they put at the top were built, the researchers report.", "https://drive.google.com/file/d/1aLPo8LmBIsJ6Ez5GwQbSygxYhdQseIzq/view", "The researchers’ report: what was built"], "sfb-307": ["", "practice", "Put into practice without a new law", "Afterward the town congress put more money into pensions, poor villages and the environment.", "https://documents1.worldbank.org/curated/en/931011468148163529/pdf/616390PUB0Acco1351B0Extop0ID0185050.pdf", "World Bank book: what the town changed (PDF, pages 206–207)"], "new51-75060adb5adc": ["", "practice", "Put into practice without a new law", "A 2024 review counted 20 of the 49 binding ideas done and 25 more under way.", "https://ipp.expert/wp-content/uploads/2025/03/IPP_RAPORT_2024_Skutecznosc-paneli-obywatelskich-w-Polsce.pdf", "Review of Polish citizens’ panels, 2024 (PDF, Polish)"]});
Object.assign(powerEvidence,{"new51-ac688370757d": ["", "practice", "Put into practice without a new law", "The town has a climate hub in an old church hall. Town council papers say the jury’s ideas led to it.", "https://www.kendaltowncouncil.gov.uk/wp-content/uploads/2026/03/08-09-25-Environment-Committee-Agenda-Pack.pdf", "Kendal Town Council: progress on all 27 ideas, 2025 (PDF)"], "md-a626a5e3513b": ["", "practice", "Put into practice without a new law", "New teachers now learn to teach children with disabilities as part of their degree, as members had asked. An overhaul of the degree was already planned.", "https://static.buergerdialog.be/wp-content/uploads/regierungsbericht20260226bv1-bv5auszug.pdf", "Government: progress report, February 2026 (PDF, German)"], "md-74fda27641f4": ["", "practice", "Put into practice without a new law", "The city made an action plan and set aside startup money, says the Council of Europe, which backed the assembly.", "https://rm.coe.int/ca-leaflet-banja-luka-2024/48802ee81e", "Council of Europe: what the city has done so far (PDF)"]});
Object.assign(powerEvidence,{"md-c857df9de9ec": ["", "practice", "Put into practice without a new law", "The council adopted the residents’ charter in December 2022. The permanent assembly it called for began work in July 2023.", "https://metropole.rennes.fr/participation-citoyenne/la-participation-citoyenne-a-rennes-ville-et-metropole/", "Greater Rennes: how residents take part (French)"], "md-8eb53dda44bc": ["", "plan", "Adopted into a plan", "In July 2025 the town council approved a new way of collecting trash, based on the assembly’s advice.", "https://regioonline.nl/regio-amsterdam/heemstede-duurzaam-afvalbeleid/", "Regio Online: the council’s decision (Dutch)"], "md-bb0e93f25607": ["", "practice", "Put into practice without a new law", "The council tried out a low-traffic neighborhood in East Bristol after the assembly called for streets planned around people. In July 2026 councillors voted to keep it, if the money is approved. It is one of 17 recommendations.", "https://www.westofengland-ca.gov.uk/wp-content/uploads/2026/09/EBLN-Review-Report_Final-Endorsed-Report_Sep-2026_v4.1.pdf", "Independent review, September 2026 (PDF)"]});Object.assign(powerEvidence,{"md-b8cd125ffa1d": ["", "plan", "Adopted into a plan", "The council adopted the city’s long-term plan in February 2026. The plan says the assembly’s advice was worked into it, and points to its recommendations on meeting places and affordable homes.", "https://zoek.officielebekendmakingen.nl/gmb-2026-184188.html", "City of Maastricht: the 2040 plan (Dutch)"]});Object.assign(powerEvidence,{"md-93a8a543974a": ["", "practice", "Put into practice without a new law", "The mayor promised that ideas backed by at least 80 percent of the panel would bind the city. By December 2025 the city reported 20 new hydrogen buses, energy checks at five schools and 24 bike racks around the main square.", "https://panel-obywatelski.erzeszow.pl/static/img/k01/raport__rekomednacji_grudzien_2025_r.pdf", "City of Rzeszów: progress on all 51 ideas (PDF, Polish)"], "editorial60-scotland-climate": ["", "practice", "Put into practice without a new law", "The assembly asked for places to borrow and repair things in every community. The government agreed and paid for a national network, which grew from 22 projects in 2022 to 83 by November 2024.", "https://circularcommunities.scot/share-repair-network-impact-report/", "Circular Communities Scotland: how the network has grown"], "audit75-schenna-youth-2021": ["", "practice", "Put into practice without a new law", "Young people asked for a place of their own to play. By July 2023 the village had built one, with a soccer pitch and a beach volleyball court. Its youth advisory board had asked for it too.", "https://www.diebaz.com/2023/07/17/schenna-beteiligung-ist-unerlaesslich/", "Die BAZ: what’s been built, July 2023 (German)"], "audit75-vienna-klimateam-ottakring-2022": ["", "practice", "Put into practice without a new law", "The jury chose three projects. One, the area around Hippgasse, opened in November 2025 with 27 new trees, a car-free stretch and a water play area.", "https://presse.wien.gv.at/presse/2025/11/26/sima-czernohorszky-lamp-arapovic-hurra-das-klimafitte-hippviertel-in-ottakring-ist-da", "City of Vienna: the area opens, November 2025 (German)"], "md-dcc59d9b54d4": ["", "practice", "Put into practice without a new law", "The city picked six of the group’s 15 proposals to act on. By August 2026 it said four were done, including more night buses.", "https://lisboaparticipa.pt/pt/conselho-cidadaos/edicoes", "Lisbon: progress on each proposal (Portuguese)"], "md-cebc884f2413": ["", "practice", "Put into practice without a new law", "Neighbors founded a cooperative to carry out their own proposals, and it’s still running. Volunteers hold cleanup days twice a year.", "https://www.wcdv.nl/", "The Vliedberg cooperative (Dutch)"], "jp-backfill-koganei-2025": ["", "plan", "Adopted into a plan", "The city used the assembly’s ideas to update its climate plan in March 2026, and published a table matching the ideas to steps in the plan.", "https://www.city.koganei.lg.jp/kurashi/473/kankyokeikaku/ondankakeikaku/chikyuondanka_chukan.html", "City of Koganei: the updated plan, March 2026 (Japanese)"], "md-69390810489a": ["", "plan", "Adopted into a plan", "The council adopted a new policy on community centers on November 13, 2025. It uses the assembly’s recommendations to define what counts as a community center.", "https://lokaleregelgeving.overheid.nl/CVDR755812/1", "Vijfheerenlanden: the community center policy (Dutch)"]});Object.assign(powerEvidence,{"md-d0ceb188862a": ["", "plan", "Adopted into a plan", "In 2022 the city council adopted a plan it says drew on the residents’ work, with free computers to use and a promise that nobody has to go online to deal with the city. We haven’t found a full count of what’s been done.", "https://www.poitiers.fr/sites/default/files/2022-06/Plan%20num%C3%A9rique%20responsable.pdf#page=1", "City of Poitiers: the plan (PDF, French)"]});
Object.assign(powerEvidence,{"sfb-310": ["", "practice", "Put into practice without a new law", "A national energy lab studied what happened next. It said the power companies and the state’s regulators took renewable energy more seriously because of what customers told them. Some companies then invested in wind power.", "https://digital.library.unt.edu/ark:/67531/metadc1405931/m2/1/high_res_d/15003900.pdf#page=6", "U.S. National Renewable Energy Laboratory (PDF)"], "sfb-1066": ["", "practice", "Put into practice without a new law", "The government was choosing builders to try out new kinds of housing. The group voted on what should count most, and asked for green streets and homes that suit everyone. Both were written into the rules for picking projects.", "https://www.newdemocracy.com.au/wp-content/uploads/2018/10/Housing-Choices-and-Collaboration-Hub-Government-Response.pdf#page=12", "ACT Government: its reply to the group (PDF)"], "sfb-1559": ["", "effective", "Citizens’ decision took effect", "Members and parents decided how to spend $1.9 million on playgrounds. The first two nature playgrounds they chose opened in December 2019.", "https://hdp-au-prod-app-act-yoursay-files.s3.ap-southeast-2.amazonaws.com/2215/5962/1685/Better_Suburbs_Making_Progress_2019-20.pdf#page=11", "ACT Government: acting on the forum’s decisions (PDF)"], "jyvaskyla-budget-panel-2024": ["", "practice", "Put into practice without a new law", "The city board pointed to the panel’s statement when it sent the budget plan back. It asked for €1 million less to be cut from schools and learning.", "https://www.jyvaskyla.fi/sites/default/files/2024-12/asukaspaneelin-julkilausuman-kh-vastine.pdf#page=3", "City board’s reply to the panel, December 2024 (PDF, Finnish)"], "jyvaskyla-strategy-panel-2025": ["", "plan", "Adopted into a plan", "The panel asked the city to put young people among its main goals. “Youth City” is now one of the goals in the city’s strategy.", "https://www.jyvaskyla.fi/uutinen/2026-02-09_jyvaskylan-kaupunginhallituksen-paatoksia-922026-olleesta-kokouksesta#main-content", "City of Jyväskylä: the board’s answer, February 2026 (Finnish)"], "sfb-1759": ["", "practice", "Put into practice without a new law", "In 2014 the city council voted without opposition for rules based on the residents’ report. The city also created permanent staff jobs to carry them out.", "https://beteiligungsportal.baden-wuerttemberg.de/fileadmin/redaktion/beteiligungsportal/Publikationen/2017_Transparenz_bei_Buergerbeteiligung.pdf#page=17", "State guide on public participation, 2017 (PDF, German)"], "new51-c251cbcca4e4": ["", "plan", "Adopted into a plan", "The city’s main committee voted without opposition to have the group’s suggestions worked into the city’s climate plan. The plan’s progress report says they were used where they fit.", "https://mandatsinfo.bergischgladbach.de/bi/getfile.asp?id=570516&type=do#page=8", "City of Bergisch Gladbach: the committee’s vote (PDF, German)", "https://mandatsinfo.bergischgladbach.de/bi/getfile.asp?id=569877&type=do", "the climate plan’s progress report (PDF, German)"], "sfb-2041": ["", "practice", "Put into practice without a new law", "Ten of the residents helped form a group to carry out the winning idea. In 2013, with a city grant and donations, it promoted local sweets with a guide, free samples and a public vote.", "https://tlag.hirosaki-u.ac.jp/wp-content/uploads/2015/11/kenkyu7.pdf#page=159", "Study by one of the organizers (PDF, Japanese)"], "sfb-1624": ["", "plan", "Adopted into a plan", "The region said the residents’ input was central to writing its 2008 plan. The plan prints their top priorities and sets a goal close to one of them: becoming Europe’s greenest big-city region.", "https://letbaner.dk/docs/2008-06_Regional-udviklingsplan_RegH.pdf#page=69", "Capital Region: the plan, June 2008 (PDF, Danish)"]});Object.assign(powerEvidence,{"new51-c96aff8aa355": ["", "practice", "Put into practice without a new law", "The city carried out some of the panel’s ideas word for word, such as printing tips for cutting waste on its garbage calendar. It also took up farm visits for schools. A citywide scheme for reusable takeout dishes, running since 2022, started as the panel’s idea too.", "https://www.zh.ch/content/dam/zhweb/bilder-dokumente/themen/politik-staat/teilhabe/politik-und-staat/Schlussbericht.pdf#page=26", "Canton of Zurich: what happened after the panels (PDF, German)"]});Object.assign(powerEvidence,{"sfb-19": ["", "practice", "Put into practice without a new law", "Some of the residents kept checking on the transit company for two and a half years. By their count, 26 of their 181 suggestions were in place by then, and 138 more were underway.", "https://www.bpb.de/shop/zeitschriften/apuz/archiv/538942/mehr-mitentscheidung-in-der-demokratie-ist-moeglich#hannover", "Peter Dienel: what happened in Hanover (German)"]});Object.assign(powerEvidence,{"uk-oxford-climate-2019": ["", "plan", "Adopted into a plan", "In answer to the assembly’s report, the city council agreed to a climate budget: £18 million to invest and more than £1 million extra to run things.", "https://www.oxford.gov.uk/citizens-assembly-climate-change/report-response-next-steps", "Oxford City Council: the findings and its answer"], "mn-deliberate-resolve-2023": ["", "law", "Some proposals became law", "Parliament changed the constitution that May, adding seats and sharing some out by party vote. Stanford, which helped run the meeting, says its results gave a clear basis for the change.", "https://deliberation.stanford.edu/national-deliberative-poll-leads-constitutional-amendment-mongolia", "Stanford University: how the meeting led to the change"], "de-bw-gymnasium-2023": ["", "law", "Some proposals became law", "Nine years of high school became the standard again in 2025. The state’s premier called it a result of the forum, and of the wish of many people.", "https://www.buergerrat.de/en/news/return-to-g9-after-citizens-forum/", "More Democracy: nine years return after the forum"], "jp-fujimi-jurors": ["", "practice", "Put into practice without a new law", "The city chose to end its help with funeral costs. One reason it gave was that residents had voted, in public, that it wasn’t needed.", "https://www.city.fujimi.saitama.jp/shisei/21kyoudou/shingikai/2013-0710-0856-10/shuryo/2010-0520-1941-137.files/s091005_02.pdf", "City of Fujimi: the residents’ votes and its replies (PDF, Japanese)"], "jp-higashimurayama-ordinance": ["", "law", "Some proposals became law", "The residents wanted someone to keep watch over the new city law. Article 22 set up a panel to do that.", "https://www.city.higashimurayama.tokyo.jp/shisei/keikaku/shingikai/shiseizenpan/files/mimamorikensyo_1kaigiroku.pdf", "The panel’s first meeting, with the mayor’s account, 2015 (PDF, Japanese)"]});let powerFilter='',resultFilter='',powerEnabled=false;
const powerMenu=pick('power-menu'),powerForm=pick('power-form');
const powerSelect=pick('event-power'),resultSelect=pick('event-result'),powerSwitch=pick('power-switch'),powerToggle=pick('power-toggle');
let impactNarrowed=false,impactKept=['',''];
function setPowerFilters(power='',result='',enabled=false){
 powerFilter=['binding','ballot'].includes(power)?power:'';
 resultFilter=['effective','law','practice','plan','failed'].includes(result)?result:'';
 const n=Number(!!powerFilter)+Number(!!resultFilter),badge=pick('power-count');impactNarrowed=n>0;
 powerEnabled=!!(enabled||n);if(powerEnabled)impactKept=[powerFilter,resultFilter];if(!n)badge.textContent='';badge.hidden=!n;
 powerToggle.setAttribute('aria-pressed',String(powerEnabled));if(!n)powerToggle.removeAttribute('aria-label');
 powerSwitch.setAttribute('aria-checked',String(powerEnabled));
 powerSwitch.parentElement.toggleAttribute('data-active',powerEnabled);
 powerMenu.toggleAttribute('data-active',powerEnabled);
 [powerSelect.value,resultSelect.value]=impactKept;
}
function powerMatches(a){
 const entry=powerEvidence[a.id];
 return !powerEnabled||!!entry&&(!powerFilter||entry[0]===powerFilter)&&(!resultFilter||entry[1]===resultFilter);
}
function appendPowerEvidence(card,a){
 const entry=powerEvidence[a.id];if(!entry)return;
 const p=document.createElement('p'),strong=document.createElement('strong'),source=document.createElement('a');
 p.className='case-power-evidence';strong.textContent=entry[2]+': ';
 source.textContent=entry[5]+' ↗';source.href=entry[4];source.target='_blank';source.rel='noopener noreferrer';source.dataset.mapSource='';
 p.append(strong,entry[3]+' ',source);
 if(entry[6]){const more=source.cloneNode();more.href=entry[6];more.textContent=entry[7]+' ↗';p.append(' · ',more);}
 card.append(p);
}
function topicMatches(a){
 if(!topic.value)return true;
 const override=options.topicOverrides?.[a.id];
 const tags=Array.isArray(override)?override:a.trial_topics||topicById[a.id];
 return !!tags?.includes(topic.value);
}
let historyLens,historyOpenTarget,editorialFilter='',editorialTimeSaved=null,editorialTimeSet=null;
const highlights={"sfb-737": {"kind": "landmark", "reason": "Before the assembly made its recommendation, B.C. promised that if citizens proposed a new voting system, the public would get to vote on it. The government couldn’t simply shelve the report.", "source": "https://www.bclaws.gov.bc.ca/civix/document/id/consol14/consol14/00_04047_01", "label": "Referendum Act"}, "9dd49f54f3d7": {"kind": "landmark", "reason": "No seats were reserved for politicians. The government had to respond to the assembly’s recommendations, and its work on abortion helped lead to the 2018 referendum.", "source": "https://citizensassembly.ie/previous-assemblies/2016-2018-citizens-assembly/", "label": "Assembly archive"}, "proposal-global-citizens-assembly-ai": {"kind": "watch", "reason": "The proposal asks who should get a say in the pace of AI development: it would give people chosen by lottery from around the world a standing role.", "source": "https://www.humanity-sets-the-pace.ai/", "label": "Campaign proposal"}, "proposal-101-demands-rev21": {"kind": "watch", "reason": "Rather than campaign for a single assembly, the organizers are trying to build a network of national campaigns calling for citizens’ assemblies.", "source": "https://101demands.org/#map-preview", "label": "Campaign hub map"}};
const highlightNames={landmark:'Landmarks',watch:'Worth watching',deep:"Highlights",film:"Films"};
// Cases with a film up front or a spotlight page. New entries in those two tables join by themselves.
const olderDeepCases=new Set(["sfb-737", "ac5239682388", "sfb-337", "md-3bf28954325d", "sfb-210", "featured-michigan-covid-2020"]);
const deepCase=id=>olderDeepCases.has(id)||Object.hasOwn(featuredVideos,id)||Object.hasOwn(caseSpotlights,id);
// Any film a card shows up front. New entries in the two film tables join by themselves.
const olderFilms={'md-3bf28954325d':{url:'https://www.youtube.com/watch?v=-gH9bfIeleA',here:'-gH9bfIeleA',label:'Watch the Toritama assembly',credit:'Delibera Brasil · Organizer’s film'}},caseFilms=new Map();
function caseFilm(id){
 if(!caseFilms.has(id)){
  const film=[featuredVideos,upFrontFilms,olderFilms].find(t=>Object.hasOwn(t,id))?.[id];
  const picture=film&&(film.still||mapVideoThumbnail(new URL(film.film?'https://www.youtube.com/watch?v='+film.film:film.url))?.src);
  const here=film&&(film.here||!film.film&&/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/.exec(film.url)?.[1]);
  caseFilms.set(id,picture?{...film,here,picture}:null);
 }
 return caseFilms.get(id);
}
const highlightMatches=(a,kind)=>kind==='film'?!!caseFilm(a.id):kind==='deep'?deepCase(a.id):highlights[a.id]?.kind===kind;
const matchesHighlight=a=>!editorialFilter||highlightMatches(a,editorialFilter);
function visible(a){if(!matchesHighlight(a))return false;if(historyLens&&!historyLens.matches(a))return false;if(programmeFocus)return programmeEligible(a)&&a.program_key===programmeFocus.key;return timeMatches(a)&&passesNonTimeFilters(a)}
function passesNonTimeFilters(a){return matchesHighlight(a)&&(comparisonOnlyActive()?(comparisonVisible(a)||relatedVisible()&&relatedRecord(a)):relatedOnlyActive()?relatedRecord(a):(!comparisonRecord(a)&&discoverable(a))||relatedVisible()&&relatedRecord(a)||comparisonVisible(a))&&topicMatches(a)&&powerMatches(a)&&(level.value==='all'||a.level===level.value||level.value==='international'&&countryCodesFor(a).length>1)}let showMeetingLocation=()=>{},meetingPanTarget=null;
function appendMeetingLocations(card,a){
 if(!a.meeting_locations?.length)return;
 const section=document.createElement('section');section.className='meeting-locations';
 const label=document.createElement('strong');label.textContent='Meeting cities';section.append(label);
 const cities=document.createElement('p');cities.className='meeting-city-links';
 for(const [i,loc] of a.meeting_locations.filter(l=>l.key).entries()){
  if(i)cities.append(document.createTextNode(' · '));const link=document.createElement('a');link.href='#map-stage';link.textContent=loc.name.split(' · ')[0];link.title=loc.name+' · '+loc.date;link.dataset.locationKey=loc.key;link.setAttribute('aria-label','Highlight '+loc.name+' on the map');
  link.onclick=e=>{e.preventDefault();
   if((a.id===GRAND_DEBAT||a.id===centreValDeLoirePanel?.id)&&findLocalSite(a,loc.key)){choose(a.map_key,a.id);selectSidebarEvent(a,loc.key);crumb(e,'place');return;}
   showMeetingLocation(a,loc);section.querySelectorAll('[aria-current]').forEach(el=>el.removeAttribute('aria-current'));link.setAttribute('aria-current','location')};cities.append(link);
 }section.append(cities);
 const unresolved=a.meeting_locations.filter(l=>!l.key);if(unresolved.length){const note=document.createElement('p');note.className='meeting-location-note';note.append(document.createTextNode('Regions where we don’t know the host town: '));for(const [i,loc] of unresolved.entries()){if(i)note.append(document.createTextNode(' · '));const link=document.createElement('a');link.href='#map-stage';link.textContent=loc.name.replace(' · overseas workshop','');link.dataset.territoryName=loc.name;link.title='Zoom to region; no meeting location plotted';link.onclick=e=>{e.preventDefault();
   if((a.id===GRAND_DEBAT||a.id===centreValDeLoirePanel?.id)&&findLocalSite(a,loc.key)){choose(a.map_key,a.id);selectSidebarEvent(a,loc.key);crumb(e,'place');return;}
   showMeetingLocation(a,loc);section.querySelectorAll('[aria-current]').forEach(el=>el.removeAttribute('aria-current'));link.setAttribute('aria-current','location')};note.append(link)}section.append(note)}
 const sources=document.createElement('details');sources.className='meeting-location-sources';const summary=document.createElement('summary');summary.textContent='Location sources and dates';sources.append(summary);const ul=document.createElement('ul');
 for(const loc of a.meeting_locations){const li=document.createElement('li'),link=document.createElement('a');link.href=loc.source;link.textContent=loc.name+' · '+loc.date+' ↗';link.target='_blank';link.rel='noopener noreferrer';li.append(link);ul.append(li)}sources.append(ul);section.append(sources);card.append(section);
}
function appendGrandDebatFeature(card,a,{embedded=false}={}){
 if(a.id!==GRAND_DEBAT||!(embedded||programmeFocus?.key===GRAND_DEBAT_GROUP||selectedEvent===a.id))return;
 const section=document.createElement('section');section.className='featured-case';section.setAttribute('aria-label','Featured story: Grand Débat citizen conferences');
 const kicker=document.createElement('p');kicker.className='featured-kicker';kicker.textContent='Featured story · France, 2018–2020';
 const title=document.createElement('h4');title.textContent='From street protests to citizen deliberation';section.append(kicker,title);
 for(const [heading,text] of released("value37")){const para=document.createElement('p'),strong=document.createElement('strong');strong.textContent=heading+'. ';para.append(strong);
  const name='Citizens’ Convention for Climate',at=text.indexOf(name);
  if(at>=0){
   const link=contextTerm(name,'climate');
   appendStoryContext(para,text.slice(0,at));para.append(link);appendStoryContext(para,text.slice(at+name.length));
  }else appendStoryContext(para,text);
  section.append(para)}
 const details=document.createElement('details');details.className='grand-debat-story';const summary=document.createElement('summary');summary.textContent='What changed—and what did not';details.append(summary);
 const meaning=document.createElement('p');meaning.textContent=released("value38");details.append(meaning);
 for(const [url,label] of [[a.sources[0],'Organiser: the citizen conferences'],released("value39"),['https://ideas.repec.org/p/hal/psewpa/halshs-04978077.html','Observer study: participation and recruitment'],['https://www.assemblee-nationale.fr/dyn/opendata/RAPPANR5L15B3301.html','Parliament: the later climate convention']]){const link=document.createElement('a');link.href=url;link.textContent=label+' ↗';link.target='_blank';link.rel='noopener noreferrer';details.append(link)}
 section.append(details);card.append(section);
}
function addCasePhoto(card, record) {
  if(!showPhotos)return card;
  // Photo-only thumbnails; caption, linked attribution and license in enlargement.
  if (record.photos && !record._singlePhoto) { for (const photo of record.photos) addCasePhoto(card, {...record, photo, _singlePhoto:true}); return card; }
 const photo = record.photo;
 const photoUrl = src => src.startsWith('assets/assembly-photos/') ? publishedSitePath(src) : src;
  if (!photo || !photo.src || photo.publication_approved !== true) return card;
  const figure = document.createElement('figure');
  figure.className = 'case-photo';
  const enlarge = document.createElement('button');
  enlarge.type = 'button';
  enlarge.setAttribute('aria-label', 'Enlarge photo: ' + photo.alt);
  figure.append(enlarge);
  const story = photo.placement === 'story-inset' ? card.querySelector('.event-story') : null;
  const dates = card.querySelector('.event-dates');
  if (story) { figure.classList.add('story-photo-inset'); story.querySelector('summary').after(figure); }
  else if (dates) dates.after(figure); else card.append(figure);
  const image = document.createElement('img');
  image.alt = photo.alt;
  image.width = photo.width;
  image.height = photo.height;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => figure.remove(), {once:true});
  if (story) {
    const loadPhoto = () => { if (story.open && !image.getAttribute('src')) image.src = photoUrl(photo.src); };
    story.addEventListener('toggle', loadPhoto); loadPhoto();
  } else image.src = photoUrl(photo.src);
  enlarge.append(image);
  enlarge.addEventListener('click', () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'case-photo-dialog';
    dialog.setAttribute('aria-label', photo.caption);
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = 'Close ×';
    const full = document.createElement('img');
    full.alt = photo.alt; full.src = photoUrl(photo.full_src || photo.src);
    const description = document.createElement('p');
    description.textContent = photo.caption;
    const attribution = document.createElement('p');attribution.className='photo-attribution';
    const creditUrl=photo.credit_url||photo.source_url;
    if(creditUrl){const credit=document.createElement('a');credit.href=creditUrl;credit.textContent=photo.credit||'Source';credit.target='_blank';credit.rel='noopener noreferrer';attribution.append(credit)}else if(photo.credit)attribution.textContent=photo.credit;
    dialog.append(close, full, description);
    if(attribution.childNodes.length)dialog.append(attribution);
    const rights = document.createElement('p');rights.className='photo-rights';
    const seenUrls=new Set(creditUrl?[creditUrl]:[]);
    for(const [url,label] of [[photo.source_url,'Source'],[photo.license_url,photo.license]]){
      if(!url||seenUrls.has(url))continue;seenUrls.add(url);
      if(rights.childNodes.length)rights.append(' · ');
      const link=document.createElement('a');link.href=url;link.textContent=label;link.target='_blank';link.rel='noopener noreferrer';rights.append(link);
    }
    if(photo.modification_notice){if(rights.childNodes.length)rights.append(' · ');rights.append(photo.modification_notice)}
    if(rights.childNodes.length)dialog.append(rights);
    close.addEventListener('click', () => dialog.close());
    full.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)dialog.close();
    });
    dialog.addEventListener('close', () => {dialog.remove();enlarge.focus();}, {once:true});
    root.append(dialog); dialog.showModal();
  });
  return card;
}

function appendClimateFeature(card,a){
 return; // r105: replaced by the card’s Full story.
 const box=document.createElement('section');box.className='featured-case climate-feature';box.setAttribute('aria-label','Featured story: France’s Citizens’ Convention for Climate');
 const tag=document.createElement('p');tag.className='featured-kicker';tag.textContent='Featured story · France, 2019–2020';
 const title=document.createElement('h4');title.textContent='Climate action that people could afford';box.append(tag,title);
 const intro=document.createElement('p');intro.textContent=released("value40");box.append(intro);
 const details=document.createElement('details');details.className='climate-story';const summary=document.createElement('summary');summary.textContent='How the convention worked—and what followed';details.append(summary);
 for(const [label,text] of released("value41")){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=label+'. ';p.append(strong,document.createTextNode(text));details.append(p)}
 for(const [url,label] of released("value42")){const p=document.createElement('p'),link=document.createElement('a');link.href=url;link.textContent=label+' ↗';link.target='_blank';link.rel='noopener noreferrer';p.append(link);details.append(p)}
 box.append(details);card.append(box);
}

function appendFeaturedCase(card,a){
 return; // r105: replaced by the card’s Full story and film.
 const box=document.createElement('section');box.className='featured-case';box.setAttribute('aria-label','Featured story: Ireland’s abortion deliberations');
 const tag=document.createElement('p');tag.className='featured-kicker';tag.textContent='Featured story · Abortion deliberations, 2016–17';
 const title=document.createElement('h4');title.textContent='Citizens help open the way to a national decision';box.append(tag,title);
 const teaser=document.createElement('p');teaser.className='featured-teaser';teaser.textContent='99 citizens examined a divisive question. Their recommendations helped pave the way for Ireland’s 2018 abortion referendum.';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='featured-expand';toggle.textContent='Expand story +';toggle.setAttribute('aria-expanded','false');
 const body=document.createElement('div');body.className='featured-body';body.id='featured-ireland-story';body.hidden=true;toggle.setAttribute('aria-controls',body.id);box.append(teaser,toggle,body);
 toggle.addEventListener('click',()=>{const expanded=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(expanded));body.hidden=!expanded;teaser.hidden=expanded;box.classList.toggle('is-expanded',expanded);toggle.textContent=expanded?'Collapse story −':'Expand story +'});
 for(const [label,text] of released("value43")){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=label+'. ';p.append(strong,document.createTextNode(text));body.append(p)}
 const links=released("links");for(const [label,text,url] of links){const p=document.createElement('p'),small=document.createElement('span'),link=document.createElement('a');small.className='featured-link-label';small.textContent=label;link.textContent=text+' ↗';link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.dataset.mapSource='';p.append(small,link);body.append(p)}
 const note=document.createElement('p');note.className='featured-note';note.textContent=released("value44");body.append(note);card.append(box);
}

function appendLexingtonFeature(card,a){
 return; // r106: replaced by the card’s Full story and video.
 const box=document.createElement('section');box.className='featured-case';box.setAttribute('aria-label','Featured story: Lexington’s civic assembly');
 const tag=document.createElement('p');tag.className='featured-kicker';tag.textContent='Featured story · Lexington, Kentucky, 2026';
 const title=document.createElement('h4');title.textContent='A citizens’ lottery helps change the city’s rules';
 const teaser=document.createElement('p');teaser.className='featured-teaser';teaser.textContent='Thirty residents deliberated. Council put their three proposals on the ballot. Voters approved all three, including a recurring lottery-selected charter review.';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='featured-expand';toggle.textContent='Expand story +';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','featured-lexington-story');
 const body=document.createElement('div');body.id='featured-lexington-story';body.className='featured-body';body.hidden=true;
 for(const [label,text] of released("value45")){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=label+'. ';p.append(strong,document.createTextNode(text));body.append(p)}
 for(const [label,text,url] of released("value46")){const p=document.createElement('p'),small=document.createElement('span'),link=document.createElement('a');small.className='featured-link-label';small.textContent=label;link.textContent=text+' ↗';link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.dataset.mapSource='';p.append(small,link);body.append(p)}
 const note=document.createElement('p');note.className='featured-note';note.textContent=released("value47");body.append(note);
 box.append(tag,title,teaser,toggle,body);card.append(box);
 toggle.addEventListener('click',()=>{const expanded=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(expanded));body.hidden=!expanded;teaser.hidden=expanded;box.classList.toggle('is-expanded',expanded);toggle.textContent=expanded?'Collapse story −':'Expand story +'});
}

/* Context notes for map stories. All terms use the same accessible interaction. */
const contextNotes=released("contextNotes");
// A note can be reused, but its use is scoped to the story in which it helps.
const caseTermNotes=Object.assign({
 bcstv:{title:'What kind of system?',text:'The members called it BC-STV, short for “single transferable vote.” It’s a cousin of the ranked-choice voting many Americans know. In both, you rank the candidates. The difference is how many people win. Ranked-choice voting usually picks one. BC-STV would have picked between two and seven in each district, so more voters would end up with somebody they’d voted for.'},
 scale:{title:'SCALE',text:'State Civic Assemblies Legally Empowered. This proposed model would let an annual, lottery-selected state assembly draft a bill. If lawmakers do not enact it, the proposal can go to voters. Colorado’s campaign draws on the model; it is not law.',links:[['Read the SCALE model','https://hopefordemocracy.org/model.html']]},
 cir:{title:'Citizens’ Initiative Review (CIR)',text:'A panel of voters chosen by lottery studies a ballot measure, hears arguments on both sides, and writes a short guide for other voters. The panel does not decide whether the measure passes.',links:[['How the review works','https://healthydemocracy.org/citizens-initiative-review/']]},
 rahvakogu:{title:'Rahvakogu',text:'Estonian for “People’s Assembly.” In this 2013 reform project, anyone could suggest changes online. A separately drawn panel then weighed a shortlist in person.',links:[['Estonian Cooperation Assembly’s account','https://kogu.ee/en/activity/peoples-assembly/']]}
},released("caseTermNotes")||{});
Object.assign(contextNotes,caseTermNotes);
const caseTerms=Object.assign({
 'sfb-737':[['system','bcstv']],
 'proposal-colorado-scale-2026':[['SCALE','scale']],
 'sfb-589':[['Rahvakogu','rahvakogu']],
 'sfb-1054':[['Citizens’ Initiative Review','cir'],['CIR','cir']],
 'sfb-1055':[['Citizens’ Initiative Review','cir'],['CIR','cir']]
},released("caseTerms")||{});
function appendCaseTerms(parent,text,recordId,used){
 const terms=caseTerms[recordId];
 if(!terms){parent.append(document.createTextNode(text));return;}
 const candidates=terms.filter(([term,key])=>term&&Object.hasOwn(caseTermNotes,key)&&!used.has(key));
 let from=0;
 while(from<text.length){
  const hits=candidates.flatMap(([term,key])=>{
   if(used.has(key))return [];
   let at=text.indexOf(term,from);
   while(at!==-1&&(/[\p{L}\p{N}_]/u.test(text[at-1]||'')||/[\p{L}\p{N}_]/u.test(text[at+term.length]||'')))at=text.indexOf(term,at+term.length);
   return at<0?[]:[{term,key,at}];
  }).sort((a,b)=>a.at-b.at||b.term.length-a.term.length);
  if(!hits.length)break;
  const {term,key,at}=hits[0];
  parent.append(document.createTextNode(text.slice(from,at)),contextTerm(term,key));
  used.add(key);from=at+term.length;
 }
 if(from<text.length)parent.append(document.createTextNode(text.slice(from)));
}
let contextPopup,contextTrigger=null,contextTimer=0,contextPinned=false;
function contextClearTimer(){clearTimeout(contextTimer);contextTimer=0}
function contextClose(restore=false){
 contextClearTimer();if(!contextTrigger)return;
 const old=contextTrigger;contextTrigger=null;contextPinned=false;
 old.setAttribute('aria-expanded','false');
 contextPopup.hidden=true;contextPopup.replaceChildren();
 if(restore&&old.isConnected)old.focus({preventScroll:true});
}
function contextPosition(){
 if(!contextTrigger)return;
 if(!contextTrigger.isConnected||!contextTrigger.getClientRects().length){contextClose();return}
 const r=contextTrigger.getBoundingClientRect(),clip=contextTrigger.closest('.case-panel')?.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;
 if(r.bottom<Math.max(0,clip?.top??0)||r.top>Math.min(h,clip?.bottom??h)){contextClose();return}
 const width=contextPopup.offsetWidth,height=contextPopup.offsetHeight,gap=7;
 const left=Math.max(8,Math.min(r.left,w-width-8));
 const above=r.top-height-gap,below=r.bottom+gap;
 const top=below+height<=h-8?below:above>=8?above:Math.max(8,h-height-8);
 contextPopup.style.left=left+'px';contextPopup.style.top=top+'px';
}
function contextScheduleClose(){
 contextClearTimer();if(!contextPinned)contextTimer=setTimeout(()=>{if(!contextPopup?.contains(root.ownerDocument.activeElement))contextClose()},225);
}
function contextSetup(){
 if(contextPopup)return;
 const popup=document.createElement('section');popup.id='map-context-note';popup.className='map-context-note';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-labelledby','map-context-title');
 popup.addEventListener('pointerenter',contextClearTimer);popup.addEventListener('pointerleave',contextScheduleClose);
 root.append(popup);contextPopup=popup;
 // Plain card content normally centers the card. If a note was open, this
 // particular pointer click just dismisses it. Explicit controls still work.
 const cardControls='a,button,summary,input,select,textarea,label,[contenteditable],[role="button"],[role="link"]';
 const plainCard=target=>target.closest?.('.case')&&!target.closest?.(cardControls);
 let dismissalCard=null;
 scopedListen(root.ownerDocument,'pointerdown',e=>{
  dismissalCard=null;
  if(!contextTrigger||popup.contains(e.target)||e.target.closest?.('.map-context-trigger'))return;
  if(e.button===0&&plainCard(e.target))dismissalCard=e.target.closest('.case');
  contextClose();
 },true);
 scopedListen(root.ownerDocument,'pointercancel',()=>{dismissalCard=null},true);
 scopedListen(root.ownerDocument,'click',e=>{
  const card=dismissalCard;dismissalCard=null;
  if(card&&e.detail>0&&plainCard(e.target)&&e.target.closest('.case')===card)e.preventDefault();
 },true);
 scopedListen(root,'keydown',e=>{if(e.key==='Escape'&&contextTrigger){const restore=popup.contains(root.ownerDocument.activeElement);contextClose(restore);e.stopPropagation()}},true);
 scopedListen(root,'scroll',e=>{if(!popup.contains(e.target))contextPosition()},true);scopedListen(window,'resize',contextPosition);scopedListen(window,'scroll',contextPosition,{passive:true});
}
function contextOpen(button,key,pinned=false,keyboard=false){
 contextSetup();contextClearTimer();
 if(contextTrigger===button){if(pinned)contextPinned=true;if(keyboard)contextPopup.querySelector('button')?.focus();return}
 contextClose();const info=contextNotes[key];if(!info)return;
 contextTrigger=button;contextPinned=pinned;button.setAttribute('aria-expanded','true');
 const title=document.createElement('h3');title.id='map-context-title';title.textContent=info.title;
 const close=document.createElement('button');close.type='button';close.className='map-context-close';close.setAttribute('aria-label','Close note');close.textContent='×';close.addEventListener('click',()=>contextClose(true));
 const body=document.createElement('div');body.className='map-context-text';
 const text=document.createElement('p');text.textContent=info.text;
 if(showPhotos&&info.photo){
  const photo=document.createElement('img');photo.src=info.photo;photo.alt='Portrait of Bev Craig';photo.width=65;photo.height=87;photo.decoding='async';photo.addEventListener('error',()=>photo.remove(),{once:true});body.append(photo);
 }
 body.append(text);contextPopup.append(title,close,body);
 if(info.credit){const credit=document.createElement('small');credit.textContent=info.credit;contextPopup.append(credit)}
 if(info.links?.length){const links=document.createElement('div');links.className='map-context-links';for(const [label,url] of info.links)links.append(pilotLink(label,url,true));contextPopup.append(links)}
 for(const [label,pair] of [['On this map',info.mapLink],['Further reading',info.articleLink]]){
  if(!pair)continue;
  const row=document.createElement('div');row.className='map-context-destination';
  const type=document.createElement('strong');type.textContent=label;
  const link=pilotLink(...pair);link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',pair[0]+' (opens in a new tab)');
  row.append(type,link);contextPopup.append(row);
 }
 addVideoThumbnails(contextPopup);contextPopup.hidden=false;contextPosition();if(keyboard&&!contextPopup.hidden)close.focus();
}
function contextTerm(label,key){
 const button=document.createElement('button');button.type='button';button.className='map-context-trigger';button.textContent=label;button.dataset.contextKey=key;button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','map-context-note');button.setAttribute('aria-expanded','false');
 button.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||contextPinned)return;contextClearTimer();contextTimer=setTimeout(()=>contextOpen(button,key),155)});
 button.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')contextScheduleClose()});
 button.addEventListener('click',e=>{if(contextTrigger===button&&contextPinned)contextClose(true);else contextOpen(button,key,true,e.detail===0)});
 return button;
}
function appendStoryContext(target,text){
 const keys=released("keys");
 const rx=/\b(?:Hustings|Our Home, Our Say|Bev Craig|Yellow Vests|Emmanuel Macron|Macron|Grand Débat(?: National)?)\b/gi;
 let from=0;
 for(const m of text.matchAll(rx)){
  const label=m[0],key=Object.keys(keys).find(k=>k.toLowerCase()===label.toLowerCase());
  if(!key)continue;
  target.append(document.createTextNode(text.slice(from,m.index)),contextTerm(label,keys[key]));from=m.index+label.length;
 }
 if(from<text.length)target.append(document.createTextNode(text.slice(from)));
}

const pilotFeatures=released("pilotFeatures");
function pilotLink(label,url,inline=false){
 const link=document.createElement('a');link.textContent=label+(inline?'':' ↗');link.href=url;
 if(inline)link.className='pilot-inline-link';
 if(url.startsWith('https:')){link.target='_blank';link.rel='noopener noreferrer';link.dataset.mapSource=''}
 return link;
}
function appendPilotFeature(card,key){
 const f=pilotFeatures[key];if(!f)return false;
 const el=document.createElement('section');el.className='featured-case feature-pilot';el.setAttribute('aria-label',f.tag);
 const tag=document.createElement('p');tag.className='featured-kicker';tag.textContent=f.tag;
 const title=document.createElement('h4');title.textContent=f.title;
 const lead=document.createElement('p');lead.className='featured-teaser';lead.textContent=f.lead;
 const photo=document.createElement('div');photo.className='pilot-photo-slot';
 addCasePhoto(photo,{photo:{publication_approved:true,src:'assets/dwp-st85-pilot-'+key+'.jpg',full_src:'assets/dwp-st85-pilot-'+key+'-full.jpg',width:f.size[0],height:f.size[1],alt:f.alt,caption:f.caption,credit:f.credit,source_url:'https://commons.wikimedia.org/wiki/File:'+f.photo,license:'CC BY-SA '+f.license,license_url:'https://creativecommons.org/licenses/by-sa/'+f.license+'/',modification_notice:'Resized'}});
 const details=document.createElement('details');details.className='pilot-details';
 const summary=document.createElement('summary');summary.className='featured-expand';
 const open=document.createElement('span');open.className='pilot-open';open.textContent='Expand story +';
 const close=document.createElement('span');close.className='pilot-close';close.textContent='Collapse story −';
 summary.append(open,close);details.append(summary);
 const body=document.createElement('div');body.className='featured-body';
 for(const chunks of f.paragraphs){const p=document.createElement('p');for(const piece of chunks)p.append(Array.isArray(piece)?Object.hasOwn(contextNotes,piece[1])?contextTerm(...piece):pilotLink(...piece,true):document.createTextNode(piece));body.append(p)}
 const links=document.createElement('div');links.className='pilot-feature-links';
 for(const pair of f.links)links.append(pilotLink(...pair));
 body.append(links);details.append(body);el.append(tag,title,lead,photo,details);card.append(el);
 return true;
}


function appendMichiganFeature(card,a){
if(a.id!=='featured-michigan-covid-2020')return;
const box=document.createElement('section');box.className='featured-case';box.setAttribute('aria-label','Documentary about the Michigan Citizens’ Panel on COVID-19');
const tag=document.createElement('p');tag.className='featured-kicker';tag.textContent='Featured documentary · Michigan, 2020';
const title=document.createElement('h4');title.textContent='Goodbye Politicians, Hello Democracy';
const teaser=document.createElement('p');teaser.className='featured-teaser';teaser.textContent='The film follows the 30 residents as they work through it together.';
const body=document.createElement('div');body.className='featured-body';
const link=document.createElement('a');link.href='https://goodbyepoliticians.movie/';link.textContent='Watch the film ↗';link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('data-map-source','');
const note=document.createElement('p');note.className='featured-note';note.textContent='Free · 76 minutes · No signup. By OF BY FOR, the nonprofit that ran the panel.';
body.append(link,note);box.append(tag,title,teaser,body);card.append(box);
}

let sidebarFocus=null;
// Sidebar navigation frames recognizable geography; it does not change an event's remit.
function sidebarContextView(scene,a,p,bounds){
 const contextBox=context.sidebarContext?.[a.map_key==='uk:GBR'?'country:GBR':a.map_key]?.bounds;
 let b=contextBox?{x:contextBox[0],y:contextBox[1],w:contextBox[2],h:contextBox[3]}:bounds?{x:p.x-bounds.w/2,y:p.y-bounds.h/2,...bounds}:{x:p.x-18,y:p.y-12,w:36,h:24};
 const cx=b.x+b.w/2,cy=b.y+b.h/2,w=Math.max(18,b.w*1.22),h=Math.max(12,b.h*1.22);
 // Include the actual marker even when it sits just outside coarse boundary geometry.
 const x=Math.min(cx-w/2,p.x-2),y=Math.min(cy-h/2,p.y-2);
 const target=fit({x,y,w:Math.max(cx+w/2,p.x+2)-x,h:Math.max(cy+h/2,p.y+2)-y},scene),v=scene.view;
 // Keep useful zoom, but always pan to the selected location.
 if(v.w>=target.w*.65&&v.w<=target.w*1.3)return {x:p.x-v.w/2,y:p.y-v.h/2,w:v.w,h:v.h};
 target.x=p.x-target.w/2;target.y=p.y-target.h/2;
 return target;
}
function cancelSidebarMotion(scene){if(scene)scene.sidebarMotion=(scene.sidebarMotion||0)+1}
function animateSidebarView(scene,target){
 cancelSidebarMotion(scene);const token=scene.sidebarMotion,start={...scene.view};
 const apply=v=>{scene.view=v;scene.svg.setAttribute('viewBox',`${v.x} ${v.y} ${v.w} ${v.h}`);draw()};
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){apply(target);return}
 let began;
 const frame=now=>{
  if(token!==scene.sidebarMotion)return;
  if(!Number.isFinite(now)){apply(target);return} // nonvisual renderers
  if(began===undefined)began=now;
  const t=Math.min(1,(now-began)/450),e=t*t*(3-2*t),v={};
  for(const k of ['x','y','w','h'])v[k]=start[k]+(target[k]-start[k])*e;
  apply(v);if(t<1)requestAnimationFrame(frame);
 };
 requestAnimationFrame(frame);
}

function pulseSelectedRegion(a,animate=true){
 root.querySelectorAll('.regional-selection-feedback').forEach(p=>{p.classList.remove('regional-selection-feedback','regional-selection-pulse')});
 if(!['regional','national'].includes(a.level)&&!a.map_key?.startsWith('region:'))return;
 const outlineKey=a.level==='national'&&a.country_code?'country:'+a.country_code:a.map_key;
 const paths=[...root.querySelectorAll('path[data-map-key]')].filter(p=>p.dataset.mapKey===outlineKey);
 for(const p of paths){p.dataset.feedbackOwner=a.map_key;p.classList.add('regional-selection-feedback');if(animate){p.getBoundingClientRect();p.classList.add('regional-selection-pulse')}}
}
function selectSidebarEvent(a){
 cancelSidebarMotion(main);cancelSidebarMotion(detail);
 main.spoke=null;main.spokeKeys=[];main.page=0;
 detail.spoke=null;detail.spokeKeys=[];detail.page=0;detail.returnState=null;
 detailPanel.hidden=true;
 sidebarFocus={id:a.id,key:a.map_key};
 pulseSelectedRegion(a);
 root.querySelectorAll('.sidebar-event-select').forEach(b=>{const yes=b.dataset.eventId===a.id;b.setAttribute('aria-pressed',String(yes));b.closest('.case').classList.toggle('sidebar-selected',yes)});
 const scene=detail.svg&&!detailPanel.hidden?detail:main;
 const shapes=[...scene.svg.querySelectorAll('[data-map-key]')].filter(el=>el.dataset.mapKey===a.map_key);
 const dot=shapes.find(el=>el.matches('circle.city-marker'));let p=null,bounds=null;
 const region=context.regions.find(r=>r[8]===a.country_code&&('region:'+r[8]+':'+r[0])===a.map_key);
 if(dot)p=markerPoint(dot);
 else if(region){p={x:(region[1]+region[3])/2,y:(region[2]+region[4])/2};bounds={w:region[3]-region[1],h:region[4]-region[2]}}
 else{const path=shapes.find(el=>el.tagName.toLowerCase()==='path');if(path&&typeof path.getBBox==='function'){const b=path.getBBox();if(b.width>0&&b.height>0)p={x:b.x+b.width/2,y:b.y+b.height/2};bounds={w:b.width,h:b.height}}}
 // Country shapes may include distant territories; use the established home-country frame.
 const homeContext=a.map_key.startsWith('country:')||a.map_key==='uk:GBR'?context.sidebarContext?.[a.map_key==='uk:GBR'?'country:GBR':a.map_key]?.bounds:null;
 if(homeContext){p={x:homeContext[0]+homeContext[2]/2,y:homeContext[1]+homeContext[3]/2};bounds={x:homeContext[0],y:homeContext[1],w:homeContext[2],h:homeContext[3]}}
 // Unlocated records have no marker. Use country context without inventing an event location.
 if(!p){const country=[...scene.svg.querySelectorAll('path[data-hover-country]')].find(el=>el.dataset.hoverCountry===a.country_code&&!el.classList.contains('regional'));if(country&&typeof country.getBBox==='function'){const b=country.getBBox();if(b.width>0&&b.height>0){p={x:b.x+b.width/2,y:b.y+b.height/2};bounds={w:b.width,h:b.height};sidebarFocus.key='country:'+a.country_code}}}
 let note=pick('sidebar-location-note');if(!note){note=document.createElement('p');note.id='sidebar-location-note';note.setAttribute('role','status');pick('map-stage').after(note)}
 note.textContent=worldwideRecord(a)?'Worldwide scope. No location pin.':comparisonRecord(a)?(publicLocationCopy(a)||'Selected: '+displayCardTitle(a)):a.map_key.startsWith('inventory:')?'The map shows the country. This event has no location pin.':p||recordRegionBoundary(a)?'Selected: '+displayCardTitle(a):'No location pin for this event.';
 if(p)animateSidebarView(scene,sidebarContextView(scene,a,p,bounds));
 draw();
}

// Editorial rule: surface the public question first. Extract whole, existing sentences;
// leave the underlying account, qualifiers, credits and source URLs intact.
const caseLeadOverrides = released("caseLeadOverrides");
const noAutoFollow=new Set(['3b7187a7dd7b','sfb-1438','sfb-1482','sfb-233']);
const leadFeatureIds=new Set(['93ec79569ae6','9dd49f54f3d7','new51-a688025e7b2d','sfb-737','featured-michigan-covid-2020','md-38fcc00b5e6e','proposal-greater-manchester-citizens-assembly-858']);
const splitCardSentences=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'sentence'}):null;
const cardSentences=text=>(splitCardSentences?[...splitCardSentences.segment(text)].map(x=>x.segment):text.split(/(?<=[.!?])\s+(?=[A-Z])/)).map(s=>s.trim()).filter(Boolean);
function cardLeadFor(a,{local=false}={}){
 if(comparisonRecord(a))return {lead:a.event_question};
 if(!local&&leadFeatureIds.has(a.id))return null;
 if(!local&&Object.hasOwn(caseLeadOverrides,a.id))return caseLeadOverrides[a.id];
 const text=(local?a.summary:a.event_summary)||'';
 if(text.trim().split(/\s+/).length<(local?61:65))return null;
 const sentences=cardSentences(text);
 // Don't lift a sentence that depends on earlier context or carves an unqualified claim out of a caveat.
 const standalone=s=>s.length<=330&&!/^(?:they|it|these|those|this|that|its|their|there|however|instead|also|both|once|respectively|as a result|the former|the latter|the same|the other)\b/i.test(s)&&!s.endsWith(':')&&/^[„“"‘'\p{Lu}\d]/u.test(s)&&!(/^(?:this|the|a) (?:map|entry|record|listing|source|database|archive|catalogue|retrospective|study)\b/i.test(s));
 const subject=/\b(?:residents?|citizens?|participants?|members?|jurors?|jury|juries|panell?ists?|panels?|assembl(?:y|ies)|forum|council|convention|deliberat\w+|planning cells?|polls?|workshops?|consultation|committee|process|organizers?|organisers?|cohort)\b/i;
 const task=/\b(?:(?:convened|met|asked|gathered|brought together|commissioned|selected|held|appointed|organis\w+|organiz\w+|invited|charged|tasked|formed|used)\b.{0,180}\bto (?:consider|examine|advise|assess|weigh|decide|discuss|deliberate|review|develop|propose|explore|recommend|help shape|debate|identify|investigate|answer|evaluate|study|address|compare|prioriti[sz]e|consider how|set|shape|inform)\b|(?:consider(?:ed|ing|s)|discuss(?:ed|ing|es)|examin(?:ed|es|ing)|deliberat(?:ed|es|ing)|debat(?:ed|es|ing)|weigh(?:ed|ing|s)|explor(?:ed|es|ing)|focused|advis(?:ed|es|ing)|assess(?:ed|es|ing)|review(?:ed|ing|s)) (?:on |about |the |how |whether |what |which |several |options |proposals |ways |future |local |public |national |city |both |a |an )|(?:citizens’ assembly|citizens’ jury|planning cells?|deliberative poll|public consultation|residents’ panel|citizens’ council) (?:on|about|concerning) \S)/i;
 const sourceCaveat=/\b(?:not (?:verified|documented|confirmed|recovered)|unverified|was reported as|may have|not clear|could not confirm|not establish|not known|exact (?:date|location|attendance)|catalogue (?:lists|records)|secondary source|public file does not)\b/i;
 const topic=/\b(?:what|how|when|where|which|whether)\b|\b(?:on|about|concerning|recommendations? (?:on|about|for)|(?:to|for) (?:prepar\w+|design\w+|draft\w+|redesign\w+|shap\w+)|priorities for) \S/i;
 const processOnly=/\b(?:considered options|discussed options in|considered (?:the )?(?:options|proposals|issues|evidence)\s*[.,;]|deliberated in (?:facilitated |small )?groups|planning cells? (?:on|about) \d{1,2} \p{Lu}[a-z]+|workshops? on \d{1,2} \p{Lu}[a-z]+|polls? on \d{1,2} \p{Lu}[a-z]+)\b/iu;
 const contextual=s=>/^(?:They|The (?:group|members|panel|assembly|residents|participants|jury|jurors|convention))\s+(?:considered|discussed|examined|deliberated on|weighed|explored|asked|looked at|developed proposals on|made recommendations on|compared|assessed|called for|debated)\b/.test(s);
 const meaningful=s=>!processOnly.test(s)&&!sourceCaveat.test(s)&&!/\b(?:discussed|considered) (?:the )?(?:results|issues) in\b|\bdiscussed the results\b/i.test(s);
 const reportedOutcome=/\b(?:(?:implementation|policy adoption|follow-through) (?:remains? (?:unverified|unclear)|has not been (?:verified|documented))|(?:reviewed sources|available sources|published sources|the (?:case|organizer’s|organiser’s|published|available) (?:report|account|record)) (?:do not|does not) (?:establish|document|show|verify) (?:whether|policy|government|council|implementation|adoption))\b/i;
 const direct=s=>standalone(s)&&subject.test(s)&&meaningful(s)&&(task.test(s)||(/\b(?:asked|set out|commissioned|focused on|tasked with|discussed|examined|developed (?:recommendations|proposals)|sought input|addressed|compared|gave advice|wanted to|provided advice)\b/i.test(s)&&topic.test(s)));
 const i=sentences.findIndex(s=>direct(s));
 const k=sentences.findIndex(s=>s.length<=250&&contextual(s)&&meaningful(s)&&!/^They\b/.test(s)&&topic.test(s));
 const leadIndex=i>=0?i:k;
 if(leadIndex<0)return null;
 const lead=sentences[leadIndex];
 if(noAutoFollow.has(a.id))return {lead};
 // Only promote explicit status or outcome lines; never recast a recommendation as implementation.
 const officialChange=/\b(?:parliament|voters|(?:city|municipal|regional|provincial|borough|elected|local) council|(?:the|national|regional|city) government|(?:the|a) referendum|(?:the|a) (?:law|legislature|minist\w+)|(?:the|a) official response)\b.{0,110}\b(?:approved|adopted|rejected|accepted|authorized|endorsed|enacted|signed|passed|published its response|placed (?:it|.{0,28}) on the ballot|voted|committed to|promises? to|ruled out)\b/i;
 const mandate=/\b(?:cannot (?:set|pass|enact|bind|change|implement)|could not (?:enact|pass|bind|adopt)|did not (?:control|hold (?:power|authority|a vote)|possess (?:power|authority)|have (?:any |the )?(?:power|authority))|(?:were|was|are|is) (?:advisory only|not binding)|had no (?:formal |legal |direct |decision-making )?(?:authority|power)|retained (?:final|decision-making|the final|control|authority))\b/i;
 const qualifying=/\b(?:not (?:proof|evidence|verified|established|necessarily)|does not (?:show|establish|prove|mean)|did not (?:mean|establish)|remains? (?:unclear|unverified|unconfirmed)|not all|in full|rather than (?:proof|implementation)|implementation (?:is |was )?(?:unverified|unclear|remains))\b/i;
 const j=sentences.findIndex((s,k)=>k>leadIndex&&standalone(s)&&officialChange.test(s)&&!sourceCaveat.test(s)&&!/\b(?:would|could|if|propos(?:ed|al) to establish|invited to)\b/i.test(s));
 const q=sentences.findIndex((s,k)=>k>leadIndex&&standalone(s)&&mandate.test(s));
 let follow;
 if(j>=0){
  const caveat=sentences.slice(j+1,j+3).find(s=>qualifying.test(s)&&s.length<=240);
  follow=[/\b(?:committed to|promises? to)\b/i.test(sentences[j])?'What was promised':'What happened next',sentences[j]+(caveat?' '+caveat:'')];
 }else if(q>=0){follow=['What they could decide',sentences[q]];}
 else if(!local&&a.status==='completed'){
  const outcome=sentences.slice(leadIndex+1).find(s=>standalone(s)&&reportedOutcome.test(s));
  if(outcome)follow=['What happened next',outcome];
 }
 const recruitment=/^(?:(?:Recruitment|Participant selection) (?:used|combined|began|started|drew|relied|was|took)|(?:Organisers|Organizers|The city|The municipality|The organisers|The organizers) (?:sent|mailed|drew|invited|recruited|randomly selected)|(?:A|The) (?:stratified|random|lottery|two-stage|civic lottery|representative) (?:sample|draw|process)|Invitations (?:went|were sent))\b/;
 const methodLines=sentences.filter((s,k)=>k!==leadIndex&&standalone(s)&&recruitment.test(s)&&/\b(?:lottery|random\w*|stratif\w*|sample|quota|draw)\b/i.test(s));
 const caveatedRecruitment=sentences.some(s=>/\b(?:not all|not every|not (?:a |an |entirely |fully |uniformly )?(?:random\w*|lottery\b)|mixed (?:recruitment|participation|process)|non-random|separate (?:open|voluntary)|selection (?:remains|is unclear|could not)|selection.{0,40}(?:unverified|not (?:verified|recovered|documented))|not evidence of|not proof of|not necessarily)\b/i.test(s));
 const method=!local&&!caveatedRecruitment&&a.sortition_status==='documented_random_selection'&&methodLines.length>=1&&methodLines.join(' ').length>=145&&methodLines.join(' ').length<=430?methodLines.join(' '):null;
 return {lead,follow,method};
}
function storyHook(lead){
 const first=cardSentences(lead)[0];
 if(first&&first!==lead&&first.length<=175)return first;
 if(lead.length<=125||lead.endsWith('?')||!/\b(?:met|convened|took part|came together|brought together|gathered|selected|invited)\b/i.test(lead))return lead;
 const m=lead.match(/\bto (?:consider|examine|discuss|deliberate on|explore|advise on|review|study)\s+(.{18,130})[.]$/i);
 if(!m||/\b(?:not|unverified|unclear|instead|but|although|however|despite|would have|could have)\b/i.test(lead))return lead;
 const t=m[1].trim();
 if(!t||t.includes(';')||/\b(?:they|their|former|latter|these|those)\b/i.test(t))return lead;
 return t[0].toLocaleUpperCase('en')+t.slice(1)+(t.endsWith('?')?'':'.');
}
function appendCaseLead(card,brief,label){
 if(!brief)return;
 const block=document.createElement('div');block.className='case-brief';
 const heading=document.createElement('p'),strong=document.createElement('strong');
 strong.textContent=label+': ';heading.append(strong,document.createTextNode(storyHook(brief.lead)));block.append(heading);
 card.append(block);
}

const storySpecific=released("storySpecific");
const nieuwegeinFollowup=released("nieuwegeinFollowup");
const outcomeSources=released("outcomeSources");
const storyCaveat=s=>/\b(?:but|although|however|not all|not necessarily|only|unverified|did not|does not|no evidence|no confirmed|remain(?:s|ed)? (?:unknown|unclear|unverified)|not (?:known|recovered|verified|established|confirmed))\b/i.test(s);
const storyActor='(?:members?|participants?|citizens?|residents?|juro(?:r|rs)|the (?:group|panel|assembly|convention|forum|jury|council))';
const storyAdvice=new RegExp('^(?:'+storyActor+released("value49"),'i');
const storyAdviceObject=/\b(?:recommendations?|proposals?|priorities|action plan|advice|report|guidelines|principles|measures|options|verdict|reforms?)\b/i;
const storyPolicy=/\b(?:recommendations?|proposals?|measures?|plan|ordinance|vision|report|referendum|motions?|recommendation|bill|framework|law|policy|changes|funding|projects?|programme|program)\b.{0,110}\b(?:was|were|has been|have been)\s+(?:(?:formally|later|subsequently|partly|partially|unanimously)\s+){0,2}(?:approved|adopted|passed|enacted|rejected|accepted|funded|implemented|put to (?:a |the )?vote|placed on (?:a |the )?ballot)\b|\b(?:municipal executive|(?:city|municipal|regional|provincial|borough|local) council|parliament|voters|government|ministry)\b.{0,40}\b(?:approved|adopted|passed|enacted|rejected|authorized|implemented|funded|accepted|responded to)\b/i;
const storyRecruitment= s=>{
 if(/\b(?:lottery|random\w*|sortition|stratif\w*|quotas?|demographic\w*|recruit\w*|invitations?)\b/i.test(s)&&/\b(?:select\w*|chose|chosen|invite\w*|recruit\w*|drawn|drew|sampl\w*|lottery|sortition|volunteer\w*)\b/i.test(s)){
  if(/\b(?:asked|advis\w*|assess\w*|examin\w*|explor\w*|review\w*|help shape|concerning|to develop|to compare|to consider|to address|recommend\w*|adopt\w*|approv\w*|enact\w*|legislat\w*|deliberat\w*|consider\w*|discuss\w*|examin\w*|propos\w*|weigh\w*|decid\w*|report(?:ed)? that)\b/i.test(s))return false;
  return true;
 }
 return /^(?:Selected membership|These figures (?:refer|describe)|This is selected membership|Other residents and organizations supplied input without becoming additional assembly members)\b/i.test(s);
};
// Source-checked copy takes precedence over inferred paragraph order.
const editedEventStories=Object.freeze({...options.editedEventStories,...released("value50"),...released("value51"),"proposal-global-citizens-assembly-ai":released("value52"),'wwviews2015-context-qu-bec':released("value54")});
delete options.editedEventStories;
const plainEnglishStoryOverrides=Object.freeze(released("value55"));
const retrospectiveEditorialStories=Object.freeze(released("value56"));
function storyParts(a,{local=false}={}){
 const edited=!local&&(retrospectiveEditorialStories[a.id]||plainEnglishStoryOverrides[a.id]||a.story_override||editedEventStories[a.id]);
 if(edited)return {brief:{lead:edited.lead},sentences:[],method:[],legacy:false,edited};
 const text=((local?a.summary:a.event_summary)||'').trim(), sentences=cardSentences(text);
 const previous=cardLeadFor(a,{local});
 if(!local&&leadFeatureIds.has(a.id))return {brief:null,sentences,method:[],legacy:true};
 const methodSet=new Set(sentences.filter(storyRecruitment));
 const standalone=s=>!!s&&s.length<=345&&!/^(?:therefore|this|that|they|it|its|these|those|such|their|however|in contrast|as a result|the latter|the former)\b/i.test(s);
 const clearPurpose=s=>standalone(s)&&!methodSet.has(s)&&/\b(?:residents?|citizens?|members?|participants?|panel|jury|community|forum|assembly|convention|planning cells|workshops?|deliberati\w+|poll|governments?|council)\b/i.test(s)&&/\b(?:set (?:their|its) own agenda|developed (?:their|its) own agenda|asked (?:how|whether|what|which)|how (?:to|could|should)|what (?:to|should)|whether (?:to|the)|(?:asked|tasked|charged) (?:the |a )?[^.]{1,75} to (?:consider|decide|study|review|advise|recommend|develop|assess|propose|prioriti[sz]e|examine))\b/i.test(s);
 const opening=sentences.slice(0,2).join(' ');
 const fallback=sentences.find(clearPurpose)||sentences.find(s=>standalone(s)&&!methodSet.has(s)&&/\b(?:assessed?|weighed|examined|focused on|addressed|considered|discussed|deliberat\w+ (?:on|about))\s+(?:(?:the|its|their) )?(?:future of|ways to|how|whether|what|proposals for|options for|competing|several|a fair|.{1,80}(?:reform|plan|policy|development|budget|change|strategy))\b/i.test(s)&&!/\b(?:facilitated groups|municipal procedures|the results|expert evidence|the recommendations|the document)\b/i.test(s));
 const brief=(!local&&storySpecific[a.id])||previous||(fallback&&sentences.length>=3?{lead:fallback}:null);
 let clean=brief?{...brief}:null;
 const namedQuestion=sentences.slice(0,4).find(x=>/^[“‘"']?(?:How (?:can|could|should|might|do|does|would)|What (?:can|could|should|would|are|is)|Which (?:of|option))\b[^.?!]{8,170}\?[”’"']?$/.test(x));
 if(clean&&namedQuestion&&!storySpecific[a.id])clean.lead=namedQuestion.replace(/^[“‘"']|[”’"']$/g,'');

 if(clean?.lead&&methodSet.has(clean.lead)){
  if(fallback&&!methodSet.has(fallback))clean={...clean,lead:fallback};
  else if(previous)methodSet.delete(clean.lead);
  else clean=null;
 }
 if(clean&&(!clean.follow||clean.follow[0]==='What they could decide')&&!clean.plainResult&&sentences.length>=3){
  const leadIndex=sentences.indexOf(clean.lead);
  const gate=sentences.findIndex((s,k)=>k!==leadIndex&&standalone(s)&&!methodSet.has(s)&&storyPolicy.test(s)&&!/^(?:Not|No|Whether|Instead of|Acceptance of|The evidence|The sources|The recovered record)\b/i.test(s)&&!/\b(?:would|could|propos(?:es|ed|al) to|planned to|expected to|asked to|if)\b/i.test(s));
  const outs=sentences.map((s,k)=>[s,k]).filter(([s,k])=>k!==leadIndex&&standalone(s)&&!methodSet.has(s)&&storyAdvice.test(s)&&storyAdviceObject.test(s)&&!/\b(?:draft|would|could|plan(?:ned)? to|expected to|in small groups)\b/i.test(s));
  const rank=s=>(/\b(?:including|such as|covering|calling for|on topics|on housing|on transport)\b/i.test(s)?4:0)+(s.length>95?2:0)+(/\b(?:also|further)\b/i.test(s)?-2:0);
  outs.sort((a,b)=>rank(b[0])-rank(a[0]));const out=outs[0]?.[1]??-1;
  const transfer=sentences.findIndex((s,k)=>k!==leadIndex&&standalone(s)&&!methodSet.has(s)&&/\b(?:report|recommendations|proposals|advice|results)\b.{0,35}\b(?:went to|was sent|were sent|was presented|were presented|was submitted|were submitted|was delivered|were delivered|was published|were published)\b/i.test(s)&&!/\b(?:would|planned|could|expected)\b/i.test(s));
  const index=gate>=0?gate:out>=0?out:transfer;
  if(index>=0){
   const fact=sentences[index], next=sentences[index+1];
   const qualification=next&&storyCaveat(next)&&!methodSet.has(next)&&next.length<=255&&/\b(?:proposals?|recommendations?|implementation|adoption|policy|authority|binding|delivered|powers?|decision|plan)\b/i.test(next)?next:'';
   if(!clean.lead.includes(fact))clean.follow=[gate>=0||index===transfer?'What happened next':'What they recommended',fact+(qualification?' '+qualification:'')];
  }
 }
 // Keep compact records compact, unless a substantive fact is actually buried.
 if(!previous&&!(a.id in storySpecific)&&clean&&opening.includes(clean.lead)&&!clean.follow)clean=null;
 const shouldNest=!!clean||sentences.length>=3||!sentences.length||!!a.selection_method;
 const method=shouldNest?[...methodSet]:[];
 if(!local&&shouldNest){
  const extra=a.selection_method||(a.sortition_status==='mixed_random_and_nonrandom'?'This event has a documented random-selection component. Not every participant or phase necessarily used a lottery.':'');
  if(extra&&!method.some(s=>s.includes(extra)))method.push(extra);
 }
 // If a selection sentence introduces a later dependent caveat, keep the pair together.
 if(method.length)for(let i=1;i<sentences.length;i++){
  const s=sentences[i];
  if(method.includes(sentences[i-1])&&!method.includes(s)&&/^(?:That (?:figure|number)|These (?:figures|numbers)|This (?:figure|number|sample|selection|does not establish a second)|The (?:selected group|smaller participating group)|Of (?:these|those))\b/i.test(s)&&!storyPolicy.test(s))method.splice(method.indexOf(sentences[i-1])+1,0,s);
 }
 return {brief:clean,sentences,method,legacy:false};
}
const eventSourceGuides=Object.freeze(released("value57"));
// Keep the reading and recruitment disclosures independently expandable.
// Give each citation URL one home per card. Keep page anchors and links worked
// into a sentence where they help; file standalone report links under Sources.
// An editorially chosen story preview, not an automatic decoration on every card.
const fullStoryPreviews=Object.freeze({
 "md-5a4a3db738e9":{src:'https://i.ytimg.com/vi/rE-7FFPAvb4/mq3.jpg',credit:'Still from the film by European Commission'},
 "md-a7f6221a48c4":{src:'https://i.ytimg.com/vi/Acymq8B02Yg/mq3.jpg',credit:'Still from the film by European Commission'},
 "new51-ac688370757d":{src:'https://i.ytimg.com/vi/uAxs_9Y0CW4/mq3.jpg',credit:'Still from the film by Kendal Citizens’ Jury'},
 "new51-7f8988e63d24":{src:'https://i.ytimg.com/vi/UAC3GA7qtRI/mq3.jpg',credit:'Still from the film by Barnet Council'},
 "sfb-1262":{src:'https://i.ytimg.com/vi/HTNmQBkZHxY/mq3.jpg',credit:'Still from the film by RTÉ News'},
 "sfb-1040":{src:'https://i.ytimg.com/vi/v7PAgaxz51Y/mq2.jpg',credit:'Still from the film by Jefferson Center'},
 "sfb-337":{src:'https://i.ytimg.com/vi/k5cpY0MuMDU/mq2.jpg',credit:'Still from the film by PBS NewsHour'},
 'sfb-1235':{src:'/map/spotlights/austria-steinberg-village.jpg',credit:'The village in May 2010. Photo by HellasX, Wikimedia Commons'},
 "sfb-197":{src:'https://i.ytimg.com/vi/CHDacooLGDI/mq2.jpg',credit:'Still from the film by newDemocracy Foundation'},
 "sfb-1":{src:'https://i.ytimg.com/vi/HSYRBmZRTnY/mq2.jpg',credit:'Still from the film by the Electoral Reform Society'},
 "audit75-cofoe-panel2-2021":{src:'https://i.ytimg.com/vi/63cFD3lqJvI/mq3.jpg',credit:'Still from the film by the European University Institute'},
 "md-f68ed4d83d07":{src:'https://i.ytimg.com/vi/ShkxhIJBCh8/mq3.jpg',credit:'Still from the film by OurCare'},
 "md-1390441fa7b4":{src:'https://i.ytimg.com/vi/vLF7Bg2XL18/mq2.jpg',credit:'Still from the film by the Bourgogne-Franche-Comté Region'},
 "new51-ed6001aa24f5":{src:'https://i.ytimg.com/vi/Xbu1-G2O4_g/mq2.jpg',credit:'Argitzen'},
 "cfcbfffa32c6":{src:'https://i.ytimg.com/vi/VoyTkeSSnMU/mq1.jpg',credit:'Ingrid, an assembly member. Still from the Drenthe Provincial Council’s film'},
 "france-public-finances-convention-2026":{src:'https://i.ytimg.com/vi/Sx9Bfa7cqb0/mq2.jpg',credit:'A member presents the group’s findings, December 2026. Still from the CESE’s film'},
 "new51-e6f7943f3eec":{src:'https://i.ytimg.com/vi/gMlbkbzS8-I/mq3.jpg',credit:'Still from the film by the Victoria–Saanich Citizens’ Assembly'},
 "pp-14734":{src:'https://i.ytimg.com/vi/GLj8ydjwpDg/mq3.jpg',credit:'Still from the film by the National Gallery'},
 "91638d4b004e":{src:'https://i.ytimg.com/vi/VqNZ51BUiJw/mq2.jpg',credit:'Still from the film by People’s Voice on Climate'},
 "66efd6c21326":{src:'https://i.ytimg.com/vi/tjAfZn1ZvZg/mq3.jpg',credit:'Still from the film by Plaine Commune'},
 "new51-10ed938c6083":{src:'https://i.ytimg.com/vi/3N5b0Do5qB8/mq2.jpg',credit:'Still from the film by the City of Barcelona'},
 "new51-3cbc1b470391":{src:'https://i.ytimg.com/vi/UMDCFe1iUs8/mq3.jpg',credit:'Still from the film by Métropole de Lyon'},
 "md-1541db01d0a0":{src:'https://i.ytimg.com/vi/wfOOPRNDy4g/mq1.jpg',credit:'Still from the film by Delibera Brasil'},
 "md-3659ae07ea22":{src:'https://i.ytimg.com/vi/1qRgdgrAQ-M/mq1.jpg',credit:'Still from the film by Municipality of Texel'},
 "md-59b3a714ff87":{src:'https://i.ytimg.com/vi/2joid-L5hzY/mq1.jpg',credit:'Still from the film by G1000.nu'},
 "md-f26302a40bc7":{src:'https://i.ytimg.com/vi/GBKpqwfBrAE/mqdefault.jpg',credit:'Still from the film by ZIP Institute'},
 "audit75-zuidholland2023":{src:'https://i.ytimg.com/vi/lYCuAel_Cls/mq2.jpg',credit:'Still from the film by G1000.nu'},
 "md-5af156611e4e":{src:'https://i.ytimg.com/vi/kG3OpjszBlk/mqdefault.jpg',credit:'Still from the film by the Town of Wassenaar'},
 "50ea010a023c":{src:'https://i.ytimg.com/vi/u1ASRLA1d7g/mqdefault.jpg',credit:'Still from the film by the Province of South Holland'},
 'new51-bf8f4a10017f':{src:'/map/spotlights/akron-smitty-podium.jpg',credit:'Smitty at the podium. Still from the film by Unify Akron'},
 "new51-3b35170f2fe0":{src:'https://i.ytimg.com/vi/eGl4FGtQzTI/mqdefault.jpg',credit:'Still from the film by the Occitanie region'},
 "new51-ca35a69ce652":{src:'https://i.ytimg.com/vi/x7E4-pXkEE8/mqdefault.jpg',credit:'Still from the film by Fondazione IU Rusconi Ghigi'},
 "sfb-1012":{src:'https://i.ytimg.com/vi/jdD95MSZ-YI/mqdefault.jpg',credit:'Still from the film by the City of Madrid'},
 "sfb-1545":{src:'https://i.ytimg.com/vi/DcgwZwsu1f4/mqdefault.jpg',credit:'Still from the Government of South Australia’s film'},
 "new51-8173d867234a":{src:'https://i.ytimg.com/vi/wE8zBl7zpZo/mqdefault.jpg',credit:'Still from the film by DemNet Hungary'},
 "712d0711bfe6":{src:'https://i.ytimg.com/vi/VHg6etWl66A/mqdefault.jpg',credit:'Still from the film by River Rea Films'},
 "new51-b2fa5fe2c6b4":{src:'https://i.ytimg.com/vi/qeuJXwOm0Ts/mqdefault.jpg',credit:'Still from the film by Healthy Democracy'},
 "fd1a8c3b54fe":{src:'https://i.ytimg.com/vi/MH2r-1nUC8c/mqdefault.jpg',credit:'Still from the film by Praxis'},
 "md-0ff244cc4d8f":{src:'https://i.ytimg.com/vi/rqt_aQy3psU/mqdefault.jpg',credit:'Still from the film by Wellington City Council'},
 "md-9642785e4815":{src:'https://i.ytimg.com/vi/ZsfmJ4KOTw4/mqdefault.jpg',credit:'Still from the film by Gradimo Mostar'},
 "new51-096abb39e6f6":{src:'https://i.ytimg.com/vi/pcm_3tHluNM/mqdefault.jpg',credit:'Still from the film by Wahoo Films'},
 "md-b2f09d6230cd":{src:'https://i.ytimg.com/vi/xBgdLb05k6M/mq3.jpg',credit:'Still from a film of the assembly, 2026'},
 "md-1edb17203404":{src:'https://i.ytimg.com/vi/W1NOA-jAl4I/mqdefault.jpg',credit:'Still from the City of Paris’s film'},
 "dip-quintanilla-school-2014":{src:'https://i.ytimg.com/vi/TGhrBw6Oi-A/mqdefault.jpg',credit:'Still from Democracy In Practice’s film, 2017'},
 "74183d655524":{src:'https://i.ytimg.com/vi/7xWtyVhtc2g/mqdefault.jpg',credit:'Still from Dana Duff’s film, 2026'},
 "md-9d0ee6b334c7":{src:'https://i.ytimg.com/vi/wUa7ocpwPNY/mqdefault.jpg',credit:'Still from the Salima documentary, 2022'},
 "new51-a688025e7b2d":{src:'https://i.ytimg.com/vi/yLYIqmnHX48/mqdefault.jpg',credit:'Still from CivicLex’s film, 2026'},
 "9dd49f54f3d7":{src:'https://i.ytimg.com/vi/MjpuDk9_BWI/mqdefault.jpg',credit:'Still from When Citizens Assemble, 2017'},
 "16d5e5832e45":{src:'https://i.ytimg.com/vi/a2lR8oIeUYE/mqdefault.jpg',credit:'Still from Healthy Democracy’s Petaluma film'},
 "md-3bf28954325d":{src:publishedSitePath("assets/toritama-smoke-preview.webp"),credit:'Still from Delibera Brasil’s Toritama film'},
 "74de4bd896fb":{src:'https://i.ytimg.com/vi/fqvdaHWH7a0/mqdefault.jpg',credit:'Audrey Tang at MIT, May 2026. Still from MIT Solve’s video'}
});
// A standout video, shown first inside Full story, and its spotlight page.
const featuredVideos=Object.freeze({
 "md-5a4a3db738e9":{url:'https://www.youtube.com/watch?v=rE-7FFPAvb4',here:'rE-7FFPAvb4',label:'Watch two members tell their story',credit:'European Commission · 9 minutes'},
 "md-a7f6221a48c4":{url:'https://www.youtube.com/watch?v=Acymq8B02Yg',here:'Acymq8B02Yg',label:'Watch three members tell their story',credit:'European Commission · 9 minutes'},
 "new51-ac688370757d":{url:'https://www.youtube.com/watch?v=uAxs_9Y0CW4',here:'uAxs_9Y0CW4',label:'Watch jurors say what they asked for',credit:'Kendal Citizens’ Jury · 4 minutes'},
 "new51-7f8988e63d24":{url:'https://www.youtube.com/watch?v=UAC3GA7qtRI',here:'UAC3GA7qtRI',label:'Watch residents explain what they want',credit:'Barnet Council · 3 minutes'},
 "sfb-1262":{url:'https://www.youtube.com/watch?v=HTNmQBkZHxY',here:'HTNmQBkZHxY',label:'Watch the day they voted',credit:'RTÉ News · 2 minutes'},
 "sfb-1040":{url:'https://www.youtube.com/watch?v=v7PAgaxz51Y',here:'v7PAgaxz51Y',label:'Watch the residents tell it',credit:'Jefferson Center · 5 minutes'},
 "sfb-337":{url:'https://www.youtube.com/watch?v=k5cpY0MuMDU',here:'k5cpY0MuMDU',label:'Watch the documentary',credit:'PBS NewsHour · 57 minutes'},
 "sfb-197":{url:'https://www.youtube.com/watch?v=CHDacooLGDI',here:'CHDacooLGDI',label:'Watch the jurors present their ideas',credit:'newDemocracy Foundation · 8 minutes'},
 "sfb-1":{url:'https://www.youtube.com/watch?v=HSYRBmZRTnY',here:'HSYRBmZRTnY',label:'Watch the assembly at work',credit:'Electoral Reform Society · 5 minutes'},
 "audit75-cofoe-panel2-2021":{url:'https://www.youtube.com/watch?v=63cFD3lqJvI',here:'63cFD3lqJvI',label:'Watch their last weekend in Florence',credit:'European University Institute · 4 minutes'},
 "md-f68ed4d83d07":{url:'https://www.youtube.com/watch?v=ShkxhIJBCh8',here:'ShkxhIJBCh8',label:'Watch members say why they joined',credit:'OurCare · 3 minutes'},
 "md-1390441fa7b4":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-bourgogne-franche-comte.html#play',film:'vLF7Bg2XL18',label:'Watch: “It’s my future, obviously”',credit:'Bourgogne-Franche-Comté Region · 5 minutes, in French, with English captions'},
 "new51-ed6001aa24f5":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-debagoiena.html#play',film:'Xbu1-G2O4_g',label:'Watch: “I can do my bit”',credit:'Argitzen, 3 minutes, in Basque and Spanish, with English captions'},
 "cfcbfffa32c6":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-drenthe.html#play',film:'VoyTkeSSnMU',label:'Watch: “For the first time, I feel heard”',credit:'Drenthe Provincial Council · 10 minutes, in Dutch, with English captions'},
 "france-public-finances-convention-2026":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-france-public-finances.html#play',film:'NGcr0I3nqpM',label:'Watch: “But where does the money go?”',credit:'CESE · 42 seconds, in French, with English captions'},
 "new51-e6f7943f3eec":{url:'https://www.youtube.com/watch?v=gMlbkbzS8-I',here:'gMlbkbzS8-I',label:'Watch how the assembly worked',credit:'Victoria–Saanich Citizens’ Assembly · 6 minutes'},
 "pp-14734":{url:'https://www.youtube.com/watch?v=GLj8ydjwpDg',here:'GLj8ydjwpDg',label:'Watch the assembly at work',credit:'National Gallery · 9 minutes'},
 "91638d4b004e":{url:'https://www.youtube.com/watch?v=VqNZ51BUiJw',here:'VqNZ51BUiJw',label:'Watch members look back',credit:'People’s Voice on Climate · 2 minutes'},
 "66efd6c21326":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-plaine-commune.html#play',film:'tjAfZn1ZvZg',label:'Watch members hear what became of their ideas',credit:'Plaine Commune · 3 minutes, in French, with English captions'},
 "new51-10ed938c6083":{url:'https://www.youtube.com/watch?v=3N5b0Do5qB8',here:'3N5b0Do5qB8',label:'Watch members on what it was like',credit:'City of Barcelona · 8 minutes, in Catalan, with English subtitles'},
 "new51-3cbc1b470391":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-lyon.html#play',film:'UMDCFe1iUs8',label:'Watch members on the last day',credit:'Métropole de Lyon · 3 minutes, in French, with English captions'},
 "md-1541db01d0a0":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-francisco-morato.html#play',film:'wfOOPRNDy4g',label:'Watch members tell the story',credit:'Delibera Brasil · 3 minutes, in Portuguese, with English captions'},
 "md-3659ae07ea22":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-texel.html#play',film:'1qRgdgrAQ-M',label:'Watch four members, start to finish',credit:'Municipality of Texel · 5 minutes, in Dutch, with English captions'},
 "md-59b3a714ff87":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-heerenveen.html#play',film:'2joid-L5hzY',label:'Watch two members look back',credit:'G1000.nu · 12 minutes, in Dutch, with English captions'},
 "md-f26302a40bc7":{url:'https://www.youtube.com/watch?v=GBKpqwfBrAE',label:'Watch them take on the city’s smog',credit:'ZIP Institute · 22 minutes. Turn on captions (CC) for English'},
 "audit75-zuidholland2023":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-south-holland-2023.html#play',film:'lYCuAel_Cls',label:'Watch members tell how it went',credit:'G1000.nu · 8 minutes, in Dutch, with English captions'},
 "md-5af156611e4e":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-wassenaar.html#play',film:'kG3OpjszBlk',label:'Watch members at work',credit:'Town of Wassenaar · 5 minutes, in Dutch, with English captions'},
 "50ea010a023c":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-south-holland.html#play',film:'u1ASRLA1d7g',label:'Watch all five meetings',credit:'Province of South Holland · 3 minutes, in Dutch, with English captions'},
 'new51-bf8f4a10017f':{url:'https://www.youtube.com/watch?v=Jkg6dsN12BM',here:'Jkg6dsN12BM',still:'/map/spotlights/akron-smitty-podium.jpg',alt:'Smitty, in a pale yellow suit, speaking at the podium',label:'Watch Smitty and fellow delegates present the plan',credit:'New America and Unify Akron · the first 5 minutes'},
 "new51-3b35170f2fe0":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-occitanie.html#play',film:'eGl4FGtQzTI',label:'Watch the convention at work',credit:'Occitanie region · 3 minutes, in French, with English captions'},
 "new51-ca35a69ce652":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-bologna.html#play',film:'x7E4-pXkEE8',label:'Watch members tell their story',credit:'Fondazione IU Rusconi Ghigi · 4 minutes, in Italian, with English captions'},
 "sfb-1012":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-madrid.html#play',film:'jdD95MSZ-YI',label:'Watch the 49 members arrive',credit:'City of Madrid · 2 minutes, in Spanish, with English captions'},
 "sfb-1545":{url:"https://www.youtube.com/watch?v=DcgwZwsu1f4",label:"Watch the jury give the premier its answer",credit:"YourSAy Nuclear, Government of South Australia · 4 minutes"},
 "new51-8173d867234a":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-miskolc.html#play',film:'wE8zBl7zpZo',label:'Watch members talk about the assembly',credit:'DemNet Hungary · 6 minutes, in Hungarian, with English captions'},
 "712d0711bfe6":{url:'https://www.youtube.com/watch?v=VHg6etWl66A',label:'Watch jurors tell the story',credit:'River Rea Films for DemocracyNext · 7 minutes'},
 "new51-b2fa5fe2c6b4":{url:'https://www.youtube.com/watch?v=qeuJXwOm0Ts',label:'Watch members talk about the assembly',credit:'Healthy Democracy and Ansel Herz · 3 minutes'},
 "fd1a8c3b54fe":{url:'https://www.youtube.com/watch?v=MH2r-1nUC8c',label:'Watch members find common ground',credit:'Praxis · 7 minutes, English subtitles'},
 "md-0ff244cc4d8f":{url:'https://www.youtube.com/watch?v=rqt_aQy3psU',label:'Watch: Inside the assembly',credit:'Wellington City Council · 3 minutes'},
 "md-9642785e4815":{url:'https://www.youtube.com/watch?v=ZsfmJ4KOTw4',label:'Watch members talk about their city',credit:'Gradimo Mostar · 4 minutes, English subtitles'},
 "new51-096abb39e6f6":{url:'https://www.youtube.com/watch?v=pcm_3tHluNM',label:'Watch: Inside the assembly',credit:'Wahoo Films for Healthy Democracy · 7 minutes'},
 "md-b2f09d6230cd":{url:'https://www.youtube.com/watch?v=xBgdLb05k6M',label:'See the assembly at work',credit:'5 minutes, 2026'},
 "md-1edb17203404":{url:'https://democracywithoutpoliticians.org/map/spotlights/watch-paris.html#play',film:'W1NOA-jAl4I',label:'Watch members meet people who sleep on the street',credit:'City of Paris · 2 minutes, in French, with English captions'},
 "dip-quintanilla-school-2014":{url:'https://www.youtube.com/watch?v=TGhrBw6Oi-A',label:'Watch how the lottery works',credit:'Democracy In Practice · 3 minutes, 2017'},
 "74183d655524":{url:'https://www.youtube.com/watch?v=7xWtyVhtc2g',label:'Watch members tell their story',credit:'Film by Dana Duff · 9 minutes, 2026'},
 "md-9d0ee6b334c7":{url:'https://www.youtube.com/watch?v=wUa7ocpwPNY',label:'Watch the people of Salima tell the story',credit:'All Hands On · 23 minutes, English subtitles, 2022'},
 "new51-a688025e7b2d":{url:'https://www.youtube.com/watch?v=yLYIqmnHX48',label:'Watch members tell their story',credit:'CivicLex · Organizer’s film, 2026'},
 "9dd49f54f3d7":{url:'https://www.youtube.com/watch?v=MjpuDk9_BWI',label:'Watch members tell their story',credit:'When Citizens Assemble · Film by Patrick Chalmers, 2017'},
 "16d5e5832e45":{url:'https://www.youtube.com/watch?v=a2lR8oIeUYE',label:'Watch panelists tell their story',credit:'Healthy Democracy · Organizer’s film, 2022'},
 "74de4bd896fb":{url:'https://www.youtube.com/watch?v=fqvdaHWH7a0',label:'Watch Audrey Tang tell the story',credit:'MIT Solve · Talk, May 2026'}
});
// Other cards' films: also shown first inside Full story, with a teaser still above it, but not part of Highlights.
const upFrontFilms=Object.freeze({
 "new51-2a3438a7bd6d":{"url":"https://www.youtube.com/watch?v=48qlQDXa3n8","here":"48qlQDXa3n8","label":"See jury members on the BBC news","credit":"BBC Wales News · 2 minutes","teaser":"https://i.ytimg.com/vi/48qlQDXa3n8/mq1.jpg","by":"BBC Wales News","still":"https://i.ytimg.com/vi/48qlQDXa3n8/mq1.jpg"},
 "new51-67e0d29f1613":{"url":"https://www.youtube.com/watch?v=VQ11rChsEO4","here":"VQ11rChsEO4","label":"Meet the people on the council","credit":"Province of South Tyrol · 5 minutes, in German, no English subtitles","teaser":"https://i.ytimg.com/vi/VQ11rChsEO4/mq1.jpg","by":"Province of South Tyrol","still":"https://i.ytimg.com/vi/VQ11rChsEO4/mq1.jpg"},
 "new51-b01dc00a8e87":{"url":"https://www.youtube.com/watch?v=CtB7ffBGA2A","here":"CtB7ffBGA2A","label":"Hear members on taking part","credit":"Government of Catalonia · 16 minutes, in Catalan, no English subtitles","teaser":"https://i.ytimg.com/vi/CtB7ffBGA2A/mq1.jpg","by":"Government of Catalonia","still":"https://i.ytimg.com/vi/CtB7ffBGA2A/mq1.jpg"},
 "9e63984915a2":{"url":"https://www.youtube.com/watch?v=cpXvJNy5KFw","here":"cpXvJNy5KFw","label":"Watch jurors tell how it changed them","credit":"Nuffield Council on Bioethics","teaser":"https://i.ytimg.com/vi/cpXvJNy5KFw/mqdefault.jpg","by":"Nuffield Council on Bioethics"},
 "a712c84c7694":{"url":"https://www.youtube.com/watch?v=ro5EzMrFGF0","here":"ro5EzMrFGF0","label":"See what people in India decided","credit":"The Trinity Challenge","teaser":"https://i.ytimg.com/vi/ro5EzMrFGF0/mq1.jpg","by":"The Trinity Challenge","still":"https://i.ytimg.com/vi/ro5EzMrFGF0/mq1.jpg"},
 "8b33a47da7a9":{"url":"https://www.youtube.com/watch?v=rqncj2S3dUw","here":"rqncj2S3dUw","label":"Hear a member on what they agreed","credit":"Tele 13 · In Spanish, no English subtitles","teaser":"https://i.ytimg.com/vi/rqncj2S3dUw/mq1.jpg","by":"Tele 13","still":"https://i.ytimg.com/vi/rqncj2S3dUw/mq1.jpg"},
 "jp-energy-options-2012":{"url":"https://www.youtube.com/watch?v=goBggl66o7I","here":"goBggl66o7I","label":"See the weekend on the news","credit":"ANN News · 1 minute, in Japanese, no English subtitles","teaser":"https://i.ytimg.com/vi/goBggl66o7I/mq1.jpg","by":"ANN News","still":"https://i.ytimg.com/vi/goBggl66o7I/mq1.jpg"},
 "jp-tokai-nuclear-own-issue-2020":{"url":"https://www.youtube.com/watch?v=dx265u1X3j0","here":"dx265u1X3j0","label":"Watch the villagers talk it over","credit":"Japan Initiative · 5 minutes, in Japanese, no English subtitles","teaser":"https://i.ytimg.com/vi/dx265u1X3j0/mq1.jpg","by":"Japan Initiative","still":"https://i.ytimg.com/vi/dx265u1X3j0/mq1.jpg"},
 "ted-toyama":{"url":"https://www.youtube.com/watch?v=gt6lLBFFAfo","here":"gt6lLBFFAfo","label":"Look in on the 2026 meeting","credit":"JCI Toyama · 3 minutes, in Japanese, no English subtitles","teaser":"https://i.ytimg.com/vi/gt6lLBFFAfo/mq2.jpg","by":"JCI Toyama","still":"https://i.ytimg.com/vi/gt6lLBFFAfo/mq2.jpg"},
 "ted-ami":{"url":"https://www.youtube.com/watch?v=1lsSiISTiBk","here":"1lsSiISTiBk","label":"Watch neighbors work out ideas","credit":"Town of Ami · 3 minutes, in Japanese, no English subtitles","teaser":"https://i.ytimg.com/vi/1lsSiISTiBk/mq2.jpg","by":"Town of Ami","still":"https://i.ytimg.com/vi/1lsSiISTiBk/mq2.jpg"},
 "ted-iyo":{"url":"https://www.youtube.com/watch?v=vDoaczsw0zA","here":"vDoaczsw0zA","label":"Look in on the 2022 meeting","credit":"Ehime CATV · 3 minutes, in Japanese, no English subtitles","teaser":"https://i.ytimg.com/vi/vDoaczsw0zA/mq2.jpg","by":"Ehime CATV","still":"https://i.ytimg.com/vi/vDoaczsw0zA/mq2.jpg"},
 "ted-komaki":{"url":"https://www.youtube.com/watch?v=q9LNzAqxVPk","here":"q9LNzAqxVPk","label":"Spend a few minutes at the 2026 meeting","credit":"City of Komaki · 5 minutes, in Japanese, no English subtitles","teaser":"https://i.ytimg.com/vi/q9LNzAqxVPk/mq1.jpg","by":"City of Komaki","still":"https://i.ytimg.com/vi/q9LNzAqxVPk/mq1.jpg"},
 "new51-3931f5ef7c5e":{"url":"https://www.youtube.com/watch?v=35m75pR-cno","here":"35m75pR-cno","label":"Watch the council hear the final report","credit":"City of Cambridge · 2 hours 13 minutes","teaser":"https://i.ytimg.com/vi/35m75pR-cno/mq2.jpg","by":"City of Cambridge","still":"https://i.ytimg.com/vi/35m75pR-cno/mq2.jpg"},
 "sfb-206":{"url":"https://www.youtube.com/watch?v=rEp55fsb1Y4","here":"rEp55fsb1Y4","label":"Watch jurors take up the state’s reply","credit":"newDemocracy Foundation · 20 minutes","teaser":"https://i.ytimg.com/vi/rEp55fsb1Y4/mq2.jpg","by":"newDemocracy Foundation","still":"https://i.ytimg.com/vi/rEp55fsb1Y4/mq2.jpg"},
 "sfb-41":{"url":"https://www.youtube.com/watch?v=RJOjKv2mjlc","here":"RJOjKv2mjlc","label":"See the residents at work","credit":"City of Munich press office · 17 minutes, in German, no English subtitles","teaser":"https://i.ytimg.com/vi/RJOjKv2mjlc/mqdefault.jpg","by":"City of Munich press office"},
 "sfb-45":{"url":"https://www.youtube.com/watch?v=gekDpYBNOlY","here":"gekDpYBNOlY","label":"See the new pool on opening day","credit":"City of Wetzlar · 1 minute, in German, no English subtitles","teaser":"https://i.ytimg.com/vi/gekDpYBNOlY/mqdefault.jpg","by":"City of Wetzlar"},
 "sfb-1008":{"url":"https://www.youtube.com/watch?v=awY8yiIQODg","here":"awY8yiIQODg","label":"Hear what the panel proposed","credit":"Stara Oliwa · 14 minutes, in Polish, no English subtitles","teaser":"https://i.ytimg.com/vi/awY8yiIQODg/mqdefault.jpg","by":"Stara Oliwa"},
 "sfb-1035":{"url":"https://www.youtube.com/watch?v=ONroeQtAo_M","here":"ONroeQtAo_M","label":"Meet members on the first day","credit":"Jefferson Center · 1 minute","teaser":"https://i.ytimg.com/vi/ONroeQtAo_M/mqdefault.jpg","by":"Jefferson Center"},
 "sfb-1181":{"url":"https://www.youtube.com/watch?v=iwAPiebThwg","here":"iwAPiebThwg","label":"Watch how Vorarlberg’s councils work","credit":"Citizens For Europe · 6 minutes, in German, English subtitles","teaser":"https://i.ytimg.com/vi/iwAPiebThwg/mq1.jpg","by":"Citizens For Europe","still":"https://i.ytimg.com/vi/iwAPiebThwg/mq1.jpg"},
 "sfb-1568":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-berlin-youth-panel.html#play","label":"Watch Berlin’s teenagers talk it over","credit":"Büro für Freiwilliges Engagement und Beteiligung · 5 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/3fHOaawwbL4/mqdefault.jpg","by":"Büro für Freiwilliges Engagement und Beteiligung","film":"3fHOaawwbL4"},
 "jyvaskyla-budget-panel-2024":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-jyvaskyla-budget.html#play","label":"See how the panel worked","credit":"Osana yhteistä ratkaisua · 21 minutes, in Finnish, with English captions","teaser":"https://i.ytimg.com/vi/RoPb5YZhz-k/mq1.jpg","by":"Osana yhteistä ratkaisua","film":"RoPb5YZhz-k","still":"https://i.ytimg.com/vi/RoPb5YZhz-k/mq1.jpg"},
 "jyvaskyla-strategy-panel-2025":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-jyvaskyla-city-goals.html#play","label":"The city manager welcomes the panel","credit":"City of Jyväskylä · 3 minutes, in Finnish, with English captions","teaser":"https://i.ytimg.com/vi/hjcOgNpsT8g/mqdefault.jpg","by":"City of Jyväskylä","film":"hjcOgNpsT8g"},
 "sfb-380":{"url":"https://www.youtube.com/watch?v=_RuyLZiDZNE","here":"_RuyLZiDZNE","label":"Hear from the members","credit":"PwC · 5 minutes","teaser":"https://i.ytimg.com/vi/_RuyLZiDZNE/mqdefault.jpg","by":"PwC"},
 "sfb-405":{"url":"https://www.youtube.com/watch?v=IeRXfcVQcz8","here":"IeRXfcVQcz8","label":"Meet Metrolinx’s citizens’ panel","credit":"MASS LBP · 6 minutes","teaser":"https://i.ytimg.com/vi/IeRXfcVQcz8/mqdefault.jpg","by":"MASS LBP"},
 "sfb-910":{"url":"https://www.youtube.com/watch?v=k-E5tjVWUmE","here":"k-E5tjVWUmE","label":"Watch the assembly at work","credit":"Involve · 3 minutes","teaser":"https://i.ytimg.com/vi/k-E5tjVWUmE/mqdefault.jpg","by":"Involve"},
 "sfb-1066":{"url":"https://www.youtube.com/watch?v=0lH7Q7dJaM0","here":"0lH7Q7dJaM0","label":"See the block three couples share","credit":"ABC News Australia · 2 minutes","teaser":"https://i.ytimg.com/vi/0lH7Q7dJaM0/mq2.jpg","by":"ABC News Australia","still":"https://i.ytimg.com/vi/0lH7Q7dJaM0/mq2.jpg"},
 "md-f65b014c0cd8":{"url":"https://www.youtube.com/watch?v=s5Wo9Px6vVs","here":"s5Wo9Px6vVs","label":"Hear from the members","credit":"Westmorland and Furness Council · 3 minutes","teaser":"https://i.ytimg.com/vi/s5Wo9Px6vVs/mq1.jpg","by":"Westmorland and Furness Council","still":"https://i.ytimg.com/vi/s5Wo9Px6vVs/mq1.jpg"},
 "audit75-vienna-klimateam-mariahilf-2023":{"url":"https://www.youtube.com/watch?v=4VNfB94SzkE","here":"4VNfB94SzkE","label":"Watch how Vienna’s juries work","credit":"City of Vienna · 1 minute, in German, English subtitles","teaser":"https://i.ytimg.com/vi/4VNfB94SzkE/mqdefault.jpg","by":"City of Vienna"},
 "sfb-154":{"url":"https://www.youtube.com/watch?v=cytom3KOdok","here":"cytom3KOdok","label":"Watch young members speak up for the countryside","credit":"Speaking Vol · 9 minutes","teaser":"https://i.ytimg.com/vi/cytom3KOdok/mqdefault.jpg","by":"Speaking Vol"},
 "sfb-199":{"url":"https://www.youtube.com/watch?v=3DA4KIq-IiI","here":"3DA4KIq-IiI","label":"Watch the jury’s weekend","credit":"VicHealth · 4 minutes","teaser":"https://i.ytimg.com/vi/3DA4KIq-IiI/mq3.jpg","by":"VicHealth","still":"https://i.ytimg.com/vi/3DA4KIq-IiI/mq3.jpg"},
 "new51-d5e1a64e20aa":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-lausanne-university.html#play","label":"Watch the assembly at work","credit":"University of Lausanne · 34 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/H_av-wRHH1Q/mq2.jpg","by":"University of Lausanne","film":"H_av-wRHH1Q","still":"https://i.ytimg.com/vi/H_av-wRHH1Q/mq2.jpg"},
 "new51-a5ab102e1d1d":{"url":"https://www.youtube.com/watch?v=-heH6QMGTBQ","here":"-heH6QMGTBQ","label":"Watch what the jury heard about climate change","credit":"Preston City Council · 10 minutes","teaser":"https://i.ytimg.com/vi/-heH6QMGTBQ/mqdefault.jpg","by":"Preston City Council"},
 "new51-647e547c54f4":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-erlangen-climate.html#play","label":"Watch the mayor on the vote","credit":"City of Erlangen · 4 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/1sw0zRlyHrM/mq2.jpg","by":"City of Erlangen","film":"1sw0zRlyHrM","still":"https://i.ytimg.com/vi/1sw0zRlyHrM/mq2.jpg"},
 "new51-5fbce506beeb":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-namur-climate.html#play","label":"Watch the climate plan in 60 seconds","credit":"City of Namur · in French, with English captions","teaser":"https://i.ytimg.com/vi/b72rZagbxo8/mqdefault.jpg","by":"City of Namur","film":"b72rZagbxo8"},
 "md-f956dc861739":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-den-bosch-having-a-say.html#play","label":"Watch members look back","credit":"City of ’s-Hertogenbosch · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/lYB9iBDFk7E/mqdefault.jpg","by":"City of ’s-Hertogenbosch","film":"lYB9iBDFk7E"},
 "md-be80f7106872":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-houten-energy.html#play","label":"Watch the assembly at work","credit":"Omroep Lekstroom · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/WS_HqwmRjrg/mqdefault.jpg","by":"Omroep Lekstroom","film":"WS_HqwmRjrg"},
 "new-caledonia-assembly-2026":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-new-caledonia-vote.html#play","label":"Watch the vote to make it permanent","credit":"CALEDONIA · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/NE8r6PMMYaU/mq2.jpg","by":"CALEDONIA","film":"NE8r6PMMYaU","still":"https://i.ytimg.com/vi/NE8r6PMMYaU/mq2.jpg"},
 "rennes-permanent-assembly-2023":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-rennes-permanent-assembly.html#play","label":"Watch old and new members meet","credit":"ICI Rennes · in French, with English captions","teaser":"https://i.ytimg.com/vi/42zIhgfaGQk/oar3.jpg","by":"ICI Rennes","film":"42zIhgfaGQk","still":"https://i.ytimg.com/vi/42zIhgfaGQk/oar3.jpg"},
 "editorial60-scotland-climate":{"url":"https://www.youtube.com/watch?v=QCtEknQXgUo","here":"QCtEknQXgUo","label":"Watch members go to COP26","credit":"Scotland’s Climate Assembly · 6 minutes","teaser":"https://i.ytimg.com/vi/QCtEknQXgUo/mq1.jpg","by":"Scotland’s Climate Assembly","still":"https://i.ytimg.com/vi/QCtEknQXgUo/mq1.jpg"},
 "audit75-cofoe-panel3-2021":{"url":"https://www.youtube.com/watch?v=1MrDGrGvDwE","here":"1MrDGrGvDwE","label":"Watch the last weekend","credit":"College of Europe in Natolin · 5 minutes","teaser":"https://i.ytimg.com/vi/1MrDGrGvDwE/mqdefault.jpg","by":"College of Europe in Natolin"},
 "audit75-budapest-women-district2-2025":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-budapest-women.html#play","label":"Watch: “Why only women?”","credit":"Jelen · 40 minutes, in Hungarian, with English captions","teaser":"https://i.ytimg.com/vi/i6wWuqWmsNM/mqdefault.jpg","by":"Jelen","film":"i6wWuqWmsNM"},
 "redistricting-california-2010":{"url":"https://www.youtube.com/watch?v=EpKmsJ06c8g","here":"EpKmsJ06c8g","label":"Watch two commissioners explain the job","credit":"KQED · 7 minutes","teaser":"https://i.ytimg.com/vi/EpKmsJ06c8g/mqdefault.jpg","by":"KQED"},
 "redistricting-long-beach-2020":{"url":"https://www.youtube.com/watch?v=gyOcRAR6PaU","here":"gyOcRAR6PaU","label":"Watch the chair explain how it works","credit":"Long Beach Post · 35 minutes","teaser":"https://i.ytimg.com/vi/gyOcRAR6PaU/mqdefault.jpg","by":"Long Beach Post"},
 "redistricting-roseville-2021":{"url":"https://www.youtube.com/watch?v=JPzuY9GpbU8","here":"JPzuY9GpbU8","label":"Watch the city ask for help","credit":"City of Roseville · 1 minute","teaser":"https://i.ytimg.com/vi/JPzuY9GpbU8/mq2.jpg","by":"City of Roseville","still":"https://i.ytimg.com/vi/JPzuY9GpbU8/mq2.jpg"},
 "jp-backfill-koganei-2025":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-koganei-climate.html#play","label":"Watch the last meeting","credit":"City of Koganei · 17 minutes, in Japanese, with English captions","teaser":"https://i.ytimg.com/vi/8HusfRL5uxM/mq3.jpg","by":"City of Koganei","film":"8HusfRL5uxM","still":"https://i.ytimg.com/vi/8HusfRL5uxM/mq3.jpg"},
 "md-e6c8aa71c8cb":{"url":"https://www.youtube.com/watch?v=7BG2WIpsUas","here":"7BG2WIpsUas","label":"Watch the assembly at work","credit":"Foto Verstraaten · 4 minutes, in Dutch, no English subtitles","teaser":"https://i.ytimg.com/vi/7BG2WIpsUas/mq2.jpg","by":"Foto Verstraaten","still":"https://i.ytimg.com/vi/7BG2WIpsUas/mq2.jpg"},
 "md-7d582e9dd60f":{"url":"https://www.youtube.com/watch?v=7xJ84Dvo8Vo","here":"7xJ84Dvo8Vo","label":"Watch the council hear the recommendations","credit":"Gemeenteraad Tilburg · 1 hour 8 minutes, in Dutch, no English subtitles","teaser":"https://i.ytimg.com/vi/7xJ84Dvo8Vo/mq2.jpg","by":"Gemeenteraad Tilburg","still":"https://i.ytimg.com/vi/7xJ84Dvo8Vo/mq2.jpg"},
 "md-69390810489a":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-vijfheerenlanden.html#play","label":"Watch members tell the story","credit":"Gemeente Vijfheerenlanden · 9 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/TcySLYEjfXo/mq3.jpg","by":"Gemeente Vijfheerenlanden","film":"TcySLYEjfXo","still":"https://i.ytimg.com/vi/TcySLYEjfXo/mq3.jpg"},
 "md-b03ed227610b":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-wageningen-getting-around.html#play","label":"Watch members look back","credit":"Gemeente Wageningen · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/lq-uKcw10W8/mq2.jpg","by":"Gemeente Wageningen","film":"lq-uKcw10W8","still":"https://i.ytimg.com/vi/lq-uKcw10W8/mq2.jpg"},
 "md-93a8a543974a":{"url":"https://www.youtube.com/watch?v=WRN2Tf3crBA","here":"WRN2Tf3crBA","label":"Watch the third day of the panel","credit":"Rzeszow.stolica.innowacji · 3 hours 35 minutes, in Polish, no English subtitles","teaser":"https://i.ytimg.com/vi/WRN2Tf3crBA/mq2.jpg","by":"Rzeszow.stolica.innowacji","still":"https://i.ytimg.com/vi/WRN2Tf3crBA/mq2.jpg"},
 "md-dcc59d9b54d4":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-lisbon-15-minutes.html#play","label":"Watch members on the last day","credit":"Câmara Municipal de Lisboa · 2 minutes, in Portuguese, with English captions","teaser":"https://i.ytimg.com/vi/Lu3qZC92Bdo/mqdefault.jpg","by":"Câmara Municipal de Lisboa","film":"Lu3qZC92Bdo"},
 "md-e69ccf3c2c38":{"url":"https://www.youtube.com/watch?v=USAwqsA8HTc","here":"USAwqsA8HTc","label":"Watch the lottery, live","credit":"Ville de Lausanne · 1 hour 9 minutes, in French, no English subtitles","teaser":"https://i.ytimg.com/vi/USAwqsA8HTc/mq2.jpg","by":"Ville de Lausanne","still":"https://i.ytimg.com/vi/USAwqsA8HTc/mq2.jpg"},
 "md-e48ac8d043c8":{"url":"https://www.youtube.com/watch?v=cZzHZkFw-ts","here":"cZzHZkFw-ts","label":"Watch the council answer each idea","credit":"Ville des Lilas · 1 hour 48 minutes, in French, no English subtitles","teaser":"https://i.ytimg.com/vi/cZzHZkFw-ts/mq2.jpg","by":"Ville des Lilas","still":"https://i.ytimg.com/vi/cZzHZkFw-ts/mq2.jpg"},
 "md-bb0e93f25607":{"url":"https://www.youtube.com/watch?v=kJWN9kSFKe4","here":"kJWN9kSFKe4","label":"Watch a councillor look back","credit":"DiEMtv · 41 minutes","teaser":"https://i.ytimg.com/vi/kJWN9kSFKe4/mqdefault.jpg","by":"DiEMtv"},
 "md-d25d23e8fb85":{"url":"https://www.youtube.com/watch?v=fWHdNli8mGA","here":"fWHdNli8mGA","label":"Watch members talk about the panel","credit":"Positive Money · 6 minutes","teaser":"https://i.ytimg.com/vi/fWHdNli8mGA/mq1.jpg","by":"Positive Money","still":"https://i.ytimg.com/vi/fWHdNli8mGA/mq1.jpg"},
 "md-8eb53dda44bc":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-heemstede-trash.html#play","label":"Watch members on the last day","credit":"Gemeente Heemstede · 3 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/6ujYW1jjEjY/mqdefault.jpg","by":"Gemeente Heemstede","film":"6ujYW1jjEjY"},
 "md-840a7fb9c66c":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-heerlen-good-place.html#play","label":"Watch members look back","credit":"Gemeente Heerlen · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/EbrjCoukvXs/mq3.jpg","by":"Gemeente Heerlen","film":"EbrjCoukvXs","still":"https://i.ytimg.com/vi/EbrjCoukvXs/mq3.jpg"},
 "md-5db7198235b4":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-het-hogeland-housing.html#play","label":"Watch the last day","credit":"Gemeente Het Hogeland · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/o-WN0es_Kmc/mq3.jpg","by":"Gemeente Het Hogeland","film":"o-WN0es_Kmc","still":"https://i.ytimg.com/vi/o-WN0es_Kmc/mq3.jpg"},
 "md-b8cd125ffa1d":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-maastricht-2040.html#play","label":"Watch the assembly hand over its report","credit":"Wat is Loos in Mestreech · 4 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/DTe_N-4AsPc/mq2.jpg","by":"Wat is Loos in Mestreech","film":"DTe_N-4AsPc","still":"https://i.ytimg.com/vi/DTe_N-4AsPc/mq2.jpg"},
 "md-2f863309388b":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-schagen-good-place.html#play","label":"Watch the final day","credit":"SchagenPLUS · 6 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/LN2m8sztIWI/mq1.jpg","by":"SchagenPLUS","film":"LN2m8sztIWI","still":"https://i.ytimg.com/vi/LN2m8sztIWI/mq1.jpg"},
 "md-f1f02f8d0c48":{"url":"https://www.youtube.com/watch?v=-6TQ9kf3tqU","here":"-6TQ9kf3tqU","label":"Watch members talk about it","credit":"Langley City · 3 minutes","teaser":"https://i.ytimg.com/vi/-6TQ9kf3tqU/mqdefault.jpg","by":"Langley City"},
 "md-9fdb26337905":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-fortaleza-trash.html#play","label":"Watch an organizer explain the idea","credit":"Observatório de Fortaleza · 4 minutes, in Portuguese, with English captions","teaser":"https://i.ytimg.com/vi/iI19OKPF8C4/mqdefault.jpg","by":"Observatório de Fortaleza","film":"iI19OKPF8C4"},
 "md-b34334a50ef3":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-niteroi-internet.html#play","label":"Watch the assembly at work","credit":"Delibera Brasil · 6 minutes, in Portuguese, with English captions","teaser":"https://i.ytimg.com/vi/43plzrGxMTM/mq1.jpg","by":"Delibera Brasil","film":"43plzrGxMTM","still":"https://i.ytimg.com/vi/43plzrGxMTM/mq1.jpg"},
 "md-eedc64f695c8":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-grenoble-having-a-say.html#play","label":"Watch members talk about their charter","credit":"Grenoble-Alpes Métropole · 4 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/XyWwl1FBYVA/mq3.jpg","by":"Grenoble-Alpes Métropole","film":"XyWwl1FBYVA","still":"https://i.ytimg.com/vi/XyWwl1FBYVA/mq3.jpg"},
 "md-6094dc941558":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-besancon-vaites.html#play","label":"Watch the news report","credit":"France 3 · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/gRC3Wgiav9Y/mq1.jpg","by":"France 3","film":"gRC3Wgiav9Y","still":"https://i.ytimg.com/vi/gRC3Wgiav9Y/mq1.jpg"},
 "md-d0ceb188862a":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-poitiers-technology.html#play","label":"Watch members talk about it","credit":"Ville de Poitiers · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/e4aXlcIOJJA/mq1.jpg","by":"Ville de Poitiers","film":"e4aXlcIOJJA","still":"https://i.ytimg.com/vi/e4aXlcIOJJA/mq1.jpg"},
 "md-c857df9de9ec":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-rennes-having-a-say.html#play","label":"Watch the convention at work","credit":"Les CRD · 6 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/XU6uhQc2ZR8/mq1.jpg","by":"Les CRD","film":"XU6uhQc2ZR8","still":"https://i.ytimg.com/vi/XU6uhQc2ZR8/mq1.jpg"},
 "93ec79569ae6":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-france-climate.html#play","label":"Watch six members tell their story","credit":"HOPE, by Yann Arthus-Bertrand · in French, with English captions","teaser":"https://i.ytimg.com/vi/qkIVH2Lr-sE/mq1.jpg","by":"HOPE, by Yann Arthus-Bertrand","film":"qkIVH2Lr-sE","still":"https://i.ytimg.com/vi/qkIVH2Lr-sE/mq1.jpg"},
 "3b7187a7dd7b":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-netherlands-climate.html#play","label":"Watch three members look back","credit":"Nationaal Burgerberaad Klimaat · 3 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/rPhDO3HeKZg/mqdefault.jpg","by":"Nationaal Burgerberaad Klimaat","film":"rPhDO3HeKZg"},
 "edd15cca2963":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-sweden-climate-ulrika.html#play","label":"Watch Ulrika, a member, look back","credit":"Medborgarråd om klimatet · 10 minutes, in Swedish, with English captions","teaser":"https://i.ytimg.com/vi/gMjzkoOEhGI/mq2.jpg","by":"Medborgarråd om klimatet","film":"gMjzkoOEhGI","still":"https://i.ytimg.com/vi/gMjzkoOEhGI/mq2.jpg"},
 "0d6ea1da68cd":{"url":"https://www.youtube.com/watch?v=41QVJiMLIgo","here":"41QVJiMLIgo","label":"Watch the news report","credit":"CivilNet","teaser":"https://i.ytimg.com/vi/41QVJiMLIgo/mq3.jpg","by":"CivilNet","still":"https://i.ytimg.com/vi/41QVJiMLIgo/mq3.jpg"},
 "d2244edcba79":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-albania-eu-forum.html#play","label":"Watch the opening in parliament","credit":"Albanian Parliament · 22 minutes, in Albanian, with English captions","teaser":"https://i.ytimg.com/vi/9GI58ahfUcM/mq1.jpg","by":"Albanian Parliament","film":"9GI58ahfUcM","still":"https://i.ytimg.com/vi/9GI58ahfUcM/mq1.jpg"},
 "f5c3b156da9c":{"url":"https://www.youtube.com/watch?v=lrKD-N_qFRA","here":"lrKD-N_qFRA","label":"Watch 500 strangers talk politics","credit":"NowThis · 6 minutes","teaser":"https://i.ytimg.com/vi/lrKD-N_qFRA/mqdefault.jpg","by":"NowThis"},
 "ac5239682388":{"url":"https://www.youtube.com/watch?v=mzjiRUqq_MM","here":"mzjiRUqq_MM","label":"Watch how the idea came to Mongolia","credit":"Stanford CDDRL · 5 minutes","teaser":"https://i.ytimg.com/vi/mzjiRUqq_MM/mq1.jpg","by":"Stanford CDDRL","still":"https://i.ytimg.com/vi/mzjiRUqq_MM/mq1.jpg"},
 "66a90733541d":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-south-korea-reactors.html#play","label":"Watch the news of the vote","credit":"SBS News · in Korean, with English captions","teaser":"https://i.ytimg.com/vi/sZ6eBxb7FH8/mq2.jpg","by":"SBS News","film":"sZ6eBxb7FH8","still":"https://i.ytimg.com/vi/sZ6eBxb7FH8/mq2.jpg"},
 "7017c3c7366f":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-zeeland-health-care.html#play","label":"Watch the assembly at work","credit":"Zeeuwse Zorg Coalitie · 3 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/9qmxenCDQSw/mqdefault.jpg","by":"Zeeuwse Zorg Coalitie","film":"9qmxenCDQSw"},
 "a0596c6cb9b0":{"url":"https://www.youtube.com/watch?v=zUfa3MBnWws","here":"zUfa3MBnWws","label":"Watch the news of the launch","credit":"News 8, WTNH · 3 minutes","teaser":"https://i.ytimg.com/vi/zUfa3MBnWws/mqdefault.jpg","by":"News 8, WTNH"},
 "eea8fa7de4c7":{"url":"https://www.youtube.com/watch?v=5Vr0I2UAoRQ","here":"5Vr0I2UAoRQ","label":"Watch members present their ideas","credit":"Healthy Democracy · 26 minutes","teaser":"https://i.ytimg.com/vi/5Vr0I2UAoRQ/mq1.jpg","by":"Healthy Democracy","still":"https://i.ytimg.com/vi/5Vr0I2UAoRQ/mq1.jpg"},
 "3e29bb48737b":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-brussels-climate-start.html#play","label":"Watch how the assembly began","credit":"BX1 television · 3 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/mvHmauHWwo8/mqdefault.jpg","by":"BX1 television","film":"mvHmauHWwo8"},
 "e79ab1cb78d7":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-mostar-draw.html#play","label":"Watch the lottery being drawn","credit":"Gradimo Mostar · in Bosnian, with English captions","teaser":"https://i.ytimg.com/vi/xmmRCjFFR2w/mqdefault.jpg","by":"Gradimo Mostar","film":"xmmRCjFFR2w"},
 "39afb7415bea":{"url":"https://www.youtube.com/watch?v=Nq-mFFhAegc","here":"Nq-mFFhAegc","label":"Watch the road to water recycling","credit":"Newsroom · 10 minutes","teaser":"https://i.ytimg.com/vi/Nq-mFFhAegc/mqdefault.jpg","by":"Newsroom"},
 "7a55759b6c40":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-tolosa-well-being.html#play","label":"Watch members look back","credit":"Town of Tolosa · 10 minutes, in Basque and Spanish, with English captions","teaser":"https://i.ytimg.com/vi/GbE1iL870aQ/mqdefault.jpg","by":"Town of Tolosa","film":"GbE1iL870aQ"},
 "c776878c23bd":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-zviahel-parks.html#play","label":"Watch the first weekend","credit":"City of Zviahel · 5 minutes, in Ukrainian, with English captions","teaser":"https://i.ytimg.com/vi/0i5oNR2cDdI/mq3.jpg","by":"City of Zviahel","film":"0i5oNR2cDdI","still":"https://i.ytimg.com/vi/0i5oNR2cDdI/mq3.jpg"},
 "af58ae8001b6":{"url":"https://www.youtube.com/watch?v=1uRt1jSQmXY","here":"1uRt1jSQmXY","label":"Watch members interview each other","credit":"Healthy Democracy · 3 minutes","teaser":"https://i.ytimg.com/vi/1uRt1jSQmXY/mq2.jpg","by":"Healthy Democracy","still":"https://i.ytimg.com/vi/1uRt1jSQmXY/mq2.jpg"},
 "sfb-210":{"url":"https://www.youtube.com/watch?v=iCR_acSxefs","here":"iCR_acSxefs","label":"Watch panel members tell their story","credit":"City of Melbourne · 3 minutes, 2015","teaser":"https://i.ytimg.com/vi/iCR_acSxefs/mqdefault.jpg","by":"City of Melbourne"},
 "sfb-265":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-bonn-pools.html#play","label":"Watch why Bonn turned to its residents","credit":"WDR television · 3 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/X1lRsZ3-EmA/mq2.jpg","by":"WDR television","film":"X1lRsZ3-EmA","still":"https://i.ytimg.com/vi/X1lRsZ3-EmA/mq2.jpg"},
 "sfb-346":{"url":"https://www.youtube.com/watch?v=oA-r1XimRYY","here":"oA-r1XimRYY","label":"Watch why Mongolia tried this","credit":"Stanford CDDRL · 8 minutes","teaser":"https://i.ytimg.com/vi/oA-r1XimRYY/mq3.jpg","by":"Stanford CDDRL","still":"https://i.ytimg.com/vi/oA-r1XimRYY/mq3.jpg"},
 "sfb-737":{"url":"https://www.youtube.com/watch?v=R80PilHv85g","here":"R80PilHv85g","label":"Watch the story of the assembly","credit":"Bertelsmann Stiftung · Reinhard Mohn Prize film, 2011","teaser":"https://i.ytimg.com/vi/R80PilHv85g/mq2.jpg","by":"Bertelsmann Stiftung","still":"https://i.ytimg.com/vi/R80PilHv85g/mq2.jpg"},
 "sfb-909":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-lublin-clean-air.html#play","label":"Watch the panel at work","credit":"City of Lublin · 3 minutes, in Polish, with English captions","teaser":"https://i.ytimg.com/vi/UEid6Dh-FH8/mq1.jpg","by":"City of Lublin","film":"UEid6Dh-FH8","still":"https://i.ytimg.com/vi/UEid6Dh-FH8/mq1.jpg"},
 "sfb-1011":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-madrid-g1000.html#play","label":"Watch how the day went","credit":"Medialab Matadero · 4 minutes, in Spanish, with English captions","teaser":"https://i.ytimg.com/vi/gk7g5aCyyPM/mq1.jpg","by":"Medialab Matadero","film":"gk7g5aCyyPM","still":"https://i.ytimg.com/vi/gk7g5aCyyPM/mq1.jpg"},
 "sfb-1031":{"url":"https://www.youtube.com/watch?v=g4Oq7WCbfx8","here":"g4Oq7WCbfx8","label":"Watch the panel weigh the routes","credit":"City of Vancouver · 6 minutes","teaser":"https://i.ytimg.com/vi/g4Oq7WCbfx8/mq2.jpg","by":"City of Vancouver","still":"https://i.ytimg.com/vi/g4Oq7WCbfx8/mq2.jpg"},
 "sfb-1078":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-bochum-youth-jury.html#play","label":"Watch local TV ask how it went","credit":"Lokalzeit · 6 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/2aiYsNaHVbo/mq1.jpg","by":"Lokalzeit","film":"2aiYsNaHVbo","still":"https://i.ytimg.com/vi/2aiYsNaHVbo/mq1.jpg"},
 "sfb-1080":{"url":"https://www.youtube.com/watch?v=nEFjYoPAg9E","here":"nEFjYoPAg9E","label":"Watch the assembly’s last day","credit":"Greater Cambridge Partnership · Full recording, 2 hours 18 minutes","teaser":"https://i.ytimg.com/vi/nEFjYoPAg9E/mq2.jpg","by":"Greater Cambridge Partnership","still":"https://i.ytimg.com/vi/nEFjYoPAg9E/mq2.jpg"},
 "sfb-1156":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-altmuenster-council.html#play","label":"Watch residents at the council","credit":"Film by Imanuel Thallinger · in German, with English captions","teaser":"https://i.ytimg.com/vi/R-5DnbhEInU/mq1.jpg","by":"Film by Imanuel Thallinger","film":"R-5DnbhEInU","still":"https://i.ytimg.com/vi/R-5DnbhEInU/mq1.jpg"},
 "sfb-1166":{"url":"https://www.youtube.com/watch?v=7q9-xx0q_Uc","here":"7q9-xx0q_Uc","label":"Watch the forum open with Merkel","credit":"Bertelsmann Stiftung · 3 minutes, in German, no English subtitles","teaser":"https://i.ytimg.com/vi/7q9-xx0q_Uc/mqdefault.jpg","by":"Bertelsmann Stiftung"},
 "sfb-1210":{"url":"https://www.youtube.com/watch?v=snFAA6hiyKc","here":"snFAA6hiyKc","label":"Watch the council at work","credit":"Film by Markus Goetsch · 8 minutes, in German, English subtitles","teaser":"https://i.ytimg.com/vi/snFAA6hiyKc/mq2.jpg","by":"Film by Markus Goetsch","still":"https://i.ytimg.com/vi/snFAA6hiyKc/mq2.jpg"},
 "sfb-1292":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-germany-democracy.html#play","label":"Watch scenes from the assembly","credit":"Mehr Demokratie · 3 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/A2X-vexykMY/mq3.jpg","by":"Mehr Demokratie","film":"A2X-vexykMY","still":"https://i.ytimg.com/vi/A2X-vexykMY/mq3.jpg"},
 "sfb-1685":{"url":"https://www.youtube.com/watch?v=QohuU8LXtFQ","here":"QohuU8LXtFQ","label":"Watch local TV at the summit","credit":"AmersfoortGezien · 4 minutes, in Dutch, no English subtitles","teaser":"https://i.ytimg.com/vi/QohuU8LXtFQ/mq2.jpg","by":"AmersfoortGezien","still":"https://i.ytimg.com/vi/QohuU8LXtFQ/mq2.jpg"},
 "sfb-2176":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-buonconvento-biogas.html#play","label":"Watch the jury at work","credit":"Studio Foto Video · 8 minutes, in Italian, with English captions","teaser":"https://i.ytimg.com/vi/nDV6CAgaiLo/mq1.jpg","by":"Studio Foto Video","film":"nDV6CAgaiLo","still":"https://i.ytimg.com/vi/nDV6CAgaiLo/mq1.jpg"},
 "sfb-2181":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-marina-di-carrara.html#play","label":"Watch the workshops begin","credit":"TeleToscana Nord · 2 minutes, in Italian, with English captions","teaser":"https://i.ytimg.com/vi/XJHxq1VslHo/mq1.jpg","by":"TeleToscana Nord","film":"XJHxq1VslHo","still":"https://i.ytimg.com/vi/XJHxq1VslHo/mq1.jpg"},
 "sfb-2207":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-massarosa-budget.html#play","label":"Watch the first public meeting","credit":"Film by Marco Pomella · 15 minutes, in Italian, with English captions","teaser":"https://i.ytimg.com/vi/QW6fXA4xE40/mq2.jpg","by":"Film by Marco Pomella","film":"QW6fXA4xE40","still":"https://i.ytimg.com/vi/QW6fXA4xE40/mq2.jpg"},
 "sfb-2223":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-rosignano-budget.html#play","label":"Watch residents at the workshops","credit":"Futour · 18 minutes, in Italian, with English captions","teaser":"https://i.ytimg.com/vi/6BT0a4UUL6o/mq3.jpg","by":"Futour","film":"6BT0a4UUL6o","still":"https://i.ytimg.com/vi/6BT0a4UUL6o/mq3.jpg"},
 "new51-217b001db5a1":{"url":"https://www.youtube.com/watch?v=hKprwEM7p-c","here":"hKprwEM7p-c","label":"Watch local TV at the forum","credit":"WMUR · 1 minute","teaser":"https://i.ytimg.com/vi/hKprwEM7p-c/mq2.jpg","by":"WMUR","still":"https://i.ytimg.com/vi/hKprwEM7p-c/mq2.jpg"},
 "new51-10b50113b7b2":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-rivne-young-people.html#play","label":"Watch local TV at the last session","credit":"ITV, Rivne · 4 minutes, in Ukrainian, with English captions","teaser":"https://i.ytimg.com/vi/J4q80Yf5Tz8/mqdefault.jpg","by":"ITV, Rivne","film":"J4q80Yf5Tz8"},
 "new51-72d0da3863b8":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-bolzano-climate.html#play","label":"Watch how the assembly worked","credit":"Eurac Research · 6 minutes, in Italian and German, with English captions","teaser":"https://i.ytimg.com/vi/BFDckWaZl5M/mqdefault.jpg","by":"Eurac Research","film":"BFDckWaZl5M"},
 "new51-d0387552cbb7":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-rouen-next-crisis.html#play","label":"Watch the last weekend","credit":"City of Rouen · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/ogK9WKbdyNY/mqdefault.jpg","by":"City of Rouen","film":"ogK9WKbdyNY"},
 "new51-75060adb5adc":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-warsaw-energy.html#play","label":"Watch the panel in brief","credit":"City of Warsaw · 2 minutes, in Polish, with English captions","teaser":"https://i.ytimg.com/vi/gWRR98HM9uk/mq1.jpg","by":"City of Warsaw","film":"gWRR98HM9uk","still":"https://i.ytimg.com/vi/gWRR98HM9uk/mq1.jpg"},
 "new51-fc057f066b4a":{"url":"https://www.youtube.com/watch?v=AQzgtTsfJCw","here":"AQzgtTsfJCw","label":"Watch the vote to limit cars","credit":"IB3 television · 2 minutes, in Catalan, no English subtitles","teaser":"https://i.ytimg.com/vi/AQzgtTsfJCw/mq1.jpg","by":"IB3 television","still":"https://i.ytimg.com/vi/AQzgtTsfJCw/mq1.jpg"},
 "new51-4e2c6df2eecd":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-stuttgart-climate.html#play","label":"Watch what the assembly was for","credit":"City of Stuttgart · 2 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/Qm8C3QtOFuU/mq3.jpg","by":"City of Stuttgart","film":"Qm8C3QtOFuU","still":"https://i.ytimg.com/vi/Qm8C3QtOFuU/mq3.jpg"},
 "new51-06f6965355e6":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-east-paris-climate.html#play","label":"Watch members look back","credit":"Est Ensemble · 4 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/gEMDhYRuoLg/mqdefault.jpg","by":"Est Ensemble","film":"gEMDhYRuoLg"},
 "new51-34b92e557048":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-saarland-climate.html#play","label":"Watch members talk about the council","credit":"Saarland’s parliament · 3 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/eTfd2SvJ3GQ/mq1.jpg","by":"Saarland’s parliament","film":"eTfd2SvJ3GQ","still":"https://i.ytimg.com/vi/eTfd2SvJ3GQ/mq1.jpg"},
 "new51-8e1d7f583900":{"url":"https://www.youtube.com/watch?v=M-7w_kt_SWU","here":"M-7w_kt_SWU","label":"Watch what the assembly recommended","credit":"Government of Jersey · 3 minutes","teaser":"https://i.ytimg.com/vi/M-7w_kt_SWU/mq1.jpg","by":"Government of Jersey","still":"https://i.ytimg.com/vi/M-7w_kt_SWU/mq1.jpg"},
 "new51-0eca9b69cf46":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-lisbon-climate.html#play","label":"Watch the council at work","credit":"City of Lisbon · 2 minutes, in Portuguese, with English captions","teaser":"https://i.ytimg.com/vi/sh2Zt4o2b4o/mqdefault.jpg","by":"City of Lisbon","film":"sh2Zt4o2b4o"},
 "new51-be24b9851f08":{"url":"https://www.youtube.com/watch?v=xt1JY7fz1TU","here":"xt1JY7fz1TU","label":"Watch inside the assembly","credit":"DemNet Hungary · in Hungarian, with English subtitles","teaser":"https://i.ytimg.com/vi/xt1JY7fz1TU/mq2.jpg","by":"DemNet Hungary","still":"https://i.ytimg.com/vi/xt1JY7fz1TU/mq2.jpg"},
 "new51-4a74b8b0ae95":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-zwolle-first-day.html#play","label":"Watch the first day","credit":"City of Zwolle · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/ezaeOLtBZVs/mqdefault.jpg","by":"City of Zwolle","film":"ezaeOLtBZVs"},
 "new51-d2460dcfea6f":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-milan-climate.html#play","label":"Watch how the assembly works","credit":"City of Milan · 2 minutes, in Italian, with English captions","teaser":"https://i.ytimg.com/vi/EOX1mhmtZi4/mqdefault.jpg","by":"City of Milan","film":"EOX1mhmtZi4"},
 "new51-f8592774f396":{"url":"https://www.youtube.com/watch?v=FgG7urHf43c","here":"FgG7urHf43c","label":"Watch the assembly at work","credit":"Tallinn, European Green Capital · English subtitles, 2023","teaser":"https://i.ytimg.com/vi/FgG7urHf43c/mq2.jpg","by":"Tallinn, European Green Capital","still":"https://i.ytimg.com/vi/FgG7urHf43c/mq2.jpg"},
 "new51-1852a118b7af":{"url":"https://www.youtube.com/watch?v=f9OVlc9YXp8","here":"f9OVlc9YXp8","label":"Watch the thank-you to members","credit":"Demsoc · 1 minute","teaser":"https://i.ytimg.com/vi/f9OVlc9YXp8/mq1.jpg","by":"Demsoc","still":"https://i.ytimg.com/vi/f9OVlc9YXp8/mq1.jpg"},
 "new51-19eca02d57ec":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-lyon-low-emission-zone.html#play","label":"Watch the panel at work","credit":"Greater Lyon · 3 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/OcrMVy68nRU/mq1.jpg","by":"Greater Lyon","film":"OcrMVy68nRU","still":"https://i.ytimg.com/vi/OcrMVy68nRU/mq1.jpg"},
 "new51-e292eef277a3":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-germany-climate.html#play","label":"Watch a look back","credit":"Bürgerrat Klima · 2 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/1xHT73fxNOA/mq2.jpg","by":"Bürgerrat Klima","film":"1xHT73fxNOA","still":"https://i.ytimg.com/vi/1xHT73fxNOA/mq2.jpg"},
 "new51-a7447e0093c8":{"url":"https://www.youtube.com/watch?v=70VzRqDobXE","here":"70VzRqDobXE","label":"Watch Tartu’s first climate assembly","credit":"City of Tartu · 4 minutes, in Estonian, no English subtitles","teaser":"https://i.ytimg.com/vi/70VzRqDobXE/mq3.jpg","by":"City of Tartu","still":"https://i.ytimg.com/vi/70VzRqDobXE/mq3.jpg"},
 "new51-ffeffa2c51e8":{"url":"https://www.youtube.com/watch?v=vTWYyQC0juY","here":"vTWYyQC0juY","label":"Watch an organizer explain how it worked","credit":"XR Citizens Assembly Working Group · 11 minutes","teaser":"https://i.ytimg.com/vi/vTWYyQC0juY/mq2.jpg","by":"XR Citizens Assembly Working Group","still":"https://i.ytimg.com/vi/vTWYyQC0juY/mq2.jpg"},
 "new51-294d832d459f":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-poznan-climate-coal.html#play","label":"Watch the city introduce the panel","credit":"City of Poznań · 3 minutes, in Polish, with English captions","teaser":"https://i.ytimg.com/vi/E3lHoqyJpIQ/mqdefault.jpg","by":"City of Poznań","film":"E3lHoqyJpIQ"},
 "new51-b4f8734c4abd":{"url":"https://www.youtube.com/watch?v=l3KivHNzNmI","here":"l3KivHNzNmI","label":"Watch young members say why they joined","credit":"Estonian Fund for Nature · 1 minute, in Russian and Estonian, no English subtitles","teaser":"https://i.ytimg.com/vi/l3KivHNzNmI/mq3.jpg","by":"Estonian Fund for Nature","still":"https://i.ytimg.com/vi/l3KivHNzNmI/mq3.jpg"},
 "new51-19979c738d25":{"url":"https://www.youtube.com/watch?v=ylhxSW8b_dw","here":"ylhxSW8b_dw","label":"Watch the assembly, start to finish","credit":"Arantzazulab · 12 minutes, in Basque, no English subtitles","teaser":"https://i.ytimg.com/vi/ylhxSW8b_dw/mqdefault.jpg","by":"Arantzazulab"},
 "new51-a72ef2bf1c36":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-clermont-ferrand.html#play","label":"Watch what the members came up with","credit":"City of Clermont-Ferrand · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/zM4qlPIQvg8/mq3.jpg","by":"City of Clermont-Ferrand","film":"zM4qlPIQvg8","still":"https://i.ytimg.com/vi/zM4qlPIQvg8/mq3.jpg"},
 "new51-cfa2d24be572":{"url":"https://www.youtube.com/watch?v=MNO_uz2pVPw","here":"MNO_uz2pVPw","label":"Watch members look back","credit":"DemNet Hungary · in Hungarian, with English subtitles","teaser":"https://i.ytimg.com/vi/MNO_uz2pVPw/mq2.jpg","by":"DemNet Hungary","still":"https://i.ytimg.com/vi/MNO_uz2pVPw/mq2.jpg"},
 "md-a29e3a4d0ae4":{"url":"https://www.youtube.com/watch?v=JyNGACjlbQ0","here":"JyNGACjlbQ0","label":"Watch members speak at the UN summit","credit":"Global Assembly · Full recording, 2 hours, 2021","teaser":"https://i.ytimg.com/vi/JyNGACjlbQ0/mq1.jpg","by":"Global Assembly","still":"https://i.ytimg.com/vi/JyNGACjlbQ0/mq1.jpg"},
 "md-5c812a4f4aba":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-belgium-digital-bank.html#play","label":"Watch members look back","credit":"G1000 · 2 minutes, in Dutch and French, with English captions","teaser":"https://i.ytimg.com/vi/QNo2dMbUkUQ/mqdefault.jpg","by":"G1000","film":"QNo2dMbUkUQ"},
 "md-b7da7b556302":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-france-children-days.html#play","label":"Watch what they proposed","credit":"CESE · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/ng6fDSQN_Zc/mq3.jpg","by":"CESE","film":"ng6fDSQN_Zc","still":"https://i.ytimg.com/vi/ng6fDSQN_Zc/mq3.jpg"},
 "md-23eef9e6dbe6":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-france-end-of-life.html#play","label":"Watch Ludivine, a member, look back","credit":"CESE · 3 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/Fz4r-6DxDmo/mq3.jpg","by":"CESE","film":"Fz4r-6DxDmo","still":"https://i.ytimg.com/vi/Fz4r-6DxDmo/mq3.jpg"},
 "md-7271f835a565":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-france-next-generations.html#play","label":"Watch the first weekend","credit":"CESE · 7 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/1cMWARtKgkc/mqdefault.jpg","by":"CESE","film":"1cMWARtKgkc"},
 "md-cd27a901cf57":{"url":"https://www.youtube.com/watch?v=txOe9utFwvM","here":"txOe9utFwvM","label":"Watch the day of the big votes","credit":"Citizens’ Assembly · Full recording, October 21, 2023","teaser":"https://i.ytimg.com/vi/txOe9utFwvM/mq3.jpg","by":"Citizens’ Assembly","still":"https://i.ytimg.com/vi/txOe9utFwvM/mq3.jpg"},
 "md-03df7fbcbf23":{"url":"https://www.youtube.com/watch?v=wLJidSMhY7U","here":"wLJidSMhY7U","label":"Watch what the assembly found","credit":"RTÉ News · 2 minutes","teaser":"https://i.ytimg.com/vi/wLJidSMhY7U/mq3.jpg","by":"RTÉ News","still":"https://i.ytimg.com/vi/wLJidSMhY7U/mq3.jpg"},
 "md-ba79eb9c7aaa":{"url":"https://www.youtube.com/watch?v=O_FLG19c1s4","here":"O_FLG19c1s4","label":"Watch members on what it was like","credit":"Citizens’ Assembly · 6 minutes, 2021","teaser":"https://i.ytimg.com/vi/O_FLG19c1s4/mq3.jpg","by":"Citizens’ Assembly","still":"https://i.ytimg.com/vi/O_FLG19c1s4/mq3.jpg"},
 "md-3097b37b1cb0":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-switzerland-health.html#play","label":"Watch the final weekend","credit":"Bevölkerungsrat · 6 minutes, in German, French and Italian, with English captions","teaser":"https://i.ytimg.com/vi/SZ8TBrZC37E/mqdefault.jpg","by":"Bevölkerungsrat","film":"SZ8TBrZC37E"},
 "md-d6b50487ffc4":{"url":"https://www.youtube.com/watch?v=AlzeVhSOuJE","here":"AlzeVhSOuJE","label":"Watch how the jury worked","credit":"Yarra Valley Water · 11 minutes","teaser":"https://i.ytimg.com/vi/AlzeVhSOuJE/mqdefault.jpg","by":"Yarra Valley Water"},
 "md-a626a5e3513b":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-east-belgium-inclusion.html#play","label":"Watch members after the second meeting","credit":"Bürgerdialog Ostbelgien · 5 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/EvMFl6A-Fro/mq3.jpg","by":"Bürgerdialog Ostbelgien","film":"EvMFl6A-Fro","still":"https://i.ytimg.com/vi/EvMFl6A-Fro/mq3.jpg"},
 "md-f888c3a8f94f":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-mechelen-river.html#play","label":"Watch the panel at work","credit":"City of Mechelen · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/KhFDjsp3pBw/mqdefault.jpg","by":"City of Mechelen","film":"KhFDjsp3pBw"},
 "md-a509dc219626":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-grenoble-climate.html#play","label":"Watch the last episode","credit":"Grenoble-Alpes Métropole · 6 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/uo7bawsV02Q/mqdefault.jpg","by":"Grenoble-Alpes Métropole","film":"uo7bawsV02Q"},
 "md-a960850fe188":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-carpentras-convention.html#play","label":"Watch the city explain the convention","credit":"Carpentras TV · 1 minute, in French, with English captions","teaser":"https://i.ytimg.com/vi/mMWJmb0bXTs/mq1.jpg","by":"Carpentras TV","film":"mMWJmb0bXTs","still":"https://i.ytimg.com/vi/mMWJmb0bXTs/mq1.jpg"},
 "md-d4e2f00241e3":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-nantes-one-year-later.html#play","label":"Watch the promises, one year later","credit":"City of Nantes · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/LIdVTzV7oAs/mqdefault.jpg","by":"City of Nantes","film":"LIdVTzV7oAs"},
 "md-6bdac6d0d8e1":{"url":"https://www.youtube.com/watch?v=VKcJ67VR1Zs","here":"VKcJ67VR1Zs","label":"Watch the panel at work","credit":"Dudley People’s Panel · 3 minutes","teaser":"https://i.ytimg.com/vi/VKcJ67VR1Zs/mq3.jpg","by":"Dudley People’s Panel","still":"https://i.ytimg.com/vi/VKcJ67VR1Zs/mq3.jpg"},
 "md-793cfaf76753":{"url":"https://www.youtube.com/watch?v=dajaYdEF_rM","here":"dajaYdEF_rM","label":"Watch the mayor explain the assembly","credit":"South Yorkshire Combined Authority · 2 minutes","teaser":"https://i.ytimg.com/vi/dajaYdEF_rM/mqdefault.jpg","by":"South Yorkshire Combined Authority"},
 "md-c7c72fceab0d":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-amersfoort-waste.html#play","label":"Watch the city explain the idea","credit":"City of Amersfoort · 3 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/F5xyYhwzAA0/mqdefault.jpg","by":"City of Amersfoort","film":"F5xyYhwzAA0"},
 "md-64d7548663b7":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-dronten-2050.html#play","label":"Watch a look back at the assembly","credit":"Municipality of Dronten · 2 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/m6oj852SULk/mqdefault.jpg","by":"Municipality of Dronten","film":"m6oj852SULk"},
 "md-ae64e8d65c75":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-den-bosch-growing-old.html#play","label":"Watch members on taking part","credit":"City of ’s-Hertogenbosch · 3 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/t1y0ga5f5uc/mqdefault.jpg","by":"City of ’s-Hertogenbosch","film":"t1y0ga5f5uc"},
 "md-fd3b275bc1ce":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-zutphen-co2.html#play","label":"Watch the assembly wrap up","credit":"Municipality of Zutphen · in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/joMBm_Oi3uE/mq3.jpg","by":"Municipality of Zutphen","film":"joMBm_Oi3uE","still":"https://i.ytimg.com/vi/joMBm_Oi3uE/mq3.jpg"},
 "md-bc2ad01167d7":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-krakow-transport.html#play","label":"Watch members hand over their proposals","credit":"City of Kraków · 2 minutes, in Polish, with English captions","teaser":"https://i.ytimg.com/vi/MO0dWjZlvfs/mqdefault.jpg","by":"City of Kraków","film":"MO0dWjZlvfs"},
 "md-2e2c3593c35c":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-valencia-mental-health.html#play","label":"Watch members look back","credit":"Valencia regional government · 3 minutes, in Spanish, with English captions","teaser":"https://i.ytimg.com/vi/hCzgl4TYIs8/mq3.jpg","by":"Valencia regional government","film":"hCzgl4TYIs8","still":"https://i.ytimg.com/vi/hCzgl4TYIs8/mq3.jpg"},
 "md-d20ba940bf26":{"url":"https://www.youtube.com/watch?v=2JyfoeLYL_c","here":"2JyfoeLYL_c","label":"Watch the assembly at work","credit":"City of Slavutych · 5 minutes, in Ukrainian, with English subtitles","teaser":"https://i.ytimg.com/vi/2JyfoeLYL_c/mq1.jpg","by":"City of Slavutych","still":"https://i.ytimg.com/vi/2JyfoeLYL_c/mq1.jpg"},
 "audit75-wales-socialcare2020":{"url":"https://www.youtube.com/watch?v=29dl1Z6RSjs","here":"29dl1Z6RSjs","label":"Watch what people said about their care","credit":"Measuring the Mountain · 5 minutes","teaser":"https://i.ytimg.com/vi/29dl1Z6RSjs/mq2.jpg","by":"Measuring the Mountain","still":"https://i.ytimg.com/vi/29dl1Z6RSjs/mq2.jpg"},
 "redistricting-san-diego-county-2020":{"url":"https://www.youtube.com/watch?v=QoVU4cFcEb4","here":"QoVU4cFcEb4","label":"Watch the late-night debate over the map","credit":"CBS 8 · 2 minutes","teaser":"https://i.ytimg.com/vi/QoVU4cFcEb4/mqdefault.jpg","by":"CBS 8"},
 "redistricting-santa-barbara-county-2020":{"url":"https://www.youtube.com/watch?v=EORq22BaHPY","here":"EORq22BaHPY","label":"Watch the news from a public meeting","credit":"News Channel 3-12 · 2 minutes","teaser":"https://i.ytimg.com/vi/EORq22BaHPY/mq2.jpg","by":"News Channel 3-12","still":"https://i.ytimg.com/vi/EORq22BaHPY/mq2.jpg"},
 "jp-backfill-suginami-tokyo-2024":{"url":"https://www.youtube.com/watch?v=eKGRcYoXwIM","label":"Watch the first meeting","credit":"Suginami ward’s TV show · 7 minutes, in Japanese; YouTube offers an automatic English voice","teaser":"https://i.ytimg.com/vi/eKGRcYoXwIM/mq2.jpg","by":"Suginami ward’s TV show","still":"https://i.ytimg.com/vi/eKGRcYoXwIM/mq2.jpg"},
 "jp-backfill-tsukuba-2023":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-tsukuba-climate.html#play","label":"Watch what the assembly asked for","credit":"National Institute for Environmental Studies · 14 minutes, in Japanese, with English captions","teaser":"https://i.ytimg.com/vi/yYPhfYILaIc/mq1.jpg","by":"National Institute for Environmental Studies","film":"yYPhfYILaIc","still":"https://i.ytimg.com/vi/yYPhfYILaIc/mq1.jpg"},
 "jp-backfill-matsumoto-2024":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-matsumoto-climate.html#play","label":"Watch the last meeting","credit":"City of Matsumoto · 3 minutes, in Japanese, with English captions","teaser":"https://i.ytimg.com/vi/QjnzqR7Nn04/mqdefault.jpg","by":"City of Matsumoto","film":"QjnzqR7Nn04"},
 "central-oregon-ai-2026":{"url":"https://www.youtube.com/watch?v=_2cMVVj0xXo","here":"_2cMVVj0xXo","label":"Watch the lottery pick the members","credit":"Central Oregon Civic Action Project · 9 minutes","teaser":"https://i.ytimg.com/vi/_2cMVVj0xXo/mqdefault.jpg","by":"Central Oregon Civic Action Project"},
 "zviahel-cycling-2026":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-zviahel-cycling.html#play","label":"Watch the first weekend","credit":"City of Zviahel · 4 minutes, in Ukrainian, with English captions","teaser":"https://i.ytimg.com/vi/8xhXPE-W4qs/mq2.jpg","by":"City of Zviahel","film":"8xhXPE-W4qs","still":"https://i.ytimg.com/vi/8xhXPE-W4qs/mq2.jpg"},
 "pp-14371":{"url":"https://www.youtube.com/watch?v=PBt-FSi6KkA","here":"PBt-FSi6KkA","label":"Watch members talk about the assembly","credit":"Citizens’ Assembly on Trade and Climate","teaser":"https://i.ytimg.com/vi/PBt-FSi6KkA/mq2.jpg","by":"Citizens’ Assembly on Trade and Climate","still":"https://i.ytimg.com/vi/PBt-FSi6KkA/mq2.jpg"},
 "drenthe-transport-2026":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-drenthe-transport.html#play","label":"Watch a look back at the assembly","credit":"Drenthe Provincial Council · 9 minutes, in Dutch, with English captions","teaser":"https://i.ytimg.com/vi/rhC3eBMpJIk/mq3.jpg","by":"Drenthe Provincial Council","film":"rhC3eBMpJIk","still":"https://i.ytimg.com/vi/rhC3eBMpJIk/mq3.jpg"},
 "austria-climate-assembly-2022":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-austria-climate.html#play","label":"Watch their first weekend together","credit":"Der Klimarat · 4 minutes, in German, with English captions","teaser":"https://i.ytimg.com/vi/NItHW3WCSs0/mqdefault.jpg","by":"Der Klimarat","film":"NItHW3WCSs0"},
 "paris-school-day-convention-2026":{"url":"https://democracywithoutpoliticians.org/map/spotlights/watch-paris-parents.html#play","label":"Watch a mother of two on taking part","credit":"City of Paris · 2 minutes, in French, with English captions","teaser":"https://i.ytimg.com/vi/XPXjzL9COQU/mqdefault.jpg","by":"City of Paris","film":"XPXjzL9COQU"},
 "new51-1af8d903025b":{"url":"https://www.youtube.com/watch?v=Ut7szvBv0S4","here":"Ut7szvBv0S4","label":"Watch the assembly at work","credit":"Yuva · 3 minutes, in Turkish with English subtitles","teaser":"https://i.ytimg.com/vi/Ut7szvBv0S4/mqdefault.jpg","by":"Yuva"},
 "new51-6c06e5159898":{"url":"https://www.youtube.com/watch?v=lG78FhvIb-4","here":"lG78FhvIb-4","label":"Watch the assembly at work","credit":"Toa Leadership · 5 minutes","teaser":"https://i.ytimg.com/vi/lG78FhvIb-4/mq3.jpg","by":"Toa Leadership","still":"https://i.ytimg.com/vi/lG78FhvIb-4/mq3.jpg"},
 "new51-c96aff8aa355":{"url":"https://www.youtube.com/watch?v=UmqZiMQW7Us","here":"UmqZiMQW7Us","label":"Watch members explain the panel","credit":"City of Uster · 2 minutes, in German, no English subtitles","teaser":"https://i.ytimg.com/vi/UmqZiMQW7Us/mq2.jpg","by":"City of Uster","still":"https://i.ytimg.com/vi/UmqZiMQW7Us/mq2.jpg"},
 "md-090f9c3a144b":{"url":"https://www.youtube.com/watch?v=txCg9inyooM","here":"txCg9inyooM","label":"Watch what the 150 people chose","credit":"European Commission · 4 minutes","teaser":"https://i.ytimg.com/vi/txCg9inyooM/mqdefault.jpg","by":"European Commission"},
 "md-084dd93d671d":{"url":"https://www.youtube.com/watch?v=UGKkHhsOGko","here":"UGKkHhsOGko","label":"Watch members at the report’s launch","credit":"Austrian Foreign Ministry · 53 minutes, in German, no English subtitles","teaser":"https://i.ytimg.com/vi/UGKkHhsOGko/mq2.jpg","by":"Austrian Foreign Ministry","still":"https://i.ytimg.com/vi/UGKkHhsOGko/mq2.jpg"},
 "md-0e4c6364ba59":{"url":"https://www.youtube.com/watch?v=1ABjiyAqB0s","here":"1ABjiyAqB0s","label":"Watch inside the assembly","credit":"City of Raleigh · 2 minutes","teaser":"https://i.ytimg.com/vi/1ABjiyAqB0s/mqdefault.jpg","by":"City of Raleigh"},
 "los-lagos-climate-assembly-2023":{"url":"https://www.youtube.com/watch?v=HYIjctqcn1A","here":"HYIjctqcn1A","label":"Watch members talk about the assembly","credit":"FIMA · 13 minutes, in Spanish, no English subtitles","teaser":"https://i.ytimg.com/vi/HYIjctqcn1A/mq3.jpg","by":"FIMA","still":"https://i.ytimg.com/vi/HYIjctqcn1A/mq3.jpg"},
 "11a477d6de21":{"url":"https://www.youtube.com/watch?v=GvDrNQQiNto","here":"GvDrNQQiNto","label":"Watch local TV on what residents proposed","credit":"TV Lux · 30 minutes, in French, no English subtitles","teaser":"https://i.ytimg.com/vi/GvDrNQQiNto/mq1.jpg","by":"TV Lux","still":"https://i.ytimg.com/vi/GvDrNQQiNto/mq1.jpg"},
 "160577210193":{"url":"https://www.youtube.com/watch?v=78jbtQHQkcA","here":"78jbtQHQkcA","label":"Watch the first meeting","credit":"G1000 · 3 minutes, in Dutch, no English subtitles","teaser":"https://i.ytimg.com/vi/78jbtQHQkcA/mq1.jpg","by":"G1000","still":"https://i.ytimg.com/vi/78jbtQHQkcA/mq1.jpg"},
 "5709fac5b9c0":{"url":"https://www.youtube.com/watch?v=Gg49J6UpJAc","here":"Gg49J6UpJAc","label":"Watch the last day’s recording","credit":"Healthy Democracy · 8 hours 55 minutes","teaser":"https://i.ytimg.com/vi/Gg49J6UpJAc/mqdefault.jpg","by":"Healthy Democracy"},
 "uk-ai-citizens-assembly-2026":{"url":"https://www.youtube.com/watch?v=vWoNb_2q9eg","here":"vWoNb_2q9eg","label":"Watch members report back","credit":"Assemble · 9 minutes","teaser":"https://i.ytimg.com/vi/vWoNb_2q9eg/mq3.jpg","by":"Assemble","still":"https://i.ytimg.com/vi/vWoNb_2q9eg/mq3.jpg"},
 "md-baf1ab820074":{"url":"https://vimeo.com/1234182140","still":"https://i.vimeocdn.com/video/2210071956-d014e9424ab55e103c75c7675f75d432baf1393805d8b6d8e3efc1fde2213f43-d_640x360?region=us","label":"Watch members tell it in their own words","credit":"City of Boulder · 6 minutes","teaser":"https://i.vimeocdn.com/video/2210071956-d014e9424ab55e103c75c7675f75d432baf1393805d8b6d8e3efc1fde2213f43-d_640x360?region=us","by":"City of Boulder"},
 "md-d863b627d8a7":{"url":"https://vimeo.com/657481792","still":"https://i.vimeocdn.com/video/1327343126-3bd6428fe209893a175bd6f69f3d0ed8fc64ec5647ec99ebd7ed03fe1f1e4fe6-d_640x360?region=us","label":"Watch the film about the residents and their ideas","credit":"Frans Bromet · 33 minutes, in Dutch, no English subtitles","teaser":"https://i.vimeocdn.com/video/1327343126-3bd6428fe209893a175bd6f69f3d0ed8fc64ec5647ec99ebd7ed03fe1f1e4fe6-d_640x360?region=us","by":"Frans Bromet"},
 "md-1d6b5610be50":{"url":"https://vimeo.com/1022020113","still":"https://i.vimeocdn.com/video/2003595004-667040dc85cf8b48950c1df9797b6d4c79cd6771cc910796fe2fe6751c2f2724-d_640x360?region=us","label":"Watch three members on taking part","credit":"City of Haarlem · 2 minutes, in Dutch, no English subtitles","teaser":"https://i.vimeocdn.com/video/2003595004-667040dc85cf8b48950c1df9797b6d4c79cd6771cc910796fe2fe6751c2f2724-d_640x360?region=us","by":"City of Haarlem"}
});
const austriaSpotlight={label:'Country spotlight · Austria',headline:'A world leader in democratic lotteries',page:'/map/spotlights/austria-democratic-lotteries.html'};
const caseSpotlights=Object.freeze({
 'sfb-1235':austriaSpotlight,
 'new51-bf8f4a10017f':{headline:'Smitty thought it was spam',page:'/map/spotlights/akron-smitty-housing.html'},
 "md-1edb17203404":{headline:"“Do you have somewhere to sleep tonight?”",page:'/map/spotlights/paris-night-count.html'},
 "dip-quintanilla-school-2014":{headline:"A pot of beans and a student government",page:'/map/spotlights/bolivia-night-school-beans.html'},
 "c5882d531224":{headline:"The town that picked sewers first",page:'/map/spotlights/zeguo-sewers-first.html'},
 "sfb-1545":{headline:"350 people and a $100 billion question",page:'/map/spotlights/south-australia-nuclear-waste.html'},
 "sfb-38":{headline:'“Sheep don’t eat concrete”',page:'/map/spotlights/weinheim-sheep-concrete.html'},
 "sfb-310":{headline:'“Go get smart on wind”',page:'/map/spotlights/texas-get-smart-on-wind.html'},
 "712d0711bfe6":{headline:'A broke city, 28 strangers, and Ozzy Osbourne',page:'/map/spotlights/birmingham-museums-ozzy.html'},
 "sfb-338":{headline:'Two days to talk about one Korea',page:'/map/spotlights/two-days-one-korea.html'},
 "new51-096abb39e6f6":{headline:'The elk hunter and the vegan acupuncturist',page:'/map/spotlights/elk-hunter-and-acupuncturist.html'},
 "redistricting-michigan-2020":{headline:'Thirteen citizens, bad legal advice, and a second try',page:'/map/spotlights/michigan-second-try.html'},
 "new51-a688025e7b2d":{headline:'Thirty strangers, a bingo cage, and the rules of their city',page:'/map/spotlights/lexington-bingo-cage.html'},
 "md-9d0ee6b334c7":{headline:'The people who followed the money',page:'/map/spotlights/salima-follow-the-money.html'},
 "16d5e5832e45":{headline:'The fairgrounds, the speedway, and the world’s ugliest dogs',page:'/map/spotlights/petaluma-fairgrounds.html'},
 "74de4bd896fb":{headline:'Taiwan texted 200,000 people about deepfake scams',page:'/map/spotlights/taiwan-deepfake-scams.html'}
});
const greeceSpotlight={label:'Country spotlight · Greece',headline:'When Greece gave residents a seat by lottery',page:'/map/spotlights/greece-municipal-lotteries.html'};
const olderSpotlights=Object.freeze({
 'austria-climate-assembly-2022':austriaSpotlight,
 'edeb422fca92':austriaSpotlight,
 'sfb-1210':austriaSpotlight,
 'daebdecf245e':austriaSpotlight,
 'md-ca442eec5f82':austriaSpotlight,
 'sfb-737':{headline:'Most voters said yes. Why didn’t it pass?',page:'/map/spotlights/british-columbia-electoral-reform.html'},
 'ac5239682388':{headline:'First, what to build. Then, how to govern.',page:'/map/spotlights/mongolia-constitutional-poll-spotlight.html'},
 '74183d655524':{headline:'Los Angeles asked residents how to remake City Hall',page:'/map/spotlights/los-angeles-charter-assembly.html'},
 'sfb-337':{headline:'California asked 412 voters to rethink the rules',page:'/map/spotlights/whats-next-california-spotlight.html'},
 'md-3bf28954325d':{headline:'A town built on blue jeans wanted cleaner air',page:'/map/spotlights/toritama-clean-air.html'},
 'sfb-210':{headline:'Melbourne asked 43 people to make the hard choices',page:'/map/spotlights/melbourne-peoples-panel-spotlight.html'},
 'gr-zitsa-consultation-committee-2011':greeceSpotlight,
 'gr-naousa-consultation-committee-2013':greeceSpotlight,
 'gr-west-achaea-consultation-committee-2019':greeceSpotlight
});
// A picture set after the first paragraph of Full story. One line per card; the credit must stay with the picture.
// Optional: creditUrl makes the credit a link; label is a name laid over the picture, x and y in percent.
// Clicking the picture opens it large over the page. file, with the credit in it, is what a new tab shows.
const storyPictures=Object.freeze({
 "md-6094dc941558":{src:'/map/assets/story-pictures/besancon-les-vaites-3.jpg',file:'/map/assets/story-pictures/besancon-les-vaites-3-with-credit.jpg',label:{text:'Les Vaîtes',x:63,y:62},width:1005,height:580,alt:'Aerial view of gardens, meadows and greenhouses between apartment blocks and a wooded hill, with a dashed line around the Vaîtes.',caption:'The Vaîtes from the air in October 2025. The dashed line is a rough guide to the building area.',credit:'Image: Google Earth. Imagery: Google.',creditUrl:'https://www.google.com/maps/@47.25567,6.0556261,773a,35y,270.77h,41.34t/data=!3m1!1e3'}
});
// The name and the credit lie over the picture as real text, so they don't grow with it. Credit size: as Google Maps shows its own.
function storyPictureLayers(item,picture,labelSize){
 const box=document.createElement('div');box.style.cssText='position:relative;overflow:hidden;border-radius:4px';box.append(picture);
 if(item.label){
  const name=document.createElement('span');name.textContent=item.label.text;name.setAttribute('aria-hidden','true');
  name.style.cssText=`position:absolute;left:${item.label.x}%;top:${item.label.y}%;transform:translate(-50%,-50%);pointer-events:none;white-space:nowrap;color:#fff;font:700 ${labelSize}/1.1 system-ui,sans-serif;text-shadow:0 0 2px #0f1419,0 0 3px #0f1419,0 0 4px #0f1419,0 0 6px #0f1419`;
  box.append(name);
 }
 const credit=document.createElement(item.creditUrl?'a':'span');credit.className='story-picture-credit';credit.textContent=item.credit;
 credit.style.cssText='position:absolute;right:0;bottom:0;max-width:100%;margin:0;padding:3px 6px;background:rgba(15,20,25,.82);color:#fff;font:400 10px/1.4 Roboto,Arial,sans-serif;text-decoration:none';
 if(item.creditUrl){
  credit.href=item.creditUrl;credit.target='_blank';credit.rel='noopener noreferrer';
  credit.style.textDecoration='underline';credit.style.textDecorationThickness='1px';credit.style.textUnderlineOffset='2px';credit.style.outlineOffset='-3px';
 }
 box.append(credit);return box;
}
function openStoryPicture(item,opener,byKeys){
 const make=(tag,css,text)=>{const node=document.createElement(tag);node.style.cssText=css;if(text)node.textContent=text;return node;};
 const dialog=make('dialog',`box-sizing:border-box;margin:auto;padding:.75rem;border:0;border-radius:.6rem;background:#192925;color:#fff;outline:0;max-width:none;max-height:calc(100vh - 1rem);overflow:auto;width:min(calc(100vw - 1rem),1180px,max(300px,calc((100vh - 13rem)*${item.width/item.height})))`);
 const style=document.createElement('style');style.textContent='.dwp-story-picture-large::backdrop{background:rgba(10,18,16,.78)}.dwp-story-picture-large :is(button,a):focus{outline:none}.dwp-story-picture-large.uses-keys :is(button,a):focus{outline:3px solid #ffd84d;outline-offset:3px}';
 dialog.className='dwp-story-picture-large';dialog.tabIndex=-1;dialog.setAttribute('aria-label',item.caption);
 const bar=make('div','display:flex;justify-content:flex-end;margin:0 0 .5rem');
 const close=make('button','font:700 1rem/1 system-ui,sans-serif;padding:.7rem 1rem;min-height:44px;border:2px solid #fff;border-radius:.4rem;background:#fff;color:#192925;cursor:pointer','✕ Close');close.type='button';
 const full=make('img','display:block;width:100%;height:auto;border-radius:4px');full.alt=item.alt;full.width=item.width;full.height=item.height;full.src=item.src;
 const words=make('div','margin:.6rem 0 0;font:1rem/1.4 system-ui,sans-serif',item.caption);
 bar.append(close);dialog.append(style,bar,storyPictureLayers(item,full,'clamp(15px,2vw,22px)'),words);document.body.append(dialog);
 // The Back button closes the picture and stays on the map. Inside another site's frame, history belongs to that site.
 const page=document.documentElement,oldOverflow=page.style.overflow,ownHistory=window.parent===window;
 const goneBack=()=>{if(dialog.open)dialog.close();};
 if(ownHistory){window.history.pushState({...window.history.state,dwpStoryPicture:true},'');window.addEventListener('popstate',goneBack);}
 close.addEventListener('click',()=>dialog.close());
 // The outline is for people moving with the Tab key, not for the mouse.
 dialog.addEventListener('keydown',event=>{event.stopPropagation();if(event.key==='Tab')dialog.classList.add('uses-keys');});
 dialog.addEventListener('pointerdown',()=>dialog.classList.remove('uses-keys'));
 dialog.addEventListener('click',event=>{
  event.stopPropagation();if(event.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
 });
 dialog.addEventListener('close',()=>{
  window.removeEventListener('popstate',goneBack);page.style.overflow=oldOverflow;dialog.remove();
  if(ownHistory&&window.history.state?.dwpStoryPicture)window.history.back();
  opener.focus({preventScroll:true,focusVisible:dialog.classList.contains('uses-keys')});
 },{once:true});
 page.style.overflow='hidden';dialog.classList.toggle('uses-keys',!!byKeys);dialog.showModal();(byKeys?close:dialog).focus();
}
function placeStoryPicture(story,id){
 const item=Object.hasOwn(storyPictures,id)&&storyPictures[id];
 if(!showPhotos||!item)return;
 const figure=document.createElement('figure'),link=document.createElement('a'),img=document.createElement('img'),caption=document.createElement('figcaption');
 figure.className='story-picture';figure.style.cssText='margin:.9rem 1rem 1rem;cursor:text';
 link.href=item.file||item.src;link.target='_blank';link.rel='noopener';link.title='Open the picture larger';link.style.cssText='display:block;margin:0;cursor:zoom-in';link.setAttribute('aria-haspopup','dialog');
 link.addEventListener('click',event=>{
  if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!window.HTMLDialogElement)return;
  event.preventDefault();openStoryPicture(item,link,event.detail===0);
 });
 img.alt=item.alt;img.width=item.width;img.height=item.height;img.loading='lazy';img.decoding='async';
 img.style.cssText='display:block;width:100%;height:auto;border-radius:4px';
 img.addEventListener('error',()=>{figure.hidden=true;});img.src=item.src;link.append(img);
 caption.style.cssText='margin-top:.35em;font-size:.88em;line-height:1.35';
 caption.append(item.caption);figure.append(storyPictureLayers(item,link,'14px'),caption);
 const first=[...story.children].find(node=>node.tagName==='P'&&!node.classList.contains('case-video-row'));
 if(first)first.after(figure);
}
// The link to a case's story page, set like a magazine inset after the first paragraph of Full story.
function placeSpotlightInset(story,id){
 const spotlight=caseSpotlights[id]||olderSpotlights[id];
 if(!spotlight)return;
 const row=makeSpotlightLink(spotlight.label||'Case spotlight',spotlight.headline,spotlight.page);
 row.classList.add('spotlight-inset');
 const first=[...story.children].find(node=>node.tagName==='P'&&!node.classList.contains('case-video-row'));
 if(first)first.after(row);else story.append(row);
}
function appendCaseFeatures(details,id){
 const video=featuredVideos[id]||upFrontFilms[id];
 if(video){
  const row=document.createElement('p'),link=document.createElement('a'),preview=document.createElement('span'),play=document.createElement('span'),copy=document.createElement('span'),label=document.createElement('strong'),credit=document.createElement('small');
  row.className='case-video-row';link.className='case-video-link';
  link.href=video.url;link.target='_blank';link.rel='noopener noreferrer';if(video.here)link.dataset.film=video.here;if(video.start)link.dataset.start=video.start;if(video.film)link.dataset.watch=new URL(video.url).pathname;
  preview.className='case-video-thumb';preview.setAttribute('aria-hidden','true');
  const thumb=mapVideoThumbnail(new URL(video.film?'https://www.youtube.com/watch?v='+video.film:video.url));
  if(showPhotos&&(video.still||thumb?.src)){
   const pic=document.createElement('img');pic.alt=video.alt||'';if(video.alt){preview.removeAttribute('aria-hidden');play.setAttribute('aria-hidden','true')}pic.width=320;pic.height=180;pic.loading='lazy';pic.decoding='async';pic.referrerPolicy='no-referrer';
   pic.addEventListener('error',()=>{pic.hidden=true;});pic.src=video.still||thumb.src;preview.append(pic);
  }
  play.className='case-video-play';play.textContent='▶';preview.append(play);
  label.textContent=video.label+' ↗';credit.textContent=video.credit;copy.append(label,credit);
  link.style.textDecoration='none';label.style.textDecoration='underline';link.append(preview,copy);row.append(link);details.querySelector(':scope > summary').after(row);
 }
}
// Make an opened story readable without using scrollIntoView, which can move the page.
let holdStorySidebarFocus=()=>{};
function storyScrollDelta(summaryTop,storyBottom,visibleTop,visibleBottom,nextRowBottom){
 const inset=12, room=visibleBottom-visibleTop;
 if(room<72)return 0;
 const wholeStoryFits=storyBottom-summaryTop<=room-2*inset;
 if(!wholeStoryFits)return Math.max(0,summaryTop-visibleTop-inset);
 const end=nextRowBottom>=storyBottom&&nextRowBottom-summaryTop<=room-2*inset
  ?nextRowBottom:storyBottom;
 return end<=visibleBottom?0:end-visibleBottom+inset;
}
function nextCardLineBottom(details){
 for(let row=details.nextElementSibling;row;row=row.nextElementSibling){
  const line=row.matches('details')?row.querySelector(':scope > summary'):
   row.matches('a,button')?row:null;
  if(line?.getClientRects().length&&getComputedStyle(line).visibility==='visible')
   return line.getBoundingClientRect().bottom;
 }
}
// When a secondary section fits, reveal it with the smallest possible move.
function secondaryDisclosureDelta(headingTop,contentBottom,visibleTop,visibleBottom,nextRowBottom){
 const room=visibleBottom-visibleTop,inset=12;
 if(room<72)return 0;
 if(contentBottom-headingTop>room-2*inset)return headingTop-visibleTop-inset;
 if(headingTop<visibleTop)return headingTop-visibleTop-inset;
 const end=nextRowBottom>=contentBottom&&nextRowBottom-headingTop<=room-2*inset
  ?nextRowBottom:contentBottom;
 if(end<=visibleBottom)return 0;
 return Math.min(end-visibleBottom+inset,headingTop-visibleTop);
}
function revealCardDisclosure(details,fullStory=true){
 requestAnimationFrame(()=>{
  if(!details.isConnected||!details.open)return;
  const summary=details.querySelector(':scope > summary');
  const panel=details.closest('.case-panel');
  if(!summary||!panel)return;
  const box=panel.getBoundingClientRect(), viewport=window.visualViewport;
  const top=Math.max(box.top+panel.clientTop,viewport?.offsetTop||0);
  const bottom=Math.min(box.top+panel.clientTop+panel.clientHeight,(viewport?.offsetTop||0)+(viewport?.height||window.innerHeight));
  const content=details.getBoundingClientRect(),heading=summary.getBoundingClientRect();
  const cue=nextCardLineBottom(details);
  const delta=fullStory
   ?storyScrollDelta(heading.top,content.bottom,top,bottom,cue)
   :secondaryDisclosureDelta(heading.top,content.bottom,top,bottom,cue);
  const target=Math.max(0,Math.min(panel.scrollHeight-panel.clientHeight,panel.scrollTop+delta));
  if(Math.abs(target-panel.scrollTop)<2)return;
  const soft=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  holdStorySidebarFocus(target,soft);
  panel.scrollTo({top:target,behavior:soft?'smooth':'instant'});
 });
}
const closingSingleDisclosure=new WeakMap();
function singleCardCloseTop(start,max,cardTop,cardHeight,paneHeight){
 const pad=12;
 if(cardHeight+2*pad>paneHeight)return Math.min(start,max);
 const floor=cardTop+cardHeight+pad-paneHeight,ceiling=cardTop-pad;
 return Math.max(0,Math.min(max,Math.max(floor,Math.min(start,ceiling))));
}
function softenSingleDisclosureClose(details){
 const card=details.closest('.case'),pane=details.closest('.case-panel');
 if(!details.open||!card||!pane||list.querySelectorAll(':scope > .case').length!==1||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
 const prior=closingSingleDisclosure.get(pane);
 if(prior?.details===details)return true;
 prior?.finish();
 const summary=details.querySelector(':scope > summary');
 if(!summary)return false;
 const css=getComputedStyle(details),summaryCss=getComputedStyle(summary);
 const px=(style,key)=>parseFloat(style[key])||0;
 const from=details.getBoundingClientRect().height;
 const tabGrowth=details.classList.contains('has-full-story-preview')?1.7*parseFloat(getComputedStyle(document.documentElement).fontSize):0;
 const to=tabGrowth+summary.getBoundingClientRect().height-px(summaryCss,'borderBottomWidth')+
          px(css,'borderTopWidth')+px(css,'borderBottomWidth')+px(css,'paddingTop')+px(css,'paddingBottom');
 if(from-to<8)return false;
 const start=pane.scrollTop, paneTop=pane.getBoundingClientRect().top+pane.clientTop;
 const cardBox=card.getBoundingClientRect(),heightLoss=from-to;
 const end=singleCardCloseTop(start,Math.max(0,pane.scrollHeight-heightLoss-pane.clientHeight),
                         start+cardBox.top-paneTop,cardBox.height-heightLoss,pane.clientHeight);
 const oldHeight=details.style.height,oldSizing=details.style.boxSizing,oldOverflow=details.style.overflow,oldAnchor=pane.style.overflowAnchor;
 details.style.boxSizing='border-box';details.style.height=from+'px';details.style.overflow='clip';pane.style.overflowAnchor='none';
 details.classList.add('is-closing');closingSingleDisclosure.set(pane,{details,finish});holdStorySidebarFocus(end,true);
 let began,frame;
 function finish(){
  cancelAnimationFrame(frame);
  details.open=false;details.classList.remove('is-closing');
  details.style.height=oldHeight;details.style.boxSizing=oldSizing;details.style.overflow=oldOverflow;
  pane.style.overflowAnchor=oldAnchor;closingSingleDisclosure.delete(pane);
 }
 function step(now){
  if(!details.isConnected||!details.open){finish();return;}
  began??=now;
  const t=Math.min(1,(now-began)/520), progress=t*t*(3-2*t);
  details.style.height=(from-heightLoss*progress)+'px';
  pane.scrollTop=start+(end-start)*progress;
  if(t<1)frame=requestAnimationFrame(step);
  else finish();
 }
 frame=requestAnimationFrame(step);
 return true;
}
list.addEventListener('click',e=>{
 const summary=e.target.closest?.('details.event-story > summary, details.more-sources > summary, details.meeting-location-sources > summary');
 if(e.defaultPrevented||!summary?.closest('.case'))return;
 const details=summary.parentElement;
 const fullStory=details.classList.contains('event-story')&&summary.textContent.trim()==='Full story';
 if(!fullStory&&!details.matches('details.more-sources:not(.map-event-credits), details.meeting-location-sources'))return;
 if(!details.open){
  if(fullStory)crumb(e,'story',{caseId:details.closest('.case').querySelector('.sidebar-event-select')?.dataset.eventId});
  closingSingleDisclosure.get(details.closest('.case-panel'))?.finish();
  revealCardDisclosure(details,fullStory);
 }else if(softenSingleDisclosureClose(details))e.preventDefault();
});
function addFullStoryPreview(details,summary,eventId){
 if(!showPhotos)return;
 const film=upFrontFilms[eventId],item=fullStoryPreviews[eventId]||(film&&{src:film.teaser,credit:'Still from the film by '+film.by.replace(/^Film by /,'')});
 if(summary.textContent!=='Full story'||!item)return;
 const thumb=document.createElement('span'),img=document.createElement('img');
 thumb.className='full-story-tab-thumb';thumb.title=item.credit;thumb.setAttribute('aria-hidden','true');
 if(film||featuredVideos[eventId]||eventId==='md-3bf28954325d')thumb.classList.add('has-film');
 img.width=100;img.height=56;img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
 img.addEventListener('error',()=>{thumb.remove();details.classList.remove('has-full-story-preview');},{once:true});img.src=item.src;
 thumb.append(img);summary.append(thumb);details.classList.add('has-full-story-preview');
}
function mapVideoThumbnail(url){
 if(url.href===akronFilmUrl)return {key:akronFilmUrl,src:new URL('assets/akron-assembly-film-preview.svg', document.baseURI).href};
 const host=url.hostname.replace(/^www\./,'');
 const path=url.pathname.split('/').filter(Boolean);
 let id='';
 if(host==='youtu.be')id=path[0]||'';
 else if(host==='youtube.com'||host==='m.youtube.com'||host==='youtube-nocookie.com'){
  id=path[0]==='watch'?url.searchParams.get('v')||'':['shorts','embed','live'].includes(path[0])?path[1]||'':'';
 }else if(host==='civilnet.am'&&/^\/en\/video\/694494\/?$/.test(url.pathname))id='41QVJiMLIgo';
 else if(host==='tf1info.fr'&&url.pathname.endsWith('-2115661.html'))return released("value58");
 if(/^[A-Za-z0-9_-]{11}$/.test(id))return {key:id,src:'https://i.ytimg.com/vi/'+id+(id==='xBgdLb05k6M'?'/mq3.jpg':'/mqdefault.jpg')};
 if(/\.(mp4|webm)$/i.test(url.pathname))return {key:url.href,src:''};
 return null;
}
function addVideoThumbnails(root){
 if(!showPhotos)return;
 const seen=new Set();
 for(const a of root.querySelectorAll('a[href]')){
  let url;try{url=new URL(a.href);}catch{continue;}
  if(url.protocol!=='https:')continue;
  const v=mapVideoThumbnail(url);
  if(!v||seen.has(v.key))continue;
  seen.add(v.key);
  if(a.matches('.case-video-link,.case-thumbnailed-video')||a.querySelector('img'))continue;
  const thumb=document.createElement('span'),play=document.createElement('span');
  thumb.className='map-source-video-thumb';thumb.setAttribute('aria-hidden','true');
  if(v.src){
   const img=document.createElement('img');img.width=320;img.height=180;img.loading='lazy';img.decoding='async';img.alt='';img.referrerPolicy='no-referrer';
   img.addEventListener('error',()=>{img.hidden=true;},{once:true});img.src=v.src;thumb.append(img);
  }
  play.className='map-source-video-play';play.textContent='▶';thumb.append(play);
  a.classList.add('case-thumbnailed-video');
  if(a.classList.contains('event-source-link')||!a.parentElement.textContent.trim().replace(a.textContent.trim(),'').trim()){
   const caption=document.createElement('span');caption.append(...a.childNodes);a.append(thumb,caption);
   a.classList.add('map-source-video-row');
  }else a.prepend(thumb,document.createTextNode(' '));
 }
}
function consolidateCardSources(card,catalogue=null){
 const listDetails=[...card.querySelectorAll(':scope > details.more-sources:not(.selection-detail):not(.map-event-credits)')].filter(d=>
   /^(?:More sources|Sources|Title and sources)(?:\s*\(|$)/i.test(d.querySelector(':scope > summary')?.textContent||''));
 const direct=[...card.querySelectorAll(':scope > a.event-source-link')].filter(a=>a.hasAttribute('data-map-source'));
 const listed=[...listDetails.flatMap(d=>[...d.querySelectorAll(':scope > a')]),...direct];
 const inline=[...card.querySelectorAll('a[data-story-citation]')];
 const key=a=>/^https?:$/.test(a.protocol)?a.href:'';
 const groups=new Map();
 for(const a of [...listed,...inline]){
  const url=key(a);if(!url)continue;
  if(!groups.has(url))groups.set(url,[]);
  groups.get(url).push(a);
 }
 let sources=listDetails[0];
 const ensureSources=()=>{
  if(sources)return sources;
  sources=document.createElement('details');sources.className='more-sources';
  sources.append(document.createElement('summary'));
  card.insertBefore(sources,card.querySelector(':scope > .map-event-credits')||null);
  listDetails.push(sources);return sources;
 };
 const precise=a=>a.hasAttribute('data-story-citation')&&
   (a.hash.length>1||a.dataset.storyCitation==='inline');
 for(const anchors of groups.values()){
  const exact=anchors.find(precise);
  if(exact){for(const a of anchors)if(a!==exact&&(!precise(a)||a.dataset.storyCitation!=='inline'))a.remove();continue;}
  const citation=anchors.find(a=>a.hasAttribute('data-story-citation'));
  if(!citation){for(const a of anchors.slice(1))a.remove();continue;}
  const keep=anchors.find(a=>!a.hasAttribute('data-story-citation'))||citation;
  if(keep.parentElement===card||!listDetails.includes(keep.parentElement)){
   keep.classList.remove('event-inline-link');keep.classList.add('event-source-link');
   keep.removeAttribute('data-story-citation');keep.dataset.mapSource='';
   if(!keep.textContent.endsWith('↗'))keep.textContent=keep.textContent.trim()+' ↗';
   ensureSources().append(keep);
  }
  for(const a of anchors)if(a!==keep)a.remove();
 }
 if(catalogue?.childElementCount)ensureSources().append(catalogue);
 for(const details of listDetails){
  const heading=details.querySelector(':scope > summary'),count=details.querySelectorAll(':scope > a').length;
  if(!heading)continue;
  if(details.children.length===1){details.remove();continue;}
  heading.textContent=count?'Sources ('+count+')':catalogue?.parentElement===details?'Sources':'Original title';
 }
 addVideoThumbnails(card);
}

function placeStoryAndSelection(card,story,before=null){
 const selection=story.querySelector(':scope > details.selection-detail');
 selection?.remove();
 if(story.children.length>1)card.insertBefore(story,before);
 if(selection)card.insertBefore(selection,before);
}
// Small leads ship with the sidebar; full editorial text and citations arrive
// only when a reader opens a story (or its separate selection details).
const lazyStoryShards=new Map();
function loadStoryShard(bucket){
 if(lazyStoryShards.has(bucket))return lazyStoryShards.get(bucket);
 const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),12000);
 const request=options.fetchStory(bucket,controller.signal).catch(error=>{lazyStoryShards.delete(bucket);throw error;}).finally(()=>clearTimeout(deadline));
 lazyStoryShards.set(bucket,request);return request;
}
function deferStory(card,details,parts,leadLabel,id){
 const stub=parts.edited;
 const placeholder=document.createElement('p');
 placeholder.setAttribute('role','status');placeholder.textContent='Loading story…';details.append(placeholder);
 let selection=null, selectionPlaceholder=null;
 if(stub.deferredSelection){
  selection=document.createElement('details');selection.className='more-sources selection-detail';
  const title=document.createElement('summary');title.textContent='How participants were chosen';
  selectionPlaceholder=document.createElement('p');selectionPlaceholder.setAttribute('role','status');
  selectionPlaceholder.textContent='Loading selection details…';selection.append(title,selectionPlaceholder);
  details.append(selection);
 }
 let loaded=false,pending=false;
 const start=async()=>{
  if(loaded||pending)return;
  pending=true;
  placeholder.textContent='Loading story…';
  if(selectionPlaceholder)selectionPlaceholder.textContent='Loading selection details…';
  try{
   const stories=await loadStoryShard(stub.deferredStory);
   const story=Object.hasOwn(stories,id)?stories[id]:null;
   if(!story||story.lead!==stub.lead||!Array.isArray(story.paragraphs)||
      !Array.isArray(story.selection)||Boolean(story.selection.length)!==stub.deferredSelection)
    throw new Error('Story file does not match this map revision');
   if(!card.isConnected)return;
   const contents=document.createDocumentFragment();
   appendFullStory(contents,null,{...parts,edited:story},leadLabel,id);placeSpotlightInset(contents,id);
   const method=contents.querySelector('details.selection-detail');
   if(method&&selectionPlaceholder){
    method.querySelector('summary').remove();
    selectionPlaceholder.replaceWith(...method.childNodes);method.remove();
   }
   placeholder.replaceWith(contents);
   consolidateCardSources(card);
   loaded=true;
   if(details.open)revealCardDisclosure(details);
   else if(selection?.open)revealCardDisclosure(selection,false);
  }catch{
   lazyStoryShards.delete(stub.deferredStory);
   const retry=(el,label)=>{
    if(!el?.isConnected)return;
    const b=document.createElement('button');b.type='button';b.textContent='Try again';
    b.addEventListener('click',start);el.replaceChildren(label+' ',b);
   };
   retry(placeholder,'Story didn’t load.');retry(selectionPlaceholder,'Selection details didn’t load.');
  }finally{pending=false;}
 };
 for(const panel of [details,selection].filter(Boolean)){
  panel.addEventListener('toggle',()=>{if(panel.open)start();});
 }
}

function appendFullStory(details,body,parts,leadLabel,recordId){
 const {brief,sentences,method,legacy,edited}=parts;
 const usedCaseTerms=new Set();
 const storyWords=text=>{
  if(recordId===akronHousingCaseId)return text.replace('The city reported launching a public database of housing-code violations on November 13, with delegate input.','A public database of housing-code violations went live in November.');
  if(recordId==='proposal-colorado-scale-2026')return text.replace(/^The campaign proposes/, 'The SCALE-inspired campaign proposes');
  if(recordId==='sfb-1054'||recordId==='sfb-1055')return text.replace(/^(The (?:first|second) Massachusetts) review examined/, '$1 Citizens’ Initiative Review examined');
  return text;
 };
 if(edited){
  const addParagraph=(parent,segments,seen)=>{
   const p=document.createElement('p');
   for(const segment of segments){
    if(typeof segment==='string'){appendCaseTerms(p,storyWords(segment),recordId,usedCaseTerms);continue;}
    if(segment.em){const em=document.createElement('em');em.textContent=segment.em;p.append(em);continue;}
    const repaired=recordId===akronHousingCaseId&&segment[1]===akronResponseOld?[akronResponseLabel,akronResponseUrl]:segment;
    const [label,url]=repaired,key=JSON.stringify(repaired);
    if(seen.has(key))continue;
    seen.add(key);
    const a=document.createElement('a');
    a.href=url;a.textContent=label;a.className='event-inline-link';a.target='_blank';a.rel='noopener noreferrer';
    const previous=p.lastChild?.textContent?.trimEnd()||'';
    a.dataset.storyCitation=previous&&!/[.!?][”’"]?$/.test(previous)?'inline':'report';p.append(a);
   }
   parent.append(p);
  };
  const storySeen=new Set();
  for(const segments of edited.paragraphs)addParagraph(details,segments.filter(segment=>
   recordId!=='md-23bf6df2170c'||typeof segment==='string'||segment[1]!=='https://drive.google.com/file/d/1i93QxfDr26qImNWfsCFEtdJ4QZF3iJ4X/view'),storySeen);
  placeStoryPicture(details,recordId);
  if(edited.selection.length){
   const nested=document.createElement('details'),title=document.createElement('summary');
   nested.className='more-sources selection-detail';title.textContent='How participants were chosen';nested.append(title);
   const selectionSeen=new Set();
   for(const segments of edited.selection)addParagraph(nested,segments,selectionSeen);
   details.append(nested);
  }
  return;
 }
 const p=text=>{const node=document.createElement('p');appendCaseTerms(node,storyWords(text),recordId,usedCaseTerms);details.append(node);};
 const result=brief?.plainResult||brief?.follow?.[1];
 const leadSentences=brief?cardSentences(brief.lead):[];
 const leadTail=leadSentences.length>1&&storyHook(brief.lead)===leadSentences[0]?leadSentences.slice(1).join(' '):'';
 if(leadTail||result)p([leadTail,result].filter(Boolean).join(' '));
 if(brief?.next)p('Next milestone: '+brief.next);
 if(brief?.expandedNote)p(brief.expandedNote);
 else if(legacy||body.children.length){if(body.textContent)details.append(body);}
 else {
  const normalized=s=>s.trim().replace(/^[“‘"']|[”’"']$/g,'');
  const hook=brief&&storyHook(brief.lead);
  const exact=new Set(brief?[hook,...cardSentences(leadTail),...cardSentences(result||''),...cardSentences(brief.next||'')].map(normalized):[]);
  const remaining=sentences.filter(s=>!method.includes(s)&&!exact.has(normalized(s)));
  if(!brief&&!remaining.length&&body.textContent&&!method.length)details.append(body);
  else for(let i=0;i<remaining.length;i+=3)p(remaining.slice(i,i+3).join(' '));
 }
 if(method.length){
  const nested=document.createElement('details'),title=document.createElement('summary');
  nested.className='more-sources selection-detail';title.textContent='How participants were chosen';nested.append(title);
  const p=document.createElement('p');p.textContent=method.join(' ');nested.append(p);details.append(nested);
 }
}

function appendEventSummary(p,a){
 appendCaseTerms(p,a.event_summary||'',a.id,new Set());
}
const localSiteCards=released("localSiteCards");
if(centreValDeLoirePanel)localSiteCards["sfb-1734"]=released("value59");
if(lilleDemocracy)localSiteCards["md-ed9d47a54758"]=released("value60");
if(grandDebatParent){
 localSiteCards[GRAND_DEBAT]=(grandDebatParent.meeting_locations||[]).flatMap(loc=>{
  if(!loc.key||!Object.hasOwn(grandDebatCopy,loc.key))return [];
  const item=grandDebatCopy[loc.key], city=loc.name.split(' · ')[0];
  const id=loc.key.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  return [{id,key:loc.key,heading:city+' · Grand Débat National',place:city,date:loc.date,programme:'Grand Débat National',summary:item.summary,sources:[[item.source_label,item.source]]}];
 });
}
for(const [id,sites] of verifiedMeetingSites)localSiteCards[id]=sites;
function findLocalSite(a,token){
 if(!a||!token||!Object.hasOwn(localSiteCards,a.id))return null;
 return localSiteCards[a.id].find(site=>site.key===token||site.id===token)||null;
}
// A shared city pin opens a chooser but still has a definite meeting location.
function grandDebatSiteForCity(row,key){
 return row?.id===GRAND_DEBAT?findLocalSite(row,key):null;
}
// Exact search keeps its existing rules. Only fall back within the current filters.
// Organizer map, checked December 18, 2026: confirmed July 3 hub markers only, not seed markers or proof of held assemblies.
const rev21HubCountries=new Set(['country:AUT','country:DNK','country:FIN','country:FRA','country:DEU','country:NLD','country:NOR','country:SWE','country:CHE','country:GBR']);
const rev21SearchRecord=data.find(a=>a.id==='proposal-101-demands-rev21');
if(rev21SearchRecord){
 rev21SearchRecord.search_aliases=[...(rev21SearchRecord.search_aliases||[]),'101 Demands','Rev21','101 demandes'];
 rev21SearchRecord.year_label='2026–27 campaign';
 const expiredSignup=(url)=>url.includes('2004214107347')||url==='https://events.humanitix.com/101-essentials-intro';
 const keepSource=rev21SearchRecord.sources.map(url=>!expiredSignup(url));
 rev21SearchRecord.sources=rev21SearchRecord.sources.filter((url,i)=>keepSource[i]);
 rev21SearchRecord.source_labels=rev21SearchRecord.source_labels.filter((label,i)=>keepSource[i]);
 const campaignUrl='https://101demands.org/#map-preview';
 const campaignLabel='101 Demands: official campaign site and local hubs';
 const otherSources=rev21SearchRecord.sources
  .map((url,i)=>[url,rev21SearchRecord.source_labels[i]||url])
  .filter(([url])=>!/^https?:\/\/(?:www\.)?101demands\.org\/?$/i.test(url));
 rev21SearchRecord.sources=[campaignUrl,...otherSources.map(([url])=>url)];
 rev21SearchRecord.source_labels=[campaignLabel,...otherSources.map(([,label])=>label)];
 rev21SearchRecord.story_override={"lead": "Give citizens’ assemblies chosen by lottery the power to make legally binding decisions.", "paragraphs": [["The ", ["101 Demands campaign", campaignUrl], " asks people to meet locally and propose changes on issues like climate, poverty, AI and rights. Its ", ["earlier roadmap", "https://rev21.earth/2026/10/16/what-the-green-party-needs-to-do-now/"], " set July 3, 2027 as the target for an international gathering."], released("value61")], "selection": []};
}
const searchRecordIndex=new WeakMap();
let searchWordCache={query:null,results:new WeakMap()};
const shortCountryNames={'United States of America':['US','USA'],'United Kingdom':['UK'],'European Union':['EU']};
const searchTokens=s=>s.match(/[\p{L}\p{N}]+/gu)||[];
function recordSearchTerms(a){
 let index=searchRecordIndex.get(a);
 if(index)return index;
 const identity=[englishCardTitles[a.id],a.name,a.original_name,...(a.search_aliases||[]),a.country,a.place,
  ...(a.meeting_locations||[]).map(l=>l.name),...(localSiteCards[a.id]||[]).map(s=>s.place)];
 const aboutAI=/\bAI\b|[Aa]rtificial [Ii]ntelligence/.test(identity.filter(Boolean).join(' | '));
 // Keep legacy exact text in its original field order.
 const names=norm([...identity.slice(0,identity.length-(a.meeting_locations||[]).length-(localSiteCards[a.id]||[]).length),
  a.year,a.format,a.issue,a.status,
  (a.meeting_locations||[]).map(l=>l.name).join(' '),...(localSiteCards[a.id]||[]).map(s=>s.place),
  ...(shortCountryNames[a.country]||[])].join(' '))+(aboutAI?' ai artificial intelligence':'');
 // "ai" is also an ordinary word in Italian, so it counts only when the card is about AI.
 index={names,words:[...new Set(searchTokens(names))].filter(w=>w!=='ai'||aboutAI),
  fuzzyWords:[...new Set(searchTokens(norm(identity.join(' '))).filter(w=>/^\p{L}{4,}$/u.test(w)))]};
 searchRecordIndex.set(a,index);
 return index;
}
function oneSearchEdit(a,b){
 const n=a.length,m=b.length;
 if(Math.abs(n-m)>1)return false;
 if(n===m){
  let i=0;while(i<n&&a[i]===b[i])i++;
  if(i===n)return false;
  if(a.slice(i+1)===b.slice(i+1))return true;
  return i+1<n&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
 }
 const short=n<m?a:b,long=n<m?b:a;
 let i=0;while(i<short.length&&short[i]===long[i])i++;
 return short.slice(i)===long.slice(i+1);
}
function eventSearchMatcher(value){
 const query=norm(value).trim();
 if(!query)return ()=>true;
 if(query===norm(ostAssemblyQuery)){
  // The eight-panel shortcut remains assembly-only until History is opened.
  // Then keep the inaugural Council in the East Belgium chronology too.
  return a=>ostAssemblyIds.has(a.id)||(historyLens?.browsing()&&a.id==='sfb-1281');
 }
 const inventoryId=String(value??'').trim().match(/^id\s*[:#]?\s*(\d+)$/i)?.[1];
 const matchesInventory=(record,id)=>String(record.source_inventory_id)===id||(record.source_inventory_ids||[]).some(n=>String(n)===id);
 if(inventoryId)return record=>matchesInventory(record,inventoryId);
 if(/^(?:19|20)\d{2}$/.test(query))return record=>String(record.year)===query;
 if(/^\d+$/.test(query))return ()=>false;
 // One or two letters match whole words, so "AI" doesn't find Spain. While someone is
 // still typing a longer word, fall back to words that begin with those letters.
 if(/^\p{Script=Latin}{1,2}$/u.test(query)||query==='usa'){
  const whole=a=>recordSearchTerms(a).words.includes(query);
  return query.length>1&&data.some(whole)?whole:a=>recordSearchTerms(a).words.some(w=>w.startsWith(query));
 }
 const words=searchTokens(query);
 const exactWord=(term,word)=>word===term||(!/^\d+$/.test(term)&&term.length>=3&&word.startsWith(term));
 if(searchWordCache.query!==query)searchWordCache={query,results:new WeakMap()};
 const {results}=searchWordCache;
 const match=(a,fuzzy)=>{
  let result=results.get(a);
  if(!result){result={};results.set(a,result);}
  const type=fuzzy?'near':'exact';
  if(result[type]!==undefined)return result[type];
  const terms=recordSearchTerms(a);
  if(!fuzzy)return result.exact=terms.names.includes(query)||
   (words.length>=2&&words.every(term=>terms.words.some(word=>exactWord(term,word))));
  const missing=words.filter(term=>!terms.words.some(word=>exactWord(term,word)));
  return result.near=missing.length===1&&/^\p{L}{5,}$/u.test(missing[0])&&
   terms.fuzzyWords.some(word=>oneSearchEdit(missing[0],word));
 };
 const exact=a=>match(a,false);
 if(query.length>100||!words.some(w=>/^\p{L}{5,}$/u.test(w))||data.some(a=>visible(a)&&exact(a)))return exact;
 const near=a=>match(a,true);
 near.isFuzzy=true;
 return near;
}
// For a clear named match outside When, show the actual card without changing filters.
function otherTimeSearchRows(q){
 if(eventTime.value==='past-only'||active||selectedEvent||programmeFocus)return [];
 const phrase=s=>searchTokens(norm(s)).join(' ');
 const query=phrase(q);
 if(query.length<4)return [];
 const tokens=query.split(' '),multi=tokens.length>1,last=tokens.at(-1);
 const prefix=multi&&/^\p{L}{3,}$/u.test(last);
 const matchesName=name=>{
  const normalized=phrase(name);
  if(normalized===query||(multi&&normalized.startsWith(query+' ')))return true;
  if(!prefix)return false;
  const words=normalized.split(' ');
  return words.length>=tokens.length&&tokens.slice(0,-1).every((token,i)=>token===words[i])&&words[tokens.length-1].startsWith(last);
 };
 const matches=data.filter(a=>{
  if(timeMatches(a)||comparisonRecord(a)||relatedRecord(a)||!passesNonTimeFilters(a))return false;
  return [englishCardTitles[a.id],a.name,a.original_name,...(a.search_aliases||[])].some(matchesName);
 });
 return matches.length<=6?matches:[];
}
function searchLocalSite(row,query){
 if(!query||query.length<3)return null;
 const matches=(localSiteCards[row?.id]||[]).filter(site=>{
  const place=norm(site.place).trim(),city=place.split(/,| · /,1)[0].trim();
  return query===city||query===place;
 });
 return matches.length===1?matches[0]:null;
}
function cardCenterTarget(before,height,viewport,current,maximum){
 const inner=height>viewport-24?12:(viewport-height)/2;
 return Math.min(Math.max(0,maximum),Math.max(0,current+before-inner));
}
function sidebarCardCenter(card,panel){
 const box=card.getBoundingClientRect(),bounds=panel.getBoundingClientRect();
 return cardCenterTarget(box.top-bounds.top-panel.clientTop,box.height,panel.clientHeight,panel.scrollTop,panel.scrollHeight-panel.clientHeight);
}
let deferSidebarCenter=()=>false;
const openingCardMotions=new WeakMap();
function centerClickedSidebarTitle(title,revealOnly=false){
 const panel=root.querySelector('.case-panel');
 const replacement=[...list.querySelectorAll('.sidebar-event-select')].find(b=>b.dataset.eventId===title.dataset.eventId&&b.dataset.siteId===title.dataset.siteId);
 const card=(title.isConnected?title:replacement)?.closest('.case');
 if(!card||!panel)return;
 let target;
 if(revealOnly){
  const inset=panel.getBoundingClientRect().top+panel.clientTop;
  const top=Math.max(0,inset),bottom=Math.min(innerHeight,inset+panel.clientHeight);
  if(bottom<=top)return;
  const box=card.getBoundingClientRect(),fullHeight=openingCardMotions.get(card)?.height??box.height;
  // Leave the tab where it is if the card fits. If it is too tall,
  // keep the heading visible and let the reader scroll for the rest.
  const shadowRoom=9; // Show the near shadow without revealing the next heading.
  const visibleHeight=bottom-top;
  // Tall cards need not touch the upper edge. Never move a visible tab down
  // just to create the inset; only bring it down if its heading is clipped.
  const tallCardInset=Math.min(8,Math.floor(visibleHeight*0.04));
  const shift=fullHeight+shadowRoom>visibleHeight?
   (box.top<top?box.top-top-tallCardInset:Math.max(0,box.top-top-tallCardInset)):
   box.top<top?box.top-top:Math.max(0,box.top+fullHeight+shadowRoom-bottom);
  target=Math.max(0,Math.min(panel.scrollHeight-panel.clientHeight,panel.scrollTop+shift));
  const pending=openingCardMotions.get(card);
  if(pending&&panel.scrollTop+shift>panel.scrollHeight-panel.clientHeight+1)pending.revealAfter=title;
  if(Math.abs(target-panel.scrollTop)<1)return;
 }else target=sidebarCardCenter(card,panel);
 panel.scrollTo({top:target,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
let canZoomSidebarCountry=()=>false,zoomSidebarCountry=()=>false;
function appendSidebarCountry(node,label,code){
 if(!canZoomSidebarCountry(code)){node.append(document.createTextNode(label));return;}
 const button=document.createElement('button');
 const action='Show '+label+' events';
 button.type='button';button.className='sidebar-country-zoom';button.textContent=label;
 button.title=action;button.setAttribute('aria-label',action);
 button.onclick=e=>{e.stopPropagation();crumb(e,'place');zoomSidebarCountry(code);};
 node.append(button);
}
function setSidebarCountryHeading(label,code,country=countryName(code)){
 heading.textContent=label;
 if(!label||!country||!canZoomSidebarCountry(code))return;
 if(label===country){
  heading.replaceChildren();appendSidebarCountry(heading,country,code);return;
 }
 for(const sep of [' · ', ', ']){
  if(label.endsWith(sep+country)){
   heading.textContent=label.slice(0,-country.length);appendSidebarCountry(heading,country,code);return;
  }
 }
 if(code==='GBR'&&label==='United Kingdom · UK-wide'){
  heading.replaceChildren();appendSidebarCountry(heading,'United Kingdom',code);heading.append(' · UK-wide');
 }
}
let canZoomSidebarRegion=()=>false,zoomSidebarRegion=()=>false;
function sidebarRemitLabel(key){
 if(key===ostKey)return 'East Belgium';
  return placeName(key);
}
function sameRemitLabel(label,key){
 const canonical=plain=>norm(plain).replace(/[^\p{L}\p{N}]/gu,'');
 return !!label&&(canonical(label)===canonical(sidebarRemitLabel(key))||canonical(label)===canonical(placeName(key)));
}
// “Lazio Region; meeting in Rome” already names the region, so link it there instead of adding “Covers Lazio Region”.
function startsWithRemit(place,key){const label=sidebarRemitLabel(key);return !!label&&place.startsWith(label)&&/^(?:[;,]| \()/.test(place.slice(label.length));}
function appendSidebarRemit(node,key,label=sidebarRemitLabel(key)){
 const button=document.createElement('button');
 button.type='button';button.className='sidebar-country-zoom sidebar-region-zoom sidebar-remit-link';
 button.textContent=label;button.title='Show '+label+' events';
 button.onclick=e=>{
  e.stopPropagation();crumb(e,'place');clearProgramme();choose(key);zoomSidebarRegion(key);
  heading.tabIndex=-1;heading.focus({preventScroll:true});
 };
 node.append(button);
}
function linkSidebarGeographicHeading(){
 linkSidebarCountryHeading();
 const row=selectedEvent&&data.find(r=>r.id===selectedEvent);
 const key=row?recordRegionBoundary(row):active;
 if(!key||!canZoomSidebarRegion(key))return;
 const label=sidebarRemitLabel(key);
 const first=heading.firstChild,value=first?.nodeType===Node.TEXT_NODE?first.textContent:'';
 if(!label || !(value===label||value.startsWith(label+' · ')||value.startsWith(label+', ')))return;
 const button=document.createElement('button');
 button.type='button';button.className='sidebar-country-zoom sidebar-region-zoom';button.textContent=label;
 const action='Zoom to '+label;
 button.title=action;button.setAttribute('aria-label',action);
 button.onclick=e=>{if(zoomSidebarRegion(key))crumb(e,'place');};
 first.replaceWith(button,document.createTextNode(value.slice(label.length)));
}
function linkSidebarCountryHeading(){
 const key=active||'',row=selectedEvent&&data.find(r=>r.id===selectedEvent);
 if(row){
  const site=sidebarFocus?.id===row.id?findLocalSite(row,sidebarFocus.key):null;
  if(site){
   const code=site.key.startsWith('city:')?site.key.split(':')[1]:null;
   if(code)setSidebarCountryHeading(heading.textContent,code);
   return;
  }
  if(countryCodesFor(row).length===1)setSidebarCountryHeading(heading.textContent,row.country_code,row.country);
 }else if(/^(country|region|county|uk):/.test(key)){setSidebarCountryHeading(heading.textContent,key.split(':')[1]);}
}

// Presentation-only browse information. It never changes a feed record or its evidence.
const compactReleasedCopy=Object.freeze({"cyprus-bicommunal-citizens-assembly-planned":{"compact":"How ordinary Greek and Turkish Cypriots could inform the leaders’ peace talks.","mode":"purpose_then_story","expanded":null},"sfb-20":{"compact":"Residents made models of a greener, calmer square. Rebuilding began in 2002.","mode":"new_lead","expanded":"How could a town square swallowed by traffic become a place people enjoy?"},"sfb-21":{"compact":"What to keep when the old Gempt factory site is redeveloped.","mode":"purpose_then_story","expanded":null},"sfb-23":{"compact":"Over 200 ideas, from schools to rents, became their neighborhood’s first plan.","mode":"new_lead","expanded":"What would make this Berlin neighborhood a better place to live?"},"sfb-1438":{"compact":"Should traffic go under the town centre instead of through it?","mode":"purpose_then_story","expanded":null},"sfb-18":{"compact":"With racist attacks in the news, they asked for a prayer room and more help in schools.","mode":"new_lead","expanded":"How can Germans and immigrants in Buxtehude live together better?"},"new51-8071e26e1b48":{"compact":"How to heat homes and supply electricity with less impact on the climate.","mode":"legacy","expanded":null},"sfb-1678":{"compact":"Residents helped rethink stalled plans for open land. A new neighborhood stands there now.","mode":"new_lead","expanded":"What should become of the open land in the middle of Meerbusch?"},"sfb-75":{"compact":"What to change about campaign money and election rules.","mode":"purpose_then_story","expanded":null},"sfb-62":{"compact":"Few jurors came wanting higher taxes. They voted for $70 billion a year more.","mode":"new_lead","expanded":"What sacrifices, if any, should Americans make to get the country’s budget in order?"},"sfb-63":{"compact":"Would the Clinton plan deliver affordable health coverage for everyone?","mode":"purpose_then_story","expanded":null},"sfb-78":{"compact":"Lean less on property tax, they said, and have the state pay more toward schools.","mode":"new_lead","expanded":"Is the property tax a fair way to pay for schools and towns?"},"new51-bf8f4a10017f":{"compact":"Residents made nine housing proposals. Six months later, most were underway.","mode":"new_lead","expanded":"How can Akron make safe, affordable homes easier to find and keep?"},"sfb-310":{"compact":"After a weekend of talk, 84% said they’d pay more for clean power. It had been 52%.","mode":"new_lead","expanded":"Where should Texas get its electricity?"},"sfb-114":{"compact":"Don’t bury nuclear waste where no one can reach it, they said. Someone may solve it later.","mode":"new_lead","expanded":"What should Britain do with its nuclear waste?"},"sfb-120":{"compact":"Whether Norway needed genetically modified food and how to regulate it.","mode":"purpose_then_story","expanded":null},"sfb-159":{"compact":"What an adult education center should offer its neighbors.","mode":"purpose_then_story","expanded":null},"sfb-1400":{"compact":"How to make room for more people without losing green space.","mode":"legacy","expanded":null},"audit75-vienna-klimateam-margareten-2022":{"compact":"Residents picked five climate projects. Three are done, but not the two biggest.","mode":"new_lead","expanded":"Which of the neighborhood’s climate ideas should the city pay for?"},"audit75-vienna-klimateam-ottakring-2022":{"compact":"They picked three projects to cool a crowded district. The city planted trees.","mode":"new_lead","expanded":"Which neighborhood ideas should Vienna pay for to cope with hotter summers?"},"audit75-vienna-klimateam-simmering-2022":{"compact":"Where to replace pavement with greenery and make cycling safer.","mode":"purpose_then_story","expanded":null},"audit75-vienna-klimateam-floridsdorf-2023":{"compact":"Which projects to back for shade, safer cycling, and community energy.","mode":"purpose_then_story","expanded":null},"audit75-vienna-klimateam-mariahilf-2023":{"compact":"Vienna neighbors picked seven projects for their district. The last one is now finished.","mode":"new_lead","expanded":"Which ideas from the neighbors should Vienna build in Mariahilf?"},"audit75-vienna-klimateam-waehring-2023":{"compact":"Which ideas to back for cooling off, walking, and sharing public space.","mode":"purpose_then_story","expanded":null},"sfb-365":{"compact":"Citizens, experts, and politicians voted on five plans for safe drinking water.","mode":"purpose_then_story","expanded":null},"sfb-1151":{"compact":"Townspeople worked out where the cultural center should go and what it should be for.","mode":"new_lead","expanded":"Where should Antzuola put its cultural center, and what should it be like?"},"sfb-1211":{"compact":"A town in Spain’s Basque Country asked residents what to do with its caves.","mode":"new_lead","expanded":"How should Oñati use its caves to bring in visitors?"},"sfb-148":{"compact":"How the town should develop: jobs, community life, and culture.","mode":"purpose_then_story","expanded":null},"sfb-144":{"compact":"They passed over the town’s sites for a soccer field. Their second choice got built.","mode":"new_lead","expanded":"Where should Idiazabal put its new soccer field?"},"sfb-145":{"compact":"Where to put a Basque pelota court and a sports centre.","mode":"purpose_then_story","expanded":null},"sfb-1215":{"compact":"Which design to choose for the Pau Picasso public square.","mode":"purpose_then_story","expanded":null},"sfb-1543":{"compact":"Residents chose between three designs. The park opened in 2007.","mode":"new_lead","expanded":"Which design should this town near Barcelona pick for a park along a stream?"},"e6ff42f89b30":{"compact":"Social security, wealth, and immigration during Belgium’s political deadlock.","mode":"legacy","expanded":null},"52a6718b5acd":{"compact":"Citizens wanted anyone to be able to run for president. Roma and Jewish people still can’t.","mode":"new_lead","expanded":"Should your ethnic group decide whether you can run for president?"},"fd1a8c3b54fe":{"compact":"Citizens said poverty and inequality hurt Estonia most, and offered 12 ideas to help.","mode":"new_lead","expanded":"What stands between people in Estonia and a good life?"},"md-8a7a6a694316":{"compact":"What voters could ask presidential candidates to do about food, water, transport, and AI.","mode":"legacy","expanded":null},"correns-local-citizens-convention-2026":{"compact":"30 villagers picked by lottery are working out how to share decisions with leaders.","mode":"new_lead","expanded":"How can a village and its elected leaders decide things together, not just at election time?"},"sfb-1169":{"compact":"Asked to pay more for national parks, nine of the 13 jurors said yes.","mode":"new_lead","expanded":"How should New South Wales, in Australia, care for its national parks, and who should pay?"},"sfb-141":{"compact":"What rules should govern genetically modified food?","mode":"purpose_then_story","expanded":null},"new51-1af8d903025b":{"compact":"Meter the wells, use drip irrigation, and set water limits for farms and hotels.","mode":"new_lead","expanded":"How should a dry, crowded coast protect its water and share it fairly?"},"d2244edcba79":{"compact":"Albania is trying to join the EU. Fifty people were asked how it should get there.","mode":"new_lead","expanded":"What do Albanians want from joining the European Union?"},"new51-f38ea0941fd0":{"compact":"Around Birmingham, residents weighed the need for homes against open land.","mode":"new_lead","expanded":"How should the West Midlands grow over the next 20 to 30 years?"},"md-ba2a03d032c3":{"compact":"What trade-offs the government should weigh before introducing a national digital ID.","mode":"purpose_then_story","expanded":null},"md-fe117e0a55d9":{"compact":"What priorities Ontario’s nurses wanted their union to set.","mode":"purpose_then_story","expanded":null},"md-12ec567065ba":{"compact":"How to make the city centre a place to spend time without having to spend money.","mode":"new_lead","expanded":"The assembly was part of a 15-year plan for the city centre, not a decision about one building or street."},"central-oregon-ai-2026":{"compact":"They backed four ideas for giving residents a say on AI. A final report comes in 2027.","mode":"new_lead","expanded":"What say should people in Central Oregon have in decisions about AI?"},"france-public-finances-convention-2026":{"compact":"About 155 people picked by lottery are working out how France can fix its finances.","mode":"new_lead","expanded":"How can France get its public finances back under control, bring down the deficit and prepare for the future?"},"finland-work-based-immigration-assembly-2026":{"compact":"How changing labor needs and population should shape work-based immigration.","mode":"purpose_then_story","expanded":null},"new51-3931f5ef7c5e":{"compact":"Gunshot detectors and park cameras? Most said yes, but only with strict safeguards.","mode":"new_lead","expanded":"Should Cambridge use gunshot detectors and overnight cameras in public parks?"},"south-carolina-forum-2026":{"compact":"How to make it easier to find a good job and afford to keep it.","mode":"purpose_then_story","expanded":null},"26333f195666":{"compact":"Fifty people wrote advice for their own parliament and Europe’s on joining the EU.","mode":"new_lead","expanded":"What do people in North Macedonia want from joining the European Union?"},"new51-217b001db5a1":{"compact":"Trump and Harris voters agreed on six housing plans. Some may now become bills.","mode":"new_lead","expanded":"How can more people in New Hampshire afford a home?"},"md-13cd7889d31a":{"compact":"How Europeans could make democracy more accountable and easier to take part in.","mode":"purpose_then_story","expanded":null},"md-810867c5c767":{"compact":"Neighbors want to bake, garden and do crafts at the museum. Planning has begun.","mode":"new_lead","expanded":"How can an old farm museum become a place its neighbors use?"},"utah-solutions-forum-2026":{"compact":"How Utah residents should get a say in decisions about AI and data centers.","mode":"purpose_then_story","expanded":null},"md-5d682ae10e99":{"compact":"How to make room for homes and services without spreading development farther apart.","mode":"purpose_then_story","expanded":null},"26859dcc3ed5":{"compact":"How to make public transport safer and more affordable while cutting pollution.","mode":"purpose_then_story","expanded":null},"md-69cbc5a7f0ee":{"compact":"How empty storefronts and lots could become places neighbors can use.","mode":"purpose_then_story","expanded":null},"handa-citizen-deliberation-2026":{"compact":"How to help new arrivals and longtime neighbors get to know one another.","mode":"purpose_then_story","expanded":null},"sao-paulo-youth-policing-panel-2026":{"compact":"What police could do differently to make the city safer for young people.","mode":"purpose_then_story","expanded":null},"otsu-city-hall-workshop-2026":{"compact":"What people could do at the new city hall besides use city services.","mode":"purpose_then_story","expanded":null},"new51-7718caedb1f2":{"compact":"How 13 communities around Lviv could protect and share their water.","mode":"purpose_then_story","expanded":null},"md-e17f687b524e":{"compact":"How Moldova could reorganize local government without shortchanging small communities.","mode":"purpose_then_story","expanded":null},"d696b7b15771":{"compact":"Canadians asked for a watchdog over social media. A bill to create one is in Parliament.","mode":"new_lead","expanded":"How should Canada deal with lies and abuse online and still protect free speech?"},"8b33a47da7a9":{"compact":"After three days of talk, Chileans moved toward sharing new pension money.","mode":"new_lead","expanded":"How should Chile change its pension and health systems?"},"63fb66d6cda2":{"compact":"Hurry up, tax carbon and explain things better, citizens told Denmark’s parliament.","mode":"new_lead","expanded":"How should Denmark cut the emissions that warm the climate?"},"202e24979d04":{"compact":"They judged whether 14 climate steps were fair. Where people live mattered a lot.","mode":"new_lead","expanded":"Which climate measures would be fair to everyone in Finland?"},"93ec79569ae6":{"compact":"Citizens wrote 149 climate proposals. Some became law, but not all as written.","mode":"new_lead","expanded":"How can France cut its emissions by at least 40% in a way that’s fair to everyone?"},"9dd49f54f3d7":{"compact":"They took on abortion, climate and aging. Voters later agreed with them on abortion.","mode":"new_lead","expanded":"Should Ireland end its near-total ban on abortion, and what should it do about climate change and care for older people?"},"762f47f98ea2":{"compact":"Teach kids to spot lies, back up reporters, and have the government be open with people.","mode":"new_lead","expanded":"How can Moldova protect its democracy from disinformation?"},"417c776f5dcb":{"compact":"They wanted fairer hiring and more open government. Two years on, little had changed.","mode":"new_lead","expanded":"How could Montenegro fight corruption in health care and government jobs?"},"3b7187a7dd7b":{"compact":"The cabinet took up half of the citizens’ 82 climate ideas. Many were already planned.","mode":"new_lead","expanded":"How could the Dutch eat, shop and travel in ways that do less harm to the climate?"},"93aecaf3be16":{"compact":"Help poorer countries and invest in education at home, they said. Politicians disagreed.","mode":"new_lead","expanded":"What should Norway do with its oil money, for people now and in the future?"},"15a18fd15a79":{"compact":"Shoppers asked for simple color grades on the front of every food package.","mode":"new_lead","expanded":"What should shoppers be able to learn from a food package?"},"edd15cca2963":{"compact":"They agreed on 22 climate ideas. If they could do it, they said, politicians could too.","mode":"new_lead","expanded":"How could Sweden cut emissions in ways that outlast a change of government?"},"648b0572a3d9":{"compact":"Farmers and city people agreed on 126 ways to make food healthier and farming greener.","mode":"new_lead","expanded":"What food policy would give everyone in Switzerland healthy, fair and sustainable food by 2030?"},"1a0cad22c731":{"compact":"A hundred people wrote 172 climate ideas. A 2025 study found few being carried out.","mode":"new_lead","expanded":"How can Spain become safer and fairer in the face of climate change?"},"d7e6fa319033":{"compact":"Members told Parliament how to cut carbon fairly. The government answered only in part.","mode":"new_lead","expanded":"How should the UK stop adding to climate change by 2050?"},"0d6ea1da68cd":{"compact":"Armenians from many countries voted on how to stick together and bring more people home.","mode":"new_lead","expanded":"What should Armenians at home and around the world do together for their future?"},"ff2d5a0717ad":{"compact":"Residents asked for lessons on spotting false news and steady money for media watchdogs.","mode":"new_lead","expanded":"How should Kosovo deal with lies spread through the news and social media?"},"39c6eea90e85":{"compact":"Free lunch for every child topped the list. Parliament talked it over but didn’t act.","mode":"new_lead","expanded":"How far should the government go in shaping what people eat?"},"f5c3b156da9c":{"compact":"After a weekend of talk, the parties moved closer. A year later, most of that had faded.","mode":"new_lead","expanded":"What happens when Republicans and Democrats have time to hear each other out?"},"74de4bd896fb":{"compact":"Citizens wanted platforms held responsible for AI fakes. A scam-ad law followed.","mode":"new_lead","expanded":"Who should protect people from AI-made fakes and false information online: the platforms, the government, or both?"},"ac5239682388":{"compact":"Citizens cooled on adding a second house of parliament. Mongolia kept just one.","mode":"new_lead","expanded":"How should Mongolia change its constitution?"},"66a90733541d":{"compact":"Citizens voted to keep building two reactors. Work soon resumed.","mode":"new_lead","expanded":"Should South Korea finish two nuclear reactors it had already started building?"},"a712c84c7694":{"compact":"People in six countries said clean water and vaccines come first in saving antibiotics.","mode":"new_lead","expanded":"What should governments do as germs learn to survive the medicines that kill them?"},"f8292fbcb2c6":{"compact":"Which priorities Andorra should pursue first as it plans for 2050.","mode":"purpose_then_story","expanded":null},"11a477d6de21":{"compact":"Residents told their province how to save energy. Organizers saw little come of it.","mode":"new_lead","expanded":"How could a rural Belgian province make as much clean energy as it uses by 2050?"},"2a860b4e76e6":{"compact":"How Wallonia can organise care for older people fairly, on a tight budget.","mode":"purpose_then_story","expanded":null},"42d4a0535398":{"compact":"Residents said everyone should get a clinic near home, the way children get a school.","mode":"new_lead","expanded":"What should seeing a doctor or nurse be like for everyone in British Columbia?"},"13b71a68441c":{"compact":"They worked out a new way to elect Ontario’s leaders. Voters turned it down.","mode":"new_lead","expanded":"Should Ontario change the way it elects its lawmakers?"},"90c1c87d43c9":{"compact":"Citizens chose ranked voting and voters agreed. The government blocked the change.","mode":"new_lead","expanded":"Should Yukon change the way it elects its leaders?"},"66efd6c21326":{"compact":"They broke their advice into 154 steps. Local leaders answered in public and took 91.","mode":"new_lead","expanded":"How can nine towns just north of Paris use less energy?"},"70ce401fc35a":{"compact":"Residents wrote 41 ideas for their island. The region says 39 are in its draft plan.","mode":"new_lead","expanded":"How should people on Réunion live, farm and get around by 2050?"},"9e63984915a2":{"compact":"Twenty of 28 jurors said dying adults should be able to get help to end their lives.","mode":"new_lead","expanded":"Should the law in England let people get help to die?"},"402662b7540b":{"compact":"They had 60 ideas, from rent limits to a “House of Citizens,” which hasn’t happened.","mode":"new_lead","expanded":"What kind of country should Scotland be, and how should it be run?"},"6907c7dda12d":{"compact":"Forty residents described the Wales they want by 2050, with nature close to everyone.","mode":"new_lead","expanded":"What would Wales look like in 2050 if people and nature both did well?"},"7017c3c7366f":{"compact":"They made 85 decisions on health care. Residents still check what got done.","mode":"new_lead","expanded":"How can people in Zeeland, in the Netherlands, keep good health care within reach?"},"50ea010a023c":{"compact":"They want homes in empty buildings, safer bike routes and far more public toilets.","mode":"new_lead","expanded":"What would make a neighborhood a good place to live for everyone?"},"e544767afac4":{"compact":"Wrote a voter statement on Proposition 205, legalizing recreational marijuana.","mode":"purpose_then_story","expanded":null},"b8a7b3a752e1":{"compact":"Wrote a voter statement on Proposition 10, letting cities expand rent control.","mode":"purpose_then_story","expanded":null},"134d038bcab9":{"compact":"Wrote a voter statement on Proposition 105, labeling genetically modified food.","mode":"purpose_then_story","expanded":null},"a0596c6cb9b0":{"compact":"Citizens backed tolls and a tax on top incomes. The governor has ruled out tolls.","mode":"new_lead","expanded":"How can Connecticut rely less on property taxes without cutting schools and services?"},"fe49979bfd50":{"compact":"What schools should teach to prepare students for work and adult life.","mode":"purpose_then_story","expanded":null},"658b94cb068e":{"compact":"How to protect Nevada’s water supply as demand grows.","mode":"purpose_then_story","expanded":null},"eea8fa7de4c7":{"compact":"They chose to work on housing and schools: no evictions, and internet for every family.","mode":"new_lead","expanded":"How should Oregon recover from COVID, and who needs help most?"},"91638d4b004e":{"compact":"They agreed on 148 climate ideas, from clean transit and city trees to less plastic.","mode":"new_lead","expanded":"What should Washington State do about climate change?"},"ee0e15a01d6e":{"compact":"How to make it easier to get around Vilnius without a car.","mode":"new_lead","expanded":"The panel looked at daily access to services as well as public transport and connections at the city’s edges."},"74183d655524":{"compact":"Residents asked to add 10 seats to the city council. Voters may get to decide in 2028.","mode":"new_lead","expanded":"Is a 15-member council big enough for a city of nearly 4 million people?"},"new51-b85f3b062568":{"compact":"Who gets public housing? Residents said to look at more than income or an ID card.","mode":"new_lead","expanded":"Who should come first for public housing in Jakarta?"},"new51-b2fa5fe2c6b4":{"compact":"Put nature, trails and a bike park on the old stadium land, residents said. Voters agreed.","mode":"new_lead","expanded":"What should Fort Collins do with the land where Hughes Stadium stood?"},"new51-67fab6aa6969":{"compact":"How to make public spaces easier for everyone to share.","mode":"purpose_then_story","expanded":null},"new51-b587dba014e0":{"compact":"How to restore damaged land and protect farming livelihoods.","mode":"new_lead","expanded":"Soil erosion, saltwater intrusion and the loss of forests were threatening food and incomes in the North Bank Region."},"new51-87048d80a79e":{"compact":"How to make it easier for veterans and their families to get help.","mode":"purpose_then_story","expanded":null},"new51-772a0d77b74f":{"compact":"Residents said which council services matter most. The council accepted all 14 ideas.","mode":"new_lead","expanded":"What range and level of council services are people in Manningham prepared to pay for?"},"new51-32f8e6ad41a1":{"compact":"What local climate funding should pay for, from sanitation to coastal protection.","mode":"new_lead","expanded":"Residents considered public oversight of spending as well as what projects to fund."},"new51-a47cbfee7e93":{"compact":"They asked for shade, trees and less driving. The Israeli city listens differently now.","mode":"new_lead","expanded":"How should Israel’s desert resort city get ready for a hotter climate?"},"new51-fdaf132b2681":{"compact":"How climate funding could protect streams, reserves and local livelihoods.","mode":"new_lead","expanded":"The panel considered how residents could help plan for the Cuinarana marine reserve and monitor environmental problems."},"new51-34b92e557048":{"compact":"They wanted greener towns, better buses and help fixing up homes in this German state.","mode":"new_lead","expanded":"What should Saarland, one of Germany’s smallest states, do about the climate?"},"new51-e997cccb9fad":{"compact":"Which changes to travel, food, buildings, and nature residents would support.","mode":"purpose_then_story","expanded":null},"new51-6d6f7a379ab5":{"compact":"Residents set ten priorities for coping with heat and drought. All are in the city’s plan.","mode":"new_lead","expanded":"How do we survive in a warming Izmir?"},"new51-7750ea5231de":{"compact":"How the university could cut computing emissions and give people more say on climate.","mode":"purpose_then_story","expanded":null},"new51-6c06e5159898":{"compact":"New Zealand’s first climate assembly was started by the local Māori tribe.","mode":"new_lead","expanded":"How should Porirua get ready for a changing climate?"},"new51-ed6001aa24f5":{"compact":"Local towns and companies said yes to all 11 of their ideas for using less energy.","mode":"new_lead","expanded":"How could nine Basque towns use less energy and make more of their own?"},"md-e8bdfc200f07":{"compact":"How to get enough nutritious food to everyone while tackling climate change.","mode":"purpose_then_story","expanded":null},"md-090f9c3a144b":{"compact":"Clear warnings, lessons in school, leaflets at the door. EU advice took up many ideas.","mode":"new_lead","expanded":"How can Europe help everyone get ready for the next disaster?"},"md-d6589ab209cf":{"compact":"Europeans asked for decisions that are fair to every age and to those not yet born.","mode":"new_lead","expanded":"How can the European Union be fair to people of all ages, and to those not yet born?"},"md-87bb9fe891b0":{"compact":"People from every EU country said what its next long-term budget should pay for.","mode":"new_lead","expanded":"What should the European Union spend its money on after 2027?"},"md-de39dc70a76d":{"compact":"How Europeans could have more say between elections.","mode":"new_lead","expanded":"Working groups compared ways to build civic knowledge and make institutions answer public input."},"md-084dd93d671d":{"compact":"They agreed on the threats, but split on whether staying neutral keeps Austria safe.","mode":"new_lead","expanded":"What is Austria up against, and how should it keep people safe?"},"md-5c812a4f4aba":{"compact":"They told a big bank how to go digital safely. It answered every point and changed a setting.","mode":"new_lead","expanded":"How can a bank go digital and still be safe and human?"},"md-d9cbb5892e32":{"compact":"How to improve pigs’ living conditions while weighing costs for pig farmers.","mode":"purpose_then_story","expanded":null},"md-7adbc7ea57f0":{"compact":"How Finland could restore nature and share the cost.","mode":"new_lead","expanded":"The panel advised on Finland’s response to the EU’s Nature Restoration Regulation."},"md-b69692a6714f":{"compact":"How homes can shift electricity use without squeezing people already struggling with bills.","mode":"new_lead","expanded":"Members looked at whether households could use electricity at less expensive times."},"md-ed9d47a54758":{"compact":"How people could have more say in French government between elections.","mode":"purpose_then_story","expanded":null},"md-b7da7b556302":{"compact":"They redesigned children’s days. So far the minister backs one idea: later mornings.","mode":"new_lead","expanded":"How should France organize children’s days around what children need?"},"md-34794244169b":{"compact":"Citizens questioned lawmakers about joining the EU, then voted on their own advice.","mode":"new_lead","expanded":"What would joining the European Union change for people in Montenegro?"},"md-fb2054ccff85":{"compact":"They wanted a car-free square, safer paths and empty buildings put back to use.","mode":"new_lead","expanded":"What would get this Austrian town ready for climate change?"},"md-d985f5a40dc0":{"compact":"What the city could change about everyday life to support mental health.","mode":"purpose_then_story","expanded":null},"md-8778f48c554b":{"compact":"With power often out, neighbors’ top demand was making private generators obey the law.","mode":"new_lead","expanded":"How could neighbors in Hamra, Beirut, get cleaner power that they can afford?"},"md-7d582e9dd60f":{"compact":"They wanted clean energy to be fair to everyone. The council took all but one idea.","mode":"new_lead","expanded":"How can Tilburg switch to clean energy in a way that’s fair to everyone?"},"md-eb57bc61de7a":{"compact":"How to make new neighbourhoods work for residents and local shops.","mode":"purpose_then_story","expanded":null},"md-b2f09d6230cd":{"compact":"Residents agreed on 35 ideas for how the county uses AI. The council is weighing them.","mode":"new_lead","expanded":"How should a county government in Washington State use AI, if at all?"},"audit75-budapest-women-district6-2025":{"compact":"They asked for brighter streets, clean toilets and help at home. The mayor said yes.","mode":"new_lead","expanded":"How could this part of Budapest work better for women?"},"audit75-bogota-cundinamarca-2025":{"compact":"Which projects the Bogotá–Cundinamarca regional government should put first.","mode":"purpose_then_story","expanded":null},"jp-backfill-gifu-2025":{"compact":"What households, businesses, and the city could do together to cut emissions.","mode":"purpose_then_story","expanded":null},"gavle-climate-council-2026":{"compact":"How to cut emissions from everyday trips.","mode":"purpose_then_story","expanded":null},"gm-live-well-citizens-assembly-2026":{"compact":"How residents could get more say over services and support in their neighbourhoods.","mode":"purpose_then_story","expanded":null},"sfb-737":{"compact":"Citizens designed a new voting system. It won 57.7% but needed 60%.","mode":"new_lead","expanded":"Should British Columbia change how it elects its legislature?"},"sfb-27":{"compact":"Citizens wanted cars off the square in 2001. A 2026 rebuild has closed it to cars.","mode":"new_lead","expanded":"What should happen to a busy square in the middle of Osnabrück?"},"sfb-195":{"compact":"Citizens wanted help for everyone hurt in a crash, at fault or not. It’s now law.","mode":"new_lead","expanded":"If you’re hurt in a car crash, should you get help even if it was your fault?"},"sfb-1007":{"compact":"After a deadly flood, citizens asked for a city help line. They got one.","mode":"new_lead","expanded":"How can Gdańsk get ready for the next big downpour?"},"e79ab1cb78d7":{"compact":"Citizens wanted a cleaner city. The council backed all 32 of their ideas.","mode":"new_lead","expanded":"How can Mostar clean up its streets and look after its public spaces?"},"16d5e5832e45":{"compact":"Citizens said keep the annual fair. The city is building its plans on their advice.","mode":"new_lead","expanded":"What should Petaluma do with 55 acres of fairgrounds in the middle of town?"},"md-841d8983ddb1":{"compact":"Citizens wanted a greener, livelier old town. The city has made a start.","mode":"new_lead","expanded":"What would make Villach’s old town a better place to spend time?"},"sfb-1969":{"compact":"Citizens asked for better disaster drills and buses. The city followed up.","mode":"new_lead","expanded":"How can Tajimi be ready for disasters and bring neighbors closer together?"},"sfb-1638":{"compact":"Most said patients with jobs shouldn’t be treated first.","mode":"new_lead","expanded":"When health money is tight, who and what should come first?"},"new51-a688025e7b2d":{"compact":"Residents proposed higher council pay and clear rules on attendance. Voters said yes.","mode":"new_lead","expanded":"How should Lexington, Kentucky, pay its council members, and how often should it review its basic rules?"},"md-9d0ee6b334c7":{"compact":"Residents checked where public money went. Some saw better spending, but reform stalled.","mode":"new_lead","expanded":"Is the money meant for schools, clinics and roads in Salima, Malawi, reaching the people it is for?"},"sfb-210":{"compact":"Residents helped shape the city’s first 10-year budget plan. Council used most ideas.","mode":"new_lead","expanded":"What should Melbourne spend its money on over the next ten years, and how should it pay for it?"},"md-ba79eb9c7aaa":{"compact":"Citizens backed 45 steps toward gender equality. Voters turned down two changes.","mode":"new_lead","expanded":"What would it take for women and men to be treated equally in Ireland?"},"redistricting-michigan-2020":{"compact":"Citizens, not politicians, drew the voting districts. A court later ordered fixes.","mode":"new_lead","expanded":"Who should draw the lines that decide which voters elect which politicians?"},"sfb-388":{"compact":"Citizens wanted a smaller council. It said no, then trimmed itself by two seats.","mode":"new_lead","expanded":"How big should the council be in this rural Ontario county?"},"md-793cfaf76753":{"compact":"Residents wanted trees, solar power and public control of buses. Some has begun.","mode":"new_lead","expanded":"How can South Yorkshire tackle climate change and make daily life better too?"},"sfb-1034":{"compact":"Citizens wanted easier ways to be heard. The city tried a new online survey tool.","mode":"new_lead","expanded":"How can local government in Red Wing, Minnesota, work better for the people who live there?"},"sfb-395":{"compact":"They wanted affordable homes, a plaza and limits on height. The height limit lost out.","mode":"new_lead","expanded":"How should an old Vancouver neighborhood grow without losing its character or pricing people out?"},"md-23eef9e6dbe6":{"compact":"Most members backed medical help to die, with limits. It became law three years later.","mode":"new_lead","expanded":"Should people who are dying in France be allowed to get help to end their lives?"},"dip-quintanilla-school-2014":{"compact":"Students drew their leaders by lottery. They won cheaper bus rides and a library.","mode":"new_lead","expanded":"What happens when a school stops electing its student leaders and draws names instead?"},"md-1edb17203404":{"compact":"Parisians picked by lottery propose new city policies. The council has passed all three sets.","mode":"new_lead","expanded":"What do Parisians want to change when they can bring their own ideas to the city council?"},"md-d20ba940bf26":{"compact":"In wartime Ukraine, residents planned better trash sorting. The city started a trial.","mode":"new_lead","expanded":"How can a small Ukrainian city deal better with its garbage?"},"e1460fb3e0a9":{"compact":"Neighbors help run this art gallery. They got its outdoor art display taken down.","mode":"new_lead","expanded":"What changes when local people get a real say in running an art gallery?"},"md-784458282b64":{"compact":"Residents wanted better care homes and better care jobs. Care workers’ pay rose about 12%.","mode":"new_lead","expanded":"How can care be made better for the people who need it and the people who provide it?"},"sfb-589":{"compact":"They backed 15 ideas for fixing politics. Three became law, and four did in part.","mode":"new_lead","expanded":"After a crisis of trust in politics, what rules should change?"},"new51-a7bf61d2bb69":{"compact":"Citizens wanted tax-free repairs and a ban on “3 for 2” deals. The government held off.","mode":"new_lead","expanded":"How could Norwegians buy less stuff and still live well?"},"md-a29e3a4d0ae4":{"compact":"People from around the world wrote a climate plan. A study found little effect on policy.","mode":"new_lead","expanded":"How can the world deal with climate change in a way that is fair and works?"},"39afb7415bea":{"compact":"Residents all backed turning wastewater into drinking water. A test plant was built.","mode":"new_lead","expanded":"Where should Auckland get more drinking water after 2040?"},"sfb-1164":{"compact":"Citizens weighed changes to the constitution. Some lawmakers never heard about it.","mode":"new_lead","expanded":"What would Icelanders change in their constitution after two days of discussion?"},"sfb-1292":{"compact":"They wanted citizens’ assemblies, referendums and a lobbyist list. The list is now law.","mode":"new_lead","expanded":"How could ordinary people have more say between elections in Germany?"},"sfb-909":{"compact":"Residents chose 55 ways to clean the air. Four years on, a watchdog counted 7 done.","mode":"new_lead","expanded":"What should Lublin do so people can breathe clean air?"},"new51-096abb39e6f6":{"compact":"Residents had 22 ideas to prevent youth homelessness. The county backed eight.","mode":"new_lead","expanded":"What would keep young people in Central Oregon from becoming homeless?"},"redistricting-austin-2021":{"compact":"Residents, not politicians, redrew the city’s voting districts. The map lasts ten years.","mode":"new_lead","expanded":"Who should draw the lines for city council elections: politicians or residents?"},"md-9642785e4815":{"compact":"Citizens said how to get tourists to stay longer. Two years later the city adopted a plan.","mode":"new_lead","expanded":"How can Mostar get visitors to stay longer, so the city gains more from them?"},"md-0ff244cc4d8f":{"compact":"Citizens said to fix what the city already has first, and rely less on property tax.","mode":"new_lead","expanded":"What should Wellington spend money on, and where should the money come from?"},"md-bc2ad01167d7":{"compact":"They backed 43 ideas, from safer streets to underground trams. The trams were dropped.","mode":"new_lead","expanded":"How could people in Kraków get around more easily without a car?"},"md-baf1ab820074":{"compact":"Citizens said daily needs should be a short walk away. It’s now in Boulder’s 20-year plan.","mode":"new_lead","expanded":"What should be within a 15-minute walk of every home in Boulder?"},"md-ae64e8d65c75":{"compact":"Citizens wanted shared homes and more places to meet. The city built its plan on their ideas.","mode":"new_lead","expanded":"What would help people grow old well in ’s-Hertogenbosch?"},"new51-e045e55e231a":{"compact":"Citizens wanted a greener, livelier town center. A plaza and new bus station are planned.","mode":"new_lead","expanded":"What should Romsey do with the area around its bus station?"},"new51-ffeffa2c51e8":{"compact":"They wanted warmer homes, solar panels and safer cycling. Hundreds of homes got work.","mode":"new_lead","expanded":"How could this part of London stop adding to climate change?"},"audit75-decatur-charter-2025":{"compact":"They went through all of the city’s rules. From 2027, voters will choose the mayor.","mode":"new_lead","expanded":"How should Decatur, Georgia, update the rules for its city government?"},"sfb-338":{"compact":"After two days of debate, 91% said reuniting with North Korea was needed, up from 72%.","mode":"new_lead","expanded":"Should South Korea reunite with the North, even if it costs a lot?"},"sfb-38":{"compact":"Two groups of residents split over building on farm fields. Then the town voted to save them.","mode":"new_lead","expanded":"Should Weinheim build a business park on farmland called Breitwiesen?"},"new51-8173d867234a":{"compact":"They had seven ideas, from better transit to cleaner heating. An advice office opened.","mode":"new_lead","expanded":"How can Miskolc clean up its air?"},"md-74301025a341":{"compact":"Members couldn’t agree on a town police force. Rezé put it to a vote, and 72% said yes.","mode":"new_lead","expanded":"How could Rezé help people feel safer, and does it need its own police force?"},"sfb-1275":{"compact":"After two days of debate, 59% wanted a bill of rights. Australia’s first took effect in 2004.","mode":"new_lead","expanded":"Should Canberra and the territory around it have a bill of rights?"},"sfb-1083":{"compact":"Citizens gave this part of London 17 climate ideas. The council built its plan around them.","mode":"new_lead","expanded":"What can Camden, in London, do about climate change?"},"new51-fc057f066b4a":{"compact":"They had 56 climate ideas, including fewer cars and fewer visitors. Most stalled.","mode":"new_lead","expanded":"What should Mallorca do about climate change before 2030?"},"md-03df7fbcbf23":{"compact":"They had 159 ideas for saving nature. The boldest, a public vote, hasn’t happened.","mode":"new_lead","expanded":"What should Ireland do to stop losing its wildlife?"},"sfb-1771":{"compact":"Let people vote for a party or a person, citizens said. The government is still thinking.","mode":"new_lead","expanded":"Should Dutch voters have more say over which candidates get into parliament?"},"sfb-275":{"compact":"Residents refused to approve a sewage sludge test on a local farm. The test never happened.","mode":"new_lead","expanded":"Should Rutgers University be allowed to test spreading sewage sludge on its farm?"},"sfb-1392":{"compact":"They talked about buses, parks and the library. Cheaper rides for seniors came later.","mode":"new_lead","expanded":"What should Toyoyama, a small Japanese town, put in its next long-term plan?"},"sfb-58":{"compact":"Jurors rated Arne Carlson best on the issues. He won, after losing his party’s primary.","mode":"new_lead","expanded":"Which candidate for governor of Minnesota had the best answers on the issues?"},"sfb-61":{"compact":"Two juries scored Arlen Specter and Lynn Yeakel on the issues. The IRS later objected.","mode":"new_lead","expanded":"Who had the better plans for Pennsylvania: Senator Arlen Specter or his challenger, Lynn Yeakel?"},"sfb-64":{"compact":"Twenty-four citizens questioned all five candidates for governor, live on public radio.","mode":"new_lead","expanded":"Where did the candidates for governor of Pennsylvania stand on jobs, schools and crime?"},"sfb-69":{"compact":"Raise more from higher incomes and slow health and school spending, the jury said.","mode":"new_lead","expanded":"How should Minnesota pay its bills as people get older and federal money shrinks?"},"sfb-73":{"compact":"Don’t let growth outrun the county, residents said. Their ideas went into its long-term plan.","mode":"new_lead","expanded":"How should Dakota County, Minnesota, handle 140,000 more people by 2020?"},"sfb-71":{"compact":"Let people choose who makes their power, the jury said. A state plan later left that out.","mode":"new_lead","expanded":"Should Minnesotans be able to choose their electric company?"},"sfb-1713":{"compact":"Residents asked for a three-story building on the market square. One opened 20 years later.","mode":"new_lead","expanded":"What should Meiningen, in eastern Germany, do with its town center and market square?"},"sfb-104":{"compact":"In 1997, Danes said working from home should be a choice, and only one to three days a week.","mode":"new_lead","expanded":"What happens when people can do their jobs from home?"},"sfb-74":{"compact":"Fix the middle school first, residents said. Five months later, voters approved a school tax.","mode":"new_lead","expanded":"What do the schools in Orono, Minnesota, need, and how should the district pay for it?"},"sfb-1545":{"compact":"Two-thirds said no to the world’s nuclear waste. The plan was dropped the next year.","mode":"new_lead","expanded":"Should South Australia store other countries’ nuclear waste for money?"},"sfb-1012":{"compact":"Residents picked by lottery could propose citywide votes. New leaders shut it down.","mode":"new_lead","expanded":"What if residents kept an eye on city hall and could put ideas to a citywide vote?"},"sfb-2207":{"compact":"Residents proposed public works, then the whole town could vote, even 16-year-olds.","mode":"new_lead","expanded":"Which public works should this Italian town pay for first?"},"new51-3b35170f2fe0":{"compact":"They wrote 52 ideas for a greener region, then asked everyone who lives there to vote.","mode":"new_lead","expanded":"What should this region of southern France do to become greener and fairer?"},"md-d4e2f00241e3":{"compact":"Lessons from lockdown became 102 promises. A year later, 29 of them were done.","mode":"new_lead","expanded":"What did Covid teach greater Nantes, and what should change because of it?"},"f140ed354589":{"compact":"Twenty residents wrote a two-page guide to the climate law for every voter in town.","mode":"new_lead","expanded":"What did voters need to know before deciding on Switzerland’s climate law?"},"sfb-1642":{"compact":"Citizens helped pick 38 projects for the budget, from dust masks to safer restrooms.","mode":"new_lead","expanded":"Which ideas from the public should go into South Korea’s national budget?"},"new51-ca35a69ce652":{"compact":"Residents made 24 climate proposals. The city approved them all, but only six in full.","mode":"new_lead","expanded":"How can Bologna cut its emissions and get ready for a hotter, wetter climate?"},"new51-0089a61360d4":{"compact":"They wanted help with greener homes, climate lessons and car chargers at the stations.","mode":"new_lead","expanded":"How can this Danish town stop adding to climate change, and get ready for what’s coming?"},"md-77469575e8d1":{"compact":"Lock the bins to outsiders, residents said, but don’t charge per bag. The city agreed.","mode":"new_lead","expanded":"How could Arnhem throw away less?"},"sfb-394":{"compact":"Residents mostly liked the region’s plan, but wanted less driving and better transit.","mode":"new_lead","expanded":"What would residents change in Halton Region’s plan for the next four years?"},"sfb-77":{"compact":"Build a new elementary school, residents said. It opened ten years and many votes later.","mode":"new_lead","expanded":"What should Chatfield, Minnesota, do about its aging school buildings?"},"sfb-117":{"compact":"If the dead person left no word, let the family decide, citizens said. The law did just that.","mode":"new_lead","expanded":"Who should decide whether a person’s organs can be donated after death?"},"sfb-79":{"compact":"Citizens should check ballot measures for voters, the jury said. Oregon later made it law.","mode":"new_lead","expanded":"Could a panel of ordinary citizens help voters make sense of ballot measures?"},"sfb-108":{"compact":"Citizens said too little was known to charge drivers by the mile. Denmark later dropped it.","mode":"new_lead","expanded":"Should drivers in Denmark pay by how far, where and when they drive?"},"sfb-81":{"compact":"Most jurors called climate change very serious. Clean energy topped their list of fixes.","mode":"new_lead","expanded":"How serious is climate change, and what should the United States do about it?"},"sfb-109":{"compact":"Genetic tests should be free if a doctor sends you, Danes said. Others should pay.","mode":"new_lead","expanded":"Who should get genetic tests, who should pay, and who gets to see the results?"},"sfb-270":{"compact":"Residents wanted a say before modified crops are grown. Their town showed no interest.","mode":"new_lead","expanded":"What should be weighed before genetically modified crops are grown in Belgium?"},"sfb-153":{"compact":"Protect the people in medical studies and list every study in public, Swiss citizens said.","mode":"new_lead","expanded":"What rules should protect people who take part in medical research?"},"sfb-1715":{"compact":"Residents wanted visible police and more for young people. Some said they heard little back.","mode":"new_lead","expanded":"What would cut down on anti-social behavior in this part of Liverpool?"},"sfb-1011":{"compact":"About 300 people spent a day on ideas for Madrid. Two made it to the citywide vote.","mode":"new_lead","expanded":"What should Madrid do with €100 million?"},"sfb-1907":{"compact":"About 200 residents took on 65 topics. The city wrote back about their ideas, one by one.","mode":"new_lead","expanded":"What should the Japanese city of Odawara work on over the next 12 years?"},"sfb-2180":{"compact":"Most of the winning projects got built. A newspaper asked how random the lottery was.","mode":"new_lead","expanded":"How should this Italian town spend €500,000?"},"sfb-2201":{"compact":"Neighbors of a port and its factories asked for cleaner air. Officials promised a plan.","mode":"new_lead","expanded":"How can people who live beside a busy port and its factories get cleaner air?"},"new51-19979c738d25":{"compact":"They had nine ideas to keep small farms going. There’s now grant money for two of them.","mode":"new_lead","expanded":"How can small farms survive, and help with climate change too?"},"md-a509dc219626":{"compact":"Their council said yes to 241 of 246 climate ideas. Most were already in the works.","mode":"new_lead","expanded":"How can the Grenoble area cut pollution without making life harder for people with less money?"},"md-5af156611e4e":{"compact":"Slower streets won by a slim margin. A year later the whole village slowed down.","mode":"new_lead","expanded":"How do you make a town’s streets safer and still easy to get around?"},"redistricting-santa-clara-2021":{"compact":"Names came out of a bingo cage. The council passed their voting map unanimously.","mode":"new_lead","expanded":"Who should draw the lines that decide which voters elect which council member?"},"3e29bb48737b":{"compact":"New members are drawn for each topic, and the government answers. Now: digital life.","mode":"new_lead","expanded":"How can Brussels do its part on the climate without leaving anyone behind?"},"sfb-158":{"compact":"Residents redesigned a busy street. Every party backed it, and the city rebuilt it.","mode":"new_lead","expanded":"How should Graz calm the traffic on a street in its old center?"},"sfb-1009":{"compact":"They agreed on 39 ways to give people more say. We haven’t found what came of them.","mode":"new_lead","expanded":"How can more people in Gdańsk get a say in their city?"},"sfb-1311":{"compact":"Nineteen neighbors pictured a calmer town center. Their ideas fed a ten-year plan.","mode":"new_lead","expanded":"What would make life better in Kremsmünster, now and for years to come?"},"sfb-1313":{"compact":"More than 30 residents worked on a plan for their villages. The council adopted it.","mode":"new_lead","expanded":"What should Oberneukirchen and its villages be like in the years ahead?"},"sfb-2236":{"compact":"They chose how six Italian towns should collect trash. Local leaders made it official.","mode":"new_lead","expanded":"What should Valdera be like by 2020, and how should six of its towns collect trash?"},"md-fe1fc66f4ab2":{"compact":"They asked for a bigger say for neighborhoods. The mayor accepted 48 of their 90 ideas.","mode":"new_lead","expanded":"How can Rijeka’s neighborhoods get a bigger say in running the city?"},"md-a960850fe188":{"compact":"Each year 35 residents went over city business and helped run a €700,000 budget.","mode":"new_lead","expanded":"How can ordinary residents keep an eye on city hall?"},"md-c7c72fceab0d":{"compact":"The council took most of their ideas on trash, but set aside the ones about pricing.","mode":"new_lead","expanded":"How can Amersfoort throw away less, and would it help to charge people by the amount?"},"md-7fdbcdd298dd":{"compact":"They had 25 ideas for cutting waste. The city council said yes to 23 of them.","mode":"new_lead","expanded":"How can Groningen throw away less, for good?"},"md-b44269953e10":{"compact":"They were asked for ideas that cost nothing. The council then put up €40,000 for two.","mode":"new_lead","expanded":"How can people in Nieuwegein live healthy, happy lives together?"},"md-f26302a40bc7":{"compact":"They backed 33 ways to clean up the air. The city council said yes to 19, unanimously.","mode":"new_lead","expanded":"What could Skopje do to make its air cleaner?"},"audit75-zuidholland2023":{"compact":"The province took up most of their 113 ideas on homes, farmland and traffic.","mode":"new_lead","expanded":"What should change in South Holland?"},"md-59b3a714ff87":{"compact":"They wanted a friendlier, greener town center. The redone town square opened in 2026.","mode":"new_lead","expanded":"What would make the center of Heerenveen a better place to live, work and visit?"},"sfb-238":{"compact":"They wanted Perth to grow around local centers. The plan they started was scaled back.","mode":"new_lead","expanded":"Where should new homes, shops and jobs go as Perth grows?"},"sfb-363":{"compact":"They wrote 22 points to guide growth. We haven’t found what the ministers did with them.","mode":"new_lead","expanded":"What should matter most in deciding what gets built in Walloon Brabant?"},"sfb-1200":{"compact":"They worried most about the price of a home. They also wanted better ways to get around.","mode":"new_lead","expanded":"What does Vorarlberg need to stay a good place to live?"},"sfb-1329":{"compact":"They wanted easier transit, better bike lanes and slower cars. Speed limits came down.","mode":"new_lead","expanded":"How do you want to get around Brussels in 2030?"},"sfb-1551":{"compact":"Schools came first, with free learning for all. We haven’t found what the state did.","mode":"new_lead","expanded":"What should Bavaria’s government put first in the years ahead?"},"sfb-1789":{"compact":"They said yes to genetically modified food, with strict rules. Parliament backed them.","mode":"new_lead","expanded":"Should genetically modified food be allowed, and on what terms?"},"sfb-1809":{"compact":"They had 40 ideas for a cleaner town. We haven’t found how many were put to use.","mode":"new_lead","expanded":"What would keep Enghien’s streets free of trash?"},"sfb-1823":{"compact":"They had ideas for better buses and shared taxis. The city gave an answer to every one.","mode":"new_lead","expanded":"How could people in Tajimi get around if they couldn’t drive?"},"sfb-1954":{"compact":"The mayor was shocked how little they’d heard from city hall. New rules followed.","mode":"new_lead","expanded":"How can residents make themselves heard in Higashimurayama?"},"sfb-2179":{"compact":"They drew up 21 projects. Voters chose the ones for schools, and the town built them.","mode":"new_lead","expanded":"How should this Italian town spend €400,000?"},"sfb-2223":{"compact":"They wanted a children’s mountain camp back, not new stands at a little-used field.","mode":"new_lead","expanded":"What should Rosignano do with €1.07 million of its 2013 budget?"},"new51-10b50113b7b2":{"compact":"They want business lessons in school and places to meet, so young people will stay.","mode":"new_lead","expanded":"How can Rivne be a place where young people want to stay and build a future?"},"new51-ef22a5aaa3fe":{"compact":"They had 26 ideas, from tiny parks to repair help. Politicians split over the group.","mode":"new_lead","expanded":"How can Malmö move faster on climate change, in a way that’s fair to everyone?"},"new51-d06ed5892c1d":{"compact":"They had 104 ideas for greener daily life. Geneva said later that 44 were in the works.","mode":"new_lead","expanded":"What could people in Geneva change in everyday life to help the climate?"},"new51-10ed938c6083":{"compact":"The city said yes to 29 of their 34 ideas, including shuttle buses at the edge of town.","mode":"new_lead","expanded":"What should Barcelona do about climate change?"},"new51-4e2c6df2eecd":{"compact":"They passed 24 ideas on traffic and heating. Higher parking fees for big cars lost.","mode":"new_lead","expanded":"How can Stuttgart cut pollution from traffic and heating?"},"new51-3cbc1b470391":{"compact":"They wanted everyone to have a way to keep cool. Schools are trying out ceiling fans.","mode":"new_lead","expanded":"How should Greater Lyon get ready for hotter summers?"},"md-cd27a901cf57":{"compact":"They wanted drug use treated as a health issue. The government went part of the way.","mode":"new_lead","expanded":"What should Ireland do about the harm drugs cause?"},"md-1541db01d0a0":{"compact":"They wanted places to drop off rubble and fairer work for the people who sort trash.","mode":"new_lead","expanded":"How can Francisco Morato handle its trash and give everyone basic sanitation?"},"md-f15f5b1d57a9":{"compact":"They passed 15 ideas for cleaner streets. Sensors for full containers are now going in.","mode":"new_lead","expanded":"How can Amsterdam get its streets clean and keep them that way?"},"md-3659ae07ea22":{"compact":"They said yes to solar and no to big windmills. The town council took their advice.","mode":"new_lead","expanded":"How can the island of Texel make sure it always has enough energy?"},"md-2e2c3593c35c":{"compact":"Their ideas helped start a mental health plan. A new government replaced it a year later.","mode":"new_lead","expanded":"How should the Valencia region care for people with mental illness or addiction?"},"jp-backfill-suginami-tokyo-2024":{"compact":"They had 33 climate ideas, from sharing things to making compost. A few have begun.","mode":"new_lead","expanded":"How can Suginami, part of Tokyo, stop adding to climate change by 2050?"},"c776878c23bd":{"compact":"They wanted a cleaner river and places to heal. The city has started on its parks.","mode":"new_lead","expanded":"How can Zviahel’s parks and riverside help people come together and recover?"},"sfb-30":{"compact":"They went over the city’s whole plan and asked for more bridges. The city said not yet.","mode":"new_lead","expanded":"What should be in Regensburg’s plan for its future?"},"sfb-204":{"compact":"They said fix what’s dangerous first, then town roads. Roads got the most money.","mode":"new_lead","expanded":"What should Byron Shire repair first, and where should the money come from?"},"sfb-232":{"compact":"Twelve residents settled a long fight over a highway exit. One had come to lobby.","mode":"new_lead","expanded":"Should the Reid Highway exit at Everingham Street stay open?"},"sfb-346":{"compact":"They put warm schools ahead of a metro. The mayor told the city to follow their order.","mode":"new_lead","expanded":"Which of 14 big projects should Mongolia’s capital borrow money for first?"},"712d0711bfe6":{"compact":"Make museums fun and truly Birmingham, they said. A show on Ozzy Osbourne was a hit.","mode":"new_lead","expanded":"What should Birmingham’s museums be, and who should they be for?"},"zviahel-cycling-2026":{"compact":"Lights at crosswalks, safer routes and lessons for riders came out on top.","mode":"new_lead","expanded":"How can Zviahel make cycling safe, easy and good for the whole city?"},"pp-14734":{"compact":"Tell human stories, pick art boldly, reach past London. Members will advise until 2030.","mode":"new_lead","expanded":"What should Britain’s National Gallery be for the people who own it?"},"pp-14842":{"compact":"Build the tram north, but on a different route, residents said. It’s still waiting.","mode":"new_lead","expanded":"Where should a new tram line run through northern Strasbourg?"},"pp-13571":{"compact":"Argentina’s first climate assembly offered 54 ideas, from school lessons to flood plans.","mode":"new_lead","expanded":"How should an Argentine beach city deal with climate change?"},"pp-14371":{"compact":"Make trade work for the climate, 59 people said: cleaner imports, deals and buying.","mode":"new_lead","expanded":"How should Britain trade with the world while cutting pollution?"},"pp-13253":{"compact":"About 25 residents give away 400,000 francs a round. In 2026 they chose 38 projects.","mode":"new_lead","expanded":"What happens when ordinary people decide which art gets paid for?"},"pp-6240":{"compact":"Residents set the rules, heard the pitches and chose 13 community groups to fund.","mode":"new_lead","expanded":"Who should decide which neighborhood projects get money?"},"pp-6226":{"compact":"Berliners asked for better streets, parks, rents and news. A new city office followed.","mode":"new_lead","expanded":"What would people in seven Berlin neighborhoods change where they live?"},"pp-6948":{"compact":"Label each product’s impact, reward green firms, back small farms, a coal region said.","mode":"new_lead","expanded":"Could a coal region build an economy on plants instead of fossil fuels?"},"pp-4334":{"compact":"Two panels ranked city services and building plans. The council used both in its budget.","mode":"new_lead","expanded":"What should an Australian city spend on, and where should it cut?"},"pp-5928":{"compact":"Cut pollution first, three state panels said, with more sun and wind and less coal.","mode":"new_lead","expanded":"Where should Australia get its energy?"},"pp-2635":{"compact":"Yes to storing blood and tissue for research, Tasmanians said, if people stay protected.","mode":"new_lead","expanded":"Should Tasmania keep a store of people’s blood and tissue for medical research?"},"pp-7595":{"compact":"After a weekend with experts, 70 Finns leaned a little more toward clear COVID rules.","mode":"new_lead","expanded":"How far should a country go to stop a virus?"},"pp-6807":{"compact":"Safer walking, more bike lanes, better buses: residents’ ideas helped shape a city plan.","mode":"new_lead","expanded":"How could more people in Amiens leave the car at home?"},"pp-6815":{"compact":"Habits alone won’t do it, 35 residents said. Their ideas fed the region’s climate plan.","mode":"new_lead","expanded":"What would it take for a whole region of France to cut its pollution?"},"pp-753":{"compact":"They wanted good jobs, help for those who can’t work, and more say in government.","mode":"new_lead","expanded":"What kind of country do Canadians want to live in?"},"pp-739":{"compact":"Act now on nuclear waste, but leave room to change. Canada chose a step-by-step plan.","mode":"new_lead","expanded":"What should Canada do with waste that stays dangerous for thousands of years?"},"pp-741":{"compact":"Good services wherever you live, and proof of results. The premiers’ panel cited them.","mode":"new_lead","expanded":"How should Canada share money between richer and poorer provinces?"},"pp-1109":{"compact":"Put urgent need first and never judge by age, they said. Settle it openly, not quietly.","mode":"new_lead","expanded":"When there isn’t enough medical care for everyone, who should come first?"},"pp-5107":{"compact":"Get farms, water and people ready, they said. Now the town is a climate leader.","mode":"new_lead","expanded":"How should a Minnesota farm county get ready for a changing climate?"},"pp-5822":{"compact":"Clinton and Trump voters spent a day together. Most came to see the other side’s reasons.","mode":"new_lead","expanded":"Could Clinton and Trump voters understand each other five days before the election?"},"sfb-390":{"compact":"Use the card for health records and licenses, they said, but never to pay for things.","mode":"new_lead","expanded":"What should British Columbia let people do online with a government ID card?"},"sfb-975":{"compact":"They asked for plain facts, offices close to home, and a voice for towns that merge.","mode":"new_lead","expanded":"What should the German state of Thuringia think about before it merges its towns and counties?"},"sfb-1132":{"compact":"Waste, transport, homes, nature. The borough built its ten-year climate plan around it.","mode":"new_lead","expanded":"How can this part of London stop adding to climate change by 2030?"},"sfb-1174":{"compact":"They wanted an easy walk from downtown to the lake. The site is still a parking lot.","mode":"new_lead","expanded":"What should Bregenz build on the empty land between its downtown, its station and Lake Constance?"},"sfb-1210":{"compact":"Over 1,000 people asked for it. The state later leaned on it for a new farm plan.","mode":"new_lead","expanded":"How should farming change in this Austrian state?"},"sfb-1242":{"compact":"They wanted a home for concerts, classes and weddings. It got too expensive.","mode":"new_lead","expanded":"What should this Austrian town do with an old villa it owns?"},"sfb-1243":{"compact":"Fewer cars, homes people can afford, and places to meet without spending money.","mode":"new_lead","expanded":"What would make this Italian village a better place to live?"},"sfb-1299":{"compact":"Fourteen people started the conversation. A year later the village had a plan.","mode":"new_lead","expanded":"What should life be like in this lakeside village in the years ahead?"},"sfb-1685":{"compact":"Hundreds of residents set their own agenda. Three ideas made it to the city council.","mode":"new_lead","expanded":"What do the people of this Dutch city want to do together?"},"sfb-1694":{"compact":"They voted on 21 steps toward clean energy, from bikes to solar, and passed 13.","mode":"new_lead","expanded":"How can this part of the Netherlands make as much energy as it uses?"},"sfb-1774":{"compact":"Faster buses, warmer homes, fewer cars, and new taxes only if the city shows its books.","mode":"new_lead","expanded":"What should Toronto do next to cut the pollution that’s warming the planet?"},"sfb-1824":{"compact":"A walkable city, a life without cars, less waste: how residents pictured their future.","mode":"new_lead","expanded":"What should Sapporo’s environment be like in 2050?"},"sfb-1841":{"compact":"Their first step toward a safe, clean city: get along with the people next door.","mode":"new_lead","expanded":"How can we make Hino, a city in western Tokyo, safer and cleaner?"},"sfb-1881":{"compact":"They called their city gloomy, then talked about what they could do to fix it.","mode":"new_lead","expanded":"What would make Chikusei, a city north of Tokyo, a place people want to be?"},"sfb-1908":{"compact":"It asked how neighbors could get to know each other, and began years of discussions.","mode":"new_lead","expanded":"How can people in this seaside city get to know their neighbors and take part in city life?"},"sfb-1931":{"compact":"Beaches, soccer, an old shrine: what’s special here, and how can they show it off?","mode":"new_lead","expanded":"What’s special about Kashima, and what can residents do to show it off?"},"sfb-1963":{"compact":"A railroad took too much of their river for power. They talked about bringing it back.","mode":"new_lead","expanded":"What should the future of the Shinano River be?"},"sfb-2037":{"compact":"Residents picked at random spent a day on their city. Their report went to city hall.","mode":"new_lead","expanded":"How can residents help make Kanoya a livelier city?"},"sfb-2081":{"compact":"It rains and snows a lot in Toyama. They wanted to turn that into a selling point.","mode":"new_lead","expanded":"How can Toyama show people what it has to offer, and become a livelier city?"},"sfb-2101":{"compact":"A new station, safer sidewalks, a farmers’ market. But first, love the place.","mode":"new_lead","expanded":"What makes a city good to live in, and what does Ishioka need?"},"sfb-2102":{"compact":"They graded the city’s big projects, then helped narrow down what to do next.","mode":"new_lead","expanded":"What should Inashiki keep doing, and what should it do in the next five years?"},"sfb-2136":{"compact":"Their top idea was to teach love for the place. It became the city’s slogan.","mode":"new_lead","expanded":"Why is this northern Japanese city losing people, and what can residents do about it?"},"sfb-2176":{"compact":"Keep them small, local and out of sight, they said. The town made that its policy.","mode":"new_lead","expanded":"Should this Tuscan town allow biogas plants, and on what terms?"},"sfb-2181":{"compact":"What should go between a town and its port? The city sent its designers new instructions.","mode":"new_lead","expanded":"What should the waterfront of Marina di Carrara, a port town in Tuscany, look like?"},"sfb-2218":{"compact":"An old hill town was emptying out. They worked on bringing it back, but money ran short.","mode":"new_lead","expanded":"How can Poppi, a hill town in Tuscany, bring life back to its old center and empty public buildings?"},"sfb-2222":{"compact":"How to tie a seaside town to its marina, and keep it lively after the summer crowds go.","mode":"new_lead","expanded":"How can Rosignano Solvay, on the Tuscan coast, connect its shops and main square with its marina?"},"sfb-2231":{"compact":"Four mountain towns let residents help decide parts of their plan for quakes and floods.","mode":"new_lead","expanded":"What should four towns in a Tuscan valley do together when disaster strikes?"},"new51-ef1913126e09":{"compact":"They went through the city’s climate plan, then said: let everyone see if you’re on track.","mode":"new_lead","expanded":"How can Mannheim, Germany, stop adding to climate change by 2030?"},"new51-ba31a1f504df":{"compact":"They asked for a greener city and more assemblies. In 2026 the city held another.","mode":"new_lead","expanded":"How can Gothenburg’s residents be more involved in the city’s work on climate and the environment?"},"new51-7d020fa654c1":{"compact":"As world leaders got ready to meet there on climate, residents wrote a plan of their own.","mode":"new_lead","expanded":"How can Glasgow tackle the climate emergency by 2030, and do it fairly?"},"new51-be24b9851f08":{"compact":"Hungary’s first citizens’ assembly had eight ideas. The city put them in its climate plan.","mode":"new_lead","expanded":"What should Budapest do about the climate emergency?"},"new51-d2460dcfea6f":{"compact":"Each year new residents work on Milan’s climate plan. The city must answer each idea.","mode":"new_lead","expanded":"How should Milan carry out its plan for cleaner air and less climate pollution?"},"new51-1852a118b7af":{"compact":"Bike routes, cheaper clean energy, and bringing back the kelp forest off their beaches.","mode":"new_lead","expanded":"How can Adur and Worthing, on England’s south coast, tackle climate change and thrive?"},"new51-cfa2d24be572":{"compact":"Many live in Érd and work in Budapest. How could it be more than a place to sleep?","mode":"new_lead","expanded":"How can Érd go from a commuter town to a green, lively city?"},"new51-baac8a7c7a85":{"compact":"People will change, they said, if the city makes it easier: more help first, fewer bans.","mode":"new_lead","expanded":"How can Offenburg, Germany, become climate neutral, and what would help its people do their part?"},"md-3097b37b1cb0":{"compact":"More health education, a tax on sugar, fewer ads for alcohol, and one national health law.","mode":"new_lead","expanded":"How can Switzerland keep more people healthy and slow the rise in health costs?"},"md-6bdac6d0d8e1":{"compact":"Make it safer, give us places to sit and meet, and bring the old theater back to life.","mode":"new_lead","expanded":"What can Dudley, England, do to make two town centers lively and welcoming again?"},"md-385d773816b7":{"compact":"Most of the jury said yes, with strict safeguards. Five years later it became law.","mode":"new_lead","expanded":"Should assisted dying be allowed in Jersey, and if so, when?"},"md-64d7548663b7":{"compact":"Their town will grow by a third. They wrote a plan to keep it green and neighborly.","mode":"new_lead","expanded":"What should life in Dronten, in the Netherlands, be like in 2050?"},"md-fd3b275bc1ce":{"compact":"Wind turbines, streets for bikes, and help for renters. The council backed the list.","mode":"new_lead","expanded":"How can Zutphen and Warnsveld, in the Netherlands, cut CO2 by 95% by 2050 in a fair way?"},"md-e251efcc3f39":{"compact":"Residents picked by lottery sat down with city leaders to set goals for the next decade.","mode":"new_lead","expanded":"What should Aarau, Switzerland, aim for by 2034?"},"ccdc3ebfa70c":{"compact":"Let longtime residents vote, even without citizenship. Not ours to decide, said the state.","mode":"new_lead","expanded":"How can Vorarlberg, Austria, make elections fair and get more people to vote?"},"jp-backfill-tsukuba-2023":{"compact":"Shady sidewalks, better buses, warmer homes, less waste. The city answered every idea.","mode":"new_lead","expanded":"How can Tsukuba, Japan, become a zero-carbon city that’s good to live in?"},"jp-backfill-setagaya-tokyo-2025":{"compact":"What about renters? What about old houses? They came up with 132 ways to help.","mode":"new_lead","expanded":"What would make it easier for people in Setagaya, Tokyo, to cut carbon at home?"},"jp-backfill-matsumoto-2024":{"compact":"They wrote a climate to-do list for everyone in town. The city is building on it.","mode":"new_lead","expanded":"What can people in Matsumoto, Japan, do about climate change in their own lives?"},"cfcbfffa32c6":{"compact":"Split big houses, fix up empty ones, keep it green. One idea is now in the rules.","mode":"new_lead","expanded":"What matters most for the future of housing in Drenthe, in the Netherlands?"},"pp-13214":{"compact":"Students asked for open forums, clearer elections and more say. Their university agreed.","mode":"new_lead","expanded":"How should students have a voice in running their university?"},"pp-14922":{"compact":"France’s public TV asked 80 employees how to pollute less. It’s acting on most of it.","mode":"new_lead","expanded":"How can a national TV company cut its own pollution?"},"gothenburg-streets-2026":{"compact":"More life by the river, more trees, easier walking. Car-free streets split the room.","mode":"new_lead","expanded":"How should Gothenburg share its streets and squares among city life, greenery and traffic?"},"sfb-67":{"compact":"They said no to rush-hour tolls and yes to a higher gas tax, mostly for transit.","mode":"new_lead","expanded":"Should Twin Cities drivers pay to use busy roads at rush hour?"},"sfb-208":{"compact":"One jury in the city and one in the country helped write a plan for the whole state.","mode":"new_lead","expanded":"What should the Australian state of Victoria build and fix over the next 30 years?"},"sfb-320":{"compact":"More local clinics, even if it means fewer hospital beds. And cleaner transit first.","mode":"new_lead","expanded":"How should the region around Rome fix its health system, and what should it invest in?"},"sfb-381":{"compact":"Child care, places for teens, open conservation land, and buses that connect.","mode":"new_lead","expanded":"What should Halton, Ontario, put first over the next four years?"},"sfb-482":{"compact":"Do whatever it takes on climate, most said, even if other countries won’t.","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-1080":{"compact":"“Be brave,” they said. Fix the buses, close some roads, and charge some drivers.","mode":"new_lead","expanded":"How can Cambridge, England, cut traffic, clean up the air and get better buses?"},"sfb-1082":{"compact":"If vehicles are going to drive themselves, they said, start with public transit.","mode":"new_lead","expanded":"Where could driverless vehicles really help people in Greater Manchester?"},"sfb-1166":{"compact":"Germans drawn at random wrote a 16-point program for Europe, starting with the banks.","mode":"new_lead","expanded":"What do people in Germany want from Europe?"},"sfb-1353":{"compact":"Back up families, offer all-day child care, and build homes where ages mix.","mode":"new_lead","expanded":"As people live longer, how can young and old look after each other?"},"sfb-1358":{"compact":"Keep the landscape and the family farms, but fix the roads and run more buses.","mode":"new_lead","expanded":"What kind of future do people want for the Toggenburg valley in Switzerland?"},"7a55759b6c40":{"compact":"They gave the town 14 ideas for feeling better. It said yes to 12, some with changes.","mode":"new_lead","expanded":"What can Tolosa and its people do together to improve everyone’s health and emotional well-being?"},"sfb-1382":{"compact":"They wanted a city where news reaches everyone, neighbors help and streets are safe.","mode":"new_lead","expanded":"How can Mitaka get information to everyone, help people support one another, and be a nicer place to live?"},"sfb-1508":{"compact":"They wrote a fair guide to a bitter merger vote. Three in four voters said they read it.","mode":"new_lead","expanded":"What should Korsholm voters know before they vote on merging with the city of Vaasa?"},"sfb-1754":{"compact":"Mix young and old, keep shops close by, and fix up old buildings before adding new ones.","mode":"new_lead","expanded":"What should the Braunschweig region be like in 2030, as its population ages and changes?"},"sfb-1775":{"compact":"Two groups met a week apart and came up with strikingly similar ideas for the valley.","mode":"new_lead","expanded":"How should the Triesting Valley develop in the years ahead?"},"sfb-1805":{"compact":"They could suggest fixes to the city’s new traffic plan, but not question its basics.","mode":"new_lead","expanded":"How is Ghent’s new traffic plan working, and what should change?"},"sfb-2147":{"compact":"They wanted paths, toilets, lights and events, with neighbors helping to look after it.","mode":"new_lead","expanded":"How can Ina make the most of its protected woodland, and what can residents do to help?"},"sfb-2168":{"compact":"Let kids play more freely, make trips out easier, and put child care near work.","mode":"new_lead","expanded":"What would make Yamato an easier place to raise children?"},"new51-e6f7943f3eec":{"compact":"They said the two cities should merge. In a public vote, Victoria agreed and Saanich didn’t.","mode":"new_lead","expanded":"Should Victoria and Saanich, side by side in British Columbia, become one city?"},"new51-5886da32891b":{"compact":"Cut emissions, they said, but don’t make it harder for people who are already struggling.","mode":"new_lead","expanded":"How can people in Lambeth work together on climate change in a way that’s fair, effective and quick?"},"new51-06f6965355e6":{"compact":"They came up with over 220 ideas for greener, fairer towns. The council kept all but 12.","mode":"new_lead","expanded":"How can nine towns east of Paris fight climate change and protect nature, and do it fairly?"},"drenthe-transport-2026":{"compact":"A bus stop in every village, later trains, safer roads. Now members track the answers.","mode":"new_lead","expanded":"How can everyone in Drenthe, in the Netherlands, get to work, school, family and the hospital?"},"new51-e292eef277a3":{"compact":"160 people wrote a climate plan. The government couldn’t say if it used any of it.","mode":"new_lead","expanded":"What should Germany do to meet the Paris climate goals fairly?"},"new51-270c28acfab5":{"compact":"People will accept stricter green rules than you think, they told politicians.","mode":"new_lead","expanded":"What would life look like if Danes bought less and wasted less?"},"new51-a7447e0093c8":{"compact":"They asked for safer, greener streets. Much of it was in the city’s plans already.","mode":"new_lead","expanded":"How can this Estonian city make its streets safer and nicer to be on?"},"new51-5fa28398bc9f":{"compact":"After their advice, the region set aside £1 million for greener homes and businesses.","mode":"new_lead","expanded":"How could this part of northern England cut emissions quickly and fairly?"},"new51-b4f8734c4abd":{"compact":"Oil shale is on its way out. Young people helped shape the plan for what’s next.","mode":"new_lead","expanded":"What should come after oil shale in this part of Estonia?"},"new51-a72ef2bf1c36":{"compact":"Residents gave the city 40 ideas. It set up a citizens’ group to check on progress.","mode":"new_lead","expanded":"How can this French city become greener, fairer and more democratic?"},"new51-062d372f3df4":{"compact":"Small Alpine towns asked residents for climate ideas, then started using them.","mode":"new_lead","expanded":"What could three parts of the Austrian Alps do about climate change close to home?"},"new51-aec1a662c103":{"compact":"Fix the buses first, they said, and don’t punish people who can’t do without a car.","mode":"new_lead","expanded":"How could the region around Helsinki cut traffic pollution fairly?"},"md-7271f835a565":{"compact":"Thirty citizens helped write a national report on fairness between the generations.","mode":"new_lead","expanded":"How can life get better for everyone, at every age?"},"md-72d90f11dbc4":{"compact":"Teenagers told Poland’s government how to make the internet safer for them.","mode":"new_lead","expanded":"What would make the internet safer for young people?"},"md-c84e4e6e072c":{"compact":"Young people chose the topic themselves: their own mental health.","mode":"new_lead","expanded":"What would help young people in Switzerland with their mental health?"},"md-d6b50487ffc4":{"compact":"Customers told their water company what to put first. It said yes to most of it.","mode":"new_lead","expanded":"How should a water company look after water and nature, now and for future generations?"},"md-17b0c81564a1":{"compact":"Residents wanted schools to teach children to handle feelings. That’s now planned.","mode":"new_lead","expanded":"How can schools teach emotional skills so pupils are ready for the future?"},"md-c3560e3cf991":{"compact":"Residents wrote 49 climate recommendations. All went into the region’s climate plan.","mode":"new_lead","expanded":"How can the Sarajevo area cut pollution fairly by 2030?"},"md-f68ed4d83d07":{"compact":"Patients said what everyone should get from a family doctor. A law followed.","mode":"new_lead","expanded":"What should everyone in Ontario be able to expect from primary care?"},"md-1390441fa7b4":{"compact":"They pictured a good life in a warmer world. The region signed up to 46 steps.","mode":"new_lead","expanded":"What would a good life look like as the climate warms and wildlife disappears?"},"md-a78fdc4a910e":{"compact":"Residents worked out the parking choices. Then the whole town voted to keep it free.","mode":"new_lead","expanded":"How should a crowded town near Paris share out its street parking?"},"md-fc2dc1fa9f3b":{"compact":"Every part of this French county sends two residents to advise its leaders.","mode":"new_lead","expanded":"What if residents had a permanent seat beside their county’s politicians?"},"md-4f30e31a45d3":{"compact":"Residents set out terms for 5G. The city then got phone companies to sign a deal.","mode":"new_lead","expanded":"On what terms should 5G phone networks come to Paris?"},"md-4c587875424c":{"compact":"They backed better buses, simpler tickets and a city center without cars.","mode":"new_lead","expanded":"What should getting around Oxfordshire be like by 2050?"},"md-9b85a04f1692":{"compact":"Fifteen residents wrote a voter guide. Readers trusted it more than the media.","mode":"new_lead","expanded":"Can ordinary residents write a fair guide to a national vote?"},"new51-cf0d0938f747":{"compact":"Forty students drawn by lottery worked out how their campus could waste less.","mode":"new_lead","expanded":"How can a university throw away less food, equipment and electronics?"},"md-2663f6181358":{"compact":"Neighbors sent in 300 ideas for their region. This group chose what comes first.","mode":"new_lead","expanded":"What should this part of Switzerland work on over the next 10 to 15 years?"},"audit75-wales-socialcare2020":{"compact":"They wanted real breaks for family carers, clear rights and easier complaints.","mode":"new_lead","expanded":"How can Wales give people the care and support that really matters to them?"},"audit75-cofoe-panel2-2021":{"compact":"They asked for a stronger voice in the EU, and for more groups like theirs.","mode":"new_lead","expanded":"How can the European Union protect people’s rights and give them more of a say?"},"featured-michigan-covid-2020":{"compact":"Thirty strangers who disagreed about COVID found 12 ideas to agree on.","mode":"new_lead","expanded":"What should Michigan do about COVID and the damage it was doing to jobs and businesses?"},"redistricting-san-diego-county-2020":{"compact":"Residents, not politicians, drew the county’s new voting districts.","mode":"new_lead","expanded":"Where should the lines go between San Diego County’s five voting districts?"},"redistricting-santa-barbara-county-2020":{"compact":"Eleven residents redrew the county’s voting districts, and moved a big student vote.","mode":"new_lead","expanded":"Where should the lines go between Santa Barbara County’s five voting districts?"},"uk-rethinking-water-wharfe-2021":{"compact":"They wanted cleaner water, with the test results posted beside the river.","mode":"new_lead","expanded":"What would make this Yorkshire river safer, cleaner and better for wildlife?"},"uk-rethinking-water-windermere-2022":{"compact":"How do you clean up England’s largest lake without hurting local businesses?","mode":"new_lead","expanded":"How can Windermere’s water get cleaner while local people and businesses still do well?"},"04c59d320135":{"compact":"Tourism, water, nature, women’s health: residents help plan Marseille’s future.","mode":"new_lead","expanded":"What should Marseille look like in the years ahead?"},"c3e28c561ec6":{"compact":"Their wish list for Paris: parking garages turned into gyms, and greener streets.","mode":"new_lead","expanded":"What should Paris look and feel like by 2030?"},"30a4ec8315c5":{"compact":"They wanted a new forest, a fund to insulate homes, and driving to cost more.","mode":"new_lead","expanded":"What else could Amsterdam do to cut emissions by 2030?"},"af58ae8001b6":{"compact":"They put affordable homes first. The city’s new housing rules ended up in court.","mode":"new_lead","expanded":"How should Eugene, Oregon, make room for duplexes, townhouses and other smaller homes?"},"c5882d531224":{"compact":"A Chinese town let a lottery group rank its building projects, then approved the list.","mode":"new_lead","expanded":"Which projects should a Chinese town build when it can’t afford them all?"},"sfb-1":{"compact":"Leave and Remain voters, together, wanted close ties with Europe over no deal at all.","mode":"new_lead","expanded":"Once Britain left the European Union, how should it handle trade and immigration?"},"sfb-47":{"compact":"They took on road safety, shops, homes and nature. The village’s children went next.","mode":"new_lead","expanded":"What should an Austrian village work on in the years ahead?"},"sfb-48":{"compact":"They wanted life back in the town center. A café run for the community followed.","mode":"new_lead","expanded":"What should a small Austrian town do to stay a good place to live?"},"sfb-197":{"compact":"They wanted more for local business, young people, bike paths and clean energy.","mode":"new_lead","expanded":"What should Bendigo, Australia, spend its money on?"},"sfb-212":{"compact":"They cut first, looked for new income, then “reluctantly” said taxes should rise.","mode":"new_lead","expanded":"What should this part of Sydney pay for, and where should the money come from?"},"sfb-219":{"compact":"Their school was closed without asking them. This time they helped decide.","mode":"new_lead","expanded":"What should happen to the land where a Perth high school once stood?"},"sfb-235":{"compact":"Neighbors and government experts each scored the sites, and picked the same one.","mode":"new_lead","expanded":"Where should a big new industrial area go, northeast of Perth?"},"sfb-265":{"compact":"They wanted a pool in every district. The city now says it can’t afford them all.","mode":"new_lead","expanded":"Which of Bonn’s old swimming pools should be fixed, replaced or closed?"},"austria-climate-assembly-2022":{"compact":"They wrote 93 ways to cut climate pollution. Some moved ahead; many big ones haven’t.","mode":"new_lead","expanded":"What should Austria do now to stop adding to climate change by 2040?"},"paris-school-day-convention-2026":{"compact":"Parents asked for safer after-school care, trained staff and smaller groups.","mode":"new_lead","expanded":"How can Paris keep children safe at school and give them a better day there?"},"sfb-292":{"compact":"They said yes, with limits. More than 20 years later, Taiwan is still arguing.","mode":"new_lead","expanded":"Should a woman in Taiwan be allowed to carry a baby for another couple?"},"sfb-307":{"compact":"They wanted more for pensions and poor villages. The Chinese town changed its budget.","mode":"new_lead","expanded":"How should a Chinese town spend all of its money?"},"sfb-312":{"compact":"A month before a national vote on the euro, 384 Danes met to talk it through.","mode":"new_lead","expanded":"Should Denmark give up the krone for the euro?"},"sfb-337":{"compact":"They weighed 30 ways to fix state government. Two ideas they liked are now law.","mode":"new_lead","expanded":"What would make California’s government work better?"},"sfb-351":{"compact":"They backed joining more strongly, and saw how much had to change at home first.","mode":"new_lead","expanded":"Should Macedonia join the European Union, and is it ready?"},"sfb-367":{"compact":"They split over the embryo, but agreed on one thing: no double standard.","mode":"new_lead","expanded":"Should Swiss scientists be allowed to use stem cells taken from human embryos?"},"sfb-1031":{"compact":"They wanted a bridge designed by neighbors. The city chose their second pick.","mode":"new_lead","expanded":"Where should a busy road cross the railway tracks east of downtown Vancouver?"},"sfb-1040":{"compact":"Not one of them said no to wind power. Eight of the 18 said yes, but with conditions.","mode":"new_lead","expanded":"Does this farm county in Minnesota want more wind turbines?"},"sfb-1065":{"compact":"They wanted homes people can afford, fewer cars and more say for residents.","mode":"new_lead","expanded":"What should Sydney be like in 2050?"},"sfb-1078":{"compact":"They wanted better schools, a youth parliament, and beer rules left as they are.","mode":"new_lead","expanded":"What would teenagers change about their school, their city and the rules they live by?"},"sfb-1187":{"compact":"They asked for a place of their own, open courts to play on, and a cheap ride home.","mode":"new_lead","expanded":"What would make this small Austrian town a better place to be young?"},"sfb-1212":{"compact":"A shopping mall had been in the running for this land. They wanted a park.","mode":"new_lead","expanded":"What should a town near Barcelona do with its old football ground?"},"sfb-1262":{"compact":"They took up ten subjects. Voters later said yes to same-sex marriage, one of their ideas.","mode":"new_lead","expanded":"What should change in Ireland’s constitution?"},"sfb-1274":{"compact":"They wanted shorter terms and more say for voters. Five bills followed. None passed.","mode":"new_lead","expanded":"How could South Australia’s parliament work better?"},"sfb-1288":{"compact":"They asked for places to meet, late buses and homes they can afford near this Austrian lake.","mode":"new_lead","expanded":"What do young people around this Austrian lake need?"},"sfb-1310":{"compact":"They set the direction for their Austrian village. Neighbors then took on six projects.","mode":"new_lead","expanded":"How can a village of about 1,500 stay close-knit and easy to get around?"},"sfb-1351":{"compact":"Neighbors were strangers, they said. They wanted places to meet and better schools.","mode":"new_lead","expanded":"What would make life better around Sparrplatz, a struggling part of Berlin?"},"sfb-1364":{"compact":"They wanted the war memorial to stand for peace. Today it does, in a rebuilt square.","mode":"new_lead","expanded":"How should this German town remake its oldest square?"},"sfb-1396":{"compact":"Weeks after deadly floods, they planned better drills and graded their city’s big plan.","mode":"new_lead","expanded":"How can Iyo get ready for the next disaster, and is the city’s plan working?"},"sfb-1549":{"compact":"They wrote rules for when residents get a say. Their council kept the lottery idea.","mode":"new_lead","expanded":"When should Byron Shire’s council ask residents, and how much say should they get?"},"sfb-1663":{"compact":"They set out what the city should spend on first. The council answered every point.","mode":"new_lead","expanded":"What should matter most when Edmonton decides how to spend its money?"},"sfb-1695":{"compact":"They called for firm quotas in public jobs. The Australian state’s law allows them.","mode":"new_lead","expanded":"How can public jobs in Victoria be shared fairly between women and men?"},"sfb-1699":{"compact":"They set out a future for their Australian beachfront. The council backed most of it.","mode":"new_lead","expanded":"What should Hervey Bay’s long beachfront look like in the years ahead?"},"new51-72d0da3863b8":{"compact":"They asked for better buses, shady streets and warmer homes in this Italian Alpine city.","mode":"new_lead","expanded":"What should Bolzano do about climate change?"},"new51-58a7d3d3ecfe":{"compact":"They passed 53 steps, some by one vote. The university is using them in its plan.","mode":"new_lead","expanded":"How can a big Amsterdam university do better by the planet?"},"new51-7f8988e63d24":{"compact":"Adults and teenagers wrote one list for their part of London. The council said yes to it.","mode":"new_lead","expanded":"What more can people in Barnet, in north London, do together for the climate and nature?"},"new51-d0387552cbb7":{"compact":"After a chemical fire and a pandemic, they wrote over 100 ideas. City Hall answered them.","mode":"new_lead","expanded":"After a chemical plant fire and a pandemic, how can Rouen be ready for what comes next?"},"new51-75060adb5adc":{"compact":"The mayor promised to do whatever 80% agreed on. That turned out to be 49 things.","mode":"new_lead","expanded":"How can Warsaw waste less energy and use more clean power?"},"new51-ef8e5b533d4c":{"compact":"They fly the world for research. They asked for fewer flights and greener labs.","mode":"new_lead","expanded":"How can a French research institute that works around the world do less harm to the climate?"},"new51-524cf3be159d":{"compact":"They wanted more trams and fewer cars. The Polish city promised to act on 50 ideas.","mode":"new_lead","expanded":"What would make it easier to get around Wrocław, and better for the climate?"},"new51-6680dd6208d1":{"compact":"They tested 13 ideas for their Swiss town before it finished its climate plan.","mode":"new_lead","expanded":"Which climate steps would people in Thalwil go along with?"},"new51-07c5226c0844":{"compact":"They planned how to revive a fading factory valley in Spain. About half their ideas got a yes.","mode":"new_lead","expanded":"How can an old industrial valley in Spain go green without leaving its workers behind?"},"new51-acbc673275cd":{"compact":"All 24 agreed on how their Danish city could make driving less necessary.","mode":"new_lead","expanded":"How can Aarhus cut carbon emissions from private travel in half?"},"new51-8e1d7f583900":{"compact":"Their ideas helped shape the island’s climate plan. Its car rule was later dropped.","mode":"new_lead","expanded":"How should the island of Jersey work together to become carbon neutral?"},"new51-0eca9b69cf46":{"compact":"They wanted shade, better buses and far fewer cars. The city tried out a few ideas.","mode":"new_lead","expanded":"What does Lisbon have to do to face climate change?"},"new51-4a74b8b0ae95":{"compact":"They gave their Dutch city 32 ideas for going green without leaving anyone behind.","mode":"new_lead","expanded":"How can Zwolle become climate-neutral by 2040 in a way that’s fair to everyone?"},"new51-cce27e96ab2a":{"compact":"Students and staff drawn by lot advise this French university every year on going green.","mode":"new_lead","expanded":"How should Nantes University change its teaching, campuses and research for the sake of the planet?"},"new51-19eca02d57ec":{"compact":"They backed keeping the dirtiest cars out of the city, if people got time and help to adjust.","mode":"new_lead","expanded":"How can Greater Lyon keep out polluting cars without stranding people who can’t afford a new one?"},"new51-fca6ca6af480":{"compact":"They pictured the city in 2040, with affordable homes, more shade and safer bike lanes.","mode":"new_lead","expanded":"What should Munich look and feel like in 2040?"},"new51-294d832d459f":{"compact":"They said it was time to stop heating homes with coal, and to look after the city’s trees.","mode":"new_lead","expanded":"Should Poznań stop burning coal at home, and how can its green spaces cope with a changing climate?"},"new51-0117ae9a4ea7":{"compact":"Prices were soaring. They talked about bills, food, stress and how neighbors could help.","mode":"new_lead","expanded":"How can people in Arnsberg get through the energy crisis together?"},"new51-a1744ea8c922":{"compact":"They wanted a climate check on city decisions, and plain words so everyone can join.","mode":"new_lead","expanded":"What does protecting the climate mean for Frankfurt, and what still needs to get better?"},"new51-ac688370757d":{"compact":"They wanted a climate hub in this English town, among other things. Now there is one.","mode":"new_lead","expanded":"What should Kendal do about climate change?"},"md-a7f6221a48c4":{"compact":"People from all 27 EU countries worked out what drives hatred, and what might calm it.","mode":"new_lead","expanded":"What can Europe do about rising hatred, and how can people treat each other with more respect?"},"md-5a4a3db738e9":{"compact":"They asked for places to get help in person. EU advice on energy shops now quotes them.","mode":"new_lead","expanded":"How can Europe make it easier for people to use less energy?"},"md-bb322cf65920":{"compact":"They wanted study abroad open to more people. Europe’s governments set new goals.","mode":"new_lead","expanded":"How can more people get the chance to study or train in another country?"},"md-efbc2cd412fa":{"compact":"Drivers, cyclists, walkers and bus riders helped their Austrian city plan its streets.","mode":"new_lead","expanded":"How should Dornbirn share its streets among people on foot, on bikes, on buses and in cars?"},"md-3b8f95205080":{"compact":"A busy road cuts this Austrian town in two. They looked for ways to bring it together.","mode":"new_lead","expanded":"How can people in the south of Fußach feel more a part of the town?"},"md-c7e647a82da4":{"compact":"Homes in empty buildings, getting around without a car, cleaner energy, livelier clubs.","mode":"new_lead","expanded":"What does Kirchberg-Thening need for the years ahead?"},"md-4ea53112aa36":{"compact":"An empty monastery, local shops, places to meet: they helped start their town’s plan.","mode":"new_lead","expanded":"What should Münzbach look like in the years ahead?"},"md-53fc99b45629":{"compact":"With no set topic, they chose housing, places to meet, getting around and energy.","mode":"new_lead","expanded":"What matters most for this town’s future?"},"md-d6cc4916a147":{"compact":"Teach digital skills, but keep paper and people for those who aren’t online, they said.","mode":"new_lead","expanded":"How can everyone in East Belgium find their way in a digital world?"},"md-a626a5e3513b":{"compact":"They wanted every teacher trained to teach children with disabilities. Now it’s starting.","mode":"new_lead","expanded":"What would help schools work for children with and without disabilities?"},"md-f888c3a8f94f":{"compact":"Clean enough to swim in, and full of life: their 15 principles guide the river’s redesign.","mode":"new_lead","expanded":"How can Mechelen bring its river back to life, for people and for nature?"},"md-ec05352dcac1":{"compact":"A two-year council in a Brussels district took on street nuisance, then jobs and training.","mode":"new_lead","expanded":"Can a citizens’ council that keeps meeting help run a city district?"},"md-74fda27641f4":{"compact":"To keep young people from leaving, they asked for startup money. The city set some aside.","mode":"new_lead","expanded":"How can Banja Luka help young people start a business instead of moving away?"},"uk-ai-citizens-assembly-2026":{"compact":"Humans must have the last word on AI, they said, backed by a safety law within a year.","mode":"new_lead","expanded":"What should the UK do about AI?"},"new51-07d291563554":{"compact":"They looked at roads, sidewalks and bike paths. One new rule for cyclists is in force.","mode":"new_lead","expanded":"How can it be safer and easier to get around Osterburg and its villages?"},"md-9fdb26337905":{"compact":"Old furniture and rubble were piling up in the streets. They gave the city 19 ideas.","mode":"new_lead","expanded":"How can Fortaleza stop illegal dumping and recycle more?"},"md-b34334a50ef3":{"compact":"They wanted a city law behind it, so internet access would outlast any one mayor.","mode":"new_lead","expanded":"How can everyone in Niterói get internet that’s good enough and affordable?"},"md-f1f02f8d0c48":{"compact":"Their safety ideas began with knowing the neighbors. The city is now trying that out.","mode":"new_lead","expanded":"What would make Langley City a safer place to live?"},"md-a808159be45e":{"compact":"They wanted less road for cars and more for bikes, buses and people. The city is torn.","mode":"new_lead","expanded":"Who should get more room on Amager’s streets?"},"md-3a89ae7ab600":{"compact":"Rent, mental health, climate, a real say: 26 young people told the city what they need.","mode":"new_lead","expanded":"What would make Copenhagen a good place to be young?"},"md-eedc64f695c8":{"compact":"Residents wrote the first draft of the rules for listening to residents.","mode":"new_lead","expanded":"How should people around Grenoble be heard between elections?"},"md-6094dc941558":{"compact":"They turned down 1,150 homes on garden land. The city cut the plan to about 600.","mode":"new_lead","expanded":"Should Besançon build on the Vaîtes, a stretch of gardens and wetland in the city?"},"md-6c5ff9cc8cf9":{"compact":"Night lights, slower streets, shade: residents have advised the city since 2021.","mode":"new_lead","expanded":"What should Bourges do about the everyday things that shape life there?"},"md-343919feaab6":{"compact":"More than 100 wind turbines already stood nearby. Two juries talked about adding more.","mode":"new_lead","expanded":"What kinds of wind farms would people around Narbonne accept, and on what terms?"},"md-d0ceb188862a":{"compact":"Getting online, privacy, waste: their advice helped shape the city’s technology plan.","mode":"new_lead","expanded":"How can Poitiers use technology without leaving people behind or harming the planet?"},"md-c857df9de9ec":{"compact":"They wrote rules for public input. One of them set up a lasting citizens’ assembly.","mode":"new_lead","expanded":"How can people in the 43 towns around Rennes have a say in decisions?"},"md-e48ac8d043c8":{"compact":"They had 17 ideas for a more welcoming town. The council said yes to most of them.","mode":"new_lead","expanded":"What would make Les Lilas a town where everyone feels they belong?"},"md-bb0e93f25607":{"compact":"They planned the city’s recovery from COVID. One idea went on to change some streets.","mode":"new_lead","expanded":"How can Bristol recover from COVID-19 and make life better for everyone?"},"md-d25d23e8fb85":{"compact":"Bills were soaring. They gave the council 12 ideas, from cheaper buses to growing food.","mode":"new_lead","expanded":"What can be done to make life more affordable for the people hit hardest by rising costs?"},"md-d133a15fe816":{"compact":"They worked out how to keep people safe in a heat wave. The council agreed to help.","mode":"new_lead","expanded":"How should Hackney get ready for extreme heat and protect the people most at risk?"},"md-e9291f3a016d":{"compact":"They wanted safer, cleaner streets. New parking, lights and cameras have followed.","mode":"new_lead","expanded":"How can Jatt’s streets and public places work better for everyone who lives there?"},"md-b6c1a850370f":{"compact":"They looked for ways to bring neighbors together. Some of the ideas are now in use.","mode":"new_lead","expanded":"How can Ra’anana bring its different communities together?"},"md-8eb53dda44bc":{"compact":"The council was stuck on how to collect trash. It asked residents, and took their advice.","mode":"new_lead","expanded":"How should Heemstede collect its trash so that less of it gets burned?"},"md-840a7fb9c66c":{"compact":"Townspeople picked the topic. The assembly wanted more help in person, not online.","mode":"new_lead","expanded":"How can Heerlen be a good place to live for everyone?"},"md-5db7198235b4":{"compact":"They want villages that young and old can afford. The town took on 25 of their 42 ideas.","mode":"new_lead","expanded":"How do we want to live in Het Hogeland, now and in the future?"},"md-b8cd125ffa1d":{"compact":"They pictured Maastricht in 2040. Their advice is now part of the city’s long-term plan.","mode":"new_lead","expanded":"What should Maastricht look like in 2040, so it’s a healthy city that can handle change?"},"md-908bcbfb8a11":{"compact":"They wanted a safer New Year’s Eve: one big countdown, and more for teenagers to do.","mode":"new_lead","expanded":"How should Middelburg celebrate New Year’s Eve?"},"md-2f863309388b":{"compact":"About 300 people talked about homes, buses and safety. They agreed on 49 ideas.","mode":"new_lead","expanded":"What would make Schagen a better place to live in the years ahead?"},"md-e6c8aa71c8cb":{"compact":"They agreed on a greener future for their town. The town’s new plan draws on it.","mode":"new_lead","expanded":"How can Sluis use less energy, waste less and make more room for nature?"},"md-69390810489a":{"compact":"Some village halls got town money and others got none. They worked out a fairer way.","mode":"new_lead","expanded":"What should our community centers look like in 2030, and how do we share the money fairly?"},"md-cebc884f2413":{"compact":"Neighbors planned their own future, then started a co-op to make it happen.","mode":"new_lead","expanded":"How do we give our neighborhood a good future that lasts?"},"md-b03ed227610b":{"compact":"They had 55 ideas for getting around town. Many went into the city’s traffic plan.","mode":"new_lead","expanded":"How should people get around Wageningen in the years ahead?"},"md-706025ae1652":{"compact":"They told the city how to handle its trash. It went its own way on plastic.","mode":"new_lead","expanded":"What should Zoetermeer’s plan for trash and recycling look like?"},"md-808b71c1a54b":{"compact":"Heavy rain was flooding basements. They told the city how to help people do their part.","mode":"new_lead","expanded":"How can Oslo help people deal with heavy rain on their own property?"},"md-585184a89f17":{"compact":"They helped plan a town park. Money ran short, and a dispute left the panel in limbo.","mode":"new_lead","expanded":"What should the park at Nilsenhjørnet be like, and what should people do there?"},"md-93a8a543974a":{"compact":"The mayor promised to follow their climate advice. Two years on, much of it is underway.","mode":"new_lead","expanded":"How can Rzeszów stop adding to climate change, in its buildings and on its roads?"},"md-dcc59d9b54d4":{"compact":"What if everything you need was 15 minutes away? They had 15 ideas. The city took six.","mode":"new_lead","expanded":"How could everyone in Lisbon get what they need within 15 minutes, without a car?"},"md-38fcc00b5e6e":{"compact":"Romania’s first citizens’ jury looked past the car. The council answered all 24 ideas.","mode":"new_lead","expanded":"What would get more people out of their cars and onto buses, bikes and sidewalks?"},"md-e69ccf3c2c38":{"compact":"COVID had stalled plans for the neighborhood. A lottery helped get them moving.","mode":"new_lead","expanded":"What would make life better in Entre-Bois?"},"editorial60-scotland-climate":{"compact":"They had 81 ideas for a fair way to cut emissions. One helped tool libraries spread.","mode":"new_lead","expanded":"How can Scotland tackle climate change in a way that’s fair to everyone?"},"audit75-cofoe-panel3-2021":{"compact":"People from every EU country agreed on 51 ideas for a healthier, greener Europe.","mode":"new_lead","expanded":"How can Europe look after its environment and its people’s health?"},"audit75-budapest-women-district2-2025":{"compact":"They wanted night childcare, safer sidewalks and a lasting say in how the area is run.","mode":"new_lead","expanded":"What would make life better for women in this part of Budapest?"},"audit75-schenna-community-2021":{"compact":"They wanted a real village center, where everyone could meet. It’s in the village plan.","mode":"new_lead","expanded":"How can everyone feel part of village life?"},"audit75-schenna-youth-2021":{"compact":"Young people wanted somewhere to play and hang out. The village built it.","mode":"new_lead","expanded":"What would make young people want to stay in Schenna?"},"redistricting-california-2010":{"compact":"Politicians used to draw their own voting maps. Fourteen citizens drew new ones.","mode":"new_lead","expanded":"Who should draw the lines that decide which voters elect which politicians?"},"redistricting-long-beach-2020":{"compact":"Residents redrew the voting map. Two council members landed outside their own districts.","mode":"new_lead","expanded":"Who should decide which streets go in which city council district?"},"redistricting-sacramento-2020":{"compact":"Residents took over drawing the city’s voting map, and a councilman lost his district.","mode":"new_lead","expanded":"Who should decide where Sacramento’s council districts begin and end?"},"redistricting-roseville-2021":{"compact":"Residents, not politicians, drew the city’s voting map. The council can’t change it.","mode":"new_lead","expanded":"Who should draw the lines for Roseville’s city council districts?"},"jp-backfill-koganei-2025":{"compact":"Their ideas on energy, travel, trash and trees went into the city’s climate plan.","mode":"new_lead","expanded":"What can a city and its people do to cut carbon in everyday life?"},"rennes-permanent-assembly-2023":{"compact":"This assembly never ends. Its 28 members check that the council really listens.","mode":"new_lead","expanded":"Who makes sure that people in and around Rennes are heard?"},"md-bf26d68f6984":{"compact":"Three groups worked on greener everyday life. Four of their ideas made the city’s plan.","mode":"new_lead","expanded":"How can people in Copenhagen live well and do less harm to the climate?"},"md-7a57f167246b":{"compact":"First this town asked them about a merger. Then it asked them how to make taxes fairer.","mode":"new_lead","expanded":"What should Wichelen do about its future, and about its taxes?"},"rouen-permanent-assembly-2022":{"compact":"They advise the city all year long. One of their ideas: use paint to beat the heat.","mode":"new_lead","expanded":"How can people in Rouen keep a say in how their city is run?"},"france-pensions-citizens-jury-2014":{"compact":"By law, the group that checks on France’s pensions has to ask these 18 people first.","mode":"new_lead","expanded":"What do ordinary people think should happen to France’s pensions?"},"aachen-permanent-council-2023":{"compact":"Every year, a new group of residents takes on one big question for their city.","mode":"new_lead","expanded":"How can people in Aachen get a regular say in big decisions?"},"new-caledonia-assembly-2026":{"compact":"They worked on trust in government. Then lawmakers made the assembly permanent.","mode":"new_lead","expanded":"How can New Caledonia’s government be more open and win back people’s trust?"},"stavanger-panel-2026":{"compact":"What should Stavanger do first in the next ten years? This panel will name five things.","mode":"new_lead","expanded":"What five things should Stavanger focus on over the next ten years?"},"lueneburg-yearly-council-2024":{"compact":"Each year this town hands one question to a new group, from kids’ hangouts to a park.","mode":"new_lead","expanded":"How can people in Lüneburg help decide what their town does next?"},"jp-backfill-minowa-2025":{"compact":"Grants for greener homes are too hard to understand, they told their town in Japan.","mode":"new_lead","expanded":"How can everyone in Minowa help the town cut its emissions?"},"handa-citizen-deliberation-2023":{"compact":"They wanted going green to be fun. The first try drew fewer people than hoped.","mode":"new_lead","expanded":"What enjoyable things could people in Handa do to cut carbon emissions?"},"new51-0be3df73c643":{"compact":"They voted on 175 ideas for a Swiss town. About 100 made it into its climate plan.","mode":"new_lead","expanded":"What should Prilly add to its climate plan?"},"my-budget-south-korea-2020-panel":{"compact":"More than 2,000 people ranked ideas for the national budget. It paid for 63 projects.","mode":"new_lead","expanded":"Which ideas from the public should South Korea pay for?"},"new51-d5e1a64e20aa":{"compact":"Students, teachers and staff wrote green goals that shaped their university’s plan.","mode":"new_lead","expanded":"How can a university do its job without harming the planet?"},"new51-e5191b7fb0e3":{"compact":"Their ideas run through the town’s climate plan, marked with a logo of their own.","mode":"new_lead","expanded":"What should Greve do to stop adding to climate change?"},"new51-a5ab102e1d1d":{"compact":"Warmer homes, better buses, local food. Their ideas now guide the city’s climate plan.","mode":"new_lead","expanded":"How can Preston tackle climate change in a way that’s fair to everyone?"},"new51-647e547c54f4":{"compact":"They backed all 41 steps in a climate plan. The city took it on, but is off track.","mode":"new_lead","expanded":"What should Erlangen do to stop adding to climate change?"},"new51-5fbce506beeb":{"compact":"Twenty people wrote 114 ideas. The city says its climate plan covers 75% of them.","mode":"new_lead","expanded":"What should Namur do about climate change by 2030?"},"md-f956dc861739":{"compact":"They told their city how to listen better. Now 12 of them check that it does.","mode":"new_lead","expanded":"How do you want to be involved in decisions in your city?"},"md-be80f7106872":{"compact":"The council adopted their clean energy plan. New leaders then moved the goal to 2050.","mode":"new_lead","expanded":"How can Houten make as much clean energy as it uses by 2040?"},"jp-backfill-tama-2023":{"compact":"They made 145 suggestions. The city says 77 found a place in its ten-year plan.","mode":"new_lead","expanded":"How can people in Tama live well and cut their emissions?"},"new51-750ed22065be":{"compact":"Swiss residents added 38 ideas to their town’s climate plan. Most of the plan is moving.","mode":"new_lead","expanded":"What was missing from Yverdon’s climate plan?"},"new51-2676baae3687":{"compact":"Residents wrote 37 plans for a greener Bonn. The city worked some into its own.","mode":"new_lead","expanded":"How can Bonn stop adding to climate change and still be a good place to live?"},"md-f65b014c0cd8":{"compact":"They felt unheard on climate. One council wrote their principles into its rulebook.","mode":"new_lead","expanded":"What would help people in Cumbria feel heard on climate decisions?"},"redistricting-berkeley-2021":{"compact":"In this California city, residents drew the voting map. The council had to accept it.","mode":"new_lead","expanded":"Where should the lines between Berkeley’s city council districts go?"},"sfb-86":{"compact":"The panel leaned toward banning some engineered crops, 14 to 6. So did the voters.","mode":"new_lead","expanded":"Should Jackson County ban genetically engineered crops?"},"sfb-131":{"compact":"Most liked the idea of merging five Italian towns, but they had doubts. Voters were split.","mode":"new_lead","expanded":"Should five towns near Bologna become one?"},"sfb-154":{"compact":"Villagers aged 13 to 83 told Europe what country life needs. Then they kept meeting.","mode":"new_lead","expanded":"What do people in the English countryside need?"},"sfb-199":{"compact":"They wanted health ratings required on food. Eleven years on, Australia may do it.","mode":"new_lead","expanded":"How can we make it easier to eat better?"},"sfb-313":{"compact":"After a weekend of talking together, far more of them wanted Australia to say sorry.","mode":"new_lead","expanded":"What should Australia do to make peace with its Indigenous people?"},"sfb-404":{"compact":"They said two Canadian towns should merge. One voted yes, the other no. It’s still tense.","mode":"new_lead","expanded":"Should Duncan and North Cowichan become one town?"},"sfb-380":{"compact":"Fix how it’s run before spending more: records that follow you, and care close to home.","mode":"new_lead","expanded":"What should Ontario fix first in its public health care?"},"sfb-398":{"compact":"They backed new taxes, even a sales tax, as long as voters could see where it goes.","mode":"new_lead","expanded":"How should Calgary pay for the roads, transit and pipes it needs?"},"sfb-405":{"compact":"One member lived 45 minutes’ walk from a bus. They asked for one joined-up system.","mode":"new_lead","expanded":"What should getting around greater Toronto be like in 25 years?"},"sfb-730":{"compact":"What should Europe’s scientists study? They picked farmland, free time and basic income.","mode":"new_lead","expanded":"What should Europe’s scientists be working on?"},"sfb-745":{"compact":"Ready for a pandemic? In 2008, a jury gave the country’s vaccines less than 1 out of 4.","mode":"new_lead","expanded":"Is South Korea ready for a pandemic?"},"sfb-910":{"compact":"Make help with daily life free, like the NHS. It helped rival MPs agree on a plan.","mode":"new_lead","expanded":"Who should pay when people need help with daily life?"},"sfb-973":{"compact":"If counties must merge, let people pick the closest office, even across the state line.","mode":"new_lead","expanded":"What should the German state of Thuringia think about before it merges its towns and counties?"},"sfb-974":{"compact":"Is it really a choice if the clock is ticking? They wanted time to decide on merging.","mode":"new_lead","expanded":"What should the German state of Thuringia think about before it merges its towns and counties?"},"sfb-976":{"compact":"Only merge if it saves money, they said. And make online forms anyone can use.","mode":"new_lead","expanded":"What should the German state of Thuringia think about before it merges its towns and counties?"},"sfb-1066":{"compact":"More kinds of homes, but keep it green. Their priorities shaped a test of new housing.","mode":"new_lead","expanded":"How can Canberra fit in more kinds of homes and stay green?"},"sfb-1100":{"compact":"Run power lines to where the wind and sun are. Parliament’s committee passed it on.","mode":"new_lead","expanded":"Where should New South Wales get its electricity?"},"sfb-1181":{"compact":"Asked what mattered most, 12 residents said: people like us feel powerless.","mode":"new_lead","expanded":"What do people in Vorarlberg really care about?"},"sfb-1183":{"compact":"Neighbors from Austria and Liechtenstein asked what they could do better together.","mode":"new_lead","expanded":"What could neighbors on both sides of a border do together?"},"sfb-1194":{"compact":"What should still grow? They wanted open land kept and healthy food people can afford.","mode":"new_lead","expanded":"How can Vorarlberg stay a good place to live for the next generations?"},"sfb-1198":{"compact":"How you teach matters more than what: looser lessons, and one subject with no grades.","mode":"new_lead","expanded":"What would help every child in Vorarlberg do well?"},"sfb-1217":{"compact":"Muslims and other Australians spent a weekend talking, and many changed their minds.","mode":"new_lead","expanded":"How do Muslims and other Australians see each other?"},"sfb-1282":{"compact":"Put the child first, they said. The government added the family phone line they wanted.","mode":"new_lead","expanded":"How should childcare work in East Belgium?"},"sfb-1285":{"compact":"Stop paving over the countryside, they said, and never sell off the drinking water.","mode":"new_lead","expanded":"What should Upper Austria do for the environment by 2030?"},"sfb-1359":{"compact":"They advised on the countryside’s future. The province promised to act on many ideas.","mode":"new_lead","expanded":"What should the countryside of Flevoland be like in the future?"},"sfb-1363":{"compact":"Is the countryside turning into suburbs? Residents advised Wallonia and then Europe.","mode":"new_lead","expanded":"What should the countryside of Wallonia be like in the future?"},"sfb-1532":{"compact":"If you must build there, build modestly, they said. Then voters said: don’t build.","mode":"new_lead","expanded":"What should be built along the edge of Berlin’s old airfield?"},"sfb-1559":{"compact":"They ranked city services from trees to trash, and chose which playgrounds to fix.","mode":"new_lead","expanded":"What should Canberra spend its money on in the suburbs?"},"sfb-1568":{"compact":"Clean travel, honest prices and, from nearly every group, an end to factory farming.","mode":"new_lead","expanded":"How should Germany live, work and farm by 2030?"},"jyvaskyla-budget-panel-2024":{"compact":"They said cuts were hitting children too hard. The city moved money to protect schools.","mode":"new_lead","expanded":"Who is being hurt most by Jyväskylä’s budget cuts?"},"jyvaskyla-strategy-panel-2025":{"compact":"Put young people first, they said. The city made “Youth City” one of its main goals.","mode":"new_lead","expanded":"What should Jyväskylä aim for from 2026 to 2029?"},"sfb-1485":{"compact":"Study the brain, citizens said, but put patients first. Parliament later discussed it.","mode":"new_lead","expanded":"As scientists learn more about the brain, how should that knowledge be used?"},"sfb-1497":{"compact":"Too much sway for drug makers, too many traits called illnesses, Danes warned.","mode":"new_lead","expanded":"As scientists learn more about the brain, how should that knowledge be used?"},"sfb-1330":{"compact":"Most jurors said yes to modified plants for medicine and industry, with strict safety rules.","mode":"new_lead","expanded":"Should Denmark grow genetically modified plants to make medicines and materials?"},"sfb-318":{"compact":"Two out of three put the cost of insurance first among healthcare’s problems.","mode":"new_lead","expanded":"What’s wrong with American healthcare, and what would people do about it?"},"sfb-1451":{"compact":"After a day of talks, most said they’d pay more so that others could get health insurance.","mode":"new_lead","expanded":"What’s wrong with American healthcare, and what would people do about it?"},"sfb-1454":{"compact":"Residents put insurance costs first, and two out of three would pay more to cover others.","mode":"new_lead","expanded":"Who should help people stay healthy, and how should healthcare be paid for?"},"sfb-1455":{"compact":"Schools test too much, said over half. But most wanted the state, not towns, to set the tests.","mode":"new_lead","expanded":"How can public schools do better, and give every child a fair chance?"},"sfb-1457":{"compact":"Set higher standards, said the largest group, but don’t lean so hard on tests.","mode":"new_lead","expanded":"How can public schools do better, and give every child a fair chance?"},"sfb-325":{"compact":"Nine in ten would accept a wind farm they could see from home, after a weekend of talks.","mode":"new_lead","expanded":"Where should Vermont get its electricity in the years ahead?"},"sfb-328":{"compact":"People grew more willing to rely on themselves for work, and to help those who can’t work.","mode":"new_lead","expanded":"What should be done when so many people can’t find work?"},"sfb-1866":{"compact":"Make it easier to exercise near home, residents said. The city’s sports plan printed it.","mode":"new_lead","expanded":"What would help more people in the city exercise and stay healthy?"},"sfb-1847":{"compact":"Ordinary residents judged how well the city involves people, much as the experts had.","mode":"new_lead","expanded":"Is the city really giving its residents a say?"},"sfb-1901":{"compact":"One group’s dream: make their city the best place in Japan to raise children.","mode":"new_lead","expanded":"What kind of city should Akishima be in the years ahead?"},"sfb-1794":{"compact":"Asked what science should work on, citizens put help for disabled people first.","mode":"new_lead","expanded":"What kind of future do people want, and what should scientists work on to get there?"},"sfb-1902":{"compact":"How do you get people to vote, and neighbors to help each other? Residents took it up.","mode":"new_lead","expanded":"How could more people vote, neighbors help each other, and the city become more appealing?"},"sfb-84":{"compact":"After a Senate recount that dragged on for months, jurors said: fix mail-in voting first.","mode":"new_lead","expanded":"How should Minnesota recount votes when an election is almost tied?"},"sfb-1776":{"compact":"Bring back our railway, residents over 60 said. In 2025 people were still waiting.","mode":"new_lead","expanded":"How can an island shared by Germany and Poland grow together?"},"sfb-2185":{"compact":"Residents mapped the steps and curbs that block people. Every home got the map.","mode":"new_lead","expanded":"Where do steps, curbs and slopes stop people from getting around town?"},"sfb-1772":{"compact":"Citizens asked for real climate action. Three weeks later, politicians wrote back.","mode":"new_lead","expanded":"What should our region do about climate change?"},"sfb-1987":{"compact":"Four months after the great earthquake, residents asked what to do better next time.","mode":"new_lead","expanded":"How can a town protect its children when disaster strikes?"},"sfb-2024":{"compact":"Keep cars off the street to the great temple, residents said. The city printed the idea.","mode":"new_lead","expanded":"What would make the heart of Nagano a good place to live and to visit?"},"sfb-2046":{"compact":"Could local food put this city on the map? Residents picked the products and dishes.","mode":"new_lead","expanded":"Can local food make a city better known, and bring people in?"},"sfb-85":{"compact":"No plan to cut the debt won enough votes. Jurors did agree that waiting would hurt more.","mode":"new_lead","expanded":"How should the United States deal with its debt and its weak economy?"},"sfb-590":{"compact":"Free Latvian lessons for small children won nearly every vote. Only one idea of ten failed.","mode":"new_lead","expanded":"How can Latvian speakers and Russian speakers feel part of one country?"},"sfb-2075":{"compact":"Nobody would build there. Try leisure, clean energy or nature, residents suggested.","mode":"new_lead","expanded":"What should a town do with new land by the sea that no company wants?"},"sfb-2080":{"compact":"How many names should force a public vote? The city weighed what residents said.","mode":"new_lead","expanded":"What say should residents have in how their town is run?"},"sfb-2108":{"compact":"How do you sell a city of cherry trees? Residents came up with “Cherry Road.”","mode":"new_lead","expanded":"What’s special about our city, and how do we tell people?"},"sfb-2128":{"compact":"Tokyo’s biggest district by population asked residents about its plan, then asked them back.","mode":"new_lead","expanded":"What should our part of Tokyo look like in ten years?"},"sfb-1199":{"compact":"Ten residents asked for a yearly café to talk and a free outdoor gym, and got €3,500.","mode":"new_lead","expanded":"What would bring the towns of this region closer together?"},"sfb-1759":{"compact":"Tell us early and tell us what happened next, residents said. The council passed new rules.","mode":"new_lead","expanded":"When should a city ask its residents, and what does it owe them afterward?"},"sfb-2140":{"compact":"Great festivals and good neighbors, residents said. But news and buses are lacking.","mode":"new_lead","expanded":"What’s good about our city, what’s missing, and what rules would we make for ourselves?"},"sfb-1154":{"compact":"A mountain region began its plan for the future by asking people picked by chance.","mode":"new_lead","expanded":"What should life around the Kalkalpen National Park be like in the years ahead?"},"sfb-1153":{"compact":"Twenty-two towns wanted one plan. They asked residents picked by chance first.","mode":"new_lead","expanded":"What should life around the Kalkalpen National Park be like in the years ahead?"},"sfb-2142":{"compact":"Who looks after older neighbors? Sixteen residents spent a day on it.","mode":"new_lead","expanded":"What can a town do to support its older residents?"},"sfb-209":{"compact":"Don’t bill local people for the drains, the panel said. The state never brought in the charge.","mode":"new_lead","expanded":"Who should pay to look after the drains that keep farmland from flooding?"},"md-c09a8ee0f3b6":{"compact":"Half of them first imagined living in 2050. The group ended up putting education higher.","mode":"new_lead","expanded":"What should this part of Finland be like in 2050?"},"new51-c251cbcca4e4":{"compact":"A climate group set it up. Residents’ ideas on heat and health went into the city’s plan.","mode":"new_lead","expanded":"How can a city protect people’s health as the climate changes?"},"md-02ce2f3a0d86":{"compact":"Teach every grade to cook, and stop shops throwing out good food, Swedes said.","mode":"new_lead","expanded":"How can healthy food that’s good for the planet be easier and cheaper to eat?"},"sfb-1331":{"compact":"Same care for everyone came first. So did one health record that every doctor can see.","mode":"new_lead","expanded":"What should hospitals and doctors put first as healthcare gets harder to pay for?"},"sfb-1479":{"compact":"Good public care wherever you live, citizens said, and fast help when it’s urgent.","mode":"new_lead","expanded":"What should hospitals and doctors put first as healthcare gets harder to pay for?"},"sfb-1480":{"compact":"Stop people from getting sick, citizens said. The region’s health plan pointed to them.","mode":"new_lead","expanded":"What should hospitals and doctors put first as healthcare gets harder to pay for?"},"sfb-1478":{"compact":"Make hospitals places people want to work, said three out of four.","mode":"new_lead","expanded":"What should hospitals and doctors put first as healthcare gets harder to pay for?"},"sfb-1624":{"compact":"They wanted better trains and buses and Europe’s greenest capital. The plan agreed.","mode":"new_lead","expanded":"What does the Copenhagen area need to get right in the next ten years?"},"sfb-1635":{"compact":"Jobs came first, with training to match. Politicians sat at every table to listen.","mode":"new_lead","expanded":"What does the north of Denmark need most?"},"sfb-1636":{"compact":"Good care mattered more than a hospital nearby, if help could reach people fast.","mode":"new_lead","expanded":"Would you travel farther for a better hospital?"},"sfb-1716":{"compact":"Ten groups across the state all asked for more buses, vans and other public transit.","mode":"new_lead","expanded":"With less money for roads, what should New Mexico spend it on?"},"sfb-1735":{"compact":"They wrote rules for asking people before an area’s plans change. Now it’s required.","mode":"new_lead","expanded":"When plans for your area change, how should you be asked?"},"sfb-1753":{"compact":"Young people aged 12 to 24 helped set the goals for the state’s plan for its youth.","mode":"new_lead","expanded":"What should the state do for its young people?"},"sfb-1792":{"compact":"Tolls for drivers? Free buses? Residents weighed nine ways to unclog Brussels.","mode":"new_lead","expanded":"How do you get a crowded city moving again?"},"sfb-1808":{"compact":"They couldn’t agree on one timetable, so the minister proposed letting schools choose.","mode":"new_lead","expanded":"What should a week at school look like?"},"sfb-1811":{"compact":"Be human, use plain words, and tell people what they’re owed before they have to ask.","mode":"new_lead","expanded":"What should dealing with the government be like?"},"sfb-1949":{"compact":"They worked on a “constitution” for their part of Tokyo. It took effect the next year.","mode":"new_lead","expanded":"If your neighborhood had a constitution, what should it say?"},"sfb-2041":{"compact":"They thought local sweets deserved more fans. Then ten of them went and found some.","mode":"new_lead","expanded":"What could you do yourself to liven up your town?"},"sfb-2125":{"compact":"Should a whole city vote on big questions? Five years on, the city was still unsure.","mode":"new_lead","expanded":"Which decisions should go to a vote of the whole city?"},"new51-d825d6baa065":{"compact":"Greener streets, safer walks, cleaner parks. Each time, the town hall had to answer.","mode":"new_lead","expanded":"What would make this part of Brussels greener, safer and cleaner?"},"new51-c96aff8aa355":{"compact":"Reusable takeaway dishes and farm visits for schools: the city took up both.","mode":"new_lead","expanded":"How can a town waste less, shop smarter and do right by the climate?"},"md-e901b87fff04":{"compact":"Buy local, calm the traffic, put the common good first, and explain things better.","mode":"new_lead","expanded":"What should change after the pandemic’s first months?"},"md-6da7230b1d4d":{"compact":"Keep it affordable and let each area help decide. The city took on most of the advice.","mode":"new_lead","expanded":"How can everyone in Arnhem heat their home without gas, and still afford it?"},"md-0e4c6364ba59":{"compact":"More homes and shops by the fast buses, safe sidewalks, and nobody priced out.","mode":"new_lead","expanded":"What should neighborhoods look like once faster buses arrive?"},"audit75-vorarlberg-energy-hittisau-2010":{"compact":"Show people what works next door, and make it easy to leave the car at home.","mode":"new_lead","expanded":"What would get people in mountain villages to use less energy?"},"audit75-vorarlberg-energy-thueringen-2010":{"compact":"Help people renovate, and let villages look into small water power of their own.","mode":"new_lead","expanded":"How could four Alpine valleys use less energy and make more of their own?"},"audit75-vorarlberg-energy-sulz-2010":{"compact":"They talked prices and rewards, and how smart meters and electric cars could help.","mode":"new_lead","expanded":"What would get households to change how they use energy?"},"los-lagos-climate-assembly-2023":{"compact":"Chile’s first climate assembly agreed on 31 ways to make a regional plan work.","mode":"new_lead","expanded":"What should come first in a climate plan for a region of forests, lakes and islands?"},"6593263c9a14":{"compact":"Residents wanted more places to meet, and more help between young and old.","mode":"new_lead","expanded":"What does a town need so that people of all ages can live well together?"},"83334647f253":{"compact":"50 residents wanted art in every neighborhood. Several ideas have been tried out.","mode":"new_lead","expanded":"How could the arts make life better for everyone in Coventry?"},"160577210193":{"compact":"The council took up 34 of 38 climate proposals. Then budget cuts slowed the work.","mode":"new_lead","expanded":"How can Rheden stop adding to climate change by 2040?"},"5709fac5b9c0":{"compact":"20 voters studied a housing measure and wrote up the best case for each side.","mode":"new_lead","expanded":"Should Portland-area voters borrow $653 million for affordable homes?"},"sfb-19":{"compact":"Residents made 181 suggestions for better transit, then checked on the results.","mode":"new_lead","expanded":"What would make buses and trams easier to use in Hanover?"},"sfb-31":{"compact":"People in Berlin and Budapest wanted a greener, more open and more united Europe.","mode":"new_lead","expanded":"What should the European Union focus on next?"},"sfb-35":{"compact":"Students asked for brighter rooms, quick repairs and more places to study.","mode":"new_lead","expanded":"What would make a 1970s university a better place to study?"},"sfb-37":{"compact":"Students wanted one system for courses, exams and grades. They have one now.","mode":"new_lead","expanded":"What should a university’s computer system do for its students?"},"sfb-206":{"compact":"The state fired the city council. Then 100 residents redesigned how to elect one.","mode":"new_lead","expanded":"When a whole city council is fired, who decides what the next one should look like?"},"sfb-41":{"compact":"World-class museums, but hard to find your way around. Residents said what to change.","mode":"new_lead","expanded":"How do you turn a cluster of great museums into a place people want to spend the day?"},"sfb-45":{"compact":"The town pool was worn out. The new one is cleaned by plants instead of chlorine.","mode":"new_lead","expanded":"Fix up a worn-out swimming pool, or build a new one somewhere else?"},"sfb-44":{"compact":"Homes were needed, but people liked their small town. Residents set out how it could grow.","mode":"new_lead","expanded":"How does a small town next to a booming city grow without losing what people love about it?"},"sfb-161":{"compact":"Sixteen residents heard from teachers, a psychiatrist and people who had used drugs.","mode":"new_lead","expanded":"What can a neighborhood do about drugs, beyond calling the police?"},"sfb-42":{"compact":"Steam trains, a park and old sawmill halls: what to do with land argued over for 20 years.","mode":"new_lead","expanded":"What should a town do with a big empty site it has argued about for 20 years?"},"sfb-213":{"compact":"How to make nights out safer without shutting them down? Residents had 25 ideas.","mode":"new_lead","expanded":"Can a city make its nights out safer without killing the fun?"},"sfb-233":{"compact":"The city and state planners disagreed on a site. So 17 residents heard the case for each.","mode":"new_lead","expanded":"If a city and the state can’t agree on where to build, why not ask the people who live there?"},"sfb-231":{"compact":"After a day of discussion, more people wanted a new bridge. It opened 20 years later.","mode":"new_lead","expanded":"When an old wooden bridge wears out, do you save it or replace it?"},"sfb-251":{"compact":"Twenty of the 50 residents weren’t sure about the plant. By the end, nobody was in favor.","mode":"new_lead","expanded":"Should a small town accept a plant that turns factory waste into energy?"},"sfb-1008":{"compact":"Old stoves were fouling the air. Residents wanted them gone within five years.","mode":"new_lead","expanded":"How do you clean up the air when the smoke comes from people’s own stoves?"},"sfb-1035":{"compact":"Change how the city votes, or how it listens? Residents cared more about listening.","mode":"new_lead","expanded":"What would get more people involved in running their city?"},"pritzwalk-insek-citizens-council-2027":{"compact":"Residents will help shape the plan for their town and the villages around it.","mode":"new_lead","expanded":"What should a small town and its villages look like in the years ahead?"},"athens-citizens-assembly-public-space-2026":{"compact":"Residents picked by lottery told the mayor how they want a say over parks and streets.","mode":"new_lead","expanded":"How should people in Athens have a say over their streets, parks and empty buildings?"},"tachiarai-residents-council-2014":{"compact":"Every year this small town draws residents by lottery, and acts on what they come up with.","mode":"new_lead","expanded":"What happens when a small town asks a new group of residents for advice every single year?"},"jp-energy-options-2012":{"compact":"After Fukushima, 285 people drawn at random weighed how much nuclear power to keep.","mode":"new_lead","expanded":"After the Fukushima disaster, how much of Japan’s electricity should come from nuclear power?"},"jp-pensions-2011":{"compact":"People from all over Japan talked through who should pay for pensions, and views shifted.","mode":"new_lead","expanded":"Who should pay for pensions when there are more retired people and fewer workers?"},"jp-tokai-nuclear-own-issue-2020":{"compact":"In a village with a nuclear plant, neighbors picked by lottery found a way to talk about it.","mode":"new_lead","expanded":"How do you talk about nuclear power when your neighbors work at the plant?"},"JPN-atsugi-climate-2023":{"compact":"Residents wrote their own climate plan for the city, then started putting it to work.","mode":"new_lead","expanded":"What can the people of one city do to stop adding to climate change?"},"JPN-tokachi-shimizu-plan-2019":{"compact":"Residents helped shape this farm town’s ten-year plan, and were asked back to check on it.","mode":"new_lead","expanded":"What should a small farming town in northern Japan look like ten years from now?"},"JPN-fujisawa-decarbonization-2025":{"compact":"Residents tried out climate-friendly habits at home before telling the city what would help.","mode":"new_lead","expanded":"How can the homes in a seaside city stop adding to climate change?"},"JPN-shizuoka-climate-2026":{"compact":"Thirty residents spent weeks living with less carbon, then said what gets in the way.","mode":"new_lead","expanded":"What stops people from cutting carbon at home, and what would make it easier?"},"ted-matsudo-climate":{"compact":"Two new groups of residents worked out what a city without carbon would mean day to day.","mode":"new_lead","expanded":"What would daily life look like in a city that no longer adds to climate change?"},"JPN-edogawa-climate-2022":{"compact":"In a part of Tokyo that lies mostly below sea level, residents helped write the climate plan.","mode":"new_lead","expanded":"How should a part of Tokyo that lies mostly below sea level get ready for a hotter, wetter world?"},"ted-komaki":{"compact":"Every year, a new group of residents drawn by lottery spends a day on the city’s future.","mode":"new_lead","expanded":"What do people in Komaki want for their city this year?"},"JPN-fujisawa-choice-2010":{"compact":"After a day of talking, more residents wanted the city to focus on what matters most.","mode":"new_lead","expanded":"As the city ages and its buildings wear out, what should city hall do, and what should neighbors do?"},"ted-voice-of-shizuoka":{"compact":"For 16 years, the city drew residents by lottery to hear from people who rarely speak up.","mode":"new_lead","expanded":"How does a city hear from the people who never come to its meetings?"},"JPN-ichihara-waste-2025":{"compact":"Before charging for trash bags, the city talked it over with residents picked by lottery.","mode":"new_lead","expanded":"How can a city throw away less, and should people pay for each bag of trash?"},"mn-deliberate-resolve-2023":{"compact":"Most wanted a bigger parliament, elected in a fairer way. The constitution was changed.","mode":"new_lead","expanded":"Should Mongolia have more members of parliament, and choose them a different way?"},"de-bw-gymnasium-2023":{"compact":"They voted 49 to 2 for a nine-year high school again. The state brought it back.","mode":"new_lead","expanded":"Should students headed for college spend eight years in high school, or nine?"},"nl-utrecht-new-year-2023":{"compact":"Residents said to ban New Year’s fireworks. The city agreed, though many ignored it.","mode":"new_lead","expanded":"How should a city celebrate New Year’s Eve without so many fireworks and fires?"},"uk-oxford-climate-2019":{"compact":"Nine in ten wanted Oxford to cut its carbon faster. The city put £19 million behind it.","mode":"new_lead","expanded":"Should Oxford stop adding to climate change sooner than the rest of the country?"},"de-role-world-2021":{"compact":"Germans picked by lottery said how their country should act abroad, from trade to peace.","mode":"new_lead","expanded":"What part should Germany play in the world?"},"ted-mozambique-climate-2026":{"compact":"In three provinces, residents said how money from gas and mining should be spent.","mode":"new_lead","expanded":"How should money from gas and mining help people live with floods, droughts and storms?"},"tz-national-gas-2015":{"compact":"After two days of talk, more people chose to sell the gas and spend it on public needs.","mode":"new_lead","expanded":"If your country found a fortune in natural gas, what should it do with the money?"},"eu-europolis-2009":{"compact":"After three days of talk, support for strong action on climate change went up.","mode":"new_lead","expanded":"Would Europeans vote differently if they had a few days to talk it over?"},"uk-wales-democratic-participation-2019":{"compact":"Sixty people in Wales were asked how to have more say. Hold more of these, they said.","mode":"new_lead","expanded":"How can people in Wales have more say in what their parliament does?"},"uk-scotland-parliament-participation-2022":{"compact":"Nineteen Scots told parliament to ask people like them more often. It has held two more.","mode":"new_lead","expanded":"How can people from every part of Scotland have a say in their parliament?"},"ted-st-petersburg-your-budget":{"compact":"Residents drawn by lottery chose 100 projects for their city. Most of them were built.","mode":"new_lead","expanded":"What would people build if they could spend part of their city’s money?"},"ted-sosnovy-bor-budget":{"compact":"Every year this town draws residents by lottery to help decide what it builds next.","mode":"new_lead","expanded":"What if a town let a few residents, picked by lottery, plan part of its budget?"},"nl-gelderland-climate-2022":{"compact":"In four days, 150 residents came up with 44 ways to tackle climate change.","mode":"new_lead","expanded":"What should a whole province do about climate change?"},"ted-brussels-deliberative-committees":{"compact":"Residents picked by lottery work with lawmakers on problems like homelessness.","mode":"new_lead","expanded":"What happens when residents and members of parliament write proposals side by side?"},"ted-vienna-climate-team":{"compact":"Residents picked by lottery decide which neighbors’ ideas for a greener city get built.","mode":"new_lead","expanded":"If your neighborhood had money to go green, who should pick the projects?"},"ted-ourcare-canada-2023":{"compact":"Give everyone a family doctor or nurse practitioner, three provinces’ panels said.","mode":"new_lead","expanded":"What should be done for the more than six million Canadians who have no family doctor?"},"ca-metrolinx-standing-2018":{"compact":"For 19 months, residents picked by lottery advised the Toronto region’s transit agency.","mode":"new_lead","expanded":"What if a transit agency kept a group of ordinary riders around to ask?"},"br-recife-youth-climate":{"compact":"Young people asked for a climate emergency fund and a public group to watch progress.","mode":"new_lead","expanded":"How should Recife protect the poorer neighborhoods hit hardest by floods and landslides?"},"au-future-melbourne-2016":{"compact":"Residents, workers and business owners shaped the city’s goals for the next ten years.","mode":"new_lead","expanded":"What should Melbourne be like in ten years?"},"uk-nest-pension-members-2026":{"compact":"Savers told a £70 billion pension fund what to invest in. It’s moving to drop vapes.","mode":"new_lead","expanded":"Who should decide how your pension money is invested?"},"ca-workplace-democracy-national-2024":{"compact":"Workers should be asked before big decisions are made, a group of Canadians said.","mode":"new_lead","expanded":"How much say should people have in how their workplace is run?"},"ca-workplace-democracy-ontario-2022":{"compact":"Know your rights, then be safe to speak up: 32 people on having a say at work.","mode":"new_lead","expanded":"What stops people from speaking up at work?"},"fr-paris-participation-2019":{"compact":"Twenty residents’ ideas passed the city council, and led to a permanent assembly.","mode":"new_lead","expanded":"How can Parisians have more say in decisions between elections?"},"fr-paris-tourist-rentals-2021":{"compact":"Limit vacation rentals by district, residents said, but don’t cut the nights allowed.","mode":"new_lead","expanded":"How can Paris have tourists and still keep homes for the people who live there?"},"fr-paris-hospitals-2019":{"compact":"Protect hospital budgets and do more to keep people well, twenty residents told Paris.","mode":"new_lead","expanded":"What should Paris do about its strained hospitals?"},"fr-paris-working-class-neighborhoods-2023":{"compact":"Residents of ten districts helped write the city’s plan for its poorer neighborhoods.","mode":"new_lead","expanded":"How could life be better in my neighborhood tomorrow?"},"fr-paris-seniors-2016":{"compact":"Stop taking away the benches, 180 older Parisians told the city, and let us pitch in.","mode":"new_lead","expanded":"What makes a city a good place to grow old?"},"ted-european-citizens-consultations-2007":{"compact":"More than 1,800 Europeans asked their leaders to act together on energy and migration.","mode":"new_lead","expanded":"What should Europe do about energy, families and immigration?"},"ted-france-future-of-europe-2021":{"compact":"In 18 regions, people picked by lottery said what they’d change about Europe.","mode":"new_lead","expanded":"As a French citizen, what would you like to change about Europe?"},"ted-germany-citizens-forum-2011":{"compact":"All 25 areas agreed: Germany’s schools should follow one set of standards nationwide.","mode":"new_lead","expanded":"As Germany gets older and more diverse, what will keep it together?"},"de-bw-corona-2021":{"compact":"Never close the schools again, residents told the state after a year of COVID talks.","mode":"new_lead","expanded":"How should a state deal with a pandemic while people are living through it?"},"be-wallonia-parliament-participation-2024":{"compact":"Residents and lawmakers called for a permanent citizens’ council in Wallonia.","mode":"new_lead","expanded":"How can people in Wallonia always have a say, and not just on election day?"},"br-porto-alegre-career-2009":{"compact":"Pay teachers and police for good work, not only for years served, residents said.","mode":"new_lead","expanded":"Should teachers and police officers get raises for years on the job, or for results?"},"cn-shanghai-puxing-2015":{"compact":"Neighbors judged 24 local projects, and many changed their minds after talking.","mode":"new_lead","expanded":"Which neighborhood projects deserve the money?"},"ted-zeguo-town-budget":{"compact":"Year after year, villagers picked by lottery sat down with officials over the budget.","mode":"new_lead","expanded":"Can ordinary villagers help decide how a Chinese town spends its money?"},"de-filder-dialog-2012":{"compact":"Most wanted another route to the airport. The railroad and its partners said no.","mode":"new_lead","expanded":"Where should the new train line to Stuttgart’s airport run?"},"de-stuttgart-opera-2020":{"compact":"Keep the opera in its old home and fix it up, most members said. It’s still undecided.","mode":"new_lead","expanded":"Is it worth a fortune to save a city’s old opera house?"},"de-munich-paketpost-2021":{"compact":"Most said yes to two towers of 155 meters. Four years later the city approved them.","mode":"new_lead","expanded":"Should Munich build the tallest towers it has ever had?"},"de-dresden-peace-2025":{"compact":"Residents asked for places to meet and safer streets. A year on, little had happened.","mode":"new_lead","expanded":"How do we want to live together in Dresden?"},"nl-zeist-fireworks-2023":{"compact":"One big fireworks show for all, residents said. The town council voted yes, unanimously.","mode":"new_lead","expanded":"How can New Year’s Eve be fun without being dangerous?"},"uk-romsey-community-facilities-2024":{"compact":"Residents helped design a new community center, but the council chose another site.","mode":"new_lead","expanded":"What should a town’s new community center have, and where should it go?"},"uk-elmbridge-climate-2025":{"compact":"Residents wrote 18 ideas on transport, homes and nature. The council backed them.","mode":"new_lead","expanded":"What can we do right here about climate change?"},"uk-scotland-policing-2025":{"compact":"Show up, be open, and don’t let the apology be a one-off, members told the police.","mode":"new_lead","expanded":"What would help LGBTQI+ people in Scotland trust the police?"},"au-melbourne-affordable-housing-2023":{"compact":"Tax homes left empty at up to 10 percent, residents said. The council backed the ideas.","mode":"new_lead","expanded":"How can a big city make sure people can afford to live there?"},"au-noosa-organic-waste-2015":{"compact":"Noosa residents asked for a green bin. Two years later most homes in town had one.","mode":"new_lead","expanded":"How can we keep food and garden waste out of the landfill?"},"au-darebin-budget-2014":{"compact":"Residents were given $2 million of city money, and put the most into the poorest area.","mode":"new_lead","expanded":"How should we spend $2 million of the city’s money?"},"au-nsw-energy-tamworth-2012":{"compact":"A country jury said no to coal seam gas and nuclear until the public trusts them.","mode":"new_lead","expanded":"Where should New South Wales get its electricity?"},"ted-barwon-water-panels":{"compact":"Residents set the goal for 50 years of water, then checked the plan that followed.","mode":"new_lead","expanded":"Where will our water come from as it gets hotter and drier?"},"au-coliban-prices-2022":{"compact":"Customers accepted higher water bills, and got help for struggling families doubled.","mode":"new_lead","expanded":"How do we prepare for tomorrow and stay fair to customers today?"},"au-melbourne-water-for-life-2021":{"compact":"Melbourne’s four water utilities let residents set the goal for the next 50 years.","mode":"new_lead","expanded":"How do we meet Melbourne’s water needs for the next 50 years?"},"au-southeast-water-prices-2021":{"compact":"Customers met online through lockdown to help plan five years of water and bills.","mode":"new_lead","expanded":"What should your water company spend money on, and what should it cost?"},"ted-ausgrid-voice-of-community":{"compact":"Electricity customers helped shape a five-year plan for Sydney’s power lines.","mode":"new_lead","expanded":"How should your power company plan ahead and still be fair today?"},"au-jemena-prices-2024":{"compact":"Customers asked for cheaper power at sunny times of day and help with home batteries.","mode":"new_lead","expanded":"What should your power company do about prices, solar and electric cars?"},"au-aamri-research-2023":{"compact":"Lab staff picked by lottery wrote new rules on sex and gender in medical research.","mode":"new_lead","expanded":"How should medical research take sex and gender into account?"},"ted-mornington-peninsula-panels":{"compact":"A yearly citizens’ panel advised this council until new councillors voted to end it.","mode":"new_lead","expanded":"What do you want life here to be like in 2040?"},"ted-bayside-community-panels":{"compact":"Residents picked the goals for 2050, and later groups helped turn them into plans.","mode":"new_lead","expanded":"What should Bayside be like in 30 years?"},"ted-glen-eira-community-panels":{"compact":"Residents asked that no new public building ever cost their city its green space.","mode":"new_lead","expanded":"What should the city protect, and what should it build?"},"au-kingston-vision-2021":{"compact":"The council promised to adopt the residents’ vision for their city word for word.","mode":"new_lead","expanded":"What kind of city do you want Kingston to be?"},"au-stonnington-vision-2021":{"compact":"Residents set two goals for 2040: zero emissions, and daily needs within 20 minutes.","mode":"new_lead","expanded":"What should Stonnington be like in 2040?"},"au-dandenong-vision-plan-2021":{"compact":"In a city of immigrants, residents wrote a vision that calls it “a home to all.”","mode":"new_lead","expanded":"What should our city be like in 2040?"},"au-melton-vision-plan-2021":{"compact":"Residents backed ten ideas for their fast-growing city, and the council took up all ten.","mode":"new_lead","expanded":"What does a fast-growing city need most?"},"au-shepparton-vision-plan-2021":{"compact":"About 30 residents turned 1,600 local ideas into their region’s first shared vision.","mode":"new_lead","expanded":"What kind of place should Greater Shepparton be?"},"au-surf-coast-vision-2021":{"compact":"Residents of a surfing coast wanted growth limits, and a toll on tour buses.","mode":"new_lead","expanded":"How do we grow without spoiling the Surf Coast?"},"au-whittlesea-budget-2020-21":{"compact":"Residents helped decide how to spend $2 million to get their city through Covid.","mode":"new_lead","expanded":"How should we spend $2 million on recovering from Covid?"},"au-yarra-city-vision-2021":{"compact":"An inner-city council promised to accept whatever vision its residents came up with.","mode":"new_lead","expanded":"What should Yarra be like in 2036?"},"ted-wyndham-community-panels":{"compact":"Residents told a booming suburb to push harder for the transit and roads it lacks.","mode":"new_lead","expanded":"How can the city spend its money in a way that’s fair to everyone?"},"ted-tajimi":{"compact":"Each summer residents picked by lottery make suggestions, and the city answers every one.","mode":"new_lead","expanded":"What happens when a city has to answer every idea its residents come up with?"},"ted-toyama":{"compact":"Each fall about 45 residents picked by lottery spend a morning on their city’s future.","mode":"new_lead","expanded":"What would make young people want to stay in Toyama, or come back?"},"ted-ami":{"compact":"Residents picked by lottery bring ideas, and the town writes back about each one.","mode":"new_lead","expanded":"How could a town throw away less, get more people to vote, or make its parks nicer?"},"ted-kumiyama":{"compact":"Neighbors picked by lottery dream up ideas for their small town, from safety to vegetables.","mode":"new_lead","expanded":"What would get people excited about their own town?"},"ted-chigasaki":{"compact":"Residents picked by lottery help this beach city think through one question at a time.","mode":"new_lead","expanded":"How do you hear from people who would never sign up for a city meeting?"},"ted-musashino":{"compact":"Whenever this city rewrites its long-term plan, it asks residents picked by lottery.","mode":"new_lead","expanded":"What should Musashino be like in ten years, and who should make it happen?"},"ted-takasaki-voice":{"compact":"Once a year residents picked by lottery shared ideas for their city, then voted on them.","mode":"new_lead","expanded":"How could Takasaki make more of its river, its library and its city center?"},"ted-sagamihara-minami":{"compact":"A city district kept changing its lottery until young people turned up too.","mode":"new_lead","expanded":"How do you get young people to care about the place where they live?"},"ted-incheon-pledge-juries":{"compact":"The mayor wanted to cut a daycare promise. A jury of residents voted no.","mode":"new_lead","expanded":"Should the mayor be allowed to change a campaign promise?"},"ted-goyang-pledge-juries":{"compact":"By city rule, the mayor can’t drop a promise without putting it to a jury of residents.","mode":"new_lead","expanded":"Which of the mayor’s promises can change, and which must stay?"},"ted-north-gyeongsang-pledge-juries":{"compact":"Fifty residents a year vote on changes to the governor’s campaign promises.","mode":"new_lead","expanded":"Is the governor keeping the promises that won the election?"},"ted-guro-pledge-juries":{"compact":"Residents approved 40 changes to the mayor’s promises, but wanted to keep a pet theme park.","mode":"new_lead","expanded":"Can the mayor shrink a promise after winning the election?"},"ted-ulju-pledge-juries":{"compact":"Residents blocked a road change 15 to 9, then split 12 to 12 on a marina project.","mode":"new_lead","expanded":"Should the county go ahead with changes to the mayor’s promises?"},"ted-seongbuk-pledge-juries":{"compact":"Residents agreed to drop a garage under a school. Students had had enough noise.","mode":"new_lead","expanded":"When is it right to break a campaign promise?"},"ted-gyeonggi-pledge-juries":{"compact":"Voters checked their governor’s promises, and approved four changes to them.","mode":"new_lead","expanded":"Which promises should the governor be allowed to change?"},"kr-gangwon-province-pledges-2022":{"compact":"Residents went over 139 promises. In the end 11 were changed and one was dropped.","mode":"new_lead","expanded":"Which of the new governor’s promises should go ahead?"},"kr-gangwon-education-pledges-2026":{"compact":"Fifty residents voted on six changes the elected head of schools wanted to make.","mode":"new_lead","expanded":"Can the head of schools change what voters were promised?"},"ted-yeongdeok-pledge-juries":{"compact":"Residents of a small fishing county checked promises like emergency medical care.","mode":"new_lead","expanded":"Is the county mayor keeping campaign promises?"},"kr-yeonsu-pledges-2025":{"compact":"Residents approved 12 changes to the mayor’s promises, then asked for a police station.","mode":"new_lead","expanded":"Which promises can change, and what should come next?"},"kr-mapo-pledges-2024":{"compact":"Residents approved about a dozen changes to the mayor’s promises after plans shifted.","mode":"new_lead","expanded":"What should happen to promises that can’t be kept?"},"ted-geumcheon-pledge-juries":{"compact":"Residents approved nine changes to the mayor’s promises and offered 36 ideas.","mode":"new_lead","expanded":"How can the mayor do a better job of keeping promises?"},"ted-gwanak-pledge-juries":{"compact":"Residents gave 17 suggestions. The district said yes to ten, in full or in part.","mode":"new_lead","expanded":"What would make the mayor’s promises work better?"},"ted-gangnam-pledge-juries":{"compact":"In Seoul’s richest district, residents picked by lottery check up on the mayor.","mode":"new_lead","expanded":"Is the mayor of Gangnam keeping campaign promises?"},"ted-seosan-pledge-juries":{"compact":"Every year of the mayor’s term, 40 residents came to check on the promises.","mode":"new_lead","expanded":"Is the mayor on track with campaign promises?"},"ted-nonsan-pledge-juries":{"compact":"Residents voted on every change to the mayor’s promises: 22 one year, 11 the next.","mode":"new_lead","expanded":"Which changes to the mayor’s promises are fair?"},"ted-paju-pledge-juries":{"compact":"In a city on the border with the North, residents check the mayor’s promises.","mode":"new_lead","expanded":"Should the city be allowed to change what the mayor promised?"},"kr-hwaseong-pledges-2024":{"compact":"Halfway through the mayor’s term, residents checked which promises were on track.","mode":"new_lead","expanded":"How are the mayor’s promises coming along?"},"kr-hanam-pledges-2025":{"compact":"Residents reviewed 20 of the mayor’s promises, including a long-awaited subway link.","mode":"new_lead","expanded":"What is holding up the subway and other promises?"},"ted-gangbuk-pledge-juries":{"compact":"Residents judge whether the mayor’s reasons for changing a promise hold up.","mode":"new_lead","expanded":"Is there a good reason to change this promise?"},"ted-seongdong-pledge-juries":{"compact":"Residents visited the building sites to see if the mayor’s promises were real.","mode":"new_lead","expanded":"Are the mayor’s promises really being built?"},"ted-inje-pledge-juries":{"compact":"In a mountain county full of army bases, residents check the mayor’s promises.","mode":"new_lead","expanded":"Which of the county mayor’s promises can change?"},"kr-gwangju-gyeonggi-pledges-2024":{"compact":"Two years into the mayor’s term, residents reviewed 18 promises, one by one.","mode":"new_lead","expanded":"Is the mayor halfway to keeping campaign promises?"},"kr-uiryeong-pledges-2024":{"compact":"One of the country’s smallest counties asked 30 residents about a promise under review.","mode":"new_lead","expanded":"Should the county mayor be allowed to change this promise?"},"kr-north-chungcheong-education-pledges-2021":{"compact":"Fifty residents checked up on what the elected head of schools had promised.","mode":"new_lead","expanded":"Is the head of schools keeping promises to parents and students?"},"ted-germany-climate-plan-2050-panels":{"compact":"Citizens wanted Germany off coal by 2030. The government’s plan left out a date.","mode":"new_lead","expanded":"What should Germany do about climate change by 2050?"},"ted-germany-high-tech-medicine-panels":{"compact":"Citizens welcomed high-tech medicine, as long as it leaves more time for people.","mode":"new_lead","expanded":"How much technology do we want in our health care?"},"ted-germany-energy-technologies-panels":{"compact":"Months after Fukushima, citizens asked for energy made close to home.","mode":"new_lead","expanded":"How do we replace nuclear power?"},"de-erfurt-tax-fairness-2025":{"compact":"Strangers from across Germany agreed: tax big inheritances, ease up on small pensions.","mode":"new_lead","expanded":"What would a fair tax system look like?"},"ted-bavaria-future-of-work-workshops":{"compact":"Employers asked 196 Bavarians about work. The answer: respect, fair pay, flexible hours.","mode":"new_lead","expanded":"How do we want to work in the future?"},"ted-germany-future-health-care-panels":{"compact":"After COVID, citizens in four cities asked for one public health insurance for all.","mode":"new_lead","expanded":"What should health care look like in the future?"},"de-cofoe-national-2022":{"compact":"A hundred Germans wanted student exchanges in Europe opened to every schoolchild.","mode":"new_lead","expanded":"What do you want from the European Union?"},"de-moers-participation-2025":{"compact":"Residents asked for a city office that makes sure people are heard.","mode":"new_lead","expanded":"How should the city let people have a say?"},"de-kirchseeon-2040-2025":{"compact":"Residents dreamed up a town for 2040. The council answered with 41 decisions.","mode":"new_lead","expanded":"What should our town be like in 2040?"},"de-ansbach-rezatauen-2025":{"compact":"Given a choice between parking and green space by the river, residents wanted both.","mode":"new_lead","expanded":"What should the land by the river become?"},"ted-luebeck-lumo-bus-councils":{"compact":"Residents wanted more buses on call, and a ride from the door for those who need it.","mode":"new_lead","expanded":"Could a bus you order replace the family car?"},"ted-berlin-mobility2grid-panels":{"compact":"Fewer cars on our street? Yes, said Berliners, if the trains and buses get better.","mode":"new_lead","expanded":"What would it take to live without a car?"},"de-berlin-experience-transport-2021":{"compact":"Half of them owned cars. They said what it would take to give them up.","mode":"new_lead","expanded":"What would make you give up your car?"},"de-vorpommern-co2-2020":{"compact":"Raise the price of carbon fast, residents said, but help people who can’t afford it.","mode":"new_lead","expanded":"How can we make polluting cost more without being unfair?"},"de-frey-sustainable-education-2021":{"compact":"In Germany’s green city, residents said the problem wasn’t a lack of classes.","mode":"new_lead","expanded":"How can everyone in town learn to live greener?"},"de-bocholt-future-2020":{"compact":"Residents worried about stolen bikes. Some of them stayed on to help fix it.","mode":"new_lead","expanded":"How can the city get people moving?"},"de-weyarn-local-vision-2020":{"compact":"Fifty people were expected. Seventy-three came to say how their village should grow.","mode":"new_lead","expanded":"What kind of place do we want to be?"},"de-feldafing-2015":{"compact":"Residents wrote a wish list for an army base, and it went to architects across Europe.","mode":"new_lead","expanded":"What should become of the army base?"},"de-ottersberg-hofstelle-2024":{"compact":"Residents weighed neighbors’ worries against the need for homes, and said build.","mode":"new_lead","expanded":"What should be built where the old farm stood?"},"de-lotte-mobility-2022":{"compact":"Residents set the ground rules before the traffic planners started drawing.","mode":"new_lead","expanded":"Who should get more room on the road, and who less?"},"ted-matsue":{"compact":"In a city with a nuclear plant, residents set up their own lottery to talk things over.","mode":"new_lead","expanded":"Can neighbors talk about nuclear power without picking sides?"},"ted-nara":{"compact":"In villages that are getting smaller and older, neighbors picked by lottery made plans.","mode":"new_lead","expanded":"What can a village do for itself when its people are leaving?"},"ted-kawasaki-ward-talks":{"compact":"Neighbors picked by lottery talk about city hall waits, staying healthy and room for kids.","mode":"new_lead","expanded":"If you have to wait an hour at city hall, what would make it bearable?"},"ted-kawasaki-wards-2014":{"compact":"Each of the city’s seven wards drew its own group to picture life ten years on.","mode":"new_lead","expanded":"What would you like your part of the city to be like in ten years?"},"ted-kawasaki-public-buildings":{"compact":"Residents picked by lottery thought about what to do with old schools, libraries and halls.","mode":"new_lead","expanded":"When public buildings get old, which ones do people really need?"},"JPN-kawasaki-mirai-2024-south":{"compact":"Residents of all ages, children too, talked about disasters, growing old and the climate.","mode":"new_lead","expanded":"What should a big city get right in the years ahead?"},"ted-sapporo-snow":{"compact":"Clearing snow costs more every year, so the city asked residents what they could live with.","mode":"new_lead","expanded":"If a snowy city can’t afford to clear it all, what should give?"},"ted-sapporo-coming-of-age":{"compact":"Japan’s new adults get a big party each January. Residents were asked if it’s worth it.","mode":"new_lead","expanded":"Do we still need a big ceremony for turning 20?"},"ted-sapporo-having-a-say":{"compact":"Residents picked by lottery told the city how well it was listening.","mode":"new_lead","expanded":"How do you hear from the people who never speak up?"},"ted-sapporo-ward-office":{"compact":"Before tearing down an old city office, Sapporo asked the people who stand in line there.","mode":"new_lead","expanded":"What would make a city office easier to use?"},"JPN-sapporo-inclusive-city-2025":{"compact":"Residents picked by lottery used Lego bricks to show what getting along means to them.","mode":"new_lead","expanded":"What does it take for all kinds of people to get along in one city?"},"JPN-sapporo-master-plan-2014":{"compact":"Residents picked by lottery pictured downtown, the subway stops and the suburbs in 20 years.","mode":"new_lead","expanded":"What should your city look like in 20 years?"},"ted-sapporo-vision-2011":{"compact":"Two groups picked by lottery helped Sapporo think about its next ten years.","mode":"new_lead","expanded":"What do you want your city to be known for in ten years?"},"JPN-sapporo-community-development-2013":{"compact":"Why don’t more people help out where they live? Thirty residents were honest about it.","mode":"new_lead","expanded":"What keeps you from getting involved where you live?"},"JPN-sapporo-budget-review-2010":{"compact":"Residents picked by lottery voted on which city programs should be cut.","mode":"new_lead","expanded":"Which city programs aren’t worth the money?"},"ted-sapporo-program-review":{"compact":"Residents picked by lottery told the city how its programs could work better.","mode":"new_lead","expanded":"Is the city doing a good job, and how would you fix it?"},"JPN-tawaramoto-fifth-plan-2025-2026":{"compact":"Residents and students pictured their town in ten years, and said who should do what.","mode":"new_lead","expanded":"Where should a small town be ten years from now?"},"ted-iyo":{"compact":"Residents drawn by lottery talk about their shrinking city. In 2023 they tried ChatGPT.","mode":"new_lead","expanded":"Can a computer help a shrinking city think?"},"ted-mitaka-kitano":{"compact":"A highway junction was coming. Residents planned what to put on its roof.","mode":"new_lead","expanded":"If a highway has to come through, what should go on top?"},"ca-st-michaels-family-health-2016":{"compact":"Patients redesigned the doctor’s visit in a day. The clinic made most of the changes.","mode":"new_lead","expanded":"What would make going to the doctor better?"},"ca-youth-digital-safety-2023":{"compact":"Young Canadians asked for a social media watchdog. Parliament now has a bill for one.","mode":"new_lead","expanded":"What would make the internet safer for young people?"},"br-osasco-climate-justice":{"compact":"People in two flood-prone districts wrote their own list for the city’s next plan.","mode":"new_lead","expanded":"What should the city do first to keep us safe from floods and landslides?"},"fr-poitou-charentes-climate-evaluation-2008":{"compact":"Citizens graded their region’s climate work. The region answered them point by point.","mode":"new_lead","expanded":"Is our region doing enough about climate change?"},"ca-bc-biolibrary-2009":{"compact":"Citizens told a tissue bank when it must ask permission. It used their advice.","mode":"new_lead","expanded":"If a hospital keeps a bit of your tissue for research, should it ask you first?"},"ted-kirov-region-peoples-budgets":{"compact":"Residents drawn by lot chose a gym repair, water pipes, a ski lodge and a better park.","mode":"new_lead","expanded":"If you had 3 million rubles for your town, what would you fix?"},"ru-cherepovets-peoples-budget-2013":{"compact":"Residents first wanted to fix housing. Then they saw the bill, and chose sports fields.","mode":"new_lead","expanded":"How would you spend 15 million rubles on your city?"},"br-ilheus-orla-viva":{"compact":"Fourteen neighbors turned 1,500 ideas for the beachfront into one letter to the council.","mode":"new_lead","expanded":"What should become of the city’s best-known beachfront?"},"ted-rhone-alpes-citizens-workshops":{"compact":"Residents advised a French region on transport, tiny particles and its own work.","mode":"new_lead","expanded":"What should a region ask its citizens before it decides?"},"at-egg-centre-2016":{"compact":"Villagers asked for a square and a road around the center. So far they have the square.","mode":"new_lead","expanded":"How can we make our village center a place people want to be?"},"at-roitham-2023":{"compact":"“Let’s make something of it”: drawn villagers kicked off a new plan for their community.","mode":"new_lead","expanded":"What does our village need for a good future?"},"ch-geneva-demoscan-2021":{"compact":"Citizens wrote a plain guide to a pension vote. Then voters ended the lifetime pensions.","mode":"new_lead","expanded":"Should former ministers get a pension for life?"},"br-sao-paulo-internet-2019":{"compact":"Eighty Brazilians spoke up on fake news and online identity for a worldwide debate.","mode":"new_lead","expanded":"What kind of internet do we want?"},"ca-southeast-ontario-health-2008":{"compact":"Residents and health workers wrote a vision for care that the region kept using.","mode":"new_lead","expanded":"What should our health care stand for?"},"ca-toronto-housing-tenant-communications-2011":{"compact":"Toronto asked 28 public housing tenants how their landlord should talk to them.","mode":"new_lead","expanded":"How should a landlord with thousands of tenants keep them informed?"},"be-cofoe-national-2021":{"compact":"Belgians drawn at random asked the EU to keep doing this: panels of citizens like them.","mode":"new_lead","expanded":"How can ordinary people have more of a say in the European Union?"},"be-brussels-europe-yourope-youth-2022":{"compact":"Young people in Brussels asked for the vote at 16 in Europe and more trains.","mode":"new_lead","expanded":"What should Europe change for people your age?"},"it-cofoe-national-2022":{"compact":"Italians said Europe should measure how happy people are, not only how much they make.","mode":"new_lead","expanded":"What should Europe’s economy be for?"},"lt-cofoe-national-2022":{"compact":"Weeks before the war in Ukraine, Lithuanians wanted a tougher, more united Europe.","mode":"new_lead","expanded":"What should Europe do together in the world?"},"jp-fujimi-jurors":{"compact":"The first time in Japan that residents picked by lottery voted on what a city should fund.","mode":"new_lead","expanded":"Which city programs are worth paying for?"},"jp-wako-large-projects":{"compact":"A new mayor asked residents picked by lottery which big projects should go ahead.","mode":"new_lead","expanded":"Which of a city’s big building plans are worth finishing?"},"jp-higashimurayama-ordinance":{"compact":"For a year and a half, residents picked by lottery worked on rules the city has to follow.","mode":"new_lead","expanded":"What should a city promise its own residents?"},"jp-yuzawa-facilities-2018":{"compact":"With fewer children every year, residents weighed what to do with schools and halls.","mode":"new_lead","expanded":"What do you do with a school when there aren’t enough children?"},"jp-iwakura-school-meal-site-2017":{"compact":"A kitchen that fed the city’s schools had closed. What should go there?","mode":"new_lead","expanded":"What would you do with an old kitchen by the river?"},"jp-iwakura-comprehensive-plan-2019":{"compact":"Residents picked by lottery made a newspaper about their city ten years from now.","mode":"new_lead","expanded":"What would you like to read about your city in ten years?"},"jp-narashino-future-children-2007":{"compact":"Strangers picked by lottery spent a day on schools, child care and keeping kids safe.","mode":"new_lead","expanded":"What do children need from the place they grow up in?"},"jp-koriyama-asmachi-2016":{"compact":"Residents picked by lottery each left with one small thing they’d do for the city.","mode":"new_lead","expanded":"What do you wish for your city, and what will you do about it?"},"jp-zama-comprehensive-plan-2009":{"compact":"Residents picked by lottery talked about their city’s future, and who should do what.","mode":"new_lead","expanded":"What’s the city’s job, and what’s ours?"},"JPN-mito-7th-comprehensive-plan-2022":{"compact":"People under 40, picked by lottery, talked about raising children and finding good jobs.","mode":"new_lead","expanded":"What would make young people want to build a life here?"},"JPN-koga-comprehensive-plan-2023":{"compact":"Residents picked by lottery talked about getting around, making a living and raising kids.","mode":"new_lead","expanded":"What would bring people to Koga, and keep them there?"},"JPN-seki-town-planning-2023":{"compact":"Residents picked by lottery dreamed up a free candy shop, water play in the park and more.","mode":"new_lead","expanded":"What would you change about the place where you live?"},"JPN-kashiwa-comprehensive-plan-2023":{"compact":"Asked to picture the future, most groups chose a city where all kinds of people talk.","mode":"new_lead","expanded":"What would you like Kashiwa to be known for?"},"JPN-mizuho-comprehensive-plan-2024":{"compact":"Twelve residents picked by lottery spent a morning on what they’d like to brag about.","mode":"new_lead","expanded":"What would make you proud to show friends around your city?"},"JPN-akaiwa-future-design-2024":{"compact":"Residents pictured the best Akaiwa in ten years, then told people today how to get there.","mode":"new_lead","expanded":"If you were living ten years from now, what would you tell people today?"},"JPN-toshima-ward-plan-2024":{"compact":"In a busy part of Tokyo, residents talked about loneliness, parks, disasters and more.","mode":"new_lead","expanded":"How do you keep people from being alone in a crowd?"},"ted-ishioka":{"compact":"A shrinking city asked residents picked by lottery what makes it worth staying for.","mode":"new_lead","expanded":"How does a small city keep from disappearing?"},"ted-chitose":{"compact":"Residents picked by lottery talked about downtown, the river and raising children.","mode":"new_lead","expanded":"What does our city need most this year?"},"JPN-samukawa-2018-books":{"compact":"Neighbors picked by lottery had ideas for a book fair, and for finding people to run it.","mode":"new_lead","expanded":"How do you get people to come to a book fair, and to help run it?"},"JPN-tama-climate-2025":{"compact":"Residents and high school students checked how the city’s climate plan was going.","mode":"new_lead","expanded":"Is the city keeping up with its climate plan, and what can we do?"},"JPN-kanagawa-regional-government-2009":{"compact":"Should Japan trade its 47 prefectures for a few big regions? Residents spent a day on it.","mode":"new_lead","expanded":"Should Japan replace its prefectures with a few big regions?"},"sfb-228":{"compact":"About 100 residents studied a plan for high-rises by the beach. They stayed wary of towers.","mode":"new_lead","expanded":"How tall should buildings be at one of Perth’s favorite beaches?"},"sfb-237":{"compact":"A mining town was short of homes. Residents and designers worked out where to build.","mode":"new_lead","expanded":"Where should a booming mining town put its new homes?"},"sfb-281":{"compact":"A Scottish town’s bonfire had grown too big for comfort. Residents found a way to keep it.","mode":"new_lead","expanded":"Could Peterhead keep its November bonfire and make it safer?"},"sfb-293":{"compact":"All 14 backed testing for a “better” population. After studying it, most no longer did.","mode":"new_lead","expanded":"Should the government encourage prenatal tests to improve the “quality” of the population?"},"sfb-298":{"compact":"Residents said yes, with conditions. The city never found anyone to build it.","mode":"new_lead","expanded":"Should Kaohsiung build a cable car across its harbor?"},"sfb-345":{"compact":"Internet insiders weighed 13 ways to get the next billion people online.","mode":"new_lead","expanded":"How could the next billion people get online?"},"sfb-350":{"compact":"Told to leave their flooded land, villagers in Malawi said what would help them instead.","mode":"new_lead","expanded":"How could people in Malawi’s Nsanje district live more safely with floods?"},"sfb-382":{"compact":"Thirty residents told a steel city how to bring arts and culture within everyone’s reach.","mode":"new_lead","expanded":"How could Hamilton make arts and culture easier to take part in?"},"sfb-384":{"compact":"Cancer patients and their relatives told their hospital what needed to change.","mode":"new_lead","expanded":"What would make cancer care easier for patients and families in Ottawa?"},"sfb-399":{"compact":"For two years, 28 residents advised the city’s planners. Not all of them felt heard.","mode":"new_lead","expanded":"What happens when ordinary residents advise city planners for two years?"},"sfb-481":{"compact":"Someone should check that countries keep their climate promises, nearly nine in ten said.","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-487":{"compact":"Poorer countries should act on climate with or without rich countries’ money, most said.","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-407":{"compact":"For two years, 32 residents advised city planners on housing and other big plans.","mode":"new_lead","expanded":"What do residents want city planners to keep in mind as Toronto grows?"},"sfb-526":{"compact":"Most said climate change should be a national priority in South Korea, and wasn’t yet.","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-529":{"compact":"What poorer countries do should depend partly on rich countries’ money, most said.","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-530":{"compact":"Most feared climate action would make life worse. Nine in ten still wanted Taiwan to act.","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-531":{"compact":"Three in four were very worried about climate change. Fewer would do “whatever it takes.”","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-537":{"compact":"Almost everyone wanted the U.S. to act on climate. A quarter wanted no carbon tax.","mode":"new_lead","expanded":"What should world leaders agree to at the Paris climate talks?"},"sfb-561":{"compact":"People from all over Australia wanted deeper climate cuts than their government had offered.","mode":"new_lead","expanded":"What should world leaders agree to at the Copenhagen climate summit?"},"sfb-568":{"compact":"Countries that break their climate promises should pay dearly for it, most said.","mode":"new_lead","expanded":"What should world leaders agree to at the Copenhagen climate summit?"},"sfb-572":{"compact":"Only a quarter were very worried about climate change. All of them wanted Spain in a deal.","mode":"new_lead","expanded":"What should world leaders agree to at the Copenhagen climate summit?"},"sfb-603":{"compact":"In the middle of a financial crisis, 95% wanted Europe to police banks and money markets.","mode":"new_lead","expanded":"What should the European Union do about Europe’s economic and social future?"},"sfb-616":{"compact":"About 100 people from across Poland spent a weekend on what Europe should do next.","mode":"new_lead","expanded":"What should the European Union do about Europe’s economic and social future?"},"sfb-611":{"compact":"They came to give Europe advice. Few of them expected its leaders to listen.","mode":"new_lead","expanded":"What should the European Union do about Europe’s economic and social future?"},"sfb-1074":{"compact":"Residents wanted Munich’s old food market repaired without losing its character.","mode":"new_lead","expanded":"How should Munich fix up its 200-year-old food market without spoiling it?"},"sfb-1160":{"compact":"Young people wanted a livelier town center, and bars a wheelchair could get into.","mode":"new_lead","expanded":"What would you change in your town, and what would make you want to join in politics?"},"sfb-1161":{"compact":"An Austrian community of scattered villages asked how to keep its young people.","mode":"new_lead","expanded":"How can Waldburg stay a good place to live for people of every age?"},"sfb-1176":{"compact":"They started with dog mess and litter, and ended up talking about getting along.","mode":"new_lead","expanded":"What would it take for Bregenz to feel like a European city of culture?"},"sfb-1177":{"compact":"Free to pick any topic, they chose litter and public toilets.","mode":"new_lead","expanded":"What should Bregenz do about litter and its public toilets?"},"sfb-1190":{"compact":"They pictured young and old living side by side. Homes like that now stand there.","mode":"new_lead","expanded":"What could a new housing project in the middle of the village do for Krumbach?"},"sfb-1196":{"compact":"They came up with 75 ideas for a greener city, from fewer cars to local food.","mode":"new_lead","expanded":"What will make Feldkirch fit for the future?"},"sfb-1197":{"compact":"A fight about a school turned into a talk about the future of the hillside villages.","mode":"new_lead","expanded":"How should the villages between Nenzing and Frastanz develop?"},"sfb-1235":{"compact":"With its only hotel gone and no babies being born, a mountain village asked its residents.","mode":"new_lead","expanded":"What would bring life back to a village that was slowly emptying out?"},"sfb-1238":{"compact":"Residents were ready to close the run-down pool. The town council took 12 more years.","mode":"new_lead","expanded":"What should the village do with an indoor pool that was falling apart?"},"sfb-1239":{"compact":"The pool was losing money every year. Residents said buy it anyway.","mode":"new_lead","expanded":"Should a small mountain village keep an indoor pool it could barely afford?"},"sfb-1284":{"compact":"A group drawn by lottery gave a village’s ten-year plan its starting ideas.","mode":"new_lead","expanded":"What should life in Eberstalzell look like in 10 or 15 years?"},"sfb-1304":{"compact":"Residents wanted parked cars underground and more green. They got part of it.","mode":"new_lead","expanded":"What should become of one of the main squares in Wels?"},"sfb-1305":{"compact":"Within months, traffic by a school had improved and fields were becoming meadows.","mode":"new_lead","expanded":"What should Saxen work on next, and what do its young people need?"},"sfb-1312":{"compact":"Fifteen women, aged 17 to 82, said what their town was missing.","mode":"new_lead","expanded":"What do the women of Wilhering need for a good life there?"},"sfb-1355":{"compact":"Keep paper tickets, they said, so nobody is tracked or shut out for lack of a bank card.","mode":"new_lead","expanded":"As tickets go digital, how should people pay for Berlin’s trains and buses?"},"sfb-1374":{"compact":"Many said to improve the ordinary buses. Years later the city dropped its bigger plan.","mode":"new_lead","expanded":"What’s the best way to get people across the south of Sagamihara?"},"sfb-1376":{"compact":"The city calls it Japan’s first government-run discussion with people picked by lottery.","mode":"new_lead","expanded":"How can a neighborhood keep its children safe?"},"sfb-1379":{"compact":"The city says their ideas helped shape its official disaster plan.","mode":"new_lead","expanded":"How can people protect their families in a disaster, and cope afterward?"},"sfb-1380":{"compact":"The city answered their ideas one by one. Most were left to decide later.","mode":"new_lead","expanded":"What belongs in Mitaka’s plan for the years ahead?"},"1e1ebf3a23f1":{"compact":"They wanted their city to feel closer to its lake, and a say in what came next.","mode":"new_lead","expanded":"What matters most to the people who live in Bregenz?"},"0f84ef6c0052":{"compact":"They wanted less traffic, better buses, more trees, and a say in every big decision.","mode":"new_lead","expanded":"How can Bregenz become a nicer place to live?"},"edeb422fca92":{"compact":"Eleven people in one Austrian town tried something the state says was new in Europe.","mode":"new_lead","expanded":"What should Wolfurt hold on to as it plans for the future?"},"sfb-1381":{"compact":"Residents wanted a new city hall worth visiting. The old one is still in use.","mode":"new_lead","expanded":"If Mitaka rebuilds its city hall, what should the new one be like?"},"sfb-1383":{"compact":"Residents said to cover a sunken highway junction with parks. It’s planned, with no date.","mode":"new_lead","expanded":"If a big highway junction is built here, how should the neighborhood around it look?"},"sfb-1384":{"compact":"Residents put the town bus first, and saw that a new hospital was out of reach.","mode":"new_lead","expanded":"What should the town of Toyoyama work on first?"},"sfb-1385":{"compact":"Residents wanted a cheaper, more frequent bus. One group’s idea, a mall stop, came true.","mode":"new_lead","expanded":"How can the town bus work better, and how can neighbors get ready for a disaster?"},"sfb-1386":{"compact":"Residents’ answers to crime: flowers, street lights, and saying hello.","mode":"new_lead","expanded":"How can neighbors cut crime, and find people willing to lead local groups?"},"sfb-1387":{"compact":"Residents asked for defibrillators in the town’s corner stores. The next year, they went in.","mode":"new_lead","expanded":"What should change in the second half of Toyoyama’s ten-year plan?"},"sfb-1388":{"compact":"An airport town’s residents wanted its children to grow up around planes and sports.","mode":"new_lead","expanded":"What would help children grow up happy and full of life in Toyoyama?"},"sfb-1389":{"compact":"After five years of residents’ meetings, people chose what the next ones should take on.","mode":"new_lead","expanded":"Should Toyoyama keep asking residents picked by lottery, and about what?"},"sfb-1390":{"compact":"A residents’ group ran this one, on a sleepy museum and the next big earthquake.","mode":"new_lead","expanded":"How can the town’s aviation hall draw more people, and how can families get ready for a big quake?"},"sfb-1391":{"compact":"Residents described the town they want. It helped shape the motto of the next plan.","mode":"new_lead","expanded":"What should Toyoyama be like ten years from now?"},"sfb-1393":{"compact":"Residents’ ideas joined a city’s top projects, and a one-time meeting became a habit.","mode":"new_lead","expanded":"What should the coastal city of Iyo do to build its future?"},"sfb-1394":{"compact":"Hardly anyone knew about a new day care for sick children. They wanted more like it.","mode":"new_lead","expanded":"How can Iyo’s new projects reach the people they are meant for?"},"sfb-1395":{"compact":"Residents wanted to wave down the city bus. Now they can, on part of every route.","mode":"new_lead","expanded":"What would help Iyo reach the goals in its ten-year plan?"},"sfb-1399":{"compact":"Residents helped shape a plan for 2030. The council passed it without a single no.","mode":"new_lead","expanded":"What should Eisenstadt be like in 2030?"},"sfb-1582":{"compact":"Sixteen women told the city what would make life in Vienna more equal.","mode":"new_lead","expanded":"What needs to happen for women in Vienna to have an equal chance in every part of life?"},"sfb-1622":{"compact":"Residents ended a long fight by backing a second subway line. It’s years late.","mode":"new_lead","expanded":"Should Gwangju go ahead and build its second subway line?"},"sfb-1654":{"compact":"Residents said: give clear answers, let us track our problem, tell us how it ended.","mode":"new_lead","expanded":"What should people be able to expect when they contact their local council?"},"sfb-1686":{"compact":"Neighbors set their own agenda for the town, from safer roads to helping each other.","mode":"new_lead","expanded":"What matters most for the future of Borne?"},"sfb-1688":{"compact":"Hundreds of residents talked about their city. The top idea: plant more green ourselves.","mode":"new_lead","expanded":"What could be better, nicer or different in Eindhoven?"},"sfb-1691":{"compact":"In one day, people came up with sixty plans for their city. Officials took up few of them.","mode":"new_lead","expanded":"How can we make Nijmegen a better city?"},"sfb-1692":{"compact":"Residents dreamed of a livelier old city, and put a tram timetable on the agenda.","mode":"new_lead","expanded":"What would you like to change about Schiedam?"},"sfb-1693":{"compact":"Residents met in the city’s oldest church, and wanted more pride in their city.","mode":"new_lead","expanded":"What do you dream of for Schiedam, and what worries you?"},"sfb-1696":{"compact":"Residents set out how to care for protected land. Whether the council listened is disputed.","mode":"new_lead","expanded":"What is the best way to manage Nillumbik’s Green Wedge, now and in the future?"},"sfb-1726":{"compact":"In 2001, residents said the internet should add to meeting in person, never replace it.","mode":"new_lead","expanded":"Could the internet give people more of a say in politics?"},"sfb-1732":{"compact":"Residents helped write their city’s ten-year plan. It still guides the council today.","mode":"new_lead","expanded":"What should Palmerston aim for over the next ten years?"},"sfb-1769":{"compact":"Residents backed voting online, 16 to 1. After a security scare, the council said no.","mode":"new_lead","expanded":"Should people in Edmonton be able to vote online in city elections?"},"sfb-1777":{"compact":"Residents wanted a cooler, greener, safer city. Their values went into the 2030 plan.","mode":"new_lead","expanded":"What kind of city should Darwin be in 2030?"},"sfb-1820":{"compact":"Their idea: teach locals to love the town first, then make everyone an ambassador.","mode":"new_lead","expanded":"What can ordinary residents do to bring visitors to Tajimi?"},"sfb-1821":{"compact":"One of their ideas was electric bikes at the station. You can rent them there today.","mode":"new_lead","expanded":"How could Tajimi be a livelier place?"},"sfb-1843":{"compact":"They wanted a library to stay and talk in. Tama’s new one, years later, has rooms for both.","mode":"new_lead","expanded":"What do people in Tama want from their libraries?"},"sfb-1850":{"compact":"The public could suggest the topic. Thirty residents then worked on aging well.","mode":"new_lead","expanded":"How can older people stay healthy and independent in our town?"},"sfb-1867":{"compact":"Residents loved the green and the farms. They wanted the city’s trash crisis fixed.","mode":"new_lead","expanded":"What would make people want to go on living in Koganei?"},"sfb-1872":{"compact":"Before giving advice, residents put on weights to feel what it’s like to be old.","mode":"new_lead","expanded":"How can neighbors help each other live healthy, safe lives?"},"sfb-1890":{"compact":"Asked how to help children, residents kept coming back to one thing: saying hello.","mode":"new_lead","expanded":"What can we do right now for our children?"},"sfb-1894":{"compact":"They asked the city to fix the neglected side of the station. It’s now due around 2030.","mode":"new_lead","expanded":"What should Wako do over the next ten years?"},"sfb-1895":{"compact":"Among residents’ favorite ideas: a team to cheer for, and a clinic where you can go to cry.","mode":"new_lead","expanded":"What should Funabashi work on over the next ten years?"},"sfb-1898":{"compact":"Residents met at the fire station to talk about raising children in their city.","mode":"new_lead","expanded":"What would make Abiko a better place to raise children?"},"sfb-1914":{"compact":"They wanted a park with water by the station. The city had one in mind, and built it.","mode":"new_lead","expanded":"How can our station and our river bring Tajimi to life?"},"sfb-1916":{"compact":"Local food was just ahead at first. After a day of talking, nature and tourism won.","mode":"new_lead","expanded":"Which green future should Numazu aim for?"},"sfb-1922":{"compact":"Residents rode the streetcar, then told the city how they’d make it longer and better.","mode":"new_lead","expanded":"Would a longer streetcar line bring Sapporo to life?"},"sfb-1923":{"compact":"Residents liked a longer line but worried about cost, a big reason it was later dropped.","mode":"new_lead","expanded":"Where should Sapporo’s streetcar go, and how can it pay its way?"},"sfb-1932":{"compact":"Teenagers and adults asked why people were leaving, and what might bring them back.","mode":"new_lead","expanded":"Why is our city losing people, and what would draw them in?"},"sfb-1939":{"compact":"Moka asked 28 residents what the city should be known for, and how to spread the word.","mode":"new_lead","expanded":"What should Moka be known for?"},"sfb-1951":{"compact":"Residents worked on a ten-year plan. One top wish: look after those who do the caring.","mode":"new_lead","expanded":"What should Musashino be like in ten years?"},"sfb-1968":{"compact":"Eighteen residents’ ideas: tours for singles, farm schools for children, grassy schoolyards.","mode":"new_lead","expanded":"What should Suzaka be like ten years from now?"},"sfb-1973":{"compact":"One table told city hall to remember who it works for, and told residents to follow up.","mode":"new_lead","expanded":"How can residents and their local government understand each other better?"},"sfb-1996":{"compact":"Can a lottery reach people who never speak up? Researchers used this meeting to find out.","mode":"new_lead","expanded":"What matters most for Takasaki’s future?"},"sfb-1997":{"compact":"Five months after the great earthquake, residents asked for a safe place in each area.","mode":"new_lead","expanded":"How should Fujioka get ready for a disaster?"},"sfb-2001":{"compact":"Residents wanted more help for parents. Much was there already. They hadn’t heard.","mode":"new_lead","expanded":"How can neighbors help each other raise children?"},"sfb-2008":{"compact":"The city planned for 60 people. More than 100 said yes, so it invited them all.","mode":"new_lead","expanded":"What should Suginami be like in ten years?"},"sfb-2012":{"compact":"Residents wanted green space where city hall stood. The city was leaning that way too.","mode":"new_lead","expanded":"What should go where city hall used to be?"},"sfb-2018":{"compact":"The city tried asking residents picked at random. Ten years later, it was still doing it.","mode":"new_lead","expanded":"What can citizens do in Atsugi?"},"sfb-2019":{"compact":"Twenty residents shared ideas for a livelier city, one of many ways the city asked people.","mode":"new_lead","expanded":"How can Isehara become a livelier city?"},"sfb-2034":{"compact":"Residents talked about how to make the city a good place to live, and a good one to visit.","mode":"new_lead","expanded":"How can Wakayama be a good place to live and to visit?"},"sfb-2038":{"compact":"Ideas included jobs so young people could stay, and a street lined with cherry trees.","mode":"new_lead","expanded":"What would make Makurazaki a better place?"},"sfb-2042":{"compact":"Residents looked for ways to make more of the city’s history, and to spread the word.","mode":"new_lead","expanded":"How can Mito make more of its history, and let people know?"},"sfb-2057":{"compact":"Their top idea was to make more of the river. The city had begun to, and a café is coming.","mode":"new_lead","expanded":"How can we bring downtown Takasaki to life?"},"sfb-2060":{"compact":"Residents looked ahead. One hope kept coming up: neighbors who know each other.","mode":"new_lead","expanded":"What should Saitama and its neighborhoods be like in the future?"},"sfb-2072":{"compact":"Residents came up with ways to draw people to their city. Their ideas fed into a city plan.","mode":"new_lead","expanded":"How can Machida draw people in, and tell the world about itself?"},"sfb-2073":{"compact":"Most had never had a say in city plans before. Nearly all went home more interested.","mode":"new_lead","expanded":"What should Setagaya be like in twenty years?"},"sfb-2079":{"compact":"A shrinking seaside city asked: how many people should live here in 24 years?","mode":"new_lead","expanded":"What should Zushi be like in 24 years?"},"sfb-2082":{"compact":"Bullet trains were coming. Residents worked on how to make visitors want to come back.","mode":"new_lead","expanded":"How can Kurobe get bullet-train visitors to come back?"},"sfb-2093":{"compact":"Residents talked about health checkups, and a park on land that is still a U.S. air base.","mode":"new_lead","expanded":"How can more people get health checks, and what should a new park be for?"},"sfb-2097":{"compact":"Nature for children, better buses, clear winter roads: ideas for the city’s plan.","mode":"new_lead","expanded":"What would make Ishikari a place people want to stay?"},"sfb-2103":{"compact":"Residents and high-school Red Cross members talked about getting ready for a disaster.","mode":"new_lead","expanded":"How should Hitachiota get ready for a disaster?"},"sfb-2114":{"compact":"Help for working parents, restful spots downtown, and buses that carry bikes.","mode":"new_lead","expanded":"What would bring people in Takasaki closer together?"},"sfb-2115":{"compact":"A footbath, a day for a local silk hero, a place to meet, events run by residents.","mode":"new_lead","expanded":"What would make life in Fujioka more fun?"},"sfb-2129":{"compact":"They wanted a library where city hall stood. One was already planned, and came in 2023.","mode":"new_lead","expanded":"What should replace the old city hall, and how can Kurobe use natural energy?"},"sfb-2138":{"compact":"Old and young should teach each other, they said: old games for smartphone help.","mode":"new_lead","expanded":"How can everyone, old and young, play a part in Tajimi?"},"sfb-2139":{"compact":"More help for families, like care for sick children. In 2025 a nursery began it.","mode":"new_lead","expanded":"What would make Ishioka a good place to raise children and stay?"},"sfb-2149":{"compact":"Good walks, clearer city news, and tourism that gives something back to locals.","mode":"new_lead","expanded":"What should Kawagoe work on next?"},"sfb-2151":{"compact":"Not just “what should the city do?” but “what can we do ourselves?”","mode":"new_lead","expanded":"What can residents and the city do to reach Ito’s goals for 2020?"},"sfb-2154":{"compact":"Residents checked the city’s rules on giving people a say. The city added new sections.","mode":"new_lead","expanded":"What should change in Itami’s rules on giving residents a say?"},"sfb-2156":{"compact":"What makes a long life a good one? Residents wanted places to belong and work near home.","mode":"new_lead","expanded":"How can people in Chigasaki live well into old age?"},"sfb-2158":{"compact":"How do you get people to love the hill in the middle of town? Residents had lots of ideas.","mode":"new_lead","expanded":"How can Komaki get people to know and love its historic hill?"},"sfb-2165":{"compact":"Invited residents could bring a friend. Together they pictured their Tokyo suburb’s future.","mode":"new_lead","expanded":"What do residents want Kiyose to become?"},"sfb-2170":{"compact":"Residents reworked the plans for their main street with the designer in the room.","mode":"new_lead","expanded":"How should Agliana’s main street be redesigned?"},"sfb-2174":{"compact":"Two mayors’ teams each had a site in mind for the village center. Residents chose another.","mode":"new_lead","expanded":"Where should Galliano’s community center go, and what should it be?"},"sfb-2182":{"compact":"Carrara was losing its neighborhood councils. A jury worked out what should come next.","mode":"new_lead","expanded":"What should replace Carrara’s neighborhood councils?"},"sfb-2189":{"compact":"An old produce market became a place for young people. They helped draw up the plans.","mode":"new_lead","expanded":"What should Empoli’s old produce market become?"},"sfb-2216":{"compact":"Pisa was losing its district councils. Residents helped work out what should come next.","mode":"new_lead","expanded":"What should replace Pisa’s district councils?"},"sfb-2219":{"compact":"Residents spent a Saturday on how Prato should grow. The city was arguing about it too.","mode":"new_lead","expanded":"What should guide how Prato grows?"},"sfb-2235":{"compact":"Residents wrote a health pact. Children planned how to walk to school together.","mode":"new_lead","expanded":"How can two towns cut traffic and pollution and get people walking?"},"new51-a1052cd7a4fd":{"compact":"Residents said how to cut the town’s emissions. Most of their ideas went into its plan.","mode":"new_lead","expanded":"How should Blackpool cut its carbon emissions to net zero by 2030?"},"new51-05a10f51d1e0":{"compact":"The council took up all ten climate proposals, one in changed form, and added three.","mode":"new_lead","expanded":"What should Rotterdam do next, with and for its residents, to meet its climate goals?"},"new51-0c01ac2177c4":{"compact":"Residents worked out climate-friendly habits for daily life. The city made them a guide.","mode":"new_lead","expanded":"What can people in Musashino do in daily life to help stop climate change?"},"new51-4f6068235ca2":{"compact":"Twenty residents pictured a carbon-free city. Some of their views went into its plan.","mode":"new_lead","expanded":"How should Sapporo change into a city that adds no carbon to the air?"},"new51-931b9843e9b0":{"compact":"Residents set seven aims for a greener, friendlier town. Its plan now starts from them.","mode":"new_lead","expanded":"What should life in Rudersdal look like in a sustainable future?"},"new51-b1da64c8077d":{"compact":"Residents spent a day testing the city’s climate ideas. Many wanted it to go further.","mode":"new_lead","expanded":"What should Leicester do to become carbon neutral?"},"new51-b905a613e56e":{"compact":"Londoners made 53 proposals for cleaner air. Its council built much of a new plan on them.","mode":"new_lead","expanded":"How can Wandsworth clean up its air in a way that improves health and helps the climate?"},"new51-0e0d443daad7":{"compact":"The mayor promised to act on any idea with 80% support. Residents passed 32 of 35.","mode":"new_lead","expanded":"How can the city and its residents use less energy and more renewable power?"},"md-f2aca1cb3169":{"compact":"Citizens told France’s post office what older and younger people will need from it.","mode":"new_lead","expanded":"What should the post office do for an aging population and for young people over the next ten years?"},"md-b941063f1ac2":{"compact":"Residents helped run a budget that neighbors vote on. A new citizens’ council is next.","mode":"new_lead","expanded":"Which projects in Auderghem should get a share of the town’s money?"},"md-04e42251e7d8":{"compact":"Residents put health care and schools ahead of transport. Two ideas won a city vote.","mode":"new_lead","expanded":"How should four years of city money be spent in Pirituba-Jaraguá?"},"md-5613f4c17beb":{"compact":"Residents split up 500 million reais, putting nearly half into schools and homes.","mode":"new_lead","expanded":"How should four years of city money be spent in São Miguel Paulista?"},"md-c39d5eb3eaee":{"compact":"Residents told their town which services to protect and what they could live without.","mode":"new_lead","expanded":"How can Greve keep good public services as money and staff get tighter?"},"md-cf75ec203b56":{"compact":"Residents and professionals wrote ten ideas for safer streets. Eight went into the plan.","mode":"new_lead","expanded":"What would make Villeurbanne safer and calmer?"},"md-530326412055":{"compact":"Residents asked for park rangers, safer parks and wilder ones. The council wrote a plan.","mode":"new_lead","expanded":"How can Newham’s parks and green spaces be better, and open to everyone?"},"md-01843e86566e":{"compact":"Residents said how police could win back trust. Police and the council agreed to a plan.","mode":"new_lead","expanded":"How can the police build trust with all communities and make Waltham Forest feel safer?"},"md-1d6b5610be50":{"compact":"After voters rejected more paid parking, residents worked out ten other ideas.","mode":"new_lead","expanded":"What should Haarlem do about too many cars and too little parking?"},"md-d863b627d8a7":{"compact":"Residents worked out 62 ideas to help close a budget gap. The town council took up 40.","mode":"new_lead","expanded":"What could Zeist do differently or better to close a gap of €10 million?"},"audit75-wales-socialcare2018":{"compact":"Jurors wanted a personal guide for everyone who needs care. Wales agreed only in part.","mode":"new_lead","expanded":"What really matters in social care to people in Wales?"},"jp-backfill-ninomiya-2024":{"compact":"Residents listed climate ideas for their town. It then helped people buy electric bikes.","mode":"new_lead","expanded":"What should Ninomiya do about climate change so the town can thrive for a thousand years?"},"jp-backfill-matsudo-2023":{"compact":"Residents listed 32 things people can do at home, then rated which matter and are easy.","mode":"new_lead","expanded":"What can the people of Matsudo do to cut the city’s carbon emissions?"},"jp-backfill-sapporo-2025":{"compact":"Residents said how to cut carbon from homes and travel. The draft plan marks their ideas.","mode":"new_lead","expanded":"How can Sapporo cut the carbon from its homes and its travel?"},"gr-west-achaea-consultation-committee-2019":{"compact":"Fifteen residents drawn by lottery joined local groups to advise on the town’s budget.","mode":"new_lead","expanded":"What should West Achaea plan and spend money on in the coming year?"},"uk-oxford-nature-2025":{"compact":"Residents asked for clean rivers, green corridors and someone to speak up for nature.","mode":"new_lead","expanded":"How can we make Oxford a place where people and nature thrive together?"},"30271d150fbb":{"compact":"Residents tied fake news to money in politics, and asked for limits on political families.","mode":"new_lead","expanded":"How can the Philippines protect social media from fake news during elections?"},"sfb-83":{"compact":"Spend more on preschool? Six jurors said more, six said the same and five said less.","mode":"new_lead","expanded":"Should the state of Minnesota spend more, less or the same on preschool?"},"sfb-218":{"compact":"Residents, industry and officials planned to move more cargo by train instead of truck.","mode":"new_lead","expanded":"How should cargo get through Perth without ruining neighborhoods?"},"sfb-234":{"compact":"Staff from every level of one state office advised on planning land and roads together.","mode":"new_lead","expanded":"How can one office plan land and transport so that they fit together?"},"sfb-241":{"compact":"More than 200 people pictured the region they wanted in 2020, with its waters protected.","mode":"new_lead","expanded":"What should the Peel region be like in 2020?"},"sfb-334":{"compact":"After a weekend on the state’s money troubles, more people would pay a higher sales tax.","mode":"new_lead","expanded":"With money short, which taxes should go up, and what should Michigan protect?"},"sfb-372":{"compact":"Residents sorted 23 hospital services and said which five others should run instead.","mode":"new_lead","expanded":"Which services should a small-town hospital keep when the money runs out?"},"sfb-374":{"compact":"Residents were asked what should come first in health care. We can’t find their answer.","mode":"new_lead","expanded":"What should come first in health care for this part of Ontario?"},"sfb-377":{"compact":"A youth council joined a push for Ontario to have one clear plan for its young people.","mode":"new_lead","expanded":"What should Ontario do for its young people?"},"sfb-389":{"compact":"Two thirds backed a higher sales tax to pay for new transit. The premier later said no.","mode":"new_lead","expanded":"Who should pay for new trains, buses and roads around Toronto?"},"sfb-857":{"compact":"After the yellow vest protests, nearly every group asked for assemblies chosen by lottery.","mode":"new_lead","expanded":"What should change in France’s taxes, public services, environment and democracy?"},"sfb-960":{"compact":"They voted 19 to 5 to give schools the tax money that used to go back to companies.","mode":"new_lead","expanded":"When companies pay more tax than expected, should schools get the extra?"},"sfb-1032":{"compact":"Jurors wanted reasons from AI on jobs and crime. In medicine, being right came first.","mode":"new_lead","expanded":"Should AI have to explain its decisions, even if that makes it wrong more often?"},"sfb-1097":{"compact":"Residents took turns as taxpayers, citizens and service users to say what they expect.","mode":"new_lead","expanded":"What should government do to make Johannesburg a good place to live?"},"sfb-1150":{"compact":"Residents put buses, trains and bikes first, with homes shielded from traffic.","mode":"new_lead","expanded":"What should Vorarlberg’s new transport plan aim for?"},"sfb-1184":{"compact":"Neighbors from ten Alpine towns asked to think and act as one valley.","mode":"new_lead","expanded":"What do I need to live well in Montafon?"},"sfb-1323":{"compact":"Sixteen residents offered 81 ideas, from simpler fares to stronger village centers.","mode":"new_lead","expanded":"What should Salzburg do now so that people can get around well in the future?"},"sfb-1356":{"compact":"City and country neighbors wanted closer ties, clean energy and more for young people.","mode":"new_lead","expanded":"What does the countryside around Landshut need for the years ahead?"},"sfb-1357":{"compact":"Residents of a struggling corner of Bavaria asked for jobs, doctors and a fair share.","mode":"new_lead","expanded":"What does the countryside around Wunsiedel need for the years ahead?"},"sfb-1401":{"compact":"Residents named addiction as a problem in their valley, and the towns acted.","mode":"new_lead","expanded":"What should the future of the Pielach Valley look like?"},"sfb-1651":{"compact":"Residents set eight conditions before anyone changes what drivers and riders pay.","mode":"new_lead","expanded":"Under what conditions, if any, would Victorians accept a change in how they pay for roads and public transport?"},"sfb-1697":{"compact":"Residents asked for one simple transit system in place of a patchwork.","mode":"new_lead","expanded":"What should guide Greater Montréal’s first plan for public transit across the whole region?"},"sfb-1734":{"compact":"Residents helped shape a climate deal between towns, companies and local groups.","mode":"new_lead","expanded":"What should Centre-Val de Loire do about climate change?"},"sfb-1825":{"compact":"Fifteen people tried out a new kind of meeting that soon spread across Japan.","mode":"new_lead","expanded":"How should groups that work for the public good be taxed?"},"sfb-1904":{"compact":"Neighbors said close ties would help families more than extra money.","mode":"new_lead","expanded":"What makes a town a good place to raise children?"}});
const compactBrowsePurposes=Object.freeze({
 '66a90733541d':'Should two nuclear reactors under construction be finished?',
 'new51-bf8f4a10017f':'How to make safe, affordable housing easier to find and keep.',
 'md-478a4547495e':'How should Korea cut corporate emissions and waste, and involve the public?',
 'sfb-1642':'Which public proposals should go into the 2019 national budget?',
 'sfb-526':'What should governments agree to at the Paris climate talks?'
});
const compactKnownCities=Object.freeze({FRA:['paris'],KOR:['seoul','seoul metro'],GBR:['london'],DEU:['berlin'],JPN:['tokyo'],ITA:['rome'],ESP:['madrid'],NLD:['amsterdam'],AUS:['sydney']});
const compactLevelNames=Object.freeze({local:'Local',municipal:'Local',regional:'Regional',national:'National',international:'International',institutional:'Institutional',location:'Local'});
function mapBrowseYear(a,site){
 const raw=String(site?.date||a.year_label||'');
 const start=String(site?'':a.date_start||'').match(/^(\d{4})(?:-|$)/)?.[1];
 const end=String(site?'':a.date_end||'').match(/^(\d{4})(?:-|$)/)?.[1];
 if(start&&end&&end!==start)return start+'–'+end;
 const range=raw.match(/\b(\d{4})\s*[–—-]\s*(\d{2}|\d{4})\b(?!-\d)/);
 if(range&&!raw.match(/\b\d{4}-\d{2}-\d{2}\b/)){
  return range[1]+'–'+(range[2].length===2?range[1].slice(0,2)+range[2]:range[2]);
 }
 return (site?raw.match(/\b\d{4}\b/)?.[0]:null)||start||
  (/^\d{4}$/.test(String(a.year||''))?String(a.year):null)||(!site?raw.match(/\b\d{4}\b/)?.[0]:null)||'Year not recorded';
}
// The year in the browse line is the event date, not a plan's target year.
function withoutDuplicateBrowseYear(caption,browseYear,id){
 const exact=browseYear.match(/^(\d{4})(?:–(\d{4}))?$/);
 if(!exact)return caption;
 const [,first,last]=exact;
 const year=last?first+'\\s*[-–—]\\s*(?:'+last+(first.slice(0,2)===last.slice(0,2)?'|'+last.slice(2):'')+')':first;
 const justYear=year+'(?![\\d]|\\s*[-–—]\\s*\\d)';
 const replace=(pattern,rewrite)=>caption.replace(new RegExp(pattern,'i'),rewrite);
 // Retain dates that name the subject, such as the 1976 presidential election
 // and Threshold 2008. Keep month/season labels (the browse line omits months).
 if(id==='sfb-51'||id==='sfb-316'||id==='sfb-327'||id==='md-af1d97d69a3e'||id==='sfb-1991')return caption;
 if(id==='sfb-1716')return replace(',\\s*'+year+'\\s+programme$','');
 if(['sfb-36','sfb-1931','sfb-2065','sfb-1282'].includes(id))return replace('\\s+'+justYear+'(?=\\s+(?:als|citizen|in|pilot)\\b)','');
 if(id==='sfb-2219')return replace('(:\\s*)'+justYear+'\\s+(?=Town Meeting)','$1');
 if(!caption.match(new RegExp('\\b'+first+'\\b')))return caption;
 let clean=replace('\\s*\\('+year+'\\)$','');
 if(clean===caption)clean=replace('\\s*,\\s*'+year+'(?=\\)$)','');
 if(clean===caption)clean=replace('\\(\\s*'+year+'\\s*,\\s*(?=[^()]+\\)$)','(');
 if(clean===caption)clean=replace('\\s*(?:,|[–—])\\s*'+year+'$','');
 if(clean===caption)clean=replace('^'+justYear+'\\s+(?=[A-Z])',''); 
 if(clean===caption&&!new RegExp('\\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|spring|summer|autumn|fall|winter)\\s+'+year+'$','i').test(caption))clean=replace('\\s+'+justYear+'(?=\\s*(?:[:–—]|$))','');
 return clean.trim()||caption;
}

const compactGeoWords=v=>String(v||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(' ')||'';
function compactTitleIncludes(title,place){
 const words=compactGeoWords(place);
 return !!words&&(' '+compactGeoWords(title)+' ').includes(' '+words+' ');
}
function mapBrowseCountry(a,site=null){
 const siteCode=String(site?.key||'').match(/^city:([A-Z]{3}):/)?.[1];
 const code=siteCode||a.country_code;
 const country=code==='USA'?'US':code==='EU'?'European Union':(siteCode?countryName(siteCode):null)||a.country||'';
 return {siteCode,code,country};
}
const compactUkNations=['Northern Ireland','Scotland','Wales','England'];
// Match known place names on this feed, not the nearest point or a national event's venue.
const compactUkPlaces={
 'Northern Ireland':['Belfast','Omagh','Derry','Creggan'],
 Scotland:['Aberdeenshire','Edinburgh','Glasgow','Peterhead','Perth'],
 Wales:['Blaenau Gwent'],
 England:['Adur','Barnet','Birmingham','Blackburn','Blackpool','Borough of Brent','Bristol','Brighton','Bude','Cambridge','Camden','Cheshire East','Copeland','Coventry','Cumbria','Devon','Dudley','Durham','Furness','Hackney','Herefordshire','Huntingdon','Kendal','Kingston upon Thames','Lambeth','Lancashire','Lancaster','Leeds','Leicester','Lewisham','London','Lower Tyne','Manchester','Newcastle upon Tyne','Newham','Nottingham','Oxford','Oxfordshire','Preston','Romsey','Shipley','Southampton','Southwark','Stoke-on-Trent','Sutton Coldfield','Tees Valley','Thurrock','Waltham Forest','Wandsworth','Warwick','West Midlands','Westminster','Windermere','Yorkshire']
};
const compactUkShortPlaces={
 'sfb-154':'Cumbria and Durham, England',
 'sfb-160':'Cambridge and Huntingdon, England',
 'sfb-161':'Lewisham, England',
 'sfb-1132':'Brent, England',
 'sfb-1620':'Sutton Coldfield, England',
 'new51-a5ab102e1d1d':'Preston, England',
 'new51-cb6741eb7209':'England',
 'new51-d5511999fb6f':'Thurrock, England',
 'md-78794903d966':'Derry, Northern Ireland',
 'md-f65b014c0cd8':'Cumbria, England',
 'md-fed4a1975ee4':'Oxford, England',
 'md-793cfaf76753':'South Yorkshire, England',
 'md-01843e86566e':'Waltham Forest, England',
 'md-356e774d5e38':'Waltham Forest, England',
 'md-2209e28cb925':'West Midlands, England',
 'uk-rethinking-water-wharfe-2021':'Yorkshire, England',
 'uk-rethinking-water-estuary-2022':'Thames Estuary, England',
 'uk-rethinking-water-windermere-2022':'Windermere, England'
};
function compactUkPlace(a,site,raw,caption){
 const short=!site&&compactUkShortPlaces[a.id];
 if(short){
  const parts=short.split(', ');
  return parts.length>1&&compactTitleIncludes(caption,parts[0])?parts[1]:short;
 }
 const key=site?.key||a.map_key||'';
 if(!site&&(a.level==='national'||/^(?:country|uk):GBR$/.test(key)))return 'United Kingdom';
 const mapped=key.match(/^nation:GBR:(.+)$/)?.[1];
 const place=raw.replace(/\s*\((?:proposed )?regional (?:recruitment|scope)\)$/i,'')
  .replace(/,\s*(?:UK|United Kingdom|Storbritannien)$/i,'').replace(/\s+participant remit$/i,'').trim();
 const nation=(compactUkNations.includes(mapped)?mapped:null)
  ||compactUkNations.find(n=>compactTitleIncludes(place,n))
  ||compactUkNations.find(n=>compactUkPlaces[n].some(t=>compactTitleIncludes(place,t)));
 if(!nation)return !place||/^(?:UK|United Kingdom)$/i.test(place)?'United Kingdom':[place,'United Kingdom'].join(', ');
 if(compactGeoWords(place)===compactGeoWords(nation))return nation;
 const city=place.split(',')[0].trim().replace(/\s+(?:city|borough|district)$/i,'');
 if(compactTitleIncludes(caption,city)||compactTitleIncludes(caption,place))return nation;
 const area=place.replace(/,\s*(?:(?:north|south)(?:[- ](?:east|west))?\s+)?(?:Northern Ireland|Scotland|Wales|England)$/i,'');
 return [area,nation].filter(Boolean).join(', ');
}
function compactCanadaPlace(place,caption){
 place=place.replace(/\s*\((?:ONA membership assembly|hospital service-area panel|province-wide youth initiative)\)$/i,'')
  .replace(/^Central-east Toronto\b/i,'Toronto')
  .replace(/,\s*Canada$/i,'').trim();
 if(!place||/^(?:Canada|unknown|not recorded|not specified|tbc|to be confirmed)$/i.test(place))return 'Canada';
 const components=place.split(',').map(c=>c.trim()).filter(Boolean);
 if(components.length>1&&compactTitleIncludes(caption,components[0]))components.shift();
 return [...components,'Canada'].join(', ');
}
const previewShortPlaces={"66efd6c21326": "France", "new51-06f6965355e6": "France", "sfb-65": "Minnesota’s 1st District, US", "sfb-67": "Twin Cities metro, Minnesota, US", "sfb-75": "Western Wisconsin, US", "sfb-310": "Texas, US", "sfb-1036": "Ohio, US", "sfb-1037": "Summit County, Ohio, US", "sfb-1038": "Summit County, Ohio, US", "sfb-1039": "Summit County, Ohio, US", "sfb-1075": "Munich region, Germany", "sfb-1076": "Braunschweig region, Germany", "sfb-1077": "Holzkirchen, Germany", "sfb-1157": "Mauthausen area, Austria", "sfb-1313": "Oberneukirchen, Austria", "sfb-1686": "Borne, Netherlands", "sfb-1726": "Baden-Württemberg, Germany", "sfb-1802": "Brussels canal area, Belgium", "sfb-1807": "French Community, Belgium", "sfb-1808": "French Community, Belgium", "sfb-2222": "Rosignano Solvay, Italy", "sfb-2231": "Media Valle del Serchio, Italy", "new51-8071e26e1b48": "Baden-Württemberg, Germany", "new51-270c28acfab5": "Two regions, Denmark", "md-7017d6392a9e": "Eastern Austria", "md-220400710864": "Wolkersdorf, Austria", "md-eb87e74dfe3c": "Vahrn / Varna, Italy", "new51-10b50113b7b2": "Rivne, Ukraine", "new51-f38ea0941fd0": "West Midlands, England", "new51-07d291563554": "Osterburg, Germany", "md-c3560e3cf991": "Sarajevo, Bosnia & Herz.", "firda-school-assembly-2025": "Friesland & Flevoland, NL", "new51-cf0d0938f747": "Paris", "md-a808159be45e": "Amager, Copenhagen, Denmark", "new51-f024399a7034": "Villeurbanne, France", "new51-ef8e5b533d4c": "Marseille, France", "new51-67e0d29f1613": "South Tyrol, Italy", "new51-dd123d623b53": "Paris", "md-2663f6181358": "Sursee-Mittelland, Switzerland", "md-d6cc4916a147": "East Belgium", "md-d50edb54e768": "France & Switzerland", "new51-447ef33284d1": "Freiburg region, Germany", "md-645da0e5ce19": "Eppan / Appiano, Italy", "md-84376f951418": "Merano, Italy", "deliberation-scotland-education-discussion-2022": "Scotland", "md-bf843b831b22": "Barrow, England", "md-6262c2d0439b": "East Belgium", "md-343919feaab6": "Narbonne area, France", "md-68e3f2df4ab3": "Northern Wipptal, Austria", "md-a626a5e3513b": "East Belgium", "audit75-schenna-community-2021": "Schenna / Scena, Italy", "audit75-schenna-landscape-2021": "Schenna / Scena, Italy", "audit75-schenna-economy-2021": "Schenna / Scena, Italy", "audit75-schenna-youth-2021": "Schenna / Scena, Italy", "md-784458282b64": "East Belgium", "sfb-1281": "East Belgium", "sfb-351": "Skopje, North Macedonia", "sfb-405": "Toronto–Hamilton, Canada", "sfb-976": "Mühlhausen, Germany", "sfb-974": "Tambach-Dietharz, Germany", "audit75-queensland-plan-review-2014": "Queensland, Australia", "sfb-1287": "Vöckla-Ager, Austria", "sfb-1288": "Traunstein region, Austria", "sfb-1289": "Mühlviertler Kernland, Austria", "sfb-1532": "Tempelhof, Berlin", "sfb-389": "Toronto–Hamilton, Canada", "sfb-2194": "Foiano della Chiana, Italy", "sfb-1183": "Austria & Liechtenstein", "sfb-251": "Castelfranco di Sotto, Italy", "sfb-2201": "Livorno & Stagno, Italy", "sfb-2235": "San Miniato area, Italy", "sfb-1926": "Aizubange, Japan", "sfb-1973": "Hikone & Inukami, Japan", "sfb-2208": "Montale, Italy", "sfb-2218": "Poppi, Italy", "demo-deliberation-tps": "US", "sfb-2219": "Prato, Italy", "sfb-598": "Brussels, Belgium", "sfb-374": "Ontario, Canada", "sfb-2216": "Pisa, Italy", "sfb-307": "Zeguo, Zhejiang, China", "sfb-305": "Zeguo, Zhejiang, China", "sfb-1365": "Rhône & Languedoc, France", "sfb-1360": "Irish border, Ireland & UK", "sfb-1361": "Hungary–Slovakia border", "deliberation-new-orleans-recovery-2006": "New Orleans, Louisiana, US", "sfb-297": "Taiwan", "sfb-232": "Carine, Perth, Australia", "sfb-218": "Perth, Australia", "sfb-1351": "Berlin-Wedding, Germany", "sfb-1352": "Berlin-Tiergarten, Germany", "sfb-54": "Minneapolis, Minnesota, US", "proposal-act-permanent-2026": "Capital Territory, Australia", "md-084dd93d671d": "Austria", "md-9884588d6759": "Bnei Shimon, Israel", "md-2b3e69f689df": "Debagoiena, Spain", "new51-9f250b851845": "Germany", "md-5ab589a998e0": "Copenhagen, Denmark", "md-53fc99b45629": "St. Florian, Austria", "md-a509dc219626": "Grenoble metro, France", "md-f867faadf182": "Budapest, Hungary", "new51-d506fb396ccb": "Germany", "md-23bf6df2170c": "Porto Alegre, Brazil", "new51-0aa229dea374": "Brussels, Belgium", "new51-0d14dff8ed8d": "Copenhagen, Denmark", "sfb-857": "France", "gr-west-achaea-consultation-committee-2019": "West Achaea, Greece", "sfb-1622": "Hwasun, South Korea", "sfb-1696": "Nillumbik, Australia", "sfb-1243": "Naturns / Naturno, Italy", "sfb-404": "Duncan & N. Cowichan, Canada", "sfb-973": "Suhl, Germany", "sfb-975": "Gera, Germany", "11a477d6de21": "Luxembourg province, Belgium", "wwviews2015-context-dr-congo": "DR Congo", "sfb-482": "Grenoble metro, France", "md-b4dd48c9ee2d": "Naturns / Naturno, Italy", "sfb-2093": "Ginowan, Okinawa, Japan", "sfb-131": "Monteveglio, Italy", "sfb-2199": "Grosseto, Italy", "sfb-921": "Lindau district, Germany", "sfb-2198": "Grosseto province, Italy", "deliberation-nyc-first-pb-2011": "New York City, US", "sfb-1919": "Nishiyodogawa, Osaka, Japan", "sfb-622": "Brussels, Belgium", "sfb-372": "West Northumberland, Canada", "sfb-1357": "Wunsiedel, Germany", "sfb-1356": "Landshut area, Germany", "sfb-1359": "Flevoland, Netherlands", "sfb-154": "England", "sfb-238": "Perth, Australia", "sfb-235": "NE Perth, Australia", "sfb-221": "North Fremantle, Australia"};
function mapBrowsePlace(a,site=null,caption=''){
 if(!site&&previewShortPlaces[a.id])return previewShortPlaces[a.id];
 const {siteCode,code,country}=mapBrowseCountry(a,site);
 const siteCity=siteCode?String(site.key).split(':').slice(2).join(':'):'';
 let place=(site?.place||siteCity||a.place||'').split(/;|, meeting in /)[0].trim()
  .replace(/^Kaunas District Municipality(?: \(Kauno rajonas\))?$/i,'Kaunas District')
  .replace(/\s*\((?:EU-wide panel|Belgian national summit)\)$/i,'')
  .replace(/^United States of America\b/i,'US')
  .replace(/^Seoul metropolitan area$/i,'Seoul metro')
  .replace(/^German-speaking Community of Belgium$/i,'East Belgium');
 if(code==='GBR')return compactUkPlace(a,site,place,caption);
 if(code==='CAN')return compactCanadaPlace(place,caption);
 if(code==='USA'){
  const usOnly=/^(?:U\.?\s*S\.?(?:A\.?)?|United States(?: of America)?)(?=$|\s*[(—–-])/i;
  place=place.replace(/,\s*(?:U\.?\s*S\.?(?:A\.?)?|United States(?: of America)?)$/i,'').trim();
  if(!place||usOnly.test(place)||/^(?:unknown|not recorded|not specified|tbc|to be confirmed)$/i.test(place))return 'US';
  // Meeting-site notes belong to the expanded card, not the place/year line.
  place=place.replace(/\s*\((?:panel )?(?:meetings?|met)\b[^)]*\)$/i,'');
  const components=place.split(',').map(x=>x.trim()).filter(Boolean);
  while(components.length&&compactTitleIncludes(caption,components[0].replace(/\s+(?:city|municipality)$/i,'')))components.shift();
  return [...components,'US'].join(', ');
 }
 const titleHasCountry=compactTitleIncludes(caption,country)||(!site&&compactTitleIncludes(caption,a.country));
 const companion=titleHasCountry?'':country;
 if(!place||/^(?:unknown|not recorded|not specified|tbc|to be confirmed)$/i.test(place))return country?companion:'Place not recorded';
 if(code==='EU'&&!site)return companion;
 if(compactGeoWords(place)===compactGeoWords(country))return companion;
 const familiar=(compactKnownCities[code]||[]).includes(norm(place));
 const city=place.split(',')[0].trim().replace(/\s+(?:city|municipality)$/i,'');
 if(compactTitleIncludes(caption,place)||compactTitleIncludes(caption,city)){
  if(familiar)return '';
  return companion;
 }
 if(familiar||!country)return place;
 if(compactTitleIncludes(place,country))return place;
 return [place,companion].filter(Boolean).join(', ');
}
function removeRepeatedBrowseCountry(caption,a){
 const prefix=caption.match(/^(.+?)(?:\s*[:·]\s*|\s+[–—-]\s+)(\S.*)$/u);
 if(!prefix)return caption;
 const {country}=mapBrowseCountry(a);
 const aliases=[country,a.country,...(a.country_code==='USA'?['United States','U.S.','USA']:[])].map(compactGeoWords).filter(Boolean);
 if(!aliases.includes(compactGeoWords(prefix[1]))||!compactTitleIncludes(mapBrowsePlace(a,null,prefix[2]),country))return caption;
 const tail=prefix[2];
 return tail.charAt(0).toUpperCase()+tail.slice(1);
}
function impactMark(a){
 // Cases in the Impact filter with a documented result; a proposal that didn't pass gets no mark.
 const impact=powerEvidence[a.id];
 if(impact&&['effective','law','practice','plan'].includes(impact[1])){
  const mark=document.createElement('span'),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  mark.className='compact-impact-mark';mark.title='This case had a documented effect: '+impact[2];
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  // Arm: Noto Emoji u1f4aa, Copyright 2013 Google, Inc., Apache License 2.0 (map/licenses/noto-emoji-LICENSE.txt). Changed by DWP: outline added.
  if(!root.querySelector('#dwp-arm'))root.insertAdjacentHTML('beforeend','<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><symbol id="dwp-arm" viewBox="0 0 128 128" overflow="visible"><path d="M79.5,28.9c1.9,2,2.3,4.5,1.5,5.9c-0.9,1.6-2,2.4-3.7,2.4c-0.7,0-4-0.1-5.8,1 c-2,1.2-6.3,3.3-11.3,2.8c-3.3-0.3-7.6-3.6-9.6-1.2c-1,1.2-2.6,5.7-2.7,12c-0.1,4.4,0.6,19.9-1.4,29.8C46.4,82.3,47,83,47.7,83 c1.9-0.1,4.1-0.9,6-5.5c10.1-24.7,51.5-23.1,57.6,4.7c2.3,10.2,5.4,31.2-14.7,37.2c-14.9,4.4-35.9,0.8-47.1-0.1 c-7-0.6-32.4-1.7-34.6-15.9c-0.7-4.1,0.3-11.2,1.6-20.6c0.4-3.2,1.4-12.2,4.7-22.1C24,52.7,28,45.3,33,37c1.8-3,4-7.9,9.8-13.9 c8.1-8.4,18-14.2,23.7-16.8c4.2-1.9,6.6,1.4,7.7,4c0.9,2.2,6.1,9.2,8.5,12.5c0.7,1,1.2,3.2-0.3,4.2C81,28.1,79.5,28.9,79.5,28.9z" fill="#a8650f" stroke="#a8650f" stroke-width="7.7" stroke-linejoin="round"/><g stroke="none"><path style="fill:#FFCA28;" d="M79.5,28.9c1.9,2,2.3,4.5,1.5,5.9c-0.9,1.6-2,2.4-3.7,2.4c-0.7,0-4-0.1-5.8,1 c-2,1.2-6.3,3.3-11.3,2.8c-3.3-0.3-7.6-3.6-9.6-1.2c-1,1.2-2.6,5.7-2.7,12c-0.1,4.4,0.6,19.9-1.4,29.8C46.4,82.3,47,83,47.7,83 c1.9-0.1,4.1-0.9,6-5.5c10.1-24.7,51.5-23.1,57.6,4.7c2.3,10.2,5.4,31.2-14.7,37.2c-14.9,4.4-35.9,0.8-47.1-0.1 c-7-0.6-32.4-1.7-34.6-15.9c-0.7-4.1,0.3-11.2,1.6-20.6c0.4-3.2,1.4-12.2,4.7-22.1C24,52.7,28,45.3,33,37c1.8-3,4-7.9,9.8-13.9 c8.1-8.4,18-14.2,23.7-16.8c4.2-1.9,6.6,1.4,7.7,4c0.9,2.2,6.1,9.2,8.5,12.5c0.7,1,1.2,3.2-0.3,4.2C81,28.1,79.5,28.9,79.5,28.9z"/><g><g><defs><path id="dwp-arm-0" d="M79.5,28.9c1.9,2,2.3,4.5,1.5,5.9c-0.9,1.6-2,2.4-3.7,2.4c-0.7,0-4-0.1-5.8,1c-2,1.2-6.3,3.3-11.3,2.8 c-3.3-0.3-7.6-3.6-9.6-1.2c-1,1.2-2.6,5.7-2.7,12c-0.1,4.4,0.6,19.9-1.4,29.8C46.4,82.3,47,83,47.7,83c1.9-0.1,4.1-0.9,6-5.5 c10.1-24.7,51.5-23.1,57.6,4.7c2.3,10.2,5.4,31.2-14.7,37.2c-14.9,4.4-35.9,0.8-47.1-0.1c-7-0.6-32.4-1.7-34.6-15.9 c-0.7-4.1,0.3-11.2,1.6-20.6c0.4-3.2,1.4-12.2,4.7-22.1C24,52.7,28,45.3,33,37c1.8-3,4-7.9,9.8-13.9c8.1-8.4,18-14.2,23.7-16.8 c4.2-1.9,6.6,1.4,7.7,4c0.9,2.2,6.1,9.2,8.5,12.5c0.7,1,1.2,3.2-0.3,4.2C81,28.1,79.5,28.9,79.5,28.9z"/></defs><clipPath id="dwp-arm-1"><use href="#dwp-arm-0"  style="overflow:visible;"/></clipPath><g style="clip-path:url(#dwp-arm-1);"><path style="fill:#FAA700;" d="M109.6,73.4c-2.6-0.3-10.3-1.5-11,6.3c-0.4,4.3,0.7,14.5-6.5,20.2s-15.9,9-28.1,3 c-1.1-0.6-1.5-0.2-0.5,1c1,1.1,5.1,4.7,8.2,6.4c2.4,1.3,1.6,4.2-1.4,4.6c-9.6,1.2-16.1-2.7-24.4-2.9c-18.2-0.5-20.1-0.2-23.8-2.7 c0,0-5-3.3-4.8-8.3c0.8-27.5,8.5-46.1,16.9-60c4.1-6.8,10.3-20.4,32.7-33.4C68,7,69.9,6.5,71.5,9c2.2,3.5,3.4,5.1,5.1,7.7 c1.8,2.6,4.5,1.3,4.5,1.3L70.9,1.5L44.3,16.9L16.5,56.5l-5.8,51.9l13.4,12.3l72.1,3.8l20.4-13.5V86.4L109.6,73.4z"/><path style="fill:#FAA700;" d="M58.2,39.7c2.5,0.1,7.7-1.1,10.2-3s5.3-1.4,6.3-1.3c1,0.1,3.3-0.3,3.1-2.9 c-0.2-2.6-0.3-3.8-0.3-3.8l5.8,0.8l1.4,11L62,48.8L58.2,39.7z"/><path style="fill:#FAA700;" d="M50.1,39.1c-1.3,1-5.8,4.3-5.6,13.2c0.6,27.8-5.6,25.4-5.6,31.6c0,2.8,8.7,0,8.7,0l3-15.5 L50.1,39.1z"/><path style="fill:#FAA700;" d="M96.9,61.6c-0.5,0.8-0.9,2.7-4,2.1s-8.7-3.3-19.8-0.3c-4.2,1.1-4.2-1.8-4.2-1.8l15.8-8.7 L96.9,61.6z"/></g></g></g><g><g><defs><path id="dwp-arm-2" d="M79.5,28.9c1.9,2,2.3,4.5,1.5,5.9 c-0.9,1.6-2,2.4-3.7,2.4c-0.7,0-4-0.1-5.8,1c-2,1.2-6.3,3.3-11.3,2.8c-3.3-0.3-7.6-3.6-9.6-1.2c-1,1.2-2.6,5.7-2.7,12 c-0.1,4.4,0.6,19.9-1.4,29.8C46.4,82.3,47,83,47.7,83c1.9-0.1,4.1-0.9,6-5.5c10.1-24.7,51.5-23.1,57.6,4.7 c2.3,10.2,5.4,31.2-14.7,37.2c-14.9,4.4-35.9,0.8-47.1-0.1c-7-0.6-32.4-1.7-34.6-15.9c-0.7-4.1,0.3-11.2,1.6-20.6 c0.4-3.2,1.4-12.2,4.7-22.1C24,52.7,28,45.3,33,37c1.8-3,4-7.9,9.8-13.9c8.1-8.4,18-14.2,23.7-16.8c4.2-1.9,6.6,1.4,7.7,4 c0.9,2.2,6.1,9.2,8.5,12.5c0.7,1,1.2,3.2-0.3,4.2C81,28.1,79.5,28.9,79.5,28.9z"/></defs><clipPath id="dwp-arm-3"><use href="#dwp-arm-2"  style="overflow:visible;"/></clipPath><g style="clip-path:url(#dwp-arm-3);"><path style="fill:#B55E19;" d="M98.4,84c-0.9,17.5-20.6,25.8-34.8,17c-1.5-0.9-2.7,0.5-1.4,1.5c12.9,10.5,27.6,5.6,34.3-2.7 c3.6-4.5,5.2-10.8,4.4-15.8C100.6,82.3,98.5,82.5,98.4,84z"/><path style="fill:#B55E19;" d="M76.8,59.2c-0.1,0.8-0.4,3.7-3.6,4.3c-1.2,0.2-12,3.9-16.9,17c-1.7,4.6-6.3,5.5-8.1,5.7 c-1.8,0.1-9.6-1.8-12.5,5.8c-0.5,1.2-1.7,0.6-1.5-0.2c0.5-3.1,1.6-7.9,8.5-8.8c0.8-0.1,1.5-0.6,1.7-1.4c1.5-3.9,2.5-7.7,4.1-8.2 c1.7-0.5,23-15.4,23-15.4L76.8,59.2z"/><path style="fill:#B55E19;" d="M48.9,48.8c-0.7-1-1.8-2.4-1.3-4.6c0.5-2.2,1.1-4.3,1.3-4.8s0.5-1.6-0.5-2.8 c-0.9-1-0.2-2.5,1.2-1.6c11.3,7.4,18.1,3.5,20.5,2.1c1.3-0.8,5.2-0.8,7-0.9c4.3-0.1,3.8-6.1,0.5-6.8c-3.3-0.7-5.3,1.3-8,0.2 c-1.6-0.6-3.2-2-5.7-2.3c-1.1-0.1-0.7-1-0.2-1c1,0,1.9,0.1,2.7,0.2c-0.5-5.5,3.3-7.7,3.3-13.7c0-1,0.7-0.6,0.8-0.3 c0.3,0.9,1.1,3.8-0.1,6.9c3.6,2.9,6.1,1.9,8.2,3.6c0.5,0.5,0.2,0.9-0.2,0.8c-2-0.7-3.1-0.7-3.8-0.7c-0.5,0-1.3,0.2-1.1,0.8 s0.7,1.3,0.9,1.6c0.5,0.6-0.3,1.5-0.9,0.7c-0.3-0.4-1.4-3.1-2.8-3.3c-0.7-0.1-1.5-0.1-1.9,1c-1.1,3.2,0.2,3.6,2.1,3.8 c1.5,0.1,3-0.5,3.9-0.5c1.4,0,2.9,0.4,3.5,0.9c0.8-0.6,2.2-1.6,2.9-2.1c0.5-0.4,0.8-1.3,0.3-2c-0.5-0.8-6-9.7-6.3-10.4 c-0.4-0.6-0.6-2.3,0.2-2.8C75.6,10.2,87,25.4,87,25.4l-6.2,13.9L48.9,48.8z"/></g></g></g></g></symbol></svg>');
  svg.innerHTML='<use href="#dwp-arm" width="24" height="24" stroke="none"/>';
  mark.append(svg,'Impact');return mark;
 }
 return null;
}
function appendMapBrowseLine(h,a,status,site=null){
 const place=mapBrowsePlace(a,site,h.querySelector('.sidebar-event-select')?.textContent),year=mapBrowseYear(a,site);
 const meta=document.createElement('span');meta.className='case-when compact-status-line compact-map-browse-line';
 const facts=document.createElement('span');facts.className='compact-map-browse-facts';
 const loc=document.createElement('span');loc.className='compact-map-browse-place'; const countrySuffix=place.match(/, (?:US|Canada|England|Scotland|Wales|Northern Ireland|United Kingdom)$/)?.[0];
 if(countrySuffix&&['USA','CAN','GBR'].includes(mapBrowseCountry(a,site).code)){
  const detail=document.createElement('span');detail.className='compact-map-browse-detail';detail.textContent=place.slice(0,-countrySuffix.length);
  const suffix=document.createElement('span');suffix.className='compact-map-browse-country';suffix.textContent=countrySuffix;
  loc.classList.add('compact-map-browse-place-with-country');loc.append(detail,suffix);
 }else loc.textContent=place;
 const when=document.createElement('span');when.className='compact-status-year';when.textContent=(place?'· ':'')+year;
 if(place)facts.append(loc);facts.append(when);meta.append(facts);
 meta.title=[place,year].filter(Boolean).join(' · ');
 const badge=['Proposed','Underway','Standing','Scheduled','Dates pending','Start not yet verified'].includes(status);
 if(badge){
  const pill=document.createElement('span');
  pill.className='compact-status-pill compact-status-'+({'Standing':'standing','Underway':'underway','Scheduled':'scheduled','Proposed':'proposed'}[status]||'unconfirmed');
  pill.textContent=status==='Standing'&&currentStandingCycle(a)?'Standing • Underway':status;
  meta.append(pill);
 }else if(compactLevelNames[a.level]){
  const scope=document.createElement('span');scope.className='compact-map-browse-scope';scope.textContent='· '+compactLevelNames[a.level];meta.append(scope);
 }
 const mark=site?null:impactMark(a);if(mark){if(!badge){(meta.querySelector('.compact-map-browse-scope')||when).append('\u00a0·');mark.style.marginInlineStart='0';}meta.append(mark);}
 h.append(meta);
 const paired=compactReleasedCopy[a.id],line=paired?.compact||compactBrowsePurposes[a.id];
 if(!site&&line){
  const purpose=document.createElement('span');purpose.className='compact-map-purpose';
  if(paired)purpose.dataset.pairedPurpose='';
  purpose.textContent=line;h.append(purpose);
 }
}

function appendLocalSiteCard(card,a,site,selected=true){
 card.classList.add('local-site-card');
 const label=document.createElement('div');label.className='kind';label.textContent='Participating location · '+site.date;
 const h=document.createElement('h3'),b=document.createElement('button');b.type='button';b.className='sidebar-event-select';b.dataset.eventId=a.id;b.dataset.siteId=site.id;b.textContent=site.heading;b.setAttribute('aria-pressed',String(selected));b.onclick=e=>{if(selectedEvent!==a.id)choose(a.map_key,a.id);selectSidebarEvent(a,site.key);centerClickedSidebarTitle(b);crumb(e,'event')};h.append(b);
 const story=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
 story.className='event-story';summary.textContent='What happened here';body.textContent=site.summary;story.append(summary,body);
 const remit=recordRegionBoundary(a);
 if(remit){label.append(' · Covers ');appendSidebarRemit(label,remit);}
 if(collapsedCards)appendMapBrowseLine(h,a,'',site);
 card.append(h,label);
 const pilot=a.id===GRAND_DEBAT&&site.key==='city:FRA:Lille';
 if(sharedLocationTreatment(a,site)){
  const boise=site.id==='boise'&&a.id==='sfb-316';
  const lead=a===electionDayParent?'How should the U.S. handle national security and jobs in a global economy before the 2004 election?':centreVenueLeads[site.id]||sharedLocationLead(a);
  appendCaseLead(card,{lead},'What it’s about');
  summary.textContent='Full story';
  if(boise){
   body.textContent=released("value62");
   const method=document.createElement('details'),caption=document.createElement('summary'),copy=document.createElement('p');
   method.className='more-sources selection-detail';caption.textContent='How participants were chosen';
   copy.textContent='Idaho Public Television reports 117 participants recruited from a random sample covering ten southwest Idaho counties.';
   method.append(caption,copy);story.append(method);
  }
  placeStoryAndSelection(card,story);appendLocationOverview(card,a);appendLocationSources(card,site.sources);
  appendBoundaryCredit(card,a);if(selected)card.classList.add('sidebar-selected');
  return;
 }
 const parts=pilot?null:storyParts(site,{local:true}),brief=parts?.brief;
 if(brief||parts?.method.length){appendCaseLead(card,brief,'What happened here');summary.textContent='Full story';body.remove();appendFullStory(story,body,parts,'What happened here');}
 if(a.id!==GRAND_DEBAT)appendParentEventLink(card,a,site.programme,!verifiedMeetingSites.has(a.id)&&a.program_key&&programmeInfo(a.program_key)?a.program_key:null);
 if(!(pilot&&appendPilotFeature(card,'lille')))placeStoryAndSelection(card,story);
 for(const [text,url] of site.sources){
  const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.className='event-source-link';link.textContent=text+' ↗';card.append(link);
 }
 if(a.id===GRAND_DEBAT){
  const national=document.createElement('details'),summary=document.createElement('summary');
  national.className='event-story grand-debat-overview';summary.textContent='Grand Débat National overview';national.append(summary);
  const inset=document.createElement('div');inset.className='grand-debat-overview-body';national.append(inset);
  const intro=document.createElement('p');intro.textContent='France · March 2019 · 19 conferences and 2 workshop groupings';inset.append(intro);
  const overview=btn('Show all locations for this event',()=>startProgramme(GRAND_DEBAT_GROUP,a.id));
  overview.className='programme-focus-toggle';
  overview.title='Zoom the map to all documented locations for this event';
  inset.append(overview);
  const account=document.createElement('p');appendEventSummary(account,a);if(account.textContent)inset.append(account);
  appendMeetingLocations(inset,a);
  appendGrandDebatFeature(inset,a,{embedded:true});
  for(const [i,url] of a.sources.entries()){
   if(!/^https?:\/\//.test(url))continue;
   const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.className='event-source-link';link.textContent=(a.source_labels?.[i]||'Supporting source')+' ↗';link.dataset.mapSource='';inset.append(link);
  }
  card.append(national);
 }else{
  const overview=document.createElement('button');overview.type='button';overview.className='share-event site-overview';overview.textContent='View event overview';overview.onclick=e=>{choose(a.map_key,a.id);selectSidebarEvent(a);crumb(e,'event');};card.append(overview);
  addProgrammeButton(card,a);
 }appendBoundaryCredit(card,a);if(selected)card.classList.add('sidebar-selected');
}
function sidebarTimelinePage(rows,limit,offset=0){
 const safeOffset=offset>=0&&offset<rows.length?offset:0;
 return {offset:safeOffset,end:Math.min(safeOffset+limit,rows.length),cards:rows.slice(safeOffset,safeOffset+limit)};
}
const localClusterDistance=500;
function selectedLocationRelatedIds(){
 const relatedIds=new Set();
 if(!selectedEvent||!relatedVisible())return relatedIds;
 const selected=data.find(a=>a.id===selectedEvent);
 if(!selected||relatedRecord(selected)||!visible(selected))return relatedIds;
 const pinned=sidebarFocus?.id===selectedEvent?pointFeatures.get(sidebarFocus.key):null;
 const pointsFor=row=>[...(recordPointKeys.get(row.id)||[])].map(key=>pointFeatures.get(key)?.getGeometry().getCoordinates()).filter(Boolean);
 const selectedPoints=pinned?[pinned.getGeometry().getCoordinates()]:pointsFor(selected);
 for(const other of data){
  if(!relatedRecord(other)||!visible(other)||other.country_code!==selected.country_code)continue;
  if(selectedPoints.some(p=>pointsFor(other).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<=localClusterDistance)))relatedIds.add(other.id);
  // The lightweight map has no projected point index. Use the same small
  // locality threshold only for records with known numeric coordinates.
  else if(!realReady&&[selected.lon,selected.lat,other.lon,other.lat].every(Number.isFinite)){
   const dx=(selected.lon-other.lon)*111320*Math.cos(selected.lat*Math.PI/180),dy=(selected.lat-other.lat)*111320;
   if(Math.hypot(dx,dy)<=localClusterDistance)relatedIds.add(other.id);
  }
 }
 return relatedIds;
}
function matchesSidebarSelection(a,relatedIds){
 return relatedIds.has(a.id)||(selectedEvent?a.id===selectedEvent:matchesArea(a,active));
}
let surpriseCardId=null;
const surpriseCasePanel=list.closest('.case-panel');
function syncSurprisePane(){
 if(surpriseCardId&&surpriseCardId!==selectedEvent)surpriseCardId=null;
 surpriseCasePanel.classList.toggle('surprise-card-only',!!surpriseCardId);
 if(surpriseCardId){
  surpriseCasePanel.removeAttribute('aria-labelledby');
  surpriseCasePanel.setAttribute('aria-label','Selected case');
 }else{
  surpriseCasePanel.removeAttribute('aria-label');
  surpriseCasePanel.setAttribute('aria-labelledby','case-heading');
 }
}
// These cases actually reviewed a ballot question. Same organizer does not imply CIR.
const ballotReviewIds=new Set(['e544767afac4','b8a7b3a752e1','134d038bcab9','5709fac5b9c0',
 'sfb-86','sfb-956','sfb-957','sfb-958','sfb-959','sfb-960','sfb-961','sfb-962','sfb-963',
 'sfb-1054','sfb-1055','editorial61-phoenix-cir-2014']);
function appendBallotReviewExplainer(card,row){
 if(!ballotReviewIds.has(row.id)||!scopeVisible(row))return;
 const disclosure=document.createElement('details'),label=document.createElement('summary');
 disclosure.className='more-sources cir-explainer';
 label.textContent='What’s a Citizens’ Initiative Review?';
 const intro=document.createElement('p'),job=document.createElement('p');
 const initiative=document.createElement('strong'),review=document.createElement('strong');
 initiative.textContent='citizen initiative';review.textContent='Citizens’ Initiative Review';
 intro.append('A ',initiative,' is one way to get a proposal onto the ballot: supporters gather the required signatures so voters can decide on it. A ',review,' helps voters make sense of a ballot question before they vote.');
 job.textContent='A small panel of voters chosen by lottery hears from supporters, opponents, and experts. The panel writes a short guide with its key findings and the main arguments for and against the measure. The guide may appear in an official voter pamphlet or be shared independently. Voters, not the panel, decide whether the measure passes.';
 disclosure.append(label,intro,job);
 const lead=card.querySelector(':scope > .case-brief');
 if(lead)lead.after(disclosure);else card.querySelector(':scope > .event-story')?.before(disclosure);
}
var syncPhoneMenus;
// Landmarks, Worth watching and the comparison cases: one of these or Impact, never both.
const otherFeatured=()=>editorialFilter==='landmark'||editorialFilter==='watch';
function clearOtherChoice(){
 showRelated=false;relatedOnly=false;comparisonKinds=new Set();comparisonOnly=false;
 if(!otherFeatured())return;
 editorialFilter='';
 if(editorialTimeSet!==null&&eventTime.value===editorialTimeSet)eventTime.value=editorialTimeSaved;
 editorialTimeSaved=editorialTimeSet=null;
}
// The cases Impact would list right now, before its two menus narrow them: try it, look, and put everything back.
function impactCases(){
 const saved=[powerEnabled,powerFilter,resultFilter,showRelated,relatedOnly,comparisonKinds,comparisonOnly,editorialFilter,editorialTimeSaved,editorialTimeSet,programmeFocus],time=eventTime.value;
 try{
  clearOtherChoice();powerEnabled=true;powerFilter=resultFilter='';programmeFocus=null;
  return data.filter(a=>powerEvidence[a.id]&&visible(a)&&(!topicCountryScope||matchesArea(a,topicCountryScope)));
 }finally{
  [powerEnabled,powerFilter,resultFilter,showRelated,relatedOnly,comparisonKinds,comparisonOnly,editorialFilter,editorialTimeSaved,editorialTimeSet,programmeFocus]=saved;eventTime.value=time;
 }
}
function syncImpactStatus(){
 const all=pick('power-all');
 if(!impactNarrowed&&!powerMenu.open){pick('power-status').textContent='';all.hidden=true;return;}
 const [power,result]=impactKept,kept=power||result,cases=impactCases(),count=(power,result)=>cases.filter(a=>(!power||powerEvidence[a.id][0]===power)&&(!result||powerEvidence[a.id][1]===result)).length;
 for(const [menu,number] of [[powerSelect,value=>count(value,result)],[resultSelect,value=>count(power,value)]])for(const option of menu.options){
  option.dataset.name??=option.textContent;
  const n=number(option.value),text=option.dataset.name+' ('+n+')';
  if(option.textContent!==text)option.textContent=text;
  option.disabled=!n&&!!option.value&&!option.selected;
 }
 all.hidden=!kept;if(kept&&all.textContent!=='Show all '+cases.length)all.textContent='Show all '+cases.length;
 const m=count(power,result),status=pick('power-status'),badge=pick('power-count');
 const text=!impactNarrowed?kept&&!powerEnabled?'Impact is off. Turn it on to see '+(m===1?'this 1 case.':'these '+m+' cases.'):'':m===0?'No cases match. Try changing one menu.':'Showing '+m+(m===1?' case':' cases')+(topicCountryScope?.startsWith('country:')?' in '+countryName(topicCountryScope.slice(8)).replace(/^(?=United |Netherlands|Philippines)/,'the '):'')+'.';
 if(status.textContent!==text)status.textContent=text;
 if(impactNarrowed){
  if(badge.textContent!==' · '+m)badge.textContent=' · '+m;
  powerToggle.setAttribute('aria-label','Impact, narrowed to '+m+(m===1?' case':' cases'));
 }
}
function render(){syncSurprisePane();queueMicrotask(syncImpactStatus);queueMicrotask(()=>syncPhoneMenus?.());topic.parentElement.classList.toggle('at-default',!topic.value);statusToday=localCalendarDate();updateScopeMap();
 stage.classList.toggle('related-deliberations-on',relatedVisible());
 relatedButton.checked=relatedVisible();
 const anyDeliberations=relatedVisible()||comparisonKinds.size>0;
 comparisonMenu.parentElement.hidden=false;pick('comparison-form').classList.toggle('featured-only',!relatedAvailable());
 comparisonLegend.hidden=!relatedAvailable()||!comparisonKinds.size||relatedOnlyActive();
 comparisonMenu.toggleAttribute('data-active',anyDeliberations);
 comparisonSwitch.hidden=!anyDeliberations;
 comparisonSwitch.setAttribute('aria-checked',String(anyDeliberations));
 comparisonOnlyBox.checked=comparisonOnlyActive();
 for(const box of comparisonBoxes)box.checked=comparisonKinds.has(box.value);
 relatedLegend.hidden=!(relatedVisible()||programmeFocus?.key==='wwviews2015');list.replaceChildren();delete list.dataset.currentFirst;if(programmeFocus?.overview&&!active&&!selectedEvent){renderWwviewsOverview();return}const q=norm(search.value),matchesQuery=eventSearchMatcher(q),relatedIds=selectedLocationRelatedIds();let rows=data.filter(a=>visible(a)&&matchesSidebarSelection(a,relatedIds)&&matchesQuery(a));const outsideWhen=rows.length===0?otherTimeSearchRows(q):[];if(outsideWhen.length)rows=outsideWhen;const grouped=new Map();for(const record of rows){const generic=!!record.historical_directory_source||(record.sources.length===1&&record.sources[0]==='https://sfb1265.github.io/mini-publics/');const cir=record.format==="Citizens' Initiative Review (CIR)"&&record.source_inventory_id;const key=cir?JSON.stringify(['cir',record.country_code,record.place,record.year]):record.source_inventory_id&&record.name!=='not available'?JSON.stringify(['named',record.country_code,record.place,record.year,norm(record.name),(record.sources||[]).slice().sort()]):record.id;const scopedKey=(record.sortition_status||'pending')+'|'+key;if(!grouped.has(scopedKey))grouped.set(scopedKey,[]);grouped.get(scopedKey).push(record)}rows=Array.from(grouped.values(),members=>{if(members.length===1)return members[0];const first=members[0],sourcePairs=new Map(members.flatMap(m=>m.sources.map((u,i)=>[u,(m.source_labels||[])[i]||'Event source'])));return {...first,name:members.every(m=>norm(m.name)===norm(first.name))?first.name:(first.format||'Deliberative events')+' — '+(first.place||first.country)+(first.year?' ('+first.year+')':''),year_label:first.year?String(first.year):null,sources:Array.from(sourcePairs.keys()),source_labels:Array.from(sourcePairs.values()),event_summary:Array.from(new Set(members.map(m=>(members.every(x=>norm(x.name)===norm(first.name))?'':m.name+': ')+(m.event_summary||'')))).filter(Boolean).join(' '),catalogue_facts:Array.from(new Map(members.flatMap(m=>(m.catalogue_facts||[]).map(f=>[f.label+'|'+f.value,f]))).values()),grouped_dates:Array.from(new Set(members.map(m=>m.year_label).filter(Boolean))),note:'This card groups '+members.length+' related directory listings. The directory link covers the group; individual listings are: '+members.map(m=>m.name+(m.year_label?' ['+m.year_label+']':'')+(m.source_inventory_id?' (reference '+m.source_inventory_id+')':'')).join('; ')+'. These listings have not all been independently checked.',source_inventory_id:null,issue:Array.from(new Set(members.map(m=>m.issue).filter(Boolean))).join('; '),grouped_listings:true}});const dateKey=a=>{const y=Number(a.year)||0,d=String(a.date_start||a.source_start_date||''),m=d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/),iso=d.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);return y*10000+(m&&Number(m[3])===y?Number(m[1])*100+Number(m[2]):iso&&Number(iso[1])===y?Number(iso[2]||0)*100+Number(iso[3]||0):0)};const groupOrder={'One-off assemblies underway':0,'Active standing cycles':1,'Scheduled starts':0,'Scheduled start passed · awaiting confirmation':1,'Announced · dates pending':2};
const prioritizeAll=whenAll&&['all','past','standing'].includes(eventTime.value)&&!q.trim()&&!selectedEvent&&!programmeFocus&&!comparisonOnlyActive()&&!outsideWhen.length;
const priorities=prioritizeAll?new Map(rows.map(a=>[a,allListPriority(a)])):null;
const showsAllGroups=prioritizeAll&&new Set(priorities.values()).size>1;
list.dataset.currentFirst=String(showsAllGroups);
rows.sort((a,b)=>(priorities?priorities.get(a)-priorities.get(b):(groupOrder[activityGroup(a)]||0)-(groupOrder[activityGroup(b)]||0))||
((eventTime.value==='upcoming'||priorities?.get(a)===1)?upcomingSortKey(a)-upcomingSortKey(b):dateKey(b)-dateKey(a))||a.country.localeCompare(b.country)||(a.place||'').localeCompare(b.place||'')||a.name.localeCompare(b.name));const relatedCount=rows.filter(relatedRecord).length,comparisonCount=rows.filter(comparisonRecord).length,ordinaryCount=rows.length-relatedCount-comparisonCount;
 count.dataset.comparisonCount=String(comparisonCount);count.dataset.ordinaryCount=String(ordinaryCount);
 if(matchesQuery.isFuzzy&&rows.length&&!outsideWhen.length){
  const hint=document.createElement('p');hint.className='map-series-intro';hint.textContent='No exact matches. Showing close spelling matches.';list.append(hint);
 }
 comparisonCountLabel.textContent=comparisonCount+' matching comparison '+(comparisonCount===1?'case':'cases');
 const climateCount=pick('climate-forums-count');
 climateCount.hidden=!relatedVisible();
 climateCount.textContent=relatedCount+' matching 2015 climate '+(relatedCount===1?'forum':'forums')+' (counted separately)';
 if(comparisonCount&&!showsAllGroups)rows.sort((a,b)=>Number(comparisonRecord(b))-Number(comparisonRecord(a)));
 if(!selectedEvent&&!programmeFocus&&ordinaryCount>0&&/(?:^|\s)g1000(?:\s|$)/.test(q.trim())){
  const intro=document.createElement('p');intro.className='map-series-intro';
  const origin=document.createElement('a');origin.href=localMapLink('#dwp=1&event=e6ff42f89b30');origin.textContent='a Belgian citizens’ summit';origin.className='event-inline-link';origin.dataset.mapEventLink='';
  intro.append('G1000 began as ',origin,' in 2011. Its name played on the G20: organizers invited 1,000 people, and 704 took part in Brussels. Amersfoort adapted the idea in 2014.');
  list.append(intro);
 }
 const only=relatedOnlyActive();
 const historyHitIndex=historyOpenTarget?rows.findIndex(row=>row.id===historyOpenTarget):-1;
 if(historyHitIndex>=limit)limit=Math.ceil((historyHitIndex+1)/75)*75;
 const page=sidebarTimelinePage(rows,limit);
 // Keep the chosen card accessible if the new view fills the first page with newer results.
 const retained=collapsedCards&&active==='view:extent'&&!selectedEvent&&sidebarFocus
  &&!page.cards.some(a=>a.id===sidebarFocus.id)?rows.find(a=>a.id===sidebarFocus.id):null;
 if(retained)page.cards.unshift(retained);

 const firstRelated=relatedCount?rows.findIndex(relatedRecord):-1;
 if(only){
  const explainer=document.createElement('p');explainer.className='map-series-intro';
  explainer.textContent=released("value63");
  list.append(explainer);
 }
 if(relatedVisible()&&(relatedCount||only)){
  const nav=document.createElement('div');nav.className='sidebar-timeline-nav';
  const toggle=btn(only?'Show both':'Show only related deliberations',e=>{
   relatedOnly=!only;
   if(selectedEvent){selectedEvent=null;sidebarFocus=null;}
   pick('sidebar-location-note')?.remove();
   clearMapChooser();limit=75;render();draw();
   const panel=list.closest('.case-panel');if(panel)panel.scrollTop=0;
   pick('related-only-switch')?.focus({preventScroll:true});
   crumb(e,'filter');
  });
  toggle.id='related-only-switch';nav.append(toggle);list.append(nav);
 }
heading.textContent=outsideWhen.length?'Search results':only?'World Wide Views on Climate and Energy':comparisonOnlyActive()&&!selectedEvent&&!active?'Other deliberations':selectionTitle();if(!only)linkSidebarGeographicHeading();renderAreaNav();count.textContent=ordinaryCount+' '+(ordinaryCount===1?'result':'results');if(ordinaryCount>1){if(eventTime.value==='upcoming')count.append(' · Soonest first');else{const order=document.createElement('span');order.className='result-sort-order';order.textContent=showsAllGroups?(eventTime.value==='past'?'Underway first':'Current and upcoming first'):'Newest first';count.append(' · ',order)}if(rows.some(a=>!relatedRecord(a)&&!dateKey(a)))count.append('; undated last');}count.dataset.relatedCount=String(relatedCount);if(!rows.length){const p=document.createElement('p');p.className='empty';p.textContent=comparisonOnlyActive()?'No other deliberations match this view. Try widening the filters.':only?'No related deliberations match this view.':powerEnabled?'No checked cases match this combination yet. Try clearing one filter.':eventTime.value==='proposed'?'No proposed initiatives match this selection. Try Reset or a broader search.':'No events match these filters. Try changing a filter or widening your search.';list.append(p)}for(const a of page.cards){
 const card=document.createElement('section');card.className='case';
 if(comparisonRecord(a))card.dataset.comparison=a.comparison_selection;const explicitlySelected=selectedEvent===a.id&&sidebarFocus?.id===a.id;const site=explicitlySelected?findLocalSite(a,sidebarFocus.key):!selectedEvent?(grandDebatSiteForCity(a,active)||(!programmeFocus?searchLocalSite(a,q.trim()):null)):null;if(site){appendLocalSiteCard(card,a,site,explicitlySelected);consolidateCardSources(card);list.append(card);continue;}const kind=document.createElement('div');kind.className='kind';const related=a.level==='location'?data.find(b=>b.country_code===a.country_code&&norm(b.name)===norm(a.name)&&['national','regional','local'].includes(b.level)&&b.evidence.includes('checked')):null;const levelLabel=released("levelLabel");const countrySelected=active==='country:'+a.country_code;
const place=a.place||'',remit=recordRegionBoundary(a);
const countryCode=countryCodesFor(a).length===1?a.country_code:null;
const kindLabel=comparisonRecord(a)?comparisonLabel(a):relatedRecord(a)?'Related deliberation':a.level==='institutional'&&a.institution_type==='school'?'School / institutional event':a.level==='institutional'&&a.institution_type==='company'?'Company event':related?levelLabel[related.level]:levelLabel[a.level]||a.level;
if(place){
 if(norm(place)===norm(a.country))appendSidebarCountry(kind,place,countryCode);
 else if(a.country_code==='USA'&&/^United States(?: of America)? —/.test(place)){
  const split=place.indexOf(' —');appendSidebarCountry(kind,place.slice(0,split),countryCode);kind.append(place.slice(split));
 }else if(remit&&sameRemitLabel(place,remit))appendSidebarRemit(kind,remit,place);
 else if(remit&&startsWithRemit(place,remit)){const label=sidebarRemitLabel(remit);appendSidebarRemit(kind,remit,label);kind.append(place.slice(label.length));}
 else kind.append(place);
}
if(remit&&!sameRemitLabel(place,remit)&&!startsWithRemit(place,remit)){
 if(kind.textContent)kind.append(' · ');
 kind.append('Covers ');
 appendSidebarRemit(kind,remit);
}
if(a.country&&!countrySelected&&norm(place)!==norm(a.country)&&!(a.country_code==='USA'&&/^United States(?: of America)? —/.test(place))){
 if(place)kind.append(' · ');appendSidebarCountry(kind,a.country,countryCode);
}
if(kindLabel){if(kind.textContent)kind.append(' · ');kind.append(kindLabel);}
const dates=document.createElement('div');dates.className='event-dates';
const status=proposedRecord(a)?'Proposed':scheduledRecord(a)?activityGroup(a,'upcoming')==='Announced · dates pending'?'Dates pending':a.date_start<statusToday?'Start not yet verified':'Scheduled':currentStandingCycle(a)?'Active cycle':currentEventStatus(a)==='Ongoing'?'Underway':currentEventStatus(a)==='Upcoming'?'Upcoming':a.status==='completed'?'Completed':'';
const dateText=String(a.year_label||a.year||'Date not recorded');
const displayDate=status==='Underway'?dateText.replace(/\s*\((?:under\s*way|ongoing)\)\s*$/i,''):
 status==='Dates pending'?dateText.replace(/\s*[·–—]\s*dates pending\s*$/i,''):dateText;
dates.append(document.createTextNode(displayDate));
if(status){const statusLabel=document.createElement('strong');statusLabel.textContent=status;dates.append(document.createTextNode(' · '),statusLabel)}
const openMark=impactMark(a);if(openMark){openMark.style.cssText='line-height:1;vertical-align:-.21em';openMark.style.marginInlineStart='0';dates.append('\u00a0· ',openMark);}
const h=document.createElement('h3');const titleButton=document.createElement('button');titleButton.type='button';titleButton.className='sidebar-event-select';titleButton.dataset.eventId=a.id;if(a===rows[firstRelated])titleButton.id='sidebar-first-related-card';const displayTitle=displayCardTitle(a);const plainTitle=status?displayTitle.replace(/\s*\((ongoing|underway|upcoming|completed)\)\s*$/i,''):displayTitle;
for(const part of plainTitle.split(/(\bCOVID-19\b)/ig)){
 if(/^COVID-19$/i.test(part)){
  const token=document.createElement('span');token.className='dwp-keep-title-token';token.textContent=part;titleButton.append(token);
 }else titleButton.append(part);
}titleButton.setAttribute('aria-pressed',String(sidebarFocus?.id===a.id));titleButton.title='Show this event on the map';titleButton.onclick=e=>{selectSidebarEvent(a,undefined,{locate:true});if(!deferSidebarCenter(titleButton))centerClickedSidebarTitle(titleButton,collapsedCards);crumb(e,'event')};h.append(titleButton);
const compactStatus=standingInstitution(a)&&recentStanding(a)?'Standing':status;
if(collapsedCards){
 const caption=removeRepeatedBrowseCountry(withoutDuplicateBrowseYear(titleButton.textContent,mapBrowseYear(a),a.id),a);
 if(caption!==titleButton.textContent)titleButton.textContent=caption;
 appendMapBrowseLine(h,a,compactStatus);
 const highlight=highlights[a.id];
 if(highlight){const badge=document.createElement('span');badge.className='dwp-editorial-badge';badge.dataset.kind=highlight.kind;
  badge.textContent=highlight.kind==='landmark'?'Landmark':'Worth watching';h.append(badge);}

}
card.classList.toggle('sidebar-selected',sidebarFocus?.id===a.id);card.append(h,kind,dates);
const parts=storyParts(a),brief=parts.brief,leadLabel=proposedRecord(a)?'What is proposed':'What it’s about',useLocationTreatment=sharedLocationTreatment(a,null);
const paired=collapsedCards?compactReleasedCopy[a.id]:null;
if(paired?.mode==='new_lead')appendCaseLead(card,{lead:paired.expanded},leadLabel);
else if(paired?.mode!=='purpose_then_story')appendCaseLead(card,brief||(useLocationTreatment?{lead:sharedLocationLead(a)}:null),leadLabel);
const highlight=highlights[a.id];
if(highlight){
 const block=document.createElement('p');block.className='dwp-editorial-reason';
 const label=document.createElement('strong');label.textContent=highlight.kind==='landmark'?'Why it mattered: ':'Why it’s worth watching: ';
 const source=document.createElement('a');source.className='event-source-link';source.textContent=highlight.label+' ↗';
 source.href=highlight.source;source.target='_blank';source.rel='noopener noreferrer';
 block.append(label,highlight.reason+' ',source);card.append(block);
}

if(a.id==='proposal-global-citizens-assembly-ai'||a.id==='proposal-101-demands-rev21'){
 const ai=a.id==='proposal-global-citizens-assembly-ai';
 const box=makeSpotlightLink(ai?'Take part:':'Campaign map:',ai?'Join Humanity Sets the Pace':'Explore the 10 confirmed 101 Demands hubs',
  ai?'https://www.humanity-sets-the-pace.ai/join':'https://101demands.org/#map-preview');
 box.classList.add('mongolia-spotlight-in-card','campaign-action');
 const action=box.matches('a')?box:box.querySelector('a');if(action){action.target='_blank';action.rel='noopener noreferrer';}card.append(box);
 const note=document.createElement('p');note.className='location-note campaign-note';
 note.textContent=ai?'Sign up for the planned January 2027 petition, volunteer, or register an organization. The assembly itself is still proposed.':'Purple shading marks the campaign’s confirmed July 3, 2027 hubs, as listed December 18. It does not show assemblies that have met.';
 card.append(note);
}
if(a.id!=="md-3bf28954325d"&&(powerEnabled||!["sfb-1284", "sfb-1304", "sfb-1305", "sfb-1312", "sfb-1355", "sfb-1374", "sfb-1376", "sfb-1379", "sfb-1380", "1e1ebf3a23f1", "0f84ef6c0052", "edeb422fca92", "sfb-1381", "sfb-1383", "sfb-1384", "sfb-1385", "sfb-1386", "sfb-1387", "sfb-1388", "sfb-1389", "sfb-1390", "sfb-1391", "sfb-1393", "sfb-1394", "sfb-1395", "sfb-1399", "sfb-1582", "sfb-1622", "sfb-1654", "sfb-1678", "sfb-1686", "sfb-1688", "sfb-1691", "sfb-1692", "sfb-1693", "sfb-1696", "sfb-1726", "sfb-1732", "sfb-1769", "sfb-1777", "sfb-1820", "sfb-1821", "sfb-1843", "sfb-1850", "sfb-1867", "sfb-1872", "sfb-1890", "sfb-1894", "sfb-1895", "sfb-1898", "sfb-1914", "sfb-1916", "sfb-1922", "sfb-1923", "sfb-1932", "sfb-1939", "sfb-1951", "sfb-1968", "sfb-1973", "sfb-1996", "sfb-1997", "sfb-2001", "sfb-2008", "sfb-2012", "sfb-2018", "sfb-2019", "sfb-2034", "sfb-2038", "sfb-2042", "sfb-2057", "sfb-2060", "sfb-2072", "sfb-2073", "sfb-2079", "sfb-2082", "sfb-2093", "sfb-2097", "sfb-2103", "sfb-2114", "sfb-2115", "sfb-2129", "sfb-2138", "sfb-2139", "sfb-2149", "sfb-2151", "sfb-2154", "sfb-2156", "sfb-2158", "sfb-2165", "sfb-2170", "sfb-2174", "sfb-2182", "sfb-2189", "sfb-2216", "sfb-2219", "sfb-2235", "new51-f38ea0941fd0", "new51-772a0d77b74f", "new51-a1052cd7a4fd", "new51-05a10f51d1e0", "new51-0c01ac2177c4", "new51-4f6068235ca2", "new51-931b9843e9b0", "new51-b1da64c8077d", "new51-6d6f7a379ab5", "new51-b905a613e56e", "new51-0e0d443daad7", "md-d6589ab209cf", "md-87bb9fe891b0", "md-f2aca1cb3169", "md-b941063f1ac2", "md-04e42251e7d8", "md-5613f4c17beb", "md-c39d5eb3eaee", "md-cf75ec203b56", "md-530326412055", "md-01843e86566e", "md-1d6b5610be50", "md-d863b627d8a7", "audit75-wales-socialcare2018", "audit75-vienna-klimateam-margareten-2022", "jp-backfill-ninomiya-2024", "jp-backfill-matsudo-2023", "jp-backfill-sapporo-2025", "gr-west-achaea-consultation-committee-2019", "uk-oxford-nature-2025", "d696b7b15771", "8b33a47da7a9", "15a18fd15a79", "648b0572a3d9", "1a0cad22c731", "d7e6fa319033", "0d6ea1da68cd", "ff2d5a0717ad", "a712c84c7694", "42d4a0535398", "70ce401fc35a", "9e63984915a2", "6907c7dda12d", "30271d150fbb", "sfb-62", "sfb-83", "sfb-218", "sfb-234", "sfb-241", "sfb-334", "sfb-372", "sfb-374", "sfb-377", "sfb-389", "sfb-857", "sfb-960", "sfb-1032", "sfb-1097", "sfb-1150", "sfb-1184", "sfb-1323", "sfb-1356", "sfb-1357", "sfb-1401", "sfb-1651", "sfb-1697", "sfb-1734", "sfb-1825", "sfb-1904", "sfb-1074", "sfb-1160", "sfb-1161", "sfb-1176", "sfb-1177", "sfb-1190", "sfb-1196", "sfb-1197", "sfb-1211", "sfb-1235", "sfb-1238", "sfb-1239", "sfb-407", "sfb-526", "sfb-529", "sfb-530", "sfb-531", "sfb-537", "sfb-561", "sfb-568", "sfb-572", "sfb-603", "sfb-616", "sfb-611", "sfb-228", "sfb-237", "sfb-281", "sfb-293", "sfb-298", "sfb-345", "sfb-350", "sfb-382", "sfb-384", "sfb-399", "sfb-481", "sfb-487", "jp-fujimi-jurors", "jp-wako-large-projects", "jp-higashimurayama-ordinance", "jp-yuzawa-facilities-2018", "jp-iwakura-school-meal-site-2017", "jp-iwakura-comprehensive-plan-2019", "jp-narashino-future-children-2007", "jp-koriyama-asmachi-2016", "jp-zama-comprehensive-plan-2009", "JPN-mito-7th-comprehensive-plan-2022", "JPN-koga-comprehensive-plan-2023", "JPN-seki-town-planning-2023", "JPN-kashiwa-comprehensive-plan-2023", "JPN-mizuho-comprehensive-plan-2024", "JPN-akaiwa-future-design-2024", "JPN-toshima-ward-plan-2024", "ted-ishioka", "ted-chitose", "JPN-samukawa-2018-books", "JPN-tama-climate-2025", "JPN-kanagawa-regional-government-2009", "ca-st-michaels-family-health-2016", "ca-youth-digital-safety-2023", "br-osasco-climate-justice", "fr-poitou-charentes-climate-evaluation-2008", "ca-bc-biolibrary-2009", "ted-kirov-region-peoples-budgets", "ru-cherepovets-peoples-budget-2013", "br-ilheus-orla-viva", "ted-rhone-alpes-citizens-workshops", "at-egg-centre-2016", "at-roitham-2023", "ch-geneva-demoscan-2021", "br-sao-paulo-internet-2019", "ca-southeast-ontario-health-2008", "ca-toronto-housing-tenant-communications-2011", "be-cofoe-national-2021", "be-brussels-europe-yourope-youth-2022", "it-cofoe-national-2022", "lt-cofoe-national-2022", "ted-matsue", "ted-nara", "ted-kawasaki-ward-talks", "ted-kawasaki-wards-2014", "ted-kawasaki-public-buildings", "JPN-kawasaki-mirai-2024-south", "ted-sapporo-snow", "ted-sapporo-coming-of-age", "ted-sapporo-having-a-say", "ted-sapporo-ward-office", "JPN-sapporo-inclusive-city-2025", "JPN-sapporo-master-plan-2014", "ted-sapporo-vision-2011", "JPN-sapporo-community-development-2013", "JPN-sapporo-budget-review-2010", "ted-sapporo-program-review", "JPN-tawaramoto-fifth-plan-2025-2026", "ted-iyo", "ted-mitaka-kitano", "ted-germany-climate-plan-2050-panels", "ted-germany-high-tech-medicine-panels", "ted-germany-energy-technologies-panels", "de-erfurt-tax-fairness-2025", "ted-bavaria-future-of-work-workshops", "ted-germany-future-health-care-panels", "de-cofoe-national-2022", "de-moers-participation-2025", "de-kirchseeon-2040-2025", "de-ansbach-rezatauen-2025", "ted-luebeck-lumo-bus-councils", "ted-berlin-mobility2grid-panels", "de-berlin-experience-transport-2021", "de-vorpommern-co2-2020", "de-frey-sustainable-education-2021", "de-bocholt-future-2020", "de-weyarn-local-vision-2020", "de-feldafing-2015", "de-ottersberg-hofstelle-2024", "de-lotte-mobility-2022", "ted-incheon-pledge-juries", "ted-goyang-pledge-juries", "ted-north-gyeongsang-pledge-juries", "ted-guro-pledge-juries", "ted-ulju-pledge-juries", "ted-seongbuk-pledge-juries", "ted-gyeonggi-pledge-juries", "kr-gangwon-province-pledges-2022", "kr-gangwon-education-pledges-2026", "ted-yeongdeok-pledge-juries", "kr-yeonsu-pledges-2025", "kr-mapo-pledges-2024", "ted-geumcheon-pledge-juries", "ted-gwanak-pledge-juries", "ted-gangnam-pledge-juries", "ted-seosan-pledge-juries", "ted-nonsan-pledge-juries", "ted-paju-pledge-juries", "kr-hwaseong-pledges-2024", "kr-hanam-pledges-2025", "ted-gangbuk-pledge-juries", "ted-seongdong-pledge-juries", "ted-inje-pledge-juries", "kr-gwangju-gyeonggi-pledges-2024", "kr-uiryeong-pledges-2024", "kr-north-chungcheong-education-pledges-2021", "ted-tajimi", "ted-toyama", "ted-ami", "ted-kumiyama", "ted-chigasaki", "ted-musashino", "ted-takasaki-voice", "ted-sagamihara-minami", "au-noosa-organic-waste-2015", "au-darebin-budget-2014", "au-nsw-energy-tamworth-2012", "ted-barwon-water-panels", "au-coliban-prices-2022", "au-melbourne-water-for-life-2021", "au-southeast-water-prices-2021", "ted-ausgrid-voice-of-community", "au-jemena-prices-2024", "au-aamri-research-2023", "ted-mornington-peninsula-panels", "ted-bayside-community-panels", "ted-glen-eira-community-panels", "au-kingston-vision-2021", "au-stonnington-vision-2021", "au-dandenong-vision-plan-2021", "au-melton-vision-plan-2021", "au-shepparton-vision-plan-2021", "au-surf-coast-vision-2021", "au-whittlesea-budget-2020-21", "au-yarra-city-vision-2021", "ted-wyndham-community-panels", "ted-european-citizens-consultations-2007", "ted-france-future-of-europe-2021", "ted-germany-citizens-forum-2011", "de-bw-corona-2021", "be-wallonia-parliament-participation-2024", "br-porto-alegre-career-2009", "cn-shanghai-puxing-2015", "ted-zeguo-town-budget", "de-filder-dialog-2012", "de-stuttgart-opera-2020", "de-munich-paketpost-2021", "de-dresden-peace-2025", "nl-zeist-fireworks-2023", "uk-romsey-community-facilities-2024", "uk-elmbridge-climate-2025", "uk-scotland-policing-2025", "au-melbourne-affordable-housing-2023", "ted-brussels-deliberative-committees", "ted-vienna-climate-team", "ted-ourcare-canada-2023", "ca-metrolinx-standing-2018", "br-recife-youth-climate", "au-future-melbourne-2016", "uk-nest-pension-members-2026", "ca-workplace-democracy-national-2024", "ca-workplace-democracy-ontario-2022", "fr-paris-participation-2019", "fr-paris-tourist-rentals-2021", "fr-paris-hospitals-2019", "fr-paris-working-class-neighborhoods-2023", "fr-paris-seniors-2016", "mn-deliberate-resolve-2023", "de-bw-gymnasium-2023", "nl-utrecht-new-year-2023", "uk-oxford-climate-2019", "de-role-world-2021", "ted-mozambique-climate-2026", "tz-national-gas-2015", "eu-europolis-2009", "uk-wales-democratic-participation-2019", "uk-scotland-parliament-participation-2022", "ted-st-petersburg-your-budget", "ted-sosnovy-bor-budget", "nl-gelderland-climate-2022", "jp-energy-options-2012", "jp-pensions-2011", "jp-tokai-nuclear-own-issue-2020", "JPN-atsugi-climate-2023", "JPN-tokachi-shimizu-plan-2019", "JPN-fujisawa-decarbonization-2025", "JPN-shizuoka-climate-2026", "ted-matsudo-climate", "JPN-edogawa-climate-2022", "ted-komaki", "JPN-fujisawa-choice-2010", "ted-voice-of-shizuoka", "JPN-ichihara-waste-2025", "athens-citizens-assembly-public-space-2026", "tachiarai-residents-council-2014", "new51-3931f5ef7c5e", "pritzwalk-insek-citizens-council-2027", "sfb-206", "sfb-41", "sfb-45", "sfb-44", "sfb-161", "sfb-42", "sfb-213", "sfb-233", "sfb-231", "sfb-251", "sfb-1008", "sfb-1035", "correns-local-citizens-convention-2026", "los-lagos-climate-assembly-2023", "11a477d6de21", "6593263c9a14", "83334647f253", "160577210193", "5709fac5b9c0", "sfb-19", "sfb-20", "sfb-31", "sfb-35", "sfb-37", "new51-1af8d903025b", "new51-d825d6baa065", "new51-6c06e5159898", "new51-c96aff8aa355", "md-090f9c3a144b", "md-084dd93d671d", "md-810867c5c767", "md-e901b87fff04", "md-6da7230b1d4d", "md-0e4c6364ba59", "sfb-78", "audit75-vorarlberg-energy-hittisau-2010", "audit75-vorarlberg-energy-thueringen-2010", "audit75-vorarlberg-energy-sulz-2010", "sfb-1624", "sfb-1635", "sfb-1636", "sfb-1716", "sfb-1735", "sfb-1753", "sfb-1792", "sfb-1808", "sfb-1811", "sfb-1949", "sfb-2041", "sfb-2125", "sfb-1485", "sfb-1497", "sfb-1330", "sfb-318", "sfb-1451", "sfb-1454", "sfb-1455", "sfb-1457", "sfb-325", "sfb-328", "sfb-1866", "sfb-1847", "sfb-1901", "sfb-1794", "sfb-1902", "sfb-84", "sfb-1776", "sfb-2185", "sfb-1772", "sfb-1987", "sfb-2024", "sfb-2046", "sfb-85", "sfb-590", "sfb-2075", "sfb-2080", "sfb-2108", "sfb-2128", "sfb-1199", "sfb-1759", "sfb-2140", "sfb-1154", "sfb-1153", "sfb-2142", "sfb-209", "md-c09a8ee0f3b6", "new51-c251cbcca4e4", "md-02ce2f3a0d86", "sfb-1331", "sfb-1479", "sfb-1480", "sfb-1478", "jyvaskyla-budget-panel-2024", "jyvaskyla-strategy-panel-2025", "sfb-1181", "sfb-1183", "sfb-1194", "sfb-1198", "sfb-1217", "sfb-1282", "sfb-1285", "sfb-1359", "sfb-1363", "sfb-1532", "sfb-1559", "sfb-1568", "sfb-310", "sfb-380", "sfb-398", "sfb-405", "sfb-730", "sfb-745", "sfb-910", "sfb-973", "sfb-974", "sfb-976", "sfb-1066", "sfb-1100", "new51-750ed22065be", "new51-2676baae3687", "md-f65b014c0cd8", "audit75-vienna-klimateam-mariahilf-2023", "redistricting-berkeley-2021", "sfb-86", "sfb-114", "sfb-131", "sfb-154", "sfb-199", "sfb-313", "sfb-404", "jp-backfill-minowa-2025", "handa-citizen-deliberation-2023", "new51-0be3df73c643", "my-budget-south-korea-2020-panel", "new51-d5e1a64e20aa", "new51-e5191b7fb0e3", "new51-a5ab102e1d1d", "new51-647e547c54f4", "new51-5fbce506beeb", "md-f956dc861739", "md-be80f7106872", "jp-backfill-tama-2023", "rouen-permanent-assembly-2022", "france-pensions-citizens-jury-2014", "aachen-permanent-council-2023", "new-caledonia-assembly-2026", "stavanger-panel-2026", "lueneburg-yearly-council-2024", "md-bf26d68f6984", "md-7a57f167246b", "rennes-permanent-assembly-2023", "editorial60-scotland-climate", "audit75-cofoe-panel3-2021", "audit75-budapest-women-district2-2025", "audit75-budapest-women-district6-2025", "audit75-schenna-community-2021", "audit75-schenna-youth-2021", "audit75-vienna-klimateam-ottakring-2022", "redistricting-california-2010", "redistricting-long-beach-2020", "redistricting-sacramento-2020", "redistricting-roseville-2021", "jp-backfill-koganei-2025", "md-e6c8aa71c8cb", "md-7d582e9dd60f", "md-69390810489a", "md-cebc884f2413", "md-b03ed227610b", "md-706025ae1652", "md-808b71c1a54b", "md-585184a89f17", "md-93a8a543974a", "md-dcc59d9b54d4", "md-38fcc00b5e6e", "md-e69ccf3c2c38", "md-e48ac8d043c8", "md-bb0e93f25607", "md-d25d23e8fb85", "md-d133a15fe816", "md-e9291f3a016d", "md-b6c1a850370f", "md-8eb53dda44bc", "md-840a7fb9c66c", "md-5db7198235b4", "md-b8cd125ffa1d", "md-908bcbfb8a11", "md-2f863309388b", "md-9fdb26337905", "md-b34334a50ef3", "md-f1f02f8d0c48", "md-a808159be45e", "md-3a89ae7ab600", "md-eedc64f695c8", "md-6094dc941558", "md-6c5ff9cc8cf9", "md-343919feaab6", "md-d0ceb188862a", "md-c857df9de9ec", "uk-ai-citizens-assembly-2026", "md-5a4a3db738e9", "md-bb322cf65920", "md-efbc2cd412fa", "md-3b8f95205080", "md-c7e647a82da4", "md-4ea53112aa36", "md-53fc99b45629", "md-d6cc4916a147", "md-a626a5e3513b", "md-f888c3a8f94f", "md-ec05352dcac1", "md-74fda27641f4", "new51-8e1d7f583900", "new51-0eca9b69cf46", "new51-4a74b8b0ae95", "new51-cce27e96ab2a", "new51-19eca02d57ec", "new51-fca6ca6af480", "new51-294d832d459f", "new51-0117ae9a4ea7", "new51-a1744ea8c922", "new51-ac688370757d", "md-a7f6221a48c4", "md-5c812a4f4aba", "new51-72d0da3863b8", "new51-58a7d3d3ecfe", "new51-a47cbfee7e93", "new51-7f8988e63d24", "new51-d0387552cbb7", "new51-75060adb5adc", "new51-ef8e5b533d4c", "new51-524cf3be159d", "new51-6680dd6208d1", "new51-07c5226c0844", "new51-acbc673275cd", "new51-34b92e557048", "sfb-1262", "sfb-1274", "sfb-1288", "sfb-1310", "sfb-1351", "sfb-1364", "sfb-1396", "sfb-1549", "sfb-1663", "sfb-1695", "sfb-1699", "new51-217b001db5a1", "sfb-292", "sfb-307", "sfb-312", "sfb-337", "sfb-351", "sfb-367", "sfb-1031", "sfb-1040", "sfb-1065", "sfb-1078", "sfb-1187", "sfb-1212", "paris-school-day-convention-2026", "austria-climate-assembly-2022", "30a4ec8315c5", "af58ae8001b6", "c5882d531224", "sfb-1", "sfb-23", "sfb-47", "sfb-48", "sfb-197", "sfb-212", "sfb-219", "sfb-235", "sfb-265", "md-2663f6181358", "audit75-wales-socialcare2020", "audit75-cofoe-panel2-2021", "featured-michigan-covid-2020", "redistricting-san-diego-county-2020", "redistricting-santa-barbara-county-2020", "uk-rethinking-water-wharfe-2021", "uk-rethinking-water-windermere-2022", "d2244edcba79", "13b71a68441c", "04c59d320135", "c3e28c561ec6", "md-72d90f11dbc4", "md-c84e4e6e072c", "md-d6b50487ffc4", "md-17b0c81564a1", "md-c3560e3cf991", "md-f68ed4d83d07", "md-1390441fa7b4", "md-a78fdc4a910e", "md-fc2dc1fa9f3b", "md-4f30e31a45d3", "md-4c587875424c", "md-9b85a04f1692", "new51-cf0d0938f747", "new51-e292eef277a3", "new51-270c28acfab5", "new51-a7447e0093c8", "new51-5fa28398bc9f", "new51-b4f8734c4abd", "new51-ed6001aa24f5", "new51-a72ef2bf1c36", "new51-062d372f3df4", "new51-aec1a662c103", "md-b7da7b556302", "md-7271f835a565", "md-34794244169b", "drenthe-transport-2026", "france-public-finances-convention-2026", "sfb-1151", "7a55759b6c40", "sfb-1382", "sfb-1508", "sfb-1754", "sfb-1775", "sfb-1805", "sfb-2147", "sfb-2168", "new51-e6f7943f3eec", "new51-5886da32891b", "new51-06f6965355e6", "7017c3c7366f", "sfb-67", "sfb-208", "sfb-320", "sfb-381", "sfb-482", "sfb-1080", "sfb-1082", "sfb-1166", "sfb-1169", "sfb-1353", "sfb-1358", "pp-13214", "pp-14922", "gothenburg-streets-2026", "md-3097b37b1cb0", "md-6bdac6d0d8e1", "md-385d773816b7", "md-64d7548663b7", "md-fd3b275bc1ce", "md-e251efcc3f39", "ccdc3ebfa70c", "jp-backfill-tsukuba-2023", "jp-backfill-setagaya-tokyo-2025", "jp-backfill-matsumoto-2024", "762f47f98ea2", "cfcbfffa32c6", "sfb-2181", "sfb-2218", "sfb-2222", "sfb-2231", "new51-ef1913126e09", "new51-ba31a1f504df", "new51-7d020fa654c1", "new51-be24b9851f08", "new51-d2460dcfea6f", "new51-1852a118b7af", "new51-cfa2d24be572", "new51-baac8a7c7a85", "sfb-1824", "sfb-1841", "sfb-1881", "sfb-1908", "sfb-1931", "sfb-1963", "sfb-2037", "sfb-2081", "sfb-2101", "sfb-2102", "sfb-2136", "sfb-2176", "sfb-390", "sfb-975", "sfb-1132", "sfb-1174", "sfb-1210", "sfb-1242", "sfb-1243", "sfb-1299", "sfb-1543", "sfb-1685", "sfb-1694", "sfb-1774", "zviahel-cycling-2026", "pp-14734", "pp-14842", "pp-13571", "pp-14371", "pp-13253", "pp-6240", "pp-6226", "pp-6948", "pp-4334", "pp-5928", "pp-2635", "pp-7595", "pp-6807", "pp-6815", "pp-753", "pp-739", "pp-741", "pp-1109", "pp-5107", "pp-5822", "jp-backfill-suginami-tokyo-2024", "417c776f5dcb", "66efd6c21326", "eea8fa7de4c7", "91638d4b004e", "c776878c23bd", "sfb-18", "sfb-30", "sfb-204", "sfb-232", "sfb-346", "712d0711bfe6", "sfb-2223", "new51-10b50113b7b2", "new51-ef22a5aaa3fe", "new51-d06ed5892c1d", "new51-10ed938c6083", "new51-4e2c6df2eecd", "new51-3cbc1b470391", "md-cd27a901cf57", "md-1541db01d0a0", "md-f15f5b1d57a9", "md-3659ae07ea22", "md-2e2c3593c35c", "sfb-144", "sfb-238", "sfb-363", "sfb-1200", "sfb-1329", "sfb-1551", "sfb-1789", "sfb-1809", "sfb-1823", "sfb-1954", "sfb-2179", "sfb-1009", "sfb-1311", "sfb-1313", "sfb-2236", "md-fe1fc66f4ab2", "md-a960850fe188", "md-c7c72fceab0d", "md-7fdbcdd298dd", "md-b44269953e10", "md-f26302a40bc7", "audit75-zuidholland2023", "202e24979d04", "central-oregon-ai-2026", "50ea010a023c", "sfb-1011", "sfb-1907", "sfb-2180", "sfb-2201", "new51-19979c738d25", "md-a509dc219626", "redistricting-santa-clara-2021", "26333f195666", "3e29bb48737b", "sfb-158", "sfb-1012", "sfb-2207", "63fb66d6cda2", "f140ed354589", "sfb-1642", "new51-ca35a69ce652", "new51-0089a61360d4", "md-fb2054ccff85", "sfb-394", "sfb-77", "sfb-117", "sfb-79", "sfb-108", "sfb-81", "sfb-109", "sfb-270", "sfb-153", "sfb-1715", "sfb-58", "sfb-61", "sfb-64", "sfb-69", "sfb-73", "sfb-71", "sfb-1713", "sfb-104", "sfb-74", "sfb-1545", "sfb-38", "new51-8173d867234a", "md-74301025a341", "sfb-1275", "new51-fc057f066b4a", "md-03df7fbcbf23", "402662b7540b", "sfb-1771", "sfb-275", "sfb-1392", "redistricting-austin-2021", "md-9642785e4815", "md-0ff244cc4d8f", "md-bc2ad01167d7", "md-baf1ab820074", "md-ae64e8d65c75", "new51-e045e55e231a", "new51-ffeffa2c51e8", "audit75-decatur-charter-2025", "fd1a8c3b54fe", "md-8778f48c554b", "sfb-338", "52a6718b5acd", "3b7187a7dd7b", "93aecaf3be16", "edd15cca2963", "39c6eea90e85", "f5c3b156da9c", "39afb7415bea", "sfb-1164", "sfb-1292", "sfb-909", "new51-096abb39e6f6", "new51-b85f3b062568", "sfb-1438", "new51-07d291563554", "md-5af156611e4e", "md-59b3a714ff87", "sfb-1083", "new51-3b35170f2fe0", "md-77469575e8d1", "md-d4e2f00241e3", "new51-b2fa5fe2c6b4", "9dd49f54f3d7", "66a90733541d", "sfb-737", "93ec79569ae6", "sfb-27", "sfb-195", "sfb-1007", "e79ab1cb78d7", "16d5e5832e45", "md-841d8983ddb1", "sfb-1969", "sfb-1638", "new51-a688025e7b2d", "md-9d0ee6b334c7", "sfb-210", "ac5239682388", "a0596c6cb9b0", "new51-bf8f4a10017f", "90c1c87d43c9", "md-ba79eb9c7aaa", "redistricting-michigan-2020", "sfb-388", "md-793cfaf76753", "sfb-1034", "sfb-395", "74183d655524", "md-23eef9e6dbe6", "dip-quintanilla-school-2014", "md-1edb17203404", "md-d20ba940bf26", "e1460fb3e0a9", "md-784458282b64", "sfb-589", "new51-a7bf61d2bb69", "md-b2f09d6230cd", "md-a29e3a4d0ae4"].includes(a.id)))appendPowerEvidence(card,a);
if(!useLocationTreatment){appendGroupedParentLink(card,a);addProgrammeButton(card,a);}
const cycle=currentStandingCycle(a);
if(cycle&&['ongoing','standing'].includes(eventTime.value)){
 const block=document.createElement('section'),title=document.createElement('h4'),body=document.createElement('p');block.className='event-development';title.textContent=cycle.label;body.textContent=cycle.summary;block.append(title,body);
 for(const [label,url] of cycle.sources){const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=label+' ↗';block.append(link);}
 card.append(block);
}
if(a.id==='md-a509dc219626'){const detail=document.createElement('p');detail.className='kind';detail.textContent='A separate 2022 convention: 100 residents from 49 municipalities. The Métropole council approved 241 of 246 proposals in April 2023.';card.append(detail)}appendClimateFeature(card,a);appendMeetingLocations(card,a);appendGrandDebatFeature(card,a);if(a.id!==GRAND_DEBAT&&a.id!==centreValDeLoirePanel?.id&&(localSiteCards[a.id]||[]).length>1){
 const local=document.createElement('details'),label=document.createElement('summary');local.className='more-sources';label.textContent='Participating locations ('+localSiteCards[a.id].length+')';local.append(label);
 for(const site of [...localSiteCards[a.id]].sort((x,y)=>x.place.localeCompare(y.place))){
  const button=document.createElement('button');button.type='button';button.className='share-event';button.textContent=site.place;button.onclick=e=>{choose(a.map_key,a.id);selectSidebarEvent(a,site.key);crumb(e,'place');};local.append(button);
 }
 card.append(local);
}appendStandingBadge(card,a);const pilotKey=a.id==='proposal-greater-manchester-citizens-assembly-858'?'manchester':null;if(pilotKey)appendPilotFeature(card,pilotKey);appendFeaturedCase(card,a);appendMichiganFeature(card,a);appendLexingtonFeature(card,a);for(const update of ["md-f26302a40bc7", "new51-a688025e7b2d", "90c1c87d43c9", "new51-e6f7943f3eec", "md-f1f02f8d0c48", "sfb-206", "new51-3931f5ef7c5e"].includes(a.id)?[]:a.developments||[]){const block=document.createElement('section'),label=document.createElement('p'),title=document.createElement('h4'),body=document.createElement('p'),why=document.createElement('p'),status=document.createElement('p'),source=document.createElement('a');block.className='event-development';label.className='development-date';label.textContent='What changed · '+update.date_label;title.textContent=update.title;body.textContent=update.text;why.textContent=update.significance;status.className='result-status';status.textContent=update.status_note;source.href=update.source_url;source.target='_blank';source.rel='noopener noreferrer';source.textContent=update.source_label+' ↗';block.append(label,title,body,why,status,source);card.append(block)}const moreSources=document.createElement('details');moreSources.className='more-sources';const moreSummary=document.createElement('summary');moreSummary.textContent='More sources';moreSources.append(moreSummary);let shownSources=0;for(const [i,url]of [...a.sources,...(a.id==='md-b44269953e10'?nieuwegeinFollowup.map(x=>x[1]):[]),...(outcomeSources[a.id]?[outcomeSources[a.id][1]]:[])].entries()){if(!/^https?:\/\//.test(url))continue;if(relatedRecord(a)&&/^https?:\/\/(?:www\.)?geonames\.org\//i.test(url)&&/^City reference point\b/i.test(a.source_labels?.[i]||''))continue;const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=a.id==='md-b44269953e10'&&i>=a.sources.length?nieuwegeinFollowup[i-a.sources.length][0]+' ↗':i===a.sources.length&&outcomeSources[a.id]?outcomeSources[a.id][0]+' ↗':(a.source_labels&&a.source_labels[i])?a.source_labels[i]+' ↗':a.source_links_unverified?'Listed event source ↗':url==='https://sfb1265.github.io/mini-publics/'?'Historical directory ↗':i===0?'Read source ↗':'Supporting source ↗';link.dataset.mapSource='';link.classList.add('event-source-link');if(!useLocationTreatment&&!brief&&pilotKey!=='manchester'&&shownSources<2&&!/server error|retrieval limited|partially retrieved|unavailable/i.test(link.textContent)){shownSources++;card.append(link)}else moreSources.append(link)}const moreSourceCount=moreSources.children.length-1;
if(englishCardTitles[a.id]){
 const titleNote=document.createElement('p');titleNote.className='location-note';titleNote.textContent='Also listed as: '+(a.original_name||a.name);moreSources.append(titleNote);
}
if(moreSourceCount||englishCardTitles[a.id]){
 moreSummary.textContent=moreSourceCount?(useLocationTreatment?'Sources (':'More sources (')+moreSourceCount+')':'Title and sources';
 card.append(moreSources);
}const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');details.className='event-story';summary.textContent=useLocationTreatment||brief||parts.method.length?'Full story':pilotKey?'Record details':proposedRecord(a)?'What is proposed':'What happened';appendEventSummary(p,a);details.append(summary);
if(parts.edited?.deferredStory!==undefined)deferStory(card,details,parts,leadLabel,a.id);
else{appendFullStory(details,p,parts,leadLabel,a.id);placeSpotlightInset(details,a.id);}
if(a.id==="md-3bf28954325d"){
 const videoRow=document.createElement('p'),videoLink=document.createElement('a'),preview=document.createElement('span'),pic=document.createElement('img'),play=document.createElement('span'),copy=document.createElement('span'),label=document.createElement('strong'),credit=document.createElement('small');
 videoRow.className='case-video-row';videoLink.className='case-video-link';
 videoLink.href='https://www.youtube.com/watch?v=-gH9bfIeleA';videoLink.target='_blank';videoLink.rel='noopener noreferrer';
 preview.className='case-video-thumb';preview.setAttribute('aria-hidden','true');
 pic.alt='';pic.width=320;pic.height=180;pic.loading='lazy';pic.decoding='async';pic.referrerPolicy='no-referrer';
 pic.addEventListener('error',()=>{pic.hidden=true;});if(showPhotos)pic.src=publishedSitePath("assets/toritama-assembly-preview.webp");pic.className='toritama-assembly-still';
 play.className='case-video-play';play.textContent='▶';
 label.textContent='Watch the Toritama assembly ↗';credit.textContent='Delibera Brasil · Organizer’s film';
 if(showPhotos)preview.append(pic);preview.append(play);copy.append(label,credit);videoLink.append(preview,copy);videoRow.append(videoLink);
 details.querySelector(':scope > p').after(videoRow);
}
appendCaseFeatures(details,a.id);
 const linkedCard={"jyvaskyla-budget-panel-2024": ["The city called a second panel in 2025: ", "jyvaskyla-strategy-panel-2025", "see its card"], "jyvaskyla-strategy-panel-2025": ["The first panel, in 2024: ", "jyvaskyla-budget-panel-2024", "see its card"], "new51-d0387552cbb7": ["The convention led to a lasting assembly: ", "rouen-permanent-assembly-2022", "see its card"], "rouen-permanent-assembly-2022": ["The convention that came first, in 2022: ", "new51-d0387552cbb7", "see its card"], "aachen-permanent-council-2023": ["The council that inspired this one: ", "sfb-1281", "see East Belgium’s first group"], "sfb-955": ["The standing jury on pensions is a separate group: ", "france-pensions-citizens-jury-2014", "see its card"], "md-c857df9de9ec": ["The rules led to a lasting assembly: ", "rennes-permanent-assembly-2023", "see its card"], "rennes-permanent-assembly-2023": ["The group that wrote the rules in 2022: ", "md-c857df9de9ec", "see its card"]}[a.id];
 if(linkedCard){const row=document.createElement("p"),go=document.createElement("a");row.className="linked-card";go.className="event-inline-link";go.dataset.mapEventLink="";go.href=localMapLink("#dwp=1&time=past&event="+linkedCard[1]);go.textContent=linkedCard[2];row.append(linkedCard[0],go,".");details.append(row);}
const guide=eventSourceGuides[a.id];
if(guide){
 const row=document.createElement('p');
 row.className='event-source-guide';
 for(const [i,label,url] of [[0,guide.label,'source-guides/'+guide.file],[1,guide.original_label,guide.original_url]]){
  if(i)row.append(' · ');
  const link=document.createElement('a');link.className='event-inline-link';link.href=url;link.textContent=label;
  link.target='_blank';link.rel='noopener noreferrer';row.append(link);
 }
 details.insertBefore(row,details.querySelector('.selection-detail'));
}

const locationCopyForCard=publicLocationCopy(a);if(locationCopyForCard){const note=document.createElement('p');note.className='location-note';note.textContent=locationCopyForCard;details.append(note)}
if(parts.legacy&&a.sortition_status==='mixed_random_and_nonrandom'){
 const selection=document.createElement('details'),label=document.createElement('summary'),copy=document.createElement('p');
 selection.className='more-sources selection-detail';label.textContent='How participants were chosen';
 copy.textContent=a.selection_method||'Some participants were chosen by lottery. Others joined through a different route.';
 selection.append(label,copy);details.append(selection);
}
if(isEuWidePanel(a)){const scope=document.createElement('p');scope.className='location-note';scope.textContent='The outline shows the EU countries covered by the panel, not where it met.';details.append(scope)}if(a.grouped_dates&&a.grouped_dates.length>1){const dates=document.createElement('p');dates.textContent='Dates recorded: '+a.grouped_dates.join('; ');details.append(dates)}const catalogue=document.createElement('div');catalogue.className='source-catalogue-notes';const rewritten=["sfb-1284", "sfb-1304", "sfb-1305", "sfb-1312", "sfb-1355", "sfb-1374", "sfb-1376", "sfb-1379", "sfb-1380", "1e1ebf3a23f1", "0f84ef6c0052", "edeb422fca92", "sfb-1381", "sfb-1383", "sfb-1384", "sfb-1385", "sfb-1386", "sfb-1387", "sfb-1388", "sfb-1389", "sfb-1390", "sfb-1391", "sfb-1393", "sfb-1394", "sfb-1395", "sfb-1399", "sfb-1582", "sfb-1622", "sfb-1654", "sfb-1678", "sfb-1686", "sfb-1688", "sfb-1691", "sfb-1692", "sfb-1693", "sfb-1696", "sfb-1726", "sfb-1732", "sfb-1769", "sfb-1777", "sfb-1820", "sfb-1821", "sfb-1843", "sfb-1850", "sfb-1867", "sfb-1872", "sfb-1890", "sfb-1894", "sfb-1895", "sfb-1898", "sfb-1914", "sfb-1916", "sfb-1922", "sfb-1923", "sfb-1932", "sfb-1939", "sfb-1951", "sfb-1968", "sfb-1973", "sfb-1996", "sfb-1997", "sfb-2001", "sfb-2008", "sfb-2012", "sfb-2018", "sfb-2019", "sfb-2034", "sfb-2038", "sfb-2042", "sfb-2057", "sfb-2060", "sfb-2072", "sfb-2073", "sfb-2079", "sfb-2082", "sfb-2093", "sfb-2097", "sfb-2103", "sfb-2114", "sfb-2115", "sfb-2129", "sfb-2138", "sfb-2139", "sfb-2149", "sfb-2151", "sfb-2154", "sfb-2156", "sfb-2158", "sfb-2165", "sfb-2170", "sfb-2174", "sfb-2182", "sfb-2189", "sfb-2216", "sfb-2219", "sfb-2235", "new51-f38ea0941fd0", "new51-772a0d77b74f", "new51-a1052cd7a4fd", "new51-05a10f51d1e0", "new51-0c01ac2177c4", "new51-4f6068235ca2", "new51-931b9843e9b0", "new51-b1da64c8077d", "new51-6d6f7a379ab5", "new51-b905a613e56e", "new51-0e0d443daad7", "md-d6589ab209cf", "md-87bb9fe891b0", "md-f2aca1cb3169", "md-b941063f1ac2", "md-04e42251e7d8", "md-5613f4c17beb", "md-c39d5eb3eaee", "md-cf75ec203b56", "md-530326412055", "md-01843e86566e", "md-1d6b5610be50", "md-d863b627d8a7", "audit75-wales-socialcare2018", "audit75-vienna-klimateam-margareten-2022", "jp-backfill-ninomiya-2024", "jp-backfill-matsudo-2023", "jp-backfill-sapporo-2025", "gr-west-achaea-consultation-committee-2019", "uk-oxford-nature-2025", "d696b7b15771", "8b33a47da7a9", "15a18fd15a79", "648b0572a3d9", "1a0cad22c731", "d7e6fa319033", "0d6ea1da68cd", "ff2d5a0717ad", "a712c84c7694", "42d4a0535398", "70ce401fc35a", "9e63984915a2", "6907c7dda12d", "30271d150fbb", "sfb-62", "sfb-83", "sfb-218", "sfb-234", "sfb-241", "sfb-334", "sfb-372", "sfb-374", "sfb-377", "sfb-389", "sfb-857", "sfb-960", "sfb-1032", "sfb-1097", "sfb-1150", "sfb-1184", "sfb-1323", "sfb-1356", "sfb-1357", "sfb-1401", "sfb-1651", "sfb-1697", "sfb-1734", "sfb-1825", "sfb-1904", "sfb-1074", "sfb-1160", "sfb-1161", "sfb-1176", "sfb-1177", "sfb-1190", "sfb-1196", "sfb-1197", "sfb-1211", "sfb-1235", "sfb-1238", "sfb-1239", "sfb-407", "sfb-526", "sfb-529", "sfb-530", "sfb-531", "sfb-537", "sfb-561", "sfb-568", "sfb-572", "sfb-603", "sfb-616", "sfb-611", "sfb-228", "sfb-237", "sfb-281", "sfb-293", "sfb-298", "sfb-345", "sfb-350", "sfb-382", "sfb-384", "sfb-399", "sfb-481", "sfb-487", "uk-oxford-climate-2019", "ted-goyang-pledge-juries", "ted-north-gyeongsang-pledge-juries", "ted-guro-pledge-juries", "ted-seongbuk-pledge-juries", "kr-gangwon-province-pledges-2022", "kr-yeonsu-pledges-2025", "ted-nonsan-pledge-juries", "kr-hwaseong-pledges-2024", "ted-inje-pledge-juries", "at-egg-centre-2016", "JPN-sapporo-budget-review-2010", "jp-fujimi-jurors", "jp-zama-comprehensive-plan-2009", "uk-wales-democratic-participation-2019", "ted-ourcare-canada-2023", "JPN-tawaramoto-fifth-plan-2025-2026", "ted-komaki", "ted-tajimi", "ted-matsue", "ted-nara", "ted-kawasaki-ward-talks", "ted-kawasaki-wards-2014", "ted-chitose", "JPN-samukawa-2018-books", "JPN-koga-comprehensive-plan-2023", "ted-musashino", "ted-sapporo-snow", "uk-oxford-climate-2019", "de-role-world-2021", "fr-paris-seniors-2016", "au-surf-coast-vision-2021", "au-stonnington-vision-2021", "au-whittlesea-budget-2020-21", "au-noosa-organic-waste-2015", "ted-incheon-pledge-juries", "eu-europolis-2009", "at-egg-centre-2016", "ca-bc-biolibrary-2009", "br-osasco-climate-justice", "ted-geumcheon-pledge-juries", "ca-youth-digital-safety-2023", "au-yarra-city-vision-2021", "jp-fujimi-jurors", "jp-wako-large-projects", "jp-higashimurayama-ordinance", "jp-yuzawa-facilities-2018", "jp-iwakura-school-meal-site-2017", "jp-iwakura-comprehensive-plan-2019", "jp-narashino-future-children-2007", "jp-koriyama-asmachi-2016", "jp-zama-comprehensive-plan-2009", "JPN-mito-7th-comprehensive-plan-2022", "JPN-koga-comprehensive-plan-2023", "JPN-seki-town-planning-2023", "JPN-kashiwa-comprehensive-plan-2023", "JPN-mizuho-comprehensive-plan-2024", "JPN-akaiwa-future-design-2024", "JPN-toshima-ward-plan-2024", "ted-ishioka", "ted-chitose", "JPN-samukawa-2018-books", "JPN-tama-climate-2025", "JPN-kanagawa-regional-government-2009", "ca-st-michaels-family-health-2016", "ca-youth-digital-safety-2023", "br-osasco-climate-justice", "fr-poitou-charentes-climate-evaluation-2008", "ca-bc-biolibrary-2009", "ted-kirov-region-peoples-budgets", "ru-cherepovets-peoples-budget-2013", "br-ilheus-orla-viva", "ted-rhone-alpes-citizens-workshops", "at-egg-centre-2016", "at-roitham-2023", "ch-geneva-demoscan-2021", "br-sao-paulo-internet-2019", "ca-southeast-ontario-health-2008", "ca-toronto-housing-tenant-communications-2011", "be-cofoe-national-2021", "be-brussels-europe-yourope-youth-2022", "it-cofoe-national-2022", "lt-cofoe-national-2022", "ted-matsue", "ted-nara", "ted-kawasaki-ward-talks", "ted-kawasaki-wards-2014", "ted-kawasaki-public-buildings", "JPN-kawasaki-mirai-2024-south", "ted-sapporo-snow", "ted-sapporo-coming-of-age", "ted-sapporo-having-a-say", "ted-sapporo-ward-office", "JPN-sapporo-inclusive-city-2025", "JPN-sapporo-master-plan-2014", "ted-sapporo-vision-2011", "JPN-sapporo-community-development-2013", "JPN-sapporo-budget-review-2010", "ted-sapporo-program-review", "JPN-tawaramoto-fifth-plan-2025-2026", "ted-iyo", "ted-mitaka-kitano", "ted-germany-climate-plan-2050-panels", "ted-germany-high-tech-medicine-panels", "ted-germany-energy-technologies-panels", "de-erfurt-tax-fairness-2025", "ted-bavaria-future-of-work-workshops", "ted-germany-future-health-care-panels", "de-cofoe-national-2022", "de-moers-participation-2025", "de-kirchseeon-2040-2025", "de-ansbach-rezatauen-2025", "ted-luebeck-lumo-bus-councils", "ted-berlin-mobility2grid-panels", "de-berlin-experience-transport-2021", "de-vorpommern-co2-2020", "de-frey-sustainable-education-2021", "de-bocholt-future-2020", "de-weyarn-local-vision-2020", "de-feldafing-2015", "de-ottersberg-hofstelle-2024", "de-lotte-mobility-2022", "ted-incheon-pledge-juries", "ted-goyang-pledge-juries", "ted-north-gyeongsang-pledge-juries", "ted-guro-pledge-juries", "ted-ulju-pledge-juries", "ted-seongbuk-pledge-juries", "ted-gyeonggi-pledge-juries", "kr-gangwon-province-pledges-2022", "kr-gangwon-education-pledges-2026", "ted-yeongdeok-pledge-juries", "kr-yeonsu-pledges-2025", "kr-mapo-pledges-2024", "ted-geumcheon-pledge-juries", "ted-gwanak-pledge-juries", "ted-gangnam-pledge-juries", "ted-seosan-pledge-juries", "ted-nonsan-pledge-juries", "ted-paju-pledge-juries", "kr-hwaseong-pledges-2024", "kr-hanam-pledges-2025", "ted-gangbuk-pledge-juries", "ted-seongdong-pledge-juries", "ted-inje-pledge-juries", "kr-gwangju-gyeonggi-pledges-2024", "kr-uiryeong-pledges-2024", "kr-north-chungcheong-education-pledges-2021", "ted-tajimi", "ted-toyama", "ted-ami", "ted-kumiyama", "ted-chigasaki", "ted-musashino", "ted-takasaki-voice", "ted-sagamihara-minami", "au-noosa-organic-waste-2015", "au-darebin-budget-2014", "au-nsw-energy-tamworth-2012", "ted-barwon-water-panels", "au-coliban-prices-2022", "au-melbourne-water-for-life-2021", "au-southeast-water-prices-2021", "ted-ausgrid-voice-of-community", "au-jemena-prices-2024", "au-aamri-research-2023", "ted-mornington-peninsula-panels", "ted-bayside-community-panels", "ted-glen-eira-community-panels", "au-kingston-vision-2021", "au-stonnington-vision-2021", "au-dandenong-vision-plan-2021", "au-melton-vision-plan-2021", "au-shepparton-vision-plan-2021", "au-surf-coast-vision-2021", "au-whittlesea-budget-2020-21", "au-yarra-city-vision-2021", "ted-wyndham-community-panels", "ted-european-citizens-consultations-2007", "ted-france-future-of-europe-2021", "ted-germany-citizens-forum-2011", "de-bw-corona-2021", "be-wallonia-parliament-participation-2024", "br-porto-alegre-career-2009", "cn-shanghai-puxing-2015", "ted-zeguo-town-budget", "de-filder-dialog-2012", "de-stuttgart-opera-2020", "de-munich-paketpost-2021", "de-dresden-peace-2025", "nl-zeist-fireworks-2023", "uk-romsey-community-facilities-2024", "uk-elmbridge-climate-2025", "uk-scotland-policing-2025", "au-melbourne-affordable-housing-2023", "ted-brussels-deliberative-committees", "ted-vienna-climate-team", "ted-ourcare-canada-2023", "ca-metrolinx-standing-2018", "br-recife-youth-climate", "au-future-melbourne-2016", "uk-nest-pension-members-2026", "ca-workplace-democracy-national-2024", "ca-workplace-democracy-ontario-2022", "fr-paris-participation-2019", "fr-paris-tourist-rentals-2021", "fr-paris-hospitals-2019", "fr-paris-working-class-neighborhoods-2023", "fr-paris-seniors-2016", "mn-deliberate-resolve-2023", "de-bw-gymnasium-2023", "nl-utrecht-new-year-2023", "uk-oxford-climate-2019", "de-role-world-2021", "ted-mozambique-climate-2026", "tz-national-gas-2015", "eu-europolis-2009", "uk-wales-democratic-participation-2019", "uk-scotland-parliament-participation-2022", "ted-st-petersburg-your-budget", "ted-sosnovy-bor-budget", "nl-gelderland-climate-2022", "jp-energy-options-2012", "jp-pensions-2011", "jp-tokai-nuclear-own-issue-2020", "JPN-atsugi-climate-2023", "JPN-tokachi-shimizu-plan-2019", "JPN-fujisawa-decarbonization-2025", "JPN-shizuoka-climate-2026", "ted-matsudo-climate", "JPN-edogawa-climate-2022", "ted-komaki", "JPN-fujisawa-choice-2010", "ted-voice-of-shizuoka", "JPN-ichihara-waste-2025", "athens-citizens-assembly-public-space-2026", "tachiarai-residents-council-2014", "new51-3931f5ef7c5e", "pritzwalk-insek-citizens-council-2027", "sfb-206", "sfb-41", "sfb-45", "sfb-44", "sfb-161", "sfb-42", "sfb-213", "sfb-233", "sfb-231", "sfb-251", "sfb-1008", "sfb-1035", "correns-local-citizens-convention-2026", "los-lagos-climate-assembly-2023", "11a477d6de21", "6593263c9a14", "83334647f253", "160577210193", "5709fac5b9c0", "sfb-19", "sfb-20", "sfb-31", "sfb-35", "sfb-37", "new51-1af8d903025b", "new51-d825d6baa065", "new51-6c06e5159898", "new51-c96aff8aa355", "md-090f9c3a144b", "md-084dd93d671d", "md-810867c5c767", "md-e901b87fff04", "md-6da7230b1d4d", "md-0e4c6364ba59", "sfb-78", "audit75-vorarlberg-energy-hittisau-2010", "audit75-vorarlberg-energy-thueringen-2010", "audit75-vorarlberg-energy-sulz-2010", "sfb-1624", "sfb-1635", "sfb-1636", "sfb-1716", "sfb-1735", "sfb-1753", "sfb-1792", "sfb-1808", "sfb-1811", "sfb-1949", "sfb-2041", "sfb-2125", "sfb-1485", "sfb-1497", "sfb-1330", "sfb-318", "sfb-1451", "sfb-1454", "sfb-1455", "sfb-1457", "sfb-325", "sfb-328", "sfb-1866", "sfb-1847", "sfb-1901", "sfb-1794", "sfb-1902", "sfb-84", "sfb-1776", "sfb-2185", "sfb-1772", "sfb-1987", "sfb-2024", "sfb-2046", "sfb-85", "sfb-590", "sfb-2075", "sfb-2080", "sfb-2108", "sfb-2128", "sfb-1199", "sfb-1759", "sfb-2140", "sfb-1154", "sfb-1153", "sfb-2142", "sfb-209", "md-c09a8ee0f3b6", "new51-c251cbcca4e4", "md-02ce2f3a0d86", "sfb-1331", "sfb-1479", "sfb-1480", "sfb-1478", "jyvaskyla-budget-panel-2024", "jyvaskyla-strategy-panel-2025", "sfb-1181", "sfb-1183", "sfb-1194", "sfb-1198", "sfb-1217", "sfb-1282", "sfb-1285", "sfb-1359", "sfb-1363", "sfb-1532", "sfb-1559", "sfb-1568", "sfb-310", "sfb-380", "sfb-398", "sfb-405", "sfb-730", "sfb-745", "sfb-910", "sfb-973", "sfb-974", "sfb-976", "sfb-1066", "sfb-1100", "new51-750ed22065be", "new51-2676baae3687", "md-f65b014c0cd8", "audit75-vienna-klimateam-mariahilf-2023", "redistricting-berkeley-2021", "sfb-86", "sfb-114", "sfb-131", "sfb-154", "sfb-199", "sfb-313", "sfb-404", "jp-backfill-minowa-2025", "handa-citizen-deliberation-2023", "new51-0be3df73c643", "my-budget-south-korea-2020-panel", "new51-d5e1a64e20aa", "new51-e5191b7fb0e3", "new51-a5ab102e1d1d", "new51-647e547c54f4", "new51-5fbce506beeb", "md-f956dc861739", "md-be80f7106872", "jp-backfill-tama-2023", "rouen-permanent-assembly-2022", "france-pensions-citizens-jury-2014", "aachen-permanent-council-2023", "new-caledonia-assembly-2026", "stavanger-panel-2026", "lueneburg-yearly-council-2024", "md-bf26d68f6984", "md-7a57f167246b", "rennes-permanent-assembly-2023", "editorial60-scotland-climate", "audit75-cofoe-panel3-2021", "audit75-budapest-women-district2-2025", "audit75-budapest-women-district6-2025", "audit75-schenna-community-2021", "audit75-schenna-youth-2021", "audit75-vienna-klimateam-ottakring-2022", "redistricting-california-2010", "redistricting-long-beach-2020", "redistricting-sacramento-2020", "redistricting-roseville-2021", "jp-backfill-koganei-2025", "md-e6c8aa71c8cb", "md-7d582e9dd60f", "md-69390810489a", "md-cebc884f2413", "md-b03ed227610b", "md-706025ae1652", "md-808b71c1a54b", "md-585184a89f17", "md-93a8a543974a", "md-dcc59d9b54d4", "md-38fcc00b5e6e", "md-e69ccf3c2c38", "md-e48ac8d043c8", "md-bb0e93f25607", "md-d25d23e8fb85", "md-d133a15fe816", "md-e9291f3a016d", "md-b6c1a850370f", "md-8eb53dda44bc", "md-840a7fb9c66c", "md-5db7198235b4", "md-b8cd125ffa1d", "md-908bcbfb8a11", "md-2f863309388b", "new51-07d291563554", "md-9fdb26337905", "md-b34334a50ef3", "md-f1f02f8d0c48", "md-a808159be45e", "md-3a89ae7ab600", "md-eedc64f695c8", "md-6094dc941558", "md-6c5ff9cc8cf9", "md-343919feaab6", "md-d0ceb188862a", "md-c857df9de9ec", "uk-ai-citizens-assembly-2026", "md-5a4a3db738e9", "md-bb322cf65920", "md-efbc2cd412fa", "md-3b8f95205080", "md-c7e647a82da4", "md-4ea53112aa36", "md-53fc99b45629", "md-d6cc4916a147", "md-a626a5e3513b", "md-f888c3a8f94f", "md-ec05352dcac1", "md-74fda27641f4", "new51-8e1d7f583900", "new51-0eca9b69cf46", "new51-4a74b8b0ae95", "new51-cce27e96ab2a", "new51-19eca02d57ec", "new51-fca6ca6af480", "new51-294d832d459f", "new51-0117ae9a4ea7", "new51-a1744ea8c922", "new51-ac688370757d", "md-a7f6221a48c4", "md-5c812a4f4aba", "new51-72d0da3863b8", "new51-58a7d3d3ecfe", "new51-a47cbfee7e93", "new51-7f8988e63d24", "new51-d0387552cbb7", "new51-75060adb5adc", "new51-ef8e5b533d4c", "new51-524cf3be159d", "new51-6680dd6208d1", "new51-07c5226c0844", "new51-acbc673275cd", "new51-34b92e557048", "sfb-1262", "sfb-1274", "sfb-1288", "sfb-1310", "sfb-1351", "sfb-1364", "sfb-1396", "sfb-1549", "sfb-1663", "sfb-1695", "sfb-1699", "new51-217b001db5a1", "sfb-292", "sfb-307", "sfb-312", "sfb-337", "sfb-351", "sfb-367", "sfb-1031", "sfb-1040", "sfb-1065", "sfb-1078", "sfb-1187", "sfb-1212", "paris-school-day-convention-2026", "austria-climate-assembly-2022", "30a4ec8315c5", "af58ae8001b6", "c5882d531224", "sfb-1", "sfb-23", "sfb-47", "sfb-48", "sfb-197", "sfb-212", "sfb-219", "sfb-235", "sfb-265", "md-2663f6181358", "audit75-wales-socialcare2020", "audit75-cofoe-panel2-2021", "featured-michigan-covid-2020", "redistricting-san-diego-county-2020", "redistricting-santa-barbara-county-2020", "uk-rethinking-water-wharfe-2021", "uk-rethinking-water-windermere-2022", "d2244edcba79", "13b71a68441c", "04c59d320135", "c3e28c561ec6", "md-72d90f11dbc4", "md-c84e4e6e072c", "md-d6b50487ffc4", "md-17b0c81564a1", "md-c3560e3cf991", "md-f68ed4d83d07", "md-1390441fa7b4", "md-a78fdc4a910e", "md-fc2dc1fa9f3b", "md-4f30e31a45d3", "md-4c587875424c", "md-9b85a04f1692", "new51-cf0d0938f747", "new51-e292eef277a3", "new51-270c28acfab5", "new51-a7447e0093c8", "new51-5fa28398bc9f", "new51-b4f8734c4abd", "new51-ed6001aa24f5", "new51-a72ef2bf1c36", "new51-062d372f3df4", "new51-aec1a662c103", "md-b7da7b556302", "md-7271f835a565", "md-34794244169b", "drenthe-transport-2026", "france-public-finances-convention-2026", "sfb-1151", "7a55759b6c40", "sfb-1382", "sfb-1508", "sfb-1754", "sfb-1775", "sfb-1805", "sfb-2147", "sfb-2168", "new51-e6f7943f3eec", "new51-5886da32891b", "new51-06f6965355e6", "7017c3c7366f", "sfb-67", "sfb-208", "sfb-320", "sfb-381", "sfb-482", "sfb-1080", "sfb-1082", "sfb-1166", "sfb-1169", "sfb-1353", "sfb-1358", "pp-13214", "pp-14922", "gothenburg-streets-2026", "md-3097b37b1cb0", "md-6bdac6d0d8e1", "md-385d773816b7", "md-64d7548663b7", "md-fd3b275bc1ce", "md-e251efcc3f39", "ccdc3ebfa70c", "jp-backfill-tsukuba-2023", "jp-backfill-setagaya-tokyo-2025", "jp-backfill-matsumoto-2024", "762f47f98ea2", "cfcbfffa32c6", "sfb-2181", "sfb-2218", "sfb-2222", "sfb-2231", "new51-ef1913126e09", "new51-ba31a1f504df", "new51-7d020fa654c1", "new51-be24b9851f08", "new51-d2460dcfea6f", "new51-1852a118b7af", "new51-cfa2d24be572", "new51-baac8a7c7a85", "sfb-1824", "sfb-1841", "sfb-1881", "sfb-1908", "sfb-1931", "sfb-1963", "sfb-2037", "sfb-2081", "sfb-2101", "sfb-2102", "sfb-2136", "sfb-2176", "sfb-390", "sfb-975", "sfb-1132", "sfb-1174", "sfb-1210", "sfb-1242", "sfb-1243", "sfb-1299", "sfb-1543", "sfb-1685", "sfb-1694", "sfb-1774", "zviahel-cycling-2026", "pp-14734", "pp-14842", "pp-13571", "pp-14371", "pp-13253", "pp-6240", "pp-6226", "pp-6948", "pp-4334", "pp-5928", "pp-2635", "pp-7595", "pp-6807", "pp-6815", "pp-753", "pp-739", "pp-741", "pp-1109", "pp-5107", "pp-5822", "jp-backfill-suginami-tokyo-2024", "417c776f5dcb", "66efd6c21326", "eea8fa7de4c7", "91638d4b004e", "c776878c23bd", "sfb-18", "sfb-30", "sfb-204", "sfb-232", "sfb-346", "712d0711bfe6", "sfb-2223", "new51-10b50113b7b2", "new51-ef22a5aaa3fe", "new51-d06ed5892c1d", "new51-10ed938c6083", "new51-4e2c6df2eecd", "new51-3cbc1b470391", "md-cd27a901cf57", "md-1541db01d0a0", "md-f15f5b1d57a9", "md-3659ae07ea22", "md-2e2c3593c35c", "md-59b3a714ff87", "sfb-144", "sfb-238", "sfb-363", "sfb-1200", "sfb-1329", "sfb-1551", "sfb-1789", "sfb-1809", "sfb-1823", "sfb-1954", "sfb-2179", "sfb-1009", "sfb-1311", "sfb-1313", "sfb-2236", "md-fe1fc66f4ab2", "md-a960850fe188", "md-c7c72fceab0d", "md-7fdbcdd298dd", "md-b44269953e10", "md-f26302a40bc7", "audit75-zuidholland2023", "202e24979d04", "central-oregon-ai-2026", "50ea010a023c", "sfb-1011", "sfb-1907", "sfb-2180", "sfb-2201", "new51-19979c738d25", "md-a509dc219626", "md-5af156611e4e", "redistricting-santa-clara-2021", "26333f195666", "3e29bb48737b", "sfb-158", "sfb-1012", "sfb-2207", "new51-3b35170f2fe0", "md-d4e2f00241e3", "63fb66d6cda2", "f140ed354589", "sfb-1642", "new51-ca35a69ce652", "new51-0089a61360d4", "md-fb2054ccff85", "md-77469575e8d1", "sfb-394", "sfb-77", "sfb-117", "sfb-79", "sfb-108", "sfb-81", "sfb-109", "sfb-270", "sfb-153", "sfb-1715", "sfb-58", "sfb-61", "sfb-64", "sfb-69", "sfb-73", "sfb-71", "sfb-1713", "sfb-104", "sfb-74", "sfb-1545", "new51-b2fa5fe2c6b4", "sfb-38", "new51-8173d867234a", "md-74301025a341", "sfb-1275", "sfb-1083", "new51-fc057f066b4a", "md-03df7fbcbf23", "402662b7540b", "sfb-1771", "sfb-275", "sfb-1392", "redistricting-austin-2021", "md-9642785e4815", "md-0ff244cc4d8f", "md-bc2ad01167d7", "md-baf1ab820074", "md-ae64e8d65c75", "new51-e045e55e231a", "new51-ffeffa2c51e8", "audit75-decatur-charter-2025", "fd1a8c3b54fe", "md-8778f48c554b", "sfb-338", "52a6718b5acd", "3b7187a7dd7b", "93aecaf3be16", "edd15cca2963", "39c6eea90e85", "f5c3b156da9c", "39afb7415bea", "sfb-1164", "sfb-1292", "sfb-909", "new51-096abb39e6f6", "new51-b85f3b062568", "sfb-395", "74183d655524", "md-23eef9e6dbe6", "dip-quintanilla-school-2014", "md-1edb17203404", "md-d20ba940bf26", "e1460fb3e0a9", "md-784458282b64", "sfb-589", "new51-a7bf61d2bb69", "md-b2f09d6230cd", "md-a29e3a4d0ae4"].includes(a.id);if(!rewritten&&!a.editorial_review&&a.catalogue_facts&&a.catalogue_facts.length){const facts=document.createElement('dl');facts.className='event-facts';for(const f of a.catalogue_facts){if(f.label==='Subject'&&a.event_summary&&a.event_summary.includes(f.value))continue;const term=document.createElement('dt'),value=document.createElement('dd');term.textContent=f.label;value.textContent=f.value;facts.append(term,value)}if(facts.childElementCount)catalogue.append(facts)}if(a.catalogue_account&&!a.editorial_review&&!rewritten){const label=document.createElement('p'),account=document.createElement('blockquote');label.textContent='Catalogue description:';account.textContent=a.catalogue_account;catalogue.append(label,account)}placeStoryAndSelection(card,details,[...card.children].find(el=>el.classList.contains('event-source-link')||el.classList.contains('more-sources'))||null);addFullStoryPreview(details,summary,a.id);if(useLocationTreatment){moreSources.classList.add('programme-sources');appendLocationOverview(card,a);if(moreSources.parentNode===card)card.append(moreSources);}appendBoundaryCredit(card,a);consolidateCardSources(card,catalogue);appendBallotReviewExplainer(card,a);list.append(addCasePhoto(card,a))}
 if(rows.length>page.end){
 const paging=document.createElement('div');paging.className='results-pagination';paging.setAttribute('role','group');paging.setAttribute('aria-label','More matching records');
 const note=document.createElement('p');note.textContent='Showing '+(page.offset+1)+'–'+page.end+' of '+rows.length;
 const next=document.createElement('button');next.type='button';next.textContent='Show next '+Math.min(75,rows.length-page.end);next.addEventListener('click',()=>{const panel=list.closest('.case-panel'),top=panel?.scrollTop;limit+=75;render();if(panel)panel.scrollTop=top});
 const all=document.createElement('button');all.type='button';all.textContent='Show all';all.addEventListener('click',()=>{const panel=list.closest('.case-panel'),top=panel?.scrollTop;limit=rows.length-page.offset;render();if(panel)panel.scrollTop=top});
 paging.append(note,next,all);list.append(paging);
}}const standingBodies=released("standingBodies");
const standingFront=released("standingFront");
// Standing includes recent operation or a newly reaffirmed institutional mandate, not necessarily a sitting cycle.
function recentStanding(a){const status=standingBodies[a.id]?.activity;return status==='recent'||status==='reaffirmed'||status==='recurring'}
function appendStandingBadge(card,a){
 const info=standingBodies[a.id];if(!info||["md-1edb17203404", "e1460fb3e0a9", "md-784458282b64"].includes(a.id))return;
 const badge=document.createElement('p'),label=document.createElement('strong'),note=document.createElement('p');
 badge.className='standing-badge'+(recentStanding(a)?'':' standing-history');label.textContent=info.label;
 if(recentStanding(a)){const dot=document.createElement('span');dot.className='standing-dot';dot.setAttribute('aria-hidden','true');badge.append(dot)}
 badge.append(label);note.className='standing-note';note.textContent=info.note;card.append(badge);
 const front=standingFront[a.id];
 if(front){
  const latest=document.createElement('p'),source=document.createElement('a');latest.className='standing-note';
  source.href=front.source;source.target='_blank';source.rel='noopener noreferrer';source.textContent='Source ↗';
  latest.append(document.createTextNode(front.text+' '),source);card.append(latest);
 }
 const details=document.createElement('details'),summary=document.createElement('summary');details.className='standing-status-details';summary.textContent='Status evidence';details.append(summary,note);
 const evidence=document.createElement('a');evidence.href=info.source;evidence.target='_blank';evidence.rel='noopener noreferrer';evidence.className='standing-evidence';evidence.textContent='Source · checked '+new Date((info.reviewed||'2026-11-18')+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});details.append(evidence);card.append(details);
}
const ostKey='region:BEL:East Belgium (Ostbelgien)';
const ostAssemblyQuery='Ostbelgien citizens’ assemblies';
const ostAssemblyIds=new Set(['md-784458282b64','md-a626a5e3513b','md-6262c2d0439b','md-d6cc4916a147','md-8d962d704f10','md-17b0c81564a1','md-0944702af64e','md-5d682ae10e99']);
const context=options.snapshot.context,svgNS='http://www.w3.org/2000/svg';
const world=stage.querySelector('.world-map'),detailPanel=pick('detail-panel'),detailCanvas=pick('detail-canvas'),backButton=pick('back-view');
const initialView={x:0,y:150,w:1400,h:540},main={svg:world,view:{...initialView},spoke:null,page:0},detail={svg:null,view:null,spoke:null,page:0};let history=[],drawQueued=false;
function svgEl(n,a={}){const e=document.createElementNS(svgNS,n);for(const[k,v]of Object.entries(a))e.setAttribute(k,v);return e}
function btn(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
function nationOf(a){return context.assignment[a.id]||null}
let viewPlaceKeys=new Set();
function syncViewSelection(){const scene=detailPanel.hidden?main:detail;viewPlaceKeys=scene===main&&!programmeFocus&&atWorldScale()?null:new Set(visibleMarkers(scene).map(m=>m.dataset.mapKey))}
refreshRelatedViewport=()=>{if(active==='view:extent'){updateScopeMap();syncViewSelection();}return false;};
function matchesArea(a,k){if(k?.startsWith('region:')&&recordRegionBoundary(a)===k)return true;if(k===ostKey&&['sfb-1281','sfb-1282'].includes(a.id))return true;if(k==='view:extent')return viewPlaceKeys===null||viewPlaceKeys.has(a.map_key)||(a.map_alias_keys||[]).some(key=>viewPlaceKeys.has(key));if(!k)return true;if(k===EU_SCOPE)return isEuWidePanel(a);if(k==='uk:GBR')return a.country_code==='GBR'&&a.level==='national';if(k.startsWith('country:'))return countryCodesFor(a).includes(k.slice(8));if(k.startsWith('nation:'))return a.country_code==='GBR'&&nationOf(a)===k.slice(11);if(k.startsWith('county:'))return (context.regional[k.slice(11)]||[]).includes(a.id);return a.map_key===k||(a.map_alias_keys||[]).includes(k)}
function placeName(k){if(shownRegions[k])return shownRegions[k];if(k.startsWith('region:'))return k.split(':').slice(2).join(':');return (data.find(a=>(a.map_alias_keys||[]).includes(k))?.map_alias_places||{})[k]||(k.startsWith('city:')?sharedPlaceName(k):data.find(a=>a.map_key===k)?.place)||k.split(':').slice(2).join(':')}
// Several cards can share a town's dot. Name the spot after the town, never after one card's venue or remit note.
// A dot with a single card keeps that card's own place text.
function sharedPlaceName(k){
 const rows=data.filter(a=>a.map_key===k||(a.map_alias_keys||[]).includes(k)),first=data.find(a=>a.map_key===k)?.place;
 if(rows.length<2)return first;
 const town=k.split(':').slice(2).join(':').replace(/\u200e/g,'').replace(/\s*\(WWViews[^)]*\)$/,'').trim(),stem=norm(town.split(',')[0]);
 const known=[...new Set(rows.map(a=>String(a.place||'').split(';')[0].trim()))].filter(p=>p&&p.length<=48&&!/[()\/·—]|, meeting in |\band\b|including|neighbou?rhood/.test(p));
 const same=known.filter(p=>norm(p.split(',')[0])===stem);
 return same.find(p=>norm(p)===stem)||same.find(p=>p===first)||[...same].sort((a,b)=>a.length-b.length)[0]||
  (known.length===1&&norm(known[0]).includes(stem)&&rows.every(a=>String(a.place||'').startsWith(known[0]))?known[0]:town);
}
function headingPlace(a){
 const shared=a.map_key?.startsWith('city:')&&/[;(]/.test(a.place)&&data.some(b=>b!==a&&(b.map_key===a.map_key||(b.map_alias_keys||[]).includes(a.map_key)));
 return shared?sharedPlaceName(a.map_key):a.place;
}
function regionalHeading(key,name){const code=key.split(':')[1],country=data.find(a=>a.country_code===code)?.country;if(!country||norm(name).includes(norm(country)))return name;return name+' · '+country;}
function selectionTitle(){if(programmeFocus&&!selectedEvent)return programmeTitle(programmeFocus.key);if(selectedEvent){const a=data.find(a=>a.id===selectedEvent),site=sidebarFocus?.id===selectedEvent?findLocalSite(a,sidebarFocus.key):null;if(site)return site.place;return a?(a.place&&a.place!==a.country?headingPlace(a)+' · '+a.country:a.country):'Selected event';}if(!active)return eventTime.value==='ongoing'?'Underway':eventTime.value==='upcoming'?'Upcoming':eventTime.value==='standing'?'Standing assemblies':eventTime.value==='proposed'?'Proposed':eventTime.value==='all'?'All events':eventTime.value==='past-only'?'Past only':'Past & underway';if(active==='view:extent')return 'Events shown in this view';if(active==='region:BEL:Brabant wallon')return 'Walloon Brabant Province, Belgium';if(active===ostKey)return 'East Belgium · Belgium';if(active===EU_SCOPE)return EU_TITLE;if(active==='uk:GBR')return 'United Kingdom · UK-wide';if(active.startsWith('nation:'))return active.slice(11);if(active.startsWith('county:'))return regionalHeading(active,context.units[active.slice(11)]?.name||'Regional events');if(active.startsWith('region:'))return regionalHeading(active,placeName(active));if(active.startsWith('country:'))return countryName(active.slice(8));return placeName(active)}
let showActiveViewResults=()=>{active='view:extent';selectedEvent=null;syncViewSelection();render();draw()};
for(const id of ['show-view-events','show-view-events-results'])pick(id).onclick=()=>showActiveViewResults();
const worldReturn=pick('return-to-filter-world');
let clearCompactReading=()=>{};
const hasGeographicScope=()=>!!(active||selectedEvent||sidebarFocus||search.value.trim()||!detailPanel.hidden);
let worldCameraMoved=()=>!!main.view&&(Math.abs(main.view.w-fit(initialView,main).w)>1||Math.abs(main.view.x-fit(initialView,main).x)>1||Math.abs(main.view.y-fit(initialView,main).y)>1);
let atWorldScale=()=>main.view.w>=.90*fit(initialView,main).w;
let fitWorldForFilter=()=>setView(main,initialView),clearWorldSearch=()=>{};
const resetHintButton=pick('reset');
let resetCameraAway=()=>worldCameraMoved(), resetDetailOpen=()=>false;
function syncResetHint(){
 // Leave a clean world view alone. Back history and ordinary scrolling do not count.
 const away=!!editorialFilter||hasGeographicScope()||!!programmeFocus||eventTime.value!==defaultWhen||
  level.value!=='all'||!!topic.value||powerEnabled||showRelated||relatedOnly||comparisonKinds.size||
  !!countryNav.value||limit!==75||resetCameraAway()||resetDetailOpen()||
  !!list.querySelector('.case details[open], .case-toggle[aria-expanded=true]');
 if(resetHintButton.hasAttribute('data-away')!==away)resetHintButton.toggleAttribute('data-away',away);
}
list.addEventListener('toggle',e=>{if(e.target.matches?.('.case details'))syncResetHint()},true);
function syncWorldReturn(){
 syncResetHint();
 const hasFiltersToKeep=!!editorialFilter||(eventTime.value!==defaultWhen&&!searchWidenedWhen)||level.value!=='all'||!!topic.value||
  powerEnabled||showRelated||relatedOnly||comparisonKinds.size>0;
 const hide=!!programmeFocus||!hasFiltersToKeep||(!hasGeographicScope()&&!worldCameraMoved());
 if(worldReturn.hidden!==hide)worldReturn.hidden=hide;
}
function returnToFilteredWorld(){
 clearCompactReading();
 topicCountryScope=null;clearMapChooser();cancelSidebarMotion(main);cancelSidebarMotion(detail);
 active=null;selectedEvent=null;sidebarFocus=null;search.value='';countryNav.value='';viewPlaceKeys=null;limit=75;
 main.spoke=null;main.spokeKeys=null;detail.spoke=null;detail.spokeKeys=null;detail.returnState=null;detailPanel.hidden=true;
 history=[];backButton.hidden=true;pick('sidebar-location-note')?.remove();clearWorldSearch();
 if(searchWidenedWhen&&eventTime.value==='all')eventTime.value=defaultWhen;searchWidenedWhen=false;
 fitWorldForFilter();render();draw();
 const panel=list.closest('.case-panel');if(panel)panel.scrollTop=0;
 heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
}
worldReturn.onclick=returnToFilteredWorld;
let showAllCountry=code=>choose('country:'+code);
function showOstAssemblies(){
 clearProgramme();clearMapChooser();topicCountryScope=null;
 eventTime.value='past';level.value='all';topic.value='';setPowerFilters();
 relatedOnly=false;showRelated=false;comparisonKinds.clear();comparisonOnly=false;comparisonMenu.open=false;
 choose(ostKey,null,{animateRegion:false});
 search.value=ostAssemblyQuery;render();draw();
 zoomSidebarRegion(ostKey);
}
function isOstAssembliesShortcut(params){
 return params.get('dwp')==='1' && params.get('area')===ostKey &&
  params.get('q')===ostAssemblyQuery && params.get('time')==='past' &&
  [...params.keys()].every(key=>['dwp','area','q','time'].includes(key));
}
function makeSpotlightLink(label,headline,href,headingId=''){
 const row=document.createElement('div'),kicker=document.createElement('span'),link=document.createElement('a'),arrow=document.createElement('span'),title=document.createElement('span');
 row.className='map-spotlight-link';
 kicker.className='map-spotlight-kicker spotlight-badge';kicker.textContent=label;
 link.className='map-spotlight-target'+(label==='Case spotlight'?' case-spotlight-target':'');
 link.href=href;link.target='_blank';link.rel='noopener noreferrer';
 arrow.className='map-spotlight-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent=' ↗';
 title.className='map-spotlight-headline';title.append(headline,arrow);
 link.append(kicker,document.createTextNode(' '),title);
 if(headingId){
  const heading=document.createElement('h3');heading.id=headingId;heading.append(link);row.append(heading);
 }else row.append(link);
 return row;
}
function countrySpotlightEligible(){
 return !selectedEvent&&!search.value.trim()&&['all','past'].includes(eventTime.value)&&level.value==='all'&&!topic.value&&!powerEnabled&&!relatedOnly&&!programmeFocus;
}
function appendIrelandSpotlight(nav){
 if(active!=='country:IRL'||!countrySpotlightEligible())return;
 const card=document.createElement('section');
 card.className='country-spotlight';card.setAttribute('aria-labelledby','ireland-spotlight-heading');
 card.innerHTML=`
 <p>One referendum passed, another failed, and a narrower drug policy went ahead.</p>
 <ul><li><a data-map-event-link href="#dwp=1&amp;event=9dd49f54f3d7">The Eighth Amendment</a></li>
 <li><a data-map-event-link href="#dwp=1&amp;event=md-ba79eb9c7aaa">Gender equality</a></li>
 <li><a data-map-event-link href="#dwp=1&amp;event=md-cd27a901cf57">Drug policy</a></li></ul>`;
 if(showPhotos){
  const image=document.createElement('img');image.loading='lazy';image.width=94;image.height=94;
  image.alt='Dublin Castle, where the 2016 citizens’ assembly first met';image.src=publishedSitePath("assets/ireland-dublin-castle.jpg");
  card.prepend(image);
 }
 if(embed?.shareBase)for(const a of card.querySelectorAll('[data-map-event-link]'))a.href=localMapLink(a.hash);
 const spotlight=makeSpotlightLink('Country spotlight · Ireland','One country, three different endings',publishedSitePath("spotlights/ireland-assembly-spotlight.html"),'ireland-spotlight-heading');
 if(showPhotos)card.querySelector('img').after(spotlight);else card.prepend(spotlight);
 nav.append(card);
}
function renderAreaNav(){const nav=pick('area-nav');nav.replaceChildren();if(!active)return;appendIrelandSpotlight(nav);if(active==='country:GRC'&&countrySpotlightEligible())nav.append(makeSpotlightLink('Country spotlight · Greece',"When Greece gave residents a seat by lottery",publishedSitePath("spotlights/greece-municipal-lotteries.html")));if(active===ostKey&&(!selectedEvent||ostAssemblyIds.has(selectedEvent))){const p=document.createElement('p');p.className='standing-badge';{const dot=document.createElement('span'),name=document.createElement('strong');dot.className='standing-dot';dot.setAttribute('aria-hidden','true');name.textContent='Standing assembly · active in 2026';p.append(dot,name)}const note=document.createElement('p');note.className='standing-note';note.textContent=released("value64");const a=document.createElement('a');a.href='https://www.buergerdialog.be/buergerrat/';a.target='_blank';a.rel='noopener';a.textContent='2026 council: January–December ↗';const series=document.createElement('a');
series.href=localMapLink('#'+new URLSearchParams({dwp:'1',area:ostKey,time:'past',q:ostAssemblyQuery}));
series.className='ost-assemblies-link';
series.style.cssText='display:inline-block;font-size:12px;line-height:1.55;padding:7px 9px;border:1px solid #9eafa3;border-radius:3px;background:#fff;color:#23342d;text-decoration:none';
series.textContent='See all eight assemblies';
series.onclick=e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 const target=new URL(series.href);
 if(!embed?.directHistory&&!embed?.shareBase&&location.hash!==target.hash)window.history.pushState(null,'',target);
 showOstAssemblies();
 const results=count;results.tabIndex=-1;results.focus({preventScroll:true});
};
nav.append(p,note,a,series)}if(active==='view:extent')return;if(selectedEvent)nav.append(btn('All events at this place',()=>{selectedEvent=null;render();draw()}));const code=active.split(':')[1];if(code==='GBR'){nav.append(btn('UK-wide activity',()=>choose('uk:GBR')),btn('All UK records',()=>showAllCountry('GBR')));for(const n of ['England','Scotland','Wales','Northern Ireland'])nav.append(btn(n,()=>choose('nation:GBR:'+n)))}else if(code)nav.append(btn('All '+(countryName(code))+' events',()=>showAllCountry(code)))}
const countryNav=pick('country-nav');countryNav.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Choose country…';countryNav.append(placeholder);for(const[c,n]of [...new Map(data.filter(discoverable).flatMap(a=>countryCodesFor(a).map(c=>[c,countryName(c)]))).entries()].sort((a,b)=>a[1].localeCompare(b[1]))){const o=document.createElement('option');o.value='country:'+c;o.textContent=n;countryNav.append(o)}countryNav.onchange=()=>{if(countryNav.value)choose(countryNav.value)};
function choose(key,eventId=null,{animateRegion=true}={}){clearCompactReading();if(!key)topicCountryScope=null;else if(!eventId&&key.startsWith('country:'))topicCountryScope=key;cancelSidebarMotion(main);cancelSidebarMotion(detail);sidebarFocus=null;active=key;selectedEvent=eventId;limit=75;search.value='';countryNav.value=key?.startsWith('country:')?key:'';if(!eventId){main.spoke=null;detail.spoke=null}render();draw();pulseSelectedRegion({map_key:key,level:key?.startsWith('country:')||key==='uk:GBR'?'national':key?.startsWith('region:')||key?.startsWith('nation:')||key?.startsWith('county:')?'regional':'',country_code:key==='uk:GBR'?'GBR':null},animateRegion);root.querySelector('.case-panel').scrollTop=0;if(!embed?.directHistory&&window.matchMedia&&window.matchMedia('(max-width:700px)').matches){requestAnimationFrame(()=>pick('map-stage').scrollIntoView({block:'start',behavior:'smooth'}))}}
function sceneSize(scene){const r=scene.svg.getBoundingClientRect();return {w:r.width||900,h:r.height||(scene===main?420:360)}}
function fit(v,scene){const {w,h}=sceneSize(scene),ratio=w/h,cx=v.x+v.w/2,cy=v.y+v.h/2;let vw=v.w,vh=v.h;if(vw/vh<ratio)vw=vh*ratio;else vh=vw/ratio;return {x:cx-vw/2,y:cy-vh/2,w:vw,h:vh}}
function setView(scene,v){cancelSidebarMotion(scene);scene.view=fit(v,scene);scene.svg.setAttribute('viewBox',`${scene.view.x} ${scene.view.y} ${scene.view.w} ${scene.view.h}`);if(active==='view:extent'){syncViewSelection();render()}draw()}
function scale(scene){const z=sceneSize(scene);return Math.min(z.w/scene.view.w,z.h/scene.view.h)}
function atEvent(scene,e){const m=scene.svg.getScreenCTM();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())}
function shiftPageWheel(event){
 if(!event.shiftKey||event.ctrlKey||event.altKey||event.metaKey)return false;
 // Some browsers put a shifted vertical wheel delta on the horizontal axis.
 const amount=event.deltaY||event.deltaX;
 if(!amount)return false;
 event.preventDefault();
 const unit=event.deltaMode===1?16:event.deltaMode===2?window.innerHeight:1;
 window.scrollBy({top:amount*unit,behavior:'instant'});
 return true;
}
function zoomScene(scene,f,anchor=null){const v=scene.view,p=anchor||{x:v.x+v.w/2,y:v.y+v.h/2},maxWidth=scene===main?fit(initialView,main).w:1600,nw=Math.max(.015,Math.min(maxWidth,v.w/f)),factor=nw/v.w;setView(scene,{x:p.x-(p.x-v.x)*factor,y:p.y-(p.y-v.y)*factor,w:nw,h:v.h*factor})}
function visibleMarkers(scene){const v=scene.view;return [...scene.svg.querySelectorAll('circle.city-marker:not(.scope-inactive)')].filter(m=>{const x=+m.getAttribute('cx'),y=+m.getAttribute('cy');return x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h&&getComputedStyle(m).display!=='none'})}
function markerPoint(m){return {x:+m.getAttribute('cx'),y:+m.getAttribute('cy')}}
function candidates(scene,m){const p=markerPoint(m),sc=scale(scene),seen=new Set();return visibleMarkers(scene).filter(n=>{const q=markerPoint(n),key=n.dataset.mapKey;if(seen.has(key)||Math.hypot(q.x-p.x,q.y-p.y)*sc>24)return false;seen.add(key);return true})}
function eventRows(k){const seen=new Set();return data.filter(a=>visible(a)&&matchesArea(a,k)&&!seen.has(a.id)&&seen.add(a.id))}
function ensureDetail(){if(detail.svg)return;const clone=world.cloneNode(true);clone.setAttribute('class','detail-map');clone.removeAttribute('width');clone.removeAttribute('height');clone.querySelectorAll('.dynamic-layer').forEach(x=>x.remove());clone.querySelectorAll('[id]').forEach(x=>{const old=x.id;x.id=old+'-detail'});clone.querySelectorAll('*').forEach(x=>{for(const a of [...x.attributes])if(a.value.includes('url(#'))x.setAttribute(a.name,a.value.replace(/url\(#([^)]*)\)/g,'url(#$1-detail)'))});clone.setAttribute('aria-label','Zoomable area detail map');detailCanvas.append(clone);detail.svg=clone;bindScene(detail)}
function openDetail(scene,m,near){detail.returnState={view:{...main.view},active,selectedEvent,spoke:main.spoke,spokeKeys:main.spokeKeys};ensureDetail();detailPanel.hidden=false;const pts=near.map(markerPoint);let x0=Math.min(...pts.map(p=>p.x)),x1=Math.max(...pts.map(p=>p.x)),y0=Math.min(...pts.map(p=>p.y)),y1=Math.max(...pts.map(p=>p.y));const w=Math.max(.65,(x1-x0)*2.5),h=Math.max(.4,(y1-y0)*2.5);detail.view={x:(x0+x1-w)/2,y:(y0+y1-h)/2,w,h};detail.spoke=near.length===1?m.dataset.mapKey:null;detail.spokeKeys=near.map(n=>n.dataset.mapKey);detail.page=0;pick('detail-title').textContent=near.length===1?placeName(m.dataset.mapKey):'Area detail';active='view:extent';selectedEvent=null;countryNav.value='';setView(detail,detail.view);pick('detail-expand').focus({preventScroll:true})}
function focusPlace(scene,key){const m=scene.svg.querySelector('circle[data-map-key=\"'+CSS.escape(key)+'\"]');if(!m)return;const p=markerPoint(m),v=scene.view,sz=sceneSize(scene),sc=scale(scene),x=(p.x-v.x)*sc,y=(p.y-v.y)*sc;if(x<240||x>sz.w-240||y<80||y>sz.h-80){scene.view={...v,x:p.x-v.w/2,y:p.y-v.h/2};scene.svg.setAttribute('viewBox',`${scene.view.x} ${scene.view.y} ${scene.view.w} ${scene.view.h}`)}}
function crowdedPlaces(scene,m){const p=markerPoint(m),sc=scale(scene),ids=new Set(eventRows(m.dataset.mapKey).map(a=>a.id));const near=[m];for(const n of candidates(scene,m)){if(n===m)continue;const q=markerPoint(n),distance=Math.hypot(q.x-p.x,q.y-p.y),rows=eventRows(n.dataset.mapKey);if(distance*sc>10||distance>1.2||!rows.some(a=>!ids.has(a.id)))continue;near.push(n);rows.forEach(a=>ids.add(a.id))}return near}
// A plain click plays the film here; a click with a key held, or the middle button, opens it on YouTube instead.
const playsFilm=e=>e.type==='click'&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey;
// Readable names for the visitor statistics: the card's title, plus its place and year when the title lacks them.
const crumbPlace=(a,title='')=>{try{return mapBrowsePlace(a,null,title)||a.place||a.country||''}catch(_){return a.place||a.country||''}};
function crumbCaseName(id){
 const a=id&&data.find(r=>r.id===id);if(!a)return '';
 const shown=[...list.querySelectorAll('.sidebar-event-select')].find(b=>b.dataset.eventId===id&&!b.dataset.siteId)?.textContent.trim();
 const title=shown||String(a.title||''),bits=[title],place=crumbPlace(a,title),year=mapBrowseYear(a,null);
 if(place&&!compactTitleIncludes(title,place))bits.push(place);
 if(/\d{4}/.test(year)&&!title.includes(year))bits.push(year);
 return bits.filter(Boolean).join(' · ');
}
function crumbInfo(info){
 if(!info)return info;
 const {rows,...rest}=info;
 try{
  if(rest.caseId)rest.caseName=crumbCaseName(rest.caseId);
  if(rows?.length){const places=[...new Set(rows.map(a=>crumbPlace(a)))].filter(Boolean);if(places.length===1)rest.place=places[0];}
 }catch(_){}
 return rest;
}
const crumb=(e,key,info)=>options.onBreadcrumb?.(e,key,crumbInfo(info)),fallbackTapOrigins=new WeakMap();
// OpenLayers clones the pointerdown event for its delayed singleclick.
// Correlate that clone with the real input without tracking movements.
const mapTapOrigins=new WeakMap();
function watchMapTap(map){
 map.on('pointerdown',({originalEvent})=>{
  if(originalEvent?.isTrusted)mapTapOrigins.set(map,{event:originalEvent,at:performance.now()});
 });
}
function trustedMapTap(map,e){
 if(e.originalEvent?.isTrusted)return e.originalEvent;
 const recent=mapTapOrigins.get(map), clone=e.originalEvent;
 if(!recent||!clone||performance.now()-recent.at>2000)return null;
 const original=recent.event;
 if(clone.pointerId!==original.pointerId||clone.clientX!==original.clientX||clone.clientY!==original.clientY)return null;
 return original;
}
function pickMarker(scene,m,e){const dotRows=eventRows(m.dataset.mapKey);crumb(e,'dot',{count:dotRows.length,rows:dotRows,caseId:dotRows.length===1?dotRows[0].id:null});for(const animation of scene.svg.getAnimations({subtree:true}))if(animation.id==='sidebar-dot-pulse')animation.cancel();if(scene===main)detailPanel.hidden=true;choose(m.dataset.mapKey);const crowded=scene===main?crowdedPlaces(scene,m):[];if(crowded.length>1){openDetail(scene,m,crowded);crumb(e,'cluster');return}const rows=eventRows(m.dataset.mapKey);if(rows.length)crumb(e,rows.length>1?'cluster':'place');scene.spoke=rows.length>1?m.dataset.mapKey:null;scene.spokeKeys=scene.spoke?[m.dataset.mapKey]:null;scene.page=0;if(scene.spoke)focusPlace(scene,m.dataset.mapKey);render();draw();root.querySelector('.case-panel').scrollTop=0}
function bindScene(scene){const svg=scene.svg;for(const event of ['pointerdown','touchstart','wheel'])svg.addEventListener(event,()=>cancelSidebarMotion(scene),{passive:true});let drag=null,suppress=false;
 // Touch gestures share the same view limits and coordinate conversion as wheel zoom.
 let touchLast=null,tapStart=null,lastTap=null,tapTimer=null,touchBlocked=false,twoTap=null;
 const midpoint=ts=>({clientX:(ts[0].clientX+ts[1].clientX)/2,clientY:(ts[0].clientY+ts[1].clientY)/2});
 const gap=ts=>Math.hypot(ts[0].clientX-ts[1].clientX,ts[0].clientY-ts[1].clientY);
 svg.addEventListener('touchstart',e=>{e.preventDefault();if(e.touches.length>=2){twoTap=e.touches.length===2?{time:Date.now(),point:midpoint(e.touches),fingers:Array.from(e.touches,t=>({id:t.identifier,x:t.clientX,y:t.clientY}))}:null;clearTimeout(tapTimer);lastTap=null;tapStart=null;touchBlocked=true;touchLast={point:midpoint(e.touches),gap:gap(e.touches)}}else{const t=e.touches[0];tapStart={x:t.clientX,y:t.clientY,time:Date.now(),target:e.target};touchLast={point:{clientX:t.clientX,clientY:t.clientY},gap:0};touchBlocked=false}},{passive:false});
 svg.addEventListener('touchmove',e=>{e.preventDefault();if(twoTap&&Array.from(e.touches).some((t,i)=>{const f=twoTap.fingers.find(f=>f.id===t.identifier)||twoTap.fingers[i];return !f||Math.hypot(t.clientX-f.x,t.clientY-f.y)>8}))twoTap=null;if(!touchLast)return;const point=e.touches.length>=2?midpoint(e.touches):{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY};if(e.touches.length>=2){const nextGap=gap(e.touches);if(touchLast.gap>0)zoomScene(scene,nextGap/touchLast.gap,atEvent(scene,touchLast.point));touchLast.gap=nextGap;touchBlocked=true}else if(tapStart&&Math.hypot(point.clientX-tapStart.x,point.clientY-tapStart.y)>5)touchBlocked=true;if(touchBlocked){const sc=scale(scene);setView(scene,{...scene.view,x:scene.view.x-(point.clientX-touchLast.point.clientX)/sc,y:scene.view.y-(point.clientY-touchLast.point.clientY)/sc})}touchLast.point=point},{passive:false});
 svg.addEventListener('touchend',e=>{e.preventDefault();if(e.touches.length){const t=e.touches[0];touchLast={point:{clientX:t.clientX,clientY:t.clientY},gap:0};touchBlocked=true;return}if(twoTap&&Date.now()-twoTap.time<350){zoomScene(scene,.5,atEvent(scene,twoTap.point));twoTap=null;touchLast=null;tapStart=null;return}twoTap=null;if(!touchBlocked&&tapStart&&Date.now()-tapStart.time<400){const tap=tapStart;if(lastTap&&Date.now()-lastTap.time<320&&Math.hypot(tap.x-lastTap.x,tap.y-lastTap.y)<28){clearTimeout(tapTimer);lastTap=null;zoomScene(scene,2,atEvent(scene,{clientX:tap.x,clientY:tap.y}))}else{lastTap={...tap,time:Date.now()};tapTimer=setTimeout(()=>{lastTap=null;suppress=false;const click=new MouseEvent('click',{bubbles:true,clientX:tap.x,clientY:tap.y});fallbackTapOrigins.set(click,e);tap.target.dispatchEvent(click)},320)}}touchLast=null;tapStart=null},{passive:false});
 svg.addEventListener('touchcancel',()=>{twoTap=null;touchLast=null;tapStart=null;lastTap=null;touchBlocked=true;clearTimeout(tapTimer)});

 svg.addEventListener('wheel',e=>{
  if(scene===main&&shiftPageWheel(e))return;
  e.preventDefault();zoomScene(scene,Math.exp(-e.deltaY*(e.deltaMode===1?16:1)*.0017),atEvent(scene,e));
 },{passive:false});
 svg.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||drag?.moved)return;const code=e.target.closest('[data-hover-country]')?.dataset.hoverCountry||null;if(scene.hoverCountry!==code){scene.hoverCountry=code;scheduleDraw()}});svg.addEventListener('pointerleave',()=>{if(scene.hoverCountry){scene.hoverCountry=null;scheduleDraw()}});
 svg.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,v:{...scene.view},moved:false};suppress=false});
 svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<4&&!drag.moved)return;drag.moved=true;svg.setPointerCapture(e.pointerId);const sc=scale(scene);setView(scene,{...drag.v,x:drag.v.x-dx/sc,y:drag.v.y-dy/sc});e.preventDefault()});
 function end(e){if(!drag)return;suppress=drag.moved;if(drag.moved)scene.hoverCountry=null;drag=null;if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId)}svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
 svg.addEventListener('click',e=>{if(suppress){suppress=false;e.preventDefault();return}const origin=fallbackTapOrigins.get(e)||e,eventLabel=e.target.closest('[data-event-id]');if(eventLabel){crumb(origin,'event');choose(eventLabel.dataset.placeKey,eventLabel.dataset.eventId);scene.spoke=eventLabel.dataset.placeKey;focusPlace(scene,scene.spoke);draw();return}const page=e.target.closest('[data-spoke-page]');if(page){scene.page+=+page.dataset.spokePage;draw();return}const control=e.target.closest('[data-map-key]');if(control?.matches('circle.city-marker')){pickMarker(scene,control,origin);return}if(control?.dataset.mapKey==='uk:GBR'){crumb(origin,'place');choose('uk:GBR',null,{animateRegion:false});return}const p=atEvent(scene,e),sc=scale(scene);let nearest=null,distance=12;for(const m of visibleMarkers(scene)){const q=markerPoint(m),dd=Math.hypot(p.x-q.x,p.y-q.y)*sc;if(dd<distance){nearest=m;distance=dd}}if(nearest){pickMarker(scene,nearest,origin);return}if(control){if(eventRows(control.dataset.mapKey).length)crumb(origin,'place');choose(control.dataset.mapKey);return}scene.spoke=null;draw()});
 svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest('[data-map-key],[data-event-id],[data-spoke-page]');if(!el)return;e.preventDefault();if(el.dataset.eventId){crumb(e,'event');choose(el.dataset.placeKey,el.dataset.eventId);scene.spoke=el.dataset.placeKey;focusPlace(scene,scene.spoke);draw()}else if(el.dataset.spokePage){scene.page+=+el.dataset.spokePage;draw()}else if(el.matches('circle.city-marker'))pickMarker(scene,el,e);else{if(eventRows(el.dataset.mapKey).length)crumb(e,'place');choose(el.dataset.mapKey,null,{animateRegion:!el.matches('.uk-callout')})}});
}
function expandDetail(){if(detailPanel.hidden)return;history.push(detail.returnState||{view:{...main.view},active,selectedEvent,spoke:main.spoke,spokeKeys:main.spokeKeys});const v={...detail.view},spoke=detail.spoke;detailPanel.hidden=true;main.spoke=spoke;main.spokeKeys=detail.spokeKeys;setView(main,v);backButton.hidden=false;render()}
pick('detail-expand').onclick=expandDetail;pick('detail-close').onclick=()=>{detailPanel.hidden=true;if(active==='view:extent'){syncViewSelection();render()}draw()};scopedListen(root,'keydown',e=>{if(e.key==='Escape'&&!detailPanel.hidden){detailPanel.hidden=true;pick('zoom-in').focus();if(active==='view:extent'){syncViewSelection();render()}draw()}});pick('detail-in').onclick=()=>zoomScene(detail,1.7);pick('detail-out').onclick=()=>zoomScene(detail,1/1.7);
backButton.onclick=()=>{if(programmeFocus){endProgramme();return}const old=history.pop();if(!old)return;active=old.active;selectedEvent=old.selectedEvent;main.spoke=old.spoke;main.spokeKeys=old.spokeKeys;detailPanel.hidden=true;setView(main,old.view);backButton.hidden=!history.length;render()};
// Index towns once so a close-up only visits nearby cells.
const grid=new Map();for(const c of context.cities){const k=Math.floor(c[1]/20)+','+Math.floor(c[2]/20);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(c)}
function towns(v,pop=0){const a=[];for(let x=Math.floor(v.x/20);x<=Math.floor((v.x+v.w)/20);x++)for(let y=Math.floor(v.y/20);y<=Math.floor((v.y+v.h)/20);y++)for(const c of grid.get(x+','+y)||[]){if(c[3]<pop)break;if(c[1]>=v.x&&c[1]<=v.x+v.w&&c[2]>=v.y&&c[2]<=v.y+v.h)a.push(c)}return a.sort((a,b)=>b[3]-a[3])}
function shortLabel(a){if(a.map_label)return a.map_label+(a.year?' · '+a.year:'');let n=standingBodies[a.id]?.short||a.name||'Event';const place=(a.place||'').split(',')[0];if(place&&n.toLowerCase().startsWith(place.toLowerCase())&&!/^[^\s:,—–-]/.test(n.slice(place.length)))n=n.slice(place.length).replace(/^[\s:—–-]+/,'');n=n.replace(/^(Citizens[’']?\s+)?(Climate Assembly|Assembly on Climate Change)$/i,'Climate').replace(/^(Citizens[’']?\s+(Assembly|Jury|Panel)\s+(on|for)\s+)/i,'');if(!n)n=a.name;return (recentStanding(a)?'● ':'')+n+(a.year&&!n.includes(String(a.year))?' · '+a.year:'')}
function boxText(layer,label,x,y,width,sc,attrs={}){const g=svgEl('g',{transform:`translate(${x} ${y}) scale(${1/sc})`,...attrs});const words=label.split(/\s+/),lines=[''];for(const word of words){let i=lines.length-1;if((lines[i]+' '+word).length>Math.floor(width/6.5)&&lines[i])lines.push(word);else lines[i]+=(lines[i]?' ':'')+word}if(lines.length>2){lines[1]=lines.slice(1).join(' ');if(lines[1].length>Math.floor(width/6.5))lines[1]=lines[1].slice(0,Math.floor(width/6.5)-1)+'…';lines.length=2}const h=lines.length*15+12;g.append(svgEl('rect',{width,height:h,rx:3,class:'event-label-box'}));lines.forEach((line,i)=>{const t=svgEl('text',{x:7,y:18+i*15,class:'event-label-text'});t.textContent=line;g.append(t)});const title=svgEl('title');title.textContent=label;g.append(title);layer.append(g);return h}
function intersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function annotate(scene,layer,sc){const v=scene.view,z=1400/v.w,sz=sceneSize(scene),occupied=[];let added=0;
 function label(text,x,y,font=12,extra='geo-label'){const px=(x-v.x)*sc,py=(y-v.y)*sc,b={x:px+7,y:py-font,w:Math.min(220,text.length*font*.56),h:font+7};if(b.x<0||b.y<0||b.x+b.w>sz.w||b.y+b.h>sz.h||occupied.some(a=>intersects(a,b)))return false;occupied.push(b);const t=svgEl('text',{x:x+7/sc,y:y-3/sc,'font-size':font/sc,class:extra});t.textContent=text;layer.append(t);return true}
 if(z>=3&&z<80){for(const [n,x,y]of context.nationAnchors){if(label(n,x,y,13,'nation-label')){const t=layer.lastElementChild;t.setAttribute('data-map-key','nation:GBR:'+n);t.setAttribute('role','button');t.setAttribute('tabindex','0')}}}
 if(z>=3){for(const r of context.regions){if(r[3]<v.x||r[1]>v.x+v.w||r[4]<v.y||r[2]>v.y+v.h)continue;if(!(context.greenCountries.includes(r[8])&&context.regionalCountries.includes(r[8]))){if(scene.hoverCountry!==r[8])continue}layer.append(svgEl('path',{d:r[7],class:'reference-boundary','data-reference-country':r[8]}));if(z<45&&added<12&&(r[3]-r[1])*sc>100&&(r[4]-r[2])*sc>50&&label(r[0],r[5],r[6],11,'region-label'))added++}}
 const pop=z<2?15000000:z<4?1000000:z<10?250000:z<25?50000:z<60?10000:0;let shown=0;for(const c of towns(v,pop)){if(c[3]<pop)continue;if(label(c[0],c[1],c[2])){layer.append(svgEl('circle',{cx:c[1],cy:c[2],r:1.3/sc,class:'reference-town'}));if(++shown>=65)break}}
 if(z>=70){let n=0;for(const m of visibleMarkers(scene)){if(m.dataset.mapKey===scene.spoke)continue;const rows=eventRows(m.dataset.mapKey),p=markerPoint(m);if(rows.length===1&&label(shortLabel(rows[0]),p.x,p.y+18/sc,11,'near-event-label')){const t=layer.lastElementChild;if(recentStanding(rows[0]))t.classList.add('standing-near-label');t.setAttribute('data-event-id',rows[0].id);t.setAttribute('data-place-key',m.dataset.mapKey);t.setAttribute('tabindex','0');t.setAttribute('role','button');if(++n>=12)break}}}
}
function drawSpokes(scene,layer,sc){if(!scene.spoke)return;const m=scene.svg.querySelector('circle[data-map-key="'+CSS.escape(scene.spoke)+'"]');if(!m)return;const p=markerPoint(m),v=scene.view,sz=sceneSize(scene),cx=(p.x-v.x)*sc,cy=(p.y-v.y)*sc;if(cx<0||cy<0||cx>sz.w||cy>sz.h)return;const seen=new Set(),rows=(scene.spokeKeys||[scene.spoke]).flatMap(key=>eventRows(key).map(record=>({record,key}))).filter(item=>!seen.has(item.record.id)&&seen.add(item.record.id)),per=Math.max(2,Math.min(sz.w<450?4:8,Math.floor((sz.h-70)/55)*2)),pages=Math.ceil(rows.length/per);scene.page=Math.max(0,Math.min(scene.page,pages-1));const batch=rows.slice(scene.page*per,(scene.page+1)*per),width=Math.min(205,(sz.w-60)/2);batch.forEach((item,i)=>{const a=item.record,key=item.key,origin=scene.svg.querySelector('circle[data-map-key=\"'+CSS.escape(key)+'\"]'),point=origin?markerPoint(origin):p;const right=i%2===1,slot=Math.floor(i/2),colCount=Math.ceil(batch.length/2),ly=Math.max(pages>1?45:15,Math.min(sz.h-colCount*55-15,cy-colCount*27))+slot*55,leftX=Math.max(7,Math.min(sz.w-2*width-27,cx-42-width)),lx=right?Math.min(sz.w-width-7,Math.max(leftX+width+20,cx+42)):leftX,endX=right?lx:lx+width;layer.append(svgEl('line',{x1:point.x,y1:point.y,x2:v.x+endX/sc,y2:v.y+(ly+17)/sc,class:'event-spoke'}));boxText(layer,shortLabel(a),v.x+lx/sc,v.y+ly/sc,width,sc,{'data-event-id':a.id,'data-place-key':key,'role':'button','tabindex':'0','aria-label':a.name+(standingBodies[a.id]?' — '+standingBodies[a.id].label:''),class:recentStanding(a)?'standing-label':''})});if(pages>1){boxText(layer,'‹ Previous',v.x+8/sc,v.y+8/sc,95,sc,{'data-spoke-page':'-1',role:'button',tabindex:'0'});boxText(layer,`${scene.page+1}/${pages} · Next ›`,v.x+(sz.w-110)/sc,v.y+8/sc,100,sc,{'data-spoke-page':'1',role:'button',tabindex:'0'})}}
function drawScene(scene){if(!scene.svg||(scene===detail&&detailPanel.hidden))return;const svg=scene.svg,sc=scale(scene);svg.querySelectorAll('.dynamic-layer').forEach(x=>x.remove());let markerLayer=svg.querySelector('.event-marker-layer');if(!markerLayer){markerLayer=svgEl('g',{class:'event-marker-layer'});for(const marker of svg.querySelectorAll('circle.city-marker'))markerLayer.append(marker)}svg.append(markerLayer);svg.querySelectorAll('pattern').forEach(p=>p.setAttribute('patternTransform',`scale(${1/sc})`));const layer=svgEl('g',{class:'dynamic-layer'});svg.append(layer);svg.classList.toggle('only-national',level.value==='national');svg.classList.toggle('only-local',level.value==='local');annotate(scene,layer,sc);
 const markerRadius=4.5;
 const darkRimWidth=1;
 for(const m of svg.querySelectorAll('circle.city-marker')){const sel=m.dataset.mapKey===(sidebarFocus?.key||active),radius=sel?markerRadius+1.5:markerRadius;m.setAttribute('r',radius/sc);m.style.r=(radius/sc)+'px';m.classList.toggle('selected',sel);if(sel&&!m.classList.contains('scope-inactive'))layer.append(svgEl('circle',{cx:m.getAttribute('cx'),cy:m.getAttribute('cy'),r:(markerRadius+4)/sc,class:'marker-halo'}))}
 // Fixed one-pixel white rims separate dark markers at every zoom level.
 const rims=svgEl('g',{'class':'marker-outline-layer','pointer-events':'none','aria-hidden':'true'});
 for(const m of visibleMarkers(scene)){
  const fill=(m.getAttribute('fill')||'').toLowerCase(),light=['#fffefb','#ffffff','#fff','white'].includes(fill);
  m.style.stroke=light?'#344f43':'#ffffff';m.style.strokeWidth=(light?.85:darkRimWidth)+'px';
  rims.append(svgEl('circle',{cx:m.getAttribute('cx'),cy:m.getAttribute('cy'),r:m.getAttribute('r'),fill:'none',stroke:light?'#344f43':'#ffffff','stroke-width':light?.85:darkRimWidth,'vector-effect':'non-scaling-stroke'}));
 }
 layer.insertBefore(rims,layer.firstChild);
 for(const p of svg.querySelectorAll('path[data-map-key]'))p.classList.toggle('selected',p.dataset.mapKey===(sidebarFocus?.key||active));
 const [ux,uy]=svgPointFromLonLat(UK_CHIP_LONLAT),v=scene.view;if(1400/v.w>=5&&ux>=v.x&&ux<=v.x+v.w&&uy>=v.y&&uy<=v.y+v.h){const g=svgEl('g',{transform:`translate(${ux} ${uy}) scale(${1/sc})`,'data-map-key':'uk:GBR',role:'button',tabindex:'0','aria-label':'UK-wide activity',class:'uk-callout'});g.append(svgEl('rect',{x:-22,y:-22,width:44,height:44,class:'scope-chip-hit'}));g.append(svgEl('rect',{x:-13,y:-9,width:26,height:18,rx:4,class:'scope-chip-face'}));const t=svgEl('text',{'text-anchor':'middle',y:4});t.textContent='UK';g.append(t);layer.append(g)}if(active===ostKey&&1400/v.w>=12&&723>=v.x&&723<=v.x+v.w&&279>=v.y&&279<=v.y+v.h)boxText(layer,'● Ostbelgien · Standing citizens’ dialogue',723+10/sc,279-28/sc,205,sc,{'data-map-key':ostKey,role:'button',tabindex:'0',class:'standing-label'});drawSpokes(scene,layer,sc)
}
function draw(){root.querySelectorAll('.regional-selection-feedback').forEach(p=>{if((p.dataset.feedbackOwner||p.dataset.mapKey)!==(sidebarFocus?.key||active))p.classList.remove('regional-selection-feedback','regional-selection-pulse')});if(!sidebarFocus)pick('sidebar-location-note')?.remove();drawScene(main);if(!detailPanel.hidden)drawScene(detail);syncWorldReturn()}
function scheduleDraw(){if(drawQueued)return;drawQueued=true;requestAnimationFrame(()=>{drawQueued=false;draw()})}
for(const type of ['click','auxclick'])list.addEventListener(type,e=>{
 if(e.defaultPrevented||e.button!==(type==='auxclick'?1:0))return;
 const source=e.target.closest?.('a[data-map-source],a.event-source-link,a.event-inline-link,.more-sources a,.event-development a,a.case-video-link');
 const film=e.target.closest?.('a[data-film],a[data-watch]');
 if(film&&playsFilm(e)){crumb(e,'film',{caseId:film.closest('.case')?.querySelector('.sidebar-event-select')?.dataset.eventId});return;}
 if(spotlightPage(e))return;
 if(source&&/^https?:$/.test(source.protocol))crumb(e,'source',{caseId:source.closest('.case')?.querySelector('.sidebar-event-select')?.dataset.eventId});
});
// A story page opened from a card or a country panel. (Film pages, watch-*.html, count as films.)
function spotlightPage(e){
 const link=e.target.closest?.('a[href*="/map/spotlights/"]');
 return link&&!link.matches('[data-film],[data-watch]')&&new URL(link.href).pathname.match(/\/map\/spotlights\/(?!watch-)([\w-]+)\.html$/)?.[1]||'';
}
for(const type of ['click','auxclick'])root.addEventListener(type,e=>{
 if(e.button!==(type==='auxclick'?1:0))return;
 const page=spotlightPage(e);
 if(page)crumb(e,'spotlight',{page,caseId:e.target.closest('.case')?.querySelector('.sidebar-event-select')?.dataset.eventId});
});
let clearSidebarFilterFollow=()=>{};
function resetSidebarForFilter(){
 clearSidebarFilterFollow();
 const panel=list.closest('.case-panel');
 if(panel)panel.scrollTo({top:0,behavior:'instant'});
}
 relatedButton.addEventListener('change',e=>{
 if(!relatedAvailable())return;
 showRelated=relatedButton.checked;relatedOnly=false;
 if(!showRelated&&!comparisonKinds.size)comparisonOnly=false;
 if(showRelated&&powerEnabled)setPowerFilters();
 const removedSelection=!showRelated&&data.some(a=>relatedRecord(a)&&(a.id===selectedEvent||a.id===sidebarFocus?.id||a.map_key===active));
 if(removedSelection){
  active='view:extent';selectedEvent=null;sidebarFocus=null;countryNav.value='';pick('sidebar-location-note')?.remove();
 }
 limit=75;if(!refreshRelatedViewport(removedSelection))render();draw();
 resetSidebarForFilter();
 crumb(e,'filter');
});
function refreshComparison(e,{clearSelection=false}={}){
 const removed=data.find(a=>comparisonRecord(a)&&!comparisonKinds.has(a.comparison_selection)&&(a.id===selectedEvent||a.map_key===active));
 if(removed||clearSelection){topicCountryScope=null;active=null;selectedEvent=null;sidebarFocus=null;viewPlaceKeys=null;countryNav.value='';pick('sidebar-location-note')?.remove();}
 clearMapChooser();limit=75;render();draw();resetSidebarForFilter();crumb(e,'filter');
}
for(const box of comparisonBoxes)box.addEventListener('change',e=>{
 if(box.checked&&powerEnabled)setPowerFilters();
 if(box.checked)comparisonKinds.add(box.value);else comparisonKinds.delete(box.value);
 if(!comparisonKinds.size&&!showRelated)comparisonOnly=false;
 if(relatedOnly&&box.checked)relatedOnly=false;
 refreshComparison(e);
});
comparisonOnlyBox.addEventListener('change',e=>{
 comparisonOnly=comparisonOnlyBox.checked;
 if(comparisonOnly){
  if(powerEnabled)setPowerFilters();
  if(!comparisonKinds.size&&!showRelated)comparisonKinds=new Set(comparisonBoxes.map(box=>box.value));
  relatedOnly=false;
 }
 refreshComparison(e,{clearSelection:comparisonOnly&&!!selectedEvent&&!data.some(a=>a.id===selectedEvent&&(comparisonVisible(a)||relatedVisible()&&relatedRecord(a)))});
});
comparisonSwitch.addEventListener('click',e=>{
 const removedClimate=showRelated&&data.some(a=>relatedRecord(a)&&(a.id===selectedEvent||a.id===sidebarFocus?.id||a.map_key===active));
 showRelated=false;relatedOnly=false;comparisonKinds.clear();comparisonOnly=false;comparisonMenu.open=false;
 refreshComparison(e,{clearSelection:removedClimate});comparisonMenu.querySelector('summary').focus({preventScroll:true});
});
pick('comparison-done').onclick=()=>{comparisonMenu.open=false;comparisonMenu.querySelector('summary').focus()};
bindScene(main);pick('zoom-in').onclick=()=>zoomScene(main,1.6);pick('zoom-out').onclick=()=>zoomScene(main,1/1.6);
function refreshAfterSubjectFilter(e){
 const keepCountry=topicCountryScope;
 clearProgramme();clearMapChooser();clearWorldSearch();
 if(keepCountry){showAllCountry(keepCountry.slice(8));}
 else{
  active=null;selectedEvent=null;sidebarFocus=null;search.value='';countryNav.value='';viewPlaceKeys=null;limit=75;
  main.spoke=null;main.spokeKeys=null;detail.spoke=null;detail.spokeKeys=null;detail.returnState=null;detailPanel.hidden=true;
  pick('sidebar-location-note')?.remove();
  fitWorldForFilter();render();draw();
 }
 resetSidebarForFilter();crumb(e,'filter');
}
topic.addEventListener('change',refreshAfterSubjectFilter);
const powerButton=powerMenu.querySelector('summary');
const tipTriggers=[powerToggle,powerButton,comparisonMenu.querySelector('summary')];
for(const trigger of tipTriggers){
 const allowTip=()=>trigger.removeAttribute('data-tip-dismissed');
 trigger.addEventListener('pointerleave',allowTip);
 trigger.addEventListener('blur',allowTip);
}
for(const menu of [powerMenu,comparisonMenu]){
 menu.addEventListener('toggle',()=>{if(!menu.open)menu.querySelector('summary').setAttribute('data-tip-dismissed','');});
}
scopedListen(root,'keydown',e=>{
 if(e.key!=='Escape')return;
 for(const trigger of tipTriggers){
  if(trigger.matches(':hover,:focus-visible'))trigger.setAttribute('data-tip-dismissed','');
 }
});

function applyPower(power,result,e,enabled,keepOpen=false){
 if(enabled)clearOtherChoice();
 setPowerFilters(power,result,enabled);if(!keepOpen)powerMenu.open=false;refreshAfterSubjectFilter(e);
}
powerForm.addEventListener('submit',e=>e.preventDefault());
pick('power-all').addEventListener('click',e=>{applyPower('','',e,true,true);powerSelect.focus({preventScroll:true});});
powerToggle.addEventListener('click',e=>powerEnabled?clearPowerKeepingCamera(e):applyPower(...impactKept,e,true));
for(const menu of [powerSelect,resultSelect])menu.addEventListener('change',e=>applyPower(powerSelect.value,resultSelect.value,e,true,true));
function clearPowerKeepingCamera(e){
 const view=realMap?.getView(),center=view?.getCenter()?.slice(),resolution=view?.getResolution();
 view?.cancelAnimations();
 setPowerFilters();powerMenu.open=false;
 clearProgramme();clearMapChooser();clearWorldSearch();
 topicCountryScope=null;active=null;selectedEvent=null;sidebarFocus=null;viewPlaceKeys=null;limit=75;
 countryNav.value='';main.spoke=null;main.spokeKeys=null;detail.spoke=null;detail.spokeKeys=null;detail.returnState=null;detailPanel.hidden=true;
 pick('sidebar-location-note')?.remove();
 if(view&&center&&Number.isFinite(resolution)){view.cancelAnimations();view.setCenter(center);view.setResolution(resolution);}
 render();draw();
 resetSidebarForFilter();
 powerToggle.focus({preventScroll:true});crumb(e,'filter');
}
powerSwitch.addEventListener('click',clearPowerKeepingCamera);
powerMenu.addEventListener('toggle',()=>{if(powerMenu.open){[powerSelect.value,resultSelect.value]=impactKept;syncImpactStatus();}});
const toolbarMenus=[powerMenu,comparisonMenu];
for(const menu of toolbarMenus){
 menu.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!menu.open)return;
  e.preventDefault();menu.open=false;menu.querySelector('summary').focus({preventScroll:true});
 });
}
function closeToolbarMenusOutside(e){
 for(const menu of toolbarMenus)if(menu.open&&!menu.contains(e.target))menu.open=false;
}
// Capture before the map widget can handle or stop the pointer event.
scopedListen(root.ownerDocument,'pointerdown',closeToolbarMenusOutside,true);
scopedListen(root.ownerDocument,'click',closeToolbarMenusOutside,true);
/* r103: a search typed from the default When view looks across All; clearing it restores the default. A When the reader chose is left alone. */ var searchWidenedWhen=false;search.addEventListener('input',()=>{const q=search.value.trim();if(q&&defaultWhen!=='all'&&eventTime.value===defaultWhen&&!programmeFocus){eventTime.value='all';searchWidenedWhen=true;}else if(!q&&searchWidenedWhen){if(eventTime.value==='all')eventTime.value=defaultWhen;searchWidenedWhen=false;}});eventTime.addEventListener('change',()=>{searchWidenedWhen=false;}); search.addEventListener('input',()=>{topicCountryScope=null;clearProgramme();pick('sidebar-location-note')?.remove();sidebarFocus=null;active=null;selectedEvent=null;main.spoke=null;detail.spoke=null;limit=75;render();draw();resetSidebarForFilter()});level.addEventListener('change',e=>{clearProgramme();sidebarFocus=null;limit=75;selectedEvent=null;render();draw();resetSidebarForFilter();crumb(e,'filter')});pick('reset').onclick=()=>{topicCountryScope=null;clearProgramme();showRelated=false;relatedOnly=false;comparisonKinds.clear();comparisonOnly=false;comparisonMenu.open=false;sidebarFocus=null;active=null;selectedEvent=null;limit=75;search.value='';level.value='all';topic.value='';impactKept=['',''];setPowerFilters();powerMenu.open=false;eventTime.value=defaultWhen;countryNav.value='';history=[];backButton.hidden=true;detailPanel.hidden=true;main.spoke=null;setView(main,initialView);render();draw();root.querySelector('.case-panel').scrollTop=0};
eventTime.addEventListener('change',e=>{if(realReady)return;if(programmeFocus)clearProgramme();sidebarFocus=null;selectedEvent=null;active=null;countryNav.value='';limit=75;render();draw();resetSidebarForFilter();crumb(e,'filter')});
observe(ResizeObserver,()=>{main.view=fit(main.view,main);world.setAttribute('viewBox',`${main.view.x} ${main.view.y} ${main.view.w} ${main.view.h}`);if(detail.svg&&!detailPanel.hidden){detail.view=fit(detail.view,detail);detail.svg.setAttribute('viewBox',`${detail.view.x} ${detail.view.y} ${detail.view.w} ${detail.view.h}`)}scheduleDraw()},stage);
// One OpenLayers view and one projection at every zoom.
let realMap=null,realReady=false;
cleanup.push(()=>realMap?.dispose());
const geography={type:'FeatureCollection',features:[...options.snapshot.features.flat().filter(f=>f.properties?.key!=="city:FRA:Centre-Val de Loire, France"),...released("value65")]},projection=[3.72270786412835, 700.052656189262, -3.5931235191001876, 459.7572786487495];
const fullMapGeometry=options.snapshot.features.length===2;
delete options.snapshot;
const ll=(x,y)=>[(x-projection[1])/projection[0],(y-projection[3])/projection[2]];
const svgPointFromLonLat=([lon,lat])=>[lon*projection[0]+projection[1],lat*projection[2]+projection[3]];
const originalDraw=draw,originalSelect=selectSidebarEvent,originalChoose=choose,originalRender=render,originalAnimate=animateSidebarView;
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let clearMapChooser=()=>{},clearMainSpokes=()=>{},refreshPlaces=()=>{};
let eventLayer,selectedLayer,eventFeatures,allowedKeys=new Set(),selectableKeys=new Set(),selectionKey='',selectionPoint='',selectionCountryKeys=new Set(),pulseStart=-Infinity,pointPulseId=null,pulseEndTimer,redrawPulseDetail=()=>{};
// One membership index for dots, lists, labels and selection.
const pointFeatures=new Map(),recordPointKeys=new Map();
// Regional remit is independent of a record's venue/lookup point. These links
// use reviewed record evidence and an existing exact polygon, never a name guess.
const regionBoundaryFeatures=new Map();
const reviewedRegionRemits=Object.freeze(released("value66"));
function recordRegionBoundary(a){
 if(!a||a.level!=='regional')return null;
 const key=a.scope_boundary_key||reviewedRegionRemits[a.id]||a.map_key;
 return regionBoundaryFeatures.has(key)?key:null;
}

function appendBoundaryCredit(card,row){
 function disclose(credit){
  const details=document.createElement('details'),label=document.createElement('summary');
  details.className='more-sources map-event-credits';label.textContent='Credits';
  details.append(label,credit);card.append(details);
 }
 const boundary=recordRegionBoundary(row);
 if(boundary==='region:AUS:Australian Capital Territory'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href='https://geo.abs.gov.au/arcgis/rest/services/ASGS2026/STE/MapServer/1';
  source.target='_blank';source.rel='noopener noreferrer';source.textContent='Australian Bureau of Statistics · ASGS Edition 4';
  credit.append('Boundary data: ',source,'. Generalized 2026 territory outline.');disclose(credit);return;
 }
 if(boundary==='region:ESP:Gipuzkoa'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href='https://www.geo.euskadi.eus/limites-administrativos-del-pais-vasco/webgeo00-dataset/es/';
  source.target='_blank';source.rel='noopener noreferrer';source.textContent='Eusko Jaurlaritza / Gobierno Vasco. geoEuskadi';
  credit.append('Boundary data: ',source,'. 2025 historical-territory layer, simplified for display.');disclose(credit);return;
 }
 if(['region:ESP:Besaya','region:ESP:Debagoiena','region:ESP:Catalonia','region:ESP:Mallorca','region:ESP:Valencian Community'].includes(boundary)){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  const mallorca=boundary==='region:ESP:Mallorca',catalonia=['region:ESP:Catalonia','region:ESP:Valencian Community'].includes(boundary)||mallorca;
  source.href=catalonia?'https://www.geoboundaries.org/api/current/gbOpen/ESP/ADM1/':'https://centrodedescargas.cnig.es/CentroDescargas/limites-municipales-provinciales-autonomicos';
  source.target='_blank';source.rel='noopener noreferrer';
  source.textContent=catalonia?'Instituto Geográfico Nacional de España via geoBoundaries · CC BY 4.0':'© Instituto Geográfico Nacional de España (BDLJE) · CC BY 4.0';
  credit.append('Boundary data: ',source,mallorca?'. Generalized 2017 outline of Mallorca itself; nearby islands and islets are not included.':catalonia?'. Generalized 2017 regional outline.':'. Municipal outlines from the 2025 layer, combined and simplified for display; not historical reconstructions.');disclose(credit);return;
 }
 if(boundary==='region:AUT:Montafon'||boundary==='region:AUT:Mühlviertler Alm'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href='https://data.statistik.gv.at/web/meta.jsp?dataset=OGDEXT_GEM_1';source.target='_blank';source.rel='noopener noreferrer';
  source.textContent='Statistik Austria · CC BY 4.0';
  const year=boundary==='region:AUT:Montafon'?'2011':'2015';
  credit.append('Boundary data: ',source,'. Municipal outlines from '+year+', combined and simplified for display.');disclose(credit);return;
 }
 if(boundary==='region:CAN:Greater Toronto and Hamilton Area'||boundary==='region:CAN:Halton Region'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href='https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Cartographic_boundary_files/MapServer/4';source.target='_blank';source.rel='noopener noreferrer';
  source.textContent='Statistics Canada, 2021 Census Cartographic Boundary Files';
  credit.append('Boundary data: ',source,'. Open Government Licence – Canada. Combined and simplified for display; not a reconstruction of the exact boundary at the time.');disclose(credit);return;
 }
 if(boundary==='region:DNK:Capital and Southern Denmark'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href='https://www.geoboundaries.org/api/current/gbOpen/DNK/ADM1/';source.target='_blank';source.rel='noopener noreferrer';
  source.textContent='geoBoundaries and Web Vectors Map · CC BY 4.0';
  credit.append('Boundary data: ',source,'. Two generalized 2021 regions, combined and simplified. Small boundary transfers in 2022 are not shown.');disclose(credit);return;
 }
 if(boundary==='region:GBR:West Midlands'||boundary==='region:GBR:South Yorkshire'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href='https://www.data.gov.uk/dataset/5a80addb-715b-4163-a850-4ffd45f1993f/combined-authorities-may-2025-boundaries-en-bgc';
  source.target='_blank';source.rel='noopener noreferrer';source.textContent='Office for National Statistics licensed under the Open Government Licence v.3.0';
  credit.append('Source: ',source,released("value67"));disclose(credit);return;
 }
 if(boundary==='region:GBR:Devon'||boundary==='region:GBR:North of Tyne'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href=boundary==='region:GBR:Devon'?'https://www.data.gov.uk/dataset/572b179f-6e05-4037-add6-851b314ecb64/counties-and-unitary-authorities-december-2021-boundaries-uk-bgc':'https://www.data.gov.uk/dataset/5ca638fa-79d9-4d1f-a9ce-12ac929c8753/local-authority-districts-december-2021-boundaries-uk-bgc';
  source.target='_blank';source.rel='noopener noreferrer';source.textContent='Office for National Statistics licensed under the Open Government Licence v.3.0';
  credit.append('Source: ',source,'. Contains OS data © Crown copyright and database right 2021. Boundaries combined and simplified for display.');disclose(credit);return;
 }
 if(boundary==='region:BEL:Brussels-Capital'){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href='https://opendata.brussels.be/explore/dataset/limites-administratives-des-communes-en-region-de-bruxelles-capitale/';source.target='_blank';source.rel='noopener noreferrer';
  source.textContent='Brussels-Capital Region / UrbIS · CC0 1.0';
  credit.append('Boundary data: ',source,'. Municipal boundaries combined and simplified for display.');disclose(credit);return;
 }
 if(boundary==='region:FRA:Centre-Val de Loire'||boundary==='region:FRA:Lot-et-Garonne'||regionGeometryPatch.some(f=>f.properties.key===boundary&&f.properties.key.startsWith('region:FRA:'))){
  const credit=document.createElement('p'),source=document.createElement('a');credit.className='location-note map-boundary-credit';
  source.href="https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_ADMIN-EXPRESS";source.target='_blank';source.rel='noopener noreferrer';source.textContent='IGN ADMIN EXPRESS COG 2026 · Etalab Open Licence 2.0';
  credit.append('Boundary data: ',source,'. Simplified for display.');disclose(credit);return;
 }
 if(boundary!=='region:GBR:Greater Manchester')return;
 const credit=document.createElement('p'),licence=document.createElement('a');
 credit.className='location-note map-boundary-credit';
 licence.href='https://www.ons.gov.uk/methodology/geography/licences';
 licence.target='_blank';licence.rel='noopener noreferrer';
 licence.textContent='Office for National Statistics, Open Government Licence v.3.0';
 credit.append('Greater Manchester boundary data: ',licence,'. Contains OS data © Crown copyright and database right 2022.');
 disclose(credit);
}

function ownsCountryMapArea(row,key){
 return row.level==='national'&&(row.map_key===key||(key==='country:GBR'&&row.map_key==='uk:GBR'));
}
// Gold groups for a city and its surroundings: the dot sits on the city.
// Wider areas with no obvious main city keep a dot in the middle of the area.
const goldHomes=new Map(Object.entries({
 'region:FRA:Rennes Métropole':'city:FRA:Rennes',
 'region:BEL:Brussels-Capital':'city:BEL:Brussels',
}));
function matchesPoint(a,key){return recordPointKeys.get(a.id)?.has(key)||false}
const originalMatchesArea=matchesArea;
matchesArea=function(a,key){
 if(pointFeatures.has(key))return matchesPoint(a,key)||goldHomes.get(a.map_key)===key&&recentStanding(a);
 if(key&&key===recordRegionBoundary(a))return true;
 if(key==='view:extent'){
  if(viewPlaceKeys===null)return true;
  const remit=recordRegionBoundary(a);
  return [...viewPlaceKeys].some(k=>{
   if(pointFeatures.has(k))return matchesPoint(a,k);
   if(k.startsWith('country:')||k==='uk:GBR')return ownsCountryMapArea(a,k);
   // Viewport matching is spatial, not a country/county browse. A visible
   // parent boundary cannot pull in a local case whose own pin is offscreen.
   return k===remit||k===a.map_key;
  });
 }
 return originalMatchesArea(a,key);
};
let localPointKeys=new Set(),standingPointKeys=new Set(),setFilmRows=()=>{};
function refreshBasemap(){
 if(!realReady)return;
 localPointKeys=new Set();standingPointKeys=new Set();
 for(const a of data){
  if(!visible(a))continue;
  const effectiveLevel=a.level==='location'?(data.find(b=>b.country_code===a.country_code&&norm(b.name)===norm(a.name)&&['local','municipal','regional','national','international'].includes(b.level))?.level||a.level):a.level;
  for(const key of recordPointKeys.get(a.id)||[]){if(['local','municipal'].includes(effectiveLevel))localPointKeys.add(key);if(recentStanding(a))standingPointKeys.add(key)}
 }
 const query=norm(search.value).trim(),matchesQuery=eventSearchMatcher(query),rows=data.filter(a=>visible(a)&&matchesQuery(a));
 historyLens?.refreshContext();
 allowedKeys=new Set(rows.flatMap(a=>{
 const local=!programmeFocus&&searchLocalSite(a,query);
 if(local&&pointFeatures.has(local.key))return [local.key];
 return [...[a.map_key,...(a.map_alias_keys||[])].filter(k=>(!k.startsWith('country:')||a.level==='national')&&(!pointFeatures.has(k)||matchesPoint(a,k))),...(a.level==='national'&&!comparisonOnlyActive()?['country:'+a.country_code]:[])];}));
 for(const a of rows){const regionKey=recordRegionBoundary(a);if(regionKey)allowedKeys.add(regionKey);}
 // Membership makes an area selectable; only its actual remit earns coverage shading.
 for(const f of eventFeatures){const k=f.get('key');if(k.startsWith('county:')&&rows.some(a=>a.level==='regional'&&matchesArea(a,k)))allowedKeys.add(k);if(k==='uk:GBR'&&rows.some(a=>a.level==='national'&&matchesArea(a,k)))allowedKeys.add(k)}
 selectableKeys=new Set([...allowedKeys,...rows.flatMap(a=>countryCodesFor(a).map(c=>'country:'+c))]);
 for(const f of eventFeatures){const k=f.get('key');if((k.startsWith('nation:')||k.startsWith('county:')||k==='uk:GBR')&&rows.some(a=>matchesArea(a,k)))selectableKeys.add(k)}
 if(programmeFocus){allowedKeys=new Set(programmeFocus.keys);selectableKeys=new Set(programmeFocus.keys)}
 refreshPlaces(rows);setFilmRows(rows);
 selectionPoint=sidebarFocus?.key||active||'';selectionKey=selectionPoint==='uk:GBR'?'country:GBR':selectionPoint;
 const row=data.find(a=>a.id===(sidebarFocus?.id||selectedEvent));
 if(row&&row===electionDayParent&&!findLocalSite(row,sidebarFocus?.key))selectionPoint='';
 else if(row&&!pointFeatures.has(selectionPoint))selectionPoint=[...(recordPointKeys.get(row.id)||[])][0]||'';
 if(row?.level==='national')selectionKey='country:'+row.country_code;else if(row?.level==='regional')selectionKey=recordRegionBoundary(row)||(row.map_key.startsWith('country:')?'':row.map_key);
 selectionCountryKeys=new Set();
 if(row&&row.level!=='regional'&&!eventFeatures.some(f=>f.get('key')===selectionKey)&&!selectionPoint){
  selectionCountryKeys=new Set(countryCodesFor(row).map(c=>'country:'+c));
  selectionKey=[...selectionCountryKeys][0]||'';
 }
 eventLayer.changed();selectedLayer.changed();
}
draw=function(){if(!realReady)originalDraw()};
const originalAreaNav=renderAreaNav;
renderAreaNav=function(){
 const nav=pick('area-nav');if(programmeFocus){nav.replaceChildren();renderProgrammeNav(nav);return}
 originalAreaNav();nav.querySelectorAll('button').forEach(b=>b.remove());
 if(!active&&!selectedEvent)return;
 const rows=data.filter(a=>visible(a)&&matchesArea(a,active));
 const selected=data.find(a=>a.id===selectedEvent);
 const keyCode=active?.split(':')[1];
 const codes=[...new Set(rows.flatMap(countryCodesFor))];
 if(selected&&isEuWidePanel(selected))nav.append(btn('All EU-wide panels',()=>choose(EU_SCOPE)));
 if(selected&&countryCodesFor(selected).length>1){for(const c of countryCodesFor(selected))nav.append(btn('All '+countryName(c)+' events',()=>showAllCountry(c)));}
 const code=selected?.country_code||(data.some(a=>a.country_code===keyCode)?keyCode:codes.length===1?codes[0]:null);
 // Scope exits remain available even when a place has only one event, or an
 // individual card is selected. Do not erase these in the single-row branch.
 if(code&&code!=='EU'&&!(active===ostKey&&(!selectedEvent||ostAssemblyIds.has(selectedEvent)))&&(active!=='country:'+code||selectedEvent))nav.append(btn(code==='GBR'?'All UK records':'All '+(countryName(code))+' events',()=>showAllCountry(code)));

 if(selectedEvent&&rows.length>1&&active&&!active.startsWith('country:')&&active!=='view:extent'){const place=placeName(active);if(place)nav.append(btn('All '+place+' events',()=>{selectedEvent=null;sidebarFocus=null;render();draw()}));}
 if(!selectedEvent&&code==='GBR'&&(active==='country:GBR'||active==='uk:GBR')){
  if(active==='country:GBR')nav.append(btn('UK-wide activity',()=>choose('uk:GBR')));
  for(const n of ['England','Scotland','Wales','Northern Ireland'])nav.append(btn(n,()=>choose('nation:GBR:'+n)));
 }
};
function activeSidebarScope(){
 if(!active||selectedEvent||programmeFocus||active==='view:extent')return '';
 let scope='';
 if(active===EU_SCOPE)scope='EU-wide';
 else if(active==='uk:GBR')scope='UK-wide';
 else if(active.startsWith('county:'))scope='county-wide';
 else if(active==='region:BEL:Brabant wallon')scope='province-wide';
 else if(active.startsWith('region:USA:'))scope='statewide';
 else if(active.startsWith('region:'))scope='region-wide';
 return scope;
}
function renderScopeLabel(){
 pick('area-scope-label')?.remove();pick('area-scope-note')?.remove();
 const scope=activeSidebarScope();
 if(scope){const n=parseInt(count.textContent,10);if(Number.isFinite(n))count.textContent=n+' '+scope+' '+(n===1?'event':'events');}
}
function renderCurrentEvents(){
 const mode=eventTime.value;
 if(!['proposed','ongoing','upcoming'].includes(mode))return;
 const note=document.createElement('p');note.className='current-events-note';
 if(mode==='proposed')note.textContent='Proposals, campaigns and initiatives, not completed lottery-selected assemblies. These listings are excluded from the historical assembly counts.'+(historyLens?.browsing()?' The year is the proposal’s listing year, not a confirmed meeting date.':'');
 else{
  const n=parseInt(count.textContent,10);
  count.textContent=n+' documented on this map';
  note.textContent=mode==='ongoing'?'Includes one-off assemblies underway and standing bodies with a verified current cycle. Coverage is not exhaustive.':'Scheduled starts and announced assemblies are tracked separately. A planned start does not mean the panel has met.';
 }
 list.prepend(note);
}

function programmeCountText(focus,filtered,ordinary,related){
 if(!filtered){
  const n=focus.keys.length;
  return n+' mapped '+(n===1?'location':'locations')+(focus.key==='wwviews2015'?' worldwide':focus.key==='grand-debat-2019'?' · 1 programme':'');
 }
 const labels=[];
 if(ordinary)labels.push(ordinary+' '+(ordinary===1?'event record':'event records'));
 if(related)labels.push(related+' related '+(related===1?'deliberation':'deliberations')+' (not counted)');
 return labels.join(' · ')||'0 results';
}
render=function(){
 originalRender();
 const relatedCount=Number(count.dataset.relatedCount)||0;
 if(programmeFocus){
  count.textContent=programmeCountText(programmeFocus,!!(selectedEvent||active),parseInt(count.textContent,10)||0,relatedCount);
 }else{
  renderScopeLabel();renderCurrentEvents();
  if(relatedCount){
   const note=programmeCountText(null,true,0,relatedCount);
   if(parseInt(count.textContent,10))count.append(' · '+note);else count.textContent=note;
  }
 }
 refreshBasemap();syncFilterLabels();syncWorldReturn();
 const comparisons=Number(count.dataset.comparisonCount)||0;
 if(comparisons){const note=comparisons+' comparison '+(comparisons===1?'case':'cases');if(parseInt(count.textContent,10)||relatedCount)count.append(' · '+note);else count.textContent=note;}
 count.hidden=!(parseInt(count.textContent,10)||relatedCount||comparisons);
 if(eventTime.value==='upcoming'){
  list.querySelector('.current-events-note')?.remove();
  const empty=list.querySelector('.empty');
  if(empty){if(list.querySelector('.campaign-card'))empty.remove();else empty.textContent='No upcoming events listed for this selection yet.';}
 }
};
animateSidebarView=function(scene,target){if(realReady){cancelSidebarMotion(scene);scene.view=target;}else originalAnimate(scene,target)};
let fitEventView=()=>{},fitSelectedRecord=()=>{};
selectSidebarEvent=function(a,pointKey,{animatePoint=true,locate=false}={}){clearMapChooser();originalSelect(a);if(pointKey||realReady&&a.location_precision==='municipality_boundary')sidebarFocus={id:a.id,key:pointKey||a.map_key};const site=findLocalSite(a,pointKey);if(site&&selectedEvent===a.id)render();if(!realReady&&animatePoint){const dot=world.querySelector('circle.city-marker[data-map-key="'+CSS.escape(sidebarFocus.key)+'"]');if(dot&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){dot.getAnimations().filter(x=>x.id==='sidebar-dot-pulse').forEach(x=>x.cancel());dot.animate(Array.from({length:selectionPulseCount*2+1},(_,i)=>({strokeWidth:i%2?'5px':'1px'})),{duration:selectionPulseDuration,id:'sidebar-dot-pulse'});}}if(!realReady&&animatePoint&&worldwideRecord(a))pulseReal(a.id,{explicit:true});if(realReady){fitSelectedRecord(a,site?.key,{keepTinyRegionInGlobe:animatePoint&&!locate});refreshBasemap();pulseReal(animatePoint?a.id:null,{explicit:animatePoint});if(isEuWidePanel(a)){const note=pick('sidebar-location-note');if(note)note.textContent='EU-27 outline shows the panel’s geographic scope, not meeting venues.';}if(site){const note=pick('sidebar-location-note');if(note)note.textContent='Selected location: '+site.place+'.';return;}if(a.location_precision==='province'){const note=pick('sidebar-location-note');if(note)note.textContent='Selected province: '+a.place+'. The map does not show the exact meeting site.'}if(['country_context_only','approximate_locality_context','region','municipality_boundary'].includes(a.location_precision)){const note=pick('sidebar-location-note');if(note)note.textContent=publicLocationCopy(a)||'';}if(a.location_precision==='city'){
   const note=pick('sidebar-location-note'),place=(a.meeting_place||a.place||'').trim();
   const headingShowsMeetingPlace=place&&norm(heading.textContent).includes(norm(place+' (meeting place)'));
   if(note)note.textContent=place&&!headingShowsMeetingPlace?'Meeting city: '+place+'.':'';
  }}};
choose=function(key,id,options){clearMapChooser();originalChoose(key,id,options);
 const note=pick('sidebar-location-note');if(note)note.textContent=id?'Selected: '+(data.filter(a=>a.id===id).map(displayCardTitle)[0]||'event'):'Selected: '+selectionTitle();

 refreshBasemap();if(options?.animateRegion===false)stopSelectionPulse();else pulseReal()};
const selectionPulseCycle=600, selectionPulseCount=3, selectionPulseDuration=selectionPulseCycle*selectionPulseCount;
function worldwideRecord(row){
 return row?.level==='international'&&(row.location_precision==='global'||row.country==='Global');
}
let worldSelectionTimer;
function clearWorldSelectionCue(){
 clearTimeout(worldSelectionTimer);
 stage.classList.remove('world-selection-feedback');
}
function pulseWorldSelection({keepCamera=false}={}){
 if(!keepCamera&&!atWorldScale())fitWorldForFilter();
 stage.style.setProperty('--world-pulse-cycle',selectionPulseCycle+'ms');
 stage.style.setProperty('--world-pulse-count',selectionPulseCount);
 // Flush removal so selecting the same card again restarts the animation.
 stage.getBoundingClientRect();
 stage.classList.add('world-selection-feedback');
 worldSelectionTimer=setTimeout(clearWorldSelectionCue,selectionPulseDuration);
}
pick('reset').addEventListener('click',clearWorldSelectionCue);
function stopSelectionPulse(){
 clearWorldSelectionCue();
 if(!realReady)return;
 clearTimeout(pulseEndTimer);pointPulseId=null;pulseStart=-Infinity;selectedLayer.changed();redrawPulseDetail();
}
function pulseReal(pointId=null,{explicit=false,scrollCue=false}={}){
 clearWorldSelectionCue();
 const useScopeCue=explicit||scrollCue;
 if(useScopeCue&&pointId&&worldwideRecord(data.find(a=>a.id===pointId)))pulseWorldSelection({keepCamera:scrollCue});
 if(!realReady)return;
 clearTimeout(pulseEndTimer);pointPulseId=pointId;pulseStart=performance.now();selectedLayer.changed();redrawPulseDetail();
 pulseEndTimer=setTimeout(()=>{pointPulseId=null;pulseStart=-Infinity;selectedLayer.changed();redrawPulseDetail();},reduced()?850:selectionPulseDuration);
}
function pointPulseExtra(row){const elapsed=performance.now()-pulseStart;return row&&row.id===pointPulseId&&!reduced()&&elapsed>=0&&elapsed<selectionPulseDuration?5*Math.sin(elapsed/selectionPulseCycle*Math.PI)**2:0;}
function cancelPointPulse(){clearWorldSelectionCue();if(pointPulseId!==null){pointPulseId=null;selectedLayer.changed()}}
if(window.ol&&fullMapGeometry){try{
 const R=6378137,D=Math.PI/180;
 const forward=([lon,lat])=>[R*lon*D,R*1.25*Math.log(Math.tan(Math.PI/4+.4*Math.max(-90,Math.min(90,lat))*D))];
 const longitude=lon=>((((lon+180)%360)+360)%360)-180;
 const inverse=([x,y])=>[x/R/D,(Math.atan(Math.exp(y/(R*1.25)))-Math.PI/4)/(.4*D)];
 const extent=[...forward([-180,-90]),...forward([180,90])];
 const crs=new ol.proj.Projection({code:'DWP:Miller',units:'m',extent,worldExtent:[-180,-90,180,90],global:true});
 ol.proj.addProjection(crs);
 ol.proj.addCoordinateTransforms('EPSG:4326',crs,forward,inverse);
 ol.proj.addCoordinateTransforms('EPSG:3857',crs,c=>forward([c[0]/R/D,ol.proj.toLonLat(c)[1]]),c=>ol.proj.fromLonLat(inverse(c)));
 const view=new ol.View({projection:crs,center:[0,0],zoom:0,minZoom:-3,maxZoom:18,enableRotation:false,multiWorld:true,constrainResolution:false,smoothResolutionConstraint:false});
 // Keep one feature per record. OpenLayers renders copies; DOM labels and
 // geographic queries need the same wrap arithmetic as the canvas.
 const worldSpan=extent[2]-extent[0];
 const worldOffset=(x,reference)=>Math.round((reference-x)/worldSpan)*worldSpan;
 const translateBounds=(b,dx)=>[b[0]+dx,b[1],b[2]+dx,b[3]];
 const nearestPoint=(p,v)=>[p[0]+worldOffset(p[0],v.getCenter()[0]),p[1]];
 const nearestBounds=(b,v)=>translateBounds(b,worldOffset((b[0]+b[2])/2,v.getCenter()[0]));
 function worldSlices(b){
  if(b[2]-b[0]>=worldSpan)return [{bounds:[extent[0],b[1],extent[2],b[3]],dx:0}];
  const first=Math.floor((b[0]-extent[0])/worldSpan),last=Math.floor((b[2]-extent[0])/worldSpan),parts=[];
  for(let n=first;n<=last;n++){
   const dx=n*worldSpan;
   parts.push({bounds:[Math.max(extent[0],b[0]-dx),b[1],Math.min(extent[2],b[2]-dx),b[3]],dx});
  }
  return parts;
 }
 const container=document.createElement('div');container.id='real-map';stage.prepend(container);
 const status=document.createElement('div');status.className='basemap-status';status.hidden=true;stage.after(status);
 // Bound canvas backing stores on compact/coarse-pointer devices.
 const compactMap=matchMedia('(max-width:700px), (pointer:coarse)').matches;
 const mapPixelRatio=compactMap?1:Math.min(devicePixelRatio||1,2);
 const tileCacheSize=compactMap?32:128;
 const styleCache=new Map();
 const style=(key,options)=>{if(!styleCache.has(key))styleCache.set(key,new ol.style.Style(options));return styleCache.get(key)};
 const stroke=(color,width)=>new ol.style.Stroke({color,width});
 const fill=color=>new ol.style.Fill({color});
  // Marker and coverage colors. A host may set these CSS variables on the map root
  // (FULL-MAP.md); an unset or invalid one keeps DWP's color. Read once, at mount.
  const paletteProbe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  function themeColor(name,fallback){
   const value=getComputedStyle(root).getPropertyValue(name).trim();
   if(!paletteProbe)return [...ol.color.asArray(fallback)].slice(0,3);
   paletteProbe.fillStyle=fallback;if(value)paletteProbe.fillStyle=value;
   paletteProbe.clearRect(0,0,1,1);paletteProbe.fillRect(0,0,1,1);
   return [...paletteProbe.getImageData(0,0,1,1).data.slice(0,3)];
  }
  const palette={
   local:themeColor('--dwp-map-local','#112c25'),
   venue:themeColor('--dwp-map-venue','#ffffff'),
   standing:themeColor('--dwp-map-standing','#f5d328'),
   standingEdge:themeColor('--dwp-map-standing-edge','#665600'),
   national:themeColor('--dwp-map-national','#3f8063'),
   regional:themeColor('--dwp-map-regional','#8c6e32'),
   selection:themeColor('--dwp-map-selection','#008cff'),
   land:themeColor('--dwp-map-land','#e7ece5'),
   water:themeColor('--dwp-map-water','#cbdde3'),
   lines:themeColor('--dwp-map-lines','#86958e'),
   labels:themeColor('--dwp-map-labels','#344a40'),
  };
  // Without the variables, each base map color is DWP's own, not one derived from these.
  const baseThemed=['--dwp-map-land','--dwp-map-water','--dwp-map-lines','--dwp-map-labels'].some(name=>getComputedStyle(root).getPropertyValue(name).trim());
  const baseColor=(themed,fallback)=>baseThemed?themed:fallback;
  const tone=(color,alpha=1)=>[...color,alpha];
  const withAlphaCss=(color,alpha=1)=>'rgba('+color.join(',')+','+alpha+')';
 const alpha2ByCountry=released("alpha2ByCountry");
 const countryTileAliases=released("countryTileAliases");
 const countryLabelNames=new Set(),countryLabelCodes=new Set();
 // At regional/municipal scale the overview polygons are too coarse to
 // serve as linework. Keep the country hit areas and indicate focus by label.
 const useDetailCountryLabels=res=>res<2400&&!!base.getSource();
 // Below this scale each detailed tile paints its own ground and its own sea.
 const groundLimit=2400;
 function suppressCountryTileLabel(feature){
  const code=String(feature.get('iso_a2')||'').toUpperCase();
  if(/^[A-Z]{2}$/.test(code))return countryLabelCodes.has(code);
  return ['name:en','name_en','name:latin','name_int','name'].some(field=>countryLabelNames.has(norm(feature.get(field))));
 }
 // A small, deliberately restrained basemap style. No sprite or font downloads.
 function baseStyle(f,res){
  const layer=f.get('layer'),kind=f.get('class');
  // Far out, the base's Natural Earth coastline separates land and sea.
  // Close in it is too rough, so the tiles draw the sea over their own ground.
  if(layer==='ground')return;
  if(layer==='water'){
   if(!kind)return;
   if(kind==='ocean'&&res>=groundLimit)return;
   return style('water',{fill:fill(baseColor(tone(palette.water),'#cbdde3'))});
  }
  if(layer==='waterway'&&res<1500)return style('river',{stroke:stroke(baseColor(tone(palette.water),'#9dbfca'),1)});
  // See-through, so the country tint shows; with a host's own colors woods are plain land.
  if((layer==='park'||layer==='landcover'&&['wood','grass'].includes(kind))&&res<2000)return baseThemed?undefined:style('park',{fill:fill('rgba(120,160,120,.05)')});
  if(layer==='boundary'&&[1,'1',true,'yes'].includes(f.get('maritime')))return;
  if(layer==='transportation'&&kind==='ferry')return;
  if(layer==='boundary'&&!(Number(f.get('admin_level'))<=2))return; // no admin_level = Indigenous land area, not a border
  if(layer==='boundary')return style('boundary'+(f.get('admin_level')||0),{stroke:stroke(f.get('admin_level')<=2?baseColor(tone(palette.lines),'#86958e'):baseColor(tone(palette.lines,.5),'#c1c9c3'),f.get('admin_level')<=2?1:.6)});
  if(layer==='transportation'&&res<350){
   if(res>30&&!['motorway','trunk','primary'].includes(kind))return;
   return style('road'+kind,{stroke:stroke(['motorway','trunk'].includes(kind)?'rgba(173,154,120,.45)':'rgba(255,255,255,.45)',['motorway','trunk','primary'].includes(kind)?1.1:.7)});
  }
  if(layer==='place'){
   // Country names use fixed geographic anchors, not zoom-dependent tile labels.
   if(kind==='country'&&suppressCountryTileLabel(f))return;
   // A province centroid in municipal views often repeats the city name.
   // Regional event labels and US/Canada state labels are separate layers/classes.
   if(kind==='province')return;
   // The tile source also classifies many oblasts and provinces as states.
   // At continental scale keep major cities/countries; draw these names only up close.
   if(kind==='state'&&res>=2400)return;
   if(kind==='city'&&res>=18000)return; // Balanced reference labels are drawn separately at this scale.
   if(res>25000&&!['country','continent'].includes(kind))return;
   if(res>3500&&!['country','continent','state','city'].includes(kind))return;
   if(res>400&&['village','hamlet','suburb','neighbourhood'].includes(kind))return;
   const name=f.get('name:en')||f.get('name_en')||f.get('name');
   if(!name)return;
   return new ol.style.Style({text:new ol.style.Text({text:name,font:(kind==='country'?'600 14':'12')+'px system-ui',fill:fill(baseColor(tone(palette.labels),'#344a40')),stroke:stroke(baseColor(tone(palette.land),'#f6f7f3'),2),overflow:false})});
  }
 }
 // Every tile that arrives also carries a sheet of land its own size. It is
 // drawn with the tile, so there is never bare sea where a tile is showing.
 class GroundedTiles extends ol.format.MVT{
  readFeatures(source,options){
   const features=super.readFeatures(source,options),e=options?.extent;
   if(e){
    const pad=(e[2]-e[0])/64;
    features.unshift(new ol.Feature({geometry:ol.geom.Polygon.fromExtent(ol.extent.buffer(e,pad)),layer:'ground'}));
   }
   return features;
  }
 }
 // The sea is drawn here too, so the joins between tiles don't show the land beneath.
 function groundStyle(f,res){
  const layer=f.get('layer');
  if(res>=groundLimit)return;
  if(layer==='ground')return style('ground',{fill:fill(baseColor(tone(palette.land),'#e7ece5')),zIndex:-2});
  if(layer==='water'&&f.get('class')==='ocean')return style('water',{fill:fill(baseColor(tone(palette.water),'#cbdde3'))});
 }
 const groundLayer=source=>new ol.layer.VectorTile({className:'ol-layer dwp-ground',source,minZoom:4,renderMode:'vector',style:groundStyle,preload:0,cacheSize:tileCacheSize});
 const ground=groundLayer();
 const base=new ol.layer.VectorTile({minZoom:4,renderMode:'vector',declutter:true,style:baseStyle,preload:0,cacheSize:tileCacheSize});
 const format=new ol.format.GeoJSON();
 // Natural Earth 1:50m internal reference lines only; never added to event/hit sources.
 const naAdmin1Lines=released("naAdmin1Lines");
 const admin1Source=new ol.source.Vector({wrapX:true,features:Object.values(naAdmin1Lines).map(lines=>new ol.Feature({
  geometry:new ol.geom.MultiLineString(lines.map(line=>line.map(forward)))
 }))});
 const admin1Styles=Array.from({length:10},(_,i)=>new ol.style.Style({stroke:stroke(baseThemed?tone(palette.lines,+(i*.04).toFixed(3)):'rgba(54,65,62,'+(i*.026).toFixed(3)+')',1)}));
 function northAmericaReferenceLayer(){
  return new ol.layer.Vector({properties:{dwpReferenceLayer:'north-america-admin1'},source:admin1Source,minZoom:4.25,style:(_feature,resolution)=>{
   const zoom=view.getZoomForResolution(resolution);
   return zoom<=4.25?undefined:admin1Styles[Math.max(1,Math.min(9,Math.round(3+(zoom-4.25)*5)))];
  }});
 }
 eventFeatures=format.readFeatures({type:'FeatureCollection',features:[...geography.features.filter(f=>!replacedScopePoints.has(f.properties?.key)),...regionGeometryPatch.filter(f=>!geography.features.some(x=>x.properties?.key===f.properties.key))]},{dataProjection:'EPSG:4326',featureProjection:crs});
 if(kaunasDistrictRecord)eventFeatures.push(format.readFeature(released("value68"),{dataProjection:'EPSG:4326',featureProjection:crs}));
 eventFeatures.push(format.readFeature(released("value69"),{dataProjection:'EPSG:4326',featureProjection:crs}));

 // Restore participating-city points retained by the grouped 2004 programme. City centres, not venues.
 const programmeCities=released("programmeCities");
 for(const [key,name,x,y] of programmeCities)if(!eventFeatures.some(f=>f.get('key')===key))eventFeatures.push(new ol.Feature({geometry:new ol.geom.Point(forward(ll(x,y))),key,kind:'point',name}));
 for(const [key,name,lon,lat] of [['city:USA:Charlottesville','Charlottesville',-78.4767,38.0293],['city:USA:New Haven','New Haven',-72.9279,41.3083]])if(!eventFeatures.some(f=>f.get('key')===key))eventFeatures.push(new ol.Feature({geometry:new ol.geom.Point(forward([lon,lat])),key,kind:'point',name}));

 for(const a of comparisonRows)eventFeatures.push(new ol.Feature({geometry:new ol.geom.Point(forward([a.lon,a.lat])),key:a.map_key,kind:'point',name:a.name,comparison:a.comparison_selection}));
 // Approximate school-process locality context, never exact school premises.
 for(const a of data.filter(a=>a.location_precision==='approximate_locality_context')){
  if(Number.isFinite(a.lon)&&Number.isFinite(a.lat)&&!eventFeatures.some(f=>f.get('key')===a.map_key))eventFeatures.push(new ol.Feature({geometry:new ol.geom.Point(forward([a.lon,a.lat])),key:a.map_key,kind:'point',name:a.map_key.split(':').slice(2).join(':')}));
 }
 for(const sites of verifiedMeetingSites.values())for(const s of sites)if(!eventFeatures.some(f=>f.get('key')===s.key))eventFeatures.push(new ol.Feature({geometry:new ol.geom.Point(forward([s.lon,s.lat])),key:s.key,kind:'point',name:s.place}));
 // Explicitly sourced meeting-city aliases for grouped programmes.
 for(const a of data)for(const loc of a.meeting_locations||[]){if(!loc.key||eventFeatures.some(f=>f.get('key')===loc.key))continue;eventFeatures.push(new ol.Feature({geometry:new ol.geom.Point(forward([loc.lon,loc.lat])),key:loc.key,kind:'point',name:loc.name}));}
 showMeetingLocation=(a,loc)=>{
  clearMapChooser();view.cancelAnimations();
  if(loc.view_bounds&&!loc.key){
   sidebarFocus=null;refreshBasemap();selectionPoint='';selectionKey='';selectedLayer.changed();
   const b=loc.view_bounds,extent=ol.extent.boundingExtent([forward([b[0],b[1]]),forward([b[2],b[3]])]);
   view.fit(nearestBounds(extent,view),{size:realMap.getSize(),padding:[35,35,35,35],maxZoom:10,duration:0});meetingPanTarget=view.getCenter().slice();return;
  }
  const coordinate=nearestPoint(pointFeatures.get(loc.key).getGeometry().getCoordinates(),view);
  sidebarFocus={id:a.id,key:loc.key};refreshBasemap();pulseReal();
  const bounds=view.calculateExtent(realMap.getSize());
  if(!ol.extent.containsCoordinate(bounds,coordinate)){meetingPanTarget=coordinate.slice();view.setCenter(coordinate)}
 };
 // Legacy background-only countries still need a selectable country boundary.
 const countryCodes=new Set(data.filter(discoverable).flatMap(countryCodesFor));
 const countryKeys=new Set(eventFeatures.filter(f=>f.get('kind')==='country').map(f=>f.get('key')));
 for(const f of eventFeatures){
  if(f.get('kind')!=='background')continue;
  const code=f.get('key').slice('background:'.length),key='country:'+code;
  if(countryCodes.has(code)&&!countryKeys.has(key)){f.set('key',key);f.set('kind','country');countryKeys.add(key)}
 }

 // Reuse the existing region paths; do not duplicate boundary data in the file.
 const knownKeys=new Set(eventFeatures.map(f=>f.get('key')));
 for(const r of context.regions){
  if(!r[0]||!r[8])continue;
  const key='region:'+r[8]+':'+r[0];if(knownKeys.has(key))continue;
  const polygons=[];
  for(const ring of r[7].split('M').slice(1)){
   const nums=(ring.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number),points=[];
   for(let i=0;i+1<nums.length;i+=2)points.push(forward(ll(nums[i],nums[i+1])));
   if(points.length>2){if(points[0].some((v,i)=>v!==points.at(-1)[i]))points.push(points[0]);polygons.push([points])}
  }
  if(polygons.length)eventFeatures.push(new ol.Feature({geometry:new ol.geom.MultiPolygon(polygons),key,kind:'region',name:r[0],reference:true}));
 }
 for(const f of eventFeatures)if(f.get('kind')==='point')pointFeatures.set(f.get('key'),f);
 const primaryOwners=new Map();
 for(const a of data){if(!primaryOwners.has(a.map_key))primaryOwners.set(a.map_key,new Set());primaryOwners.get(a.map_key).add(a.id)}
 for(const a of data){
  const keys=new Set(pointFeatures.has(a.map_key)?[a.map_key]:[]);
  for(const key of a.map_alias_keys||[]){
   if(!pointFeatures.has(key))continue;
   const otherOwner=[...(primaryOwners.get(key)||[])].some(id=>id!==a.id);
   if(!pointFeatures.has(a.map_key)||!otherOwner)keys.add(key);
  }
  if(verifiedMeetingSites.has(a.id)){keys.clear();for(const s of verifiedMeetingSites.get(a.id))if(pointFeatures.has(s.key))keys.add(s.key);}
  if(a.id===GRAND_DEBAT)for(const loc of a.meeting_locations||[])if(Object.hasOwn(grandDebatCopy,loc.key)&&pointFeatures.has(loc.key))keys.add(loc.key);
  recordPointKeys.set(a.id,keys);
 }
 eventFeatures.push(format.readFeature(released("value70"),{dataProjection:'EPSG:4326',featureProjection:crs}));
 for(const f of eventFeatures)if(f.get('kind')==='region'&&['Polygon','MultiPolygon'].includes(f.getGeometry()?.getType()))regionBoundaryFeatures.set(f.get('key'),f);
 const eventSource=new ol.source.Vector({features:eventFeatures,wrapX:true});
 const fallbackSource=new ol.source.Vector({features:eventFeatures.filter(f=>['background','country'].includes(f.get('kind'))),wrapX:true});
 const fallback=new ol.layer.Vector({source:fallbackSource,background:baseColor(withAlphaCss(palette.water),'#cbdde3'),style:style('offline-land',{fill:fill(baseColor(tone(palette.land),'#e7ece5')),stroke:stroke(baseColor(tone(palette.lines,.6),'#a7b5ac'),.65)})});
 // Close in, the tint for countries with events lies between the ground and the
 // water. A wide edge carries it out to the real shore, where the water covers
 // the rest; land without events is painted back over it along the borders.
 const coverageAlpha=res=>res>3000?.23:res>600?.15:res>100?.06:0;
 const groundShows=res=>res<groundLimit&&!!base.getSource();
 const countryTinted=f=>f.get('kind')==='country'&&allowedKeys.has(f.get('key'))&&eventTime.value!=='proposed'&&!f.get('proposedOnly')&&
  !f.get('municipalityBoundary')&&!(historyLens&&!historyLens.showsBase(f));
 // Some countries are in the file twice, once as plain background.
 const landTwins=new Map();
 for(const f of fallbackSource.getFeatures()){const code=f.get('key').split(':')[1];landTwins.set(code,[...(landTwins.get(code)||[]),f]);}
 const landRGB=[...ol.color.asArray(baseColor(tone(palette.land),'#e7ece5'))].slice(0,3);
 const tintedLand=res=>{const alpha=coverageAlpha(res);return landRGB.map((c,i)=>Math.round(c+(palette.national[i]-c)*alpha));};
 const hasTintedTwin=f=>landTwins.get(f.get('key').split(':')[1]).some(countryTinted);
 // Until a tile arrives the rough outline still stands in, in the same tint.
 const offlineLand=fallback.getStyle();
 function roughLandStyle(f,res){
  if(!groundShows(res)||!coverageAlpha(res))return offlineLand;
  if(!countryTinted(f))return hasTintedTwin(f)?undefined:offlineLand;
  return style('offline-tinted'+tintedLand(res),{fill:fill(tone(tintedLand(res))),stroke:offlineLand.getStroke()});
 }
 fallback.setStyle(roughLandStyle);
 function coastTint(){
  const layer=new ol.layer.Vector({className:'ol-layer dwp-ground',source:fallbackSource,renderBuffer:300,style:(f,res)=>{
   if(!groundShows(res)||!coverageAlpha(res))return;
   if(!countryTinted(f))return hasTintedTwin(f)?undefined:style('no-coast-tint',{fill:fill(tone(landRGB)),zIndex:2});
   const width=Math.min(450,Math.ceil(90000/res)),color=tone(tintedLand(res));
   return style('coast-tint'+width+color,{fill:fill(color),stroke:new ol.style.Stroke({color,width,lineJoin:'round'}),zIndex:1});
  }});
  // Shares the ground's canvas and colors only what the ground has already painted.
  layer.on('prerender',e=>{e.context.save();e.context.globalCompositeOperation='source-atop';});
  layer.on('postrender',e=>e.context.restore());
  return layer;
 }
 const tint=coastTint();
 // A population cut alone left the Americas entirely blank at world scale.
 // These labels orient the reader; they are not locations or hit targets for records.
 const overviewCities=[
  ['Vancouver',-123.12,49.28],['Los Angeles',-118.24,34.05],['Toronto',-79.38,43.65],
  ['New York',-74.01,40.71],['Mexico City',-99.13,19.43],['Bogotá',-74.07,4.71],
  ['Lima',-77.04,-12.05],['São Paulo',-46.63,-23.55],['Buenos Aires',-58.38,-34.60],
  ['London',-.13,51.51],['Paris',2.35,48.86],['Istanbul',28.98,41.01],['Moscow',37.62,55.76],
  ['Cairo',31.24,30.04],['Lagos',3.38,6.52],['Kinshasa',15.27,-4.32],['Nairobi',36.82,-1.29],
  ['Johannesburg',28.05,-26.20],['Dubai',55.27,25.20],['Delhi',77.21,28.61],['Singapore',103.82,1.35],
  ['Beijing',116.41,39.90],['Shanghai',121.47,31.23],['Tokyo',139.69,35.68],['Sydney',151.21,-33.87],
 ];
 const cityFeatures=context.cities.map(c=>new ol.Feature({geometry:new ol.geom.Point(forward(ll(c[1],c[2]))),name:c[0],population:c[3]||0}));
 const overviewCityFeatures=overviewCities.map(([name,lon,lat])=>new ol.Feature({geometry:new ol.geom.Point(forward([lon,lat])),name,overviewReference:true}));
 const localLabels=new ol.layer.Vector({properties:{dwpReferenceLayer:'city-labels'},source:new ol.source.Vector({features:[...cityFeatures,...overviewCityFeatures],wrapX:true}),declutter:true,style:(f,res)=>{
  const overview=f.get('overviewReference'),name=f.get('name');
  if(res>=18000){
   if(!overview||res>56000)return;
   return style('overview-city:'+name,{text:new ol.style.Text({text:name,font:'12px system-ui',offsetY:-9,padding:[2,4,2,4],fill:fill(baseColor(tone(palette.labels),'#344a40')),stroke:stroke(baseColor(tone(palette.land),'#f6f7f3'),2)})});
  }
  if(overview||res>4000&&f.get('population')<1500000||res>700&&f.get('population')<200000)return;
  return style('local-label'+f.get('name'),{text:new ol.style.Text({text:f.get('name'),font:'12px system-ui',offsetY:-9,fill:fill(baseColor(tone(palette.labels),'#344a40')),stroke:stroke(baseColor(tone(palette.land),'#f6f7f3'),2)}),image:new ol.style.Circle({radius:1.5,fill:fill(baseColor(tone(palette.labels,.7),'#6c8075'))})});
 }});
 view.on('change:resolution',()=>localLabels.setVisible(view.getZoom()<=4));
 function recordLevel(a){
  if(a.level!=='location')return a.level;
  const related=data.find(b=>b.country_code===a.country_code&&norm(b.name)===norm(a.name)&&['local','municipal','regional','national','international'].includes(b.level));
  return related?.level||a.level;
 }
 const standingKeys=new Set(data.filter(a=>recentStanding(a)).flatMap(a=>[...(recordPointKeys.get(a.id)||[])]));
 const standingAreaKeys=new Set(data.filter(a=>recentStanding(a)&&!(recordPointKeys.get(a.id)?.size)).map(a=>a.map_key));
 const standingAreaStyles=new WeakMap();
 const goldAreaShown=key=>editorialFilter!=='film'&&eventTime.value!=='proposed'&&standingAreaKeys.has(key)&&allowedKeys.has(key)&&
  data.some(a=>a.map_key===key&&recentStanding(a)&&visible(a));
 const goldAreaAt=city=>[...goldHomes].find(([area,home])=>home===city&&goldAreaShown(area))?.[0];
 const goldDotAt=city=>!!goldAreaAt(city)||editorialFilter!=='film'&&standingPointKeys.has(city)&&data.some(a=>recentStanding(a)&&visible(a)&&matchesPoint(a,city));
 // The city's own dot lies under the gold one, so either stands for both.
 function withGoldHomes(keys){
  const all=new Set(keys);
  for(const [area,home] of goldHomes){
   if(!goldAreaShown(area)||!pointFeatures.has(home)||!allowedKeys.has(home))continue;
   if(all.has(area)||all.has(home))all.add(home).add(area);
  }
  return [...all];
 }
 // A click there opens like one dot, with no close-up map to pull them apart.
 const goldSpotCity=keys=>keys.length===2&&keys.find(key=>goldHomes.get(keys.find(k=>k!==key))===key);
 function goldRadius(res){return res>12000?3:res>1500?4:5}
 // Area-backed gold markers are drawn as points but retain polygon features.
 // Hit only their marker anchor, never the whole represented jurisdiction.
 function goldMarkerHits(map,pixel){
  if(editorialFilter==='film')return [];
  // Keep generous hit targets independent of the smaller visible gold circles.
  const radius=goldRadius(map.getView().getResolution())+7;
  return eventFeatures.filter(f=>{
   const key=f.get('key'),point=f.get('kind')==='point',marker=standingAreaStyles.get(f);
   if(!allowedKeys.has(key))return false;
   if(point?!standingPointKeys.has(key):!marker||!data.some(a=>a.map_key===key&&recentStanding(a)&&visible(a)))return false;
   const p=map.getPixelFromCoordinate(nearestPoint(point?f.getGeometry().getCoordinates():marker.getGeometry().getCoordinates(),map.getView()));
   return p&&Math.hypot(p[0]-pixel[0],p[1]-pixel[1])<=radius;
  });
 }
 function matchesMarker(a,key){return standingAreaKeys.has(key)?recentStanding(a)&&a.map_key===key:matchesPoint(a,key)}
 function featureInView(f,bounds,res){
  const kind=f.get('kind'),key=f.get('key'),geometry=f.getGeometry();
  if(kind==='country'&&(allowedKeys.has(key)||selectableKeys.has(key)))return geometry.intersectsExtent(bounds)&&data.some(a=>visible(a)&&ownsCountryMapArea(a,key));
  if(!allowedKeys.has(key))return false;
  const marker=standingAreaStyles.get(f);
  if(marker&&standingAreaKeys.has(f.get('key'))&&data.some(a=>a.map_key===f.get('key')&&recentStanding(a)&&visible(a))&&ol.extent.containsCoordinate(bounds,marker.getGeometry().getCoordinates()))return true;
  if(kind==='point')return ol.extent.intersects(bounds,geometry.getExtent())||
   placeReplacesDot(key,res)&&placesFor(key,res).some(p=>p.getGeometry().intersectsExtent(bounds));
  // A region-wide record belongs in the viewport when its own polygon intersects it.
  // Do not include records merely because they share a parent country or regional alias.
  if(kind!=='region'||(f.get('proposedOnly')&&eventTime.value!=='proposed'))return false;
  if(!geometry.intersectsExtent(bounds))return false;
  return data.some(a=>visible(a)&&(recordRegionBoundary(a)===key||a.map_key===key&&(a.level==='regional'||a.location_precision==='province'||a.location_precision==='municipality_boundary')));
 }
 function keysForView(bounds){
  const parts=worldSlices(bounds).map(p=>p.bounds),res=(bounds[2]-bounds[0])/(realMap.getSize()?.[0]||900);
  const keys=new Set(eventFeatures.filter(f=>parts.some(b=>featureInView(f,b,res))).map(f=>f.get('key')));
  if(eventTime.value!=='proposed')return keys;
  const worldwide=bounds[2]-bounds[0]>=worldSpan&&bounds[1]<=forward([0,-42])[1]&&bounds[3]>=forward([0,55])[1];
  for(const row of data){
   if(!visible(row)||!proposedRecord(row))continue;
   if(worldwide){keys.add(row.map_key);continue;}
   const regional=eventFeatures.find(f=>f.get('key')===row.map_key&&f.get('kind')==='region');
   if(regional){if(parts.some(b=>ol.extent.intersects(b,regional.getGeometry().getExtent())))keys.add(row.map_key);continue;}
   if(row.level!=='national')continue;
   const country=eventFeatures.find(f=>f.get('key')==='country:'+row.country_code);
   if(country&&parts.some(b=>country.getGeometry().intersectsExtent(b)))keys.add(row.map_key);
  }
  return keys;
 }
 const hatchCanvas=document.createElement('canvas');hatchCanvas.width=hatchCanvas.height=16;
 let hatch=null;try{const ctx=hatchCanvas.getContext('2d');if(ctx){ctx.strokeStyle='rgba('+palette.regional.join(',')+',.3)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-2,2);ctx.lineTo(2,-2);ctx.moveTo(0,16);ctx.lineTo(16,0);ctx.moveTo(14,18);ctx.lineTo(18,14);ctx.stroke();hatch=ctx.createPattern(hatchCanvas,'repeat')}}catch{}
 // Close up, a dot turns into the outline of the place it stands for. Only
 // records about that place are covered; a dot that also marks a meeting for a
 // wider area stays. Outlines come from their own file, outside the data feed.
 const placeByKey=new Map(),placeSource=new ol.source.Vector({wrapX:true}),placeSmallest=40,placeFarthest=view.getResolutionForZoom(5.5);
 let placeState=new Map(),placesRequested=false;
 refreshPlaces=function(rows){
  placeState=new Map();
  if(!placeByKey.size||programmeFocus||eventTime.value==='proposed')return;
  for(const a of rows)for(const key of recordPointKeys.get(a.id)||[]){
   if(!placeByKey.has(key)||!allowedKeys.has(key))continue;
   if(!placeState.has(key))placeState.set(key,new Set());
   placeState.get(key).add(a.id);
  }
 };
 const placeCovers=(f,key,id)=>f.get('records').get(key)?.has(id)||false;
 // Clearly bigger than the dot, never on a world or continent view, and not so big
 // that its edge is far outside the map.
 function placeShown(f,key,res){
  const ids=placeState.get(key),size=f.get('span')/res;
  return !!ids&&res<=placeFarthest*1.001&&size>=placeSmallest&&size<=2.5*Math.max(...(realMap?.getSize()||[900,900]),500)&&
   [...ids].some(id=>placeCovers(f,key,id))&&!(historyLens&&!historyLens.showsBase(pointFeatures.get(key)));
 }
 const placesFor=(key,res)=>(placeByKey.get(key)||[]).filter(f=>placeShown(f,key,res));
 // The one outline on show for all of these keys, if there is one.
 const litOutline=(all,res,keys=goldSpotCity(all)?[goldSpotCity(all)]:all)=>keys.length?placesFor(keys[0],res).find(f=>keys.every(k=>placesFor(k,res).includes(f))):undefined;
 // On a phone boxes would cover the shape, so there the card list alone shows its cases.
 const phoneScreen=matchMedia('(max-width:700px), (pointer:coarse) and (max-height:500px)');
 const listOnly=(keys,res)=>phoneScreen.matches&&!!litOutline(keys,res);
 // The dot goes only when outlines stand for every record it holds.
 function placeReplacesDot(key,res){
  if(!placeState.has(key)||standingPointKeys.has(key))return false;
  const shown=placesFor(key,res);
  return !!shown.length&&[...placeState.get(key)].every(id=>shown.some(f=>placeCovers(f,key,id)));
 }
 const placeKeys=(f,res)=>[...f.get('records').keys()].filter(key=>placeShown(f,key,res));
 // Lightly filled when it first appears, then clearer as it grows, so the map shows through.
 function placeStyle(f,res){
  if(!placeKeys(f,res).length)return;
  const t=Math.min(1,Math.max(0,Math.log(f.get('span')/res/16)/Math.log(5)));
  const big=Math.min(1,Math.max(0,f.get('span')/res/600-.3)),alpha=+(.5-.38*t-.08*big).toFixed(2),color=f.get('regional')?palette.regional:palette.local;
  return [style('place-halo',{stroke:stroke('rgba(255,255,255,.9)',3.6),zIndex:1}),
   style('place'+alpha+f.get('regional'),{fill:fill(tone(color,alpha)),stroke:stroke(tone(color),1.6),zIndex:2})];
 }
 // The world outline is too rough once the detailed tiles show. Close in, a
 // country is traced from a finer file, and not at all beyond what that file
 // can follow, unless the whole country is in view.
 const countryShapes=new Map();
 let countryShapesRequested=false;
 function loadCountryShapes(){
  if(countryShapesRequested||!countryOutlinesURL)return;countryShapesRequested=true;
  fetch(countryOutlinesURL,{credentials:'omit',signal:AbortSignal.any([signal,AbortSignal.timeout(30000)])}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(file=>{
   for(const [key,polygons] of Object.entries(file.countries))countryShapes.set(key,new ol.geom.MultiPolygon(polygons.map(polygon=>polygon.map(steps=>outlineRing(steps,file.scale)))));
   eventLayer.changed();hoverLayer.changed();selectedLayer.changed();redrawPulseDetail();
  }).catch(()=>{countryShapesRequested=false});
 }
 function closeCountryShape(key,res){
  const shape=countryShapes.get(key);if(!shape)return null;
  const [x0,y0,x1,y1]=shape.getExtent(),size=realMap?.getSize()||[900,700];
  return res>=Math.min(125,.6*Math.max((x1-x0)/size[0],(y1-y0)/size[1]))?shape:null;
 }
 function traceCountry(styles,f,res){
  const key=f.get('key');
  if(res>=groundLimit||f.get('kind')!=='country'&&key!==EU_SCOPE)return styles;
  const shape=closeCountryShape(key,res);
  // Until the finer file is here, the rough shape does for the wider views.
  if(!shape&&key!==EU_SCOPE&&!countryShapes.size&&res>1000)return styles;
  return [styles].flat().filter(Boolean).flatMap(s=>{
   if(s.getGeometry())return [s];
   if(!shape)return [];
   const close=s.clone();close.setGeometry(shape);return [close];
  });
 }
 // Does the outline, rather than the dot, carry this selection?
 const placeFocusId=()=>sidebarFocus?.id||selectedEvent||scrollRecord?.id;
 function placeCarries(f,key,res){
  const id=placeFocusId();
  return placeShown(f,key,res)&&(!id||placeCovers(f,key,id));
 }
 // Keys last chosen by clicking an outline rather than the dot.
 const pickedByOutline=new Set();
 const notePick=(keys,place)=>{for(const key of keys)pickedByOutline[place?'add':'delete'](key)};
 // The outline shows that choice. A dot still on the map stands for something
 // else, such as a national event that met there, unless it is a gold group
 // for the very same place.
 function dotOutsidePick(key,res){
  if(placeFocusId()||active!==key||!pickedByOutline.has(key))return false;
  const shown=placesFor(key,res);
  return !!shown.length&&!data.some(a=>recentStanding(a)&&visible(a)&&(matchesPoint(a,key)||goldHomes.get(a.map_key)===key)&&
   shown.some(f=>placeCovers(f,key,a.id)||f.get('region')===a.map_key));
 }
 function placeHidesFocus(key,res){
  return placeFocusId()?!standingPointKeys.has(key)&&placesFor(key,res).some(f=>placeCarries(f,key,res)):placeReplacesDot(key,res);
 }
 function placeSelectionStyle(f,res){
  if(!placeKeys(f,res).some(key=>placeCarries(f,key,res)&&selectedMarkerStyle(pointFeatures.get(key),res)))return;
  const extra=pointPulseExtra(data.find(a=>a.id===placeFocusId()));
  return [new ol.style.Style({stroke:stroke('#fff',5.5+extra),zIndex:1}),new ol.style.Style({stroke:stroke(tone(palette.selection),3+extra*.6),zIndex:2})];
 }
 // The smallest outline under the pointer, so a district wins over its city.
 function placeAt(map,pixel,layer){
  const at=map.getCoordinateFromPixel(pixel),res=map.getView().getResolution();if(!at)return null;
  const p=nearestCoordinate(at);
  return map.getFeaturesAtPixel(pixel,{layerFilter:l=>l===layer,hitTolerance:3})
   .sort((a,b)=>b.getGeometry().intersectsCoordinate(p)-a.getGeometry().intersectsCoordinate(p)||a.get('span')-b.get('span'))
   .find(f=>placeKeys(f,res).length)||null;
 }
 const nearestCoordinate=p=>[p[0]+worldOffset(p[0],0),p[1]];
 const placeLayer=new ol.layer.Vector({source:placeSource,style:placeStyle});
 const placeSelection=new ol.layer.Vector({source:placeSource,style:placeSelectionStyle});
 // Rings are stored as whole numbers: a start, then steps, in 1/scale degrees.
 function outlineRing(steps,scale){
  let x=0,y=0;const points=[];
  for(let i=0;i<steps.length;i+=2){x+=steps[i];y+=steps[i+1];points.push(forward([x/scale,y/scale]))}
  points.push(points[0]);return points;
 }
 function loadPlaces(){
  if(placesRequested||!placeOutlinesURL)return;placesRequested=true;
  fetch(placeOutlinesURL,{credentials:'omit',signal:AbortSignal.any([signal,AbortSignal.timeout(30000)])}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(file=>{
   for(const p of file.places){
    const keys=Object.keys(p.records).filter(key=>pointFeatures.has(key));if(!keys.length)continue;
    const area=p.region?regionBoundaryFeatures.get(p.region)?.getGeometry().clone():new ol.geom.MultiPolygon(p.rings.map(polygon=>polygon.map(ring=>outlineRing(ring,file.scale))));
    if(!area)continue;
    const e=area.getExtent(),f=new ol.Feature({geometry:area,kind:'place',key:keys[0],name:plainOutlineNames[p.name]||p.name,regional:!!p.regional,region:p.region,
     span:Math.sqrt((e[2]-e[0])*(e[3]-e[1])),records:new Map(keys.map(key=>[key,new Set(p.records[key])]))});
    placeSource.addFeature(f);for(const key of keys)placeByKey.set(key,[...(placeByKey.get(key)||[]),f]);
   }
   refreshBasemap();reframePlace();
  }).catch(()=>{placesRequested=false}); // The dots still work without it.
 }
 view.on('change:resolution',()=>{if(view.getZoom()>5){loadPlaces();loadCountryShapes()}});
 // The note under a chosen case shouldn't speak of a dot while an outline stands in for it.
 let placeNote=null;
 function syncPlaceNote(){
  const note=pick('sidebar-location-note'),id=sidebarFocus?.id,key=sidebarFocus?.key,res=view.getResolution();
  const shown=note&&id&&placesFor(key,res).find(f=>placeCovers(f,key,id));
  if(shown&&!standingPointKeys.has(key)&&/\b(dot|marker|pin)\b/i.test(note.textContent)){
   placeNote={note,before:note.textContent,after:'The outline shows '+shown.get('name')+'.'};note.textContent=placeNote.after;
  }else if(!shown&&placeNote){if(placeNote.note.textContent===placeNote.after)placeNote.note.textContent=placeNote.before;placeNote=null;}
 }
 // Clicking a title: stay if the place is already well in view; otherwise frame its shape.
 // Never zoom out from a closer look unless the shape itself needs the room.
 let placeCamera=null;
 function movePlaceCamera(center,resolution){
  view.cancelAnimations();
  if(surpriseCameraSample){view.setCenter(center);view.setResolution(resolution);}
  else view.animate({center,resolution,duration:reduced()?0:350});
 }
 function placeOf(a,key){return programmeFocus?null:(placeByKey.get(key)||[]).find(f=>placeCovers(f,key,a.id))||null;}
 function shapeInView(feature){
  const size=realMap.getSize(),res=view.getResolution(),b=nearestBounds(feature.getGeometry().getExtent(),view);
  if(feature.get('kind')==='place'&&res>placeFarthest)return false;
  return !!size&&ol.extent.containsExtent(view.calculateExtent(size),b)&&Math.max(b[2]-b[0],b[3]-b[1])/res>=.12*Math.min(...size);
 }
 function framePlace(feature){
  const size=realMap.getSize(),b=nearestBounds(feature.getGeometry().getExtent(),view);if(!size)return false;
  const pad=.18*Math.min(...size),now=view.getResolution();
  let res=Math.max(view.getResolutionForExtent(b,size.map(n=>Math.max(24,n-2*pad))),view.getResolutionForZoom(13));
  // Already at a good scale and only off to the side: slide over, keep the zoom.
  if(now>res&&now<=placeFarthest&&Math.max(b[2]-b[0],b[3]-b[1])/now>=.12*Math.min(...size))res=now;
  movePlaceCamera(ol.extent.getCenter(b),res);return true;
 }
 function keepCloseToDot(point,usual){
  const size=realMap.getSize(),now=view.getResolution(),at=nearestPoint(point.getGeometry().getCoordinates(),view),c=view.getCenter();
  if(!size||!(usual>0)||now>usual*1.005)return false;
  const x=Math.abs(at[0]-c[0])/now/size[0],y=Math.abs(at[1]-c[1])/now/size[1];
  if(x<.46&&y<.46){view.cancelAnimations();return true;}
  movePlaceCamera(at,x<2&&y<2?now:Math.min(usual,Math.max(now,view.getResolutionForZoom(10))));return true;
 }
 // Outlines that arrive after a case was opened: frame it again, if the map hasn't been moved since.
 function reframePlace(){
  const last=placeCamera;placeCamera=null;
  if(!last||last.id!==(sidebarFocus?.id||selectedEvent)||!placeOf(last.a,last.key))return;
  const s=view.getState(),moving=view.getAnimating(),center=moving&&s.nextCenter||s.center,res=moving&&s.nextResolution||s.resolution;
  if(Math.abs(res/last.res-1)<.01&&Math.hypot(center[0]-last.center[0],center[1]-last.center[1])<4*res)fitSelectedRecord(last.a,last.siteKey);
 }
 function rememberPlaceCamera(a,siteKey,key){
  if(surpriseCameraSample||!placeOutlinesURL||placeByKey.size)return;
  const s=view.getState(),moving=view.getAnimating();
  placeCamera={a,siteKey,key,id:a.id,center:(moving&&s.nextCenter||s.center).slice(),res:moving&&s.nextResolution||s.resolution};
 }
 // Fetch quietly soon after the map is up, so the first title click can use the shapes.
 const placeTimer=setTimeout(()=>{loadPlaces();loadCountryShapes()},2500);cleanup.push(()=>clearTimeout(placeTimer));
 function comparisonMarkerStyle(f,res,selected=false,row=null){
  const diamond=f.get('comparison')==='unverified',r=res>12000?3:res>1500?4:5;
  const shape={points:4,radius:r+(diamond?1.8:2.5),angle:diamond?0:Math.PI/4};
  const marker=style('trial-comparison'+diamond+r+selected,{image:new ol.style.RegularShape({...shape,fill:fill(diamond?'#dc289e':'#3675ef'),stroke:stroke('#fff',1.35)}),zIndex:selected?61:18});
  if(!selected)return marker;
  // Keep a white keyline between the original fill and the blue selection outline.
  const extra=pointPulseExtra(row);
  if(extra>0)return [new ol.style.Style({image:new ol.style.RegularShape({...shape,stroke:stroke(tone(palette.selection),5.5+extra*.6)}),zIndex:60}),marker];
  return [style('trial-comparison-outline'+diamond+r,{image:new ol.style.RegularShape({...shape,stroke:stroke(tone(palette.selection),5.5)}),zIndex:60}),marker];
 }
 function eventStyle(f,res){
  if(historyLens&&!historyLens.showsBase(f))return;
  const key=f.get('key'),kind=f.get('kind');
  if(kind==='point'&&editorialFilter==='film')return; // its picture stands in for it
  if(f.get('proposedOnly')&&eventTime.value!=='proposed')return;
  if(!allowedKeys.has(key)){if(kind==='region'&&res<4000)return style('reference-region',{fill:fill('rgba(0,0,0,0)'),zIndex:1});return;}
  if(kind==='point'){
   const local=localPointKeys.has(key),r=res>12000?3:res>1500?4:5;
   if(f.get('comparison'))return comparisonMarkerStyle(f,res);
   const standing=standingPointKeys.has(key)&&data.some(a=>recentStanding(a)&&visible(a)&&matchesPoint(a,key));
   if((programmeFocus||relatedVisible())&&f.get('wwviewsContext'))return style('wwviews-context'+r,{image:new ol.style.Circle({radius:r+1,fill:fill('#fff'),stroke:new ol.style.Stroke({color:'#101714',width:1.6,lineDash:[2,2]})}),zIndex:10});
   if(placeReplacesDot(key,res))return;
   const strongerOutline=!!programmeFocus&&!standing&&!local;
   return style('dot'+local+r+standing+strongerOutline,{image:new ol.style.Circle({radius:standing?goldRadius(res):r,fill:fill(tone(standing?palette.standing:local?palette.local:palette.venue)),stroke:markerOutlines==='white'?stroke('#fff',1):markerOutlines?stroke(standing?tone(palette.standingEdge):!local?'#000':'#fff',standing?1:strongerOutline?1.5:!local?.25:1):undefined}),zIndex:standing?30:10});
  }
  if(eventTime.value==='proposed')return traceCountry(style('proposed-area',{fill:fill('rgba(90,90,90,.06)'),stroke:new ol.style.Stroke({color:'#666',width:1.5,lineDash:[5,4]}),zIndex:1}),f,res);
  if(f.get('municipalityBoundary'))return style('municipality-boundary',{fill:fill(tone(palette.national,.08)),stroke:stroke(tone(palette.national,.8),1.2),zIndex:2});
  const alpha=kind==='country'&&groundShows(res)?0:coverageAlpha(res);
  const shade=style('coverage'+kind+alpha,{fill:fill(kind==='country'?tone(palette.national,alpha):tone(palette.regional,alpha*.2)),stroke:kind==='region'?stroke(tone(palette.regional,res>100?.65:.45),1):undefined,zIndex:kind==='country'?0:1});
  const styles=[shade];
  if(kind==='region'&&res>600&&hatch)styles.push(style('regional-hatch',{fill:fill(hatch),zIndex:2}));
  if(editorialFilter!=='film'&&standingAreaKeys.has(key)&&data.some(a=>a.map_key===key&&recentStanding(a)&&visible(a))){
   if(!standingAreaStyles.has(f)||standingAreaStyles.get(f).getImage().getRadius()!==goldRadius(res)){
    const geometry=f.getGeometry(),polygons=geometry.getType()==='MultiPolygon'?geometry.getPolygons():[geometry];
    const polygon=polygons.reduce((a,b)=>a.getArea()>b.getArea()?a:b);
    const center=(pointFeatures.get(goldHomes.get(key))?.getGeometry()||polygon.getInteriorPoint()).getCoordinates().slice(0,2);
    standingAreaStyles.set(f,new ol.style.Style({geometry:new ol.geom.Point(center),image:new ol.style.Circle({radius:goldRadius(res),fill:fill(tone(palette.standing)),stroke:markerOutlines==='white'?stroke('#fff',1):markerOutlines?stroke(tone(palette.standingEdge),1):undefined}),zIndex:30}));
   }
   styles.push(standingAreaStyles.get(f));
  }
  return styles.length===1?shade:styles;
 }
 eventLayer=new ol.layer.Vector({source:eventSource,style:eventStyle});
 eventLayer.on('change',()=>{tint.changed();fallback.changed()});
 // Keep the stroke's inner edge fixed so only the blue outline pulses.
 function goldFocusStyle(res,geometry,animate=false){
  const elapsed=performance.now()-pulseStart;
  const extra=animate&&!reduced()&&elapsed>=0&&elapsed<selectionPulseDuration?3.5*Math.sin(elapsed/selectionPulseCycle*Math.PI)**2:0;
  return new ol.style.Style({geometry,image:new ol.style.Circle({radius:goldRadius(res)+extra/2,fill:fill(tone(palette.standing)),stroke:stroke(tone(palette.selection),2.5*selectedOutline+extra)}),zIndex:60});
 }
 function ordinaryFocusStyle(res,row,geometry,zIndex){
  return new ol.style.Style({geometry,image:new ol.style.Circle({radius:goldRadius(res)+1.5+.7*pointPulseExtra(row),fill:fill(tone(palette.selection)),stroke:stroke('#fff',1.5*selectedOutline)}),zIndex});
 }
 function relatedFocusStyle(radius){return new ol.style.Style({image:new ol.style.Circle({radius,fill:fill('#fff'),stroke:new ol.style.Stroke({color:tone(palette.selection),width:2.3,lineDash:[3,2]})}),zIndex:60});}
 function cardOwnsAreaOutline(row,key,kind){
  if(kind==='country')return row.level==='national'&&key==='country:'+row.country_code;
  if(kind==='point')return false;
  return key===recordRegionBoundary(row)||key===row.map_key;
 }
 // A temporary screen-size locator for outlines that collapse at globe scale.
 // Style an existing polygon; never add a marker feature or a new hit target.
 const tinyRegionAnchors=new WeakMap();
 function compactRegion(feature,res,allowCountry=false){
  const kind=feature?.get('kind');
  if((kind!=='region'&&!(allowCountry&&kind==='country'))||!(res>0))return false;
  const shape=feature.getGeometry(),type=shape.getType();
  if(type!=='Polygon'&&type!=='MultiPolygon')return false;
  const [x0,y0,x1,y1]=shape.getExtent(),span=Math.max(x1-x0,y1-y0);
  return span>0&&span/res<18;
 }
 // Use the geometry the card owns, not its level label. A local municipality
 // can have an exact boundary; a meeting point still takes the dot path.
 function compactAreaForCard(feature,res,row){
  return !!row&&compactRegion(feature,res)&&cardOwnsAreaOutline(row,feature.get('key'),'region');
 }
 function cardHasMeetingDot(row){
  return !!row&&[...(recordPointKeys.get(row.id)||[])].some(key=>allowedKeys.has(key));
 }
 function withTinyRegionCue(outlines,feature,res,row){
  const kind=feature?.get('kind'),key=feature?.get('key');
  if(!row||!compactRegion(feature,res,true)||!cardOwnsAreaOutline(row,key,kind)||cardHasMeetingDot(row))return outlines;
  const shape=feature.getGeometry(),type=shape.getType();
  let anchor=tinyRegionAnchors.get(feature);
  if(!anchor){
   const polygon=type==='MultiPolygon'?shape.getPolygons().reduce((a,b)=>a.getArea()>=b.getArea()?a:b):shape;
   const center=polygon.getInteriorPoint().getCoordinates().slice(0,2);
   if(!center.every(Number.isFinite))return outlines;
   anchor=new ol.geom.Point(center);
   tinyRegionAnchors.set(feature,anchor);
  }
  // A visual cue only, not a meeting-place pin or a new clickable feature.
  // The basemap still shows the unaltered remit boundary beneath it.
  if(goldHomes.has(key)&&goldAreaShown(key))return goldFocusStyle(res,pointFeatures.get(goldHomes.get(key))?.getGeometry()||anchor,row.id===pointPulseId);
  return ordinaryFocusStyle(res,row,anchor,65);
 }
 let scrollRecord=null;
 let rev21Lit=false;
 selectedLayer=new ol.layer.Vector({source:eventSource,style:(f,res)=>{
  if(rev21Lit&&f.get('kind')==='country'&&rev21HubCountries.has(f.get('key'))){
   return style('rev21-hub-context',{fill:fill('rgba(108,64,158,.27)'),stroke:new ol.style.Stroke({color:'#5e3788',width:1.65,lineDash:[5,3]}),zIndex:70});
  }
  const scrolling=!sidebarFocus&&!selectedEvent&&scrollRecord;
  if(f.get('key')===EU_SCOPE){
   const row=scrolling||data.find(a=>a.id===(sidebarFocus?.id||selectedEvent));
   if(!(isEuWidePanel(row)&&visible(row))&&(active!==EU_SCOPE||selectedEvent))return;
   const extra=isEuWidePanel(row)?pointPulseExtra(row):0;
   return [new ol.style.Style({stroke:stroke('#fff',3.2+extra*.4),zIndex:54}),
    new ol.style.Style({stroke:stroke(tone(palette.selection),2+extra*.35),zIndex:55})];
  }
  const localScroll=scrolling&&!programmeFocus&&searchLocalSite(scrollRecord,norm(search.value).trim());
  if(scrolling&&(localScroll?f.get('key')===localScroll.key:(matchesMarker(scrollRecord,f.get('key'))||cardOwnsAreaOutline(scrollRecord,f.get('key'),f.get('kind'))))){
   const geometry=f.get('kind')==='point'||!allowedKeys.has(f.get('key'))?undefined:standingAreaStyles.get(f)?.getGeometry();
   if((f.get('kind')==='point'||geometry)&&recentStanding(scrollRecord)&&visible(scrollRecord)&&matchesMarker(scrollRecord,f.get('key')))return goldFocusStyle(res,geometry,scrollRecord.id===pointPulseId);
   if(f.get('kind')==='point'&&f.get('comparison'))return comparisonMarkerStyle(f,res,true,scrollRecord);
   if(f.get('kind')==='point'&&f.get('wwviewsContext'))return relatedFocusStyle(goldRadius(res)+1+pointPulseExtra(scrollRecord));
   if(f.get('kind')==='point'||geometry)return ordinaryFocusStyle(res,scrollRecord,geometry,60);
   const hasDot=cardHasMeetingDot(scrollRecord);
   const extra=hasDot?0:pointPulseExtra(scrollRecord);
   // Detailed labels can replace passive country context, not an event's only cue.
   if(f.get('kind')==='country'&&useDetailCountryLabels(res)&&hasDot)return;
   return withTinyRegionCue([new ol.style.Style({stroke:stroke('#fff',3+extra*.5),zIndex:59}),
    new ol.style.Style({stroke:stroke(tone(palette.selection),1.7+extra*.45),zIndex:60})],f,res,scrollRecord);
  }
  const point=f.get('kind')==='point';
  // Scrolling focuses a card's marker instead of also lighting the cached selection.
  // An area's outline can still show the current result scope.
  if(scrolling&&point)return;
  if(!(point?allowedKeys:selectableKeys).has(f.get('key')))return;
  const selectedRow=data.find(a=>a.id===(sidebarFocus?.id||selectedEvent));
  const key=f.get('key'),marker=point||!allowedKeys.has(key)?null:standingAreaStyles.get(f);
  const selectedGold=!scrolling&&(selectedRow
   ?recentStanding(selectedRow)&&visible(selectedRow)&&matchesMarker(selectedRow,key)
   :key===(point?selectionPoint:selectionKey)&&(point?standingPointKeys.has(key):!!marker)&&data.some(a=>recentStanding(a)&&visible(a)&&matchesMarker(a,key)));
  if(selectedGold&&(point||marker)){
   const ring=goldFocusStyle(res,marker?.getGeometry(),!!selectedRow&&selectedRow.id===pointPulseId);
   return point||f.get('kind')==='country'&&useDetailCountryLabels(res)?ring:[new ol.style.Style({stroke:stroke(tone(palette.selection),1)}),ring];
  }
  if(f.get('key')!==(point?selectionPoint:selectionKey)&&!( !point&&selectionCountryKeys.has(f.get('key'))))return;
  if(point){if(f.get('comparison'))return comparisonMarkerStyle(f,res,true,selectedRow);if(f.get('wwviewsContext'))return relatedFocusStyle(goldRadius(res)+1+pointPulseExtra(selectedRow));return ordinaryFocusStyle(res,selectedRow,undefined,40);}
  const hasDot=cardHasMeetingDot(selectedRow);
  const areaIsCardCue=selectedRow&&cardOwnsAreaOutline(selectedRow,key,f.get('kind'))&&!hasDot;
  const elapsed=performance.now()-pulseStart;
  const explicitCountryCue=!selectedRow&&pointPulseId===null&&elapsed>=0&&elapsed<(reduced()?850:selectionPulseDuration)&&
   (active===key||key==='country:GBR'&&active==='uk:GBR');
  if(f.get('kind')==='country'&&useDetailCountryLabels(res)&&!areaIsCardCue&&!explicitCountryCue)return;
  const ukScopeOutline=key==='country:GBR'&&selectionPoint==='uk:GBR'&&!selectedEvent;
  // A filter outline stays quiet when a different card or its meeting dot is pulsing.
  const extra=scrolling?0:areaIsCardCue?pointPulseExtra(selectedRow):(!selectedRow&&!reduced()&&elapsed>=0&&elapsed<selectionPulseDuration?5*Math.sin(elapsed/selectionPulseCycle*Math.PI)**2:0);
  return withTinyRegionCue([new ol.style.Style({stroke:stroke('#fff',(ukScopeOutline?3.2:3)+extra*.5),zIndex:59}),new ol.style.Style({stroke:stroke(tone(palette.selection),(ukScopeOutline?2:1.7)+extra*.45),zIndex:60})],f,res,selectedRow);
 }});
 const selectedMarkerStyle=selectedLayer.getStyle();
 // A country's or the EU's line goes under the dots; everything else chosen stays above them.
 const wideArea=f=>f.get('kind')==='country'||f.get('key')===EU_SCOPE;
 const chosenPart=dots=>(f,res)=>{
  const styles=chosenStyle(f,res);
  return wideArea(f)?[styles].flat().filter(s=>s&&!!s.getImage()===dots):dots?styles:undefined;
 };
 const chosenStyle=(f,res)=>{
  if(f.get('kind')!=='point')return traceCountry(selectedMarkerStyle(f,res),f,res);
  if(placeHidesFocus(f.get('key'),res)||dotOutsidePick(f.get('key'),res))return;
  const painted=selectedMarkerStyle(f,res);
  return painted&&goldDotAt(f.get('key'))?goldFocusStyle(res,undefined,pointPulseId!==null):painted;
 };
 selectedLayer.setStyle(chosenPart(true));
 const wideAreaSource=new ol.source.Vector({features:eventFeatures.filter(wideArea),wrapX:true});
 function wideAreaLayer(selection){
  const layer=new ol.layer.Vector({source:wideAreaSource,style:chosenPart(false)});
  selection.on('change',()=>layer.changed());return layer;
 }
 // The dots are drawn once more over that line, only while there is one.
 const dotSource=new ol.source.Vector({features:eventFeatures.filter(f=>f.get('kind')==='point'),wrapX:true});
 const lineCues=new Set(),dotLayers=[];
 let dotsRaised=false;
 function raiseDots(){
  const row=scrollRecord||data.find(a=>a.id===(sidebarFocus?.id||selectedEvent));
  const lit=lineCues.size>0||active===EU_SCOPE||selectionCountryKeys.size>0||selectionKey.startsWith('country:')||!!row&&(row.level==='national'||isEuWidePanel(row));
  if(lit!==dotsRaised){dotsRaised=lit;for(const layer of dotLayers)layer.changed();}
 }
 function lineCue(owner,on){lineCues[on?'add':'delete'](owner);raiseDots();}
 function raisedDotLayer(){
  const layer=new ol.layer.Vector({source:dotSource,style:(f,res)=>dotsRaised?eventStyle(f,res):undefined});
  eventLayer.on('change',()=>layer.changed());dotLayers.push(layer);return layer;
 }
 selectedLayer.on('change',raiseDots);
 const wideAreaLines=wideAreaLayer(selectedLayer);
 const goldTopSource=new ol.source.Vector({features:eventFeatures.filter(f=>f.get('kind')==='point'||standingAreaKeys.has(f.get('key'))),wrapX:true});
 function goldTopStyle(f,res){
  const key=f.get('key'),point=f.get('kind')==='point',area=!point&&goldAreaShown(key);
  if(!point&&!area)return;
  const row=sidebarFocus?.id||selectedEvent||scrollRecord?.id;
  if(area||key===selectionPoint||row&&recordPointKeys.get(row)?.has(key)){
   const chosen=[chosenStyle(f,res)].flat().find(s=>s&&(point||s.getGeometry()&&s.getImage()));
   if(chosen)return chosen;
  }
  if(point&&!standingPointKeys.has(key))return;
  const gold=[eventStyle(f,res)].flat().at(-1);
  return gold?.getZIndex()===30?gold:undefined;
 }
 function goldTopLayer(events,selection){
  const layer=new ol.layer.Vector({source:goldTopSource,style:goldTopStyle});
  for(const below of [events,selection])below.on('change',()=>layer.changed());
  return layer;
 }
 const goldTop=goldTopLayer(eventLayer,selectedLayer);
 selectedLayer.on('change',()=>placeSelection.changed());eventLayer.on('change',()=>placeLayer.changed());
 selectedLayer.on('change',()=>queueMicrotask(syncPlaceNote));view.on('change:resolution',syncPlaceNote);
 // A note about a chosen case is hidden while that case's place is out of view.
 function chosenPlaceInView(row){
  const size=realMap?.getSize();if(!size)return true;
  const bounds=view.calculateExtent(size),keys=pointFeatures.has(sidebarFocus?.key)?[sidebarFocus.key]:[...(recordPointKeys.get(row.id)||[])];
  if(keys.length)return keys.some(key=>ol.extent.containsCoordinate(bounds,nearestPoint(pointFeatures.get(key).getGeometry().getCoordinates(),view)));
  const area=regionBoundaryFeatures.get(recordRegionBoundary(row)),codes=countryCodesFor(row).map(c=>'country:'+c);
  const areas=area?[area]:eventFeatures.filter(f=>f.get('key')===row.map_key||codes.includes(f.get('key')));
  return !areas.length||areas.some(f=>ol.extent.intersects(bounds,nearestBounds(f.getGeometry().getExtent(),view)));
 }
 function syncAwayNote(){
  const note=pick('sidebar-location-note'),row=note&&data.find(a=>a.id===(sidebarFocus?.id||selectedEvent));
  if(note)note.hidden=row?!chosenPlaceInView(row):/^Selected\b/.test(note.textContent)&&(!active||!data.some(a=>visible(a)&&matchesArea(a,active)));
 }
 // Does the map itself show what is chosen, with a dot or a line in view?
 function choiceOnMap(row){
  const size=realMap?.getSize();if(!size)return false;
  const res=view.getResolution(),bounds=view.calculateExtent(size),area=active==='uk:GBR'?'country:GBR':active;
  const inView=key=>ol.extent.containsCoordinate(bounds,nearestPoint(pointFeatures.get(key).getGeometry().getCoordinates(),view));
  const keys=row?(pointFeatures.has(sidebarFocus?.key)?[sidebarFocus.key]:[...(recordPointKeys.get(row.id)||[])]):pointFeatures.has(area)?[area]:[];
  if(keys.some(key=>allowedKeys.has(key)&&inView(key)))return true;
  if(!row&&area?.startsWith('country:'))return true; // its name on the map is underlined
  const corners=[[0,1],[2,1],[2,3],[0,3]].map(([x,y])=>nearestCoordinate([bounds[x],bounds[y]]));
  return eventFeatures.some(f=>{
   if(f.get('kind')==='point')return false;
   const line=[chosenStyle(f,res)].flat().find(Boolean);if(!line)return false;
   const shape=line.getGeometry()||f.getGeometry();
   return ol.extent.intersects(bounds,nearestBounds(shape.getExtent(),view))&&!corners.every(c=>shape.intersectsCoordinate(c));
  });
 }
 // "Selected: ..." is there to be read aloud; it shows only when nothing else marks the choice.
 function syncUnseenNote(){
  const note=pick('sidebar-location-note');if(!note)return;
  const row=data.find(a=>a.id===(sidebarFocus?.id||selectedEvent));
  note.classList.toggle('note-unseen',/^Selected:/.test(note.textContent)&&choiceOnMap(row));
 }
 let watchedNote=null;
 const noteWatcher=new MutationObserver(syncUnseenNote);cleanup.push(()=>noteWatcher.disconnect());
 observe(MutationObserver,()=>{
  const note=pick('sidebar-location-note');if(note===watchedNote)return;
  noteWatcher.disconnect();watchedNote=note;if(note){noteWatcher.observe(note,{childList:true,characterData:true,subtree:true});syncUnseenNote();}
 },stage.parentNode,{childList:true});
 selectedLayer.on('change',()=>queueMicrotask(syncAwayNote));
 selectedLayer.on('postrender',()=>{if(!reduced()&&performance.now()-pulseStart<selectionPulseDuration)selectedLayer.changed()});
 const syncRev21Hubs=()=>{
  const button=list.querySelector('.sidebar-event-select[data-event-id="proposal-101-demands-rev21"]');
  const card=button?.closest('.case');
  const open=!!card&&(collapsedCards?button.getAttribute('aria-expanded')==='true':selectedEvent==='proposal-101-demands-rev21');
  if(open!==rev21Lit){rev21Lit=open;selectedLayer.changed();}
 };
 observe(MutationObserver,syncRev21Hubs,list,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-expanded']});
 syncRev21Hubs();
 const hoverSource=new ol.source.Vector({wrapX:true});
 const hoverOutlineStyle=[style('hover-halo',{stroke:stroke('#fffefb',3)}),style('hover-outline',{stroke:stroke('#111111',1.5)})];
 const hoverLayer=new ol.layer.Vector({source:hoverSource,style:(f,res)=>traceCountry(hoverOutlineStyle,f,res)});
 let hoveredRegion=null;
 function featureCountry(feature){
  const key=feature?.get('key')||'';
  if(key==='uk:GBR')return 'GBR';
  return key.split(':')[1]||null;
 }
 function setHoveredRegion(feature){
  const target=feature&&feature.get('kind')!=='point'&&(feature.get('kind')==='place'||(feature.get('kind')==='country'?selectableKeys:allowedKeys).has(feature.get('key')))?feature:null;
  if(target===hoveredRegion)return;
  hoveredRegion=target;hoverSource.clear();lineCue(hoverLayer,target?.get('kind')==='country');
  if(target)hoverSource.addFeature(target);
 }
 const imperialScale=new ol.control.ScaleLine({units:'imperial'});imperialScale.element.classList.add('imperial-scale');
 realMap=new ol.Map({target:container,layers:[fallback,ground,tint,base,northAmericaReferenceLayer(),localLabels,placeLayer,eventLayer,hoverLayer,wideAreaLines,raisedDotLayer(),placeSelection,selectedLayer,goldTop],view,pixelRatio:mapPixelRatio,controls:ol.control.defaults.defaults({attributionOptions:{collapsible:false}}).extend([new ol.control.ScaleLine({units:'metric'}),imperialScale])});
 realMap.on('moveend',syncAwayNote);realMap.on('moveend',syncUnseenNote);
 // Scan actual country rings inside the current viewport, including holes.
 // Return interior candidates with room for the label, not a fixed centroid.
 function polygonCountryLabelCandidates(rings,bounds,labelWidth=0){
  if(!rings.length)return [];
  const outer=rings[0],ys=outer.map(p=>p[1]);
  const bottom=Math.max(bounds[1],Math.min(...ys)),top=Math.min(bounds[3],Math.max(...ys));
  if(!(top>bottom))return [];
  const result=[];
  for(const fraction of [.5,.375,.625,.25,.75,.125,.875,.05,.95]){
   const y=bottom+(top-bottom)*fraction,xs=[];
   for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j],b=ring[i];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));
   }
   xs.sort((a,b)=>a-b);
   for(let i=0;i+1<xs.length;i+=2){
    const left=Math.max(bounds[0],xs[i]+labelWidth/2),right=Math.min(bounds[2],xs[i+1]-labelWidth/2);
    if(right<left)continue;
    for(const q of [.5,.25,.75])result.push({position:[left+(right-left)*q,y],score:(right-left+labelWidth)*(1-.25*Math.abs(fraction-.5))*(q===.5?1:.92)});
   }
  }
  return result.sort((a,b)=>b.score-a.score);
 }
 const countryLabelAnchors=eventFeatures.filter(f=>f.get('kind')==='country'&&countryCodes.has(featureCountry(f))).map(f=>{
  const g=f.getGeometry(),polygons=g.getType()==='MultiPolygon'?g.getPolygons():[g];
  const code=featureCountry(f),name=countryName(code);
  const alpha2=alpha2ByCountry[code];if(alpha2)countryLabelCodes.add(alpha2);
  for(const alias of [name,...(countryTileAliases[code]||[])])countryLabelNames.add(norm(alias));
  return {feature:f,code,name,polygons,area:g.getArea()};
 }).sort((a,b)=>b.area-a.area);
 function scopeChipButton(label,name,className){
  const button=document.createElement('button');button.type='button';button.className=className;button.hidden=true;
  const face=document.createElement('span');face.textContent=label;button.append(face);
  button.setAttribute('aria-label','Show '+name);button.title=name;
  return button;
 }
 function scopeChipPose(zoom,reduce=false){
  const ready=zoom>=3.2,fullZoom=3.85;
  if(reduce)return {opacity:ready?1:0,scale:1,ready};
  const phase=Math.max(0,Math.min(1,(zoom-2.25)/(fullZoom-2.25)));
  const opacity=phase*phase*(3-2*phase);
  const scale=zoom<fullZoom ? .38+.62*phase : 1;
  return {opacity,scale,ready};
 }
 function updateScopeChip(button,pose,inView){
  const hidden=!inView||!(pose.opacity>0),disabled=hidden||!pose.ready;
  if(button.hidden!==hidden)button.hidden=hidden;
  if(button.disabled!==disabled)button.disabled=disabled;
  if(hidden)return;
  const opacity=pose.opacity.toFixed(3),scale=pose.scale.toFixed(3);
  if(button.style.getPropertyValue('--scope-chip-opacity')!==opacity)button.style.setProperty('--scope-chip-opacity',opacity);
  if(button.style.getPropertyValue('--scope-chip-scale')!==scale)button.style.setProperty('--scope-chip-scale',scale);
 }
 function installUKCallout(targetMap,isDetail){
  const button=scopeChipButton('UK','UK-wide activity','uk-map-callout');
  const position=forward(UK_CHIP_LONLAT);
  const overlay=new ol.Overlay({element:button,position,positioning:'center-center',stopEvent:true,className:'ol-overlay-container ol-selectable scope-chip-overlay'});
  targetMap.addOverlay(overlay);
  const update=()=>{
   const v=targetMap.getView(),size=targetMap.getSize();
   const pose=scopeChipPose(v.getZoom(),reduced());
   const at=nearestPoint(position,v);
   if(overlay.getPosition()[0]!==at[0])overlay.setPosition(at);
   updateScopeChip(button,pose,!!size&&pose.opacity>0&&ol.extent.containsCoordinate(v.calculateExtent(size),at)&&data.some(a=>discoverable(a)&&timeMatches(a)&&a.country_code==='GBR'&&a.level==='national'));
  };
  button.onclick=e=>{
   crumb(e,'place');
   level.value='all';search.value='';
   if(isDetail)selectDetailArea(new ol.Feature({key:'uk:GBR',kind:'country',name:'UK-wide activity'}));
   else choose('uk:GBR');
   fitScopeChip(targetMap,'uk:GBR');
  };
  targetMap.on('postrender',update);eventTime.addEventListener('change',update);level.addEventListener('change',update);
  return {button,position};
 }
 function fixedChipBox(size,pixel,touch){
  if(!pixel||pixel.some((n,i)=>!Number.isFinite(n)||n<0||n>size[i]))return null;
  // Reserve the entire target (plus a small margin) for country label placement.
  const [x,y]=pixel,rx=touch?24:18,ry=touch?24:13;
  return [x-rx,y-ry,x+rx,y+ry];
 }
 function installScopePreview(targetMap,selectionLayer){
  const previewSource=new ol.source.Vector({wrapX:true});
  const previewLayer=new ol.layer.Vector({source:previewSource});
  const layers=targetMap.getLayers(),selectionIndex=layers.getArray().indexOf(selectionLayer);
  layers.insertAt(selectionIndex,previewLayer);
  const options={
   EU:{key:EU_SCOPE,styles:[new ol.style.Style({stroke:stroke('#fff',1.6)}),new ol.style.Style({stroke:stroke(tone(palette.selection),1)})]},
   UK:{key:'country:GBR',styles:[new ol.style.Style({stroke:stroke('#fff',1.6875)}),new ol.style.Style({stroke:stroke(tone(palette.selection),.9375)})]}
  };
  let hovered=null,focused=null,shown=null;
  function sync(){
   if(hovered&&(hovered.button.hidden||hovered.button.disabled))hovered=null;
   if(focused&&(focused.button.hidden||focused.button.disabled))focused=null;
   const chip=hovered||focused;
   const alreadySelected=chip?.label==='EU'?active===EU_SCOPE:chip?.label==='UK'&&(active==='uk:GBR'||active==='country:GBR');
   const next=alreadySelected?null:chip;
   if(next===shown)return;
   shown=next;previewSource.clear();lineCue(previewLayer,!!shown);
   if(!shown)return;
   const option=options[shown.label],feature=shown.feature||eventFeatures.find(f=>f.get('key')===option?.key);
   if(feature){previewLayer.setStyle((f,res)=>traceCountry(option?.styles||hoverOutlineStyle,f,res));previewSource.addFeature(feature);}
  }
  function bind(button,label,feature=null){
   const chip={button,label,feature};
   button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hovered=chip;sync();}});
   const leave=()=>{if(hovered===chip){hovered=null;sync();}};
   button.addEventListener('pointerleave',leave);
   button.addEventListener('pointercancel',leave);
   button.addEventListener('focus',()=>{if(button.matches(':focus-visible')){focused=chip;sync();}});
   button.addEventListener('blur',()=>{if(focused===chip){focused=null;sync();}});
  }
  return {bind,sync};
 }
 // Sidebar country buttons change the camera only. Unlike a drag, this action does
 // not request a new set of viewport results.
 const countryCameraMoves=new WeakMap();
 function consumeCountryCameraMove(map){
  return countryCameraMoves.delete(map);
 }
 function countryLabelExtent(anchor){
  const {code,feature,polygons}=anchor;
  const bounds=feature.getGeometry().getExtent();
  if(code==='FRA'){
   // Use the actual European polygons so the fit includes Corsica.
   const metro=[...forward([-7,40]),...forward([11,52])],fit=ol.extent.createEmpty();
   for(const p of polygons)if(ol.extent.intersects(metro,p.getExtent()))ol.extent.extend(fit,p.getExtent());
   if(fit.every(Number.isFinite))return fit;
  }
  if(bounds[2]-bounds[0]<.95*(extent[2]-extent[0]))return bounds;
  // A small island across the date line should not make this a world fit.
  // The basemap does not wrap; keep the primary side in its native frame.
  const primary=polygons.reduce((a,b)=>b.getArea()>a.getArea()?b:a);
  const side=Math.sign(ol.extent.getCenter(primary.getExtent())[0]);
  const near=ol.extent.createEmpty();
  for(const p of polygons)if(Math.sign(ol.extent.getCenter(p.getExtent())[0])===side)ol.extent.extend(near,p.getExtent());
  return near;
 }
 function fitCountryLabel(map,anchor){
  return fitSidebarGeometry(map,countryLabelExtent(anchor));
 }
 function fitSidebarGeometry(map,bounds){
  if(!bounds.every(Number.isFinite))return false;
  map.updateSize();
  const size=map.getSize();
  if(!size||size.some(n=>n<12))return false;
  const v=map.getView(),pad=Math.min(compactMap?26:42,Math.floor(Math.min(...size)/5));
  v.cancelAnimations();
  const move={};countryCameraMoves.set(map,move);
  v.fit(nearestBounds(bounds,v),{size,padding:[pad,pad,pad,pad],maxZoom:13,duration:reduced()?0:350,
   callback:ok=>{if(!ok&&countryCameraMoves.get(map)===move)countryCameraMoves.delete(map)}});
  return true;
 }
 const euDisplayBounds=[...forward([-32,27]),...forward([35,72])];
 // Keep the EU chip's initial frame on Europe, including Cyprus.
 const euChipBounds=[...forward([-11.5,34.25]),...forward([35.4,70.65])];
 function fitScopeChip(map,key){
  const uk=key==='uk:GBR'?countryLabelAnchors.find(a=>a.code==='GBR'):null;
  const bounds=key===EU_SCOPE?euChipBounds:uk?countryLabelExtent(uk):null;
  if(bounds&&fitSidebarGeometry(map,bounds)){
   const note=pick('sidebar-location-note');
   if(note)note.textContent=key===EU_SCOPE?'Showing EU-wide panels.':'Showing UK-wide activity.';
  }
 }
 // OpenLayers ignores input that starts on a label, box or button above the map.
 // Hand the wheel, pinches and drags on to the map; a plain click stays with the label.
 function passInputToMap(map){
  const viewport=map.getViewport(),floats='.ol-overlaycontainer-stopevent';
  let press=null,onFloat=false;
  // Something with its own scroll bar keeps its own scrolling.
  const scrolls=el=>{
   for(;el&&el!==viewport;el=el.parentElement)if(el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY))return true;
   return false;
  };
  viewport.addEventListener('wheel',e=>{
   if(e.defaultPrevented||!e.target.closest?.(floats)||scrolls(e.target))return;
   e.preventDefault();viewport.dispatchEvent(new WheelEvent('wheel',e));
  },{passive:false});
  viewport.addEventListener('pointerdown',e=>{
   if(!e.isTrusted)return;
   const float=e.target.closest?.(floats)&&!e.target.closest('.ol-control')&&!scrolls(e.target);
   if(e.isPrimary){onFloat=!!e.target.closest?.(floats);press=float?{id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}:null;}
   if(float)viewport.dispatchEvent(new PointerEvent('pointerdown',e));
  });
  scopedListen(root.ownerDocument,'pointermove',e=>{if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>6)press.moved=true;});
  // Letting go after a drag isn't a click on the label it began on.
  viewport.addEventListener('click',e=>{if(e.detail&&press?.moved&&e.target.closest?.(floats)){e.preventDefault();e.stopPropagation();}press=null;},true);
  // Nor is a click on a label a click on the map beneath it.
  map.on(['click','singleclick','dblclick'],()=>!onFloat);
 }
 passInputToMap(realMap);
 const noteStyle=document.createElement('style');
 noteStyle.textContent=`:where([data-dwp-map]) #sidebar-location-note{pointer-events:none}
.dwp-map-standalone .map-shell>:is(.basemap-status,#sidebar-location-note):not([hidden],:empty){background:rgba(255,254,251,.7)!important;color:#16291f;text-shadow:0 0 3px #fffefb,0 0 3px #fffefb}
#sidebar-location-note.note-unseen{position:absolute!important;width:1px!important;height:1px!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;clip-path:inset(50%);white-space:nowrap}`;root.append(noteStyle);
 function installCountryLabels(targetMap,selectionLayer,isDetail=false){
  // Release a pending camera-only move when the person takes over the map.
  for(const type of ['pointerdown','wheel','keydown'])
   targetMap.getTargetElement().addEventListener(type,()=>consumeCountryCameraMove(targetMap),{passive:true,capture:true});
  const uk=installUKCallout(targetMap,isDetail);
  const euButton=scopeChipButton('EU','EU-wide citizens’ panels','eu-map-callout');
  const euAnchor=forward(EU_CHIP_LONLAT),euRows=data.filter(a=>isEuWidePanel(a)&&discoverable(a));
  const euOverlay=new ol.Overlay({element:euButton,position:euAnchor,positioning:'center-center',stopEvent:true,className:'ol-overlay-container ol-selectable scope-chip-overlay'});
  targetMap.addOverlay(euOverlay);
  const preview=installScopePreview(targetMap,selectionLayer);
  preview.bind(uk.button,'UK');preview.bind(euButton,'EU');
  euButton.onclick=e=>{
   crumb(e,'place');level.value='all';search.value='';
   if(isDetail){
    selectDetailArea(new ol.Feature({key:EU_SCOPE,kind:'scope',name:EU_TITLE}));
    list.closest('.case-panel').scrollTop=0;
   }else choose(EU_SCOPE);
   fitScopeChip(targetMap,EU_SCOPE);
  };
  const labels=countryLabelAnchors.map(anchor=>{
   const button=document.createElement('button');button.type='button';button.className='country-map-label';button.textContent=anchor.name;
   button.setAttribute('aria-label','Show all '+anchor.name+' events');
   preview.bind(button,anchor.code,anchor.feature);
   button.onclick=e=>{
    crumb(e,'place');
    level.value='all';search.value='';selectedEvent=null;sidebarFocus=null;viewPlaceKeys=null;
    if(isDetail){selectDetailArea(anchor.feature);pulseReal();}
    else{clearMapChooser();const center=view.getCenter().slice(),resolution=view.getResolution();choose('country:'+anchor.code);view.cancelAnimations();view.setCenter(center);view.setResolution(resolution);}
   };
   const overlay=new ol.Overlay({element:button,positioning:'center-center',stopEvent:true});
   targetMap.addOverlay(overlay);return {anchor,button,overlay};
  });
  let placementSignature='',candidateCache=new Map();
  const onTownName=new Set();let townNameScale=0,townNamesChecked='';
  const spot=position=>position.map(Math.round).join();
  function coversTownName(button,[x,y]){
   const half=button.offsetWidth/2;
   for(let dx=-half;dx<=half;dx+=12)if(targetMap.getFeaturesAtPixel([x+dx,y],{hitTolerance:7,
     layerFilter:l=>l instanceof ol.layer.VectorTile||l.get('dwpReferenceLayer')==='city-labels'})
    .some(f=>f.get('layer')==='place'||!f.get('layer')&&f.get('name')))return true;
   return false;
  }
  const layout=()=>{
   const size=targetMap.getSize();if(!size)return;
   const zoom=targetMap.getView().getZoom(),pose=scopeChipPose(zoom,reduced());
   const showCountries=zoom>=4;
   const showEU=pose.opacity>0&&!programmeFocus&&euRows.some(a=>timeMatches(a));
   euButton.setAttribute('aria-pressed',String(active===EU_SCOPE&&!selectedEvent));
   const touch=window.matchMedia('(pointer:coarse)').matches;
   const euAt=nearestPoint(euAnchor,targetMap.getView());
   if(euOverlay.getPosition()[0]!==euAt[0])euOverlay.setPosition(euAt);
   const euBox=showEU&&fixedChipBox(size,targetMap.getPixelFromCoordinate(euAt),touch);
   updateScopeChip(euButton,pose,!!euBox);preview.sync();
   if(!showCountries){for(const {button} of labels)button.hidden=true;preview.sync();return;}
   const bounds=targetMap.getView().calculateExtent(size),resolution=targetMap.getView().getResolution();
   const parts=worldSlices(bounds);
   const signature=bounds.join(',')+'|'+size.join(',');
   if(signature!==placementSignature){placementSignature=signature;candidateCache=new Map();}
   const boxes=[];
   // Labels must never intercept event dots (including national gold markers).
   const markerPixels=eventFeatures.filter(f=>allowedKeys.has(f.get('key'))&&(f.get('kind')==='point'||standingAreaStyles.has(f))).map(f=>targetMap.getPixelFromCoordinate(nearestPoint(f.get('kind')==='point'?f.getGeometry().getCoordinates():standingAreaStyles.get(f).getGeometry().getCoordinates(),targetMap.getView()))).filter(p=>p&&p[0]>=-10&&p[1]>=-10&&p[0]<=size[0]+10&&p[1]<=size[1]+10);
   const ukBox=!uk.button.hidden&&!uk.button.disabled&&fixedChipBox(size,targetMap.getPixelFromCoordinate(nearestPoint(uk.position,targetMap.getView())),touch);
   if(ukBox)boxes.push(ukBox);
   if(euBox&&pose.ready)boxes.push(euBox);
   for(const {anchor,button,overlay} of labels){
    const key='country:'+anchor.code,closeup=useDetailCountryLabels(resolution);
    button.classList.toggle('country-map-label-current',closeup&&(active===key||selectionCountryKeys.has(key)||selectionKey===key));
    button.classList.toggle('country-map-label-hover',closeup&&!isDetail&&hoveredRegion?.get('key')===key);
    const w=anchor.name.length*9+14,h=compactMap?44:30,worldWidth=w*resolution;let chosen=null;
    const safeRect=position=>{
     const p=targetMap.getPixelFromCoordinate(position);if(!p||onTownName.has(spot(position)))return null;
     const rect=[p[0]-w/2,p[1]-h/2,p[0]+w/2,p[1]+h/2];
     return rect[0]>=0&&rect[1]>=0&&rect[2]<=size[0]&&rect[3]<=size[1]&&!markerPixels.some(m=>m[0]+9>rect[0]&&m[0]-9<rect[2]&&m[1]+9>rect[1]&&m[1]-9<rect[3])&&!boxes.some(b=>rect[0]<b[2]&&rect[2]>b[0]&&rect[1]<b[3]&&rect[3]>b[1])?rect:null;
    };
    // Pan cheaply while an existing placement remains valid. Re-scan rings
    // only when relocation is needed, not for every country on every frame.
    const previous=overlay.getPosition(),previousRect=previous&&safeRect(previous);
    if(previousRect&&(worldWidth<=overlay.countryLabelWidth||[previous,[previous[0]-worldWidth/2,previous[1]],[previous[0]+worldWidth/2,previous[1]]].every(p=>anchor.feature.getGeometry().intersectsCoordinate([p[0]+worldOffset(p[0],0),p[1]]))))chosen={rect:previousRect,position:previous};
    if(!chosen){
     if(!candidateCache.has(anchor.code)){
      const inset=[bounds[0]+worldWidth/2,bounds[1]+h/2*resolution,bounds[2]-worldWidth/2,bounds[3]-h/2*resolution];
      const candidates=inset[0]<inset[2]&&inset[1]<inset[3]?parts.flatMap(({bounds:part,dx})=>{
       const scan=ol.extent.getIntersection(part,translateBounds(inset,-dx));
       if(ol.extent.isEmpty(scan))return [];
       return anchor.polygons.filter(p=>ol.extent.intersects(scan,p.getExtent())).flatMap(p=>polygonCountryLabelCandidates(p.getCoordinates(),scan,worldWidth))
        .map(c=>({...c,position:[c.position[0]+dx,c.position[1]]}));
      }).sort((a,b)=>b.score-a.score):[];
      candidateCache.set(anchor.code,candidates.slice(0,54));
     }
     for(const candidate of candidateCache.get(anchor.code)||[]){
      const rect=safeRect(candidate.position);
      if(rect&&anchor.feature.getGeometry().intersectsCoordinate([candidate.position[0]+worldOffset(candidate.position[0],0),candidate.position[1]])){chosen={rect,position:candidate.position};break;}
     }
    }
    button.hidden=!chosen;
    if(chosen){boxes.push(chosen.rect);overlay.countryLabelWidth=worldWidth;const old=overlay.getPosition();if(!old||old[0]!==chosen.position[0]||old[1]!==chosen.position[1])overlay.setPosition(chosen.position);}
   }
  };
  // Once the map has drawn its towns, move any country name that sits on one.
  function clearTownNames(){
   const size=targetMap.getSize(),resolution=targetMap.getView().getResolution();
   if(!size||!useDetailCountryLabels(resolution)||targetMap.getView().getAnimating()||targetMap.getView().getInteracting())return;
   const state=()=>placementSignature+labels.filter(l=>!l.button.hidden).map(l=>l.anchor.code+spot(l.overlay.getPosition())).join('|');
   if(state()===townNamesChecked)return;
   if(resolution!==townNameScale){townNameScale=resolution;onTownName.clear();}
   for(let tries=0;tries<12;tries++){
    const bad=labels.filter(({button,overlay})=>!button.hidden&&coversTownName(button,targetMap.getPixelFromCoordinate(overlay.getPosition())));
    if(!bad.length)break;
    for(const {overlay} of bad)onTownName.add(spot(overlay.getPosition()));
    layout();
   }
   townNamesChecked=state();
  }
  targetMap.on('rendercomplete',clearTownNames);
  targetMap.on('postrender',layout);layout();
 }
 installCountryLabels(realMap,wideAreaLines);
 root.classList.add('basemap-ready');realMap.updateSize();
 const worldFitExtent=[...forward([-180,-58]),...forward([180,80])];
 let worldPose=null,worldFloor=null;
 function updateWorldFloor(){
  const size=realMap.getSize();
  if(!size||size.some(n=>n<=24))return;
  const limit=view.getResolutionForExtent(worldFitExtent,size.map(n=>n-24));
  if(worldFloor!==null&&Math.abs(limit/worldFloor-1)<1e-8)return;
  const wasAtFloor=worldFloor!==null&&view.getResolution()>=worldFloor*.999;
  worldFloor=limit;
  view.setMinZoom(view.getZoomForResolution(limit));
  if(wasAtFloor)view.setResolution(limit);
  syncResetHint();
 }
 realMap.getViewport().addEventListener('wheel',e=>{
  if(shiftPageWheel(e))e.stopPropagation();
 },{capture:true,passive:false});
 realMap.on('change:size',updateWorldFloor);
 updateWorldFloor();
 function world(){
  consumeCountryCameraMove(realMap);
  view.cancelAnimations();view.fit(worldFitExtent,{size:realMap.getSize(),padding:[12,12,12,12],duration:0});
  worldPose={center:view.getCenter().slice(),resolution:view.getResolution()};
  syncResetHint();
 }
 fitWorldForFilter=world;
 resetCameraAway=()=>{
  if(!worldPose)return false;
  const center=view.getCenter(),resolution=view.getResolution(),home=worldFloor??worldPose.resolution;
  return !!center&&Number.isFinite(resolution)&&(
   Math.abs(resolution/home-1)>.005||center.some((n,i)=>Math.abs(n-worldPose.center[i])>2*resolution));
 };
 worldCameraMoved=()=>!!worldPose&&(Math.abs(view.getResolution()/worldPose.resolution-1)>.015||view.getCenter().some((n,i)=>Math.abs(n-worldPose.center[i])>worldPose.resolution*4));
 // Globe-scale results are catalogue-wide, even after an off-centre zoom-out.
 // Use the current canvas size, not a remembered camera pose or centre.
 atWorldScale=()=>{
  const size=realMap.getSize();
  if(!size||size.some(n=>n<=24))return false;
  const target=view.getResolutionForExtent(worldFitExtent,size.map(n=>n-24));
  return view.getResolution()>=.90*target;
 };
 function mainViewKeys(){return !programmeFocus&&atWorldScale()?null:keysForView(view.calculateExtent(realMap.getSize()));}
 realMap.on('moveend',syncWorldReturn);
 fitEventView=()=>{const v=main.view,a=forward(ll(v.x,v.y+v.h)),b=forward(ll(v.x+v.w,v.y));view.cancelAnimations();view.fit(nearestBounds([...a,...b],view),{padding:[45,45,45,45],maxZoom:12,duration:reduced()?0:450})};
 let surpriseCameraSample=false;
 const fitRecordFrame=(a,siteKey,{keepTinyRegionInGlobe=false}={})=>{
  if(!siteKey&&worldwideRecord(a))return; // Explicit selection supplies a globe frame, not a venue.
  const duration=surpriseCameraSample?{}:{duration:reduced()?0:350};
  if(a===electionDayParent&&!siteKey){
   const keys=programmePointsFor(a);
   if(keys.length>1){fitProgrammeMap(keys);return;}
  }
  if(isEuWidePanel(a)&&!siteKey){
   view.cancelAnimations();view.fit(nearestBounds(euDisplayBounds,view),{size:realMap.getSize(),padding:[25,25,25,25],...duration});
   return;
  }
  if(programmeFocus){siteKey=siteKey||programmePointsFor(a)[0];if(!siteKey)return;}

  const key=siteKey||a.map_key,point=eventFeatures.find(f=>f.get('key')===key&&f.get('kind')==='point');
  const remit=!siteKey&&regionBoundaryFeatures.get(recordRegionBoundary(a));
  const region=eventFeatures.find(f=>f.get('key')===key&&f.get('kind')!=='point');
  const boundary=remit||region;
  if(keepTinyRegionInGlobe&&!siteKey&&atWorldScale()&&compactAreaForCard(boundary,view.getResolution(),a)){
   const bounds=nearestBounds(boundary.getGeometry().getExtent(),view),size=realMap.getSize();
   const center=ol.extent.getCenter(bounds),[x,y]=realMap.getPixelFromCoordinate(center)||[];
   // Passive cues can keep the ring at globe scale. Explicit locate bypasses this.
   if(size&&x>=18&&y>=18&&x<=size[0]-18&&y<=size[1]-18){view.cancelAnimations();return;}
  }
  const home=context.sidebarContext?.[key==='uk:GBR'?'country:GBR':key]?.bounds;
  const place=placeOf(a,key),shape=place||remit||(region?.get('kind')==='region'?region:null);
  view.cancelAnimations();
  if(shape&&shapeInView(shape))return;
  if(place&&framePlace(place))return;
  if(point&&!remit){
   const size=realMap.getSize(),usual=home&&size?view.getResolutionForExtent([...forward(ll(home[0],home[1]+home[3])),...forward(ll(home[0]+home[2],home[1]))],size.map(n=>Math.max(24,n-70))):view.getResolutionForZoom(6);
   if(keepCloseToDot(point,usual))return;
  }
  if(remit&&remit.get('key')!==key){view.fit(nearestBounds(remit.getGeometry().getExtent(),view),{padding:[35,35,35,35],...duration,maxZoom:10});return;}
  if(home){const [x,y,w,h]=home;view.fit(nearestBounds([...forward(ll(x,y+h)),...forward(ll(x+w,y))],view),{padding:[35,35,35,35],...duration,maxZoom:10});return}
  if(point){const center=nearestPoint(point.getGeometry().getCoordinates(),view), zoom=Math.max(6,Math.min(view.getZoom(),10));if(surpriseCameraSample){view.setCenter(center);view.setZoom(zoom)}else view.animate({center,zoom,...duration});return}
  if(region){view.fit(nearestBounds(region.getGeometry().getExtent(),view),{padding:[35,35,35,35],...duration,maxZoom:10});return}
  // A catalogue entry for a local or regional case isn't a country selection.
  // Only an actual point or reviewed remit (handled above) can move this camera.
  if(!siteKey&&key?.startsWith('inventory:')&&['local','regional'].includes(a.level)){
   const note=pick('sidebar-location-note');
   if(note)note.textContent=(a.place?a.place+' · ':'')+'No meeting location is mapped.';
   return;
  }
  const codes=countryCodesFor(a),countries=eventFeatures.filter(f=>codes.some(c=>f.get('key')==='country:'+c));
  if(countries.length){const bounds=ol.extent.createEmpty();for(const f of countries)ol.extent.extend(bounds,f.getGeometry().getExtent());view.fit(nearestBounds(bounds,view),{padding:[35,35,35,35],...duration,maxZoom:8});
   const note=pick('sidebar-location-note');if(note)note.textContent='Country context: '+codes.map(countryName).join(' and ')+'. No precise event location is mapped.';
  }
 };
 fitSelectedRecord=(a,siteKey,options)=>{fitRecordFrame(a,siteKey,options);rememberPlaceCamera(a,siteKey,siteKey||a.map_key);};
 realReady=true;refreshBasemap();world();
 let basemapRequested=false;
 function loadDetailedBasemap(){
 if(basemapRequested)return;basemapRequested=true;
 fetch('https://tiles.openfreemap.org/planet/latest',{signal:AbortSignal.timeout(10000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(info=>{
  const tileSource=new ol.source.VectorTile({format:new GroundedTiles({featureClass:ol.Feature,layers:['water','waterway','park','landcover','boundary','transportation','place']}),urls:info.tiles,maxZoom:14,wrapX:true,attributions:released("value71")});
  ground.setSource(tileSource);base.setSource(tileSource);eventLayer.changed();hoverLayer.changed();selectedLayer.changed();
 }).catch(()=>{basemapRequested=false;status.hidden=false;status.textContent='Detailed basemap unavailable. Event records remain available.'});
 }
 view.on('change:resolution',()=>{if(view.getZoom()>4)loadDetailedBasemap()});
 if(view.getZoom()>4)loadDetailedBasemap();

 const hitAt=pixel=>realMap.getFeaturesAtPixel(pixel,{layerFilter:l=>l===eventLayer||l===fallback,hitTolerance:5});
 function mapName(f){if(f.get('kind')==='region')return regionalHeading(f.get('key'),shownRegions[f.get('key')]||f.get('name')||placeName(f.get('key')));if(f.get('name'))return f.get('name');const key=f.get('key');return key.startsWith('country:')?(data.find(a=>a.country_code===key.slice(8))?.country||key.slice(8)):key==='uk:GBR'?'United Kingdom':key.startsWith('county:')?(context.units[key.slice(11)]?.name||placeName(key)):placeName(key)}
 const chooser=document.createElement('section');chooser.className='zoom-detail';chooser.hidden=true;chooser.setAttribute('aria-label','Zoomable area detail map');container.append(chooser);
 resetDetailOpen=()=>!chooser.hidden;
 observe(MutationObserver,syncResetHint,chooser,{attributes:true,attributeFilter:['hidden']});
 const bar=document.createElement('div');bar.className='zoom-detail-bar';
 const title=document.createElement('strong');title.textContent='Area detail';bar.append(title);
 const explore=document.createElement('button');explore.textContent='Open in main map ↗';bar.append(explore);
 const close=document.createElement('button');close.textContent='Close ×';bar.append(close);chooser.append(bar);
 const detailTarget=document.createElement('div');detailTarget.className='zoom-detail-canvas';chooser.append(detailTarget);
 const footer=document.createElement('div');footer.className='zoom-detail-bar';chooser.append(footer);
 const hint=document.createElement('span');hint.textContent='Click a dot or outline for events. Drag or zoom to explore.';footer.append(hint);
 const prev=document.createElement('button');prev.textContent='Previous';footer.append(prev);
 const next=document.createElement('button');next.textContent='Next';footer.append(next);
 let detailMap=null,detailView=null,detailRows=[],detailKeys=[],detailPage=0,detailOverlays=[];
 cleanup.push(()=>detailMap?.dispose());
 let detailAreaBounds=null;
 const sidebarCountryShapes=new Map(eventFeatures.filter(f=>f.get('kind')==='country').map(f=>[featureCountry(f),f]));
 canZoomSidebarRegion=key=>regionBoundaryFeatures.has(key);
 zoomSidebarRegion=key=>{
  const feature=regionBoundaryFeatures.get(key);
  return !!feature&&fitSidebarGeometry(detailMap&&!chooser.hidden?detailMap:realMap,feature.getGeometry().getExtent());
 };
 canZoomSidebarCountry=code=>sidebarCountryShapes.has(code);
 zoomSidebarCountry=code=>{
  if(!sidebarCountryShapes.has(code))return false;
  showAllCountry(code);
  return true;
 };
 const spokeSource=new ol.source.Vector({wrapX:false});
 const detailEvents=new ol.layer.Vector({source:eventSource,style:eventStyle});
 const detailPlaces=new ol.layer.Vector({source:placeSource,style:placeStyle}),detailPlaceSelection=new ol.layer.Vector({source:placeSource,style:placeSelectionStyle});
 eventLayer.on('change',()=>detailPlaces.changed());
 const detailSelection=new ol.layer.Vector({source:eventSource,style:selectedLayer.getStyle()});
 detailSelection.on('change',()=>detailPlaceSelection.changed());
 const detailLines=wideAreaLayer(detailSelection);
 redrawPulseDetail=()=>detailSelection.changed();
 detailSelection.on('postrender',()=>{if(!reduced()&&performance.now()-pulseStart<selectionPulseDuration)detailSelection.changed()});
 const detailFallback=new ol.layer.Vector({source:fallbackSource,background:baseColor(withAlphaCss(palette.water),'#cbdde3'),style:style('offline-land',{fill:fill(baseColor(tone(palette.land),'#e7ece5')),stroke:stroke(baseColor(tone(palette.lines,.6),'#a7b5ac'),.65)})});
 const detailBase=new ol.layer.VectorTile({source:base.getSource(),renderMode:'vector',declutter:true,style:baseStyle,preload:0,cacheSize:tileCacheSize});
 const detailGround=groundLayer(base.getSource()),detailTint=coastTint();
 detailFallback.setStyle(roughLandStyle);eventLayer.on('change',()=>{detailTint.changed();detailFallback.changed()});
 base.on('change:source',()=>{detailGround.setSource(base.getSource());detailBase.setSource(base.getSource())});
 function sameLocalCluster(bounds){
  // City-centre reference points can differ by a metre or two. Treat a
  // tight cluster as one clickable locality, without inventing venue precision.
  return !!bounds&&Math.hypot(bounds[2]-bounds[0],bounds[3]-bounds[1])<=localClusterDistance;
 }
 function showClickedDetailPoints(keys,rows){
  detailKeys=keys.slice();detailRows=rows;detailPage=0;
  const only=goldSpotCity(keys)||(keys.length===1?keys[0]:null);
  active=only||'view:extent';viewPlaceKeys=new Set(keys);
  selectedEvent=null;sidebarFocus=null;countryNav.value=active.startsWith('country:')?active:'';
  render();refreshBasemap();if(only&&detailRows.some(recentStanding))pulseReal();detailSelection.changed();
  setDetailContext(only?detailLocationName(only):'Events at these locations');
  renderDetailLabels();
 }
 function ensureZoomDetail(){
  loadDetailedBasemap();
  if(detailMap){if(!detailMap.getTarget())detailMap.setTarget(detailTarget);return;}
  detailView=new ol.View({projection:crs,center:view.getCenter(),zoom:8,minZoom:0,maxZoom:18,enableRotation:false,multiWorld:true});
  detailMap=new ol.Map({target:detailTarget,view:detailView,pixelRatio:mapPixelRatio,layers:[
   detailFallback,detailGround,detailTint,
   detailBase,northAmericaReferenceLayer(),detailPlaces,detailEvents,detailLines,raisedDotLayer(),detailPlaceSelection,detailSelection,goldTopLayer(eventLayer,detailSelection),
   new ol.layer.Vector({source:spokeSource,style:style('detail-spoke',{stroke:stroke('#344f43',1.2)})})
  ],controls:ol.control.defaults.defaults({attributionOptions:{collapsible:false}})});
  passInputToMap(detailMap);
  installCountryLabels(detailMap,detailLines,true);
  detailMap.on('postrender',layoutDetailLabels);
  detailMap.on('moveend',trailQueue);
  // Refresh once a pan/zoom settles. Ignore redundant moveend events so
  // opening or selecting an event does not immediately erase its details.
  detailMap.on('moveend',()=>{
   if(chooser.hidden)return;
   const bounds=detailView.calculateExtent(detailMap.getSize());
   if(consumeCountryCameraMove(detailMap)||settledSpokeRoomPan(detailMap)){detailAreaBounds=bounds.join(',');return;}
   if(bounds.join(',')!==detailAreaBounds)showDetailAreaResults();
  });
  const detailDotCues=installCityDotCues(detailMap,detailTarget,detailEvents,()=>!chooser.hidden,activateDetailPixel,detailPlaces);
  watchMapTap(detailMap);
 detailMap.on('singleclick',e=>{detailDotCues.dismiss();activateDetailPixel(e)});
  function activateDetailPixel(e){
   const origin=trustedMapTap(detailMap,e);
   cancelPointPulse();
   let place=null;
   const hits=detailMap.getFeaturesAtPixel(e.pixel,{layerFilter:l=>l===detailEvents||l===detailFallback,hitTolerance:6});
   const keys=withGoldHomes(e.keyboardCity?[e.keyboardCity]:[...hits.filter(f=>f.get('kind')==='point'),...goldMarkerHits(detailMap,e.pixel)].map(f=>f.get('key')));
   if(!keys.length&&(place=placeAt(detailMap,e.pixel,detailPlaces)))keys.push(...withGoldHomes(placeKeys(place,detailView.getResolution())));
   notePick(keys,place);
   if(!keys.length){level.value='all';const area=areaAt(hits);if(area){selectDetailArea(area);crumb(origin,'place')}else showDetailGlobalResults();return;}
   // Only overlapping hit locations require drill-down. A neighbouring
   // but independently clickable dot must open at the current zoom.
   const points=keys.map(k=>pointFeatures.get(k)).filter(Boolean).map(f=>nearestPoint(f.getGeometry().getCoordinates(),detailView));
   const bounds=points.length?ol.extent.boundingExtent(points):null;
   const separable=!place&&bounds&&!sameLocalCluster(bounds);
   if(separable&&detailView.getZoom()<detailView.getMaxZoom()){
    crumb(origin,'dot',{count:2});
    clearDetailLabels();prev.hidden=next.hidden=true;
    detailView.cancelAnimations();detailView.setCenter(ol.extent.getCenter(bounds));
    detailView.setZoom(Math.min(detailView.getMaxZoom(),detailView.getZoom()+2));
    showDetailAreaResults();crumb(origin,'cluster');return;
   }
   const rows=data.filter(a=>visible(a)&&keys.some(k=>matchesMarker(a,k)));
   crumb(origin,'dot',{count:rows.length,rows,caseId:rows.length===1?rows[0].id:null});
   if(rows.length===1){detailKeys=keys.slice();detailRows=rows;detailPage=0;clearDetailLabels();prev.hidden=next.hidden=true;selectDetailEvent(rows[0],keys.find(k=>matchesMarker(rows[0],k))||rows[0].map_key);crumb(origin,'event');return;}
   showClickedDetailPoints(keys,rows);if(rows.length>1)crumb(origin,'cluster');
  }
  observe(ResizeObserver,()=>{detailMap.updateSize();if(detailOverlays.length)detailAreaBounds=detailView.calculateExtent(detailMap.getSize()).join(',');layoutDetailLabels()},detailTarget);
 }
 function clearDetailLabels(){stopSpokeRoomPan(detailMap);for(const overlay of detailOverlays)detailMap.removeOverlay(overlay);detailOverlays=[];spokeSource.layoutSignature=null;spokeSource.clear()}
 clearMapChooser=()=>{chooser.hidden=true;clearMainSpokes();mainDotCues.dismiss();setHoveredRegion(null);if(detailMap){clearDetailLabels();detailView.cancelAnimations();detailMap.setTarget(null)}};
 close.onclick=clearMapChooser;
 refreshRelatedViewport=(removedSelection=false)=>{
  refreshBasemap();
  if(!chooser.hidden&&detailView&&detailMap){
   // Overlay labels are DOM elements, so hiding the underlying markers
   // cannot remove them. Revert an affected point cluster to its area view.
   if(!showRelated&&(removedSelection||(detailOverlays.length&&detailRows.some(relatedRecord)))){
    detailRows=[];detailKeys=[];detailPage=0;
    showDetailAreaResults();
    return true;
   }
   if(active==='view:extent'){
    const bounds=detailView.calculateExtent(detailMap.getSize());
    detailAreaBounds=bounds.join(',');viewPlaceKeys=keysForView(bounds);
   }
   return false;
  }
  if(!showRelated&&mainSpokesState&&data.some(a=>relatedRecord(a)&&mainSpokesState.keys.some(k=>matchesMarker(a,k)))){
   clearMainSpokes();active='view:extent';selectedEvent=null;sidebarFocus=null;countryNav.value='';
   pick('sidebar-location-note')?.remove();
  }
  if(active==='view:extent')viewPlaceKeys=mainViewKeys();
  return false;
 };
 function detailLocationName(key){
  const area=eventFeatures.find(f=>f.get('key')===key&&f.get('kind')!=='point');
  return area?mapName(area):placeName(key);
 }
 function showDetailGlobalResults(){
  clearDetailLabels();prev.hidden=next.hidden=true;detailRows=[];detailKeys=[];
  active=null;selectedEvent=null;sidebarFocus=null;viewPlaceKeys=null;countryNav.value='';limit=75;
  render();refreshBasemap();detailSelection.changed();setDetailContext('Global events');
  const note=pick('sidebar-location-note');if(note)note.textContent='Worldwide results under the current filters. Map position unchanged.';
  detailAreaBounds=detailView.calculateExtent(detailMap.getSize()).join(',');
 }
 function setDetailContext(label){title.textContent=label;heading.textContent=label}
 function selectDetailArea(area){
  clearCompactReading();
  clearDetailLabels();prev.hidden=next.hidden=true;detailRows=[];detailKeys=[];
  active=area.get('key');selectedEvent=null;sidebarFocus=null;limit=75;
  countryNav.value=active.startsWith('country:')?active:'';
  render();refreshBasemap();detailSelection.changed();setDetailContext(mapName(area));if(area.get('kind')==='country')setSidebarCountryHeading(mapName(area),featureCountry(area),mapName(area));
  const note=pick('sidebar-location-note');if(note)note.textContent='Events for this area; map position unchanged.';
  detailAreaBounds=detailView.calculateExtent(detailMap.getSize()).join(',');
 }
 function showDetailAreaResults(){
  if(!detailView||!detailMap)return;
  const bounds=detailView.calculateExtent(detailMap.getSize());
  detailAreaBounds=bounds.join(',');
  viewPlaceKeys=keysForView(bounds);
  clearDetailLabels();prev.hidden=next.hidden=true;
  active='view:extent';selectedEvent=null;sidebarFocus=null;countryNav.value='';
  render();refreshBasemap();setDetailContext('Events shown in this view');
  const note=pick('sidebar-location-note');if(note)note.textContent='';
  detailSelection.changed();
 }
 explore.onclick=()=>{
  if(!detailView||!detailMap)return;
  showDetailAreaResults();
  const center=detailView.getCenter().slice(),resolution=detailView.getResolution();
  clearMapChooser();view.cancelAnimations();view.setCenter(center);view.setResolution(resolution);
  viewPlaceKeys=mainViewKeys();
  render();heading.textContent='Events shown in this view';
 };
 // Shared placement for both maps: match the record to its marker, then
 // place western markers' labels west and eastern markers' labels east.
 function markerForRecord(a,keys){
  const points=[...(recordPointKeys.get(a.id)||[])].filter(k=>!keys||keys.includes(k)).map(k=>pointFeatures.get(k));
  const point=points.find(f=>f.get('key')===a.map_key)||points.find(f=>(a.map_alias_keys||[]).includes(f.get('key')));
  if(point)return point;
  if(recentStanding(a)&&(!keys||keys.includes(a.map_key))){const area=eventFeatures.find(f=>f.get('key')===a.map_key&&standingAreaStyles.has(f));if(area)return new ol.Feature({key:a.map_key,kind:'point',geometry:standingAreaStyles.get(area).getGeometry()})}
  return undefined;
 }
 // Use event IDs so labels for different events at one dot do not light together.
 function syncSpokeFocus(overlays){
  const focusId=sidebarFocus?.id||selectedEvent||scrollRecord?.id;
  for(const overlay of overlays){
   const button=overlay.getElement(),current=!!focusId&&overlay.eventId===focusId;
   button.classList.toggle('is-sidebar-current',current);
   if(current)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
  }
 }
 const spokeRoomPans=new WeakMap();
 function stopSpokeRoomPan(map){
  if(!map||!spokeRoomPans.has(map))return;
  spokeRoomPans.delete(map);map.getView().cancelAnimations();
 }
 function settledSpokeRoomPan(map){
  const move=spokeRoomPans.get(map);if(!move)return false;
  const v=map.getView(),res=v.getResolution(),center=v.getCenter();
  spokeRoomPans.delete(map);
  return !!center&&res===move.res&&center.every((n,i)=>Math.abs(n-move.center[i])<=res*.5);
 }
 function orderedSpokeItems(map,overlays){
  return overlays.map(o=>({o,p:map.getPixelFromCoordinate(nearestPoint(o.eventCoordinate||o.getPosition(),map.getView()))})).filter(({p})=>p)
   .sort((a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1]||String(a.o.eventId).localeCompare(String(b.o.eventId)));
 }
 // How far from the dot each side's boxes start.
 function spokeGaps(map,items){
  const gaps=[36,36],size=map.getSize(),v=map.getView(),keys=map===realMap?mainSpokesState?.keys:detailKeys;
  const outline=size&&items.length&&keys?litOutline(keys,v.getResolution()):null;
  if(!outline)return gaps;
  const e=nearestBounds(outline.getGeometry().getExtent(),v),res=v.getResolution(),leftCount=Math.ceil(items.length/2);
  const widths=[0,0],wanted=[36,36];
  items.forEach(({o},i)=>{
   const side=i<leftCount?0:1,x=nearestPoint(o.eventCoordinate||o.getPosition(),v)[0];
   widths[side]=Math.max(widths[side],o.getElement().getBoundingClientRect().width||210);
   wanted[side]=Math.max(wanted[side],(side?e[2]-x:x-e[0])/res+10);
  });
  const spare=Math.max(0,size[0]-16-widths[0]-widths[1]-72),extra=wanted.map(w=>w-36),total=extra[0]+extra[1];
  const share=total>spare?spare/total:1;
  return extra.map(w=>36+w*share);
 }
 function makeSpokeRoom(map,overlays){
  const size=map.getSize();if(!size||!overlays.length)return;
  const items=orderedSpokeItems(map,overlays);if(!items.length)return;
  const pointGap=36,edge=8,leftCount=Math.ceil(items.length/2);
  // Preserve the original callout positions around their markers. Move the
  // camera only as far as needed to make the full boxes fit.
  let min=-Infinity,max=Infinity,height=0;
  for(const {o} of items){
   const el=o.getElement(),w=el.getBoundingClientRect().width||210;
   const available=items.length>1?Math.floor(size[0]/2-pointGap-edge):size[0]-edge*2-pointGap;
   if(w>available&&available>64)el.style.maxWidth=available+'px';
  }
  const gaps=spokeGaps(map,items);
  const points=items.map(({o,p},i)=>{
   const rect=o.getElement().getBoundingClientRect(),width=rect.width||210,left=i<leftCount;
   height=Math.max(height,rect.height||60);
   min=Math.max(min,edge-p[0]+(left?gaps[0]+width:0));
   max=Math.min(max,size[0]-edge-p[0]-(left?0:gaps[1]+width));
   return p;
  });
  const shift=spokePanShift(size,points,0,height,points.length);
  shift[0]=min<=max?Math.min(max,Math.max(min,0)):(min+max)/2;
  if(!shift.some(v=>Math.abs(v)>1))return;
  const center=map.getCoordinateFromPixel([size[0]/2-shift[0],size[1]/2-shift[1]]);
  if(center){
   const v=map.getView();v.cancelAnimations();
   const move={center,res:v.getResolution()};spokeRoomPans.set(map,move);
   if(reduced())v.setCenter(center);
   else v.animate({center,duration:300,easing:t=>t*t*(3-2*t)},finished=>{
    if(!finished&&spokeRoomPans.get(map)===move)spokeRoomPans.delete(map);
   });
  }
 }
 function layoutSpokes(map,overlays,source){
  syncSpokeFocus(overlays);
  const size=map.getSize();if(!size)return;
  const items=orderedSpokeItems(map,overlays).filter(({o,p})=>{
   const visible=p[0]>=0&&p[1]>=0&&p[0]<=size[0]&&p[1]<=size[1];o.getElement().hidden=!visible;return visible;
  });
  const lines=[],gaps=spokeGaps(map,items);
  for(const side of [0,1]){
   const group=items.filter((_,i)=>i<Math.ceil(items.length/2)?side===0:side===1).sort((a,b)=>a.p[1]-b.p[1]);
   const heights=group.map(({o})=>o.getElement().getBoundingClientRect().height||60);
   const total=heights.reduce((a,b)=>a+b,0)+Math.max(0,group.length-1)*8;
   let bottom=Math.max(8,Math.min(size[1]-total-8,(group.reduce((n,item)=>n+item.p[1],0)/(group.length||1))-total/2));
   for(const {o,p} of group){
    const el=o.getElement(),rect=el.getBoundingClientRect(),w=rect.width||Math.min(210,size[0]*.4),h=rect.height||60;
    const x=side?Math.min(size[0]-w-8,p[0]+gaps[1]):Math.max(w+8,p[0]-gaps[0]);
    const y=bottom+h/2;bottom=y+h/2+8;
    const coordinate=nearestPoint(o.eventCoordinate||o.getPosition(),map.getView());o.setPosition(coordinate);o.setPositioning(side?'center-left':'center-right');o.setOffset([x-p[0],y-p[1]]);
    const end=map.getCoordinateFromPixel([x,y]);if(end)lines.push(new ol.Feature({geometry:new ol.geom.LineString([coordinate,end]),eventId:o.eventId}));
   }
  }
  const signature=lines.map(f=>f.get('eventId')+':'+f.getGeometry().getCoordinates().flat().join(',')).join(';');
  if(signature!==source.layoutSignature){source.layoutSignature=signature;source.clear();source.addFeatures(lines)}
 }
 function layoutDetailLabels(){if(!chooser.hidden&&detailMap)layoutSpokes(detailMap,detailOverlays,spokeSource)}
 function selectDetailEvent(a,pointKey){
  // Update selection and sidebar without calling either camera-navigation path.
  active=a.map_key;selectedEvent=a.id;sidebarFocus={id:a.id,key:pointKey||markerForRecord(a)?.get('key')||a.map_key};limit=75;
  render();refreshBasemap();if(recentStanding(a))pulseReal();detailSelection.changed();
  if(!chooser.hidden){title.textContent=detailLocationName(pointKey||a.map_key)||a.country||a.name;heading.textContent=a.name;detailAreaBounds=detailView.calculateExtent(detailMap.getSize()).join(',');}
  const note=pick('sidebar-location-note');if(note)note.textContent='Selected: '+displayCardTitle(a)+(standingAreaKeys.has(pointKey||a.map_key)?' · Gold marker represents the area, not an exact meeting venue.':'');
  root.querySelector('.case-panel').scrollTop=0;
 }
 function spokePanShift(size,points,width,height,count){
  const margins=[Math.min(width+52,size[0]/2-12),Math.min(Math.ceil(count/2)*(height+8)/2+18,size[1]/2-12)];
  return [0,1].map(axis=>{
   const low=Math.min(...points.map(p=>p[axis])),high=Math.max(...points.map(p=>p[axis])),min=margins[axis],max=size[axis]-min;
   if(high-low>max-min)return size[axis]/2-(low+high)/2;
   if(low<min)return min-low;
   if(high>max)return max-high;
   return 0;
  });
 }
 function renderDetailLabels(pan=true){
  if(detailKeys.length&&listOnly(detailKeys,detailView.getResolution())){prev.hidden=next.hidden=true;clearDetailLabels();return;}
  clearDetailLabels();spokeSource.layoutSignature=null;
  const rows=detailRows.slice(detailPage*6,detailPage*6+6);
  for(const a of rows){
   const marker=markerForRecord(a,detailKeys);
   if(!marker)continue;
   const button=document.createElement('button');button.className='detail-event-label'+(recentStanding(a)?' standing-event-choice':'');button.textContent=findLocalSite(a,marker.get('key'))?.heading||shortLabel(a);
   button.onclick=e=>{selectDetailEvent(a,marker.get('key'));crumb(e,'event')};
   const overlay=new ol.Overlay({element:button,stopEvent:true,className:'ol-overlay-container ol-selectable map-event-callout-overlay'});overlay.eventId=a.id;overlay.eventCoordinate=marker.getGeometry().getCoordinates();detailMap.addOverlay(overlay);detailOverlays.push(overlay);
  }
  prev.hidden=detailPage===0;next.hidden=(detailPage+1)*6>=detailRows.length;
  if(pan)makeSpokeRoom(detailMap,detailOverlays);layoutDetailLabels();
  // Room-making is an internal pan, not a request to replace the spokes.
  detailAreaBounds=detailView.calculateExtent(detailMap.getSize()).join(',');
 }
 prev.onclick=()=>{detailPage--;renderDetailLabels()};next.onclick=()=>{detailPage++;renderDetailLabels()};
 function showEvents(keys,coordinate){
  clearCompactReading();
  clearMapChooser();ensureZoomDetail();
  detailKeys=keys.slice();detailRows=data.filter(a=>visible(a)&&keys.some(k=>matchesMarker(a,k)));detailPage=0;
  chooser.hidden=false;detailMap.updateSize();
  const points=eventFeatures.filter(f=>f.get('kind')==='point'&&keys.includes(f.get('key'))).map(f=>nearestPoint(f.getGeometry().getCoordinates(),view));
  detailView.cancelAnimations();
  const bounds=points.length?ol.extent.boundingExtent(points):null;
  if(sameLocalCluster(bounds)&&detailRows.length>1){
   detailView.setCenter(ol.extent.getCenter(bounds));
   detailView.setZoom(Math.max(9,Math.min(14,view.getZoom())));
   showClickedDetailPoints(keys,detailRows);
   return;
  }
  if(points.length>1)detailView.fit(bounds,{padding:[70,110,70,110],maxZoom:12,duration:0});
  else{detailView.setCenter(points[0]||coordinate||view.getCenter());detailView.setZoom(Math.max(9,view.getZoom()+2))}
  showDetailAreaResults();
 }
 const mainSpokeSource=new ol.source.Vector({wrapX:false});
 const mainSpokeLayer=new ol.layer.Vector({source:mainSpokeSource,style:style('main-spoke',{stroke:stroke('#344f43',1.2)})});realMap.addLayer(mainSpokeLayer);
 const mainPager=document.createElement('div');mainPager.className='main-spoke-pager';mainPager.hidden=true;container.append(mainPager);
 let mainSpokeOverlays=[],mainSpokesState=null;
 clearMainSpokes=()=>{stopSpokeRoomPan(realMap);mainSpokesState=null;mainPager.hidden=true;mainPager.replaceChildren();for(const o of mainSpokeOverlays)realMap.removeOverlay(o);mainSpokeOverlays=[];mainSpokeSource.layoutSignature=null;mainSpokeSource.clear()};
 function showMainSpokes(keys,page=0,pan=true){
  clearMapChooser();if(listOnly(keys,view.getResolution()))return;
  mainSpokesState={keys:keys.slice(),page};
  const rows=data.filter(a=>visible(a)&&keys.some(k=>matchesMarker(a,k)));
  for(const [i,a] of rows.slice(page*6,page*6+6).entries()){
   const marker=markerForRecord(a,keys);if(!marker)continue;
   const button=document.createElement('button');button.className='detail-event-label'+(recentStanding(a)?' standing-event-choice':'');button.textContent=findLocalSite(a,marker.get('key'))?.heading||shortLabel(a);button.onclick=e=>{selectDetailEvent(a,marker.get('key'));crumb(e,'event')};
   const overlay=new ol.Overlay({element:button,position:marker.getGeometry().getCoordinates(),className:'ol-overlay-container ol-selectable map-event-callout-overlay',positioning:i%2?'center-left':'center-right',offset:[i%2?36:-36,(Math.floor(i/2)-(Math.ceil(rows.length/2)-1)/2)*70],stopEvent:true});
   overlay.eventId=a.id;overlay.eventCoordinate=marker.getGeometry().getCoordinates();realMap.addOverlay(overlay);mainSpokeOverlays.push(overlay);
  }
  if(rows.length>6){mainPager.hidden=false;for(const [label,target] of [['Previous',page-1],['Next',page+1]]){if(target<0||target*6>=rows.length)continue;const b=document.createElement('button');b.textContent=label;b.onclick=()=>showMainSpokes(keys,target);mainPager.append(b)}}
  if(pan)makeSpokeRoom(realMap,mainSpokeOverlays);layoutMainSpokes();
 }
 captureProgrammeMap=()=>({
  center:view.getCenter().slice(),resolution:view.getResolution(),
  detail:detailMap&&!chooser.hidden?{center:detailView.getCenter().slice(),resolution:detailView.getResolution(),rows:detailRows.slice(),keys:detailKeys.slice(),page:detailPage,title:title.textContent,heading:heading.textContent,spokes:detailOverlays.length>0}:null,
  spokes:mainSpokesState&&{keys:mainSpokesState.keys.slice(),page:mainSpokesState.page},
  scrollId:scrollRecord?.id||null
 });
 restoreProgrammeMap=snapshot=>{
  if(!snapshot)return;
  view.cancelAnimations();view.setCenter(snapshot.center);view.setResolution(snapshot.resolution);
  if(snapshot.detail){
   ensureZoomDetail();chooser.hidden=false;detailMap.updateSize();
   const d=snapshot.detail;detailRows=d.rows;detailKeys=d.keys;detailPage=d.page;
   if(d.spokes)renderDetailLabels(false);else{prev.hidden=next.hidden=true;clearDetailLabels()}
   detailView.cancelAnimations();detailView.setCenter(d.center);detailView.setResolution(d.resolution);
   detailAreaBounds=detailView.calculateExtent(detailMap.getSize()).join(',');title.textContent=d.title;heading.textContent=d.heading;
  }else if(snapshot.spokes)showMainSpokes(snapshot.spokes.keys,snapshot.spokes.page,false);
  if(snapshot.scrollId&&!sidebarFocus&&!selectedEvent){const serial=programmeGeneration;
   requestAnimationFrame(()=>{
    if(serial!==programmeGeneration||programmeFocus)return;
    const b=[...list.querySelectorAll('.sidebar-event-select')].find(el=>el.dataset.eventId===snapshot.scrollId);
    if(b)applySidebarRow(b.closest('.case'),data.find(r=>r.id===snapshot.scrollId));
   });
  }
  refreshBasemap();
 };
 fitProgrammeMap=keys=>{
  const xy=keys.map(k=>pointFeatures.get(k)?.getGeometry().getCoordinates()).filter(Boolean);
  if(!xy.length)return;
  scrollRecord=null;cardScrollPin=null;clearTimeout(searchFocusTimer);view.cancelAnimations();realMap.updateSize();
  const size=realMap.getSize(),pad=Math.max(15,Math.min(50,Math.floor(Math.min(...(size||[100,100]))/6)));
  view.fit(nearestBounds(ol.extent.boundingExtent(xy),view),{size,padding:[pad,pad,pad,pad],maxZoom:10,duration:0});
 };
 view.on('change:resolution',()=>{if(mainSpokesState&&listOnly(mainSpokesState.keys,view.getResolution()))clearMainSpokes()});
 function layoutMainSpokes(){layoutSpokes(realMap,mainSpokeOverlays,mainSpokeSource)}
 realMap.on('postrender',layoutMainSpokes);

 // Only named city markers get this cue, not basemap labels, boundaries,
 // comparison shapes, or temporary locators for compact regions.
 // Plain names for dots whose key carries an address, a note or a local-language name.
 const plainDotNames=Object.freeze({"JPN:Shimizu Hokkaido": "Shimizu", "FRA:Pl. du Maréchal de Lattre de Tassigny": "Paris", "FRA:65 Rue des Grands Moulins": "Paris", "FRA:263 Av. Général Leclerc": "Rennes", "FRA:8 Av. de Saint-Mandé": "Paris", "FRA:9 Chem. des Alpins": "Grenoble", "FRA:20 Rue du Lac": "Lyon", "FRA:911 Av. Agropolis": "Montpellier", "FRA:44 Bd de Dunkerque": "Marseille", "FRA:Chem. de la Censive du Tertre": "Nantes", "FRA:20 Av. Albert Einstein": "Villeurbanne", "FRA:Cigéo (Bure–Saudron area)": "Bure", "FRA:Grand Narbonne and Narbonnaise park": "Narbonne", "FRA:Grenoble Alpes Métropole": "Grenoble", "CHE:Quartier Centre": "Lausanne", "CHE:Sitten": "Sion", "NLD:De Boelelaan 1105": "Amsterdam", "NLD:Almere Stad": "Almere", "NLD:Fryslân": "Friesland", "GBR:Adur & Worthing Councils": "Adur and Worthing", "GBR:Furness (Barrow-in-Furness reference)": "Barrow-in-Furness", "GBR:London, Borough of Brent": "Brent", "ITA:Bolzano municipal reference": "Bolzano", "ITA:Merano": "Meran", "ITA:Varna": "Vahrn", "DNK:Greve Kommune": "Greve", "SWE:215 79 Malmo": "Malmö", "SWE:Göteborg": "Gothenburg", "DEU:Köln": "Cologne", "DEU:München": "Munich", "DEU:Hannover": "Hanover", "DEU:Landkreis Lindau": "Lindau District", "EST:Ida-Virumaa": "Ida-Viru County", "ESP:Agurain / Salvatierra": "Salvatierra", "POL:Gdánsk": "Gdańsk", "POL:Krakow": "Kraków", "POL:Łodz": "Łódź", "POL:Lodz": "Łódź", "POL:Rydultowy": "Rydułtowy", "AUS:Fremante": "Fremantle", "SEN:Tivaoune Peul": "Tivaouane Peulh", "AUT:Sankt Florian": "St. Florian"});
 const plainOutlineNames=Object.freeze({"Bolzano municipal reference": "Bolzano", "Grenoble Alpes Métropole": "Greater Grenoble", "London": "Brent", "Nantes Métropole": "Greater Nantes", "München": "Munich", "Köln": "Cologne", "Göteborg": "Gothenburg", "Malmö kommun": "Malmö", "Greve Kommune": "Greve", "Gdánsk": "Gdańsk", "Łodz": "Łódź", "Rydultowy": "Rydułtowy", "Agurain / Salvatierra": "Salvatierra", "Almere Stad": "Almere", "Merano": "Meran", "Varna": "Vahrn", "Landkreis Lindau": "Lindau District", "Fremante": "Fremantle", "Sitten": "Sion", "Hannover": "Hanover", "Sankt Florian": "St. Florian"});
 function cityDotName(feature){
  const key=feature.get('key');
  if(feature.get('kind')!=='point'||feature.get('comparison')||!key.startsWith('city:'))return '';
  const [,country,...rest]=key.split(':'),full=rest.join(':').replace(/[\u200e\u200f]/g,'').trim(),town=full.split(',')[0].trim();
  // Drop postal codes and bracketed notes, but keep Frankfurt (Oder) whole.
  return plainDotNames[country+':'+full]||plainDotNames[country+':'+town]||
   town.replace(/^\d[\d ]*\s+/,'').replace(/(?:\s*\((?!Oder\))[^)]*\))+$/,'').trim();
 }
 function installCityDotCues(map,target,layer,isActive,activate,placesIn=placeLayer){
  const tip=document.createElement('div');
  tip.className='map-hover-label';tip.hidden=true;tip.setAttribute('aria-hidden','true');
  const ring=document.createElement('button');
  ring.type='button';ring.className='map-city-keyboard';ring.tabIndex=-1;
  ring.setAttribute('aria-label','Explore city markers');
  ring.setAttribute('aria-description','Use arrow keys to move between visible cities. Press Enter to open events.');
  target.append(tip,ring);
  // A selected dot keeps its name showing when the map doesn't already name
  // that town, so the reader needn't hover (touch screens can't). Only close up,
  // where the reader expects town names.
  const pinned=new Map();
  let pinTimer=0;
  const sameTown=(a,b)=>!!a&&!!b&&(a===b||a.startsWith(b+' ')||b.startsWith(a+' ')||a.startsWith(b+',')||b.startsWith(a+','));
  const boxesMeet=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  function clearPins(){for(const {label} of pinned.values())label.remove();pinned.clear();}
  // Selected dots, exactly as the selection layer paints them.
  function withOutlineTop(p){
   const f=p&&placesFor(p.feature.get('key'),map.getView().getResolution()).find(f=>placeCarries(f,p.feature.get('key'),map.getView().getResolution()));
   if(f){
    p.name=f.get('name');
    const e=nearestBounds(f.getGeometry().getExtent(),map.getView()),at=map.getPixelFromCoordinate([(e[0]+e[2])/2,e[3]]),size=map.getSize();
    if(at&&at[1]>34&&at[1]<size[1]&&at[0]>0&&at[0]<size[0])p.at=[at[0],at[1]+4];
   }
   return p;
  }
  function litCities(features=pointFeatures.values()){
   const resolution=map.getView().getResolution(),paint=selectedMarkerStyle;
   if(!isActive()||!map.getTarget()||!(resolution<5000))return [];
   return [...features].map(f=>withOutlineTop(info(f)))
    .filter(p=>p&&!(historyLens&&!historyLens.showsBase(p.feature))&&paint(p.feature,resolution));
  }
  // Names the map has really drawn within reach of a pixel. Names it left out
  // for lack of room aren't hit, so they don't count.
  function drawnNames(pixel,reach){
   return map.getFeaturesAtPixel(pixel,{hitTolerance:reach,
     layerFilter:l=>l instanceof ol.layer.VectorTile||l.get('dwpReferenceLayer')==='city-labels'})
    .filter(f=>f.get('layer')==='place'||!f.get('layer')&&f.get('name'))
    .map(f=>Object.entries(f.getProperties()).filter(([k,v])=>k.startsWith('name')&&typeof v==='string').map(([,v])=>norm(v)));
  }
  function countryNameBoxes(){
   const o=target.getBoundingClientRect();
   return [...target.querySelectorAll('.country-map-label')].filter(b=>!b.hidden&&b.offsetWidth).map(b=>{
    const r=b.getBoundingClientRect();return {name:norm(b.textContent),box:[r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top]};
   });
  }
  function namesCovered(box){
   const y=(box[1]+box[3])/2,seen=new Set();
   for(let x=box[0]+8;x<box[2];x+=16)for(const names of drawnNames([x,y],8))seen.add(names[0]);
   return seen.size;
  }
  function placePin(pin,[x,y]){
   const {label,side,w,h}=pin;
   label.style.left=(side==='right'?x+10:side==='left'?x-w-10:x-w/2)+'px';
   label.style.top=(side==='above'?y-h-9:side==='below'?y+9:y-h/2)+'px';
   label.style.visibility=buttonBoxes.some(b=>boxesMeet(b,pinBox(side,[x,y],w,h)))?'hidden':'';
  }
  function pinBox(side,[x,y],w,h){
   const l=side==='right'?x+10:side==='left'?x-w-10:x-w/2,t=side==='above'?y-h-9:side==='below'?y+9:y-h/2;
   return [l,t,l+w,t+h];
  }
  let buttonBoxes=[];
  function mapButtonBoxes(){
   const o=target.getBoundingClientRect();
   return [...target.querySelectorAll('.ol-control button')].map(b=>b.getBoundingClientRect()).filter(r=>r.width&&r.height)
    .map(r=>[r.left-o.left-3,r.top-o.top-3,r.right-o.left+3,r.bottom-o.top+3]);
  }
  function layoutPins(){
   pinTimer=0;
   const cities=litCities();clearPins();if(!cities.length)return;
   const size=map.getSize(),dots=[...pointFeatures.values()].map(f=>info(f)).filter(Boolean),countries=countryNameBoxes();let used=buttonBoxes=mapButtonBoxes();
   for(const city of cities.slice(0,12)){
    const mine=norm(city.name),[x,y]=city.pixel;
    if(drawnNames(city.pixel,30).some(names=>names.some(v=>sameTown(v,mine))))continue;
    if(countries.some(c=>c.name===mine&&boxesMeet(c.box,[x-30,y-30,x+30,y+30])))continue;
    const label=document.createElement('div');
    label.className='map-hover-label map-selected-label';label.setAttribute('aria-hidden','true');label.textContent=city.name;
    target.append(label);
    const w=label.offsetWidth,h=label.offsetHeight;let best=null;
    for(const side of ['above','below','right','left']){
     const box=pinBox(side,city.at||city.pixel,w,h);
     if(box[0]<4||box[1]<4||box[2]>size[0]-4||box[3]>size[1]-4)continue;
     const cost=used.filter(b=>boxesMeet(box,b)).length*100
      +dots.filter(d=>d.feature!==city.feature&&boxesMeet(box,[d.pixel[0]-6,d.pixel[1]-6,d.pixel[0]+6,d.pixel[1]+6])).length*10
      +countries.filter(c=>boxesMeet(box,c.box)).length*3+namesCovered(box);
     if(!best||cost<best.cost)best={side,cost,box};
    }
    if(!best||best.cost>=100){label.remove();continue;}
    used=[...used,best.box];
    const pin={label,side:best.side,w,h};pinned.set(city.feature,pin);placePin(pin,city.at||city.pixel);
    if(hovered?.feature===city.feature)tip.hidden=true;
   }
  }
  function queuePins(){if(!pinTimer)pinTimer=setTimeout(layoutPins,pinned.size?300:90);}
  // Follow the dot while the map moves; choose the side again once it settles.
  map.on('postrender',()=>{
   if(!pinned.size)return;
   const lit=new Map(litCities(pinned.keys()).map(p=>[p.feature,p]));
   for(const [feature,pin] of pinned){
    const point=lit.get(feature);
    if(point)placePin(pin,point.at||point.pixel);else{pin.label.remove();pinned.delete(feature);}
   }
  });
  map.on('rendercomplete',queuePins);
  let hovered=null,focused=null,showTimer=0,frame=0,dismissed=false;
  const hasFocus=()=>root.ownerDocument.activeElement===ring;
  function info(feature,pointerPixel){
   if(!isActive()||!map.getTarget()||!feature||!allowedKeys.has(feature.get('key')))return null;
   const name=cityDotName(feature);
   if(!name||(feature.get('proposedOnly')&&eventTime.value!=='proposed'))return null;
   const coordinate=nearestPoint(feature.getGeometry().getCoordinates(),map.getView()),size=map.getSize();
   let pixel=map.getPixelFromCoordinate(coordinate);
   // If the map is showing two copies of a city, label the hovered copy.
   if(pixel&&pointerPixel){
    const shift=Math.round((pointerPixel[0]-pixel[0])*map.getView().getResolution()/worldSpan);
    if(shift){coordinate[0]+=shift*worldSpan;pixel=map.getPixelFromCoordinate(coordinate)}
   }
   if(!size||!pixel||pixel[0]<0||pixel[1]<0||pixel[0]>size[0]||pixel[1]>size[1])return null;
   return {feature,name,pixel,coordinate};
  }
  function show(point){
   if(!point)return;
   if(pinned.has(point.feature)){tip.hidden=true;return;}
   tip.textContent=point.name;tip.hidden=false;
   const w=tip.offsetWidth,h=tip.offsetHeight,[x,y]=point.pixel;
   tip.style.left=Math.max(4,Math.min(target.clientWidth-w-4,x-w/2))+'px';
   tip.style.top=(y>=h+13?y-h-9:y+9)+'px';
  }
  function pointerClear(){
   clearTimeout(showTimer);showTimer=0;hovered=null;
  }
  function dismiss(){
   pointerClear();tip.hidden=true;dismissed=true;ring.classList.toggle('city-ring-visible',hasFocus());
  }
  function readings(){
   return isActive()?[...pointFeatures.values()].map(f=>info(f)).filter(Boolean):[];
  }
  function setFocused(point,reveal){
   focused=point;
   ring.hidden=!point;
   if(!point){ring.tabIndex=-1;ring.classList.remove('city-ring-visible');tip.hidden=true;return;}
   ring.tabIndex=0;ring.setAttribute('aria-label',point.name);
   ring.style.left=point.pixel[0]+'px';ring.style.top=point.pixel[1]+'px';
   ring.classList.toggle('city-ring-visible',reveal);
   if(reveal)show(point);
  }
  function refresh(){
   frame=0;
   if(!isActive()||!map.getSize()){setFocused(null,false);return;}
   if(hovered&&!hovered.place&&!info(hovered.feature,hovered.pixel))dismiss();
   let point=info(focused?.feature);
   if(!point){
    const [w,h]=map.getSize();
    point=readings().sort((a,b)=>Math.hypot(a.pixel[0]-w/2,a.pixel[1]-h/2)-Math.hypot(b.pixel[0]-w/2,b.pixel[1]-h/2))[0];
   }
   setFocused(point,hasFocus());
   if(hasFocus()&&dismissed)tip.hidden=true;
  }
  function queue(){if(!frame)frame=requestAnimationFrame(refresh);}
  eventLayer.on('change',queue);
  // Main map is behind the detail view while the detail view is open.
  observe(MutationObserver,()=>{if(!isActive())dismiss();queue()},chooser,{attributes:true,attributeFilter:['hidden']});
  map.on(['change:size','moveend'],queue);
  map.on('movestart',()=>{dismiss();dismissed=false});
  ring.addEventListener('focus',()=>{pointerClear();dismissed=false;refresh()});
  ring.addEventListener('blur',()=>{dismiss();dismissed=false});
  ring.addEventListener('click',e=>{
   const point=info(focused?.feature);
   if(!point)return;
   dismiss();activate({pixel:point.pixel,coordinate:point.coordinate,originalEvent:e,keyboardCity:point.feature.get('key')});
  });
  ring.addEventListener('keydown',e=>{
   const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!direction)return;
   e.preventDefault();e.stopPropagation();
   if(!focused){refresh();return;}
   const options=readings().filter(p=>p.feature!==focused.feature);
   let best=null,score=Infinity;
   for(const p of options){
    const x=p.pixel[0]-focused.pixel[0],y=p.pixel[1]-focused.pixel[1];
    const along=x*direction[0]+y*direction[1],cross=Math.abs(x*direction[1]-y*direction[0]);
    if(along>.1&&along+cross*2<score){best=p;score=along+cross*2;}
   }
   pointerClear();dismissed=false;setFocused(best||focused,true);
  });
  function leaveDot(){pointerClear();tip.hidden=true;}
  map.on('pointermove',e=>{
   if(!isActive()||e.dragging||e.originalEvent?.pointerType==='touch'){dismiss();return;}
   if(hasFocus()){ring.blur();dismissed=false;}
   const options=map.getFeaturesAtPixel(e.pixel,{layerFilter:l=>l===layer,hitTolerance:3})
    .map(f=>info(f,e.pixel)).filter(Boolean)
    .sort((a,b)=>Math.hypot(a.pixel[0]-e.pixel[0],a.pixel[1]-e.pixel[1])-Math.hypot(b.pixel[0]-e.pixel[0],b.pixel[1]-e.pixel[1]));
   let point=options[0];
   const place=!point&&placeAt(map,e.pixel,placesIn);
   if(place){const feature=pointFeatures.get(placeKeys(place,map.getView().getResolution())[0]);point={feature,name:place.get('name'),pixel:e.pixel,coordinate:feature.getGeometry().getCoordinates(),place:true};}
   if(!point){if(hovered)leaveDot();return;}
   if(point.feature===hovered?.feature&&point.coordinate[0]===hovered.coordinate[0]&&(!tip.hidden||showTimer||dismissed))return;
   pointerClear();tip.hidden=true;hovered=point;dismissed=false;
   showTimer=setTimeout(()=>{showTimer=0;if(hovered===point)show(point.place?point:info(point.feature,point.pixel));},240);
  });
  target.addEventListener('pointerleave',()=>{if(!hasFocus())leaveDot()});
  // Escape dismisses the tooltip without opening/closing anything else.
  scopedListen(root,'keydown',e=>{
   if(e.key==='Escape'&&!tip.hidden&&(hasFocus()||hovered)){tip.hidden=true;clearTimeout(showTimer);dismissed=true;e.preventDefault();}
  },true);
  queue();
  return {dismiss};
 }
 function areaAt(hits){
  const eligible=hits.filter(f=>f.get('kind')!=='point'&&selectableKeys.has(f.get('key')));
  const regions=eligible.filter(f=>f.get('kind')==='region').sort((a,b)=>ol.extent.getArea(a.getGeometry().getExtent())-ol.extent.getArea(b.getGeometry().getExtent()));
  return regions[0]||eligible.find(f=>f.get('kind')==='country');
 }
 const mainDotCues=installCityDotCues(realMap,container,eventLayer,()=>chooser.hidden&&editorialFilter!=='film',activateMainPixel);
 watchMapTap(realMap);
 // The Films switch: each case with a film shows as a small picture from it, at its
 // place, instead of a dot. Pictures grow with the zoom; where they would cover each
 // other they share one stack with a count. Page only: the data feed is not involved.
 const filmsOn=()=>editorialFilter==='film';
 const filmLayer=document.createElement('div'),filmPeek=document.createElement('div');
 filmLayer.className='film-pins';filmLayer.hidden=true;filmPeek.className='film-peek';filmPeek.hidden=true;filmPeek.setAttribute('aria-hidden','true');
 filmLayer.append(filmPeek);
 const filmAnchors=new Map(),filmPins=new Map();
 let filmRows=[],filmGroups=[],filmGroupKey='',filmTapAt=-Infinity,filmDragged=false,filmTray=null,filmPeekTimer=0,filmOpener=null;
 const filmInside=f=>{
  const g=f.getGeometry(),shape=g.getType()==='MultiPolygon'?g.getPolygons().reduce((a,b)=>a.getArea()>=b.getArea()?a:b):g;
  return shape.getInteriorPoint?.().getCoordinates().slice(0,2)||ol.extent.getCenter(g.getExtent());
 };
 // A case with a dot uses the dot's spot. Otherwise the picture sits inside its area, without a pointer.
 function filmAnchor(a){
  if(!filmAnchors.has(a.id)){
   const keys=[...(recordPointKeys.get(a.id)||[])],key=keys.includes(a.map_key)?a.map_key:keys[0];
   if(key)filmAnchors.set(a.id,{at:pointFeatures.get(key).getGeometry().getCoordinates(),key,exact:true});
   else{
    const area=regionBoundaryFeatures.get(recordRegionBoundary(a))||eventFeatures.find(f=>f.get('key')===a.map_key&&f.get('kind')!=='point')||
     eventFeatures.find(f=>countryCodesFor(a).some(c=>f.get('key')==='country:'+c));
    filmAnchors.set(a.id,area?{at:filmInside(area),key:a.map_key,exact:false}:null);
   }
  }
  return filmAnchors.get(a.id);
 }
 const filmTitle=a=>englishCardTitles[a.id]||a.name;
 const filmPlace=a=>{
  const at=filmAnchor(a),dot=at?.exact&&cityDotName(pointFeatures.get(at.key));
  if(dot)return dot;
  const area=!at?.exact&&regionBoundaryFeatures.get(recordRegionBoundary(a));
  return area?mapName(area).split(' · ')[0]:countryCodesFor(a).map(countryName).join(' and ');
 };
 // 46 px with the whole world in view, about a quarter larger with each zoom step.
 const filmWidth=res=>Math.max(38,Math.min(compactMap?132:176,46*Math.pow(40000/res,.3)));
 const filmStep=res=>Math.round(Math.log2(res)*4)/4;
 setFilmRows=function(rows){
  const on=filmsOn();
  filmLayer.hidden=!on;root.classList.toggle('films-on',on);
  if(!on){hideFilmPeek();closeFilmTray();filmRows=[];filmGroups=[];filmGroupKey='';for(const pin of filmPins.values())pin.box.remove();filmPins.clear();return;}
  // Films chosen to stand out come first, so they are the ones on top of a stack.
  filmRows=rows.filter(a=>caseFilm(a.id)&&filmAnchor(a)).sort((a,b)=>Object.hasOwn(featuredVideos,b.id)-Object.hasOwn(featuredVideos,a.id));
  filmGroupKey='';
 };
 function groupFilms(res){
  const chosen=sidebarFocus?.id||selectedEvent||'',key=filmStep(res)+'|'+chosen+'|'+filmRows.length+filmRows.map(a=>a.id).join();
  if(key===filmGroupKey)return;
  filmGroupKey=key;filmGroups=groupFilmsAt(2**filmStep(res),chosen);
 }
 function groupFilmsAt(at,chosen){
  const w=filmWidth(at)+14,h=w*9/16+30,lift=(h/2-14)*at,groups=[];
  for(const a of [...filmRows].sort((x,y)=>(y.id===chosen)-(x.id===chosen))){
   const spot=filmAnchor(a),p=[spot.at[0],spot.at[1]+(spot.exact?lift:0)];let best=null,near=Infinity;
   for(const g of groups){
    const dx=Math.abs(g.mid[0]-p[0])/at,dy=Math.abs(g.mid[1]-p[1])/at;
    if(dx<w&&dy<h&&dx/w+dy/h<near){best=g;near=dx/w+dy/h;}
   }
   if(best)best.rows.push(a);else groups.push({lead:a,at:spot.at,mid:p,exact:spot.exact,rows:[a]});
  }
  return groups;
 }
 function filmImage(film){
  const img=document.createElement('img');
  img.alt='';img.decoding='async';img.draggable=false;img.referrerPolicy='no-referrer';
  img.addEventListener('error',()=>{img.hidden=true;});img.src=film.picture;return img;
 }
 // The same link the card uses, so the page's film player opens it large in one click.
 function filmLink(a){
  const film=caseFilm(a.id),link=document.createElement('a');
  link.href=film.url;link.target='_blank';link.rel='noopener noreferrer';link.draggable=false;
  if(film.here)link.dataset.film=film.here;if(film.start)link.dataset.start=film.start;if(film.film)link.dataset.watch=new URL(film.url).pathname;
  link.addEventListener('click',e=>{if(!e.defaultPrevented&&!e.button)showFilmCard(a,e);});
  return link;
 }
 function filmStill(film,mark){
  const still=document.createElement('span'),play=document.createElement('span');
  still.className='film-still';play.className='film-mark';play.textContent=mark;play.setAttribute('aria-hidden','true');
  still.append(filmImage(film),play);return still;
 }
 // Open the case beside the film, as a click on its dot would, and keep the map where it is.
 function showFilmCard(a,e){
  const key=filmAnchor(a)?.key||a.map_key,center=view.getCenter().slice(),resolution=view.getResolution();
  cancelPointPulse();
  if(!openHistoryMapCard([a],key)){
   choose(a.map_key,a.id);selectSidebarEvent(a,key,{animatePoint:false});
   view.cancelAnimations();view.setCenter(center);view.setResolution(resolution);
  }
  crumb(e,playsFilm(e)?'film':'event',{caseId:a.id});
 }
 function makeFilmPin(group){
  const {lead,rows}=group,film=caseFilm(lead.id),many=rows.length>1;
  const box=document.createElement('div'),act=many?document.createElement('button'):filmLink(lead),name=document.createElement('span');
  box.className='film-pin'+(many?' stack':'')+(rows.length===2?' pair':'')+(group.exact?'':' no-spot');
  name.className='film-name';name.textContent=filmPlace(lead);if(rows.some(a=>filmPlace(a)!==filmPlace(lead))){const more=document.createElement('span');more.textContent=' + more';name.append(more);}
  act.append(filmStill(film,many?'▶ '+rows.length:'▶'),name);
  if(many){
   act.type='button';act.setAttribute('aria-label',rows.length+' films near '+filmPlace(lead)+'. Zoom in to separate them.');
   act.addEventListener('click',e=>{if(!e.defaultPrevented)openFilmStack(pin.group,act);});
  }else{
   const heading=document.createElement('strong');heading.hidden=true;heading.textContent=film.label;act.append(heading); // the player's title
   act.setAttribute('aria-label','Play film: '+film.label+'. '+filmTitle(lead)+', '+filmPlace(lead));
  }
  const pin={box,group,many};
  act.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')queueFilmPeek(pin);});
  act.addEventListener('pointerleave',hideFilmPeek);act.addEventListener('keyup',e=>{if(e.key==='Tab')queueFilmPeek(pin);});act.addEventListener('blur',hideFilmPeek);
  box.append(act);return pin;
 }
 // Runs with every map frame: only pictures in view exist, so only those are fetched.
 function placeFilms(){
  if(!filmsOn())return;
  const size=realMap.getSize(),res=view.getResolution(),c=view.getCenter();if(!size||!(res>0))return;
  groupFilms(res);
  const w=filmWidth(res),seen=new Set(),chosen=sidebarFocus?.id||selectedEvent;
  filmLayer.style.setProperty('--fw',w.toFixed(1)+'px');
  for(const group of filmGroups){
   const p=nearestPoint(group.at,view),x=(p[0]-c[0])/res+size[0]/2,y=(c[1]-p[1])/res+size[1]/2;
   if(x<-w||y<-w||x>size[0]+w||y>size[1]+w)continue;
   const key=group.lead.id+':'+group.rows.length;seen.add(key);
   let pin=filmPins.get(key);
   if(!pin){pin=makeFilmPin(group);filmPins.set(key,pin);filmLayer.append(pin.box);}
   pin.group=group;pin.x=x;pin.y=y;
   pin.box.style.transform='translate('+(x-w/2).toFixed(1)+'px,'+y.toFixed(1)+'px)';
   pin.box.style.zIndex=Math.max(1,Math.round(y)+1000);
   pin.box.classList.toggle('chosen',!!chosen&&group.rows.some(a=>a.id===chosen));
  }
  for(const [key,pin] of filmPins)if(!seen.has(key)&&!pin.box.contains(filmOpener)){pin.box.remove();filmPins.delete(key);}
 }
 // Names give way to pictures and to each other: the chosen case first, then the biggest stacks.
 function settleFilmNames(w,h){
  const pins=[...filmPins.values()],taken=pins.map(p=>{const foot=p.group.exact?p.y-8:p.y+h/2;return {p,box:[p.x-w/2-2,foot-h-(p.many?10:2),p.x+w/2+(p.many?10:2),foot]};});
  for(const p of pins)if(!p.name){ // each name is measured once: with "+ more", and without it
   p.name=p.box.querySelector('.film-name');p.tall=p.name.offsetHeight;p.wide=[p.name.offsetWidth];
   if(p.name.children.length)p.wide.push(p.name.offsetWidth-p.name.firstElementChild.offsetWidth);
  }
  for(const p of pins.sort((a,b)=>b.box.classList.contains('chosen')-a.box.classList.contains('chosen')||b.group.rows.length-a.group.rows.length)){
   const top=p.group.exact?p.y+1:p.y+h/2+3,boxes=p.wide.map(wide=>[p.x-wide/2,top,p.x+wide/2,top+p.tall]);
   const fits=boxes.findIndex(box=>!taken.some(t=>t.p!==p&&box[0]<t.box[2]&&box[2]>t.box[0]&&box[1]<t.box[3]&&box[3]>t.box[1]));
   p.name.classList.toggle('no-room',fits<0);p.name.classList.toggle('short',fits===1);
   p.nameBox=boxes[fits]||null;if(p.nameBox)taken.push({p,box:p.nameBox});
  }
 }
 // Country names and scope tags are drawn above the pictures; step aside where one is covered.
 // The map wraps each name in a box of its own, and that box takes clicks even while the name is hidden.
 function letFilmClicksThrough(label,on){
  label.classList.toggle('behind-film',on);label.closest('.ol-overlay-container')?.classList.toggle('lets-film-click',on);
 }
 function clearFilmLabels(){
  const labels=container.querySelectorAll('.country-map-label,.scope-chip-overlay');
  if(!filmsOn()){for(const label of labels)letFilmClicksThrough(label,false);return;}
  const o=container.getBoundingClientRect(),w=filmWidth(view.getResolution()),h=w*9/16;settleFilmNames(w,h);
  const boxes=[...filmPins.values()].map(({x,y,group})=>{const foot=group.exact?y-8:y+h/2;return [x-w/2,foot-h-8,x+w/2+8,foot];});
  for(const pin of filmPins.values())if(pin.nameBox)boxes.push(pin.nameBox);
  const covered=[...labels].map(label=>{
   const r=label.getBoundingClientRect(),x=r.left-o.left,y=r.top-o.top;
   return boxes.some(b=>x<b[2]&&x+r.width>b[0]&&y<b[3]&&y+r.height>b[1]);
  });
  labels.forEach((label,i)=>letFilmClicksThrough(label,covered[i]));
 }
 function hideFilmPeek(){clearTimeout(filmPeekTimer);filmPeek.hidden=true;}
 function queueFilmPeek(pin){hideFilmPeek();if(filmWidth(view.getResolution())<170)filmPeekTimer=setTimeout(()=>showFilmPeek(pin),140);}
 function showFilmPeek(pin){
  if(!pin.box.isConnected||view.getAnimating()||view.getInteracting())return;
  const {lead,rows}=pin.group,film=caseFilm(lead.id),title=document.createElement('strong'),note=document.createElement('span');
  title.textContent=pin.many?rows.length+' films here':film.label;
  note.textContent=pin.many?'Click to zoom in and see them all.':filmTitle(lead)+' · '+film.credit;
  filmPeek.replaceChildren(...(pin.many?[]:[filmImage(film)]),title,note);filmPeek.hidden=false;
  const [W,H]=realMap.getSize(),w=filmPeek.offsetWidth,h=filmPeek.offsetHeight,tall=filmWidth(view.getResolution())*9/16+16;
  const above=pin.y-tall-h-8,y=above>=4?above:Math.min(H-h-4,pin.y+(pin.group.exact?26:tall/2+26));
  filmPeek.style.transform='translate('+Math.max(4,Math.min(W-w-4,pin.x-w/2))+'px,'+Math.max(4,y)+'px)';
 }
 // A click on a stack zooms in only until its pictures come apart, and never so far that
 // one of them would be cut off or sit under the buttons. Films from one spot open in a tray.
 function openFilmStack(group,opener){
  hideFilmPeek();
  const size=realMap.getSize(),ids=new Set(group.rows.map(a=>a.id)),chosen=sidebarFocus?.id||selectedEvent||'';
  const apart=res=>groupFilmsAt(res,chosen).filter(g=>g.rows.some(a=>ids.has(a.id))).length;
  const first=filmStep(view.getResolution()),last=filmStep(view.getResolutionForZoom(11)),all=first>last?apart(2**last):1;
  const buttons=surpriseBottom(),room=[12,buttons+8,size[0]-14,size[1]-66];
  // Where the pictures would reach, in pixels from the first film's place.
  function reach(res){
   const w=filmWidth(res),h=w*9/16+4,b=[Infinity,Infinity,-Infinity,-Infinity],o=filmAnchor(group.lead).at;
   for(const a of group.rows){
    const {at,exact}=filmAnchor(a),x=(at[0]-o[0])/res,y=(o[1]-at[1])/res,foot=exact?y:y+h/2;
    b[0]=Math.min(b[0],x-w/2);b[2]=Math.max(b[2],x+w/2+8);b[1]=Math.min(b[1],foot-h-16);b[3]=Math.max(b[3],foot+22);
   }
   return b;
  }
  let target=null,spare=2;
  for(let step=first-.25;all>1&&step>=last;step-=.25){
   const b=reach(2**step);
   if(b[2]-b[0]>room[2]-room[0]||b[3]-b[1]>room[3]-room[1])break;
   target=2**step;
   if(apart(target)>=all&&!spare--)break; // apart, plus a little air
  }
  if(!target||apart(target)<2){openFilmTray(group,opener);return;}
  const b=reach(target),o=nearestPoint(filmAnchor(group.lead).at,view);
  const center=[o[0]+((b[0]+b[2])/2-(room[0]+room[2]-size[0])/2)*target,o[1]-((b[1]+b[3])/2-(room[1]+room[3]-size[1])/2)*target];
  view.cancelAnimations();view.animate({center,resolution:target,duration:reduced()?0:450});
 }
 const surpriseBottom=()=>{const r=container.querySelector('.map-surprise-control')?.getBoundingClientRect();return r?r.bottom-container.getBoundingClientRect().top:44;};
 function closeFilmTray(focus){
  if(!filmTray)return;
  filmTray.remove();filmTray=null;
  const back=filmOpener;filmOpener=null;
  if(focus&&back?.isConnected)back.focus({preventScroll:true});
 }
 function openFilmTray(group,opener){
  closeFilmTray();
  const places=[...new Set(group.rows.map(filmPlace))],bar=document.createElement('header'),head=document.createElement('strong'),close=document.createElement('button'),items=document.createElement('ul');
  filmTray=document.createElement('section');filmTray.className='film-tray';filmTray.setAttribute('role','dialog');
  head.textContent=group.rows.length+' films'+(places.length===1?' in '+places[0]:'');filmTray.setAttribute('aria-label',head.textContent);
  close.type='button';close.textContent='✕ Close';close.addEventListener('click',()=>closeFilmTray(true));bar.append(head,close);
  for(const a of group.rows){
   const film=caseFilm(a.id),item=document.createElement('li'),link=filmLink(a),label=document.createElement('strong'),title=document.createElement('small');
   label.textContent=film.label;title.textContent=filmTitle(a);link.append(filmStill(film,'▶'),label,title);item.append(link);items.append(item);
  }
  filmTray.append(bar,items);filmOpener=opener;
  filmTray.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeFilmTray(true);}});
  // Outside the map's own viewport, so scrolling and dragging here never move the map.
  container.append(filmTray);close.focus({preventScroll:true});
 }
 realMap.getOverlayContainer().append(filmLayer);
 realMap.on('postrender',placeFilms);realMap.on('rendercomplete',clearFilmLabels);
 let filmLabelTimer=0;
 realMap.on('postrender',()=>{if(filmsOn()&&!filmLabelTimer)filmLabelTimer=setTimeout(()=>{filmLabelTimer=0;clearFilmLabels();},100);});
 cleanup.push(()=>clearTimeout(filmLabelTimer));
 realMap.on('movestart',()=>{hideFilmPeek();closeFilmTray();});
 // The map can still be dragged by a picture; only a click without a drag plays it.
 let filmDown=null;
 filmLayer.addEventListener('pointerdown',e=>{filmDown=[e.clientX,e.clientY];filmDragged=false;});
 scopedListen(root.ownerDocument,'pointermove',e=>{if(filmDown&&Math.hypot(e.clientX-filmDown[0],e.clientY-filmDown[1])>6)filmDragged=true;});
 filmLayer.addEventListener('click',e=>{
  filmTapAt=performance.now();hideFilmPeek();
  if(e.detail&&filmDragged){e.preventDefault();e.stopPropagation();}
  filmDown=null;
 },true);
 filmLayer.addEventListener('dblclick',e=>e.stopPropagation());
 // The map reports the same click a moment later; it has been dealt with.
 const filmTookClick=()=>performance.now()-filmTapAt<700;
 realMap.on('singleclick',e=>{if(filmTookClick())return;mainDotCues.dismiss();activateMainPixel(e)});
 function openHistoryMapCard(rows,key){
  if(!historyLens?.browsing()||rows.length!==1)return false;
  const row=rows[0];
  clearCompactReading();clearMapChooser();cancelSidebarMotion(main);
  if(programmeFocus)clearProgramme();
  topicCountryScope=null;active=null;selectedEvent=null;viewPlaceKeys=null;countryNav.value='';
  sidebarFocus={id:row.id,key};pick('sidebar-location-note')?.remove();
  historyOpenTarget=row.id;
  try{render();}finally{historyOpenTarget=null;}
  const title=list.querySelector('.sidebar-event-select[data-event-id="'+CSS.escape(row.id)+'"]');
  if(!title)return false;
  if(title.getAttribute('aria-expanded')!=='true')title.closest('.case')?.querySelector('.case-toggle')?.click();
  else centerClickedSidebarTitle(title);
  // In the stacked layout, the sidebar can be below the map's viewport.
  if(!matchMedia('(min-width: 900px)').matches)
   title.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  refreshBasemap();
  return true;
 }
 function activateMainPixel(e){
  const origin=trustedMapTap(realMap,e);
  cancelPointPulse();
  const hits=hitAt(e.pixel);
  const hitComparison=hits.filter(f=>f.get('comparison')).map(f=>({f,p:realMap.getPixelFromCoordinate(nearestPoint(f.getGeometry().getCoordinates(),view))})).map(({f,p})=>({f,d:Math.hypot(p[0]-e.pixel[0],p[1]-e.pixel[1])})).filter(x=>x.d<=6).sort((a,b)=>a.d-b.d)[0];
  if(hitComparison&&!e.keyboardCity){
   const key=hitComparison.f.get('key'),row=comparisonRows.find(a=>a.map_key===key&&visible(a));
   if(row){crumb(origin,'dot',{count:1,rows:[row],caseId:row.id});const center=view.getCenter().slice(),resolution=view.getResolution();choose(key,row.id);selectSidebarEvent(row,key,{animatePoint:false});view.cancelAnimations();view.setCenter(center);view.setResolution(resolution);crumb(origin,'event');return;}
  }
  const points=[...hits.filter(f=>f.get('kind')==='point'),...goldMarkerHits(realMap,e.pixel)],keys=withGoldHomes(e.keyboardCity?[e.keyboardCity]:points.map(f=>f.get('key')));
  const place=keys.length?null:placeAt(realMap,e.pixel,placeLayer);if(place)keys.push(...withGoldHomes(placeKeys(place,view.getResolution())));
  notePick(keys,place);
  if(keys.length){
   const rows=data.filter(a=>visible(a)&&keys.some(k=>matchesMarker(a,k)));
   crumb(origin,'dot',{count:rows.length,rows,caseId:rows.length===1?rows[0].id:null});
   if(openHistoryMapCard(rows,keys[0])){crumb(origin,'event');return;}
   if(rows.length===1){crumb(origin,'event');const center=view.getCenter().slice(),resolution=view.getResolution();choose(rows[0].map_key,rows[0].id);selectSidebarEvent(rows[0],keys[0],{animatePoint:false});view.cancelAnimations();view.setCenter(center);view.setResolution(resolution);return}
   if(keys.length===1||goldSpotCity(keys)){const center=view.getCenter().slice(),resolution=view.getResolution();choose(goldSpotCity(keys)||keys[0]);view.cancelAnimations();view.setCenter(center);view.setResolution(resolution);}
   else{clearMapChooser();sidebarFocus=null;selectedEvent=null;active='view:extent';countryNav.value='';main.spoke=null;detail.spoke=null;detailPanel.hidden=true;viewPlaceKeys=new Set(keys);render();heading.textContent='Events at this location';const note=pick('sidebar-location-note');if(note)note.textContent='Select an event at this location.'}
   if(keys.length>1&&!place&&!goldSpotCity(keys))showEvents(keys,e.coordinate);else showMainSpokes(keys);if(rows.length>1)crumb(origin,'cluster');return;
  }
  clearMapChooser();const area=areaAt(hits);
  if(!area&&collapsedCards&&(sidebarFocus||selectedEvent||list.querySelector('.case-toggle[aria-expanded="true"], .scroll-map-focus'))){dismissSidebarCard();return;}
  if(area&&historyLens?.browsing()){
   const key=area.get('key'), q=eventSearchMatcher(norm(search.value));
   if(openHistoryMapCard(data.filter(row=>visible(row)&&q(row)&&matchesArea(row,key)),key)){crumb(origin,'place');return;}
  }
  level.value='all';if(area){choose(area.get('key'));crumb(origin,'place')}else{choose(null);const note=pick('sidebar-location-note');if(note)note.textContent='';}
 }
 realMap.on('pointermove',e=>{
  if(!chooser.hidden||e.originalEvent?.pointerType==='touch'){setHoveredRegion(null);return}
  if(e.dragging){setHoveredRegion(null);return}
  const hits=hitAt(e.pixel),feature=hits.find(f=>f.get('kind')==='point')||placeAt(realMap,e.pixel,placeLayer)||areaAt(hits);
  setHoveredRegion(feature||null);
  container.style.cursor=feature&&(feature.get('kind')==='place'||(feature.get('kind')==='point'?allowedKeys:selectableKeys).has(feature.get('key')))?'pointer':'';
 });
 container.addEventListener('pointerleave',()=>setHoveredRegion(null));
 container.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)clearMapChooser()});
 let twoTap=null;
 container.addEventListener('touchstart',e=>{if(e.touches.length===2)twoTap={time:performance.now(),points:[...e.touches].map(t=>[t.clientX,t.clientY]),moved:false};else twoTap=null},{passive:true});
 container.addEventListener('touchmove',e=>{if(twoTap&&e.touches.length===2)twoTap.moved ||= [...e.touches].some((t,i)=>Math.hypot(t.clientX-twoTap.points[i][0],t.clientY-twoTap.points[i][1])>10)},{passive:true});
 container.addEventListener('touchend',e=>{if(twoTap&&e.touches.length===0){if(!twoTap.moved&&performance.now()-twoTap.time<280)view.animate({zoom:view.getZoom()-1,duration:reduced()?0:180});twoTap=null}},{passive:true});
 let viewportCardAnchor=null, originalTabFootprint=null;
 deferSidebarCenter=title=>viewportCardAnchor?.title===title;
 function finishSidebarLocation(anchor){
  if(!anchor||sidebarFocus?.id!==anchor.title.dataset.eventId||active!=='view:extent')return;
  const title=[...list.querySelectorAll('.sidebar-event-select')].find(b=>b.dataset.eventId===anchor.title.dataset.eventId&&b.dataset.siteId===anchor.title.dataset.siteId);
  if(!title)return;
  const panel=root.querySelector('.case-panel');
  // Rebuilding the list can change every preceding row. Keep the chosen
  // heading at its prior on-screen position before doing one smooth scroll.
  const target=anchor.keepTab?title.closest('.case'):title;
  const offset=target.getBoundingClientRect().top-panel.getBoundingClientRect().top;
  if(Math.abs(offset-anchor.top)>1)panel.scrollTo({top:panel.scrollTop+offset-anchor.top,behavior:'instant'});
  if(!anchor.keepTab)centerClickedSidebarTitle(title,collapsedCards);
 }
 realMap.on('movestart',()=>setHoveredRegion(null));
 realMap.on('moveend',()=>{
  if(consumeCountryCameraMove(realMap)||settledSpokeRoomPan(realMap))return;
  if(meetingPanTarget){const target=meetingPanTarget;meetingPanTarget=null;if(view.getCenter().every((v,i)=>Math.abs(v-target[i])<.001))return;}
  if(active!=='view:extent'||!chooser.hidden){viewportCardAnchor?.restoreTab?.();return;}
  viewPlaceKeys=mainViewKeys();
  const anchor=viewportCardAnchor;
  viewportCardAnchor=null;
  render();
  // The camera changes which cards are above the one just opened.
  // Restore the clicked card by identity after rebuilding the viewport list.
  finishSidebarLocation(anchor);
 });
 showActiveViewResults=()=>{
  clearCompactReading();
  if(detailMap&&!chooser.hidden){limit=75;showDetailAreaResults();root.querySelector('.case-panel').scrollTop=0;return;}
  clearMapChooser();view.cancelAnimations();
  active='view:extent';selectedEvent=null;sidebarFocus=null;countryNav.value='';limit=75;
  viewPlaceKeys=mainViewKeys();
  render();heading.textContent='Events shown in this view';
  const note=pick('sidebar-location-note');if(note)note.textContent='';
  root.querySelector('.case-panel').scrollTop=0;
 };
 if(countPills){
  // Two pills replace the "Show events in this view" buttons: every event the filters match,
  // and those in the current view. Each lists its events, and shows pressed while it does.
  root.classList.add('dwp-count-pills');
  const pills=document.createElement('div');pills.className='count-pills';
  pills.setAttribute('role','group');pills.setAttribute('aria-label','Matching map listings');
  const pill=label=>{const button=document.createElement('button'),number=document.createElement('span');button.type='button';button.className='count-pill';number.className='count-pill-number';button.append(label+' ',number);return [button,number]};
  const pillLabels=typeof countPills==='object'?countPills:{};
  const [allPill,allNumber]=pill(pillLabels.total||'Total'),[viewPill,viewNumber]=pill(pillLabels.inView||'In view');
  const scopeCount=document.createElement('p');scopeCount.className='dwp-scope-count';
  scopeCount.hidden=true;scopeCount.setAttribute('aria-live','polite');
  pills.append(allPill,viewPill);pick('result-count').before(scopeCount,pills);
  allPill.onclick=()=>{
   clearCompactReading();
   clearMapChooser();cancelSidebarMotion(main);view.cancelAnimations();
   active=null;selectedEvent=null;sidebarFocus=null;countryNav.value='';viewPlaceKeys=null;limit=75;
   main.spoke=null;main.spokeKeys=null;detailPanel.hidden=true;pick('sidebar-location-note')?.remove();
   render();draw();refreshBasemap();root.querySelector('.case-panel').scrollTop=0;
  };
  viewPill.onclick=()=>showActiveViewResults();
  const updateCountPills=()=>{
   const matchesQuery=eventSearchMatcher(norm(search.value).trim());
   const rows=data.filter(a=>visible(a)&&matchesQuery(a));
   const saved=viewPlaceKeys;viewPlaceKeys=detailMap&&!chooser.hidden?keysForView(detailView.calculateExtent(detailMap.getSize())):mainViewKeys();
   const inView=viewPlaceKeys===null?rows.length:rows.filter(a=>matchesArea(a,'view:extent')).length;
   viewPlaceKeys=saved;
   allNumber.textContent=rows.length;viewNumber.textContent=inView;
   allPill.setAttribute('aria-pressed',String(!active&&!selectedEvent&&!programmeFocus));
   viewPill.setAttribute('aria-pressed',String(active==='view:extent'&&!selectedEvent&&!programmeFocus));
  };
  const renderBeforePills=render;render=function(){
   renderBeforePills();
   const scope=activeSidebarScope(),n=Number(count.dataset.ordinaryCount)||0;
   const area=!selectedEvent&&!programmeFocus?active:null;
   const country=area?.startsWith('country:')?countryName(area.slice(8)):'';
   const grouping=area==='uk:GBR'||area===EU_SCOPE;
   const place=n>1&&/^(city|region|county|nation):/.test(area||'')?placeName(area):'';
   const noun=n===1?'listing':'listings';
   const text=country?n+' '+noun+' in '+country:
    scope&&(grouping||n>1)?n+' '+scope+' '+noun:place?n+' '+noun+' in '+place:'';
   if(scopeCount.textContent!==text)scopeCount.textContent=text;
   scopeCount.hidden=!text;
   updateCountPills();
  };
  realMap.on('moveend',updateCountPills);updateCountPills();
 }
 let settleCompactReading=()=>{},dismissCompactReading=()=>{};
 if(collapsedCards){
  let readingKey=null,arrowOpenedKey=null,lastTitleLocation=null;
  const cameraDestination=()=>{
   const current=view.getState(),moving=view.getAnimating();
   return {center:(moving&&current.nextCenter?.every(Number.isFinite)?current.nextCenter:current.center).slice(),
    resolution:moving&&Number.isFinite(current.nextResolution)?current.nextResolution:current.resolution};
  };
  const alreadyLocated=key=>{
   if(lastTitleLocation?.key!==key)return false;
   const {center,resolution}=cameraDestination(),previous=lastTitleLocation;
   return resolution<=previous.resolution*1.005&&
    Math.hypot(center[0]-previous.center[0],center[1]-previous.center[1])<=Math.max(resolution,previous.resolution)*3;
  };
  const arrowOpenedAndNeedsLocate=key=>arrowOpenedKey===key&&!alreadyLocated(key);
  // A dot opens a card without moving the map. Try the title's own camera move,
  // put the camera back before anything is painted, and compare the two. A small
  // pan or zoom since then still counts as being there, so the title can close the card.
  const mapIsAway=title=>{
   const record=data.find(a=>a.id===title.dataset.eventId);
   if(!record||alreadyLocated(keyFor(title)))return false;
   const now=cameraDestination(),note=pick('sidebar-location-note'),noteText=note?.textContent;
   let there;
   surpriseCameraSample=true;
   try{fitSelectedRecord(record,findLocalSite(record,title.dataset.siteId||undefined)?.key);there=cameraDestination();}
   finally{
    surpriseCameraSample=false;
    view.cancelAnimations();view.setCenter(now.center);view.setResolution(now.resolution);
    if(note)note.textContent=noteText;
   }
   const [width,height]=realMap.getSize()||[0,0],near=Math.min(width,height)/4;
   return now.resolution>there.resolution*1.2||
    Math.hypot(now.center[0]-there.center[0],now.center[1]-there.center[1])>now.resolution*near;
  };
  // An explicit close must survive a rerender even when the list has only one case.
  let closedKey=null;
  const cardsNow=()=>[...list.querySelectorAll(':scope > section.case')].filter(card=>card.querySelector(':scope > h3 .sidebar-event-select'));
  const titleFor=card=>card.querySelector(':scope > h3 .sidebar-event-select');
  const keyFor=title=>title.dataset.eventId+'|'+(title.dataset.siteId||'');
  const setters=new WeakMap(),closingCards=new WeakMap();
  const isOpen=card=>titleFor(card)?.getAttribute('aria-expanded')==='true';
  const openCard=()=>cardsNow().find(isOpen);
  const stopClose=card=>{
   const close=closingCards.get(card);
   if(!close)return;
   close.finish();
   close.motion.cancel();
  };
  const animateCardHeight=(card,from,to)=>card.animate([
   {height:from+'px',overflow:'clip',boxSizing:'border-box',minHeight:0},
   {height:to+'px',overflow:'clip',boxSizing:'border-box',minHeight:0}
  ],{duration:220,easing:'cubic-bezier(.2,.7,.3,1)'});
  const easeOpen=(card,from)=>{
   if(!Number.isFinite(from)||!card.isConnected||typeof card.animate!=='function'||reduced())return;
   const height=card.getBoundingClientRect().height;
   if(height-from<1)return;
   const motion=animateCardHeight(card,from,height),pending={motion,height};
   openingCardMotions.set(card,pending);
   motion.onfinish=motion.oncancel=e=>{
    if(openingCardMotions.get(card)!==pending)return;
    openingCardMotions.delete(card);
    if(e.type==='finish'&&pending.revealAfter&&card.isConnected&&isOpen(card))
     centerClickedSidebarTitle(pending.revealAfter,true);
   };
  };
  const setReading=(card,open,animateClose=false)=>{
   const key=keyFor(titleFor(card));
   if(open){readingKey=key;closedKey=null;}
   else{if(originalTabFootprint?.key===key)originalTabFootprint=null;if(readingKey===key)readingKey=null;if(arrowOpenedKey===key)arrowOpenedKey=null;closedKey=key;}
   setters.get(card)?.(open,animateClose);
  };
  clearCompactReading=()=>{originalTabFootprint=null;readingKey=null;closedKey=null;arrowOpenedKey=null;lastTitleLocation=null;};
  dismissCompactReading=()=>{
   const card=openCard();
   if(card)setReading(card,false,!selectedEvent);
  };
  const updateWithoutShift=(anchor,apply)=>{
   const pane=list.closest('.case-panel'),before=anchor?.getBoundingClientRect().top;
   apply();
   if(anchor?.isConnected&&Number.isFinite(before)){
    const difference=anchor.getBoundingClientRect().top-before;
    if(Math.abs(difference)>.5)pane.scrollTo({top:pane.scrollTop+difference,behavior:'instant'});
   }
  };
  settleCompactReading=()=>{
   const card=openCard();
   const pane=list.closest('.case-panel'),b=pane.getBoundingClientRect();
   const top=Math.max(b.top,0),bottom=Math.min(b.bottom,innerHeight);
   if(!card||bottom<=top||card.contains(document.activeElement)&&document.activeElement?.matches(':focus-visible'))return;
   const box=card.getBoundingClientRect();
   if(box.bottom>top&&box.top<bottom)return;
   const anchor=cardsNow().find(c=>{const x=c.getBoundingClientRect();return x.bottom>top&&x.top<bottom;});
   updateWithoutShift(anchor,()=>setReading(card,false));
   syncResetHint();
  };
  const collapseCards=()=>{
   const cards=cardsNow();
   const current=cards.find(card=>keyFor(titleFor(card))===readingKey);
   const automatic=(!current&&(selectedEvent||cards.length===1))
    ? cards.find(card=>(cards.length===1||titleFor(card).dataset.eventId===selectedEvent)&&keyFor(titleFor(card))!==closedKey):null;
   const chosen=current||automatic;
   for(const card of cards){
    const h=card.querySelector(':scope > h3'),title=titleFor(card);
    if(setters.has(card)){setters.get(card)(card===chosen);continue;}
    const toggle=document.createElement('button');toggle.type='button';toggle.className='case-toggle';
    const set=(open,animateClose=false)=>{
     if(!open&&closingCards.has(card))return;
     if(open)stopClose(card);
     const ease=!open&&animateClose&&isOpen(card)&&card.isConnected&&
       typeof card.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
     const box=ease?card.getBoundingClientRect():null;
     if(!open){const pending=openingCardMotions.get(card);openingCardMotions.delete(card);pending?.motion.cancel();}
     if(!open&&document.activeElement!==h&&card.contains(document.activeElement)&&
        !h.contains(document.activeElement))toggle.focus({preventScroll:true});
     card.classList.toggle('case-collapsed',!open);
     toggle.setAttribute('aria-expanded',String(open));
     title.setAttribute('aria-expanded',String(open));
     title.removeAttribute('title'); // The compact card outline is the visual pointer cue.
     toggle.setAttribute('aria-label',(open?'Hide details: ':'Show details: ')+title.textContent);
     if(!box)return;
     const height=card.getBoundingClientRect().height;
     if(box.height-height<1||height<1)return;
     // ARIA closes immediately. Keep the old body painted but inert until
     // it slides away; the header stays usable, including a quick reopen.
     card.classList.remove('case-collapsed');
     const inerted=[...card.children].filter(node=>node!==h&&!node.inert);
     inerted.forEach(node=>node.inert=true);
     const motion=animateCardHeight(card,box.height,height);
     const finish=()=>{
      if(closingCards.get(card)?.motion!==motion)return;
      closingCards.delete(card);
      if(!isOpen(card))card.classList.add('case-collapsed');
      inerted.forEach(node=>node.inert=false);
     };
     closingCards.set(card,{motion,finish});
     motion.onfinish=motion.oncancel=finish;
    };
    setters.set(card,set);
    const clearCardLocationCue=()=>{
     if(!sidebarFocus||selectedEvent)return; // An explicit event link keeps its route.
     sidebarFocus=null;
     stopSelectionPulse();
     list.querySelectorAll('.sidebar-selected').forEach(c=>c.classList.remove('sidebar-selected'));
     list.querySelectorAll('.sidebar-event-select[aria-pressed="true"]').forEach(b=>b.setAttribute('aria-pressed','false'));
     pick('sidebar-location-note')?.remove();
     refreshBasemap();
    };
    const toggleReading=(centerOnOpen,keepTab=false)=>{
     stopClose(card);
     clearSidebarFilterFollow();
     const open=!isOpen(card),prior=openCard();
     if(open){
      const footprint={key:keyFor(title),height:card.getBoundingClientRect().height};
      updateWithoutShift(keepTab?card:title,()=>{if(prior&&prior!==card)setReading(prior,false,!!(card.compareDocumentPosition(prior)&Node.DOCUMENT_POSITION_FOLLOWING));arrowOpenedKey=centerOnOpen?keyFor(title):null;setReading(card,true);});
      originalTabFootprint=footprint;
      easeOpen(card,footprint.height);
      disclosureScrollUntil=performance.now()+650;
      if(centerOnOpen)centerClickedSidebarTitle(title,true);
     }else{
      disclosureScrollUntil=0;updateWithoutShift(keepTab?card:title,()=>{setReading(card,false,true);clearCardLocationCue();});
     }
     syncResetHint();
     return open;
    };
    toggle.addEventListener('click',e=>{
     e.stopPropagation();
     if(sidebarFocus&&sidebarFocus.id!==title.dataset.eventId)updateWithoutShift(card,clearCardLocationCue);
     if(toggleReading(true))crumb(e,'card',{caseId:title.dataset.eventId,control:'arrow'});
    });
    const locate=title.onclick;
    title.onclick=e=>{
     stopClose(card);
     viewportCardAnchor=null;
     // Normal title/tab clicks reveal only what would be clipped. A click on the original
     // lower padding stays in place so a second click there is reversible.
     const initialTabBox=card.getBoundingClientRect();
     const keepTab=e?.detail>0&&!title.contains(e.target)&&
       e.clientY>=initialTabBox.bottom-9&&e.clientY<initialTabBox.bottom;
     const originalViewportTop=keepTab?initialTabBox.top:null;
     if(isOpen(card)&&(arrowOpenedAndNeedsLocate(keyFor(title))||mapIsAway(title))){
      clearSidebarFilterFollow();arrowOpenedKey=null;setReading(card,true);
     }else{
      if(!toggleReading(false,keepTab))return;
      crumb(e,'card',{caseId:title.dataset.eventId,control:'tab'});
     }
     const anchor=keepTab||active==='view:extent'?{title,keepTab,top:(keepTab?card:title).getBoundingClientRect().top-list.closest('.case-panel').getBoundingClientRect().top}:null;
     viewportCardAnchor=anchor;
     disclosureScrollUntil=performance.now()+650;
     locate?.call(title,e);
     if(keepTab&&!matchMedia('(min-width: 900px)').matches){
      // Selection can add a location hint above the stacked list. Offset that
      // layout change without treating the pointer click as a scroll command.
      const restoreTab=()=>{
       if(viewportCardAnchor!==anchor||!card.isConnected||card.classList.contains('case-collapsed'))return;
       const delta=card.getBoundingClientRect().top-originalViewportTop;
       if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
      };
      anchor.restoreTab=restoreTab;
      restoreTab();
      requestAnimationFrame(restoreTab);
     }
     lastTitleLocation={key:keyFor(title),...cameraDestination()};
     if(anchor)setTimeout(()=>{
      if(viewportCardAnchor!==anchor)return;
      anchor.restoreTab?.();
      viewportCardAnchor=null;finishSidebarLocation(anchor);
     },view.getAnimating()||anchor.restoreTab?650:64);
    };
    h.prepend(toggle);set(card===chosen);
   }
  };
  const renderBeforeCollapse=render;render=function(){renderBeforeCollapse();collapseCards()};
  collapseCards();
 }
 if(listHeading){
  // One heading for the list, whatever it's showing; the place or event chosen shows in the list itself.
  // Watched rather than set in render, as some views name the list themselves.
  const keepHeading=()=>{const label=historyLens?.listTitle()||listHeading;if(heading.textContent!==label)heading.textContent=label};
  observe(MutationObserver,keepHeading,heading,{childList:true,characterData:true,subtree:true});keepHeading();
 }
 if(filterChips){
  // A removable chip for each filter set away from its default: under the count pills, or the toolbar.
  const chips=document.createElement('div');chips.className='filter-chips';chips.setAttribute('aria-label','Filters on');
  const pills=root.querySelector('.count-pills');
  if(pills)pills.after(chips);else root.querySelector('.toolbar').after(chips);
  const reset=(control,value,type='change')=>{control.value=value;control.dispatchEvent(new Event(type,{bubbles:true}))};
  const optionText=select=>select.options[select.selectedIndex]?.textContent||'';
  const updateChips=()=>{
   const on=[];
   if(editorialFilter)on.push([highlightNames[editorialFilter],()=>setEditorialFilter('')]);
   if(eventTime.value!==defaultWhen)on.push([optionText(eventTime),()=>reset(eventTime,defaultWhen)]);
   if(level.value!=='all')on.push([optionText(level),()=>reset(level,'all')]);
   if(topic.value)on.push([optionText(topic),()=>reset(topic,'')]);
   if(search.value.trim())on.push(['“'+search.value.trim()+'”',()=>reset(search,'','input')]);
   if(powerEnabled||powerFilter||resultFilter)on.push(['Impact',()=>powerSwitch.click()]);
   if(relatedVisible()||comparisonKinds.size)on.push(['Other deliberations',()=>comparisonSwitch.click()]);
   chips.replaceChildren(...on.map(([label,remove])=>{const chip=document.createElement('button');chip.type='button';chip.className='filter-chip';chip.setAttribute('aria-label','Remove filter: '+label);const x=document.createElement('span');x.setAttribute('aria-hidden','true');x.textContent='×';chip.append(label+' ',x);chip.onclick=e=>{
    const keyboard=e.detail===0&&document.activeElement===chip;
    const index=Array.from(chips.children).indexOf(chip);
    remove();
    if(keyboard){
     const next=chips.children[Math.min(index,chips.children.length-1)];
     if(next)next.focus({preventScroll:true});
     else{heading.tabIndex=-1;heading.focus({preventScroll:true})}
    }
   };return chip}));
   chips.hidden=!on.length;
  };
  const renderBeforeChips=render;render=function(){renderBeforeChips();updateChips()};
  updateChips();
 }
 showAllCountry=code=>{
  clearProgramme();clearMapChooser();clearWorldSearch();view.cancelAnimations();
  const key='country:'+code;
  choose(key);view.cancelAnimations();
  root.querySelector('.case-panel').scrollTop=0;
  // Use the shared geographic fit to avoid a world-scale view for date-line islands.
  // For France the geographic fit uses Europe, while the list covers the country.
  const home=context.sidebarContext?.[key]?.bounds;
  const feature=sidebarCountryShapes.get(code),g=feature?.getGeometry();
  const homeBounds=home?[...forward(ll(home[0],home[1]+home[3])),...forward(ll(home[0]+home[2],home[1]))]:null;
  const bounds=g?countryLabelExtent({code,feature,polygons:g.getType()==='MultiPolygon'?g.getPolygons():[g]}):homeBounds;
  if(bounds&&bounds.every(Number.isFinite)){realMap.updateSize();view.fit(nearestBounds(bounds,view),{size:realMap.getSize(),padding:compactMap?[28,24,28,24]:[45,45,45,45],duration:reduced()?0:350});pulseReal();}
 };

 const searchChoices=document.createElement('div');searchChoices.id='country-search-choices';searchChoices.hidden=true;searchChoices.setAttribute('role','status');
 root.querySelector('.toolbar').after(searchChoices);
 clearWorldSearch=()=>{clearTimeout(searchFocusTimer);searchChoices.hidden=true;searchChoices.replaceChildren();scrollRecord=null;cancelPointPulse();};
 const countryAliases=released("countryAliases");
 const searchCountries=[...new Map(data.filter(discoverable).flatMap(a=>countryCodesFor(a).map(c=>[c,{code:c,name:countryName(c)}]))).values()];
 function selectSearchCountry(country){
  searchChoices.hidden=true;searchChoices.replaceChildren();
  const key='country:'+country.code,savedLevel=level.value;
  choose(key);search.value=country.name;countryNav.value=key;level.value=savedLevel;render();
  const home=context.sidebarContext?.[key]?.bounds;
  const feature=eventFeatures.find(f=>f.get('key')===key);
  const bounds=home?[...forward(ll(home[0],home[1]+home[3])),...forward(ll(home[0]+home[2],home[1]))]:feature?.getGeometry().getExtent();
  if(bounds){view.cancelAnimations();view.fit(nearestBounds(bounds,view),{size:realMap.getSize(),padding:[65,65,65,65],maxZoom:7,duration:reduced()?0:450});pulseReal()}

 }
 function submitCountrySearch(e){
  const query=norm(search.value).trim();if(!query)return;
  crumb(e,'search');
  searchChoices.replaceChildren();searchChoices.hidden=true;
  const exact=searchCountries.filter(c=>norm(c.name)===query||norm(c.code)===query||c.code===countryAliases[query]);
  const matches=exact.length?exact:searchCountries.filter(c=>norm(c.name).includes(query));
  if(matches.length===1){selectSearchCountry(matches[0]);return;}
  searchChoices.hidden=false;
  if(!matches.length&&(focusSearchResults()||list.querySelector('.sidebar-event-select'))){searchChoices.hidden=true;return;}
  const text=document.createElement('span');text.textContent=matches.length?'Choose a country: ':'No matching country. Event search results remain below.';searchChoices.append(text);
  for(const country of matches){const button=document.createElement('button');button.type='button';button.textContent=country.name;button.onclick=()=>selectSearchCountry(country);searchChoices.append(button)}
 }

 // Search changes the camera once; sidebar scrolling changes emphasis only.
 function searchFeaturesForRecord(row,query){
  const site=searchLocalSite(row,query),sitePoint=site&&pointFeatures.get(site.key);
  if(sitePoint)return [sitePoint];
  if(row===electionDayParent){
   const points=programmePointsFor(row).map(key=>pointFeatures.get(key)).filter(Boolean);
   if(points.length>1)return points;
  }
  const point=markerForRecord(row);
  return point?[point]:eventFeatures.filter(f=>f.get('key')===row.map_key);
 }
 function focusSearchResults(){
  const query=norm(search.value).trim();if(query.length<2)return false;
  const buttons=[...list.querySelectorAll('.sidebar-event-select')];
  const rows=buttons.map(b=>data.find(a=>a.id===b.dataset.eventId)).filter(Boolean);
  if(!rows.length)return false;
  const matchesQuery=eventSearchMatcher(query),allRows=data.filter(a=>visible(a)&&matchesArea(a,active)&&matchesQuery(a));
  const features=(allRows.length?allRows:rows).flatMap(a=>searchFeaturesForRecord(a,query));
  if(!features.length)return false;
  const box=ol.extent.createEmpty();features.forEach(f=>ol.extent.extend(box,f.getGeometry().getExtent()));
  if(!box.every(Number.isFinite))return false;
  const cx=(box[0]+box[2])/2,cy=(box[1]+box[3])/2;
  // A single city retains roughly 750 km of surrounding geography.
  const w=Math.max(750000,box[2]-box[0]),h=Math.max(550000,box[3]-box[1]);
  clearMapChooser();scrollRecord=null;sidebarFocus=null;selectedEvent=null;sidebarFollowEnabled=true;refreshBasemap();queueSidebarFollow();
  view.cancelAnimations();view.fit(nearestBounds([cx-w/2,cy-h/2,cx+w/2,cy+h/2],view),{size:realMap.getSize(),padding:[55,55,55,55],maxZoom:7,duration:reduced()?0:450});pulseReal();return true;
 }
 let searchFocusTimer=null;
 search.addEventListener('input',()=>{
  clearTimeout(searchFocusTimer);scrollRecord=null;
  searchFocusTimer=setTimeout(()=>{
   const q=norm(search.value).trim();if(q.length<3)return;
   const country=searchCountries.find(c=>norm(c.name)===q||norm(c.code)===q||c.code===countryAliases[q]);
   if(country)selectSearchCountry(country);else focusSearchResults();
  },450);
 });
 const panel=root.querySelector('.case-panel');let scrollFrame=0,resetScrollFrame=0,cardScrollPin=null,sidebarIntentUntil=-Infinity,sidebarFollowEnabled=false,hoverPin=null,lastMouse=null;
 let scrollTravel=null,seenScrollTop=panel.scrollTop,scrollCamera=false,wheelPointer=null,disclosureScrollUntil=0,scrollbarPointer=false,lastOtherScroll=-Infinity,thumbPressed=false;
 // A pane scroll event supplies the travel; input alone does not move the map.
 function addSidebarTravel(){
  const position=panel.scrollTop,delta=position-seenScrollTop,now=performance.now();
  seenScrollTop=position;
  if(!delta||!sidebarFollowEnabled||now>=sidebarIntentUntil)return;
  const direction=Math.sign(delta);
  if(!scrollTravel||now-scrollTravel.last>700||scrollTravel.direction!==direction){
   const used=scrollTravel?.used&&now-scrollTravel.last<=700;
   scrollTravel={first:now,last:now,px:0,direction,frames:0,used};
  }
  scrollTravel.last=now;scrollTravel.px+=Math.abs(delta);scrollTravel.frames++;
 }
 function clearScrollTravel(){scrollTravel=null;wheelPointer=null;seenScrollTop=panel.scrollTop;}
 function caseCueIsVisible(row,extent){
  if(worldwideRecord(row))return true;
  const remit=regionBoundaryFeatures.get(recordRegionBoundary(row));
  const features=remit?[remit]:searchFeaturesForRecord(row,norm(search.value).trim());
  if(!features.length)return null; // Do not move the map for an unmapped card.
  return features.some(f=>ol.extent.intersects(nearestBounds(f.getGeometry().getExtent(),view),extent));
 }
 function sidebarScopeExtent(){
  if(programmeFocus||active==='view:extent')return null;
  const key=topicCountryScope||active;
  if(!key)return worldFitExtent;
  const feature=eventFeatures.find(f=>f.get('key')===key&&f.get('kind')!=='point');
  const g=feature?.getGeometry();
  const home=context.sidebarContext?.[key==='uk:GBR'?'country:GBR':key]?.bounds;
  if(key.startsWith('country:')&&g){
   return countryLabelExtent({code:key.slice(8),feature,polygons:g.getType()==='MultiPolygon'?g.getPolygons():[g]});
  }
  return g?.getExtent()||(home?[...forward(ll(home[0],home[1]+home[3])),...forward(ll(home[0]+home[2],home[1]))]:null);
 }
 // Scoping the sidebar to a country/area is explicit. In an unscoped list,
 // preserve a recognizable frame containing both the current view and next cue.
 const sidebarRegionalFrames=[
  [-130,21,-60,54],[-172,13,-48,76],[-119,5,-56,33],
  [-83,-57,-31,15],[-30,34,45,72],[-22,18,59,41],[-24,-38,57,38],
  [23,10,69,47],[52,4,100,38],[77,-12,145,30],[89,17,154,57],
  [104,-52,184,1],[24,38,155,76],
 ].map(([w,s,e,n])=>[...forward([w,s]),...forward([e,n])]);
 function sidebarRegionalExtent(row,size){
  const from=view.getCenter(),fromRes=view.getResolution(),targetList=regionBoundaryFeatures.get(recordRegionBoundary(row));
  const features=targetList?[targetList]:searchFeaturesForRecord(row,norm(search.value).trim());
  if(!features.length)return worldFitExtent;
  const target=features.map(f=>nearestBounds(f.getGeometry().getExtent(),view)).sort((a,b)=>
   Math.hypot(...ol.extent.getCenter(a).map((x,i)=>x-from[i]))-Math.hypot(...ol.extent.getCenter(b).map((x,i)=>x-from[i])))[0];
  const destination=ol.extent.getCenter(target),fromMargin=fromRes*32;
  const centerBounds=[from[0]-fromMargin,from[1]-fromMargin,from[0]+fromMargin,from[1]+fromMargin];
  const pickRes=box=>view.getResolutionForExtent(box,size.map(n=>n-70));
  const sameCountry=countryCodesFor(row).map(code=>{
   const f=sidebarCountryShapes.get(code),g=f?.getGeometry();
   if(!g||!g.intersectsCoordinate([from[0]-worldOffset(from[0],0),from[1]]))return null;
   const polygons=g.getType()==='MultiPolygon'?g.getPolygons():[g];
   // Use only neighboring parts that contain one of the two locales; e.g.,
   // a move from Paris should not pull in overseas territories.
   const relevant=polygons.map(p=>nearestBounds(p.getExtent(),view)).filter(b=>ol.extent.containsCoordinate(b,from)||ol.extent.containsCoordinate(b,destination));
   return relevant.length?relevant.reduce((a,b)=>ol.extent.extend(a,b),centerBounds.slice()):null;
  }).filter(Boolean);
  const candidates=[...sameCountry,...sidebarRegionalFrames.map(b=>nearestBounds(b,view))].filter(b=>
   ol.extent.containsCoordinate(b,from)&&ol.extent.containsCoordinate(b,destination)&&
   pickRes(b)>fromRes*1.10&&pickRes(b)<worldFloor*.80).sort((a,b)=>pickRes(a)-pickRes(b));
  if(candidates.length)return candidates[0];
  const joined=ol.extent.extend(centerBounds.slice(),target);
  // Adjacent places can straddle two frame definitions. Use a local fit if
  // they're close; avoid a thin off-center map when crossing oceans.
  if(Math.hypot(destination[0]-from[0],destination[1]-from[1])<3000000)return joined;
  return worldFitExtent;
 }
 function maybeReframeForSidebar(row){
  const g=scrollTravel,now=performance.now();
  if(!row||!g||g.used||now-g.last>100||scrollCamera||view.getAnimating()||view.getInteracting()||!chooser.hidden)return;
  const size=realMap.getSize();
  if(!size||size.some(n=>n<80)||g.px<72)return;
  const scopedBounds=sidebarScopeExtent();
  let bounds=scopedBounds;
  const visible=caseCueIsVisible(row,view.calculateExtent(size));
  // France's European footprint provides a useful intermediate frame when
  // resuming sidebar travel from a nearby view. Do not include overseas pins,
  // change an explicitly scoped list, or zoom in from the globe.
  let metroReframe=false;
  if(bounds===worldFitExtent&&visible!==null&&!atWorldScale()&&countryCodesFor(row).length===1&&countryCodesFor(row)[0]==='FRA'){
   const feature=sidebarCountryShapes.get('FRA'),geometry=feature?.getGeometry();
   const nearby=[...forward([-14,36]),...forward([25,58])];
   if(geometry&&ol.extent.containsCoordinate(nearestBounds(nearby,view),view.getCenter())){
    const metro=countryLabelExtent({code:'FRA',feature,polygons:geometry.getType()==='MultiPolygon'?geometry.getPolygons():[geometry]});
    const target=nearestBounds(metro,view),metroResolution=view.getResolutionForExtent(target,size.map(n=>n-70));
    if(caseCueIsVisible(row,target)===true&&(!visible||view.getResolution()>metroResolution*1.35)){
     bounds=metro;metroReframe=true;
    }
   }
  }
  if(!metroReframe&&visible!==false)return;
  if(bounds===worldFitExtent)bounds=sidebarRegionalExtent(row,size);
  if(!bounds||!bounds.every(Number.isFinite))return;
  const target=nearestBounds(bounds,view),worldwide=bounds===worldFitExtent,pad=worldwide?12:35;
  if(!worldwide&&caseCueIsVisible(row,target)!==true)return;
  const resolution=view.getResolutionForExtent(target,size.map(n=>n-pad*2));
  const currentRes=view.getResolution();
  if(!worldwide&&resolution>=worldFloor*.9)return;
  const sameScale=metroReframe?Math.abs(resolution/currentRes-1)<.08:resolution<=currentRes*1.08;
  let panCenter=null;
  if(sameScale){
   // A scoped view may already be wide enough but framed off-center. Wheel
   // travel can bring the cue into view without zooming or changing the list.
   if(visible!==false||worldwide||!wheelPointer||now-wheelPointer.at>700||bounds!==scopedBounds)return;
   panCenter=view.getConstrainedCenter(ol.extent.getCenter(target),currentRes);
   if(caseCueIsVisible(row,view.calculateExtentInternal(size).map((value,i)=>value+panCenter[i%2]-view.getCenter()[i%2]))!==true)return;
  }
  g.used=true;scrollCamera=true;
  const duration=reduced()?0:850,easing=t=>t*t*(3-2*t),finished=done=>{
   scrollCamera=false;
   if(done&&scrollRecord&&!sidebarFocus&&!selectedEvent&&caseCueIsVisible(scrollRecord,view.calculateExtent(realMap.getSize()))===true){
    pulseReal(scrollRecord.id,{scrollCue:true});
   }
  };
  if(panCenter)view.animate({center:panCenter,duration,easing},finished);
  else view.fit(target,{size,padding:[pad,pad,pad,pad],duration,easing,callback:finished});
 }
 clearSidebarFilterFollow=()=>{
  cancelAnimationFrame(scrollFrame);scrollFrame=0;
  cancelAnimationFrame(resetScrollFrame);resetScrollFrame=0;
  sidebarFollowEnabled=false;sidebarIntentUntil=-Infinity;cardScrollPin=null;hoverPin=null;scrollRecord=null;clearScrollTravel();
  list.querySelectorAll('.scroll-map-focus').forEach(card=>card.classList.remove('scroll-map-focus'));
  cancelPointPulse();redrawScrollFocus();
 };
 holdStorySidebarFocus=(target,soft)=>{cardScrollPin={target,until:performance.now()+(soft?650:0)};};
 function redrawScrollFocus(){syncSpokeFocus(mainSpokeOverlays);syncSpokeFocus(detailOverlays);selectedLayer.changed();detailSelection.changed()}
 const sidebarFocusLine=(top,bottom)=>top+(bottom-top)*.45;
 function sidebarViewport(){
  const bounds=panel.getBoundingClientRect();
  return [Math.max(0,bounds.top),Math.min(innerHeight,bounds.bottom)];
 }
 function sidebarCandidate(cards,top,bottom,edge){
  const visible=cards.filter(x=>x.box.bottom>top&&x.box.top<bottom);
  if(edge==='start'&&visible.includes(cards[0]))return cards[0];
  if(edge==='end'&&visible.includes(cards.at(-1)))return cards.at(-1);
  // Switch at the same fixed line in both directions, including short cards.
  const line=sidebarFocusLine(top,bottom);
  const distance=box=>Math.max(box.top-line,line-box.bottom,0);
  return visible.reduce((best,card)=>!best||distance(card.box)<distance(best.box)?card:best,null);
 }
 function applySidebarRow(card,row){
  scrollRecord=row||null;
  list.querySelectorAll('.scroll-map-focus').forEach(c=>c.classList.remove('scroll-map-focus'));
  if(row&&card&&!sidebarFocus&&!selectedEvent)card.classList.add('scroll-map-focus');
  redrawScrollFocus();
 }
 function cueSidebarCard(card,row){
  applySidebarRow(card,row);
  if(row){pulseReal(row.id,{scrollCue:true});detailSelection.changed();}
  else stopSelectionPulse();
 }
 function sidebarHit(target){
  const card=target?.closest?.('.case');
  const button=card&&list.contains(card)&&card.querySelector(':scope > h3 .sidebar-event-select');
  return button?{card,button}:null;
 }
 function pinSidebarCard(card,top,bottom){
  const box=card.getBoundingClientRect();
  hoverPin={card,offset:(box.top+box.bottom)/2-sidebarFocusLine(top,bottom),scrollTop:panel.scrollTop};
 }
 // Pointer movement takes over from a scroll gesture; movement synthesized at
 // unchanged coordinates does not. Wheel hit-testing runs after scroll layout.
 panel.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.buttons)return;
  const prior=lastMouse;
  lastMouse=[e.clientX,e.clientY];
  if(prior&&prior[0]===e.clientX&&prior[1]===e.clientY)return;
  if(sidebarFocus||selectedEvent||programmeFocus?.awaitingSidebarIntent)return;
  const hit=sidebarHit(e.target);
  if(!hit){wheelPointer=null;return;}
  const {card,button}=hit,row=data.find(a=>a.id===button.dataset.eventId);
  if(!row||hoverPin?.card===card)return;
  clearScrollTravel();
  const [top,bottom]=sidebarViewport();
  if(bottom<=top)return;
  pinSidebarCard(card,top,bottom);
  if(!card.classList.contains('scroll-map-focus'))cueSidebarCard(card,row);
 },{passive:true});
 panel.addEventListener('pointerleave',()=>{wheelPointer=null;lastMouse=null;},{passive:true});
 function followSidebar(){
  scrollFrame=0;
  if(!sidebarFollowEnabled||thumbPressed)return;
  if(programmeFocus?.awaitingSidebarIntent)return;
  if(sidebarFocus&&!selectedEvent&&performance.now()<sidebarIntentUntil){
   sidebarFocus=null;
   list.querySelectorAll('.sidebar-selected').forEach(c=>c.classList.remove('sidebar-selected'));
   list.querySelectorAll('.sidebar-event-select[aria-pressed="true"]').forEach(b=>b.setAttribute('aria-pressed','false'));
   refreshBasemap();
  }
  if(sidebarFocus||selectedEvent){if(scrollRecord)applySidebarRow(null,null);return;}
  if(cardScrollPin){
   if(performance.now()<cardScrollPin.until||Math.abs(panel.scrollTop-cardScrollPin.target)<2)return;
   cardScrollPin=null;
  }
  const [top,bottom]=sidebarViewport();
  if(bottom<=top)return;
  if(wheelPointer&&performance.now()-wheelPointer.at<=700){
   const {x,y}=wheelPointer,hit=sidebarHit(document.elementFromPoint(x,y));
   if(hit){
    const {card,button}=hit,row=data.find(a=>a.id===button.dataset.eventId);
    if(row){
     pinSidebarCard(card,top,bottom);
     if(!card.classList.contains('scroll-map-focus'))cueSidebarCard(card,row);
     maybeReframeForSidebar(row);
    }
   }
   // A gap between cards doesn't make the focus jump to the middle.
   return;
  }
  if(hoverPin){
   const {card,offset,scrollTop}=hoverPin;
   if(card.isConnected){
    if(panel.scrollTop===scrollTop)return;
    const box=card.getBoundingClientRect();
    const now=(box.top+box.bottom)/2-sidebarFocusLine(top,bottom);
    if(Math.abs(offset)>1&&Math.sign(now)===Math.sign(offset)&&Math.abs(now)>1){
     maybeReframeForSidebar(scrollRecord);
     return;
    }
   }
   hoverPin=null;
  }
  const cards=[...list.querySelectorAll('.sidebar-event-select')].map(button=>{
   const card=button.closest('.case');return card?{button,card,box:card.getBoundingClientRect()}:null;
  }).filter(Boolean);
  const max=panel.scrollHeight-panel.clientHeight;
  const edge=max>2&&panel.scrollTop>=max-2?'end':panel.scrollTop<=2?'start':null;
  const entry=sidebarCandidate(cards,top,bottom,edge);
  const row=entry&&data.find(a=>a.id===entry.button.dataset.eventId);
  if(row?.id!==scrollRecord?.id||(row&&!entry.card.classList.contains('scroll-map-focus')))cueSidebarCard(entry?.card,row);
  maybeReframeForSidebar(row);
 }
 // A user's own gesture takes precedence over the short layout correction.
 for(const eventType of ['wheel','touchmove','keydown'])window.addEventListener(eventType,()=>{
  if(viewportCardAnchor?.keepTab)viewportCardAnchor=null;
 },{passive:true,capture:true,signal:options.signal});
 const cardControlSelector='a,button,summary,input,select,textarea,label,[contenteditable],[role="button"],[role="link"]';
 const togglesFromCardSurface=(card,e)=>{
  if(!collapsedCards||!card||e.target.closest?.(cardControlSelector+', .featured-case'))return false;
  const title=card.querySelector(':scope > h3 .sidebar-event-select');
  if(!title)return false;
  if(card.classList.contains('case-collapsed'))return true;
  // Keep the closed tab's footprint relative to the card, even if different
  // metadata flows into that area after opening. Real controls win above.
  const key=title.dataset.eventId+'|'+(title.dataset.siteId||'');
  if(originalTabFootprint?.key!==key)return e.clientY<=title.closest('h3').getBoundingClientRect().bottom;
  const rect=card.getBoundingClientRect();
  return e.clientY>=rect.top&&e.clientY<rect.top+originalTabFootprint.height;
 };
 function onSidebarCardClick(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||
   e.target.closest?.(cardControlSelector))return;
  const card=e.target.closest?.('.case');
  // Clicking the gutter or the body/padding of an expanded story is not
  // a request to center its card. Actual controls handle their own clicks.
  if(!card||e.target.closest?.('.featured-case'))return;
  const title=card.querySelector('.sidebar-event-select');
  if(!title)return;
  const selection=window.getSelection();
  if(selection&&!selection.isCollapsed&&selection.containsNode(card,true))return;
  if(togglesFromCardSurface(card,e)){title.onclick?.call(title,e);return;}
  if(collapsedCards||card.querySelector('details[open],.featured-case.is-expanded'))return;
  const row=data.find(a=>a.id===title.dataset.eventId);
  if(!row)return;
  crumb(e,'event');
  hoverPin=null;clearScrollTravel();
  const target=sidebarCardCenter(card,panel);
  if(!selectedEvent&&sidebarFocus){
   sidebarFocus=null;
   list.querySelectorAll('.sidebar-selected').forEach(c=>c.classList.remove('sidebar-selected'));
   list.querySelectorAll('.sidebar-event-select[aria-pressed="true"]').forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  cardScrollPin={target,until:performance.now()+(reduced()?0:650)};
  applySidebarRow(card,row);
  pulseReal(row.id,{explicit:true});detailSelection.changed();
  panel.scrollTo({top:target,behavior:reduced()?'instant':'smooth'});
  // Preserve visible labels, the zoom-detail view, and the result list.
  const hasSpoke=mainSpokeOverlays.some(o=>o.eventId===row.id&&!o.getElement().hidden);
  if(chooser.hidden&&!hasSpoke){
   // searchMarkerForRecord isn't defined yet; until it is, a card's click skips the pan.
   const marker=typeof searchMarkerForRecord==='function'?searchMarkerForRecord(row,norm(search.value).trim()):null,size=realMap.getSize(),at=marker&&nearestPoint(marker.getGeometry().getCoordinates(),view);
   if(at&&size&&!ol.extent.containsCoordinate(view.calculateExtent(size),at)){
    view.cancelAnimations();meetingPanTarget=at.slice();view.setCenter(at);
   }
  }
 }
 list.addEventListener('click',onSidebarCardClick);
 function inSidebarScrollbar(x,y){
  const b=panel.getBoundingClientRect(),strip=Math.max(14,panel.offsetWidth-panel.clientWidth);
  return panel.scrollHeight>panel.clientHeight+2&&x>=b.right-strip&&x<=b.right+1&&y>=b.top+panel.clientTop&&y<=b.bottom;
 }
 function beginPassiveScrollbarScroll(){
  // A native thumb/track gesture scrolls the pane without choosing a card.
  sidebarFollowEnabled=false;sidebarIntentUntil=-Infinity;
  cardScrollPin=null;hoverPin=null;clearScrollTravel();
  cancelAnimationFrame(scrollFrame);scrollFrame=0;
  clearTimeout(readingScrollTimer);readingScrollTimer=0;
  if(scrollCamera){view.cancelAnimations();scrollCamera=false;}
 }
 // Some native scrollbars swallow pointerdown. The last pointer position
 // still distinguishes their scroll events from a wheel gesture.
 scopedListen(window,'pointermove',e=>{
  if(e.pointerType==='mouse'){
   const on=inSidebarScrollbar(e.clientX,e.clientY);
   if(!e.buttons)thumbPressed=false;
   else if(on&&!thumbPressed){thumbPressed=true;beginPassiveScrollbarScroll();}
   scrollbarPointer=on||thumbPressed;
  }
 },{capture:true,passive:true});
 panel.addEventListener('pointerleave',e=>{
  if(e.pointerType==='mouse')scrollbarPointer=inSidebarScrollbar(e.clientX,e.clientY);
 },{passive:true});

 scopedListen(window,'pointerdown',e=>{
  if(!e.isTrusted||e.pointerType!=='mouse'||!inSidebarScrollbar(e.clientX,e.clientY))return;
  thumbPressed=true;scrollbarPointer=true;viewportCardAnchor=null;
  if(performance.now()<disclosureScrollUntil){
   panel.scrollTo({top:panel.scrollTop,behavior:'instant'});disclosureScrollUntil=0;
  }
  beginPassiveScrollbarScroll();
 },{capture:true,passive:true});
 for(const type of ['pointerup','pointercancel'])scopedListen(window,type,()=>{thumbPressed=false;},{capture:true,passive:true});
 function markSidebarScrollIntent(e){
  cardScrollPin=null;
  if(e.isTrusted){
   const now=performance.now(),scrollbarDown=e.type==='pointerdown'&&inSidebarScrollbar(e.clientX,e.clientY);
   if(!scrollbarDown){if(e.type==='wheel'||e.type==='touchstart'||e.type==='keydown')lastOtherScroll=now;thumbPressed=false;}
   viewportCardAnchor=null;
   if(now<disclosureScrollUntil){
    panel.scrollTo({top:panel.scrollTop,behavior:'instant'});disclosureScrollUntil=0;
   }
   if(scrollbarDown){if(!thumbPressed){thumbPressed=true;scrollbarPointer=true;beginPassiveScrollbarScroll();}return;}
   const column=list.getBoundingClientRect();
   const inCards=e.clientX>=column.left&&e.clientX<column.right&&e.clientY>=column.top&&e.clientY<column.bottom;
   wheelPointer=e.type==='wheel'&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey&&inCards
    ?{x:e.clientX,y:e.clientY,at:now}:null;
   sidebarFollowEnabled=true;
   sidebarIntentUntil=now+5000;
   if(programmeFocus)programmeFocus.awaitingSidebarIntent=false;
  }
 }
 for(const type of ['wheel','touchstart','pointerdown'])panel.addEventListener(type,markSidebarScrollIntent,{passive:true});
 panel.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))markSidebarScrollIntent(e)});
 let readingScrollTimer=0,readingTouch=false;
 panel.addEventListener('touchstart',()=>{readingTouch=true;},{passive:true});
 const releaseReadingTouch=()=>{readingTouch=false;};
 panel.addEventListener('touchend',releaseReadingTouch,{passive:true});
 panel.addEventListener('touchcancel',releaseReadingTouch,{passive:true});
 function scheduleReadingSettle(){
  clearTimeout(readingScrollTimer);
  readingScrollTimer=setTimeout(()=>{
   if(thumbPressed){readingScrollTimer=0;return;}
   if(readingTouch){scheduleReadingSettle();return;}
   readingScrollTimer=0;
   if(!resetScrollFrame&&sidebarFollowEnabled&&performance.now()>=disclosureScrollUntil)settleCompactReading();
  },190);
 }
 function dismissSidebarCard(){
  clearTimeout(searchFocusTimer);searchFocusTimer=null;
  // Drop reading/selection state, not the active place, filters or camera.
  dismissCompactReading();
  const showList=!!selectedEvent;
  selectedEvent=null;sidebarFocus=null;
  clearTimeout(readingScrollTimer);readingScrollTimer=0;
  clearSidebarFilterFollow();stopSelectionPulse();
  list.querySelectorAll('.sidebar-selected').forEach(c=>c.classList.remove('sidebar-selected'));
  list.querySelectorAll('.sidebar-event-select[aria-pressed="true"]').forEach(b=>b.setAttribute('aria-pressed','false'));
  pick('sidebar-location-note')?.remove();
  if(showList)render();
  refreshBasemap();syncResetHint();
 }
 // Whitespace clears emphasis without taking the reader out of an open card.
 function clearDeadSpaceTabFocus(){
  if(!sidebarFocus&&!list.querySelector('.sidebar-selected, .scroll-map-focus'))return;
  clearTimeout(searchFocusTimer);searchFocusTimer=null;
  sidebarFocus=null;
  clearSidebarFilterFollow();stopSelectionPulse();
  list.querySelectorAll('.sidebar-selected').forEach(c=>c.classList.remove('sidebar-selected'));
  list.querySelectorAll('.sidebar-event-select[aria-pressed="true"]').forEach(b=>b.setAttribute('aria-pressed','false'));
  pick('sidebar-location-note')?.remove();
  refreshBasemap();syncResetHint();
 }
 let deadSpacePress=null;
 const isDeadSpace=el=>!!el&&!el.closest('.case,#map-stage,#detail-panel,.page-scroll-gutter,button,a,input,select,textarea,summary,label,[role="button"],[role="link"],[role="slider"],[contenteditable="true"]');
 scopedListen(document,'pointerdown',e=>{
  deadSpacePress=e.isPrimary&&e.button===0&&isDeadSpace(e.target)?[e.clientX,e.clientY]:null;
 },{capture:true,passive:true});
 scopedListen(document,'pointermove',e=>{
  if(deadSpacePress&&Math.hypot(e.clientX-deadSpacePress[0],e.clientY-deadSpacePress[1])>6)deadSpacePress=null;
 },{capture:true,passive:true});
 scopedListen(document,'pointercancel',()=>{deadSpacePress=null;},{capture:true,passive:true});
 scopedListen(document,'click',e=>{
  const press=deadSpacePress;deadSpacePress=null;
  if(!press||e.button!==0||!isDeadSpace(e.target)||Math.hypot(e.clientX-press[0],e.clientY-press[1])>6)return;
  const sidebar=e.target.closest('.case-panel');
  if(sidebar){
   const r=sidebar.getBoundingClientRect();
   if(e.clientX>=r.left+sidebar.clientLeft+sidebar.clientWidth)return; // Native scrollbar.
  }
  clearDeadSpaceTabFocus();
 },{capture:true,passive:true});
 scopedListen(window,'pagehide',()=>clearTimeout(readingScrollTimer));
 function queueSidebarFollow(){if(!sidebarFollowEnabled||resetScrollFrame)return;if(!scrollFrame)scrollFrame=requestAnimationFrame(followSidebar)}
 panel.addEventListener('scroll',()=>{
  const now=performance.now();
  if(!resetScrollFrame&&(thumbPressed||scrollbarPointer&&now-lastOtherScroll>700)&&now>=disclosureScrollUntil&&!cardScrollPin){
   beginPassiveScrollbarScroll();
   return;
  }
  if(!resetScrollFrame&&sidebarFollowEnabled&&now>=disclosureScrollUntil&&
    (readingTouch||now-lastOtherScroll<900))scheduleReadingSettle();
  addSidebarTravel();queueSidebarFollow();
 },{passive:true});
 scopedListen(window,'scroll',queueSidebarFollow,{passive:true});
 observe(MutationObserver,()=>{cardScrollPin=null;hoverPin=null;scrollRecord=null;clearScrollTravel();redrawScrollFocus()},list,{childList:true});
 search.addEventListener('keydown',e=>{if(e.key==='Enter')clearTimeout(searchFocusTimer)});
 pick('reset').addEventListener('click',()=>{clearTimeout(searchFocusTimer);scrollRecord=null});
 search.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submitCountrySearch(e)}});
 search.addEventListener('input',()=>{searchChoices.hidden=true;searchChoices.replaceChildren()});
 pick('reset').addEventListener('click',()=>{searchChoices.hidden=true;searchChoices.replaceChildren()});
 eventTime.addEventListener('change',e=>{topicCountryScope=null;clearProgramme();clearMapChooser();sidebarFocus=null;selectedEvent=null;active=null;countryNav.value='';limit=75;render();draw();resetSidebarForFilter();crumb(e,'filter')});
 search.addEventListener('input',clearMapChooser);level.addEventListener('change',clearMapChooser);
 countryNav.addEventListener('change',()=>{if(realReady&&countryNav.value){const home=context.sidebarContext?.[countryNav.value]?.bounds;if(home){main.view={x:home[0],y:home[1],w:home[2],h:home[3]};fitEventView()}}});
 pick('zoom-in').onclick=()=>{consumeCountryCameraMove(realMap);view.animate({zoom:view.getZoom()+1,duration:reduced()?0:200})};
 pick('zoom-out').onclick=()=>{consumeCountryCameraMove(realMap);view.animate({zoom:Math.max(view.getMinZoom(),view.getZoom()-1),duration:reduced()?0:200})};
 const reset=pick('reset').onclick;pick('reset').onclick=()=>{
  clearTimeout(searchFocusTimer);cancelAnimationFrame(scrollFrame);scrollFrame=0;
  cancelAnimationFrame(resetScrollFrame);resetScrollFrame=0;scrollRecord=null;hoverPin=null;sidebarFollowEnabled=false;clearScrollTravel();
  scrollbarPointer=false;thumbPressed=false;disclosureScrollUntil=0;lastOtherScroll=-Infinity;clearCompactReading();
  clearMapChooser();reset();const note=pick('sidebar-location-note');if(note)note.textContent='';refreshBasemap();world();
  // Both desktop and mobile use this independently scrolling results panel.
  // Reset its heading into view without jumping the surrounding document.
  panel.scrollTop=0;
  resetScrollFrame=requestAnimationFrame(()=>{
   resetScrollFrame=0;
   if(active===null&&!selectedEvent&&search.value===''&&level.value==='all'&&eventTime.value===defaultWhen){
    panel.scrollTop=0;cancelAnimationFrame(scrollFrame);scrollFrame=0;scrollRecord=null;selectedLayer.changed();
   }
  });
 };
 observe(ResizeObserver,()=>realMap.updateSize(),stage);

 // Share URLs use stable record IDs and geographic coordinates, never list positions.
 function buildShareURL(eventId=null,siteId=null,{hostState=false}={}){
  const url=new URL(embed?.shareBase||options.standaloneShareBase||location.href,location.href),params=new URLSearchParams();params.set('dwp','1');
  if(!eventId&&programmeFocus){params.set('programme',programmeFocus.key);if(programmeFocus.overview&&!active&&!selectedEvent)params.set('overview','1');url.hash=params.toString();return url.href;}
  const focusId=selectedEvent||(hostState?sidebarFocus?.id:null);
  if(eventId)params.set('event',eventId);
  else{if(focusId)params.set('event',focusId);if(active)params.set('area',active);if(search.value.trim())params.set('q',search.value.trim());}
  if(!eventId&&relatedVisible())params.set('related',relatedOnlyActive()?'only':'1');
  const compared=comparisonRows.find(a=>a.id===(eventId||focusId));
  if(compared)params.set('compare',compared.comparison_selection);
  else if(!eventId&&comparisonKinds.size)params.set('compare',[...comparisonKinds].join(','));
  if(!eventId&&comparisonOnlyActive())params.set('compareOnly','1');
  const site=findLocalSite(data.find(a=>a.id===(eventId||focusId)),siteId||(!eventId?sidebarFocus?.key:null));
  if(site)params.set('site',site.id);
  params.set('time',eventTime.value);params.set('level',eventId?'all':level.value);if(!eventId&&topic.value)params.set('topic',topic.value);if(!eventId&&powerEnabled)params.set('checked','1');if(!eventId&&powerFilter)params.set('power',powerFilter);if(!eventId&&resultFilter)params.set('result',resultFilter);
  if(!eventId){
   if(editorialFilter)params.set('featured',editorialFilter);
   const timeline=historyLens?.state();
   if(timeline){params.set('year',String(timeline.year));if(timeline.only)params.set('yearOnly','1');}
  }
  const point=site&&pointFeatures.get(site.key);
  {const center=inverse(point?point.getGeometry().getCoordinates():view.getCenter()),zoom=point?Math.max(7,Math.min(view.getZoom(),11)):view.getZoom();params.set('lon',longitude(center[0]).toFixed(6));params.set('lat',center[1].toFixed(6));params.set('zoom',zoom.toFixed(3));}
  url.hash=params.toString();return url.href;
 }
 const shareStatus=document.createElement('span');shareStatus.className='share-status';shareStatus.setAttribute('role','status');shareStatus.setAttribute('aria-live','polite');shareStatus.setAttribute('aria-atomic','true');root.append(shareStatus);
 function manualShareLink(url){
  const dialog=document.createElement('dialog');dialog.className='share-link-dialog';
  const label=document.createElement('label');label.textContent='Copy this link';
  const input=document.createElement('input');input.type='text';input.readOnly=true;input.value=url;label.append(input);
  const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=()=>dialog.close();dialog.append(label,close);dialog.addEventListener('close',()=>dialog.remove(),{once:true});root.append(dialog);dialog.showModal();input.focus();input.select();
 }
 async function copyShareLink(button,eventId=null,siteId=null){
  const url=buildShareURL(eventId,siteId);let copied=false;
  try{await navigator.clipboard.writeText(url);copied=true}catch{
   const input=document.createElement('textarea');input.value=url;input.setAttribute('aria-label','Share link');input.style.cssText='position:fixed;left:-9999px';root.append(input);input.select();try{copied=document.execCommand('copy')}catch{}input.remove();button.focus();
  }
  if(!copied){manualShareLink(url);return;}
  const label=button.textContent;button.textContent='Link copied ✓';shareStatus.textContent='Link copied';setTimeout(()=>{if(button.isConnected)button.textContent=label;shareStatus.textContent='';},1800);
 }
 const shareView=document.createElement('button');shareView.type='button';shareView.className='share-view';shareView.textContent='Share view ↗';shareView.onclick=()=>copyShareLink(shareView);count.after(shareView);
 function syncShareView(){shareView.hidden=!!selectedEvent;}
 observe(MutationObserver,syncShareView,count,{childList:true,characterData:true,subtree:true});syncShareView();
 function addEventShareLinks(){
  for(const title of list.querySelectorAll('.sidebar-event-select')){
   const card=title.closest('.case');if(!card||data.some(r=>r.id===title.dataset.eventId&&r.programme_context_only)||card.querySelector(':scope > .share-event:not(.site-overview)'))continue;
   const button=document.createElement('button');button.type='button';button.className='share-event';button.textContent=title.dataset.siteId?'Share this location ↗':'Share this event ↗';button.setAttribute('aria-label',button.textContent.replace(' ↗','')+': '+title.textContent);button.onclick=()=>copyShareLink(button,title.dataset.eventId,title.dataset.siteId);card.append(button);
  }
 }
 observe(MutationObserver,addEventShareLinks,list,{childList:true});addEventShareLinks();
 // Sources whose pages are gone (link check, Dec 25): the name stays, the link comes off.
 const offline=new Map(Object.entries({"https://m.gjcity.go.kr/gjmayor/img/02/2024_report.pdf": "gone", "https://www.city.sapporo.jp/somu/hyoka/shimin/h28/index.html": "gone", "https://www.city.sapporo.jp/somu/hyoka/shimin/h26/index.html": "gone", "https://www.city.sapporo.jp/somu/hyoka/iinkai/h25/documents/houkokusho.pdf": "gone", "https://www.city.sapporo.jp/somu/hyoka/shimin/h27/documents/h27ws_follow-uph28.pdf": "gone", "https://www.city.sapporo.jp/somu/hyoka/shimin/h27/index.html": "gone", "https://www.city.sapporo.jp/city/mayor/interview/text/2010/20110126/documents/shiwake.pdf": "gone", "http://www.panelcitoyen.be/": "gone", "https://app.panneaupocket.com/ville/1370532707-correns-83570?panneau=351893993": "gone", "https://cooperationireland.org/wp-content/uploads/2021/05/Voice-Matters-Year-2-Public-Report-.pdf": "gone", "https://dd.foundation/deliberative-democracy/": "gone", "https://europaforum.public.lu/fr/dossiers-thematiques/2009/ecc-2009/6_Rapportfinal_1_.pdf": "gone", "https://halton.ca/Repository/Halton-Region-Strategic-Action-Plan": "gone", "https://ici.rennes.fr/actualites/2025-12-16-deconstruction-du-parking-vilaine-des-membres-du-jury-citoyen-sur-le-chantier/": "gone", "https://iswe.org/work/the-convention-of-the-future-armenian-2023": "gone", "https://kozossegigyules.budapest.hu/hirek?year=2021": "gone", "https://luxembourgintransition.lu/biirgerkommitee-letzebuerg-2050/": "gone", "https://ncesr.unl.edu/grants/07Tomkins.pdf": "gone", "https://norceresearch.brage.unit.no/norceresearch-xmlui/bitstream/handle/11250/3028610/NORCE_Borgerpanel%20h%C3%A5ndbok_191222.pdf?isAllowed=y&sequence=8": "gone", "https://ooe.gv.at/Mediendateien/Formulare/Dokumente%20UWD%20Abt_US/LUPO2030_Buergerrat_Endbericht.pdf": "gone", "https://presse.metropole.rennes.fr/agenda/2025/decouverte-de-la-vilaine-visite-du-chantier-proposee-aux-membres-du-jury-citoyen/": "gone", "https://publicgovernance.pl/index.php/zpub/article/download/23874/4499/191211": "gone", "https://static1.squarespace.com/static/5fd79baad033e06212495160/t/6231fdb43c488128e7c21486/1647443384621/Assessing%2Bgood%2Bpractice%2Bin%2Bthe%2Bonline%2Bpublic%2Bsphere_FINAL.pdf": "gone", "https://www.2050cnc.go.kr/storage/board/base/2022/03/31/askldfgbjkagsde202203311554.pdf": "gone", "https://www.bewusstseinsregion.at/wp-content/uploads/2025/10/P250070-Bewusstseinsregion-Katalog-Archaeologische-Ausgrabungen-210x210-EN-WEB.pdf": "gone", "https://www.cancer.fr/Media/files/avis-de-la-conference-de-citoyennes": "gone", "https://www.city.chigasaki.kanagawa.jp/_res/projects/default_project/_page_/001/001/297/R6hinannzyomanyuarunisihamsyou.pdf": "gone", "https://www.city.chigasaki.kanagawa.jp/_res/projects/default_project/_page_/001/001/297/R6hinannzyounneimanyuaruturuminesyou.pdf": "gone", "https://www.city.komaki.aichi.jp/admin/shisei/shisei/kyoudou/1/12528.html": "gone", "https://www.city.komaki.aichi.jp/material/files/group/1/47702921.pdf": "gone", "https://www.city.komaki.aichi.jp/material/files/group/3/13026107.pdf": "gone", "https://www.city.machida.tokyo.jp/shisei/gyouzaisei/siyuuzaisann/tyousyaatochi/index.files/tyousya_kousou201211.pdf": "gone", "https://www.city.sapporo.jp/city/mayor/interview/text/2010/20101028/index.html": "gone", "https://www.city.sapporo.jp/city/mayor/interview/text/2010/20110104/index.html": "gone", "https://www.city.sapporo.jp/city/mayor/interview/text/2014/20140829/index.html": "gone", "https://www.city.sapporo.jp/somu/koho-shi/backno/documents/201011_02-05_25.pdf": "gone", "https://www.city.shinshiro.lg.jp/shisei/koho-kocho/koho/2009/200906.html": "gone", "https://www.city.shinshiro.lg.jp/shisei/koho-kocho/koho/2009/200909.files/20090814-130431.pdf": "gone", "https://www.city.shinshiro.lg.jp/shisei/koho-kocho/koho/2009/200911.files/20091015-112923.pdf": "gone", "https://www.climateassembly.mv/projects/northern-maldives": "gone", "https://www.climateassembly.mv/projects/southern-maldives": "gone", "https://www.doarpswurk.frl/werkgebieden/inwonerinitiatieven/friese-burgertop/": "gone", "https://www.eef.edu.gr/media/2667/e_p00003.pdf": "gone", "https://www.futuregenerations.be/sites/www.futuregenerations.be/files/20021211_fgf_paneldecitoyensbrabantwallonvademecum.pdf": "gone", "https://www.hqontario.ca/Portals/0/documents/hqt/health-quality-transformation-conference-program-2016-en.pdf": "gone", "https://www.land-oberoesterreich.gv.at/120676.htm": "gone", "https://www.land-oberoesterreich.gv.at/Mediendateien/Formulare/Dokumente%20UWD%20Abt_US/LUPO2030_Buergerrat_Endbericht.pdf": "gone", "https://www.lapostegroupe.com/fr/actualite/des-citoyens-consultes-a-toulouse": "gone", "https://www.leader-kernland.at/beitraege/downloads/LES%20Finalversion%20Vorstand.pdf": "gone", "https://www.masslbp.com/lottery-and-panel-archive": "gone", "https://www.petaluma360.com/article/news/fairgrounds-panel-supports-sticking-with-tradition-while-considering-other/": "gone", "https://www.pref.kanagawa.jp/documents/103351/r6_workshop.pdf": "gone", "https://www.raumordnung-noe.at/fileadmin/root_raumordnung/region/kleinregionen/veranstaltungen/Kleinregionentag_2015/09_KRProjekte_Vorhang_Copy.pdf": "gone", "https://www.regionalverband-braunschweig.de/fileadmin/user_upload/05_Veroeffentlichungen/Masterplan/Buergergutachten_Ansicht.pdf": "gone", "https://www.salzburg.gv.at/fileadmin/Dateien/Verkehr/20612_%C3%96ffentlicher_Verkehr_und_Verkehrsplanung/buergerrat-mobilitaet_2015_bericht_praesentation.pdf": "gone", "https://www.salzburg.gv.at/fileadmin/Dateien/Verkehr/OeffentlicherVerkehr-Verkehrsplanung/landesmobilitaetskonzept.pdf": "gone", "https://www.southyorkshire-ca.gov.uk/getattachment/33891337-db03-41c0-a83f-25b6ebd91bea/SYMCA-Citizens-Assembly-Selection-process.pdf": "gone", "https://www.southyorkshire-ca.gov.uk/getattachment/84064748-e885-4e45-8285-7c8c27c9cf8f/SYMCA-Citizens-Assembly-Final-Report-(Jan-2024).pdf": "gone", "https://www.tips.at/PDF/2017/TIP_15.pdf": "gone", "https://www.wahlen-berlin.de/abstimmungen/VE2014_TFeld/presse/20140605VE.pdf": "gone", "https://www.wakayama-jc.net/wordpress/wp-content/uploads/2022/02/01-2022creed.pdf": "gone", "https://www.zitsa.gov.gr/files/article/file/095_2011_sumplerose_epitropes_diabouleuses.pdf": "gone", "https://www.zukunft-ried.at/wp-content/uploads/sites/58/2022/12/Dokumentation-BR_Ried.pdf": "gone", "https://www2.aueb.gr/statistical-institute/european-citizens-II/ECC09-Evaluation-Report.pdf": "gone", "https://byoghavn.dk/lynetteholm/borgersamling/": "us", "https://byoghavn.dk/lynetteholm/borgersamling/proces/": "us", "https://byoghavn.dk/lynetteholm/endelige-anbefalinger-og-opfoelgning/": "us", "https://colorado.citizengoverned.org/why.html": "bad", "https://kultureller-wandel.at/wp-content/uploads/2013/01/Dokumentation-landesweiter-BuergerInnenrat_Lebensqualitaet.pdf": "bad", "https://my.realdeal.eu/processes/belgradecitizenassembly?locale=en": "bad", "https://naturani-storage.wiss.co.uk/media/documents/Nature_and_Us_Citizens_Assembly_Findings_Report.pdf": "bad", "https://processos.visc.ad/uploads/decidim/attachment/file/163/TFA_Mem%C3%B2ria_de_participaci%C3%B3_vdef.pdf": "bad", "https://www.cas.org.uk/system/files/publications/meta-analysis_and_scoping_exercise_into_public_participation_in_the_regulated_industries_ipsos_mori_involve_-_2017-10-12.pdf": "bad", "https://www.cas.org.uk/system/files/publications/warming_scotland_up_to_energy_efficiency_-_cfu_insight_report_-_2017-10-10.pdf": "bad", "https://www.conscourt.gov.mn/?lang=en&page_id=3263": "bad"}).map(([url,kind])=>[new URL(url).href,kind]));
 const offlineNote={"gone": "(no longer online)", "bad": "(its website isn’t working properly)", "us": "(may not open in the United States)"};
 const markOffline=a=>{
  if(a.dataset.offline||!/^https?:$/.test(a.protocol))return;
  const url=a.href.split('#')[0],kind=offline.get(url);if(!kind)return;
  const twin=[...(a.parentElement?.querySelectorAll(':scope > a[data-offline]')||[])].find(x=>x.dataset.offline===url);
  if(twin){const box=a.parentElement,heading=box.querySelector(':scope > summary');a.remove();if(/^Sources \(/.test(heading?.textContent||''))heading.textContent='Sources ('+box.querySelectorAll(':scope > a').length+')';return;}
  a.dataset.offline=url;a.textContent=a.textContent.replace(/\s*↗\s*$/,'').trim();if(!/taken off|no longer|unavailable/.test(a.textContent))a.textContent+=' '+offlineNote[kind];
  if(kind==='us')return;
  for(const name of ['href','target','rel'])a.removeAttribute(name);
  a.style.cssText='color:inherit;text-decoration:none;cursor:default';
 };
 const sweepOffline=root=>{if(root.nodeType!==1)return;if(root.matches('a[href]'))markOffline(root);else for(const a of root.querySelectorAll('a[href]'))markOffline(a)};
 observe(MutationObserver,changes=>{for(const c of changes)for(const node of c.addedNodes)sweepOffline(node)},list,{childList:true,subtree:true});sweepOffline(list);

 function restoreSharedView(explicitParams,{surprise=true}={}){
  const explicit=explicitParams instanceof URLSearchParams;
  const params=explicit?explicitParams:new URLSearchParams(location.hash.slice(1));
  if(!explicit||!surprise)surpriseCardId=null;if(params.get('dwp')!=='1'){if(programmeFocus)endProgramme({focus:false});return;}
  if(isOstAssembliesShortcut(params)){showOstAssemblies();return;}
  const eventId=params.get('event'),program=params.get('programme');
  if(!eventId&&program&&startProgramme(program,null,{fromShare:true,overview:params.get('overview')==='1'}))return;
  if(programmeFocus)endProgramme({focus:false,scroll:false});
  const record=eventId?data.find(a=>a.id===eventId&&(discoverable(a)||comparisonRecord(a))):null;
  const featured=params.get('featured');
  editorialFilter=!eventId&&Object.hasOwn(highlightNames,featured)?featured:'';
  editorialTimeSaved=editorialTimeSet=null;
  if(eventId&&!record){shareStatus.textContent='This event is no longer available.';return;}
  clearTimeout(searchFocusTimer);scrollRecord=null;clearMapChooser();relatedOnly=params.get('related')==='only';showRelated=relatedOnly||params.get('related')==='1';
  comparisonKinds=new Set((params.get('compare')||'').split(',').filter(k=>['none','unverified'].includes(k)));
  if(record&&comparisonRecord(record))comparisonKinds.add(record.comparison_selection);
  comparisonOnly=params.get('compareOnly')==='1'&&(comparisonKinds.size>0||showRelated);
  const time=params.get('time'),lev=params.get('level');
  eventTime.value=[...eventTime.options].some(o=>o.value===time)?time:defaultWhen;
  level.value=[...level.options].some(o=>o.value===lev)?lev:'all';
  topicCountryScope=null;
  setPowerFilters(record?'':params.get('power'),record?'':params.get('result'),!record&&params.get('checked')==='1');
  if(powerEnabled){if(editorialFilter==='watch')setPowerFilters();else clearOtherChoice();}
  const sharedTopic=params.get('topic');topic.value=!record&&[...topic.options].some(o=>o.value===sharedTopic)?sharedTopic:'';
  search.value=params.get('q')||'';selectedEvent=null;sidebarFocus=null;active=null;limit=75;
  historyLens?.restore(!eventId&&/^\d{4}$/.test(params.get('year')||'')?{year:Number(params.get('year')),only:params.get('yearOnly')==='1'}:null);
  if(record){search.value='';level.value='all';if(!timeMatches(record)){eventTime.value=proposedRecord(record)?'proposed':scheduledRecord(record)||currentEventStatus(record)==='Upcoming'?'upcoming':recentStanding(record)?'standing':'past';}if(explicit&&surprise)surpriseCardId=record.id;choose(record.map_key,record.id);selectSidebarEvent(record,findLocalSite(record,params.get('site'))?.key,{animatePoint:false});
   const lon=Number(params.get('lon')),lat=Number(params.get('lat')),z=Number(params.get('zoom'));
   if(params.has('lon')&&params.has('lat')&&params.has('zoom')&&Number.isFinite(lon)&&Math.abs(lon)<=180&&Number.isFinite(lat)&&Math.abs(lat)<=85&&Number.isFinite(z)&&z>=-3&&z<=18){view.cancelAnimations();view.setCenter(forward([lon,lat]));view.setZoom(z);}
  }
  else{
   const requestedArea=params.get('area'),area=replacedScopePoints.get(requestedArea)||requestedArea;if(area&&(area==='view:extent'||area==='uk:GBR'||eventFeatures.some(f=>f.get('key')===area)))active=area;
   const lon=Number(params.get('lon')),lat=Number(params.get('lat')),zoomValue=Number(params.get('zoom'));
   if(params.has('lon')&&params.has('lat')&&params.has('zoom')&&Number.isFinite(lon)&&Math.abs(lon)<=180&&Number.isFinite(lat)&&Math.abs(lat)<=85&&Number.isFinite(zoomValue)&&zoomValue>=-3&&zoomValue<=18){view.cancelAnimations();view.setCenter(forward([lon,lat]));view.setZoom(zoomValue);}
   if(active==='view:extent')viewPlaceKeys=mainViewKeys();
   topicCountryScope=active?.startsWith('country:')?active:null;countryNav.value=topicCountryScope||'';render();refreshBasemap();pulseReal();
  }
  root.querySelector('.case-panel').scrollTop=0;
 }
 if(!embed?.directHistory){
  scopedListen(window,'hashchange',restoreSharedView);requestAnimationFrame(restoreSharedView);
 }
 if(embed?.shareBase||embed?.directHistory)scopedListen(root,'click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const link=e.target.closest('a[data-map-event-link]');
  if(!link||(link.target&&link.target!=='_self')||!embed.mapHash(link.hash))return;
  e.preventDefault();restoreSharedView(new URLSearchParams(link.hash.slice(1)),{surprise:false});
 });
 let hostVersion=null, hostBaseline=null, directHref=null;
 function notifyHost(type,extra={}){
  window.parent.postMessage({channel:embed.channel,type,...extra},embed.parentOrigin);
 }
 function syncHost(){
  if(hostVersion===null&&!embed?.directHistory)return;
  const hash=new URL(buildShareURL(null,null,{hostState:true})).hash;
  if(hash===hostBaseline)return;
  hostBaseline=hash;
  if(embed.directHistory){writeMapHash(hash);directHref=location.href;}
  else notifyHost('state',{version:hostVersion,hash});
 }
 if(embed?.directHistory){
  function restoreDirect(){
   if(directHref===location.href)return;
   directHref=location.href;
   const hash=embed.mapHash(location.hash);
   if(hash)restoreSharedView(new URLSearchParams(hash.slice(1)),{surprise:false});
   else if(!location.hash)pick('reset').onclick();
   hostBaseline=new URL(buildShareURL(null,null,{hostState:true})).hash;
  }
  scopedListen(window,'hashchange',restoreDirect);
  scopedListen(window,'popstate',restoreDirect);
  requestAnimationFrame(restoreDirect);
 }
 if(embed?.parentOrigin){
  scopedListen(window,'message',e=>{
   if(e.origin!==embed.parentOrigin||e.source!==window.parent)return;
   const msg=e.data;
   if(!msg||msg.channel!==embed.channel||msg.type!=='restore'||
      !Number.isSafeInteger(msg.version)||msg.version<1||
      (msg.hash!==''&&!embed.mapHash(msg.hash)))return;
   if(hostVersion!==null&&msg.version<=hostVersion)return;
   // The wrapper owns browser history. Restoring its state must not create a new stop.
   if(msg.hash)restoreSharedView(new URLSearchParams(msg.hash.slice(1)),{surprise:false});
   else pick('reset').onclick();
   hostVersion=msg.version;
   hostBaseline=new URL(buildShareURL(null,null,{hostState:true})).hash;
  });
  notifyHost('ready');
 }
 // Independent, in-page history. It never writes the URL or browser history.
 const trail=[], trailMax=60;
 let trailIndex=-1, trailTimer=0, trailMute=false, trailReady=false, surpriseTravelPending=false, surpriseTrip=0;
 const trailControls=document.createElement('div');
 trailControls.className='ol-unselectable ol-control map-trail';
 trailControls.setAttribute('role','group');
 trailControls.setAttribute('aria-label','Map view controls');
 function trailButton(dir,label){
  const b=document.createElement('button');b.type='button';
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), hook=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  hook.setAttribute('d','M4 10h10a5 5 0 0 1 0 10h-1M4 10l5-5M4 10l5 5');
  if(dir>0) hook.setAttribute('transform','translate(24 0) scale(-1 1)');
  svg.append(hook);b.append(svg);
  b.title=label;b.setAttribute('aria-label',label);b.disabled=true;
  b.onclick=()=>goTrail(dir);trailControls.append(b);return b;
 }
 const trailBack=trailButton(-1,'Previous map view');
 const trailForward=trailButton(1,'Next map view');
 const resetGroup=document.createElement('span');
 resetGroup.className='map-trail-reset-group';
 resetGroup.append(resetHintButton);trailControls.append(resetGroup);
 const trailStatus=document.createElement('span');
 trailStatus.setAttribute('role','status');
 trailStatus.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
 trailControls.append(trailStatus);
 realMap.addControl(new ol.control.Control({element:trailControls}));
 function trailRead(){
  const open=[...list.querySelectorAll('.case')].flatMap(card=>{
   const key=card.querySelector('.sidebar-event-select');
   const parts=[...card.querySelectorAll('details')].flatMap((el,i)=>el.open?[i]:[]);
   return key&&parts.length?[[key.dataset.eventId,key.dataset.siteId,parts]]:[];
  });
  return {active,event:selectedEvent,focus:sidebarFocus&&{...sidebarFocus},surprise:surpriseCardId,featured:editorialFilter,timeline:historyLens?.state(),
   q:search.value,level:level.value,topic:topic.value,power:powerFilter,result:resultFilter,powerEnabled,topicCountry:topicCountryScope,time:eventTime.value,country:countryNav.value,limit,
   related:showRelated,relatedOnly,comparison:[...comparisonKinds],comparisonOnly,
   keys:viewPlaceKeys===null?null:[...viewPlaceKeys],programme:programmeFocus&&{...programmeFocus},
   main:copyProgrammeScene(main),detail:copyProgrammeScene(detail),detailHidden:detailPanel.hidden,
   oldHistory:history.slice(),backHidden:backButton.hidden,
   camera:captureProgrammeMap(),panelTop:panel.scrollTop,open};
 }
 function trailSame(a,b){
  if(!a||!b)return false;
  const app=s=>JSON.stringify([s.active,s.event,s.focus,s.surprise,s.featured,s.timeline,s.q,s.level,s.topic,s.power,s.result,s.powerEnabled,s.topicCountry,s.time,s.country,s.limit,s.related,s.relatedOnly,s.comparison,s.comparisonOnly,s.keys,s.programme?.key,s.programme?.overview,s.detailHidden,s.camera.spokes,s.camera.detail?.keys,s.camera.detail?.page]);
  if(app(a)!==app(b))return false;
  const sameCam=(x,y)=>!x&&!y||!!x&&!!y&&Math.abs(Math.log(x.resolution/y.resolution))<.005&&x.center.every((n,i)=>Math.abs(n-y.center[i])<=2*y.resolution);
  return sameCam(a.camera,b.camera)&&sameCam(a.camera.detail,b.camera.detail);
 }
 function trailSync(){
  trailBack.disabled=trailIndex<=0&&!surpriseTravelPending;trailForward.disabled=surpriseTravelPending||trailIndex>=trail.length-1;
 }
 function trailCommit(){
  clearTimeout(trailTimer);trailTimer=0;
  if(trailMute||!trailReady||surpriseTravelPending)return;
  syncHost();
  const s=trailRead();
  if(trailSame(trail[trailIndex],s)){trail[trailIndex]=s;return;}
  trail.splice(trailIndex+1);trail.push(s);
  if(trail.length>trailMax)trail.shift();
  trailIndex=trail.length-1;trailSync();
 }
 function trailQueue(){
  if(trailMute||!trailReady||surpriseTravelPending)return;
  clearTimeout(trailTimer);
  trailTimer=setTimeout(()=>{
   if(view.getAnimating()||view.getInteracting()||(!chooser.hidden&&(detailView?.getAnimating()||detailView?.getInteracting())))trailQueue();
   else trailCommit();
  },550);
 }
 function goTrail(step){
  if(trailMute||(surpriseTravelPending&&step>0))return;
  const interrupted=surpriseTravelPending;
  if(interrupted){
   ++surpriseTrip;surpriseTravelPending=false;
   surpriseButton.removeAttribute('aria-busy');view.cancelAnimations();
  }else if(trailTimer)trailCommit();
  const nextIndex=interrupted?trailIndex:trailIndex+step,s=trail[nextIndex];
  if(!s)return;
  trailMute=true;trailIndex=nextIndex;
  try{
   clearTimeout(searchFocusTimer);cancelAnimationFrame(scrollFrame);scrollFrame=0;
   cancelAnimationFrame(resetScrollFrame);resetScrollFrame=0;sidebarFollowEnabled=false;scrollRecord=null;cardScrollPin=null;
   cancelSidebarMotion(main);cancelSidebarMotion(detail);clearMapChooser();clearWorldSearch();
   programmeGeneration++;
   programmeFocus=s.programme&&{...s.programme};
   active=s.active;selectedEvent=s.event;sidebarFocus=s.focus&&{...s.focus};surpriseCardId=s.surprise||null;surpriseStatus.textContent='';
   search.value=s.q;level.value=s.level;topic.value=s.topic;setPowerFilters(s.power,s.result,s.powerEnabled);topicCountryScope=s.topicCountry;eventTime.value=s.time;countryNav.value=s.country;limit=s.limit;
   showRelated=s.related;relatedOnly=s.relatedOnly;comparisonKinds=new Set(s.comparison||[]);comparisonOnly=!!s.comparisonOnly;
   editorialFilter=s.featured||'';editorialTimeSaved=editorialTimeSet=null;
   historyLens?.restore(s.timeline);
   viewPlaceKeys=s.keys===null?null:new Set(s.keys);
   Object.assign(main,s.main);Object.assign(detail,s.detail);detailPanel.hidden=s.detailHidden;
   history=s.oldHistory.slice();backButton.hidden=s.backHidden;
   view.cancelAnimations();view.setCenter(s.camera.center);view.setResolution(s.camera.resolution);
   render();draw();restoreProgrammeMap(s.camera);
   for(const card of list.querySelectorAll('.case')){
    const key=card.querySelector('.sidebar-event-select');
    const open=key&&s.open.find(x=>x[0]===key.dataset.eventId&&x[1]===key.dataset.siteId);
    if(open){const parts=card.querySelectorAll('details');for(const i of open[2])if(parts[i])parts[i].open=true;}
   }
   panel.scrollTop=s.panelTop;
   trailStatus.textContent='Map view '+(trailIndex+1)+' of '+trail.length;
  }finally{
   trailSync();
   // Let the restore-triggered map render and observer events finish.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{trailMute=false;trailQueue()}));
  }
 }
 function trailRememberReading(){
  // Reading and scrolling do not add stops; keep them on the current stop.
  if(trailMute||trailTimer||trailIndex<0)return;
  const s=trailRead(),old=trail[trailIndex];
  if(trailSame(old,s)){old.panelTop=s.panelTop;old.open=s.open;}
 }
 scopedListen(root,'pointerdown',e=>{
  if(e.target.closest('.toolbar,.map-stage,.case-panel'))trailRememberReading();
 },true);
 realMap.on('moveend',trailQueue);
 observe(MutationObserver,trailQueue,list,{childList:true});
 scopedListen(root,'click',e=>{
  // A clicked title may center the sidebar. That programmatic scroll is not a new scroll gesture.
  if(e.target.closest('.sidebar-event-select'))sidebarIntentUntil=-Infinity;
  if(!trailControls.contains(e.target)&&e.target.closest('.toolbar,.map-stage,.case-panel'))trailQueue();
 });


 const surpriseControl=document.createElement('div');
 surpriseControl.className='ol-control ol-unselectable map-surprise-control';
 const surpriseButton=document.createElement('button');
 surpriseButton.id='map-surprise';surpriseButton.type='button';surpriseButton.hidden=true;
 surpriseButton.title='Open one case from a curated shortlist';surpriseButton.insertAdjacentHTML('beforeend',`<svg class="map-button-icon" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><g transform="rotate(-10 14 14)"><rect x="3.4" y="3.4" width="21.2" height="21.2" rx="5" fill="#fff" stroke="#1f3a30" stroke-width="1.9"/><g fill="#1f3a30"><circle cx="9.2" cy="9.2" r="2.2"/><circle cx="18.8" cy="9.2" r="2.2"/><circle cx="14" cy="14" r="2.2"/><circle cx="9.2" cy="18.8" r="2.2"/><circle cx="18.8" cy="18.8" r="2.2"/></g></g></svg>`);surpriseButton.append('Surprise me');
 const surpriseStatus=document.createElement('span');
 surpriseStatus.className='surprise-status';surpriseStatus.setAttribute('role','status');
 surpriseControl.append(surpriseButton,surpriseStatus);
 const filmSwitch=document.createElement('button'),filmTrack=document.createElement('span'),filmStyle=document.createElement('style'),filmKey=document.createElement('span');
 filmSwitch.id='film-pins-switch';filmSwitch.type='button';filmSwitch.setAttribute('role','switch');filmSwitch.setAttribute('aria-checked','false');filmSwitch.title='Show the films on the map';filmSwitch.hidden=!showPhotos;
 filmTrack.className='related-track';filmTrack.setAttribute('aria-hidden','true');filmSwitch.insertAdjacentHTML('beforeend',`<svg class="map-button-icon" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><defs><linearGradient id="dwp-film-icon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f9bc9"/><stop offset="1" stop-color="#33608f"/></linearGradient></defs><rect x="2" y="2" width="24" height="24" rx="6" fill="url(#dwp-film-icon)" stroke="#24466c" stroke-width="1.6"/><path d="M10.6 8.2v11.6l9.8-5.8z" fill="#fff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`);filmSwitch.append('Films ',filmTrack);filmSwitch.setAttribute('aria-label','Films');
 filmStyle.textContent=":where([data-dwp-map]) :is(#film-pins-switch,#deep-cases){display:inline-flex;align-items:center;gap:.45em;height:auto;width:auto;margin:0;white-space:nowrap;color:var(--dwp-map-ink,#204337);background:#fffdf3;border:1px solid var(--dwp-map-border,#98aa9c);border-radius:var(--map-action-corner);padding:.42rem .65rem;font:650 .86rem/1.1 var(--dwp-map-font,system-ui,sans-serif);box-shadow:0 1px 4px #14291d22;cursor:pointer}\n:where([data-dwp-map]) :is(#film-pins-switch,#deep-cases):hover{background:#fbf2d5}\n:where([data-dwp-map]) :is(#film-pins-switch,#deep-cases)[hidden]{display:none}\n:where([data-dwp-map]) :is(#film-pins-switch,#deep-cases) .related-track{margin:0}\n:where([data-dwp-map]) :is(#film-pins-switch,#deep-cases)[aria-checked=true]{background:var(--dwp-map-panel,#dfefe4);border-color:var(--dwp-map-accent,#32614b)}\n:where([data-dwp-map]) :is(#film-pins-switch,#deep-cases)[aria-checked=true] .related-track{background:var(--dwp-map-accent,#25563e);border-color:var(--dwp-map-accent,#25563e)}\n:where([data-dwp-map]) :is(#film-pins-switch,#deep-cases)[aria-checked=true] .related-track::after{left:auto;right:.12em;background:#fff}\n:where([data-dwp-map]) .map-surprise-control.ol-control{display:flex;flex-wrap:wrap;gap:.45rem;box-sizing:border-box;max-width:calc(100% - 14.6rem);pointer-events:none}\n:where([data-dwp-map]) .map-surprise-control.ol-control>button{pointer-events:auto}\n@media(max-width:1020px){:where([data-dwp-map]) .map-surprise-control.ol-control{top:3.9rem;left:.55rem;max-width:calc(100% - 1.1rem)}}\n@media(max-width:700px){:where([data-dwp-map]) .map-surprise-control.ol-control{gap:.3rem}:where([data-dwp-map]) .map-surprise-control.ol-control :is(#map-surprise,#film-pins-switch,#deep-cases){padding-inline:.45rem}}\n@media(max-width:379px){:where([data-dwp-map]) .map-surprise-control.ol-control :is(#map-surprise,#film-pins-switch,#deep-cases){font-size:.78rem;padding-inline:.38rem;gap:.3em}}\n@media(max-width:700px){:where([data-dwp-map]) :is(#film-pins-switch,#deep-cases){min-height:44px}}\n:where([data-dwp-map][data-dwp-embedded]) :is(#film-pins-switch,#deep-cases){min-height:44px}\n:where([data-dwp-map]) .legend-films{display:none}\n:where([data-dwp-map]).films-on .legend-films{display:inline}\n:where([data-dwp-map]).films-on .map-legend :is(.legend-places,.legend-scopes>span:has(.legend-venue)){display:none}\n.film-pins{position:absolute;inset:0;pointer-events:none;font-family:var(--dwp-map-font,system-ui,sans-serif);--fw:46px}\n.film-pin{position:absolute;left:0;top:0;width:var(--fw);will-change:transform}\n.film-pin[hidden]{display:none}\n.film-pin>:is(a,button){position:absolute;left:0;bottom:8px;box-sizing:border-box;display:block;width:100%;margin:0;padding:0;border:2px solid #fff;border-radius:4px;background:#244452;color:#fff;outline:1.5px solid #13242d;text-decoration:none;cursor:pointer;pointer-events:auto;box-shadow:0 2px 5px #0006;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;animation:film-pin-in .18s ease-out}\n.film-pin.no-spot>:is(a,button){bottom:0;translate:0 50%}\n@keyframes film-pin-in{from{opacity:0;scale:.6}}\n/* The pointer: its tip is the place itself. */\n.film-pin:not(.no-spot)::after{content:\"\";position:absolute;left:50%;bottom:0;translate:-50% 0;border:6px solid transparent;border-top:8px solid #13242d;border-bottom:0}\n.film-pin .film-still{position:relative;display:block;aspect-ratio:16/9;overflow:hidden;border-radius:2px}\n.film-pin img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}\n.film-pin img[hidden]{display:none}\n.film-pin .film-mark{position:absolute;left:0;bottom:0;padding:.2em .4em .2em .45em;border-radius:0 3px 0 0;background:#13242d;color:#fff;font:700 clamp(9px,calc(var(--fw)*.15),15px)/1 system-ui,sans-serif;white-space:nowrap}\n/* The place, on the arrow's tip. A picture without an arrow has its area's name just below. */\n.film-pin .film-name{position:absolute;left:50%;top:calc(100% + 9px);translate:-50% 0;box-sizing:border-box;width:max-content;max-width:15rem;padding:2px 6px 3px;border:1px solid #fff;border-radius:4px;background:#13242d;color:#fff;font:600 12px/1.25 var(--dwp-map-font,system-ui,sans-serif);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.film-pin.no-spot .film-name{top:calc(100% + 3px)}\n.film-pin .film-name.no-room{visibility:hidden}\n.film-pin .film-name.short>span{display:none}\n/* More than one film: two more frames peep out behind. */\n.film-pin.stack>button{box-shadow:4px -4px 0 -1px #fff,4px -4px 0 .5px #13242d,8px -8px 0 -2px #fff,8px -8px 0 -.5px #13242d,0 2px 5px #0006}\n.film-pin.pair>button{box-shadow:4px -4px 0 -1px #fff,4px -4px 0 .5px #13242d,0 2px 5px #0006}\n.film-pin:hover,.film-pin:focus-within{z-index:9000!important}\n.film-pin>:is(a,button):hover{outline-width:3px}\n.film-pin>:is(a,button):focus-visible{outline:4px solid #13242d;box-shadow:0 0 0 7px #ffd84d}\n.film-pin.chosen{z-index:8000!important}\n.film-pin.chosen>:is(a,button){outline:4px solid var(--dwp-map-selection,#008cff)}\n:where([data-dwp-map]).films-on .behind-film{visibility:hidden}\n:where([data-dwp-map]).films-on :is(.behind-film,.lets-film-click,.basemap-status,#sidebar-location-note){pointer-events:none!important}\n.film-peek{position:absolute;left:0;top:0;z-index:9500;box-sizing:border-box;width:232px;padding:6px;border:2px solid #13242d;border-radius:6px;background:#fffefb;color:#192925;box-shadow:0 4px 16px #0005;pointer-events:none;font-size:13px;line-height:1.3}\n.film-peek[hidden]{display:none}\n.film-peek img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:3px;background:#244452;margin-bottom:5px}\n.film-peek strong,.film-peek span{display:block}\n.film-peek span{margin-top:2px;color:#40544c}\n.film-tray{position:absolute;z-index:30;left:50%;top:50%;translate:-50% -50%;box-sizing:border-box;width:min(34rem,calc(100% - 20px));max-height:calc(100% - 20px);overflow:auto;padding:10px 12px 14px;border:2px solid #13242d;border-radius:8px;background:#fffefb;color:#192925;box-shadow:0 6px 24px #0006;font:14px/1.35 var(--dwp-map-font,system-ui,sans-serif);cursor:default}\n.film-tray header{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:8px}\n.film-tray header strong{font-size:16px}\n.film-tray header button{flex:none;min-height:40px;padding:.4rem .8rem;border:1.5px solid #13242d;border-radius:.4rem;background:#fff;color:#192925;font:700 14px/1 inherit;font-family:inherit;cursor:pointer}\n.film-tray ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px;list-style:none;margin:0;padding:0}\n.film-tray a{display:block;color:inherit;text-decoration:none}\n.film-tray .film-still{position:relative;display:block;aspect-ratio:16/9;overflow:hidden;border:1.5px solid #13242d;border-radius:4px;background:#244452;margin-bottom:4px}\n.film-tray img{display:block;width:100%;height:100%;object-fit:cover}\n.film-tray .film-mark{position:absolute;left:0;bottom:0;padding:.25em .5em;background:#13242d;color:#fff;border-radius:0 3px 0 0;font-size:13px;line-height:1}\n.film-tray a strong{display:block;text-decoration:underline;text-underline-offset:.15em}\n.film-tray a small{display:block;font-size:12.5px;color:#40544c}\n.film-tray :is(a,button):focus-visible{outline:3px solid #13242d;outline-offset:2px;box-shadow:0 0 0 7px #ffd84d}\n@media(prefers-reduced-motion:reduce){.film-pin>:is(a,button){animation:none}}\n";root.append(filmStyle);
 filmKey.className='legend-films';filmKey.textContent='▶ Click a picture to play its film';root.querySelector('.map-legend:not(.legend-about)')?.prepend(filmKey);
 surpriseControl.append(filmSwitch);
 filmSwitch.addEventListener('click',()=>setEditorialFilter(filmsOn()?'':'film'));
 realMap.addControl(new ol.control.Control({element:surpriseControl}));

 const surprisePicks=Object.freeze(["md-3bf28954325d", "93ec79569ae6", "a0596c6cb9b0", "9dd49f54f3d7", "sfb-210", "ac5239682388", "new51-bf8f4a10017f", "sfb-737"]);
 let surpriseOrder=null,surpriseIndex=0;
 function nextSurprise(){
  if(!surpriseOrder){
   const order=surprisePicks.filter(id=>data.some(row=>row.id===id&&discoverable(row)&&!comparisonRecord(row)&&timeMatches(row,'past')));
   for(let i=order.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];
   }
   if(order.length>1&&order[0]===selectedEvent)[order[0],order[1]]=[order[1],order[0]];
   surpriseOrder=order;
  }
  if(!surpriseOrder.length)return;
  const id=surpriseOrder[surpriseIndex];
  surpriseIndex=(surpriseIndex+1)%surpriseOrder.length;
  return id;
 }
 // Opening views use recognizable geography around the curated destinations.
 const surpriseOpeningBounds=Object.freeze({
  USA:[-128,23,-64,52], CAN:[-156,20,-48,74],
  AUS:[110,-46,157,-9], BRA:[-84,-57,-29,15],
  FRA:[-28,34,34,66], IRL:[-28,34,34,66],
  MNG:[48,13,153,67]
 });
 function surpriseOpening(record,size){
  const box=surpriseOpeningBounds[record?.country_code];
  if(!box||!size||size.some(n=>n<=36))return null;
  const [west,south,east,north]=box;
  const extent=[...forward([west,south]),...forward([east,north])];
  const padding=Math.min(32,Math.round(Math.min(...size)*.06));
  const resolution=view.getResolutionForExtent(extent,size.map(n=>n-2*padding));
  const center=ol.extent.getCenter(extent);
  if(!Number.isFinite(resolution)||resolution<=0)return null;
  return {center,resolution:Math.min(resolution,worldFloor??resolution)};
 }
 function surpriseCity(record,origin,size){
  if(!size||size.some(n=>n<=24)||!['local','municipal'].includes(recordLevel(record)))return null;
  const pin=pointFeatures.get(record.map_key);
  const coords=pin?.getGeometry().getCoordinates()??(Number.isFinite(record.lon)&&Number.isFinite(record.lat)?forward([record.lon,record.lat]):null);
  if(!coords)return null;
  const center=coords.slice();
  center[0]+=worldOffset(center[0],origin.center[0]);
  return {center,resolution:view.getResolutionForZoom(10.4)};
 }
 surpriseButton.addEventListener('click',()=>{
  if(trailMute||surpriseTravelPending)return;
  const id=nextSurprise();
  if(!id)return;
  const trip=++surpriseTrip;
  trailRememberReading();trailCommit();
  clearWorldSearch();cancelSidebarMotion(main);cancelSidebarMotion(detail);
  viewPlaceKeys=null;detailPanel.hidden=true;main.spoke=null;main.spokeKeys=null;detail.spoke=null;detail.spokeKeys=null;detail.returnState=null;
  countryNav.value='';comparisonMenu.open=false;powerMenu.open=false;
  // Reuse the normal deep-link case flow without changing the URL.
  const record=data.find(row=>row.id===id);
  const opening=surpriseOpening(record,realMap.getSize());
  const origin=opening??{center:view.getCenter().slice(),resolution:view.getResolution()};
  const params=new URLSearchParams({dwp:'1',event:id,time:'past',level:'all'});
  surpriseCameraSample=true;
  try{restoreSharedView(params);surpriseCasePanel.scrollTop=0;}finally{surpriseCameraSample=false;}
  const center=view.getCenter().slice();center[0]+=worldOffset(center[0],origin.center[0]);
  const name=displayCardTitle(record);
  const arrival=surpriseCity(record,origin,realMap.getSize())??{center,resolution:view.getResolution()};
  function finishSurprise(){
   if(trip!==surpriseTrip)return;
   surpriseTravelPending=false;
   surpriseButton.removeAttribute('aria-busy');
   if(selectedEvent===id){
    syncSurprisePane();surpriseCasePanel.scrollTop=0;pulseReal(id);
    surpriseStatus.textContent='Showing '+name;
   }
   trailCommit();trailQueue();
  }
  if(reduced()||document.hidden||!opening||opening.resolution<=arrival.resolution*1.08||view.getInteracting()){
   view.cancelAnimations();view.setCenter(arrival.center);view.setResolution(arrival.resolution);
   finishSurprise();
  }else{
   surpriseTravelPending=true;trailSync();
   surpriseButton.setAttribute('aria-busy','true');
   // Draw the opening area before a single inward move. No fly-out, raster or midpoint.
   const hold={center:origin.center.slice(),resolution:origin.resolution};
   view.cancelAnimations();view.setCenter(hold.center);view.setResolution(hold.resolution);
   realMap.renderSync();
   requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
    if(trip!==surpriseTrip)return;
    const current=view.getCenter();
    const unchanged=selectedEvent===id&&!view.getAnimating()&&!view.getInteracting()&&
      Math.abs(view.getResolution()/hold.resolution-1)<.005&&
      current.every((value,index)=>Math.abs(value-hold.center[index])<hold.resolution);
    if(!unchanged){finishSurprise();return;}
    if(document.hidden||reduced()){
     view.setCenter(arrival.center);view.setResolution(arrival.resolution);
     finishSurprise();return;
    }
    // Zero slope and acceleration at either end; no intermediate camera stop.
    const ease=t=>t*t*t*(10+t*(-15+t*6));
    view.animate({center:arrival.center,resolution:arrival.resolution,duration:1200,easing:ease},finishSurprise);
   },380)));
  }
 });
 requestAnimationFrame(()=>requestAnimationFrame(()=>{trailReady=true;trailCommit();if(surpriseButton)surpriseButton.hidden=false}));
 historyLens=installHistory({
  root, stage, map:realMap, events:eventLayer,features:eventFeatures,rows:data,
  pointKeys:recordPointKeys,remit:recordRegionBoundary,eligible:a=>scopeVisible(a)&&!relatedRecord(a),
  plannedKind:a=>proposedRecord(a)?'proposal':scheduledRecord(a)?'scheduled':null,whenMode:()=>eventTime.value,
  countries:countryCodesFor, ownsCountry:ownsCountryMapArea, signal,index:historyIndex,reset:pick('reset'),
  isNarrowed:()=>!!(active||selectedEvent||programmeFocus),
  restoreYearList:()=>{
   if(programmeFocus)clearProgramme();
   topicCountryScope=null;clearCompactReading();clearMapChooser();
   cancelSidebarMotion(main);view.cancelAnimations();
   active=null;selectedEvent=null;sidebarFocus=null;countryNav.value='';viewPlaceKeys=null;limit=75;
   main.spoke=null;main.spokeKeys=null;detailPanel.hidden=true;pick('sidebar-location-note')?.remove();
   render();draw();refreshBasemap();root.querySelector('.case-panel').scrollTop=0;
  },
  matchQuery:row=>visible(row)&&eventSearchMatcher(norm(search.value).trim())(row),
  mapsSelection:match=>{
   const focussed=data.find(a=>a.id===(sidebarFocus?.id||selectedEvent));
   if(focussed&&!match(focussed)){clearCompactReading();sidebarFocus=null;selectedEvent=null;cancelPointPulse();}
   if(programmeFocus)clearProgramme();
   limit=75;
  },
  redraw:()=>{render();draw();refreshBasemap();},
 });
 const editorialOptions=[...root.querySelectorAll('input[name="dwp-editorial-filter"]')];
 const renderEditorialBefore=render;
 render=function(){renderEditorialBefore();for(const box of editorialOptions)box.checked=box.value===editorialFilter;const on=editorialFilter==='deep';deepSwitch.setAttribute('aria-checked',String(on));filmSwitch.setAttribute('aria-checked',String(filmsOn()));};
 const deepSwitch=document.createElement('button'),deepTrack=document.createElement('span');
 deepSwitch.type='button';deepSwitch.id='deep-cases';deepSwitch.setAttribute('role','switch');deepSwitch.setAttribute('aria-checked','false');deepSwitch.title="Show only the cases with a film or a story page of their own.";
 deepTrack.className='related-track';deepTrack.setAttribute('aria-hidden','true');deepSwitch.insertAdjacentHTML('beforeend','<svg class="map-button-icon" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><path d="M14 4.6l3.2 6.4 7 1-5 5 1.1 7L14 20.8 7.7 24l1.1-7-5-5 7-1z" fill="#fff200" stroke="#3a3a12" stroke-width="1.7" stroke-linejoin="round"/><path d="M4.6 3.2l2.5 3M23.4 3.2l-2.5 3M14 24.2v3" fill="none" stroke="#7a6400" stroke-width="2.3" stroke-linecap="round"/></svg>');deepSwitch.append(highlightNames.deep+' ',deepTrack);deepSwitch.setAttribute('aria-label',highlightNames.deep);
 const deepStyle=document.createElement('style');deepStyle.textContent=":where([data-dwp-map]) .toolbar #deep-cases{display:inline-flex;align-items:center;gap:.5em;min-height:44px;padding:.5rem .66rem;white-space:nowrap}:where([data-dwp-map]) .toolbar #deep-cases .related-track{margin:0}:where([data-dwp-map]) .toolbar #deep-cases[aria-checked=true]{background:var(--dwp-map-panel, #dfefe4);border-color:var(--dwp-map-accent, #32614b);color:var(--dwp-map-ink, #173b2a)}:where([data-dwp-map]) .toolbar #deep-cases[aria-checked=true] .related-track{background:var(--dwp-map-accent, #25563e);border-color:var(--dwp-map-accent, #25563e)}:where([data-dwp-map]) .toolbar #deep-cases[aria-checked=true] .related-track::after{left:auto;right:.12em;background:#fff}@media(max-width:700px){:where([data-dwp-map]) .toolbar{gap:5px}:where([data-dwp-map]) .toolbar #deep-cases{gap:.35em;padding-inline:.45rem;font-size:.9375rem}}@media(max-width:400px){:where([data-dwp-map]) .toolbar :is(#power-menu,#comparison-menu)>summary{padding-inline-start:.4rem;padding-inline-end:calc(var(--map-switch-slot) + .3rem)}:where([data-dwp-map]) .toolbar #deep-cases{padding-inline:.35rem}}@media(max-width:374px){:where([data-dwp-map]) .toolbar{gap:5px 3px}:where([data-dwp-map]) .toolbar #deep-cases{gap:.15em;padding-inline:.25rem}}";
 root.append(deepStyle);surpriseControl.append(deepSwitch);
 deepSwitch.addEventListener('click',()=>setEditorialFilter(editorialFilter==='deep'?'':'deep'));
 // Phones: the filters fold behind "Filters" and the map's own buttons behind "Explore". CSS shows these only at 700 px and narrower.
 {
  const phoneButton=(id,label)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;return b;};
  const phoneStyle=document.createElement('style');phoneStyle.textContent="#phone-filters,#phone-filters-clear,#phone-explore,#phone-explore-off{display:none}\n@media(max-width:700px){\n:where([data-dwp-map]) :is(#phone-filters,#phone-filters-clear,#phone-explore,#phone-explore-off):not([hidden]){display:inline-flex;align-items:center;justify-content:center;gap:.45em;box-sizing:border-box;min-height:44px;margin:0;padding:.35rem .8rem;border:1px solid #9eafa3;border-radius:3px;background:#fffefb;color:#1f332b;font:600 1rem/1.2 var(--dwp-map-font,system-ui,sans-serif);white-space:nowrap;cursor:pointer}\n:where([data-dwp-map]) :is(#phone-filters,#phone-explore)::after{content:'';width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-25%) rotate(45deg);margin-inline-start:.15em}\n:where([data-dwp-map]) :is(#phone-filters,#phone-explore)[aria-expanded=true]::after{transform:translateY(25%) rotate(225deg)}\n:where([data-dwp-map]) :is(#phone-filters,#phone-explore)[data-on]{border:2px solid #1f5a45;background:#e0eee4;font-weight:700}\n:where([data-dwp-map]) :is(#phone-filters,#phone-filters-clear,#phone-explore,#phone-explore-off):focus-visible{outline:3px solid #0b65c2;outline-offset:2px}\n[data-dwp-map] .toolbar #search{flex:1 1 7rem;width:auto;min-width:0}\n[data-dwp-map] .toolbar #phone-filters{flex:none}\n[data-dwp-map] .toolbar:not(.phone-filters-open) :is(.map-filter-control,#power-control,#comparison-control,#phone-filters-clear){display:none}\n[data-dwp-map] .toolbar.phone-filters-open #search{flex-basis:calc(100% - 9.5rem)}\n[data-dwp-map] .toolbar.phone-filters-open .map-filter-control{flex:1 1 28%}\n[data-dwp-map] .toolbar.phone-filters-open .map-filter-control select,[data-dwp-map] .toolbar.phone-filters-open .map-filter-control.at-default select{width:100%}\n[data-dwp-map] .toolbar.phone-filters-open :is(#power-control,#comparison-control):not([hidden]){flex:1 1 38%;display:flex}\n[data-dwp-map] .toolbar.phone-filters-open :is(#power-menu,#comparison-menu){flex:1}\n[data-dwp-map] .toolbar.phone-filters-open :is(#power-menu,#comparison-menu)>summary{width:100%;box-sizing:border-box}\n[data-dwp-map] .toolbar.phone-filters-open #phone-filters-clear:not([hidden]){flex:1 1 100%}\n[data-dwp-map] .toolbar .map-control-tip{display:none}\n[data-dwp-map] .map-surprise-control.ol-control{align-items:flex-start}\n[data-dwp-map] .map-surprise-control.ol-control :is(#phone-explore,#phone-explore-off){width:auto;height:auto;font-size:1rem;pointer-events:auto;box-shadow:0 1px 4px #0003}\n[data-dwp-map] .map-surprise-control.ol-control #phone-explore-off{padding-inline:.7rem}\n[data-dwp-map] .map-surprise-control.ol-control:not(.phone-explore-open)>:is(#map-surprise,#film-pins-switch,#deep-cases){display:none}\n[data-dwp-map] .map-surprise-control.phone-explore-open{z-index:32}\n[data-dwp-map] .map-surprise-control.phone-explore-open>:is(#map-surprise,#film-pins-switch,#deep-cases){position:absolute;left:0;display:inline-flex;align-items:center;width:12.5rem;min-height:46px;margin:0;justify-content:flex-start;font-size:1rem;padding-inline:.8rem;box-shadow:0 3px 10px #0004}\n[data-dwp-map] .map-surprise-control.phone-explore-open>#film-pins-switch{top:50px}\n[data-dwp-map] .map-surprise-control.phone-explore-open>#deep-cases{top:100px}\n[data-dwp-map] .map-surprise-control.phone-explore-open>#map-surprise{top:150px}\n[data-dwp-map] .map-surprise-control.phone-explore-open>:is(#film-pins-switch,#deep-cases) .related-track{margin-inline-start:auto}\n}";root.append(phoneStyle);
  const bar=search.closest('.toolbar'),filtersButton=phoneButton('phone-filters','Filters'),clearButton=phoneButton('phone-filters-clear','Clear filters');
  const exploreButton=phoneButton('phone-explore','Explore'),offButton=phoneButton('phone-explore-off','✕');
  filtersButton.setAttribute('aria-expanded','false');exploreButton.setAttribute('aria-expanded','false');offButton.hidden=clearButton.hidden=true;
  search.after(filtersButton);comparisonMenu.parentElement.after(clearButton);
  surpriseControl.prepend(exploreButton,offButton);
  const phoneWidth=matchMedia('(max-width:700px)'),mapPlace=surpriseControl.parentElement;
  const placeExplore=()=>{if(phoneWidth.matches)search.after(surpriseControl);else mapPlace.append(surpriseControl);openExplore(false);};
  // The row under the map keeps its two real buttons (hidden on phones); the menu's copies press them.
  const yearControls=pick('map-history-controls'),yearOn=()=>!yearControls.hidden;
  const menuCopies=[['phone-by-year','By year','map-history-open',true],['phone-replay','Replay intro','map-intro-replay',false]].map(([id,label,realId,reveal])=>{
   const copy=phoneButton(id,label),real=pick(realId);
   copy.addEventListener('click',()=>{openExplore(false);if(!reveal)exploreButton.focus({preventScroll:true});real.click();if(reveal)yearControls.scrollIntoView({block:'nearest'});syncPhoneMenus();});
   surpriseControl.append(copy);
   const sync=()=>{copy.hidden=real.hidden;syncPhoneMenus();};
   observe(MutationObserver,sync,real,{attributes:true,attributeFilter:['hidden']});copy.hidden=real.hidden;
   return copy;
  });
  pick('map-history-close').addEventListener('click',()=>{if(phoneWidth.matches)exploreButton.focus({preventScroll:true});});
  const editorialMenuOn=()=>!!editorialFilter&&editorialFilter!=='deep'&&editorialFilter!=='film';
  const whenOn=()=>eventTime.value!==defaultWhen&&!searchWidenedWhen&&editorialTimeSet===null;
  const otherOn=()=>editorialMenuOn()||relatedVisible()||comparisonKinds.size>0;
  const openFilters=open=>{bar.classList.toggle('phone-filters-open',open);filtersButton.setAttribute('aria-expanded',String(open));if(!open){powerMenu.open=false;comparisonMenu.open=false;}};
  const openExplore=open=>{surpriseControl.classList.toggle('phone-explore-open',open);exploreButton.setAttribute('aria-expanded',String(open));};
  syncPhoneMenus=()=>{
   const n=[whenOn(),level.value!=='all',!!topic.value,powerEnabled,otherOn()].filter(Boolean).length;
   filtersButton.textContent=n?'Filters · '+n:'Filters';filtersButton.toggleAttribute('data-on',!!n);
   filtersButton.setAttribute('aria-label',n?'Filters, '+n+' on':'Filters');clearButton.hidden=!n;
   const name=[editorialFilter==='film'?'Films':editorialFilter==='deep'?highlightNames.deep:'',yearOn()?'By year':''].filter(Boolean).join(' and ');
   exploreButton.textContent=name?'✓ Explore':'Explore';exploreButton.toggleAttribute('data-on',!!name);
   exploreButton.setAttribute('aria-label',name?'Explore, '+name+' on':'Explore');
   offButton.hidden=true;offButton.setAttribute('aria-label','Turn off '+name);offButton.title='Turn off '+name;
  };
  filtersButton.addEventListener('click',()=>openFilters(filtersButton.getAttribute('aria-expanded')!=='true'));
  exploreButton.addEventListener('click',()=>openExplore(exploreButton.getAttribute('aria-expanded')!=='true'));
  offButton.addEventListener('click',()=>{openExplore(false);setEditorialFilter('');exploreButton.focus({preventScroll:true});});
  clearButton.addEventListener('click',()=>{
   for(const [control,value,on] of [[eventTime,defaultWhen,whenOn()],[level,'all',level.value!=='all'],[topic,'',!!topic.value]])
    if(on){control.value=value;control.dispatchEvent(new Event('change',{bubbles:true}));}
   impactKept=['',''];if(powerEnabled)powerSwitch.click();
   if(relatedVisible()||comparisonKinds.size)comparisonSwitch.click();
   if(editorialMenuOn())setEditorialFilter('');
   syncPhoneMenus();filtersButton.focus({preventScroll:true});
  });
  for(const b of [surpriseButton,filmSwitch,deepSwitch])b.addEventListener('click',()=>{if(surpriseControl.classList.contains('phone-explore-open')){openExplore(false);exploreButton.focus({preventScroll:true});}});
  scopedListen(document,'pointerdown',e=>{if(!surpriseControl.contains(e.target))openExplore(false);});
  scopedListen(root,'keydown',e=>{
   if(e.key!=='Escape'||e.defaultPrevented)return;
   if(surpriseControl.classList.contains('phone-explore-open')){openExplore(false);exploreButton.focus({preventScroll:true});}
   else if(bar.classList.contains('phone-filters-open')&&!powerMenu.open&&!comparisonMenu.open&&bar.contains(e.target)){openFilters(false);filtersButton.focus({preventScroll:true});}
  });
  scopedListen(phoneWidth,'change',placeExplore);placeExplore();
  syncPhoneMenus();
 }
 function setEditorialFilter(next){
  if(next===editorialFilter)return;
  if((next==='landmark'||next==='watch')&&powerEnabled)setPowerFilters();
  if(editorialTimeSet!==null&&eventTime.value===editorialTimeSet)eventTime.value=editorialTimeSaved;
  editorialTimeSaved=editorialTimeSet=null;
  const deepInvolved=next==='deep'||editorialFilter==='deep',filmInvolved=next==='film'||editorialFilter==='film';editorialFilter=next;
  if(next&&!data.some(row=>highlightMatches(row,next)&&timeMatches(row))){
   editorialTimeSaved=eventTime.value;
   editorialTimeSet=next==='watch'?'proposed':'past';
   eventTime.value=editorialTimeSet;
  }
  clearCompactReading();if(programmeFocus)clearProgramme();clearMapChooser();
  topicCountryScope=null;active=null;selectedEvent=null;sidebarFocus=null;viewPlaceKeys=null;countryNav.value='';limit=75;
  main.spoke=null;main.spokeKeys=null;detailPanel.hidden=true;pick('sidebar-location-note')?.remove();
  comparisonMenu.open=false;
  render();draw();refreshBasemap();resetSidebarForFilter();
  (filmInvolved&&next!=='deep'?filmSwitch:deepInvolved?deepSwitch:root.querySelector('#comparison-menu > summary'))?.focus({preventScroll:true});
 }
 for(const box of editorialOptions)scopedListen(box,'change',()=>{if(box.checked)setEditorialFilter(box.value)});
 scopedListen(eventTime,'change',()=>{editorialTimeSaved=editorialTimeSet=null;},{capture:true});
 scopedListen(pick('reset'),'click',()=>{editorialFilter='';editorialTimeSaved=editorialTimeSet=null;},{capture:true});
 if(options.debug)window.dwpProjectionTest={data,visible,timeMatches,scopeVisible,proposedRecord,countryCodesFor,matchesArea,selectSidebarEvent,refreshBasemap,followSidebar,getSelection:()=>({selectionKey,selectionPoint,countryKeys:[...selectionCountryKeys],sidebarFocus,selectedEvent,scrollId:scrollRecord?.id}),map:realMap,view,forward,inverse,extent,base,baseStyle,eventStyle,standingKeys,showEvents,clearMapChooser,eventFeatures,fitSelectedRecord,recordLevel,hoverSource,hoverLayer,getDetailMap:()=>detailMap,getDetailView:()=>detailView,spokeSource,selectDetailEvent,layoutDetailLabels,getDetailOverlays:()=>detailOverlays,getMainSpokes:()=>mainSpokeOverlays,layoutSpokes,markerForRecord,showMainSpokes,mainSpokeSource,areaAt,spokePanShift,featureCountry,matchesPoint,recordPointKeys,pointFeatures};
}catch(e){console.error('Miller map unavailable',e);root.classList.remove('basemap-ready');root.classList.add('basemap-failed')}}else{root.classList.add('basemap-failed')}

if(!realReady){
 const fallbackChoose=choose;
 choose=function(key,id,options){
  if(!id&&findLocalSite(grandDebatParent,key)&&data.filter(row=>visible(row)&&matchesArea(row,key)).length===1){
   fallbackChoose(grandDebatParent.map_key,GRAND_DEBAT,options);
   selectSidebarEvent(grandDebatParent,key,{animatePoint:false});
   return;
  }
  fallbackChoose(key,id,options);
 };
 const restoreFallbackProgramme=()=>{
  const params=new URLSearchParams(location.hash.slice(1));
  if(isOstAssembliesShortcut(params)){showOstAssemblies();return;}
  if(params.get('dwp')==='1'){
   const id=params.get('event'),row=id&&data.find(a=>a.id===id&&(discoverable(a)||comparisonRecord(a)));
   if(row){
    if(comparisonRecord(row))comparisonKinds.add(row.comparison_selection);
    if(!timeMatches(row))eventTime.value=proposedRecord(row)?'proposed':scheduledRecord(row)||currentEventStatus(row)==='Upcoming'?'upcoming':recentStanding(row)?'standing':'past';
    level.value='all';
    choose(row.map_key,row.id,{animateRegion:false});
    selectSidebarEvent(row,findLocalSite(row,params.get('site'))?.key,{animatePoint:false});
    return;
   }
   if(!id&&startProgramme(params.get('programme'),null,{fromShare:true}))return;
  }
  if(programmeFocus)endProgramme({focus:false});
 };
 scopedListen(window,'hashchange',restoreFallbackProgramme);requestAnimationFrame(restoreFallbackProgramme);
}
render();main.view=fit(initialView,main);world.setAttribute('viewBox',`${main.view.x} ${main.view.y} ${main.view.w} ${main.view.h}`);draw();

}
