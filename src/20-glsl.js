// Shared shader library. Every material in the world is lit and fogged by the same functions,
// so the places blend into one another by position instead of by switching scenes.
const LIB = /* glsl */`
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;
#define PI 3.14159265
uniform float uTime,uNight,uSpace,uUnder,uWL,uDeepStar,uCloudFog,uPass,uTaps,uPlanarOn,uPlanarY,uHeadOn,uBrakeOn,uFold,uFlash,uGolden,uCabG,uNoon;uniform vec4 uWave;uniform vec4 uTod,uCityW;uniform vec2 uWet;uniform vec3 uGlowC;
uniform vec4 uHeadL;uniform vec3 uSunDir,uSunCol,uMoonDir,uMoonCol,uLVmin,uLVsize,uHeadPos,uHeadDir,uTailPos,uFocus;
uniform mat3 uStarRot;
uniform mat4 uShadowM,uShadowN,uPlanarM;
uniform sampler2D uNoise,uNorm,uHMap,uTrail,uPlanar;uniform vec4 uFl[6];uniform float uFlOn;uniform vec4 uPt;uniform vec3 uPtC;
uniform samplerCube uCube,uNebula;
uniform sampler3D uLV,uLD;
uniform sampler2DShadow uShadow,uShadowF;
uniform vec3 uKon[3];
uniform float uKonL[3];
uniform float uMem[12],uTrain; uniform mat4 uCarM; uniform float uCarA;

// A street that has been folded into the sky is painted as it lies on the ground: its own lamps, its own wet asphalt. fA: how far it is turned here, fR: where that is in the world.
float fA=0.; vec3 fR=vec3(0.);
vec3 fUp(vec3 v){float c=cos(fA),s=sin(fA);return vec3(v.x*c+v.y*s,v.y*c-v.x*s,v.z);}
vec3 fDn(vec3 v){float c=cos(fA),s=sin(fA);return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);}
#define UNFOLD if(vFl.w>.0005){fA=vFl.w;fR=P;P=vFl.xyz;N=fDn(N);V=fDn(V);}
float sat(float x){return clamp(x,0.,1.);}
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
vec3 ss(vec3 a,vec3 b,vec3 x){vec3 t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float spaceAt(float y){return smoothstep(210.,360.,y);}
float nightAt(vec3 p){return mix(1.-smoothstep(-150.,-78.,p.x),uTod.y,uTod.x)*(1.-spaceAt(p.y));}
float tun(vec3 p){return abs(p.x+94.7)<7.9&&p.y>2.&&p.y<11.2?smoothstep(237.,252.,p.z)*(1.-smoothstep(320.,335.,p.z)):0.;}
float wetAt(vec3 p){return mix(nightAt(p),uWet.y,uWet.x)*(1.-tun(p));}
// sodium lamps along both walls of the tunnel
vec3 tunL(vec3 p,vec3 n){float z=(fract(p.z/7.+.5)-.5)*-7.;vec3 s=vec3(0.);for(int i=0;i<2;i++){vec3 v=vec3((i==0?-5.3:5.3)-(p.x+94.7),9.0-p.y,z);float d2=dot(v,v);s+=vec3(1.,.64,.29)*(.16+max(dot(n,v/sqrt(d2)),0.))/(1.+d2*.105);}return s*1.45;}

// ---------- sky ----------
vec3 skyGold(vec3 d){
  float y=max(d.y,0.),sd=max(dot(d,uSunDir),0.);
  float side=dot(normalize(d.xz+1e-4),normalize(uSunDir.xz))*.5+.5;
  vec3 hor=mix(vec3(.66,.36,.34),vec3(1.02,.50,.23),side*side);
  vec3 mid=mix(vec3(.44,.31,.40),vec3(.62,.38,.33),side);
  vec3 zen=vec3(.150,.300,.365);
  vec3 c=mix(hor,mid,ss(0.,.24,y)); c=mix(c,zen,ss(.10,.72,y));
  c+=vec3(1.,.46,.17)*pow(sd,7.)*.34+vec3(1.,.68,.36)*pow(sd,60.)*.55;
  return c;
}
vec3 skyNoon(vec3 d){
  float y=max(d.y,0.),sd=max(dot(d,uSunDir),0.);
  vec3 c=mix(vec3(.74,.88,1.02),vec3(.36,.58,.93),ss(0.,.30,y)); c=mix(c,vec3(.135,.30,.70),ss(.18,.95,y));
  return c+vec3(1.,.93,.80)*(pow(sd,9.)*.22+pow(sd,90.)*.6);
}
vec3 skyDay(vec3 d){vec3 g=skyGold(d);float z=uTod.x*uTod.z;return z>.001?mix(g,skyNoon(d),z):g;}
vec3 skyNight(vec3 d){
  float y=max(d.y,0.);
  vec3 c=mix(vec3(.030,.038,.095),vec3(.0055,.0105,.032),ss(0.,.5,y));
  c+=vec3(.036,.024,.052)*exp(-y*7.);
  float sea=ss(.15,1.,d.x)*(1.-.75*uTod.x);
  c+=(vec3(.78,.29,.13)*exp(-y*9.)+vec3(.10,.05,.10)*exp(-y*3.))*sea*sea*.62;
  return c;
}
float nightSky(vec3 d){return mix(sat(uNight+(1.-uNight)*.34*ss(.05,.95,-d.x)),uTod.y,uTod.x);}
vec3 skyLo(vec3 d){
  vec3 c=mix(skyDay(d),skyNight(d),nightSky(d));
  vec3 s=vec3(.012,.010,.034)+vec3(.05,.022,.075)*exp(-abs(d.y)*2.4);
  return mix(c,s,uSpace);
}
float starLayer(vec3 d,float sc,float dens){
  vec3 q=d*sc,c=floor(q),h=h33(c+7.);
  float r=length(fract(q)-.2-.6*h33(c+31.));
  float on=step(1.-dens,h.x);
  float tw=.7+.3*sin(uTime*(1.+3.*h.y)+h.z*40.);
  return on*ss(.13,.0,r)*pow(h.z,2.)*tw;
}
vec3 stars(vec3 d){
  float a=starLayer(d,90.,.09)*2.6+starLayer(d.zxy,210.,.10)*1.3;
  return a*mix(vec3(1.,.82,.62),vec3(.72,.80,1.),h21(floor(d.xy*70.)));
}
// a flower from the front. q -1..1, its number, how far open, its colour
vec4 bloom(vec2 q,float sd,float o,vec3 c){
  float n=5.+floor(fract(sd*7.3)*2.99),s=6.28318/n,r=length(q)/max(o,.05),a=atan(q.y,q.x)+sd*40.,k=(fract(a/s)-.5)*2.,k2=(fract(a/s+.5)-.5)*2.;
  float e=mix(.40,.97,pow(max(cos(k*1.5708),0.),.6))-.13*exp(-k*k*46.)*step(.5,fract(sd*3.1)),e2=mix(.26,.62,pow(max(cos(k2*1.5708),0.),.6)),w=fwidth(length(q))/max(o,.05)*1.2+.004;
  float A=ss(e+w,e-w,r),B=ss(e2+w,e2-w,r),H=ss(.19+w,.19-w,r);
  vec3 p=c*mix(.52,1.06,ss(.10,.85,r))*(1.-.16*exp(-k*k*60.)*ss(.9,.3,r))*(1.-.22*ss(.75,1.,abs(k)));
  vec3 p2=mix(c,vec3(1.),.30)*mix(.62,1.05,ss(.1,.6,r))*(1.-.25*ss(.7,1.,abs(k2)));
  p=mix(p*(1.-.30*ss(e2+.14,e2,r)*(1.-B)),p2,B); p=mix(p,vec3(1.,.74,.20)*(.70+.45*step(.5,fract(r*24.+k*2.))),H);
  return vec4(p,A);
}
vec3 petalHue(float s){float i=floor(fract(s)*7.);return i<1.?vec3(1.,.50,.68):i<2.?vec3(1.,.93,.93):i<3.?vec3(1.,.64,.30):i<4.?vec3(.70,.50,1.):i<5.?vec3(1.,.36,.44):i<6.?vec3(.48,.70,1.):vec3(1.,.83,.32);}
// the night sky worn like a cloth, always drifting. h: the place on it, seen from its middle; N, V, the wearer's own number
vec3 galaxy(vec3 h,vec3 N,vec3 V,float sd){
  float t=uTime*.13+sd*40.,c=cos(t),s=sin(t),f=max(dot(N,V),0.); vec3 d=normalize(h-V*.35+N*.15); d.xz=mat2(c,-s,s,c)*d.xz; c=cos(t*.37);s=sin(t*.37); d.xy=mat2(c,-s,s,c)*d.xy;
  float w=texture(uNoise,d.xy*.55+t*.05).r-.5,a=texture(uNoise,d.yz*.42+w*.35+t*.035).r,b=texture(uNoise,d.zx*.50-w*.30-t*.03).r;
  vec3 g=textureLod(uNebula,d.zyx,0.).rgb*2.4+vec3(.34,.10,.62)*ss(.42,.74,a)*.60+vec3(.04,.26,.62)*ss(.44,.76,b)*.60+vec3(.95,.34,.46)*ss(.56,.80,a)*ss(.46,.70,b)*.75;
  g+=stars(d.zxy)*1.2+starLayer(d,22.,.16)*vec3(1.,.93,.85)*3.2+starLayer(d.yzx,11.,.10)*vec3(.80,.90,1.)*3.6;
  return (g+vec3(.012,.012,.050))*(.45+.55*f)+vec3(.26,.34,.95)*pow(1.-f,3.)*.45;
}
vec3 cosmos(vec3 d){
  vec3 q=uStarRot*d;
  return textureLod(uNebula,q,0.).rgb+stars(q);
}
vec3 aurora(vec3 d,float amt){
  if(d.y<.03||amt<.001)return vec3(0.);
  vec3 c=vec3(0.);
  for(int i=0;i<7;i++){
    float h=.9+float(i)*.16; vec2 p=d.xz/d.y*h;
    float w=texture(uNoise,p*.021+vec2(uTime*.0011,0.)).r;
    float b=texture(uNoise,vec2(p.x*.045+w*.55,p.y*.012+uTime*.0021)).r;
    float v=pow(1.-abs(b*2.-1.),13.);
    c+=v*mix(vec3(.10,.95,.62),vec3(.50,.20,.95),float(i)/6.)*exp(-float(i)*.28);
  }
  return c*.34*amt*ss(.03,.22,d.y);
}
vec3 skyFull(vec3 d){
  float n=nightSky(d);
  vec3 g=skyDay(d);
  vec3 col=g*(1.-n)+skyNight(d)*n;
  float space=max(uSpace,uDeepStar);
  if(d.y>.005&&space<.995){
    vec2 p=d.xz/(d.y+.13);
    float w=texture(uNoise,p*.018+uTime*.0005).a;
    float c=texture(uNoise,p*vec2(.035,.085)+vec2(uTime*.0012,w*.35)).r*.66+texture(uNoise,p*vec2(.13,.27)+uTime*.002).a*.34;
    float a=ss(.50,.80,c)*ss(.0,.14,d.y);
    float sd=max(dot(d,uSunDir),0.);
    vec3 lit=mix(vec3(.62,.30,.30),vec3(1.22,.66,.38),ss(.2,1.,sd));
    lit=mix(lit,vec3(1.05,1.08,1.12),uTod.x*uTod.z); lit=mix(lit,vec3(.030,.034,.070),n);
    col=mix(col,lit,a*.72);
    col+=stars(d)*n*(1.-a)*.55*ss(.02,.35,d.y);
    float disc=ss(.99930,.99962,dot(d,uSunDir));
    col+=vec3(3.2,1.75,.80)*disc*(1.-n)*(1.-a*.6);
    vec3 md=uMoonDir; float mc=dot(d,md);
    float mdisc=ss(.99955,.99966,mc);
    col+=n*(vec3(.80,.86,1.)*mdisc*(.75+.35*texture(uNoise,d.xy*3.).r)+vec3(.10,.13,.22)*pow(max(mc,0.),340.));
    // the second moon, a memory
    float m2=dot(d,normalize(vec3(-.22,.42,-.88)));
    col+=uMem[2]*(vec3(1.,.72,.60)*ss(.9982,.99835,m2)*(.55+.4*texture(uNoise,d.zy*2.).r)*(1.-a)+vec3(.16,.08,.08)*pow(max(m2,0.),180.));
  }
  col+=aurora(d,uMem[0]*(1.-uSpace)*(.45+.55*n));
  if(space>.001)col=mix(col,cosmos(d),space);
  if(uMem[8]>.5){ // shooting stars, a memory
    for(int i=0;i<3;i++){
      float k=floor(uTime*.23+float(i)*.37),f=fract(uTime*.23+float(i)*.37)*3.2;
      vec3 a=normalize(vec3(h11(k+float(i)*9.)*2.-1.,.25+.6*h11(k*1.7+4.),h11(k*2.3+float(i))*2.-1.));
      vec3 t=normalize(cross(a,vec3(.3,1.,.2)));
      vec3 q=d-dot(d,a)*a; float al=dot(d,t)-f*.5+.25,ac=length(d-a*dot(d,a)-t*dot(d,t));
      float s=ss(.0022,.0,ac)*ss(-.22,0.,al)*ss(.004,.0,al)*step(0.,dot(d,a))*ss(1.1,.6,f);
      col+=vec3(1.,.9,.78)*s*1.5*max(n,uSpace);
    }
  }
  return col;
}

// ---------- water ----------
float coast(float z){return 14.*sin(z*.0083)+6.*sin(z*.0213+1.3);}
float swBase(float z,float t){return t*.72-z*.012+1.1*sin(z*.023);}
float swash(float z,float t){return .08+.25*sin(swBase(z,t))+.07*sin(t*.31+z*.05);}
float laneK(vec2 p){float k=smoothstep(7.,36.,abs(p.y-2.));return mix(.10,1.,max(k,smoothstep(166.,215.,p.x)));} // the sea lies still along the way to the Wake Up door
float brAmp(float s,float z,float t){return ss(2.,20.,s)*(1.-ss(45.,150.,s))*(.72+.34*sin(z*.017+t*.05));}
float waveH(vec2 p,float t){
  float s=p.x-coast(p.y),deep=ss(15.,140.,s);
  float h=.34*sin(dot(p,vec2(.055,.021))+t*.72)+.20*sin(dot(p,vec2(.083,-.061))+t*.95)+.10*sin(dot(p,vec2(.17,.11))+t*1.35);
  h*=.25+.75*deep;
  float th=swBase(p.y,t)+.9+.30*s; float c=.5+.5*sin(th-.55*cos(th)*(1.-ss(10.,60.,s)));
  h+=brAmp(s,p.y,t)*.95*(c*c*c-.2); h*=laneK(p);
  return mix(swash(p.y,t),h,ss(0.,24.,s));
}
vec3 home(vec3 P);
bool inKon(vec3 p){ p=home(p);
  for(int i=0;i<3;i++){vec3 q=p-uKon[i]; if(abs(q.x)<9.&&abs(q.z)<6.&&q.y>-.4&&q.y<3.7)return true;}
  return false;
}
float caustic(vec3 P){
  vec2 p=P.xz-uSunDir.xz*(P.y*.6);
  float a=texture(uNoise,p*.052+vec2(uTime*.013,uTime*.007)).g,b=texture(uNoise,p*.069-vec2(uTime*.011,uTime*.014)).g;
  float c=min(a,b); return c*c*c*3.4;
}
// colour scattered back by water at depth y (<=0)
vec3 deepCol(float y,vec3 d){
  float k=max(-y,0.);
  vec3 c=vec3(.018,.215,.235)*exp(-k*.040)+vec3(.004,.050,.092)*exp(-k*.0165);
  c*=.72+.5*max(d.y,0.)+.55*pow(max(dot(d,normalize(uSunDir+vec3(0.,.8,0.))),0.),5.);
  return c*(1.-uDeepStar);
}

// ---------- light ----------
// where a point of a repeated street stands in the first one
vec3 home(vec3 P){if(P.x>-112.||P.y>190.)return P;if(P.x<-432.&&P.x>mix(-590.,-9e3,uCityW.x)&&!(P.x>-590.&&abs(P.z+10.)<50.))P.x+=318.*ceil((-432.-P.x)/318.);P.z=mod(P.z+350.,600.)-350.;return P;}
// the shop's own current: when its breaker is off, so is every light it feeds
float power(vec3 P){return uKonL[0]>.999?1.:mix(uKonL[0],1.,ss(13.,22.,distance(P.xz,uKon[0].xz+vec2(2.,5.))));}
float feed(vec3 P){vec3 q=P-uKon[0];return uKonL[0]>.999||abs(q.x)>10.7||q.z<-6.6||q.z>13.8||q.y>9.||q.y<-1.?1.:uKonL[0];}
vec3 volLight(vec3 P,vec3 N){ P=home(P);
  vec3 q=(P+N*.6-uLVmin)/uLVsize;
  if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return vec3(0.);
  vec3 c=texture(uLV,q).rgb,d=texture(uLD,q).rgb*2.-1.;
  vec3 e=ss(vec3(0.),vec3(.02),q)*ss(vec3(1.),vec3(.97),q);
  return c*e.x*e.z*e.y*(.34+.9*max(dot(N,d),0.))*power(P);
}
vec3 volLightFog(vec3 P){ P=home(P);
  vec3 q=(P-uLVmin)/uLVsize;
  if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return vec3(0.);
  vec3 c=textureLod(uLV,q,0.).rgb*power(P); return c/(1.+.95*dot(c,vec3(.333)))*(1.-.68*uWet.x*(1.-uWet.y)); // mist drinks light, but never whites out
}
vec3 konLight(vec3 P,vec3 N){ P=home(P);
  vec3 s=vec3(0.);
  for(int i=0;i<3;i++){
    if(uKonL[i]<.01)continue;
    vec3 q=P-uKon[i];
    if(abs(q.x)<9.02&&abs(q.z)<6.02&&q.y>-.4&&q.y<3.75){
      float e=.62+.38*N.y; float cor=ss(0.,1.4,9.-abs(q.x))*.25+.75;
      float occ=ss(-.1,1.1,q.y)*.35+.65; s+=vec3(1.,.985,.95)*(.10+.52*e*e)*cor*occ*uKonL[i];
    } else if(dot(q,q)<2600.){
      vec3 src=vec3(clamp(q.x,-8.,8.),1.9,6.1); vec3 v=src-q; float d2=dot(v,v);
      float f=ss(-1.,2.5,q.z-5.5)/(1.+d2*.055);
      s+=vec3(.95,.93,1.)*f*(.35+.65*max(dot(N,v/sqrt(d2+.01)),0.))*.62*uKonL[i];
    }
  }
  return s;
}
vec3 headLight(vec3 P,vec3 N){ if(fA>0.){P=fR;N=fUp(N);}
  vec3 s=vec3(0.);
  if(uHeadOn>.01){ // two lamps, worked out in the car's own space: a wide pool, a hot middle, a flat cutoff that climbs towards the kerb
    vec3 cp=(uCarM*vec4(P,1.)).xyz;
    if(cp.z>uHeadL.z&&cp.z<100.){
      vec3 cn=mat3(uCarM)*N; float e=0.;
      for(int i=0;i<2;i++){ vec3 v=cp-vec3(i==0?uHeadL.x:-uHeadL.x,uHeadL.yz); float z=max(v.z,.02),az=v.x/z,el=v.y/z,d2=dot(v,v);
        float ct=-.006+clamp(az+.02,0.,.30)*.20,a2=az*az,h=(el-ct+.026)/.042,w=(el+.10)/.20,r2=a2+el*el;
        float low=(1.25*exp(-a2/.075-h*h)+.62*exp(-a2/.85-w*w))*ss(ct+.014,ct-.010,el)+.105*exp(-a2/.70)*ss(.55,.0,el)*ss(-.02,.02,el-ct);
        e+=mix(low,.95*exp(-r2/.05)+.35*exp(-r2/.34),uHeadL.w)/(1.+d2*.009)*mix(.25,1.,max(dot(cn,-v)*inversesqrt(d2),0.)); }
      s+=vec3(1.,.90,.74)*uHeadOn*e*9.5*ss(100.,45.,cp.z);
    }
  }
  if(uBrakeOn>.01){vec3 v=uTailPos-P; float d2=dot(v,v); s+=vec3(1.,.07,.045)*uBrakeOn/(1.+d2*.9)*(.3+.7*max(dot(N,normalize(v)),0.));}
  return s;
}
float shadowAt(vec3 P,vec3 N){
  if(uTaps<.5||fA>.35)return 1.; float fs_=0.; if(fA>0.){fs_=ss(.02,.35,fA);P=fR;N=fUp(N);}
  float nk=0.,ns=1.; // the fine layer, a few metres round the eye
  if(uTaps>5.){ vec3 f=(uShadowN*vec4(P+N*.012,1.)).xyz; vec2 k=abs(f.xy-.5)*2.; nk=ss(1.,.82,max(k.x,k.y))*step(f.z,1.)*step(0.,f.z);
    if(nk>0.){ ns=0.; f.z-=.00016; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)ns+=texture(uShadowF,f+vec3(float(i),float(j),0.)*(1.5/2048.)); ns/=9.; if(nk>=1.)return ns; } }
  vec4 c=uShadowM*vec4(P+N*.05,1.); vec3 q=c.xyz/c.w;
  vec2 e=abs(q.xy-.5)*2.; float edge=ss(.84,1.,max(e.x,e.y));
  if(edge>=1.||q.z>1.)return mix(1.,ns,nk);
  float s=0.,r=1.35/2048.; q.z-=.0007;
  if(uTaps<5.){
    s=texture(uShadow,q+vec3(-r,-r,0.))+texture(uShadow,q+vec3(r,-r,0.))+texture(uShadow,q+vec3(-r,r,0.))+texture(uShadow,q+vec3(r,r,0.)); s*=.25;
  } else { for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uShadow,q+vec3(float(i)*r*1.4,float(j)*r*1.4,0.)); s/=9.; }
  return mix(mix(mix(s,1.,edge),ns,nk),1.,fs_);
}
vec3 ambient(vec3 P,vec3 N,float ng,float sp){
  float u=N.y*.5+.5;
  vec3 g=mix(vec3(.30,.185,.125),vec3(.30,.33,.42),u)+vec3(.30,.13,.06)*max(dot(N,normalize(vec3(uSunDir.x,.05,uSunDir.z))),0.);
  g=mix(g,mix(vec3(.44,.42,.38),vec3(.60,.75,1.00),u),uTod.x*uTod.z);
  vec3 n=mix(vec3(.018,.016,.030),vec3(.026,.036,.078),u);
  vec3 s=mix(vec3(.050,.034,.092),vec3(.115,.098,.195),u)+vec3(.17,.075,.17)*max(-N.x,0.)+vec3(.05,.07,.15)*max(N.x,0.);
  return mix(mix(g,n,ng),s,sp);
}
// the floodlights nearest to you on a night circuit: tall white lamps, wide pools that meet
vec3 flood(vec3 P,vec3 N){vec3 s=vec3(0.);for(int i=0;i<6;i++){vec3 v=uFl[i].xyz-P;float d2=dot(v,v),l=sqrt(d2);s+=vec3(.92,.96,1.)*uFl[i].w*(.22+.78*max(dot(N,v/l),0.))*ss(75.,20.,l)/(1.+d2*.0045);}return s*uFlOn;}
float D_ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d+1e-5);}
vec3 shadeP(vec3 P,vec3 N,vec3 V,vec3 alb,float ro,float me,float ao,vec3 env,float envW){
  float sp=spaceAt(P.y),ng=nightAt(P);
  vec3 kd=normalize(mix(uSunDir,uMoonDir,ng)),kc=mix(uSunCol,uMoonCol,ng);
  kc=mix(kc,vec3(1.45,1.12,.80),sp);
  vec3 amb=ambient(P,N,ng,sp);
  vec3 cq=(uCarM*vec4(P,1.)).xyz; if(uCarA>.01&&abs(cq.z)<3.&&abs(cq.x)<1.8&&cq.y<-.16&&cq.y>-1.3){vec2 cd=max(abs(cq.xz)-vec2(.62,1.72),0.);float cs=1.-uCarA*.88*ss(.62,0.,length(cd))*ss(-1.3,-.5,cq.y)*ss(-.16,-.34,cq.y);ao*=cs;kc*=mix(1.,cs,.8);}
  bool ik=inKon(P); float tn=tun(P); if(tn>0.){amb*=1.-.95*tn;kc*=1.-.98*tn;}
  float uw=(sp<.01&&P.y<waveH(P.xz,uTime)-.02&&P.x>-30.&&!ik)?1.:0.;
  float sh=ik?0.:shadowAt(P,N);
  if(uw>.5){
    float k=max(-P.y,0.); vec3 ex=exp(-k*vec3(.125,.040,.032));
    kd=normalize(kd+vec3(0.,.95,0.));
    kc*=ex*(.45+caustic(P)*exp(-k*.022)*ss(.1,2.2,k))*ss(.0,.35,k+.12);
    amb=vec3(.05,.20,.235)*(.35+.65*(N.y*.5+.5))*exp(-k*.031)+vec3(.0,.011,.021)*exp(-k*.004);
    amb+=vec3(.0,.020,.034)*ss(50.,90.,k); amb+=vec3(.03,.24,.30)*ss(30.,0.,distance(P,uFocus))*ss(50.,110.,k)*(.4+.6*max(dot(N,normalize(uFocus-P)),0.));
  }
  float nl=max(dot(N,kd),0.);
  vec3 H=normalize(kd+V); float nh=max(dot(N,H),0.),nv=max(dot(N,V),.02),vh=max(dot(V,H),0.);
  float a=max(ro*ro,.012);
  vec3 F0=mix(vec3(.04),alb,me);
  vec3 F=F0+(1.-F0)*pow(max(1.-vh,0.),5.);
  float vis=.25/mix(nl*nv+.02,1.,a*.5+.02);
  vec3 direct=kc*sh*nl;
  vec3 diffC=alb*(1.-me);
  vec3 pl=volLight(P,N)*(1.-uw)+konLight(P,N)+headLight(P,N); if(tn>0.)pl+=tunL(P,N)*tn; if(uFlOn>.01)pl+=flood(P,N); if(uPt.w>0.){vec3 pv=uPt.xyz-P;float pd=dot(pv,pv);pl+=uPtC*(.25+.75*max(dot(N,pv/sqrt(pd+.001)),0.))/(1.+pd*.45)*ss(uPt.w*uPt.w,0.,pd);}
  vec3 o=diffC*(direct*.95+(amb+pl)*ao);
  o+=direct*F*min(D_ggx(nh,a)*vis,14.);
  vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(max(1.-nv,0.),5.);
  o+=env*Fe*ao*envW;
  o+=pl*F0*(1.-ro)*.6*ao;
  return o;
}
vec3 envAt(vec3 P,vec3 N,vec3 V,float ro){
  vec3 R=reflect(-V,N); if(fA>0.)R=fUp(R);
  return uPass>.5?skyLo(R):textureLod(uCube,R,ro*5.5).rgb;
}
// the light that comes into a car through its glass: what stands outside each window, blurred, falling on whatever faces that window. A: car to world, q: place in the car
vec3 cabL(mat3 A,vec3 q,vec3 N){
  if(uPass>1.5)return ambient(cameraPosition,N,uNight,uSpace)*3.;
  vec3 s=vec3(0.);
  vec3 f=A*vec3(0.,.42,.91),b=A*vec3(0.,.37,-.93),l=A*vec3(.91,.36,.21),r=A*vec3(-.91,.36,.21);
  s+=textureLod(uCube,f,5.2).rgb*(.30+.70*max(dot(N,f),0.))*ss(-1.3,.7,q.z)*1.15;
  s+=textureLod(uCube,b,5.2).rgb*(.22+.78*max(dot(N,b),0.))*ss(.9,-1.2,q.z)*.75;
  s+=textureLod(uCube,l,5.2).rgb*(.22+.78*max(dot(N,l),0.))*(.55+.45*ss(-.8,.7,q.x))*.8;
  s+=textureLod(uCube,r,5.2).rgb*(.22+.78*max(dot(N,r),0.))*(.55+.45*ss(.8,-.7,q.x))*.8;
  s=mix(s,vec3(dot(s,vec3(.3,.55,.15)))*mix(vec3(1.05,1.,.93),vec3(1.),uNight),mix(.62,.38,uNight)); return s*mix(.16,1.,ss(.18,.90,q.y))*uCabG*mix(1.+.9*uTod.x*uTod.z,2.6,uNight); /* eyes that sit in the dark open up to it */
}
vec3 shade(vec3 P,vec3 N,vec3 V,vec3 alb,float ro,float me,float ao){return shadeP(P,N,V,alb,ro,me,ao,envAt(P,N,V,ro),1.);}

// ---------- air and water between the eye and a point ----------
vec3 hazeCol(vec3 rd){return skyLo(normalize(vec3(rd.x,abs(rd.y)*.35+.025,rd.z)));}
vec3 mistCol(vec3 rd){return skyLo(normalize(vec3(rd.x*.6,.32,rd.z*.6)))*1.25+vec3(.010,.010,.018);}
vec3 atmos(vec3 col,vec3 P){
  vec3 ro=cameraPosition,v=(fA>0.?fR:P)-ro; float d=length(v); vec3 rd=v/max(d,1e-4);
  if(uUnder>.5){
    if(inKon(P)&&inKon(ro))return col;
    vec3 ext=mix(mix(vec3(.095,.031,.026),vec3(.060,.021,.017),ss(-30.,-90.,ro.y)),vec3(.05,.022,.018),uDeepStar);
    vec3 T=exp(-ext*d);
    vec3 ins=uSpace>.5?vec3(.006,.008,.022):deepCol(ro.y*.75+P.y*.25+rd.y*7.,rd);
    return col*T+ins*(1.-exp(-ext*vec3(.55,.9,.95)*d));
  }
  float dw=d;
  if(P.y<-.02&&uSpace<.5&&P.x>-30.&&!inKon(P)){
    float w=d*(-P.y)/max(ro.y-P.y,.001); dw=d-w; w=min(w,-P.y*2.4);
    vec3 T=exp(-vec3(.30,.085,.062)*w);
    col=col*T+vec3(.014,.115,.120)*(1.-T)*mix(1.,.05,nightAt(P));
  }
  float n=.5*(uNight+nightAt(P)),sp=.5*(uSpace+spaceAt(P.y));
  float den=mix(.00052,.0021,n)*(1.-.94*sp);
  float hf=exp(-max(min(P.y,ro.y)-4.,0.)*.011);
  float f=1.-exp(-dw*den*mix(.55,1.,hf));
  f=max(f,(1.-exp(-dw*dw*2.2e-7))*(1.-sp));
  vec3 hz=hazeCol(rd);
  hz+=vec3(.010,.009,.020)*n*hf; if(fA>0.)hz=mix(hz,skyLo(rd),ss(.05,.9,fA)); /* what hangs overhead fades into the sky that is behind it */
  // the far ends of the land dissolve into sea mist, and from the stars the world below is only a glow
  if(P.y<200.){ /* the hills end at the rim of their map; the town and the beach go on into the haze */ if(P.x<coast(P.z)+200.)f=max(f,ss(1050.,1600.,d)); if(uCityW.z>.001)f=max(f,uCityW.z*ss(190.,300.,d)*ss(16.,34.,P.y)*step(-104.,P.x)); /* the road in the sky is only over one of the towns: near the seam it hides in the haze */ if(uCityW.x<.5)f=max(f,max(ss(768.,797.,abs(P.z))*ss(-560.,-640.,P.x),ss(-2405.,-2437.,P.x))); float up=ss(.12,.58,uSpace); f=max(f,up); hz=mix(hz,mix(vec3(.085,.050,.100),vec3(.028,.026,.062),ss(100.,-300.,P.x)),up); }
  if(uWave.w>.001&&P.y<150.){ // behind the running ring the city shows how it is drawn: lines of light, level by level
    float w=length(P.xz-uWave.xy)-uWave.z,bk=exp(min(w,0.)*.085)*step(w,0.);vec3 g3=vec3(P.y*1.6,P.x*.5,P.z*.5),fw=fwidth(g3)+1e-4,ln=1.-smoothstep(vec3(0.),fw*1.3,abs(fract(g3+.5)-.5));ln*=1.-smoothstep(.25,.6,fw);
    float gl=max(ln.x,max(ln.y,ln.z)*.7)*bk*.9+exp(-abs(w)*1.7)*1.5+exp(-abs(w)*.35)*.16;col+=mix(vec3(.30,.62,1.25),vec3(1.05,.55,1.25),sat(-w*.05))*gl*uWave.w*exp(-uWave.z*.004)*(1.-uSpace); }
  if(uCityW.y>.0005){float m=1.-exp(-max(d-2.5,0.)*uCityW.y);col=mix(col,hz,sat(f));f=m;hz=mistCol(rd);}
  col=mix(col,hz,sat(f));
  if(uCloudFog>.001){
    vec3 cc=mix(vec3(.62,.42,.42),vec3(.10,.085,.19),max(ss(200.,250.,ro.y),nightSky(rd)));
    col=mix(col,cc,(1.-exp(-min(d,89.)*.045*uCloudFog)));
  }
  return col;
}
// normal from the shared normal map projected on the dominant axis
vec3 bump(vec3 N,vec2 uv,float k){vec2 t=(texture(uNorm,uv).rg*2.-1.)*k; vec3 a=abs(N);
  if(a.y>a.x&&a.y>a.z)return normalize(N+vec3(t.x,0.,t.y)); if(a.x>a.z)return normalize(N+vec3(0.,t.y,t.x)); return normalize(N+vec3(t.x,t.y,0.));}
vec2 dom(vec3 P,vec3 N){vec3 a=abs(N);return a.y>a.x&&a.y>a.z?P.xz:(a.x>a.z?P.zy:P.xy);}
vec3 planar(vec3 P,vec2 off,float lod){vec4 c=uPlanarM*vec4(P,1.);vec2 q=c.xy/c.w+off;vec3 r=textureLod(uPlanar,q,lod).rgb*(1.+uNoon*4.);return r/(1.+uNoon*.62*max(r.r,max(r.g,r.b)));}
`;

