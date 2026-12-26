/* abertura-viva.js — a tela de abertura com profundidade
 *
 * As duas fotos da abertura (céu e cena) passam a ser desenhadas numa tela
 * WebGL, com um mapa que diz o que está perto e o que está longe
 * (imagens/abertura/mapa-*.webp). Assim a câmera anda um pouco com o mouse ou
 * com a inclinação do celular, a água ondula, a névoa corre no vale e as janelas
 * tremeluzem. Ao entrar, a câmera avança e as nuvens do voo.js levam ao mapa.
 *
 * Sem WebGL, com menos movimento ou se algo falhar, ficam as fotos de sempre.
 * Para desfazer: tirar do index.html a linha deste arquivo e a do CSS.
 */
(function () {
  "use strict";
  if (!window.MutationObserver || !window.WebGLRenderingContext) return;
  var VERTICE = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  // R do mapa: 1 perto, 0 longe; G: água; B: janela acesa
  var PONTO = [
    "precision mediump float;varying vec2 v;",
    "uniform sampler2D ceu,cena,mapa;uniform vec4 corte;uniform vec2 olho,centro,sol;uniform float t,avanco,ceuY,prop;",
    "float az(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}",
    "float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y);}",
    "float nuv(vec2 p){return ru(p)*.55+ru(p*2.1+7.)*.3+ru(p*4.3+3.)*.15;}",
    // vem de perto para longe até topar com a primeira coisa: assim o que está na frente tapa o que está atrás
    // onde, na foto, está o ponto que se vê aqui com a câmera deslocada
    "vec2 volta(vec2 q,float d){return centro+(q-centro)/(1.+avanco*(.05+d*1.25))+olho*(d-.32);}",
    "void main(){",
    " vec2 q=corte.xy+vec2(v.x,1.-v.y)*corte.zw;",
    " float d=1.,a0=0.,b0=1.;for(int i=0;i<14;i++){float h=texture2D(mapa,volta(q,d)).r;if(h>=d){a0=d;break;}b0=d;d-=.0715;}",
    " d=a0;for(int i=0;i<4;i++){float k=(a0+b0)*.5;if(texture2D(mapa,volta(q,k)).r>=k){a0=k;}else{b0=k;}}d=a0;",
    " vec2 u=volta(q,d);vec3 m=texture2D(mapa,u).rgb;",
    // água: ondas maiores perto da câmera
    " float per=smoothstep(.1,.75,m.r);float on=sin(u.y*(900.-560.*per)+t*2.1+ru(u*vec2(26.,90.)+t*.35)*7.);",
    " vec2 w=u+m.g*vec2(on*.0016,ru(u*vec2(30.,160.)-t*.5)*.0035-.0017)*(.35+per);",
    " vec4 c=texture2D(cena,w);",
    // céu: anda devagar, com duas cópias que se revezam
    " vec2 s=centro+(q-centro)/(1.+avanco*.03)-olho*.32;s.y+=ceuY;float a=fract(t*.012),b=fract(t*.012+.5);vec2 dv=vec2(.03,.004);",
    " vec2 bo=(vec2(nuv(s*vec2(5.,9.)),nuv(s*vec2(5.,9.)+9.))-.5)*.006;",
    " vec3 e=mix(texture2D(ceu,(s-.5)*.965+.5+bo-dv*(a-.5)).rgb,texture2D(ceu,(s-.5)*.965+.5+bo-dv*(b-.5)).rgb,abs(a*2.-1.));",
    " vec3 r=mix(e,c.rgb,c.a);",
    // brilho do sol na água
    " float fa=exp(-pow((u.x-sol.x)*prop*5.5,2.));r+=m.g*c.a*fa*vec3(1.,.72,.42)*smoothstep(.72,.98,ru(u*vec2(190.,520.)+vec2(t*.9,-t*1.7)))*.75;",
    // névoa que corre no vale, só entre o castelo e as serras
    " float nv=nuv(vec2(u.x*3.2*prop-t*.018,u.y*9.+t*.006));float al=smoothstep(sol.y-.10,sol.y+.02,u.y)*(1.-smoothstep(sol.y+.05,sol.y+.20,u.y));",
    " r=mix(r,vec3(1.,.78,.62),al*smoothstep(.42,.78,nv)*.42*(1.-smoothstep(.40,.56,m.r)));",
    // janelas que tremeluzem
    " float jz=az(floor(u*vec2(70.,60.)));r+=m.b*vec3(1.,.62,.24)*(.10+.34*(.5+.5*sin(t*(1.6+jz*2.4)+jz*40.)));",
    // clarão do sol
    " vec2 ds=(q-sol)*vec2(prop,1.);float cl=exp(-dot(ds,ds)*9.);r+=vec3(1.,.55,.25)*cl*(.10+.035*sin(t*.7));",
    " gl_FragColor=vec4(r,1.);}"
  ].join("\n");
  // ?abertura3d liga mesmo num aparelho sem placa de vídeo (para testar)
  var FORCAR = /[?&]abertura3d/.test(location.search);
  var SOL = { larga: [0.731, 0.605], alta: [1.0, 0.5] };

  function programa(gl) {
    function parte(tipo, texto) { var s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); return s; }
    var p = gl.createProgram();
    gl.attachShader(p, parte(gl.VERTEX_SHADER, VERTICE)); gl.attachShader(p, parte(gl.FRAGMENT_SHADER, PONTO)); gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  }
  function imagem(endereco) {
    return new Promise(function (sim, nao) { var i = new Image(); i.onload = function () { sim(i); }; i.onerror = nao; i.src = endereco; });
  }

  function animar(tela) {
    var quadro = tela.querySelector(".cf-abertura"), cena = quadro && quadro.querySelector(".cf-cena image"), ceu = quadro && quadro.querySelector(".cf-ceu image");
    if (!cena || !ceu || menosMovimento()) return;
    var nome = /cena-alta/.test(cena.getAttribute("href")) ? "alta" : "larga", mapa = cena.getAttribute("href").replace("cena-", "mapa-");
    Promise.all([imagem(ceu.getAttribute("href")), imagem(cena.getAttribute("href")), imagem(mapa)]).then(function (im) {
      if (!tela.isConnected) return;
      var lona = document.createElement("canvas"), gl = lona.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: !FORCAR });
      var ficha = gl && gl.getExtension("WEBGL_debug_renderer_info"), placa = ficha ? String(gl.getParameter(ficha.UNMASKED_RENDERER_WEBGL)) : "";
      if (!FORCAR && /swiftshader|llvmpipe|software|basic render/i.test(placa)) return; // sem placa de vídeo, a foto parada
      var p = gl && programa(gl);
      if (!p) return;
      lona.className = "av-lona"; lona.setAttribute("aria-hidden", "true");
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "p");
      gl.vertexAttribPointer(gl.getAttribLocation(p, "p"), 2, gl.FLOAT, false, 0, 0);
      ["ceu", "cena", "mapa"].forEach(function (n, i) {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, n === "cena" ? gl.RGBA : gl.RGB, n === "cena" ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, im[i]);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
        gl.uniform1i(gl.getUniformLocation(p, n), i);
      });
      var U = {}; ["corte", "olho", "centro", "sol", "t", "avanco", "ceuY", "prop"].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
      var fw = im[1].naturalWidth, fh = im[1].naturalHeight, vb = quadro.querySelector(".cf-cena").getAttribute("viewBox").split(" ").map(Number);
      var escala = nome === "larga" ? 1600 / fw : 1100 / fw; // o viewBox conta em pontos da foto original
      gl.uniform2fv(U.sol, SOL[nome]); gl.uniform1f(U.prop, fw / fh);
      gl.uniform1f(U.ceuY, -Number(ceu.getAttribute("y") || 0) / (fh * escala));
      gl.uniform2f(U.centro, nome === "larga" ? 0.5 : 0.5, nome === "larga" ? 0.70 : 0.585);
      function medir() {
        var r = quadro.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.5), l = Math.max(2, Math.round(r.width * d)), a = Math.max(2, Math.round(r.height * d));
        var teto = Math.min(1, 1900 / Math.max(l, a)); l = Math.round(l * teto); a = Math.round(a * teto);
        if (lona.width !== l || lona.height !== a) { lona.width = l; lona.height = a; gl.viewport(0, 0, l, a); }
        // mesmo enquadramento do desenho: preenche e corta o que sobra
        var W = fw * escala, H = fh * escala, k = Math.max(r.width / vb[2], r.height / vb[3]), w = r.width / k, h = r.height / k;
        var x = vb[0] + (vb[2] - w) / 2, y = vb[1] + (vb[3] - h) / 2;
        gl.uniform4f(U.corte, x / W, y / H, w / W, h / H);
      }
      medir(); window.addEventListener("resize", medir);
      // para onde a câmera olha: mouse, inclinação do celular ou um balanço lento
      var alvo = [0, 0], olho = [0, 0], mexeu = 0, base = null;
      function mouse(ev) { if (ev.pointerType === "touch") return; alvo = [ev.clientX / window.innerWidth - 0.5, ev.clientY / window.innerHeight - 0.5]; mexeu = performance.now(); }
      function inclina(ev) {
        if (ev.gamma == null) return;
        if (!base) base = [ev.gamma, ev.beta];
        alvo = [Math.max(-0.5, Math.min(0.5, (ev.gamma - base[0]) / 40)), Math.max(-0.5, Math.min(0.5, (ev.beta - base[1]) / 50))]; mexeu = performance.now();
      }
      window.addEventListener("pointermove", mouse, { passive: true }); window.addEventListener("deviceorientation", inclina);
      var inicio = performance.now(), antes = inicio, partida = 0, conta = { desde: inicio, quadros: 0 }, vivo = true;
      function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
      function parar() {
        if (!vivo) return;
        vivo = false;
        window.removeEventListener("resize", medir); window.removeEventListener("pointermove", mouse); window.removeEventListener("deviceorientation", inclina);
        var solta = gl.getExtension("WEBGL_lose_context"); if (solta) solta.loseContext();
        lona.remove();
        quadro.classList.remove("av-viva");
      }
      function passo(agora) {
        if (!vivo) return;
        if (!tela.isConnected) { parar(); return; }
        var dt = agora - antes; antes = agora;
        // aparelho que não acompanha (menos de 15 quadros por segundo): volta para as fotos paradas
        if (agora - conta.desde > 1400) { if (!FORCAR && !partida && conta.quadros < 21 && agora - inicio > 2000 && dt < 1000) { parar(); return; } conta = { desde: agora, quadros: 0 }; }
        conta.quadros++;
        var t = (agora - inicio) / 1000;
        if (agora - mexeu > 2500) alvo = [Math.sin(t * 0.32) * 0.34, Math.sin(t * 0.23 + 1) * 0.16];
        var f = 1 - Math.exp(-dt / 320);
        olho[0] += (alvo[0] - olho[0]) * f; olho[1] += (alvo[1] - olho[1]) * f;
        if (!partida && tela.classList.contains("ex-desenrolando")) partida = agora;
        var chega = 0.13 * (1 - suave(t / 3.2)), vai = partida ? Math.pow(Math.min(1.2, (agora - partida) / 900), 2) * 0.95 : 0;
        if (FORCAR && window.aberturaFixa) { olho = window.aberturaFixa.olho.slice(); vai = window.aberturaFixa.avanco; }
        gl.uniform1f(U.t, t); gl.uniform2f(U.olho, olho[0] * 0.05, olho[1] * 0.028); gl.uniform1f(U.avanco, chega + vai + 0.02);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        requestAnimationFrame(passo);
      }
      lona.addEventListener("webglcontextlost", function () { parar(); });
      quadro.insertBefore(lona, quadro.querySelector(".cf-vida"));
      quadro.classList.add("av-viva");
      requestAnimationFrame(function (a) { antes = inicio = conta.desde = a; passo(a); });
    }).catch(function () { /* fica a foto parada */ });
  }

  // a abertura é criada pelo jogo-extra.js, que na saída pergunta aqui pelas nuvens
  window.aberturaSaida = function (trocar) { return !!(window.vooReino && window.vooReino.atravessar && window.vooReino.atravessar(trocar)); };
  function reparar(tela) { new Image().src = "imagens/mapa/nuvem.webp?fr=49"; animar(tela); }
  var vigia = new MutationObserver(function (lista) {
    lista.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.classList && n.classList.contains("ex-abertura")) { vigia.disconnect(); reparar(n); } }); });
  });
  if (document.querySelector(".ex-abertura")) reparar(document.querySelector(".ex-abertura"));
  else if (document.body) vigia.observe(document.body, { childList: true });
})();
