var b={size:128,cell:2,viewRadius:14,pxPerPoint:2,exploreCell:8,dist:.35,baseBudget:25,minBudget:12,maxBudget:35,menuMax:9,zoomSpeed:.3,saveEveryMs:1e4,twoStep:!0,followUps:3,promptPlaces:6,shuffleMenu:!0,maxTripPoints:60,tickMs:500,dayTicks:240,maxWaitTicks:2,startSims:8,memoryPlaces:12,historyDays:2,historyCap:3e3,parallel:2,stubLatencyMs:[40,160],llmParallel:2,llmContext:8192,llmTemperature:.8,voiceParallel:2,d1Temperature:.5,d1Batch:2048,drinkFrom:15,seawaterFrom:60,eatFrom:15,regenScale:.065,fallowTicks:120,claimsPerBand:2,claimLapseDays:2,social:!0,talkRange:4,offerWaitTicks:8,speech:!0,speechTokens:28,storyTokens:240,notesTokens:120,askTokens:110,diaryKept:5,lessonsKept:3,opinionsKept:5};function kt(s){let e=s/512;b.size=s,b.dist=Math.min(1,Math.max(.35,Math.sqrt(e))),b.viewRadius=Math.round(40*b.dist),b.talkRange=Math.max(4,Math.round(8*b.dist)),b.pxPerPoint=Math.max(2,Math.round(12*e)),b.cell=Math.max(2,Math.round(4*e)),b.exploreCell=Math.max(8,Math.round(16*e))}var Q=(s,e=2)=>Math.max(e,s*b.dist);kt(b.size);function js(s){let e=1779033703^s.length;for(let t=0;t<s.length;t++)e=Math.imul(e^s.charCodeAt(t),3432918353),e=e<<13|e>>>19;return e=Math.imul(e^e>>>16,2246822507),e=Math.imul(e^e>>>13,3266489909),(e^=e>>>16)>>>0}function Ws(s){return function(){s|=0,s=s+1831565813|0;let e=Math.imul(s^s>>>15,1|s);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ce(s){let e=Ws(js(String(s)));return{next:e,range:(t,n)=>t+e()*(n-t),int:(t,n)=>Math.floor(t+e()*(n-t+1)),pick:t=>t[Math.floor(e()*t.length)],chance:t=>e()<t}}function Qe(s){let e=new Uint8Array(512),t=new Float32Array(256);for(let r=0;r<256;r++)e[r]=r,t[r]=s.next();for(let r=255;r>0;r--){let o=Math.floor(s.next()*(r+1)),i=e[r];e[r]=e[o],e[o]=i}for(let r=0;r<256;r++)e[r+256]=e[r];let n=(r,o)=>t[e[e[r&255]+(o&255)]],a=r=>r*r*(3-2*r);return(r,o)=>{let i=Math.floor(r),l=Math.floor(o),c=a(r-i),u=a(o-l),p=n(i,l),d=n(i+1,l),h=n(i,l+1),m=n(i+1,l+1);return p+(d-p)*c+(h-p)*u+(p-d-h+m)*c*u}}function Ve(s,e,t,n=5){let a=0,r=.5,o=1,i=0;for(let l=0;l<n;l++)a+=r*s(e*o,t*o),i+=r,r*=.5,o*=2;return a/i}var an=["reef","palm","tide","gull","cove","shell","drift","coral","salt","lagoon","ember","flint","kelp","storm"];function Xe(){return`${an[Math.floor(Math.random()*an.length)]}-${Math.floor(Math.random()*9e3+1e3)}`}var z={DEEP:0,SHALLOW:1,BEACH:2,GRASS:3,FOREST:4,ROCK:5,SWAMP:6,FRESH:7},rn=["deep sea","shallows","beach","grassland","forest","rocky hill","swamp","fresh water"],xt=[1/0,1/0,1,1,1.5,2,2,1.5],on=[[11,42,74],[29,95,138],[217,194,122],[92,154,60],[47,107,46],[138,131,120],[77,94,58],[78,195,255]],de={berries:{label:"berry thicket",item:"berries",cost:2,yield:3,max:9,regen:40,count:16,biomes:[z.GRASS,z.FOREST],color:"#d0306a"},roots:{label:"root patch",item:"roots",cost:2,yield:3,max:12,regen:30,count:12,biomes:[z.GRASS],color:"#b07a3e"},coconuts:{label:"coconut palms",item:"coconuts",cost:3,yield:2,max:4,regen:160,count:8,biomes:[z.BEACH],color:"#7a4a22"},shellfish:{label:"shellfish bed",item:"shellfish",cost:2,yield:2,max:6,regen:80,count:6,biomes:[z.BEACH],nearSea:!0,color:"#f6d2b0"},mushrooms:{label:"mushrooms",item:"mushrooms",cost:1,yield:2,max:5,regen:60,count:7,biomes:[z.FOREST],color:"#efe6cf"},eggs:{label:"bird nests",item:"eggs",cost:3,yield:2,max:4,regen:200,count:3,biomes:[z.ROCK],nearSea:!0,color:"#ffffff",risk:.15},wood:{label:"deadwood",item:"wood",cost:3,yield:2,max:20,regen:400,count:10,biomes:[z.FOREST],color:"#6b4524"},stone:{label:"loose stones",item:"stone",cost:2,yield:2,max:30,regen:0,count:6,biomes:[z.ROCK],color:"#c9c3b8"},fibre:{label:"vines",item:"fibre",cost:2,yield:3,max:10,regen:60,count:8,biomes:[z.SWAMP,z.FOREST],color:"#9fd45a"},flint:{label:"flint outcrop",item:"flint",cost:4,yield:1,max:5,regen:0,count:2,biomes:[z.ROCK],color:"#2b2f3a",fixedCount:!0},flowers:{label:"flower meadow",item:"flowers",cost:1,yield:2,max:8,regen:50,count:8,biomes:[z.GRASS],color:"#ffd84a"},herbs:{label:"healing herbs",item:"herbs",cost:2,yield:1,max:4,regen:120,count:4,biomes:[z.SWAMP,z.FOREST],color:"#3fe0a0"},fish:{label:"fishing spot",item:"fish",cost:3,yield:2,max:8,regen:60,count:6,biomes:[z.SHALLOW],needs:"spear",color:"#b8e6ff"}},ne={berries:{hunger:14},roots:{hunger:8},coconuts:{hunger:18,thirst:12},shellfish:{hunger:16},mushrooms:{hunger:12},toadstools:{hunger:10,health:-25},eggs:{hunger:22},fish:{hunger:25}},ke={spear:{label:"spear",needs:{wood:1,flint:1},cost:3,tool:!0},basket:{label:"basket",needs:{fibre:3},cost:3,tool:!0},fire:{label:"campfire",needs:{wood:3},requires:"flint",cost:3,place:!0},shelter:{label:"shelter",needs:{wood:6,fibre:4,stone:2},cost:6,place:!0}},xe=new Set(["spear","basket"]);function Z(s,e){return s==="toadstools"?e&&e.traits.wits>=6?"toadstools (poisonous)":"mushrooms":s}var ln=[{id:"explorer",text:"see every corner of the island"},{id:"builder",text:"build a shelter of my own"},{id:"hoarder",text:"own more flint than anyone"},{id:"fisher",text:"become the best fisher on the island"},{id:"healer",text:"gather healing herbs and keep people alive"},{id:"toolmaker",text:"make the first tools on the island"},{id:"firekeeper",text:"keep a fire burning every night"},{id:"leader",text:"have others follow me",social:!0},{id:"protector",text:"keep my friends alive",social:!0},{id:"trader",text:"make good trades with everyone",social:!0}],De=["strength","agility","wits","temper","generosity","sociability","courage"],Ue={strength:["weak","strong"],agility:["slow on my feet","quick on my feet"],wits:["not very sharp","sharp-witted"],temper:["calm","quick-tempered"],generosity:["selfish","generous"],sociability:["a loner","sociable"],courage:["timid","brave"]},$t=["Ari","Bex","Cato","Dara","Eli","Fen","Gus","Hana","Ivo","Juno","Kai","Lio","Mara","Nell","Oto","Pia","Quin","Rhea","Sol","Tor","Uma","Vik","Wren","Xan","Yara","Zed","Ada","Bo","Cleo","Dex","Esme","Finn","Gia","Hugo","Iris","Jem","Kira","Lars","Mina","Nico","Opal","Pax","Rory","Suki","Teo","Una","Vera","Wes","Yuki","Zara","Ansel","Brin","Coral","Dune","Ember","Gale","Hollis","Isla","Jory","Koa","Lumi","Moss","Noor","Orrin","Perrin","Reed","Sage","Tamsin","Ula","Vale","Willa","Arlo","Bree","Corin","Delia","Emrys","Faye","Greer"],cn=["#f1c27d","#e0ac69","#c68642","#8d5524","#ffdbac","#a0662f"],Bs=["sailor","ship's cook","cartographer","fisher","merchant","stowaway","carpenter","soldier","botanist","deckhand","surgeon","musician"],zs=["lost everything in the storm","was thrown overboard when the mast broke","swam ashore clutching a plank","woke up on the sand with no memory of the wreck","still believes a rescue ship is coming","was the only one awake when the ship hit the reef"];function dn(s){return`${s.pick(["A former","An old","A young","A seasick"])} ${s.pick(Bs)} who ${s.pick(zs)}.`}var Gs=(s,e,t)=>{let n=Math.max(0,Math.min(1,(t-s)/(e-s)));return n*n*(3-2*n)};function Ze(s,e){let t=Float32Array.from(s).sort();return t[Math.min(t.length-1,Math.floor(e*t.length))]}function hn(s,e=b.size){let t=Ce("island:"+s),n=Qe(t),a=Qe(t),r=Qe(t),o=new Float32Array(e*e),i=new Float32Array(e*e),l=new Uint8Array(e*e),c=6/e,u=Math.max(4,Math.round(e/64));for(let v=0;v<e;v++)for(let T=0;T<e;T++){let E=v*e+T,N=T/e*2-1,B=v/e*2-1,O=(Ve(r,T*c*.8+50,v*c*.8+50,3)-.5)*.7,J=Math.hypot(N,B)+O,ee=1-Gs(.3,.9,J);o[E]=Ve(n,T*c,v*c,5)*.6+ee*.8,(T<u||v<u||T>=e-u||v>=e-u)&&(o[E]=0),i[E]=Ve(a,T*c*1.4+100,v*c*1.4+100,4)}let p=Ze(o,.6),d=0;for(let v=1;v<e*e;v++)o[v]>o[d]&&(d=v);let h=new Uint8Array(e*e),m=new Int32Array(e*e);{let v=0,T=0;for(m[T++]=d,h[d]=1;v<T;){let E=m[v++],N=E%e,B=E/e|0;for(let[O,J]of[[1,0],[-1,0],[0,1],[0,-1]]){let ee=N+O,te=B+J;if(ee<0||te<0||ee>=e||te>=e)continue;let V=te*e+ee;!h[V]&&o[V]>p&&(h[V]=1,m[T++]=V)}}}let f=new Uint8Array(e*e);{let v=0,T=0;for(m[T++]=0,f[0]=1;v<T;){let E=m[v++],N=E%e,B=E/e|0;for(let[O,J]of[[1,0],[-1,0],[0,1],[0,-1]]){let ee=N+O,te=B+J;if(ee<0||te<0||ee>=e||te>=e)continue;let V=te*e+ee;!f[V]&&!h[V]&&(f[V]=1,m[T++]=V)}}}let g=new Uint8Array(e*e).fill(255);{let v=0,T=0;for(let E=0;E<e*e;E++)f[E]||(g[E]=0,m[T++]=E);for(;v<T;){let E=m[v++],N=E%e,B=E/e|0;if(!(g[E]>=8))for(let[O,J]of[[1,0],[-1,0],[0,1],[0,-1]]){let ee=N+O,te=B+J;if(ee<0||te<0||ee>=e||te>=e)continue;let V=te*e+ee;g[V]===255&&(g[V]=g[E]+1,m[T++]=V)}}}let w=[],_=[];for(let v=0;v<e*e;v++)f[v]||(w.push(o[v]),_.push(i[v]));let S=v=>Ze(w,v),I=S(.07),k=S(.9),$=S(.35),M=S(.72),j=Ze(_,.85),Y=Ze(_,.5);for(let v=0;v<e*e;v++){if(f[v]){l[v]=g[v]<=Math.max(2,Math.round(6*e/512))?z.SHALLOW:z.DEEP;continue}let T=o[v],E=i[v];h[v]?T<I?l[v]=z.BEACH:T>k?l[v]=z.ROCK:E>j&&T<$?l[v]=z.SWAMP:E>Y?l[v]=z.FOREST:l[v]=z.GRASS:l[v]=z.SWAMP}let F=(v,T)=>v<0||T<0||v>=e||T>=e?z.DEEP:l[T*e+v],y=v=>v===z.DEEP||v===z.SHALLOW,A=(v,T,E,N)=>{for(let B=-E;B<=E;B++)for(let O=-E;O<=E;O++)O*O+B*B<=E*E&&!y(F(v+O,T+B))&&(l[(T+B)*e+v+O]=N)},R=[];for(let v=0;v<e*e;v++)!f[v]&&h[v]&&o[v]>M&&l[v]!==z.ROCK&&R.push(v);let L=R.length?t.pick(R):d,H={x:L%e,y:L/e|0},G=[];{let v=new Set,T=H.x,E=H.y;for(let N=0;N<e*4;N++){G.push([T,E]),v.add(E*e+T);let B=null,O=1/0;for(let[J,ee]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let te=T+J,V=E+ee;if(te<1||V<1||te>=e-1||V>=e-1)continue;let _e=V*e+te;if(v.has(_e))continue;let ve=o[_e]+t.next()*.002;ve<O&&(O=ve,B=[te,V])}if(!B||([T,E]=B,y(F(T,E))))break}for(let[N,B]of G)y(F(N,B))||(l[B*e+N]=z.FRESH),e>=128&&!y(F(N+1,B))&&(l[B*e+N+1]=z.FRESH);A(H.x,H.y,Math.max(1,Math.round(3*Math.sqrt(e/512))),z.FRESH)}let W=null;if(t.chance(.75)){let v=R.filter(E=>Math.hypot(E%e-H.x,(E/e|0)-H.y)>e*.3),T=v.length?v:[];if(T.length){let E=t.pick(T);W={x:E%e,y:E/e|0},A(W.x,W.y,Math.max(1,Math.round(4*Math.sqrt(e/512))),z.FRESH)}}let q={seed:s,N:e,height:o,terrain:l,at:F,isSea:y,patches:[],fires:[],shelters:[],bodies:[],spring:H,pond:W,river:G,beaches:[]};for(let v=0;v<e*e;v++)if(l[v]===z.BEACH&&g[v]===0){let T=v%e,E=v/e|0;(y(F(T+1,E))||y(F(T-1,E))||y(F(T,E+1))||y(F(T,E-1)))&&q.beaches.push(v)}return Hs(q),Ys(q,t),q}function Hs(s){let{N:e,terrain:t}=s,n=b.cell,a=Math.ceil(e/n),r=new Float32Array(a*a);for(let o=0;o<a;o++)for(let i=0;i<a;i++){let l=0,c=0;for(let u=o*n;u<Math.min(e,o*n+n);u++)for(let p=i*n;p<Math.min(e,i*n+n);p++){let d=xt[t[u*e+p]];d!==1/0&&(l++,c+=d)}r[o*a+i]=l>=n*n/4?c/l:1/0}s.cells=a,s.cellCost=r}function Ys(s,e){let{N:t,at:n,isSea:a}=s,r=Math.min(1,Math.sqrt(t*t/(512*512))*1.2),o=t/512,i=(d,h)=>Math.max(h,Math.round(d*Math.sqrt(o))),l=d=>(d.id=s.patches.length,s.patches.push(d),d);l({kind:"water",label:"spring",x:s.spring.x,y:s.spring.y,ax:s.spring.x,ay:s.spring.y,r:i(4,2),amount:1/0,max:1/0,regen:0,dots:[]}),s.pond&&l({kind:"water",label:"pond",x:s.pond.x,y:s.pond.y,ax:s.pond.x,ay:s.pond.y,r:i(5,2),amount:1/0,max:1/0,regen:0,dots:[]});let c=Math.max(Math.round(30*Math.sqrt(o)),Math.round(t/12));for(let d=c;d<s.river.length-4;d+=c){let[h,m]=s.river[d];l({kind:"water",label:"stream",x:h,y:m,ax:h,ay:m,r:i(3,1),amount:1/0,max:1/0,regen:0,dots:[]})}let u=(d,h,m)=>{for(let f=-m;f<=m;f++)for(let g=-m;g<=m;g++)if(a(n(d+g,h+f)))return!0;return!1},p=(d,h,m)=>{let f=null,g=1/0;for(let w=-m;w<=m;w++)for(let _=-m;_<=m;_++){let S=n(d+_,h+w);!a(S)&&_*_+w*w<g&&(g=_*_+w*w,f=[d+_,h+w])}return f};for(let[d,h]of Object.entries(de)){let m=h.fixedCount?h.count:Math.max(1,Math.round(h.count*r)),f=0;for(let g=0;g<6e3&&f<m;g++){let w=e.int(3,t-4),_=e.int(3,t-4);if(!h.biomes.includes(n(w,_))||h.nearSea&&!u(w,_,i(4,2)))continue;let S=w,I=_;if(a(n(w,_))){let Y=p(w,_,i(6,3));if(!Y)continue;[S,I]=Y}if(s.patches.some(Y=>{let F=Math.hypot(Y.x-w,Y.y-_);return F<i(8,3)||Y.kind===d&&F<(h.fixedCount?t*.25:i(28,8))}))continue;let $=Math.max(1,Math.round(e.int(3,5)*Math.sqrt(o))),M=[];for(let Y=0;Y<40&&M.length<Math.min(h.max,12);Y++){let F=e.int(-$,$),y=e.int(-$,$);if(F*F+y*y>$*$)continue;let A=n(w+F,_+y);(h.biomes.includes(A)||!a(A)&&A!==z.FRESH&&!h.biomes.includes(z.SHALLOW))&&M.push([w+F,_+y])}M.length||M.push([w,_]);let j=l({kind:d,label:h.label,item:h.item,x:w,y:_,ax:S,ay:I,r:$,amount:h.max,max:h.max,regen:h.regen?h.max/h.regen:0,dots:M});d==="mushrooms"&&e.chance(.4)&&(j.poisonous=!0,j.item="toadstools"),f++}}}function un(s,e,t,n,a){e=Math.round(e),t=Math.round(t);for(let r=-n;r<=n;r++)for(let o=-n;o<=n;o++)if(a(s.at(e+o,t+r)))return!0;return!1}var et=(s,e,t,n=3)=>un(s,e,t,n,a=>a===z.FRESH),tt=(s,e,t,n=3)=>un(s,e,t,n,a=>a===z.DEEP||a===z.SHALLOW),Ks=["east","south-east","south","south-west","west","north-west","north","north-east"];function me(s,e){let t=Math.atan2(e,s);return Ks[(Math.round(t/(Math.PI/4))+8)%8]}function nt(s,e,t){return xt[s.at(Math.round(e),Math.round(t))]!==1/0}var st=1;function pn(s){st=Math.max(st,s)}function mn(s,e,t,n,a){let r={};for(let c of De)r[c]=Math.round((s.range(1,10)+s.range(1,10))/2);let o=$t.filter(c=>!a.has(c)),i=o.length?s.pick(o):`${s.pick($t)} ${st}`,l=s.int(0,359);return{id:st++,name:i,alive:!0,x:e,y:t,px:e,py:t,colors:{head:s.pick(cn),body:`hsl(${l} 70% 55%)`,legs:`hsl(${(l+s.int(120,240))%360} 35% 32%)`},traits:r,goal:s.pick(ln),backstory:dn(s),arrived:n,needs:{hunger:s.range(20,40),thirst:s.range(15,35),energy:s.range(55,80),health:s.range(80,100),warmth:80,social:50,purpose:50},inv:{},places:new Map,everSeen:new Set,explored:null,biomesSeen:new Set,log:[],decisions:[],turn:null,turnNo:0,waitingSince:null,status:"arriving",home:null,flags:{},rel:new Map,band:null,mem:{diary:[],lessons:[],opinions:new Map},lastConsolidated:n,said:[],speech:null,whisper:null,chat:[],nextTurnAt:n+s.int(0,4)}}function Mt(s){let{energy:e,health:t}=s.needs,n=0;e<20?n-=3:e<40?n-=2:e<60?n-=1:e>85?n+=2:e>70&&(n+=1),t<30?n-=3:t<60&&(n-=1),n+=(s.traits.agility-5)/2.5;let a=b.baseBudget+Math.round(n*b.baseBudget/10);return Math.max(b.minBudget,Math.min(b.maxBudget,a))}function je(s){return 6+Math.floor(s.traits.strength/2)+(s.inv.basket?6:0)}function We(s){let e=0;for(let[t,n]of Object.entries(s))xe.has(t)||(e+=n);return e}function Pe(s){let e=[];for(let t of De){let n=s.traits[t];n<=3?e.push(Ue[t][0]):n>=7&&e.push(Ue[t][1])}return e.length?e.join(", "):"ordinary in every way"}var $e=(s,e)=>e[Math.min(e.length-1,Math.floor(s/(100/e.length)))];function Me(s){return{hunger:$e(s.hunger,["full","peckish","hungry","very hungry","starving (critical)"]),thirst:$e(s.thirst,["not thirsty","a bit thirsty","thirsty","very thirsty","desperately thirsty (critical)"]),energy:$e(s.energy,["exhausted","tired","a bit tired","rested","full of energy"]),health:$e(s.health,["near death","badly hurt","hurt","bruised","healthy"]),warmth:$e(s.warmth,["freezing","cold","chilly","comfortable","warm"]),social:$e(s.social,["very lonely","lonely","fine alone","content","socially fulfilled"]),purpose:$e(s.purpose,["lost and aimless","restless","so-so about my goal","making progress","fulfilled"])}}var fn={water:1.2,flint:1,berries:.7,coconuts:.6,shellfish:.6,fish:.6,roots:.5,eggs:.5,herbs:.6,wood:.5,fibre:.5,stone:.4,mushrooms:.4,flowers:.3};function at(s,e,t,n){let a=s.places.get(e.id);if(a&&a.lie&&Math.floor(e.amount)<=1&&n.lieDiscovered&&n.lieDiscovered(s,a.toldBy,e),s.places.set(e.id,{id:e.id,seen:t,amount:Math.floor(e.amount)}),!a&&!s.everSeen.has(e.id)){s.everSeen.add(e.id);let r=(fn[e.kind]||.3)*(e.kind==="flint"?.9:.5);e.kind==="water"&&[...s.everSeen].some(i=>i!==e.id&&n.world.patches[i].label===e.label)||P(s,t,`found ${/s$/.test(e.label)?"":"a "}${e.label}`,r),e.kind==="flint"&&!n.flintFound&&(n.flintFound=!0,n.emit("discovery",`${s.name} found the island's flint`,s))}if(s.places.size>b.memoryPlaces){let r=null,o=1/0;for(let i of s.places.values()){let l=n.world.patches[i.id],c=(fn[l.kind]||.3)-(t-i.seen)/400+(i.seen===t?10:0);c<o&&(o=c,r=i.id)}s.places.delete(r)}}function P(s,e,t,n=.3,a=null){s.log.push(a?{tick:e,text:t,imp:n,...a}:{tick:e,text:t,imp:n}),s.log.length>b.historyCap&&s.log.shift()}function rt(s){let e=b.dayTicks;return s<6?"just now":s<e/6?"recently":s<e?"earlier today":s<2*e?"yesterday":`${Math.floor(s/e)} days ago`}var St=class{constructor(){this.k=[],this.v=[]}get size(){return this.k.length}push(e,t){let n=this.k,a=this.v,r=n.length;for(n.push(e),a.push(t);r>0;){let o=r-1>>1;if(n[o]<=e)break;n[r]=n[o],a[r]=a[o],r=o}n[r]=e,a[r]=t}pop(){let e=this.k,t=this.v,n=e[0],a=t[0],r=e.pop(),o=t.pop();if(e.length){let i=0,l=e.length;for(;;){let c=2*i+1;if(c>=l||(c+1<l&&e[c+1]<e[c]&&c++,e[c]>=r))break;e[i]=e[c],t[i]=t[c],i=c}e[i]=r,t[i]=o}return[n,a]}};function gn(s,e,t){let n=s.cells,a=s.cellCost;for(let r=0;r<=3;r++)for(let o=-r;o<=r;o++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(o))!==r)continue;let l=e+i,c=t+o;if(!(l<0||c<0||l>=n||c>=n)&&a[c*n+l]!==1/0)return c*n+l}return-1}var Js=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[-1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,-1,Math.SQRT2]];function ot(s,e,t,n){let a=s.cells,r=b.cell,o=s.cellCost,i=new Float64Array(a*a).fill(1/0),l=new Int32Array(a*a).fill(-1),c=gn(s,Math.floor(e/r),Math.floor(t/r)),u={dist:i,prev:l,start:c,sx:e,sy:t,world:s};if(c<0)return u;i[c]=0;let p=new St;for(p.push(0,c);p.size;){let[d,h]=p.pop();if(d>i[h])continue;if(d>n)break;let m=h%a,f=h/a|0;for(let[g,w,_]of Js){let S=m+g,I=f+w;if(S<0||I<0||S>=a||I>=a)continue;let k=I*a+S,$=o[k];if($===1/0||g&&w&&(o[f*a+S]===1/0||o[I*a+m]===1/0))continue;let M=d+_*r*($+o[h])*.5;M<i[k]&&(i[k]=M,l[k]=h,p.push(M,k))}}return u}function Se(s,e,t){let{world:n}=s,a=n.cells,r=b.cell,o=gn(n,Math.floor(e/r),Math.floor(t/r));if(o<0||s.dist[o]===1/0)return null;let i=[];for(let p=o;p>=0&&(i.push(p),p!==s.start);p=s.prev[p]);i.reverse();let l=[[s.sx,s.sy]],c=[0];for(let p=1;p<i.length;p++){let d=i[p];l.push([d%a*r+r/2,(d/a|0)*r+r/2]),c.push(s.dist[d])}let u=s.dist[o];return l.push([e,t]),c.push(u),{points:l,dists:c,dist:u,cost:Math.max(1,Math.ceil(u/b.pxPerPoint))}}function yn(s,e){let t=e*b.pxPerPoint,n=0;for(;n+1<s.points.length&&s.dists[n+1]<=t;)n++;if(n===0)return null;let a=s.points.slice(0,n+1);return{points:a,end:a[a.length-1],cost:Math.max(1,Math.ceil(s.dists[n]/b.pxPerPoint))}}function wn(s,e){if(s.length===1)return s[0];let t=0,n=[];for(let r=1;r<s.length;r++){let o=Math.hypot(s[r][0]-s[r-1][0],s[r][1]-s[r-1][1]);n.push(o),t+=o}let a=t*Math.max(0,Math.min(1,e));for(let r=0;r<n.length;r++){if(a<=n[r]||r===n.length-1){let o=n[r]?Math.min(1,a/n[r]):1,i=s[r],l=s[r+1];return[i[0]+(l[0]-i[0])*o,i[1]+(l[1]-i[1])*o]}a-=n[r]}return s[s.length-1]}var Be=(s,e,t)=>Math.max(e,Math.min(t,s)),Qs=s=>Be(s,0,100)/100;function se(s,e){let t=typeof e=="number"?e:e.id,n=s.rel.get(t);return n||(n={aff:0,trust:50,met:null},s.rel.set(t,n)),n}function X(s,e,t,n=0){let a=se(s,e);return a.aff=Be(a.aff+t,-100,100),a.trust=Be(a.trust+n,0,100),a}function ge(s,e){let t=s.rel.get(e.id);if(!t)return"a stranger";let n=t.aff,a=n>=60?"a close friend":n>=25?"a friend":n>=5?"someone I like":n>-10?"someone I barely know":n>-40?"someone I dislike":"my enemy";return t.trust<25?a+=" I don't trust":t.trust>75&&n>0&&(a+=" I trust"),a}var Vs=["Driftwood","Salt","Coral","Lantern","Gull","Tide","Ember","Reef","Palm","Shell","Storm","Flint"],Xs=["Crew","Band","Circle","Kin","Camp","Company","Watch","Clan"];function le(s,e){return e.band!=null&&s.bands.find(t=>t.id===e.band)||null}function Ae(s,e){return s.band!=null&&s.band===e.band}function Ee(s,e){return s.sims.filter(t=>t.alive&&t.band===e.id)}function Zs(s){let e=new Set(s.bands.map(a=>a.name)),t;for(let a=0;a<40&&(t=`the ${s.rng.pick(Vs)} ${s.rng.pick(Xs)}`,!!e.has(t));a++);let n={id:s.nextBandId++,name:t,leader:null,founded:s.tick};return s.bands.push(n),n}function bn(s,e){let t=Ee(s,e);if(!t.length){e.leader=null;return}let n=t[0],a=-1/0;for(let r of t){let o=0;for(let i of t)i!==r&&(o+=se(i,r).aff);o>a&&(a=o,n=r)}if(e.leader!==n.id){let r=e.leader;e.leader=n.id,r!=null&&t.length>1&&s.emit("band",`${n.name} now leads ${e.name}`,n)}}function _n(s,e,t){let n=le(s,e)||le(s,t),a=!n;n||(n=Zs(s),n.leader=e.id);for(let r of[e,t])r.band!==n.id&&(le(s,r)&&Oe(s,r,"joined another band"),r.band=n.id);for(let r of s.world.patches)r.claim&&r.claim.band==null&&(r.claim.sim===e.id||r.claim.sim===t.id)&&(r.claim.band=n.id);for(let r of Ee(s,n))r.goal.id==="leader"&&r.id===n.leader&&(r.needs.purpose=Math.min(100,r.needs.purpose+30));return bn(s,n),{band:n,fresh:a}}function Oe(s,e,t){let n=le(s,e);if(!n)return;e.band=null,P(e,s.tick,`left ${n.name} (${t})`,.8),s.emit("band",`${e.name} left ${n.name}`,e);let a=Ee(s,n);if(a.length<=1){for(let r of a)r.band=null,P(r,s.tick,`${n.name} broke up`,.7);s.bands=s.bands.filter(r=>r!==n),s.emit("band",`${n.name} broke up`,e)}else bn(s,n)}function ae(s,e){return!!e.claim&&(e.claim.band!=null?s.band===e.claim.band:e.claim.sim===s.id)}function ze(s,e){return e.claim?s.sims.filter(t=>t.alive&&ae(t,e)):[]}function pe(s,e){if(!e.claim)return null;if(e.claim.band!=null){let n=s.bands.find(a=>a.id===e.claim.band);if(n)return n.name}let t=s.sims.find(n=>n.id===e.claim.sim);return t?t.name:"someone"}function lt(s,e){return s.world.patches.filter(t=>ae(e,t))}function it(s,e,t){return s.world.patches.find(n=>n.claim&&ae(e,n)&&!ae(t,n)&&Math.hypot(t.x-n.ax,t.y-n.ay)<=n.r+Q(4))||null}var ea=s=>!(s.turn&&s.turn.cur&&s.turn.cur.st.type==="sleep");function At(s,e,t,n,a){let r=s.tick,o=pe(s,t),i=ze(s,t).filter(l=>ea(l)&&Math.hypot(l.x-e.x,l.y-e.y)<=b.viewRadius);P(e,r,`took ${a} ${n} from ${o}'s ${t.label}${i.length?` while ${i[0].name} watched`:""}`,i.length?.7:.5);for(let l of i){X(l,e,-12,-10),l.flags.sawPoach=l.flags.sawPoach||{};let c=l.flags.sawPoach[e.id]??-1e9;l.flags.sawPoach[e.id]=r,!(r-c<40)&&(P(l,r,`saw ${e.name} take ${n} from our ${t.label}`,.8),l.turn&&l.turn.cur&&!["attack","driveoff","steal"].includes(l.turn.cur.st.type)&&s.interrupt(l,`${e.name} is taking from our ${t.label}`))}i.length&&r-(t.claim.lastPoachEvent??-1e9)>60&&(t.claim.lastPoachEvent=r,s.emit("claim",`${e.name} took ${n} from ${o}'s ${t.label} under ${i[0].name}'s nose`,e))}function vn(s,e,t,n){let a=s.tick,r=s.rng,o=u=>s.sims.filter(p=>p!==u&&p.alive&&Ae(p,u)&&Math.hypot(p.x-u.x,p.y-u.y)<Q(15)).length,i=u=>u.traits.strength+(u.inv.spear?3:0)+o(u)*2+u.needs.health/25,l=Be(.5+(i(e)+2-i(t))*.07-(t.traits.courage-5)*.06-(t.needs.hunger>80?.25:0)+(se(t,e).aff>20?.2:0),.1,.92),c=pe(s,n);return r.chance(l)?(t.flags.warned=t.flags.warned||{},t.flags.warned[n.id]=a,X(t,e,-15,-10),X(e,t,-5),P(e,a,`drove ${t.name} off our ${n.label}`,.8),P(t,a,`${e.name} drove me off ${c}'s ${n.label}`,.9),s.emit("claim",`${e.name} drove ${t.name} off ${c}'s ${n.label}`,e),t.turn&&s.interrupt(t,`${e.name} drove me off the ${n.label}`),{left:!0}):(P(e,a,`${t.name} refused to leave our ${n.label}`,.8),P(t,a,`refused to leave the ${n.label} when ${e.name} told me to`,.85),s.emit("claim",`${t.name} refused to leave ${c}'s ${n.label}, and ${e.name} fought for it`,e),dt(s,e,t,2),{left:!1})}function ct(s,e){return e.home?e.home:e.band==null?null:s.world.shelters.find(t=>{let n=s.sims.find(a=>a.id===t.owner);return n&&n.band===e.band})||null}var ta={flint:6,spear:8,basket:6,fish:3,eggs:3,coconuts:3,shellfish:2,berries:2,mushrooms:2,roots:1,herbs:3,flowers:1,wood:1,fibre:1,stone:1,toadstools:0},ue=s=>ta[s]??1;function na(s){if(s.flowers)return"flowers";let e=Object.keys(s).filter(n=>s[n]>0&&ne[n]&&n!=="toadstools");return e.length?e.sort((n,a)=>ue(a)-ue(n))[0]:Object.keys(s).filter(n=>s[n]>0&&!xe.has(n))[0]||null}function sa(s,e,t){let n=Object.entries(s.inv).filter(([u,p])=>p>0&&!xe.has(u)).sort((u,p)=>p[1]-u[1]);if(!n.length)return null;let a=Object.entries(e.inv).filter(([u,p])=>p>0&&!xe.has(u)&&!s.inv[u]);if(!a.length)return null;let r=u=>ue(u)+(ne[u]&&u!=="toadstools"?t.hunger/25:0)+(u==="flint"&&s.goal.id==="hoarder"?5:0);a.sort((u,p)=>r(p[0])-r(u[0]));let[o]=a[0],[i,l]=n[0];if(i===o||l<2)return null;let c=Math.min(l-1,Math.max(1,Math.round(ue(o)/Math.max(1,ue(i)))));return r(o)<ue(i)*c+1?null:{give:i,giveN:c,get:o,getN:1}}function aa(s,e,t){let n=s.world,a=null,r=-1/0;for(let o of e.places.values()){if(t.places.has(o.id))continue;let i=n.patches[o.id];if(i.kind!=="water"&&o.amount<=0)continue;let l=i.kind==="water"?2+t.needs.thirst/30:de[i.kind]&&ne[i.item]?1+t.needs.hunger/40:i.kind==="flint"?1.5:.5;l-=(s.tick-o.seen)/400,l>r&&(r=l,a=o)}return a}function ra(s,e,t){for(let n of e.places.values()){let a=s.world.patches[n.id];if(!(a.kind==="water"||t.places.has(n.id))&&n.amount<=1&&ne[a.item])return n}return null}function kn(s,e,t,n){let a=[],r=t.needs,o=s.traits,i=s.goal.id,l=(100-r.social)/60,c=e.sims.filter(d=>d!==s&&d.alive).map(d=>({o:d,d:Math.hypot(d.x-t.x,d.y-t.y)})).filter(d=>d.d<=b.viewRadius).sort((d,h)=>d.d-h.d),u=c.filter(d=>d.d<=b.talkRange).slice(0,2);for(let{o:d}of u){let h=se(s,d),m=d.turn&&d.turn.cur&&d.turn.cur.st.type==="sleep",f=d.name.toLowerCase(),g=Ae(s,d),w=h.aff/100,_=e.tick-(h.lastTalk??-1e9);if(!m&&_>12){let I=aa(e,s,d),k=I?` and tell them about the ${he(e.world.patches[I.id],s)}`:"";a.push(n("talk",`talk-${f}`,`talk with ${d.name}${k}`,1,.35+o.sociability*.07+l+(i==="leader"?.3:0)+(h.met==null?.4:0)+(I?.3:0)-(_<60?.6:0),{target:d.id,place:I?I.id:null},F=>{F.needs.social=Math.min(100,F.needs.social+15)}));let $=!g&&h.aff<=0&&o.generosity<=5?ra(e,s,d):null;if($){let F=e.world.patches[$.id];a.push(n("lie",`lie-${f}`,`lie to ${d.name}: say the ${he(F,s)} (picked clean) is full`,1,.1+(10-o.generosity)*.05-w+(o.temper>=7?.2:0),{target:d.id,place:$.id}))}let M=na(t.inv);M&&!(ne[M]&&r.hunger>60)&&a.push(n("gift",`give-${f}`,`give ${d.name} 1 ${Z(M,s)}`,1,.15+o.generosity*.06+(M==="flowers"?.3:0)+(i==="protector"&&g?.5:0)+(i==="leader"?.2:0)+(h.aff<-30?-1:0)+(ne[M]&&d.needs.hunger>70?.6:0),{target:d.id,item:M},F=>{F.inv[M]--}));let j=e.tick-(h.lastOffer??-1e9)>b.dayTicks/4?sa(s,d,r):null;if(j&&a.push(n("trade",`trade-${f}`,`offer ${d.name} ${j.giveN} ${Z(j.give,s)} for 1 ${Z(j.get,s)}`,1,.3+(i==="trader"?1.2:0)+(ne[j.get]?r.hunger/100:0)+(j.get==="flint"&&i==="hoarder"?1:0)+(h.trust-50)/100,{target:d.id,deal:j},F=>{F.inv[j.give]-=j.giveN,F.inv[j.get]=(F.inv[j.get]||0)+1})),!g&&!(s.band!=null&&d.band!=null)&&e.tick-(h.lastOffer??-1e9)>b.dayTicks/4){let F=le(e,s);a.push(n("ally",`ally-${f}`,F?`ask ${d.name} to join ${F.name}`:`propose an alliance with ${d.name}`,2,.2+Et(e,s)*(.5+Qs(r.hunger))+(i==="leader"?1.2:0)+(i==="protector"?.6:0)+Math.max(0,h.aff)/60+(o.sociability-5)*.06,{target:d.id}))}if(d.turn&&d.turn.cur&&["craft","gather"].includes(d.turn.cur.st.type)){let F=d.turn.cur.st.type==="craft"?"with their building":"gather";a.push(n("help",`help-${f}`,`help ${d.name} ${F}`,2,.3+w+(g?.5:0)+(i==="protector"?.4:0)+o.generosity*.03,{target:d.id},y=>{y.needs.social=Math.min(100,y.needs.social+10)}))}}let S=g?null:it(e,s,d);if(S&&!m){let I=s.band!=null?"our":"my";a.push(n("driveoff",`drive-off-${f}`,`drive ${d.name} off ${I} ${he(S,s)}`,2,.5+o.courage*.05+o.temper*.04+(ne[S.item]?.4:0)+(i==="protector"||i==="leader"||i==="hoarder"?.3:0)-Math.max(0,w)*1.2,{target:d.id,patch:S.id}))}if(!g){let I=Object.keys(d.inv).filter(k=>d.inv[k]>0).sort((k,$)=>ue($)-ue(k))[0];I&&h.aff<=10&&a.push(n("steal",`steal-${f}`,`steal ${Z(I,s)} from ${d.name}${m?" while they sleep":""}`,2,-.1+(10-o.generosity)*.05+(i==="hoarder"?.4:0)+(m?.5:0)-w-(o.courage<4?.3:0),{target:d.id,item:I})),(h.aff<-15||h.trust<20||o.temper>=8&&h.aff<=5)&&a.push(n("attack",`attack-${f}`,`attack ${d.name}${t.inv.spear?" with my spear":""}`,3,-.6+o.temper*.08+o.courage*.03+(h.aff<-40?.9:0)+(h.trust<20?.3:0)-(m?.2:0)-Math.max(0,w),{target:d.id}))}}let p=c.filter(d=>d.d>b.talkRange).map(d=>{let h=it(e,s,d.o);return{...d,intruding:h,s:l+(i==="leader"||i==="trader"?.3:0)+se(s,d.o).aff/80-d.d/80+(h?1+o.courage*.05:0)}}).sort((d,h)=>h.s-d.s).slice(0,2);for(let{o:d,d:h,s:m,intruding:f}of p){let g=Math.max(1,Math.ceil(h/b.pxPerPoint));if(g>t.left)continue;let w=f?`, who is at ${s.band!=null?"our":"my"} ${he(f,s)}`:"";a.push(n("approach",`go-to-${d.name.toLowerCase()}`,`walk over to ${d.name}${w}, ${Math.round(h)} px ${me(d.x-t.x,d.y-t.y)} (${ge(s,d)})`,g,.1+m,{target:d.id},_=>{_.x=d.x,_.y=d.y}))}return a}function Et(s,e){let t=0,n=0;for(let r of e.places.values()){let o=s.world.patches[r.id];o.kind!=="water"&&(t++,o.claim&&!ae(e,o)&&n++)}let a=e.flags.warned&&Object.values(e.flags.warned).some(r=>s.tick-r<b.dayTicks)?.5:0;return Math.min(1,(t?n/t*2:0)+a)}function dt(s,e,t,n=0){let a=s.rng,r=s.tick,o=m=>s.sims.filter(f=>f!==m&&f.alive&&Ae(f,m)&&Math.hypot(f.x-m.x,f.y-m.y)<Q(15)).length,i=(m,f)=>m.traits.strength+(m.inv.spear?3:0)+o(m)*2+m.needs.health/25+(f&&m.turn&&m.turn.cur&&m.turn.cur.st.type==="sleep"?-4:0)+a.range(0,6),l=i(e,!1)+n,c=i(t,!0),[u,p]=l>=c?[e,t]:[t,e],d=12+a.range(0,14)+(u.inv.spear?10:0);p.needs.health-=d,u.needs.health-=a.range(0,6),p.lastHarm=`a fight with ${u.name}`,X(t,e,-60,-50),X(e,t,-15),P(e,r,`attacked ${t.name} and ${u===e?"won":"lost"}`,.95),P(t,r,`${e.name} attacked me; I ${u===t?"fought them off":"was beaten"}`,1),Ae(e,t)&&Oe(s,t,`${e.name} attacked me`);let h=null;u===e&&(h=Object.keys(t.inv).filter(m=>t.inv[m]>0).sort((m,f)=>ue(f)-ue(m))[0]||null,h&&(t.inv[h]--,t.inv[h]||delete t.inv[h],e.inv[h]=(e.inv[h]||0)+1));for(let m of s.sims)!m.alive||m===e||m===t||Math.hypot(m.x-e.x,m.y-e.y)>b.viewRadius||m.turn&&m.turn.cur&&m.turn.cur.st.type==="sleep"||(X(m,e,Ae(m,e)?-5:-20,-15),X(m,t,5),P(m,r,`saw ${e.name} attack ${t.name}`,.8));return s.emit("fight",`${e.name} attacked ${t.name}${u===e?h?` and took ${h}`:" and won":", who fought back and won"}`,e),p.needs.health<=0&&s.kill(p,`wounds from ${u.name}`,u),t.alive&&t.turn&&!(t.turn.cur&&t.turn.cur.st.type==="sleep")&&s.interrupt(t,`${e.name} attacked me`),t.alive&&t.turn&&t.turn.cur&&t.turn.cur.st.type==="sleep"&&s.interrupt(t,`woke up: ${e.name} attacked me`),{win:u,lose:p,loot:h}}function xn(s,e,t,n){let a=s.tick,r=s.rng;if(!t.inv[n])return{ok:!1,why:`${t.name} no longer had any ${n}`};let o=t.turn&&t.turn.cur&&t.turn.cur.st.type==="sleep",i=Be((o?.05:.35)+t.traits.wits*(o?.02:.05)-e.traits.agility*.03,.03,.9),l=Math.min(t.inv[n],n==="flint"||xe.has(n)?1:2);t.inv[n]-=l,t.inv[n]||delete t.inv[n],e.inv[n]=(e.inv[n]||0)+l,P(e,a,`stole ${l} ${n} from ${t.name}`,.8);let c=r.chance(i);return c?(X(t,e,-45,-50),P(t,a,`caught ${e.name} stealing my ${n}`,.95),s.emit("theft",`${t.name} caught ${e.name} stealing ${n}`,e),o&&s.interrupt(t,`woke up: ${e.name} was stealing from me`)):(t.flags.missing={item:n,tick:a},P(t,a,`some of my ${n} went missing`,.6)),{ok:!0,caught:c,n:l}}var fe=s=>Math.max(0,Math.min(100,s))/100;function Rt(s,e){return{home:ct(e,s),x:s.x,y:s.y,inv:{...s.inv},needs:{...s.needs},budget:s.turn?s.turn.budget:0,left:s.turn?s.turn.budget:0,steps:[],tickAt:e.tick}}function he(s,e){return s.kind==="mushrooms"&&s.poisonous&&e.traits.wits>=6?"toadstools (poisonous)":s.label}function $n(s,e,t){let n=s.goal.id;switch(e){case"wood":return .45+(n==="builder"?1:0)+(n==="firekeeper"?.7:0)+(s.home?-.2:0);case"fibre":return .4+(n==="builder"?.9:0)+(n==="toolmaker"?.5:0);case"stone":return .3+(n==="builder"?.8:0);case"flint":return .6+(n==="hoarder"?1.6:0)+(n==="toolmaker"?.9:0)+(n==="firekeeper"?.6:0);case"herbs":return .3+(n==="healer"?1.3:0)+(t.health<60?.8:0);case"flowers":return .15+s.traits.sociability*.03;case"fish":return .5+fe(t.hunger)+(n==="fisher"?1.3:0);default:return .35+.8*fe(t.hunger)}}var oa=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");function oe(s,e,t,n,a,r,o){return{type:s,name:oa(e),label:t,cost:n,score:a,step:{...r,type:r.type||s,label:t,cost:n},project:o}}function Nt(s,e,t){let n=e.world,a=t.needs,r=s.traits,o=s.goal.id,i=[],l=e.hourAt(t.tickAt),c=l>=20||l<6,u=l>=18||l<6,p=[],d=[];for(let y of s.places.values()){let A=n.patches[y.id],R=Math.hypot(A.ax-t.x,A.ay-t.y);(R<=A.r+Q(3)?p:d).push({p:A,m:y,d:R})}if(!(a.thirst<b.drinkFrom))if(et(n,t.x,t.y,Math.round(Q(3)))){let y=p.find(A=>A.p.kind==="water");i.push(oe("drink","drink",`drink fresh water from the ${y?y.p.label:"stream"} (quenches thirst)`,1,3*fe(a.thirst)+.05,{},A=>{A.needs.thirst=Math.max(0,A.needs.thirst-45)}))}else a.thirst>=b.seawaterFrom&&tt(n,t.x,t.y,Math.round(Q(3)))&&i.push(oe("drinkSea","drink-seawater","drink salty seawater (quenches a little, hurts health)",1,2*fe(a.thirst)-r.wits*.12-.3,{},y=>{y.needs.thirst=Math.max(0,y.needs.thirst-25),y.needs.health-=8}));let h=je(s)-We(t.inv),m=lt(e,s).length,f=s.band!=null?"our":"my";for(let{p:y,m:A}of p){if(y.kind==="water")continue;let R=de[y.kind],L=Math.floor(A.amount),H=Z(y.item,s),G=ae(s,y);if((ne[y.item]||["flint","wood","fibre"].includes(y.kind))&&!y.poisonous&&!y.claim&&m<b.claimsPerBand){let N=s.band!=null?e.bands.find(O=>O.id===s.band):null,B=e.sims.some(O=>O!==s&&O.alive&&!(s.band!=null&&O.band===s.band)&&Math.hypot(O.x-t.x,O.y-t.y)<=b.viewRadius);i.push(oe("claim",`claim-${H}`,`claim the ${he(y,s)} for ${N?N.name:"myself"} (others must keep off)`,2,.15+(ne[y.item]?.35:0)+(o==="leader"||o==="hoarder"||o==="protector"?.4:0)+(10-r.generosity)*.04+(N?.3:0)+(A.amount<y.max/2?.3:0)+(B?.25:0)+fe(a.hunger)*.3-m*.2,{patch:y.id}))}if(G){let N=e.sims.find(O=>O.alive&&!ae(O,y)&&Math.hypot(O.x-y.ax,O.y-y.ay)<=b.viewRadius),B=Math.min(t.left,6);B>=2&&i.push(oe("guard",`guard-${H}`,`guard ${f} ${he(y,s)}${N?` (${N.name} is close)`:""}`,B,.05+(N?.9:0)+(o==="protector"?.5:0)+r.courage*.03+(L<y.max/3?.2:0),{patch:y.id}))}if(L<=0||R.needs&&!t.inv[R.needs])continue;let q="",v=0;if(y.claim&&!G){let N=ze(e,y).find(O=>Math.hypot(O.x-t.x,O.y-t.y)<=b.viewRadius&&!(O.turn&&O.turn.cur&&O.turn.cur.st.type==="sleep")),B=s.flags.warned&&e.tick-(s.flags.warned[y.id]??-1e9)<b.dayTicks/2;q=` (${pe(e,y)}'s${N?`, ${N.name} is watching`:""}${B?", they drove me off":""})`,v=(.3+(N?.4+(10-r.courage)*.05:0)+(B?1:0))*(a.hunger>=70?.1:1-.6*fe(a.hunger))}else G&&(q=` (${f}s)`.replace("mys","mine"));let T=he(y,s)+q,E=ne[y.item];if(E&&a.hunger>=b.eatFrom){let N=Math.max(1,Math.min(R.yield,L,Math.ceil(a.hunger/E.hunger))),B=y.poisonous&&r.wits>=6?-3:0;i.push(oe("forage",`eat-${H}`,`eat ${H} at the ${T} (fixes hunger)${R.risk?" (risky climb)":""}`,R.cost,2.6*fe(a.hunger)+.05+B-(R.risk?.3:0)-v,{patch:y.id},O=>{O.needs.hunger=Math.max(0,O.needs.hunger-E.hunger*N),O.needs.thirst=Math.max(0,O.needs.thirst-(E.thirst||0)*N)}))}if(h>0){let N=Math.min(R.yield,L,h);i.push(oe("gather",`gather-${H}`,`gather ${H} at the ${T} (+${N})`,R.cost,$n(s,y.kind,a)-(y.poisonous&&r.wits>=6?2:0)-v*1.5,{patch:y.id},B=>{B.inv[y.item]=(B.inv[y.item]||0)+N}))}}let g=n.fires.some(y=>y.ticks>0&&Math.hypot(y.x-t.x,y.y-t.y)<Q(12));for(let[y,A]of Object.entries(t.inv)){if(!A)continue;let R=ne[y];if(R&&a.hunger>=b.eatFrom){let L=Z(y,s),H=y==="toadstools"&&r.wits>=6?-3:0,G=g?`roast and eat ${L} by the fire (fixes hunger well, carrying ${A})`:`eat ${L} I carry (fixes hunger, ${A} left)`;i.push(oe("eat",g?`roast-${L}`:`eat-my-${L}`,G,1,2.4*fe(a.hunger)+(g?.3:0)+H,{item:y,cooked:g},W=>{W.inv[y]--,W.needs.hunger=Math.max(0,W.needs.hunger-R.hunger*(g?2:1)),W.needs.thirst=Math.max(0,W.needs.thirst-(R.thirst||0))}))}}t.inv.herbs&&a.health<90&&i.push(oe("herbs","chew-herbs","chew healing herbs (heals wounds)",1,(100-a.health)/40,{},y=>{y.inv.herbs--,y.needs.health=Math.min(100,y.needs.health+20)}));for(let[y,A]of Object.entries(ke)){if(!Object.entries(A.needs).every(([G,W])=>(t.inv[G]||0)>=W)||A.requires&&!t.inv[A.requires]||A.tool&&t.inv[y]||y==="fire"&&g||y==="shelter"&&(s.home||n.shelters.some(G=>Math.hypot(G.x-t.x,G.y-t.y)<Q(25))))continue;let R=.8;y==="spear"&&(R+=(o==="toolmaker"?1.2:0)+(o==="fisher"?1.3:0)),y==="basket"&&(R+=o==="toolmaker"?.8:-.1),y==="fire"&&(R=(u?1.6:.3)+(o==="firekeeper"?1.3:0)+(a.warmth<50?1:0)),y==="shelter"&&(R=1.4+(o==="builder"?2:0));let L=A.place?`build a ${A.label} here`:`make a ${A.label}`,H=Object.entries(A.needs).map(([G,W])=>`${W} ${G}`).join(", ");i.push(oe("craft",A.place?`build-${y}`:`make-${y}`,`${L} (uses ${H})`,A.cost,R,{recipe:y},G=>{for(let[W,q]of Object.entries(A.needs))G.inv[W]-=q;A.tool&&(G.inv[y]=1)}))}if(i.push(oe("rest","rest","rest a while (restores some energy)",2,(100-a.energy)/70,{},y=>{y.needs.energy=Math.min(100,y.needs.energy+10)})),c||a.energy<30){let y=t.home&&Math.hypot(t.home.x-t.x,t.home.y-t.y)<Q(8),A=(c?y?"sleep in my shelter until morning":"sleep here until morning":"take a long nap")+" (restores energy)",R=(c?2.2:1.4)+(100-a.energy)/100+(y?.6:0)+(g?.3:0);i.push(oe("sleep","sleep",A,t.left,R,{atHome:y},L=>{L.needs.energy=100}))}let w=ot(n,t.x,t.y,b.maxTripPoints*b.pxPerPoint),_=[];for(let{p:y,m:A,d:R}of d){let L=Se(w,y.ax,y.ay);if(!L)continue;let H=de[y.kind],G=Math.floor(A.amount),W=y.kind!=="water"&&G<=0;if(W&&!H.regen)continue;let q;y.kind==="water"?q=2.6*fe(a.thirst)+.1:ne[y.item]?q=(W?.3:1)*(2*fe(a.hunger)+.1):q=$n(s,y.kind,a)*(W?.2:.7),H&&H.needs&&!t.inv[H.needs]&&(q*=.2),y.claim&&!ae(s,y)&&a.hunger<70&&(q*=.6+.4*fe(a.hunger),s.flags.warned&&e.tick-(s.flags.warned[y.id]??-1e9)<b.dayTicks/2&&(q*=.3));let T=q/(1+L.cost/16),E=`${y.kind==="water"?y.label:Z(y.item,s)} ${me(y.ax-t.x,y.ay-t.y)}`,N=y.kind==="water"?" to drink (quenches thirst)":ne[y.item]?` to eat ${Z(y.item,s)} (fixes hunger)`:"",B=y.claim?ae(s,y)?` (${f}s)`.replace("mys","mine"):` (${pe(e,y)}'s)`:"",O=`${he(y,s)}${B}${N}${W?" (was empty)":""}`;if(L.cost<=t.left)_.push({kind:y.kind,o:oe("move",`go-${E}`,`walk to the ${O}`,L.cost,T,{path:L.points,patch:y.id},J=>{J.x=y.ax,J.y=y.ay})});else{if(t.left<3)continue;let J=yn(L,t.left);if(!J||J.cost<3)continue;let[ee,te]=J.end;_.push({kind:y.kind,o:oe("move",`go-${E}`,`head toward the ${O}, ${L.cost} pts away`,J.cost,T*.9,{path:J.points,patch:y.id},V=>{V.x=ee,V.y=te})})}}let S=t.home;if(S&&Math.hypot(S.x-t.x,S.y-t.y)>=Q(8)){let y=Se(w,S.x,S.y);if(y&&y.cost<=t.left){let A=S.owner===s.id?"my shelter":`${S.ownerName}'s shelter (my band's)`;_.push({kind:"home",o:oe("move","go-home",`walk home to ${A}, ${me(S.x-t.x,S.y-t.y)}`,y.cost,(u?1.8:.3)/(1+y.cost/10),{path:y.points},R=>{R.x=S.x,R.y=S.y})})}}for(let y of n.fires){if(y.ticks<=0||Math.hypot(y.x-s.x,y.y-s.y)>b.viewRadius||Math.hypot(y.x-t.x,y.y-t.y)<Q(10))continue;let A=Se(w,y.x,y.y);!A||A.cost>t.left||_.push({kind:"fire",o:oe("move",`go-fire-${y.ownerName}`,`walk to ${y.ownerName}'s campfire, ${me(y.x-t.x,y.y-t.y)}`,A.cost,(u?1+fe(100-a.warmth):.2)/(1+A.cost/10),{path:A.points},R=>{R.x=y.x,R.y=y.y})})}_.sort((y,A)=>A.o.score-y.o.score);let I={};for(let y of _)I[y.kind]=(I[y.kind]||0)+1,I[y.kind]<=2&&i.push(y.o);let k=[...s.places.values()].some(y=>n.patches[y.id].kind==="water"),$=Math.max(Q(24),Math.min(Q(64),t.left*b.pxPerPoint*.7));for(let[y,A]of[[0,-1],[1,0],[0,1],[-1,0]]){let R=t.x+y*$,L=t.y+A*$,H=!1;for(let v=0;v<6&&!H;v++)nt(n,R,L)?H=!0:(R-=y*$*.15,L-=A*$*.15);if(!H||Math.hypot(R-t.x,L-t.y)<Q(12))continue;let G=Se(w,R,L);if(!G||G.cost>t.left)continue;let W=!ia(s,n,R,L),q=.3+(o==="explorer"?1.3:0)+(W?.4:-.2)+(k?0:1.2*fe(a.thirst))-G.cost/30;i.push(oe("explore",`explore-${me(y,A)}`,W?"into unexplored land":"over land I have seen",G.cost,q,{path:G.points},v=>{v.x=R,v.y=L}))}b.social&&i.push(...kn(s,e,t,oe));for(let y=i.length-1;y>=0;y--)i[y].type!=="sleep"&&i[y].cost>t.left&&i.splice(y,1);i.sort((y,A)=>A.score-y.score);let M=i.slice(0,b.menuMax-1),j=i.slice(b.menuMax-1);if(b.shuffleMenu)for(let y=M.length-1;y>0;y--){let A=Math.floor(Math.random()*(y+1));[M[y],M[A]]=[M[A],M[y]]}let Y=oe("end","wait","end turn (wait and rest)",0,.15,{});M.push(Y);let F=new Map;for(let y of M){let A=(F.get(y.name)||0)+1;F.set(y.name,A),A>1&&(y.name=`${y.name}-${A}`)}return M.cut=j.map(y=>y.label),M}function Fe(s,e){if(s.type==="sleep"||s.type==="end"){e.steps.push(s.name),e.left=0;return}e.left-=s.cost,e.tickAt+=s.cost,s.project&&s.project(e),e.steps.push(s.name)}function Mn(s,e,t,n){if(n.type==="end"||n.type==="sleep")return[];let a={...t,inv:{...t.inv},needs:{...t.needs},steps:t.steps.slice()};return Fe(n,a),a.left<=0?[]:Nt(s,e,a).filter(o=>o.type!=="end"&&o.type!=="sleep").sort((o,i)=>i.score-o.score).slice(0,b.followUps)}function It(s,e,t){let n=b.exploreCell,a=Math.ceil(s.N/n),r=Math.max(0,Math.min(a-1,Math.floor(e/n)));return Math.max(0,Math.min(a-1,Math.floor(t/n)))*a+r}function ia(s,e,t,n){return!!(s.explored&&s.explored[It(e,t,n)])}var Tt=`You control one castaway on a small island. Each turn you pick actions one at a time from a menu until your action points run out.
Rules of thumb:
- Urgent needs (critical thirst or hunger) come before the life goal.
- If you are desperately thirsty and fresh water is here, drink first.
- If you are starving and food is here, eat first.
- Seawater quenches thirst but hurts your health.
- At night, sleep, ideally in a shelter or by a fire.
- Places you only remember may have changed since you saw them.
- Other castaways remember how you treat them. Friends share, help and defend each other.
- Act like your character: your traits, your life goal and your feelings about people matter.
Answer with the name of one option, exactly as written before the colon. If that option lists "then:" choices, add " then " and one of them: what you will do right after it.`;function ye(s,e){let t=s.hourAt(e),n=Math.floor(t),a=Math.floor((t-n)*60);return`${String(n).padStart(2,"0")}:${String(a).padStart(2,"0")}`}function Sn(s,e,t){let n=e.world,a=Me(t.needs),r=e.isNightAt(t.tickAt),o=[];o.push(`I am ${s.name}. ${s.backstory} I am ${Pe(s)}. My life goal: ${s.goal.text}.`);let i=le(e,s);if(i){let f=Ee(e,i).filter(g=>g!==s).map(g=>g.name);o.push(`I belong to ${i.name}${f.length?` with ${f.join(", ")}`:""}.${i.leader===s.id?" I lead it.":""}`)}o.push(""),o.push(`Now: day ${e.dayAt(t.tickAt)}, ${ye(e,t.tickAt)} (${r?"night":"day"}).`),o.push(`I am ${a.thirst}, ${a.hunger}, ${a.energy}, ${a.health}, ${a.warmth}, ${a.social}, ${a.purpose}.`);let l=t.needs,c=[];l.thirst>=80&&c.push("I am dying of thirst and must drink"),l.hunger>=80&&c.push("I am starving and must eat"),l.health<30&&c.push("I am badly hurt"),l.energy<15&&c.push("I am exhausted and must rest"),c.length&&o.push(`Urgent: ${c.join("; ")}.`);let u=Object.entries(t.inv).filter(([,f])=>f>0).map(([f,g])=>`${g} ${Z(f,s)}`);o.push(`Carrying: ${u.length?u.join(", "):"nothing"}.`),t.reply||o.push(`Points left this turn: ${t.left} of ${t.budget}.`);let p=s.mem;if(p.lessons.length){o.push(""),o.push("What I have learned:");for(let f of p.lessons)o.push(`- ${f.text}`)}p.diary.length&&o.push(`Last night I wrote: "${p.diary[p.diary.length-1].text}"`),s.whisper&&o.push(`A voice in my head told me: "${s.whisper.text}"`);let d=s.log.filter(f=>f.imp>=.7&&e.tick-f.tick<b.dayTicks/4&&!f.whisper).slice(-3);d.length&&o.push(`Just happened: ${d.map(f=>f.text).join("; ")}.`);let h=[...s.places.values()].map(f=>({m:f,p:n.patches[f.id]})).sort((f,g)=>Math.hypot(f.p.ax-t.x,f.p.ay-t.y)-Math.hypot(g.p.ax-t.x,g.p.ay-t.y)).slice(0,b.promptPlaces);o.push(""),o.push("I remember:"),h.length||o.push("- nothing yet, this place is new to me");for(let{m:f,p:g}of h){let w=Math.round(Math.hypot(g.ax-t.x,g.ay-t.y)),_=f.toldBy!=null?`, ${e.sims.find(j=>j.id===f.toldBy)?.name||"someone"} told me`:"",S=e.tick-f.seen,I=Math.floor(f.amount),k=g.kind==="water"?"":I<=0?", empty":`, ${I} left`,$=S<6?"":`, seen ${rt(S)}`,M=g.claim?ae(s,g)?s.band!=null?", ours":", mine":`, claimed by ${pe(e,g)}`:"";o.push(`- ${he(g,s)} ${w} px ${me(g.ax-t.x,g.ay-t.y)}${k}${M}${$}${_}`)}let m=e.sims.filter(f=>f!==s&&f.alive&&Math.hypot(f.x-s.x,f.y-s.y)<=b.viewRadius);o.push(""),o.push("Nearby:"),m.length||o.push("- no one");for(let f of m){let g=Ae(s,f)?", in my band":"",w=p.opinions.get(f.name);o.push(`- ${f.name}, ${Math.round(Math.hypot(f.x-s.x,f.y-s.y))} px ${me(f.x-s.x,f.y-s.y)}, ${f.status}; ${ge(s,f)}${g}${w?`. I think: ${w.text}`:""}`)}return o}function An(s){return s.map(e=>`- ${e.name}: ${e.label}${e.cost?` (${e.cost} pts)`:""}${e.next&&e.next.length?`; then: ${e.next.map(t=>t.name).join(", ")}`:""}`)}function En(s,e,t,n){let a=Sn(s,e,t);return a.push(""),a.push(`This turn so far: ${t.steps.length?t.steps.join(" \u2192 "):"nothing yet"}.`),a.push(""),a.push("Options:"),a.push(...An(n)),a.join(`
`)}function Rn(s,e,t,n,a){let r=Sn(s,e,{...t,reply:!0});return r.push(""),r.push(n),r.push(""),r.push("Options:"),r.push(...An(a)),r.join(`
`)}var Cn=(s,e,t)=>Math.max(e,Math.min(t,s));function ht(s,e=20){let t=String(s||"").split(`
`).map(a=>a.trim()).find(a=>a)||"";t=t.replace(/^[A-Z][a-z]+:\s*/,"").replace(/^["'“”‘’\s]+|["'“”‘’\s]+$/g,"").replace(/\*+/g,"");let n=t.split(/\s+/);return n.length>e&&(t=n.slice(0,e).join(" ")+"\u2026"),t}function la(s){let e=s.decider;return e?e.textBusy?e.textBusy():e.pending>e.parallel*2:!0}var ca=`You write the one line a castaway says out loud while doing something. Under 15 words. Speak to the other person directly, about what you are doing. Never describe yourself or list your traits. Use the person's name or "you", never "he" or "she". No quotes, no narration.

