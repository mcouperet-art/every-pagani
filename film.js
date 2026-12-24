/* The opening film, drawn live. It opens on blowing sand that gathers into the car. Then the car sits in the dark; wind flows over it, light bars
   travel over the bodywork, the headlights wake up, and the pointer carries its own light.
   The camera cuts between close-ups before the wide shot.
   window.Film = { scroll(p, dissolve, wide), gust(), sound(on), box() }. */
{
const art=window.FILM_ART,cv=document.getElementById('film'),wc=document.getElementById('wind'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'}),cx=wc.getContext('2d');
const S={p:0,D:0,wd:0,gust:0,mx:.5,my:.42,tx:.5,ty:.42,mo:0,T:0,W:1,H:1,dpr:1,ready:false,on:true,q:1,C:0,Vi:0,life:0,hold:false,hb:0};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const LOOP=34;
// where the car sits on screen, in css pixels
const wide=()=>{const w=S.W<S.H?S.W*1.32:Math.min(S.W*.86,S.H*1.42),z=1+S.D*.5,ww=w*z,h=ww/art.ar;return{x:S.W*(S.W<S.H?.47:.5)-ww*.5-(S.mx-.5)*S.W*.018,y:S.H*(S.W<S.H?.42:.445)-h*.5-(S.my-.5)*S.H*.014,w:ww,h}};
// shots: [start, end, from(x,y,zoom), to(x,y,zoom)] ; x,y is the point of the car held at screen centre
const SH=[[0,4.6,[.40,.40,2.35],[.56,.47,2.05]],[4.6,8.8,[.86,.56,2.25],[.74,.60,2.0]],[8.8,12.6,[.62,.17,2.1],[.47,.24,1.85]]];
// the story: when each picture starts to gather, in seconds
let PRO=!still&&!!gl,Pt=0;const T3=.55,END=4.5,MO=2.5;
const box=()=>{const b=wide();if(PRO)return S.mb=0,b;const u=still?20:S.T%LOOP,c=SH.find(s=>u>=s[0]&&u<s[1]);S.mb=0;if(!c)return b;const t=(u-c[0])/(c[1]-c[0]),q=c[2].map((v,i)=>mix(v,c[3][i],t)),k=1-S.wd,w=b.w*q[2],h=w/art.ar,x=S.W*.5-w*q[0]-(S.mx-.5)*30,y=S.H*.46-h*q[1]-(S.my-.5)*20;S.mb=(c[3][0]-c[2][0])*k*.0028;return{x:mix(b.x,x,k),y:mix(b.y,y,k),w:mix(b.w,w,k),h:mix(b.h,h,k)}};
const cutDip=u=>{let d=1;for(const c of[4.6,8.8,12.6])d=Math.min(d,sm(.02,.42,Math.abs(u-c)));return mix(d*sm(0,1.2,u)*(1-sm(LOOP-1.2,LOOP,u)),1,S.wd)};
function mix(a,b,t){return a+(b-a)*t}
// the story: light levels through one loop
const cue=t=>{const u=t%LOOP,v=u-12.6;if(v<0&&S.wd<.999){const c=SH.find(s=>u<s[1]),e=(u-c[0])/(c[1]-c[0]);const o={a:c===SH[1]?-9:mix(.0,1.15,e),b:c===SH[1]?mix(1.25,.35,e):-9,c:-9,key:.05,lamp:c===SH[0]?sm(.62,.66,e)*(1-.7*sm(.67,.7,e))+sm(.72,.86,e):0,back:.5},w={a:-9,b:-9,c:-9,key:.62,lamp:1,back:1};return S.wd>.5?{...w,a:o.a}:o}
 return{a:mix(-.6,1.9,sm(.2,6,v)),b:mix(1.8,-.8,sm(5,11,v)),c:mix(-.6,1.8,sm(13,20,v)),key:Math.max(.10+.55*sm(7,10.5,v),S.wd*.62),lamp:Math.max((sm(7.6,7.75,v)*(1-.8*sm(7.8,7.95,v))+sm(8.2,8.8,v))*(1-sm(19.5,21,v)),S.wd),back:Math.max(.4+.6*sm(1,5,v),S.wd)}};
const FS=`precision highp float;uniform vec2 R,M;uniform vec4 B;uniform float T,D,G,Mo,a,b,c,key,lamp,back,Ex,Mb,Vi;uniform vec3 Tn;uniform sampler2D C,N;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n2(p);p=p*2.03+vec2(17.1,9.2);w*=.5;}return s;}
float band(float x,float w){return exp(-x*x/(w*w));}
vec3 lampAt(vec2 p,vec2 q,float s,float ar){vec2 d=(p-q)*vec2(1.,1./ar);float r=length(d);return (vec3(1.,.95,.86)*(.00055/(r*r+.00018))+vec3(.62,.74,1.)*exp(-abs(d.y)*230.)*exp(-abs(d.x)*7.)*.55+vec3(.75,.8,1.)*exp(-r*11.)*.16)*s;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),uv=px/R;float asp=R.x/R.y;
vec3 cool=vec3(.56,.68,1.),warm=vec3(1.,.72,.42),white=vec3(1.,.96,.9);
vec2 q=(px-B.xy)/B.zw;float ar=B.z/B.w;
// smoke drifting with the wind
vec2 sp=vec2(uv.x*asp,uv.y);float w1=fbm(sp*vec2(1.3,2.6)+vec2(T*(.10+G*.12),-T*.02)),w2=fbm(sp*vec2(2.4,5.2)+vec2(T*(.2+G*.25),w1*1.6));
float smoke=pow(w1*.6+w2*.55,2.2);
float halo=exp(-dot((q-vec2(.52,.36))*vec2(1.05,1.25),(q-vec2(.52,.36))*vec2(1.05,1.25))*2.6);
float floorY=smoothstep(.62,1.25,q.y);
vec3 col=vec3(.008,.009,.013)+mix(vec3(.10,.13,.24),vec3(.24,.17,.11),smoothstep(.2,1.,q.x+.25*sin(T*.12)))*halo*back*(.45+smoke*1.5);
col+=vec3(.09,.10,.14)*floorY*(1.-smoothstep(1.1,1.9,q.y))*back*(.5+.8*w2)*exp(-pow((q.x-.5)*1.5,2.));
col+=Tn*exp(-dot((uv-vec2(.5,.43))*vec2(asp,1.),(uv-vec2(.5,.43))*vec2(asp,1.))*3.2)*(.25+smoke*1.5);
vec2 md=(uv-M)*vec2(asp,1.);float tor=exp(-dot(md,md)*16.)*Mo;
col+=mix(cool,warm,.55)*tor*smoke*.32;
// the car
vec2 w=q;float dis=0.,edge=0.;
if(D>0.){float n=fbm(q*vec2(7.,15.)+vec2(-T*.25,0.))*.7+fbm(q*vec2(26.,60.)+vec2(-T*.6,3.))*.3;float th=D*1.75-.35,k=n*.8+q.x*.55;dis=smoothstep(th,th+.11,k);edge=dis*(1.-smoothstep(th+.05,th+.13,k));w.x-=(1.-smoothstep(th,th+.4,k))*.05*D;}else dis=1.;
if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){vec4 t=texture2D(C,w);if(abs(Mb)>.0002){for(int i=1;i<6;i++){float o=float(i)*Mb;t+=texture2D(C,w+vec2(o,0.))+texture2D(C,w-vec2(o,0.));}t/=11.;}vec3 m=texture2D(N,w).rgb;vec3 nr=vec3(m.r*2.-1.,m.g*2.-1.,0.);nr.z=sqrt(max(.02,1.-dot(nr.xy,nr.xy)));
float al=smoothstep(.12,.9,t.a);vec3 tx=pow(t.rgb,vec3(1.25));float lu=dot(t.rgb,vec3(.3,.55,.15));
float s=w.x+nr.x*.34-(w.y-.5)*.22-nr.y*.10;
float A=band(s-a,.17),Bb=band(s-b,.20),Cc=band(s-c,.13);float gl1=band(s-a,.03)+band(s-c,.026),gl2=band(s-b,.032);
vec3 L=vec3(.012)+cool*A*1.9+warm*Bb*1.75+cool*Cc*1.6+white*key*(.45+.75*max(0.,-nr.y))+white*lamp*.10;
vec2 td=(w-(M*R-B.xy)/B.zw)*vec2(1.,1./ar);float tr=exp(-dot(td,td)*26.)*Mo;vec3 dir=normalize(vec3(-td,.16));L+=mix(white,warm,.3)*tr*(.35+1.5*max(0.,dot(nr,dir)));
vec3 car=tx*L*1.55;
float sheen=smoothstep(.03,.5,lu+.12);car+=(cool*gl1*.42+warm*gl2*.42)*sheen*(.35+nr.z*.5);
float rim=pow(1.-nr.z,1.6)*smoothstep(1.,.35,m.b);car+=mix(cool,warm,smoothstep(.3,.8,w.x))*rim*(.35*back+.9*A+.9*Bb)*.55*smoothstep(.95,.4,w.y);
car+=pow(lu,3.)*(cool*A+warm*Bb+white*key*.6)*.7;
al*=dis*Vi;col=mix(col,car,al);col+=mix(vec3(.55,.65,1.),vec3(1.,.62,.3),n2(q*9.))*edge*t.a*.42*Vi;}
if(D<1.){float f=1.-smoothstep(0.,.55,D);float fl=lamp*f*Vi;if(fl>.002){col+=lampAt(q,vec2(.482,.479),fl,ar)+lampAt(q,vec2(.544,.479),fl*.9,ar)+lampAt(q,vec2(.119,.348),fl*.55,ar)+lampAt(q,vec2(.101,.382),fl*.4,ar);}}
// smoke in front
col+=mix(cool,warm,uv.x)*pow(w2,3.)*(.05+.16*floorY)*(back*.8+G*.5);
float v=1.-dot((uv-.5)*vec2(.9,1.05),(uv-.5)*vec2(.9,1.05))*1.15;col*=clamp(v,0.,1.);
col=1.-exp(-col*1.5*Ex);col=pow(col,vec3(.9));col+=(h1(px+fract(T)*61.)-.5)*.022;
gl_FragColor=vec4(col,1.);}`;
let U={},prog;
const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
let field=null,fw=220,fh=0;
const start=async()=>{const[ci,mi]=await Promise.all([load(art.car),load(art.map)]);
 fh=Math.round(fw/art.ar);const k=document.createElement('canvas');k.width=fw;k.height=fh;const kc=k.getContext('2d',{willReadFrequently:true});kc.drawImage(mi,0,0,fw,fh);
 try{const d=kc.getImageData(0,0,fw,fh).data;field=new Float32Array(fw*fh);for(let i=0;i<field.length;i++)field[i]=d[i*4+2]/255}catch(e){}
 if(!gl){cv.remove();S.ready=true;return}
 const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(prog,0,'p');gl.linkProgram(prog);gl.useProgram(prog);
 quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 [[ci,'C'],[mi,'N']].forEach(([im,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.uniform1i(gl.getUniformLocation(prog,n),i)});
 for(const n of['R','M','B','T','D','G','Mo','a','b','c','key','lamp','back','Ex','Mb','Vi','Tn'])U[n]=gl.getUniformLocation(prog,n);await dots(ci,sh);S.ready=true};
// points of light: every picture becomes the same number of points, so one can turn into the next
const VS=`attribute vec2 a,b;attribute vec4 ca,cb,r;uniform vec4 A,B;uniform vec2 R,M;uniform float m,t,w,hb,life,al,peel,Mo,d;varying vec4 v;
void main(){float k=smoothstep(r.x*.5,r.x*.5+.5,m),e=sin(k*3.14159);vec2 p=mix(A.xy+a*A.zw,B.xy+b*B.zw,k),c=R*vec2(.5,.43);
p+=e*vec2(R.x*(.04+.20*r.y),R.y*(.17*sin(r.z*6.283+t*.6+p.y*.0035/d)-.07*r.w));p=c+(p-c)*(1.+hb*.022);
p+=d*(1.9-1.45*life)*vec2(sin(t*(.8+r.y*2.)+r.z*40.),cos(t*(.7+r.w*2.)+r.x*50.));
float f=1.,on=max(step(.86,r.w),peel);if(on>0.){float l=fract(r.x*7.+r.z+w*(.05+.07*r.y));p+=vec2(l*l*R.x*.42,(sin(r.z*30.+l*5.)-.6)*l*R.y*.09);f=(1.-l)*smoothstep(0.,.12,l);f*=f;}
vec2 q=p-M*R;float rd=R.y*.13,g=exp(-dot(q,q)/(rd*rd))*Mo;p+=normalize(q+.01)*g*rd*.55;
v=mix(ca,cb,k);v.rgb*=al*f*(.62+.38*sin(t*(1.+r.y*2.5)+r.z*60.))*(.85+.4*life+.55*hb+g*.7+e*.35);v.a=1.;
gl_Position=vec4(p/R*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=max(1.,d*(1.05+1.5*r.y*r.y+hb*.5+e*.5)*(peel>0.?1.25:1.));}`;
let dp,DU={},SHP=[],rb,DN=0;
const dots=async(ci,sh)=>{if(still)return;DN=Math.min(S.W,S.H)<620?20000:46000;
 const pick=(im,w,h,car)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const px=x.getImageData(0,0,w,h).data,c=new Float32Array(w*h),L=i=>(px[i*4]*.3+px[i*4+1]*.55+px[i*4+2]*.15)/255*px[i*4+3]/255;let s=0;
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X,l=L(i),e=X&&y?Math.abs(l-L(i-1))+Math.abs(l-L(i-w)):0;let q=car?(px[i*4+3]>120?.035+l*.6+e*2.4:0):l>.05?l*.5+e*1.3:0;if(!car)q*=1-sm(.84,.97,y/h);s+=q;c[i]=s}
  const P=new Float32Array(DN*2),C=new Uint8Array(DN*4);for(let n=0;n<DN;n++){const t=Math.random()*s;let a=0,b=c.length-1;while(a<b){const m=a+b>>1;c[m]<t?a=m+1:b=m}P[n*2]=(a%w+Math.random())/w;P[n*2+1]=((a/w|0)+Math.random())/h;const g=car?70:22;for(let j=0;j<3;j++)C[n*4+j]=Math.min(255,px[a*4+j]*(car?.95:.92)+(car?[g*.8,g*.95,g*1.5][j]:g));C[n*4+3]=255}return{P,C}};
 const D0={P:new Float32Array(DN*2),C:new Uint8Array(DN*4)};for(let n=0;n<DN;n++){D0.P[n*2]=Math.random()*1.2-.1;D0.P[n*2+1]=Math.random();const g=.12+.88*Math.random()**2.2;D0.C.set([228*g,184*g,128*g,255],n*4)}
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
 SHP=[D0,pick(ci,1000,Math.round(1000/art.ar),1)].map(o=>({p:buf(o.P),c:buf(o.C)}));const q=new Float32Array(DN*4);for(let i=0;i<q.length;i++)q[i]=Math.random();rb=buf(q);
 dp=gl.createProgram();gl.attachShader(dp,sh(gl.VERTEX_SHADER,VS));gl.attachShader(dp,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(v.rgb*smoothstep(.55,.12,d),1.);}'));['a','b','ca','cb','r'].forEach((n,i)=>gl.bindAttribLocation(dp,i,n));gl.linkProgram(dp);for(const n of['A','B','R','M','m','t','w','hb','life','al','peel','Mo','d'])DU[n]=gl.getUniformLocation(dp,n)};
let blow=0;
let settle=0;const drawDots=dt=>{if(!dp)return;blow+=dt/1000*(1+S.gust*3+(PRO?0:.6));const al=PRO?mix(1.25,.7,sm(T3+2.4,END,Pt))*sm(0,.5,Pt):(settle=Math.max(0,settle-dt/1500),.6*(1-sm(0,.4,S.D))*Math.max(settle,cl(S.gust*1.1-.12))*(inWide()?1:0));if(al<.01)return;
 const i=0,m=PRO?cl((Pt-T3)/MO):1,d=S.dpr,re=k=>k===0?{x:0,y:0,w:S.W,h:S.H}:wide(),A=re(i),B=re(i+1),attr=(n,b,z,ty,nm)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(n);gl.vertexAttribPointer(n,z,ty,nm,0,0)};
 gl.useProgram(dp);attr(0,SHP[i].p,2,gl.FLOAT,false);attr(1,SHP[i+1].p,2,gl.FLOAT,false);attr(2,SHP[i].c,4,gl.UNSIGNED_BYTE,true);attr(3,SHP[i+1].c,4,gl.UNSIGNED_BYTE,true);attr(4,rb,4,gl.FLOAT,false);
 gl.uniform4f(DU.A,A.x*d,A.y*d,A.w*d,A.h*d);gl.uniform4f(DU.B,B.x*d,B.y*d,B.w*d,B.h*d);gl.uniform2f(DU.R,cv.width,cv.height);gl.uniform2f(DU.M,S.mx,S.my);gl.uniform1f(DU.m,m);gl.uniform1f(DU.t,S.C);gl.uniform1f(DU.w,blow);gl.uniform1f(DU.hb,S.hb);gl.uniform1f(DU.life,S.life);gl.uniform1f(DU.al,al);gl.uniform1f(DU.peel,PRO?0:1);gl.uniform1f(DU.Mo,S.mo*(PRO?1:.3));gl.uniform1f(DU.d,d*Math.max(.8,Math.min(S.H,S.W*1.2)/800));
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.POINTS,0,PRO?DN:DN*.45|0);gl.disable(gl.BLEND);for(let n=1;n<5;n++)gl.disableVertexAttribArray(n);
 gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)};
