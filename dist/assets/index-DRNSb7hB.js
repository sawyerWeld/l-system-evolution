(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function a(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=a(s);fetch(s.href,o)}})();function X(t,e,a){let n=t;for(let s=0;s<a;s++){let o="";for(const l of n)if(o+=e[l]||l,o.length>5e4)return o;n=o}return n}function N(t,e,a){const n=[];let s=0,o=0,l=-Math.PI/2;const d=[],c=e*Math.PI/180;let u=0;for(let r=0;r<t.length;r++)switch(t[r]){case"F":case"A":case"B":case"G":{const h=s+Math.cos(l)*a,g=o+Math.sin(l)*a;n.push({x1:s,y1:o,x2:h,y2:g,depth:u}),s=h,o=g;break}case"f":{s+=Math.cos(l)*a,o+=Math.sin(l)*a;break}case"+":l-=c;break;case"-":l+=c;break;case"[":d.push({x:s,y:o,dir:l,depth:u}),u++;break;case"]":if(d.length){const h=d.pop();s=h.x,o=h.y,l=h.dir,u=h.depth}break}return n}function at(t,e=10,a,n){let s=1/0,o=-1/0,l=1/0,d=-1/0;for(const g of t)s=Math.min(s,g.x1,g.x2),o=Math.max(o,g.x1,g.x2),l=Math.min(l,g.y1,g.y2),d=Math.max(d,g.y1,g.y2);const c=o-s||1,u=d-l||1,r=Math.min((a-e*2)/c,(n-e*2)/u),f=(a-c*r)/2-s*r,h=(n-u*r)/2-l*r;return{scale:r,ox:f,oy:h,minX:s,maxX:o,minY:l,maxY:d}}function W(t,e,a,n,s="#4ecdc4",o=1.5,l=10,d=!1){if(t.clearRect(0,0,e,a),n.length===0)return;const{scale:c,ox:u,oy:r}=at(n,l,e,a),f=n.reduce((h,g)=>Math.max(h,g.depth),0)||1;if(t.lineCap="round",t.lineJoin="round",d)for(const h of n){const g=h.depth/f,w=Math.max(.5,o*(1-g*.75)),v=Math.round(101+-67*g),m=Math.round(67+72*g),b=Math.round(33+1*g);t.strokeStyle=`rgb(${v},${m},${b})`,t.lineWidth=w,t.beginPath(),t.moveTo(h.x1*c+u,h.y1*c+r),t.lineTo(h.x2*c+u,h.y2*c+r),t.stroke()}else for(const h of n){const g=h.depth/f;t.strokeStyle=s,t.lineWidth=Math.max(.5,o*(1-g*.65)),t.beginPath(),t.moveTo(h.x1*c+u,h.y1*c+r),t.lineTo(h.x2*c+u,h.y2*c+r),t.stroke()}}function st(t,e){const n=new OffscreenCanvas(e,e).getContext("2d");return n.fillStyle="#000",n.fillRect(0,0,e,e),W(n,e,e,t,"#fff",3,8),n.getImageData(0,0,e,e)}function ot(t,e){const a=st(t,e),n=new Uint8Array(e*e);for(let s=0;s<n.length;s++)n[s]=a.data[s*4]>128?1:0;return n}function it(t,e){t.fillStyle="#000",t.fillRect(0,0,e,e),t.fillStyle="#fff";const a=e/2;t.fillRect(a-e*.04,e*.55,e*.08,e*.4),t.beginPath(),t.ellipse(a,e*.38,e*.35,e*.32,0,0,Math.PI*2),t.fill();for(let n=0;n<8;n++){const s=n/8*Math.PI*2,o=e*.28+Math.sin(n*3.7)*e*.06;t.beginPath(),t.arc(a+Math.cos(s)*o*.6,e*.38+Math.sin(s)*o*.5,e*.12,0,Math.PI*2),t.fill()}}function lt(t,e){t.fillStyle="#000",t.fillRect(0,0,e,e),t.fillStyle="#fff";const a=e/2;t.fillRect(a-e*.03,e*.7,e*.06,e*.25);for(let n=0;n<4;n++){const s=e*.15+n*e*.15,o=e*(.12+n*.08),l=e*.22;t.beginPath(),t.moveTo(a,s),t.lineTo(a-o,s+l),t.lineTo(a+o,s+l),t.closePath(),t.fill()}}function rt(t,e){t.fillStyle="#000",t.fillRect(0,0,e,e),t.strokeStyle="#fff",t.lineWidth=2.5,t.lineCap="round";const a=e/2;t.beginPath(),t.moveTo(a,e*.95),t.quadraticCurveTo(a+e*.02,e*.6,a,e*.35),t.stroke();const n=12;for(let s=0;s<n;s++){const o=s/n*Math.PI,l=e*.08,d=a+Math.cos(o)*l,c=e*.35+Math.sin(o)*l*.3,u=e*(.15+Math.random()*.2),r=d+Math.cos(o)*u,f=c+e*(.25+Math.random()*.15),h=(d+r)/2+Math.cos(o)*e*.1,g=c-e*.05;t.lineWidth=1.5,t.beginPath(),t.moveTo(d,c),t.quadraticCurveTo(h,g,r,f),t.stroke();for(let w=0;w<3;w++){const v=.3+w*.25,m=d*(1-v)*(1-v)+2*h*v*(1-v)+r*v*v,b=c*(1-v)*(1-v)+2*g*v*(1-v)+f*v*v;t.lineWidth=1,t.beginPath(),t.moveTo(m,b),t.lineTo(m+(Math.random()-.5)*e*.05,b+e*(.08+Math.random()*.08)),t.stroke()}}}function ct(t,e){t.fillStyle="#000",t.fillRect(0,0,e,e),t.strokeStyle="#fff",t.lineWidth=2,t.lineCap="round";const a=e/2;t.beginPath(),t.moveTo(a,e*.95),t.lineTo(a,e*.08),t.stroke();const n=10;for(let s=0;s<n;s++){const o=.15+s/n*.7,l=e*(.95-o*.87),d=e*.3*(1-o*.6);for(const c of[-1,1])t.lineWidth=1.5,t.beginPath(),t.moveTo(a,l),t.quadraticCurveTo(a+c*d*.5,l-e*.02,a+c*d,l+e*.06),t.stroke()}}function dt(t,e){t.fillStyle="#000",t.fillRect(0,0,e,e),t.fillStyle="#fff";const a=e/2;t.fillRect(a-e*.2,e*.88,e*.4,e*.08),t.strokeStyle="#fff",t.lineWidth=e*.04,t.lineCap="round",t.beginPath(),t.moveTo(a,e*.88),t.bezierCurveTo(a-e*.15,e*.65,a+e*.1,e*.5,a-e*.05,e*.35),t.stroke(),t.fillStyle="#fff";const n=[{x:a-e*.15,y:e*.3,r:e*.12},{x:a+e*.1,y:e*.25,r:e*.1},{x:a-e*.05,y:e*.18,r:e*.11},{x:a+e*.2,y:e*.4,r:e*.08},{x:a-e*.25,y:e*.42,r:e*.07}];for(const s of n)t.beginPath(),t.arc(s.x,s.y,s.r,0,Math.PI*2),t.fill()}const A={oak:{name:"Oak",draw:it},pine:{name:"Pine",draw:lt},willow:{name:"Willow",draw:rt},fern:{name:"Fern",draw:ct},bonsai:{name:"Bonsai",draw:dt}};function ut(t,e){const n=new OffscreenCanvas(e,e).getContext("2d");A[t].draw(n,e);const s=n.getImageData(0,0,e,e),o=new Uint8Array(e*e);for(let l=0;l<o.length;l++)o[l]=s.data[l*4]>128?1:0;return o}const E="FF+-[]AB",ft="FAB";function C(t,e){return t+Math.random()*(e-t)}function k(t,e){return Math.floor(C(t,e+1))}function S(t){return t[Math.floor(Math.random()*t.length)]}function B(t=3,e=12){const a=k(t,e);let n="",s=0;for(let o=0;o<a;o++)s>0&&Math.random()<.3?(n+="]",s--):s<2&&Math.random()<.2&&o<a-2?(n+="[",s++):n+=S(E.replace("[","").replace("]",""));for(;s>0;)n+="]",s--;return n}function x(t){return t.split("").some(e=>ft.includes(e))?t:"F"+t}function ht(){const t=Math.random()<.5;return{axiom:S(["F","A","FA","F[+F]F","A","F[-F][+F]F"]),ruleF:x(B(4,15)),ruleA:x(B(3,12)),ruleB:t?x(B(3,10)):null,angle:C(15,50),iterations:k(2,5),segLen:C(3,10)}}function pt(t,e){try{const a={F:t.ruleF};t.ruleA&&(a.A=t.ruleA),t.ruleB&&(a.B=t.ruleB);const n=X(t.axiom,a,t.iterations);if(n.length<2)return null;const s=N(n,t.angle,t.segLen);return s.length===0||s.length>2e4?null:ot(s,e)}catch{return null}}function gt(t,e){if(!t)return 0;let a=0,n=0;const s=e.length;for(let u=0;u<s;u++){const r=t[u],f=e[u];r&&f&&a++,(r||f)&&n++}if(n===0)return 0;const o=a/n,l=e.reduce((u,r)=>u+r,0),d=t.reduce((u,r)=>u+r,0),c=l>0?1-Math.abs(d-l)/(l+d+1):0;return o*.7+c*.3}function q(t,e,a=3){let n=Math.floor(Math.random()*t.length);for(let s=1;s<a;s++){const o=Math.floor(Math.random()*t.length);e[o]>e[n]&&(n=o)}return{genome:t[n],index:n}}function _(t){if(!t)return t;const a=S(["insert","delete","change","swap"]);let n=t.split("");switch(a){case"insert":n.splice(k(0,n.length),0,S(E));break;case"delete":n.length>2&&n.splice(k(0,n.length-1),1);break;case"change":n[k(0,n.length-1)]=S(E);break;case"swap":if(n.length>1){const l=k(0,n.length-1),d=k(0,n.length-1);[n[l],n[d]]=[n[d],n[l]]}break}let s=0,o="";for(const l of n)l==="["?(s++,o+=l):l==="]"?s>0&&(s--,o+=l):o+=l;for(;s>0;)o+="]",s--;return x(o).slice(0,25)}function vt(t,e=.3){const a={...t},n=[];return Math.random()<e&&(a.ruleF=_(a.ruleF),n.push("ruleF")),Math.random()<e&&(a.ruleA=_(a.ruleA),n.push("ruleA")),a.ruleB&&Math.random()<e&&(a.ruleB=_(a.ruleB),n.push("ruleB")),Math.random()<e*.5&&(a.angle=Math.max(5,Math.min(90,a.angle+C(-8,8))),n.push("angle")),Math.random()<e*.3&&(a.iterations=Math.max(2,Math.min(5,a.iterations+S([-1,1]))),n.push("iterations")),Math.random()<e*.5&&(a.segLen=Math.max(1,Math.min(15,a.segLen+C(-2,2))),n.push("segLen")),Math.random()<e*.15&&(a.axiom=S(["F","A","FA","F[+F]F","A","F[-F][+F]F","F[+A][-A]F"]),n.push("axiom")),a._mutations=n,a}function mt(t,e){const a={...t},n=[];if(Math.random()<.5&&(a.ruleF=e.ruleF,n.push("ruleF")),Math.random()<.5&&(a.ruleA=e.ruleA,n.push("ruleA")),Math.random()<.5&&(a.ruleB=e.ruleB,n.push("ruleB")),Math.random()<.5&&(a.angle=e.angle,n.push("angle")),Math.random()<.5&&(a.iterations=e.iterations,n.push("iterations")),Math.random()<.5&&(a.segLen=e.segLen,n.push("segLen")),Math.random()<.3&&(a.axiom=e.axiom,n.push("axiom")),Math.random()<.3){const s=t.ruleF,o=e.ruleF,l=k(1,Math.min(s.length,o.length)-1);a.ruleF=x((s.slice(0,l)+o.slice(l)).slice(0,25)),n.push("ruleF-splice")}return a._fromB=n,a}function bt(t){const e=Math.min(t.length,20);let a=0,n=0;for(let s=0;s<e;s++)for(let o=s+1;o<e;o++){const l=t[s],d=t[o];let c=0;c+=yt(l.ruleF,d.ruleF)/Math.max(l.ruleF.length,d.ruleF.length,1),c+=Math.abs(l.angle-d.angle)/85,c+=Math.abs(l.segLen-d.segLen)/14,c+=l.iterations!==d.iterations?.5:0,a+=c/4,n++}return n>0?a/n:0}function yt(t,e){if(t.length===0)return e.length;if(e.length===0)return t.length;const a=t.length,n=e.length;let s=Array.from({length:n+1},(o,l)=>l);for(let o=1;o<=a;o++){const l=[o];for(let d=1;d<=n;d++)l[d]=Math.min(s[d]+1,l[d-1]+1,s[d-1]+(t[o-1]===e[d-1]?0:1));s=l}return s[n]}function wt(t,e,{elitism:a=2,mutationRate:n=.3,crossoverRate:s=.7}={}){const o=[],l=t.length,d=Array.from({length:l},(u,r)=>r);d.sort((u,r)=>e[r]-e[u]);const c=[];for(let u=0;u<a;u++){const r={...t[d[u]]};r._origin="elite",o.push(r),c.push({type:"elite",index:d[u]})}for(;o.length<l;){const u=q(t,e);let r,f;if(Math.random()<s){const h=q(t,e);r=mt(u.genome,h.genome),r._origin="crossover",f={type:"crossover",parent1:u.index,parent2:h.index,fromB:r._fromB}}else r={...u.genome},r._origin="clone",f={type:"clone",parent:u.index};r=vt(r,n),f.mutations=r._mutations,o.push(r),c.push(f)}return o._lineage=c,o}const y=64,J=16,P=64;let i={running:!1,generation:0,population:[],fitnesses:[],bestFitness:0,bestGenome:null,fitnessHistory:[],targetMask:null,targetPreset:"oak",selectedIdx:0,popSize:P,mutationRate:.3,crossoverRate:.7,elitism:2,speed:1,diversity:0,showOverlay:!0};const Mt=document.getElementById("app");Mt.innerHTML=`
<header>
  <h1>Evolutionary <span>L-System</span> Fitting</h1>
  <p class="subtitle">A genetic algorithm evolves L-system rewrite rules to match target tree silhouettes</p>
</header>

<details class="edu-blurb">
  <summary>How does this work?</summary>
  <p>
    A <strong>genetic algorithm</strong> maintains a population of candidate L-system trees.
    Each generation, the fittest individuals (those whose rendered shape best matches the target)
    are selected to reproduce. <strong>Crossover</strong> combines genes from two parents —
    swapping rules, angles, or splicing rule strings. <strong>Mutation</strong> randomly tweaks
    rules (inserting, deleting, or changing symbols). Over many generations, the population
    converges toward trees that match the target shape.
  </p>
  <p style="margin-top:8px">
    <strong>L-systems</strong> are string-rewriting grammars. An axiom like <code>F</code> is expanded
    using rules (e.g., <code>F → F[+F]F[-F]F</code>) for several iterations, then interpreted as
    turtle graphics: <code>F</code> = draw forward, <code>+</code>/<code>-</code> = turn,
    <code>[</code>/<code>]</code> = save/restore position (branching).
  </p>
</details>

<button class="sidebar-toggle" id="sidebar-toggle">☰</button>

<div class="layout">
  <div class="panel controls" id="controls-panel">
    <h2>Target Shape</h2>
    <label>Preset</label>
    <select id="preset-select">
      ${Object.entries(A).map(([t,e])=>`<option value="${t}">${e.name}</option>`).join("")}
      <option value="custom">✏️ Draw Custom</option>
    </select>

    <h2 style="margin-top:16px">Parameters</h2>
    <label>Population <span class="range-val" id="pop-val">${P}</span></label>
    <input type="range" id="pop-size" min="16" max="128" step="8" value="${P}">

    <label>Mutation Rate <span class="range-val" id="mut-val">0.30</span></label>
    <input type="range" id="mut-rate" min="0.05" max="0.8" step="0.05" value="0.3">

    <label>Crossover Rate <span class="range-val" id="cross-val">0.70</span></label>
    <input type="range" id="cross-rate" min="0.1" max="1" step="0.05" value="0.7">

    <label>Elitism <span class="range-val" id="elite-val">2</span></label>
    <input type="range" id="elitism" min="1" max="10" step="1" value="2">

    <label>Speed <span class="range-val" id="speed-val">1</span></label>
    <input type="range" id="speed" min="1" max="20" step="1" value="1">

    <div class="btn-row" style="margin-top:12px">
      <button class="btn btn-primary" id="btn-start">▶ Start</button>
      <button class="btn btn-danger" id="btn-stop" disabled>⏹ Stop</button>
    </div>
    <button class="btn btn-secondary" id="btn-reset">↻ Reset</button>

    <h2 style="margin-top:16px">Display</h2>
    <label>
      <input type="checkbox" id="chk-overlay" checked style="margin-right:4px">
      Show target overlay on best
    </label>
  </div>

  <div class="main-area">
    <div class="hero-row">
      <div class="hero-card target-card">
        <span class="card-label">Target</span>
        <canvas id="target-canvas" width="300" height="300"></canvas>
      </div>
      <div class="hero-card best-card">
        <span class="card-label">Best Individual</span>
        <canvas id="best-canvas" width="300" height="300"></canvas>
        <span class="fitness-overlay" id="best-fitness-overlay">0.000</span>
      </div>
    </div>

    <div class="stats-strip">
      <div class="stat-card">
        <div class="stat-val" id="stat-gen">0</div>
        <div class="stat-label">Generation</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" id="stat-avg">0.000</div>
        <div class="stat-label">Avg Fitness</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" id="stat-pop">${P}</div>
        <div class="stat-label">Population</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" id="stat-diversity">0.00</div>
        <div class="stat-label">Diversity</div>
      </div>
    </div>

    <div class="pop-section-label">Population — Top 16</div>
    <div class="population-grid" id="pop-grid"></div>
  </div>

  <div class="panel details-panel">
    <h2>Fitness Over Time</h2>
    <canvas class="fitness-graph" id="fitness-graph" width="260" height="140"></canvas>

    <h2>Selected Individual</h2>
    <div class="genome-display" id="genome-display">
      <div class="field"><span class="field-label">Click an individual to inspect</span></div>
    </div>
    <button class="btn btn-secondary btn-small" id="btn-share">📋 Copy Genome</button>

    <h2 style="margin-top:14px">L-System Symbols</h2>
    <div class="symbol-legend">
      <span class="symbol-chip" title="Move forward and draw a line"><code>F</code> forward</span>
      <span class="symbol-chip" title="Alias for forward (draw)"><code>A</code> draw</span>
      <span class="symbol-chip" title="Alias for forward (draw)"><code>B</code> draw</span>
      <span class="symbol-chip" title="Turn right by angle"><code>+</code> turn right</span>
      <span class="symbol-chip" title="Turn left by angle"><code>-</code> turn left</span>
      <span class="symbol-chip" title="Save position (start branch)"><code>[</code> push</span>
      <span class="symbol-chip" title="Restore position (end branch)"><code>]</code> pop</span>
    </div>
  </div>
</div>

<div class="draw-overlay hidden" id="draw-overlay">
  <h3>Draw Your Target Shape</h3>
  <p>Draw a tree silhouette — white on black</p>
  <canvas id="draw-canvas" width="400" height="400"></canvas>
  <div class="brush-controls">
    <span>Brush: </span>
    <input type="range" id="brush-size" min="3" max="30" value="12">
    <span id="brush-val">12px</span>
  </div>
  <div class="import-row">
    <label for="file-import">📁 Import Image</label>
    <input type="file" id="file-import" accept="image/*" style="display:none">
  </div>
  <div class="btn-row" style="width:400px">
    <button class="btn btn-secondary" id="draw-clear">Clear</button>
    <button class="btn btn-primary" id="draw-done">Use This Shape</button>
    <button class="btn btn-secondary" id="draw-cancel">Cancel</button>
  </div>
</div>

<div class="attribution">
  Made by <a href="https://sawyerwelden.com" target="_blank">Sawyer Welden</a>
</div>
`;const p=t=>document.getElementById(t),O=p("preset-select"),L=p("btn-start"),R=p("btn-stop"),Ft=p("btn-reset"),kt=p("target-canvas"),St=p("best-canvas"),$=p("pop-grid"),xt=p("fitness-graph"),At=p("genome-display"),G=p("draw-overlay"),M=p("draw-canvas"),U=p("controls-panel"),Ct=p("sidebar-toggle");let F=null;Ct.onclick=()=>{U.classList.toggle("open")?(F=document.createElement("div"),F.className="sidebar-backdrop",F.onclick=()=>{U.classList.remove("open"),F.remove(),F=null},document.body.appendChild(F)):F&&(F.remove(),F=null)};function I(t,e,a,n=parseFloat){const s=p(t),o=p(e);s.addEventListener("input",()=>{i[a]=n(s.value),o.textContent=s.value})}I("pop-size","pop-val","popSize",parseInt);I("mut-rate","mut-val","mutationRate");I("cross-rate","cross-val","crossoverRate");I("elitism","elite-val","elitism",parseInt);I("speed","speed-val","speed",parseInt);p("chk-overlay").onchange=t=>{i.showOverlay=t.target.checked};function K(){const t=kt.getContext("2d");if(t.fillStyle="#111118",t.fillRect(0,0,300,300),i.targetPreset==="custom"&&i.customTargetImageData)t.putImageData(i.customTargetImageData,0,0);else if(A[i.targetPreset]){const e=new OffscreenCanvas(300,300),a=e.getContext("2d");A[i.targetPreset].draw(a,300),t.drawImage(e,0,0)}}function D(){i.targetPreset==="custom"&&i.customMask?i.targetMask=i.customMask:A[i.targetPreset]&&(i.targetMask=ut(i.targetPreset,y)),K()}O.addEventListener("change",()=>{i.targetPreset=O.value,i.targetPreset==="custom"?(G.classList.remove("hidden"),Tt()):D()});let Y=!1;function Tt(){if(Y)return;Y=!0;const t=M.getContext("2d");t.fillStyle="#000",t.fillRect(0,0,400,400);let e=!1,a=12,n=null,s=null;p("brush-size").addEventListener("input",r=>{a=parseInt(r.target.value),p("brush-val").textContent=a+"px"});function o(r){const f=M.getBoundingClientRect(),h=r.touches?r.touches[0]:r;return{x:(h.clientX-f.left)*(400/f.width),y:(h.clientY-f.top)*(400/f.height)}}function l(r,f){t.fillStyle="#fff",t.strokeStyle="#fff",t.lineWidth=a*2,t.lineCap="round",n!==null&&(t.beginPath(),t.moveTo(n,s),t.lineTo(r,f),t.stroke()),t.beginPath(),t.arc(r,f,a,0,Math.PI*2),t.fill(),n=r,s=f}function d(r){r.preventDefault(),e=!0;const f=o(r);n=f.x,s=f.y,l(f.x,f.y)}function c(r){if(r.preventDefault(),!e)return;const f=o(r);l(f.x,f.y)}function u(){e=!1,n=null,s=null}M.addEventListener("mousedown",d),M.addEventListener("mousemove",c),M.addEventListener("mouseup",u),M.addEventListener("mouseleave",u),M.addEventListener("touchstart",d,{passive:!1}),M.addEventListener("touchmove",c,{passive:!1}),M.addEventListener("touchend",u),p("draw-clear").onclick=()=>{t.fillStyle="#000",t.fillRect(0,0,400,400)},p("file-import").onchange=r=>{const f=r.target.files[0];if(!f)return;const h=new Image;h.onload=()=>{t.fillStyle="#000",t.fillRect(0,0,400,400);const g=Math.min(400/h.width,400/h.height),w=h.width*g,v=h.height*g;t.drawImage(h,(400-w)/2,(400-v)/2,w,v);const m=t.getImageData(0,0,400,400);for(let b=0;b<m.data.length;b+=4){const nt=(m.data[b]+m.data[b+1]+m.data[b+2])/3>128?255:0;m.data[b]=m.data[b+1]=m.data[b+2]=nt,m.data[b+3]=255}t.putImageData(m,0,0)},h.src=URL.createObjectURL(f)},p("draw-done").onclick=()=>{const f=new OffscreenCanvas(y,y).getContext("2d");f.drawImage(M,0,0,y,y);const h=f.getImageData(0,0,y,y);i.customMask=new Uint8Array(y*y);for(let v=0;v<i.customMask.length;v++)i.customMask[v]=h.data[v*4]>128?1:0;const w=new OffscreenCanvas(300,300).getContext("2d");w.drawImage(M,0,0,300,300),i.customTargetImageData=w.getImageData(0,0,300,300),i.targetMask=i.customMask,G.classList.add("hidden"),K()},p("draw-cancel").onclick=()=>{G.classList.add("hidden"),i.customMask||(O.value="oak",i.targetPreset="oak",D())}}p("btn-share").onclick=()=>{if(!i.bestGenome)return;const t=i.bestGenome,e=[`Axiom: ${t.axiom}`,`Rule F → ${t.ruleF}`,`Rule A → ${t.ruleA||"—"}`,t.ruleB?`Rule B → ${t.ruleB}`:null,`Angle: ${t.angle.toFixed(1)}°`,`Iterations: ${t.iterations}`,`Segment: ${t.segLen.toFixed(1)}`,`Fitness: ${i.bestFitness.toFixed(4)}`,`Generation: ${i.generation}`].filter(Boolean).join(`
`);navigator.clipboard.writeText(e).then(()=>{const a=p("btn-share");a.textContent="✓ Copied!",setTimeout(()=>a.textContent="📋 Copy Genome",1500)})};function It(){$.innerHTML="";for(let t=0;t<J;t++){const e=document.createElement("div");e.className="individual",e.innerHTML=`
      <canvas width="128" height="128"></canvas>
      <span class="rank-badge">#${t+1}</span>
      <span class="fitness-badge">0.000</span>
    `,e.addEventListener("click",()=>Pt(t)),$.appendChild(e)}}function Pt(t){i.selectedIdx=t,$.querySelectorAll(".individual").forEach((a,n)=>a.classList.toggle("selected",n===t)),H()}function Z(t){try{const e={F:t.ruleF};t.ruleA&&(e.A=t.ruleA),t.ruleB&&(e.B=t.ruleB);const a=X(t.axiom,e,t.iterations),n=N(a,t.angle,t.segLen);if(n.length>0&&n.length<2e4)return n}catch{}return null}function Lt(t,e,a){const s=e.querySelector("canvas").getContext("2d");s.fillStyle="#18181f",s.fillRect(0,0,128,128);const o=Z(t);o&&W(s,128,128,o,"#4ecdc4",1.5,6),e.querySelector(".fitness-badge").textContent=a.toFixed(3)}function Q(){if(!i.population.length)return;const t=Array.from({length:i.population.length},(o,l)=>l);t.sort((o,l)=>i.fitnesses[l]-i.fitnesses[o]);const e=$.querySelectorAll(".individual");for(let o=0;o<J&&o<t.length;o++){const l=t[o];if(e[o]){Lt(i.population[l],e[o],i.fitnesses[l]);const d=i.population[l],c=e[o].querySelector(".origin-badge");if(c&&c.remove(),d._origin&&i.generation>0){const u=document.createElement("span");u.className="origin-badge "+(d._mutations?.length?"mutated":d._origin),u.textContent=d._mutations?.length?"M":d._origin==="elite"?"E":"X",u.title=d._origin==="elite"?"Elite (survived)":d._origin==="crossover"?"Crossover offspring":"Clone",d._mutations?.length&&(u.title+=" + Mutated: "+d._mutations.join(", ")),e[o].appendChild(u)}e[o].classList.remove("fade-in"),e[o].offsetWidth,e[o].classList.add("fade-in")}}const a=t[0];i.bestGenome=i.population[a],i.bestFitness=i.fitnesses[a];const n=St.getContext("2d");if(n.fillStyle="#111118",n.fillRect(0,0,300,300),i.showOverlay&&i.targetMask){const o=n.createImageData(300,300);for(let l=0;l<300;l++)for(let d=0;d<300;d++){const c=Math.floor(d*y/300),r=Math.floor(l*y/300)*y+c,f=(l*300+d)*4;i.targetMask[r]&&(o.data[f]=255,o.data[f+1]=107,o.data[f+2]=157,o.data[f+3]=30)}n.putImageData(o,0,0)}const s=Z(i.bestGenome);s&&W(n,300,300,s,null,3,12,!0),p("best-fitness-overlay").textContent=i.bestFitness.toFixed(3)}function V(){p("stat-gen").textContent=i.generation;const t=i.fitnesses.length?i.fitnesses.reduce((e,a)=>e+a,0)/i.fitnesses.length:0;p("stat-avg").textContent=t.toFixed(3),p("stat-pop").textContent=i.popSize,p("stat-diversity").textContent=i.diversity.toFixed(2)}function z(){const t=xt.getContext("2d"),e=260,a=140;t.fillStyle="#18181f",t.fillRect(0,0,e,a);const n=i.fitnessHistory;if(n.length<2)return;const s={left:32,right:8,top:8,bottom:22},o=e-s.left-s.right,l=a-s.top-s.bottom;t.strokeStyle="#222230",t.lineWidth=.5;for(let c=0;c<=1;c+=.25){const u=a-s.bottom-c*l;t.beginPath(),t.moveTo(s.left,u),t.lineTo(e-s.right,u),t.stroke()}t.fillStyle="#5a5a70",t.font="9px JetBrains Mono, monospace",t.textAlign="right";for(let c=0;c<=1;c+=.5)t.fillText(c.toFixed(1),s.left-4,a-s.bottom-c*l+3);t.textAlign="center",t.fillText("gen "+n.length,e/2,a-3),t.strokeStyle="#4ecdc4",t.lineWidth=1.5,t.beginPath();for(let c=0;c<n.length;c++){const u=s.left+c/(n.length-1)*o,r=a-s.bottom-n[c].best*l;c===0?t.moveTo(u,r):t.lineTo(u,r)}t.stroke(),t.strokeStyle="#ffa62b",t.lineWidth=1,t.setLineDash([3,3]),t.beginPath();for(let c=0;c<n.length;c++){const u=s.left+c/(n.length-1)*o,r=a-s.bottom-n[c].avg*l;c===0?t.moveTo(u,r):t.lineTo(u,r)}t.stroke(),t.setLineDash([]),t.strokeStyle="#6c63ff",t.lineWidth=1,t.setLineDash([2,4]),t.beginPath();for(let c=0;c<n.length;c++){const u=s.left+c/(n.length-1)*o,r=a-s.bottom-(n[c].diversity||0)*l;c===0?t.moveTo(u,r):t.lineTo(u,r)}t.stroke(),t.setLineDash([]),t.font="8px Inter, sans-serif",t.textAlign="left";const d=s.top+9;t.fillStyle="#4ecdc4",t.fillText("● best",s.left+2,d),t.fillStyle="#ffa62b",t.fillText("● avg",s.left+42,d),t.fillStyle="#6c63ff",t.fillText("● div",s.left+76,d)}function H(){if(!i.population.length)return;const t=Array.from({length:i.population.length},(o,l)=>l);t.sort((o,l)=>i.fitnesses[l]-i.fitnesses[o]);const e=t[i.selectedIdx]??t[0],a=i.population[e],n=i.fitnesses[e];if(!a)return;const s=o=>o.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");At.innerHTML=`
    <div class="field">
      <div class="field-label">Fitness</div>
      <div class="field-value" style="color:var(--green);font-size:1rem;font-weight:700">${n.toFixed(4)}</div>
    </div>
    <div class="field">
      <div class="field-label">Axiom</div>
      <div class="field-value">${s(a.axiom)}</div>
    </div>
    <div class="field">
      <div class="field-label">Rule F →</div>
      <div class="field-value">${s(a.ruleF)}</div>
    </div>
    <div class="field">
      <div class="field-label">Rule A →</div>
      <div class="field-value">${s(a.ruleA||"—")}</div>
    </div>
    ${a.ruleB?`<div class="field"><div class="field-label">Rule B →</div><div class="field-value">${s(a.ruleB)}</div></div>`:""}
    <div class="field">
      <div class="field-label">Angle</div>
      <div class="field-value">${a.angle.toFixed(1)}°</div>
    </div>
    <div class="field">
      <div class="field-label">Iterations / Segment</div>
      <div class="field-value">${a.iterations} / ${a.segLen.toFixed(1)}</div>
    </div>
    ${a._origin?`<div class="field"><div class="field-label">Origin</div><div class="field-value">${a._origin}${a._mutations?.length?" + mutations: "+a._mutations.join(", "):""}</div></div>`:""}
  `}function j(){i.population=Array.from({length:i.popSize},()=>ht()),i.fitnesses=new Array(i.popSize).fill(0),i.generation=0,i.fitnessHistory=[],i.bestFitness=0,i.bestGenome=null,i.selectedIdx=0,i.diversity=0,tt(),Q(),V(),z(),H()}function tt(){for(let t=0;t<i.population.length;t++){const e=pt(i.population[t],y);i.fitnesses[t]=gt(e,i.targetMask)}}function Rt(){i.population=wt(i.population,i.fitnesses,{elitism:i.elitism,mutationRate:i.mutationRate,crossoverRate:i.crossoverRate}),tt(),i.generation++;const t=Math.max(...i.fitnesses),e=i.fitnesses.reduce((a,n)=>a+n,0)/i.fitnesses.length;i.generation%5===0&&(i.diversity=bt(i.population)),i.fitnessHistory.push({best:t,avg:e,diversity:i.diversity})}let T=null;function et(){if(i.running){for(let t=0;t<i.speed;t++)Rt();Q(),V(),z(),H(),T=requestAnimationFrame(et)}}L.onclick=()=>{i.targetMask||D(),i.population.length||j(),i.running=!0,L.disabled=!0,R.disabled=!1,et()};R.onclick=()=>{i.running=!1,L.disabled=!1,R.disabled=!0,T&&cancelAnimationFrame(T)};Ft.onclick=()=>{i.running=!1,L.disabled=!1,R.disabled=!0,T&&cancelAnimationFrame(T),j()};It();D();j();
