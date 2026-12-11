import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const $=s=>document.querySelector(s);
const stage=$("#stage"),hint=$("#stageHint"),status=$("#status"),camera=$("#camera");
let renderer,scene,camera3d,model,session,hitSource,refSpace,previewStream,previewMode=false,dragging=false,lastX=0,lastY=0,dragStartX=0,dragStartY=0;

const catalogue={
 circuit:{title:"Electric Circuit: Cell, Plug Key and Bulb",subject:"PHYSICS",grade:"Class 6",info:"A simple series circuit contains an electric cell, a plug key, a bulb and connecting wires. The key is shown closed so the conducting path is complete.",facts:["A closed, complete conducting path is called a closed circuit; current flows through it.","An open key breaks the circuit, so the bulb does not glow.","The cell supplies electrical energy; the bulb converts electrical energy mainly into light and heat."],labels:[["Electric cell","Source that provides electrical energy; marked with positive (+) and negative (−) terminals."],["Positive terminal (+)","The positive end of the cell."],["Negative terminal (−)","The negative end of the cell."],["Plug key / switch","Opens or closes the conducting path."],["Connecting wires","Join the components to form a circuit."],["Bulb","Glows when current passes through its filament."],["Filament","A thin wire inside the bulb that becomes hot and emits light."]],kind:"circuit"},
 magnetic:{title:"Magnetic Field Lines Around a Bar Magnet",subject:"PHYSICS",grade:"Class 10",info:"A bar magnet has north and south poles. The curved lines represent the magnetic field; their direction is from north to south outside the magnet and from south to north inside it.",facts:["Magnetic field lines form continuous closed curves.","The field is stronger where field lines are closer together.","Two magnetic field lines never intersect."],labels:[["North pole (N)","One end of the bar magnet; outside field lines emerge from this pole."],["South pole (S)","The other end; outside field lines enter this pole."],["Magnetic field lines","Imaginary curves used to represent the direction and relative strength of a magnetic field."],["Direction outside the magnet","From the north pole towards the south pole."],["Direction inside the magnet","From the south pole towards the north pole, completing closed loops."]],kind:"magnetic"},
 refraction:{title:"Refraction Through a Rectangular Glass Slab",subject:"PHYSICS",grade:"Class 10",info:"A light ray refracts at both parallel faces of a rectangular glass slab. The emergent ray is parallel to the incident ray but is laterally displaced.",facts:["On entering glass from air, the ray bends towards the normal.","On leaving glass for air, the ray bends away from the normal.","For a parallel-sided slab, the angle of emergence equals the angle of incidence; the emergent ray is parallel to the incident ray."],labels:[["Incident ray","The incoming light ray before it enters the glass slab."],["Normal","An imaginary line perpendicular to the slab surface at the point of incidence."],["Refracted ray","The ray travelling inside the glass slab."],["Emergent ray","The ray that leaves the glass slab."],["Rectangular glass slab","A transparent medium with two parallel refracting faces."],["Lateral displacement","The perpendicular distance between the original direction of the incident ray and the emergent ray."]],kind:"refraction"},
 motor:{title:"Simple Electric Motor",subject:"PHYSICS",grade:"Class 10",info:"A simplified direct-current motor model shows a current-carrying armature coil between magnetic poles, connected to a split-ring commutator and carbon brushes.",facts:["A current-carrying conductor experiences a force in a magnetic field.","Forces on opposite sides of the coil produce a turning effect.","The split-ring commutator reverses the current in the coil after each half-turn, keeping the rotation in the same direction."],labels:[["North pole (N)","North pole of the field magnet."],["South pole (S)","South pole of the field magnet."],["Armature coil","The rectangular current-carrying coil that rotates."],["Axle","The shaft about which the coil rotates."],["Split-ring commutator","Reverses the direction of current in the coil after every half-turn."],["Carbon brushes","Maintain sliding electrical contact with the rotating commutator."]],kind:"motor"},
 eye:{title:"Human Eye: Sectional View",subject:"PHYSICS",grade:"Class 10",info:"This schematic sectional view shows the main parts of the human eye. Light enters through the cornea and pupil, is focused by the eye lens, and forms an image on the retina. The optic nerve carries visual signals to the brain.",facts:["The iris controls the size of the pupil and regulates the amount of light entering the eye.","The eye lens changes its curvature with the help of ciliary muscles to focus near and distant objects.","A real, inverted image is formed on the retina; the optic nerve carries signals to the brain."],labels:[["Cornea","Transparent, curved front surface that provides most of the refraction of incoming light."],["Iris","Coloured muscular part that controls pupil size."],["Pupil","Opening in the iris through which light enters."],["Eye lens","Transparent, flexible convex lens that focuses light on the retina."],["Ciliary muscles","Change the curvature of the eye lens during accommodation."],["Suspensory ligaments","Hold the lens and transmit tension from the ciliary body."],["Retina","Light-sensitive layer containing rods and cones; image is formed here."],["Optic nerve","Carries visual impulses from the retina to the brain."],["Vitreous humour","Transparent jelly-like substance filling the large cavity behind the lens."]],kind:"eye"},
 atom:{title:"Carbon-12 Atom: Bohr Shell Model",subject:"CHEMISTRY",grade:"Class 9",info:"A simplified shell model of a neutral carbon-12 atom: its nucleus contains 6 protons and 6 neutrons, and its 6 electrons are arranged 2 in the K shell and 4 in the L shell. The shells are a teaching representation, not fixed planetary paths.",facts:["Atomic number equals the number of protons; carbon has atomic number 6.","Mass number is the total number of protons and neutrons; carbon-12 has mass number 12.","A neutral carbon atom has 6 electrons with electronic configuration 2,4."],labels:[["Nucleus","Central region containing protons and neutrons."],["Proton (p⁺)","Positively charged particle in the nucleus; carbon-12 has 6."],["Neutron (n⁰)","Electrically neutral particle in the nucleus; carbon-12 has 6."],["Electron (e⁻)","Negatively charged particle outside the nucleus; a neutral carbon atom has 6."],["K shell","First shell; holds 2 electrons in this carbon model."],["L shell","Second shell; holds 4 electrons in this carbon model."]],kind:"atom"},
 molecule:{title:"Molecules: Water, Oxygen and Carbon Dioxide",subject:"CHEMISTRY",grade:"Class 9",info:"Compare ball-and-stick representations of H₂O, O₂ and CO₂. These models show which atoms are bonded and the approximate arrangement of atoms; they are not to scale.",facts:["A molecule is formed when atoms are chemically bonded.","Water (H₂O) has two hydrogen atoms bonded to one oxygen atom and a bent shape.","Oxygen (O₂) has two bonded oxygen atoms; carbon dioxide (CO₂) has a linear O=C=O arrangement."],labels:[["Water (H₂O)","One oxygen atom bonded to two hydrogen atoms; bent molecular shape."],["Oxygen (O₂)","Two oxygen atoms joined by a double covalent bond."],["Carbon dioxide (CO₂)","One carbon atom bonded to two oxygen atoms in a linear arrangement."],["Oxygen atom (O)","Red sphere in this colour convention."],["Hydrogen atom (H)","Light-coloured sphere in the water model."],["Carbon atom (C)","Dark sphere at the centre of the carbon dioxide model."],["Covalent bond","A bond formed by sharing electron pairs."]],kind:"molecule"},
 filtration:{title:"Filtration: Separating an Insoluble Solid from a Liquid",subject:"CHEMISTRY",grade:"Class 6",info:"A schematic model of filtration shows a mixture passing through filter paper in a funnel. The insoluble solid remains as residue, while the liquid that passes through is collected as filtrate.",facts:["Filtration separates an insoluble solid from a liquid using a porous filter medium.","The solid left on the filter paper is called the residue.","The liquid that passes through the filter paper is called the filtrate."],labels:[["Mixture","The liquid containing suspended, insoluble solid particles."],["Filter funnel","Supports the filter paper and directs the liquid into the receiving vessel."],["Filter paper","Porous material that allows liquid to pass while retaining suitable solid particles."],["Residue","Insoluble solid retained on the filter paper."],["Filtrate","Liquid collected after passing through the filter paper."],["Receiving beaker","Vessel that collects the filtrate."]],kind:"filtration"},
 cell:{title:"Plant Cell: Structure and Organelles",subject:"BIOLOGY",grade:"Class 8",info:"A schematic cutaway of a plant cell shows its rigid cell wall, cell membrane, cytoplasm, nucleus, large central vacuole and selected organelles. The model is simplified and not to scale.",facts:["The cell wall provides support and protection; the cell membrane controls movement of substances into and out of the cell.","The nucleus contains genetic material and helps regulate cell activities.","Chloroplasts contain chlorophyll; the large central vacuole contains cell sap."],labels:[["Cell wall","Rigid outer covering that supports and protects the plant cell."],["Cell membrane","Selectively permeable boundary just inside the cell wall."],["Cytoplasm","Jelly-like material in which cell organelles are present."],["Nucleus","Contains chromosomes and controls many cell activities."],["Nucleolus","Dense region inside the nucleus involved in ribosome production."],["Large central vacuole","Contains cell sap and helps maintain turgidity."],["Chloroplast","Contains chlorophyll and is the site of photosynthesis."],["Mitochondrion","Site of aerobic cellular respiration and ATP release."],["Endoplasmic reticulum","Membrane network involved in synthesis and transport of materials."],["Ribosomes","Sites of protein synthesis."]],kind:"cell"},
 heart:{title:"Human Heart: Four Chambers and Blood Flow",subject:"BIOLOGY",grade:"Class 7",info:"An anterior schematic view of the four-chambered human heart. The viewer's left corresponds to the person's right. Blue indicates blood low in oxygen and red indicates blood rich in oxygen; these colours represent blood oxygenation, not the actual colour of blood.",facts:["The right atrium receives deoxygenated blood from the body through the venae cavae.","The right ventricle pumps blood to the lungs through the pulmonary artery; pulmonary veins return oxygenated blood to the left atrium.","The left ventricle pumps oxygenated blood to the body through the aorta."],labels:[["Right atrium","Receives deoxygenated blood from the body; appears on the viewer's left in an anterior view."],["Left atrium","Receives oxygenated blood from the lungs."],["Right ventricle","Pumps deoxygenated blood to the lungs."],["Left ventricle","Pumps oxygenated blood to the body; has the thickest wall."],["Venae cavae","Superior and inferior vena cava return blood from the body to the right atrium."],["Pulmonary artery","Carries deoxygenated blood from the right ventricle to the lungs."],["Pulmonary veins","Carry oxygenated blood from the lungs to the left atrium."],["Aorta","Carries oxygenated blood from the left ventricle to the body."],["Septum","Wall separating the right and left sides of the heart."],["Valves","Help prevent the backward flow of blood."]],kind:"heart"},
 lungs:{title:"Human Respiratory System",subject:"BIOLOGY",grade:"Class 7",info:"A schematic front view shows the trachea, bronchi, lungs and diaphragm. The inset highlights alveoli, where exchange of oxygen and carbon dioxide takes place between air and blood.",facts:["Air passes through the trachea, bronchi and smaller bronchioles to reach the alveoli.","Gas exchange occurs across the thin walls of alveoli and surrounding capillaries.","During inhalation the diaphragm contracts and flattens; during exhalation it relaxes and becomes dome-shaped."],labels:[["Trachea","Windpipe supported by C-shaped cartilage rings."],["Bronchi","Two main branches of the trachea, one entering each lung."],["Bronchioles","Smaller branching air passages inside the lungs."],["Alveoli","Tiny air sacs surrounded by capillaries; site of gas exchange."],["Right lung","Has three lobes in humans."],["Left lung","Has two lobes and a cardiac notch to accommodate the heart."],["Diaphragm","Dome-shaped muscle below the lungs that helps ventilation."]],kind:"lungs"},
 water:{title:"The Water Cycle",subject:"BIOLOGY",grade:"Class 7",info:"A simplified landscape cross-section follows water through evaporation, condensation, precipitation, surface runoff and infiltration. Solar energy drives much of the cycle.",facts:["Evaporation changes liquid water into water vapour; transpiration from plants also adds water vapour to the air.","Cooling water vapour condenses into tiny droplets that form clouds.","Precipitation returns water to Earth's surface; water may flow as runoff or infiltrate the ground."],labels:[["Evaporation","Liquid water changes into water vapour due to heat energy."],["Condensation","Water vapour cools and changes into tiny liquid droplets."],["Precipitation","Water falls from clouds as rain, snow or other forms."],["Collection","Water gathers in rivers, lakes, oceans and other water bodies."],["Surface runoff","Water flows over the land towards streams, rivers and water bodies."],["Infiltration","Water enters and moves into the soil."]],kind:"water"}
};

