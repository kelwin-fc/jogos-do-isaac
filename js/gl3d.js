/* MOTOR 3D PEQUENO (2026-12-31), em WebGL e sem bibliotecas: nasceu com O Carro Branco e serve para outros jogos.
   Pinta numa tela à parte e o jogo copia-a para o canvas de sempre, por isso os botões do kit continuam iguais.

     const E = G.cria3D(figuras, letras)  as duas telas (canvas) com os desenhos: árvores e pessoas / caras, números e placas
     const b = E.obra(); b.caixa(...); b.bola(...); b.tubo(...); b.torno(...); const m = E.malha(b)
     E.pinta(w, h, camara, ambiente, solidos, vidros, pontos, sombras, t, grande, efeitos)   devolve a tela pintada
     const v = E.muitos([x, y, z, rotação, largura, altura, tom, casa do atlas, ...])   a mesma malha muitas vezes de uma vez só

   Medidas em metros, y para cima; a frente dos modelos é -z e a direita é +x. Tudo se pinta em relação à câmara,
   para a estrada poder ter dezenas de quilómetros sem tremer.
   Materiais (último número de cada vértice): 0 simples, 1 asfalto, 2 terreno, 3 figura recortada (atlas), 4 água,
   5 pintura de carro, 6 vidro, 7 luz própria, 8 prédio com janelas, 9 desenho do atlas das letras, 10 mancha de sombra,
   11 simples com sombra leve (nariz), 12 folha de erva (abana com o vento e deixa passar a luz).

   Pedido do pai (2026-12-31): instâncias, materiais PBR, reflexos planos, brilho e luz com volume. Como se faz uma imagem:
     1. duas sombras (perto, fina; longe, larga), com a borda mais macia quanto mais longe está o que a faz;
     2. o reflexo: o mundo outra vez, visto ao espelho por baixo de um plano (o mar, o rio ou a estrada molhada);
     3. o mundo em luz a sério (HDR, com 4 amostras), com materiais GGX: rugosidade, metal, verniz;
     4. a meio tamanho: cantos escuros (AO) e raios de sol, a andar pela sombra passo a passo, e os faróis no ar;
     5. o brilho das coisas muito fortes, e no fim junta-se tudo e passa-se para as cores do ecrã.
   Sem WebGL 2, ou num aparelho lento (efeitos.nivel 0), pinta-se só o mundo, directo para a tela. */
