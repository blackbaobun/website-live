import{e,o}from"./shell-index.js";var j=`#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D u_scene; uniform vec2 u_aspect, u_center; uniform float u_time, u_p, u_radius, u_lens, u_reach, u_orbit, u_wave, u_aberr;
vec2 spin(vec2 v, float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c) * v; }
float lobes(float a) { return sin(a * 3.0 + u_time * 0.7) * 0.6 + sin(a * 5.0 - u_time * 0.45) * 0.4; }
vec4 grab(vec2 dir, float rad) {
  vec2 uv = (dir * rad * u_aspect.x) / u_aspect + u_center;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0, 0.0, 0.0, 1.0);
  return texture(u_scene, uv);
}
float pull(float t, float e, float fall) { return fall * (e * e) / max(t, 0.001); }
void main() {
  vec2 q = (vUv - u_center) * u_aspect;
  float t = length(q) / u_aspect.x;
  vec2 dir = length(q) > 0.00001 ? normalize(q) : vec2(1.0, 0.0);
  float n = lobes(atan(q.y, q.x)) * u_wave * sin(3.14159265 * clamp(u_p, 0.0, 1.0));
  float r = u_p * u_radius + n;
  float e = r * u_lens;
  float fall = 1.0 - smoothstep(r, r + u_reach, t);
  float draw = pull(t, e, fall);
  vec2 sdir = spin(dir, draw * u_orbit * min(u_time, 15.0));
  float split = e * u_aberr;
  vec4 cr = grab(sdir, t - pull(t, e + split, fall));
  vec4 cg = grab(sdir, t - draw);
  vec4 cb = grab(sdir, t - pull(t, e - split, fall));
  vec4 col = vec4(cr.r, cg.g, cb.b, 1.0);
  float d = t - r;
  float aa = max(fwidth(d), 0.0001);
  float inside = 1.0 - smoothstep(-aa, aa, d);
  o = mix(col, vec4(0.0, 0.0, 0.0, 1.0), inside);
}`,R={radius:0.2,lens:1.5,reach:0.16,orbit:0.35,wave:0.025,aberr:0.004,openS:0.85,closeS:0.65,dim:0.6};var z=(r,t,a,n,p)=>{let b=1-r;return b*b*b*t+3*b*b*r*a+3*b*r*r*n+r*r*r*p},re=[[0,0,0.094,0.026,0.124,0.127,0.157,0.29],[0.157,0.29,0.197,0.486,0.254,0.8,0.348,0.884],[0.348,0.884,0.42,0.949,0.374,1,1,1]],V=(r)=>{if(r<=0)return 0;if(r>=1)return 1;for(let[t,a,n,p,b,m,E,U]of re){if(r>E)continue;let x=0,w=1;for(let F=0;F<20;F++){let C=(x+w)/2;if(z(C,t,n,b,E)<r)x=C;else w=C}return z((x+w)/2,a,p,m,U)}return r};var ne=(r)=>new Promise((t,a)=>{let n=new FileReader;n.onload=()=>t(n.result),n.onerror=()=>a(n.error),n.readAsDataURL(r)}),K=new Map,Z=(r)=>{let t=K.get(r);if(!t)t=fetch(r).then((a)=>a.ok?a.blob():Promise.reject(a.status)).then(ne),K.set(r,t);return t.catch(()=>"")},Q=new Map,oe=(r)=>{let t=r.href??`inline:${r.ownerNode?.textContent?.length}`,a=Q.get(t);if(!a)a=(async()=>{let n="";try{n=[...r.cssRules].map((m)=>m.cssText).join(`
`)}catch{return""}let p=r.href??location.href,b=[...new Set([...n.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map((m)=>m[2]))].filter((m)=>!m.startsWith("data:"));for(let m of b){let E=await Z(new URL(m,p).href);if(E)n=n.split(m).join(E)}return n.replace(/(^|[\s,>+~}(])html(?=[\s.:#[,>{]|$)/g,"$1.sh-snap-html").replace(/(^|[\s,>+~}(])body(?=[\s.:#[,>{]|$)/g,"$1.sh-snap-body")})(),Q.set(t,a);return a};var ie=()=>[...document.body.children].filter((r)=>!r.hasAttribute("data-shell")&&r.tagName!=="SCRIPT"&&r.tagName!=="NOSCRIPT"),se=()=>{for(let r of[document.body,document.documentElement]){let t=getComputedStyle(r).backgroundColor;if(t&&t!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(t))return t}return"#ffffff"},J=async(r,t,a)=>{let n=new Image(t,a);return n.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(r)}`,await n.decode(),n};async function ee(){let r=innerWidth,t=innerHeight,a=Math.max(document.documentElement.scrollHeight,t),n=Math.max(0,Math.min(scrollY-t*1.5,a-t*4)),p=Math.min(a-n,t*4),b=ie(),m=[...document.styleSheets].filter((h)=>!h.disabled&&(!h.media.mediaText||matchMedia(h.media.mediaText).matches)),E=Promise.all(m.map(oe)),U=[],x=new Set,w=document.createElement("div"),F=[];for(let h of b){let A=h.cloneNode(!0),M=[h,...h.querySelectorAll("*")],L=[A,...A.querySelectorAll("*")];M.forEach((s,T)=>{let g=L[T],S=getComputedStyle(s);if(S.position==="fixed")x.add(g);if(s instanceof HTMLCanvasElement){if(s.width&&s.height&&S.visibility!=="hidden"&&S.display!=="none")U.push(s);let f=s.getBoundingClientRect(),_=document.createElement("div");if(_.className=s.className,_.setAttribute("style",`${s.getAttribute("style")??""};width:${f.width}px;height:${f.height}px;background:transparent;opacity:0`),S.position==="fixed")x.add(_);g.replaceWith(_),L[T]=_;return}if(s instanceof HTMLVideoElement){let f=document.createElement("img");f.className=s.className,f.setAttribute("style",s.getAttribute("style")??"");try{if(s.videoWidth){let _=Object.assign(document.createElement("canvas"),{width:s.videoWidth,height:s.videoHeight});_.getContext("2d").drawImage(s,0,0),f.src=_.toDataURL("image/webp",0.85)}else f.src=s.poster||"data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="}catch{f.src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="}g.replaceWith(f),L[T]=f;return}if(g instanceof HTMLImageElement){let f=s.getBoundingClientRect(),_=f.bottom>n-scrollY&&f.top<n+p-scrollY&&f.width>0;if(g.removeAttribute("srcset"),g.removeAttribute("loading"),!_)g.src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";else F.push(Z(s.currentSrc||s.src).then((I)=>void(g.src=I||"data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==")))}if(g instanceof HTMLInputElement)g.setAttribute("value",s.value)});for(let s of A.querySelectorAll("script, noscript, iframe"))s.remove();w.appendChild(A)}await Promise.all(F);let C=(await E).join(`
`),{documentElement:O,body:D}=document,P=getComputedStyle(O).fontSize,k=`<style><![CDATA[${C.split("]]>").join("]]]]><![CDATA[>")}]]></style>`,y=(h,A,M)=>{let L=h==="scroll"?"[data-sh-fixed]{visibility:hidden!important}":".sh-snap-body{visibility:hidden!important}[data-sh-fixed]{visibility:visible!important}";for(let T of x)T.setAttribute("data-sh-fixed","");let s=new XMLSerializer().serializeToString(w).replace(/^<div[^>]*>|<\/div>$/g,"");return`<svg xmlns="http://www.w3.org/2000/svg" width="${r}" height="${M}" style="font-size:${P}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" class="sh-snap-html ${O.className}" style="width:${r}px;height:${M}px;overflow:hidden;position:relative;background:transparent;font-size:${P}">${k}<style>${L}</style><div class="sh-snap-body ${D.className}" style="position:absolute;left:${-scrollX}px;top:${-A}px;width:${r}px;min-height:${a}px;margin:0;background:transparent">${s}</div></div></foreignObject></svg>`};try{let h={img:await J(y("scroll",n,p),r,p),top:n,height:p},A=x.size?{img:await J(y("fixed",scrollY,t),r,t),top:0,height:t}:null;return{scroll:h,fixed:A,bg:se(),canvases:U}}catch{return null}}var X=`#version 300 es
in vec2 a; out vec2 vUv;
void main() { vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`,ae=`#version 300 es
in vec2 a; out vec2 vUv; uniform vec4 u_rect; uniform vec2 u_view;
void main() {
  vUv = a * 0.5 + 0.5;
  vec2 px = vec2(u_rect.x + vUv.x * u_rect.z, u_rect.y + (1.0 - vUv.y) * u_rect.w);
  gl_Position = vec4(px.x / u_view.x * 2.0 - 1.0, 1.0 - px.y / u_view.y * 2.0, 0.0, 1.0);
}`,ce=`#version 300 es
precision highp float;
in vec2 vUv; out vec4 o; uniform sampler2D u_tex;
void main() { o = texture(u_tex, vUv); }`,ue=`#version 300 es
precision highp float;
out vec4 o; uniform vec4 u_c;
void main() { o = u_c; }`,le=`#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 u_aspect, u_center; uniform float u_time, u_p;
float lobes(float a) { return sin(a * 3.0 + u_time * 0.7) * 0.6 + sin(a * 5.0 - u_time * 0.45) * 0.4; }
void main() {
  vec2 q = (vUv - u_center) * u_aspect;
  float t = length(q) / u_aspect.x;
  float p = clamp(u_p, 0.0, 1.0);
  float r = p * 0.2 + lobes(atan(q.y, q.x)) * 0.025 * sin(3.14159265 * p);
  float d = t - r;
  float aa = max(fwidth(d), 0.0001);
  float inside = 1.0 - smoothstep(-aa, aa, d);
  o = vec4(0.0, 0.0, 0.0, max(inside, 0.6 * p));
}`,me=(r)=>{let t=r.match(/[\d.]+/g)?.map(Number)??[255,255,255];return[t[0]/255,t[1]/255,t[2]/255]};function _e(r){let t=r.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!t)return null;let a=(i,l)=>{let d=(v,N)=>{let B=t.createShader(v);return t.shaderSource(B,N),t.compileShader(B),B},c=t.createProgram();if(t.attachShader(c,d(t.VERTEX_SHADER,i)),t.attachShader(c,d(t.FRAGMENT_SHADER,l)),t.bindAttribLocation(c,0,"a"),t.linkProgram(c),!t.getProgramParameter(c,t.LINK_STATUS))return null;let u=new Map;return{p:c,u:(v)=>u.has(v)?u.get(v):(u.set(v,t.getUniformLocation(c,v)),u.get(v))}},n=a(X,j),p=a(ae,ce),b=a(X,ue),m=a(X,le);if(!n||!p||!b||!m)return null;t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let E=()=>{let i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i);for(let[l,d]of[[t.TEXTURE_MIN_FILTER,t.LINEAR],[t.TEXTURE_MAG_FILTER,t.LINEAR],[t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE],[t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE]])t.texParameteri(t.TEXTURE_2D,l,d);return i},U=(i,l)=>{t.bindTexture(t.TEXTURE_2D,i),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0);try{t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,l)}catch{return!1}return t.getError()===t.NO_ERROR},x=E(),w=t.createFramebuffer(),F=0,C=0,O=(i,l)=>{if(i===F&&l===C)return;F=i,C=l,t.bindTexture(t.TEXTURE_2D,x),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,i,l,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,w),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,x,0)},D=E(),P=E(),k=new Map,y=null,h=!1,A=async()=>{let i=await ee().catch(()=>null);if(!i||!U(D,i.scroll.img)||i.fixed&&!U(P,i.fixed.img))return!1;return y=i,!0},M=()=>{if(!y||h)return;let{top:i,height:l}=y.scroll,d=document.documentElement.scrollHeight,c=i>0&&scrollY<i+innerHeight*0.5,u=i+l<d&&scrollY+innerHeight>i+l-innerHeight*0.5;if(!c&&!u)return;h=!0,A().finally(()=>h=!1)},L=(i,l,d,c,u,v,N)=>{t.useProgram(p.p),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,i),t.uniform1i(p.u("u_tex"),0),t.uniform4f(p.u("u_rect"),l,d,c,u),t.uniform2f(p.u("u_view"),v,N),t.drawArrays(t.TRIANGLE_STRIP,0,4)},s=(i,l)=>{let d=y,c=innerWidth,u=innerHeight;O(i,l),t.bindFramebuffer(t.FRAMEBUFFER,w),t.viewport(0,0,i,l);let[v,N,B]=me(d.bg);t.clearColor(v,N,B,1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);for(let H of d.canvases){if(!H.isConnected)continue;let G=k.get(H);if(!G)k.set(H,G=E());if(!U(G,H))continue;let W=H.getBoundingClientRect();L(G,W.left,W.top,W.width,W.height,c,u)}if(L(D,-scrollX,d.scroll.top-scrollY,c,d.scroll.height,c,u),d.fixed)L(P,0,0,c,u,c,u)},T=0,g=0,S=0,f=0,_=1,I=0,te=performance.now(),q=(i)=>{let l=Math.min(1,(i-f)/_);T=g+(S-g)*V(l);let d=Math.min(2,devicePixelRatio),c=Math.round(innerWidth*d),u=Math.round(innerHeight*d);if(r.width!==c||r.height!==u)r.width=c,r.height=u;let v=15+(i-te)/1000;if(y)s(c,u),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,c,u),t.disable(t.BLEND),t.useProgram(n.p),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,x),t.uniform1i(n.u("u_scene"),0),t.uniform2f(n.u("u_aspect"),c/u,1),t.uniform2f(n.u("u_center"),0.5,0.5),t.uniform1f(n.u("u_time"),v),t.uniform1f(n.u("u_p"),T),t.uniform1f(n.u("u_radius"),R.radius),t.uniform1f(n.u("u_lens"),R.lens),t.uniform1f(n.u("u_reach"),R.reach),t.uniform1f(n.u("u_orbit"),R.orbit),t.uniform1f(n.u("u_wave"),R.wave),t.uniform1f(n.u("u_aberr"),R.aberr),t.drawArrays(t.TRIANGLE_STRIP,0,4),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(b.p),t.uniform4f(b.u("u_c"),0,0,0,R.dim*T),t.drawArrays(t.TRIANGLE_STRIP,0,4),M();else t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,c,u),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(m.p),t.uniform2f(m.u("u_aspect"),c/u,1),t.uniform2f(m.u("u_center"),0.5,0.5),t.uniform1f(m.u("u_time"),v),t.uniform1f(m.u("u_p"),T),t.drawArrays(t.TRIANGLE_STRIP,0,4);if(l>=1&&S===0){t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),r.style.visibility="hidden",I=0;return}I=e(q)},Y=(i)=>{if(g=T,S=i?1:0,f=performance.now(),_=(i?R.openS:R.closeS)*1000,r.style.visibility="visible",!I)I=e(q)};return{async open(){y=null,await A(),Y(!0)},close:()=>Y(!1),reset(){o(I),I=0,T=g=S=0,y=null,t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),r.style.visibility="hidden"}}}export{_e as createHole};