const inWide=()=>S.wd>.5||S.T%LOOP>13&&S.T%LOOP<LOOP-1;
let quad;const doc=document.documentElement;
const finish=()=>{if(!PRO)return;PRO=false;settle=1;S.T=Math.max(12.6+8.8,S.T);doc.classList.add('done')};
const story=()=>{if(!dp)return;born=performance.now();moved=false;PRO=true;Pt=0;S.Vi=0;doc.classList.remove('done');kick()};
const tell=dt=>{if(!PRO){S.Vi=mix(S.Vi,1,1-Math.exp(-dt/420));return}
 Pt+=dt/1000;S.life=.6*sm(1.4,3,Pt);S.T=12.6+Math.max(.5,Pt-END+9.4);S.Vi=sm(T3+1.75,END-.35,Pt);if(Pt>END)finish()};
const TINT=[[.07,.08,.12],[.06,.07,.12]];
// wind, as in a tunnel: smoke filaments that follow the bodywork. Each guide is one path in car
// coordinates, front to back: over the far wing, up the windscreen, across the bonnet, down the side.
const GU=[[-.7,-.40,-.1,-.41,.3,-.47,.6,-.52,1,-.49,1.9,-.44],[-.7,-.10,-.1,-.11,.15,-.15,.4,-.25,.65,-.29,.95,-.24,1.9,-.17],[-.7,.17,-.1,.17,.06,.15,.2,.10,.32,.02,.45,-.07,.62,-.10,.8,-.06,.97,-.02,1.9,.02],
[-.7,.33,-.08,.34,.04,.31,.13,.22,.24,.165,.34,.12,.45,.005,.6,-.03,.75,-.01,.85,.06,.97,.055,1.12,.07,1.9,.12],[-.7,.50,-.08,.51,.02,.48,.1,.40,.2,.32,.32,.255,.40,.15,.50,.045,.64,.03,.76,.07,.88,.13,.98,.12,1.14,.13,1.9,.17],[-.7,.63,-.06,.64,.05,.60,.16,.51,.28,.41,.40,.325,.52,.29,.64,.27,.76,.20,.88,.17,.99,.16,1.14,.175,1.9,.21],
[-.7,.75,-.05,.76,.08,.72,.22,.63,.36,.53,.48,.42,.58,.345,.70,.30,.82,.25,.92,.215,1.02,.21,1.16,.225,1.9,.255],[-.7,.88,-.03,.88,.12,.84,.3,.74,.46,.63,.58,.50,.68,.40,.78,.345,.9,.295,1.02,.27,1.16,.28,1.9,.30],[-.7,1.0,0,1.0,.2,.97,.4,.88,.56,.76,.68,.60,.78,.48,.9,.40,1.02,.36,1.16,.35,1.9,.36],
[-.7,1.12,.1,1.10,.35,1.05,.55,.97,.68,.86,.8,.67,.92,.54,1.03,.47,1.2,.44,1.9,.43],[-.7,1.26,.2,1.24,.5,1.15,.72,.98,.88,.76,1.03,.62,1.25,.55,1.9,.52]];
const X0=-.7,X1=1.9,TN=208,GT=GU.map(g=>{const n=g.length/2,X=i=>g[2*cl(i,0,n-1)],Y=i=>g[2*cl(i,0,n-1)+1],sl=[...Array(n)].map((_,i)=>(Y(i+1)-Y(i-1))/(X(i+1)-X(i-1)||1)),o=new Float32Array(TN);let k=0;for(let i=0;i<TN;i++){const x=X0+(X1-X0)*i/(TN-1);while(k<n-2&&x>X(k+1))k++;const h=X(k+1)-X(k),t=(x-X(k))/h,u=t*t,w=u*t;o[i]=(2*w-3*u+1)*Y(k)+(w-2*u+t)*h*sl[k]+(3*u-2*w)*Y(k+1)+(w-u)*h*sl[k+1]}for(let q=0;q<2;q++)for(let i=1;i<TN-1;i++)o[i]=(o[i-1]+2*o[i]+o[i+1])/4;return o});
const flow=(x,v)=>{const q=cl((x-X0)/(X1-X0))*(TN-1.001),i=q|0,f=q-i,g=k=>{const a=GT[cl(k,0,GT.length-1)];return a[i]*(1-f)+a[i+1]*f},k=Math.min(GT.length-2,v|0),t=v-k,a=g(k-1),b=g(k),c=g(k+1),d=g(k+2);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
let P=[];const RODS=34,seed=(p,any)=>{p.rod=Math.random()*RODS|0;p.v=(p.rod+.5)/RODS*(GT.length-1)+(Math.random()-.5)*.07;p.x=any?X0+Math.random()*(X1-X0):X0-Math.random()*.5;p.s=.82+Math.random()*.36;p.L=.16+Math.random()*.34;p.h=Math.random()*6.283;p.o=.35+.65*Math.random()**1.5;p.c=p.rod%5===0?1:0;return p};
const fit=()=>{S.W=cv.clientWidth||innerWidth;S.H=cv.clientHeight||innerHeight;S.dpr=Math.min(devicePixelRatio||1,1.5)*S.q;if(gl){cv.width=S.W*S.dpr;cv.height=S.H*S.dpr;gl.viewport(0,0,cv.width,cv.height)}const d=Math.min(devicePixelRatio||1,1.25);wc.width=S.W*d;wc.height=S.H*d;cx.setTransform(d,0,0,d,0,0);const n=S.W<700?120:270;P=Array.from({length:n},()=>seed({},1))};
const COL=['196,212,255','255,220,178'];
const wind=(dt,b)=>{cx.clearRect(0,0,S.W,S.H);const g=Math.min(1.6,S.gust+S.D*1.1),vis=(PRO?sm(.55,1,S.Vi):1)*(1-.75*S.D)*(.44+.30*Math.min(1,g));if(vis<.01)return;
 const v0=dt*.00034*(1+g*1.9),t=S.C,mx=S.mx*S.W,my=S.my*S.H,R=Math.min(S.W,S.H)*.17,N=11;cx.globalCompositeOperation='lighter';cx.lineCap='round';cx.lineJoin='round';
 // one point of a filament: on its path, a little loose in the wake, nudged aside by the pointer
 const pt=(p,x)=>{const wk=sm(.98,1.75,x);let y=flow(x,p.v)+wk*(Math.sin(x*9-t*4.2+p.h)*.020+Math.sin(x*21-t*7+p.h*2)*.008)*(1+g*.6)+Math.sin(x*3.1-t*.8+p.h)*.0022;let X=b.x+x*b.w,Y=b.y+y*b.h;const dx=X-mx,dy=Y-my,k=Math.exp(-(dx*dx+dy*dy)/(R*R))*S.mo;return[X+dx*k*.10,Y+dy*k*.62]};
 for(const p of P){const lift=.5*Math.exp(-Math.pow((p.x-.5)*2.6,2))*(p.v<6?1:.45);p.x+=v0*p.s*(1+lift);const L=p.L*(1+g*.5);if(p.x-L>X1){seed(p);continue}
  let q=[];for(let i=0;i<=N;i++)q.push(pt(p,p.x-L*(1-i/N)));if(q[N][0]<-60||q[0][0]>S.W+60)continue;
  const e=sm(X0,X0+.45,p.x)*(1-sm(1.35,X1,p.x-L*.4))*p.o*vis;
  // drawn in three overlapping passes, so both ends fade into the air
  for(const[a,z,o,w]of[[0,N,.30,1],[2,N-1,.38,1.15],[5,N-2,.46,1.3]]){cx.strokeStyle=`rgba(${COL[p.c]},${e*o})`;cx.lineWidth=w;cx.beginPath();cx.moveTo(q[a][0],q[a][1]);for(let i=a+1;i<z;i++)cx.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);cx.lineTo(q[z][0],q[z][1]);cx.stroke()}}};
