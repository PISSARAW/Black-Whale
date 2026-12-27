import { photoUniforms } from '../photos'

// Share the street height field and the local material library. March towards
// the same light as the shadow camera to keep the opposite wall in shade.
export const facadeUniforms =
  photoUniforms +
  `
 uniform sampler2D heBlocks;
 uniform bool heStreet;
 float occlusion(vec3 p){
   if(!heStreet || max(abs(p.x),abs(p.z))>63.) return 1.;
   float shadow=0.;
   for(int i=1;i<=8;i++){
     float stepLength=.48*float(i*i);
     vec3 q=p+vec3(.55,1.,-.56)*stepLength;
     if(max(abs(q.x),abs(q.z))>63.5)break;
     float height=texture2D(heBlocks,q.xz/128.+.5).r*42.5;
     shadow=max(shadow,smoothstep(.15,1.3,height-q.y));
   }
   return 1.-.32*shadow;
 }
`
export const facadeLight = `
 vec2 masonry=vec2(u,pos.y)/4.3+style;
 vec2 dx=dFdx(masonry),dy=dFdy(masonry);
 vec3 stone=style<.34 && tint.r>tint.b?
   hePattern(hePhoto5,masonry,dx,dy,heReady[5]):
   hePattern(hePhoto3,masonry,dx,dy,heReady[3]);
 base*=mix(vec3(1.),stone,.78*detail);
 float recessed=smoothstep(reveal,reveal+.055,f.x)*(1.-smoothstep(.77,.86,f.y));
 float panel=step(.49,style)*step(.76,fract(grid.y*.5));
 float slat=smoothstep(.62,.95,fract(f.y*13.));
 pane*=1.-detail*(.34*(1.-recessed)+.18*panel+.19*blind*slat);
 float opposite=occlusion(pos+face*.36);
 base*=opposite;
 pane*=mix(opposite,1.,.34*fresnel);
`

// A recessed second plane gives offices a changing view past the outer frame.
export const officeDepth = `
 if(detail>.01 && abs(face.y)<.5){
   float incidence=max(.14,abs(dot(view,face)));
   float horizontal=abs(face.x)>.5?view.z:view.x;
   vec2 drift=vec2(horizontal/bay,view.y/3.15)/incidence;
   vec2 recess=f-drift*.14;
   float inside=step(reveal,recess.x)*step(recess.x,1.-reveal)*step(sill,recess.y)*step(recess.y,.86);
   float trimEdge=min(min(f.x-reveal,1.-reveal-f.x)*bay,min(f.y-sill,.86-f.y)*3.15);
   float trim=1.-smoothstep(.019,.059,abs(trimEdge));
   float shadowBand=smoothstep(.86,.884,f.y)*(1.-smoothstep(.887,.925,f.y));
   float drip=rand(vec2(floor(u*9.),floor(pos.y/3.15)));
   base*=1.-detail*(.19*shadowBand+.12*drip*(1.-smoothstep(.0,.32,f.y)));
   vec2 rear=f-drift*(1.9+seed);
   float lightPanel=step(.73,fract(rear.y*2.))*step(.4,fract(rear.x*1.6));
   vec3 office=mix(vec3(.09,.105,.115),vec3(.65,.56,.4),seed*.44+lightPanel*.43);
   pane=mix(pane,office,.43*detail*inside*(1.-blind)*(1.-fresnel));
   pane*=1.-.42*detail*(1.-inside);
   vec3 frameTint=mix(vec3(.13,.135,.14),vec3(.54,.51,.45),style);
   pane=mix(pane,frameTint,trim*detail);
   base=mix(base,frameTint,trim*detail);
 }
`
