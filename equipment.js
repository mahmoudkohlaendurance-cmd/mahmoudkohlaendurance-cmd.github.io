/* Illustrations only. Dimensions and colours are independent of engineering data. */
function equipmentDrawing(T,id){
  const root=new T.Group(), pi=Math.PI;
  const paint=color=>new T.MeshStandardMaterial({color,metalness:.52,roughness:.36,side:T.DoubleSide});
  const alloy=paint(0xbacaca), edge=paint(0x426368), base=paint(0x113f48), copper=paint(0xce6124);
  function add(shape,mat,x=0,y=0,z=0){
    const part=new T.Mesh(shape,mat);
    part.position.set(x,y,z);
    root.add(part);
    return part;
  }
  const drum=(r,h,m,y=0,x=0,z=0)=>add(new T.CylinderGeometry(r,r,h,56),m,x,y,z);
  const bar=(a,b,c,m,x,y,z)=>add(new T.BoxGeometry(a,b,c),m,x,y,z);
  function segment(r,h,m,y){
    add(new T.CylinderGeometry(r,r,h,72,1,true,.18,pi*1.45),m,0,y);
  }
  function rim(r,t,y,m){
    add(new T.TorusGeometry(r,t,8,80),m,0,y).rotation.x=pi/2;
  }
  if(id===1 || id===4){
    // Open quadrant exposes the wall and, on the lined vessel, the overlay.
    const inner=id===1?.82:.99;
    segment(1.13,2.62,alloy,0);
    segment(inner,2.62,id===1?edge:copper,0);
    for(const a of [.18,.18+1.45*pi]){
      const r=(1.13+inner)/2;
      bar(.02,2.62,1.13-inner,edge,r*Math.sin(a),0,r*Math.cos(a)).rotation.y=a;
      if(id===4)bar(.025,2.62,.045,copper,.98*Math.sin(a),0,.98*Math.cos(a)).rotation.y=a;
    }
    for(const sign of [-1,1]){
      drum(1.22,.14,edge,sign*1.35);
      add(new T.SphereGeometry(1.11,48,24),alloy,0,sign*1.42).scale.y=.38;
      for(let i=0;i<24;i++)drum(.045,.22,base,sign*1.36,1.16*Math.cos(i*pi/12),1.16*Math.sin(i*pi/12));
    }
    drum(.18,.29,alloy,1.86);drum(.28,.075,copper,2);
    if(id===1){
      segment(1.136,.06,copper,.1);
      const lattice=paint(0x33565d);
      lattice.wireframe=true;
      add(new T.CylinderGeometry(1.14,1.14,1.12,48,9,true,.18,pi*1.45),lattice,0,.1).userData.lattice=true;
    } else {
      for(let i=0;i<5;i++)segment(.96,.095,alloy,-.5+i*.15);
    }
  } else if(id===2){
    bar(4,3,.15,base,0,0,-.62);
    for(const s of [-1,1]){
      bar(.13,3,1.24,edge,s*1.98,0,0);
      bar(4.12,.14,1.4,edge,0,s*1.5,0);
    }
    drum(.47,.36,alloy,1.74);drum(.51,.06,base,1.92);
    const heat=[0xa63619,0xda4612,0xff7a13,0xffad24,0xe35d1a,0xc64418,0x984329];
    heat.forEach((c,i)=>{
      const tube=paint(c),y=-1.14+.38*i;
      tube.emissive.setHex(c).multiplyScalar(.38);
      drum(.105,2.86,tube,y).rotation.z=pi/2;
      if(i<6){
        const bend=add(new T.TorusGeometry(.19,.105,12,24,pi),tube,(i%2?-1:1)*1.43,y+.19);
        bend.rotation.z=i%2?pi/2:-pi/2;
      }
    });
    for(let i=-3;i<=3;i++)drum(.1,.17,copper,-1.38,i*.46,.4);
  } else if(id===3){
    drum(1.85,2.18,alloy,-.22);
    add(new T.CylinderGeometry(.15,1.86,.53,80),edge,0,1.135);
    for(const y of [-1.29,-.58,.14,.86,1.21])rim(1.86,.022,y,base);
    drum(.18,.13,base,1.46);
    for(let i=0;i<32;i++){
      const a=i*pi/16,x=Math.sin(a),z=Math.cos(a);
      drum(.019,.36,base,1.04,x*1.85,z*1.85);
      const drop=.22*Math.pow(Math.max(0,Math.cos(a+.65)),6);
      bar(.395,.09,.27,drop>.05?copper:edge,x*1.87,-1.34-drop,z*1.87).rotation.y=a;
    }
    for(const x of [.45,.78])bar(.04,2.56,.04,base,x,-.07,1.84);
    for(let i=0;i<13;i++)bar(.36,.029,.04,edge,.615,-1.22+i*.2,1.84);
  } else {
    segment(1,3.92,alloy,0);
    for(const s of [-1,1]){
      drum(1.11,.14,edge,s*2);
      drum(.96,.05,copper,s*2.09);
      drum(.91,.04,base,s*2.13);
      for(let i=0;i<20;i++)drum(.052,.22,base,s*2,1.04*Math.cos(i*pi/10),1.04*Math.sin(i*pi/10));
    }
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      if(i*i+j*j>19)continue;
      drum(.079,4.34,alloy,0,i*.195,j*.195);
      drum(.056,4.35,base,0,i*.195,j*.195);
    }
    for(const y of [-1,0,1])drum(.93,.04,edge,y);
    const axis=new T.Group();
    axis.add(...root.children.slice());root.add(axis);
    axis.rotation.order="ZYX";axis.rotation.y=1.44;axis.rotation.z=pi/2;
  }
  if(id===4)root.rotation.y=1.48;
  if(id===1)root.rotation.y=.82;
  return root;
}
