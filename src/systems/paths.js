// Paint existing terrain triangles. Rounded corners share a single snow surface.
function createTracks(){
 const segments=[]
 function curve(...points){
  let last=points[0]
  function add(x,z){segments.push([...last,x,z]);last=[x,z]}
  for(let i=1;i<points.length-1;i++){
   const b=points[i],a=points[i-1],c=points[i+1]
   const pull=q=>{const dx=q[0]-b[0],dz=q[1]-b[1],m=Math.min(.43,2.4/Math.hypot(dx,dz));return [b[0]+dx*m,b[1]+dz*m]}
   const l=pull(a),r=pull(c);add(...l)
   for(let k=1;k<=6;k++){let t=k/6,h=1-t;add(...b.map((n,j)=>h*h*l[j]+2*h*t*n+t*t*r[j]))}
  }
  add(...points.at(-1))
 }
 curve([3,17],[1,20.5],[-56,20.5],[-60,20.5])
 curve([-49,34],[-49,20.5],[-49,8.55],[-75.45,8.55],[-75.45,17.4])
 curve([3,17],[5,19.85],[16,19.9],[19,20],[29,26],[35,32],[40,41],[50.1,51.1],[52.2,54.6],[55.7,55.9],[58.6,59.6],[59.7,60.7])
 curve([31,28],[33,28],[38.8,25.65])
 const tiles=new Map()
 for(const seg of segments){
  const [a,b,c,d]=seg
  for(let i=Math.floor((Math.min(a,c)-2)/5);i<=Math.floor((Math.max(a,c)+2)/5);i++)
   for(let j=Math.floor((Math.min(b,d)-2)/5);j<=Math.floor((Math.max(b,d)+2)/5);j++){
    let key=i*100+j;if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(seg)
   }
 }
 return (x,z)=>{
  let list=tiles.get(Math.floor(x/5)*100+Math.floor(z/5))
  if(!list)return 1
  let d=10;for(const a of list)d=Math.min(d,dist(x,z,a))
  return 1-.17*(1-T.MathUtils.smoothstep(d+.095*sin(x*17+z*29),.58,1.02))
 }
}