const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.42,metalness:.08,...extra});
function label(text,color="#eaf7ff"){
 const c=document.createElement("canvas");c.width=1024;c.height=256;const ctx=c.getContext("2d");
 ctx.clearRect(0,0,c.width,c.height);
 const pad=18,r=30,w=c.width-pad*2,h=c.height-pad*2;
 ctx.beginPath();ctx.moveTo(pad+r,pad);ctx.arcTo(pad+w,pad,pad+w,pad+h,r);ctx.arcTo(pad+w,pad+h,pad,pad+h,r);ctx.arcTo(pad,pad+h,pad,pad,r);ctx.arcTo(pad,pad,pad+w,pad,r);ctx.closePath();
 ctx.fillStyle="rgba(4,20,36,.94)";ctx.fill();ctx.strokeStyle="rgba(130,225,239,.95)";ctx.lineWidth=7;ctx.stroke();
 let size=76;ctx.font=`800 ${size}px Arial,sans-serif`;while(ctx.measureText(text).width>c.width-100&&size>34){size-=3;ctx.font=`800 ${size}px Arial,sans-serif`;}
 ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;ctx.shadowColor="rgba(0,0,0,.65)";ctx.shadowBlur=5;ctx.fillText(text,c.width/2,c.height/2);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));
 sprite.scale.set(1.25,.31,1);sprite.userData.isLabel=true;sprite.renderOrder=20;return sprite;
}
function tube(group,points,color,r=.012){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,48,r,8,false),new THREE.MeshBasicMaterial({color}));
 group.add(mesh);return mesh;
}
function callout(group,text,anchor,position,width=1.12){
 // Keep the model uncluttered: the readable HTML label guide carries the full names.
 // Small anchor markers and leader lines indicate the relevant structure without tiny 3D text.
 const a=new THREE.Vector3(...anchor),p=new THREE.Vector3(...position);
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,p]),new THREE.LineBasicMaterial({color:0xb7e7f2,transparent:true,opacity:.88,depthTest:false}));
 line.renderOrder=19;group.add(line);
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),new THREE.MeshBasicMaterial({color:0x7ce6d0,depthTest:false}));
 dot.position.copy(a);dot.renderOrder=20;dot.userData.labelText=text;group.add(dot);
 return dot;
}
function makeAtom(g){
 // Bohr-style school diagram of carbon-12: 6 protons, 6 neutrons and 6 electrons (2,4).
 // Shell circles are a teaching convention, not literal electron paths or measured orbital shapes.
 const nucleus=new THREE.Group();g.add(nucleus);
 const nucleons=[];
 for(let i=0;i<12;i++){
  const phi=Math.acos(1-2*(i+.5)/12),theta=Math.PI*(1+Math.sqrt(5))*i;
  nucleons.push([.19*Math.sin(phi)*Math.cos(theta),.19*Math.sin(phi)*Math.sin(theta),.19*Math.cos(phi)]);
 }
 nucleons.forEach((p,i)=>sphere(nucleus,.115,i<6?0xe95761:0x4b91db,...p));
 const shell=(radius)=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.012,10,96),new THREE.MeshBasicMaterial({color:0x78cce8}));g.add(ring);};
 shell(.48);shell(.88);
 const electron=(angle,radius)=>sphere(g,.065,0x54dfc2,radius*Math.cos(angle),radius*Math.sin(angle),.02);
 electron(0,.48);electron(Math.PI,.48);
 for(let i=0;i<4;i++)electron(i*Math.PI/2,.88);
 callout(g,"CARBON-12 NUCLEUS",[0,.12,.12],[-.75,.68,.2],.98);
 callout(g,"1st SHELL: 2 e⁻",[0,.48,.48],[.42,.78,.48],.92);
 callout(g,"2nd SHELL: 4 e⁻",[.62,0,.62],[.48,-.72,.5],1.02);
}
function makeCircuit(g){
 const baseMat=material(0x18334a),copper=material(0xd98b45,{metalness:.78,roughness:.28}),metal=material(0xc4d1dc),batteryMat=material(0x397fc2),dark=material(0x1b2c3c);
 const bulbGlass=new THREE.MeshPhysicalMaterial({color:0xffe8a6,emissive:0xffbd45,emissiveIntensity:.04,transparent:true,opacity:.58,roughness:.12});
 const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
 const cyl=(rt,rb,h,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,28),m);o.position.set(x,y,z);g.add(o);return o;};
 box(2.35,.055,1.22,baseMat,0,-.035,0);
 // Cell and raised positive terminal.
 cyl(.18,.18,.48,batteryMat,-.82,.26,0);cyl(.185,.185,.035,dark,-.82,.505,0);cyl(.065,.065,.07,copper,-.82,.55,0);
 box(.035,.10,.035,metal,-.82,.19,.205);box(.09,.025,.035,metal,-.82,.19,.205);box(.09,.025,.035,metal,-.82,.335,.205);
 // Working hinged key: when closed its metal arm touches both terminals.
 box(.45,.035,.30,material(0x28465e),0,.045,-.40);
 cyl(.055,.055,.075,copper,-.17,.115,-.40);cyl(.055,.055,.075,copper,.17,.115,-.40);
 const lever=new THREE.Group();lever.position.set(-.17,.15,-.40);g.add(lever);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.34,.045,.055),metal);arm.position.set(.17,0,0);lever.add(arm);
 const pivot=new THREE.Mesh(new THREE.SphereGeometry(.06,18,14),copper);pivot.position.set(-.17,.15,-.40);g.add(pivot);
 // Bulb, screw contact and filament.
 cyl(.15,.17,.10,dark,.82,.11,0);cyl(.105,.105,.19,metal,.82,.245,0);
 for(let i=0;i<3;i++)cyl(.11,.11,.018,copper,.82,.19+i*.05,0);
 const globe=new THREE.Mesh(new THREE.SphereGeometry(.17,28,24),bulbGlass);globe.position.set(.82,.47,0);g.add(globe);
 tube(g,[[.82,.32,0],[.77,.43,0],[.82,.52,0],[.87,.43,0]],0xd98b45,.012);
 // Series wiring: cell positive -> key -> bulb -> cell negative.
 tube(g,[[-.82,.55,0],[-.82,.67,-.40],[-.17,.24,-.40]],0xe65d58,.022);
 tube(g,[[.17,.19,-.40],[.48,.23,-.40],[.82,.29,-.22],[.82,.29,0]],0xe65d58,.022);
 tube(g,[[.82,.29,0],[.82,.64,.54],[0,.64,.58],[-.82,.19,.205]],0x4f9be8,.022);
 const componentText=(txt,pos,scale=.16)=>{
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=128;const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,512,128);ctx.font="bold 74px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f4fbff";ctx.fillText(txt,256,66);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:true,depthWrite:false}));
  sprite.scale.set(scale,scale*.25,1);sprite.position.set(...pos);sprite.renderOrder=2;g.add(sprite);
 };
 callout(g,"BATTERY",[-.82,.34,.21],[-.62,.72,.34],.72);callout(g,"KEY",[0,.14,-.20],[0,.62,.34],.52);callout(g,"BULB",[.82,.43,.18],[.62,.72,.34],.56);
 const glow=new THREE.PointLight(0xffc35b,0,.9);glow.position.set(.82,.52,0);g.add(glow);
 g.userData={kind:"circuit",bulbMaterial:bulbGlass,bulbGlow:glow,lever,circuitOn:true};setCircuitState(true,g);
}
function makeMagnetic(g){
 // Bar magnet: red North pole on the left, blue South pole on the right.
 const magnet=new THREE.Mesh(new THREE.BoxGeometry(1.5,.34,.38),material(0x263f58,{metalness:.25}));g.add(magnet);
 const north=new THREE.Mesh(new THREE.BoxGeometry(.75,.36,.4),material(0xd94e55));north.position.x=-.375;g.add(north);
 const south=new THREE.Mesh(new THREE.BoxGeometry(.75,.36,.4),material(0x397fd0));south.position.x=.375;g.add(south);
 // Pole labels sit directly on the front faces of their respective magnet halves.
 const poleTag=(txt,pos)=>{const t=label(txt);t.scale.set(.34,.19,1);t.position.set(...pos);g.add(t);};
 poleTag("N",[-.38,0,.215]);poleTag("S",[.38,0,.215]);
 // Each field line is a complete closed loop: outside N -> S, inside S -> N.
 const arrow=(position,direction)=>{
  const head=new THREE.Mesh(new THREE.ConeGeometry(.026,.095,12),new THREE.MeshBasicMaterial({color:0xb8f4ff}));
  head.position.set(...position);
  // Cone's local +Y axis is rotated to point along the path direction.
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...direction).normalize());
  g.add(head);
 };
 for(let i=0;i<4;i++){
  const lift=.43+i*.19,depth=(i-1.5)*.075;
  const top=[[-.75,0,depth],[-.88,lift*.72,depth],[-.58,lift,depth],[0,lift+.08,depth],[.58,lift,depth],[.88,lift*.72,depth],[.75,0,depth],[.48,-.035,depth],[0,-.045,depth],[-.48,-.035,depth],[-.75,0,depth]];
  tube(g,top,0x62d9f2,.009);
  // Upper outside segment points left-to-right; inside segment points right-to-left.
  arrow([.36,lift+.035,depth],[1,0,0]);
  arrow([-.25,-.045,depth],[-1,0,0]);
  const lower=[[-.75,0,depth],[-.88,-lift*.72,depth],[-.58,-lift,depth],[0,-lift-.08,depth],[.58,-lift,depth],[.88,-lift*.72,depth],[.75,0,depth],[.48,.035,depth],[0,.045,depth],[-.48,.035,depth],[-.75,0,depth]];
  tube(g,lower,0x62d9f2,.009);
  // Lower outside segment points left-to-right; lower internal return points right-to-left.
  arrow([.36,-lift-.035,depth],[1,0,0]);
  arrow([-.25,.045,depth],[-1,0,0]);
 }
}function makeRefraction(g){
 // Parallel-sided glass slab: ray bends towards the normal on entry and away on exit.
 const glassMat=new THREE.MeshPhysicalMaterial({color:0x75c9ef,transparent:true,opacity:.18,roughness:.08,metalness:0,side:THREE.DoubleSide});
 const slab=new THREE.Mesh(new THREE.BoxGeometry(1.18,.9,.42),glassMat);g.add(slab);
 const edges=new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry),new THREE.LineBasicMaterial({color:0x8fe5ff}));g.add(edges);
 // Incident 26°; refracted about 14°; emergent ray parallel to incident (schematic).
 tube(g,[[-1.22,.55,.28],[-.59,.24,.28]],0xffc95e,.022);
 tube(g,[[-.59,.24,.28],[.59,-.06,.28]],0xffc95e,.022);
 tube(g,[[.59,-.06,.28],[1.22,-.37,.28]],0xffc95e,.022);
 const normal=(x,y)=>{const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x-.34,y,.34),new THREE.Vector3(x+.34,y,.34)]),new THREE.LineDashedMaterial({color:0xe7f5ff,dashSize:.06,gapSize:.04}));line.computeLineDistances();g.add(line);};
 // A normal is perpendicular to the vertical side face, hence horizontal here.
 normal(-.59,.24);normal(.59,-.06);
 callout(g,"GLASS SLAB",[0,.38,.20],[0,.90,.28],.92);
 callout(g,"NORMAL",[-.59,.24,.34],[-.48,.72,.42],.58);
 callout(g,"INCIDENT RAY",[-.92,.40,.28],[-.58,.10,.40],.82);
 callout(g,"EMERGENT RAY",[.92,-.22,.28],[.58,-.62,.40],.84);
}function makeCell(g){
 // Cutaway plant cell: rigid, rounded-rectangular cell wall with a visible
 // membrane and distinct organelles arranged in the cytoplasm.
 const rounded=(w,h,r)=>{
  const s=new THREE.Shape();
  s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
  s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
  s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
  s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s;
 };
 const plate=(w,h,r,d,mat,x=0,y=0,z=0)=>{
  const geo=new THREE.ExtrudeGeometry(rounded(w,h,r),{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.025,curveSegments:10});
  geo.translate(0,0,-d/2);
  const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);g.add(mesh);return mesh;
 };
 // Thick cellulose wall and the thinner plasma membrane just inside it.
 plate(2.25,1.55,.22,.72,material(0x70bd69,{transparent:true,opacity:.24,side:THREE.DoubleSide}));
 plate(2.13,1.43,.19,.66,material(0x9be58b,{transparent:true,opacity:.10,side:THREE.DoubleSide}));
 plate(2.08,1.38,.17,.58,material(0x55c5a2,{transparent:true,opacity:.10,side:THREE.DoubleSide}));
 // Cytoplasm is a subtle interior volume, leaving the organelles visible.
 plate(2.02,1.32,.15,.48,material(0xb7df8d,{transparent:true,opacity:.08,side:THREE.DoubleSide}),0,0,.015);
 // Large central vacuole with a distinct tonoplast boundary.
 plate(1.02,1.02,.19,.34,material(0x55b9e8,{transparent:true,opacity:.35,side:THREE.DoubleSide}),.30,-.015,.02);
 plate(.96,.96,.17,.30,material(0x9bdcf5,{transparent:true,opacity:.16,side:THREE.DoubleSide}),.30,-.015,.035);
 // Nucleus and nucleolus, positioned to one side of the vacuole.
 const nucleus=new THREE.Mesh(new THREE.SphereGeometry(.235,32,24),material(0x9870cf));nucleus.scale.set(1,1,.72);nucleus.position.set(-.66,.27,.06);g.add(nucleus);
 const nucleolus=new THREE.Mesh(new THREE.SphereGeometry(.085,24,18),material(0x573b91));nucleolus.position.set(-.61,.27,.205);g.add(nucleolus);
 // Rough and smooth endoplasmic reticulum: folded membranes around nucleus.
 const tube=(points,r,color)=>{
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,48,r,8,false),material(color));g.add(mesh);return mesh;
 };
 for(let i=0;i<4;i++){
  const y=.52-i*.105, x=-.68;
  tube([[x-.29,y,.12],[x-.20,y+.055,.12],[x-.08,y-.025,.12],[x+.03,y+.035,.12],[x+.12,y-.045,.12]],.018,0x8c6acb);
 }
 for(let i=0;i<3;i++){
  const y=.47-i*.10;
  tube([[-.91,y,.02],[-.84,y-.05,.02],[-.76,y+.04,.02],[-.67,y-.035,.02],[-.58,y+.035,.02]],.014,0x57b9a2);
 }
 // Chloroplasts (plastids): green oval bodies with visible thylakoid/grana stacks.
 const chlorPositions=[[-.83,-.43],[-.22,-.54],[-.91,.13],[.91,.48],[.91,-.48]];
 chlorPositions.forEach(([x,y],i)=>{
  const z=.12;
  const body=new THREE.Mesh(new THREE.SphereGeometry(.115,24,18),material(0x269b58));
  body.scale.set(1.45,.72,.72);body.position.set(x,y,z);g.add(body);
  for(let k=-1;k<=1;k++){
   const stack=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.105,12),material(0x9add70));
   stack.rotation.z=Math.PI/2;stack.position.set(x+k*.055,y,z+.075);g.add(stack);
  }
 });
 // Mitochondria: elongated double-membrane bodies with folded cristae.
 [[-.17,.53],[.83,-.08],[-.92,-.12]].forEach(([x,y])=>{
  const body=new THREE.Mesh(new THREE.SphereGeometry(.105,24,18),material(0xe69a4f));
  body.scale.set(1.7,.72,.72);body.position.set(x,y,.17);g.add(body);
  tube([[x-.13,y,.235],[x-.07,y+.035,.24],[x-.01,y-.035,.24],[x+.05,y+.035,.24],[x+.13,y,.235]],.012,0x8b4d35);
 });
 // Small lysosomes/vesicles in the cytoplasm.
 [[-.42,-.48,.17],[.02,.49,.17],[.72,.23,.17],[-.98,.40,.17]].forEach(p=>{
  const v=new THREE.Mesh(new THREE.SphereGeometry(.045,16,12),material(0xd9a2d9));v.position.set(...p);g.add(v);
 });
 // Numerous tiny ribosomes, including dots on rough ER and free in cytoplasm.
 const riboMat=material(0x4b5360);
 const ribosomes=[[-.96,.57,.20],[-.84,.62,.20],[-.72,.59,.20],[-.60,.62,.20],[-.49,.57,.20],
 [-.95,.49,.20],[-.82,.48,.20],[-.69,.49,.20],[-.56,.48,.20],
 [-.48,-.28,.20],[-.35,-.48,.20],[-.08,-.58,.20],[.64,.59,.20],[.76,.58,.20],
 [.98,.31,.20],[.98,-.29,.20],[-.99,-.36,.20],[-.72,-.58,.20],[.50,-.59,.20]];
 ribosomes.forEach(p=>{const r=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),riboMat);r.position.set(...p);g.add(r);});
 // Clear callouts for the major plant-cell structures.
 callout(g,"CELL WALL",[-1.08,.56,.20],[-.62,1.02,.30],.82);
 callout(g,"CELL MEMBRANE",[-.99,-.52,.24],[-.58,-.98,.32],1.00);
 callout(g,"CYTOPLASM",[-.30,-.05,.24],[.30,-.98,.32],.76);
 callout(g,"NUCLEUS",[-.66,.27,.22],[-.62,.72,.30],.62);
 callout(g,"LARGE VACUOLE",[.30,-.02,.22],[.52,.72,.30],.88);
 callout(g,"CHLOROPLAST",[.91,.48,.20],[.62,.36,.30],.82);
 callout(g,"MITOCHONDRION",[-.17,.53,.22],[.36,1.02,.32],.92);

}