(function () {
  window.G = window.G || {};
  const TAU = Math.PI * 2, PASSO = 13;

  /* ---------------- contas ---------------- */
  const V = {
    vezes: function (a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; },
    uni: function (a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    cruz: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    ponto: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    lente: function (fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
    // só a rotação: a câmara está sempre no zero
    olha: function (d, cima) { const z = V.uni([-d[0], -d[1], -d[2]]), x = V.uni(V.cruz(cima || [0, 1, 0], z)), y = V.cruz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, 0, 1]); },
    // direita, cima, trás e posição
    base: function (x, y, z, p) { return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]); },
    anda: function (x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); },
    rodaX: function (a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); },
    rodaY: function (a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); },
    rodaZ: function (a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  };
  // as cores escrevem-se como no ecrã (#rrggbb) e as contas de luz fazem-se em luz a sério
  const cores = {};
  function cor(h) { if (typeof h !== 'string') return h; if (cores[h]) return cores[h]; const n = parseInt(h.slice(1), 16), f = function (v) { return Math.pow(v / 255, 2.2); }; return (cores[h] = [f(n >> 16), f((n >> 8) & 255), f(n & 255)]); }

  /* ---------------- construir formas ---------------- */
  function Obra() { this.d = []; this.i = []; this.n = 0; }
  const O = Obra.prototype;
  O.v = function (x, y, z, nx, ny, nz, c, a, u, w, m) { this.d.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], a, u, w, m); return this.n++; };
  O.t = function (a, b, c) { this.i.push(a, b, c); };
  O.q = function (a, b, c, d) { this.i.push(a, b, c, a, c, d); };
  // quatro cantos à volta (contra os ponteiros do relógio, vistos de frente)
  O.placa = function (p, c, a, m, uv) {
    c = cor(c); const n = V.uni(V.cruz([p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], [p[3][0] - p[0][0], p[3][1] - p[0][1], p[3][2] - p[0][2]])); uv = uv || [0, 0, 1, 1];
    const U = [[uv[0], uv[3]], [uv[2], uv[3]], [uv[2], uv[1]], [uv[0], uv[1]]], k = p.map((q, i) => this.v(q[0], q[1], q[2], n[0], n[1], n[2], c, a, U[i][0], U[i][1], m)); this.q(k[0], k[1], k[2], k[3]);
  };
  // caixa com o meio em (x, y, z); f(ponto) torce ou roda
  O.caixa = function (x, y, z, w, h, l, c, a, m, f) {
    f = f || function (q) { return q; }; const P = function (i, j, k) { return f([x + i * w / 2, y + j * h / 2, z + k * l / 2]); };
    [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]
      .forEach((q, i) => { const lado = i < 2 ? w : i < 4 ? l : w; this.placa(q.map(function (e) { return P(e[0], e[1], e[2]); }), c, a, m || 0, m === 8 ? [0, 0, i > 3 ? 0 : lado, i > 3 ? 0 : h] : null); });
  };
  O.bola = function (x, y, z, rx, ry, rz, c, a, m, uv, nu, nv) {
    c = cor(c); nu = nu || 14; nv = nv || 10; const b0 = this.n;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const f = j / nv * Math.PI, t = i / nu * TAU, X = Math.sin(f) * Math.cos(t), Y = Math.cos(f), Z = Math.sin(f) * Math.sin(t), n = V.uni([X / rx, Y / ry, Z / rz]), q = uv ? uv(X, Y, Z) : [0, 0]; this.v(x + X * rx, y + Y * ry, z + Z * rz, n[0], n[1], n[2], c, a, q[0], q[1], m || 0); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = b0 + j * (nu + 1) + i; this.q(k, k + 1, k + nu + 2, k + nu + 1); }
  };
  O.tubo = function (pts, r, c, a, m, lados) {
    c = cor(c); lados = lados || 8; const b0 = this.n, L = pts.length;
    pts.forEach((p, i) => { const q = pts[Math.min(L - 1, i + 1)], o = pts[Math.max(0, i - 1)], d = V.uni([q[0] - o[0], q[1] - o[1], q[2] - o[2]]), s = V.uni(V.cruz(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), u = V.cruz(s, d), R = Array.isArray(r) ? r[i] : r; for (let j = 0; j <= lados; j++) { const t = j / lados * TAU, n = [s[0] * Math.cos(t) + u[0] * Math.sin(t), s[1] * Math.cos(t) + u[1] * Math.sin(t), s[2] * Math.cos(t) + u[2] * Math.sin(t)]; this.v(p[0] + n[0] * R, p[1] + n[1] * R, p[2] + n[2] * R, n[0], n[1], n[2], c, a, 0, 0, m || 0); } });
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < lados; j++) { const k = b0 + i * (lados + 1) + j; this.q(k, k + 1, k + lados + 2, k + lados + 1); }
  };
  // torno: roda um perfil [x, raio, cor, brilho] à volta do eixo x (rodas)
  O.torno = function (perfil, n, m) {
    for (let s = 0; s < perfil.length - 1; s++) { const p = perfil[s], q = perfil[s + 1], c = cor(p[2]), dx = q[0] - p[0], dr = q[1] - p[1], l = Math.hypot(dx, dr) || 1, nx = -dr / l, nr = dx / l, b0 = this.n; for (let i = 0; i <= n; i++) { const t = i / n * TAU, C = Math.cos(t), S = Math.sin(t); this.v(p[0], p[1] * C, p[1] * S, nx, nr * C, nr * S, c, p[3], 0, 0, m || 0); this.v(q[0], q[1] * C, q[1] * S, nx, nr * C, nr * S, c, p[3], 0, 0, m || 0); } for (let i = 0; i < n; i++) { const k = b0 + i * 2; this.q(k, k + 1, k + 3, k + 2); } }
  };
  // grelha de pontos já calculados (linhas x colunas), com as normais feitas a partir dos vizinhos
  O.grelha = function (P, m, brilho, buraco) {
    const L = P.length, C = P[0].length, b0 = this.n;
    for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) { const p = P[i][j], a = P[Math.max(0, i - 1)][j], b = P[Math.min(L - 1, i + 1)][j], e = P[i][Math.max(0, j - 1)], d = P[i][Math.min(C - 1, j + 1)], n = V.uni(V.cruz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - e[0], d[1] - e[1], d[2] - e[2]])); this.v(p[0], p[1], p[2], n[0], n[1], n[2], p[3], p[4] == null ? brilho : p[4], p[5] || 0, p[6] || 0, m); }
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < C - 1; j++) { if (buraco && buraco(P[i][j], P[i + 1][j + 1])) continue; const k = b0 + i * C + j; this.q(k, k + C, k + C + 1, k + 1); }
  };

  /* ---------------- os programas da placa gráfica ---------------- */
  const CEU = 'uniform vec3 uSol,uSolC,uZen,uHor,uChao;uniform float uT,uNoite;\n' +
    'vec3 ceu(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(h,.55));float s=max(dot(d,uSol),0.);c+=uSolC*(pow(s,6.)*.05+pow(s,48.)*.16);return mix(c,uChao,smoothstep(0.,-.12,d.y));}\n' +
    'vec3 filme(vec3 c){c=max(c,0.)*.62;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}\n';
  const VS = `attribute vec3 aP,aN;attribute vec4 aC;attribute vec3 aU;attribute vec4 aI,aJ;uniform mat4 uM,uVP,uSM;uniform float uT;varying vec3 vP,vN;varying vec4 vC,vS;varying vec3 vU;
void main(){vec3 q=aP*aJ.xyx;float c=cos(aI.w),s=sin(aI.w);q=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s);vec3 n=vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s);
if(aU.z>11.5||(aU.z>2.5&&aU.z<3.5&&aJ.w<9.5)){float f=aP.y*aP.y*aJ.y*(aU.z>11.5?.5:.012);q.xz+=f*vec2(sin(uT*1.9+aI.x*.35+aI.z*.2)+.35*sin(uT*4.3+aI.x*1.7),.6*cos(uT*1.6+aI.z*.4));}
if(aU.z>2.5&&aU.z<3.5&&aJ.w>9.5)q.y+=.17*abs(sin(uT*5.+aI.x*3.+aI.z*2.));
q+=aI.xyz;vec4 p=uM*vec4(q,1.);if(aU.z>11.5){p.y-=aP.y*aJ.y*smoothstep(48.,92.,length(p.xz));}
vP=p.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*n;vC=vec4(aC.rgb*aJ.z,aC.a);vU=vec3(aU.xy+vec2(mod(aJ.w,4.),floor(aJ.w/4.))*.25,aU.z);vS=uSM*p;gl_Position=uVP*p;}`;
  const FS = `precision highp float;varying vec3 vP,vN;varying vec4 vC,vS;varying vec3 vU;` + CEU + `
uniform sampler2D uRuido,uFig,uLet,uSomb,uRefl;uniform vec3 uTinta,uFarP,uFarD,uOlho;uniform vec2 uCel,uTela;uniform mat4 uSM2;uniform float uNevoa,uTemS,uAlfa,uHdr,uQualR,uMolha;
const float PI=3.14159;
float le(vec2 p){return dot(texture2D(uSomb,p),vec4(1.,1./255.,1./65025.,1./16581375.));}
float pcf(vec2 p,float z,float x0,float r,float b){float g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.;for(int i=0;i<8;i++){float f=float(i),a=g+f*2.4;vec2 o=vec2(cos(a),sin(a))*sqrt((f+.5)/8.)*r/1024.;s+=step(z-b,le(vec2((clamp(p.x+o.x,.002,.998)+x0)*.5,p.y+o.y)));}return s*.125;}
float sombra(float nl){if(uTemS<.5)return 1.;vec3 p=vS.xyz*.5+.5;vec2 e=abs(p.xy-.5)*2.;float k=max(e.x,e.y),s1=1.,s2=1.,b=.0011+.0022*(1.-nl);
if(k<.98&&p.z<1.){float bl=0.,n=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*(3.5/1024.);float d=le(vec2((clamp(p.x+o.x,.002,.998))*.5,p.y+o.y));if(d<p.z-b){bl+=d;n+=1.;}}if(n>0.)s1=pcf(p.xy,p.z,0.,clamp((p.z-bl/n)*90.,1.1,7.),b);}
if(k>.8){vec3 q=(uSM2*vec4(vP,1.)).xyz*.5+.5;vec2 f=abs(q.xy-.5)*2.;float w=max(f.x,f.y);if(w<.99&&q.z<1.)s2=mix(pcf(q.xy,q.z,1.,1.4,.0022+.004*(1.-nl)),1.,smoothstep(.8,.98,w));}
return mix(s1,s2,smoothstep(.8,.96,k));}
vec3 espec(vec3 N,vec3 V,vec3 L,vec3 F0,float ru){vec3 H=normalize(L+V);float nl=max(dot(N,L),0.),nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),a2=max(ru*ru*ru*ru,.00004),d=nh*nh*(a2-1.)+1.,k=(ru+1.)*(ru+1.)*.125;return (F0+(1.-F0)*pow(1.-vh,5.))*min(a2/(d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)),60.)*nl;}
vec3 mistE(vec3 F0,float ru,float nv){vec4 r=ru*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;return F0*(-1.04*a+r.z)+1.04*a+r.w;}
vec3 volta(vec3 R,float ru,vec3 amb){vec3 e=ceu(R);float mata=smoothstep(.16+ru*.3,.02,abs(R.y-.02))*.55;e=mix(e,uChao*.5+uHor*.12,mata);return mix(e,amb,ru*ru);}
vec3 espelho(vec2 d,float lod){return min(texture2D(uRefl,gl_FragCoord.xy/uTela+d,lod).rgb,vec3(14.));}
void fim(vec3 c,float al){gl_FragColor=vec4(uHdr>.5?min(max(c,0.),vec3(60.)):filme(c),al);}
void main(){float m=floor(vU.z+.5);vec3 I=vP-uOlho;float dist=length(I);I/=dist;vec3 V=-I,N=normalize(vN),a=vC.rgb;float br=vC.a,al=1.,luz=0.,transl=0.,ru=mix(.92,.13,br),me=smoothstep(.55,.92,br),po=0.,mo=0.;
if(m==10.){vec2 q=vU.xy*2.-1.;gl_FragColor=vec4(0.,0.,0.,uAlfa*smoothstep(1.,.25,length(q)));return;}
if(m==3.){vec4 t=texture2D(uFig,vU.xy);if(t.a<.32)discard;al=clamp((t.a-.32)*3.,0.,1.);a=pow(t.rgb/t.a,vec3(2.2))*vC.rgb;transl=.45;}
else if(m==12.){a*=uTinta;transl=.55;ru=.6;me=0.;N=normalize(N+vec3(0.,1.2,0.));}
else if(dot(N,I)>0.&&m!=4.)N=-N;
if(m==9.){vec4 t=texture2D(uLet,vU.xy+uCel*step(.5,1.-vC.r));if(t.a<.4)discard;a=pow(t.rgb/t.a,vec3(2.2));me=0.;}
if(m==5.){a*=mix(vec3(1.),uTinta,step(.3,vC.r));ru=.4;me=0.;}
if(m==1.){vec4 f=texture2D(uRuido,vU.xy*.5),g=texture2D(uRuido,vU.xy*.0625);float x=vU.x,ax=abs(x),w=.02+dist*.0012,wy=.05+dist*.02;a=vec3(.055,.056,.06)*(.45+.75*f.a+.55*g.r);float trilho=exp(-pow((abs(ax-3.4)-.85)*2.6,2.));a*=1.-.28*trilho;vec3 N0=N;N=normalize(N+vec3(f.g-.5,0.,f.b-.5)*.5*exp(-dist*.03));
 float l=smoothstep(.09+w,.09-w*.3,abs(ax-6.15));float tr=mod(vU.y,10.);l+=smoothstep(.07+w,.07-w*.3,ax)*smoothstep(0.,wy,tr)*smoothstep(4.5+wy,4.5,tr);l*=.55+.6*f.r;a=mix(a,vec3(.72),clamp(l,0.,1.)*.9);
 if(vC.r>.5&&ax>6.45){float z=step(.5,fract(vU.y*.25));a=mix(vec3(.75),vec3(.62,.02,.02),z)*(.7+.4*f.r);}ru=.8+.15*f.r-.16*trilho;me=0.;
 if(uMolha>.01){float h=texture2D(uRuido,vU.xy*vec2(.04,.021)).r+f.r*.05+trilho*.05;mo=uMolha;po=smoothstep(.8-uMolha*.32,.9-uMolha*.3,h);a*=1.-.5*max(mo*.7,po);N=normalize(mix(N,N0,max(po,mo*.55)));ru=mix(mix(ru,.34,mo*.8),.05,po);}}
if(m==2.){vec4 f=texture2D(uRuido,vU.xy*.5),g=texture2D(uRuido,vU.xy*.0625),h=texture2D(uRuido,vU.xy*.015625);a*=(.35+.55*f.r+.35*f.a)*(.55+.9*g.r);a=mix(a,a*vec3(1.25,1.1,.7),h.r*.6);N=normalize(N+vec3(f.g-.5,0.,f.b-.5)*1.1*exp(-dist*.02)+vec3(g.g-.5,0.,g.b-.5)*.9);ru=.95-.25*g.r;me=0.;}
if(m==8.){vec2 q=vU.xy/vec2(2.6,3.2),e=fract(q),c=floor(q);float j=step(.18,e.x)*step(e.x,.82)*step(.25,e.y)*step(e.y,.8)*step(.01,vU.x+vU.y);float h=fract(sin(dot(c+vC.rg*37.,vec2(12.98,78.2)))*43758.5);a*=.8+.3*texture2D(uRuido,vU.xy*.125).r;a=mix(a,vec3(.03,.045,.06),j);ru=mix(.85,.07,j);me=0.;luz=j*step(.52,h)*uNoite*(.6+h);}
vec3 L=uSol;float nl=max(dot(N,L),0.);if(transl>0.)nl=nl*.75+.25;float s=m==4.?1.:sombra(nl);if(m==9.||m==11.)s=mix(s,1.,.8);
float nev=1.-exp(-dist*dist*uNevoa*uNevoa)*exp(-dist*uNevoa*.35*exp(-max(vP.y,0.)*.02));vec3 longe=ceu(normalize(vec3(I.x,max(I.y,.015),I.z)));
if(m==4.){vec2 p=vU.xy;vec3 r=texture2D(uRuido,p*.0625+uT*vec2(.012,.02)).rgb+texture2D(uRuido,p*.03125-uT*vec2(.009,.004)).rgb-1.;N=normalize(vec3(r.y,2.4+dist*.01,r.z));vec3 R=reflect(I,N);R.y=abs(R.y);float F=.03+.97*pow(1.-max(dot(V,N),0.),5.);vec3 e=ceu(R);if(uQualR>.5&&uQualR<1.5)e=mix(e,espelho(N.xz*vec2(.09,.16),1.2),.92);vec3 c=mix(a*(.35*uSolC+uZen*.6),e,clamp(F*1.25,0.,.94));c+=uSolC*espec(N,V,L,vec3(.03),.09)*PI*.5;c+=smoothstep(.62,.8,texture2D(uRuido,p*.125+uT*.01).r)*.05*uSolC;fim(mix(c,longe,nev),1.);return;}
vec3 F0=max(mix(vec3(.04),a,me),vec3(.03)),amb=mix(uChao*.55+uHor*.12,uZen*.62+uHor*.34,N.y*.5+.5);float nv=max(dot(V,N),.02);vec3 R=reflect(I,N);
vec3 c=a*(1.-me)*(uSolC*nl*s*1.02+amb);c+=uSolC*s*espec(N,V,L,F0,ru)*PI*.55;
if(m!=12.&&m!=3.)c+=mistE(F0,ru,nv)*volta(R,ru,amb)*mix(.6,1.,s);
if(transl>0.)c+=a*uSolC*pow(max(dot(I,L),0.),3.)*transl*(.3+.7*s);
vec3 fr=vP-uFarP;float fa=dot(fr,uFarD);if(uNoite>.02&&fa>0.){float la=length(fr-uFarD*fa);vec3 lf=vec3(1.,.93,.78)*uNoite*3.6*exp(-la*la/(3.+fa*fa*.05))*smoothstep(0.,5.,fa)*exp(-fa*.026);c+=a*lf*(1.+me);}
if(m==5.){float Fc=.04+.96*pow(1.-nv,5.);c=c*(1.-Fc)+volta(R,0.,amb)*Fc*mix(.6,1.,s)+uSolC*s*(espec(N,V,L,vec3(.04),.075)*PI*.8+espec(N,V,L,vec3(.04),.3)*PI*.5);}
if(m==6.){float Fc=.05+.95*pow(1.-nv,5.);c=volta(R,0.,amb)*(Fc+.12)+uSolC*s*espec(N,V,L,vec3(.05),.06)*PI;al=uAlfa*clamp(.14+Fc,0.,1.);}
if(uNoite>.02){c+=a*vec3(1.,.8,.52)*uNoite*(m==5.||m==9.||m==0.?.26:.05);if(m==1.){float z=mod(vU.y+20.,40.)-20.,w=mod(vU.y,40.)-20.;c+=a*vec3(1.,.78,.46)*uNoite*3.4*(exp(-(z*z*.02+pow(vU.x-5.,2.)*.05))+exp(-(w*w*.02+pow(vU.x+5.,2.)*.05)));}}
if(m==1.&&mo>.01){float F=.02+.98*pow(1.-nv,5.),k=clamp(F*1.5+.06*po,0.,.92)*max(po,mo*.55);vec3 e=uQualR>1.5?espelho(vec2(N.x-vN.x,N.z-vN.z)*.05,mix(3.4,.4,po)):ceu(R);c=mix(c,e,k);}
if(m==7.)c=a*(1.4+br*3.)*(uHdr>.5?2.2:1.)+c*.2;c+=luz*vec3(1.,.72,.36)*(uHdr>.5?1.7:1.1);
fim(mix(c,longe,nev),al);}`;
  const VC = 'attribute vec2 aQ;uniform mat4 uIV;uniform vec2 uLe;varying vec3 vD;void main(){vD=(uIV*vec4(aQ*uLe,-1.,0.)).xyz;gl_Position=vec4(aQ,.9999,1.);}';
  const FC = 'precision highp float;varying vec3 vD;' + CEU + 'uniform sampler2D uRuido;uniform vec4 uCeu;uniform vec3 uMonte;uniform float uHdr;\n' +   // uCeu: nuvens, montes, neve nos montes, tamanho do sol
    'void main(){vec3 d=normalize(vD);vec3 c=ceu(d);float s=dot(d,uSol);\n' +
    'if(d.y>0.){vec2 p=d.xz/(d.y+.12);float e=0.;if(uNoite>.05){vec2 q=d.xz/(d.y+.5)*46.,i=floor(q),f=fract(q)-.5;float r=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);e=step(.93,r)*smoothstep(.13,.02,length(f+vec2(r-.95,.95-r)*4.))*(.6+.4*sin(uT*2.+r*400.))*uNoite*smoothstep(.02,.2,d.y);}\n' +
    'float n=texture2D(uRuido,p*.16+uT*.0011).r*.6+texture2D(uRuido,p*.43+uT*.002).r*.28+texture2D(uRuido,p*1.1).r*.14;float nu=smoothstep(1.-uCeu.x,1.24-uCeu.x,n+.22)*smoothstep(0.,.14,d.y);\n' +
    'c+=vec3(1.,.82,.22)*e*(1.-nu);c+=uSolC*(smoothstep(uCeu.w,uCeu.w+.0002,s)*(1.-nu*.9)*(uHdr>.5?22.:4.)+pow(max(s,0.),500.)*.9);float som=texture2D(uRuido,p*.16+uT*.0011+uSol.xz*.03).r;vec3 nc=mix(uHor*.75+uZen*.25,uSolC*.55+uHor*.35,clamp(.55+(n-som)*2.2,0.,1.));c=mix(c,nc,nu*.88);}\n' +
    'float az=atan(d.x,-d.z)/6.28318;float h1=texture2D(uRuido,vec2(az*3.,.31)).r*.16*uCeu.y-.02,h2=texture2D(uRuido,vec2(az*5.,.77)).r*.1*uCeu.y-.015;\n' +
    'if(uCeu.y>.01){float k=smoothstep(h1+.002,h1-.002,d.y);float g=texture2D(uRuido,vec2(az*40.,d.y*9.)).r;vec3 mc=mix(uMonte*(.6+.7*g),vec3(.8,.86,.95),uCeu.z*smoothstep(.02,.07,d.y+g*.04-.02));c=mix(c,mix(mc*(uSolC*.35+uZen*.5),uHor,.62),k);k=smoothstep(h2+.002,h2-.002,d.y);c=mix(c,mix(uMonte*(.5+.6*g)*(uSolC*.35+uZen*.4),uHor,.4),k);}\n' +
    'gl_FragColor=vec4(uHdr>.5?c:filme(c),1.);}';
  const VZ = `attribute vec3 aP,aU;attribute vec4 aI,aJ;uniform mat4 uM,uVP;varying vec3 vU;varying float vZ;void main(){vec3 q=aP*aJ.xyx;float c=cos(aI.w),s=sin(aI.w);q=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s)+aI.xyz;gl_Position=uVP*uM*vec4(q,1.);vZ=gl_Position.z*.5+.5;vU=vec3(aU.xy+vec2(mod(aJ.w,4.),floor(aJ.w/4.))*.25,aU.z);}`;
  const FZ = 'precision highp float;varying vec3 vU;varying float vZ;uniform sampler2D uFig;void main(){if(abs(vU.z-3.)<.5&&texture2D(uFig,vU.xy).a<.4)discard;vec4 r=fract(vec4(1.,255.,65025.,16581375.)*min(vZ,.99999));gl_FragColor=r-r.yzww*vec4(1./255.,1./255.,1./255.,0.);}';
  const VPT = 'attribute vec4 aP;attribute vec4 aC;uniform mat4 uVP;uniform float uTam;varying vec4 vC;void main(){gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=clamp(aP.w*uTam/gl_Position.w,1.,420.);vC=aC;}';
  const FPT = 'precision mediump float;varying vec4 vC;uniform float uHdr;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vC.a*smoothstep(1.,.15,r);if(a<.004)discard;vec3 c=uHdr>.5?pow(vC.rgb,vec3(2.2))*(vC.a>.75?5.:1.6):vC.rgb;gl_FragColor=vec4(c*a,a);}';

  /* ---------------- depois do mundo pintado (só com WebGL 2) ---------------- */
  const VQ = `#version 300 es
in vec2 aQ;out vec2 vQ;void main(){vQ=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`, CAB = `#version 300 es
precision highp float;in vec2 vQ;out vec4 o;`;
  // a meio tamanho: r cantos escuros, g raios de sol, b faróis no ar, a distância
  const FA = CAB + `uniform highp sampler2D uZ;uniform sampler2D uSomb;uniform mat4 uIV,uSM2;uniform vec2 uLe,uNF,uTm;uniform vec3 uSol,uFarP,uFarD;uniform float uNoite,uTemS,uPassos;
float fundo(vec2 p){float z=texture(uZ,p).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
vec3 sitio(vec2 p){float z=fundo(p);return vec3((p*2.-1.)*uLe,-1.)*z;}
float le(vec2 p){return dot(texture(uSomb,p),vec4(1.,1./255.,1./65025.,1./16581375.));}
void main(){vec3 P=sitio(vQ);float z=-P.z,g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),ao=0.;vec2 d=1./uTm;
if(z<160.){vec3 r=sitio(vQ+vec2(d.x,0.))-P,l=P-sitio(vQ-vec2(d.x,0.)),u=sitio(vQ+vec2(0.,d.y))-P,b=P-sitio(vQ-vec2(0.,d.y));vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));float R=.35+z*.02,rp=min(R/(z*uLe.y)*.5,.12);
for(int i=0;i<9;i++){float f=float(i),a=(g+f)*2.4,q=(f+.6)/9.;vec2 e=vec2(cos(a)*uLe.y/uLe.x,sin(a))*q*rp;vec3 v=sitio(vQ+e)-P;float D=dot(v,v);ao+=max(dot(v,N)-.012*z*.12-.015,0.)/(D+.02*R)*max(1.-D/(R*R*2.),0.)*R;}ao=clamp(1.-ao*.26,0.,1.);ao=mix(ao,1.,smoothstep(90.,160.,z));}else ao=1.;
vec3 I=normalize((uIV*vec4(P,0.)).xyz);float D=min(length(P),150.),sol=0.,far=0.;
for(int i=0;i<18;i++){if(float(i)>=uPassos)break;float t=(float(i)+g)/uPassos;t*=t;vec3 p=I*D*t;float w=2.*sqrt(t)/uPassos;if(uTemS>.5){vec3 q=(uSM2*vec4(p,1.)).xyz*.5+.5;float s=1.;if(q.x>.002&&q.x<.998&&q.y>0.&&q.y<1.&&q.z<1.)s=step(q.z-.003,le(vec2((q.x+1.)*.5,q.y)));sol+=s*w;}
if(uNoite>.02){vec3 f=p-uFarP;float a=dot(f,uFarD);if(a>0.){float la=length(f-uFarD*a);far+=w*exp(-la*la/(.5+a*a*.03))*exp(-a*.05)*smoothstep(0.,2.,a);}}}
o=vec4(ao,sol*D/150.,far*D/60.,min(z,900.));}`;
  // alisa sem passar por cima das arestas
  const FB = CAB + `uniform sampler2D uA;uniform vec2 uD;void main(){vec4 c=texture(uA,vQ);vec3 s=c.rgb;float n=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture(uA,vQ+uD*float(i));float w=exp(-float(i*i)*.12)*exp(-abs(q.a-c.a)*8./(1.+c.a*.35));s+=q.rgb*w;n+=w;}o=vec4(s/n,c.a);}`;
  const FD = CAB + `uniform sampler2D uA;uniform vec2 uD;uniform float uL;void main(){vec3 c=texture(uA,vQ).rgb*4.;c+=texture(uA,vQ+uD).rgb+texture(uA,vQ-uD).rgb+texture(uA,vQ+vec2(uD.x,-uD.y)).rgb+texture(uA,vQ+vec2(-uD.x,uD.y)).rgb;c*=.125;if(uL>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uL*.75,uL*1.5,l);c=min(c,vec3(24.));}o=vec4(c,1.);}`;
  const FU = CAB + `uniform sampler2D uA;uniform vec2 uD;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){float s=i<2?-1.:1.,t=(i&1)==0?-1.:1.;c+=texture(uA,vQ+uD*vec2(s,t)*.5).rgb*2.;c+=texture(uA,vQ+uD*(i<2?vec2(t,0.):vec2(0.,t))).rgb;}o=vec4(c/12.,1.);}`;
  const FJ = CAB + `uniform sampler2D uA,uB,uV;uniform vec3 uSolC,uSol;uniform mat4 uIV;uniform vec2 uLe;uniform float uTemV,uBr,uVol,uT;
vec3 filme(vec3 c){c=max(c,0.)*.62;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){vec3 c=texture(uA,vQ).rgb;if(uTemV>.5){vec4 v=texture(uV,vQ);vec3 I=normalize((uIV*vec4((vQ*2.-1.)*uLe,-1.,0.)).xyz);float k=max(dot(I,uSol),0.);c*=mix(1.,v.r,.85);c+=uSolC*v.g*uVol*(.3+1.1*pow(k,5.)+1.6*pow(k,22.))+vec3(1.,.92,.75)*v.b*.55;}
c+=texture(uB,vQ).rgb*uBr;vec2 q=vQ-.5;c=filme(c*(1.-dot(q,q)*.42));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.98,78.2)))*43758.5)-.5)*.012;o=vec4(c,1.);}`;

  function ruido() {      // R: manchas; G e B: para onde está virado o relevo; A: grão fino. Repete-se sem se notar a costura
    const N = 256, d = new Uint8Array(N * N * 4), h = new Float32Array(N * N); let s = 7; const r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    let amp = 0.5; for (let o = 4; o <= 128; o *= 2) { const g = new Float32Array(o * o); for (let i = 0; i < g.length; i++) g[i] = r(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / N * o, fy = y / N * o, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, w = fy - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); const A = function (i, j) { return g[((iy + j) % o) * o + (ix + i) % o]; }; h[y * N + x] += amp * ((A(0, 0) * (1 - u) + A(1, 0) * u) * (1 - w) + (A(0, 1) * (1 - u) + A(1, 1) * u) * w); } amp *= 0.62; }
    let mi = 9, ma = -9; for (const v of h) { mi = Math.min(mi, v); ma = Math.max(ma, v); } const q = function (v) { return Math.max(0, Math.min(255, Math.round(v * 255))); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, H = function (a, b) { return (h[((y + b + N) % N) * N + (x + a + N) % N] - mi) / (ma - mi); }; d[i * 4] = q(H(0, 0)); d[i * 4 + 1] = q(0.5 + (H(-1, 0) - H(1, 0)) * 3); d[i * 4 + 2] = q(0.5 + (H(0, -1) - H(0, 1)) * 3); d[i * 4 + 3] = q(r()); }
    return d;
  }

  G.cria3D = function (figuras, letras) {
    const tela = document.createElement('canvas'); tela.width = tela.height = 16;
    const op = { alpha: false, antialias: true, powerPreference: 'high-performance' }; let gl = tela.getContext('webgl2', op); const g2 = !!gl; if (!gl) gl = tela.getContext('webgl', op); if (!gl) return null;
    const hdr = g2 && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), an = g2 ? null : gl.getExtension('ANGLE_instanced_arrays'); if (!g2 && !an) return null;
    const salta = function (i, n) { if (g2) gl.vertexAttribDivisor(i, n); else an.vertexAttribDivisorANGLE(i, n); };
    const E = { tela: tela, gl: gl, V: V, cor: cor, efeitos: hdr };
    function programa(v, f, at) {
      const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { const s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('3D: ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      at.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('3D: ' + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); } return { p: p, u: u };
    }
    const PM = programa(VS, FS, ['aP', 'aN', 'aC', 'aU', 'aI', 'aJ']), PC = programa(VC, FC, ['aQ']), PZ = programa(VZ, FZ, ['aP', 'aN', 'aC', 'aU', 'aI', 'aJ']), PP = programa(VPT, FPT, ['aP', 'aC']);
    function imagem(un, src, rep) {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !rep);
      if (rep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    imagem(0, ruido(), true); imagem(1, figuras); imagem(2, letras);
    // a imagem das sombras
    const SN = 1024, ts = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, ts); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SN * 2, SN, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    const fb = gl.createFramebuffer(), rb = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ts, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SN * 2, SN); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const bp = gl.createBuffer();

    E.obra = function () { return new Obra(); };
    E.malha = function (b) { const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.d), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b.i), gl.STATIC_DRAW); return { v: v, i: i, n: b.i.length }; };
    E.deita = function (m) { gl.deleteBuffer(m.v); gl.deleteBuffer(m.i); };
    E.perdido = function () { return gl.isContextLost(); };
    function liga(n) { for (let i = 0; i < 4; i++) if (i < n) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i); }
    // cada um: x, y, z, rotação, largura, altura, tom, casa do atlas
    E.muitos = function (l) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.STATIC_DRAW); return { b: b, n: l.length / 8 }; };
    E.deitaMuitos = function (v) { gl.deleteBuffer(v.b); };
    let actual = null, muitos = false;
    function so1() { if (muitos) { gl.disableVertexAttribArray(4); gl.disableVertexAttribArray(5); salta(4, 0); salta(5, 0); muitos = false; } gl.vertexAttrib4f(4, 0, 0, 0, 0); gl.vertexAttrib4f(5, 1, 1, 1, 0); }

    /* as imagens de passagem: o mundo com 4 amostras, a mesma resolvida com a distância, o reflexo, a meia e o brilho */
    let Q = null;
    function guardaImg(w, h, inf, tipo, fil, mip) { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? 5 : 1, inf, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : fil); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fil); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (tipo) gl.framebufferTexture2D(gl.FRAMEBUFFER, tipo, gl.TEXTURE_2D, t, 0); return { t: t, f: f, w: w, h: h }; }
    function tampao(f, onde, inf, w, h, n) { const r = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (n) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, inf, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, inf, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, onde, gl.RENDERBUFFER, r); return r; }
    function arma(w, h) {
      if (Q && Q.w === w && Q.h === h) return Q.bom; if (Q) { Q.ims.forEach(function (q) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); Q.rbs.forEach(function (r) { gl.deleteRenderbuffer(r); }); gl.deleteFramebuffer(Q.ms); }
      const C = gl.COLOR_ATTACHMENT0, F = gl.RGBA16F, n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), m = function (d) { return [Math.max(4, Math.round(w / d)), Math.max(4, Math.round(h / d))]; }; Q = { w: w, h: h, ims: [], rbs: [], ms: gl.createFramebuffer(), bom: true }; const im = function (a, inf, fil, mip) { const q = guardaImg(a[0], a[1], inf, C, fil, mip); Q.ims.push(q); return q; };
      Q.rbs.push(tampao(Q.ms, C, F, w, h, n), tampao(Q.ms, gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24, w, h, n)); Q.bom = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      Q.cor = im([w, h], F, gl.LINEAR); Q.z = guardaImg(w, h, gl.DEPTH_COMPONENT24, 0, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, Q.cor.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, Q.z.t, 0); Q.bom = Q.bom && gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; Q.ims.push(Q.z);
      Q.refl = im(m(2), F, gl.LINEAR, true); Q.rbs.push(tampao(Q.refl.f, gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24, Q.refl.w, Q.refl.h)); Q.a = im(m(2), F, gl.LINEAR); Q.b = im(m(2), F, gl.LINEAR); Q.br = [2, 4, 8, 16, 32].map(function (d) { return im(m(d), F, gl.LINEAR); }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return Q.bom;
    }
    const PQ = {}; if (hdr) { [['meia', FA], ['alisa', FB], ['desce', FD], ['sobe', FU], ['junta', FJ]].forEach(function (q) { PQ[q[0]] = programa(VQ, q[1], ['aQ']); }); }
    function folha(P, para, tx) { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, para ? para.f : null); if (para) gl.viewport(0, 0, para.w, para.h); tx.forEach(function (q, i) { gl.activeTexture(gl.TEXTURE4 + i); gl.bindTexture(gl.TEXTURE_2D, q[1].t || q[1]); gl.uniform1i(P.u[q[0]], 4 + i); }); }
    function pega(m) { if (actual === m) return; actual = m; gl.bindBuffer(gl.ARRAY_BUFFER, m.v); const b = PASSO * 4; gl.vertexAttribPointer(0, 3, gl.FLOAT, false, b, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, b, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, b, 24); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, b, 40); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); }
    const ZERO = [0, 0], BRANCO = [1, 1, 1];
    // op = { m: malha, M: matriz (em relação à câmara), tinta, cel, alfa, sombra }
    function passa(P, l, soSombra) { for (const o of l) { if (soSombra && soSombra < 3 && !o.sombra) continue; if (soSombra === 1 && o.longe || soSombra === 2 && o.perto || soSombra === 3 && o.semR || o.v && !o.v.n) continue; pega(o.m); gl.uniformMatrix4fv(P.u.uM, false, o.M);
        if (o.v) { gl.bindBuffer(gl.ARRAY_BUFFER, o.v.b); gl.enableVertexAttribArray(4); gl.enableVertexAttribArray(5); const de = (o.de || 0) * 32; gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 32, de); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 32, de + 16); salta(4, 1); salta(5, 1); muitos = true; } else if (muitos) so1();
        if (!soSombra || soSombra === 3) { gl.uniform3fv(P.u.uTinta, o.tinta || BRANCO); gl.uniform2fv(P.u.uCel, o.cel || ZERO); gl.uniform1f(P.u.uAlfa, o.alfa == null ? 1 : o.alfa); } if (!o.v) gl.drawElements(gl.TRIANGLES, o.n || o.m.n, gl.UNSIGNED_SHORT, 0); else { const n = Math.min(o.v.n - (o.de || 0), o.quantos == null ? 1e9 : o.quantos); if (n <= 0) continue; if (g2) gl.drawElementsInstanced(gl.TRIANGLES, o.m.n, gl.UNSIGNED_SHORT, 0, n); else an.drawElementsInstancedANGLE(gl.TRIANGLES, o.m.n, gl.UNSIGNED_SHORT, 0, n); } } }
    // o mundo ao espelho por baixo de um plano (n, d): a lente corta tudo o que está do lado de lá
    function aoEspelho(L, vista, n, d) {
      const M = new Float32Array([1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[2], 0, -2 * n[0] * n[1], 1 - 2 * n[1] * n[1], -2 * n[1] * n[2], 0, -2 * n[0] * n[2], -2 * n[1] * n[2], 1 - 2 * n[2] * n[2], 0, -2 * d * n[0], -2 * d * n[1], -2 * d * n[2], 1]), v = V.vezes(vista, M), C = [v[0] * n[0] + v[4] * n[1] + v[8] * n[2], v[1] * n[0] + v[5] * n[1] + v[9] * n[2], v[2] * n[0] + v[6] * n[1] + v[10] * n[2]]; C[3] = d - 0.04 - (C[0] * v[12] + C[1] * v[13] + C[2] * v[14]);
      const P = new Float32Array(L), q = [(Math.sign(C[0]) + P[8]) / P[0], (Math.sign(C[1]) + P[9]) / P[5], -1, (1 + P[10]) / P[14]], k = 2 / (C[0] * q[0] + C[1] * q[1] + C[2] * q[2] + C[3] * q[3]); P[2] = C[0] * k; P[6] = C[1] * k; P[10] = C[2] * k + 1; P[14] = C[3] * k; return { VP: V.vezes(P, v), M: M, olho: [-2 * d * n[0], -2 * d * n[1], -2 * d * n[2]] };
    }
    /* A = { sol, solC, zen, hor, chao, noite, nevoa, nuvens, montes, neve, monteC, farP, farD, molha, vol }; cam = { dir, cima, fov };
       sombras = [{ p: centro (em relação à câmara), r: raio }, a de longe]; ef = { nivel: 1 brilho, 2 + reflexos, 3 + cantos e raios; plano: { n, d, q: 1 água, 2 estrada } } */
    E.pinta = function (w, h, cam, A, solidos, vidros, pontos, sombra, t, grande, ef) {
      if (gl.isContextLost()) return null; const W = Math.max(w, grande ? grande[0] : w), Hh = Math.max(h, grande ? grande[1] : h); if (tela.width !== W || tela.height !== Hh) { tela.width = W; tela.height = Hh; }
      const nv = ef && hdr && arma(w, h) ? ef.nivel : 0; let SM = V.anda(0, 0, 0), SM2 = SM; actual = null; so1(); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST);
      const tex = function (n, x) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); };
      if (sombra) {
        const faz = function (S, prof) { const r = S.r, o = V.olha([-A.sol[0], -A.sol[1], -A.sol[2]], [0, 0, 1]), q = V.vezes(o, V.anda(-S.p[0], -S.p[1], -S.p[2])), u = r * 2 / SN, O = cam.o || [0, 0, 0], a = o[0] * O[0] + o[4] * O[1] + o[8] * O[2], b = o[1] * O[0] + o[5] * O[1] + o[9] * O[2]; q[12] = Math.round((q[12] - a) / u) * u + a; q[13] = Math.round((q[13] - b) / u) * u + b; return V.vezes(new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -1 / prof, 0, 0, 0, 0, 1]), q); };
        SM = faz(sombra[0], 90); SM2 = sombra[1] ? faz(sombra[1], 260) : SM; tex(3, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SN * 2, SN); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(PZ.p); liga(4); gl.uniform1i(PZ.u.uFig, 1);
        gl.viewport(0, 0, SN, SN); gl.uniformMatrix4fv(PZ.u.uVP, false, SM); passa(PZ, solidos, 1); if (sombra[1]) { gl.viewport(SN, 0, SN, SN); gl.uniformMatrix4fv(PZ.u.uVP, false, SM2); passa(PZ, solidos, 2); }
      }
      tex(3, ts); const asp = w / h, T = Math.tan(cam.fov / 2), perto = cam.perto || 0.15, L = V.lente(cam.fov, asp, perto, 2600), vista = V.olha(cam.dir, cam.cima), VP = V.vezes(L, vista), iv = new Float32Array([vista[0], vista[4], vista[8], 0, vista[1], vista[5], vista[9], 0, vista[2], vista[6], vista[10], 0, 0, 0, 0, 1]);
      const luzes = function (P) { gl.uniform3fv(P.u.uSol, A.sol); gl.uniform3fv(P.u.uSolC, A.solC); gl.uniform3fv(P.u.uZen, A.zen); gl.uniform3fv(P.u.uHor, A.hor); gl.uniform3fv(P.u.uChao, A.chao); gl.uniform1f(P.u.uT, t % 1000); gl.uniform1f(P.u.uNoite, A.noite); gl.uniform1i(P.u.uRuido, 0); gl.uniform1f(P.u.uHdr, nv ? 1 : 0); };
      const mundo = function (vp, ive, olho, qualR, tw, th, modo) {
        so1(); gl.useProgram(PC.p); liga(1); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); luzes(PC);
        gl.uniformMatrix4fv(PC.u.uIV, false, ive); gl.uniform2f(PC.u.uLe, T * asp, T); gl.uniform4f(PC.u.uCeu, A.nuvens, A.montes, A.neve, A.disco || 0.9994); gl.uniform3fv(PC.u.uMonte, A.monteC); gl.drawArrays(gl.TRIANGLES, 0, 3);
        actual = null; gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(PM.p); liga(4); luzes(PM); gl.uniformMatrix4fv(PM.u.uVP, false, vp); gl.uniformMatrix4fv(PM.u.uSM, false, SM); gl.uniformMatrix4fv(PM.u.uSM2, false, SM2); gl.uniform1i(PM.u.uFig, 1); gl.uniform1i(PM.u.uLet, 2); gl.uniform1i(PM.u.uSomb, 3); gl.uniform1i(PM.u.uRefl, 4); gl.uniform1f(PM.u.uTemS, sombra ? 1 : 0); gl.uniform1f(PM.u.uNevoa, A.nevoa); gl.uniform3fv(PM.u.uFarP, A.farP || [0, 0, 0]); gl.uniform3fv(PM.u.uFarD, A.farD || [0, 0, -1]); gl.uniform3fv(PM.u.uOlho, olho); gl.uniform1f(PM.u.uQualR, qualR); gl.uniform1f(PM.u.uMolha, A.molha || 0); gl.uniform2f(PM.u.uTela, tw, th);
        passa(PM, solidos, modo);
      };
      if (nv > 1 && ef.plano) {
        const e = aoEspelho(L, vista, ef.plano.n, ef.plano.d); tex(4, null); gl.bindFramebuffer(gl.FRAMEBUFFER, Q.refl.f); gl.viewport(0, 0, Q.refl.w, Q.refl.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const s2 = sombra; if (nv < 3) sombra = null; mundo(e.VP, V.vezes(e.M, iv), e.olho, 0, w, h, 3); sombra = s2; tex(4, Q.refl.t); gl.generateMipmap(gl.TEXTURE_2D);
      } else tex(4, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, nv ? Q.ms : null); gl.viewport(0, nv ? 0 : tela.height - h, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); mundo(VP, iv, [0, 0, 0], nv > 1 && ef.plano ? ef.plano.q : 0, w, h, 0); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); if (vidros && vidros.length) passa(PM, vidros); so1();
      if (pontos && pontos.length) { gl.useProgram(PP.p); liga(2); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pontos), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.uniformMatrix4fv(PP.u.uVP, false, VP); gl.uniform1f(PP.u.uTam, h / T); gl.uniform1f(PP.u.uHdr, nv ? 1 : 0); gl.drawArrays(gl.POINTS, 0, pontos.length / 8); }
      gl.depthMask(true); E.VP = VP; if (!nv) return tela;
      // do mundo às cores do ecrã
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, Q.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, Q.cor.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); liga(1); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const vai = function () { gl.drawArrays(gl.TRIANGLES, 0, 3); }; let P;
      if (nv > 2) {
        P = PQ.meia; folha(P, Q.a, [['uZ', Q.z], ['uSomb', ts]]); gl.uniformMatrix4fv(P.u.uIV, false, iv); gl.uniformMatrix4fv(P.u.uSM2, false, SM2); gl.uniform2f(P.u.uLe, T * asp, T); gl.uniform2f(P.u.uNF, perto, 2600); gl.uniform2f(P.u.uTm, Q.a.w, Q.a.h); gl.uniform3fv(P.u.uFarP, A.farP || [0, 0, 0]); gl.uniform3fv(P.u.uFarD, A.farD || [0, 0, -1]); gl.uniform1f(P.u.uNoite, A.noite); gl.uniform1f(P.u.uTemS, sombra && sombra[1] ? 1 : 0); gl.uniform1f(P.u.uPassos, 18); vai();
        P = PQ.alisa; folha(P, Q.b, [['uA', Q.a]]); gl.uniform2f(P.u.uD, 1 / Q.a.w, 0); vai(); folha(P, Q.a, [['uA', Q.b]]); gl.uniform2f(P.u.uD, 0, 1 / Q.a.h); vai();
      }
      P = PQ.desce; let de = Q.cor; Q.br.forEach(function (b, i) { folha(P, b, [['uA', de]]); gl.uniform2f(P.u.uD, 1 / de.w, 1 / de.h); gl.uniform1f(P.u.uL, i ? 0 : 3.6 - 2.3 * A.noite); vai(); de = b; });
      P = PQ.sobe; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = Q.br.length - 1; i > 0; i--) { folha(P, Q.br[i - 1], [['uA', Q.br[i]]]); gl.uniform2f(P.u.uD, 1 / Q.br[i].w, 1 / Q.br[i].h); vai(); } gl.disable(gl.BLEND);
      P = PQ.junta; folha(P, null, [['uA', Q.cor], ['uB', Q.br[0]], ['uV', Q.a]]); gl.viewport(0, tela.height - h, w, h); gl.uniform3fv(P.u.uSolC, A.solC); gl.uniform3fv(P.u.uSol, A.sol); gl.uniformMatrix4fv(P.u.uIV, false, iv); gl.uniform2f(P.u.uLe, T * asp, T); gl.uniform1f(P.u.uTemV, nv > 2 ? 1 : 0); gl.uniform1f(P.u.uBr, 0.16 + 0.05 * A.noite); gl.uniform1f(P.u.uVol, A.vol || 0); gl.uniform1f(P.u.uT, t % 100); vai();
      [4, 5, 6].forEach(function (i) { tex(i, null); }); gl.depthMask(true); return tela;
    };
    return E;
  };
  G.cria3D.V = V; G.cria3D.cor = cor;
})();
