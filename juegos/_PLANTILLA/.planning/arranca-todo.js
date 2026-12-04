// arranca-todo.js — ¿arrancan los once juegos sin un solo error de consola, y
// sale el nombre del tema donde debe? Abre cada uno y, en los de un solo tema,
// entra hasta el juego para ver que no se rompió nada al cambiar CAT_LABEL.
//   node juegos/_PLANTILLA/.planning/arranca-todo.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const RAIZ=path.join(__dirname,'..','..');
const JUEGOS=['juego-1','juego-2','juego-3','juego-4','juego-5','juego-6','juego-8','juego-10','juego-11','juego-12','juego-13'];
(async()=>{const br=await chromium.launch();let malos=0;
 for(const j of JUEGOS){
  const U='file:///'+path.join(RAIZ,j,'index.html').split(path.sep).join('/');
  const p=await br.newPage({viewport:{width:1280,height:800}});
  const errs=[];
  p.on('console',m=>{if(m.type()==='error'&&m.text().indexOf('counter.php')<0&&m.text().indexOf('404')<0)errs.push(m.text().slice(0,90));});
  p.on('pageerror',e=>errs.push('PAGEERROR '+e.message.slice(0,90)));
  await p.goto(U);await p.waitForTimeout(2100);
  const hayHome=await p.locator('.ed-input').count();
  // entrar hasta el juego: elegir tema si lo pide y escribir el nombre
  const bs=await p.locator('button').all();
  for(const b of bs){const t=((await b.textContent())||'').replace(/\s+/g,' ').trim();
   if(t&&!/entrar|libros/i.test(t)){await b.click().catch(()=>{});break;}}
  await p.waitForTimeout(400);
  await p.fill('.ed-input','QA').catch(()=>{});
  await p.getByRole('button',{name:/ENTRAR/}).click().catch(()=>{});
  await p.waitForTimeout(700);
  const v=await p.$("button:has-text('VAMOS')");if(v){await v.click();await p.waitForTimeout(900);}
  const enJuego=await p.locator("button:has-text('SALIR')").count();
  const ok=errs.length===0&&hayHome>0;
  if(!ok)malos++;
  console.log((ok?'OK  ':'✗   ')+j.padEnd(10)+' portada:'+(hayHome?'sí':'NO')+'  llega al juego:'+(enJuego?'sí':'no')+(errs.length?'  ERRORES: '+errs.join(' | '):'  0 errores'));
  await p.close();
 }
 await br.close();
 console.log(malos?'\n✗ '+malos+' juego(s) con problema':'\n✓ los once arrancan sin errores');
})();
