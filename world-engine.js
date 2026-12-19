import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const COLORS = {
  ground: 0x9b9b79, road: 0x303a3b, roadLine: 0xd8cba2,
  concrete: 0xb8b3a5, glass: 0x47747a, green: 0x47745c,
  gold: 0xd8ad62, cream: 0xe7dfc8, dark: 0x1c2a2c
};

const districts = [
  { id:'central', name:'Central Area', kind:'government', x:0, z:0, color:0xc7b99b },
  { id:'maitama', name:'Maitama', kind:'residential', x:-10, z:-8, color:0xc9c2a9 },
  { id:'wuse', name:'Wuse', kind:'commercial', x:10, z:-8, color:0xb4c0b1 },
  { id:'garki', name:'Garki', kind:'commercial', x:-10, z:9, color:0xc3b08c },
  { id:'asokoro', name:'Asokoro', kind:'residential', x:10, z:9, color:0xc5b99e },
  { id:'utako', name:'Utako', kind:'mixed', x:0, z:14, color:0xb9c2b0 }
];

const rand = (a,b) => a + Math.random()*(b-a);
const mat = (color, roughness=.82, metalness=.02) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const box = (w,h,d, material) => new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);

function makePerson(palette) {
  const root = new THREE.Group();
  const skin = mat(palette.skin), shirt = mat(palette.shirt), trousers = mat(palette.trousers);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),skin);
  head.position.y=1.48; root.add(head);
  const torso=box(.34,.52,.2,shirt); torso.position.y=1.05; root.add(torso);
  const hip=box(.3,.17,.19,trousers); hip.position.y=.72; root.add(hip);
  const limbs=[];
  for (const side of [-1,1]) {
    const leg=new THREE.Group(); leg.position.set(side*.095,.68,0);
    const thigh=box(.105,.36,.12,trousers); thigh.position.y=-.18; leg.add(thigh);
    const shin=box(.09,.32,.105,trousers); shin.position.y=-.49; leg.add(shin);
    const shoe=box(.11,.08,.2,mat(0x302d29)); shoe.position.set(0,-.65,.035); leg.add(shoe);
    root.add(leg); limbs.push(leg);
    const arm=new THREE.Group(); arm.position.set(side*.22,1.25,0);
    const upper=box(.105,.32,.11,shirt); upper.position.y=-.15; arm.add(upper);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.055,8,7),skin); hand.position.y=-.34; arm.add(hand);
    root.add(arm); limbs.push(arm);
  }
  root.userData.limbs=limbs;
  return root;
}

function makeCar(color) {
  const root=new THREE.Group();
  const body=box(1.65,.48,.82,mat(color,.48,.12)); body.position.y=.48; root.add(body);
  const cabin=box(.82,.42,.7,mat(0x42636a,.3,.18)); cabin.position.set(-.08,.88,0); root.add(cabin);
  const wheels=[];
  for(const x of [-.52,.52]) for(const z of [-.43,.43]) {
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.12,12),mat(0x202426,.95));
    wheel.rotation.x=Math.PI/2; wheel.position.set(x,.23,z); root.add(wheel); wheels.push(wheel);
  }
  root.userData.wheels=wheels;
  return root;
}

