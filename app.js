const $=s=>document.querySelector(s), say=t=>$("#msg").textContent=t;
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const must=({data,error})=>{if(error)throw error;return data};
const run=fn=>async e=>{e?.preventDefault();try{await fn(e)}catch(x){say("Eroare: "+x.message)}};
const PROFILE={nume:"Nume și prenume",telefon:"Telefon",email:"E-mail de contact",meserie:"Meserie",experienta:"Experiență",limbi:"Limbi cunoscute",cetatenie:"Cetățenie",drept:"Țări cu drept de muncă",vize:"Permise de muncă și vize"};
const DEFAULTS={meserie:"Formwork Carpenter",experienta:"Peste 5 ani",limbi:"Română, Engleză"};
const SKILLS=["Cofraje din lemn","Doka","Peri","Pereți","Stâlpi","Planșee","Fundații","Infrastructură","Poduri"];
const COMPANY={name:"Denumirea firmei",website:"Site",country:"Țara",city:"Orașul",email:"E-mail firmă",phone:"Telefon",contact:"Persoana de contact",notes:"Observații"};
let sb,uid,rows=[],edit=null;
const field=(k,label)=>el("label",{},label,el("input",{name:k,required:k=="name"}));
$("#add").append(...Object.entries(COMPANY).map(([k,l])=>field(k,l)),el("button",{className:"primary",textContent:"Salvează firma"}),el("button",{type:"reset",textContent:"Golește"}));
$("#profile").append(...Object.entries(PROFILE).map(([k,l])=>field(k,l)),
 el("fieldset",{},el("legend",{textContent:"Competențe"}),...SKILLS.map(s=>el("label",{},el("input",{type:"checkbox",name:"skill",value:s}),s))),
 el("label",{},el("input",{type:"checkbox",name:"international"}),"Sunt disponibil pentru proiecte internaționale"),el("button",{className:"primary",textContent:"Salvează profilul"}));
const cvPath=()=>uid+"/cv.pdf";
async function load(){
 const p=must(await sb.from("profiles").select("data").maybeSingle())?.data;
 const d=p||{...DEFAULTS,skills:SKILLS};
 for(const i of $("#profile").elements){if(i.name=="skill")i.checked=d.skills?.includes(i.value);else if(i.type=="checkbox")i.checked=!!d[i.name];else if(i.name)i.value=d[i.name]||""}
 const files=must(await sb.storage.from("cv").list(uid));
 const has=files.some(f=>f.name=="cv.pdf");$("#cvinfo").textContent=has?"CV încărcat. Un fișier nou îl înlocuiește.":"Nu ai încărcat CV-ul.";
 $("#cvget").hidden=$("#cvdel").hidden=!has;
 rows=must(await sb.from("companies").select().order("country").order("name"));draw()}
function draw(){
 $("#stats").textContent=`Firme: ${rows.length}. Cu e-mail: ${rows.filter(r=>r.email).length}. Țări: ${new Set(rows.map(r=>r.country.toLowerCase()).filter(Boolean)).size}.`;
 const q=$("#q").value.toLowerCase();
 $("#list").replaceChildren(...rows.filter(r=>[r.name,r.country,r.city].join(" ").toLowerCase().includes(q)).map(r=>el("article",{},
  el("strong",{textContent:r.name}),el("div",{textContent:[r.city,r.country,r.email,r.phone,r.website,r.contact,r.notes].filter(Boolean).join(", ")}),
  el("small",{textContent:`${r.status}. Sursa: ${r.source}, ${r.found_at.slice(0,10)} `}),el("br"),
  el("button",{textContent:"Modifică",onclick:()=>{edit=r.id;for(const k in COMPANY)$("#add").elements[k].value=r[k];$("#ft").textContent="Modifică firma";$("#ft").scrollIntoView()}}),
  el("button",{textContent:"Șterge",onclick:run(async()=>{if(!confirm("Ștergi "+r.name+"?"))return;must(await sb.from("companies").delete().eq("id",r.id));await load()})}))));
}
$("#add").onreset=()=>{edit=null;$("#ft").textContent="Adaugă o firmă"};
$("#add").onsubmit=run(async()=>{
 const d=Object.fromEntries([...new FormData($("#add"))].map(([k,v])=>[k,v.trim()]));
 const {error}=await (edit?sb.from("companies").update(d).eq("id",edit):sb.from("companies").insert(d));
 if(error?.code=="23505")return say("Firma există deja (același domeniu sau e-mail). Caut-o în listă și apasă Modifică.");
 if(error)throw error;$("#add").reset();say("Firma a fost salvată.");await load()});
$("#profile").onsubmit=run(async()=>{const f=new FormData($("#profile"));
 must(await sb.from("profiles").upsert({user_id:uid,data:{...Object.fromEntries(f),skill:undefined,skills:f.getAll("skill")}}));say("Profil salvat.")});
$("#cvfile").onchange=run(async e=>{const file=e.target.files[0];e.target.value="";if(!file)return;
 if(file.size>5242880||await file.slice(0,5).text()!="%PDF-")return say("Alege un fișier PDF de maximum 5 MB.");
 must(await sb.storage.from("cv").upload(cvPath(),file,{upsert:true,contentType:"application/pdf"}));say("CV încărcat.");await load()});
$("#cvget").onclick=run(async()=>{const url=URL.createObjectURL(must(await sb.storage.from("cv").download(cvPath())));el("a",{href:url,download:"CV.pdf"}).click()});
$("#cvdel").onclick=run(async()=>{if(!confirm("Ștergi CV-ul?"))return;must(await sb.storage.from("cv").remove([cvPath()]));await load()});
$("#q").oninput=draw;
if(!SUPABASE_URL||!SUPABASE_KEY)say("Completează config.js cu datele proiectului Supabase.");
else{
 sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
 $("#in").onsubmit=run(async()=>{must(await sb.auth.signInWithPassword(Object.fromEntries(new FormData($("#in")))));$("#in").reset();say("")});
 $("#out").onclick=run(async()=>{await sb.auth.signOut();location.reload()});
 sb.auth.onAuthStateChange((_,s)=>{const id=s?.user.id||null;$("#in").hidden=!!id;$("#app").hidden=$("#out").hidden=!id;
  if(id&&id!=uid){uid=id;setTimeout(run(load))}});
}
