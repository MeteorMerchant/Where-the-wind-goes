// Collision, shelter light and pickups of the White Grass stop. The visible building is art/whitegrass (whitegrass.js).
const spare=group(scene),tape=group(scene) // film roll and tape, shown until collected
function station(){
 // Same solids as before the art pass: walls, posts, pump islands, bench, racks, crates, price mast, tyres.
 for(let q of [[6.23,23.77,-210.41,-209.59],[6.21,6.99,-210.27,-199.73],[23.01,23.79,-210.27,-199.73],[6.28,10.62,-200.395,-199.605],[15.03,23.77,-200.395,-199.605],
  [9.05,9.95,-190.47,-189.53],[17.05,17.95,-190.47,-189.53],[8.53,11.47,-190.01,-187.99],[15.33,18.27,-190.01,-187.99],[10.195,15.385,-206.86,-205.14],
  [6.73,10.07,-209.59,-208.41],[16.33,19.67,-209.59,-208.41],[19.73,23.07,-209.59,-208.41],[19.23,20.77,-198.77,-197.23],[20.27,21.81,-198.77,-197.23],
  [19.23,20.77,-197.65,-196.11],[20.27,21.81,-197.65,-196.11],[11.521,12.159,-174.319,-173.681],[12.851,13.489,-174.319,-173.681],[15.96,19.61,-206.48,-205.05],[6.95,8.56,-198.69,-197.3],
  // new props: engine under the hoist, roll cabinet, gas bottles, car seat and crate, sink, jerrycans, leaning tyres
  [19.2,20.8,-203.3,-201.8],[22.3,23.1,-207.65,-206.25],[6.7,7.65,-201.3,-200.3],[19.7,22.4,-201.4,-200.3],[6.7,7.4,-206.45,-205.55],[15.7,17.3,-200.95,-200.3],[19.6,20.3,-206.3,-205.1],[8,9,-198.1,-197.3]])obstacles.push(q)
 // Warm light for things that move through the room; the building itself has this light baked in.
 const light=new T.PointLight(0xffd08d,6,7);light.position.set(12.9,2.55,-204.4);scene.add(light)
 keepWorldSeed();whitegrass()
}
// The old procedural station drew from the shared random stream. Spend the same draws so that
// every tree and grass tuft planted after it stays exactly where it was.
function keepWorldSeed(){
 let n=150*3+9*8*14+6*12*3;while(n--)rnd()
 for(let k=0;k<5*31;k++){rnd();let ht=.18+rnd()**2*1.74;for(let j=0;j<ht*9;j++){rnd();rnd();rnd()}}
}


// Decode before enabling the start button; a bad texture or WASM failure must never leave invisible walls.
async function prepareStation(){
 const children=new Set(scene.children),count=obstacles.length,previousSeed=seed
 $('start').textContent='正在载入白草坡美术…'
 try{station();await WG.ready;if(WG.error||!WG.root||!Object.keys(WG.objects).length)throw WG.error||Error('whitegrass asset not loaded')}
 catch(e){
  console.warn('White Grass art fallback:',e.message);WG.error=e
  for(let o of [...scene.children])if(!children.has(o))scene.remove(o)
  spare.clear();tape.clear();obstacles.length=count;seed=previousSeed;legacyStation()
 }
}
function finishStationLighting(){
 if(!WG.error)for(let k of ['bed','locker','lamp'])if(homeParts[k])wgIndoor(homeParts[k])
}
