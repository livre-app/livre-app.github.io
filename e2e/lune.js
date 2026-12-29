// Kosten aus Lune (geplant am Termin, Antwort nach dem Termin) in Livre. Start: node e2e/lune.js
const {chromium,dev:dev0,db}=require('./lib');let bad=0;const dev=(b,o={})=>dev0(b,{...o,bad:()=>bad++});
const ok=(n,x,i)=>{if(!x)bad++;console.log(x?'ok    ':'FEHLER',n,x?'':i??'')},wait=ms=>new Promise(r=>setTimeout(r,ms)),tab=(p,t)=>p.click(`nav [data-v=${t}]`),txt=p=>p.innerText('#app');
const T=new Date('2026-06-10T10:00:00');db.now=+T-36e5;
function file(){const L=['IBAN Auftragskonto;Buchungstag;Name Zahlungsbeteiligter;Verwendungszweck;Betrag;Saldo nach Buchung'];const a=(d,m,n,v)=>L.push(`DE1234;${String(d).padStart(2,'0')}.${String(m).padStart(2,'0')}.2026;${n};x;${v};500,00`);
  a(10,6,'REWE','-50,00');a(1,6,'Vermietung Meyer','-1000,00');for(let m=5;m>=1;m--){a(20,m,'REWE','-204,00');a(15,m,'Firma AG','2000,00');a(9,m,'dm Drogerie','-100,00');a(1,m,'Vermietung Meyer','-1000,00')}return{name:'u.csv',mimeType:'text/csv',buffer:Buffer.from(L.join('\n'))}}
const E=(id,t,s,o={})=>({id,cal_id:'c1',deleted:false,data:{t,s,e:s,ad:s.length<11,...o}});
const login=async(p)=>{await tab(p,'konto');await p.fill('#em','m@x.de');await p.fill('#pw','passwort1');await p.press('#pw','Enter');await wait(700)};
const put=(k,data)=>{let x=db.rows.find(y=>y.u==='u1'&&y.k===k);if(!x)db.rows.push(x={u:'u1',k});Object.assign(x,{data,deleted:false,updated_at:new Date(db.now=+T+(++put.n)*1000).toISOString()})};put.n=100;
(async()=>{const b=await chromium.launch(),SH=process.env.SHOT;try{
 const p=await dev(b,{clock:T});await login(p);await p.setInputFiles('#csv',file());await wait(300);
 db.kal={u1:{kal_cals:[{id:'c1',name:'Mein Kalender'}],kal_events:[E('f1','Friseur','2026-06-12T15:00'),E('s1','Schwimmbad','2026-06-06T10:00',{rr:{f:'w',i:1,wd:[5]}}),E('g1','Geschenk für Lisa','2026-06-13')]}};
 // Lune: Friseur 30, Schwimmbad 8 je Mal, Geschenk 40
 put('e/ev:f1',{a:30,lu:1});put('e/ev:s1',{a:8,lu:1});put('e/ev:g1',{a:40,lu:1});
 await p.clock.setFixedTime(new Date(+T+12e4));await p.reload();await p.waitForSelector('nav button');await wait(1200);let t=(await txt(p)).replace(/\s+/g,' ');
 // bis zum Gehalt am 15.6.: Friseur 30 + Schwimmbad 13.6. 8 + Geschenk 40 = 78 → frei 500 - 78 = 422
 ok('Beträge aus Lune eingerechnet, frei 422,00',/422,00/.test(await p.innerText('.num')),await p.innerText('.num')+' | '+t);
 ok('als „aus Lune“ gezeigt, ohne „etwa“',/Friseur.*aus Lune.*30,00|Friseur[^€]*aus Lune/.test(t)&&!/etwa 30/.test(t),t);
 if(SH)await p.screenshot({path:SH+'lune1.png',fullPage:true});
 // Antwort nach dem Termin: Friseur nicht ausgegeben, Geschenk 45 ausgegeben
 put('e/f1@2026-06-12',{a:0,lu:1,ok:0});put('e/g1@2026-06-13',{a:45,lu:1,ok:1});
 await p.clock.setFixedTime(new Date(+T+24e4));await p.reload();await p.waitForSelector('nav button');await wait(1500);t=(await txt(p)).replace(/\s+/g,' ');
 ok('Antworten: 0 + 8 + 45 = 53, frei 447,00',/447,00/.test(await p.innerText('.num')),await p.innerText('.num'));
 ok('Übersicht: „laut Lune ausgegeben“, Friseur fällt weg',/laut Lune ausgegeben/.test(t)&&!/Friseur/.test(t),t);
 await p.click('section [data-a=kal]');const t2=(await txt(p)).replace(/\s+/g,' ');ok('Alle Termine: Friseur „nicht ausgegeben“',/Friseur[^€]*nicht ausgegeben/.test(t2),t2);await tab(p,'start');
 // in Livre selbst ändern und entfernen
 await p.click('.li:has-text("Schwimmbad")');ok('Dialog zeigt 8',await p.inputValue('#ea')==='8');await p.click('[data-a=evx]');await wait(200);
 ok('entfernt: Schwimmbad wieder geschätzt',/Schwimmbad/.test(await txt(p))&&!/439,00/.test(await p.innerText('.num')),await p.innerText('.num'));
 }catch(e){bad++;console.log(e)}console.log(bad?bad+' Fehler':'Alles in Ordnung');await b.close();process.exit(bad?1:0)})();