let last=0,id=0,slow=0,cnt=0;
const frame=now=>{id=0;const dt=Math.min(50,now-last||16);last=now;if(S.ready){S.C+=dt/1000;if(!still)PRO||S.Vi<.999?tell(dt):0;if(!PRO&&!(au?.now&&S.T%LOOP>25))S.T+=dt/1000;S.mx=mix(S.mx,S.tx,1-Math.exp(-dt/140));S.my=mix(S.my,S.ty,1-Math.exp(-dt/140));S.gust*=Math.exp(-dt/900);
  const b=box(),k=cue(still?24:S.T),D=S.D;gl&&prog&&(gl.uniform1f(U.Ex,PRO?1:cutDip(still?20:S.T%LOOP)),gl.uniform1f(U.Mb,S.mb||0));
  if(gl&&prog&&!gl.isContextLost()){const d=S.dpr;gl.uniform2f(U.R,cv.width,cv.height);gl.uniform2f(U.M,S.mx,S.my);gl.uniform4f(U.B,b.x*d,b.y*d,b.w*d,b.h*d);gl.uniform1f(U.T,still?24:S.C);gl.uniform1f(U.Vi,still?1:S.Vi);{const f=PRO?cl((Pt-T3)/MO):1,A=TINT[0],B=TINT[1],k=PRO?(1-S.Vi):0;gl.uniform3f(U.Tn,...A.map((v,i)=>mix(v,B[i],f)*k*(1+S.hb*.6)))}gl.uniform1f(U.D,D);gl.uniform1f(U.G,S.gust);gl.uniform1f(U.Mo,S.mo);for(const n of['a','b','c','key','back'])gl.uniform1f(U[n],n==='back'?k[n]*(.12+.88*S.Vi):k[n]);gl.uniform1f(U.lamp,Math.min(1.6,k.lamp+S.gust*.9));gl.drawArrays(gl.TRIANGLES,0,3);still||drawDots(dt)}
  if(!still)wind(dt,b);tone();
  // keep it smooth on slower machines
  if(!still&&S.C>3&&cnt>=0){cnt++;slow+=dt;if(cnt===50){if(slow/50>24&&S.q>.45){S.q*=.72;fit()}cnt=slow=0}}}
 if(S.on&&!still)id=requestAnimationFrame(frame)};
