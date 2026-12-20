varying vec3 pos,norm;
uniform sampler2D grain,studio,lightMapA;
uniform float dusk,bronze,zone;
float noise2(vec2 p){return texture2D(grain,p).r-.5;}
float cloud(vec2 p){return noise2(p)*.46+noise2(p*3.7)*.28+noise2(p*15.)*.19+noise2(p*47.)*.16;}
float bell(vec2 a){return exp(-dot(a,a));}
void main(){
 vec3 p=pos-vec3(zone,0.,0.);
 vec3 N=normalize(norm)*(gl_FrontFacing?1.:-1.);
 vec3 V=normalize(cameraPosition-pos);
 float grit=texture2D(grain,gl_FragCoord.xy/256.).g-.5;
 float facing=max(0.,dot(N,normalize(vec3(1.,.87,.36))));
 vec3 warm=vec3(1.,.415,.123);
 vec3 ray=vec3(0.,1.51,0.)-p;
 float pool=max(dot(N,normalize(ray)),0.)/(.42+dot(ray,ray)*1.9);
 vec3 ambient=mix(vec3(.24,.214,.19)+vec3(.89,.81,.69)*facing,vec3(.042,.033,.032)+pool*warm*2.8,dusk);
 vec3 c=ambient*.4;
 #ifdef Wall
 vec3 m=texture2D(lightMapA,vec2(p.x/6.+.5,p.y/3.)).rgb;
 vec2 st=pos.xy;
 #if LITE
 float pores=cloud(st*.09);
 #else
 float pores=cloud(st*.046)+.78*cloud(st*.33)+.61*noise2(st*1.7);
 #endif
 float edge=1.-.38*exp(-abs(1.25-pos.x)*7.);
 float shadow=1.-.28*bell((p.xy-vec2(-.22,.62))*vec2(.94,3.2));
 vec3 day=m.r*vec3(1.,.865,.693)+vec3(.082,.077,.071);
 vec3 night=vec3(.016,.014,.016)+vec3(.028,.031,.048)*m.r+warm*(m.g*.59+m.b*.87);
 c=mix(day,night,dusk)*edge*shadow*(1.+.24*pores);
 #endif
 #ifdef Sky
 c=mix(vec3(1.65,1.47,1.23),vec3(.103,.135,.22),dusk)*(.6+p.y*.27);
 #endif
 #ifdef Reveal
 c=ambient*.76;
 #endif
 #if defined(Leaf) || defined(Pin)
 vec3 R=reflect(-V,N);
 vec2 uv=vec2(.5+atan(R.x,R.z)/6.283,.5+asin(clamp(R.y,-1.,1.))/3.142);
 float r=length(p.xz*vec2(1.,1.42));
 float b=bronze;
 float brush=noise2(vec2(r*4.,p.y*.08))+.6*noise2(vec2(r*14.,p.z*.19));
 #ifdef Pin
 b=0.;brush=noise2(p.xy*vec2(.25,14.));
 #endif
 float rough=mix(2.95,4.18,b)-float(LITE);
 float env=textureLod(studio,uv,rough).r*(.59+.41*sin(12.*R.x+2.1*R.z+R.y));
 float rim=pow(1.-max(dot(N,V),0.),4.);
 vec3 metal=mix(vec3(.94,.525,.209),vec3(.078,.055,.047),b);
 float ao=.34+.66*smoothstep(.037,.33,r);
 #ifdef Pin
 ao=.94;
 #endif
 c=metal*(.018+env*env*2.27+facing*.11)*ao*(1.+.39*brush)*mix(1.,.46,dusk);
 c+=vec3(1.,.78,.5)*(.25+.75*env)*rim*.54;
 c+=warm*(.09+1.27*dusk)*max(0.,-N.y)*exp(-r*2.5)*(.18+env);
 #endif
 #ifdef Diffuser
 c=mix(vec3(.91,.75,.52),vec3(3.,1.68,.74),dusk);
 #endif
 #ifdef Cable
 c=ambient*.024;
 #endif
 #ifdef Walnut
 vec2 w=pos.xz+vec2(pos.y*.01,pos.y);
 w.y+=.015*sin(w.x*4.)+.008*sin(w.x*8.+w.y*5.);
 float fig=cloud(w*vec2(.006,.29))+.59*cloud(w*vec2(.028,1.4));
 float ao=1.-.94*bell((pos.xz-vec2(.36,.14))*vec2(6.4,7.6))-.85*bell((pos.xz-vec2(.78,-.16))*8.);
 ao*=1.-.62*bell((pos.xz-vec2(.61,-.21))*vec2(3.3,9.));ao*=.55+.45*smoothstep(.162,.23,abs(pos.x+.62));
 c=ambient*vec3(.173,.069,.031)*(.94+fig*.88)*ao;
 c+=N.y*N.y*ao*(warm*dusk*.33*bell((p.xz-vec2(.31*(1.-dusk),.08))*vec2(4.,1.9))+vec3(.065,.047,.03)*(1.-dusk)*smoothstep(-.6,1.,p.x))*(1.+fig);
 #endif
 #if defined(Seat) || defined(Flax)
 c=ambient*vec3(.79,.65,.48)*(.94+.24*cloud(pos.xy+pos.z));
 #ifdef Seat
 c*=.7*(1.-.53*bell((p.xy-vec2(.12,.62))*vec2(4.,6.)))*(1.-.58*bell((p.yz-vec2(.48,-.19))*vec2(14.,5.)));
 #endif
 #endif
 #ifdef Stone
 c=ambient*vec3(.088,.06,.043)*(.96+.3*noise2(pos.xy*2.));
 #endif
 #if defined(Twig) || defined(Olive)
 c=ambient*vec3(.096,.089,.036);
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=grit*.026;
}
