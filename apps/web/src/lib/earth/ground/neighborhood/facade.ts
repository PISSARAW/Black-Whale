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