const kick=()=>{if(!id){last=performance.now();id=requestAnimationFrame(frame)}};
// sound: soft wind, and the engine (engine.js). Off until asked for.
let au=null,making=null,muted=false;try{muted=localStorage.getItem('pagani-mute')==='1'}catch(e){}const bytes=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return a.buffer};
const make=()=>making||(making=build().catch(e=>{console.warn(e);making=null}));const build=async()=>{const A=new(window.AudioContext||window.webkitAudioContext);if(navigator.userActivation?.hasBeenActive)A.resume();const co=A.createDynamicsCompressor();co.threshold.value=-10;co.ratio.value=3;const out=A.createGain();out.gain.value=muted?0:.9;co.connect(out).connect(A.destination);
 const len=A.sampleRate*3,bf=A.createBuffer(1,len,A.sampleRate),d=bf.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*9}const n=A.createBufferSource();n.buffer=bf;n.loop=true;const f=A.createBiquadFilter();f.type='bandpass';f.Q.value=.6;const g=A.createGain();g.gain.value=0;n.connect(f).connect(g).connect(co);n.start();
 const f2=A.createBiquadFilter();f2.type='bandpass';f2.Q.value=2.2;f2.frequency.value=900;const g2=A.createGain();g2.gain.value=0;n.connect(f2).connect(g2).connect(co);const en=A.createGain();en.gain.value=0;en.connect(co);au={A,f,g,f2,g2,en,out};const E=window.ENGINE;[au.run,au.rev]=await Promise.all([E.run,E.rev].map(async o=>({b:await A.decodeAudioData(bytes(o.s)),e:o.e})));au.ready=true};
