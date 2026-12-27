export const roadFinish = `
    bool slab=heKind==1. && min(heDimensions.x,heDimensions.z)>3. && heDimensions.y<1.;
    bool road=slab && diffuseColor.r<.22 && abs(diffuseColor.b-diffuseColor.r)<.09;
    bool stone=slab && diffuseColor.r>.24 && diffuseColor.r<.87 && diffuseColor.b>.135 && diffuseColor.g<=diffuseColor.r*1.08;
    if(road || stone){
      float span=road?4.7:4.;
      vec2 uv=p/span;
      vec2 dx=heDx.xz/span,dy=heDy.xz/span;
      vec3 texel;
      if(road){
        texel=hePattern(hePhoto6,uv,dx,dy,heReady[6]);
        vec3 layer=hePattern(hePhoto6,uv.yx*.63+.4,dx.yx*.63,dy.yx*.63,heReady[6]);
        texel=mix(texel,layer,smoothstep(.28,.8,heStone(vec3(p*.14,heSeed))));
      }else texel=hePattern(hePhoto7,uv,dx,dy,heReady[7]);
      float relief=dot(texel-1.,vec3(.3,.55,.15));
      heBump+=relief*.009*heFade;
      diffuseColor.rgb*=mix(vec3(1.),clamp(texel*texel,.18,2.1),heFade*.86);
      float pooling=heWet*smoothstep(.46,.69,heStone(vec3(p*.57,heSeed))-.14*relief);
      hePolish=mix(hePolish,.98,pooling);
      vec3 ray=reflect(-heView,heN);
      float shelter=smoothstep(ray.y*11.,ray.y*11.+2.,heHeight(p+ray.xz*11.));
      vec3 sheen=mix(vec3(.37,.52,.68),vec3(.11,.105,.094),shelter);
      diffuseColor.rgb=mix(diffuseColor.rgb,sheen,pooling*(.19+.57*heGrazing)*(1.-heNight));
    }
`
