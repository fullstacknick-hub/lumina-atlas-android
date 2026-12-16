// a note written with the keyboard, saved with its button; answers with its id
const wait=ms=>new Promise(r=>setTimeout(r,ms)),type=(id,v)=>{const n=document.getElementById(id);n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}))};
LAB.A.write();await wait(400);type('lt','Kept over night');type('lb','早上下雨了。\nIt rained <b>hard</b> & long.');LAB.A.lifesave();await wait(400);
const id=LAB.S.entries.find(e=>e.title==='Kept over night').id;await LAB.store.flush();await wait(300);return id;