// Vertex side: the dream can fold the western streets upward.
const VLIB = /* glsl */`
precision highp float; precision highp int;
uniform float uTime,uFold; uniform vec4 uCityW; uniform vec3 uFocus; uniform float uMem[12];
const float FX=-262.; uniform vec4 uWave; /* x, z, how far it has run, how strong */ float ss_(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
varying vec4 vFl; // where it lies when the street is flat, and how far it is turned
vec3 foldP(vec3 p,inout vec3 n){
  if(uWave.w>.001&&p.y<150.){float l=length(p.xz-uWave.xy),q=(l-uWave.z+9.)/11.;p.y+=exp(-q*q)*uWave.w*exp(-l*.006)*max(p.y-5.,0.)*.17;} // only up and down: what hangs on a wall stays on it
  vFl=vec4(p,0.); float a=FX-p.x; if(uFold<.002||a<=0.||p.y>150.)return p;
  float k=uFold*.0105,th=a*k,tm=2.15,ex=0.; if(th>tm){ex=(th-tm)/k;th=tm;} vFl.w=th;
  float c=cos(th),s=sin(th),h=p.y-4.,r=1./k-h;
  vec3 q=vec3(FX-s*r-c*ex,4.+1./k-c*r+s*ex,p.z);
  n=vec3(n.x*c+n.y*s,-n.x*s+n.y*c,n.z);
  return q;
}
`;