Examples:
Doing: telling Ambrose about the spring
Line: Ambrose, there's fresh water at the spring. Go before dark.
Doing: giving Thessaly 1 flowers
Line: Picked these by the meadow. They're for you, Thessaly.
Doing: offering Quill 2 wood for 1 fish
Line: Two good logs for one fish, Quill. Fair?
Doing: attacking Barnaby
Line: You stole from me, Barnaby. Never again!
Doing: chatting with Lucan
Line: Still alive, Lucan? This island is trying to kill us.`,Nn={talk:["Hey {t}. How are you holding up?","{t}! There's a {place} that way, worth a look.","Hard day, {t}. Have you found water?"],lie:["The {place}? Full of food, {t}. Go see.","Trust me, {t}, the {place} is loaded."],gift:["Here, {t}. Take these {item}.","For you, {t}. No strings."],trade:["{t}, a fair swap: my {item} for yours?","Let's trade, {t}."],ally:["Stick with me, {t}. We'll last longer together.","{t}, join us. Safer in numbers."],attack:["Get away from me, {t}!","You had this coming, {t}!"],accept:["Deal, {t}.","All right, {t}. I'm in."],refuse:["No thanks, {t}.","Not a chance, {t}."],help:["Let me give you a hand, {t}.","Two pairs of hands are better, {t}."],driveoff:["This {place} is ours, {t}. Move along.","Off our {place}, {t}. Now.","Find your own food, {t}."]};function Ge(s,e,t,n,a,r={}){if(!b.speech||!e.alive)return;let i=(p=>p[Math.floor(Math.random()*p.length)])(Nn[n]||Nn.talk).replace("{t}",t.name).replace("{place}",r.place||"spot").replace("{item}",r.item||"things"),l=e.needs.thirst>=80?" I am desperately thirsty.":e.needs.hunger>=80?" I am starving.":"",c=[{role:"system",content:ca},{role:"user",content:`Me: ${e.name}, ${Pe(e)}.${l}
${t.name} is ${ge(e,t)}.
Doing: ${a}
Line:`}],u=p=>{p=(ht(p)||i).replace(/\b(Ambrose|Thessaly|Quill|Barnaby|Lucan)\b/g,t.name).replace(new RegExp(`^${e.name}[,:!]\\s*`),"");let d=p.toLowerCase();Object.values(Ue).flat().filter(h=>d.includes(h)).length>=3&&(p=i),p||(p=i),p=p[0].toUpperCase()+p.slice(1),e.alive&&(e.speech={text:p,tick:s.tick,to:t.id},e.said.push({tick:s.tick,to:t.name,text:p}),e.said.length>b.historyCap&&e.said.shift(),P(e,s.tick,`said to ${t.name}: "${p}"`,.3),t.alive&&P(t,s.tick,`${e.name} said: "${p}"`,.35))};if(la(s)||!s.decider.text){u(i);return}s.decider.text({simId:e.id,what:`speaking to ${t.name}`,messages:c,maxTokens:b.speechTokens,fallback:i}).then(u)}function Pn(s,e,t){t=String(t).trim().slice(0,200),!(!t||!e.alive)&&(e.whisper={text:t,tick:s.tick},P(e,s.tick,`a voice told me: "${t}"`,.85,{whisper:!0}),s.emit("whisper",`You whispered to ${e.name}`,e))}function da(s,e){let t=e.needs,n=ct(s,e),a=n&&Math.hypot(n.x-e.x,n.y-e.y)<Q(8),r=s.world.fires.some(i=>Math.hypot(i.x-e.x,i.y-e.y)<Q(12)),o=.35*(t.warmth/100)+.3*((100-t.hunger)/100)+.15*((100-t.thirst)/100)+(a?.25:.05)+(r?.1:0);return Cn(o,0,1)}var ha=[[/seawater/,"Seawater makes me sick. Find fresh water."],[/toadstools/,"Some mushrooms are poison. Be careful what I eat."],[/fell while climbing/,"The cliffs are dangerous."],[/picked clean/,"Places change. Food runs out."],[/attacked me/,"Not everyone here is a friend."],[/stealing|went missing/,"Keep an eye on my things."],[/made a spear/,"A spear lets me fish."]];function On(s,e){let t=s.tick,n=s.rng,a=s.dayAt(t),r=e.lastConsolidated??-1/0,o=e.log.filter(k=>k.tick>r&&!/^said to /.test(k.text)),i=da(s,e);e.lastConsolidated=t,e.lastSleep={tick:t,q:i};let l=3+Math.round(5*i),c=o.slice().sort((k,$)=>$.imp-k.imp).slice(0,l).sort((k,$)=>k.tick-$.tick),u=(1-i)*(e.traits.wits<=3?.6:.2);if(e.places.size>3&&n.chance(u)){let k=[...e.places.keys()].filter($=>s.world.patches[$].kind!=="water");if(k.length){let $=n.pick(k);e.places.delete($),P(e,t,`forgot where the ${s.world.patches[$].label} was`,.4)}}let p=null;if(e.whisper){let k=Cn(.25+(10-e.traits.wits)*.06+.25*i,.1,.95);n.chance(k)?(p=e.whisper.text,e.mem.lessons.unshift({day:a,text:`A voice told me: ${p}`,whisper:!0}),e.mem.lessons=e.mem.lessons.slice(0,b.lessonsKept),P(e,t,"the voice's words stayed with me",.5)):P(e,t,"forgot what the voice said",.3),e.whisper=null}let d=le(s,e);if(d&&d.leader!==e.id){let k=s.sims.find($=>$.id===d.leader);k&&se(e,k).aff<-30&&Oe(s,e,`fell out with ${k.name}`)}let h=s.sims.filter(k=>k!==e&&e.rel.has(k.id)&&o.some($=>$.text.includes(k.name))).slice(0,4),m=c.length?`${c.slice(-3).map(k=>k.text.replace(/^I /,"")).join("; ")}.`:"A quiet day.",f=null;for(let k of c)for(let[$,M]of ha)!f&&$.test(k.text)&&(f=M);let g=h.filter(k=>Math.abs(se(e,k).aff)>=20).map(k=>[k.name,se(e,k).aff>0?`${k.name} has been good to me.`:`I don't like ${k.name}.`]),w=[`DIARY: ${m}`,f?`LESSON: ${f}`:"",...g.map(([k,$])=>`OPINION ${k}: ${$}`)].filter(Boolean).join(`
`),_=[`I am ${e.name}, ${Pe(e)}. My life goal: ${e.goal.text}.`,`Day ${a} is over. What I remember of it:`,...c.length?c.map(k=>`- ${k.text}`):["- nothing much"]];p&&_.push(`- a voice in my head told me: "${p}"`),h.length&&_.push(`People today: ${h.map(k=>`${k.name} (${ge(e,k)})`).join(", ")}.`),_.push("","Write my notes for tonight.");let S=[{role:"system",content:"You write a castaway's private notes before sleep, in first person. Write exactly one line starting with DIARY: (what happened and how I feel). Then at most one line starting with LESSON: (something to remember for survival). Then at most two lines like OPINION Name: (what I think of a person named above). Each line under 20 words."},{role:"user",content:_.join(`
`)}],I=k=>{let $=In(k||"");if(!$.diary){let j=In(w);$.diary=j.diary,$.lesson||($.lesson=j.lesson),$.opinions.length||($.opinions=j.opinions)}let M=e.mem;M.diary.push({day:a,text:$.diary,q:i}),M.diary.length>b.diaryKept&&M.diary.shift(),$.lesson&&!M.lessons.some(j=>j.text===$.lesson)&&(M.lessons.unshift({day:a,text:$.lesson}),M.lessons=M.lessons.slice(0,b.lessonsKept));for(let[j,Y]of $.opinions)if(s.sims.some(F=>F.name===j&&F!==e))for(M.opinions.delete(j),M.opinions.set(j,{day:a,text:Y});M.opinions.size>b.opinionsKept;)M.opinions.delete(M.opinions.keys().next().value);P(e,s.tick,`slept and sorted my memories (sleep ${Math.round(i*100)}%)`,.1)};if(!s.decider.text){I(w);return}s.decider.text({simId:e.id,what:"writing the night's diary",messages:S,maxTokens:b.notesTokens,fallback:w}).then(I)}function In(s){let e={diary:null,lesson:null,opinions:[]};for(let t of s.split(`
`)){let n=t.replace(/^[-*\s]+/,"").replace(/\*\*/g,"").trim(),a;if(!e.diary&&(a=n.match(/^DIARY\s*:\s*(.+)/i)))e.diary=ht(a[1],30);else if(!e.lesson&&(a=n.match(/^LESSON\s*:\s*(.+)/i)))e.lesson=ht(a[1],25);else if((a=n.match(/^OPINION\s*(?:of|about)?\s*([A-Z][a-z]+)\s*:\s*(.+)/i))&&e.opinions.length<2){let r=a[1][0].toUpperCase()+a[1].slice(1).toLowerCase();e.opinions.push([r,ht(a[2],25)])}}return e}function ua(s,e){let t=Me(e.needs),n=Object.entries(e.inv).filter(([,c])=>c>0).map(([c,u])=>`${u} ${Z(c,e)}`),a=le(s,e),r=[`You are ${e.name}, a castaway on a small island. ${e.backstory} You are ${Pe(e)}. Your life goal: ${e.goal.text}.`,`It is day ${s.dayAt(s.tick)}, ${ye(s,s.tick)}. You are ${t.thirst}, ${t.hunger}, ${t.energy}, ${t.health}, ${t.social}, ${t.purpose}.`,`You carry ${n.length?n.join(", "):"nothing"}. Right now you are ${e.status}.`];if(a){let c=Ee(s,a).filter(u=>u!==e).map(u=>u.name);r.push(`You belong to ${a.name}${c.length?` with ${c.join(", ")}`:""}.${a.leader===e.id?" You lead it.":""}`)}let o=s.sims.filter(c=>c!==e&&e.rel.has(c.id)).slice(0,6);o.length&&r.push(`People: ${o.map(c=>`${c.name} is ${ge(e,c)}${c.alive?"":" (dead)"}`).join("; ")}.`);let i=e.mem;i.diary.length&&r.push(`Your diary: ${i.diary.slice(-3).map(c=>`day ${c.day}: ${c.text}`).join(" ")}`),i.lessons.length&&r.push(`Lessons: ${i.lessons.map(c=>c.text).join(" ")}`),i.opinions.size&&r.push(`Opinions: ${[...i.opinions.values()].map(c=>c.text).join(" ")}`);let l=e.log.slice(-10).map(c=>c.text).join("; ");return l&&r.push(`Recently: ${l}.`),e.whisper&&r.push(`A voice in your head said: "${e.whisper.text}".`),r.push("Stay in character. Answer in one to three short sentences, in first person, using only what you know above. If you don't know, say so."),r.join(`
`)}function Fn(s,e,t){if(t=String(t).trim().slice(0,300),!t)return Promise.resolve(null);e.chat.push({who:"you",text:t,tick:s.tick});let n=e.chat.slice(-7,-1).map(u=>({role:u.who==="you"?"user":"assistant",content:u.text})),a=[{role:"system",content:ua(s,e)},...n,{role:"user",content:t}],r=e.log.filter(u=>!/^said to /.test(u.text)).slice(-1)[0],o=Me(e.needs),i=e.alive?`Right now I'm ${e.status}. I'm ${o.thirst} and ${o.hunger}.${r?` Last thing that happened: ${r.text}.`:""}`:"\u2026",l={who:e.name,text:null,tick:s.tick,pending:!0};e.chat.push(l);let c=u=>(l.text=(String(u||"").trim()||i).slice(0,600),l.pending=!1,P(e,s.tick,`a voice asked me: "${t}"`,.2),l);return e.alive?!s.decider||!s.decider.text?Promise.resolve(c(i)):s.decider.text({simId:e.id,what:"answering your question",messages:a,maxTokens:b.askTokens,fallback:i},!0).then(c):Promise.resolve(c("\u2026"))}var fa='You are the chronicler of a small island where castaways try to survive. Write the story of one day as a short chapter in past tense and plain words: two short paragraphs, or one if little happened. Use only what the notes say: never invent trades, objects, deaths, fights, alliances or discoveries. Call castaways by name or "they", never "he" or "she". No title, no headings, no lists.',Tn=["death","fight","claim","theft","lie","band","castaway","discovery","craft","mishap","trade","whisper","social"];function Ct(s,e){let t=(e-1)*b.dayTicks,n=e*b.dayTicks,a=f=>f>=t&&f<n,r=s.events.filter(f=>a(f.tick));if(r.length>30){let f=w=>{let _=Tn.indexOf(w.type);return _<0?Tn.length:_},g=new Set(r.slice().sort((w,_)=>f(w)-f(_)).slice(0,30));r=r.filter(w=>g.has(w))}let o=s.sims.filter(f=>f.arrived<n&&(f.alive||f.diedAt!=null&&f.diedAt>=t)),i=[];for(let f of o){let g=f.said.filter(w=>a(w.tick)).pop();g&&i.push(`${f.name} to ${g.to}: "${g.text}"`)}let l=[];for(let f of o){let g=new Set,w=f.log.filter(_=>a(_.tick)&&!/^(plan interrupted|slept and sorted)|said(:| to )/.test(_.text)).map(_=>_.text).filter(_=>!g.has(_)&&g.add(_)).slice(-6);w.length&&l.push(`${f.name}: ${w.join("; ")}`)}let c=o.map(f=>[f,f.mem.diary.find(g=>g.day===e)]).filter(([,f])=>f).map(([f,g])=>`${f.name}: ${g.text}`),u=[`Day ${e} on the island.`,`Castaways: ${o.map(f=>`${f.name} (${f.alive?f.goal.text:`died of ${f.diedOf}`})`).join("; ")||"none"}.`,"","What happened, in order:",...r.length?r.map(f=>`- ${ye(s,f.tick)} ${f.text}`):["- nothing that the whole island noticed"]];l.length&&u.push("","What each of them did:",...l.map(f=>`- ${f}`)),i.length&&u.push("","Things they said:",...i.slice(0,6).map(f=>`- ${f}`)),c.length&&u.push("","What they wrote in their diaries that night:",...c.slice(0,6).map(f=>`- ${f}`)),u.push("",`Write the chapter for day ${e}.`);let p=r.length?`Day ${e}. ${r.map(f=>f.text.replace(/\.$/,"")).join(". ")}.`:`Day ${e} passed quietly on the island.`,d={day:e,text:null,by:null,at:s.tick};s.story=s.story.filter(f=>f.day!==e),s.story.push(d),s.story.sort((f,g)=>f.day-g.day);let h=(f,g)=>{d.text=f,d.by=g,d.req=null,s.onStory&&s.onStory(d)};if(!s.decider||!s.decider.text)return h(p,"notes"),d;let m={simId:null,what:`writing the story of day ${e}`,messages:[{role:"system",content:fa},{role:"user",content:u.join(`
`)}],maxTokens:b.storyTokens,fallback:p};return d.req=m,s.decider.text(m).then(f=>{if(!f||f===p){h(p,"notes");return}let g=String(f).replace(/[*#_]+/g,"").replace(/^\s*(chapter|day)\s*\d+\s*[:.\-–]\s*/i,"").trim();if(!/[.!?]["”’)]?$/.test(g)){let w=Math.max(...[". ","! ","? ",`.
`,`!
`,`?
`].map(_=>g.lastIndexOf(_)));w>g.length/3&&(g=g.slice(0,w+1).trim())}h(g||p,g?"model":"notes")}),d}var ut=class{constructor(e,t){this.world=e,this.decider=t,this.rng=Ce("sims:"+e.seed),this.sims=[],this.tick=Math.round(b.dayTicks*.04),this.events=[],this.speed=1,this.paused=!1,this.acc=0,this.stalled=!1,this.tickStamps=[],this.flintFound=!1,this.onEvent=null,this.onTick=null,this.bands=[],this.nextBandId=1,this.nextOfferId=1,this.story=[],this.onStory=null}resumeStory(){for(let e of this.story.filter(t=>!t.text))Ct(this,e.day)}simById(e){return this.sims.find(t=>t.id===e)||null}whisper(e,t){Pn(this,e,t)}ask(e,t){return Fn(this,e,t)}hourAt(e){return(6+e%b.dayTicks/b.dayTicks*24)%24}dayAt(e){return Math.floor(e/b.dayTicks)+1}isNightAt(e){let t=this.hourAt(e);return t>=20||t<6}get hour(){return this.hourAt(this.tick)}get night(){return this.isNightAt(this.tick)}get tps(){let e=performance.now();for(;this.tickStamps.length&&e-this.tickStamps[0]>3e3;)this.tickStamps.shift();return this.tickStamps.length/3}get alpha(){return this.stalled||this.paused?1:Math.min(1,this.acc/b.tickMs)}get thinking(){return this.sims.filter(e=>e.alive&&e.turn&&e.turn.pending).length}get alive(){return this.sims.filter(e=>e.alive).length}emit(e,t,n){let a={tick:this.tick,type:e,text:t,simId:n?n.id:null,x:n?n.x:null,y:n?n.y:null};this.events.push(a),this.events.length>b.historyCap&&this.events.shift(),this.onEvent&&this.onEvent(a)}addCastaway(e,t,n=!1){let a=this.world;if(e==null){let i=this.rng.pick(a.beaches);e=i%a.N,t=i/a.N|0}let r=new Set(this.sims.filter(i=>i.alive).map(i=>i.name)),o=mn(this.rng,e+.5,t+.5,this.tick,r);return o.explored=new Uint8Array(Math.ceil(a.N/b.exploreCell)**2),this.sims.push(o),P(o,this.tick,"washed ashore",.9),n||this.emit("castaway",`${o.name} washed ashore`,o),this.perceive(o),o}shipwreck(){let e=this.world,t=this.rng.pick(e.beaches),n=t%e.N,a=t/e.N|0,r=this.rng.int(3,5),o=[];for(let l=0;l<r;l++){let c=n,u=a;for(let p=0;p<30;p++){let d=n+this.rng.int(-8,8),h=a+this.rng.int(-8,8);if(nt(e,d,h)){c=d,u=h;break}}o.push(this.addCastaway(c,u,!0).name)}let i=this.sims.slice(-r);for(let l of i)for(let c of i)l!==c&&(X(l,c,15,10),se(l,c).met=this.tick);this.emit("castaway",`Shipwreck! ${o.join(", ")} washed ashore together`,this.sims[this.sims.length-1])}update(e){if(this.paused){this.stalled=!1;return}this.acc+=Math.min(e,1e3)*this.speed;let t=0;for(;this.acc>=b.tickMs&&t<8;){if(this.isStalled()){this.stalled=!0,this.acc=b.tickMs;return}this.stalled=!1,this.step(),this.acc-=b.tickMs,t++}t>=8&&(this.acc=0),this.isStalled()||(this.stalled=!1)}isStalled(){return this.sims.some(e=>e.alive&&e.waitingSince!=null&&e.turn&&e.turn.pending&&this.tick-e.waitingSince>=b.maxWaitTicks)}pruneHistory(){let e=this.tick-b.historyDays*b.dayTicks,t=n=>{let a=0;for(;a<n.length&&n[a].tick<e;)a++;a&&n.splice(0,a)};t(this.events);for(let n of this.sims)t(n.decisions),t(n.log),t(n.said),t(n.chat);for(let n of this.world.patches){if(!n.claim)continue;let a=ze(this,n);a.length&&this.tick-n.claim.seen<=b.claimLapseDays*b.dayTicks||(a.length&&this.emit("claim",`${pe(this,n)} let go of the ${n.label}`,a[0]),n.claim=null)}}step(){this.tick++,this.tick%30===0&&this.pruneHistory(),this.tick%b.dayTicks===0&&Ct(this,this.dayAt(this.tick)-1),this.tickStamps.push(performance.now());let e=this.world;for(let t of e.patches)t.regen&&t.amount<t.max&&!(t.fallow>this.tick)&&(t.amount=Math.min(t.max,t.amount+t.regen*b.regenScale));for(let t of e.fires)t.ticks>0&&t.ticks--;e.fires=e.fires.filter(t=>t.ticks>0);for(let t of this.sims)t.alive&&(t.px=t.x,t.py=t.y,this.updateNeeds(t),t.alive&&(this.perceive(t),this.runTurn(t)));this.onTick&&this.onTick()}updateNeeds(e){let t=e.needs,n=e.turn&&e.turn.cur,a=n&&(n.st.type==="move"||n.st.type==="explore"),r=n&&n.st.type==="sleep",o=this.night,i={thirst:t.thirst,hunger:t.hunger};t.thirst+=r?.15:.32,t.hunger+=r?.1:.22,t.energy+=r?n.st.atHome?.9:.6:-(.12+(a?.12:0)),this.world.fires.some(d=>Math.hypot(d.x-e.x,d.y-e.y)<Q(12))?t.warmth+=1:r&&n.st.atHome&&(t.warmth+=.3),e.speech&&this.tick-e.speech.tick>16?e.speech=null:t.warmth+=o?-.35:.4;let c=this.sims.some(d=>d!==e&&d.alive&&Math.hypot(d.x-e.x,d.y-e.y)<Q(15));t.social+=c?.2:-.05,t.purpose-=e.goal.social?.02:.06;let u=0,p=null;t.thirst>=100&&(u+=.6,p="thirst"),t.hunger>=100&&(u+=.3,p=p||"hunger"),t.warmth<=0&&(u+=.3,p=p||"cold"),t.energy<=0&&(u+=.2,p=p||"exhaustion"),u?(t.health-=u,e.lastHarm=p):t.hunger<70&&t.thirst<70&&(t.health+=.04);for(let d of Object.keys(t))t[d]=Math.max(0,Math.min(100,t[d]));if(t.health<=0){this.kill(e,e.lastHarm||"injuries");return}if(e.turn&&!r){let d=e.turn.steps.slice(e.turn.execIndex);i.thirst<85&&t.thirst>=85&&!d.some(h=>h.type==="drink"||h.type==="drinkSea")?this.interrupt(e,"thirst became urgent"):i.hunger<85&&t.hunger>=85&&!d.some(h=>h.type==="eat"||h.type==="forage")&&this.interrupt(e,"hunger became urgent")}}perceive(e){let t=this.world,n=b.viewRadius;if(e.turn&&e.turn.cur&&e.turn.cur.st.type==="sleep")return;for(let o of t.patches){let i=(o.kind==="water"?2*n:n)+o.r;Math.abs(o.x-e.x)>i||Math.abs(o.y-e.y)>i||(Math.hypot(o.x-e.x,o.y-e.y)<=i&&at(e,o,this.tick,this),o.claim&&ae(e,o)&&Math.hypot(o.ax-e.x,o.ay-e.y)<=o.r+Q(4)&&(o.claim.seen=this.tick))}let a=0;for(let o=-n;o<=n;o+=16)for(let i=-n;i<=n;i+=16){if(i*i+o*o>n*n)continue;let l=It(t,e.x+i,e.y+o);e.explored[l]||(e.explored[l]=1,a++)}a&&e.goal.id==="explorer"&&(e.needs.purpose=Math.min(100,e.needs.purpose+a*.6));let r=t.at(Math.round(e.x),Math.round(e.y));r!==z.DEEP&&r!==z.SHALLOW&&!e.biomesSeen.has(r)&&(e.biomesSeen.add(r),e.goal.id==="explorer"&&e.biomesSeen.size>1&&(e.needs.purpose=Math.min(100,e.needs.purpose+15),P(e,this.tick,"reached new kind of land",.4)))}kill(e,t,n=null){if(e.alive){e.alive=!1,e.status="dead",e.diedOf=t,e.diedAt=this.tick,e.turn=null,e.waitingSince=null,e.speech=null,P(e,this.tick,`died of ${t}`,1),this.world.bodies.push({x:e.x,y:e.y,name:e.name,tick:this.tick,simId:e.id}),this.emit("death",`${e.name} died of ${t}`,e),e.band!=null&&Oe(this,e,"died"),n&&P(n,this.tick,`killed ${e.name}`,1);for(let a of this.sims){if(!a.alive||a===e||a===n)continue;let r=Math.hypot(a.x-e.x,a.y-e.y)<=b.viewRadius,o=e.rel.has(a.id)&&se(a,e).aff>20;r&&P(a,this.tick,n?`saw ${n.name} kill ${e.name}`:`saw ${e.name} die of ${t}`,1),n&&(r||o)&&X(a,n,o?-70:-40,-40)}}}lieDiscovered(e,t,n){let a=this.simById(t);a&&(X(e,a,-35,-45),P(e,this.tick,`the ${n.label} was picked clean: ${a.name} lied to me`,.95),this.emit("lie",`${e.name} found out ${a.name} lied about the ${n.label}`,e))}runTurn(e){if(!e.turn){if(this.tick<e.nextTurnAt){e.status="idle";return}this.startTurn(e)}let t=e.turn;if(!t.cur&&!this.nextStep(e))return;let n=e.turn&&e.turn.cur;n&&(n.elapsed++,this.progressStep(e,n),n.elapsed>=n.dur&&(this.finishStep(e,n.st),e.turn===t&&e.alive&&(t.cur=null,this.nextStep(e))))}nextStep(e){let t=e.turn;if(t.execIndex<t.steps.length){let n=t.steps[t.execIndex++];return this.beginStep(e,n)?(t.cur={st:n,elapsed:0,dur:n.dur??n.cost},e.waitingSince=null,!0):!1}return t.planning?(e.waitingSince==null&&(e.waitingSince=this.tick),e.status="thinking",!1):(this.endTurn(e),!1)}startTurn(e){let t=Mt(e);e.turnNo++,e.turn={id:`${e.id}:${e.turnNo}`,no:e.turnNo,budget:t,steps:[],execIndex:0,cur:null,planning:!0,pending:!1,startTick:this.tick},e.turn.ctx=Rt(e,this),e.waitingSince=this.tick,e.status="thinking",this.plan(e)}endTurn(e){e.turn=null,e.nextTurnAt=this.tick+1,e.status="idle"}interrupt(e,t){e.turn&&(P(e,this.tick,`plan interrupted: ${t}`,.5),e.lastInterrupt={tick:this.tick,reason:t},e.turn=null,e.waitingSince=null,e.nextTurnAt=this.tick+1)}plan(e){let t=e.turn;if(!t||!t.planning)return;let n=t.ctx;if(n.left<=0){t.planning=!1;return}let a=Nt(e,this,n);if(b.twoStep&&this.decider.twoStep)for(let l of a)l.next=Mn(e,this,n,l);let r=En(e,this,n,a);t.pending=!0;let o=t.id,i=this.tick;this.decider.decide({simId:e.id,what:`turn ${t.no}, step ${n.steps.length+1} \xB7 ${n.left}/${n.budget} pts`,prompt:r,options:a.map(l=>({name:l.name,label:l.label,cost:l.cost,score:l.score,then:l.next?l.next.map(c=>c.name):null}))}).then(l=>{!e.alive||!e.turn||e.turn.id!==o||this.onDecision(e,a,r,l,i)})}onDecision(e,t,n,a,r){let o=e.turn,i=o.ctx;o.pending=!1;let l=t.find(p=>p.name===a.name),c=!l;if(l||(l=t[t.length-1]),e.decisions.push({tick:this.tick,asked:r,turn:o.no,step:i.steps.length+1,budget:i.budget,left:i.left,menu:t.map(p=>({name:p.name,label:p.label,cost:p.cost})),cut:t.cut,probs:a.probs||{},name:l.name,then:null,raw:a.raw||null,invalid:c,ms:a.ms,waitMs:a.waitMs,decider:this.decider.name,prompt:n}),e.decisions.length>b.historyCap&&e.decisions.shift(),l.type==="end"){i.left>0&&o.steps.push({type:"wait",label:"wait and rest",cost:i.left}),Fe(l,i),o.planning=!1;return}Fe(l,i),o.steps.push(l.step);let u=a.then&&l.next?l.next.find(p=>p.name===a.then):null;if(u&&i.left>0){let p=e.decisions[e.decisions.length-1];if(p.then=u.name,p.thenMenu=l.next.map(d=>({name:d.name,label:d.label,cost:d.cost})),p.thenProbs=a.thenProbs||{},u.type==="end"){i.left>0&&o.steps.push({type:"wait",label:"wait and rest",cost:i.left}),Fe(u,i),o.planning=!1;return}if(Fe(u,i),o.steps.push(u.step),u.type==="sleep"){o.planning=!1;return}}l.type==="sleep"||i.left<=0?o.planning=!1:this.plan(e)}beginStep(e,t){let n=this.world,a=r=>(this.interrupt(e,r),!1);switch(t.type){case"move":case"explore":return e.status=t.type==="move"?"walking":"exploring",t.from=[e.x,e.y],Math.hypot(t.path[0][0]-e.x,t.path[0][1]-e.y)>2&&(t.path=[[e.x,e.y],...t.path.slice(1)]),!0;case"drink":return et(n,e.x,e.y,Math.round(Q(4,3)))?(e.status="drinking",!0):a("there was no fresh water here");case"drinkSea":return tt(n,e.x,e.y,Math.round(Q(4,3)))?(e.status="drinking seawater",!0):a("the sea was out of reach");case"forage":case"gather":{let r=n.patches[t.patch];return Math.hypot(r.ax-e.x,r.ay-e.y)>r.r+Q(5,3)?a(`the ${r.label} was out of reach`):Math.floor(r.amount)<=0?(at(e,r,this.tick,this),a(`the ${r.label} had been picked clean`)):t.type==="gather"&&We(e.inv)>=je(e)?a("my hands were full"):(e.status=t.type==="forage"?"eating":"gathering",!0)}case"eat":return e.inv[t.item]?(e.status="eating",!0):a(`I had no ${t.item} left`);case"herbs":return e.inv.herbs?(e.status="treating wounds",!0):a("I had no herbs left");case"craft":{let r=ke[t.recipe];return Object.entries(r.needs).every(([o,i])=>(e.inv[o]||0)>=i)?(e.status=`building a ${r.label}`,!0):a(`I lacked materials for a ${r.label}`)}case"approach":{let r=this.simById(t.target);if(!r||!r.alive)return a("the one I was walking to was gone");let o=ot(n,e.x,e.y,(t.cost+2)*b.pxPerPoint),i=Se(o,r.x,r.y);return i?(t.path=i.points.length>1?i.points:[[e.x,e.y],[r.x,r.y]],t.from=[e.x,e.y],e.status=`walking to ${r.name}`,!0):a(`I could not reach ${r.name}`)}case"talk":case"lie":case"gift":case"trade":case"ally":case"help":case"steal":case"attack":case"driveoff":{let r=this.simById(t.target);if(!r||!r.alive)return a("they were gone");if(Math.hypot(r.x-e.x,r.y-e.y)>b.talkRange+4)return a(`${r.name} had walked off`);if(r.turn&&r.turn.cur&&r.turn.cur.st.type==="sleep"&&!["steal","attack"].includes(t.type))return a(`${r.name} was asleep`);if(t.type==="driveoff"&&!it(this,e,r))return a(`${r.name} had already left`);if(t.type==="gift"&&!e.inv[t.item])return a(`I had no ${t.item} left to give`);if(t.type==="trade"&&(e.inv[t.deal.give]||0)<t.deal.giveN)return a("I no longer had what I offered");let i={talk:"talking",lie:"talking",gift:"giving a gift",trade:"trading",ally:"proposing an alliance",help:"helping",steal:"sneaking",attack:"fighting",driveoff:"driving off"};e.status=`${i[t.type]} with ${r.name}`.replace("sneaking with","sneaking up on").replace("fighting with","fighting"),(t.type==="trade"||t.type==="ally")&&(t.offer=this.makeOffer(e,r,t));let l=t.place!=null?n.patches[t.place].label:t.patch!=null?n.patches[t.patch].label:null,c={talk:l?`telling ${r.name} about the ${l}`:`chatting with ${r.name}`,lie:`telling ${r.name} the ${l} is full of food, which is a lie`,gift:`giving ${r.name} ${t.item}`,trade:t.deal&&`offering ${r.name} ${t.deal.giveN} ${t.deal.give} for 1 ${t.deal.get}`,ally:`asking ${r.name} to join forces with me`,help:`helping ${r.name} with their work`,attack:`attacking ${r.name}`,driveoff:`telling ${r.name} to get off ${e.band!=null?"our":"my"} ${l}`};return c[t.type]&&Ge(this,e,r,t.type,c[t.type],{place:l,item:t.item||t.deal&&t.deal.give}),!0}case"claim":case"guard":{let r=n.patches[t.patch];return Math.hypot(r.ax-e.x,r.ay-e.y)>r.r+Q(5,3)?a(`the ${r.label} was out of reach`):t.type==="claim"&&r.claim&&!ae(e,r)?a(`${pe(this,r)} had claimed the ${r.label} first`):t.type==="guard"&&!ae(e,r)?a(`the ${r.label} was no longer ours`):(e.status=t.type==="claim"?`claiming the ${r.label}`:`guarding the ${r.label}`,!0)}case"rest":return e.status="resting",!0;case"wait":return e.status="waiting",!0;case"sleep":{let r=(b.dayTicks-this.tick%b.dayTicks)%b.dayTicks;return t.dur=this.night?Math.max(1,r):40,e.status="sleeping",e.turn.planning=!1,e.speech=null,this.night&&this.tick-(e.lastConsolidated??-1/0)>b.dayTicks/3&&On(this,e),!0}}return!0}progressStep(e,t){let n=t.st;if(n.type==="move"||n.type==="explore"||n.type==="approach"){let[a,r]=wn(n.path,t.elapsed/t.dur);e.x=a,e.y=r}n.offer&&n.offer.pending&&t.elapsed>=t.dur&&t.elapsed<t.dur+b.offerWaitTicks&&(t.elapsed=t.dur-1,n.waited=(n.waited||0)+1,n.waited>=b.offerWaitTicks?t.elapsed=t.dur:e.status="waiting for an answer"),n.type==="sleep"&&!this.night&&t.elapsed>4&&t.dur>40&&(t.dur=t.elapsed)}finishStep(e,t){let n=this.world,a=e.needs,r=this.tick,o=e.goal.id;switch(t.type){case"move":case"explore":case"approach":{let i=t.path[t.path.length-1];e.x=i[0],e.y=i[1];break}case"talk":case"lie":case"gift":case"help":case"steal":case"attack":case"trade":case"ally":case"driveoff":this.finishSocial(e,t);break;case"claim":{let i=n.patches[t.patch];if(i.claim||lt(this,e).length>=b.claimsPerBand)break;i.claim={band:e.band,sim:e.id,tick:r,seen:r};let l=pe(this,i);P(e,r,`claimed the ${i.label} for ${e.band!=null?l:"myself"}`,.8),this.emit("claim",`${e.name} claimed the ${i.label}${e.band!=null?` for ${l}`:""}`,e),(o==="leader"||o==="hoarder")&&(a.purpose=Math.min(100,a.purpose+15));for(let c of this.sims)!c.alive||c===e||ae(c,i)||Math.hypot(c.x-e.x,c.y-e.y)>b.viewRadius||(X(c,e,-6,-4),P(c,r,`saw ${e.name} claim the ${i.label}`,.6));break}case"guard":o==="protector"&&(a.purpose=Math.min(100,a.purpose+6));break;case"drink":a.thirst=Math.max(0,a.thirst-45);break;case"drinkSea":a.thirst=Math.max(0,a.thirst-25),a.health-=8,e.lastHarm="drinking seawater",P(e,r,"drank seawater and felt sick",.7),e.flags.seawater||(e.flags.seawater=!0,this.emit("mishap",`${e.name} drank seawater`,e));break;case"forage":case"gather":{let i=n.patches[t.patch],l=de[i.kind],c=Math.min(l.yield,Math.floor(i.amount));if(t.type==="gather"&&(c=Math.min(c,je(e)-We(e.inv))),c<=0)break;if(l.risk&&this.rng.chance(l.risk)&&(a.health-=12,e.lastHarm="a fall",P(e,r,`fell while climbing to the ${i.label}`,.8),this.emit("mishap",`${e.name} fell from the cliffs`,e)),t.type==="forage"){let u=ne[i.item],p=Math.max(1,Math.min(c,Math.ceil(a.hunger/u.hunger)));i.amount-=p,this.eatEffect(e,i.item,p,!1),i.claim&&!ae(e,i)&&At(this,e,i,i.item,p)}else i.amount-=c,e.inv[i.item]=(e.inv[i.item]||0)+c,i.claim&&!ae(e,i)&&At(this,e,i,i.item,c),P(e,r,`gathered ${c} ${Z(i.item,e)}`,i.kind==="flint"?.7:.15),i.kind==="flint"&&o==="hoarder"&&(a.purpose=Math.min(100,a.purpose+20*c)),i.kind==="herbs"&&o==="healer"&&(a.purpose=Math.min(100,a.purpose+10)),i.kind==="fish"&&o==="fisher"&&(a.purpose=Math.min(100,a.purpose+15));i.regen&&Math.floor(i.amount)<=0&&(i.amount=0,i.fallow=r+b.fallowTicks),at(e,i,r,this);break}case"eat":e.inv[t.item]--,e.inv[t.item]||delete e.inv[t.item],this.eatEffect(e,t.item,1,t.cooked);break;case"herbs":e.inv.herbs--,e.inv.herbs||delete e.inv.herbs,a.health=Math.min(100,a.health+20),o==="healer"&&(a.purpose=Math.min(100,a.purpose+15)),P(e,r,"chewed healing herbs",.3);break;case"craft":{let i=ke[t.recipe];for(let[l,c]of Object.entries(i.needs))e.inv[l]-=c,e.inv[l]||delete e.inv[l];if(i.tool&&(e.inv[t.recipe]=1),t.recipe==="fire"&&(n.fires.push({x:e.x,y:e.y,ticks:200,owner:e.id,ownerName:e.name}),o==="firekeeper"&&(a.purpose=Math.min(100,a.purpose+25))),t.recipe==="shelter"){let l={x:e.x,y:e.y,owner:e.id,ownerName:e.name};n.shelters.push(l),e.home=l,o==="builder"&&(a.purpose=Math.min(100,a.purpose+60))}i.tool&&o==="toolmaker"&&(a.purpose=Math.min(100,a.purpose+30)),P(e,r,`made a ${i.label}`,.8),this.emit("craft",`${e.name} made a ${i.label}`,e);break}case"rest":a.energy=Math.min(100,a.energy+5*t.cost);break;case"wait":a.energy=Math.min(100,a.energy+1.5*t.cost);break;case"sleep":P(e,r,t.atHome?"slept in my shelter":"slept in the open",.2);break}}finishSocial(e,t){let n=this.simById(t.target),a=this.tick,r=this.world;if(!n||!n.alive)return;if(Math.hypot(n.x-e.x,n.y-e.y)>b.talkRange+6&&t.type!=="trade"&&t.type!=="ally"){P(e,a,`${n.name} walked off before I could finish`,.2);return}let o=se(e,n).met==null;switch(["talk","lie"].includes(t.type)&&(se(e,n).lastTalk=a,se(n,e).lastTalk=a),se(e,n).met=se(e,n).met??a,se(n,e).met=se(n,e).met??a,t.type){case"talk":{let i=4+(e.traits.sociability+n.traits.sociability)/4;if(X(e,n,i,2),X(n,e,i,2),e.needs.social=Math.min(100,e.needs.social+15),n.needs.social=Math.min(100,n.needs.social+12),t.place!=null){let l=e.places.get(t.place);l&&!n.places.has(t.place)&&(n.places.set(t.place,{id:t.place,seen:l.seen,amount:l.amount,toldBy:e.id}),P(n,a,`${e.name} told me about a ${r.patches[t.place].label}`,.5)),P(e,a,`told ${n.name} about the ${r.patches[t.place].label}`,.3)}else P(e,a,`talked with ${n.name}`,o?.5:.2);o&&(P(n,a,`met ${e.name}`,.5),this.emit("social",`${e.name} and ${n.name} met`,e)),(e.goal.id==="leader"||e.goal.id==="trader")&&(e.needs.purpose=Math.min(100,e.needs.purpose+4));break}case"lie":{let i=r.patches[t.place];n.places.has(t.place)||n.places.set(t.place,{id:t.place,seen:a,amount:i.max,toldBy:e.id,lie:!0}),X(n,e,4,2),e.needs.social=Math.min(100,e.needs.social+8),P(e,a,`lied to ${n.name} that the ${i.label} was full`,.7),P(n,a,`${e.name} told me the ${i.label} is full of food`,.5);break}case"gift":{if(!e.inv[t.item])break;e.inv[t.item]--,e.inv[t.item]||delete e.inv[t.item],n.inv[t.item]=(n.inv[t.item]||0)+1;let i=(t.item==="flowers"?20:10)+(n.needs.hunger>60&&ne[t.item]?10:0);X(n,e,i,8),X(e,n,4),n.needs.social=Math.min(100,n.needs.social+10),e.needs.social=Math.min(100,e.needs.social+8),["protector","leader","healer"].includes(e.goal.id)&&(e.needs.purpose=Math.min(100,e.needs.purpose+8)),P(e,a,`gave ${n.name} ${t.item}`,.5),P(n,a,`${e.name} gave me ${t.item}`,.6);break}case"help":{let i=n.turn&&n.turn.cur;i&&["craft","gather"].includes(i.st.type)&&(i.elapsed=Math.min(i.dur-1,i.elapsed+2)),X(n,e,12,8),X(e,n,4),e.needs.social=Math.min(100,e.needs.social+10),e.goal.id==="protector"&&(e.needs.purpose=Math.min(100,e.needs.purpose+10)),P(e,a,`helped ${n.name}`,.4),P(n,a,`${e.name} helped me`,.6);break}case"steal":{let i=xn(this,e,n,t.item);i.ok||P(e,a,`tried to steal from ${n.name}, but ${i.why}`,.3);break}case"attack":dt(this,e,n);break;case"driveoff":{let i=r.patches[t.patch];i.claim&&ae(e,i)&&!ae(n,i)&&vn(this,e,n,i);break}case"trade":case"ally":t.offer&&t.offer.pending&&(t.offer.pending=!1,t.offer.expired=!0,P(e,a,`${n.name} never answered my offer`,.3));break}}makeOffer(e,t,n){let a={id:this.nextOfferId++,kind:n.type,from:e.id,to:t.id,deal:n.deal||null,tick:this.tick,pending:!0};se(e,t).lastOffer=this.tick;let r=e.name.toLowerCase(),o=se(t,e),i=[],l=(h,m,f)=>i.push({name:h,label:m,score:f,cost:0}),c;if(n.type==="trade"){let h=n.deal;c=`${e.name} offers me ${h.giveN} ${Z(h.give,t)} for 1 of my ${Z(h.get,t)}.`;let m=ue(h.give)*h.giveN-ue(h.get)+(ne[h.give]?t.needs.hunger/30:0);l("accept",`accept: give 1 ${Z(h.get,t)}, get ${h.giveN} ${Z(h.give,t)}`,.4+m/3+o.aff/60+(o.trust-50)/100+(t.goal.id==="trader"?.8:0)),l("refuse","refuse the trade",.5-m/6)}else{let h=le(this,e);c=h?`${e.name} asks me to join ${h.name}.`:`${e.name} proposes an alliance with me.`;let m=le(this,t);l("accept",h?`join ${h.name}`:`form a band with ${e.name}`,.25+o.aff/50+(o.trust-50)/100+t.traits.sociability*.05+(t.goal.social?.4:0)-(m?.6:0)+Et(this,t)*.6),l("refuse","say no",.5-o.aff/100)}(t.traits.temper>=6||o.aff<-30)&&l(`attack-${r}`,`attack ${e.name}`,-.6+t.traits.temper*.07+(o.aff<-30?.8:0));for(let h=i.length-1;h>0;h--){let m=Math.floor(Math.random()*(h+1));[i[h],i[m]]=[i[m],i[h]]}let u={...Rt(t,this),reply:!0},p=Rn(t,this,u,c,i),d=this.tick;return this.decider.decide({simId:t.id,what:`answering ${e.name}'s offer`,prompt:p,options:i.map(h=>({name:h.name,label:h.label,cost:0,score:h.score}))},!0).then(h=>this.onReply(a,e,t,i,p,c,h,d)),a}onReply(e,t,n,a,r,o,i,l){let c=a.find(d=>d.name===i.name),u=!c;if(c||(c=a.find(d=>d.name==="refuse")),n.decisions.push({tick:this.tick,asked:l,turn:n.turnNo,step:"reply",budget:0,left:0,menu:a.map(d=>({name:d.name,label:d.label,cost:0})),cut:[],probs:i.probs||{},name:c.name,raw:i.raw||null,invalid:u,ms:i.ms,waitMs:i.waitMs,decider:this.decider.name,prompt:r,reply:o}),n.decisions.length>b.historyCap&&n.decisions.shift(),!e.pending||!t.alive||!n.alive){e.pending=!1;return}e.pending=!1,e.answer=c.name;let p=this.tick;if(c.name==="accept"){if(e.kind==="trade"){let d=e.deal;if((t.inv[d.give]||0)<d.giveN||!(n.inv[d.get]>0)){P(t,p,`${n.name} agreed to trade, but one of us no longer had the goods`,.3);return}t.inv[d.give]-=d.giveN,t.inv[d.give]||delete t.inv[d.give],n.inv[d.get]-=1,n.inv[d.get]||delete n.inv[d.get],n.inv[d.give]=(n.inv[d.give]||0)+d.giveN,t.inv[d.get]=(t.inv[d.get]||0)+1,X(t,n,8,6),X(n,t,8,6);for(let h of[t,n])h.goal.id==="trader"&&(h.needs.purpose=Math.min(100,h.needs.purpose+25));P(t,p,`traded ${d.giveN} ${d.give} to ${n.name} for 1 ${d.get}`,.6),P(n,p,`traded 1 ${d.get} to ${t.name} for ${d.giveN} ${d.give}`,.6),this.emit("trade",`${t.name} traded ${d.giveN} ${d.give} to ${n.name} for 1 ${d.get}`,t)}else{let{band:d,fresh:h}=_n(this,t,n);X(t,n,15,10),X(n,t,15,10),P(t,p,h?`formed ${d.name} with ${n.name}`:`${n.name} joined ${d.name}`,.9),P(n,p,h?`formed ${d.name} with ${t.name}`:`joined ${d.name}`,.9),this.emit("band",h?`${t.name} and ${n.name} formed ${d.name}`:`${n.name} joined ${d.name}`,t)}Ge(this,n,t,"accept",`accepting ${t.name}'s offer`)}else c.name==="refuse"?(X(t,n,-5),P(t,p,`${n.name} turned down my ${e.kind==="trade"?"trade":"alliance"}`,.4),P(n,p,`turned down ${t.name}'s ${e.kind==="trade"?"trade":"alliance"}`,.3),Ge(this,n,t,"refuse",`turning down ${t.name}'s offer`)):(Ge(this,n,t,"attack",`attacking ${t.name} instead of answering their offer`),dt(this,n,t))}eatEffect(e,t,n,a){let r=ne[t],o=e.needs;o.hunger=Math.max(0,o.hunger-r.hunger*n*(a?2:1)),o.thirst=Math.max(0,o.thirst-(r.thirst||0)*n),r.health?(o.health+=r.health*n,e.lastHarm="poisonous toadstools",P(e,this.tick,"ate toadstools and was violently sick",.9),this.emit("mishap",`${e.name} ate poisonous toadstools`,e)):P(e,this.tick,`ate ${n} ${Z(t,e)}${a?", roasted":""}`,.1)}};var Re=[.5,.75,1,1.5,2,3,4,6,8,12,16,24],ft=class{constructor(e,t,n){this.canvas=e,this.ctx=e.getContext("2d"),this.mini=t,this.mctx=t.getContext("2d"),this.engine=n,this.world=n.world;let a=this.world.N;this.cam={x:a/2,y:a/2,zoom:1},this.selected=null,this.follow=!1,this.overlayDirty=!0,this.buildTerrain(),this.overlay=document.createElement("canvas"),this.overlay.width=this.overlay.height=a,this.octx=this.overlay.getContext("2d"),this.resize(),this.fit()}buildTerrain(){let{N:e,terrain:t,height:n}=this.world,a=document.createElement("canvas");a.width=a.height=e;let r=a.getContext("2d"),o=r.createImageData(e,e);for(let i=0;i<e*e;i++){let l=t[i],[c,u,p]=on[l],d=l===z.DEEP||l===z.SHALLOW?Math.round((n[i]-.3)*30):0;o.data[i*4]=Math.max(0,Math.min(255,c+d)),o.data[i*4+1]=Math.max(0,Math.min(255,u+d)),o.data[i*4+2]=Math.max(0,Math.min(255,p+d)),o.data[i*4+3]=255}r.putImageData(o,0,0),this.terrain=a}resize(){let e=window.devicePixelRatio||1;this.dpr=e,this.canvas.width=Math.round(this.canvas.clientWidth*e),this.canvas.height=Math.round(this.canvas.clientHeight*e)}fit(){let e=this.world.N,t=Math.min(this.canvas.clientWidth,this.canvas.clientHeight)/(e*.8),n=Re[0];for(let a of Re)a<=t&&(n=a);this.cam.zoom=n,this.cam.x=e/2,this.cam.y=e/2}zoomAt(e,t,n){let a=this.cam.zoom,r=e>0?Re.find(o=>o>a+1e-6):[...Re].reverse().find(o=>o<a-1e-6);r&&this.zoomTo(r,t,n)}zoomBy(e,t,n){this.zoomTo(this.cam.zoom*e,t,n)}zoomTo(e,t,n){let a=this.toWorld(t,n);this.cam.zoom=Math.max(Re[0],Math.min(Re[Re.length-1],e));let r=this.toWorld(t,n);this.cam.x+=a[0]-r[0],this.cam.y+=a[1]-r[1],this.clampCam()}clampCam(){let e=this.world.N;this.cam.x=Math.max(0,Math.min(e,this.cam.x)),this.cam.y=Math.max(0,Math.min(e,this.cam.y))}toWorld(e,t){let n=this.cam.zoom;return[(e-this.canvas.clientWidth/2)/n+this.cam.x,(t-this.canvas.clientHeight/2)/n+this.cam.y]}toScreen(e,t){let n=this.cam.zoom;return[(e-this.cam.x)*n+this.canvas.clientWidth/2,(t-this.cam.y)*n+this.canvas.clientHeight/2]}simAt(e,t){let[n,a]=this.toWorld(e,t),r=Math.max(3,8/this.cam.zoom),o=null,i=1/0;for(let l of this.engine.sims){if(!l.alive)continue;let c=Math.hypot(l.x-n,l.y-1.5-a);c<r&&c<i&&(i=c,o=l)}return o}drawOverlay(){let e=this.octx,t=this.world;e.clearRect(0,0,t.N,t.N);for(let n of t.patches){if(n.kind==="water")continue;let a=de[n.kind],r=Math.ceil(n.amount/n.max*n.dots.length);e.fillStyle=n.poisonous?"#c9b6ff":a.color;for(let o=0;o<r;o++)e.fillRect(n.dots[o][0],n.dots[o][1],1,1)}for(let n of t.patches){if(!n.claim)continue;let a=n.claim.band!=null?this.engine.bands.find(l=>l.id===n.claim.band):null,r=this.engine.sims.find(l=>l.id===(a&&a.leader!=null?a.leader:n.claim.sim)),o=n.x+n.r+1,i=n.y-n.r;e.fillStyle="#3a2a18",e.fillRect(o,i,1,4),e.fillStyle=r?r.colors.body:"#ffffff",e.fillRect(o+1,i,2,2)}for(let n of t.shelters)e.fillStyle="#5a3b1c",e.fillRect(n.x-3,n.y-2,7,3),e.fillStyle="#8a6a3a",e.fillRect(n.x-2,n.y-3,5,1),e.fillRect(n.x-1,n.y-4,3,1),e.fillStyle="#1c120a",e.fillRect(n.x,n.y-1,1,2);for(let n of t.bodies)e.fillStyle="#d8d2c4",e.fillRect(Math.round(n.x)-1,Math.round(n.y),3,1),e.fillStyle="#6b6458",e.fillRect(Math.round(n.x),Math.round(n.y)-2,1,2);this.overlayDirty=!1}nightAmount(){let e=this.engine.hourAt(this.engine.tick+this.engine.alpha);return e>=6&&e<18?0:e>=18&&e<20.5?(e-18)/2.5:e>=4.5&&e<6?(6-e)/1.5:1}draw(e){let t=this.ctx,n=this.dpr,a=this.cam.zoom,r=this.engine,o=r.alpha,i=this.canvas.width,l=this.canvas.height;if(this.overlayDirty&&this.drawOverlay(),this.follow&&this.selected&&this.selected.alive){let h=this.selected;this.cam.x+=(h.px+(h.x-h.px)*o-this.cam.x)*.2,this.cam.y+=(h.py+(h.y-h.py)*o-this.cam.y)*.2}t.setTransform(1,0,0,1,0,0),t.fillStyle="#0b2a4a",t.fillRect(0,0,i,l),t.imageSmoothingEnabled=!1;let c=a*n,u=i/2-this.cam.x*c,p=l/2-this.cam.y*c;t.setTransform(c,0,0,c,u,p),t.drawImage(this.terrain,0,0),t.drawImage(this.overlay,0,0);for(let h of this.world.fires){let m=(e/120+h.x)%3|0;t.fillStyle="#ff6a00",t.fillRect(Math.round(h.x)-1,Math.round(h.y),3,1),t.fillStyle=m?"#ffd000":"#ff9a00",t.fillRect(Math.round(h.x),Math.round(h.y)-1-(m===2?1:0),1,1)}for(let h of r.sims){if(!h.alive)continue;let m=Math.round(h.px+(h.x-h.px)*o),f=Math.round(h.py+(h.y-h.py)*o),g=h.turn&&h.turn.cur?h.turn.cur.st.type:null;if(g==="sleep"){t.fillStyle=h.colors.head,t.fillRect(m-2,f,1,1),t.fillStyle=h.colors.body,t.fillRect(m-1,f,2,1),t.fillStyle=h.colors.legs,t.fillRect(m+1,f,1,1);continue}t.fillStyle=h.colors.head,t.fillRect(m-1,f-3,2,1),t.fillStyle=h.colors.body,t.fillRect(m-1,f-2,2,2),t.fillStyle=h.colors.legs;let _=g==="move"||g==="explore"?(e/160|0)%2:2;_===2?t.fillRect(m-1,f,2,1):t.fillRect(m-1+_,f,1,1)}t.setTransform(1,0,0,1,0,0);let d=this.nightAmount();if(d>0){t.fillStyle=`rgba(8, 14, 48, ${d*.6})`,t.fillRect(0,0,i,l),t.globalCompositeOperation="lighter";for(let h of this.world.fires){let[m,f]=this.toScreen(h.x,h.y),g=Q(14,4)*a*n,w=t.createRadialGradient(m*n,f*n,0,m*n,f*n,g);w.addColorStop(0,`rgba(255, 140, 30, ${.35*d})`),w.addColorStop(1,"rgba(255, 140, 30, 0)"),t.fillStyle=w,t.fillRect(m*n-g,f*n-g,g*2,g*2)}t.globalCompositeOperation="source-over"}t.font=`${10*n}px ui-monospace, Menlo, monospace`,t.textAlign="center";for(let h of r.sims){if(!h.alive)continue;let[m,f]=this.toScreen(h.px+(h.x-h.px)*o+0,h.py+(h.y-h.py)*o-3),g=m*n,w=f*n,_=h.turn&&h.turn.pending;if(a>=3){if(t.fillStyle="rgba(0,0,0,0.6)",t.fillText(h.name,g+n,w-5*n+n),t.fillStyle=h===this.selected?"#ffb000":"#eadfc4",t.fillText(h.name,g,w-5*n),_){let S=(e/250|0)%4;t.fillStyle="#ffb000",t.fillText(".".repeat(S),g,w-15*n)}}else _&&(e/300|0)%2&&(t.fillStyle="#ffb000",t.fillRect(g-n,w-3*n,2*n,2*n));if(h.speech&&a>=2){let S=h.speech.text;S.length>48&&(S=S.slice(0,46)+"\u2026");let I=w-(a>=3?22:10)*n,k=t.measureText(S).width,$=4*n;t.fillStyle="rgba(234, 223, 196, 0.92)",t.fillRect(g-k/2-$,I-11*n,k+$*2,15*n),t.fillRect(g-n,I+4*n,2*n,3*n),t.fillStyle="#1a1712",t.fillText(S,g,I)}if(h===this.selected){let S=Math.max(5,4*a)*n;t.strokeStyle="#ffb000",t.lineWidth=n,t.strokeRect(g-S,w-S*.6,S*2,S*2)}}this.drawMini()}drawMini(){let e=this.mctx,t=this.world.N,n=this.mini.width,a=n/t;e.imageSmoothingEnabled=!0,e.drawImage(this.terrain,0,0,n,n),e.drawImage(this.overlay,0,0,n,n);for(let c of this.engine.sims)c.alive&&(e.fillStyle=c===this.selected?"#ffb000":c.colors.body,e.fillRect(Math.round(c.x*a)-1,Math.round(c.y*a)-1,3,3));for(let c of this.world.bodies)e.fillStyle="#fff",e.fillRect(Math.round(c.x*a),Math.round(c.y*a),1,1);let[r,o]=this.toWorld(0,0),[i,l]=this.toWorld(this.canvas.clientWidth,this.canvas.clientHeight);e.strokeStyle="#ffb000",e.lineWidth=1,e.strokeRect(r*a+.5,o*a+.5,(i-r)*a,(l-o)*a)}};var Pt="island:save",Ln=1;function pa(s,e){return e instanceof Map?{$map:[...e.entries()]}:e instanceof Set?{$set:[...e]}:e instanceof Uint8Array?{$u8:Array.from(e)}:e===1/0?{$inf:1}:e}function ma(s,e){if(e&&typeof e=="object"){if(e.$map)return new Map(e.$map);if(e.$set)return new Set(e.$set);if(e.$u8)return Uint8Array.from(e.$u8);if(e.$inf)return 1/0}return e}function qn(){try{let s=localStorage.getItem(Pt);if(!s)return null;let e=JSON.parse(s,ma);return e&&e.v===Ln?e:null}catch(s){return console.warn("could not read the saved island:",s),null}}function Dn(){try{localStorage.removeItem(Pt)}catch{}}function ga(s,e){let t=s.tick-e.days*b.dayTicks,n=s.world,a=s.sims.map(r=>{let{turn:o,...i}=r;return{...i,home:r.home?n.shelters.indexOf(r.home):-1,status:r.alive?"idle":r.status,waitingSince:null,speech:null,chat:r.chat.filter(l=>!l.pending),decisions:r.decisions.filter(l=>l.tick>=t).map((l,c,u)=>({...l,cut:null,prompt:c>=u.length-e.prompts?l.prompt:null}))}});return{v:Ln,seed:n.seed,N:n.N,savedAt:Date.now(),tick:s.tick,events:s.events,flintFound:s.flintFound,bands:s.bands,story:s.story.map(({day:r,text:o,by:i,at:l})=>({day:r,text:o,by:i,at:l})),nextBandId:s.nextBandId,nextOfferId:s.nextOfferId,nextSimId:Math.max(0,...s.sims.map(r=>r.id))+1,world:{amounts:n.patches.map(r=>r.amount),fallow:n.patches.map(r=>r.fallow||0),claims:n.patches.map(r=>r.claim||null),fires:n.fires,shelters:n.shelters,bodies:n.bodies},sims:a}}function Un(s){let e=b.historyDays;for(let t of[{days:e,prompts:3},{days:e/2,prompts:1},{days:e/8,prompts:0},{days:0,prompts:0}])try{return localStorage.setItem(Pt,JSON.stringify(ga(s,t),pa)),!0}catch(n){if(!(n&&(n.name==="QuotaExceededError"||n.code===22)))return console.warn("could not save the island:",n),!1}return console.warn("the island is too big to save in this browser's storage"),!1}function jn(s,e){let t=s.world;return e.seed!==t.seed||e.N!==t.N?!1:(s.tick=e.tick,s.events=e.events||[],s.flintFound=e.flintFound,s.bands=e.bands||[],s.story=e.story||[],s.nextBandId=e.nextBandId||1,s.nextOfferId=e.nextOfferId||1,s.rng=Ce(`sims:${t.seed}:${e.tick}`),e.world.amounts.forEach((n,a)=>{t.patches[a]&&(t.patches[a].amount=n)}),(e.world.fallow||[]).forEach((n,a)=>{t.patches[a]&&n&&(t.patches[a].fallow=n)}),(e.world.claims||[]).forEach((n,a)=>{t.patches[a]&&(t.patches[a].claim=n)}),t.fires=e.world.fires||[],t.shelters=e.world.shelters||[],t.bodies=e.world.bodies||[],s.sims=e.sims.map(n=>({...n,home:n.home>=0&&t.shelters[n.home]||null,turn:null,explored:n.explored||new Uint8Array(Math.ceil(t.N/b.exploreCell)**2),nextTurnAt:e.tick+1})),pn(e.nextSimId),!0)}var D=s=>String(s).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]),ie=(s,e=document)=>e.querySelector(s),ya=["thirst","hunger","energy","health","warmth","social","purpose"],wa=new Set(["thirst","hunger"]),pt=class{constructor(e,t){this.e=e,this.r=t,this.tab="sim",this.subtab="decisions",this.selectedId=null,this.renderedDecisions=0,this.lastSlow=0,this.bind(),this.renderLegend(),e.onEvent=n=>this.addEvent(n)}bind(){let e=this.e,t=this.r;ie("#pause").onclick=()=>this.togglePause(),document.querySelectorAll("[data-speed]").forEach(u=>{u.onclick=()=>{e.speed=+u.dataset.speed,e.paused=!1,this.syncButtons()}}),ie("#add").onclick=()=>{if(!e.decider)return;let u=e.addCastaway();this.select(u)},ie("#wreck").onclick=()=>{e.decider&&e.shipwreck()},ie("#newisle").onclick=()=>{if(e.sims.length&&!confirm("Start a new island? This one, and its castaways, will be gone."))return;e.noSave=!0,Dn();let u=new URLSearchParams(location.search);u.set("seed",Xe()),location.search=u.toString()},ie("#follow").onclick=()=>{t.follow=!t.follow,this.syncButtons()},document.querySelectorAll("#side nav button").forEach(u=>{u.onclick=()=>{this.tab=u.dataset.tab,this.showTab()}}),ie("#side-toggle").onclick=()=>document.body.classList.toggle("side-closed");let n=t.canvas,a=null,r=new Map,o=null;n.addEventListener("pointerdown",u=>{if(n.setPointerCapture(u.pointerId),r.set(u.pointerId,[u.offsetX,u.offsetY]),r.size===2){let[p,d]=[...r.values()];o={d:Math.hypot(p[0]-d[0],p[1]-d[1])},a=null}else a={x:u.offsetX,y:u.offsetY,cx:t.cam.x,cy:t.cam.y,moved:!1}}),n.addEventListener("pointermove",u=>{if(r.has(u.pointerId)&&r.set(u.pointerId,[u.offsetX,u.offsetY]),o&&r.size===2){let[h,m]=[...r.values()],f=Math.hypot(h[0]-m[0],h[1]-m[1]);f>0&&o.d>0&&t.zoomBy((f/o.d)**b.zoomSpeed,(h[0]+m[0])/2,(h[1]+m[1])/2),o.d=f;return}if(!a)return;let p=u.offsetX-a.x,d=u.offsetY-a.y;!a.moved&&Math.hypot(p,d)>4&&(a.moved=!0,t.follow=!1,this.syncButtons()),a.moved&&(t.cam.x=a.cx-p/t.cam.zoom,t.cam.y=a.cy-d/t.cam.zoom,t.clampCam())});let i=u=>{if(r.delete(u.pointerId),r.size<2&&(o=null),a&&!a.moved){let p=t.simAt(u.offsetX,u.offsetY);this.select(p)}a=null};n.addEventListener("pointerup",i),n.addEventListener("pointercancel",u=>{r.delete(u.pointerId),a=null,o=null}),n.addEventListener("wheel",u=>{u.preventDefault();let p=u.deltaY*(u.deltaMode===1?16:u.deltaMode===2?400:1);t.zoomBy(1.4**(-p/100*b.zoomSpeed),u.offsetX,u.offsetY)},{passive:!1});let l=t.mini,c=u=>{let p=l.getBoundingClientRect();t.cam.x=(u.clientX-p.left)/p.width*e.world.N,t.cam.y=(u.clientY-p.top)/p.height*e.world.N,t.follow=!1,this.syncButtons()};l.addEventListener("pointerdown",u=>{c(u),l.setPointerCapture(u.pointerId)}),l.addEventListener("pointermove",u=>{u.buttons&&c(u)}),addEventListener("keydown",u=>{if(u.target.closest&&u.target.closest("input, textarea"))return;let p=40/t.cam.zoom;if(u.key===" ")u.preventDefault(),this.togglePause();else if(u.key==="f")t.follow=!t.follow,this.syncButtons();else if(u.key==="+"||u.key==="=")t.zoomAt(1,t.canvas.clientWidth/2,t.canvas.clientHeight/2);else if(u.key==="-")t.zoomAt(-1,t.canvas.clientWidth/2,t.canvas.clientHeight/2);else if(u.key==="ArrowLeft")t.cam.x-=p;else if(u.key==="ArrowRight")t.cam.x+=p;else if(u.key==="ArrowUp")t.cam.y-=p;else if(u.key==="ArrowDown")t.cam.y+=p;else if(u.key==="Escape")this.select(null);else return;t.clampCam()}),this.syncButtons(),this.showTab()}togglePause(){this.e.decider&&(this.e.paused=!this.e.paused,this.syncButtons())}syncButtons(){ie("#pause").textContent=this.e.paused?"\u25B6 play":"\u275A\u275A pause",document.querySelectorAll("[data-speed]").forEach(e=>e.classList.toggle("on",!this.e.paused&&+e.dataset.speed===this.e.speed)),ie("#follow").classList.toggle("on",this.r.follow)}showTab(){document.querySelectorAll("#side nav button").forEach(e=>e.classList.toggle("on",e.dataset.tab===this.tab)),document.querySelectorAll("#side section").forEach(e=>{e.hidden=e.id!==`tab-${this.tab}`}),this.tab==="sim"&&this.renderSimTab(!0)}select(e){this.selectedId=e?e.id:null,this.r.selected=e||null,e||(this.r.follow=!1),this.renderedDecisions=0,this.tab="sim",document.body.classList.remove("side-closed"),this.showTab(),this.syncButtons()}get sim(){return this.e.sims.find(e=>e.id===this.selectedId)||null}update(e){let t=this.e,n=t.night?"\u263E":"\u2600";ie("#clock").textContent=`day ${t.dayAt(t.tick)} ${ye(t,t.tick)} ${n}`;let a=t.tps.toFixed(1),r=t.stalled?" \xB7 waiting on decider":"";ie("#stats").textContent=`${t.alive} alive \xB7 ${t.thinking} thinking \xB7 ${a} ticks/s${r}`,ie("#stats").classList.toggle("warn",t.stalled);let o=t.decider;ie("#decider").textContent=o?`mind: ${o.label} \xB7 ${o.pending} queued \xB7 avg ${o.done?Math.round(o.totalMs/o.done):0} ms${o.errors?` \xB7 ${o.errors} errors`:""}`:"mind: not chosen yet",this.tab==="story"&&e-(this.lastStory||0)>150&&(this.lastStory=e,this.renderStory()),this.tab==="live"&&e-(this.lastLive||0)>100&&(this.lastLive=e,this.renderLive()),e-this.lastSlow>400&&(this.lastSlow=e,this.tab==="sim"&&this.renderSimTab(!1))}renderStory(){let e=ie("#tab-story"),t=this.e;e.dataset.wired||(e.dataset.wired="1",e.innerHTML='<div class="st-top"><p class="hint st-sum"></p><button class="st-dl">download</button></div><div class="st-chapters"></div>',this.storyEls=new Map,e.querySelector(".st-dl").onclick=()=>{let o=`# The island ${t.world.seed}