function sphere(g,r,color,x,y,z,scale=[1,1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),material(color));m.position.set(x,y,z);m.scale.set(...scale);g.add(m);return m;}
function rod(g,a,b,r,color){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(B,A);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),16),material(color));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(m);return m;}
function makeMotor(g){
 // Simplified functional cutaway of a DC motor: field poles, rotating armature,
 // axle, split-ring commutator and carbon brushes.
 const pole=(x,c,tag)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.34,1.02,.52),material(c));p.position.set(x,0,0);g.add(p);callout(g,tag,[x,0,.28],[x,.72,.48],.48);};
 pole(-.82,0xd94e55,"N POLE");pole(.82,0x397fd0,"S POLE");
 const coil=new THREE.Group();g.add(coil);
 const pts=[[-.38,-.42,.18],[.38,-.42,.18],[.38,.42,.18],[-.38,.42,.18],[-.38,-.42,.18]];
 tube(coil,pts,0xd99b48,.035);
 tube(coil,[[-.38,-.42,-.18],[.38,-.42,-.18],[.38,.42,-.18],[-.38,.42,-.18],[-.38,-.42,-.18]],0xd99b48,.035);
 rod(g,[0,-.82,0],[0,.82,0],.045,0xcbd8e5);
 // Split-ring commutator and brushes are mounted on the axle.
 const ring1=new THREE.Mesh(new THREE.TorusGeometry(.19,.045,12,48,Math.PI),material(0xd98b45,{metalness:.7}));
 ring1.position.y=-.60;ring1.rotation.x=Math.PI/2;g.add(ring1);
 const ring2=ring1.clone();ring2.rotation.z=Math.PI;ring2.material=material(0xc97836,{metalness:.7});g.add(ring2);
 rod(g,[-.34,-.60,.18],[-.16,-.60,.18],.045,0x303943);
 rod(g,[.34,-.60,.18],[.16,-.60,.18],.045,0x303943);
 callout(g,"ARMATURE COIL",[.30,.35,.2],[.72,.86,.35],.88);
 callout(g,"AXLE",[0,.78,.05],[.38,1.08,.22],.48);
 callout(g,"SPLIT-RING COMMUTATOR",[0,-.62,.25],[.48,-.82,.35],1.02);
 callout(g,"CARBON BRUSHES",[-.25,-.60,.2],[-.48,-.82,.35],.90);
 g.userData.kind="motor";g.userData.rotatingPart=coil;
}
function makeEye(g){
 // Sagittal cutaway: the near half is removed so internal structures remain visible.
 const shellGeo=()=>new THREE.SphereGeometry(.78,64,48,Math.PI,Math.PI,0,Math.PI);
 const sclera=new THREE.Mesh(shellGeo(),material(0xe8edf0,{roughness:.3,side:THREE.DoubleSide}));
 sclera.scale.set(1.18,.92,.78);g.add(sclera);
 const choroid=new THREE.Mesh(new THREE.SphereGeometry(.72,64,48,Math.PI,Math.PI,0,Math.PI),material(0x8f354b,{side:THREE.DoubleSide}));
 choroid.scale.set(1.18,.92,.78);g.add(choroid);
 const retina=new THREE.Mesh(new THREE.SphereGeometry(.685,64,48,Math.PI,Math.PI,0,Math.PI),material(0xe5a34d,{side:THREE.DoubleSide}));
 retina.scale.set(1.18,.92,.78);g.add(retina);
 const vitreous=new THREE.Mesh(new THREE.SphereGeometry(.62,48,36),material(0x8bd5e8,{transparent:true,opacity:.20,side:THREE.DoubleSide}));
 vitreous.scale.set(1.08,.82,.67);g.add(vitreous);
 // Front of eye is x-negative. Transparent cornea, iris and pupil are shown in section.
 const cornea=new THREE.Mesh(new THREE.SphereGeometry(.34,40,32,0,Math.PI*2,0,Math.PI),new THREE.MeshPhysicalMaterial({color:0x8ed9ed,transparent:true,opacity:.42,roughness:.08,clearcoat:1,side:THREE.DoubleSide}));
 cornea.scale.set(.34,.76,.76);cornea.position.set(-.86,0,.02);cornea.rotation.z=Math.PI/2;g.add(cornea);
 const iris=new THREE.Mesh(new THREE.TorusGeometry(.235,.065,16,64),material(0x4b8d78));iris.position.set(-.55,0,.10);iris.rotation.y=Math.PI/2;g.add(iris);
 const pupil=new THREE.Mesh(new THREE.CircleGeometry(.16,48),material(0x101b2a));pupil.position.set(-.535,0,.18);pupil.rotation.y=Math.PI/2;g.add(pupil);
 const lens=new THREE.Mesh(new THREE.SphereGeometry(.24,48,32),material(0xc9e8ef,{transparent:true,opacity:.78,roughness:.12}));
 lens.scale.set(.48,1,1);lens.position.set(-.27,0,.12);g.add(lens);
 // Ciliary body and suspensory ligaments.
 const ciliary=new THREE.Mesh(new THREE.TorusGeometry(.31,.045,12,64),material(0xb48a5a));ciliary.position.set(-.28,0,.08);ciliary.rotation.y=Math.PI/2;g.add(ciliary);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,y=Math.cos(a)*.30,z=.12+Math.sin(a)*.30;tube(g,[[-.47,y,z],[-.37,y*.78,z*.82],[-.28,y*.55,z*.65]],0xd6d9b8,.009);}
 // Optic nerve exits posteriorly; fovea is a small region on the retina.
 rod(g,[.78,0,-.02],[1.28,0,-.02],.13,0xe7c39a);
 sphere(g,.055,0xf2c36f,.73,.10,.28,[1,.65,.55]);
 callout(g,"CORNEA",[-1.02,.08,.12],[-1.12,.58,.24],.72);
 callout(g,"IRIS",[-.58,.22,.20],[-.72,.94,.24],.48);
 callout(g,"PUPIL",[-.54,0,.25],[-.34,.76,.28],.55);
 callout(g,"LENS",[-.27,.10,.30],[.32,.76,.32],.52);
 callout(g,"RETINA",[.42,.42,.12],[.78,.88,.22],.62);
 callout(g,"OPTIC NERVE",[1.08,-.04,.02],[1.02,-.54,.18],.88);
 callout(g,"VITREOUS HUMOUR",[.12,-.28,.26],[.40,-.88,.32],1.04);
 callout(g,"CILIARY MUSCLE",[-.28,.25,.18],[-.72,-.62,.28],.88);
 callout(g,"SUSPENSORY LIGAMENTS",[-.38,.18,.20],[-1.02,-.24,.28],1.02);
}
function makeMolecule(g){
 // Ball-and-stick teaching models: bent H2O (~104.5°), O2 and linear CO2.
 const atom=(x,y,z,r,c)=>sphere(g,r,c,x,y,z);
 const bond=(a,b,r=.045)=>rod(g,a,b,r,0xd8e4ef);
 // Water: central oxygen with two hydrogens at 104.5°.
 const O=[-.78,.18,0],H1=[-1.033,-.016,.02],H2=[-.527,-.016,.02];
 atom(...O,.20,0xe34f62);atom(...H1,.12,0xf1f5f9);atom(...H2,.12,0xf1f5f9);
 bond([-1.00,.01,.02],[-.91,.08,.02]);bond([-.65,.01,.02],[-.73,.08,.02]);
 callout(g,"WATER · H₂O",[-.78,.42,0],[-.78,.72,.18],.86);
 // Oxygen molecule: two oxygen atoms joined by a double bond.
 atom(.02,.12,0,.17,0xe34f62);atom(.38,.12,0,.17,0xe34f62);
 bond([.16,.12,.02],[.24,.12,.02],.035);bond([.16,.12,.10],[.24,.12,.10],.025);
 callout(g,"OXYGEN · O₂",[.20,.34,0],[.18,.48,.18],.78);
 // Carbon dioxide: linear O=C=O with two double bonds.
 atom(1.05,.12,0,.17,0x424b59);atom(.70,.12,0,.14,0xe34f62);atom(1.40,.12,0,.14,0xe34f62);
 bond([.83,.12,.02],[.92,.12,.02],.035);bond([.83,.12,.10],[.92,.12,.10],.025);
 bond([1.18,.12,.02],[1.27,.12,.02],.035);bond([1.18,.12,.10],[1.27,.12,.10],.025);
 callout(g,"CARBON DIOXIDE · CO₂",[1.05,.35,0],[.78,.96,.18],.98);
}
function makeIonic(g){
 // Rock-salt (NaCl) structure: alternating Na+ and Cl- ions in a cubic lattice.
 const spacing=.34;
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
  const sodium=(Math.abs(x+y+z)%2===0);
  sphere(g,sodium?.095:.125,sodium?0x77a9e8:0x63c78d,x*spacing,y*spacing,z*spacing);
 }
 callout(g,"Na⁺",[-.34,.34,.34],[-.82,.86,.48],.42);
 callout(g,"Cl⁻",[0,0,0],[.62,.74,.48],.42);
 callout(g,"ALTERNATING IONIC LATTICE",[.34,-.34,.34],[.42,-.72,.48],.98);
}
function makeFiltration(g){
 // Conceptual filtration apparatus: insoluble residue remains on filter paper; filtrate collects below.
 const glass=material(0x9bd9ed,{transparent:true,opacity:.22,roughness:.12,side:THREE.DoubleSide});
 const beakerBody=new THREE.Mesh(new THREE.CylinderGeometry(.38,.34,.62,40,1,true),glass);beakerBody.position.set(-.82,-.45,0);g.add(beakerBody);
 const mixture=new THREE.Mesh(new THREE.CylinderGeometry(.34,.31,.30,40),material(0x87939a,{transparent:true,opacity:.82}));mixture.position.set(-.82,-.57,0);g.add(mixture);
 // Funnel bowl and stem. The inverted cone represents the sloping filter paper inside the funnel.
 const funnel=new THREE.Mesh(new THREE.CylinderGeometry(.60,.12,.48,48,1,true),material(0x9bd9ed,{transparent:true,opacity:.28,side:THREE.DoubleSide}));funnel.position.set(.02,.38,0);g.add(funnel);
 const paper=new THREE.Mesh(new THREE.ConeGeometry(.54,.36,48,1,true),material(0xf3f5e8,{side:THREE.DoubleSide}));paper.scale.y=-1;paper.position.set(.02,.38,.015);g.add(paper);
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.56,24),glass);stem.position.set(.02,-.13,0);g.add(stem);
 const receiving=new THREE.Mesh(new THREE.CylinderGeometry(.34,.31,.62,40,1,true),glass);receiving.position.set(.02,-.80,0);g.add(receiving);
 const filtrate=new THREE.Mesh(new THREE.CylinderGeometry(.30,.29,.18,40),material(0x66b8e8,{transparent:true,opacity:.78}));filtrate.position.set(.02,-1.00,0);g.add(filtrate);
 // Solid particles are shown above/on the paper as retained residue.
 for(let i=0;i<9;i++){const a=i*2.399,r=.08+(i%3)*.055;sphere(g,.035,0x7b6554,.02+Math.cos(a)*r,.55+Math.sin(a)*r,.08);}
 tube(g,[[-.46,-.30,.05],[-.28,-.05,.05],[-.12,.20,.05]],0x9bd9ed,.018);
 callout(g,"MIXTURE",[-.82,-.35,.22],[-1.18,.02,.32],.70);
 callout(g,"FILTER FUNNEL",[.02,.48,.18],[-.18,.95,.32],.90);
 callout(g,"FILTER PAPER",[.02,.48,.24],[.60,.70,.36],.88);
 callout(g,"RESIDUE",[.02,.58,.10],[-.65,.84,.30],.62);
 callout(g,"FILTRATE",[.02,-.98,.22],[.52,-.98,.34],.70);
 callout(g,"RECEIVING BEAKER",[.02,-.78,.20],[-.48,-1.18,.32],1.02);
}
function makeHeart(g){
 // Anterior four-chamber teaching cutaway; viewer-left is anatomical right.
 // A heart-shaped myocardium outline frames the four chambers; blue = deoxygenated,
 // red = oxygenated blood. All proportions are schematic, not anatomical scale.
 const outline=new THREE.Shape();
 outline.moveTo(0,-1.18);
 outline.bezierCurveTo(-.25,-.98,-.98,-.48,-.98,.24);
 outline.bezierCurveTo(-.98,.85,-.42,1.05,0,.60);
 outline.bezierCurveTo(.42,1.05,.98,.85,.98,.24);
 outline.bezierCurveTo(.98,-.48,.25,-.98,0,-1.18);
 const myocardium=new THREE.Mesh(new THREE.ExtrudeGeometry(outline,{depth:.24,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.05,bevelThickness:.05}),material(0x963c4b,{roughness:.65}));
 myocardium.position.z=-.30;g.add(myocardium);
 const borderPoints=outline.getPoints(80).map(p=>new THREE.Vector3(p.x,p.y,.38));
 const borderCurve=new THREE.CatmullRomCurve3(borderPoints,true);
 const myocardiumBorder=new THREE.Mesh(new THREE.TubeGeometry(borderCurve,120,.045,10,true),material(0xe17b83));
 g.add(myocardiumBorder);
 const chamber=(x,y,sx,sy,color)=>sphere(g,.36,color,x,y,.08,[sx,sy,.72]);
 chamber(-.38,.42,.82,.76,0x397fd0);chamber(.38,.42,.82,.76,0xd94e55);
 chamber(-.37,-.30,.92,1.28,0x397fd0);chamber(.37,-.30,.92,1.28,0xd94e55);
 // Interventricular/interatrial septum and schematic AV valves.
 rod(g,[0,.70,.18],[0,-.88,.18],.055,0xf3e4cf);
 sphere(g,.10,0xe8d6c4,-.38,.02,.25,[1.25,.65,.55]);sphere(g,.10,0xe8d6c4,.38,.02,.25,[1.25,.65,.55]);
 // Superior and inferior vena cava enter the right atrium.
 tube(g,[[-.48,1.18,0],[-.48,.90,0],[-.48,.68,0],[-.43,.56,0]],0x397fd0,.10);
 tube(g,[[-.70,-1.12,0],[-.70,-.72,0],[-.67,-.18,0],[-.55,.25,0],[-.45,.48,0]],0x397fd0,.09);
 // Pulmonary artery leaves the right ventricle and carries blood to the lungs.
 tube(g,[[-.38,-.55,.02],[-.38,-.18,.02],[-.48,.10,.02],[-.70,.32,.02],[-.94,.48,.02]],0x397fd0,.085);
 // Pulmonary veins return oxygenated blood from lungs to the left atrium.
 tube(g,[[.94,.56,0],[.72,.55,0],[.52,.50,0]],0xd94e55,.07);
 tube(g,[[.94,.20,0],[.72,.32,0],[.52,.40,0]],0xd94e55,.07);
 // Aorta leaves the left ventricle and arches to the systemic circulation.
 tube(g,[[.38,-.12,.02],[.42,.18,.02],[.48,.58,.02],[.42,.92,.02],[.18,1.22,.02],[-.12,1.20,.02],[-.22,.92,.02]],0xd94e55,.11);
 callout(g,"RIGHT ATRIUM",[-.43,.45,.30],[-.48,.72,.48],.88);
 callout(g,"LEFT ATRIUM",[.43,.45,.30],[.48,.72,.48],.82);
 callout(g,"RIGHT VENTRICLE",[-.38,-.30,.30],[-.50,-.68,.48],.96);
 callout(g,"LEFT VENTRICLE",[.38,-.30,.30],[.50,-.68,.48],.94);
 callout(g,"AORTA",[.30,1.15,.10],[.48,1.12,.48],.58);
 callout(g,"VENA CAVA",[-.48,1.02,.10],[-.48,1.12,.48],.72);
 callout(g,"PULMONARY ARTERY",[-.62,.22,.12],[-.50,.08,.48],.98);
 callout(g,"PULMONARY VEINS",[.72,.50,.12],[.50,.08,.48],.92);
}
function makeLungs(g){
 // Front view of respiratory system: trachea, branching bronchi, 3 right lobes,
 // 2 left lobes, pleural outline and diaphragm. Lung lobes are schematic.
 const airway=material(0xe8c58a,{roughness:.5});
 const trachea=new THREE.Mesh(new THREE.CylinderGeometry(.085,.10,.76,24),airway);trachea.position.set(0,.70,0);g.add(trachea);
 for(let i=0;i<7;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.092,.012,8,32),material(0xf4dfb2));ring.position.set(0,.40+i*.09,0);g.add(ring);}
 tube(g,[[0,.34,0],[-.18,.12,0],[-.38,-.02,0],[-.48,-.20,0]],0xe8c58a,.06);
 tube(g,[[0,.34,0],[.18,.12,0],[.38,-.02,0],[.48,-.20,0]],0xe8c58a,.06);
 for(const side of [-1,1])for(let i=0;i<3;i++){const y=-.20-i*.18;tube(g,[[side*.40,-.10,0],[side*.53,y,0],[side*.68,y-.10,0]],0xd7ad79,.024);}
 // Right lung has three lobes; left lung has two and a cardiac notch.
 sphere(g,.34,0xd9828d,-.56,-.22,0,[.88,1.08,.78]);
 sphere(g,.34,0xd9828d,-.55,-.55,0,[.88,.92,.78]);
 sphere(g,.34,0xd9828d,-.54,-.83,0,[.86,.72,.76]);
 sphere(g,.36,0xd9828d,.55,-.34,0,[.88,1.12,.78]);
 sphere(g,.36,0xd9828d,.55,-.72,0,[.84,.86,.76]);
 // Fissures distinguish lobes.
 tube(g,[[-.85,-.38,.25],[-.60,-.43,.28],[-.28,-.45,.22]],0xf5c0c2,.014);
 tube(g,[[-.84,-.68,.24],[-.60,-.72,.27],[-.28,-.74,.22]],0xf5c0c2,.014);
 tube(g,[[.28,-.50,.23],[.56,-.52,.27],[.84,-.50,.22]],0xf5c0c2,.014);
 // Domed diaphragm below both lungs.
 const diaphragm=new THREE.Mesh(new THREE.SphereGeometry(.78,48,24,0,Math.PI*2,0,Math.PI/2),material(0xe6c36e,{side:THREE.DoubleSide}));
 diaphragm.scale.set(1.15,.34,.72);diaphragm.position.set(0,-1.02,0);g.add(diaphragm);
 // Alveolar inset: terminal bronchiole and a small grape-like cluster.
 tube(g,[[.70,-.12,.12],[.88,-.20,.16],[1.02,-.30,.18]],0xd7ad79,.025);
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7;sphere(g,.065,0xe98d9a,1.04+Math.cos(a)*.10,-.32+Math.sin(a)*.10,.20);}
 callout(g,"TRACHEA",[0,.76,.08],[-.38,1.02,.16],.62);
 callout(g,"BRONCHI",[-.36,-.02,.08],[-.55,.24,.16],.58);
 callout(g,"BRONCHIOLES",[.72,-.18,.12],[1.02,.18,.28],.78);
 callout(g,"RIGHT LUNG",[-.58,-.50,.20],[-.52,-.56,.25],.70);
 callout(g,"LEFT LUNG",[.58,-.52,.20],[.52,-.56,.25],.68);
 callout(g,"DIAPHRAGM",[0,-1.02,.16],[.40,-1.02,.24],.80);
 callout(g,"ALVEOLI",[1.04,-.32,.25],[.62,.12,.32],.62);
}
function makeWater(g){
 // Water cycle cross-section: solar heating, evaporation, condensation,
 // precipitation, infiltration and surface runoff.
 sphere(g,.23,0xffc95e,-.92,.78,0);
 const ground=new THREE.Mesh(new THREE.BoxGeometry(2.25,.16,.72),material(0x527c48));ground.position.set(.05,-.83,0);g.add(ground);
 const ocean=new THREE.Mesh(new THREE.BoxGeometry(1.08,.22,.66),material(0x287fbd));ocean.position.set(-.48,-.66,.03);g.add(ocean);
 const mountain=new THREE.Mesh(new THREE.ConeGeometry(.52,.86,4),material(0x8d9b83));mountain.position.set(.78,-.35,-.02);mountain.rotation.y=Math.PI/4;g.add(mountain);
 const cloud=new THREE.Group();[[.28,.72,0],[.52,.82,0],[.78,.72,0],[.52,.64,0]].forEach(p=>sphere(cloud,.22,0xe8f1f6,...p,[1.25,.78,.9]));g.add(cloud);
 tube(g,[[-.48,-.46,.18],[-.42,-.08,.18],[-.28,.28,.18],[-.10,.50,.18]],0x55d5ed,.028);
 tube(g,[[.54,.48,.18],[.56,.18,.18],[.60,-.12,.18]],0x62b9ed,.025);
 for(let i=0;i<5;i++){const x=.38+i*.10;tube(g,[[x,.35,.22],[x-.04,.16,.22],[x-.08,-.02,.22]],0x6db9ef,.012);}
 tube(g,[[.98,-.48,.18],[.70,-.63,.18],[.28,-.68,.18],[-.12,-.68,.18]],0x55aee5,.025);
 tube(g,[[.40,-.82,.22],[.36,-1.02,.22],[.32,-1.12,.22]],0x55aee5,.018);
 callout(g,"EVAPORATION",[-.32,-.10,.2],[-.58,.22,.35],.82);
 callout(g,"CONDENSATION",[.52,.88,.10],[.48,1.10,.2],.88);
 callout(g,"PRECIPITATION",[.72,.10,.22],[.58,.22,.3],.86);
 callout(g,"COLLECTION / RUNOFF",[.10,-.68,.22],[.42,-1.08,.35],1.00);
 callout(g,"INFILTRATION",[.36,-.96,.22],[-.42,-.76,.35],.78);
}