// play a cut of the recording; its own loudness drives the wind and the headlights
const play=(o,vol)=>{const{A,en}=au,s=A.createBufferSource(),g=A.createGain(),t=A.currentTime+.03;if(au.now){const p=au.now;p.g.gain.setTargetAtTime(0,t,.06);p.s.stop(t+.4)}s.buffer=o.b;g.gain.value=vol;s.connect(g).connect(en);s.start(t);const n=au.now={s,g,t,e:o.e};s.onended=()=>{if(au.now===n){au.now=null;ended?.()}}};
let ended=null;
// browsers keep a page silent until the first click, tap or key; from then on the wind blows
const wake=()=>{if(!au)make();if(au&&!muted&&au.A.state==='suspended')au.A.resume()};for(const n of['pointerdown','pointerup','keydown','touchend'])addEventListener(n,wake,{passive:true});
const mute=m=>{muted=m;try{localStorage.setItem('pagani-mute',m?'1':'0')}catch(e){}if(au)au.out.gain.setTargetAtTime(m?0:.9,au.A.currentTime,.12);if(!m)wake()};
const halt=()=>{const p=au?.now;if(!p)return;au.now=null;const t=au.A.currentTime;p.g.gain.setTargetAtTime(0,t,.09);p.s.stop(t+.6)};
const sound=async(on,cb)=>{ended=null;if(!on)return halt();await make();if(!au?.ready)return cb?.();au.A.resume();const u=S.T%LOOP;if(u<20||u>30)S.T=21;play(au.run,1);ended=cb};
// a click revs at once: the recording is decoded as soon as the page has loaded
const rev=async()=>{S.gust=Math.min(1.4,S.gust+1);kick();if(muted)return;await make();if(au?.ready){au.A.resume();const f=ended;ended=null;play(au.rev,.8);au.now.r=1;f?.()}};
// the wind is there for the whole opening and dies away as the prices section arrives
const tone=()=>{if(!au)return;const t=au.A.currentTime;if(au.now){const v=au.now.e[(t-au.now.t)*20|0];if(v)S.gust=Math.max(S.gust,v*1.45)}
 const v=S.on?sm(.06,.85,host.getBoundingClientRect().bottom/S.H):0,c=S.C,s=.5+.5*Math.sin(c*.53)*Math.sin(c*.19+1),q=Math.max(0,Math.sin(c*.31+2))**3,b=Math.sin(Math.PI*S.D),g=Math.min(1.4,S.gust);
 au.f.frequency.setTargetAtTime(240+230*s+g*520+b*420,t,.3);au.g.gain.setTargetAtTime(v*(.17+.10*s+g*.14+b*.20),t,.25);au.f2.frequency.setTargetAtTime(700+500*s+g*700+b*600,t,.4);au.g2.gain.setTargetAtTime(v*(.05+.12*q+g*.10+b*.16),t,.35);au.en.gain.setTargetAtTime(v*(au.now?.r?1:cl(1-S.p*3.2,0,1)),t,.06)};
