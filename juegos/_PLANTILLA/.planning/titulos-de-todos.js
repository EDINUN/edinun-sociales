// titulos-de-todos.js — al elegir un tema, ¿sale su TÍTULO REAL en el recuadro?
// Recorre los juegos con varios temas, toca cada botón y lee el recuadro.
//   node juegos/_PLANTILLA/.planning/titulos-de-todos.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const RAIZ=path.join(__dirname,'..','..');
const LIMPIA=t=>(t||'').replace(/\s+/g,' ').trim();
const FUERA=/^(entrar|← libros|volver|empezar|jugar|vamos)/i;
const PLAN=[['juego-3',null],['juego-4',null],['juego-5',null],['juego-10',null],['juego-13',null],
 ['juego-6','Libro 3'],['juego-6','Libro 5'],['juego-12','Libro 6'],['juego-12','Libro 7'],['juego-11','Libro 9']];
const VPS=[[900,560],[1280,800],[1920,1080],[667,375]];
(async()=>{const br=await chromium.launch();let malos=0;
for(const [VW,VH] of VPS){console.log(String.fromCharCode(10)+"════════ "+VW+"x"+VH+" ════════");
 for(const [j,libro] of PLAN){
  const U='file:///'+path.join(RAIZ,j,'index.html').split(path.sep).join('/');
  const p=await br.newPage({viewport:{width:VW,height:VH}});
  await p.goto(U);await p.waitForTimeout(1900);
  if(libro){const bs=await p.locator('button').all();
   for(const b of bs){if(LIMPIA(await b.textContent())===libro){await b.click();break;}}
   await p.waitForTimeout(500);}
  const nombres=(await p.locator('button').allTextContents()).map(LIMPIA).filter(t=>t&&!FUERA.test(t)&&t!==libro);
  console.log('\n■ '+j+(libro?' · '+libro:''));
  for(let i=0;i<nombres.length;i++){
   const bs=(await p.locator('button').all());
   for(const b of bs){if(LIMPIA(await b.textContent())===nombres[i]){await b.click().catch(()=>{});break;}}
   await p.waitForTimeout(300);
   // ⚠ El recuadro va MARCADO con data-qa: sin la marca la sonda leía el
   //   rótulo "Escribe tu nombre y entra" y cantaba OK sin comprobar nada.
   const caja=await p.evaluate(()=>{const q=document.querySelector('[data-qa=titulo-tema]');return q?q.textContent:null;});
   const t=caja===null?'(SIN recuadro marcado)':LIMPIA(caja);
   const ok=caja!==null&&t.length>0&&!/escribe tu nombre/i.test(t);
   // ⚠ Y que el título largo no empuje nada fuera del lienzo de 900×540.
   const derrame=await p.evaluate(()=>{
    const stage=Array.from(document.querySelectorAll('div')).find(d=>d.style&&d.style.width==='900px');
    if(!stage)return ['(no encuentro el lienzo)'];
    const sr=stage.getBoundingClientRect(),esc=sr.height/540,out=[];
    stage.querySelectorAll('*').forEach(e=>{const q=e.getBoundingClientRect();
     if(q.width<2||q.height<2)return;const c=getComputedStyle(e);
     if(c.visibility==='hidden'||c.display==='none'||parseFloat(c.opacity)<0.05)return;
     const px=Math.max(sr.left-q.left,q.right-sr.right,sr.top-q.top,q.bottom-sr.bottom)/esc;
     if(px>1)out.push(((e.textContent||'').replace(/s+/g,' ').trim().slice(0,22)||e.tagName)+' +'+Math.round(px));});
    return out.slice(0,3);});
   if(derrame.length){malos++;console.log('      ✗ SE SALE: '+derrame.join(' · '));}
   if(!ok)malos++;
   console.log('   '+(ok?'OK':'✗ ')+'  botón «'+nombres[i]+'»  ->  '+t);
  }
  await p.close();
 }
}
 await br.close();
 console.log(malos?'\n✗ '+malos+' sin título':'\n✓ todos los temas enseñan su título');
})();