function makeModel(kind){const g=new THREE.Group();g.userData.arExperimentRoot=true;g.userData.kind=kind;if(kind==="atom")makeAtom(g);else if(kind==="circuit")makeCircuit(g);else if(kind==="magnetic")makeMagnetic(g);else if(kind==="refraction")makeRefraction(g);else if(kind==="cell")makeCell(g);else if(kind==="motor")makeMotor(g);else if(kind==="eye")makeEye(g);else if(kind==="molecule")makeMolecule(g);else if(kind==="filtration")makeFiltration(g);else if(kind==="heart")makeHeart(g);else if(kind==="lungs")makeLungs(g);else if(kind==="water")makeWater(g);return g;}
function animateModel(time=0){
 // All teaching models remain still until the learner uses Rotate or drags the model.
 // No automatic animation: this prevents a second, moving-looking copy from being mistaken
 // for the selected static model.
}
function setCircuitState(on,target=model){if(!target||target.userData?.kind!=="circuit")return;target.userData.circuitOn=!!on;target.userData.bulbMaterial.emissiveIntensity=on?.95:.035;target.userData.bulbMaterial.emissive.setHex(on?0xffa92e:0x3b2b16);target.userData.bulbGlow.intensity=on?1.8:0;target.userData.lever.rotation.z=on?0:.55;}
function setup(){if(renderer&&renderer.domElement?.isConnected){stage.querySelectorAll("canvas").forEach((c,i)=>{if(c!==renderer.domElement)c.remove();});return;}stage.querySelectorAll("canvas").forEach(c=>c.remove());renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(stage.clientWidth,stage.clientHeight);renderer.setClearColor(0x000000,0);renderer.xr.enabled=true;renderer.domElement.dataset.arRenderer="primary";stage.appendChild(renderer.domElement);scene=new THREE.Scene();camera3d=new THREE.PerspectiveCamera(55,stage.clientWidth/stage.clientHeight,.01,30);scene.add(new THREE.HemisphereLight(0xffffff,0x34516b,2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(1,3,2);scene.add(light);changeModel();renderer.setAnimationLoop(time=>{animateModel(time);renderer.render(scene,camera3d);});window.addEventListener("resize",resize);window.addEventListener("orientationchange",()=>requestAnimationFrame(resize));}
function resize(){if(!renderer||!stage)return;const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera3d.aspect=w/h;camera3d.updateProjectionMatrix();}
let activeSubject="physics";const modelSelect=$("#modelSelect");const subjectGroups=[...modelSelect.querySelectorAll("optgroup")];function filterGallery(subject){activeSubject=subject;document.querySelectorAll(".subject-tab").forEach(b=>b.classList.toggle("active",b.dataset.subject===subject));const selectedGroup=subjectGroups.find(group=>group.label.toLowerCase()===subject);modelSelect.replaceChildren();if(selectedGroup){modelSelect.appendChild(selectedGroup);const first=selectedGroup.querySelector("option");if(first){modelSelect.value=first.value;changeModel();}}}
function disposeObject(root){
 if(root.parent)root.parent.remove(root);
 root.traverse(node=>{
  if(node.geometry)node.geometry.dispose();
  if(node.material)(Array.isArray(node.material)?node.material:[node.material]).forEach(mat=>{
   if(mat.map)mat.map.dispose();
   mat.dispose();
  });
 });
}
function changeModel(){
 if(!scene)return;
 // Remove every previous experiment root before constructing the next one.
 const oldRoots=scene.children.filter(o=>o.userData?.arExperimentRoot||o.name==="active-scientific-model");
 oldRoots.forEach(disposeObject);
 model=null;
 const id=$("#modelSelect").value,d=catalogue[id];
 if(!d)return;
 const next=makeModel(d.kind);
 next.name="active-scientific-model";
 next.userData.arExperimentRoot=true;
 next.userData.kind=d.kind;
 scene.add(next);
 model=next;
 model.position.set(0,0,-2);
 model.rotation.set(0,0,0);
 model.scale.setScalar(.55);
 // Defensive invariant: exactly one visible teaching-model root in the scene.
 scene.children.filter(o=>(o.userData?.arExperimentRoot||o.name==="active-scientific-model")&&o!==model).forEach(disposeObject);
 hint.hidden=true;
 $("#modelTitle").textContent=d.title;
 $("#modelInfo").textContent=d.info;
 $("#modelMeta").textContent=d.subject+"  •  "+d.grade;
 $("#modelFacts").innerHTML=d.facts.map(x=>"<li>"+x+"</li>").join("");
 const renderLabels=list=>{
  list.replaceChildren();
  (d.labels||[]).forEach(([name,meaning],index)=>{
   const li=document.createElement("li"),strong=document.createElement("strong"),span=document.createElement("span"),number=document.createElement("b");
   number.className="label-number";number.textContent=String(index+1);
   strong.textContent=name;span.textContent=meaning;li.append(number,strong,span);list.append(li);
  });
 };
 renderLabels($("#modelLabels"));renderLabels($("#arModelLabels"));
}
async function startAR(){if(session){status.textContent="An AR session is already running. Exit it before starting another.";return;}setup();if(previewStream){previewStream.getTracks().forEach(t=>t.stop());previewStream=null;}previewMode=false;camera.pause();camera.srcObject=null;camera.style.display="none";document.body.classList.remove("preview-active");stage.style.background="transparent";if(scene&&model){scene.children.filter(o=>(o.userData?.arExperimentRoot||o.name==="active-scientific-model")&&o!==model).forEach(o=>{scene.remove(o);o.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});});});if(model.parent!==scene)scene.add(model);model.visible=true;}if(!navigator.xr){status.textContent="WebXR AR is unavailable in this browser. Try Camera Preview.";return;}try{if(!await navigator.xr.isSessionSupported("immersive-ar")){status.textContent="This device/browser does not support immersive AR. Try Camera Preview.";return;}session=await navigator.xr.requestSession("immersive-ar",{requiredFeatures:["hit-test"],optionalFeatures:["local-floor","dom-overlay"],domOverlay:{root:document.body}});let refType=null;for(const candidate of ["local-floor","local"]){try{await session.requestReferenceSpace(candidate);refType=candidate;break;}catch(_){}}if(!refType)throw new Error("No supported local reference space was found.");renderer.xr.setReferenceSpaceType(refType);await renderer.xr.setSession(session);if(model){model.visible=true;model.position.set(0,0,-1.5);model.rotation.set(0,0,0);model.scale.setScalar(.55);}renderer.setClearColor(0x000000,0);refSpace=renderer.xr.getReferenceSpace();if(!refSpace)throw new Error("Three.js could not access the active AR reference space.");const viewer=await session.requestReferenceSpace("viewer");hitSource=await session.requestHitTestSource({space:viewer});const reticle=new THREE.Mesh(new THREE.RingGeometry(.08,.11,32),new THREE.MeshBasicMaterial({color:0x70edbd,side:THREE.DoubleSide}));reticle.rotation.x=-Math.PI/2;reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);let placed=true;const controller=renderer.xr.getController(0);scene.add(controller);const raycaster=new THREE.Raycaster();controller.addEventListener("select",()=>{if(model?.userData.kind==="circuit"){raycaster.setFromXRController(controller);if(raycaster.intersectObject(model.userData.lever).length){setCircuitState(!model.userData.circuitOn,model);status.textContent=model.userData.circuitOn?"Switch closed: bulb ON.":"Switch open: bulb OFF.";return;}}if(reticle.visible&&!placed){model.position.setFromMatrixPosition(reticle.matrix);model.quaternion.setFromRotationMatrix(reticle.matrix);model.scale.setScalar(.65);model.visible=true;placed=true;reticle.visible=false;status.textContent="Model placed once. Move around it to observe different sides.";}});renderer.setAnimationLoop((time,frame)=>{if(frame&&hitSource){const hits=frame.getHitTestResults(hitSource);if(hits.length&&!placed){const pose=hits[0].getPose(refSpace);reticle.visible=true;reticle.matrix.fromArray(pose.transform.matrix);}else reticle.visible=false;}animateModel(time);renderer.render(scene,camera3d);});session.addEventListener("end",()=>{session=null;hitSource=null;refSpace=null;reticle.visible=false;scene.remove(reticle);scene.remove(controller);if(model)model.visible=true;document.body.classList.remove("ar-active");$("#arLabelPanel").hidden=true;$("#toggleARLabels").setAttribute("aria-expanded","false");resize();renderer.setAnimationLoop(time=>{animateModel(time);renderer.render(scene,camera3d);});status.textContent="AR session ended.";$("#stopAR").disabled=true;});$("#stopAR").disabled=false;$("#placeModel").disabled=false;$("#rotateModel").disabled=false;hint.hidden=true;document.body.classList.add("ar-active");resize();status.textContent="Model is visible immediately. Move around it to explore; use Rotate Model if needed.";}catch(e){if(session){try{await session.end();}catch(_){}session=null;}hitSource=null;refSpace=null;if(model)model.visible=true;document.body.classList.remove("ar-active");resize();status.textContent="Could not start true surface AR: "+(e.message||"AR setup failed")+". Camera Preview remains available.";}}
async function startPreview(){setup();previewMode=true;try{previewStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});camera.srcObject=previewStream;await camera.play();document.body.classList.add("preview-active");camera.style.display="block";stage.style.background="transparent";hint.hidden=true;renderer.setAnimationLoop(time=>{animateModel(time);renderer.render(scene,camera3d);});model.position.set(0,0,-2);status.textContent="Camera preview shows a draggable 3D model overlay; it does not automatically detect surfaces.";$("#placeModel").disabled=false;$("#rotateModel").disabled=false;$("#stopAR").disabled=false;}catch(e){status.textContent="Camera access was not granted. Allow camera permission and reload.";}}
$("#modelSelect").addEventListener("change",changeModel);$("#startAR").addEventListener("click",startAR);$("#cameraMode").addEventListener("click",startPreview);$("#rotateModel").addEventListener("click",()=>{if(model)model.rotation.y+=Math.PI/4;});$("#placeModel").addEventListener("click",()=>{if(model){model.position.set(0,0,-2);model.rotation.set(0,0,0);status.textContent="Model reset to the view."; }});
$("#toggleARLabels").addEventListener("click",()=>{const panel=$("#arLabelPanel");panel.hidden=!panel.hidden;$("#toggleARLabels").setAttribute("aria-expanded",String(!panel.hidden));});
$("#hudRotate").addEventListener("click",()=>{if(model)model.rotation.y+=Math.PI/4;});
$("#hudReset").addEventListener("click",()=>{if(model){model.rotation.set(0,0,0);model.position.set(0,0,session?-1.5:-2);status.textContent="Model reset to its original view.";}});$("#closeARLabels").addEventListener("click",()=>{$("#arLabelPanel").hidden=true;$("#toggleARLabels").setAttribute("aria-expanded","false");});
$("#stopAR").addEventListener("click",async()=>{if(session)await session.end();if(previewStream){previewStream.getTracks().forEach(t=>t.stop());previewStream=null;}camera.style.display="none";document.body.classList.remove("ar-active","preview-active");$("#arLabelPanel").hidden=true;$("#toggleARLabels").setAttribute("aria-expanded","false");resize();previewMode=false;$("#stopAR").disabled=true;$("#placeModel").disabled=true;$("#rotateModel").disabled=true;hint.hidden=false;status.textContent="Experience ended.";});
document.querySelectorAll(".subject-tab").forEach(b=>b.addEventListener("click",()=>filterGallery(b.dataset.subject)));filterGallery("physics");setup();renderer.domElement.style.touchAction="none";renderer.domElement.addEventListener("pointerdown",e=>{if(!previewMode&&!session)return;dragging=true;lastX=e.clientX;lastY=e.clientY;dragStartX=e.clientX;dragStartY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);});renderer.domElement.addEventListener("pointermove",e=>{if(!dragging||!model)return;model.rotation.y+=(e.clientX-lastX)*.009;model.rotation.x+=(e.clientY-lastY)*.006;lastX=e.clientX;lastY=e.clientY;});renderer.domElement.addEventListener("pointerup",e=>{if(dragging&&model?.userData.kind==="circuit"&&Math.hypot(e.clientX-dragStartX,e.clientY-dragStartY)<8&&!session){const r=renderer.domElement.getBoundingClientRect(),p=new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),ray=new THREE.Raycaster();ray.setFromCamera(p,camera3d);if(ray.intersectObject(model.userData.lever).length)setCircuitState(!model.userData.circuitOn,model);}dragging=false;});renderer.domElement.addEventListener("pointercancel",()=>dragging=false);