var S={floor:-1,card:0,sheet:1,flipSide:1.5,flip:2,content:3,caption:3.25,title:4};var tt=`#version 300 es
in vec2 position; in vec2 uv; out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position * 2.0, 0.0, 1.0); }`,nt=()=>({alpha:1,white:0,shade:1,shadeS:1,sheetP:1,corner:0,scrim:0,hover:0,dent:0.1,border:0,reveal:1,clip:null,clipR:0,wash:[1,1,1],sheet:null,bulgeA:0,bulgeH:0,rotY:0});class Pe{gl;canvas;planes=new Set;ww=1;wh=1;dpr=1;aspect=1;proj=new Float32Array(16);view=new Float32Array(16);time=0;H=1;W=1;blank;floor={on:!1,alpha:0,pos:[0,0,0],scale:[1,1],run:1,gridF:[1,1],leanA:0,leanW:0,refl:0,reflLX:0,reflY:0,reflVP:new Float32Array(16)};hole={p:0,center:[0.5,0.5]};dim=1;progs={};geo={};fbo=null;rfbo=null;constructor(e){this.canvas=document.createElement("canvas");let t=this.canvas.getContext("webgl2",{antialias:!0,alpha:!0,powerPreference:"high-performance",premultipliedAlpha:!0});if(!t)throw Error("no webgl2");this.gl=t,e.appendChild(this.canvas),t.disable(t.DEPTH_TEST),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),this.progs.image=this.program(`#version 300 es
precision highp float;
in vec2 position; in vec2 uv;
uniform mat4 u_proj, u_view; uniform vec3 u_pos; uniform vec2 u_res; uniform float u_rotY;
out vec2 vUv; out vec3 vFlat;

uniform float u_sheetW, u_sheetD, u_sheetT, u_sheetC, u_sheetP, u_sheetV;
uniform float u_leanA, u_leanW, u_bulgeA, u_bulgeH, u_hover, u_dent;
const float PI = 3.141592653589793;
float sheetQ(float wx) { return wx / max(u_sheetW, 0.0001) * u_sheetT - 0.2; }
float sheetShape(float q) { return mix(1.0 - q * q, sin(PI * q), u_sheetC) * exp(-q * q); }
float sheetShapeSlope(float q) {
  float g = exp(-q * q);
  float bowl = -2.0 * q * (1.0 + (1.0 - q * q));
  float ess = PI * cos(PI * q) - 2.0 * q * sin(PI * q);
  return mix(bowl, ess, u_sheetC) * g;
}
float sheetZ(float wx) { return -u_sheetD * sheetShape(sheetQ(wx)); }
float sheetRoll(float wx) {
  if (u_sheetW < 0.001) return 0.0;
  return -0.16 * sheetShapeSlope(sheetQ(wx)) / PI * u_sheetC * u_sheetP;
}
vec4 sheetWind(vec4 w) {
  float a = sheetRoll(w.x);
  if (u_sheetV > 0.001 && u_sheetW > 0.001 && u_sheetP > 0.001) {
    float qe = w.x / u_sheetW;
    a += 1.8 * u_sheetV * smoothstep(0.3, 0.9, abs(qe)) * sign(qe) * u_sheetP;
  }
  if (abs(a) < 0.0001) return w;
  float s = sin(a), c = cos(a);
  return vec4(w.x, w.y * c - w.z * s, w.y * s + w.z * c, w.w);
}
vec4 sheet(vec4 w) {
  w = sheetWind(w);
  w.z += sheetZ(w.x) * u_sheetP;
  if (u_sheetW > 0.001) {
    float qw = w.x / u_sheetW;
    w.y += 0.03 * w.x * u_sheetP;
    if (u_sheetV > 0.001) {
      float m = 1.0 - smoothstep(-1.0, 0.3, qw);
      w.y += 0.1 * u_sheetW * u_sheetV * m * u_sheetP;
      w.z += 0.2 * u_sheetW * u_sheetV * m * u_sheetP;
    }
  }
  return w;
}
float leanRamp(float s) { s = clamp(s, -1.0, 1.0); return s * (1.5 - 0.5 * s * s); }
float leanSlope(float s) { s = min(abs(s), 1.0); return 1.5 * (1.0 - s * s); }
vec4 lean(vec4 w, float k) {
  if (u_leanW > 0.001 && k > 0.001) w.z += u_leanA * leanRamp(w.x / u_leanW) * k;
  return w;
}
vec4 bulge(vec4 w) {
  if (u_bulgeH > 0.001) { float t = clamp(w.y / u_bulgeH, -1.0, 1.0); w.z += u_bulgeA * (1.0 - t * t); }
  return w;
}
float sheetDome(vec2 uv) { vec2 q = uv * 2.0 - 1.0; return (1.0 - q.x * q.x) * (1.0 - q.y * q.y); }
float roundedBox(vec2 p, vec2 mid, float r) {
  vec2 q = abs(p - mid) - (mid - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vUv = uv;
  vec3 p = vec3(position * u_res, 0.0);
  float c = cos(u_rotY), s = sin(u_rotY);
  p = vec3(p.x * c, p.y, -p.x * s);
  vec4 w = vec4(p + u_pos, 1.0);
  vFlat = w.xyz;
  if (u_hover > 0.0001) w.z -= u_hover * u_dent * u_res.y * sheetDome(uv);
  w = sheet(w);
  w = lean(w, u_sheetP);
  w = bulge(w);
  gl_Position = u_proj * u_view * w;
}`,`#version 300 es
precision highp float;
in vec2 vUv; in vec3 vFlat; out vec4 o;
uniform sampler2D u_tex; uniform vec2 u_size, u_res; uniform vec3 u_cam;
uniform float u_alpha, u_shade, u_shadeS, u_corner, u_white, u_scrim, u_border, u_clipOn, u_clipR, u_reveal;
uniform vec3 u_wash, u_borderC; uniform vec4 u_clip;

uniform float u_sheetW, u_sheetD, u_sheetT, u_sheetC, u_sheetP, u_sheetV;
uniform float u_leanA, u_leanW, u_bulgeA, u_bulgeH, u_hover, u_dent;
const float PI = 3.141592653589793;
float sheetQ(float wx) { return wx / max(u_sheetW, 0.0001) * u_sheetT - 0.2; }
float sheetShape(float q) { return mix(1.0 - q * q, sin(PI * q), u_sheetC) * exp(-q * q); }
float sheetShapeSlope(float q) {
  float g = exp(-q * q);
  float bowl = -2.0 * q * (1.0 + (1.0 - q * q));
  float ess = PI * cos(PI * q) - 2.0 * q * sin(PI * q);
  return mix(bowl, ess, u_sheetC) * g;
}
float sheetZ(float wx) { return -u_sheetD * sheetShape(sheetQ(wx)); }
float sheetRoll(float wx) {
  if (u_sheetW < 0.001) return 0.0;
  return -0.16 * sheetShapeSlope(sheetQ(wx)) / PI * u_sheetC * u_sheetP;
}
vec4 sheetWind(vec4 w) {
  float a = sheetRoll(w.x);
  if (u_sheetV > 0.001 && u_sheetW > 0.001 && u_sheetP > 0.001) {
    float qe = w.x / u_sheetW;
    a += 1.8 * u_sheetV * smoothstep(0.3, 0.9, abs(qe)) * sign(qe) * u_sheetP;
  }
  if (abs(a) < 0.0001) return w;
  float s = sin(a), c = cos(a);
  return vec4(w.x, w.y * c - w.z * s, w.y * s + w.z * c, w.w);
}
vec4 sheet(vec4 w) {
  w = sheetWind(w);
  w.z += sheetZ(w.x) * u_sheetP;
  if (u_sheetW > 0.001) {
    float qw = w.x / u_sheetW;
    w.y += 0.03 * w.x * u_sheetP;
    if (u_sheetV > 0.001) {
      float m = 1.0 - smoothstep(-1.0, 0.3, qw);
      w.y += 0.1 * u_sheetW * u_sheetV * m * u_sheetP;
      w.z += 0.2 * u_sheetW * u_sheetV * m * u_sheetP;
    }
  }
  return w;
}
float leanRamp(float s) { s = clamp(s, -1.0, 1.0); return s * (1.5 - 0.5 * s * s); }
float leanSlope(float s) { s = min(abs(s), 1.0); return 1.5 * (1.0 - s * s); }
vec4 lean(vec4 w, float k) {
  if (u_leanW > 0.001 && k > 0.001) w.z += u_leanA * leanRamp(w.x / u_leanW) * k;
  return w;
}
vec4 bulge(vec4 w) {
  if (u_bulgeH > 0.001) { float t = clamp(w.y / u_bulgeH, -1.0, 1.0); w.z += u_bulgeA * (1.0 - t * t); }
  return w;
}
float sheetDome(vec2 uv) { vec2 q = uv * 2.0 - 1.0; return (1.0 - q.x * q.x) * (1.0 - q.y * q.y); }
float roundedBox(vec2 p, vec2 mid, float r) {
  vec2 q = abs(p - mid) - (mid - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sheetShade(float wx, vec2 uv, float resY) {
  if (u_sheetD < 0.001) return 0.0;
  float d = u_sheetW > 0.001 && u_sheetP > 0.001 ? clamp((u_sheetD - sheetZ(wx)) / (2.0 * u_sheetD), 0.0, 1.0) * u_sheetP : 0.0;
  if (u_hover > 0.0001) d += (u_hover * u_dent * resY * sheetDome(uv)) / (2.0 * u_sheetD);
  return clamp(d, 0.0, 1.0);
}
float sheetOffset(float wx, vec2 uv, float resY) {
  float z = 0.0;
  if (u_sheetW > 0.001 && u_sheetP > 0.001 && u_sheetD > 0.001) z += sheetZ(wx) * u_sheetP;
  if (u_leanW > 0.001) z += u_leanA * leanRamp(wx / u_leanW) * u_sheetP;
  if (u_hover > 0.0001) z -= u_hover * u_dent * resY * sheetDome(uv);
  return z;
}
vec3 sheetNormal(float wx, vec2 uv, vec2 res) {
  float dzdx = 0.0, dzdy = 0.0;
  if (u_sheetW > 0.001 && u_sheetP > 0.001 && u_sheetD > 0.001) dzdx += -u_sheetD * sheetShapeSlope(sheetQ(wx)) * u_sheetT / u_sheetW * u_sheetP;
  if (u_leanW > 0.001) dzdx += (u_leanA / u_leanW) * leanSlope(wx / u_leanW) * u_sheetP;
  if (u_hover > 0.0001) {
    vec2 q = uv * 2.0 - 1.0; float a = u_hover * u_dent;
    dzdx += 4.0 * a * res.y * q.x * (1.0 - q.y * q.y) / max(res.x, 0.0001);
    dzdy += 4.0 * a * q.y * (1.0 - q.x * q.x);
  }
  vec3 n = normalize(vec3(-dzdx, -dzdy, 1.0));
  float a = sheetRoll(wx);
  if (abs(a) > 0.0001) { float s = sin(a), c = cos(a); n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
  return n;
}
vec3 sheetLit(vec3 col, vec3 n, vec3 v, float amt) {
  if (amt < 0.001) return col;
  vec3 L = normalize(vec3(-0.4, 0.5, 1.0));
  float d = dot(n, L) * 0.5 + 0.5;
  col *= 1.0 - 0.12 * amt * (1.0 - d);
  vec3 h = normalize(L + v);
  return col + pow(max(dot(n, h), 0.0), 48.0) * 0.35 * amt;
}
vec2 uvCover(vec2 plane, vec2 image, vec2 uv) {
  float pr = plane.x / plane.y, ir = image.x / image.y;
  vec2 ns = pr < ir ? vec2(image.x * (plane.y / image.y), plane.y) : vec2(plane.x, image.y * (plane.x / image.x));
  vec2 off = (pr < ir ? vec2((ns.x - plane.x) / 2.0, 0.0) : vec2(0.0, (ns.y - plane.y) / 2.0)) / ns;
  return uv * plane / ns + off;
}
void main() {
  vec2 cuv = uvCover(u_res, u_size, vUv);
  vec4 tex = texture(u_tex, cuv);
  if (u_shade > 0.001) {
    float depth = sheetShade(vFlat.x, vUv, u_res.y);
    tex.rgb = mix(tex.rgb, vec3(0.059), u_shade * 0.8 * pow(depth, u_shadeS));
    vec3 p = vFlat + vec3(0.0, 0.0, sheetOffset(vFlat.x, vUv, u_res.y));
    tex.rgb = sheetLit(tex.rgb, sheetNormal(vFlat.x, vUv, u_res), normalize(u_cam - p), u_shade);
  }
  // Full strength through the caption band, then a fade: white captions must hold on light cards at phone heights; work.css mirrors this curve.
  if (u_scrim > 0.001) { float g = 1.0 - smoothstep(0.08, 0.55, vUv.y); tex.rgb = mix(tex.rgb, vec3(0.0), u_scrim * 0.65 * g * g); }
  tex.rgb = mix(tex.rgb, u_wash, u_white);
  float alpha = u_alpha;
  vec2 sz = vec2(u_res.x / max(u_res.y, 0.0001), 1.0);
  vec2 mid = sz * 0.5;
  float d = roundedBox(vUv * sz, mid, min(u_corner, min(mid.x, mid.y)));
  float aa = max(fwidth(d), 0.0001);
  if (u_corner > 0.0001) alpha *= 1.0 - smoothstep(-aa, aa, d);
  if (u_border > 0.0001) tex.rgb = mix(tex.rgb, u_borderC, smoothstep(-u_border - aa, -u_border + aa, d));
  if (u_reveal < 0.9999) {
    // The rail thumbnail's wipe: a rounded box that grows from the centre.
    vec2 rm = mid * u_reveal;
    float rr = min(u_corner, min(rm.x, rm.y));
    vec2 q = abs(vUv * sz - mid) - (rm - rr);
    float rd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rr;
    alpha *= 1.0 - smoothstep(-aa, aa, rd);
  }
  if (u_clipOn > 0.5) {
    vec2 p = gl_FragCoord.xy - u_clip.xy;
    vec2 cm = u_clip.zw * 0.5;
    alpha *= 1.0 - smoothstep(-1.0, 1.0, roundedBox(p, cm, min(u_clipR, min(cm.x, cm.y))));
  }
  o = vec4(tex.rgb * alpha, alpha);
}`),this.progs.text=this.program(`#version 300 es
precision highp float;
in vec2 position; in vec2 uv;
uniform mat4 u_proj, u_view; uniform vec3 u_pos; uniform vec2 u_res; uniform float u_rotY;
out vec2 vUv; out vec3 vFlat;

uniform float u_sheetW, u_sheetD, u_sheetT, u_sheetC, u_sheetP, u_sheetV;
uniform float u_leanA, u_leanW, u_bulgeA, u_bulgeH, u_hover, u_dent;
const float PI = 3.141592653589793;
float sheetQ(float wx) { return wx / max(u_sheetW, 0.0001) * u_sheetT - 0.2; }
float sheetShape(float q) { return mix(1.0 - q * q, sin(PI * q), u_sheetC) * exp(-q * q); }
float sheetShapeSlope(float q) {
  float g = exp(-q * q);
  float bowl = -2.0 * q * (1.0 + (1.0 - q * q));
  float ess = PI * cos(PI * q) - 2.0 * q * sin(PI * q);
  return mix(bowl, ess, u_sheetC) * g;
}
float sheetZ(float wx) { return -u_sheetD * sheetShape(sheetQ(wx)); }
float sheetRoll(float wx) {
  if (u_sheetW < 0.001) return 0.0;
  return -0.16 * sheetShapeSlope(sheetQ(wx)) / PI * u_sheetC * u_sheetP;
}
vec4 sheetWind(vec4 w) {
  float a = sheetRoll(w.x);
  if (u_sheetV > 0.001 && u_sheetW > 0.001 && u_sheetP > 0.001) {
    float qe = w.x / u_sheetW;
    a += 1.8 * u_sheetV * smoothstep(0.3, 0.9, abs(qe)) * sign(qe) * u_sheetP;
  }
  if (abs(a) < 0.0001) return w;
  float s = sin(a), c = cos(a);
  return vec4(w.x, w.y * c - w.z * s, w.y * s + w.z * c, w.w);
}
vec4 sheet(vec4 w) {
  w = sheetWind(w);
  w.z += sheetZ(w.x) * u_sheetP;
  if (u_sheetW > 0.001) {
    float qw = w.x / u_sheetW;
    w.y += 0.03 * w.x * u_sheetP;
    if (u_sheetV > 0.001) {
      float m = 1.0 - smoothstep(-1.0, 0.3, qw);
      w.y += 0.1 * u_sheetW * u_sheetV * m * u_sheetP;
      w.z += 0.2 * u_sheetW * u_sheetV * m * u_sheetP;
    }
  }
  return w;
}
float leanRamp(float s) { s = clamp(s, -1.0, 1.0); return s * (1.5 - 0.5 * s * s); }
float leanSlope(float s) { s = min(abs(s), 1.0); return 1.5 * (1.0 - s * s); }
vec4 lean(vec4 w, float k) {
  if (u_leanW > 0.001 && k > 0.001) w.z += u_leanA * leanRamp(w.x / u_leanW) * k;
  return w;
}
vec4 bulge(vec4 w) {
  if (u_bulgeH > 0.001) { float t = clamp(w.y / u_bulgeH, -1.0, 1.0); w.z += u_bulgeA * (1.0 - t * t); }
  return w;
}
float sheetDome(vec2 uv) { vec2 q = uv * 2.0 - 1.0; return (1.0 - q.x * q.x) * (1.0 - q.y * q.y); }
float roundedBox(vec2 p, vec2 mid, float r) {
  vec2 q = abs(p - mid) - (mid - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vUv = uv;
  vec3 p = vec3(position * u_res, 0.0);
  float c = cos(u_rotY), s = sin(u_rotY);
  p = vec3(p.x * c, p.y, -p.x * s);
  vec4 w = vec4(p + u_pos, 1.0);
  vFlat = w.xyz;
  if (u_hover > 0.0001) w.z -= u_hover * u_dent * u_res.y * sheetDome(uv);
  w = sheet(w);
  w = lean(w, u_sheetP);
  w = bulge(w);
  gl_Position = u_proj * u_view * w;
}`,`#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D u_tex; uniform float u_alpha, u_ink, u_inkOn, u_slide, u_clipOn, u_clipR; uniform vec3 u_c0, u_c1; uniform vec4 u_clip;
float roundedBox(vec2 p, vec2 mid, float r) { vec2 q = abs(p - mid) - (mid - r); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  vec2 suv = vUv + vec2(0.0, u_slide);
  float win = step(0.0, suv.y) * (1.0 - step(1.0, suv.y));
  vec4 tex = texture(u_tex, suv);
  vec3 ink = mix(u_c0, u_c1, u_ink);
  float dark = 1.0 - clamp(dot(ink, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0);
  float cov = pow(tex.a, mix(1.0, 1.35, dark * u_inkOn));
  vec3 col = mix(tex.rgb / max(tex.a, 0.0001), ink, u_inkOn);
  float alpha = cov * win * u_alpha;
  if (u_clipOn > 0.5) {
    vec2 p = gl_FragCoord.xy - u_clip.xy; vec2 cm = u_clip.zw * 0.5;
    alpha *= 1.0 - smoothstep(-1.0, 1.0, roundedBox(p, cm, min(u_clipR, min(cm.x, cm.y))));
  }
  o = vec4(col * alpha, alpha);
}`),this.progs.floor=this.program(`#version 300 es
precision highp float;
in vec2 position; in vec2 uv;
uniform mat4 u_proj, u_view; uniform vec3 u_pos; uniform vec2 u_scale; uniform float u_run;
out vec2 vUv; out vec3 vWorld; out float vFar;

uniform float u_sheetW, u_sheetD, u_sheetT, u_sheetC, u_sheetP, u_sheetV;
uniform float u_leanA, u_leanW, u_bulgeA, u_bulgeH, u_hover, u_dent;
const float PI = 3.141592653589793;
float sheetQ(float wx) { return wx / max(u_sheetW, 0.0001) * u_sheetT - 0.2; }
float sheetShape(float q) { return mix(1.0 - q * q, sin(PI * q), u_sheetC) * exp(-q * q); }
float sheetShapeSlope(float q) {
  float g = exp(-q * q);
  float bowl = -2.0 * q * (1.0 + (1.0 - q * q));
  float ess = PI * cos(PI * q) - 2.0 * q * sin(PI * q);
  return mix(bowl, ess, u_sheetC) * g;
}
float sheetZ(float wx) { return -u_sheetD * sheetShape(sheetQ(wx)); }
float sheetRoll(float wx) {
  if (u_sheetW < 0.001) return 0.0;
  return -0.16 * sheetShapeSlope(sheetQ(wx)) / PI * u_sheetC * u_sheetP;
}
vec4 sheetWind(vec4 w) {
  float a = sheetRoll(w.x);
  if (u_sheetV > 0.001 && u_sheetW > 0.001 && u_sheetP > 0.001) {
    float qe = w.x / u_sheetW;
    a += 1.8 * u_sheetV * smoothstep(0.3, 0.9, abs(qe)) * sign(qe) * u_sheetP;
  }
  if (abs(a) < 0.0001) return w;
  float s = sin(a), c = cos(a);
  return vec4(w.x, w.y * c - w.z * s, w.y * s + w.z * c, w.w);
}
vec4 sheet(vec4 w) {
  w = sheetWind(w);
  w.z += sheetZ(w.x) * u_sheetP;
  if (u_sheetW > 0.001) {
    float qw = w.x / u_sheetW;
    w.y += 0.03 * w.x * u_sheetP;
    if (u_sheetV > 0.001) {
      float m = 1.0 - smoothstep(-1.0, 0.3, qw);
      w.y += 0.1 * u_sheetW * u_sheetV * m * u_sheetP;
      w.z += 0.2 * u_sheetW * u_sheetV * m * u_sheetP;
    }
  }
  return w;
}
float leanRamp(float s) { s = clamp(s, -1.0, 1.0); return s * (1.5 - 0.5 * s * s); }
float leanSlope(float s) { s = min(abs(s), 1.0); return 1.5 * (1.0 - s * s); }
vec4 lean(vec4 w, float k) {
  if (u_leanW > 0.001 && k > 0.001) w.z += u_leanA * leanRamp(w.x / u_leanW) * k;
  return w;
}
vec4 bulge(vec4 w) {
  if (u_bulgeH > 0.001) { float t = clamp(w.y / u_bulgeH, -1.0, 1.0); w.z += u_bulgeA * (1.0 - t * t); }
  return w;
}
float sheetDome(vec2 uv) { vec2 q = uv * 2.0 - 1.0; return (1.0 - q.x * q.x) * (1.0 - q.y * q.y); }
float roundedBox(vec2 p, vec2 mid, float r) {
  vec2 q = abs(p - mid) - (mid - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vUv = uv;
  vec4 w = vec4(position.x * u_scale.x + u_pos.x, u_pos.y, -position.y * u_scale.y + u_pos.z, 1.0);
  vFar = -w.z / max(u_run, 0.0001);
  w = lean(w, 1.0);
  vWorld = w.xyz;
  gl_Position = u_proj * u_view * w;
}`,`#version 300 es
precision highp float;
in vec2 vUv; in vec3 vWorld; in float vFar; out vec4 o;
uniform float u_alpha, u_grid, u_reflA, u_reflSpread, u_reflLX; uniform vec2 u_gridF; uniform sampler2D u_refl; uniform mat4 u_reflVP;
void main() {
  float fade = 1.0 - smoothstep(0.2, 0.95, vFar);
  float contact = exp(-abs(vFar) * 14.0);
  vec3 col = vec3(0.0);
  col *= 1.0 - contact * 0.55;
  vec2 g = vec2(vUv.x * u_gridF.x, vFar * u_gridF.y);
  vec2 gf = abs(fract(g) - 0.5);
  vec2 gw = fwidth(g) * 1.5;
  vec2 lines = vec2(1.0) - smoothstep(vec2(0.0), gw, gf);
  float line = max(lines.x, lines.y);
  col += line * u_grid * fade;
  if (u_reflA > 0.001) {
    vec3 wp = vWorld;
    wp.x -= (vWorld.x - u_reflLX) * u_reflSpread * abs(vFar);
    vec4 rp = u_reflVP * vec4(wp, 1.0);
    vec2 ruv = (rp.xy / max(rp.w, 0.0001)) * 0.5 + 0.5;
    vec2 soft = smoothstep(vec2(0.0), vec2(0.1), ruv) * (vec2(1.0) - smoothstep(vec2(0.9), vec2(1.0), ruv));
    float ok = soft.x * soft.y;
    vec3 refl = texture(u_refl, ruv).rgb;
    float fall = exp(-((vFar > 0.0) ? vFar * 6.0 : -vFar * 2.2));
    col += refl * line * u_reflA * fall * ok * fade;
  }
  float a = u_alpha * fade;
  o = vec4(col * a, a);
}`),this.geo.plane=this.grid(24,24),this.geo.quad=this.grid(1,1),this.geo.floor=this.grid(48,24),this.blank=this.texture(new Uint8Array([0,0,0,0]),1,1)}program(e,t){let n=this.gl,o=(a,c)=>{let u=n.createShader(a);if(n.shaderSource(u,c),n.compileShader(u),!n.getShaderParameter(u,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(u)||"shader");return u},r=n.createProgram();if(n.attachShader(r,o(n.VERTEX_SHADER,e)),n.attachShader(r,o(n.FRAGMENT_SHADER,t)),n.bindAttribLocation(r,0,"position"),n.bindAttribLocation(r,1,"uv"),n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS))throw Error(n.getProgramInfoLog(r)||"link");let s={},i=n.getProgramParameter(r,n.ACTIVE_UNIFORMS);for(let a=0;a<i;a++){let c=n.getActiveUniform(r,a);s[c.name]=n.getUniformLocation(r,c.name)}return{p:r,u:s}}grid(e,t){let n=this.gl,o=[],r=[];for(let c=0;c<=t;c++)for(let u=0;u<=e;u++)o.push(u/e-0.5,c/t-0.5,u/e,c/t);for(let c=0;c<t;c++)for(let u=0;u<e;u++){let v=c*(e+1)+u;r.push(v,v+1,v+e+1,v+1,v+e+2,v+e+1)}let s=n.createVertexArray();n.bindVertexArray(s);let i=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,i),n.bufferData(n.ARRAY_BUFFER,new Float32Array(o),n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,16,0),n.enableVertexAttribArray(1),n.vertexAttribPointer(1,2,n.FLOAT,!1,16,8);let a=n.createBuffer();return n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,a),n.bufferData(n.ELEMENT_ARRAY_BUFFER,new Uint16Array(r),n.STATIC_DRAW),n.bindVertexArray(null),{vao:s,count:r.length}}texture(e,t,n){let o=this.gl,r=o.createTexture();if(o.bindTexture(o.TEXTURE_2D,r),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),t!==void 0)o.texImage2D(o.TEXTURE_2D,0,o.RGBA,t,n,0,o.RGBA,o.UNSIGNED_BYTE,e);else o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,e);return o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),r}upload(e,t){let n=this.gl;n.bindTexture(n.TEXTURE_2D,e),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,t)}resize(e,t){let n=this.gl;this.ww=e,this.wh=t,this.dpr=Math.min(2,devicePixelRatio||1),this.canvas.width=Math.round(e*this.dpr),this.canvas.height=Math.round(t*this.dpr),this.canvas.style.width=e+"px",this.canvas.style.height=t+"px",this.aspect=e/t;let o=53.4*Math.PI/180;this.H=Math.tan(o/2)*41.18,this.W=this.H*this.aspect;let r=0.1,s=2000,i=1/Math.tan(o/2);if(this.proj.set([i/this.aspect,0,0,0,0,i,0,0,0,0,(s+r)/(r-s),-1,0,0,2*s*r/(r-s),0]),this.view.set([1,0,0,0,0,1,0,0,0,0,1,0,0,0,-41.18,1]),this.fbo)n.deleteFramebuffer(this.fbo.f),n.deleteTexture(this.fbo.t),this.fbo=null;if(this.rfbo)n.deleteFramebuffer(this.rfbo.f),n.deleteTexture(this.rfbo.t),this.rfbo=null}pose(e){let t=this.H*2,n=this.W*2,o=n*e.width/this.ww,r=t*e.height/this.wh;return{pos:[-n/2+o/2+e.left/this.ww*n,t/2-r/2-e.top/this.wh*t,0],scale:[o,r]}}screenRect(e){let t=this.H*2,n=this.W*2;return{left:(e.pos[0]-e.scale[0]/2+n/2)/n*this.ww,top:(t/2-e.pos[1]-e.scale[1]/2)/t*this.wh,width:e.scale[0]/n*this.ww,height:e.scale[1]/t*this.wh}}target(e){let t=this.gl,n=Math.max(1,Math.round(this.canvas.width*e)),o=Math.max(1,Math.round(this.canvas.height*e)),r=t.createTexture();t.bindTexture(t.TEXTURE_2D,r),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,o,0,t.RGBA,t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);let s=t.createFramebuffer();return t.bindFramebuffer(t.FRAMEBUFFER,s),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,r,0),t.bindFramebuffer(t.FRAMEBUFFER,null),{f:s,t:r,w:n,h:o}}setSheet(e,t,n){let o=this.gl;o.uniform1f(e.u_sheetW,t?t.W:0),o.uniform1f(e.u_sheetD,t?t.D:0),o.uniform1f(e.u_sheetT,t?t.T:1),o.uniform1f(e.u_sheetC,t?t.C:1),o.uniform1f(e.u_sheetV,t?t.V:0),o.uniform1f(e.u_leanA,t?t.A:0),o.uniform1f(e.u_leanW,t?t.W:0),o.uniform1f(e.u_sheetP,n.sheetP),o.uniform1f(e.u_bulgeA,n.bulgeA),o.uniform1f(e.u_bulgeH,n.bulgeH),o.uniform1f(e.u_hover,n.hover),o.uniform1f(e.u_dent,n.dent)}drawPlanes(e,t,n,o){let r=this.gl,s=null;for(let i of e){let a=this.progs[i.kind];if(a!==s){if(s=a,r.useProgram(a.p),r.bindVertexArray(this.geo.plane.vao),r.uniformMatrix4fv(a.u.u_proj,!1,this.proj),r.uniformMatrix4fv(a.u.u_view,!1,t),r.uniform1i(a.u.u_tex,0),a.u.u_cam)r.uniform3f(a.u.u_cam,0,0,41.18)}let c=a.u,u=i.u;if(r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,i.tex),r.uniform3fv(c.u_pos,i.pos),r.uniform2fv(c.u_res,i.scale),r.uniform1f(c.u_rotY,u.rotY),this.setSheet(c,u.sheet,u),r.uniform1f(c.u_alpha,u.alpha*this.dim),r.uniform1f(c.u_clipOn,u.clip?1:0),u.clip){let v=n/this.ww;r.uniform4f(c.u_clip,u.clip[0]*v,o-(u.clip[1]+u.clip[3])*v,u.clip[2]*v,u.clip[3]*v),r.uniform1f(c.u_clipR,u.clipR*v)}if(i.kind==="image")r.uniform2fv(c.u_size,i.size),r.uniform1f(c.u_white,u.white),r.uniform1f(c.u_shade,u.shade),r.uniform1f(c.u_shadeS,u.shadeS),r.uniform1f(c.u_corner,u.corner),r.uniform1f(c.u_scrim,u.scrim),r.uniform1f(c.u_border,u.border),r.uniform1f(c.u_reveal,u.reveal),r.uniform3fv(c.u_wash,u.wash),r.uniform3f(c.u_borderC,0.851,0.851,0.851);else r.uniform3fv(c.u_c0,i.c0),r.uniform3fv(c.u_c1,i.c1),r.uniform1f(c.u_ink,i.ink),r.uniform1f(c.u_inkOn,i.inkOn),r.uniform1f(c.u_slide,i.slide);r.drawElements(r.TRIANGLES,this.geo.plane.count,r.UNSIGNED_SHORT,0)}}drawFloor(){let e=this.gl,t=this.floor,n=this.progs.floor,o=n.u;e.useProgram(n.p),e.bindVertexArray(this.geo.floor.vao),e.uniformMatrix4fv(o.u_proj,!1,this.proj),e.uniformMatrix4fv(o.u_view,!1,this.view),e.uniform3fv(o.u_pos,t.pos),e.uniform2fv(o.u_scale,t.scale),e.uniform1f(o.u_run,t.run),e.uniform1f(o.u_leanA,t.leanA),e.uniform1f(o.u_leanW,t.leanW),e.uniform1f(o.u_sheetW,0),e.uniform1f(o.u_bulgeH,0),e.uniform1f(o.u_alpha,t.alpha*this.dim),e.uniform1f(o.u_grid,0.08),e.uniform2fv(o.u_gridF,t.gridF),e.uniform1f(o.u_reflA,t.refl),e.uniform1f(o.u_reflSpread,0.35),e.uniform1f(o.u_reflLX,t.reflLX),e.uniformMatrix4fv(o.u_reflVP,!1,t.reflVP),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rfbo?this.rfbo.t:this.blank),e.uniform1i(o.u_refl,0),e.drawElements(e.TRIANGLES,this.geo.floor.count,e.UNSIGNED_SHORT,0)}render(e){let t=this.gl;this.time+=e;let n=[...this.planes].filter((i)=>!i.hidden&&i.u.alpha>0.001).sort((i,a)=>i.order-a.order),o=this.canvas.width,r=this.canvas.height;if(this.floor.on&&this.floor.refl>0.001){if(!this.rfbo)this.rfbo=this.target(0.1);let i=this.rfbo;t.bindFramebuffer(t.FRAMEBUFFER,i.f),t.viewport(0,0,i.w,i.h),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT);let a=new Float32Array(this.view);a[13]=-this.floor.reflY,this.drawPlanes(n.filter((c)=>c.reflect),a,i.w,i.h)}let s=this.hole.p>0.001&&!!this.progs.hole;if(s){if(!this.fbo)this.fbo=this.target(1);t.bindFramebuffer(t.FRAMEBUFFER,this.fbo.f)}else t.bindFramebuffer(t.FRAMEBUFFER,null);if(t.viewport(0,0,o,r),t.clearColor(0,0,0,s?1:0),t.clear(t.COLOR_BUFFER_BIT),this.floor.on&&this.floor.alpha*this.dim>0.001)this.drawFloor();if(this.drawPlanes(n,this.view,o,r),s){t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,o,r);let i=this.progs.hole,a=i.u;t.useProgram(i.p),t.bindVertexArray(this.geo.quad.vao),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.fbo.t),t.uniform1i(a.u_scene,0),t.uniform2f(a.u_aspect,this.aspect,1),t.uniform2fv(a.u_center,this.hole.center),t.uniform1f(a.u_time,this.time),t.uniform1f(a.u_p,this.hole.p),t.uniform1f(a.u_radius,0.2),t.uniform1f(a.u_lens,1.5),t.uniform1f(a.u_reach,0.16),t.uniform1f(a.u_orbit,0.35),t.uniform1f(a.u_wave,0.025),t.uniform1f(a.u_aberr,0.004),t.drawElements(t.TRIANGLES,this.geo.quad.count,t.UNSIGNED_SHORT,0)}}}var le=(e,t,n,o)=>{let r=getComputedStyle(t),s=Math.min(3,Math.max(2,e.dpr*1.5)),i=Math.max(1,Math.round(n.width*s)),a=Math.max(1,Math.round(n.height*s)),c=document.createElement("canvas");c.width=i,c.height=a;let u=c.getContext("2d");u.scale(s,s);let v=r.backgroundColor.match(/[\d.]+/g),f=!!v&&v.length>=3&&(v.length<4||+v[3]>0);if(f){u.fillStyle=r.backgroundColor,u.beginPath();let M=Math.min(parseFloat(r.borderRadius)||0,n.width/2,n.height/2);u.roundRect(0,0,n.width,n.height,M),u.fill()}let p=t.textContent?.trim()??"";u.font=`${r.fontStyle} ${r.fontWeight} ${r.fontSize} ${r.fontFamily}`,u.letterSpacing=r.letterSpacing==="normal"?"0px":r.letterSpacing,u.textBaseline="alphabetic",u.fillStyle=f?r.color:"#fff";let g=u.measureText(p),_=g.fontBoundingBoxAscent||parseFloat(r.fontSize)*0.95,h=g.fontBoundingBoxDescent||parseFloat(r.fontSize)*0.25,E=f||r.textAlign==="center"?(n.width-g.width)/2:0;u.fillText(p,E,(n.height-(_+h))/2+_);let T=o??e.texture(c);if(o)e.upload(o,c);return{tex:T,colour:f}},ge=(e)=>{let t=e.match(/[\d.]+/g);return t&&t.length>=3?[+t[0]/255,+t[1]/255,+t[2]/255]:[1,1,1]};var ot=(e,t,n,o,r)=>{let s=1-e;return s*s*s*t+3*s*s*e*n+3*s*e*e*o+e*e*e*r},Rt=[[0,0,0.094,0.026,0.124,0.127,0.157,0.29],[0.157,0.29,0.197,0.486,0.254,0.8,0.348,0.884],[0.348,0.884,0.42,0.949,0.374,1,1,1]],J=(e)=>{if(e<=0)return 0;if(e>=1)return 1;for(let[t,n,o,r,s,i,a,c]of Rt){if(e>a)continue;let u=0,v=1;for(let f=0;f<20;f++){let p=(u+v)/2;if(ot(p,t,o,s,a)<e)u=p;else v=p}return ot((u+v)/2,n,r,i,c)}return e},Fe=(e)=>e,q=(e)=>e>=1?1:1-Math.pow(2,-10*e),At=(e)=>e<=0?0:Math.pow(2,10*(e-1)),st=(e)=>e<0.5?At(e*2)/2:0.5+q(e*2-1)/2,U=(e)=>1-(1-e),be=(e)=>1-(1-e)*(1-e),ke=1,at=(e)=>ke=e,j=[],Se=new Set,rt=0,ie=0,Ce=(e)=>{ie=requestAnimationFrame(Ce);let t=Math.min((e-(rt||e))/1000,0.05);rt=e;let n=t*60;for(let o=0;o<j.length;o++){let r=j[o];if(r.done)continue;if(r.t+=t,r.t<r.delay)continue;let s=r.dur<=0?1:Math.min(1,(r.t-r.delay)/r.dur),i=r.ease(s);for(let a=0;a<r.keys.length;a++)r.target[r.keys[a]]=r.from[a]+(r.to[a]-r.from[a])*i;if(r.onUpdate?.(),s>=1)r.done=!0,r.onComplete?.()}for(let o=j.length-1;o>=0;o--)if(j[o].done)j.splice(o,1);for(let o of Se)o(t,n)},Ue=(e)=>{if(Se.add(e),!ie)ie=requestAnimationFrame(Ce);return()=>Se.delete(e)},Oe=(e,t,n)=>{let o=Object.keys(t);D(e,o);let r={target:e,keys:o,from:o.map((s)=>Number(e[s])||0),to:o.map((s)=>t[s]),t:0,dur:n.dur*ke,delay:(n.delay??0)*ke,ease:n.ease??q,onUpdate:n.onUpdate,onComplete:n.onComplete,done:!1};if(j.push(r),!ie)ie=requestAnimationFrame(Ce);return r},ce=(e,t,n,o=0,r)=>{let s={v:0};return Oe(s,{v:1},{dur:e,ease:Fe,delay:o,onUpdate:()=>n(t(s.v)),onComplete:r})},D=(e,t)=>{for(let n of j)if(n.target===e&&(!t||n.keys.some((o)=>t.includes(o))))n.done=!0},k=(e,t,n)=>e+(t-e)*n,B=(e,t,n)=>Math.min(n,Math.max(t,e)),De=(e,t,n)=>{let o=t-e;return((n-e)%o+o)%o+e},xe=(e,t,n,o)=>k(e,t,1-Math.pow(1-n,o));var lt=`#version 300 es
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
}`;var it=(e,t,n,o)=>!!o?.saveData||/^(slow-2g|2g|3g)$/.test(o?.effectiveType??"")||e*Math.min(t,2)<=n;var Ht=(e)=>!!e.dataset.sdW&&it(e.clientWidth,devicePixelRatio,+e.dataset.sdW,navigator.connection),Pt=(e)=>{let t=l.cards.find((o)=>o.el===e.card)?.vrect??w(e.card),n=e.off;return{left:t.left+n.dx,top:t.top+n.dy,width:n.w,height:n.h}},qe=(e,t)=>{let n=l.texts.find((o)=>o.slug===e&&o.el.isConnected);if(!n&&t&&m)n=Ee(t,S.title),n.slug=e,t.style.opacity="0";if(!n)return;n.flightRect=n.el.isConnected?n.card?Pt(n):w(n.el):null,l.pendingTitle=n,l.texts=l.texts.filter((o)=>o!==n)},kt=async(e,t)=>{if(l.titleHero)oe(l.titleHero,0.5);l.titleHero=null;let n=l.pendingTitle;if(l.pendingTitle=null,n&&n.slug===t&&(n.flightRect||n.el.isConnected))return St(n,e);if(n)oe(n,0.2);if(I.fonts.status!=="loaded")await I.fonts.ready;if(!e.isConnected)return;let o=Ee(e,S.title);o.sheet=l.hero,o.plane.u.alpha=0,l.titleHero=o,R(o.plane.u,{alpha:o.cssAlpha},0.6,U)},St=(e,t)=>{let n=e.flightRect??w(e.el),o=e.plane;le(m,t,w(t),o.tex),e.el=t,e.card=void 0,o.order=S.title,o.u.sheet=null,e.sheet=l.hero,o.c0=o.c0.map((r,s)=>k(o.c1[s],r,1-o.ink)),o.c1=ge(getComputedStyle(t).color),o.ink=0,o.slide=0,e.progress=1,l.titleFly={t:e,from:n},ce(P.flight,J,(r)=>{if(!t.isConnected)return;e.flightRect=ue(n,w(t),r),o.ink=r,o.u.alpha=1},0,()=>{e.flightRect=null,o.c0=o.c1,o.ink=0,l.titleFly=null,l.titleHero=e})},Ft=()=>{if(l.titleFly)oe(l.titleFly.t,0.25);if(l.titleFly=null,l.titleHero)D(l.titleHero.plane.u),oe(l.titleHero,0.5);l.titleHero=null},Ct=(e,t,n)=>{let o=Be(e.dataset.src||"",+(e.dataset.w||1),+(e.dataset.h||1));o.order=S.content,o.u.shade=0,o.u.sheetP=0,o.u.border=n?0.0016:0;let r={plane:o,el:e,p:0,i:t,sheet:l.hero};l.content.push(r),R(r,{p:1},P.stack.dur,q,(l.bootChoreo?Z.stack:P.stack.at)+t*P.stack.stagger)},Ut=()=>{for(let e of l.content)D(e),R(e.plane.u,{alpha:0},0.35,U,0,()=>{m.planes.delete(e.plane),l.content=l.content.filter((t)=>t!==e)})},W={p:0},N=null,ee=0,Ot=()=>{if(N)return D(W),!0;let e=l.hero;if(!e?.landed||!e.el.isConnected)return!1;let t=H('[data-gl="related"]',e.el.closest("main")),n=w(e.el),o=t.find((c)=>w(c).left<n.left),r=t.find((c)=>w(c).left>n.left);if(!o||!r)return!1;let s=l.reg.get(o.dataset.id),i=l.reg.get(r.dataset.id);if(!s?.landed||!i?.landed||s===i||s.el!==o||i.el!==r)return!1;for(let c of[e,s,i])D(c.plane.u,["alpha"]),c.landed=!1;s.plane.order=i.plane.order=S.flip;let a=(c)=>parseFloat(getComputedStyle(c).borderRadius)||0;return N={sheet:e,prev:s,next:i,sheetAlpha:ne(e.el,te.sheet).alpha,slotAlpha:ne(o,te.related).alpha,panelRad:a(e.el),slotRad:a(o)},!0},Dt=()=>{if(!N)return;R(W,{p:0},0.6,q,0,()=>{let e=N;if(!e)return;W.p=0,ut(1),N=null;for(let t of[e.sheet,e.prev,e.next])t.plane.order=S.sheet,t.landed=!0})},Ie=(e,t,n,o)=>{let r=m.pose(t),s=e.plane;s.pos=r.pos,s.scale=r.scale,s.u.sheet=null,s.u.alpha=n,s.u.corner=t.height?o/t.height:0,s.u.bulgeA=l.bulge+ee,s.u.bulgeH=l.bulgeH},ut=(e)=>{let t=N;if(!t)return void(ee+=-ee*Math.min(1,0.1*e));let{H:n}=de(),o=Math.tanh(Math.abs(W.p)*6);ee+=(-(o*o)*0.65*n-ee)*Math.min(1,0.25*e);let r=Math.min(Math.abs(W.p),1),s=W.p>=0,i=w(t.sheet.el),a=w(t.prev.el),c=w(t.next.el),u=(f,p)=>k(f,p,r);Ie(t.sheet,ue(i,s?a:c,r),u(t.sheetAlpha,t.slotAlpha),u(t.panelRad,t.slotRad)),Ie(s?t.next:t.prev,ue(s?c:a,i,r),u(t.slotAlpha,t.sheetAlpha),u(t.slotRad,t.panelRad));let v=s?t.prev:t.next;Ie(v,s?a:c,t.slotAlpha,t.slotRad),v.plane.pos[0]*=1+r,It(1-r,r?t.sheet:null)},It=(e,t)=>{if(l.titleHero)l.titleHero.plane.u.alpha=l.titleHero.cssAlpha*e;let n=y("[data-copy]");if(!n)return;n.style.opacity=String(e);let o=t&&pe(t);if(!o)return void(n.style.clipPath="");let[r,s,i,a]=o.clip,c=w(n);n.style.clipPath=`inset(${s-c.top}px ${c.left+c.width-r-i}px ${c.top+c.height-s-a}px ${r-c.left}px round ${o.r}px)`},Wt=(e,t)=>{if(N)return;let n=l.reg.get(e);if(n?.el.isConnected)R(n.plane.u,{alpha:t?1:ne(n.el,te.related).alpha},0.4,be)},zt=(e)=>{let t={p:0},n=$e({axis:()=>"x",start:()=>!l.scrollLock&&Ot()&&(l.navLock=!0),move:(o,r,s)=>{let i=-s/(K()*0.8);if(t.p=B(0.4*i/(1+0.8*Math.abs(i)),-1,1),Math.abs(i)>0.25)return l.navLock=!1,e(i>0?1:-1),!0},end:()=>{l.navLock=!1,Dt()}});return l.scrubTick=(o)=>{if(N&&l.navLock)W.p+=(t.p-W.p)*Math.min(1,0.11*o);ut(o)},()=>{n(),l.scrubTick=null}},qt=(e)=>{let t=w(e),n=e.cloneNode(!0);n.className+=" is-in",n.style.cssText=`position:fixed;left:${t.left}px;top:${t.top}px;width:${t.width}px;z-index:25;pointer-events:none;transition:opacity .35s;opacity:${e.style.opacity||1};clip-path:${e.style.clipPath||"none"}`,document.body.append(n),requestAnimationFrame(()=>n.style.opacity="0"),setTimeout(()=>n.remove(),400)},We=!1,ze=null,Bt=(e)=>{let t=matchMedia("(prefers-reduced-motion: reduce)").matches,o=H("[data-compare]",e).map((d)=>({fig:d,vids:H("video",d),btn:y("[data-compare-toggle]",d),seen:!1,held:t})),r=(d)=>{let b=H("source[data-src]",d);if(!b.length)return;let A=Ht(d);for(let L of b){if(L.src=A&&L.dataset.sd||L.dataset.src,A&&L.dataset.sdType)L.type=L.dataset.sdType;delete L.dataset.src}d.preload="auto",d.load()},s=y("[data-theater]"),i=null,a=null,c=(d)=>d.seen&&!d.held&&!We,u=(d,b)=>{if(d.fig.toggleAttribute("data-playing",b),d.btn.setAttribute("aria-label",`${b?"Pause":"Play"} ${d.vids.length>1?"comparison":"demo"}`),d===i&&s)s.toggleAttribute("data-playing",b),y("[data-theater-toggle]",s).setAttribute("aria-label",b?"Pause":"Play");for(let A of d.vids)if(b)r(A),A.play().catch(()=>{});else A.pause()},v=(d)=>{let b=d.vids.at(-1),A=d.vids.slice(0,-1),L=()=>{for(let z of d.vids)z.currentTime=0;if(d.fig.hasAttribute("data-playing"))for(let z of d.vids)z.play().catch(()=>{})},C=()=>{for(let z of A)if(Math.abs(z.currentTime-b.currentTime)>0.15)z.currentTime=b.currentTime};return b.addEventListener("ended",L),b.addEventListener("timeupdate",C),()=>{b.removeEventListener("ended",L),b.removeEventListener("timeupdate",C)}},f=new IntersectionObserver((d)=>d.forEach((b)=>b.isIntersecting&&H("video",b.target).forEach(r)),{rootMargin:"50% 0px"}),p=new IntersectionObserver((d)=>d.forEach((b)=>{let A=o.find((L)=>L.fig===b.target);if(A.seen=b.isIntersecting,A!==i)u(A,c(A))}),{threshold:0.35}),g=(d)=>{if(!s||i)return;let b=y("[data-compare-row]",d.fig);a=document.createElement("div"),a.style.height=`${b.offsetHeight}px`,b.replaceWith(a),b.toggleAttribute("data-stack-in-theater",d.fig.dataset.phone!=="1"),y("[data-theater-slot]",s).append(b),y("[data-theater-caption]",s).textContent=y("[data-compare-caption]",d.fig).textContent,i=d,s.showModal(),d.held=!1,u(d,!0)},_=()=>{let d=i;if(!d||!a||!s)return;let b=y("[data-compare-row]",s);b.removeAttribute("data-stack-in-theater"),a.replaceWith(b),a=null,i=null,s.removeAttribute("data-playing"),u(d,c(d))},h=(d)=>d.stopPropagation(),E=["wheel","pointerdown","pointermove","pointerup","keydown"],T=(d)=>{let b=d.target;if(b.closest("[data-theater-close]")||b===s||b.matches("[data-theater-slot], [data-theater-slot] > [data-compare-row]"))s.close();else if(b.closest("[data-theater-toggle]")&&i)i.btn.click()};if(s){for(let d of E)s.addEventListener(d,h);s.addEventListener("click",T),s.addEventListener("close",_)}ze=()=>{for(let d of o)if(d!==i)u(d,c(d))};let M=o.map((d)=>{let b=v(d),A=()=>{d.held=d.fig.hasAttribute("data-playing"),u(d,!d.held)},L=y("[data-compare-theater]",d.fig),C=()=>g(d);return d.btn.addEventListener("click",A),L?.addEventListener("click",C),f.observe(d.fig),p.observe(d.fig),()=>{b(),d.btn.removeEventListener("click",A),L?.removeEventListener("click",C)}});return()=>{if(s){if(s.open)s.close();_();for(let d of E)s.removeEventListener(d,h);s.removeEventListener("click",T),s.removeEventListener("close",_)}ze=null,f.disconnect(),p.disconnect(),M.forEach((d)=>d());for(let d of o)d.fig.style.transition="opacity .35s",d.fig.style.opacity="0",d.vids.forEach((b)=>b.pause())}},Nt=(e)=>{Ne(e);let t=w(e.el);Ve(e,{...t,left:t.left+(t.left+t.width/2-K()/2)})},dt=(e)=>{getComputedStyle(e).opacity,e.classList.add("is-in")},ft=(e)=>{let t=y("main"),n=y("[data-panel]",t),o=y("[data-stack]",t),r=y("[data-copy]",t),s=y("[data-title-hero]",t),i=y("[data-ring]",t);if(Ye(()=>"y"),dt(t),X()){let h=H('[data-gl="simple"]',o),E=h.length>=3?h.slice(1):h;for(let T=0;T<6&&E.length&&o.scrollHeight<n.clientHeight*1.15;T++)for(let M of E)o.append(M.cloneNode(!0))}let a=Xe(o,n,{axis:()=>"y",lead:()=>F()?r:null,finite:()=>!X(),onVelocity:_e,onProgress:(h)=>i?.style.setProperty("--p",h.toFixed(4))});re.add(a.vs),l.step=a.step;let c=Bt(o),u=(h)=>{if(l.pendingSlug)return;let E=H('[data-gl="related"]',t)[h>0?1:0]?.dataset.id;if(E)se(`/work/projects/${E}/`)},v=H('[data-gl="related"]',t).some((h)=>h.dataset.id)?zt(u):()=>{},f=(h)=>{if(h.metaKey||h.ctrlKey||h.altKey||h.shiftKey||h.repeat||l.navLock)return;if(h.key==="ArrowRight")u(1);else if(h.key==="ArrowLeft")u(-1);else return;h.preventDefault()};window.addEventListener("keydown",f);let p=(h,E)=>{let T=h.target.closest("[data-lift]");if(T&&X())Wt(T.dataset.lift,E)},g=(h)=>p(h,!0),_=(h)=>p(h,!1);return t.addEventListener("pointerover",g),t.addEventListener("pointerout",_),(async()=>{await new Promise(requestAnimationFrame);for(let h of H('[data-gl="related"] a',t))Te(new URL(h.href,location.href).pathname).then(we);if(m){l.hero=Y(e,n),l.hero.plane.reflect=!1;for(let h of H('[data-gl="related"]',t)){if(!h.dataset.id)continue;if(l.reg.get(h.dataset.id))Y(h.dataset.id,h);else Nt(Y(h.dataset.id,h))}if(l.hero.landed)Ne(l.hero);kt(s,e),H('[data-gl="simple"]',o).forEach((h,E)=>Ct(h,E,o.dataset.outlined==="1")),we()}a.measure(),ye()})(),window.addEventListener("resize",a.measure),{unmount:()=>{v(),c(),re.delete(a.vs),l.step=null,window.removeEventListener("keydown",f),window.removeEventListener("resize",a.measure),t.removeEventListener("pointerover",g),t.removeEventListener("pointerout",_),l.lastSlug=e,Ft(),Ut(),qt(r),r.style.opacity="",N=null,D(W),W.p=0,ee=0}}},x={item:null,x:0,y:0,tx:0,ty:0,on:0,slug:null,panel:null,vx:0},Vt=(e)=>{if(!m||!x.panel)return;let t=e?.dataset.rail??null;if(e&&t&&t!==x.slug){let{src:n="",w:o="1",h:r="1"}=e.dataset;if(Object.assign(x.panel.dataset,{id:t,src:n,w:o,h:r}),x.panel.style.aspectRatio=`${o} / ${r}`,x.panel.style.width="auto",x.item){l.reg.delete(x.item.id);let i=x.item.plane;R(i.u,{alpha:0},0.25,U,0,()=>m.planes.delete(i))}let s=Y(t,x.panel);Object.assign(s.plane.u,{shade:0,sheetP:0,reveal:0,corner:fe(x.panel,w(x.panel))}),s.plane.order=S.content,s.landed=!1,x.item=s,x.slug=t}if(R(x,{on:t?1:0},t?0.7:0.4),!t)x.slug=null},Gt=(e,t)=>{if(!x.panel?.isConnected||!x.item)return;let n=Math.min(1,0.12*t),o=x.x;x.x+=(x.tx-x.x)*n,x.y+=(x.ty-x.y)*n,x.vx=xe(x.vx,(x.x-o)/Math.max(e,0.008333333333333333),0.15,t);let r=w(x.panel),s={left:x.x-r.width/2,top:x.y-r.height/2,width:r.width,height:r.height},i=m.pose(s),a=x.item.plane;a.pos=i.pos,a.scale=i.scale,a.u.sheet=null,a.u.reveal=x.on,a.u.alpha=1,a.u.rotY=B(-x.vx/4000,-0.35,0.35),a.u.bulgeA=l.bulge,a.u.bulgeH=l.bulgeH,x.item.from=x.item.vrect=s,x.item.landed=!1},pt=()=>{let e=y("main"),t=H(".work-reveal",e);t.forEach((a,c)=>a.style.setProperty("--d",`${(0.4+Math.min(c*0.03,0.55)).toFixed(3)}s`)),dt(e),l.hero=null,l.lastSlug=null,Object.assign(x,{panel:y("[data-rail-panel]",e),item:null,slug:null,on:0});let n=(a)=>{if(!X())return;if(x.tx=a.clientX,x.ty=a.clientY,!x.item)x.x=a.clientX,x.y=a.clientY},o=(a,c)=>{let u=a.target.closest("[data-rail]");if(u&&X())Vt(c?u:null)},r=(a)=>o(a,!0),s=(a)=>o(a,!1);e.addEventListener("pointermove",n),e.addEventListener("pointerover",r),e.addEventListener("pointerout",s),l.railTick=Gt,Ge(Math.min(t.length*0.03,0.55)),ye(),_e(0);let i=(a)=>{if(a.key!=="ArrowDown"&&a.key!=="ArrowUp"||a.metaKey||a.ctrlKey||a.altKey||l.navLock)return;let c=H("a[data-open]",e);if(!c.length)return;a.preventDefault();let u=c.indexOf(document.activeElement),v=u<0?a.key==="ArrowDown"?0:c.length-1:(u+(a.key==="ArrowDown"?1:-1)+c.length)%c.length;c[v].focus()};return window.addEventListener("keydown",i),{unmount:()=>{if(window.removeEventListener("keydown",i),e.removeEventListener("pointermove",n),e.removeEventListener("pointerover",r),e.removeEventListener("pointerout",s),l.railTick=null,x.item&&x.item.id!==l.pendingSlug){let a=x.item.plane;l.reg.delete(x.item.id),R(a.u,{alpha:0},0.3,U,0,()=>m.planes.delete(a))}x.item=null,x.panel=null}}},O=null,V=(e,t=!1,n=!1)=>{Xt();let o=O;if(O=t?e:O===e?null:e,o==="profile"&&O!=="profile")dispatchEvent(new Event("sh:profile-closed"));if(m&&!m.progs.hole)m.progs.hole=m.program(tt,lt);for(let s of H("[data-overlay]")){let i=s.dataset.overlay===O;s.toggleAttribute("inert",!i),s.classList.toggle("is-in",i)}for(let s of H("[data-toggle]"))s.setAttribute("aria-expanded",String(s.dataset.toggle===O));if(m&&n)D(m.hole,["p"]),m.hole.p=O?1:0;else if(m)R(m.hole,{p:O?1:0},O?0.85:0.65,J);let r=y("main");if(r)r.style.pointerEvents=O?"none":"";We=!!O,r?.toggleAttribute("data-holed",We),ze?.()},ht=(e,t)=>{let n=O&&y(`[data-overlay="${O}"] .work-scrim`);if(!n)return;let o=n.getBoundingClientRect();if(e<o.left||e>o.right||t<o.top||t>o.bottom)V(null)},ct=!1,Xt=()=>{let e=y("[data-newsletter]");if(ct||!e)return;ct=!0,e.addEventListener("submit",(t)=>{t.preventDefault();let n=e.elements.namedItem("email"),o=y("[data-status]",e.parentElement);if(!n.validity.valid||!n.value)return void(o.textContent="That address does not look right.");location.href=`mailto:contact@blackbao.studio?subject=Newsletter&body=${encodeURIComponent(`Please add ${n.value} to the list.`)}`,o.textContent="Opening your mail app to finish the request."})};var I=document,G=I.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches)at(0);var F=()=>G.clientWidth<=649,X=()=>matchMedia("(hover: hover) and (pointer: fine)").matches,K=()=>G.clientWidth,me=()=>G.clientHeight,w=(e)=>{let t=e.getBoundingClientRect();return{left:t.left,top:t.top,width:t.width,height:t.height}},y=(e,t=I)=>t.querySelector(e),H=(e,t=I)=>[...t.querySelectorAll(e)],ue=(e,t,n)=>({left:k(e.left,t.left,n),top:k(e.top,t.top,n),width:k(e.width,t.width,n),height:k(e.height,t.height,n)}),R=(e,t,n,o=q,r=0,s)=>Oe(e,t,{dur:n,ease:o,delay:r,onComplete:s}),P={flight:1,stack:{at:0.25,dur:1.25,stagger:0.1,rise:0.5},title:{dur:1.25,out:0.25},cards:{at:0.1,dur:1.25,stagger:0.05,from:0.5,hover:0.5},intro:{at:0.125,step:0.06},hud:0.7},Z={title:0.75,cards:1.15,stack:0.9,ground:0.9,flight:1.5,stagger:0.05},$t=0.3,te={card:{white:0,alpha:1,shade:1,sheet:1,tilted:!0,order:S.card},sheet:{white:1,alpha:1,shade:0,sheet:0,tilted:!1,order:S.sheet},related:{white:1,alpha:$t,shade:0,sheet:0,tilted:!1,order:S.sheet},bar:{white:1,alpha:1,shade:0,sheet:0,tilted:!1,order:S.sheet},rail:{white:0,alpha:1,shade:0,sheet:0,tilted:!1,order:S.content}},m=null;try{m=new Pe(y("[data-gl-root]")),G.classList.add("gl-on")}catch{m=null}var l={reg:new Map,cards:[],texts:[],pills:[],content:[],hero:null,titleHero:null,titleFly:null,pendingTitle:null,lastSlug:null,pendingSlug:null,vel:0,bulge:0,bulgeH:0,bootChoreo:!1,ground:{alpha:0},hudA:{v:0},navLock:!1,scrollLock:!1,swallow:!1,scrubTick:null,railTick:null,step:null,vrects:new Map},Le=document.querySelector('img[fetchpriority="high"]'),Kt=Le&&!Le.complete?new Promise((e)=>{Le.addEventListener("load",()=>e(),{once:!0}),Le.addEventListener("error",()=>e(),{once:!0})}):Promise.resolve(),je=new Map,bt=(e,t,n)=>{let o=je.get(e);if(o||!m)return o;let r=m,s=r.texture(new Uint8Array([0,0,0,0]),1,1),i=new Image,a={tex:s,size:[t,n],ready:new Promise((c)=>{i.onload=()=>{r.upload(s,i),a.size=[i.naturalWidth,i.naturalHeight],c()},i.onerror=()=>c()})};return Kt.then(()=>i.src=e.replace(/\.jpg$/,innerWidth*devicePixelRatio<=1100?"-800.webp":".webp")),je.set(e,o=a),o},we=(e=I)=>{for(let t of H("[data-gl][data-src]",e))if(t.dataset.src)bt(t.dataset.src,+(t.dataset.w||1),+(t.dataset.h||1))},de=()=>({W:m.W,H:m.H}),Re=()=>{if(!m||F())return null;let{W:e,H:t}=de(),n=Math.min(1,Math.abs(l.vel));return{W:e,H:t,D:e*0.2*(1+1.1*n),V:n,T:1.15,C:1,S:1,A:e*-0.12}},jt=(e)=>{let t=Math.tanh(e/(F()?245:550));l.vel=t*Math.abs(t)},_e=(e)=>{if(!m)return;let t=Math.tanh(e/(F()?500:900));l.bulge=t*Math.abs(t)*0.22*m.H,l.bulgeH=m.H},ne=(e,t)=>{let n=getComputedStyle(e),o={...t,wash:null},r=parseFloat(n.opacity);if(Number.isFinite(r))o.alpha=r;let s=n.backgroundColor.match(/[\d.]+/g);if(s&&s.length>=3&&(s.length<4||+s[3]>0))o.white=s.length>3?+s[3]:1,o.wash=[+s[0]/255,+s[1]/255,+s[2]/255];return o},fe=(e,t)=>t.height?(parseFloat(getComputedStyle(e).borderRadius)||0)/t.height:0,Ae=(e)=>e.dataset.gl||"card",Je=(e)=>te[Ae(e)]||te.card,xt=(e,t,n)=>({kind:"image",tex:e,size:t,pos:[0,0,0],scale:[1,1],order:n,u:nt(),c0:[1,1,1],c1:[1,1,1],ink:0,inkOn:1,slide:0,reflect:!1,hidden:!1}),Be=(e,t,n)=>{let o=bt(e,t,n),r=xt(o.tex,o.size,S.card);return m.planes.add(r),o.ready.then(()=>r.size=o.size),r},et=(e,t,n)=>{let o=m.pose(t);e.plane.pos=[o.pos[0]+e.ox,o.pos[1],e.oz],e.plane.scale=o.scale,e.plane.u.sheet=n},Ne=(e)=>{let t=ne(e.el,Je(e.el)),n=e.plane.u,o=w(e.el);if(t.wash)n.wash=t.wash;n.white=t.white,n.shade=t.shade,n.sheetP=t.sheet,n.corner=fe(e.el,o),n.alpha=t.alpha,e.plane.order=t.order,et(e,o,t.tilted?Re():null)},Ve=(e,t)=>{let{plane:n,el:o}=e,r=ne(o,Je(o)),s=n.u;if(r.wash)s.wash=r.wash;D(s,["alpha"]),R(s,{hover:0},P.cards.hover),n.order=Ae(o)==="related"?S.flipSide:S.flip;let i={white:s.white,alpha:s.alpha,shade:s.shade,sheetP:s.sheetP,pos:[...n.pos],scale:[...n.scale]},a=w(o),c=s.corner*(t.height||a.height),u=fe(o,a)*a.height,v=P.flight,f=0,p=J;if(e.boot!==void 0)v=Z.flight,f=e.boot*Z.stagger,p=st,delete e.boot;e.landed=!1,ce(v,p,(g)=>{if(!o.isConnected)return;if(r.tilted){let _=m.pose(e.vrect??w(o));n.pos=[k(i.pos[0],_.pos[0]+e.ox,g),k(i.pos[1],_.pos[1],g),k(i.pos[2],e.oz,g)],n.scale=[k(i.scale[0],_.scale[0],g),k(i.scale[1],_.scale[1],g)],s.sheet=Re()}else{let _=m.pose(ue(t,w(o),g));n.pos=_.pos,n.scale=_.scale,s.sheet=null}s.white=k(i.white,r.white,Math.min(1,g*1.08)),s.alpha=k(i.alpha,r.alpha,g),s.shade=k(i.shade,r.shade,g),s.sheetP=k(i.sheetP,r.sheet,g),s.corner=k(c,u,g)/Math.max(k(t.height||a.height,a.height,g),1)},f,()=>{e.landed=!0,n.order=r.order})},Zt=(e)=>{l.reg.delete(e.id),l.cards=l.cards.filter((r)=>r!==e);let{plane:t}=e,n=()=>m.planes.delete(t);if(Ae(e.el)!=="related")return void R(t.u,{alpha:0},0.5,U,0,n);let o=t.pos[0];ce(P.flight,J,(r)=>t.pos[0]=o*(1+r),0,n)},Y=(e,t,n=t)=>{let o=l.reg.get(e);if(!o){let r=Be(n.dataset.src||"",+(n.dataset.w||1),+(n.dataset.h||1));o={id:e,el:t,plane:r,from:t.isConnected?w(t):null,landed:!0,ox:0,oz:0},l.reg.set(e,o)}else if(o.el!==t){let r=o.from;if(o.el=t,o.vrect=void 0,r)Ve(o,r);else o.landed=!0}return o},Qt=()=>{for(let e of l.reg.values()){if(e.el.isConnected){if(e.landed)e.from=e.vrect??w(e.el);continue}let t=y(`[data-id="${CSS.escape(e.id)}"]`);if(t)Y(e.id,t);else Zt(e)}},Ee=(e,t,n=w(e))=>{let{tex:o,colour:r}=le(m,e,n),s=xt(o,[n.width,n.height],t);s.kind="text",s.inkOn=r?0:1,s.c0=s.c1=ge(getComputedStyle(e).color),m.planes.add(s);let i=m.pose(n);return s.pos=i.pos,s.scale=i.scale,{plane:s,el:e,progress:1,cssAlpha:parseFloat(getComputedStyle(e).opacity)||1}},oe=(e,t=P.title.out)=>R(e.plane.u,{alpha:0},t,U,0,()=>m.planes.delete(e.plane)),Ke=(e,t,n)=>{let o=m.pose(t);e.plane.pos=o.pos,e.plane.scale=o.scale,e.plane.u.sheet=n,e.plane.slide=1-q(e.progress)},wt=(e)=>{let t=w(e.el),n=w(e.card);e.off={dx:t.left-n.left,dy:t.top-n.top,w:t.width,h:t.height,cw:n.width}},Ge=(e)=>R(l.hudA,{v:1},P.hud,U,e),ye=()=>l.bootChoreo=!1,Jt=async(e)=>{if(I.fonts.status!=="loaded")await I.fonts.ready;for(let s of e){if(!s.isConnected)continue;for(let[i,a,c]of[["[data-title]",l.texts,1],["[data-pill-arrow]",l.pills,X()?0:1]]){let u=Ee(y(i,s),S.caption);u.card=s,u.slug=s.dataset.id,wt(u),u.plane.u.alpha=c,a.push(u)}}let t=(s)=>s.card.getBoundingClientRect().left,n=l.texts.filter((s)=>s.el.isConnected).sort((s,i)=>t(s)-t(i)),o=Math.max(0,n.findIndex((s)=>t(s)>-1&&t(s)<K())),r=l.bootChoreo?Z.title:P.intro.at;n.forEach((s,i)=>{s.progress=0,R(s,{progress:1},P.title.dur,Fe,r+Math.max(i-o,0)*P.intro.step)}),Ge(r),ye()},_t=(e,t)=>R(l.ground,{alpha:e?0.9:0},e?1.1:0.45,e?be:U,t??(e?0.15:0)),en=(e)=>e.left<K()&&e.left+e.width>0&&e.top<me()&&e.top+e.height>0,tn=(e,t,n=P.cards.from)=>{let{W:o}=de(),r=t?w(t.el).left:null,s=l.bootChoreo?Z.cards:P.cards.at;e.filter((i)=>i.landed&&en(w(i.el))).map((i)=>({c:i,d:r===null?0:w(i.el).left-r})).sort((i,a)=>Math.abs(i.d)-Math.abs(a.d)).forEach(({c:i,d:a},c)=>{D(i),i.ox=Math.sign(a||1)*o*n,i.plane.u.alpha=0,R(i,{ox:0},P.cards.dur,q,s+c*P.cards.stagger),R(i.plane.u,{alpha:1},P.cards.dur*0.5,U,s+c*P.cards.stagger)})},nn=()=>{l.vel=0;for(let e of[...l.texts,...l.pills])if(e!==l.pendingTitle)oe(e);l.texts=[],l.pills=[];for(let e of l.cards)D(e);l.cards=[],_t(!1)},on=(e,t)=>{if(!X())return;let n=l.reg.get(e);if(n)R(n.plane.u,{hover:t?1:0},P.cards.hover);let o=l.pills.find((r)=>r.slug===e);if(o)R(o.plane.u,{alpha:t?1:0},t?1:0.75)},rn=()=>{let e=m.floor,t=l.cards[0];if(e.on=!F()&&!!t?.el.isConnected,e.alpha=l.ground.alpha,!e.on)return;let n=Re(),o=m.pose(t.vrect??w(t.el));e.leanA=n.A,e.leanW=n.W;let r=o.pos[1]-o.scale[1]/2-n.H*0.06,s=n.H*6,i=41.18,a=Math.min(i*(1-Math.abs(r)/n.H)+n.H*0.2,i*0.8),c=n.W*8;e.scale=[c,a+s],e.pos=[0,r,(a-s)/2],e.run=s;let u=n.H*0.22;e.gridF=[c/u,s/u],e.refl=l.ground.alpha>0.01?0.5:0;let v=r-n.H*0.07;e.reflY=2*v,e.reflLX=-n.W*0.6;let f=m.proj,p=e.reflVP;p.set(f);for(let g=0;g<4;g++)p[12+g]=f[12+g]+f[4+g]*-2*v+f[8+g]*-i},pe=(e)=>{if(!e)return null;let t=m.screenRect(e.plane);return{clip:new Float32Array([t.left,t.top,t.width,t.height]),r:e.plane.u.corner*t.height}},mt=(e,t)=>{l.step?.(t);let n=y("[data-hud]");if(n)n.style.opacity=String(l.hudA.v);if(!m)return;Qt();let o=Re();for(let a of l.reg.values()){if(!a.landed||!a.el.isConnected)continue;let c=Ae(a.el);if(et(a,a.vrect??w(a.el),Je(a.el).tilted?o:null),a.plane.u.scrim=c==="card"?1:0,a.plane.reflect=c==="card",c==="sheet")a.plane.u.bulgeA=l.bulge,a.plane.u.bulgeH=l.bulgeH}l.scrubTick?.(t);let r=pe(l.hero);for(let a of[...l.texts,...l.pills]){if(!a.card?.isConnected)continue;let c=l.cards.find((f)=>f.el===a.card),u=c?.vrect??w(a.card);if(a.off.cw!==u.width)wt(a),le(m,a.el,w(a.el),a.plane.tex);let v=a.off;if(Ke(a,{left:u.left+v.dx,top:u.top+v.dy,width:v.w,height:v.h},o),c)a.plane.pos[0]+=c.ox,a.plane.pos[2]=c.oz;a.plane.u.bulgeA=F()?l.bulge:0,a.plane.u.bulgeH=l.bulgeH}if(l.titleFly)Ke(l.titleFly.t,l.titleFly.t.flightRect??w(l.titleFly.t.el),null);let s=l.titleHero;if(s?.el.isConnected){Ke(s,w(s.el),null),s.plane.u.bulgeA=l.bulge,s.plane.u.bulgeH=l.bulgeH;let a=s.sheet?pe(s.sheet):r;s.plane.u.clip=a?.clip??null,s.plane.u.clipR=a?.r??0}let{H:i}=de();for(let a of l.content){let c=a.sheet&&a.sheet!==l.hero?pe(a.sheet):r;if(a.plane.u.clip=c?.clip??null,a.plane.u.clipR=c?.r??0,!a.el.isConnected)continue;if(a.plane.hidden=!!a.el.dataset.parked,a.plane.hidden)continue;let u=m.pose(l.vrects.get(a.el)??w(a.el));a.plane.pos=[u.pos[0],u.pos[1]-(1-a.p)*i*P.stack.rise,0],a.plane.scale=u.scale,a.plane.u.alpha=a.p,a.plane.u.bulgeA=l.bulge,a.plane.u.bulgeH=l.bulgeH}l.railTick?.(e,t),rn(),m.dim=1-0.6*m.hole.p,m.render(e)},re=new Set,He=(e)=>re.forEach((t)=>t(e)),sn=100,Xe=(e,t,n)=>{let o={t:0,c:0},r=[],s=0,i=0,a=0,c=null,u=()=>n.axis()==="x",v=()=>{let h=n.lead?.()??null,E=[...h?[h]:[],...e.children];for(let L of E)L.style.transform="",delete L.dataset.parked;let T=w(t),M=u();a=M?T.width:T.height;let d=M?T.left:T.top;if(r=E.map((L)=>{let C=w(L),z=(M?C.left:C.top)-d;return{el:L,start:z-a,end:z+(M?C.width:C.height),base:C}}),!r.length)return;let b=getComputedStyle(e),A=parseFloat(M?b.columnGap:b.rowGap)||0;if(s=M?r[r.length-1].end+A-(r[0].start+a):e.scrollHeight+A+(h?w(e).top-w(h).top:0),i=Math.max(0,Math.max(...r.map((L)=>L.end))+(parseFloat(b.paddingBottom)||0)-a),n.finite?.())o.t=B(o.t,0,i),o.c=B(o.c,0,i);if(c!==null)_(c);else f(!0)},f=(h=!1)=>{if(s<=0)return;let E=u(),T=n.finite?.()||s<=a,M=a*(E?0.5:0.25);for(let d of r){let b=T?o.c:De(-(s-d.end),d.end,o.c),A=h||b>d.start-M&&b<d.end+M,L={left:d.base.left-(E?b:0),top:d.base.top-(E?0:b),width:d.base.width,height:d.base.height};if(d.el.style.transform=E?`translate3d(${-b}px,0,0)`:`translate3d(0,${-b}px,0)`,l.vrects.set(d.el,L),A)delete d.el.dataset.parked;else d.el.dataset.parked="1";let C=l.reg.get(d.el.dataset.id||"");if(C)C.vrect=L}},p=({dy:h,dx:E})=>{if(l.navLock||!n.finite?.()&&s<=a)return;if(n.finite?.())o.t=B(o.t+h,0,i);else if(u())o.t+=h+E,o.t=o.c+Math.tanh((o.t-o.c)/a)*a;else o.t+=h},g=(h)=>{o.c=Math.round(xe(o.c,o.t,0.1,Math.min(h,2))*100)/100,n.onVelocity(o.t-o.c),n.onProgress?.(n.finite?.()?i>0?B(o.c/i,0,1):0:s>0?De(0,s,o.c)/s:0),f()},_=(h)=>{let E=r[h+(n.lead?.()?1:0)];if(!E)return;let T=(E.start+E.end)/2-(u()?0:sn/2);if(n.finite?.())T=B(T,0,i);c=h,o.t=o.c=T,f(!0)};return{measure:v,center:_,vs:p,step:g,idx:(h)=>r.findIndex((E)=>E.el.dataset.id===h)}},Et=()=>"x",ve="x",Ye=(e)=>Et=e;window.addEventListener("wheel",(e)=>{if(e.ctrlKey)return;e.preventDefault();let t=e.deltaMode===1?16:e.deltaMode===2?me():1;He({dy:e.deltaY*t,dx:e.deltaX*t})},{passive:!1});var Ze=0,Q=0,yt=0,Me=!1;window.addEventListener("pointerdown",(e)=>{if(e.pointerType!=="touch")return;Me=!0,ve=Et(),Ze=ve==="y"?e.clientY:e.clientX,Q=0});window.addEventListener("pointermove",(e)=>{if(e.pointerType!=="touch"||!Me)return;let t=ve==="y"?e.clientY:e.clientX;Q=(Ze-t)*1.5,Ze=t,yt=e.timeStamp,He(ve==="y"?{dy:Q,dx:0}:{dy:0,dx:Q})});var Tt=(e)=>{if(e.pointerType!=="touch"||!Me)return;if(Me=!1,Q&&e.timeStamp-yt<100)He(ve==="y"?{dy:Q*12,dx:0}:{dy:0,dx:Q*12})};window.addEventListener("pointerup",Tt);window.addEventListener("pointercancel",Tt);window.addEventListener("click",(e)=>{if(!l.swallow)return;l.swallow=!1,e.preventDefault(),e.stopPropagation()},!0);var $e=(e)=>{let t=0,n=0,o=0,r=!1,s=!1,i=(p)=>e.axis()==="x"?p.clientX:p.clientY,a=(p,g)=>{if(r=!1,s)s=!1,G.classList.remove("grabbing"),e.end(p,g);window.removeEventListener("pointermove",c),window.removeEventListener("pointerup",u),window.removeEventListener("pointercancel",v)},c=(p)=>{if(!s){let h=Math.abs(p.clientX-t),E=Math.abs(p.clientY-n),[T,M]=e.axis()==="x"?[h,E]:[E,h];if(T<=10||T<=M)return;if(!e.start())return a(p,!1);s=!0,G.classList.add("grabbing"),o=i(p)}p.preventDefault(),l.swallow=!0;let g=i(p),_=e.move(p,o-g,e.axis()==="x"?p.clientX-t:p.clientY-n);if(o=g,_)s=!1,G.classList.remove("grabbing"),a(p,!1)},u=(p)=>a(p,!0),v=(p)=>a(p,!1),f=(p)=>{if(r||p.button!==0||p.pointerType!=="mouse")return;t=p.clientX,n=p.clientY,r=!0,l.swallow=!1,window.addEventListener("pointermove",c,{passive:!1}),window.addEventListener("pointerup",u),window.addEventListener("pointercancel",v)};return window.addEventListener("pointerdown",f),G.classList.add("grabbable"),()=>{a(null,!1),window.removeEventListener("pointerdown",f),G.classList.remove("grabbable")}},an=(e)=>{let t=0,n=0,o=(r)=>He(e()==="x"?{dy:0,dx:r}:{dy:r,dx:0});return $e({axis:e,start:()=>!l.navLock&&(l.scrollLock=!0),move:(r,s)=>{if(t=s*1.5,n=r.timeStamp,t)o(t)},end:(r,s)=>{if(l.scrollLock=!1,s&&t&&r&&r.timeStamp-n<100)o(t*12)}})};window.addEventListener("click",(e)=>{let t=e.target,n=t.closest("[data-toggle]");if(n)V(n.dataset.toggle);else if(!t.closest("[data-shell]"))ht(e.clientX,e.clientY)});window.addEventListener("keydown",(e)=>{if(e.key==="Escape")return V(null);let t=e.target;if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||l.navLock||t.closest?.("input, textarea"))return;let n=e.key.toLowerCase();if(n==="n"&&!y('[data-toggle="newsletter"]')?.hidden)V("newsletter");else if(n==="f"&&ae?.view!=="project")se(ae?.view==="full"?"/work/":"/work/full/");else return;e.preventDefault()});window.addEventListener("sh:profile",(e)=>V(e.detail?"profile":null,!0));window.addEventListener("sh:leave",()=>V(null,!0,!0));var ae=null,he=null,ln=()=>{let e=y("main"),t=y("[data-track]",e),n=H('[data-gl="card"]',t),o=l.hero?.id??l.lastSlug;l.lastSlug=null,l.hero=null,Ye(()=>F()?"y":"x");let r=(f,p)=>{let g=f.target.closest('[data-gl="card"]');if(g&&!g.contains(f.relatedTarget))on(g.dataset.id,p)},s=(f)=>r(f,!0),i=(f)=>r(f,!1);t.addEventListener("pointerover",s),t.addEventListener("pointerout",i);let a=Xe(t,e,{axis:()=>F()?"y":"x",onVelocity:(f)=>F()?_e(f):jt(f)});re.add(a.vs),l.step=a.step;let c=n.length>1?an(()=>F()?"y":"x"):()=>{};(async()=>{if(m){l.cards=n.map((f)=>Y(f.dataset.id,f));for(let f of l.cards)f.ox=f.oz=0}if(a.measure(),a.center(Math.max(0,a.idx(o||""))),!m)return;tn(l.cards,l.cards.find((f)=>f.id===o)??null,F()?0:void 0),_t(!0,l.bootChoreo?Z.ground:void 0),await Jt(n),we()})(),window.addEventListener("resize",a.measure);let u=()=>{let f=F()?me()/2:K()/2,p=null,g=1/0;for(let _ of n){let h=l.vrects.get(_)??w(_),E=F()?h.top+h.height/2:h.left+h.width/2;if(Math.abs(E-f)<g)g=Math.abs(E-f),p=_}return p},v=(f)=>{if(f.metaKey||f.ctrlKey||f.altKey||f.repeat||l.navLock)return;let p=f.key==="ArrowRight"||f.key==="ArrowDown",g=f.key==="ArrowLeft"||f.key==="ArrowUp",_=u();if(!_)return;if(p||g){let h=n.indexOf(_),E=n[(h+(p?1:-1)+n.length)%n.length],T=l.vrects.get(_)??w(_),M=l.vrects.get(E)??w(E),d=F()?M.top+M.height/2-(T.top+T.height/2):M.left+M.width/2-(T.left+T.width/2);a.vs(F()?{dy:d,dx:0}:{dy:0,dx:d})}else if(f.key==="Enter"&&!f.target.closest?.("a, button, input")){let h=_.dataset.id;qe(h),se(`/work/projects/${h}/`)}else return;f.preventDefault()};return window.addEventListener("keydown",v),{unmount:()=>{c(),window.removeEventListener("keydown",v),re.delete(a.vs),l.step=null,window.removeEventListener("resize",a.measure),t.removeEventListener("pointerover",s),t.removeEventListener("pointerout",i),nn()}}},Lt=(e)=>{let t=e.match(/^\/work\/projects\/([^/]+)\/?$/);if(t)return{view:"project",slug:t[1]};if(/^\/work\/full\/?$/.test(e))return{view:"full"};if(/^\/work\/newsletter\/?$/.test(e))return{view:"newsletter"};return{view:"featured"}},vt=new Map,Te=(e)=>{let t=vt.get(e);if(!t)vt.set(e,t=fetch(e).then(async(n)=>new DOMParser().parseFromString(await n.text(),"text/html")));return t},cn=(e)=>{let t=y("[data-hud]");t.toggleAttribute("inert",e==="project");for(let n of H("[data-view-link]",t)){let o=n.dataset.viewLink===(e==="full"?"full":"featured");n.classList.toggle("opacity-50",!o),n.classList.toggle("opacity-100",o),n.toggleAttribute("aria-current",o)}R(l.hudA,{v:e==="project"?0:1},0.3,U)},Qe=(e,t)=>{if(t){let n=t.querySelector("main");if(!n)return;y("main").replaceWith(I.importNode(n,!0)),I.title=t.title}if(e.view==="project")he=ft(e.slug);else if(e.view==="full")he=pt();else he=ln();if(e.view==="newsletter")V("newsletter",!0);else if(e.view==="project")V(null);cn(e.view),ae=e,l.pendingSlug=null},gt=0,se=async(e,t=!0)=>{let n=Lt(e);if(ae&&ae.view===n.view&&ae.slug===n.slug)return;let o=++gt;if(l.pendingSlug=n.slug??null,t)history.pushState(null,"",e);let r=await Te(e);if(o!==gt)return;he?.unmount(),he=null,Qe(n,r)};window.addEventListener("popstate",()=>se(location.pathname,!1));window.addEventListener("pointerover",(e)=>{let t=e.target.closest("a[href^='/work']");if(!t||t.target)return;Te(new URL(t.href,location.href).pathname)});window.addEventListener("click",(e)=>{let t=e.target.closest("a[href]");if(!t||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||t.target==="_blank")return;let n=new URL(t.href,location.href);if(n.origin!==location.origin||!n.pathname.startsWith("/work"))return;if(e.preventDefault(),l.navLock)return;if(t.dataset.open)qe(t.dataset.open,t.dataset.rail?t:void 0);se(n.pathname)});var Mt=async()=>{let e=Lt(location.pathname),t=y("[data-cover]"),n=y("[data-loader]");if(!m)return t.remove(),n.remove(),Ue(mt),Qe(e,null);let o=m,r=()=>o.resize(K(),me());r(),window.addEventListener("resize",r),Ue(mt),await new Promise(requestAnimationFrame);let s=H('[data-gl="bar"]',n),i=(F()?me():K())/2,a=H("[data-id][data-src]").filter((f)=>["card","sheet","related"].includes(f.dataset.gl||"")&&f.dataset.src).map((f)=>{let p=w(f);return{el:f,id:f.dataset.id,c:F()?p.top+p.height/2:p.left+p.width/2}}).filter((f,p,g)=>g.findIndex((_)=>_.id===f.id)===p).sort((f,p)=>Math.abs(f.c-i)-Math.abs(p.c-i)).slice(0,s.length).sort((f,p)=>f.c-p.c),c=a[Math.floor((a.length-1)/2)];if(c?.el.dataset.gl==="card")l.lastSlug=c.id;let u=a.map((f,p)=>{let g=Y(f.id,s[p],f.el);g.boot=p;let _=g.plane.u;return _.corner=fe(s[p],w(s[p])),_.shade=0,_.sheetP=0,_.white=1,_.alpha=0,et(g,w(s[p]),null),R(_,{alpha:1},0.4,U),je.get(f.el.dataset.src||"")?.ready});t.style.opacity="0";let v=performance.now();await Promise.race([Promise.all(u),new Promise((f)=>setTimeout(f,2500))]),await new Promise((f)=>setTimeout(f,Math.max(0,900-(performance.now()-v)))),t.remove(),l.bootChoreo=!0,Qe(e,null),setTimeout(()=>n.remove(),2000)};Mt();
