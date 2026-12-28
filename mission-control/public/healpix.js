// NESTED HEALPix, order 4. Each of the 12 faces has a 16 × 16 grid.
// Longitude runs continuously across the zero meridian on equatorial face 4.
// Reference conventions: https://healpix.sourceforge.io/doc/html/intro.htm
const n=16,degree=Math.PI/180;
const interleave=value=>(value&1)|((value&2)<<1)|((value&4)<<2)|((value&8)<<3);
const extract=value=>(value&1)|((value>>1)&2)|((value>>2)&4)|((value>>3)&8);

export function tileAt(ra,dec){
 const t=((ra%360+360)%360)/90,z=Math.sin(dec*degree);
 let face,x,y;
 if(Math.abs(z)<=2/3){
  const upper=Math.floor(n*(.5+t-.75*z)),lower=Math.floor(n*(.5+t+.75*z));
  const a=Math.floor(upper/n),b=Math.floor(lower/n);
  face=a===b?(a|4):a<b?a:b+8;
  x=lower%n;y=n-1-upper%n;
 }else{
  const side=Math.floor(t),u=t-side,r=n*Math.sqrt(3*(1-Math.abs(z)));
  const a=Math.min(n-1,Math.floor(u*r)),b=Math.min(n-1,Math.floor((1-u)*r));
  if(z>0){face=side;x=n-1-b;y=n-1-a}
  else {face=side+8;x=a;y=b}
 }
 return face*n*n+interleave(x)+2*interleave(y);
}

// (u,v) covers one pixel in its face. At the pole the two sides meet
// physically, but they reach different longitudes on a rectangular map.
export function point(id,u=.5,v=.5,pole=0){
 const face=id>>8,x=extract(id)+u,y=extract(id>>1)+v;
 const row=(2+(face>>2))*n-x-y;
 const r=Math.min(n,row,4*n-row);
 const z=r===n?(2*n-row)*2/(3*n):Math.sign(2*n-row)*(1-r*r/(3*n*n));
 const offset=2*(face%4)+(face>=4 && face<8?0:1);
 return [45*(offset+(r?(x-y)/r:pole)),Math.asin(z)/degree];
}

export function boundary(id,steps=6){
 const path=[];
 for(const side of [s=>[s,0],s=>[1,s],s=>[1-s,1],s=>[0,1-s]]){
  for(let i=0;i<steps;i++){
   const [u,v]=side(i/steps),[ra,dec]=point(id,u,v);
   if(Math.abs(dec)===90){
    const east=Math.sign(dec);
    path.push(point(id,u,v,east),point(id,u,v,-east));
   }else path.push([ra,dec]);
  }
 }
 return path;
}