`+t.story.filter(l=>l.text).map(l=>`## Day ${l.day}

${l.text}
`).join(`
`),i=document.createElement("a");i.href=URL.createObjectURL(new Blob([o],{type:"text/markdown"})),i.download=`island-${t.world.seed}-story.md`,i.click(),setTimeout(()=>URL.revokeObjectURL(i.href),1e3)});let n=t.dayAt(t.tick);e.querySelector(".st-sum").textContent=t.story.length?`${t.story.length} day${t.story.length>1?"s":""} so far. Day ${n}'s chapter is written at dawn.`:`The first chapter is written at dawn, when day ${n} ends.`,e.querySelector(".st-dl").hidden=!t.story.some(r=>r.text);let a=e.querySelector(".st-chapters");for(let r of t.story){let o;if(r.text)o=r.text.split(/\n\s*\n|\n/).filter(c=>c.trim()).map(c=>`<p>${D(c.trim())}</p>`).join("");else{let c=r.req&&r.req.live;o=c&&c.text?`<p class="st-live">${D(c.text)}<span class="caret">\u258C</span></p>`:`<p class="hint">${c&&c.state==="queued"?"waiting for the model\u2026":"being written\u2026"}</p>`}let i=`<h4>Day ${r.day}${r.by==="notes"?" <small>(from the notes, no model)</small>":""}</h4>${o}`,l=this.storyEls.get(r.day);l||(l=document.createElement("article"),l.className="chapter",this.storyEls.set(r.day,l),a.appendChild(l)),l._html!==i&&(l._html=i,l.innerHTML=i)}!t.story.length&&!a.innerHTML&&(a.innerHTML="")}renderLive(){let e=ie("#tab-live"),t=this.e.decider;e.dataset.wired||(e.dataset.wired="1",e.innerHTML='<p class="hint lv-sum"></p><div class="lv-cards"></div>',this.liveCards=new Map,e.onclick=d=>{let h=d.target.closest("[data-sim]"),m=h&&this.e.simById(+h.dataset.sim);m&&(this.select(m),m.alive&&(this.r.cam.x=m.x,this.r.cam.y=m.y))});let n=e.querySelector(".lv-sum"),a=e.querySelector(".lv-cards");if(!t||!t.live){n.textContent="Pick a model to watch the castaways think. Without one they choose by need, instantly.",a.innerHTML="",this.liveCards.clear();return}let r=performance.now(),o=d=>`${(d/1e3).toFixed(1)} s`,i=d=>{let h;return(h=/step (\d+)/.exec(d))?`step ${h[1]}`:(h=/^answering (.+)'s offer/.exec(d))?`reply to ${h[1]}`:(h=/^speaking (to .+)/.exec(d))?h[1]:/diary/.test(d)?"diary":/question/.test(d)?"to you":d},l=new Map;for(let d of t.live.values()){let h=l.get(d.simId);(!h||h.state==="queued"&&(d.state!=="queued"||d.t0<h.t0))&&l.set(d.simId,d)}let c=[...t.live.values()].filter(d=>d.state!=="queued").length,u=[...t.live.values()].filter(d=>d.state==="queued").length;n.textContent=`${c} of ${t.parallel} thinking \xB7 ${u} waiting in line${this.e.paused?" \xB7 paused":""}. Click a card to follow that castaway.`;let p=this.e.sims.slice().sort((d,h)=>h.alive-d.alive||d.name.localeCompare(h.name));for(let d of p){let h=l.get(d.id),m=(t.history.get(d.id)||[]).map(I=>{let k=D(i(I.what)),$=I.meant&&I.meant!==I.raw?` <span class="lv-meant">= ${D(I.meant)}</span>`:"";return`<div class="lv-line ${I.kind}"><span class="lv-tag">${k}</span><span class="lv-txt">${D(I.raw)||"<i>(nothing)</i>"}${$}</span></div>`}),f;if(!d.alive)f=`died of ${d.diedOf}`;else if(!h)f=d.status;else if(h.state==="queued")f=`waiting in line \xB7 ${o(r-h.t0)}`;else{let I=D(i(h.what));h.state==="reading"?(f=`reading its prompt${h.total?` \xB7 ${Math.round(100*h.read/h.total)}%`:""}`,m.push(`<div class="lv-line ${h.kind} now"><span class="lv-tag">${I}</span><span class="lv-txt"><span class="caret">\u258C</span></span></div>`)):(f=`writing \xB7 ${o(r-h.started)}`,m.push(`<div class="lv-line ${h.kind} now"><span class="lv-tag">${I}</span><span class="lv-txt">${D(h.text)}<span class="caret">\u258C</span></span></div>`))}m.length||m.push('<div class="lv-line"><span class="lv-tag"></span><span class="lv-txt"><i>nothing generated yet</i></span></div>');let g=h&&h.state!=="queued"?" busy":"",w=`<div class="lv-h"><i class="sw" style="background:${d.colors.body}"></i><b>${D(d.name)}</b><span>${D(f)}</span></div><div class="lv-log">${m.join("")}</div>`,_=this.liveCards.get(d.id);_||(_=document.createElement("div"),_.dataset.sim=d.id,this.liveCards.set(d.id,_));let S=`lv${g}${d.alive?"":" dead"}`;_.className!==S&&(_.className=S),_._html!==w&&(_._html=w,_.innerHTML=w)}p.forEach((d,h)=>{let m=this.liveCards.get(d.id);a.children[h]!==m&&a.insertBefore(m,a.children[h]||null)})}renderSimTab(e){let t=ie("#tab-sim"),n=this.sim;if(!n){let a=this.e.sims.slice().sort((r,o)=>o.alive-r.alive||r.name.localeCompare(o.name)).map(r=>`<li data-id="${r.id}" class="${r.alive?"":"dead"}"><i style="background:${r.colors.body}"></i>${D(r.name)}<span>${D(r.alive?r.status:`died of ${r.diedOf}`)}</span></li>`).join("");t.innerHTML=`<p class="hint">Click a castaway on the island, or pick one:</p><ul class="simlist">${a}</ul>`,t.querySelectorAll("li").forEach(r=>{r.onclick=()=>{let o=this.e.sims.find(i=>i.id===+r.dataset.id);this.select(o),o.alive&&(this.r.cam.x=o.x,this.r.cam.y=o.y,this.r.cam.zoom<3&&(this.r.cam.zoom=3))}});return}(e||!t.querySelector(".insp"))&&(t.innerHTML=`
        <div class="insp">
          <div class="insp-head">
            <button class="back" title="all castaways">\u25C2</button>
            <i class="swatch" style="background:${n.colors.body}"></i>
            <b>${D(n.name)}</b>
            <span class="goal">${D(n.goal.id)}</span>
          </div>
          <p class="story">${D(n.backstory)} <em>Goal: ${D(n.goal.text)}.</em></p>
          <div class="traits">${De.map(a=>`<span title="${a}">${a.slice(0,3)} <b>${n.traits[a]}</b></span>`).join("")}</div>
          <div class="needs"></div>
          <div class="inv"></div>
          <div class="plan"></div>
          <form class="whisper" autocomplete="off">
            <input name="w" maxlength="200" placeholder="whisper a thought into ${D(n.name)}'s head\u2026" ${n.alive?"":"disabled"}>
            <button ${n.alive?"":"disabled"}>whisper</button>
          </form>
          <nav class="sub">
            <button data-sub="decisions">Decisions</button>
            <button data-sub="memory">Memory</button>
            <button data-sub="ask">Ask</button>
          </nav>
          <div class="subbody" data-body="decisions"><div class="decs"></div></div>
          <div class="subbody" data-body="memory"></div>
          <div class="subbody" data-body="ask">
            <div class="chat"></div>
            <form class="askf" autocomplete="off">
              <input name="q" maxlength="300" placeholder="ask ${D(n.name)} something\u2026" ${n.alive?"":"disabled"}>
              <button ${n.alive?"":"disabled"}>ask</button>
            </form>
            <p class="hint">${D(n.name)} answers in character from what they know. Questions jump the model's queue.</p>
          </div>
        </div>`,t.querySelector(".back").onclick=()=>this.select(null),t.querySelector(".whisper").onsubmit=a=>{a.preventDefault();let r=a.target.elements.w;r.value.trim()&&(this.e.whisper(n,r.value),r.value="",r.placeholder="whispered. It may stick, or fade overnight.")},t.querySelector(".askf").onsubmit=a=>{a.preventDefault();let r=a.target.elements.q;r.value.trim()&&(this.e.ask(n,r.value).then(()=>this.renderChat(t,n)),r.value="",this.renderChat(t,n))},t.querySelectorAll(".sub button").forEach(a=>{a.onclick=()=>{this.subtab=a.dataset.sub,this.syncSub(t),this.renderMemory(t,n)}}),this.renderedDecisions=0,this.syncSub(t)),this.renderNeeds(t,n),this.renderDecisions(t,n),this.subtab==="memory"&&this.renderMemory(t,n),this.subtab==="ask"&&this.renderChat(t,n)}renderChat(e,t){let n=e.querySelector(".chat");if(!n)return;let a=t.chat.map(r=>r.pending?"\u2026":r.text).join("|");n.dataset.key!==a&&(n.dataset.key=a,n.innerHTML=t.chat.length?t.chat.map(r=>`<p class="${r.who==="you"?"you":"them"}"><b>${D(r.who)}</b> ${r.pending?"<i>thinking\u2026</i>":D(r.text)}</p>`).join(""):'<p class="hint">Ask why they did something, who they trust, or what they plan.</p>',n.scrollTop=n.scrollHeight)}syncSub(e){e.querySelectorAll(".sub button").forEach(t=>t.classList.toggle("on",t.dataset.sub===this.subtab)),e.querySelectorAll(".subbody").forEach(t=>{t.hidden=t.dataset.body!==this.subtab})}renderNeeds(e,t){let n=t.needs,a=Me(n);e.querySelector(".needs").innerHTML=ya.map(p=>{let d=Math.round(n[p]),h=wa.has(p)?100-d:d;return`<div class="need ${h<20?"crit":h<45?"low":""}"><span class="k">${p}</span><span class="bar"><i style="width:${d}%"></i></span><span class="w">${D(a[p])}</span></div>`}).join("")+(t.alive?"":`<p class="dead-note">Died of ${D(t.diedOf)}.</p>`);let r=Object.entries(t.inv).filter(([,p])=>p>0).map(([p,d])=>`${d} ${D(Z(p,t))}`),o=le(this.e,t),i=o?` \xB7 ${o.leader===t.id?"leads":"in"} <b>${D(o.name)}</b>`:"",l=t.speech?`<p class="said">\u201C${D(t.speech.text)}\u201D</p>`:"";e.querySelector(".inv").innerHTML=`<span class="lbl">carrying</span> ${r.length?r.join(", "):"nothing"}${t.home?" \xB7 has a shelter":""}${i}${l}`;let c=t.turn,u="";if(!t.alive)u="";else if(!c)u=`<span class="lbl">status</span> ${D(t.status)}`;else{let p=c.steps.map((h,m)=>`<li class="${m<c.execIndex-1||m===c.execIndex-1&&!c.cur?"done":m===c.execIndex-1?"now":"next"}">${D(h.label)} <small>(${h.cost})</small></li>`).join(""),d=c.pending?'<li class="think">thinking\u2026</li>':"";u=`<span class="lbl">turn ${c.no} \xB7 budget ${c.budget} \xB7 ${c.ctx.left} left to plan</span><ol>${p}${d}</ol>`}t.lastInterrupt&&this.e.tick-t.lastInterrupt.tick<30&&(u+=`<p class="interrupt">interrupted: ${D(t.lastInterrupt.reason)}</p>`),e.querySelector(".plan").innerHTML=u}renderDecisions(e,t){let n=e.querySelector(".decs");if(!n)return;let a=t.decisions;this.renderedDecisions===0&&(this.lastDrawnDec=null);let r=this.lastDrawnDec?a.lastIndexOf(this.lastDrawnDec)+1:0;this.lastDrawnDec&&r===0&&(n.innerHTML="",r=0),!a.length&&!n.innerHTML&&(n.innerHTML='<p class="hint empty">No decisions yet.</p>');let o=[];for(let i=r;i<a.length;i++)o.push(this.decisionHtml(a[i]));if(o.length){let i=n.querySelector(".empty");i&&i.remove(),n.insertAdjacentHTML("afterbegin",o.reverse().join("")),this.lastDrawnDec=a[a.length-1],this.renderedDecisions=a.length}for(;n.children.length>a.length&&n.children.length>1;)n.lastElementChild.remove()}decisionHtml(e){let t=this.e,n=e.menu.map(o=>{let i=e.probs[o.name]||0,l=Math.round(i*100);return`<div class="opt ${o.name===e.name?"chosen":""}"><span class="bar"><i style="width:${Math.max(1,l)}%"></i></span><span class="p">${l}%</span><span class="t"><b>${D(o.name)}</b> ${D(o.label)}${o.cost?` <small>(${o.cost})</small>`:""}</span></div>`}).join(""),a=e.then&&e.thenMenu?'<div class="dec-then">then, in the same answer:</div>'+e.thenMenu.map(o=>{let i=Math.round((e.thenProbs[o.name]||0)*100);return`<div class="opt ${o.name===e.then?"chosen":""}"><span class="bar"><i style="width:${Math.max(1,i)}%"></i></span><span class="p">${i}%</span><span class="t"><b>${D(o.name)}</b> ${D(o.label)}${o.cost?` <small>(${o.cost})</small>`:""}</span></div>`}).join(""):"",r=e.cut&&e.cut.length?`<details><summary>${e.cut.length} option(s) left off the menu</summary><ul>${e.cut.map(o=>`<li>${D(o)}</li>`).join("")}</ul></details>`:"";return`<div class="dec">
      ${e.reply?`<div class="dec-r">reply: ${D(e.reply)}</div>`:""}
      <div class="dec-h">day ${t.dayAt(e.tick)} ${ye(t,e.tick)} \xB7 ${e.reply?"answer to an offer":`turn ${e.turn} step ${e.step} \xB7 ${e.left}/${e.budget} pts`} \xB7 ${e.ms} ms${e.invalid?` \xB7 <b>invalid answer${e.raw?`: ${D(e.raw)}`:""}</b>`:""}</div>
      ${n}${a}${r}
      ${e.prompt?`<details><summary>prompt</summary><pre>${D(e.prompt)}</pre></details>`:""}
    </div>`}renderMemory(e,t){let n=e.querySelector('[data-body="memory"]');if(!n||n.hidden)return;let a=this.e,r=a.world,o=t.mem,i=t.lastSleep?` <small>\xB7 last sleep ${Math.round(t.lastSleep.q*100)}%</small>`:"",l=o.diary.slice().reverse().map(g=>`<li><small>day ${g.day}</small> ${D(g.text)}</li>`).join(""),c=o.lessons.map(g=>`<li class="${g.whisper?"whisper":""}">${D(g.text)}${g.whisper?" <small>(your whisper)</small>":""}</li>`).join(""),u=[...o.opinions.entries()].reverse().map(([g,w])=>`<li><b>${D(g)}</b> ${D(w.text)}</li>`).join(""),p=[...t.rel.entries()].map(([g,w])=>({o:a.simById(g),r:w})).filter(g=>g.o).sort((g,w)=>w.r.aff-g.r.aff).map(({o:g,r:w})=>`<li class="${g.alive?"":"dead"}"><i style="background:${g.colors.body}"></i>${D(g.name)} <small>${D(ge(t,g))} \xB7 affinity ${Math.round(w.aff)} \xB7 trust ${Math.round(w.trust)}${g.alive?"":" \xB7 dead"}</small></li>`).join(""),d=[...t.places.values()].sort((g,w)=>w.seen-g.seen).map(g=>{let w=r.patches[g.id],_=w.kind==="water"?"":` \xB7 ${g.amount} left`,S=g.toldBy!=null?` \xB7 told by ${D(a.simById(g.toldBy)?.name||"someone")}${g.lie?" <b class='lie'>(a lie)</b>":""}`:"";return`<li>${D(he(w,t))} <small>(${Math.round(w.ax)}, ${Math.round(w.ay)}) \xB7 seen ${D(rt(a.tick-g.seen))}${_}${S}</small></li>`}).join(""),h=t.log.slice(-40).reverse().map(g=>`<li class="${g.whisper?"whisper":g.imp>=.7?"imp":""}"><small>day ${a.dayAt(g.tick)} ${ye(a,g.tick)}</small> ${D(g.text)}</li>`).join(""),m=[...t.biomesSeen].map(g=>rn[g]).join(", "),f=`
      <h4>Kept after sleeping${i}</h4>
      ${t.whisper?`<p class="whisper">On their mind: \u201C${D(t.whisper.text)}\u201D <small>(your whisper, decided tonight)</small></p>`:""}
      <h5>Diary</h5><ul class="mem">${l||"<li class='hint'>Nothing yet. Notes are written when they sleep at night.</li>"}</ul>
      ${c?`<h5>Lessons</h5><ul class="mem">${c}</ul>`:""}
      ${u?`<h5>Opinions</h5><ul class="mem">${u}</ul>`:""}
      <h4>People</h4><ul class="mem people">${p||"<li class='hint'>Hasn't met anyone yet.</li>"}</ul>
      <h4>Places remembered (${t.places.size}/${b.memoryPlaces})</h4><ul class="mem">${d||"<li>none</li>"}</ul>
      <h4>Raw log, newest first</h4><ul class="mem log">${h}</ul>
      <p class="hint">Land seen: ${D(m||"none")}.</p>`;n._html!==f&&(n._html=f,n.innerHTML=f)}addEvent(e){let t=ie("#tab-events"),n=this.e,a=document.createElement("li");a.className=`ev ev-${e.type}`,a.innerHTML=`<small>day ${n.dayAt(e.tick)} ${ye(n,e.tick)}</small> ${D(e.text)}`,a.onclick=()=>{let i=n.sims.find(l=>l.id===e.simId);e.x!=null&&(this.r.cam.x=e.x,this.r.cam.y=e.y,this.r.cam.zoom<3&&(this.r.cam.zoom=3)),i&&this.select(i)};let r=t.querySelector("ul");for(r||(t.innerHTML="<ul class='events'></ul>",r=t.querySelector("ul")),r.prepend(a);r.children.length>200;)r.lastElementChild.remove();let o=document.querySelector('#side nav [data-tab="events"]');this.tab!=="events"&&o.classList.add("ping"),this.tab==="events"&&o.classList.remove("ping")}renderLegend(){let e=Object.entries(de).map(([n,a])=>`<li><i style="background:${a.color}"></i>${D(a.label)} <small>${a.cost} pts \u2192 ${a.yield} ${D(a.item)}${a.regen?`, regrows in ${a.regen} ticks`:", never regrows"}${a.needs?`, needs a ${a.needs}`:""}</small></li>`).join(""),t=Object.values(ke).map(n=>`<li>${D(n.label)} <small>${Object.entries(n.needs).map(([a,r])=>`${r} ${a}`).join(" + ")}${n.requires?` (holding ${n.requires})`:""}, ${n.cost} pts</small></li>`).join("");ie("#tab-island").innerHTML=`
      <p class="hint">Seed <b>${D(this.e.world.seed)}</b>. The seed is in the URL, so a link brings back the same island.</p>
      <h4>Resources</h4><ul class="legend"><li><i style="background:#4ec3ff"></i>fresh water <small>spring, pond, stream: 1 pt to drink</small></li>${e}<li><i style="background:#c9b6ff"></i>toadstools <small>look like mushrooms to most</small></li></ul>
      <h4>Crafting</h4><ul class="legend">${t}</ul>
      <h4>Keys</h4><p class="hint">drag pan \xB7 wheel zoom \xB7 space pause \xB7 f follow \xB7 esc deselect</p>`}};var ba=Object.defineProperty,_a=Object.defineProperties,va=Object.getOwnPropertyDescriptors,wt=Object.getOwnPropertySymbols,ls=Object.prototype.hasOwnProperty,cs=Object.prototype.propertyIsEnumerable,Gt=(s,e)=>(e=Symbol[s])?e:Symbol.for("Symbol."+s),ka=Math.pow,Ht=(s,e,t)=>e in s?ba(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t,K=(s,e)=>{for(var t in e||(e={}))ls.call(e,t)&&Ht(s,t,e[t]);if(wt)for(var t of wt(e))cs.call(e,t)&&Ht(s,t,e[t]);return s},ce=(s,e)=>_a(s,va(e)),Wn=(s,e)=>{var t={};for(var n in s)ls.call(s,n)&&e.indexOf(n)<0&&(t[n]=s[n]);if(s!=null&&wt)for(var n of wt(s))e.indexOf(n)<0&&cs.call(s,n)&&(t[n]=s[n]);return t},C=(s,e,t)=>Ht(s,typeof e!="symbol"?e+"":e,t),x=(s,e,t)=>new Promise((n,a)=>{var r=l=>{try{i(t.next(l))}catch(c){a(c)}},o=l=>{try{i(t.throw(l))}catch(c){a(c)}},i=l=>l.done?n(l.value):Promise.resolve(l.value).then(r,o);i((t=t.apply(s,e)).next())}),Ne=function(s,e){this[0]=s,this[1]=e},Qt=(s,e,t)=>{var n=(o,i,l,c)=>{try{var u=t[o](i),p=(i=u.value)instanceof Ne,d=u.done;Promise.resolve(p?i[0]:i).then(h=>p?n(o==="return"?o:"next",i[1]?{done:h.done,value:h.value}:h,l,c):l({value:h,done:d})).catch(h=>n("throw",h,l,c))}catch(h){c(h)}},a=o=>r[o]=i=>new Promise((l,c)=>n(o,i,l,c)),r={};return t=t.apply(s,e),r[Gt("asyncIterator")]=()=>r,a("next"),a("throw"),a("return"),r},ds=(s,e,t)=>(e=s[Gt("asyncIterator")])?e.call(s):(s=s[Gt("iterator")](),e={},t=(n,a)=>(a=s[n])&&(e[n]=r=>new Promise((o,i,l)=>(r=a.call(s,r),l=r.done,Promise.resolve(r.value).then(c=>o({value:c,done:l}),i)))),t("next"),t("return"),e),hs={maxFileSize:4*1024*1024*1024-1,shardSize:2*1024*1024*1024},us=1179993927,fs="general.alignment",xa="split.no",ps="split.count",$a="split.tensors.count",Ma={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},ms=class extends Error{},Sa=class{constructor(s){this.bytes=s,C(this,"pos",0),C(this,"view"),this.view=new DataView(s.buffer,s.byteOffset,s.byteLength)}need(s){if(this.pos+s>this.bytes.byteLength)throw new ms}u32(){this.need(4);let s=this.view.getUint32(this.pos,!0);return this.pos+=4,s}u16(){this.need(2);let s=this.view.getUint16(this.pos,!0);return this.pos+=2,s}u64(){this.need(8);let s=Number(this.view.getBigUint64(this.pos,!0));return this.pos+=8,s}skip(s){this.need(s),this.pos+=s}str(){let s=this.u64();this.need(s);let e=new TextDecoder().decode(this.bytes.subarray(this.pos,this.pos+s));return this.pos+=s,e}skipValue(s){if(s===8)this.skip(this.u64());else if(s===9){let e=this.u32(),t=this.u64();if(e===8||e===9)for(let n=0;n<t;n++)this.skipValue(e);else this.skip(t*this.typeSize(e))}else this.skip(this.typeSize(s))}slice(s){return this.bytes.slice(s,this.pos)}typeSize(s){let e=Ma[s];if(e===void 0)throw new Error(`Unknown GGUF type ${s}`);return e}},Aa=s=>{let e=new Sa(s);if(e.u32()!==us)throw new Error("Not a GGUF file");let t=e.u32();if(t<2)throw new Error(`Unsupported GGUF version ${t}`);let n=e.u64(),a=e.u64(),r=[],o=32,i=0,l="",c="";for(let d=0;d<a;d++){let h=e.pos,m=e.str(),f=e.u32();m===fs&&f===4?o=e.u32():m===ps&&f===2?i=e.u16():m==="general.architecture"&&f===8?l=e.str():m==="general.type"&&f===8?c=e.str():e.skipValue(f),r.push({key:m,raw:e.slice(h)})}let u=[];for(let d=0;d<n;d++){let h=e.pos,m=e.str(),f=e.u32();e.skip(f*8+4);let g=e.slice(h);u.push({name:m,raw:g,offset:e.u64()})}let p=Math.ceil(e.pos/o)*o;return{version:t,splitCount:i,arch:l,type:c,kvs:r,tensors:u,alignment:o,dataStart:p}},gs=s=>x(void 0,null,function*(){let e=8388608;for(;;){e=Math.min(e,s.size);let t=new Uint8Array(yield s.slice(0,e).arrayBuffer());try{return Aa(t)}catch(n){if(!(n instanceof ms)||e===s.size)throw n;e*=4}}}),Ea=s=>x(void 0,null,function*(){let e=yield gs(s);return{arch:e.arch,type:e.type,splitCount:e.splitCount,tensorNames:e.tensors.map(t=>t.name)}}),Ra=class{constructor(){C(this,"parts",[]),C(this,"length",0)}bytes(s){this.parts.push(s),this.length+=s.byteLength}num(s,e,t){let n=new Uint8Array(e);t(new DataView(n.buffer)),this.bytes(n)}u16(s){this.num(s,2,e=>e.setUint16(0,s,!0))}u32(s){this.num(s,4,e=>e.setUint32(0,s,!0))}i32(s){this.num(s,4,e=>e.setInt32(0,s,!0))}u64(s){this.num(s,8,e=>e.setBigUint64(0,BigInt(s),!0))}str(s){let e=new TextEncoder().encode(s);this.u64(e.byteLength),this.bytes(e)}finish(s){let e=Math.ceil(this.length/s)*s,t=new Uint8Array(e),n=0;for(let a of this.parts)t.set(a,n),n+=a.byteLength;return t}},Na=s=>x(void 0,null,function*(){let{maxFileSize:e,shardSize:t}=hs;if(s.size<e)return[s];let n=yield gs(s);if(n.splitCount>1)throw new Error("A shard of a split GGUF is bigger than 4GB, please split the model into smaller shards");let{tensors:a,alignment:r,dataStart:o}=n,i=s.size-o,l=[],c=0;a.forEach((h,m)=>{let f=m+1<a.length?a[m+1].offset:i;if(f<h.offset||m===0&&h.offset!==0)throw new Error("GGUF tensors are not stored in order");(l.length===0||f-c>t)&&(l.push([]),c=h.offset),l[l.length-1].push(h)});let u=n.kvs.find(h=>h.key===fs),p=(s.name||"model").replace(/\.gguf$/i,""),d=h=>String(h).padStart(5,"0");return l.map((h,m)=>{let f=h[0].offset,g=m+1<l.length?l[m+1][0].offset:i,w=m===0?n.kvs.filter(k=>!k.key.startsWith("split.")):u?[u]:[],_=new Ra;_.u32(us),_.u32(n.version),_.u64(h.length),_.u64(w.length+3);for(let k of w)_.bytes(k.raw);_.str(xa),_.u32(2),_.u16(m),_.str(ps),_.u32(2),_.u16(l.length),_.str($a),_.u32(5),_.i32(a.length);for(let k of h)_.bytes(k.raw),_.u64(k.offset-f);let S=_.finish(r),I=s.slice(o+f,o+g);return new File([S,I],`${p}-${d(m+1)}-of-${d(l.length)}.gguf`)})}),ys=1,ws={erro_evt:{name:"erro_evt",structName:"glue_msg_error",className:"GlueMsgError",fields:[{type:"str",name:"message",isNullable:!1}]},load_req:{name:"load_req",structName:"glue_msg_load_req",className:"GlueMsgLoadReq",fields:[{type:"arr_str",name:"model_paths",isNullable:!1},{type:"str",name:"mmproj_path",isNullable:!0},{type:"bool",name:"n_ctx_auto",isNullable:!1},{type:"bool",name:"use_mmap",isNullable:!1},{type:"bool",name:"use_mlock",isNullable:!1},{type:"int",name:"n_gpu_layers",isNullable:!1},{type:"bool",name:"token_embd_on_gpu",isNullable:!0},{type:"int",name:"rpc_mem_max",isNullable:!0},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_threads",isNullable:!1},{type:"str",name:"model_alias",isNullable:!0},{type:"int",name:"log_level",isNullable:!0},{type:"bool",name:"embeddings",isNullable:!0},{type:"bool",name:"offload_kqv",isNullable:!0},{type:"int",name:"n_batch",isNullable:!0},{type:"int",name:"n_ubatch",isNullable:!0},{type:"int",name:"n_parallel",isNullable:!0},{type:"str",name:"pooling_type",isNullable:!0},{type:"str",name:"rope_scaling_type",isNullable:!0},{type:"float",name:"rope_freq_base",isNullable:!0},{type:"float",name:"rope_freq_scale",isNullable:!0},{type:"float",name:"yarn_ext_factor",isNullable:!0},{type:"float",name:"yarn_attn_factor",isNullable:!0},{type:"float",name:"yarn_beta_fast",isNullable:!0},{type:"float",name:"yarn_beta_slow",isNullable:!0},{type:"int",name:"yarn_orig_ctx",isNullable:!0},{type:"str",name:"cache_type_k",isNullable:!0},{type:"str",name:"cache_type_v",isNullable:!0},{type:"bool",name:"kv_unified",isNullable:!0},{type:"bool",name:"flash_attn",isNullable:!0},{type:"bool",name:"swa_full",isNullable:!0},{type:"int",name:"n_ctx_checkpoints",isNullable:!0},{type:"int",name:"checkpoint_min_step",isNullable:!0},{type:"str",name:"chat_template",isNullable:!0},{type:"bool",name:"jinja",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_keys",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_vals",isNullable:!0},{type:"bool",name:"reasoning",isNullable:!0},{type:"int",name:"image_min_tokens",isNullable:!0},{type:"int",name:"image_max_tokens",isNullable:!0},{type:"bool",name:"warmup",isNullable:!0},{type:"bool",name:"no_kv_offload",isNullable:!0},{type:"bool",name:"mmproj_offload",isNullable:!0},{type:"bool",name:"cont_batching",isNullable:!0},{type:"int",name:"n_keep",isNullable:!0},{type:"bool",name:"ctx_shift",isNullable:!0},{type:"bool",name:"cache_idle_slots",isNullable:!0},{type:"int",name:"n_cache_reuse",isNullable:!0},{type:"arr_str",name:"lora_paths",isNullable:!0},{type:"arr_float",name:"lora_scales",isNullable:!0},{type:"bool",name:"lora_init_without_apply",isNullable:!0},{type:"str",name:"spec_draft_model",isNullable:!0},{type:"int",name:"spec_draft_ngl",isNullable:!0},{type:"int",name:"spec_draft_n_max",isNullable:!0},{type:"int",name:"spec_draft_n_min",isNullable:!0},{type:"float",name:"spec_draft_p_min",isNullable:!0},{type:"int",name:"spec_draft_threads",isNullable:!0},{type:"int",name:"spec_draft_threads_batch",isNullable:!0},{type:"str",name:"spec_type",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_n",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_m",isNullable:!0},{type:"int",name:"spec_ngram_simple_min_hits",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_min",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_max",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_match",isNullable:!0},{type:"arr_str",name:"kv_overrides_keys",isNullable:!0},{type:"arr_str",name:"kv_overrides_vals",isNullable:!0},{type:"int",name:"reasoning_budget_tokens",isNullable:!0},{type:"str",name:"reasoning_budget_message",isNullable:!0},{type:"str",name:"reasoning_format",isNullable:!0},{type:"bool",name:"skip_chat_parsing",isNullable:!0},{type:"bool",name:"prefill_assistant",isNullable:!0}]},load_res:{name:"load_res",structName:"glue_msg_load_res",className:"GlueMsgLoadRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"n_rpc_workers",isNullable:!1},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_batch",isNullable:!1},{type:"int",name:"n_ubatch",isNullable:!1},{type:"int",name:"n_vocab",isNullable:!1},{type:"int",name:"n_ctx_train",isNullable:!1},{type:"int",name:"n_embd",isNullable:!1},{type:"int",name:"n_layer",isNullable:!1},{type:"arr_str",name:"metadata_key",isNullable:!1},{type:"arr_str",name:"metadata_val",isNullable:!1},{type:"int",name:"token_bos",isNullable:!1},{type:"int",name:"token_eos",isNullable:!1},{type:"int",name:"token_eot",isNullable:!1},{type:"arr_int",name:"list_tokens_eog",isNullable:!1},{type:"bool",name:"add_bos_token",isNullable:!1},{type:"bool",name:"add_eos_token",isNullable:!1},{type:"bool",name:"has_encoder",isNullable:!1},{type:"int",name:"token_decoder_start",isNullable:!1},{type:"str",name:"media_marker",isNullable:!1},{type:"bool",name:"has_image_input",isNullable:!1},{type:"bool",name:"has_audio_input",isNullable:!1},{type:"bool",name:"has_video_input",isNullable:!1},{type:"bool",name:"has_audio_output",isNullable:!1},{type:"bool",name:"has_chat",isNullable:!1},{type:"bool",name:"has_audio_stream",isNullable:!1},{type:"bool",name:"has_live_asr",isNullable:!1},{type:"bool",name:"has_audio_duplex",isNullable:!1},{type:"int",name:"audio_input_rate",isNullable:!1},{type:"int",name:"audio_output_rate",isNullable:!1},{type:"int",name:"audio_output_channels",isNullable:!1},{type:"arr_str",name:"audio_voices",isNullable:!1}]},cmpl_req:{name:"cmpl_req",structName:"glue_msg_completion_req",className:"GlueMsgCompletionReq",fields:[{type:"bool",name:"is_chat",isNullable:!1},{type:"bool",name:"is_asr",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},cmpl_res:{name:"cmpl_res",structName:"glue_msg_completion_res",className:"GlueMsgCompletionRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},embd_req:{name:"embd_req",structName:"glue_msg_embedding_req",className:"GlueMsgEmbeddingReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},embd_res:{name:"embd_res",structName:"glue_msg_embedding_res",className:"GlueMsgEmbeddingRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rrnk_req:{name:"rrnk_req",structName:"glue_msg_rerank_req",className:"GlueMsgRerankReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rrnk_res:{name:"rrnk_res",structName:"glue_msg_rerank_res",className:"GlueMsgRerankRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},sys1_req:{name:"sys1_req",structName:"glue_msg_systemone_req",className:"GlueMsgSystemoneReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},sys1_res:{name:"sys1_res",structName:"glue_msg_systemone_res",className:"GlueMsgSystemoneRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},tts__req:{name:"tts__req",structName:"glue_msg_tts_req",className:"GlueMsgTtsReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},tts__res:{name:"tts__res",structName:"glue_msg_tts_res",className:"GlueMsgTtsRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtst_req:{name:"rtst_req",structName:"glue_msg_realtime_start_req",className:"GlueMsgRealtimeStartReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rtst_res:{name:"rtst_res",structName:"glue_msg_realtime_start_res",className:"GlueMsgRealtimeStartRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtsd_req:{name:"rtsd_req",structName:"glue_msg_realtime_send_req",className:"GlueMsgRealtimeSendReq",fields:[{type:"int",name:"req_id",isNullable:!1},{type:"str",name:"data_json",isNullable:!1}]},rtsd_res:{name:"rtsd_res",structName:"glue_msg_realtime_send_res",className:"GlueMsgRealtimeSendRes",fields:[{type:"bool",name:"success",isNullable:!1}]},gres_req:{name:"gres_req",structName:"glue_msg_get_result_req",className:"GlueMsgGetResultReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},gres_res:{name:"gres_res",structName:"glue_msg_get_result_res",className:"GlueMsgGetResultRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"bool",name:"has_more",isNullable:!1},{type:"bool",name:"is_error",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"raw",name:"data_raw",isNullable:!1}]},cncl_req:{name:"cncl_req",structName:"glue_msg_cancel_req",className:"GlueMsgCancelReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},cncl_res:{name:"cncl_res",structName:"glue_msg_cancel_res",className:"GlueMsgCancelRes",fields:[{type:"bool",name:"success",isNullable:!1}]},slsv_req:{name:"slsv_req",structName:"glue_msg_slot_save_req",className:"GlueMsgSlotSaveReq",fields:[{type:"int",name:"id_slot",isNullable:!1}]},slsv_res:{name:"slsv_res",structName:"glue_msg_slot_save_res",className:"GlueMsgSlotSaveRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_req:{name:"slrs_req",structName:"glue_msg_slot_restore_req",className:"GlueMsgSlotRestoreReq",fields:[{type:"int",name:"id_slot",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_res:{name:"slrs_res",structName:"glue_msg_slot_restore_res",className:"GlueMsgSlotRestoreRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1}]},tokn_req:{name:"tokn_req",structName:"glue_msg_tokenize_req",className:"GlueMsgTokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},tokn_res:{name:"tokn_res",structName:"glue_msg_tokenize_res",className:"GlueMsgTokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_req:{name:"dtkn_req",structName:"glue_msg_detokenize_req",className:"GlueMsgDetokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_res:{name:"dtkn_res",structName:"glue_msg_detokenize_res",className:"GlueMsgDetokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},tbop_req:{name:"tbop_req",structName:"glue_msg_test_backend_ops_req",className:"GlueMsgTestBackendOpsReq",fields:[{type:"arr_str",name:"args",isNullable:!1}]},tbop_res:{name:"tbop_res",structName:"glue_msg_test_backend_ops_res",className:"GlueMsgTestBackendOpsRes",fields:[{type:"int",name:"retcode",isNullable:!1},{type:"bool",name:"success",isNullable:!1}]}},Ye=new Uint8Array([71,76,85,69]),Vt=0,Ia=1,Ta=2,Ca=3,Pa=4,Oa=5,Fa=6,La=7,qa=8,Da=9,Ua=10,bs={str:Pa,int:Ta,float:Ca,bool:Ia,raw:Oa,arr_str:Da,arr_int:La,arr_float:qa,arr_bool:Fa,arr_raw:Ua,null:Vt};function ja(s){let e=0,t=new DataView(s.buffer),n=()=>{let w=t.getUint32(e,!0);return e+=4,w},a=()=>{let w=t.getInt32(e,!0);return e+=4,w},r=()=>{let w=t.getFloat32(e,!0);return e+=4,w},o=()=>n()!==0,i=w=>{let _=w??n(),S=new TextDecoder().decode(s.slice(e,e+_));return e+=_,S},l=()=>{let w=n(),_=s.slice(e,e+w);return e+=w,_},c=w=>{let _=n(),S=new Array(_);for(let I=0;I<_;I++)S[I]=w();return S},u=()=>null,p=w=>{switch(w.type){case"str":return i();case"int":return a();case"float":return r();case"bool":return o();case"raw":return l();case"arr_str":return c(i);case"arr_int":return c(a);case"arr_float":return c(r);case"arr_bool":return c(o);case"arr_raw":return c(l);case"null":return u()}},d=s[0]===Ye[0]&&s[1]===Ye[1]&&s[2]===Ye[2]&&s[3]===Ye[3];if(e+=4,!d)throw new Error("Invalid magic number");if(n()!==ys)throw new Error("Invalid version number");let m=i(8),f=ws[m];if(!f)throw new Error(`Unknown message name: ${m}`);let g={_name:m};for(let w of f.fields){let _=n();if(_===Vt){if(!w.isNullable)throw new Error(`${m}: Expect field ${w.name} to be non-nullable`);g[w.name]=null;continue}if(_!==bs[w.type])throw new Error(`${m}: Expect field ${w.name} to have type ${w.type}`);g[w.name]=p(w)}return g}function Wa(s){let e=ws[s._name];if(!e)throw new Error(`Unknown message name: ${s._name}`);let t=[],n=m=>{let f=new ArrayBuffer(4);new DataView(f).setUint32(0,m,!0),t.push(new Uint8Array(f))},a=m=>{let f=new ArrayBuffer(4);new DataView(f).setInt32(0,m,!0),t.push(new Uint8Array(f))},r=m=>{let f=new ArrayBuffer(4);new DataView(f).setFloat32(0,m,!0),t.push(new Uint8Array(f))},o=m=>{n(m?1:0)},i=m=>{let f=new TextEncoder().encode(m);n(f.byteLength),t.push(f)},l=m=>{n(m.byteLength),t.push(m)},c=(m,f)=>{n(m.length);for(let g of m)f(g)},u=()=>{};t.push(Ye),n(ys);{let m=new TextEncoder().encode(s._name);t.push(m)}for(let m of e.fields){let f=s[m.name];if(!m.isNullable&&f==null)throw new Error(`${s._name}: Expect field ${m.name} to be non-nullable`);if(f==null){n(Vt);continue}switch(n(bs[m.type]),m.type){case"str":i(f);break;case"int":a(f);break;case"float":r(f);break;case"bool":o(f);break;case"raw":l(f);break;case"arr_str":c(f,i);break;case"arr_int":c(f,a);break;case"arr_float":c(f,r);break;case"arr_bool":c(f,o);break;case"arr_raw":c(f,l);break;case"null":u();break}}let p=t.reduce((m,f)=>m+f.byteLength,0),d=new Uint8Array(p),h=0;for(let m of t)d.set(m,h),h+=m.byteLength;return d}var zo=new TextDecoder,Bn=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,zn=s=>{let e=s.match(Bn);return e?{baseURL:s.replace(Bn,""),current:parseInt(e[1]),total:parseInt(e[2])}:{baseURL:s,current:1,total:1}},Ba=s=>{s.every(t=>!!t.name)&&s.length>1&&s.sort((n,a)=>{let r=zn(n.name),o=zn(a.name);return r.current-o.current})},za=s=>new Promise(e=>setTimeout(e,s)),Gn=s=>typeof document>"u"?new URL(s,self.location.href).href:new URL(s,document.baseURI).href,Hn=(s,e)=>Array(Math.max(e-String(s).length+1,0)).join("0")+s,Ot=s=>s.reduce((e,t)=>e+t,0),_t=s=>!!s?.startsWith,_s="mmproj.gguf",vs="draft.gguf",Yn=s=>x(void 0,null,function*(){let e;try{e=yield Ea(s)}catch{return{role:"model"}}if(e.arch==="clip")return{role:"mmproj"};if(e.type==="adapter")return{role:"lora"};if(e.arch==="dflash")return{role:"draft",spec_type:"draft-dflash"};if(e.arch==="eagle3")return{role:"draft",spec_type:"draft-eagle3"};if(e.splitCount<=1){let t=new Set,n=new Set;for(let a of e.tensorNames){let r=a.match(/^blk\.(\d+)\.(nextn\.)?/);r&&(t.add(r[1]),r[2]&&n.add(r[1]))}if(n.size>0&&[...t].every(a=>n.has(a)))return{role:"draft",spec_type:"draft-mtp"}}return{role:"model"}}),Ga=(s,e,...t)=>x(void 0,[s,e,...t],function*(n,a,r=[]){let o=[],i=null,l=null,c=[...r],u=(g,w)=>{if(l)throw new Error("More than one speculative draft model is given");l={blob:g,spec_type:w}};if(a){let g=yield Yn(a);u(a,g.role==="draft"?g.spec_type:"draft-simple")}for(let g of n){let w=yield Yn(g);if(w.role==="mmproj"){if(i)throw new Error("More than one mmproj file is given");i=g}else w.role==="lora"?c.push(g):w.role==="draft"?u(g,w.spec_type):o.push(g)}if(o.length===0)throw new Error("No model file is given");o.length===1&&o.splice(0,1,...yield Na(o[0])),Ba(o);let p=o.map((g,w)=>({blob:g,name:`model-${Hn(w+1,5)}-of-${Hn(o.length,5)}.gguf`})),d=i?{blob:i,name:_s}:null,h=l,m=h?{blob:h.blob,name:vs,spec_type:h.spec_type}:null,f=c.map((g,w)=>({blob:g,name:`lora-${w+1}.gguf`}));return{llm:p,mmproj:d,draft:m,loras:f,all:[...p,...d?[d]:[],...m?[{blob:m.blob,name:m.name}]:[],...f]}}),Kn=()=>(s=>x(void 0,null,function*(){try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(s)}catch{return!1}}))(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11])),Ha=()=>x(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11]))}),Ya=()=>x(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}),bt=()=>!!WebAssembly.Suspending,Jn=()=>!!navigator.gpu,ks=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11])),Ka=()=>x(void 0,null,function*(){if(!(yield Ha()))throw new Error("WebAssembly runtime does not support exception handling");if(!(yield Ya()))throw new Error("WebAssembly runtime does not support SIMD")}),Ft=()=>!!navigator.userAgent.match(/Firefox\/([0-9\.]+)(?:\s|$)/),Ja=/^.*\.gguf(?:\?.*)?$/,Qa=s=>Ja.test(s),xs=()=>!!navigator.userAgent.match(/Version\/([0-9\._]+).*Mobile.*Safari.*/),$s=s=>{let e=URL.createObjectURL(_t(s)?new Blob([s],{type:"text/javascript"}):s);return new Worker(e,{type:"module"})},Va=s=>(...e)=>{let t=[],n,a;return t.push(new Promise((r,o)=>{n=r,a=o})),s(...e,(r,o,i)=>{if(i){a(i);return}n([r,o]),t.push(new Promise((l,c)=>{n=l,a=c}))}),(function(){return Qt(this,null,function*(){let r;for(let o=0,i=!1;!i;o++)[r,i]=yield new Ne(t[o]),delete t[o],r!==void 0&&(yield r)})})()},yt=s=>bt()||s,Xa=()=>!bt()||!ks(),Qn=16,Vn={autoMinSize:2.5*1024*1024*1024,mainMemMax:3584},Lt="b12637-0b51bb2",Za=`// Start the main llama.cpp
let wllamaMalloc;
let wllamaStart;
let wllamaAction;
let wllamaExit;
let wllamaDebug;
let wllamaRpcServe;

let Module = null;
let lastStack = '';
let isAborted = false;
let hasMultithread = false;

//////////////////////////////////////////////////////////////
// UTILS
//////////////////////////////////////////////////////////////

// send message back to main thread
const msg = (data, transfer) => postMessage(data, transfer);

// Convert CPP log into JS log
const cppLogToJSLog = (line) => {
  const matched = line.match(/@@(DEBUG|INFO|WARN|ERROR)@@(.*)/);
  return !!matched
    ? {
        level: (matched[1] === 'INFO' ? 'debug' : matched[1]).toLowerCase(),
        text: matched[2],
      }
    : { level: 'log', text: line };
};

const getHeapU8 = () => {
  const buffer = Module.wasmMemory.buffer;
  return new Uint8Array(buffer);
};

// Get module config that forwards stdout/err to main thread
const getWModuleConfig = (_argMainScriptBlob, wasmModule) => {
  var pathConfig = RUN_OPTIONS.pathConfig;
  var pthreadPoolSize = RUN_OPTIONS.nbThread;
  var argMainScriptBlob = _argMainScriptBlob;

  hasMultithread = pthreadPoolSize > 1;

  msg({
    verb: 'console.debug',
    args: [
      \`Multithread enabled: \${hasMultithread}, pthreadPoolSize: \${pthreadPoolSize}\`,
    ],
  });

  if (!pathConfig['wllama.wasm']) {
    throw new Error('"wllama.wasm" is missing in pathConfig');
  }
  return {
    noInitialRun: true,
    // wasm is compiled by main thread; onSuccess needs the module to share it with pthreads
    instantiateWasm: function (imports, onSuccess) {
      WebAssembly.instantiate(wasmModule, imports)
        .then((instance) => onSuccess(instance, wasmModule))
        .catch(handleError);
      return {};
    },
    print: function (text) {
      if (arguments.length > 1)
        text = Array.prototype.slice.call(arguments).join(' ');
      msg({ verb: 'console.log', args: [text] });
    },
    printErr: function (text) {
      if (arguments.length > 1)
        text = Array.prototype.slice.call(arguments).join(' ');
      if (text.startsWith('@@STACK@@')) {
        lastStack = text.slice('@@STACK@@'.length);
        return;
      }
      const logLine = cppLogToJSLog(text);
      msg({ verb: 'console.' + logLine.level, args: [logLine.text] });
    },
    locateFile: function (filename, basePath) {
      const p = pathConfig[filename];
      const truncate = (str) =>
        str.length > 128 ? \`\${str.substr(0, 128)}...\` : str;
      if (filename.match(/wllama\\.worker\\.js/)) {
        msg({
          verb: 'console.error',
          args: [
            '"wllama.worker.js" is removed from v2.2.1. Hint: make sure to clear browser\\'s cache.',
          ],
        });
      } else {
        msg({
          verb: 'console.debug',
          args: [\`Loading "\${filename}" from "\${truncate(p)}"\`],
        });
        return p;
      }
    },
    mainScriptUrlOrBlob: hasMultithread
      ? argMainScriptBlob
      : 'throw new Error("Multithreading is not enabled")',
    pthreadPoolSize: hasMultithread ? pthreadPoolSize : 0,
    wasmMemory: hasMultithread ? getWasmMemory() : null,
    onAbort: function (reason) {
      isAborted = true;
      rpcFailAll();
      // the reason can be an Error (for example a failed wasm instantiate)
      const message = reason?.message ?? String(reason);
      msg({ verb: 'signal.abort', args: ['abort', message, lastStack, null] });
    },
    onExit: function (code) {
      isAborted = true;
      const callstack = new Error().stack.toString();
      msg({
        verb: 'signal.abort',
        args: ['abort', 'exit(' + code + ')', callstack, null],
      });
    },
  };
};

// Get the memory to be used by wasm. (Only used in multi-thread mode)
// Because we have a weird OOM issue on iOS, we need to try some values
// See: https://github.com/emscripten-core/emscripten/issues/19144
//      https://github.com/godotengine/godot/issues/70621
const getWasmMemory = () => {
  let minBytes = 128 * 1024 * 1024;
  let maxBytes = 4096 * 1024 * 1024;
  let stepBytes = 128 * 1024 * 1024;
  while (maxBytes > minBytes) {
    try {
      const wasmMemory = new WebAssembly.Memory({
        initial: minBytes / 65536,
        maximum: maxBytes / 65536,
        shared: true,
      });
      return wasmMemory;
    } catch (e) {
      maxBytes -= stepBytes;
      continue; // retry
    }
  }
  throw new Error('Cannot allocate WebAssembly.Memory');
};

//////////////////////////////////////////////////////////////
// HEAPFS PATCH
//////////////////////////////////////////////////////////////

/**
 * By default, emscripten uses memfs. The way it works is by
 * allocating new Uint8Array in javascript heap. This is not good
 * because it requires files to be copied to wasm heap each time
 * a file is read.
 *
 * HeapFS is an alternative, which resolves this problem by
 * allocating space for file directly inside wasm heap. This
 * allows us to mmap without doing any copy.
 *
 * For llama.cpp, this is great because we use MAP_SHARED
 *
 * Ref: https://github.com/ngxson/wllama/pull/39
 * Ref: https://github.com/emscripten-core/emscripten/blob/main/src/library_memfs.js
 */

const fsNameToFile = {}; // map Name => File
const fsIdToFile = {}; // map ID => File
let currFileId = 0;

// Patch and redirect memfs calls to wllama
const patchHeapFS = () => {
  const m = Module;
  // save functions
  m.MEMFS.stream_ops._read = m.MEMFS.stream_ops.read;
  m.MEMFS.stream_ops._write = m.MEMFS.stream_ops.write;
  m.MEMFS.stream_ops._llseek = m.MEMFS.stream_ops.llseek;
  m.MEMFS.stream_ops._allocate = m.MEMFS.stream_ops.allocate;
  m.MEMFS.stream_ops._mmap = m.MEMFS.stream_ops.mmap;
  m.MEMFS.stream_ops._msync = m.MEMFS.stream_ops.msync;

  const patchStream = (stream) => {
    const name = stream.node.name;
    if (fsNameToFile[name]) {
      const f = fsNameToFile[name];
      const ptr = Number(f.ptr);
      stream.node.contents = getHeapU8().subarray(ptr, ptr + f.size);
      stream.node.usedBytes = f.size;
    }
  };

  // replace "read" functions
  m.MEMFS.stream_ops.read = function (
    stream,
    buffer,
    offset,
    length,
    position
  ) {
    patchStream(stream);
    return m.MEMFS.stream_ops._read(stream, buffer, offset, length, position);
  };
  m.MEMFS.ops_table.file.stream.read = m.MEMFS.stream_ops.read;

  // replace "llseek" functions
  m.MEMFS.stream_ops.llseek = function (stream, offset, whence) {
    patchStream(stream);
    return m.MEMFS.stream_ops._llseek(stream, offset, whence);
  };
  m.MEMFS.ops_table.file.stream.llseek = m.MEMFS.stream_ops.llseek;

  // replace "mmap" functions
  m.MEMFS.stream_ops.mmap = function (stream, length, position, prot, flags) {
    patchStream(stream);
    const name = stream.node.name;
    if (fsNameToFile[name]) {
      const f = fsNameToFile[name];
      const mmapPtr = f.ptr + position;
      return {
        ptr: mmapPtr,
        allocated: false,
      };
    } else {
      return m.MEMFS.stream_ops._mmap(stream, length, position, prot, flags);
    }
  };
  m.MEMFS.ops_table.file.stream.mmap = m.MEMFS.stream_ops.mmap;

  // mount FS
  m.FS.mkdir('/models');
  m.FS.mount(m.MEMFS, { root: '.' }, '/models');
};

// Allocate a new file in wllama heapfs, returns file ID
const heapfsAlloc = (name, size, allocBuffer) => {
  if (size < 1) {
    throw new Error('File size must be bigger than 0');
  }
  const m = Module;
  // >>> 0: a wasm32 pointer above 2GB arrives as a negative number
  const ptr = allocBuffer ? m.mmapAlloc(size) >>> 0 : 0;
  const file = {
    ptr: ptr,
    size: size,
    id: currFileId++,
  };
  fsIdToFile[file.id] = file;
  fsNameToFile[name] = file;
  return file.id;
};

// Add new file to wllama heapfs, return number of written bytes
const heapfsWrite = (id, buffer, offset) => {
  if (fsIdToFile[id]) {
    const { ptr, size } = fsIdToFile[id];
    const afterWriteByte = offset + buffer.byteLength;
    if (afterWriteByte > size) {
      throw new Error(
        \`File ID \${id} write out of bound, afterWriteByte = \${afterWriteByte} while size = \${size}\`
      );
    }
    getHeapU8().set(buffer, Number(ptr) + offset);
    return buffer.byteLength;
  } else {
    throw new Error(\`File ID \${id} not found in heapfs\`);
  }
};

//////////////////////////////////////////////////////////////
// ASYNC FILE READ
//////////////////////////////////////////////////////////////

let isAwaitReading = false;
let pendingReadPromise = null;
let pendingReadResolve = null;
let pendingReadReject = null;

const _stripModelsPrefix = (path) => path.replace(/^\\/?models\\//, '');

// reads are split in chunks of READ_CHUNK at most (postMessage cannot send an ArrayBuffer bigger than 2GB).
// Each chunk is a new ArrayBuffer, garbage once copied to the heap: small chunks keep that garbage small while loading.
// llama.cpp uploads the weights to the GPU and to rpc workers in reads of 1MB, one round trip to the main thread each,
// so sequential reads get a read-ahead that grows (8 times the read, then 4 times more each time) up to READ_CHUNK; other reads (small tensors, the loader jumps between them) get only what they ask for
const READ_CHUNK = 32 * 1024 * 1024;
let readAhead = null; // { name, offset, bytes }: the rest of the last chunk
let seqName = null; // the next sequential read is name at seqNext
let seqNext = -1;
let seqWindow = 0;

// Files of the OPFS cache are read with a sync access handle, straight into the heap: no Blob, no round trip to the main thread
// (12-25x faster on Android). It is opened when needed and closed after each wasm call, so the cache can change the file in between
const opfsFiles = {}; // name -> { path (in OPFS), size, access, failed }

// returns the number of bytes read, or -1 to read the Blob instead
const opfsRead = async (name, offset, req_size, out_ptr) => {
  const f = opfsFiles[name];
  if (!f || f.failed) return -1;
  try {
    if (!f.access) {
      let dir = await navigator.storage.getDirectory();
      for (const d of f.path.slice(0, -1))
        dir = await dir.getDirectoryHandle(d);
      const handle = await dir.getFileHandle(f.path[f.path.length - 1]);
      f.access = await handle.createSyncAccessHandle({ mode: 'read-only' });
      if (f.access.getSize() !== f.size) {
        throw new Error('the file in the cache changed');
      }
      if (!f.used) {
        f.used = true;
        msg({
          verb: 'console.debug',
          args: [\`Reading \${name} with an OPFS sync access handle\`],
        });
      }
    }
    return f.access.read(getHeapU8().subarray(out_ptr, out_ptr + req_size), {
      at: offset,
    });
  } catch (err) {
    // for example: another tab has the file open, or the browser does not have sync access handles
    f.failed = true;
    msg({
      verb: 'console.warn',
      args: [
        \`Cannot read \${name} with an OPFS sync access handle, reading the Blob instead: \${err}\`,
      ],
    });
    return -1;
  }
};

const opfsCloseAll = () => {
  for (const f of Object.values(opfsFiles)) {
    if (f.access) {
      try {
        f.access.close();
      } catch {}
      f.access = null;
    }
  }
};

// Called from EM_ASYNC_JS stub in cpp/wllama-patch.cpp (path is already a JS string)
const _wllama_js_file_read = async (path, offset, req_size, out_ptr) => {
  const name = _stripModelsPrefix(path);
  const n = await opfsRead(name, offset, req_size, out_ptr);
  if (n >= 0) return n;
  let total = 0;
  while (total < req_size) {
    const pos = offset + total;
    const left = req_size - total;
    const ra = readAhead;
    if (
      ra &&
      ra.name === name &&
      pos >= ra.offset &&
      pos < ra.offset + ra.bytes.length
    ) {
      const start = pos - ra.offset;
      const n = Math.min(left, ra.bytes.length - start);
      getHeapU8().set(ra.bytes.subarray(start, start + n), out_ptr + total);
      total += n;
      seqName = name;
      seqNext = pos + n;
      continue;
    }
    const sequential = name === seqName && pos === seqNext;
    seqWindow = sequential ? Math.max(seqWindow * 4, left * 8) : 0;
    const size = Math.min(READ_CHUNK, Math.max(left, seqWindow));
    const bytes = await readFileBytes(name, pos, size);
    const n = Math.min(left, bytes.length);
    getHeapU8().set(bytes.subarray(0, n), out_ptr + total);
    total += n;
    readAhead = bytes.length > n ? { name, offset: pos, bytes } : null;
    seqName = name;
    seqNext = pos + n;
    if (n < left && bytes.length < size) break; // end of file
  }
  return total;
};

const readFileBytes = async (name, offset, req_size) => {
  pendingReadPromise = new Promise((res, rej) => {
    pendingReadResolve = res;
    pendingReadReject = rej;
  });
  isAwaitReading = true;

  postMessage({ verb: 'fs.read_req', args: [name, offset, req_size] });

  let data;
  try {
    data = await pendingReadPromise;
  } finally {
    isAwaitReading = false;
    pendingReadPromise = null; // do not keep the read buffer alive
    pendingReadResolve = null;
    pendingReadReject = null;
  }
  return new Uint8Array(data);
};

//////////////////////////////////////////////////////////////
// MAIN CODE
//////////////////////////////////////////////////////////////

const callWrapper = (name, ret, args, isAsync) => {
  const fn = Module.cwrap(
    name,
    ret,
    args,
    isAsync ? { async: true } : undefined
  );
  return async (action, req) => {
    // console.log(\`Calling \${name} with action:\`, action, 'and req:', req);
    let result;
    try {
      if (args.length === 2) {
        result = isAsync ? await fn(action, req) : fn(action, req);
      } else {
        result = fn();
      }
    } catch (ex) {
      console.error(ex);
      throw ex;
    }
    return result;
  };
};

// re-entering the wasm while a call is suspended (JSPI / asyncify) corrupts its state, so only one call runs at a time and the rest wait in the queue
let wasmCallBusy = false;
const wasmCallQueue = [];

const runWasmCall = async (callbackId, fn) => {
  if (isAborted) {
    // the wasm is dead, fail fast instead of calling into it
    msg({ callbackId, err: 'wllama has crashed, please reload the module' });
    return;
  }
  if (wasmCallBusy) {
    wasmCallQueue.push({ callbackId, fn });
    return;
  }
  wasmCallBusy = true;
  try {
    await fn();
  } finally {
    opfsCloseAll();
    wasmCallBusy = false;
    if (isAborted) {
      // do not touch the wasm again after it aborted; the main thread already rejected the queued tasks
      wasmCallQueue.length = 0;
    } else {
      const next = wasmCallQueue.shift();
      if (next) runWasmCall(next.callbackId, next.fn);
    }
  }
};

const runAction = async (data) => {
  const { args, callbackId } = data;
  const argAction = args[0];
  const argEncodedMsg = args[1];
  try {
    // >>> 0: a wasm32 pointer above 2GB arrives as a negative number
    const inputPtr = (await wllamaMalloc(argEncodedMsg.byteLength, 0)) >>> 0;
    // copy data to wasm heap
    const inputBuffer = new Uint8Array(
      getHeapU8().buffer,
      Number(inputPtr),
      argEncodedMsg.byteLength
    );
    inputBuffer.set(argEncodedMsg, 0);
    const outputPtr = (await wllamaAction(argAction, inputPtr)) >>> 0;
    if (!Number(outputPtr)) {
      msg({
        callbackId,
        err: \`Action "\${argAction}" failed, see the native log\`,
      });
      return;
    }
    // length of output buffer is written at the first 4 bytes of input buffer
    const outputLen = new Uint32Array(
      getHeapU8().buffer,
      Number(inputPtr),
      1
    )[0];
    // copy the output buffer to JS heap
    const outputBuffer = new Uint8Array(outputLen);
    const outputSrcView = new Uint8Array(
      getHeapU8().buffer,
      Number(outputPtr),
      outputLen
    );
    outputBuffer.set(outputSrcView, 0); // copy it
    msg({ callbackId, result: outputBuffer }, [outputBuffer.buffer]);
  } catch (err) {
    handleError(err);
  }
};

function handleError(err) {
  // If WASM already aborted, onAbort already sent signal.abort; skip to avoid
  // re-reporting the resulting WebAssembly.RuntimeError as a JS exception.
  if (isAborted) return;

  const message = err ? err.message || String(err) : 'Unknown error';
  const stack = err ? err.stack || String(err) : '';
  msg({
    verb: 'signal.abort',
    args: ['exception', message, stack, err],
  });
}

onmessage = async (e) => {
  if (!e.data) return;
  const { verb, args, callbackId } = e.data;

  // fs.read_res arrives while wasm is JSPI-suspended; resolve the pending promise.
  if (verb === 'fs.read_res') {
    if (pendingReadResolve) {
      pendingReadResolve(args[0]);
    }
    return;
  }

  // Guard: while awaiting a file read, reject any other incoming task.
  if (isAwaitReading) {
    if (callbackId) {
      msg({
        callbackId,
        err: 'Worker is suspended waiting for file data (JSPI)',
      });
    }
    return;
  }

  if (!callbackId) {
    msg({ verb: 'console.error', args: ['callbackId is required', e.data] });
    return;
  }

  if (verb === 'module.init') {
    const argMainScriptBlob = args[0];
    const argUseAsyncFile = args[1];
    const argWasmModule = args[2];
    const argRpc = args[3]; // { env, channels } of the rpc workers
    try {
      Module = getWModuleConfig(argMainScriptBlob, argWasmModule);
      if (argRpc) {
        rpcSetChannels(argRpc.channels);
        // ggml-rpc does its I/O in a thread per server: send the channels to the pthread workers, and add one thread per server (the exception to the pool size rule, see README-dev.md)
        const BaseWorker = self.Worker;
        self.Worker = class extends BaseWorker {
          constructor(...a) {
            super(...a);
            this.postMessage({ cmd: 'wllamaRpc', channels: argRpc.channels });
          }
        };
        if (Module.pthreadPoolSize) {
          Module.pthreadPoolSize += argRpc.channels.length;
        }
      }
      Module.preRun = () => {
        if (argUseAsyncFile) {
          Module.ENV['USE_ASYNC_FILE'] = '1';
        }
        Object.assign(Module.ENV, argRpc?.env ?? {});
      };
      Module.onRuntimeInitialized = () => {
        // async call once module is ready
        // init FS
        patchHeapFS();
        // init cwrap
        const pointer = 'number';
        // TODO: note sure why emscripten cannot bind if there is only 1 argument
        wllamaMalloc = callWrapper('wllama_malloc', pointer, [
          'number',
          pointer,
        ]);
        wllamaStart = callWrapper('wllama_start', 'string', [], true);
        wllamaAction = callWrapper(
          'wllama_action',
          pointer,
          ['string', pointer],
          true
        );
        wllamaExit = callWrapper('wllama_exit', 'string', []);
        wllamaDebug = callWrapper('wllama_debug', 'string', []);
        wllamaRpcServe = Module.cwrap(
          'wllama_rpc_serve',
          null,
          ['number', 'number'],
          { async: true }
        );
        msg({ callbackId, result: null });
      };
      wModuleInit();
    } catch (err) {
      handleError(err);
    }
    return;
  }

  if (verb === 'fs.alloc') {
    const argFilename = args[0];
    const argSize = args[1];
    const argAllocBuffer = args[2];
    if (args[3]) {
      opfsFiles[argFilename] = {
        path: args[3],
        size: argSize,
        access: null,
        failed: false,
      };
    }
    try {
      // create blank file
      const emptyBuffer = new ArrayBuffer(0);
      Module['FS_createDataFile'](
        '/models',
        argFilename,
        emptyBuffer,
        true,
        true,
        true
      );
      // alloc data on heap
      const fileId = heapfsAlloc(argFilename, argSize, argAllocBuffer);
      msg({ callbackId, result: { fileId } });
    } catch (err) {
      handleError(err);
    }
    return;
  }

  if (verb === 'fs.write') {
    const argFileId = args[0];
    const argBuffer = args[1];
    const argOffset = args[2];
    try {
      const writtenBytes = heapfsWrite(argFileId, argBuffer, argOffset);
      msg({ callbackId, result: { writtenBytes } });
    } catch (err) {
      handleError(err);
    }
    return;
  }

  // rpc worker: serve the CPU backend to the main wasm, this call never returns
  if (verb === 'rpc.serve') {
    const [port, nThreads] = args;
    msg({ callbackId, result: null });
    wllamaRpcServe(port, nThreads).catch((err) => {
      rpcFailAll();
      handleError(err);
    });
    return;
  }

  if (verb === 'wllama.start') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaStart();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }

  if (verb === 'wllama.action') {
    await runWasmCall(callbackId, () => runAction(e.data));
    return;
  }

  if (verb === 'wllama.exit') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaExit();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }

  if (verb === 'wllama.debug') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaDebug();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }
};
`,er=`let accessHandle;
let fileHandler;
let writePos = 0;
let abortController = new AbortController();

// keep the first \`offset\` bytes, the next writes go after them
async function openFile(filename, offset = 0) {
  const opfsRoot = await navigator.storage.getDirectory();
  const cacheDir = await opfsRoot.getDirectoryHandle('cache', { create: true });
  fileHandler = await cacheDir.getFileHandle(filename, { create: true });
  accessHandle = await fileHandler.createSyncAccessHandle();
  accessHandle.truncate(offset);
  writePos = offset;
}

async function writeFile(buf) {
  await writeFileAt(buf, writePos);
  writePos += buf.byteLength;
}

async function writeFileAt(buf, pos) {
  let n;
  try {
    n = accessHandle.write(buf, { at: pos });
  } catch (e) {
    // iOS Safari can close the handle in the middle of a download, open a new one and try once more
    if (e?.name !== 'InvalidStateError') throw e;
    accessHandle = await fileHandler.createSyncAccessHandle();
    n = accessHandle.write(buf, { at: pos });
  }
  // Chrome stops a file at 2000MB in an incognito window, the write returns a wrong count instead of throwing
  if (n !== buf.byteLength) {
    throw new DOMException(
      \`Cannot write past \${pos} bytes, the storage is full\`,
      'QuotaExceededError'
    );
  }
}

async function closeFile() {
  accessHandle.flush();
  accessHandle.close();
}

async function writeTextFile(filename, str) {
  await openFile(filename);
  await writeFile(new TextEncoder().encode(str));
  await closeFile();
}

const throttled = (func, delay) => {
  let lastRun = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastRun > delay) {
      lastRun = now;
      func.apply(null, args);
    }
  };
};

const assertNonNull = (val) => {
  if (val === null || val === undefined) {
    throw new Error('OPFS Worker: Assertion failed');
  }
};

// respond to main thread
const resOK = () => postMessage({ ok: true });
const resProgress = (loaded, total) =>
  postMessage({ progress: { loaded, total } });
const resErr = (err) => postMessage({ err });

onmessage = async (e) => {
  try {
    if (!e.data) return;

    /**
     * @param {Object} e.data
     *
     * Fine-control FS actions:
     * - { action: 'open', filename: 'string', offset: number }
     * - { action: 'write', buf: ArrayBuffer }
     * - { action: 'close' }
     *
     * Simple write API:
     * - { action: 'write-simple', filename: 'string', buf: ArrayBuffer }
     *
     * Download API:
     * - { action: 'download', url: 'string', filename: 'string', options: Object, metadataFileName: 'string' }
     * - { action: 'download-abort' }
     */
    const {
      action,
      filename,
      buf,
      url,
      options,
      metadataFileName,
      metadataAdditional,
    } = e.data;

    if (action === 'open') {
      assertNonNull(filename);
      await openFile(filename, e.data.offset ?? 0);
      return resOK();
    } else if (action === 'write') {
      assertNonNull(buf);
      await writeFile(buf);
      return resOK();
    } else if (action === 'write-at') {
      assertNonNull(buf);
      await writeFileAt(buf, e.data.pos);
      return resOK();
    } else if (action === 'close') {
      await closeFile();
      return resOK();
    } else if (action === 'write-simple') {
      assertNonNull(filename);
      assertNonNull(buf);
      await openFile(filename);
      await writeFile(buf);
      await closeFile();
      return resOK();
    } else if (action === 'download') {
      assertNonNull(url);
      assertNonNull(filename);
      assertNonNull(metadataFileName);
      assertNonNull(options);
      assertNonNull(options.aborted);
      abortController = new AbortController();
      if (options.aborted) abortController.abort();
      const response = await fetch(url, {
        ...options,
        signal: abortController.signal,
      });
      const contentLength = response.headers.get('content-length');
      const etag = (response.headers.get('etag') || '').replace(
        /[^A-Za-z0-9]/g,
        ''
      );
      const total = parseInt(contentLength, 10);
      const reader = response.body.getReader();
      await openFile(filename);
      let loaded = 0;
      const throttledProgress = throttled(resProgress, 100);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.byteLength;
        await writeFile(value);
        throttledProgress(loaded, total);
      }
      resProgress(total, total); // 100% done
      await closeFile();
      // make sure this is in-sync with CacheEntryMetadata
      await writeTextFile(
        metadataFileName,
        JSON.stringify({
          originalURL: url,
          originalSize: total,
          etag,
          ...metadataAdditional,
        })
      );
      return resOK();
    } else if (action === 'download-abort') {
      if (abortController) {
        abortController.abort();
      }
      return;
    }

    throw new Error('OPFS Worker: Invalid action', e.data);
  } catch (err) {
    return resErr(err);
  }
};
`,tr=`// Firefox resolves WebGPU promises (onSubmittedWorkDone, mapAsync) only on a 100 ms timer: https://bugzilla.mozilla.org/show_bug.cgi?id=1870699
// A read back of a WebGPU canvas makes Firefox poll the device at once, and the poll also resolves our pending promises.
// So after each wait starts, we draw a 1x1 WebGPU canvas into a 2D canvas. See "Patches" in README-dev.md
(() => {
  if (
    typeof GPUAdapter === 'undefined' ||
    !/Firefox\\//.test(navigator.userAgent)
  ) {
    return;
  }

  let device = null;
  let gpuCanvas = null;
  let gpuCtx = null;
  let ctx2d = null;

  const requestDevice = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = async function (...args) {
    device = await requestDevice.apply(this, args);
    return device;
  };

  const poll = () => {
    if (!device) {
      return;
    }
    try {
      if (!gpuCanvas) {
        gpuCanvas = new OffscreenCanvas(1, 1);
        gpuCtx = gpuCanvas.getContext('webgpu');
        gpuCtx.configure({
          device,
          format: navigator.gpu.getPreferredCanvasFormat(),
          alphaMode: 'opaque',
        });
        ctx2d = new OffscreenCanvas(1, 1).getContext('2d');
      }
      // without new work on the canvas, Firefox gives the last frame and does not poll
      const encoder = device.createCommandEncoder();
      encoder
        .beginRenderPass({
          colorAttachments: [
            {
              view: gpuCtx.getCurrentTexture().createView(),
              loadOp: 'clear',
              storeOp: 'store',
            },
          ],
        })
        .end();
      device.queue.submit([encoder.finish()]);
      ctx2d.drawImage(gpuCanvas, 0, 0);
    } catch (e) {
      // stop polling, the waits use the 100 ms timer again
      console.warn('wllama: WebGPU poll patch disabled:', e);
      device = null;
    }
  };

  const onSubmittedWorkDone = GPUQueue.prototype.onSubmittedWorkDone;
  GPUQueue.prototype.onSubmittedWorkDone = function (...args) {
    const promise = onSubmittedWorkDone.apply(this, args);
    poll();
    return promise;
  };

  const mapAsync = GPUBuffer.prototype.mapAsync;
  GPUBuffer.prototype.mapAsync = function (...args) {
    const promise = mapAsync.apply(this, args);
    poll();
    return promise;
  };
})();
`,Xn=`// transport for ggml-rpc between wasm instances, see cpp/wllama-rpc-transport.cpp
// this code runs in the main worker and in the pthread workers: on the client, ggml-rpc does its I/O in its own thread

// a channel links the client wasm to one server wasm, see cpp/wllama-rpc-transport.cpp
// int32 header: connection id, closed connection id, head and tail of the client->server and server->client rings,
// accepted connection id, and a flag set when the server is gone
const RPC_CONN = 0;
const RPC_CLOSED = 1;
const RPC_RING_IDX = [2, 3, 4, 5];
const RPC_ACCEPTED = 6;
const RPC_FAILED = 7;
const RPC_HEADER_BYTES = 64;
const RPC_WAIT_MS = 100;
const rpcChannels = {}; // port -> channel

// main worker: Module.wasmMemory; pthread worker: the emscripten global wasmMemory
const rpcHeapU8 = () =>
  new Uint8Array(
    (typeof wasmMemory !== 'undefined' ? wasmMemory : Module.wasmMemory).buffer
  );

const rpcSetChannels = (channels) => {
  for (const { port, sab, role } of channels) {
    const cap = (sab.byteLength - RPC_HEADER_BYTES) / 2; // power of 2
    const c2s = {
      head: 2,
      tail: 3,
      data: new Uint8Array(sab, RPC_HEADER_BYTES, cap),
    };
    const s2c = {
      head: 4,
      tail: 5,
      data: new Uint8Array(sab, RPC_HEADER_BYTES + cap, cap),
    };
    rpcChannels[port] = {
      hdr: new Int32Array(sab, 0, RPC_HEADER_BYTES / 4),
      cap,
      tx: role === 'client' ? c2s : s2c,
      rx: role === 'client' ? s2c : c2s,
      served: 0,
    };
  }
};

const rpcIsOpen = (ch, conn) =>
  Atomics.load(ch.hdr, RPC_CONN) === conn &&
  Atomics.load(ch.hdr, RPC_CLOSED) !== conn &&
  Atomics.load(ch.hdr, RPC_FAILED) === 0;

const rpcWakeAll = (hdr) => {
  for (const i of [RPC_CONN, ...RPC_RING_IDX, RPC_ACCEPTED]) {
    Atomics.notify(hdr, i);
  }
};

const _wllama_rpc_has = (port) => (rpcChannels[port] ? 1 : 0);

// server: wait for the next connection from the client
// the previous connection is done here, so the rings are reset here and not by the client:
// otherwise the server could still read the new connection's data for the previous one
const _wllama_rpc_accept = (port) => {
  const ch = rpcChannels[port];
  if (!ch) return 0;
  while (true) {
    const conn = Atomics.load(ch.hdr, RPC_CONN);
    if (conn > ch.served) {
      ch.served = conn;
      for (const i of RPC_RING_IDX) Atomics.store(ch.hdr, i, 0);
      Atomics.store(ch.hdr, RPC_ACCEPTED, conn);
      Atomics.notify(ch.hdr, RPC_ACCEPTED);
      return conn;
    }
    Atomics.wait(ch.hdr, RPC_CONN, conn, RPC_WAIT_MS);
  }
};

// client: start a new connection, and wait for the server to accept it (it resets the rings)
const _wllama_rpc_connect = (port) => {
  const ch = rpcChannels[port];
  if (!ch) return 0;
  const conn = Atomics.add(ch.hdr, RPC_CONN, 1) + 1;
  // the server can be waiting for data of the previous connection
  rpcWakeAll(ch.hdr);
  while (true) {
    if (Atomics.load(ch.hdr, RPC_FAILED) !== 0) return 0;
    const accepted = Atomics.load(ch.hdr, RPC_ACCEPTED);
    // a newer connection was accepted: this one is already closed
    if (accepted >= conn) return accepted === conn ? conn : 0;
    Atomics.wait(ch.hdr, RPC_ACCEPTED, accepted, RPC_WAIT_MS);
  }
};

// head and tail count bytes and wrap at 2^31, (head - tail) | 0 is still the used size
const _wllama_rpc_send = (port, conn, ptr, size) => {
  const ch = rpcChannels[port];
  const { hdr, cap, tx } = ch;
  let done = 0;
  while (done < size) {
    if (!rpcIsOpen(ch, conn)) return 0;
    const head = Atomics.load(hdr, tx.head);
    const tail = Atomics.load(hdr, tx.tail);
    const free = cap - ((head - tail) | 0);
    if (free === 0) {
      Atomics.wait(hdr, tx.tail, tail, RPC_WAIT_MS);
      continue;
    }
    const pos = head & (cap - 1);
    const n = Math.min(free, size - done, cap - pos);
    tx.data.set(rpcHeapU8().subarray(ptr + done, ptr + done + n), pos);
    Atomics.store(hdr, tx.head, (head + n) | 0);
    Atomics.notify(hdr, tx.head);
    done += n;
  }
  return 1;
};

const _wllama_rpc_recv = (port, conn, ptr, size) => {
  const ch = rpcChannels[port];
  const { hdr, cap, rx } = ch;
  let done = 0;
  while (done < size) {
    const head = Atomics.load(hdr, rx.head);
    const tail = Atomics.load(hdr, rx.tail);
    const used = (head - tail) | 0;
    if (used === 0) {
      if (!rpcIsOpen(ch, conn)) return 0;
      Atomics.wait(hdr, rx.head, head, RPC_WAIT_MS);
      continue;
    }
    const pos = tail & (cap - 1);
    const n = Math.min(used, size - done, cap - pos);
    rpcHeapU8().set(rx.data.subarray(pos, pos + n), ptr + done);
    Atomics.store(hdr, rx.tail, (tail + n) | 0);
    Atomics.notify(hdr, rx.tail);
    done += n;
  }
  return 1;
};

const _wllama_rpc_close = (port, conn) => {
  const ch = rpcChannels[port];
  if (!ch) return;
  Atomics.store(ch.hdr, RPC_CLOSED, conn);
  rpcWakeAll(ch.hdr);
};

// server: the wasm failed, so the client fails its pending and next calls instead of waiting forever
const rpcFailAll = () => {
  for (const ch of Object.values(rpcChannels)) {
    Atomics.store(ch.hdr, RPC_FAILED, 1);
    rpcWakeAll(ch.hdr);
  }
};

// pthread workers get the channels as their first message, see the Worker wrapper in llama-cpp.js
self.addEventListener('message', (e) => {
  if (e.data?.cmd === 'wllamaRpc') {
    rpcSetChannels(e.data.channels);
    e.stopImmediatePropagation();
  }
});
`,Ms=new WeakMap,nr=s=>Ms.get(s),sr=class{isSupported(){var s;return typeof navigator<"u"&&"storage"in navigator&&!!((s=navigator.storage)!=null&&s.getDirectory)}read(s){return x(this,null,function*(){try{let n=yield(yield(yield mt()).getFileHandle(s)).getFile();return Ms.set(n,[Ss,s]),n}catch{return null}})}write(s,e,t,n=0){return x(this,null,function*(){let a=yield Zn(s,n),r=e.getReader();try{for(;;){let{done:o,value:i}=yield r.read();if(o)break;yield a.write(i)}}finally{yield a.close()}})}canWriteAt(){return!0}openWriter(s,e){return x(this,null,function*(){let t=yield Zn(s,e),n=Promise.resolve(),a=r=>n=n.then(r,r);return{write:(r,o)=>a(()=>t.writeAt(r,o)),close:()=>a(()=>t.close())}})}getSize(s){return x(this,null,function*(){try{return(yield(yield(yield mt()).getFileHandle(s)).getFile()).size}catch{return-1}})}list(){return x(this,null,function*(){let s=yield mt(),e=[];try{for(var t=ds(s.entries()),n,a,r;n=!(a=yield t.next()).done;n=!1){let[o,i]=a.value;if(i.kind==="file"){let l=yield i.getFile();e.push({key:o,size:l.size})}}}catch(o){r=[o]}finally{try{n&&(a=t.return)&&(yield a.call(t))}finally{if(r)throw r[0]}}return e})}delete(s){return x(this,null,function*(){try{yield(yield mt()).removeEntry(s)}catch(e){if(e?.name!=="NotFoundError")throw e}})}},Ss="cache";function mt(){return x(this,null,function*(){return(yield navigator.storage.getDirectory()).getDirectoryHandle(Ss,{create:!0})})}function Zn(s,e){return x(this,null,function*(){let t=$s(er),n,a;t.onmessage=o=>{o.data.ok?n(null):o.data.err&&a(o.data.err)},t.onerror=o=>{var i;return a?.((i=o.message)!=null?i:o)};let r=o=>new Promise((i,l)=>{n=i,a=l,t.postMessage(o,xs()?void 0:{transfer:"buf"in o&&o.buf?[o.buf.buffer]:[]})});return yield r({action:"open",filename:s,offset:e}),{write:o=>r({action:"write",buf:o}),writeAt:(o,i)=>r({action:"write-at",buf:i,pos:o}),close:()=>x(this,null,function*(){yield r({action:"close"}),t.terminate()})}})}var ar="fs.read_req",es="wllama_js",rr=`
if (!WebAssembly.Suspending) {
  // JSPI not available - stubs that keep the import/export tables valid.
  // Suspending wraps imports: identity is fine since async imports won't be called.
  WebAssembly.Suspending = function (fn) {
    // console.log(fn.toString());
    return fn;
  };
  // promising wraps exports: must return a Promise so ccall's ret.then() works.
  WebAssembly.promising = function (fn) {
    return function (...args) {
      try {
        return Promise.resolve(fn(...args));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  };
}
`,qt=class{constructor(s,e,t,n){C(this,"resources"),C(this,"logger"),C(this,"suppressNativeLog"),C(this,"taskQueue",[]),C(this,"taskId",1),C(this,"resultQueue",[]),C(this,"busy",!1),C(this,"exited",!1),C(this,"exitCtrl",new AbortController),C(this,"worker"),C(this,"multiThread"),C(this,"nbThread"),C(this,"useAsyncFile"),C(this,"fileBlobs",new Map),this.resources=s,this.nbThread=e,this.multiThread=e>0,this.logger=n,this.suppressNativeLog=t,this.useAsyncFile=yt(s.compat)}compileWasm(){return x(this,null,function*(){let s=this.resources.wasmPath,e=()=>fetch(s,{credentials:"same-origin",signal:this.exitCtrl.signal});if(typeof WebAssembly.compileStreaming=="function")try{return yield WebAssembly.compileStreaming(e())}catch(n){this.throwIfExited(),this.logger.warn(`wasm streaming compile failed: ${n}; falling back to ArrayBuffer instantiation`)}let t=yield e();if(!t.ok)throw new Error(`Failed to fetch wasm from ${s}`);return yield WebAssembly.compile(yield t.arrayBuffer())})}getModuleCode(s){return x(this,null,function*(){let e;if(this.resources.jsPath)if(this.resources.jsPath.code)e=this.resources.jsPath.code;else if(_t(this.resources.jsPath)){let t=yield fetch(this.resources.jsPath,{signal:this.exitCtrl.signal});if(!t.ok)throw new Error(`Failed to fetch worker code from ${this.resources.jsPath}`);e=yield t.text()}else throw new Error("No JS code provided for worker");else return this.getEmbeddedModuleCode(s);return e.includes("var Module")?e:(this.logger.warn('The worker JS has no emscripten code, using the JS embedded in the wasm file. The "worker" option of setCompat() is no longer needed.'),this.getEmbeddedModuleCode(s))})}getEmbeddedModuleCode(s){let e=WebAssembly.Module.customSections(s,es);if(e.length===0)throw new Error(`The wasm file "${this.resources.wasmPath}" does not contain the JS code ("${es}" section). Make sure the wasm file comes from the same version of wllama.`);return new TextDecoder().decode(e[0])}throwIfExited(){if(this.exited)throw new U("The model was unloaded","model_not_loaded")}moduleInit(s,e){return x(this,null,function*(){let t,n;try{t=yield this.compileWasm(),n=rr+(yield this.getModuleCode(t))}catch(c){throw this.throwIfExited(),c}this.throwIfExited(),this.resources.noWebGPU&&(n='try{Object.defineProperty(WorkerNavigator.prototype,"gpu",{get:()=>({requestAdapter:async()=>null})});}catch(e){}'+n);let a=n.replace("var Module","var ___Module"),r={pathConfig:{"wllama.wasm":this.resources.wasmPath},nbThread:this.nbThread,compat:this.resources.compat},o=[`const RUN_OPTIONS = ${JSON.stringify(r)};`,tr,`function wModuleInit() { ${a}; return Module; }`,Xn,Za].join(`;

`);this.worker=$s(o),this.worker.onmessage=this.onRecvMsg.bind(this),this.worker.onerror=this.logger.error;let i=yield this.pushTask({verb:"module.init",args:[new Blob([Xn,`;
`,n],{type:"text/javascript"}),this.useAsyncFile,t,e],callbackId:this.taskId++}),l=[];for(let c of s){let u=!this.useAsyncFile,p=yield this.fileAlloc(c.name,c.blob.size,u,this.useAsyncFile?nr(c.blob):void 0);l.push(K({id:p},c)),this.useAsyncFile&&this.fileBlobs.set(c.name,c.blob)}return this.useAsyncFile||(yield Promise.all(l.map(c=>this.fileWrite(c.id,c.blob)))),i})}wllamaStart(){return x(this,null,function*(){let s=yield this.pushTask({verb:"wllama.start",args:[],callbackId:this.taskId++});return this.parseResult(s)})}wllamaAction(s,e){return x(this,null,function*(){let t=Wa(e),n=yield this.pushTask({verb:"wllama.action",args:[s,t],callbackId:this.taskId++}),a=ja(n);if(a._name==="erro_evt")throw new U(a.message,"inference_error");return a})}wllamaExit(){return x(this,null,function*(){this.worker&&this.worker.terminate(),this.exited=!0,this.exitCtrl.abort(),this.rejectAll(new U("The model was unloaded","model_not_loaded"))})}rpcServe(s,e){return x(this,null,function*(){yield this.pushTask({verb:"rpc.serve",args:[s,e],callbackId:this.taskId++})})}wllamaDebug(){return x(this,null,function*(){let s=yield this.pushTask({verb:"wllama.debug",args:[],callbackId:this.taskId++});return JSON.parse(s)})}fileAlloc(s,e,t,n){return x(this,null,function*(){return(yield this.pushTask({verb:"fs.alloc",args:[s,e,t,n],callbackId:this.taskId++})).fileId})}fileWrite(s,e){return x(this,null,function*(){let t=e.stream().getReader(),n=0;for(;;){let{done:a,value:r}=yield t.read();if(a)break;let o=r.byteLength;yield this.pushTask({verb:"fs.write",args:[s,r,n],callbackId:this.taskId++},[r.buffer]),n+=o}})}fileReadResponse(s,e,t){return x(this,null,function*(){var n;try{let a=this.fileBlobs.get(s);if(!a)throw new Error(`blob not found for name="${s}"`);let o=yield a.slice(e,e+t).arrayBuffer();this.worker.postMessage({verb:"fs.read_res",args:[o]},{transfer:[o]})}catch(a){this.logger.error("fileReadResponse failed, terminating worker:",a),(n=this.worker)==null||n.terminate(),this.worker=void 0,this.abort(`File read failed: ${a}`,a.stack||"")}})}parseResult(s){let e=JSON.parse(s);if(e&&e.error)throw new is("Unknown error, please see console.log","");return e}pushTask(s,e){return new Promise((t,n)=>{if(this.exited){n(new U("The model was unloaded","model_not_loaded"));return}this.taskQueue.push({resolve:t,reject:n,param:s,buffers:e}),this.runTaskLoop()})}runTaskLoop(){return x(this,null,function*(){var s;if(!this.busy){for(this.busy=!0;;){let e=this.taskQueue.shift();if(!e)break;this.resultQueue.push(e),this.worker.postMessage(e.param,xs()?void 0:{transfer:(s=e.buffers)!=null?s:[]})}this.busy=!1}})}onRecvMsg(s){if(!s.data)return;let{verb:e,args:t}=s.data;if(e&&e.startsWith("console.")){if(this.suppressNativeLog)return;e.endsWith("debug")&&this.logger.debug(...t),e.endsWith("log")&&this.logger.log(...t),e.endsWith("warn")&&this.logger.warn(...t),e.endsWith("error")&&this.logger.error(...t);return}else if(e==="signal.abort"){let[o,i,l,c]=t;c&&this.logger.error(c);let u="",p=String(i).replace("Build with -sASSERTIONS for more info.","");o==="abort"?(p=`(ABORT) ${p}`,u=l.replace(/\|/g,`
`)):o==="exception"&&(u=l),this.logger.error(`Stack trace (${o}):
`+u),this.abort(p,u);return}if(e===ar){let[o,i,l]=t;this.fileReadResponse(o,i,l).catch(()=>{});return}let{callbackId:n,result:a,err:r}=s.data;if(n){let o=this.resultQueue.findIndex(i=>i.param.callbackId===n);if(o!==-1){let i=this.resultQueue.splice(o,1)[0];r?i.reject(r):i.resolve(a)}else this.logger.error(`Cannot find waiting task with callbackId = ${n}`)}}abort(s,e){this.rejectAll(new is(s.length==0?"(unknown error)":s,e))}rejectAll(s){for(;this.resultQueue.length>0;){let e=this.resultQueue.pop();if(!e)break;e.reject(s)}for(;this.taskQueue.length>0;){let e=this.taskQueue.pop();if(!e)break;e.reject(s)}}},Yt="https://huggingface.co",or=["Q4_K_M","Q8_0"];function ir(s,e){return x(this,null,function*(){var t;let n=`${Yt}/api/models/${s}/tree/main?recursive=true`,a={Accept:"application/json"};e&&(a.Authorization=`Bearer ${e}`);let r=yield fetch(n,{headers:a});if(!r.ok){let o=r.statusText;try{o=(t=(yield r.json()).error)!=null?t:o}catch{}throw new Error(`HF API error (${r.status}): ${o}`)}return r.json()})}function Dt(s,e){let t=e.match(/^(.+)-(\d{5})-of-(\d{5})\.gguf$/i);if(!t)return e;let n=`${t[1]}-00001-of-${t[3]}.gguf`;return s.some(a=>a.path===n)?n:e}function ts(s,e,t){let n=s.filter(a=>{if(a.type!=="file"||!a.path.toLowerCase().endsWith(".gguf"))return!1;let r=a.path.toLowerCase().includes("mmproj");return t?r:!r});if(n.length===0)return null;if(e){let a=e.toUpperCase(),r=n.find(o=>o.path.toUpperCase().includes(a));return r?Dt(n,r.path):null}for(let a of or){let r=n.find(o=>o.path.toUpperCase().includes(a));if(r)return Dt(n,r.path)}return Dt(n,n[0].path)}function lr(s){return x(this,null,function*(){let{repo:e,file:t,quant:n,mmprojFile:a,mmprojQuant:r,hfToken:o}=s,i=yield ir(e,o),l=t??ts(i,n,!1);if(!l)throw new Error(`No GGUF file found in repo "${e}"`);let c={url:`${Yt}/${e}/resolve/main/${l}`};if(a||r!==void 0){let u=a??ts(i,r,!0);u&&(c.mmprojUrl=`${Yt}/${e}/resolve/main/${u}`)}if(o){let u=new URLSearchParams({token:o});c.url+=`?${u}`,c.mmprojUrl&&(c.mmprojUrl+=`?${u}`)}return c})}function cr(s,e){return x(this,null,function*(){if(!s.includes("/resolve/"))return;let t=s.replace("/resolve/","/raw/");try{let a=(yield fetch(t,{headers:e}).then(r=>r.text())).match(/^oid sha256:([0-9a-f]{64})$/m);return a?a[1]:void 0}catch{return}})}function Ut(s){return{algorithm:"SHA-256",value:s}}var dr=class{isSupported(){var s;return typeof navigator<"u"&&typeof((s=navigator.crossOriginStorage)==null?void 0:s.getFileHandle)=="function"}read(s){return x(this,null,function*(){try{return(yield navigator.crossOriginStorage.getFileHandle(Ut(s))).getFile()}catch{return null}})}write(s,e){return x(this,null,function*(){let n=yield(yield navigator.crossOriginStorage.getFileHandle(Ut(s),{create:!0,origins:"*"})).createWritable(),a=e.getReader();try{for(;;){let{done:r,value:o}=yield a.read();if(r)break;yield n.write(o)}}finally{yield n.close()}})}getSize(s){return x(this,null,function*(){try{return(yield(yield navigator.crossOriginStorage.getFileHandle(Ut(s))).getFile()).size}catch{return-1}})}list(){return x(this,null,function*(){throw new Error("not implemented")})}delete(s){return x(this,null,function*(){throw new Error("not implemented")})}},hr=class{constructor(){C(this,"cos",new dr),C(this,"priv",new sr)}isSupported(){return this.priv.isSupported()}read(s,e){return x(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let t=yield this.cos.read(e.sha256);if(t)return t}return this.priv.read(s)})}write(s,e,t,n=0){return x(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){if(n>0)throw new Error("COS backend cannot write at an offset");yield this.cos.write(t.sha256,e)}else yield this.priv.write(s,e,void 0,n)})}canWriteAt(s){return!(s?.sha256&&this.cos.isSupported())}openWriter(s,e,t){if(!this.canWriteAt(t))throw new Error("COS backend cannot write at an offset");return this.priv.openWriter(s,e)}getSize(s,e){return x(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let t=yield this.cos.getSize(e.sha256);if(t!==-1)return t}return this.priv.getSize(s)})}list(){return x(this,null,function*(){return this.priv.list()})}delete(s){return x(this,null,function*(){return this.priv.delete(s)})}},we="__metadata__",He="__partial__",ur=5,fr=4,jt={partsMinSize:64*1024*1024,partSize:32*1024*1024,savePrefixEvery:256*1024*1024},pr="polyfill_for_older_version";function Wt(s){if(s&&s.sha256)return{sha256:s.sha256}}var Xt=class{constructor(s=[new hr]){C(this,"sb");for(let e of s)if(e.isSupported()){this.sb=e;return}throw new Error("No supported storage backend found")}getNameFromURL(s){return x(this,null,function*(){return zt(s,"")})}write(s,e,t){return x(this,null,function*(){yield this.sb.write(s,e),yield this.writeMetadata(s,t)})}download(s){return x(this,arguments,function*(e,t={}){var n,a,r,o,i,l,c,u,p,d,h,m,f,g,w,_;let S=yield zt(e,""),I=yield cr(e,(n=t.headers)!=null?n:{}),k=I?{sha256:I}:void 0,$=(o=(r=(a=this.sb).canWriteAt)==null?void 0:r.call(a,k))!=null?o:!1,M=0,j="",Y=yield this.sb.getSize(S,k);if(Y!==-1){let E=yield this.readMetadata(S);if(E?.originalURL===e&&E.originalSize===Y){let O=K(K({},E),(i=t.metadataAdditional)!=null?i:{});JSON.stringify(O)!==JSON.stringify(E)&&(yield this.writeMetadata(S,O));return}let N=E?null:yield this.readMetadata(`${He}${S}`),B=Math.min((l=N?.contiguous)!=null?l:Y,Y);if($&&N?.originalURL===e&&rs(N.etag)&&B<N.originalSize)M=B,j=N.etag;else{let O=yield fetch(e,K({method:"HEAD"},t.headers?{headers:t.headers}:{})),J=parseInt((c=O.headers.get("content-length"))!=null?c:"0",10),ee=as(O.headers.get("etag")),te=N?.contiguous===void 0||N.contiguous===J;if(J>0&&J===Y&&te){yield this.writeMetadata(S,K({originalURL:e,originalSize:J,etag:ee,sha256:I},(u=t.metadataAdditional)!=null?u:{}));return}yield this.sb.delete(S),yield this.sb.delete(`${we}${S}`)}}let F=(p=t.retries)!=null?p:ur,y=t.progressCallback,A=0,R=0,L=0,H=M,G=M>0,W=M,q=$,v=ss(t.headers);for(;;){let E=!1;try{let N=yield fetch(e,K({headers:K(K({},v),M>0||q?{Range:`bytes=${M}-`}:{})},t.signal?{signal:t.signal}:{}));if(N.status===416&&M>0){M=0,G=!1;continue}if(!N.ok||!N.body)throw new ns(`Failed to fetch ${e}: HTTP ${N.status}`);let B=(d=N.headers.get("etag"))!=null?d:"",O=Bt(N);if(M>0){if(!(N.status===206&&B===j&&O?.start===M)&&(M=0,G=!1,N.status===206)){yield N.body.cancel();continue}}else if(N.status===206&&!O){if(yield N.body.cancel(),!q)throw new Error(`A partial response that cannot be checked: ${e}`);q=!1;continue}else if(N.status===206&&O&&O.start!==0)throw yield N.body.cancel(),new Error(`Wrong range from the server: ${e}`);j=B,A=N.status===206?(h=O?.total)!=null?h:0:parseInt((m=N.headers.get("content-length"))!=null?m:"0",10),G=$&&rs(j)&&A>0,G&&M===0&&(yield this.sb.delete(S),yield this.writeMetadata(`${He}${S}`,{originalURL:e,originalSize:A,etag:j})),R=M;let J=(f=t.connections)!=null?f:fr;if(G&&N.status===206&&J>1&&A-M>=jt.partsMinSize&&this.sb.openWriter){let V=0;if(yield this.downloadParts({url:e,fileKey:S,hint:k,response:N,offset:M,total:A,etag:j,connections:J,options:t,onBytes:_e=>{R+=_e;let ve=Date.now();y&&ve-V>100&&(V=ve,y({loaded:R,total:A}))},onPrefix:_e=>W=_e}),y?.({loaded:R,total:A}),R<A)throw new Error(`Incomplete download: ${R} of ${A} bytes`);break}let ee=0,te=new TransformStream({transform(V,_e){if(R+=V.byteLength,y){let ve=Date.now();ve-ee>100&&(ee=ve,y({loaded:R,total:A}))}_e.enqueue(V)},flush(){y?.({loaded:R,total:A||R})}});if(E=!0,yield this.sb.write(S,N.body.pipeThrough(te),k,M),A>0&&R<A)throw new Error(`Incomplete download: ${R} of ${A} bytes`);break}catch(N){if(N instanceof ns||((g=t.signal)==null?void 0:g.aborted)||N?.name==="QuotaExceededError"||N?.name==="NoModificationAllowedError")throw N;let O=G?yield this.sb.getSize(S,k):0,J=Math.min(O,E?R:W);if(W=J,J>H?(L=0,H=J):L++,F===0||L>F)throw N;M=Math.max(J,0),L>0&&(yield za(1e3*ka(2,L-1)),(w=t.signal)==null||w.throwIfAborted())}}let T=K({originalURL:e,originalSize:A||R,etag:as(j)},(_=t.metadataAdditional)!=null?_:{});I&&(T.sha256=I),yield this.writeMetadata(S,T),yield this.sb.delete(`${we}${He}${S}`)})}downloadParts(s){return x(this,null,function*(){var e,t,n,a;let{url:r,fileKey:o,offset:i,total:l,etag:c}=s,u=jt.partSize,p=Math.ceil((l-i)/u),d=R=>[i+R*u,Math.min(l,i+(R+1)*u)],h=Promise.resolve(),m=R=>h=h.then(()=>this.writeMetadata(`${He}${o}`,{originalURL:r,originalSize:l,etag:c,contiguous:R}));yield m(i),s.onPrefix(i);let f=yield this.sb.openWriter(o,i,s.hint),g=new AbortController,w=()=>g.abort();(e=s.options.signal)==null||e.addEventListener("abort",w);let _=new Array(p).fill(!1),S=0,I=i,k=R=>x(this,null,function*(){for(_[R]=!0;S<p&&_[S];)S++;let L=Math.min(l,i+S*u);s.onPrefix(L),L-I>=jt.savePrefixEvery&&(I=L,yield m(L))}),$=(R,L,H)=>x(this,null,function*(){let G=R.getReader(),W=()=>G.cancel().catch(()=>{});g.signal.addEventListener("abort",W);let q=L;try{for(;q<H;){let{done:v,value:T}=yield G.read();if(v&&g.signal.aborted)throw new DOMException("Aborted","AbortError");if(v)throw new Error(`Incomplete part: ${q} of ${H} bytes`);let E=Math.min(T.byteLength,H-q);yield f.write(q,T.subarray(0,E)),q+=E,s.onBytes(E)}}finally{g.signal.removeEventListener("abort",W),G.cancel().catch(()=>{})}}),M=1,j=()=>x(this,null,function*(){for(var R,L,H,G;M<p;){let W=M++,[q,v]=d(W),T=yield fetch(r,{headers:ce(K({},ss(s.options.headers)),{Range:`bytes=${q}-${v-1}`}),signal:g.signal});if(T.status!==206||!T.body||((R=T.headers.get("etag"))!=null?R:"")!==c||((L=Bt(T))==null?void 0:L.start)!==q||((H=Bt(T))==null?void 0:H.total)!==l)throw(G=T.body)==null||G.cancel().catch(()=>{}),new Error(`The file changed on the server or the range is not supported: ${r}`);yield $(T.body,q,v),yield k(W)}}),F=[x(this,null,function*(){yield $(s.response.body,...d(0)),yield k(0),yield j()}),...Array.from({length:s.connections-1},j)].map(R=>R.catch(L=>{throw g.abort(),L})),y=yield Promise.allSettled(F);(t=s.options.signal)==null||t.removeEventListener("abort",w),yield f.close();let A=y.flatMap(R=>R.status==="rejected"?[R.reason]:[]);if(A.length>0)throw(n=s.options.signal)!=null&&n.aborted?s.options.signal.reason:(a=A.find(R=>R?.name!=="AbortError"))!=null?a:A[0]})}open(s){return x(this,null,function*(){let e=Wt(yield this.getMetadata(s)),t=yield this.sb.read(s,e);if(t)return t;let n=yield zt(s,""),a=Wt(yield this.getMetadata(n));return this.sb.read(n,a)})}getSize(s){return x(this,null,function*(){let e=Wt(yield this.getMetadata(s));return this.sb.getSize(s,e)})}getMetadata(s){return x(this,null,function*(){let e=yield this.readMetadata(s);if(e)return e;let t=yield this.sb.getSize(s);return t>0?{etag:pr,originalSize:t,originalURL:""}:null})}readMetadata(s){return x(this,null,function*(){let e=yield this.sb.read(`${we}${s}`);if(!e)return null;try{return yield new Response(e).json()}catch{return null}})}list(){return x(this,null,function*(){let s=yield this.sb.list(),e={};for(let{key:n}of s)if(n.startsWith(we)){let a=yield this.sb.read(n);if(a){let r=yield new Response(a).json().catch(()=>null);e[n.slice(we.length)]=r}}let t=[];for(let{key:n,size:a}of s)n.startsWith(we)||t.push({name:n,size:a,metadata:e[n]||{originalSize:a,originalURL:"",etag:""}});return t})}clear(){return x(this,null,function*(){yield this.deleteMany(()=>!0)})}delete(s){return x(this,null,function*(){let e=yield this.getNameFromURL(s);yield this.deleteMany(t=>t.name===s||t.name===e)})}deleteMany(s){return x(this,null,function*(){let e=yield this.list();for(let t of e)s(t)&&(yield this.sb.delete(t.name),yield this.sb.delete(`${we}${t.name}`),yield this.sb.delete(`${we}${He}${t.name}`))})}writeMetadata(s,e){return x(this,null,function*(){let t=new Blob([JSON.stringify(e)],{type:"text/plain"});yield this.sb.write(`${we}${s}`,t.stream())})}},As=Xt,ns=class extends Error{};function ss(s){return Object.fromEntries(Object.entries(s??{}).filter(([e])=>e.toLowerCase()!=="range"))}function as(s){return(s||"").replace(/[^A-Za-z0-9]/g,"")}function rs(s){return!!s&&!s.startsWith("W/")}function Bt(s){var e;let t=/^bytes (\d+)-\d+\/(\d+|\*)$/.exec((e=s.headers.get("content-range"))!=null?e:"");return t?{start:parseInt(t[1],10),total:t[2]==="*"?0:parseInt(t[2],10)}:null}function zt(s,e){return x(this,null,function*(){let t=yield crypto.subtle.digest("SHA-1",new TextEncoder().encode(s)),a=Array.from(new Uint8Array(t)).map(r=>r.toString(16).padStart(2,"0")).join("");return`${e}${a}_${s.split("/").pop()}`})}var mr=3;var Kt=class{constructor(s,e,t,n,a={}){C(this,"modelManager"),C(this,"url"),C(this,"mmprojUrl"),C(this,"draftUrl"),C(this,"loraUrls"),C(this,"size"),C(this,"files");var r;this.modelManager=s,this.url=e,this.mmprojUrl=t,this.draftUrl=a.draftUrl,this.loraUrls=(r=a.loraUrls)!=null?r:[],n?(this.files=this.getAllFiles(n),this.size=Ot(this.files.map(o=>o.metadata.originalSize))):(this.files=[],this.size=0)}open(){return x(this,null,function*(){if(this.size===-1)throw new U("Model is deleted from the cache; Call ModelManager.downloadModel to re-download the model","load_error");let s=[];for(let e of this.files){let t=yield this.modelManager.cacheManager.open(e.name);if(!t)throw new Error(`Failed to open file ${e.name}; Hint: the model may be invalid, please refresh it`);s.push(t)}return s})}validate(){let s=this.getAllUrls().length;if(this.size===-1)return"deleted";if(this.size<16||this.files.length!==s)return"invalid";for(let e of this.files)if(!e.metadata||e.metadata.originalSize!==e.size)return"invalid";return"valid"}refresh(){return x(this,arguments,function*(s={}){var e;let t=this.getAllUrls(),n=t.map((c,u)=>({url:c,index:u}));this.modelManager.logger.debug("Downloading model files:",t);let a=(e=this.modelManager.params.parallelDownloads)!=null?e:mr,r=yield this.getTotalDownloadSize(t),o=[],i=()=>x(this,null,function*(){for(;n.length>0;){let c=n.shift();if(!c)break;yield this.modelManager.cacheManager.download(c.url,ce(K({},s),{metadataAdditional:{originalURL:c.url,mmprojURL:this.mmprojUrl,draftURL:this.draftUrl,loraURLs:this.loraUrls.length?this.loraUrls:void 0},progressCallback:({loaded:u})=>{var p;o[c.index]=u,(p=s.progressCallback)==null||p.call(s,{loaded:Ot(o),total:r})}}))}}),l=[];for(let c=0;c<a;c++)l.push(i()),o.push(0);if(yield Promise.all(l),this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),this.files.length!==t.length)throw new Error(`Model file not found after download: ${this.url}`);this.size=this.files.reduce((c,u)=>c+u.metadata.originalSize,0)})}remove(){return x(this,null,function*(){this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),yield this.modelManager.cacheManager.deleteMany(s=>!!this.files.find(e=>e.name===s.name)),this.size=-1})}getAllUrls(){let s=[...Es.parseModelUrl(this.url)];return this.mmprojUrl&&s.push(this.mmprojUrl),this.draftUrl&&s.push(this.draftUrl),s.push(...this.loraUrls),[...new Set(s)]}getAllFiles(s){let e=[];for(let t of this.getAllUrls()){let n=s.find(a=>a.metadata.originalURL===t);n&&e.push(n)}return e}getTotalDownloadSize(s){return x(this,null,function*(){let t=(yield Promise.all(s.map(n=>fetch(n,{method:"HEAD"})))).map(n=>Number(n.headers.get("content-length")||"0"));return Ot(t)})}},Es=class Rs{constructor(e={}){C(this,"cacheManager"),C(this,"params"),C(this,"logger"),this.cacheManager=e.cacheManager||new As,this.params=e,this.logger=e.logger||console}static parseModelUrl(e){var t;if(Array.isArray(e))return e;let n=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,a=e.match(/\.gguf(\?.*)?$/),r=(t=a?.[1])!=null?t:"",o=e.match(n);if(!o)return[e];let i=e.replace(n,""),l=o[2];return Array.from({length:Number(l)},(u,p)=>(p+1).toString().padStart(5,"0")).map(u=>`${i}-${u}-of-${l}.gguf${r}`)}getModels(){return x(this,arguments,function*(e={}){var t;let n=yield this.cacheManager.list(),a=[];for(let r of n){if(!r.metadata.originalURL)continue;let o=Rs.parseModelUrl(r.metadata.originalURL),i=r.metadata.mmprojURL,l=o.length===1||o[0]===r.metadata.originalURL,c=r.metadata.originalURL===r.metadata.draftURL||!!((t=r.metadata.loraURLs)!=null&&t.includes(r.metadata.originalURL));l&&!c&&a.push(new Kt(this,r.metadata.originalURL,i,n,{draftUrl:r.metadata.draftURL,loraUrls:r.metadata.loraURLs}))}return e.includeInvalid||(a=a.filter(r=>r.validate()==="valid")),a})}downloadModel(e){return x(this,arguments,function*(t,n={}){let a=_t(t)?{url:t}:t;if(!Qa(a.url))throw new U(`Invalid model URL: ${a.url}; URL must ends with ".gguf"`,"download_error");let r=new Kt(this,a.url,a.mmprojUrl,void 0,{draftUrl:a.draftUrl,loraUrls:a.loraUrls});return r.validate()!=="valid"&&(yield r.refresh(n)),r})}getModelOrDownload(e){return x(this,arguments,function*(t,n={}){var a;let r=yield this.getModels(),o=(l,c)=>l.length===c.length&&l.every((u,p)=>u===c[p]),i=r.find(l=>{var c;return l.url===t.url&&l.mmprojUrl===t.mmprojUrl&&l.draftUrl===t.draftUrl&&o(l.loraUrls,(c=t.loraUrls)!=null?c:[])});return i?((a=n.progressCallback)==null||a.call(n,{loaded:i.size,total:i.size}),i):this.downloadModel(t,n)})}clear(){return x(this,null,function*(){yield this.cacheManager.clear()})}};var os={wasm:"https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.0.0/wasm/wllama.wasm"},Ns=ce(K({},console),{debug:()=>{}}),U=class extends Error{constructor(s,e="unknown_error"){super(s),C(this,"type"),this.type=e}},gt=class extends Error{constructor(){super("Operation aborted"),C(this,"name","AbortError")}},is=class extends Error{constructor(s,e){super(s),C(this,"name","RuntimeError"),C(this,"stack"),this.stack=e}},gr=s=>{let e=new Int16Array(s.length);for(let a=0;a<s.length;a++)e[a]=Math.max(-1,Math.min(1,s[a]))*32767;let t=new Uint8Array(e.buffer),n="";for(let a=0;a<t.length;a+=32768)n+=String.fromCharCode(...t.subarray(a,a+32768));return btoa(n)};var yr=8,wr=20,br=class{constructor(s,e){this.proxy=s,this.reqId=e,C(this,"closed",!1),C(this,"pending",[]),C(this,"wakeUp",()=>{}),C(this,"sent",!1)}send(s){return x(this,null,function*(){if(!(yield this.proxy.wllamaAction("realtime_send",{_name:"rtsd_req",req_id:this.reqId,data_json:JSON.stringify(s)})).success)throw new U("Realtime session is closed","inference_error");this.sent=!0,this.wakeUp()})}appendAudio(s){return x(this,null,function*(){yield this.send({type:"input_audio_buffer.append",audio:gr(s)})})}events(){return Qt(this,null,function*(){let s=0;for(;this.pending.length>0||!this.closed;){if(this.pending.length>0){yield this.pending.shift();continue}let e=yield new Ne(this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:this.reqId}));e.has_more||(this.closed=!0),this.sent&&(this.sent=!1,s=0),e.data_json?(s=0,this.pending.push(...JSON.parse(e.data_json))):++s>yr&&(yield new Ne(new Promise(t=>{let n=setTimeout(t,wr);this.wakeUp=()=>{clearTimeout(n),t()}})))}})}close(){return x(this,null,function*(){this.closed||(this.closed=!0,this.pending=[],this.wakeUp(),yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:this.reqId}))})}},Is=class Jt{constructor(e,t={}){C(this,"cacheManager"),C(this,"modelManager"),C(this,"compat",null),C(this,"proxy",null),C(this,"rpcWorkers",[]),C(this,"exitCount",0),C(this,"config"),C(this,"pathConfig"),C(this,"useMultiThread",!1),C(this,"nbThreads",1),C(this,"useEmbeddings",!1),C(this,"useRerank",!1),C(this,"loadedContextInfo",null),C(this,"seed"),C(this,"bosToken",-1),C(this,"eosToken",-1),C(this,"eotToken",-1),C(this,"eogTokens",new Set),C(this,"addBosToken",!1),C(this,"addEosToken",!1),C(this,"mediaMarker"),C(this,"chatTemplate"),C(this,"metadata"),C(this,"hasEncoder",!1),C(this,"decoderStartToken",-1),C(this,"chatTemplateKwargs",{});var n,a,r;if(Ka(),!e)throw new U("AssetsPathConfig is required");this.pathConfig=e,this.config=t,this.cacheManager=(n=t.cacheManager)!=null?n:new As,this.modelManager=(r=t.modelManager)!=null?r:new Es({cacheManager:this.cacheManager,logger:(a=t.logger)!=null?a:console,parallelDownloads:t.parallelDownloads,allowOffline:t.allowOffline}),this.setCompat("default")}logger(){var e;return(e=this.config.logger)!=null?e:console}checkModelLoaded(){if(!this.isModelLoaded())throw new U("loadModel() is not yet called","model_not_loaded")}static getLibllamaVersion(){return Lt}setCompat(e,t){this.compat=e==="default"?os:e}isModelLoaded(){return!!this.proxy&&!!this.metadata}getBOS(){return this.bosToken}getEOS(){return this.eosToken}getEOT(){return this.eotToken}isTokenEOG(e){return e===this.eosToken||e===this.eotToken||this.eogTokens.has(e)}getDecoderStartToken(){return this.decoderStartToken}getModelMetadata(){return this.checkModelLoaded(),this.metadata}isMultithread(){return this.checkModelLoaded(),this.useMultiThread}getNumThreads(){return this.checkModelLoaded(),this.useMultiThread?this.nbThreads:1}isEncoderDecoderArchitecture(){return this.checkModelLoaded(),this.hasEncoder}mustAddBosToken(){return this.checkModelLoaded(),this.addBosToken}mustAddEosToken(){return this.checkModelLoaded(),this.addEosToken}getChatTemplate(){var e;return this.checkModelLoaded(),(e=this.chatTemplate)!=null?e:null}isSupportWebGPU(){return Jn()}loadModelFromUrl(e){return x(this,arguments,function*(t,n={}){var a;let r=_t(t)?{url:t}:t,i=((a=n.useCache)!=null?a:!0)?yield this.modelManager.getModelOrDownload(r,n):yield this.modelManager.downloadModel(r,n);return yield this.loadModel(i,n)})}loadModelFromHF(e){return x(this,arguments,function*(t,n={}){let a=yield lr(t);return yield this.loadModelFromUrl(a,n)})}loadModel(e){return x(this,arguments,function*(t,n={}){var a,r,o,i,l,c,u,p,d,h,m,f,g;let w;if(t instanceof Kt){let v=t;w=yield v.open();let T=v.draftUrl?v.files.findIndex(E=>E.metadata.originalURL===v.draftUrl):-1;if(T>=0){let[E]=w.splice(T,1);n=ce(K({},n),{spec_draft_model:(a=n.spec_draft_model)!=null?a:E})}}else w=[...t];if(w.some(v=>v.size===0))throw new U("Input model (or splits) must be non-empty Blob or File","load_error");if(!this.pathConfig.default)throw new U('"default" is missing from pathConfig',"load_error");if(this.proxy)throw new U("Module is already initialized","load_error");let _=yield Kn(),S=Math.floor((navigator.hardwareConcurrency||1)/2),I=(r=n.n_threads)!=null?r:S;this.nbThreads=I,this.useMultiThread=_&&I>1;let k=((o=n.lora_adapters)!=null?o:[]).map(v=>K({},v)),$=k.flatMap(v=>v.blob?[v.blob]:[]),M;try{M=yield Ga(w,n.spec_draft_model instanceof Blob?n.spec_draft_model:void 0,$)}catch(v){throw new U(v.message,"load_error")}let j=0,Y=[...k.map(v=>{var T;let E=v.blob?`/models/${M.loras[j++].name}`:v.path;if(!E)throw new U("A LoRA adapter needs a path or a blob","load_error");return{path:E,scale:(T=v.scale)!=null?T:1}}),...M.loras.slice($.length).map(v=>({path:`/models/${v.name}`,scale:1}))],F=this.getWorkerResources();n.n_gpu_layers===0?F.noWebGPU=!0:Ft()&&Jn()&&(F.compat||bt())&&this.logger().warn("WebGPU on Firefox is slower than on other browsers, due to a Firefox bug (https://bugzilla.mozilla.org/show_bug.cgi?id=1870699). wllama works around most of it, see https://github.com/ngxson/wllama/issues/296");let y=this.pickRpcWorkers(n,F),A=n.rpc_workers===void 0?this.autoRpcMemMax(M.llm,F):void 0;this.proxy=new qt(F,this.useMultiThread?I:0,(i=this.config.suppressNativeLog)!=null?i:!1,this.logger());let R=(l=n.log_level)!=null?l:2;this.config.suppressNativeLog&&(R=9999);let L=this.proxy,H=[],G=()=>x(this,null,function*(){if(this.proxy===L)yield this.exit();else{yield L.wllamaExit();for(let v of H)yield v.wllamaExit()}}),W;try{let v=yield this.startRpcWorkers(y,F,H);yield L.moduleInit(M.all,v),this.logger().debug("Calling wllamaStart...");let T=yield L.wllamaStart();if(!T.success)throw new U(`Error while calling start function, result = ${T}`);if(yield this.checkWasmVersion(T.version),this.logger().debug("Loading model..."),W=yield L.wllamaAction("load",{_name:"load_req",log_level:R,use_mmap:!yt(F.compat),use_mlock:!1,n_gpu_layers:(c=n.n_gpu_layers)!=null?c:99999,token_embd_on_gpu:(u=n.token_embd_on_gpu)!=null?u:!0,rpc_mem_max:A,n_ctx:(p=n.n_ctx)!=null?p:1024,n_threads:this.useMultiThread?I:1,n_ctx_auto:!1,mmproj_path:M.mmproj?`/models/${_s}`:void 0,model_paths:M.llm.map(E=>`models/${E.name}`),embeddings:n.embeddings,offload_kqv:n.offload_kqv,n_batch:n.n_batch,n_ubatch:n.n_ubatch,pooling_type:n.pooling_type,rope_scaling_type:n.rope_scaling_type,rope_freq_base:n.rope_freq_base,rope_freq_scale:n.rope_freq_scale,yarn_ext_factor:n.yarn_ext_factor,yarn_attn_factor:n.yarn_attn_factor,yarn_beta_fast:n.yarn_beta_fast,yarn_beta_slow:n.yarn_beta_slow,yarn_orig_ctx:n.yarn_orig_ctx,cache_type_k:n.cache_type_k,cache_type_v:n.cache_type_v,n_parallel:(d=n.n_parallel)!=null?d:4,kv_unified:(h=n.kv_unified)!=null?h:!0,flash_attn:n.flash_attn,swa_full:n.swa_full,chat_template:n.chat_template,jinja:n.jinja,reasoning:n.reasoning,image_min_tokens:n.image_min_tokens,image_max_tokens:n.image_max_tokens,warmup:n.warmup,no_kv_offload:n.no_kv_offload,mmproj_offload:n.mmproj_offload,cont_batching:n.cont_batching,n_keep:n.n_keep,ctx_shift:n.ctx_shift,cache_idle_slots:n.cache_idle_slots,n_cache_reuse:n.n_cache_reuse,lora_paths:Y.length?Y.map(E=>E.path):void 0,lora_scales:Y.length?Y.map(E=>{var N;return(N=E.scale)!=null?N:1}):void 0,lora_init_without_apply:n.lora_init_without_apply,spec_draft_model:M.draft?`/models/${vs}`:n.spec_draft_model,spec_draft_ngl:n.spec_draft_ngl,spec_draft_n_max:n.spec_draft_n_max,spec_draft_n_min:n.spec_draft_n_min,spec_draft_p_min:n.spec_draft_p_min,spec_draft_threads:n.spec_draft_threads,spec_draft_threads_batch:n.spec_draft_threads_batch,spec_type:(f=n.spec_type)!=null?f:(m=M.draft)==null?void 0:m.spec_type,spec_ngram_simple_size_n:n.spec_ngram_simple_size_n,spec_ngram_simple_size_m:n.spec_ngram_simple_size_m,spec_ngram_simple_min_hits:n.spec_ngram_simple_min_hits,spec_ngram_mod_n_min:n.spec_ngram_mod_n_min,spec_ngram_mod_n_max:n.spec_ngram_mod_n_max,spec_ngram_mod_n_match:n.spec_ngram_mod_n_match,kv_overrides_keys:n.kv_overrides?Object.keys(n.kv_overrides):void 0,kv_overrides_vals:n.kv_overrides?Object.values(n.kv_overrides):void 0,reasoning_budget_tokens:n.reasoning_budget_tokens,reasoning_budget_message:n.reasoning_budget_message,reasoning_format:n.reasoning_format,skip_chat_parsing:n.skip_chat_parsing,prefill_assistant:n.prefill_assistant}),!W.success&&!W.n_rpc_workers)throw new U("Failed to load model","load_error")}catch(v){throw yield G(),v}if(!W.success){this.logger().debug(`The model does not fit in one wasm instance, using ${W.n_rpc_workers} rpc workers`);let v=this.exitCount;if(yield G(),this.exitCount!==v+1)throw new U("exit() was called while the model was loading","load_error");return yield this.loadModel(w,ce(K({},n),{rpc_workers:W.n_rpc_workers}))}let q=ce(K({},W),{metadata:{}});for(let v=0;v<W.metadata_key.length;v++)q.metadata[W.metadata_key[v]]=W.metadata_val[v];this.seed=n.seed,this.bosToken=q.token_bos,this.eosToken=q.token_eos,this.eotToken=q.token_eot,this.useEmbeddings=!!n.embeddings,this.useRerank=n.pooling_type=="rank",this.metadata={hparams:{nVocab:q.n_vocab,nCtxTrain:q.n_ctx_train,nEmbd:q.n_embd,nLayer:q.n_layer},meta:q.metadata},this.hasEncoder=!!q.has_encoder,this.decoderStartToken=q.token_decoder_start,this.addBosToken=q.add_bos_token,this.addEosToken=q.add_eos_token,this.chatTemplate=q.metadata["tokenizer.chat_template"],this.loadedContextInfo=q,this.eogTokens=new Set(q.list_tokens_eog),this.mediaMarker=q.media_marker,this.chatTemplateKwargs=(g=n.default_template_kwargs)!=null?g:{},this.logger().debug({loadedCtxInfo:q})})}getLoadedContextInfo(){if(this.checkModelLoaded(),!this.loadedContextInfo)throw new U("Loaded context info is not available");return K({},this.loadedContextInfo)}createEmbedding(e){return x(this,null,function*(){if(this.checkModelLoaded(),!this.useEmbeddings)throw new U("Embeddings is not enabled. Please set it via LoadModelParams.embeddings");if(e.embd_normalize!==void 0&&(!Number.isInteger(e.embd_normalize)||e.embd_normalize<-1))throw new U("embd_normalize must be an integer >= -1","inference_error");let{input:t,files:n}=this.prepareEmbeddingInput(e.input),a=yield this.proxy.wllamaAction("embedding",{_name:"embd_req",data_json:JSON.stringify(ce(K({},e),{input:t})),files:n.map(r=>new Uint8Array(r))});if(!a.success)throw new U(a.message||"Model failed to start inference","inference_error");return yield this.getResponse(e,!1,a.req_id)})}createRerank(e){return x(this,null,function*(){var t,n;if(this.checkModelLoaded(),!this.useEmbeddings||!this.useRerank)throw new U("Rerank is not enabled. Please set it via LoadModelParams: embeddings = true and pooling_type = rank");let a=(t=e.top_n)!=null?t:e.documents.length,r=0,o=[];for(let i=0;i<e.documents.length;i++){let l=yield this.proxy.wllamaAction("rerank",{_name:"rrnk_req",data_json:JSON.stringify({query:e.query,document:e.documents[i]})});if(!l.success)throw new U("Model failed to start reranking","inference_error");let{score:c,tokens_evaluated:u}=yield this.getSingleResult(l.req_id,"reranking");r+=u,o.push({index:i,score:c})}return o.sort((i,l)=>l.score-i.score),{model:(n=this.getModelMetadata().meta["general.name"])!=null?n:"",object:"list",usage:{prompt_tokens:r,total_tokens:r},results:o.slice(0,a).map(({index:i,score:l})=>({index:i,relevance_score:l}))}})}createSystemOne(e){return x(this,null,function*(){this.checkModelLoaded();let t=yield this.proxy.wllamaAction("systemone",{_name:"sys1_req",data_json:JSON.stringify(e)});if(!t.success)throw new U("Model failed to start systemone","inference_error");return yield this.getSingleResult(t.req_id,"systemone")})}createSpeech(e){return x(this,null,function*(){this.checkModelLoaded();let t=this.getSpeechChunks(e,this.proxy);if(e.stream)return t;try{for(var n=ds(t),a,r,o;a=!(r=yield n.next()).done;a=!1){let i=r.value;if(i.final)return{audio:i.audio,sample_rate:i.sample_rate}}}catch(i){o=[i]}finally{try{a&&(r=n.return)&&(yield r.call(n))}finally{if(o)throw o[0]}}throw new U("No speech result received","inference_error")})}createTranscription(e){return x(this,null,function*(){if(this.checkModelLoaded(),!this.supportInputModality("audio"))throw new U("Audio input is not supported by the loaded model","inference_error");if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(ce(K({},e),{stream:!1}))})}createRealtimeSession(){return x(this,arguments,function*(e={}){this.checkModelLoaded();let t=this.seed!==void 0?{seed:this.seed}:{},n=yield this.proxy.wllamaAction("realtime_start",{_name:"rtst_req",data_json:JSON.stringify(K(K({},t),e))});if(!n.success)throw new U(n.message||"Model failed to start realtime session","inference_error");return new br(this.proxy,n.req_id)})}createChatCompletion(e){return x(this,null,function*(){var t;if(Object.keys(this.chatTemplateKwargs).length>0&&(e=ce(K({},e),{chat_template_kwargs:K(K({},this.chatTemplateKwargs),(t=e.chat_template_kwargs)!=null?t:{})})),e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(ce(K({},e),{stream:!1}))})}createCompletion(e){return x(this,null,function*(){if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(ce(K({},e),{stream:!1}))})}createCompletionImpl(e){return x(this,null,function*(){this.checkModelLoaded();let t=!!e.stream,n=!!e.messages,a=!!e.file,r={};this.seed!==void 0&&(r.seed=this.seed);let o=[];if(a){let l=e,{file:c}=l,u=Wn(l,["file"]);o=[c];let p={};for(let d of["stream","max_tokens","temperature"])u[d]!==void 0&&(p[d]=String(u[d]));e=K(K({},u),p)}if(n){let l=this.prepareMultimodalInput(e);e=l.params,o=l.files}let i=yield this.proxy.wllamaAction("completion",{_name:"cmpl_req",is_chat:n,is_asr:a,data_json:JSON.stringify(K(K({},e),r)),files:o.map(l=>new Uint8Array(l))});if(!i.success)throw new U("Model failed to start inference","inference_error");return yield this.getResponse(e,t,i.req_id)})}createCompletionGenerator(e){return new Promise(t=>{let n=Va(a=>{this.createCompletionImpl(ce(K({},e),{onData:r=>a(r)})).then(()=>a(void 0,!0)).catch(r=>a(void 0,!1,r))});t(n())})}supportInputModality(e){if(this.checkModelLoaded(),e==="image")return!!this.loadedContextInfo.has_image_input;if(e==="audio")return!!this.loadedContextInfo.has_audio_input;if(e==="video")return!!this.loadedContextInfo.has_video_input;throw new U("Unsupported modality: "+e,"unknown_error")}saveSlotState(e=0){return x(this,null,function*(){this.checkModelLoaded();let t=yield this.proxy.wllamaAction("slot_save",{_name:"slsv_req",id_slot:e});if(!t.success)throw new U(t.message||"Failed to save slot state","inference_error");return t.data})}restoreSlotState(e,t=0){return x(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("slot_restore",{_name:"slrs_req",id_slot:t,data:e});if(!n.success)throw new U(n.message||"Failed to restore slot state","inference_error");return n.n_tokens})}tokenize(e){return x(this,arguments,function*(t,n={}){var a,r,o;this.checkModelLoaded();let i=yield this.proxy.wllamaAction("tokenize",{_name:"tokn_req",data_json:JSON.stringify({content:t,add_special:(a=n.addSpecial)!=null?a:!1,parse_special:(r=n.parseSpecial)!=null?r:!0,with_pieces:(o=n.withPieces)!=null?o:!1})});return JSON.parse(i.data_json).tokens})}detokenize(e){return x(this,null,function*(){this.checkModelLoaded();let t=yield this.proxy.wllamaAction("detokenize",{_name:"dtkn_req",data_json:JSON.stringify({tokens:e})});return JSON.parse(t.data_json).content})}exit(){return x(this,null,function*(){this.exitCount++;let e=this.proxy,t=this.rpcWorkers;this.proxy=null,this.rpcWorkers=[],yield e?.wllamaExit();for(let n of t)yield n.wllamaExit()})}pickRpcWorkers(e,t){if(e.rpc_workers!==void 0){let n=e.rpc_workers;if(!Number.isInteger(n)||n<0||n>Qn)throw new U(`rpc_workers must be an integer from 0 to ${Qn}`,"load_error");if(e.rpc_workers>0&&!this.useMultiThread)throw new U("rpc_workers needs multi-thread, see the Cross-Origin headers in README","load_error");if(e.rpc_workers>0&&!yt(t.compat))throw new U(Jt.RPC_NEEDS_ASYNC_READ,"load_error");return e.rpc_workers}return 0}autoRpcMemMax(e,t){let n=e.reduce((a,r)=>a+r.blob.size,0);if(!(n<Vn.autoMinSize)){if(!yt(t.compat)){if(n>=hs.maxFileSize)throw new U(Jt.RPC_NEEDS_ASYNC_READ,"load_error");return}return this.useMultiThread?Vn.mainMemMax:void 0}}startRpcWorkers(e,t,n){return x(this,null,function*(){var a;if(e<=0)return;let r=16*1024*1024,o=64,i=this.useMultiThread?this.nbThreads:0,l=[];for(let u=0;u<e;u++){let p=5001+u,d=new SharedArrayBuffer(o+2*r),h=new qt(ce(K({},t),{noWebGPU:!0}),i,(a=this.config.suppressNativeLog)!=null?a:!1,this.logger());this.rpcWorkers.push(h),n.push(h),yield h.moduleInit([],{env:{},channels:[{port:p,sab:d,role:"server"}]}),yield h.rpcServe(p,Math.max(i,1)),l.push({port:p,sab:d,role:"client"})}return{env:{WLLAMA_RPC_SERVERS:l.map(u=>`127.0.0.1:${u.port}`).join(",")},channels:l}})}testBackendOps(){return x(this,arguments,function*(e=[]){var t;if(!this.pathConfig.default)throw new U('"default" is missing from pathConfig',"load_error");if(!(yield Kn()))throw new U("Multi-threading is required to run backend ops tests, but it is not supported in the current environment.");let n=new qt(this.getWorkerResources(),0,(t=this.config.suppressNativeLog)!=null?t:!1,this.logger());try{yield n.moduleInit([]);let a=yield n.wllamaStart();if(!a.success)throw new U(`Error while calling start function, result = ${a}`);let r=yield n.wllamaAction("test_backend_ops",{_name:"tbop_req",args:["test-backend-ops",...e]});return{retcode:r.retcode,success:r.success}}finally{yield n.wllamaExit()}})}_getDebugInfo(){return x(this,null,function*(){return this.checkModelLoaded(),yield this.proxy.wllamaDebug()})}jsonDecode(e){try{return JSON.parse(e)}catch{throw this.logger().error("Failed to parse JSON:",e),new U("Failed to parse model output","inference_error")}}replaceMedia(e,t){return e.map(n=>{if(n.type==="text")return n;if(!this.mediaMarker)throw new U("Media marker is undefined","inference_error");return t.push(n.data),{type:"text",text:this.mediaMarker}})}prepareMultimodalInput(e){let t=e.messages,n=[],a=[];for(let r of t)Array.isArray(r.content)?n.push(ce(K({},r),{content:this.replaceMedia(r.content,a)})):n.push(r);return{params:ce(K({},e),{messages:n}),files:a}}prepareEmbeddingInput(e){let t=[],n=i=>typeof i=="object"&&i!==null&&"type"in i&&(i.type==="text"||i.type==="image"),a=i=>Array.isArray(i)&&i.length>0&&i.every(n),r=i=>{if(i.some(c=>c.type==="text"&&typeof c.text!="string"))throw new U('Text input must contain a string in "text"',"inference_error");let l=this.replaceMedia(i,t).map(c=>c.text).join("");if(l.length===0)throw new U("Input content cannot be empty","inference_error");return l},o=e;if(a(e)?o=r(e):Array.isArray(e)&&e.length>0&&e.every(a)&&(o=e.map(r)),t.length>0&&!this.supportInputModality("image"))throw new U("Image input is not supported by the loaded model","inference_error");return{input:o,files:t}}cancelRequest(e){return x(this,null,function*(){try{yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:e})}catch(t){this.logger().warn("Failed to cancel request",e,t)}})}getSpeechChunks(e,t){return Qt(this,null,function*(){let n=e,{speaker_ref:a,abortSignal:r}=n,o=Wn(n,["speaker_ref","abortSignal"]);if(r?.aborted)throw new gt;if(this.proxy!==t)throw new U("The model of this speech stream is not loaded anymore","inference_error");let i=this.seed!==void 0?{seed:this.seed}:{},l=yield new Ne(t.wllamaAction("tts",{_name:"tts__req",data_json:JSON.stringify(K(K({},i),o)),files:a?[new Uint8Array(a)]:[]}));if(!l.success)throw new U(l.message||"Model failed to start speech generation","inference_error");let c=l.req_id,u=()=>x(this,null,function*(){this.proxy===t&&(yield this.cancelRequest(c))}),p=()=>void u();r?.addEventListener("abort",p,{once:!0});let d=!1;try{for(;;){if(r?.aborted)throw new gt;let h=yield new Ne(t.wllamaAction("get_result",{_name:"gres_req",req_id:c}));if(r?.aborted)throw new gt;if(d=!h.has_more,h.data_json){let m=this.jsonDecode(h.data_json);if(h.is_error)throw new U(m.message||"Unknown speech error","inference_error");yield{audio:h.data_raw.slice().buffer,sample_rate:m.sample_rate,final:m.final}}if(d)return}}finally{r?.removeEventListener("abort",p),d||(yield new Ne(u()))}})}getSingleResult(e,t){return x(this,null,function*(){let n=!1;try{for(;;){let a=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:e}),r=a.data_json;if(r&&r.length>0){if(a.is_error){let o=this.jsonDecode(r);throw new U(o.message||`Unknown ${t} error`,"inference_error")}return n=!0,this.jsonDecode(r)}if(!a.has_more){n=!0;break}}throw new U(`No ${t} result received`,"inference_error")}finally{n||(yield this.cancelRequest(e))}})}getResponse(e,t,n){return x(this,null,function*(){var a,r;let o=null,i=!1;try{for(;;){if((a=e.abortSignal)!=null&&a.aborted)throw new gt;let l=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:n}),c=l.data_json;if(!c||c.length===0){if(l.has_more)continue;i=!0;break}if(c=="null")continue;let u=this.jsonDecode(c);if(o=u,l.is_error)throw this.logger().error("Model returned an error:",u),new U(u.message||"Unknown inference error","inference_error");if(t){Array.isArray(u)||(u=[u]);for(let p of u)(r=e.onData)==null||r.call(e,p),o=p}if(!l.has_more){i=!0;break}}}finally{i||(yield this.cancelRequest(n))}return o})}checkWasmVersion(e){return x(this,null,function*(){let t=a=>a?.split("-").pop();if(t(e)===t(Lt))return;let n=`wasm file version (${e??"unknown"}) does not match the expected version (${Lt})`;if(this.config.skipVersionCheck){this.logger().warn(n);return}throw yield this.exit(),new U(`${n}. Use the wasm file from the same release, or set skipVersionCheck to ignore this error`,"version_mismatch")})}getWorkerResources(){let e={wasmPath:Gn(this.pathConfig.default),compat:!1};return(Ft()?!ks():Xa())&&(this.compat?(this.compat.wasm===os.wasm&&(this.logger().warn("Compatibility mode is activated, using resources from CDN. To use local resources, please refer to @wllama/wllama-compat package."),this.logger().warn("IMPORTANT: Performance will be significantly degraded in compatibility mode.")),e.wasmPath=Gn(this.compat.wasm),e.jsPath=this.compat.worker,e.compat=!0):this.logger().warn("Not using compat mode, the browser does not support JSPI or wasm relaxed SIMD: WebGPU and models over 4GB are disabled")),Ft()&&!bt()&&this.logger().warn('This version of Firefox does not support JSPI, WebGPU and models over 4GB are disabled. Consider updating it, or enabling "javascript.options.wasm_js_promise_integration" in "about:config".'),e}};C(Is,"RPC_NEEDS_ASYNC_READ","The model does not fit in one wasm instance (4GB): rpc workers need a browser with JSPI, or the compat build (see setCompat)");var Ts=Is;var _r={default:"https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm/wllama.wasm"};var Cs=_r;var vr=Tt.split(`
`).filter(s=>!/^Answer with/.test(s)).join(`
`),kr={id:"qwen3.5-0.8b",name:"Qwen3.5 0.8B",repo:"unsloth/Qwen3.5-0.8B-GGUF",file:"Qwen3.5-0.8B-Q4_K_M.gguf",sizeMB:533},xr={id:"qwen3.5-2b",name:"Qwen3.5 2B",repo:"unsloth/Qwen3.5-2B-GGUF",file:"Qwen3.5-2B-Q4_K_M.gguf",sizeMB:1281};var Ie=[{...kr,note:"for most laptops and phones"},{...xr,note:"smarter, needs a fast machine"}];function en(){return typeof navigator<"u"&&!!navigator.gpu}var Le=class{constructor(e,t=b.llmParallel){this.model=e,this.name=e.id,this.label=e.name,this.parallel=t,this.busy=0,this.queue=[],this.active=new Map,this.done=0,this.totalMs=0,this.errors=0,this.lastError=null,this.wllama=null,this.twoStep=!e.systemOne,this.live=new Map,this.feed=[],this.history=new Map,this.liveId=0}get pending(){return this.queue.length+this.busy}textBusy(){return this.pending>this.parallel*2}async load(e){this.wllama=new Ts(Cs,{logger:Ns,parallelDownloads:3});let t=this.model.systemOne?{n_ctx:b.llmContext,n_parallel:this.parallel,n_batch:b.d1Batch,n_ubatch:b.d1Batch}:{n_ctx:b.llmContext,n_parallel:this.parallel,reasoning:!1,cache_idle_slots:!0};await this.wllama.loadModelFromHF({repo:this.model.repo,file:this.model.file},{...t,progressCallback:({loaded:r,total:o})=>e&&e(r,o)});let n=this.wllama.isMultithread(),a=en();this.backend=a?"WebGPU":n?"CPU, multi-thread":"CPU, single thread",this.label=`${this.model.name} \xB7 ${this.backend}`}decide(e,t=!1){return new Promise(n=>{let a={req:e,resolve:n,t0:performance.now()};e.live={id:++this.liveId,simId:e.simId,kind:e.isText?"text":"decide",what:e.what||"",state:"queued",t0:a.t0,read:0,total:0,text:"",probs:null,priority:t},this.live.set(e.live.id,e.live),t?this.queue.unshift(a):this.queue.push(a),this.pump()})}text(e,t=!1){return e.isText=!0,this.decide(e,t)}take(){let e=this.queue.findIndex(n=>n.req.simId==null||!this.active.has(n.req.simId));if(e<0)return null;let t=this.queue.splice(e,1)[0];return t.req.simId!=null&&this.active.set(t.req.simId,(this.active.get(t.req.simId)||0)+1),t}release(e){let t=e.req.simId;if(t==null)return;let n=(this.active.get(t)||1)-1;n>0?this.active.set(t,n):this.active.delete(t)}pump(){for(;this.busy<this.parallel&&this.queue.length;){let e=this.take();if(!e)break;if(this.busy++,e.req.live.state="reading",e.req.live.started=performance.now(),e.req.isText){this.generate(e.req.messages,e.req.maxTokens,e.req.live).catch(n=>(this.errors++,this.lastError=String(n&&n.message?n.message:n),console.warn("text generation failed, using the fallback:",n),e.req.fallback)).then(n=>{this.release(e),this.busy--,this.texts=(this.texts||0)+1,this.finishLive(e,{text:n||e.req.fallback}),e.resolve(n||e.req.fallback),this.pump()});continue}let t=performance.now();this.run(e.req).catch(n=>(this.errors++,this.lastError=String(n&&n.message?n.message:n),console.warn("decision failed, falling back to the end-turn option:",n),{name:e.req.options[e.req.options.length-1].name,probs:{},error:this.lastError})).then(n=>{n.ms=Math.round(performance.now()-e.t0),n.waitMs=Math.round(t-e.t0),this.release(e),this.busy--,this.done++,this.totalMs+=n.ms,this.finishLive(e,n),e.resolve(n),this.pump()})}}finishLive(e,t){let n=e.req.live;this.live.delete(n.id);let a={...n,state:"done",out:t,ms:Math.round(performance.now()-n.t0),endedAt:performance.now()};if(this.feed.unshift(a),this.feed.length>30&&this.feed.pop(),n.simId!=null){let r=this.history.get(n.simId)||[],o=n.kind==="decide"&&t&&t.name?t.name+(t.then?` then ${t.then}`:""):null;r.push({kind:n.kind,what:n.what,raw:n.text||t&&t.raw||"",meant:o,ms:a.ms,error:!!(t&&t.error)}),r.length>8&&r.shift(),this.history.set(n.simId,r)}}async chat(e,t,n){if(!t)return this.wllama.createChatCompletion(e);let a="",r=null,o=null,i=[];return await this.wllama.createChatCompletion({...e,stream:!0,return_progress:!0,onData:l=>{if(l.prompt_progress){let u=l.prompt_progress;t.total=u.total,t.cached=u.cache,t.read=u.processed}l.usage&&(r=l.usage),l.timings&&(o=l.timings);let c=l.choices&&l.choices[0];c&&(c.logprobs&&c.logprobs.content&&i.push(...c.logprobs.content),c.delta&&c.delta.content&&(a+=c.delta.content,t.state="writing",t.text=a,t.firstToken||(t.firstToken=performance.now()),n&&(t.probs=Zt(n,i,null))))}}),{choices:[{message:{content:a},logprobs:{content:i}}],usage:r,timings:o}}async run(e){if(this.model.systemOne)return this.runSystemOne(e);let{prompt:t,options:n}=e,a=n.map(k=>k.name),r=n.some(k=>k.then&&k.then.length),{short:o,maxTokens:i}=r?{short:a,maxTokens:0}:await this.shortNames(a),l,c=i,u=new Map;if(r){await this.shortNames(a);let k=[];for(let $ of n){let M=JSON.stringify($.name),j=this.toks.get($.name).length;if($.then&&$.then.length){let Y=await this.shortNames($.then," ");u.set($.name,Y.short),k.push(`${M} " then" (${Y.short.map(F=>JSON.stringify(F)).join(" | ")})`),j+=1+Y.maxTokens}else k.push(M);c=Math.max(c,j+1)}l=`root ::= ${k.join(" | ")}`}else l=`root ::= ${o.map(k=>JSON.stringify(k)).join(" | ")}`;e.live&&(e.live.options=a,e.live.short=o);let p=await this.chat({messages:[{role:"system",content:Tt},{role:"user",content:t}],max_tokens:c,temperature:b.llmTemperature,grammar:l,logprobs:!0,top_logprobs:20,cache_prompt:!0},e.live,o),d=p.choices[0],h=d.message.content||"",m=d.logprobs&&d.logprobs.content?d.logprobs.content:[],[f,g]=h.trim().split(" then"),w=o.indexOf(f),_=w>=0?a[w]:null,S=Zt(o,m,w>=0?f:null),I={name:_||a[a.length-1],probs:Object.fromEntries(a.map((k,$)=>[k,S[o[$]]])),raw:h,tokens:p.usage?p.usage.prompt_tokens:null,outTokens:p.usage?p.usage.completion_tokens:null,invalidRaw:!_};if(_&&g!=null&&u.has(_)){let k=n.find(y=>y.name===_).then,$=u.get(_).map(y=>y.trimStart()),M=$.indexOf(g.trim()),j="",Y=0;for(;Y<m.length&&!j.trimStart().endsWith(`${_} then`);)j+=m[Y++].token;let F=Zt($,m.slice(Y),M>=0?$[M]:null);M>=0&&(I.then=k[M],I.thenProbs=Object.fromEntries(k.map((y,A)=>[y,F[$[A]]])))}return I}async shortNames(e,t=""){this.toks=this.toks||new Map,this.pieces=this.pieces||new Map;let n=e.map(o=>t+o);for(let o of n){if(this.toks.has(o))continue;let i=await this.wllama.tokenize(o);for(let l of i)this.pieces.has(l)||this.pieces.set(l,await this.wllama.detokenize([l]));this.toks.set(o,i)}let a=1,r=n.map(o=>{let i=this.toks.get(o);for(let l=1;l<=i.length;l++){let c=i.slice(0,l).join(",");if(!n.some(p=>p!==o&&this.toks.get(p).slice(0,l).join(",")===c)||l===i.length)return a=Math.max(a,l),i.slice(0,l).map(p=>this.pieces.get(p)).join("")}return o});return new Set(r).size<r.length||r.some((o,i)=>!n[i].startsWith(o))?{short:n,maxTokens:Math.max(...n.map(o=>this.toks.get(o).length))+1}:{short:r,maxTokens:a}}async runSystemOne({prompt:e,options:t}){let n=e.lastIndexOf(`
Options:
`),a=n>=0?e.slice(0,n):e,r={};for(let g of t)r[g.name]=`${g.label}${g.cost?` (${g.cost} pts)`:""}`;let o=await this.wllama.createSystemOne({state:a,questions:{action:{type:"choice",instructions:`${vr}
Which of these should I do next?`,criteria:r}}}),i=o.answers&&o.answers.action,l=t.map(g=>g.name),c={},u=0;for(let g of l){let w=i&&i.probabilities?Math.max(0,i.probabilities[g]||0):0;c[g]=w,u+=w}if(u<=0){let g=i&&l.includes(i.choice)?i.choice:l[l.length-1];return{name:g,probs:{[g]:1},raw:i?i.choice:null,invalidRaw:!(i&&l.includes(i.choice)),tokens:o.usage?o.usage.input_tokens:null}}for(let g of l)c[g]/=u;let p=b.d1Temperature,d=l.map(g=>Math.pow(c[g],1/p)),h=d.reduce((g,w)=>g+w,0),m=Math.random()*h,f=i&&l.includes(i.choice)?i.choice:l[0];for(let g=0;g<l.length;g++)if(m-=d[g],m<=0){f=l[g];break}return{name:f,probs:c,raw:i?`${i.choice} (confidence ${Math.round((i.confidence||0)*100)}%)`:null,tokens:o.usage?o.usage.input_tokens:null}}async generate(e,t=60,n=null){return((await this.chat({messages:e,max_tokens:t,temperature:.8,cache_prompt:!0},n)).choices[0].message.content||"").trim()}};function Zt(s,e,t){let n=Object.fromEntries(s.map(l=>[l,0])),a=s.slice(),r="",o=1;for(let l of e){if(a.length<=1)break;let c=new Map;for(let d of l.top_logprobs||[]){let h=r?d.token:d.token.replace(/^\s+/,"");if(!h)continue;let m=a.filter(f=>f.startsWith(r+h));!m.length||c.has(h)||c.set(h,{p:Math.exp(d.logprob),members:m})}let u=r?l.token:l.token.replace(/^\s+/,"");if(!c.has(u))break;let p=[...c.values()].reduce((d,h)=>d+h.p,0);for(let[d,h]of c)if(d!==u)for(let m of h.members)n[m]+=o*h.p/p/h.members.length;o*=c.get(u).p/p,r+=u,a=c.get(u).members}let i=t&&a.includes(t)?[t]:a;for(let l of i)n[l]+=o/i.length;return n}var vt=class{constructor(e){this.model=e,this.name=e.id,this.label=e.name,this.dec=new Le(e.parts.decide,b.llmParallel),this.voice=new Le(e.parts.voice,b.voiceParallel)}get parallel(){return this.dec.parallel}get pending(){return this.dec.pending}get queue(){return this.dec.queue}get active(){return this.dec.active}get done(){return this.dec.done}get totalMs(){return this.dec.totalMs}get texts(){return this.voice.texts||0}get errors(){return this.dec.errors+this.voice.errors}get lastError(){return this.dec.lastError||this.voice.lastError}textBusy(){return this.voice.textBusy()}async load(e,t){let n=this.model.parts.decide,a=this.model.parts.voice,r=(n.sizeMB+a.sizeMB)*1e6,o=i=>(l,c)=>e&&e(i+l,Math.max(r,i+c));t&&t(n.name),await this.dec.load(o(0)),t&&t(a.name),await this.voice.load(o(n.sizeMB*1e6)),this.label=`${n.name} decides \xB7 ${a.name} talks \xB7 ${this.dec.backend}`}decide(e,t=!1){return this.dec.decide(e,t)}text(e,t=!1){return this.voice.text(e,t)}};var Ke=class{constructor(){this.name="stub",this.label="Stub (picks by need, no LLM)",this.parallel=b.parallel,this.busy=0,this.queue=[],this.active=new Map,this.done=0,this.totalMs=0}get pending(){return this.queue.length+this.busy}decide(e,t=!1){return new Promise(n=>{let a={req:e,resolve:n,t0:performance.now()};t?this.queue.unshift(a):this.queue.push(a),this.pump()})}text(e,t=!1){return this.decide({...e,isText:!0},t)}take(){let e=this.queue.findIndex(n=>n.req.simId==null||!this.active.has(n.req.simId));if(e<0)return null;let t=this.queue.splice(e,1)[0];return t.req.simId!=null&&this.active.set(t.req.simId,(this.active.get(t.req.simId)||0)+1),t}release(e){let t=e.req.simId;if(t==null)return;let n=(this.active.get(t)||1)-1;n>0?this.active.set(t,n):this.active.delete(t)}pump(){for(;this.busy<this.parallel&&this.queue.length;){let e=this.take();if(!e)break;this.busy++;let[t,n]=b.stubLatencyMs;setTimeout(()=>{if(this.release(e),e.req.isText){this.busy--,e.resolve(e.req.fallback),this.pump();return}let a=this.pick(e.req);a.ms=Math.round(performance.now()-e.t0),this.busy--,this.done++,this.totalMs+=a.ms,e.resolve(a),this.pump()},t+Math.random()*(n-t))}}pick({options:e}){let n=Math.max(...e.map(c=>c.score)),a=e.map(c=>Math.exp((c.score-n)/.45)),r=a.reduce((c,u)=>c+u,0),o={};e.forEach((c,u)=>{o[c.name]=a[u]/r});let i=Math.random(),l=e[e.length-1].name;for(let c of e)if(i-=o[c.name],i<=0){l=c.name;break}return{name:l,probs:o}}};var Fs="island:model",Ps=s=>String(s).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]);async function $r(){try{return(await new Xt().list()).map(e=>e.metadata&&e.metadata.originalURL||e.name||"")}catch{return[]}}function Mr(){try{return localStorage.getItem(Fs)}catch{return null}}function Os(s){try{localStorage.setItem(Fs,s)}catch{}}function Ls(s,e){return new Promise(async t=>{if(e==="stub"){t(new Ke);return}let n=Ie.find(w=>w.id===e),a=await $r(),r=Mr(),o=en(),i=navigator.hardwareConcurrency||1,l=self.crossOriginIsolated,u=(Ie.some(w=>w.id===r)?r:null)||(o||i>=8?Ie[1].id:Ie[0].id),p=Ie.map(w=>{let S=(w.parts?Object.values(w.parts):[w]).filter($=>!a.some(M=>M.includes($.file))),I=!S.length,k=S.reduce(($,M)=>$+M.sizeMB,0);return`<button class="model ${w.id===u?"suggested":""}" data-id="${w.id}">
        <b>${Ps(w.name)}</b>
        <span>${I?"downloaded, loads in seconds":`${k} MB download, once`}</span>
        <small>${Ps(w.note)}</small>
      </button>`}).join("");s.innerHTML=`
      <div class="picker-box">
        <h2>Who thinks for the castaways?</h2>
        <p>Every move is picked by a small language model running <b>in this browser</b>. Nothing is sent to a server.</p>
        <div class="models">${p}</div>
        <p class="dev">
          ${o?"WebGPU available: the model runs on your graphics chip.":"No WebGPU: the model runs on the CPU (slower)."}
          ${o?"":l?` Using up to ${i} threads.`:" Single thread on this page; open it in full screen for more threads."}
        </p>
        <button class="stub">or run without a model (castaways pick by need)</button>
        <div class="progress" hidden><div class="bar"><i></i></div><span class="msg"></span></div>
        <p class="err" hidden></p>
      </div>`,s.hidden=!1;let d=s.querySelector(".progress"),h=s.querySelector(".bar i"),m=s.querySelector(".msg"),f=s.querySelector(".err"),g=async w=>{if(w==="stub"){Os("stub"),s.hidden=!0,t(new Ke);return}let _=Ie.find(k=>k.id===w);s.querySelectorAll("button").forEach(k=>{k.disabled=!0}),d.hidden=!1,f.hidden=!0,m.textContent=`Loading ${_.name}\u2026`;let S=_.parts?new vt(_):new Le(_),I=_.name;try{await S.load((k,$)=>{let M=$?Math.round(k/$*100):0;h.style.width=`${M}%`,m.textContent=M>=100?`Starting ${I}\u2026`:`Downloading ${I}: ${Math.round(k/1e6)} / ${Math.round($/1e6)} MB`},k=>{I=k,m.textContent=`Loading ${k}\u2026`}),Os(w),s.hidden=!0,t(S)}catch(k){console.error(k),f.hidden=!1,f.textContent=`Could not load ${_.name}: ${k&&k.message?k.message:k}. Try the other model, or run without one.`,d.hidden=!0,s.querySelectorAll("button").forEach($=>{$.disabled=!1})}};s.querySelectorAll(".model").forEach(w=>{w.onclick=()=>g(w.dataset.id)}),s.querySelector(".stub").onclick=()=>g("stub"),n&&g(n.id)})}var be=new URLSearchParams(location.search),qe=qn(),Te=be.get("seed");!Te&&qe&&(Te=qe.seed,be.set("seed",Te),qe.N!==b.size&&be.set("size",qe.N),history.replaceState(null,"",`${location.pathname}?${be}`));Te||(Te=Xe(),be.set("seed",Te),history.replaceState(null,"",`${location.pathname}?${be}`));var tn=parseInt(be.get("size"),10);tn>=32&&tn<=2048&&kt(tn);var nn=parseInt(be.get("sims"),10);nn>=0&&nn<=200&&(b.startSims=nn);var Ds=hn(Te,b.size),re=new ut(Ds,null);re.paused=!0;var Sr=!!(qe&&jn(re,qe)),Je=new ft(document.getElementById("view"),document.getElementById("mini"),re),sn=new pt(re,Je);re.onTick=()=>{Je.overlayDirty=!0};addEventListener("resize",()=>Je.resize());var qs=performance.now();setInterval(()=>{let s=performance.now();re.update(s-qs),qs=s},50);function Us(s){Je.draw(s),sn.update(s),requestAnimationFrame(Us)}requestAnimationFrame(Us);Ls(document.getElementById("picker"),be.get("model")).then(s=>{if(re.decider=s,Sr)re.emit("castaway",`You came back: day ${re.dayAt(re.tick)}, ${re.alive} castaways alive`,null),re.resumeStory();else{for(let t=0;t<b.startSims;t++)re.addCastaway(null,null,!0);b.startSims&&re.emit("castaway",`${b.startSims} castaways washed ashore`,null)}re.paused=!1,sn.syncButtons();let e=()=>{re.decider&&!re.noSave&&Un(re)};setInterval(e,b.saveEveryMs),addEventListener("pagehide",e),document.addEventListener("visibilitychange",()=>{document.hidden&&e()})});window.island={world:Ds,engine:re,renderer:Je,ui:sn,CONFIG:b};