let moved=false,born=performance.now();
const host=document.getElementById('top'),pin=host.querySelector('.pin');
for(const n of['wheel','touchmove','keydown'])addEventListener(n,()=>moved=true,{passive:true});addEventListener('scroll',()=>{if(!PRO||scrollY<S.H*.1)return;moved||performance.now()-born>4000?finish():scrollTo(0,0)},{passive:true});
addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();S.tx=cl((e.clientX-r.left)/r.width);S.ty=cl((e.clientY-r.top)/r.height);S.mo=mix(S.mo,1,.12)},{passive:true});
new ResizeObserver(()=>{fit();kick()}).observe(host.querySelector('.pin'));
const io=new IntersectionObserver(e=>{S.on=e[0].isIntersecting&&!document.hidden;if(S.on)kick();else tone()});io.observe(host);document.addEventListener('visibilitychange',()=>{S.on=!document.hidden&&host.getBoundingClientRect().bottom>0;if(S.on)kick();else tone()});
window.Film={state:S,scroll:(p,D=0,wd=0)=>{S.p=p;if(p>.012&&(moved||performance.now()-born>4000))finish();S.D=D;S.wd=wd},box:wide,gust:rev,sound,mute,muted:()=>muted,story,skip:finish,telling:()=>PRO,seek:t=>{finish();S.Vi=1;S.T=t;kick()},seekStory:t=>{Pt=t}};
{let a=null;try{a=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch(e){}if(a&&a.id!=='top')PRO=false;else try{history.scrollRestoration='manual'}catch(e){}if(PRO&&scrollY)scrollTo(0,0)}if(!PRO){doc.classList.add('done');S.Vi=1}
fit();start().then(()=>{document.documentElement.classList.add('film-on');kick();make();}).catch(e=>{console.warn(e);PRO=false;doc.classList.add('film-off','done')});
}
