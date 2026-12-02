(function(root,factory){
'use strict';
var api=factory();
if(typeof module==='object'&&module.exports)module.exports=api;
root.AWAanvraag=Object.assign(root.AWAanvraag||{},api);
}(typeof window!=='undefined'?window:(typeof globalThis!=='undefined'?globalThis:this),function(){
'use strict';
var AREA_TYPES=['krw','rwzi','ander'];
var REASON_IDS=['norm','meetnet','toezicht','vergunning','krw','anders'];
var SOURCE_IDS=['industrie','afvalwater','overstort','landbouw','scheepvaart','historisch','bovenstrooms','geenbeeld'];
var AREA_REQUIRED=false;
var FIELD_ORDER=['waterbody','studyArea','naam','email'];
var EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var MAX_MANUAL=200;
var MIN_MANUAL=3;
var MAX_AREA=200;
var MAX_NOTE=300;
var SUBJECT_PREFIX='Aanvraag Waterlichaam-Bronnenanalyse – ';
var MAILTO_MAX=1800;
var STRINGS={
nl:{
err_waterbody:'Selecteer een waterlichaam of voer zelf een naam in.',
err_name:'Vul uw naam in.',
err_email:'Vul een geldig e-mailadres in, bijvoorbeeld naam@waterschap.nl.',
summary_one:'Controleer 1 veld: {fields}',
summary_many:'Controleer {n} velden: {fields}',
field_waterbody:'KRW-waterlichaam',
field_naam:'naam',
field_email:'zakelijk e-mailadres',
send_failed:'Verzenden is niet gelukt. Uw keuzes zijn bewaard; probeer het opnieuw of mail naar info@aquaware.nl.',
success_title:'Bedankt, uw aanvraag is verstuurd.',
success_text:'We nemen contact met u op om de onderzoeksopzet en mogelijkheden te bespreken.',
success_contact:'Liever eerst bellen of mailen? info@aquaware.nl',
recap_title:'Uw aanvraag',
summary_title:'Uw geselecteerde analyse',
search_more:'Meer resultaten gevonden. Typ verder of kies een land.',
search_none:'Geen waterlichaam gevonden. Voer het zelf in of kies een ander land.',
load_failed:'De lijst met waterlichamen kon niet worden geladen. U kunt het waterlichaam zelf invoeren.',
cleared:'Uw keuze is gewist omdat u een ander land koos.',
name_unknown:'Naam onbekend',
all_countries:'Alle landen',
mail_fallback:'Uw e-mailprogramma wordt geopend met uw aanvraag. Lukt dat niet? Mail naar info@aquaware.nl.',
v_not_specified:'Niet opgegeven'
},
en:{
err_waterbody:'Select a water body or enter a name manually.',
err_name:'Please enter your name.',
err_email:'Please enter a valid email address, e.g. name@organisation.eu.',
summary_one:'Please check 1 field: {fields}',
summary_many:'Please check {n} fields: {fields}',
field_waterbody:'Water Framework Directive (WFD) water body',
field_naam:'name',
field_email:'business email',
send_failed:'Sending failed. Your choices are kept; please try again or email info@aquaware.nl.',
success_title:'Thank you — your request has been sent.',
success_text:'We will contact you to discuss the research design and options.',
success_contact:'Prefer to call or email first? info@aquaware.nl',
recap_title:'Your request',
summary_title:'Your selected analysis',
search_more:'More results found. Keep typing or choose a country.',
search_none:'No water body found. Enter it manually or choose another country.',
load_failed:'The list of water bodies could not be loaded. You can enter the water body manually.',
cleared:'Your selection was cleared because you chose another country.',
name_unknown:'Name unknown',
all_countries:'All countries',
mail_fallback:'Your email program opens with your request. Not working? Email info@aquaware.nl.',
v_not_specified:'Not specified'
}
};
Object.assign(STRINGS.nl,{step_of:'Stap {n} van 4',edit:'wijzig',v_not_filled:'niet ingevuld'});
Object.assign(STRINGS.en,{step_of:'Step {n} of 4',edit:'change',v_not_filled:'not filled in'});
Object.assign(STRINGS.nl,{
type_krw:'KRW-waterlichaam',
type_rwzi:'RWZI of zuiveringsgebied',
type_ander:'Ander onderzoeksgebied',
lbl_area:'Onderzoeksgebied',
lbl_question:'Waterkwaliteitsvraag',
lbl_sources:'Bronnen in beeld',
field_studyArea:'onderzoeksgebied',
field_question:'waterkwaliteitsvraag',
field_sources:'bronnen in beeld',
err_area:'Vul een onderzoeksgebied in.',
q_norm:'Een stof overschrijdt een norm',
q_meetnet:'Een signaal uit het meetnet',
q_toezicht:'Voorbereiding van toezicht',
q_vergunning:'Vergunningactualisatie',
q_krw:'Onderbouwing voor de KRW',
q_anders:'Anders',
src_industrie:'Industriële lozingen (direct of indirect)',
src_afvalwater:'Huishoudelijk en stedelijk afvalwater',
src_overstort:'Riooloverstort en hemelwater',
src_landbouw:'Landbouw',
src_scheepvaart:'Scheepvaart',
src_historisch:'Historische verontreiniging',
src_bovenstrooms:'Bovenstroomse aanvoer',
src_geenbeeld:'Nog geen beeld'
});
Object.assign(STRINGS.en,{
type_krw:'Water Framework Directive (WFD) water body',
type_rwzi:'WWTP or treatment area',
type_ander:'Other study area',
lbl_area:'Study area',
lbl_question:'Water quality question',
lbl_sources:'Sources in view',
field_studyArea:'study area',
field_question:'water quality question',
field_sources:'sources in view',
err_area:'Enter a study area.',
q_norm:'A substance exceeds a standard',
q_meetnet:'A signal from the monitoring network',
q_toezicht:'Preparing regulatory supervision',
q_vergunning:'Permit review and revision',
q_krw:'Substantiation for the WFD',
q_anders:'Other',
src_industrie:'Industrial discharges (direct or indirect)',
src_afvalwater:'Domestic and urban wastewater',
src_overstort:'Combined sewer overflows and stormwater',
src_landbouw:'Agriculture',
src_scheepvaart:'Shipping',
src_historisch:'Historical contamination',
src_bovenstrooms:'Upstream inflow',
src_geenbeeld:'No clear picture yet'
});
var MAIL_LBL={
type:'Soort onderzoeksgebied',area:'Onderzoeksgebied',country:'Land',code:'Waterlichaamcode',manager:'Waterbeheerder',
method:'Invoerwijze',question:'Waterkwaliteitsvraag',note:'Toelichting op de vraag',sources:'Bronnen in beeld',
name:'Naam',org:'Organisatie',email:'E-mail',lang:'Taal',page:'Pagina'
};
function t(lang,key,vars){
var table=STRINGS[lang]||STRINGS.nl;
var s=Object.prototype.hasOwnProperty.call(table,key)?table[key]:key;
if(vars){
s=s.replace(/\{(\w+)\}/g,function(m,k){return Object.prototype.hasOwnProperty.call(vars,k)?String(vars[k]):m;});
}
return s;
}
function initialState(){
var sources={};
SOURCE_IDS.forEach(function(k){sources[k]=false;});
return{
areaType:'krw',
country:null,mode:'search',record:null,manualText:'',searchText:'',
rwzi:'',otherArea:'',
reason:'',reasonText:'',
sources:sources,
contact:{naam:'',organisatie:'',email:'',toelichting:''},
attempted:false
};
}
function copy(state,changes){return Object.assign({},state,changes);}
function clean(v){
var x=v==null?'':String(v);
return x.replace(/[\ud800-\udbff][\udc00-\udfff]|([\ud800-\udfff])/g,function(m,lone){return lone?'':m;});
}
function cut(v,n){
var chars=Array.from(clean(v));
return chars.length>n?chars.slice(0,n).join(''):chars.join('');
}
function trim(v){return clean(v).trim();}
function lower(s){return s.charAt(0).toLowerCase()+s.slice(1);}
function setCountry(state,code){
var country=code||null;
var next=copy(state,{country:country});
var notice=null;
var rec=state.record;
if(rec&&country&&country!==rec.cc){
next.record=null;
if(state.mode==='search')notice='cleared';
}
return{state:next,notice:notice};
}
function setMode(state,mode){return copy(state,{mode:mode==='manual'?'manual':'search'});}
function normaliseRecord(r){
if(!r)return null;
var cc=clean(r.cc),code=clean(r.code);
if(!cc||!code)return undefined;
return{key:clean(r.key)||cc+':'+code,cc:cc,code:code,name:clean(r.name),manager:clean(r.manager)};
}
function selectRecord(state,record){
var rec=normaliseRecord(record);
if(rec===undefined)return state;
return copy(state,{record:rec});
}
function clearRecord(state){return copy(state,{record:null});}
function setManualText(state,text){return copy(state,{manualText:cut(text,MAX_MANUAL)});}
function setAreaType(state,type){return AREA_TYPES.indexOf(type)<0||type===state.areaType?state:copy(state,{areaType:type});}
function setRwzi(state,text){return copy(state,{rwzi:cut(text,MAX_AREA)});}
function setOtherArea(state,text){return copy(state,{otherArea:cut(text,MAX_AREA)});}
function setReason(state,id){return REASON_IDS.indexOf(id)<0&&id!==''?state:copy(state,{reason:id});}
function setReasonText(state,text){return copy(state,{reasonText:cut(text,MAX_NOTE)});}
var CONTACT_MAX={naam:120,organisatie:120,email:254,toelichting:2000};
function setContact(state,field,value){
var c=Object.assign({},state.contact);
c[field]=cut(value,CONTACT_MAX[field]||2000);
return copy(state,{contact:c});
}
function toggleSource(state,id,checked){
if(SOURCE_IDS.indexOf(id)<0)return state;
var src=Object.assign({},state.sources);
if(id==='geenbeeld'){
if(!checked&&!src.geenbeeld)return state;
SOURCE_IDS.forEach(function(k){src[k]=false;});
src.geenbeeld=!!checked;
return copy(state,{sources:src});
}
if(src.geenbeeld)return state;
src[id]=!!checked;
return copy(state,{sources:src});
}
function krwState(state){
if(state.mode==='manual'){
var n=trim(state.manualText).length;
return n>=MIN_MANUAL?'manual':n?'partial':'empty';
}
if(state.record)return'record';
return trim(state.searchText)?'partial':'empty';
}
function hasArea(state){
if(state.areaType==='rwzi')return!!trim(state.rwzi);
if(state.areaType==='ander')return!!trim(state.otherArea);
var k=krwState(state);
return k==='record'||k==='manual';
}
function validate(state){
var e={};
if(state.areaType==='krw'&&krwState(state)==='partial')e.waterbody='err_waterbody';
else if(AREA_REQUIRED&&!hasArea(state))e.studyArea='err_area';
if(!trim(state.contact.naam))e.naam='err_name';
if(!EMAIL_RE.test(trim(state.contact.email)))e.email='err_email';
return e;
}
function errorSummary(errors,lang){
var fields=FIELD_ORDER.filter(function(f){return Object.prototype.hasOwnProperty.call(errors,f);});
if(!fields.length)return'';
var names=fields.map(function(f){return t(lang,'field_'+f);}).join(', ');
return fields.length===1
?t(lang,'summary_one',{fields:names})
:t(lang,'summary_many',{n:fields.length,fields:names});
}
function countryName(countries,code,field){
var list=countries||[];
for(var i=0;i<list.length;i++){
if(list[i].code===code)return clean((field&&list[i][field])||list[i].name||code);
}
return clean(code);
}
function activeRecord(state){return state.areaType==='krw'&&state.mode==='search'&&state.record?state.record:null;}
function typedWaterbody(state){return state.areaType==='krw'&&state.mode==='manual'?trim(state.manualText):'';}
function areaValue(state,lang,countries,field){
if(state.areaType==='rwzi')return trim(state.rwzi);
if(state.areaType==='ander')return trim(state.otherArea);
var rec=activeRecord(state);
if(rec)return[clean(rec.name)||t(lang,'name_unknown'),clean(rec.code),countryName(countries,rec.cc,field)].filter(Boolean).join(' · ');
var typed=typedWaterbody(state);
if(typed)return state.country?typed+' · '+countryName(countries,state.country,field):typed;
return'';
}
function questionText(state,lang){
return[state.reason?t(lang,'q_'+state.reason):'',trim(state.reasonText)].filter(Boolean).join(' · ');
}
function sourcesText(state,lang){
return SOURCE_IDS.filter(function(k){return state.sources[k];}).map(function(k){return lower(t(lang,'src_'+k));}).join(', ');
}
function shortSummary(state,lang,countries){
var area=areaValue(state,lang,countries);
var none=t(lang,'v_not_filled');
return[
{id:'studyArea',step:1,label:area?t(lang,'type_'+state.areaType):t(lang,'lbl_area'),value:area||none},
{id:'question',step:2,label:t(lang,'lbl_question'),value:questionText(state,lang)||none},
{id:'sources',step:3,label:t(lang,'lbl_sources'),value:sourcesText(state,lang)||none}
];
}
function summaryLines(state,lang,countries){
return shortSummary(state,lang,countries).map(function(l){return{id:l.id,label:l.label,value:l.value};});
}
function emailParams(state,lang,meta,countries){
var m=meta||{};
var none=t('nl','v_not_filled');
var area=areaValue(state,'nl',countries,'nl');
var rec=activeRecord(state);
var typed=typedWaterbody(state);
var wb={country_code:'',country_name:'',waterbody_name:'',waterbody_code:'',water_manager:'',entry_method:''};
if(rec){
wb={country_code:clean(rec.cc),country_name:countryName(countries,rec.cc,'nl'),waterbody_name:clean(rec.name)||t('nl','name_unknown'),
waterbody_code:clean(rec.code),water_manager:clean(rec.manager),entry_method:'database'};
}else if(typed){
wb={country_code:clean(state.country),country_name:state.country?countryName(countries,state.country,'nl'):t('nl','v_not_specified'),
waterbody_name:typed,waterbody_code:'',water_manager:'',entry_method:'handmatig'};
}
var org=trim(state.contact.organisatie);
var subjName=rec?(clean(rec.name)||clean(rec.code)):(typed||(state.areaType==='krw'?'':area)||org||trim(state.contact.naam));
var chars=Array.from(subjName);
if(chars.length>120)subjName=chars.slice(0,120).join('')+'…';
return{
study_area_type:area?t('nl','type_'+state.areaType):'',
study_area:area||none,
country_code:wb.country_code,
country_name:wb.country_name,
waterbody_name:wb.waterbody_name,
waterbody_code:wb.waterbody_code,
water_manager:wb.water_manager,
entry_method:wb.entry_method,
question:state.reason?t('nl','q_'+state.reason):none,
question_note:trim(state.reasonText),
sources:sourcesText(state,'nl')||none,
name:trim(state.contact.naam),
organisation:org||none,
email:trim(state.contact.email),
message:trim(state.contact.toelichting),
language:lang==='en'?'EN':'NL',
cta_source:clean(m.cta_source),
page:clean(m.page),
dataset_version:clean(m.dataset_version),
subject:SUBJECT_PREFIX+subjName
};
}
function shorten(v,n){
var chars=Array.from(v);
return chars.length<=n?v:chars.slice(0,n-1).join('')+'…';
}
function mailtoUrl(params,lang){
var f={
type:clean(params.study_area_type),area:clean(params.study_area),country:clean(params.country_name),code:clean(params.waterbody_code),
manager:clean(params.water_manager),method:clean(params.entry_method),question:clean(params.question),note:clean(params.question_note),
sources:clean(params.sources),name:clean(params.name),org:clean(params.organisation),email:clean(params.email),
lang:clean(params.language),page:clean(params.page)
};
var subject=clean(params.subject);
var message=clean(params.message);
var MIN_FIELD=60;
function head(){
var L=MAIL_LBL,lines=[];
if(f.type)lines.push(L.type+': '+f.type);
lines.push(L.area+': '+f.area);
if(f.method){
lines.push(L.country+': '+f.country);
if(f.code)lines.push(L.code+': '+f.code);
if(f.manager)lines.push(L.manager+': '+f.manager);
lines.push(L.method+': '+f.method);
}
lines.push(L.question+': '+f.question);
if(f.note)lines.push(L.note+': '+f.note);
lines.push(L.sources+': '+f.sources,L.name+': '+f.name,L.org+': '+f.org,L.email+': '+f.email,
L.lang+': '+f.lang,L.page+': '+f.page);
return lines.join('\n');
}
var prefix='mailto:info@aquaware.nl?subject='+encodeURIComponent(subject)+'&body=';
function build(msg){return prefix+encodeURIComponent(msg?head()+'\n\n'+msg:head());}
var url=build(message);
if(url.length<=MAILTO_MAX)return url;
var tail=message?' […]':'';
function fitField(get,set){
if(build(tail).length<=MAILTO_MAX)return;
var orig=get(),n=Array.from(orig).length;
if(n<=MIN_FIELD)return;
var lo=MIN_FIELD,hi=n-1;
while(lo<hi){
var mid=(lo+hi+1)>>1;
set(shorten(orig,mid));
if(build(tail).length<=MAILTO_MAX)lo=mid;else hi=mid-1;
}
set(shorten(orig,lo));
}
fitField(function(){return f.org;},function(v){f.org=v;});
fitField(function(){return f.name;},function(v){f.name=v;});
fitField(function(){return f.area;},function(v){f.area=v;});
fitField(function(){return f.note;},function(v){f.note=v;});
if(!message)return build('');
var chars=Array.from(message);
var lo=0,hi=chars.length;
while(lo<hi){
var mid=(lo+hi+1)>>1;
if(build(chars.slice(0,mid).join('')+' […]').length<=MAILTO_MAX)lo=mid;else hi=mid-1;
}
return build(chars.slice(0,lo).join('')+' […]');
}
Object.assign(STRINGS.nl,{
sending:'Bezig met verzenden…',
results_one:'1 suggestie',
results_many:'{n} suggesties',
selected:'Gekozen: {name}, {meta}'
});
Object.assign(STRINGS.en,{
sending:'Sending…',
results_one:'1 suggestion',
results_many:'{n} suggestions',
selected:'Selected: {name}, {meta}'
});
var EMAILJS_URL='https://api.emailjs.com/api/v1.0/email/send';
var CONTACT_MAIL='info@aquaware.nl';
var DEBOUNCE=150;
var AUTO_ADVANCE=250;
var STEP1_AUTO_ADVANCE=false;
var FADE_IN=200;
var FADE_OUT=120;
var EASE='cubic-bezier(.2, .7, .2, 1)';
function globalApi(){return typeof window!=='undefined'&&window.AWAanvraag?window.AWAanvraag:null;}
function openMail(url){window.location.href=url;}
function fold(s){
var out='',map=[],pos=0;
Array.from(s).forEach(function(ch){
var f=ch.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,' ');
for(var k=0;k<f.length;k++){out+=f.charAt(k);map.push([pos,pos+ch.length]);}
pos+=ch.length;
});
return{s:out,map:map};
}
function matchRanges(name,query){
var f=fold(name);
var words=fold(query).s.split(' ').filter(Boolean);
var ranges=[];
words.forEach(function(w){
var at=-1,i=f.s.indexOf(w);
while(i>=0){
if(i===0||f.s.charAt(i-1)===' '){at=i;break;}
if(at<0)at=i;
i=f.s.indexOf(w,i+1);
}
if(at>=0)ranges.push([f.map[at][0],f.map[at+w.length-1][1]]);
});
ranges.sort(function(a,b){return a[0]-b[0];});
var merged=[];
ranges.forEach(function(r){
var last=merged[merged.length-1];
if(last&&(r[0]<=last[1]||!/[\p{L}\p{N}]/u.test(name.slice(last[1],r[0]))))last[1]=Math.max(last[1],r[1]);
else merged.push([r[0],r[1]]);
});
return merged;
}
function fillMarked(doc,el,text,ranges){
var at=0;
ranges.forEach(function(r){
if(r[0]>at)el.appendChild(doc.createTextNode(text.slice(at,r[0])));
var b=doc.createElement('strong');
b.textContent=text.slice(r[0],r[1]);
el.appendChild(b);
at=r[1];
});
if(at<text.length)el.appendChild(doc.createTextNode(text.slice(at)));
}
function codeRange(code,query){
var qc=String(query).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
var cc=String(code).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
if(qc.length<2||cc.indexOf(qc)!==0)return[];
var seen=0,end=0,chars=Array.from(code);
for(var i=0;i<chars.length&&seen<qc.length;i++){
end+=chars[i].length;
if(/[\p{L}\p{N}]/u.test(chars[i]))seen+=1;
}
return[[0,end]];
}
function mount(form,opts){
if(!form)return null;
if(form.aanvraag)return form.aanvraag;
opts=opts||{};
var doc=form.ownerDocument,win=doc.defaultView;
var lang=opts.lang==='en'?'en':'nl';
var search=opts.search||null;
var T=function(k,v){return t(lang,k,v);};
var $=function(s){return form.querySelector(s);};
var mk=function(tag,cls,text){
var n=doc.createElement(tag);
if(cls)n.className=cls;
if(text!=null)n.textContent=text;
return n;
};
var el={
card1:$('#aanvraag-stap-1'),country:$('#aanvraag-land'),input:$('#waterbody-search'),
selected:$('[data-req-selected]'),selName:$('.ba-req__selname'),selMeta:$('.ba-req__selmeta'),clear:$('[data-req-clear]'),
list:$('[data-req-list]'),options:$('[data-req-list] [role=listbox]'),more:$('[data-req-more]'),none:$('[data-req-none]'),
help:$('[data-req-help]'),load:$('[data-req-load]'),live:$('[data-req-live]'),
searchPanel:$('[data-req-searchpanel]'),manualPanel:$('[data-req-manualpanel]'),manualBtn:$('[data-req-manual]'),back:$('[data-req-back]'),
manual:$('#aanvraag-handmatig'),
errors:$('[data-req-errors]'),errorsText:$('[data-req-errors] p'),summary:$('[data-req-summary]'),
submit:$('[data-req-submit]'),fail:$('[data-req-fail]'),mail:$('[data-req-mail]'),
trap:$('input[name=website]'),done:form.parentNode.querySelector('[data-req-done]'),
naam:$('#aanvraag-naam'),organisatie:$('#aanvraag-organisatie'),email:$('#aanvraag-email'),toelichting:$('#aanvraag-toelichting'),
bar:$('[data-req-bar]'),count:$('[data-req-count]'),fill:$('[data-req-fill]'),stage:$('[data-req-stage]'),
prev:$('[data-req-prev]'),next:$('[data-req-next]'),dots:$('[data-req-dots]'),
foot:$('.ba-req__foot'),summaryBox:$('[data-req-summarybox]'),manualNote:$('[data-req-manualnote]'),
rwzi:$('#aanvraag-rwzi'),otherArea:$('#aanvraag-gebied'),reasonText:$('#aanvraag-aanleiding-tekst'),
optional:$('[data-req-optional]')
};
var stepEls=[1,2,3,4].map(function(n){return $('#aanvraag-stap-'+n);});
var typeBoxes=[].slice.call(form.querySelectorAll('input[name=gebiedstype]'));
var areaPanels=[].slice.call(form.querySelectorAll('[data-req-area]'));
var reasonBoxes=[].slice.call(form.querySelectorAll('input[name=aanleiding]'));
var sourceBoxes=[].slice.call(form.querySelectorAll('input[name=bronnen]'));
var submitLabel=el.submit.textContent;
var state=initialState();
var countries=[];
var countriesReq=null;
var loadFailed=false;
var notice=null;
var sending=false;
var ctaSource='direct';
var lastLive='';
var list={items:[],active:-1,token:0,timer:0,text:'',pressing:false};
var step=1;
var motion=null;
var autoTimer=0;
[].forEach.call(form.querySelectorAll('[data-t]'),function(n){n.textContent=T(n.getAttribute('data-t'));});
if(el.country.options[0])el.country.options[0].textContent=T('all_countries');
function announce(text){
lastLive=text===lastLive?text+' ':text;
el.live.textContent=lastLive;
}
function setLoadFailed(on){
loadFailed=!!on;
el.load.textContent=on?T('load_failed'):'';
}
function loadCountries(){
if(!search){setLoadFailed(true);return Promise.resolve([]);}
if(countries.length)return Promise.resolve(countries);
if(!countriesReq){
countriesReq=search.countries().then(function(items){
countries=items;
var frag=doc.createDocumentFragment();
items.forEach(function(c){var o=mk('option',null,c.name);o.value=c.code;frag.appendChild(o);});
el.country.appendChild(frag);
setLoadFailed(false);
renderSearch();renderSummary();
if(!el.list.hidden)runQuery(true);
return countries;
},function(){
countriesReq=null;
setLoadFailed(true);
return[];
});
}
return countriesReq;
}
function countryLabel(cc){return countryName(countries,cc);}
function metaLine(r){
return clean(r.code)+' · '+countryLabel(r.cc)+(clean(r.manager)?' · '+clean(r.manager):'');
}
function displayName(r){return clean(r.name)||T('name_unknown');}
function setActive(i){
var opts=el.options.children;
if(list.active>=0&&opts[list.active]){opts[list.active].setAttribute('aria-selected','false');opts[list.active].classList.remove('is-active');}
list.active=i;
if(i>=0&&opts[i]){
opts[i].setAttribute('aria-selected','true');
opts[i].classList.add('is-active');
el.input.setAttribute('aria-activedescendant',opts[i].id);
var o=opts[i].getBoundingClientRect(),v=win.innerHeight;
if(o.bottom>v||o.top<0)opts[i].scrollIntoView({block:'nearest'});
}else{
el.input.removeAttribute('aria-activedescendant');
}
}
function closeList(){
win.clearTimeout(list.timer);
list.token+=1;
el.list.hidden=true;
el.input.setAttribute('aria-expanded','false');
setActive(-1);
}
function showResults(out,text){
list.items=out.results;
list.text=text;
list.active=-1;
el.options.textContent='';
el.input.removeAttribute('aria-activedescendant');
out.results.forEach(function(r,i){
var li=mk('li','ba-req__option');
li.id='aanvraag-optie-'+i;
li.setAttribute('role','option');
li.setAttribute('aria-selected','false');
li.setAttribute('data-key',r.key);
var name=mk('span','ba-req__optname');
if(clean(r.name))fillMarked(doc,name,clean(r.name),matchRanges(clean(r.name),text));
else{name.textContent=T('name_unknown');name.classList.add('is-unknown');}
var meta=mk('span','ba-req__optmeta');
var code=clean(r.code);
fillMarked(doc,meta,code,codeRange(code,text));
meta.appendChild(doc.createTextNode(metaLine(r).slice(code.length)));
li.appendChild(name);
li.appendChild(meta);
el.options.appendChild(li);
});
var none=!out.results.length;
el.options.hidden=none;
el.more.hidden=!out.more;
el.more.textContent=out.more?T('search_more'):'';
el.none.hidden=!none;
el.none.textContent=none?T('search_none'):'';
el.list.hidden=false;
el.input.setAttribute('aria-expanded',none?'false':'true');
announce(none?T('search_none'):out.results.length===1?T('results_one'):T('results_many',{n:out.results.length}));
if(none)openManual(el.input.value.trim());
}
function runQuery(now){
win.clearTimeout(list.timer);
var text=state.searchText.trim();
if(state.mode!=='search'||state.record||text.length<2){closeList();return;}
var go=function(){
var token=++list.token;
if(!search){setLoadFailed(true);return;}
search.query(text,state.country).then(function(out){
if(token!==list.token||out.stale)return;
if(out.error){setLoadFailed(true);el.list.hidden=true;el.input.setAttribute('aria-expanded','false');return;}
if(loadFailed)setLoadFailed(false);
if(!countries.length)loadCountries();
showResults(out,text);
});
};
if(now)go();else list.timer=win.setTimeout(go,DEBOUNCE);
}
function choose(i){
var rec=list.items[i];
if(!rec)return;
var next=selectRecord(state,rec);
if(next===state)return;
state=next;
notice=null;
closeList();
renderSearch();renderSummary();refreshError('waterbody');
announce(T('selected',{name:displayName(state.record),meta:metaLine(state.record)}));
el.selected.focus();
win.clearTimeout(autoTimer);
if(STEP1_AUTO_ADVANCE)autoTimer=win.setTimeout(function(){if(step===1&&state.mode==='search'&&state.record)advance();},AUTO_ADVANCE);
}
el.input.addEventListener('input',function(){
win.clearTimeout(autoTimer);
state=copy(state,{searchText:el.input.value});
if(notice){notice=null;renderSearch();}
refreshError('studyArea');
runQuery(false);
});
el.input.addEventListener('keydown',function(e){
if(e.isComposing)return;
var k=e.key,open=!el.list.hidden&&list.items.length>0;
if(k==='ArrowDown'||k==='ArrowUp'){
e.preventDefault();
if(!open){if(state.searchText.trim().length>=2)runQuery(true);return;}
var n=list.items.length;
setActive(k==='ArrowDown'?(list.active+1)%n:(list.active<=0?n-1:list.active-1));
}else if(k==='Enter'){
e.preventDefault();
if(open&&list.active>=0)choose(list.active);
else if(!open)advance();
}else if(k==='Escape'){
if(!el.list.hidden){e.preventDefault();closeList();}
}else if(k==='Tab'){
closeList();
}
});
el.input.addEventListener('blur',function(){if(state.attempted)showError('waterbody');});
el.list.addEventListener('mousedown',function(e){e.preventDefault();});
el.list.addEventListener('pointerdown',function(){list.pressing=true;});
['pointerup','pointercancel'].forEach(function(type){
el.list.addEventListener(type,function(){win.setTimeout(function(){list.pressing=false;},400);});
});
el.options.addEventListener('click',function(e){
var li=e.target.closest?e.target.closest('[role=option]'):null;
if(li)choose([].indexOf.call(el.options.children,li));
});
el.card1.addEventListener('focusout',function(e){
var to=e.relatedTarget;
if(list.pressing||(to&&el.card1.contains(to)))return;
closeList();
});
el.clear.addEventListener('click',function(){
win.clearTimeout(autoTimer);
state=clearRecord(state);
renderSearch();renderSummary();refreshError('waterbody');
el.input.focus();
el.input.select();
});
var autoSize=!(win.CSS&&win.CSS.supports&&win.CSS.supports('field-sizing','content'));
function sizeManual(){
if(!autoSize)return;
el.manual.style.height='auto';
el.manual.style.height=el.manual.scrollHeight+2+'px';
}
function openManual(fromSearch){
closeList();
win.clearTimeout(autoTimer);
notice=null;
state=setMode(state,'manual');
if(fromSearch&&!trim(state.manualText))state=setManualText(state,fromSearch);
el.manual.value=state.manualText;
el.manualNote.textContent=fromSearch?T('search_none'):'';
renderSearch();renderSummary();refreshError('waterbody');
sizeManual();
el.manual.focus();
var end=el.manual.value.length;
try{el.manual.setSelectionRange(end,end);}catch(x){}
}
el.manualBtn.addEventListener('click',function(){openManual('');});
el.back.addEventListener('click',function(){
el.manualNote.textContent='';
state=setMode(state,'search');
renderSearch();renderSummary();refreshError('waterbody');
(state.record?el.selected:el.input).focus();
});
el.manual.addEventListener('keydown',function(e){if(e.key==='Enter')e.preventDefault();});
el.manual.addEventListener('input',function(){
var v=el.manual.value.replace(/[\r\n]+/g,' ');
state=setManualText(state,v);
if(el.manual.value!==state.manualText)el.manual.value=state.manualText;
sizeManual();
renderSummary();refreshError('waterbody');
});
el.manual.addEventListener('blur',function(){if(state.attempted)showError('waterbody');});
function renderTypes(){
typeBoxes.forEach(function(b){
b.checked=b.value===state.areaType;
b.closest('label').classList.toggle('is-on',b.checked);
});
areaPanels.forEach(function(p){p.hidden=p.getAttribute('data-req-area')!==state.areaType;});
}
typeBoxes.forEach(function(b){
b.addEventListener('change',function(){
if(!b.checked)return;
win.clearTimeout(autoTimer);
closeList();
state=setAreaType(state,b.value);
renderTypes();renderSummary();
refreshError('waterbody');refreshError('studyArea');
});
});
[['rwzi',setRwzi],['otherArea',setOtherArea]].forEach(function(pair){
var field=el[pair[0]];
field.addEventListener('input',function(){
state=pair[1](state,field.value);
if(field.value!==state[pair[0]])field.value=state[pair[0]];
renderSummary();refreshError('studyArea');
});
});
el.country.addEventListener('change',function(){
win.clearTimeout(autoTimer);
var res=setCountry(state,el.country.value||null);
state=res.state;
if(res.notice)notice=res.notice;
renderSearch();renderSummary();refreshError('waterbody');
if(state.mode==='search'&&!state.record&&!el.list.hidden)runQuery(true);
});
function renderChecks(){
reasonBoxes.forEach(function(b){
b.checked=b.value===state.reason;
b.closest('label').classList.toggle('is-on',b.checked);
});
sourceBoxes.forEach(function(b){
b.checked=!!state.sources[b.value];
var off=!!state.sources.geenbeeld&&b.value!=='geenbeeld';
b.disabled=off;
var label=b.closest('label');
label.classList.toggle('is-on',b.checked);
label.classList.toggle('is-disabled',off);
});
}
reasonBoxes.forEach(function(b){
b.addEventListener('change',function(){
if(!b.checked)return;
state=setReason(state,b.value);
renderChecks();renderSummary();
});
});
el.reasonText.addEventListener('input',function(){
state=setReasonText(state,el.reasonText.value);
if(el.reasonText.value!==state.reasonText)el.reasonText.value=state.reasonText;
renderSummary();
});
sourceBoxes.forEach(function(b){
b.addEventListener('change',function(){
state=toggleSource(state,b.value,b.checked);
renderChecks();renderSummary();
});
});
['naam','organisatie','email','toelichting'].forEach(function(f){
el[f].addEventListener('input',function(){
state=setContact(state,f,el[f].value);
refreshError(f);
});
if(f==='naam'||f==='email')el[f].addEventListener('blur',function(){showError(f);});
});
function errorPairs(field){
var id=function(s){return doc.getElementById(s);};
switch(field){
case'waterbody':return[[el.input,id('aanvraag-zoek-fout')],[el.manual,id('aanvraag-handmatig-fout')]];
case'studyArea':return[[null,id('aanvraag-onderzoeksgebied-fout')]];
default:return[[el[field],id('aanvraag-'+field+'-fout')]];
}
}
function setError(field,key){
errorPairs(field).forEach(function(p){
if(!p[1])return;
p[1].textContent=key?T(key):'';
p[1].hidden=!key;
if(p[0]){if(key)p[0].setAttribute('aria-invalid','true');else p[0].removeAttribute('aria-invalid');}
});
if(field==='waterbody'||field==='studyArea')markGeo();
}
function markGeo(){
var wb=isShown('waterbody'),area=isShown('studyArea'),type=state.areaType;
[[el.input,wb||(area&&type==='krw')],[el.manual,wb||(area&&type==='krw')],[el.rwzi,area&&type==='rwzi'],
[el.otherArea,area&&type==='ander']].forEach(function(p){
if(p[1])p[0].setAttribute('aria-invalid','true');else p[0].removeAttribute('aria-invalid');
});
}
function errorKey(field){return validate(state)[field]||null;}
function isShown(field){return errorPairs(field).some(function(p){return p[1]&&!p[1].hidden;});}
function showError(field){setError(field,errorKey(field));refreshSummary();}
function refreshError(field){
if(isShown(field))setError(field,errorKey(field));
if(field==='waterbody'&&isShown('studyArea'))setError('studyArea',errorKey('studyArea'));
refreshSummary();
}
function fieldTarget(field){
switch(field){
case'waterbody':return state.mode==='manual'?el.manual:(state.record?el.selected:el.input);
case'studyArea':return areaField();
default:return el[field];
}
}
function renderErrorSummary(errs,focus){
var fields=FIELD_ORDER.filter(function(f){return Object.prototype.hasOwnProperty.call(errs,f);});
if(!fields.length){el.errors.hidden=true;el.errorsText.textContent='';return;}
var parts=T(fields.length===1?'summary_one':'summary_many',{n:fields.length}).split('{fields}');
el.errorsText.textContent='';
el.errorsText.appendChild(mk('strong',null,parts[0].replace(/\s+$/,'')));
el.errorsText.appendChild(doc.createTextNode(' '));
fields.forEach(function(f,i){
if(i)el.errorsText.appendChild(doc.createTextNode(', '));
var a=mk('a',null,T('field_'+f));
var target=fieldTarget(f);
a.href='#'+target.id;
a.setAttribute('data-field',f);
el.errorsText.appendChild(a);
});
if(parts[1])el.errorsText.appendChild(doc.createTextNode(parts[1]));
el.errors.hidden=false;
if(focus)el.errors.focus();
}
function refreshSummary(){if(state.attempted&&!el.errors.hidden)renderErrorSummary(validate(state),false);}
el.errors.addEventListener('click',function(e){
var a=e.target.closest?e.target.closest('a[data-field]'):null;
if(!a)return;
e.preventDefault();
var target=fieldTarget(a.getAttribute('data-field'));
target.focus({preventScroll:true});
target.scrollIntoView({block:'center',behavior:reducedMotion()?'auto':'smooth'});
});
function renderSearch(){
var manual=state.mode==='manual';
el.searchPanel.hidden=manual;
el.manualPanel.hidden=!manual;
var rec=state.record;
el.input.hidden=!!rec;
el.selected.hidden=!rec;
if(rec){
el.selName.textContent=displayName(rec);
el.selMeta.textContent=metaLine(rec);
}
el.help.textContent=notice==='cleared'?T('cleared'):'';
if(!manual)el.manualNote.textContent='';
}
function fillLines(dl,lines){
dl.textContent='';
lines.forEach(function(l){
var row=mk('div','ba-req__line');
row.setAttribute('data-line',l.id);
row.appendChild(mk('dt',null,l.label+':'));
row.appendChild(doc.createTextNode(' '));
row.appendChild(mk('dd',null,l.value));
dl.appendChild(row);
});
}
function renderSummary(){
var dl=el.summary;
if(!dl)return;
dl.textContent='';
shortSummary(state,lang,countries).forEach(function(l){
var row=mk('div','ba-req__line');
row.setAttribute('data-line',l.id);
row.appendChild(mk('dt',null,l.label));
var dd=mk('dd');
dd.appendChild(mk('span','ba-req__val',l.value));
dd.appendChild(doc.createTextNode(' '));
var b=mk('button','ba-req__edit',T('edit'));
b.type='button';
b.setAttribute('data-req-edit',String(l.step));
b.appendChild(mk('span','sr-only',' '+T('field_'+l.id)));
dd.appendChild(b);
row.appendChild(dd);
dl.appendChild(row);
});
}
if(el.summary)el.summary.addEventListener('click',function(e){
var b=e.target.closest?e.target.closest('[data-req-edit]'):null;
if(b)go(parseInt(b.getAttribute('data-req-edit'),10));
});
function reducedMotion(){return!!(win.matchMedia&&win.matchMedia('(prefers-reduced-motion: reduce)').matches);}
function keys(){
var g=function(n){return(form.getAttribute('data-emailjs-'+n)||'').trim();};
return{service:g('service'),template:g('template'),key:g('key')};
}
function setBusy(on){
el.submit.disabled=on;
el.submit.classList.toggle('is-loading',on);
if(on){el.submit.setAttribute('aria-busy','true');el.submit.textContent=T('sending');}
else{el.submit.removeAttribute('aria-busy');el.submit.textContent=submitLabel;}
}
function datasetVersion(){
if(!search||loadFailed||!countries.length)return Promise.resolve('');
return search.version().then(String,function(){return'';});
}
function showSuccess(lines){
var d=el.done;
d.textContent='';
var msg=mk('div','ba-req__done-msg');
msg.setAttribute('role','status');
msg.setAttribute('tabindex','-1');
msg.setAttribute('data-req-done-msg','');
var title=mk('p','ba-req__done-title');
var mark=mk('span','ba-req__done-mark','✓');
mark.setAttribute('aria-hidden','true');
title.appendChild(mark);
title.appendChild(doc.createTextNode(' '+T('success_title')));
msg.appendChild(title);
msg.appendChild(doc.createTextNode(' '));
msg.appendChild(mk('p','ba-req__done-text',T('success_text')));
var recap=mk('div','ba-req__summary ba-req__recap');
recap.appendChild(mk('h4','ba-req__sumtitle',T('recap_title')));
var dl=mk('dl','ba-req__lines');
fillLines(dl,lines);
recap.appendChild(dl);
var contact=mk('p','ba-req__done-contact');
var parts=T('success_contact').split(CONTACT_MAIL);
contact.appendChild(doc.createTextNode(parts[0]));
var a=mk('a',null,CONTACT_MAIL);
a.href='mailto:'+CONTACT_MAIL;
contact.appendChild(a);
if(parts[1])contact.appendChild(doc.createTextNode(parts[1]));
d.appendChild(msg);d.appendChild(recap);d.appendChild(contact);
form.hidden=true;
d.hidden=false;
msg.focus({preventScroll:true});
var top=d.getBoundingClientRect().top;
if(top<0||top>win.innerHeight*0.6)d.scrollIntoView({block:'start',behavior:reducedMotion()?'auto':'smooth'});
}
function send(){
var k=keys();
var meta={page:String(win.location.href).split('#')[0],cta_source:ctaSource,dataset_version:''};
if(!k.service||!k.template||!k.key){
var params=emailParams(state,lang,meta,countries);
el.mail.textContent=T('mail_fallback');
var api=globalApi();
((api&&api.openMail)||openMail)(mailtoUrl(params,lang));
return;
}
sending=true;
setBusy(true);
var lines=summaryLines(state,lang,countries);
datasetVersion().then(function(v){
meta.dataset_version=v;
var body={service_id:k.service,template_id:k.template,user_id:k.key,template_params:emailParams(state,lang,meta,countries)};
return win.fetch(EMAILJS_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
}).then(function(res){
if(!res||res.status!==200)throw new Error('EmailJS answered '+(res&&res.status));
showSuccess(lines);
}).catch(function(){
sending=false;
setBusy(false);
el.fail.textContent=T('send_failed');
el.fail.hidden=false;
});
}
form.addEventListener('submit',function(e){
e.preventDefault();
if(sending)return;
if(step!==4){advance();return;}
el.fail.hidden=true;
el.fail.textContent='';
el.mail.textContent='';
closeList();
state=copy(state,{attempted:true});
var errs=validate(state);
FIELD_ORDER.forEach(function(f){setError(f,errs[f]||null);});
var back=(errs.waterbody||errs.studyArea)?1:0;
if(back){el.errors.hidden=true;go(back);return;}
if(Object.keys(errs).length){renderErrorSummary(errs,true);return;}
el.errors.hidden=true;
if(el.trap&&el.trap.value)return;
send();
});
function heading(n){return stepEls[n-1].querySelector('.ba-req__title');}
function show(n){
stepEls.forEach(function(s,i){s.hidden=i+1!==n;});
el.count.textContent=T('step_of',{n:n});
el.fill.style.width=n*25+'%';
[].forEach.call(el.dots.children,function(d,i){d.classList.toggle('is-on',i+1===n);});
el.prev.hidden=n===1;
el.optional.hidden=n===4||(n===1&&AREA_REQUIRED);
el.next.hidden=n===4;
el.submit.hidden=n!==4;
el.foot.hidden=n!==4;
if(el.summaryBox)el.summaryBox.hidden=n!==4;
if(n!==4){el.fail.hidden=true;el.mail.textContent='';}
}
function arrive(n){
var h=heading(n);
h.focus({preventScroll:true});
var r=h.getBoundingClientRect();
var pad=parseFloat(win.getComputedStyle(doc.documentElement).scrollPaddingTop)||0;
if(r.top<pad||r.bottom>win.innerHeight)win.scrollTo(win.pageXOffset,win.pageYOffset+form.getBoundingClientRect().top-pad);
}
function go(to){
if(motion)motion.finish();
win.clearTimeout(autoTimer);
if(!(to>=1&&to<=4)||to===step)return;
var from=step;
step=to;
form.setAttribute('data-step',String(to));
closeList();
if(to===4)renderSummary();
var oldEl=stepEls[from-1],newEl=stepEls[to-1],stage=el.stage;
if(reducedMotion()||typeof newEl.animate!=='function'){show(to);arrive(to);return;}
var h0=stage.offsetHeight,anims=[],swapped=false;
stage.style.height=h0+'px';
stage.classList.add('is-moving');
var out=oldEl.animate([{opacity:1},{opacity:0}],{duration:FADE_OUT,easing:'ease-out',fill:'forwards'});
anims.push(out);
var end=function(){
anims.forEach(function(a){a.onfinish=null;a.cancel();});
stage.classList.remove('is-moving');
stage.style.height='';
motion=null;
};
var swap=function(){
swapped=true;
show(to);
out.cancel();
stage.style.height='';
var h1=stage.offsetHeight;
arrive(to);
var grow=stage.animate([{height:h0+'px'},{height:h1+'px'}],{duration:FADE_IN,easing:EASE});
var rise=newEl.animate([{opacity:0,transform:'translateY(1rem)'},{opacity:1,transform:'none'}],{duration:FADE_IN,easing:EASE});
anims=[grow,rise];
rise.onfinish=end;
};
out.onfinish=swap;
motion={finish:function(){if(!swapped){out.onfinish=null;swap();}end();}};
}
function advance(){
if(motion)motion.finish();
if(step===1){
state=copy(state,{attempted:true});
var v1=validate(state);
setError('waterbody',v1.waterbody||null);
setError('studyArea',v1.studyArea||null);
var bad=v1.waterbody?'waterbody':v1.studyArea?'studyArea':null;
if(bad){fieldTarget(bad).focus();return;}
}else if(step>3)return;
go(step+1);
}
el.next.addEventListener('click',advance);
el.prev.addEventListener('click',function(){go(step-1);});
form.addEventListener('keydown',function(e){
if(e.key!=='Enter'||e.isComposing||step===4)return;
var tg=e.target;
if(tg===el.input||/^(BUTTON|A)$/.test(tg.tagName)||(tg.tagName==='TEXTAREA'&&tg!==el.manual))return;
e.preventDefault();
advance();
});
function areaField(){
if(state.areaType==='rwzi')return el.rwzi;
if(state.areaType==='ander')return el.otherArea;
return state.mode==='manual'?el.manual:(state.record?el.selected:el.input);
}
function focusTarget(){
if(!el.done.hidden)return el.done.querySelector('[data-req-done-msg]');
if(step!==1){
if(motion)motion.finish();
win.clearTimeout(autoTimer);
step=1;
form.setAttribute('data-step','1');
show(1);
}
return areaField();
}
form.addEventListener('focusin',function(){loadCountries();});
renderTypes();renderChecks();renderSearch();renderSummary();
stepEls.forEach(function(s,i){heading(i+1).setAttribute('tabindex','-1');});
show(1);
el.bar.hidden=false;
el.dots.hidden=false;
form.setAttribute('data-step','1');
form.classList.add('is-flow');
var inst={
state:function(){return state;},
loadCountries:loadCountries,
focusTarget:focusTarget,
setCtaSource:function(s){if(s)ctaSource=clean(s);}
};
form.aanvraag=inst;
return inst;
}
return{
initialState:initialState,setCountry:setCountry,setMode:setMode,selectRecord:selectRecord,
clearRecord:clearRecord,setManualText:setManualText,setAreaType:setAreaType,setRwzi:setRwzi,setOtherArea:setOtherArea,
setReason:setReason,setReasonText:setReasonText,toggleSource:toggleSource,setContact:setContact,
validate:validate,errorSummary:errorSummary,summaryLines:summaryLines,shortSummary:shortSummary,emailParams:emailParams,
mailtoUrl:mailtoUrl,clean:clean,t:t,STRINGS:STRINGS,AREA_TYPES:AREA_TYPES,REASON_IDS:REASON_IDS,SOURCE_IDS:SOURCE_IDS,
AREA_REQUIRED:AREA_REQUIRED,mount:mount,openMail:openMail
};
}));