export function createNigeriaWorld({host,onSelect,modeButton,resetButton}) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0xb8c8c3);
  scene.fog=new THREE.Fog(0xb8c8c3,48,105);
  const camera=new THREE.PerspectiveCamera(43,host.clientWidth/host.clientHeight,.1,220);
  camera.position.set(31,34,39);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  renderer.setSize(host.clientWidth,host.clientHeight);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  host.replaceChildren(renderer.domElement);

  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true; controls.dampingFactor=.065;
  controls.maxPolarAngle=Math.PI/2.05; controls.minDistance=5; controls.maxDistance=78;
  controls.target.set(0,0,0);

  scene.add(new THREE.HemisphereLight(0xe5f0e8,0x5c6557,2.1));
  const sun=new THREE.DirectionalLight(0xffe3bb,3.1);
  sun.position.set(-24,38,20); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-42; sun.shadow.camera.right=42;
  sun.shadow.camera.top=42; sun.shadow.camera.bottom=-42;
  scene.add(sun);

  const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),mat(COLORS.ground));
  ground.rotation.x=-Math.PI/2; ground.position.y=-.08; ground.receiveShadow=true; scene.add(ground);

  // A compact, fictionalized federal capital district inspired by Abuja's urban form.
  const roads=[];
  for(let i=-2;i<=2;i++) {
    const roadA=new THREE.Mesh(new THREE.PlaneGeometry(66,5.2),mat(COLORS.road));
    roadA.rotation.x=-Math.PI/2; roadA.position.set(0,.005,i*13); scene.add(roadA); roads.push(roadA);
    const roadB=new THREE.Mesh(new THREE.PlaneGeometry(5.2,66),mat(COLORS.road));
    roadB.rotation.x=-Math.PI/2; roadB.position.set(i*13,.006,0); scene.add(roadB); roads.push(roadB);
  }
  const markingMat=mat(COLORS.roadLine);
  for(let i=-2;i<=2;i++) for(let n=-5;n<=5;n++) {
    const dash=new THREE.Mesh(new THREE.PlaneGeometry(.12,1.25),markingMat);
    dash.rotation.x=-Math.PI/2; dash.position.set(n*5.5,.018,i*13); scene.add(dash);
    const dash2=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.12),markingMat);
    dash2.rotation.x=-Math.PI/2; dash2.position.set(i*13,.019,n*5.5); scene.add(dash2);
  }

  const buildings=[],people=[],cars=[],districtHits=[];
  const buildingMats=[0xd4c8ad,0xb9c6bd,0xc7b8a1,0x9daea8,0xe0d5bf,0xaeb9b5].map(c=>mat(c));
  const glass=mat(0x4c7477,.34,.15), roofMat=mat(0x7d796d);
  const windowMat=new THREE.MeshStandardMaterial({color:0x91b7b2,emissive:0x203a39,roughness:.35,metalness:.1});
  const treeTrunk=mat(0x66503a), treeLeaf=mat(0x527a57);
  const treeGeo=new THREE.SphereGeometry(.62,10,8);

  districts.forEach((d,di)=>{
    const hit=new THREE.Mesh(new THREE.CylinderGeometry(5.6,5.6,.08,32),new THREE.MeshStandardMaterial({color:d.color,transparent:true,opacity:.13}));
    hit.position.set(d.x,.04,d.z); hit.userData={district:d.id}; scene.add(hit); districtHits.push(hit);
    for(let i=0;i<13;i++){
      const angle=(i/13)*Math.PI*2+di*.23, radius=rand(2.2,5.1);
      const x=d.x+Math.cos(angle)*radius,z=d.z+Math.sin(angle)*radius;
      const w=rand(1.4,3.3),dep=rand(1.4,3.2);
      const floors=d.kind==='government'?Math.floor(rand(4,10)):d.kind==='commercial'?Math.floor(rand(3,8)):Math.floor(rand(2,5));
      const h=floors*rand(.65,.82);
      const building=new THREE.Group();
      const body=box(w,h,dep,buildingMats[(i+di)%buildingMats.length]);body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;building.add(body);
      const roof=box(w+.12,.13,dep+.12,roofMat);roof.position.y=h+.07;building.add(roof);
      for(let floor=0;floor<floors;floor++) for(let col=0;col<Math.max(1,Math.floor(w/.48));col++){
        const win=box(.23,.24,.025,windowMat);
        win.position.set(-w/2+.32+col*.48,.48+floor*.69,dep/2+.014);building.add(win);
      }
      building.position.set(x,0,z);scene.add(building);buildings.push(building);
      if(i%3===0){
        const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,.8,7),treeTrunk);trunk.position.set(x+rand(-1.8,1.8),.4,z+rand(-1.8,1.8));scene.add(trunk);
        const crown=new THREE.Mesh(treeGeo,treeLeaf);crown.position.set(trunk.position.x,1.25,trunk.position.z);crown.castShadow=true;scene.add(crown);
      }
    }
    // Visible district landmark.
    if(d.id==='central'){
      const plinth=box(6,.5,4,mat(0xb6a98f));plinth.position.set(0,.25,0);scene.add(plinth);
      const hall=box(4.5,4.5,3.1,mat(0xd8cfb9));hall.position.set(0,2.5,0);hall.castShadow=true;scene.add(hall);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(2.1,.9,4),mat(COLORS.gold));roof.position.set(0,5.2,0);roof.rotation.y=Math.PI/4;scene.add(roof);
      const columns=mat(0xf0e8d7);
      for(let x=-1.55;x<=1.56;x+=1.03){const c=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,2.2,10),columns);c.position.set(x,1.5,1.62);scene.add(c);}
    }
    // Pedestrians are articulated, animated and assigned a small local walking route.
    const palette=[
      {skin:0x75452f,shirt:0xb35f42,trousers:0x333d43},
      {skin:0x9a6042,shirt:0x477d70,trousers:0x424b50},
      {skin:0x5b382a,shirt:0xd0a64f,trousers:0x333a40},
      {skin:0x80503a,shirt:0x6b7094,trousers:0x3b3d43}
    ];
    for(let p=0;p<4;p++){
      const person=makePerson(palette[(p+di)%palette.length]);
      const a=rand(0,Math.PI*2),r=rand(4.1,5.1);
      person.position.set(d.x+Math.cos(a)*r,.02,d.z+Math.sin(a)*r);
      person.userData={phase:rand(0,Math.PI*2),speed:rand(.35,.65),origin:new THREE.Vector3(d.x,d.z,0),radius:rand(1.2,2.5),heading:rand(0,Math.PI*2)};
      person.traverse(o=>{if(o.isMesh){o.castShadow=true;}});
      scene.add(person);people.push(person);
    }
  });

  const carColors=[0xe1e0d8,0x315d66,0xb7a06e,0x9a4f3e,0x252d31,0xd2bd8c];
  for(let i=0;i<14;i++){
    const car=makeCar(carColors[i%carColors.length]);
    const lane=i%2===0?1:-1,roadIndex=(i%5)-2;
    car.userData={axis:i%2===0?'x':'z',lane,road:roadIndex*13,offset:rand(-31,31),speed:rand(3.2,6.2),phase:rand(0,Math.PI*2)};
    scene.add(car);cars.push(car);
  }

  // City labels are world-space signboards, not static UI cards.
  const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=128;
  const ctx=labelCanvas.getContext('2d');
  const texture=new THREE.CanvasTexture(labelCanvas);texture.colorSpace=THREE.SRGBColorSpace;
  const labelMat=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
  const label=new THREE.Mesh(new THREE.PlaneGeometry(12,3),labelMat);
  label.position.set(0,8.5,-5);scene.add(label);
  function drawLabel(title,sub){
    ctx.clearRect(0,0,512,128);ctx.fillStyle='rgba(18,36,39,.82)';ctx.fillRect(0,0,512,128);
    ctx.fillStyle='#e8dfc8';ctx.font='bold 38px sans-serif';ctx.fillText(title,24,55);
    ctx.fillStyle='#d8ad62';ctx.font='22px sans-serif';ctx.fillText(sub,24,94);
    texture.needsUpdate=true;
  }
  drawLabel('FEDERAL CAPITAL DISTRICT','NIGERIA  •  CIVIC SIMULATION');

  let streetMode=false,selected='central',running=true;
  function setMode(next){
    streetMode=next;
    if(streetMode){camera.position.set(0,2.2,12);controls.target.set(0,1.6,0);controls.minDistance=2.5;controls.maxDistance=22;controls.maxPolarAngle=Math.PI*.49;modeButton.textContent='Strategic view';}
    else{camera.position.set(31,34,39);controls.target.set(0,0,0);controls.minDistance=5;controls.maxDistance=78;controls.maxPolarAngle=Math.PI/2.05;modeButton.textContent='Street view';}
  }
  modeButton.addEventListener('click',()=>setMode(!streetMode));
  resetButton.addEventListener('click',()=>setMode(false));

  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  renderer.domElement.addEventListener('pointerup',event=>{
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
    pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
    const hit=raycaster.intersectObjects(districtHits)[0];
    if(hit){selected=hit.object.userData.district;onSelect(selected);}
  });

  const clock=new THREE.Clock();
  let frame=0;
  function animate(){
    if(!running)return;
    requestAnimationFrame(animate);
    const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
    controls.update();
    people.forEach(person=>{
      const u=person.userData;u.heading+=Math.sin(t*.45+u.phase)*dt*.12;
      person.position.x=u.origin.x+Math.cos(t*u.speed*.36+u.phase)*u.radius;
      person.position.z=u.origin.y+Math.sin(t*u.speed*.36+u.phase)*u.radius;
      person.rotation.y=-(t*u.speed*.36+u.phase)+Math.PI/2;
      const swing=Math.sin(t*5.2+u.phase)*.48;
      person.userData.limbs[0].rotation.x=swing;person.userData.limbs[1].rotation.x=-swing;
      person.userData.limbs[2].rotation.x=-swing*.72;person.userData.limbs[3].rotation.x=swing*.72;
      person.position.y=.02+Math.abs(Math.sin(t*5.2+u.phase))*.035;
    });
    cars.forEach(car=>{
      const u=car.userData,travel=((u.offset+t*u.speed+31)%62)-31;
      if(u.axis==='x'){car.position.set(travel,.02,u.road+u.lane*.9);car.rotation.y=u.lane>0?0:Math.PI;}
      else{car.position.set(u.road+u.lane*.9,.02,travel);car.rotation.y=u.lane>0?Math.PI/2:-Math.PI/2;}
      car.userData.wheels.forEach(w=>w.rotation.z=t*u.speed*2);
    });
    if(++frame%2===0)renderer.render(scene,camera);
  }
  animate();

  const resize=()=>{
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
  };
  const observer=new ResizeObserver(resize);observer.observe(host);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clock.stop();else clock.start();});
  return {scene,camera,renderer,controls,districts,dispose(){running=false;observer.disconnect();renderer.dispose();host.replaceChildren();}};
}
