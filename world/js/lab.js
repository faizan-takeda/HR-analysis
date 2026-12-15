/* Discovery lab. The molecular sculpture is illustrative. */
window.makeLab = function makeLab(){
  const T=THREE, set=new T.Group(), pi=Math.PI, tau=pi*2, up=new T.Vector3(0,1,0);
  const materials=new Map(), geometries=new Map();
  function material(c){
    if(typeof c!=='string') return c;
    if(!materials.has(c)) materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.44,metalness:.075}));
    return materials.get(c);
  }
  function lit(color,opacity=1){return new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})}
  function part(g,m,x,y,z,p=set){
    const mesh=new T.Mesh(g,material(m)); mesh.position.set(x,y,z);p.add(mesh);return mesh;
  }
  function group(x,y,z,p=set){ const g=new T.Group(); g.position.set(x,y,z);p.add(g);return g }
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,28,20);
  function box(x,y,z,w,h,d,m,p){
    const o=part(cube,m,x,y,z,p);o.scale.set(w,h,d);return o;
  }
  function cyl(x,y,z,r,h,m,p,bottom=r){
    let k=bottom/r;
    if(!geometries.has(k))geometries.set(k,new T.CylinderGeometry(1,k,1,48));
    const o=part(geometries.get(k),m,x,y,z,p);o.scale.set(r,h,r);return o;
  }
  function ball(x,y,z,r,m,p){const o=part(sphere,m,x,y,z,p);o.scale.setScalar(r);return o}
  function ring(x,y,z,r,t,m,p,arc=tau){
    let o=part(new T.TorusGeometry(r,t,8,90,arc),m,x,y,z,p);o.rotation.x=pi/2;return o
  }
  function beam(a,b,r,m,p){
    let v=new T.Vector3(...a),u=new T.Vector3(...b),c=v.clone().lerp(u,.5);
    let o=cyl(c.x,c.y,c.z,r,u.distanceTo(v),m,p);
    o.quaternion.setFromUnitVectors(up,u.sub(v).normalize());return o;
  }
  const snow='#f5fafb',ice='#d8e8ec',silver='#9fbcc6',slate='#385466', ink='#113d51',teal='#09898d',red='#e93b50';
  const light=lit('#faffff'), mint=lit('#71ffeb'), dim=lit('#67caf3',.33),dark=lit('#1f5160'), shadow=lit('#305064',.11);
  // White tile and overhead lighting
  box(0,-.08,1.4,12,.16,9.2,'#dbe8ec');
  for(let i=-4;i<=4;i++)box(i*1.25,.001,1.4,.006,.002,9.2,silver);
  for(let i=-2;i<=4;i++)box(0,.001,i*1.25,12,.002,.006,silver);
  box(0,4.66,1.4,12,.12,9.2,ice);
  box(0,4.22,-3.17,12,.76,.16,snow);
  box(0,.42,-3.17,12,.84,.18,snow);
  // Panoramic garden with soft tree canopies
  box(0,2,-7,22,10,.1,lit('#d6f5fe'));
  box(0,.3,-6.9,22,2,.1,lit('#cde5d3'));
  for(let i=-6;i<=6;i++){
    const x=i*1.22, y=2.21+.57*Math.cos(i*5), z=-5.67+.48*Math.sin(i*3);
    cyl(x,y*.5,z,.06,y,'#859785',set,.12);
    for(let j=-1;j<=1;j++){
      const leaf=ball(x+j*.43,y+.27*Math.sin(i*3+j*2),z+.23*Math.sin(j+i*3),.65,['#8bcaaa','#aad88f','#65bba0','#c4e699'][(i+7+j)%4]);
      leaf.scale.y*=1+.28*Math.cos(i+j);
    }
  }
  box(0,2.3,-3.16,12,3,.04,lit('#e6ffff',.24));
  for(let i=-4;i<=4;i++)box(1.44*i,2.3,-3.05,.086,3.1,.18,snow);
  for(const h of [.86,3.8])box(0,h,-3.02,12,.095,.29,snow);
  box(0,3.74,-2.96,12,.025,.06,light);
  for(const side of [-1,1]){
    box(5.96*side,2.3,1.4,.1,4.6,9.2,ice);
    for(let j=0;j<3;j++)box((j*1.7+.7)*side,4.575,1.4,.2,.06,9,light);
  }
  // Backlit alcove and distributed analytical workstations
  box(0,2.24,-3.01,2.82,4.5,.28,ice);
  box(0,2.18,-2.83,2.56,3.38,.13,ink);
  box(0,2.23,-2.749,2.39,3.08,.04,dark);
  const markings=lit('#5cbacb',.26);
  for(let j=-5;j<=5;j++)box(0,2.1+j*.246,-2.712,2.38,.006,.005,markings);
  for(let j=-4;j<=4;j++)box(j*.246,2.23,-2.712,.006,3.07,.005,markings);
  for(const s of [-1,1]){
    box(1.31*s,2.2,-2.75,.035,3.36,.09,mint);
    box(1.72*s,2.29,-2.99,.25,4.55,.38,snow);
    box(1.72*s,2.31,-2.78,.045,3.7,.04,light);
    box(3.81*s,.46,-2.32,4.14,.92,1.1,ice);
    box(3.81*s,.95,-2.27,4.35,.13,1.31,snow);
    box(3.81*s,.865,-1.735,4.2,.034,.087,teal);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const x=(2.19+i*.8)*s,y=.22+j*.24;
      box(x,y,-1.748,.775,.217,.089,snow);
      box(x,y+.047,-1.693,.27,.022,.05,silver);
    }
    const screen=group(2.57*s,1.77,-2.44);
    screen.rotation.y=-s*.24;
    cyl(0,-.68,0,.26,.08,slate,screen);
    box(0,-.43,0,.115,.43,.11,silver,screen);
    box(0,0,0,1.2,.8,.08,slate,screen);
    box(0,0,.045,1.13,.73,.02,lit('#0e344c'),screen);
    box(-.38,.284,.066,.244,.027,.01,s===1?mint:light,screen);
    box(.43,.284,.066,.111,.027,.01,lit('#ff7789'),screen);
    for(let i=0;i<19;i++){
      const h=.032+.32*Math.pow(Math.sin(i*.42+s),6)*(.6+.4*Math.sin(i*.79));
      box(-.465+i*.052,-.24+h/2,.068,.029,h,.008,i%5?mint:light,screen);
    }
    box(0,-.269,.068,1,.013,.008,dim,screen);
    const device=group(3.98*s,1.02,-2.36);
    box(0,.41,0,1.012,.82,.75,snow,device);
    box(0,.42,.38,.91,.59,.028,ink,device);
    box(0,.42,.402,.783,.48,.018,teal,device);
    box(0,.71,.404,.47,.024,.02,light,device);
    box(0,.056,.39,.965,.033,.035,slate,device);
    for(let i=0;i<3;i++)ball(.25+.06*i,.78,.385,.017,i?mint:red,device);
    // Sample racks with color-coded lids
    for(let j=0;j<2;j++){
      const tray=group((2.07+j*1.12)*s,1.024,-1.9);
      box(0,.022,0,.58,.044,.175,slate,tray);
      for(let i=0;i<5;i++){
        const x=(i-2)*.103;
        cyl(x,.17,0,.036,.26,ice,tray);
        cyl(x,.315,0,.042,.048,(i+j)%4?teal:red,tray);
      }
      box(0,.122,0,.577,.06,.148,silver,tray);
    }
  }
  // Plinth, concentric luminous apertures, soft grounding and projected light
  for(let i=0;i<4;i++)cyl(0,.004+i*.001,0,.78-i*.064,.001,shadow);
  cyl(0,.045,0,.56,.072,slate,set,.59);
  cyl(0,.112,0,.484,.086,ice,set,.56);
  cyl(0,.172,0,.45,.04,mint);
  cyl(0,.439,0,.334,.516,snow,set,.449);
  cyl(0,.676,0,.433,.11,ink,set,.33);
  cyl(0,.75,0,.502,.071,snow,set,.436);
  cyl(0,.809,0,.502,.045,slate);
  cyl(0,.842,0,.474,.024,lit('#155264'));
  const active=lit('#52f4fd'), pulse=lit('#60faff',.31), shine=lit('#98e9ff',.09);
  ring(0,.84,0,.486,.012,active);
  ring(0,.856,0,.312,.007,light);
  cyl(0,.858,0,.238,.008,active);
  const revolving=group(0,.862,0);
  for(let i=0;i<3;i++)ring(0,0,0,.397,.009,active,revolving,1.59).rotation.z=i*tau/3;
  cyl(0,1.262,0,.61,.8,shine,set,.2);
  // Assemble ball-and-stick model in a separate coordinate frame
  const molecule=group(0,1.59,0),carbon='#164b71', oxygen='#fa3652', nitrogen='#099ba7';
  const nodes=[[-.32,.1,0],[-.18,.314,.075],[.09,.298,.043],[.224,.072,-.087],[.084,-.16,-.1],[-.183,-.157,.011],[-.55,.062,.093],[.25,.493,.13],[.46,.064,-.045],[.58,-.168,.014],[.224,-.371,-.148],[-.298,-.36,.142],[-.59,.165,.303],[.608,.264,.086]];
  const links=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[2,7],[3,8],[8,9],[4,10],[5,11],[6,12],[8,13]];
  links.forEach(([a,b])=>beam(nodes[a],nodes[b],.032,ice,molecule));
  const focus=new T.MeshStandardMaterial({color:'#00eeeb',emissive:'#009ba2',roughness:.22});
  nodes.forEach(([x,y,z],i)=>{
    const m=i===8?focus:[1,10].includes(i)?oxygen:[6,4].includes(i)?nitrogen:[7,9,11,12,13].includes(i)?snow:carbon;
    const atom=ball(x,y,z,m===snow?.078:i===8?.13:.114,m,molecule);
    atom.castShadow=true;
  });
  const halo=ball(...nodes[8],.193,pulse,molecule);
  const pointer=group(...nodes[8],molecule);
  for(let i=0;i<4;i++){
    const bracket=ring(0,0,0,.237,.012,active,pointer,.92);
    bracket.rotation.set(0,0,i*pi/2+.2);
  }
  const compare=group(0,1.6,0);
  for(let i=0;i<3;i++){
    ring(0,(i-1)*.068,0,.735,.006,i===1?mint:dim,compare);
  }
  const aqua=0x45ffef,gold=0xffb52f;
  set.act=function(t,mode){
    const challenge=mode===1, review=mode===2;
    molecule.rotation.set(.16*Math.cos(.42*t),.59*Math.sin(t*.63),.105*Math.sin(.94*t));
    molecule.position.y=1.596+.035*Math.sin(t*1.64);
    revolving.rotation.y=-.48*t;
    active.color.setHex(challenge?gold:review?aqua:0x65e7ff);
    focus.color.setHex(challenge?0xffa200:0x09dfdb);
    focus.emissive.setHex(challenge?0xff7900:0x009ca2);
    pulse.color.copy(active.color);shine.color.copy(active.color);
    halo.scale.setScalar((challenge?.205:.166)+.015*Math.sin(4*t));
    pointer.visible=challenge;
    pointer.rotation.z=t*.67;
    compare.visible=review;
    compare.position.y=molecule.position.y+.49*Math.sin(1.2*t);
  };
  set.act(0,0);
  return set;
};
