export const FRAG = `precision highp float;uniform vec2 r;uniform float t,g,s;
vec2 faixa(vec2 p,float o,float w){float c=.42*sin(p.x*1.15+o+t*.21)+.16*sin(p.x*2.4-o*1.7+t*.16);float d=p.y-c;
float e=smoothstep(0.,.012,d);float f=.62+.38*sin(d*(95.+30.*sin(p.x+o))+p.x*4.+o*5.);
return vec2(exp(-max(d,0.)*w)*e*f,exp(-abs(d)*70.)+.35*exp(-abs(d)*14.));}
void main(){vec2 p=(gl_FragCoord.xy-.5*r)/min(r.y,r.x*1.3);p.x-=.25;float a=-.62+s*.12;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p*1.25;
vec3 c=vec3(.0196,.043,.0);
vec2 A=faixa(p,.4+s*.5,3.1),B=faixa(p*vec2(1.,-1.)+vec2(.5,-.1),2.3-s*.4,4.4),C=faixa(p+vec2(-.3,.42),4.1+s*.3,5.5);
vec3 L=A.x*vec3(.24,.66,.03)+B.x*vec3(.07,.42,.12)+C.x*vec3(.42,.66,.06);
L+=A.y*vec3(.8,1.,.5)*.75+B.y*vec3(.4,.85,.25)*.4+C.y*vec3(.6,.95,.4)*.45;
c+=L*g*(.55+.45*smoothstep(-1.3,.6,p.x+p.y*.4));c=c/(1.+c*.35);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/128.;gl_FragColor=vec4(c,1.);}`
