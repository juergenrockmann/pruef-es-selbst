import{$ as e,B as t,F as n,Q as r,Z as i,ct as a,et as o,f as s,l as c,lt as l,o as u,q as d,rt as f,s as p,t as m}from"./glsl-D6ZzL8QI.js";var h=`${m.slice(0,m.indexOf(`float co2At`)).replace(`uniform sampler3D tNoise;`,``).replace(`uniform float limb,shift,tanF,aspect,time,co2,lod;`,`uniform float time,lod; uniform vec2 centre; uniform vec3 view,moon; uniform sampler2D tWorld,tEurope,tGlow; uniform float px;`)}
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
// Stadtlichter: Europa aus der feinen Karte (12° W bis 44° O, 24° bis 60° N), der Rest aus der groben. foot: Größe eines Bildpunkts am Boden in Radiant
float cities(vec2 uv,float foot){
  vec2 q=(vec2(fract(uv.x),uv.y)-vec2(168./360.,114./180.))/vec2(56./360.,36./180.); vec2 b=smoothstep(vec2(0.),vec2(.05),q)*smoothstep(vec2(0.),vec2(.05),1.-q);
  float w=textureLod(tWorld,uv,max(0.,log2(foot/3.068e-3))).r, e=textureLod(tEurope,clamp(q,0.,1.),max(0.,log2(foot/4.654e-4))).r; w=mix(w,e,b.x*b.y); return w*w;
}
float hash(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
void main(){
  // view: Bildbreite, Bildhöhe und Einheit in Pixeln. centre: Bildpunkt des Sonnenaufgangs
  vec2 s=(vec2(vUv.x*view.x,vUv.y*view.y)-centre)/view.z*.7; vec3 d=normalize(fwd+right*s.x+up*s.y);
  vec2 g=sph(pos,d,R), a=sph(pos,d,A); vec3 col=vec3(0.); bool hit=g.x>0.&&g.x<1e8; float mu=dot(d,sun);
  if(!hit){ vec3 c=floor(d*520.); float st=hash(c); vec3 f=fract(d*520.)-.5; col=vec3(step(.9988,st)*smoothstep(.24,0.,length(f))*(.03+.35*hash(c+7.))); col+=vec3(1.,.93,.82)*60.*smoothstep(.99997,.99999,mu); }
  if(a.y>0.&&a.x<1e8){
    float t0=max(a.x,0.),t1=hit?g.x:a.y; const float N=28.; float dt=(t1-t0)/N; vec3 o=vec3(0.),sr=vec3(0.),sm=vec3(0.);
    for(float i=0.;i<N;i++){ vec3 p=pos+d*(t0+(i+.5)*dt); vec3 k=dens(max(0.,length(p)-R))*dt; o+=k*.5; vec3 T=ext(o)*toSun(p); sr+=T*k.x; sm+=T*k.y; o+=k*.5; }
    float pr=.0597*(1.+mu*mu), pm=.1194*(1.-.64)*(1.+mu*mu)/((2.+.64)*pow(1.64-1.6*mu,1.5));
    vec3 sc=(sr*bR*pr+sm*bM*pm)*50.; sc=mix(vec3(dot(sc,vec3(.3,.5,.2))),sc,.78);
    if(hit){
      vec3 n=(pos+d*g.x)/R; float spin=time*.0011; vec2 uv=vec2(atan(n.x,n.z)/6.28318+.5+spin,asin(clamp(n.y,-1.,1.))/3.14159+.5), cu=uv+vec2(time*.0002,0.);
      vec3 alb=textureLod(tDay,uv,lod).rgb; float cl=smoothstep(.16,1.,textureLod(tClouds,cu,lod).b);
      vec2 e=vec2(dot(sun,vec3(n.z,0.,-n.x)),sun.y)*.0022; float shade=smoothstep(.2,1.,textureLod(tClouds,cu+e,lod).b);
      float nl=max(dot(n,sun),0.); vec3 day=mix(alb*(1.-.5*shade)*.9,vec3(.92),cl);
      // Nachtseite: schwaches Mondlicht von links oben
      float lit=pow(max(dot(n,moon),0.),1.2), veil=smoothstep(.08,.85,textureLod(tClouds,cu,lod).b); vec3 night=mix(mix(vec3(dot(alb,vec3(.3,.5,.2))),alb,.35)*vec3(.62,.85,1.25)+vec3(.004,.011,.024),vec3(.62,.8,1.05),veil)*lit*.36;
      // Stadtlichter: verlöschen in der Dämmerung, Wolken streuen und dämpfen sie, am Rand schluckt die Luft
      float dark=smoothstep(.03,-.13,dot(n,sun)), town=cities(uv,g.x/R*px/sqrt(max(.06,-dot(n,d)))), halo=textureLod(tGlow,uv,0.).r; halo*=halo;
      night+=dark*(vec3(1.,.70,.40)*town*(.10+.55*town)*mix(1.,.10,veil)+vec3(1.,.55,.24)*halo*.05*mix(1.,.6,veil));
      col=day*nl/3.1416*toSun(n*R*1.0003)*22.*.6+night;
    }
    col=col*ext(o)+sc;
  }
  float r=acos(clamp(mu,-1.,1.)); // Blendung in der Optik
  col+=vec3(1.,.92,.84)*(.0011/(r*r+.00016)*(1.+.22*pow(abs(cos(3.*atan(dot(d,up),dot(d,right))-.5)),70.)*smoothstep(.45,.05,r))*exp(-r*2.2)+.012*exp(-r*6.))*smoothstep(1.1,.2,r)+vec3(.0010,.0022,.0052);
  col=aces(col*1.25); col=mix(col*12.92,1.055*pow(col,vec3(1./2.4))-.055,step(.0031308,col));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
  gl_FragColor=vec4(col,1.);
}`,g=1.42,_={wide:{aspect:2.4,x:.52,y:.66,turn:2.2},tall:{aspect:.75,x:.13,y:.23,turn:1.75}};async function v({canvas:m,files:v}){let y=new c({canvas:m,antialias:!1,powerPreference:`high-performance`}),b=(e,t,n)=>new l(e,t,n),[x,S,C,w,T]=await Promise.all([v.day,v.clouds,v.world,v.europe,v.glow].map(e=>new f().loadAsync(e)));x.colorSpace=r;for(let e of[x,S,C,T])e.wrapS=i;for(let e of[x,S,C,w,T])e.minFilter=n;let E=.55,D=.5,O=b(Math.sin(E)*Math.cos(D),Math.sin(D),Math.cos(E)*Math.cos(D)).multiplyScalar(6371*g),k=O.clone().normalize().negate(),A=b().crossVectors(k,b(0,1,0)).normalize(),j=b().crossVectors(A,k),M=b(),N=b(),P=b(),F=b(),I=b();function L(e){let t=Math.asin(1/g),n=.012,r=A.clone().multiplyScalar(Math.cos(e)).addScaledVector(j,Math.sin(e));P.copy(k).multiplyScalar(Math.cos(t)).addScaledVector(r,Math.sin(t));let i=k.clone().multiplyScalar(-Math.sin(t)).addScaledVector(r,Math.cos(t)),a=b().crossVectors(P,i);M.copy(a).multiplyScalar(Math.sin(e)).addScaledVector(i,Math.cos(e)),N.crossVectors(M,P),F.copy(P).multiplyScalar(Math.cos(n)).addScaledVector(i,Math.sin(n)),I.copy(k).multiplyScalar(-.75).addScaledVector(i,.3).addScaledVector(M,.5).normalize()}let R=Object.fromEntries(Object.entries({tDay:x,tClouds:S,tWorld:C,tEurope:w,tGlow:T,px:0,pos:O,right:M,up:N,fwd:P,sun:F,moon:I,time:0,lod:0,centre:new a,view:b()}).map(([e,t])=>[e,{value:t}])),z=new p(new o({vertexShader:u,fragmentShader:h,uniforms:R,depthTest:!1,depthWrite:!1}));function B(e,t,n,r=0){let i=e/t<.9,a=i?_.tall:_.wide,o=Math.max(t,e/a.aspect);y.setPixelRatio(n),y.setSize(e,t,!1),R.view.value.set(e,t,o),R.centre.value.set(i?e/2+a.x*o:e-a.x*o+r,t/2-o/2+a.y*o),R.px.value=.7/(o*n),L(a.turn),R.lod.value=Math.max(0,Math.log2(1500/(o*n)))}return{resize:B,async start(){let n=new e().add(new t(new d,z.material));await y.compileAsync(n,new s),z.render(y)},render(e){R.time.value=e,z.render(y)}}}export{v as createSunrise};