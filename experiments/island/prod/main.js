var _={size:128,cell:2,viewRadius:14,pxPerPoint:2,exploreCell:8,dist:.35,baseBudget:25,minBudget:12,maxBudget:35,menuMax:12,shuffleMenu:!0,maxTripPoints:60,tickMs:500,dayTicks:240,maxWaitTicks:2,startSims:8,memoryPlaces:12,decisionsKept:300,logKept:200,parallel:2,stubLatencyMs:[40,160],llmParallel:2,llmContext:8192,llmTemperature:.8,llmMaxTokens:12,voiceParallel:2,d1Temperature:.5,d1Batch:2048,drinkFrom:15,seawaterFrom:60,eatFrom:15,social:!0,talkRange:4,offerWaitTicks:8,speech:!0,speechTokens:28,notesTokens:120,askTokens:110,diaryKept:5,lessonsKept:3,opinionsKept:5};function ht(s){let e=s/512;_.size=s,_.dist=Math.min(1,Math.max(.35,Math.sqrt(e))),_.viewRadius=Math.round(40*_.dist),_.talkRange=Math.max(4,Math.round(8*_.dist)),_.pxPerPoint=Math.max(2,Math.round(12*e)),_.cell=Math.max(2,Math.round(4*e)),_.exploreCell=Math.max(8,Math.round(16*e))}var Q=(s,e=2)=>Math.max(e,s*_.dist);ht(_.size);function xs(s){let e=1779033703^s.length;for(let t=0;t<s.length;t++)e=Math.imul(e^s.charCodeAt(t),3432918353),e=e<<13|e>>>19;return e=Math.imul(e^e>>>16,2246822507),e=Math.imul(e^e>>>13,3266489909),(e^=e>>>16)>>>0}function Ms(s){return function(){s|=0,s=s+1831565813|0;let e=Math.imul(s^s>>>15,1|s);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function We(s){let e=Ms(xs(String(s)));return{next:e,range:(t,n)=>t+e()*(n-t),int:(t,n)=>Math.floor(t+e()*(n-t+1)),pick:t=>t[Math.floor(e()*t.length)],chance:t=>e()<t}}function Be(s){let e=new Uint8Array(512),t=new Float32Array(256);for(let r=0;r<256;r++)e[r]=r,t[r]=s.next();for(let r=255;r>0;r--){let o=Math.floor(s.next()*(r+1)),i=e[r];e[r]=e[o],e[o]=i}for(let r=0;r<256;r++)e[r+256]=e[r];let n=(r,o)=>t[e[e[r&255]+(o&255)]],a=r=>r*r*(3-2*r);return(r,o)=>{let i=Math.floor(r),l=Math.floor(o),c=a(r-i),u=a(o-l),f=n(i,l),h=n(i+1,l),d=n(i,l+1),p=n(i+1,l+1);return f+(h-f)*c+(d-f)*u+(f-h-d+p)*c*u}}function ze(s,e,t,n=5){let a=0,r=.5,o=1,i=0;for(let l=0;l<n;l++)a+=r*s(e*o,t*o),i+=r,r*=.5,o*=2;return a/i}var Ht=["reef","palm","tide","gull","cove","shell","drift","coral","salt","lagoon","ember","flint","kelp","storm"];function Ge(){return`${Ht[Math.floor(Math.random()*Ht.length)]}-${Math.floor(Math.random()*9e3+1e3)}`}var D={DEEP:0,SHALLOW:1,BEACH:2,GRASS:3,FOREST:4,ROCK:5,SWAMP:6,FRESH:7},Yt=["deep sea","shallows","beach","grassland","forest","rocky hill","swamp","fresh water"],ut=[1/0,1/0,1,1,1.5,2,2,1.5],Kt=[[11,42,74],[29,95,138],[217,194,122],[92,154,60],[47,107,46],[138,131,120],[77,94,58],[78,195,255]],le={berries:{label:"berry thicket",item:"berries",cost:2,yield:3,max:9,regen:40,count:16,biomes:[D.GRASS,D.FOREST],color:"#d0306a"},roots:{label:"root patch",item:"roots",cost:2,yield:3,max:12,regen:30,count:12,biomes:[D.GRASS],color:"#b07a3e"},coconuts:{label:"coconut palms",item:"coconuts",cost:3,yield:2,max:4,regen:160,count:8,biomes:[D.BEACH],color:"#7a4a22"},shellfish:{label:"shellfish bed",item:"shellfish",cost:2,yield:2,max:6,regen:80,count:6,biomes:[D.BEACH],nearSea:!0,color:"#f6d2b0"},mushrooms:{label:"mushrooms",item:"mushrooms",cost:1,yield:2,max:5,regen:60,count:7,biomes:[D.FOREST],color:"#efe6cf"},eggs:{label:"bird nests",item:"eggs",cost:3,yield:2,max:4,regen:200,count:3,biomes:[D.ROCK],nearSea:!0,color:"#ffffff",risk:.15},wood:{label:"deadwood",item:"wood",cost:3,yield:2,max:20,regen:400,count:10,biomes:[D.FOREST],color:"#6b4524"},stone:{label:"loose stones",item:"stone",cost:2,yield:2,max:30,regen:0,count:6,biomes:[D.ROCK],color:"#c9c3b8"},fibre:{label:"vines",item:"fibre",cost:2,yield:3,max:10,regen:60,count:8,biomes:[D.SWAMP,D.FOREST],color:"#9fd45a"},flint:{label:"flint outcrop",item:"flint",cost:4,yield:1,max:5,regen:0,count:2,biomes:[D.ROCK],color:"#2b2f3a",fixedCount:!0},flowers:{label:"flower meadow",item:"flowers",cost:1,yield:2,max:8,regen:50,count:8,biomes:[D.GRASS],color:"#ffd84a"},herbs:{label:"healing herbs",item:"herbs",cost:2,yield:1,max:4,regen:120,count:4,biomes:[D.SWAMP,D.FOREST],color:"#3fe0a0"},fish:{label:"fishing spot",item:"fish",cost:3,yield:2,max:8,regen:60,count:6,biomes:[D.SHALLOW],needs:"spear",color:"#b8e6ff"}},se={berries:{hunger:14},roots:{hunger:8},coconuts:{hunger:18,thirst:12},shellfish:{hunger:16},mushrooms:{hunger:12},toadstools:{hunger:10,health:-25},eggs:{hunger:22},fish:{hunger:25}},we={spear:{label:"spear",needs:{wood:1,flint:1},cost:3,tool:!0},basket:{label:"basket",needs:{fibre:3},cost:3,tool:!0},fire:{label:"campfire",needs:{wood:3},requires:"flint",cost:3,place:!0},shelter:{label:"shelter",needs:{wood:6,fibre:4,stone:2},cost:6,place:!0}},_e=new Set(["spear","basket"]);function Z(s,e){return s==="toadstools"?e&&e.traits.wits>=6?"toadstools (poisonous)":"mushrooms":s}var Jt=[{id:"explorer",text:"see every corner of the island"},{id:"builder",text:"build a shelter of my own"},{id:"hoarder",text:"own more flint than anyone"},{id:"fisher",text:"become the best fisher on the island"},{id:"healer",text:"gather healing herbs and keep people alive"},{id:"toolmaker",text:"make the first tools on the island"},{id:"firekeeper",text:"keep a fire burning every night"},{id:"leader",text:"have others follow me",social:!0},{id:"protector",text:"keep my friends alive",social:!0},{id:"trader",text:"make good trades with everyone",social:!0}],Ce=["strength","agility","wits","temper","generosity","sociability","courage"],ft={strength:["weak","strong"],agility:["slow on my feet","quick on my feet"],wits:["not very sharp","sharp-witted"],temper:["calm","quick-tempered"],generosity:["selfish","generous"],sociability:["a loner","sociable"],courage:["timid","brave"]},pt=["Ari","Bex","Cato","Dara","Eli","Fen","Gus","Hana","Ivo","Juno","Kai","Lio","Mara","Nell","Oto","Pia","Quin","Rhea","Sol","Tor","Uma","Vik","Wren","Xan","Yara","Zed","Ada","Bo","Cleo","Dex","Esme","Finn","Gia","Hugo","Iris","Jem","Kira","Lars","Mina","Nico","Opal","Pax","Rory","Suki","Teo","Una","Vera","Wes","Yuki","Zara","Ansel","Brin","Coral","Dune","Ember","Gale","Hollis","Isla","Jory","Koa","Lumi","Moss","Noor","Orrin","Perrin","Reed","Sage","Tamsin","Ula","Vale","Willa","Arlo","Bree","Corin","Delia","Emrys","Faye","Greer"],Qt=["#f1c27d","#e0ac69","#c68642","#8d5524","#ffdbac","#a0662f"],$s=["sailor","ship's cook","cartographer","fisher","merchant","stowaway","carpenter","soldier","botanist","deckhand","surgeon","musician"],Ss=["lost everything in the storm","was thrown overboard when the mast broke","swam ashore clutching a plank","woke up on the sand with no memory of the wreck","still believes a rescue ship is coming","was the only one awake when the ship hit the reef"];function Vt(s){return`${s.pick(["A former","An old","A young","A seasick"])} ${s.pick($s)} who ${s.pick(Ss)}.`}var As=(s,e,t)=>{let n=Math.max(0,Math.min(1,(t-s)/(e-s)));return n*n*(3-2*n)};function He(s,e){let t=Float32Array.from(s).sort();return t[Math.min(t.length-1,Math.floor(e*t.length))]}function Xt(s,e=_.size){let t=We("island:"+s),n=Be(t),a=Be(t),r=Be(t),o=new Float32Array(e*e),i=new Float32Array(e*e),l=new Uint8Array(e*e),c=6/e,u=Math.max(4,Math.round(e/64));for(let w=0;w<e;w++)for(let R=0;R<e;R++){let A=w*e+R,T=R/e*2-1,z=w/e*2-1,Y=(ze(r,R*c*.8+50,w*c*.8+50,3)-.5)*.7,V=Math.hypot(T,z)+Y,X=1-As(.3,.9,V);o[A]=ze(n,R*c,w*c,5)*.6+X*.8,(R<u||w<u||R>=e-u||w>=e-u)&&(o[A]=0),i[A]=ze(a,R*c*1.4+100,w*c*1.4+100,4)}let f=He(o,.6),h=0;for(let w=1;w<e*e;w++)o[w]>o[h]&&(h=w);let d=new Uint8Array(e*e),p=new Int32Array(e*e);{let w=0,R=0;for(p[R++]=h,d[h]=1;w<R;){let A=p[w++],T=A%e,z=A/e|0;for(let[Y,V]of[[1,0],[-1,0],[0,1],[0,-1]]){let X=T+Y,te=z+V;if(X<0||te<0||X>=e||te>=e)continue;let J=te*e+X;!d[J]&&o[J]>f&&(d[J]=1,p[R++]=J)}}}let y=new Uint8Array(e*e);{let w=0,R=0;for(p[R++]=0,y[0]=1;w<R;){let A=p[w++],T=A%e,z=A/e|0;for(let[Y,V]of[[1,0],[-1,0],[0,1],[0,-1]]){let X=T+Y,te=z+V;if(X<0||te<0||X>=e||te>=e)continue;let J=te*e+X;!y[J]&&!d[J]&&(y[J]=1,p[R++]=J)}}}let m=new Uint8Array(e*e).fill(255);{let w=0,R=0;for(let A=0;A<e*e;A++)y[A]||(m[A]=0,p[R++]=A);for(;w<R;){let A=p[w++],T=A%e,z=A/e|0;if(!(m[A]>=8))for(let[Y,V]of[[1,0],[-1,0],[0,1],[0,-1]]){let X=T+Y,te=z+V;if(X<0||te<0||X>=e||te>=e)continue;let J=te*e+X;m[J]===255&&(m[J]=m[A]+1,p[R++]=J)}}}let b=[],M=[];for(let w=0;w<e*e;w++)y[w]||(b.push(o[w]),M.push(i[w]));let $=w=>He(b,w),L=$(.07),v=$(.9),E=$(.35),S=$(.72),K=He(M,.85),g=He(M,.5);for(let w=0;w<e*e;w++){if(y[w]){l[w]=m[w]<=Math.max(2,Math.round(6*e/512))?D.SHALLOW:D.DEEP;continue}let R=o[w],A=i[w];d[w]?R<L?l[w]=D.BEACH:R>v?l[w]=D.ROCK:A>K&&R<E?l[w]=D.SWAMP:A>g?l[w]=D.FOREST:l[w]=D.GRASS:l[w]=D.SWAMP}let x=(w,R)=>w<0||R<0||w>=e||R>=e?D.DEEP:l[R*e+w],N=w=>w===D.DEEP||w===D.SHALLOW,P=(w,R,A,T)=>{for(let z=-A;z<=A;z++)for(let Y=-A;Y<=A;Y++)Y*Y+z*z<=A*A&&!N(x(w+Y,R+z))&&(l[(R+z)*e+w+Y]=T)},C=[];for(let w=0;w<e*e;w++)!y[w]&&d[w]&&o[w]>S&&l[w]!==D.ROCK&&C.push(w);let O=C.length?t.pick(C):h,U={x:O%e,y:O/e|0},G=[];{let w=new Set,R=U.x,A=U.y;for(let T=0;T<e*4;T++){G.push([R,A]),w.add(A*e+R);let z=null,Y=1/0;for(let[V,X]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let te=R+V,J=A+X;if(te<1||J<1||te>=e-1||J>=e-1)continue;let ge=J*e+te;if(w.has(ge))continue;let ye=o[ge]+t.next()*.002;ye<Y&&(Y=ye,z=[te,J])}if(!z||([R,A]=z,N(x(R,A))))break}for(let[T,z]of G)N(x(T,z))||(l[z*e+T]=D.FRESH),e>=128&&!N(x(T+1,z))&&(l[z*e+T+1]=D.FRESH);P(U.x,U.y,Math.max(1,Math.round(3*Math.sqrt(e/512))),D.FRESH)}let B=null;if(t.chance(.75)){let w=C.filter(A=>Math.hypot(A%e-U.x,(A/e|0)-U.y)>e*.3),R=w.length?w:[];if(R.length){let A=t.pick(R);B={x:A%e,y:A/e|0},P(B.x,B.y,Math.max(1,Math.round(4*Math.sqrt(e/512))),D.FRESH)}}let j={seed:s,N:e,height:o,terrain:l,at:x,isSea:N,patches:[],fires:[],shelters:[],bodies:[],spring:U,pond:B,river:G,beaches:[]};for(let w=0;w<e*e;w++)if(l[w]===D.BEACH&&m[w]===0){let R=w%e,A=w/e|0;(N(x(R+1,A))||N(x(R-1,A))||N(x(R,A+1))||N(x(R,A-1)))&&j.beaches.push(w)}return Es(j),Rs(j,t),j}function Es(s){let{N:e,terrain:t}=s,n=_.cell,a=Math.ceil(e/n),r=new Float32Array(a*a);for(let o=0;o<a;o++)for(let i=0;i<a;i++){let l=0,c=0;for(let u=o*n;u<Math.min(e,o*n+n);u++)for(let f=i*n;f<Math.min(e,i*n+n);f++){let h=ut[t[u*e+f]];h!==1/0&&(l++,c+=h)}r[o*a+i]=l>=n*n/4?c/l:1/0}s.cells=a,s.cellCost=r}function Rs(s,e){let{N:t,at:n,isSea:a}=s,r=Math.min(1,Math.sqrt(t*t/(512*512))*1.2),o=t/512,i=(h,d)=>Math.max(d,Math.round(h*Math.sqrt(o))),l=h=>(h.id=s.patches.length,s.patches.push(h),h);l({kind:"water",label:"spring",x:s.spring.x,y:s.spring.y,ax:s.spring.x,ay:s.spring.y,r:i(4,2),amount:1/0,max:1/0,regen:0,dots:[]}),s.pond&&l({kind:"water",label:"pond",x:s.pond.x,y:s.pond.y,ax:s.pond.x,ay:s.pond.y,r:i(5,2),amount:1/0,max:1/0,regen:0,dots:[]});let c=Math.max(Math.round(30*Math.sqrt(o)),Math.round(t/12));for(let h=c;h<s.river.length-4;h+=c){let[d,p]=s.river[h];l({kind:"water",label:"stream",x:d,y:p,ax:d,ay:p,r:i(3,1),amount:1/0,max:1/0,regen:0,dots:[]})}let u=(h,d,p)=>{for(let y=-p;y<=p;y++)for(let m=-p;m<=p;m++)if(a(n(h+m,d+y)))return!0;return!1},f=(h,d,p)=>{let y=null,m=1/0;for(let b=-p;b<=p;b++)for(let M=-p;M<=p;M++){let $=n(h+M,d+b);!a($)&&M*M+b*b<m&&(m=M*M+b*b,y=[h+M,d+b])}return y};for(let[h,d]of Object.entries(le)){let p=d.fixedCount?d.count:Math.max(1,Math.round(d.count*r)),y=0;for(let m=0;m<6e3&&y<p;m++){let b=e.int(3,t-4),M=e.int(3,t-4);if(!d.biomes.includes(n(b,M))||d.nearSea&&!u(b,M,i(4,2)))continue;let $=b,L=M;if(a(n(b,M))){let g=f(b,M,i(6,3));if(!g)continue;[$,L]=g}if(s.patches.some(g=>{let x=Math.hypot(g.x-b,g.y-M);return x<i(8,3)||g.kind===h&&x<(d.fixedCount?t*.25:i(28,8))}))continue;let E=Math.max(1,Math.round(e.int(3,5)*Math.sqrt(o))),S=[];for(let g=0;g<40&&S.length<Math.min(d.max,12);g++){let x=e.int(-E,E),N=e.int(-E,E);if(x*x+N*N>E*E)continue;let P=n(b+x,M+N);(d.biomes.includes(P)||!a(P)&&P!==D.FRESH&&!d.biomes.includes(D.SHALLOW))&&S.push([b+x,M+N])}S.length||S.push([b,M]);let K=l({kind:h,label:d.label,item:d.item,x:b,y:M,ax:$,ay:L,r:E,amount:d.max,max:d.max,regen:d.regen?d.max/d.regen:0,dots:S});h==="mushrooms"&&e.chance(.4)&&(K.poisonous=!0,K.item="toadstools"),y++}}}function Zt(s,e,t,n,a){e=Math.round(e),t=Math.round(t);for(let r=-n;r<=n;r++)for(let o=-n;o<=n;o++)if(a(s.at(e+o,t+r)))return!0;return!1}var Ye=(s,e,t,n=3)=>Zt(s,e,t,n,a=>a===D.FRESH),Ke=(s,e,t,n=3)=>Zt(s,e,t,n,a=>a===D.DEEP||a===D.SHALLOW),Ns=["east","south-east","south","south-west","west","north-west","north","north-east"];function de(s,e){let t=Math.atan2(e,s);return Ns[(Math.round(t/(Math.PI/4))+8)%8]}function Je(s,e,t){return ut[s.at(Math.round(e),Math.round(t))]!==1/0}var en=1;function nn(s,e,t,n,a){let r={};for(let c of Ce)r[c]=Math.round((s.range(1,10)+s.range(1,10))/2);let o=pt.filter(c=>!a.has(c)),i=o.length?s.pick(o):`${s.pick(pt)} ${en}`,l=s.int(0,359);return{id:en++,name:i,alive:!0,x:e,y:t,px:e,py:t,colors:{head:s.pick(Qt),body:`hsl(${l} 70% 55%)`,legs:`hsl(${(l+s.int(120,240))%360} 35% 32%)`},traits:r,goal:s.pick(Jt),backstory:Vt(s),arrived:n,needs:{hunger:s.range(20,40),thirst:s.range(15,35),energy:s.range(55,80),health:s.range(80,100),warmth:80,social:50,purpose:50},inv:{},places:new Map,everSeen:new Set,explored:null,biomesSeen:new Set,log:[],decisions:[],turn:null,turnNo:0,waitingSince:null,status:"arriving",home:null,flags:{},rel:new Map,band:null,mem:{diary:[],lessons:[],opinions:new Map},lastConsolidated:n,said:[],speech:null,whisper:null,chat:[],nextTurnAt:n+s.int(0,4)}}function mt(s){let{energy:e,health:t}=s.needs,n=0;e<20?n-=3:e<40?n-=2:e<60?n-=1:e>85?n+=2:e>70&&(n+=1),t<30?n-=3:t<60&&(n-=1),n+=(s.traits.agility-5)/2.5;let a=_.baseBudget+Math.round(n*_.baseBudget/10);return Math.max(_.minBudget,Math.min(_.maxBudget,a))}function Pe(s){return 6+Math.floor(s.traits.strength/2)+(s.inv.basket?6:0)}function Fe(s){let e=0;for(let[t,n]of Object.entries(s))_e.has(t)||(e+=n);return e}function Ae(s){let e=[];for(let t of Ce){let n=s.traits[t];n<=3?e.push(ft[t][0]):n>=7&&e.push(ft[t][1])}return e.length?e.join(", "):"ordinary in every way"}var ve=(s,e)=>e[Math.min(e.length-1,Math.floor(s/(100/e.length)))];function ke(s){return{hunger:ve(s.hunger,["full","peckish","hungry","very hungry","starving (critical)"]),thirst:ve(s.thirst,["not thirsty","a bit thirsty","thirsty","very thirsty","desperately thirsty (critical)"]),energy:ve(s.energy,["exhausted","tired","a bit tired","rested","full of energy"]),health:ve(s.health,["near death","badly hurt","hurt","bruised","healthy"]),warmth:ve(s.warmth,["freezing","cold","chilly","comfortable","warm"]),social:ve(s.social,["very lonely","lonely","fine alone","content","socially fulfilled"]),purpose:ve(s.purpose,["lost and aimless","restless","so-so about my goal","making progress","fulfilled"])}}var tn={water:1.2,flint:1,berries:.7,coconuts:.6,shellfish:.6,fish:.6,roots:.5,eggs:.5,herbs:.6,wood:.5,fibre:.5,stone:.4,mushrooms:.4,flowers:.3};function Qe(s,e,t,n){let a=s.places.get(e.id);if(a&&a.lie&&Math.floor(e.amount)<=1&&n.lieDiscovered&&n.lieDiscovered(s,a.toldBy,e),s.places.set(e.id,{id:e.id,seen:t,amount:Math.floor(e.amount)}),!a&&!s.everSeen.has(e.id)){s.everSeen.add(e.id);let r=(tn[e.kind]||.3)*(e.kind==="flint"?.9:.5);e.kind==="water"&&[...s.everSeen].some(i=>i!==e.id&&n.world.patches[i].label===e.label)||F(s,t,`found ${/s$/.test(e.label)?"":"a "}${e.label}`,r),e.kind==="flint"&&!n.flintFound&&(n.flintFound=!0,n.emit("discovery",`${s.name} found the island's flint`,s))}if(s.places.size>_.memoryPlaces){let r=null,o=1/0;for(let i of s.places.values()){let l=n.world.patches[i.id],c=(tn[l.kind]||.3)-(t-i.seen)/400+(i.seen===t?10:0);c<o&&(o=c,r=i.id)}s.places.delete(r)}}function F(s,e,t,n=.3,a=null){s.log.push(a?{tick:e,text:t,imp:n,...a}:{tick:e,text:t,imp:n}),s.log.length>_.logKept&&s.log.shift()}function Ee(s){let e=_.dayTicks;return s<6?"just now":s<e/6?"recently":s<e?"earlier today":s<2*e?"yesterday":`${Math.floor(s/e)} days ago`}var gt=class{constructor(){this.k=[],this.v=[]}get size(){return this.k.length}push(e,t){let n=this.k,a=this.v,r=n.length;for(n.push(e),a.push(t);r>0;){let o=r-1>>1;if(n[o]<=e)break;n[r]=n[o],a[r]=a[o],r=o}n[r]=e,a[r]=t}pop(){let e=this.k,t=this.v,n=e[0],a=t[0],r=e.pop(),o=t.pop();if(e.length){let i=0,l=e.length;for(;;){let c=2*i+1;if(c>=l||(c+1<l&&e[c+1]<e[c]&&c++,e[c]>=r))break;e[i]=e[c],t[i]=t[c],i=c}e[i]=r,t[i]=o}return[n,a]}};function sn(s,e,t){let n=s.cells,a=s.cellCost;for(let r=0;r<=3;r++)for(let o=-r;o<=r;o++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(o))!==r)continue;let l=e+i,c=t+o;if(!(l<0||c<0||l>=n||c>=n)&&a[c*n+l]!==1/0)return c*n+l}return-1}var Is=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[-1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,-1,Math.SQRT2]];function Ve(s,e,t,n){let a=s.cells,r=_.cell,o=s.cellCost,i=new Float64Array(a*a).fill(1/0),l=new Int32Array(a*a).fill(-1),c=sn(s,Math.floor(e/r),Math.floor(t/r)),u={dist:i,prev:l,start:c,sx:e,sy:t,world:s};if(c<0)return u;i[c]=0;let f=new gt;for(f.push(0,c);f.size;){let[h,d]=f.pop();if(h>i[d])continue;if(h>n)break;let p=d%a,y=d/a|0;for(let[m,b,M]of Is){let $=p+m,L=y+b;if($<0||L<0||$>=a||L>=a)continue;let v=L*a+$,E=o[v];if(E===1/0||m&&b&&(o[y*a+$]===1/0||o[L*a+p]===1/0))continue;let S=h+M*r*(E+o[d])*.5;S<i[v]&&(i[v]=S,l[v]=d,f.push(S,v))}}return u}function xe(s,e,t){let{world:n}=s,a=n.cells,r=_.cell,o=sn(n,Math.floor(e/r),Math.floor(t/r));if(o<0||s.dist[o]===1/0)return null;let i=[];for(let f=o;f>=0&&(i.push(f),f!==s.start);f=s.prev[f]);i.reverse();let l=[[s.sx,s.sy]],c=[0];for(let f=1;f<i.length;f++){let h=i[f];l.push([h%a*r+r/2,(h/a|0)*r+r/2]),c.push(s.dist[h])}let u=s.dist[o];return l.push([e,t]),c.push(u),{points:l,dists:c,dist:u,cost:Math.max(1,Math.ceil(u/_.pxPerPoint))}}function an(s,e){let t=e*_.pxPerPoint,n=0;for(;n+1<s.points.length&&s.dists[n+1]<=t;)n++;if(n===0)return null;let a=s.points.slice(0,n+1);return{points:a,end:a[a.length-1],cost:Math.max(1,Math.ceil(s.dists[n]/_.pxPerPoint))}}function rn(s,e){if(s.length===1)return s[0];let t=0,n=[];for(let r=1;r<s.length;r++){let o=Math.hypot(s[r][0]-s[r-1][0],s[r][1]-s[r-1][1]);n.push(o),t+=o}let a=t*Math.max(0,Math.min(1,e));for(let r=0;r<n.length;r++){if(a<=n[r]||r===n.length-1){let o=n[r]?Math.min(1,a/n[r]):1,i=s[r],l=s[r+1];return[i[0]+(l[0]-i[0])*o,i[1]+(l[1]-i[1])*o]}a-=n[r]}return s[s.length-1]}var yt=(s,e,t)=>Math.max(e,Math.min(t,s));function ne(s,e){let t=typeof e=="number"?e:e.id,n=s.rel.get(t);return n||(n={aff:0,trust:50,met:null},s.rel.set(t,n)),n}function ee(s,e,t,n=0){let a=ne(s,e);return a.aff=yt(a.aff+t,-100,100),a.trust=yt(a.trust+n,0,100),a}function pe(s,e){let t=s.rel.get(e.id);if(!t)return"a stranger";let n=t.aff,a=n>=60?"a close friend":n>=25?"a friend":n>=5?"someone I like":n>-10?"someone I barely know":n>-40?"someone I dislike":"my enemy";return t.trust<25?a+=" I don't trust":t.trust>75&&n>0&&(a+=" I trust"),a}var Ts=["Driftwood","Salt","Coral","Lantern","Gull","Tide","Ember","Reef","Palm","Shell","Storm","Flint"],Cs=["Crew","Band","Circle","Kin","Camp","Company","Watch","Clan"];function re(s,e){return e.band!=null&&s.bands.find(t=>t.id===e.band)||null}function Re(s,e){return s.band!=null&&s.band===e.band}function Me(s,e){return s.sims.filter(t=>t.alive&&t.band===e.id)}function Ps(s){let e=new Set(s.bands.map(a=>a.name)),t;for(let a=0;a<40&&(t=`the ${s.rng.pick(Ts)} ${s.rng.pick(Cs)}`,!!e.has(t));a++);let n={id:s.nextBandId++,name:t,leader:null,founded:s.tick};return s.bands.push(n),n}function on(s,e){let t=Me(s,e);if(!t.length){e.leader=null;return}let n=t[0],a=-1/0;for(let r of t){let o=0;for(let i of t)i!==r&&(o+=ne(i,r).aff);o>a&&(a=o,n=r)}if(e.leader!==n.id){let r=e.leader;e.leader=n.id,r!=null&&t.length>1&&s.emit("band",`${n.name} now leads ${e.name}`,n)}}function ln(s,e,t){let n=re(s,e)||re(s,t),a=!n;n||(n=Ps(s),n.leader=e.id);for(let r of[e,t])r.band!==n.id&&(re(s,r)&&Ne(s,r,"joined another band"),r.band=n.id);for(let r of Me(s,n))r.goal.id==="leader"&&r.id===n.leader&&(r.needs.purpose=Math.min(100,r.needs.purpose+30));return on(s,n),{band:n,fresh:a}}function Ne(s,e,t){let n=re(s,e);if(!n)return;e.band=null,F(e,s.tick,`left ${n.name} (${t})`,.8),s.emit("band",`${e.name} left ${n.name}`,e);let a=Me(s,n);if(a.length<=1){for(let r of a)r.band=null,F(r,s.tick,`${n.name} broke up`,.7);s.bands=s.bands.filter(r=>r!==n),s.emit("band",`${n.name} broke up`,e)}else on(s,n)}function Xe(s,e){return e.home?e.home:e.band==null?null:s.world.shelters.find(t=>{let n=s.sims.find(a=>a.id===t.owner);return n&&n.band===e.band})||null}var Fs={flint:6,spear:8,basket:6,fish:3,eggs:3,coconuts:3,shellfish:2,berries:2,mushrooms:2,roots:1,herbs:3,flowers:1,wood:1,fibre:1,stone:1,toadstools:0},ce=s=>Fs[s]??1;function Ls(s){if(s.flowers)return"flowers";let e=Object.keys(s).filter(n=>s[n]>0&&se[n]&&n!=="toadstools");return e.length?e.sort((n,a)=>ce(a)-ce(n))[0]:Object.keys(s).filter(n=>s[n]>0&&!_e.has(n))[0]||null}function Os(s,e,t){let n=Object.entries(s.inv).filter(([u,f])=>f>0&&!_e.has(u)).sort((u,f)=>f[1]-u[1]);if(!n.length)return null;let a=Object.entries(e.inv).filter(([u,f])=>f>0&&!_e.has(u)&&!s.inv[u]);if(!a.length)return null;let r=u=>ce(u)+(se[u]&&u!=="toadstools"?t.hunger/25:0)+(u==="flint"&&s.goal.id==="hoarder"?5:0);a.sort((u,f)=>r(f[0])-r(u[0]));let[o]=a[0],[i,l]=n[0];if(i===o||l<2)return null;let c=Math.min(l-1,Math.max(1,Math.round(ce(o)/Math.max(1,ce(i)))));return r(o)<ce(i)*c+1?null:{give:i,giveN:c,get:o,getN:1}}function qs(s,e,t){let n=s.world,a=null,r=-1/0;for(let o of e.places.values()){if(t.places.has(o.id))continue;let i=n.patches[o.id];if(i.kind!=="water"&&o.amount<=0)continue;let l=i.kind==="water"?2+t.needs.thirst/30:le[i.kind]&&se[i.item]?1+t.needs.hunger/40:i.kind==="flint"?1.5:.5;l-=(s.tick-o.seen)/400,l>r&&(r=l,a=o)}return a}function Ds(s,e,t){for(let n of e.places.values()){let a=s.world.patches[n.id];if(!(a.kind==="water"||t.places.has(n.id))&&n.amount<=1&&se[a.item])return n}return null}function cn(s,e,t,n){let a=[],r=t.needs,o=s.traits,i=s.goal.id,l=(100-r.social)/60,c=e.sims.filter(h=>h!==s&&h.alive).map(h=>({o:h,d:Math.hypot(h.x-t.x,h.y-t.y)})).filter(h=>h.d<=_.viewRadius).sort((h,d)=>h.d-d.d),u=c.filter(h=>h.d<=_.talkRange).slice(0,2);for(let{o:h}of u){let d=ne(s,h),p=h.turn&&h.turn.cur&&h.turn.cur.st.type==="sleep",y=h.name.toLowerCase(),m=Re(s,h),b=d.aff/100,M=e.tick-(d.lastTalk??-1e9);if(!p&&M>12){let $=qs(e,s,h),L=$?` and tell them about the ${he(e.world.patches[$.id],s)}`:"";a.push(n("talk",`talk-${y}`,`talk with ${h.name}${L}`,1,.35+o.sociability*.07+l+(i==="leader"?.3:0)+(d.met==null?.4:0)+($?.3:0)-(M<60?.6:0),{target:h.id,place:$?$.id:null},g=>{g.needs.social=Math.min(100,g.needs.social+15)}));let v=!m&&d.aff<=0&&o.generosity<=5?Ds(e,s,h):null;if(v){let g=e.world.patches[v.id];a.push(n("lie",`lie-${y}`,`lie to ${h.name}: say the ${he(g,s)} (picked clean) is full`,1,.1+(10-o.generosity)*.05-b+(o.temper>=7?.2:0),{target:h.id,place:v.id}))}let E=Ls(t.inv);E&&!(se[E]&&r.hunger>60)&&a.push(n("gift",`give-${y}`,`give ${h.name} 1 ${Z(E,s)}`,1,.15+o.generosity*.06+(E==="flowers"?.3:0)+(i==="protector"&&m?.5:0)+(i==="leader"?.2:0)+(d.aff<-30?-1:0)+(se[E]&&h.needs.hunger>70?.6:0),{target:h.id,item:E},g=>{g.inv[E]--}));let S=e.tick-(d.lastOffer??-1e9)>_.dayTicks/4?Os(s,h,r):null;if(S&&a.push(n("trade",`trade-${y}`,`offer ${h.name} ${S.giveN} ${Z(S.give,s)} for 1 ${Z(S.get,s)}`,1,.3+(i==="trader"?1.2:0)+(se[S.get]?r.hunger/100:0)+(S.get==="flint"&&i==="hoarder"?1:0)+(d.trust-50)/100,{target:h.id,deal:S},g=>{g.inv[S.give]-=S.giveN,g.inv[S.get]=(g.inv[S.get]||0)+1})),!m&&!(s.band!=null&&h.band!=null)&&e.tick-(d.lastOffer??-1e9)>_.dayTicks/4){let g=re(e,s);a.push(n("ally",`ally-${y}`,g?`ask ${h.name} to join ${g.name}`:`propose an alliance with ${h.name}`,2,.2+(i==="leader"?1.2:0)+(i==="protector"?.6:0)+Math.max(0,d.aff)/60+(o.sociability-5)*.06,{target:h.id}))}if(h.turn&&h.turn.cur&&["craft","gather"].includes(h.turn.cur.st.type)){let g=h.turn.cur.st.type==="craft"?"with their building":"gather";a.push(n("help",`help-${y}`,`help ${h.name} ${g}`,2,.3+b+(m?.5:0)+(i==="protector"?.4:0)+o.generosity*.03,{target:h.id},x=>{x.needs.social=Math.min(100,x.needs.social+10)}))}}if(!m){let $=Object.keys(h.inv).filter(L=>h.inv[L]>0).sort((L,v)=>ce(v)-ce(L))[0];$&&d.aff<=10&&a.push(n("steal",`steal-${y}`,`steal ${Z($,s)} from ${h.name}${p?" while they sleep":""}`,2,-.1+(10-o.generosity)*.05+(i==="hoarder"?.4:0)+(p?.5:0)-b-(o.courage<4?.3:0),{target:h.id,item:$})),(d.aff<-15||d.trust<20||o.temper>=8&&d.aff<=5)&&a.push(n("attack",`attack-${y}`,`attack ${h.name}${t.inv.spear?" with my spear":""}`,3,-.6+o.temper*.08+o.courage*.03+(d.aff<-40?.9:0)+(d.trust<20?.3:0)-(p?.2:0)-Math.max(0,b),{target:h.id}))}}let f=c.filter(h=>h.d>_.talkRange).map(h=>({...h,s:l+(i==="leader"||i==="trader"?.3:0)+ne(s,h.o).aff/80-h.d/80})).sort((h,d)=>d.s-h.s).slice(0,2);for(let{o:h,d,s:p}of f){let y=Math.max(1,Math.ceil(d/_.pxPerPoint));y>t.left||a.push(n("approach",`go-to-${h.name.toLowerCase()}`,`walk over to ${h.name}, ${Math.round(d)} px ${de(h.x-t.x,h.y-t.y)} (${pe(s,h)})`,y,.1+p,{target:h.id},m=>{m.x=h.x,m.y=h.y}))}return a}function bt(s,e,t){let n=s.rng,a=s.tick,r=d=>s.sims.filter(p=>p!==d&&p.alive&&Re(p,d)&&Math.hypot(p.x-d.x,p.y-d.y)<Q(15)).length,o=(d,p)=>d.traits.strength+(d.inv.spear?3:0)+r(d)*2+d.needs.health/25+(p&&d.turn&&d.turn.cur&&d.turn.cur.st.type==="sleep"?-4:0)+n.range(0,6),i=o(e,!1),l=o(t,!0),[c,u]=i>=l?[e,t]:[t,e],f=12+n.range(0,14)+(c.inv.spear?10:0);u.needs.health-=f,c.needs.health-=n.range(0,6),u.lastHarm=`a fight with ${c.name}`,ee(t,e,-60,-50),ee(e,t,-15),F(e,a,`attacked ${t.name} and ${c===e?"won":"lost"}`,.95),F(t,a,`${e.name} attacked me; I ${c===t?"fought them off":"was beaten"}`,1),Re(e,t)&&Ne(s,t,`${e.name} attacked me`);let h=null;c===e&&(h=Object.keys(t.inv).filter(d=>t.inv[d]>0).sort((d,p)=>ce(p)-ce(d))[0]||null,h&&(t.inv[h]--,t.inv[h]||delete t.inv[h],e.inv[h]=(e.inv[h]||0)+1));for(let d of s.sims)!d.alive||d===e||d===t||Math.hypot(d.x-e.x,d.y-e.y)>_.viewRadius||d.turn&&d.turn.cur&&d.turn.cur.st.type==="sleep"||(ee(d,e,Re(d,e)?-5:-20,-15),ee(d,t,5),F(d,a,`saw ${e.name} attack ${t.name}`,.8));return s.emit("fight",`${e.name} attacked ${t.name}${c===e?h?` and took ${h}`:" and won":", who fought back and won"}`,e),u.needs.health<=0&&s.kill(u,`wounds from ${c.name}`,c),t.alive&&t.turn&&!(t.turn.cur&&t.turn.cur.st.type==="sleep")&&s.interrupt(t,`${e.name} attacked me`),t.alive&&t.turn&&t.turn.cur&&t.turn.cur.st.type==="sleep"&&s.interrupt(t,`woke up: ${e.name} attacked me`),{win:c,lose:u,loot:h}}function dn(s,e,t,n){let a=s.tick,r=s.rng;if(!t.inv[n])return{ok:!1,why:`${t.name} no longer had any ${n}`};let o=t.turn&&t.turn.cur&&t.turn.cur.st.type==="sleep",i=yt((o?.05:.35)+t.traits.wits*(o?.02:.05)-e.traits.agility*.03,.03,.9),l=Math.min(t.inv[n],n==="flint"||_e.has(n)?1:2);t.inv[n]-=l,t.inv[n]||delete t.inv[n],e.inv[n]=(e.inv[n]||0)+l,F(e,a,`stole ${l} ${n} from ${t.name}`,.8);let c=r.chance(i);return c?(ee(t,e,-45,-50),F(t,a,`caught ${e.name} stealing my ${n}`,.95),s.emit("theft",`${t.name} caught ${e.name} stealing ${n}`,e),o&&s.interrupt(t,`woke up: ${e.name} was stealing from me`)):(t.flags.missing={item:n,tick:a},F(t,a,`some of my ${n} went missing`,.6)),{ok:!0,caught:c,n:l}}var ue=s=>Math.max(0,Math.min(100,s))/100;function wt(s,e){return{home:Xe(e,s),x:s.x,y:s.y,inv:{...s.inv},needs:{...s.needs},budget:s.turn?s.turn.budget:0,left:s.turn?s.turn.budget:0,steps:[],tickAt:e.tick}}function he(s,e){return s.kind==="mushrooms"&&s.poisonous&&e.traits.wits>=6?"toadstools (poisonous)":s.label}function hn(s,e,t){let n=s.goal.id;switch(e){case"wood":return .45+(n==="builder"?1:0)+(n==="firekeeper"?.7:0)+(s.home?-.2:0);case"fibre":return .4+(n==="builder"?.9:0)+(n==="toolmaker"?.5:0);case"stone":return .3+(n==="builder"?.8:0);case"flint":return .6+(n==="hoarder"?1.6:0)+(n==="toolmaker"?.9:0)+(n==="firekeeper"?.6:0);case"herbs":return .3+(n==="healer"?1.3:0)+(t.health<60?.8:0);case"flowers":return .15+s.traits.sociability*.03;case"fish":return .5+ue(t.hunger)+(n==="fisher"?1.3:0);default:return .35+.8*ue(t.hunger)}}var Us=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");function ae(s,e,t,n,a,r,o){return{type:s,name:Us(e),label:t,cost:n,score:a,step:{...r,type:r.type||s,label:t,cost:n},project:o}}function un(s,e,t){let n=e.world,a=t.needs,r=s.traits,o=s.goal.id,i=[],l=e.hourAt(t.tickAt),c=l>=20||l<6,u=l>=18||l<6,f=[],h=[];for(let g of s.places.values()){let x=n.patches[g.id],N=Math.hypot(x.ax-t.x,x.ay-t.y);(N<=x.r+Q(3)?f:h).push({p:x,m:g,d:N})}if(!(a.thirst<_.drinkFrom))if(Ye(n,t.x,t.y,Math.round(Q(3)))){let g=f.find(x=>x.p.kind==="water");i.push(ae("drink","drink",`drink fresh water from the ${g?g.p.label:"stream"} (quenches thirst)`,1,3*ue(a.thirst)+.05,{},x=>{x.needs.thirst=Math.max(0,x.needs.thirst-45)}))}else a.thirst>=_.seawaterFrom&&Ke(n,t.x,t.y,Math.round(Q(3)))&&i.push(ae("drinkSea","drink-seawater","drink salty seawater (quenches a little, hurts health)",1,2*ue(a.thirst)-r.wits*.12-.3,{},g=>{g.needs.thirst=Math.max(0,g.needs.thirst-25),g.needs.health-=8}));let d=Pe(s)-Fe(t.inv);for(let{p:g,m:x}of f){if(g.kind==="water")continue;let N=le[g.kind],P=Math.floor(x.amount);if(P<=0||N.needs&&!t.inv[N.needs])continue;let C=Z(g.item,s),O=he(g,s),U=se[g.item];if(U&&a.hunger>=_.eatFrom){let G=Math.max(1,Math.min(N.yield,P,Math.ceil(a.hunger/U.hunger))),B=g.poisonous&&r.wits>=6?-3:0;i.push(ae("forage",`eat-${C}`,`eat ${C} at the ${O} (fixes hunger)${N.risk?" (risky climb)":""}`,N.cost,2.6*ue(a.hunger)+.05+B-(N.risk?.3:0),{patch:g.id},j=>{j.needs.hunger=Math.max(0,j.needs.hunger-U.hunger*G),j.needs.thirst=Math.max(0,j.needs.thirst-(U.thirst||0)*G)}))}if(d>0){let G=Math.min(N.yield,P,d);i.push(ae("gather",`gather-${C}`,`gather ${C} at the ${O} (+${G})`,N.cost,hn(s,g.kind,a)-(g.poisonous&&r.wits>=6?2:0),{patch:g.id},B=>{B.inv[g.item]=(B.inv[g.item]||0)+G}))}}let p=n.fires.some(g=>g.ticks>0&&Math.hypot(g.x-t.x,g.y-t.y)<Q(12));for(let[g,x]of Object.entries(t.inv)){if(!x)continue;let N=se[g];if(N&&a.hunger>=_.eatFrom){let P=Z(g,s),C=g==="toadstools"&&r.wits>=6?-3:0,O=p?`roast and eat ${P} by the fire (fixes hunger well, carrying ${x})`:`eat ${P} I carry (fixes hunger, ${x} left)`;i.push(ae("eat",p?`roast-${P}`:`eat-my-${P}`,O,1,2.4*ue(a.hunger)+(p?.3:0)+C,{item:g,cooked:p},U=>{U.inv[g]--,U.needs.hunger=Math.max(0,U.needs.hunger-N.hunger*(p?2:1)),U.needs.thirst=Math.max(0,U.needs.thirst-(N.thirst||0))}))}}t.inv.herbs&&a.health<90&&i.push(ae("herbs","chew-herbs","chew healing herbs (heals wounds)",1,(100-a.health)/40,{},g=>{g.inv.herbs--,g.needs.health=Math.min(100,g.needs.health+20)}));for(let[g,x]of Object.entries(we)){if(!Object.entries(x.needs).every(([O,U])=>(t.inv[O]||0)>=U)||x.requires&&!t.inv[x.requires]||x.tool&&t.inv[g]||g==="fire"&&p||g==="shelter"&&(s.home||n.shelters.some(O=>Math.hypot(O.x-t.x,O.y-t.y)<Q(25))))continue;let N=.8;g==="spear"&&(N+=(o==="toolmaker"?1.2:0)+(o==="fisher"?1.3:0)),g==="basket"&&(N+=o==="toolmaker"?.8:-.1),g==="fire"&&(N=(u?1.6:.3)+(o==="firekeeper"?1.3:0)+(a.warmth<50?1:0)),g==="shelter"&&(N=1.4+(o==="builder"?2:0));let P=x.place?`build a ${x.label} here`:`make a ${x.label}`,C=Object.entries(x.needs).map(([O,U])=>`${U} ${O}`).join(", ");i.push(ae("craft",x.place?`build-${g}`:`make-${g}`,`${P} (uses ${C})`,x.cost,N,{recipe:g},O=>{for(let[U,G]of Object.entries(x.needs))O.inv[U]-=G;x.tool&&(O.inv[g]=1)}))}if(i.push(ae("rest","rest","rest a while (restores some energy)",2,(100-a.energy)/70,{},g=>{g.needs.energy=Math.min(100,g.needs.energy+10)})),c||a.energy<30){let g=t.home&&Math.hypot(t.home.x-t.x,t.home.y-t.y)<Q(8),x=(c?g?"sleep in my shelter until morning":"sleep here until morning":"take a long nap")+" (restores energy)",N=(c?2.2:1.4)+(100-a.energy)/100+(g?.6:0)+(p?.3:0);i.push(ae("sleep","sleep",x,t.left,N,{atHome:g},P=>{P.needs.energy=100}))}let y=Ve(n,t.x,t.y,_.maxTripPoints*_.pxPerPoint),m=[];for(let{p:g,m:x,d:N}of h){let P=xe(y,g.ax,g.ay);if(!P)continue;let C=le[g.kind],O=Math.floor(x.amount),U=g.kind!=="water"&&O<=0;if(U&&!C.regen)continue;let G;g.kind==="water"?G=2.6*ue(a.thirst)+.1:se[g.item]?G=(U?.3:1)*(2*ue(a.hunger)+.1):G=hn(s,g.kind,a)*(U?.2:.7),C&&C.needs&&!t.inv[C.needs]&&(G*=.2);let B=G/(1+P.cost/16),j=Ee(e.tick-x.seen),w=g.kind==="water"?"":U?", was empty":`, ${O} left`,R=`${g.kind==="water"?g.label:Z(g.item,s)} ${de(g.ax-t.x,g.ay-t.y)}`,A=g.kind==="water"?" to drink (quenches thirst)":se[g.item]?` to eat ${Z(g.item,s)} (fixes hunger)`:"",T=`${he(g,s)}${A}, ${Math.round(N)} px ${de(g.ax-t.x,g.ay-t.y)} (seen ${j}${w})`;if(P.cost<=t.left)m.push({kind:g.kind,o:ae("move",`go-${R}`,`walk to the ${T}`,P.cost,B,{path:P.points,patch:g.id},z=>{z.x=g.ax,z.y=g.ay})});else{if(t.left<3)continue;let z=an(P,t.left);if(!z||z.cost<3)continue;let[Y,V]=z.end;m.push({kind:g.kind,o:ae("move",`go-${R}`,`head toward the ${T}, ${P.cost} pts away`,z.cost,B*.9,{path:z.points,patch:g.id},X=>{X.x=Y,X.y=V})})}}let b=t.home;if(b&&Math.hypot(b.x-t.x,b.y-t.y)>=Q(8)){let g=xe(y,b.x,b.y);if(g&&g.cost<=t.left){let x=b.owner===s.id?"my shelter":`${b.ownerName}'s shelter (my band's)`;m.push({kind:"home",o:ae("move","go-home",`walk home to ${x}, ${de(b.x-t.x,b.y-t.y)}`,g.cost,(u?1.8:.3)/(1+g.cost/10),{path:g.points},N=>{N.x=b.x,N.y=b.y})})}}for(let g of n.fires){if(g.ticks<=0||Math.hypot(g.x-s.x,g.y-s.y)>_.viewRadius||Math.hypot(g.x-t.x,g.y-t.y)<Q(10))continue;let x=xe(y,g.x,g.y);!x||x.cost>t.left||m.push({kind:"fire",o:ae("move",`go-fire-${g.ownerName}`,`walk to ${g.ownerName}'s campfire, ${de(g.x-t.x,g.y-t.y)}`,x.cost,(u?1+ue(100-a.warmth):.2)/(1+x.cost/10),{path:x.points},N=>{N.x=g.x,N.y=g.y})})}m.sort((g,x)=>x.o.score-g.o.score);let M={};for(let g of m)M[g.kind]=(M[g.kind]||0)+1,M[g.kind]<=2&&i.push(g.o);let $=[...s.places.values()].some(g=>n.patches[g.id].kind==="water"),L=Math.max(Q(24),Math.min(Q(64),t.left*_.pxPerPoint*.7));for(let[g,x]of[[0,-1],[1,0],[0,1],[-1,0]]){let N=t.x+g*L,P=t.y+x*L,C=!1;for(let B=0;B<6&&!C;B++)Je(n,N,P)?C=!0:(N-=g*L*.15,P-=x*L*.15);if(!C||Math.hypot(N-t.x,P-t.y)<Q(12))continue;let O=xe(y,N,P);if(!O||O.cost>t.left)continue;let U=!js(s,n,N,P),G=.3+(o==="explorer"?1.3:0)+(U?.4:-.2)+($?0:1.2*ue(a.thirst))-O.cost/30;i.push(ae("explore",`explore-${de(g,x)}`,`explore ${de(g,x)} (${U?"unexplored":"already seen"})`,O.cost,G,{path:O.points},B=>{B.x=N,B.y=P}))}_.social&&i.push(...cn(s,e,t,ae));for(let g=i.length-1;g>=0;g--)i[g].type!=="sleep"&&i[g].cost>t.left&&i.splice(g,1);i.sort((g,x)=>x.score-g.score);let v=i.slice(0,_.menuMax-1),E=i.slice(_.menuMax-1);if(_.shuffleMenu)for(let g=v.length-1;g>0;g--){let x=Math.floor(Math.random()*(g+1));[v[g],v[x]]=[v[x],v[g]]}let S=ae("end","wait","end turn (wait and rest)",0,.15,{});v.push(S);let K=new Map;for(let g of v){let x=(K.get(g.name)||0)+1;K.set(g.name,x),x>1&&(g.name=`${g.name}-${x}`)}return v.cut=E.map(g=>g.label),v}function _t(s,e){if(s.type==="sleep"||s.type==="end"){e.steps.push(s.label),e.left=0;return}e.left-=s.cost,e.tickAt+=s.cost,s.project&&s.project(e),e.steps.push(s.label)}function vt(s,e,t){let n=_.exploreCell,a=Math.ceil(s.N/n),r=Math.max(0,Math.min(a-1,Math.floor(e/n)));return Math.max(0,Math.min(a-1,Math.floor(t/n)))*a+r}function js(s,e,t,n){return!!(s.explored&&s.explored[vt(e,t,n)])}var kt=`You control one castaway on a small island. Each turn you pick actions one at a time from a menu until your action points run out.
Rules of thumb:
- Urgent needs (critical thirst or hunger) come before the life goal.
- If you are desperately thirsty and fresh water is here, drink first.
- If you are starving and food is here, eat first.
- Seawater quenches thirst but hurts your health.
- At night, sleep, ideally in a shelter or by a fire.
- Places you only remember may have changed since you saw them.
- Other castaways remember how you treat them. Friends share, help and defend each other.
- Act like your character: your traits, your life goal and your feelings about people matter.
Answer with the name of one option only, exactly as written before the colon.`;function be(s,e){let t=s.hourAt(e),n=Math.floor(t),a=Math.floor((t-n)*60);return`${String(n).padStart(2,"0")}:${String(a).padStart(2,"0")}`}function fn(s,e,t){let n=e.world,a=ke(t.needs),r=e.isNightAt(t.tickAt),o=[];o.push(`I am ${s.name}. ${s.backstory} I am ${Ae(s)}. My life goal: ${s.goal.text}.`);let i=re(e,s);if(i){let y=Me(e,i).filter(m=>m!==s).map(m=>m.name);o.push(`I belong to ${i.name}${y.length?` with ${y.join(", ")}`:""}.${i.leader===s.id?" I lead it.":""}`)}o.push(""),o.push(`Now: day ${e.dayAt(t.tickAt)}, ${be(e,t.tickAt)} (${r?"night":"day"}).`),o.push(`I am ${a.thirst}, ${a.hunger}, ${a.energy}, ${a.health}, ${a.warmth}, ${a.social}, ${a.purpose}.`);let l=t.needs,c=[];l.thirst>=80&&c.push("I am dying of thirst and must drink"),l.hunger>=80&&c.push("I am starving and must eat"),l.health<30&&c.push("I am badly hurt"),l.energy<15&&c.push("I am exhausted and must rest"),c.length&&o.push(`Urgent: ${c.join("; ")}.`);let u=Object.entries(t.inv).filter(([,y])=>y>0).map(([y,m])=>`${m} ${Z(y,s)}`);o.push(`Carrying: ${u.length?u.join(", "):"nothing"}.`),t.reply||o.push(`Action points left this turn: ${t.left} of ${t.budget}.`);let f=s.mem;if(f.lessons.length){o.push(""),o.push("What I have learned:");for(let y of f.lessons)o.push(`- ${y.text}`)}f.diary.length&&o.push(`Last night I wrote: "${f.diary[f.diary.length-1].text}"`),s.whisper&&o.push(`A voice in my head told me: "${s.whisper.text}"`);let h=s.log.filter(y=>y.imp>=.7&&e.tick-y.tick<_.dayTicks/4&&!y.whisper).slice(-3);h.length&&o.push(`Just happened: ${h.map(y=>y.text).join("; ")}.`);let d=[...s.places.values()].map(y=>({m:y,p:n.patches[y.id]})).sort((y,m)=>Math.hypot(y.p.ax-t.x,y.p.ay-t.y)-Math.hypot(m.p.ax-t.x,m.p.ay-t.y)).slice(0,8);o.push(""),o.push("I remember:"),d.length||o.push("- nothing yet, this place is new to me");for(let{m:y,p:m}of d){let b=Math.round(Math.hypot(m.ax-t.x,m.ay-t.y)),M=y.toldBy!=null?`, ${e.sims.find($=>$.id===y.toldBy)?.name||"someone"} told me`:"";o.push(`- ${he(m,s)} ${b} px ${de(m.ax-t.x,m.ay-t.y)}, seen ${Ee(e.tick-y.seen)}${M}`)}let p=e.sims.filter(y=>y!==s&&y.alive&&Math.hypot(y.x-s.x,y.y-s.y)<=_.viewRadius);o.push(""),o.push("Nearby:"),p.length||o.push("- no one");for(let y of p){let m=Re(s,y)?", in my band":"",b=f.opinions.get(y.name);o.push(`- ${y.name}, ${Math.round(Math.hypot(y.x-s.x,y.y-s.y))} px ${de(y.x-s.x,y.y-s.y)}, ${y.status}; ${pe(s,y)}${m}${b?`. I think: ${b.text}`:""}`)}return o}function pn(s){return s.map(e=>`- ${e.name}: ${e.label}${e.cost?` (${e.cost} pts)`:""}`)}function mn(s,e,t,n){let a=fn(s,e,t);return a.push(""),a.push(`This turn so far: ${t.steps.length?t.steps.join(" \u2192 "):"nothing yet"}.`),a.push(""),a.push("Options:"),a.push(...pn(n)),a.join(`
`)}function gn(s,e,t,n,a){let r=fn(s,e,{...t,reply:!0});return r.push(""),r.push(n),r.push(""),r.push("Options:"),r.push(...pn(a)),r.join(`
`)}var wn=(s,e,t)=>Math.max(e,Math.min(t,s));function Ze(s,e=20){let t=String(s||"").split(`
`).map(a=>a.trim()).find(a=>a)||"";t=t.replace(/^[A-Z][a-z]+:\s*/,"").replace(/^["'“”‘’\s]+|["'“”‘’\s]+$/g,"").replace(/\*+/g,"");let n=t.split(/\s+/);return n.length>e&&(t=n.slice(0,e).join(" ")+"\u2026"),t}function Ws(s){let e=s.decider;return e?e.textBusy?e.textBusy():e.pending>e.parallel*2:!0}var Bs=`You write the one line a castaway says out loud while doing something. Under 15 words. Speak to the other person directly, about what you are doing. Never describe yourself or list your traits. Use the person's name or "you", never "he" or "she". No quotes, no narration.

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
Line: Still alive, Lucan? This island is trying to kill us.`,yn={talk:["Hey {t}. How are you holding up?","{t}! There's a {place} that way, worth a look.","Hard day, {t}. Have you found water?"],lie:["The {place}? Full of food, {t}. Go see.","Trust me, {t}, the {place} is loaded."],gift:["Here, {t}. Take these {item}.","For you, {t}. No strings."],trade:["{t}, a fair swap: my {item} for yours?","Let's trade, {t}."],ally:["Stick with me, {t}. We'll last longer together.","{t}, join us. Safer in numbers."],attack:["Get away from me, {t}!","You had this coming, {t}!"],accept:["Deal, {t}.","All right, {t}. I'm in."],refuse:["No thanks, {t}.","Not a chance, {t}."],help:["Let me give you a hand, {t}.","Two pairs of hands are better, {t}."]};function Le(s,e,t,n,a,r={}){if(!_.speech||!e.alive)return;let i=(f=>f[Math.floor(Math.random()*f.length)])(yn[n]||yn.talk).replace("{t}",t.name).replace("{place}",r.place||"spot").replace("{item}",r.item||"things"),l=e.needs.thirst>=80?" I am desperately thirsty.":e.needs.hunger>=80?" I am starving.":"",c=[{role:"system",content:Bs},{role:"user",content:`Me: ${e.name}, ${Ae(e)}.${l}
${t.name} is ${pe(e,t)}.
Doing: ${a}
Line:`}],u=f=>{f=(Ze(f)||i).replace(/\b(Ambrose|Thessaly|Quill|Barnaby|Lucan)\b/g,t.name).replace(new RegExp(`^${e.name}[,:!]\\s*`),""),f||(f=i),f=f[0].toUpperCase()+f.slice(1),e.alive&&(e.speech={text:f,tick:s.tick,to:t.id},e.said.push({tick:s.tick,to:t.name,text:f}),e.said.length>30&&e.said.shift(),F(e,s.tick,`said to ${t.name}: "${f}"`,.3),t.alive&&F(t,s.tick,`${e.name} said: "${f}"`,.35))};if(Ws(s)||!s.decider.text){u(i);return}s.decider.text({simId:e.id,messages:c,maxTokens:_.speechTokens,fallback:i}).then(u)}function _n(s,e,t){t=String(t).trim().slice(0,200),!(!t||!e.alive)&&(e.whisper={text:t,tick:s.tick},F(e,s.tick,`a voice told me: "${t}"`,.85,{whisper:!0}),s.emit("whisper",`You whispered to ${e.name}`,e))}function zs(s,e){let t=e.needs,n=Xe(s,e),a=n&&Math.hypot(n.x-e.x,n.y-e.y)<Q(8),r=s.world.fires.some(i=>Math.hypot(i.x-e.x,i.y-e.y)<Q(12)),o=.35*(t.warmth/100)+.3*((100-t.hunger)/100)+.15*((100-t.thirst)/100)+(a?.25:.05)+(r?.1:0);return wn(o,0,1)}var Gs=[[/seawater/,"Seawater makes me sick. Find fresh water."],[/toadstools/,"Some mushrooms are poison. Be careful what I eat."],[/fell while climbing/,"The cliffs are dangerous."],[/picked clean/,"Places change. Food runs out."],[/attacked me/,"Not everyone here is a friend."],[/stealing|went missing/,"Keep an eye on my things."],[/made a spear/,"A spear lets me fish."]];function vn(s,e){let t=s.tick,n=s.rng,a=s.dayAt(t),r=e.lastConsolidated??-1/0,o=e.log.filter(v=>v.tick>r&&!/^said to /.test(v.text)),i=zs(s,e);e.lastConsolidated=t,e.lastSleep={tick:t,q:i};let l=3+Math.round(5*i),c=o.slice().sort((v,E)=>E.imp-v.imp).slice(0,l).sort((v,E)=>v.tick-E.tick),u=(1-i)*(e.traits.wits<=3?.6:.2);if(e.places.size>3&&n.chance(u)){let v=[...e.places.keys()].filter(E=>s.world.patches[E].kind!=="water");if(v.length){let E=n.pick(v);e.places.delete(E),F(e,t,`forgot where the ${s.world.patches[E].label} was`,.4)}}let f=null;if(e.whisper){let v=wn(.25+(10-e.traits.wits)*.06+.25*i,.1,.95);n.chance(v)?(f=e.whisper.text,e.mem.lessons.unshift({day:a,text:`A voice told me: ${f}`,whisper:!0}),e.mem.lessons=e.mem.lessons.slice(0,_.lessonsKept),F(e,t,"the voice's words stayed with me",.5)):F(e,t,"forgot what the voice said",.3),e.whisper=null}let h=re(s,e);if(h&&h.leader!==e.id){let v=s.sims.find(E=>E.id===h.leader);v&&ne(e,v).aff<-30&&Ne(s,e,`fell out with ${v.name}`)}let d=s.sims.filter(v=>v!==e&&e.rel.has(v.id)&&o.some(E=>E.text.includes(v.name))).slice(0,4),p=c.length?`${c.slice(-3).map(v=>v.text.replace(/^I /,"")).join("; ")}.`:"A quiet day.",y=null;for(let v of c)for(let[E,S]of Gs)!y&&E.test(v.text)&&(y=S);let m=d.filter(v=>Math.abs(ne(e,v).aff)>=20).map(v=>[v.name,ne(e,v).aff>0?`${v.name} has been good to me.`:`I don't like ${v.name}.`]),b=[`DIARY: ${p}`,y?`LESSON: ${y}`:"",...m.map(([v,E])=>`OPINION ${v}: ${E}`)].filter(Boolean).join(`
`),M=[`I am ${e.name}, ${Ae(e)}. My life goal: ${e.goal.text}.`,`Day ${a} is over. What I remember of it:`,...c.length?c.map(v=>`- ${v.text}`):["- nothing much"]];f&&M.push(`- a voice in my head told me: "${f}"`),d.length&&M.push(`People today: ${d.map(v=>`${v.name} (${pe(e,v)})`).join(", ")}.`),M.push("","Write my notes for tonight.");let $=[{role:"system",content:"You write a castaway's private notes before sleep, in first person. Write exactly one line starting with DIARY: (what happened and how I feel). Then at most one line starting with LESSON: (something to remember for survival). Then at most two lines like OPINION Name: (what I think of a person named above). Each line under 20 words."},{role:"user",content:M.join(`
`)}],L=v=>{let E=bn(v||"");if(!E.diary){let K=bn(b);E.diary=K.diary,E.lesson||(E.lesson=K.lesson),E.opinions.length||(E.opinions=K.opinions)}let S=e.mem;S.diary.push({day:a,text:E.diary,q:i}),S.diary.length>_.diaryKept&&S.diary.shift(),E.lesson&&!S.lessons.some(K=>K.text===E.lesson)&&(S.lessons.unshift({day:a,text:E.lesson}),S.lessons=S.lessons.slice(0,_.lessonsKept));for(let[K,g]of E.opinions)if(s.sims.some(x=>x.name===K&&x!==e))for(S.opinions.delete(K),S.opinions.set(K,{day:a,text:g});S.opinions.size>_.opinionsKept;)S.opinions.delete(S.opinions.keys().next().value);F(e,s.tick,`slept and sorted my memories (sleep ${Math.round(i*100)}%)`,.1)};if(!s.decider.text){L(b);return}s.decider.text({simId:e.id,messages:$,maxTokens:_.notesTokens,fallback:b}).then(L)}function bn(s){let e={diary:null,lesson:null,opinions:[]};for(let t of s.split(`
`)){let n=t.replace(/^[-*\s]+/,"").replace(/\*\*/g,"").trim(),a;if(!e.diary&&(a=n.match(/^DIARY\s*:\s*(.+)/i)))e.diary=Ze(a[1],30);else if(!e.lesson&&(a=n.match(/^LESSON\s*:\s*(.+)/i)))e.lesson=Ze(a[1],25);else if((a=n.match(/^OPINION\s*(?:of|about)?\s*([A-Z][a-z]+)\s*:\s*(.+)/i))&&e.opinions.length<2){let r=a[1][0].toUpperCase()+a[1].slice(1).toLowerCase();e.opinions.push([r,Ze(a[2],25)])}}return e}function Hs(s,e){let t=ke(e.needs),n=Object.entries(e.inv).filter(([,c])=>c>0).map(([c,u])=>`${u} ${Z(c,e)}`),a=re(s,e),r=[`You are ${e.name}, a castaway on a small island. ${e.backstory} You are ${Ae(e)}. Your life goal: ${e.goal.text}.`,`It is day ${s.dayAt(s.tick)}, ${be(s,s.tick)}. You are ${t.thirst}, ${t.hunger}, ${t.energy}, ${t.health}, ${t.social}, ${t.purpose}.`,`You carry ${n.length?n.join(", "):"nothing"}. Right now you are ${e.status}.`];if(a){let c=Me(s,a).filter(u=>u!==e).map(u=>u.name);r.push(`You belong to ${a.name}${c.length?` with ${c.join(", ")}`:""}.${a.leader===e.id?" You lead it.":""}`)}let o=s.sims.filter(c=>c!==e&&e.rel.has(c.id)).slice(0,6);o.length&&r.push(`People: ${o.map(c=>`${c.name} is ${pe(e,c)}${c.alive?"":" (dead)"}`).join("; ")}.`);let i=e.mem;i.diary.length&&r.push(`Your diary: ${i.diary.slice(-3).map(c=>`day ${c.day}: ${c.text}`).join(" ")}`),i.lessons.length&&r.push(`Lessons: ${i.lessons.map(c=>c.text).join(" ")}`),i.opinions.size&&r.push(`Opinions: ${[...i.opinions.values()].map(c=>c.text).join(" ")}`);let l=e.log.slice(-10).map(c=>c.text).join("; ");return l&&r.push(`Recently: ${l}.`),e.whisper&&r.push(`A voice in your head said: "${e.whisper.text}".`),r.push("Stay in character. Answer in one to three short sentences, in first person, using only what you know above. If you don't know, say so."),r.join(`
`)}function kn(s,e,t){if(t=String(t).trim().slice(0,300),!t)return Promise.resolve(null);e.chat.push({who:"you",text:t,tick:s.tick});let n=e.chat.slice(-7,-1).map(u=>({role:u.who==="you"?"user":"assistant",content:u.text})),a=[{role:"system",content:Hs(s,e)},...n,{role:"user",content:t}],r=e.log.filter(u=>!/^said to /.test(u.text)).slice(-1)[0],o=ke(e.needs),i=e.alive?`Right now I'm ${e.status}. I'm ${o.thirst} and ${o.hunger}.${r?` Last thing that happened: ${r.text}.`:""}`:"\u2026",l={who:e.name,text:null,tick:s.tick,pending:!0};e.chat.push(l);let c=u=>(l.text=(String(u||"").trim()||i).slice(0,600),l.pending=!1,F(e,s.tick,`a voice asked me: "${t}"`,.2),l);return e.alive?!s.decider||!s.decider.text?Promise.resolve(c(i)):s.decider.text({simId:e.id,messages:a,maxTokens:_.askTokens,fallback:i},!0).then(c):Promise.resolve(c("\u2026"))}var et=class{constructor(e,t){this.world=e,this.decider=t,this.rng=We("sims:"+e.seed),this.sims=[],this.tick=Math.round(_.dayTicks*.04),this.events=[],this.speed=1,this.paused=!1,this.acc=0,this.stalled=!1,this.tickStamps=[],this.flintFound=!1,this.onEvent=null,this.onTick=null,this.bands=[],this.nextBandId=1,this.nextOfferId=1}simById(e){return this.sims.find(t=>t.id===e)||null}whisper(e,t){_n(this,e,t)}ask(e,t){return kn(this,e,t)}hourAt(e){return(6+e%_.dayTicks/_.dayTicks*24)%24}dayAt(e){return Math.floor(e/_.dayTicks)+1}isNightAt(e){let t=this.hourAt(e);return t>=20||t<6}get hour(){return this.hourAt(this.tick)}get night(){return this.isNightAt(this.tick)}get tps(){let e=performance.now();for(;this.tickStamps.length&&e-this.tickStamps[0]>3e3;)this.tickStamps.shift();return this.tickStamps.length/3}get alpha(){return this.stalled||this.paused?1:Math.min(1,this.acc/_.tickMs)}get thinking(){return this.sims.filter(e=>e.alive&&e.turn&&e.turn.pending).length}get alive(){return this.sims.filter(e=>e.alive).length}emit(e,t,n){let a={tick:this.tick,type:e,text:t,simId:n?n.id:null,x:n?n.x:null,y:n?n.y:null};this.events.push(a),this.events.length>500&&this.events.shift(),this.onEvent&&this.onEvent(a)}addCastaway(e,t,n=!1){let a=this.world;if(e==null){let i=this.rng.pick(a.beaches);e=i%a.N,t=i/a.N|0}let r=new Set(this.sims.filter(i=>i.alive).map(i=>i.name)),o=nn(this.rng,e+.5,t+.5,this.tick,r);return o.explored=new Uint8Array(Math.ceil(a.N/_.exploreCell)**2),this.sims.push(o),F(o,this.tick,"washed ashore",.9),n||this.emit("castaway",`${o.name} washed ashore`,o),this.perceive(o),o}shipwreck(){let e=this.world,t=this.rng.pick(e.beaches),n=t%e.N,a=t/e.N|0,r=this.rng.int(3,5),o=[];for(let l=0;l<r;l++){let c=n,u=a;for(let f=0;f<30;f++){let h=n+this.rng.int(-8,8),d=a+this.rng.int(-8,8);if(Je(e,h,d)){c=h,u=d;break}}o.push(this.addCastaway(c,u,!0).name)}let i=this.sims.slice(-r);for(let l of i)for(let c of i)l!==c&&(ee(l,c,15,10),ne(l,c).met=this.tick);this.emit("castaway",`Shipwreck! ${o.join(", ")} washed ashore together`,this.sims[this.sims.length-1])}update(e){if(this.paused){this.stalled=!1;return}this.acc+=Math.min(e,1e3)*this.speed;let t=0;for(;this.acc>=_.tickMs&&t<8;){if(this.isStalled()){this.stalled=!0,this.acc=_.tickMs;return}this.stalled=!1,this.step(),this.acc-=_.tickMs,t++}t>=8&&(this.acc=0),this.isStalled()||(this.stalled=!1)}isStalled(){return this.sims.some(e=>e.alive&&e.waitingSince!=null&&e.turn&&e.turn.pending&&this.tick-e.waitingSince>=_.maxWaitTicks)}step(){this.tick++,this.tickStamps.push(performance.now());let e=this.world;for(let t of e.patches)t.regen&&t.amount<t.max&&(t.amount=Math.min(t.max,t.amount+t.regen));for(let t of e.fires)t.ticks>0&&t.ticks--;e.fires=e.fires.filter(t=>t.ticks>0);for(let t of this.sims)t.alive&&(t.px=t.x,t.py=t.y,this.updateNeeds(t),t.alive&&(this.perceive(t),this.runTurn(t)));this.onTick&&this.onTick()}updateNeeds(e){let t=e.needs,n=e.turn&&e.turn.cur,a=n&&(n.st.type==="move"||n.st.type==="explore"),r=n&&n.st.type==="sleep",o=this.night,i={thirst:t.thirst,hunger:t.hunger};t.thirst+=r?.15:.32,t.hunger+=r?.1:.22,t.energy+=r?n.st.atHome?.9:.6:-(.12+(a?.12:0)),this.world.fires.some(h=>Math.hypot(h.x-e.x,h.y-e.y)<Q(12))?t.warmth+=1:r&&n.st.atHome&&(t.warmth+=.3),e.speech&&this.tick-e.speech.tick>16?e.speech=null:t.warmth+=o?-.35:.4;let c=this.sims.some(h=>h!==e&&h.alive&&Math.hypot(h.x-e.x,h.y-e.y)<Q(15));t.social+=c?.2:-.05,t.purpose-=e.goal.social?.02:.06;let u=0,f=null;t.thirst>=100&&(u+=.6,f="thirst"),t.hunger>=100&&(u+=.3,f=f||"hunger"),t.warmth<=0&&(u+=.3,f=f||"cold"),t.energy<=0&&(u+=.2,f=f||"exhaustion"),u?(t.health-=u,e.lastHarm=f):t.hunger<70&&t.thirst<70&&(t.health+=.04);for(let h of Object.keys(t))t[h]=Math.max(0,Math.min(100,t[h]));if(t.health<=0){this.kill(e,e.lastHarm||"injuries");return}if(e.turn&&!r){let h=e.turn.steps.slice(e.turn.execIndex);i.thirst<85&&t.thirst>=85&&!h.some(d=>d.type==="drink"||d.type==="drinkSea")?this.interrupt(e,"thirst became urgent"):i.hunger<85&&t.hunger>=85&&!h.some(d=>d.type==="eat"||d.type==="forage")&&this.interrupt(e,"hunger became urgent")}}perceive(e){let t=this.world,n=_.viewRadius;if(e.turn&&e.turn.cur&&e.turn.cur.st.type==="sleep")return;for(let o of t.patches){let i=(o.kind==="water"?2*n:n)+o.r;Math.abs(o.x-e.x)>i||Math.abs(o.y-e.y)>i||Math.hypot(o.x-e.x,o.y-e.y)<=i&&Qe(e,o,this.tick,this)}let a=0;for(let o=-n;o<=n;o+=16)for(let i=-n;i<=n;i+=16){if(i*i+o*o>n*n)continue;let l=vt(t,e.x+i,e.y+o);e.explored[l]||(e.explored[l]=1,a++)}a&&e.goal.id==="explorer"&&(e.needs.purpose=Math.min(100,e.needs.purpose+a*.6));let r=t.at(Math.round(e.x),Math.round(e.y));r!==D.DEEP&&r!==D.SHALLOW&&!e.biomesSeen.has(r)&&(e.biomesSeen.add(r),e.goal.id==="explorer"&&e.biomesSeen.size>1&&(e.needs.purpose=Math.min(100,e.needs.purpose+15),F(e,this.tick,"reached new kind of land",.4)))}kill(e,t,n=null){if(e.alive){e.alive=!1,e.status="dead",e.diedOf=t,e.turn=null,e.waitingSince=null,e.speech=null,F(e,this.tick,`died of ${t}`,1),this.world.bodies.push({x:e.x,y:e.y,name:e.name,tick:this.tick,simId:e.id}),this.emit("death",`${e.name} died of ${t}`,e),e.band!=null&&Ne(this,e,"died"),n&&F(n,this.tick,`killed ${e.name}`,1);for(let a of this.sims){if(!a.alive||a===e||a===n)continue;let r=Math.hypot(a.x-e.x,a.y-e.y)<=_.viewRadius,o=e.rel.has(a.id)&&ne(a,e).aff>20;r&&F(a,this.tick,n?`saw ${n.name} kill ${e.name}`:`saw ${e.name} die of ${t}`,1),n&&(r||o)&&ee(a,n,o?-70:-40,-40)}}}lieDiscovered(e,t,n){let a=this.simById(t);a&&(ee(e,a,-35,-45),F(e,this.tick,`the ${n.label} was picked clean: ${a.name} lied to me`,.95),this.emit("lie",`${e.name} found out ${a.name} lied about the ${n.label}`,e))}runTurn(e){if(!e.turn){if(this.tick<e.nextTurnAt){e.status="idle";return}this.startTurn(e)}let t=e.turn;if(!t.cur&&!this.nextStep(e))return;let n=e.turn&&e.turn.cur;n&&(n.elapsed++,this.progressStep(e,n),n.elapsed>=n.dur&&(this.finishStep(e,n.st),e.turn===t&&e.alive&&(t.cur=null,this.nextStep(e))))}nextStep(e){let t=e.turn;if(t.execIndex<t.steps.length){let n=t.steps[t.execIndex++];return this.beginStep(e,n)?(t.cur={st:n,elapsed:0,dur:n.dur??n.cost},e.waitingSince=null,!0):!1}return t.planning?(e.waitingSince==null&&(e.waitingSince=this.tick),e.status="thinking",!1):(this.endTurn(e),!1)}startTurn(e){let t=mt(e);e.turnNo++,e.turn={id:`${e.id}:${e.turnNo}`,no:e.turnNo,budget:t,steps:[],execIndex:0,cur:null,planning:!0,pending:!1,startTick:this.tick},e.turn.ctx=wt(e,this),e.waitingSince=this.tick,e.status="thinking",this.plan(e)}endTurn(e){e.turn=null,e.nextTurnAt=this.tick+1,e.status="idle"}interrupt(e,t){e.turn&&(F(e,this.tick,`plan interrupted: ${t}`,.5),e.lastInterrupt={tick:this.tick,reason:t},e.turn=null,e.waitingSince=null,e.nextTurnAt=this.tick+1)}plan(e){let t=e.turn;if(!t||!t.planning)return;let n=t.ctx;if(n.left<=0){t.planning=!1;return}let a=un(e,this,n),r=mn(e,this,n,a);t.pending=!0;let o=t.id,i=this.tick;this.decider.decide({simId:e.id,prompt:r,options:a.map(l=>({name:l.name,label:l.label,cost:l.cost,score:l.score}))}).then(l=>{!e.alive||!e.turn||e.turn.id!==o||this.onDecision(e,a,r,l,i)})}onDecision(e,t,n,a,r){let o=e.turn,i=o.ctx;o.pending=!1;let l=t.find(u=>u.name===a.name),c=!l;if(l||(l=t[t.length-1]),e.decisions.push({tick:this.tick,asked:r,turn:o.no,step:i.steps.length+1,budget:i.budget,left:i.left,menu:t.map(u=>({name:u.name,label:u.label,cost:u.cost})),cut:t.cut,probs:a.probs||{},name:l.name,raw:a.raw||null,invalid:c,ms:a.ms,decider:this.decider.name,prompt:n}),e.decisions.length>_.decisionsKept&&e.decisions.shift(),l.type==="end"){i.left>0&&o.steps.push({type:"wait",label:"wait and rest",cost:i.left}),_t(l,i),o.planning=!1;return}_t(l,i),o.steps.push(l.step),l.type==="sleep"||i.left<=0?o.planning=!1:this.plan(e)}beginStep(e,t){let n=this.world,a=r=>(this.interrupt(e,r),!1);switch(t.type){case"move":case"explore":return e.status=t.type==="move"?"walking":"exploring",t.from=[e.x,e.y],Math.hypot(t.path[0][0]-e.x,t.path[0][1]-e.y)>2&&(t.path=[[e.x,e.y],...t.path.slice(1)]),!0;case"drink":return Ye(n,e.x,e.y,Math.round(Q(4,3)))?(e.status="drinking",!0):a("there was no fresh water here");case"drinkSea":return Ke(n,e.x,e.y,Math.round(Q(4,3)))?(e.status="drinking seawater",!0):a("the sea was out of reach");case"forage":case"gather":{let r=n.patches[t.patch];return Math.hypot(r.ax-e.x,r.ay-e.y)>r.r+Q(5,3)?a(`the ${r.label} was out of reach`):Math.floor(r.amount)<=0?(Qe(e,r,this.tick,this),a(`the ${r.label} had been picked clean`)):t.type==="gather"&&Fe(e.inv)>=Pe(e)?a("my hands were full"):(e.status=t.type==="forage"?"eating":"gathering",!0)}case"eat":return e.inv[t.item]?(e.status="eating",!0):a(`I had no ${t.item} left`);case"herbs":return e.inv.herbs?(e.status="treating wounds",!0):a("I had no herbs left");case"craft":{let r=we[t.recipe];return Object.entries(r.needs).every(([o,i])=>(e.inv[o]||0)>=i)?(e.status=`building a ${r.label}`,!0):a(`I lacked materials for a ${r.label}`)}case"approach":{let r=this.simById(t.target);if(!r||!r.alive)return a("the one I was walking to was gone");let o=Ve(n,e.x,e.y,(t.cost+2)*_.pxPerPoint),i=xe(o,r.x,r.y);return i?(t.path=i.points.length>1?i.points:[[e.x,e.y],[r.x,r.y]],t.from=[e.x,e.y],e.status=`walking to ${r.name}`,!0):a(`I could not reach ${r.name}`)}case"talk":case"lie":case"gift":case"trade":case"ally":case"help":case"steal":case"attack":{let r=this.simById(t.target);if(!r||!r.alive)return a("they were gone");if(Math.hypot(r.x-e.x,r.y-e.y)>_.talkRange+4)return a(`${r.name} had walked off`);if(r.turn&&r.turn.cur&&r.turn.cur.st.type==="sleep"&&!["steal","attack"].includes(t.type))return a(`${r.name} was asleep`);if(t.type==="gift"&&!e.inv[t.item])return a(`I had no ${t.item} left to give`);if(t.type==="trade"&&(e.inv[t.deal.give]||0)<t.deal.giveN)return a("I no longer had what I offered");let i={talk:"talking",lie:"talking",gift:"giving a gift",trade:"trading",ally:"proposing an alliance",help:"helping",steal:"sneaking",attack:"fighting"};e.status=`${i[t.type]} with ${r.name}`.replace("sneaking with","sneaking up on").replace("fighting with","fighting"),(t.type==="trade"||t.type==="ally")&&(t.offer=this.makeOffer(e,r,t));let l=t.place!=null?n.patches[t.place].label:null,c={talk:l?`telling ${r.name} about the ${l}`:`chatting with ${r.name}`,lie:`telling ${r.name} the ${l} is full of food, which is a lie`,gift:`giving ${r.name} ${t.item}`,trade:t.deal&&`offering ${r.name} ${t.deal.giveN} ${t.deal.give} for 1 ${t.deal.get}`,ally:`asking ${r.name} to join forces with me`,help:`helping ${r.name} with their work`,attack:`attacking ${r.name}`};return c[t.type]&&Le(this,e,r,t.type,c[t.type],{place:l,item:t.item||t.deal&&t.deal.give}),!0}case"rest":return e.status="resting",!0;case"wait":return e.status="waiting",!0;case"sleep":{let r=(_.dayTicks-this.tick%_.dayTicks)%_.dayTicks;return t.dur=this.night?Math.max(1,r):40,e.status="sleeping",e.turn.planning=!1,e.speech=null,this.night&&this.tick-(e.lastConsolidated??-1/0)>_.dayTicks/3&&vn(this,e),!0}}return!0}progressStep(e,t){let n=t.st;if(n.type==="move"||n.type==="explore"||n.type==="approach"){let[a,r]=rn(n.path,t.elapsed/t.dur);e.x=a,e.y=r}n.offer&&n.offer.pending&&t.elapsed>=t.dur&&t.elapsed<t.dur+_.offerWaitTicks&&(t.elapsed=t.dur-1,n.waited=(n.waited||0)+1,n.waited>=_.offerWaitTicks?t.elapsed=t.dur:e.status="waiting for an answer"),n.type==="sleep"&&!this.night&&t.elapsed>4&&t.dur>40&&(t.dur=t.elapsed)}finishStep(e,t){let n=this.world,a=e.needs,r=this.tick,o=e.goal.id;switch(t.type){case"move":case"explore":case"approach":{let i=t.path[t.path.length-1];e.x=i[0],e.y=i[1];break}case"talk":case"lie":case"gift":case"help":case"steal":case"attack":case"trade":case"ally":this.finishSocial(e,t);break;case"drink":a.thirst=Math.max(0,a.thirst-45);break;case"drinkSea":a.thirst=Math.max(0,a.thirst-25),a.health-=8,e.lastHarm="drinking seawater",F(e,r,"drank seawater and felt sick",.7),e.flags.seawater||(e.flags.seawater=!0,this.emit("mishap",`${e.name} drank seawater`,e));break;case"forage":case"gather":{let i=n.patches[t.patch],l=le[i.kind],c=Math.min(l.yield,Math.floor(i.amount));if(t.type==="gather"&&(c=Math.min(c,Pe(e)-Fe(e.inv))),c<=0)break;if(l.risk&&this.rng.chance(l.risk)&&(a.health-=12,e.lastHarm="a fall",F(e,r,`fell while climbing to the ${i.label}`,.8),this.emit("mishap",`${e.name} fell from the cliffs`,e)),t.type==="forage"){let u=se[i.item],f=Math.max(1,Math.min(c,Math.ceil(a.hunger/u.hunger)));i.amount-=f,this.eatEffect(e,i.item,f,!1)}else i.amount-=c,e.inv[i.item]=(e.inv[i.item]||0)+c,F(e,r,`gathered ${c} ${Z(i.item,e)}`,i.kind==="flint"?.7:.15),i.kind==="flint"&&o==="hoarder"&&(a.purpose=Math.min(100,a.purpose+20*c)),i.kind==="herbs"&&o==="healer"&&(a.purpose=Math.min(100,a.purpose+10)),i.kind==="fish"&&o==="fisher"&&(a.purpose=Math.min(100,a.purpose+15));Qe(e,i,r,this);break}case"eat":e.inv[t.item]--,e.inv[t.item]||delete e.inv[t.item],this.eatEffect(e,t.item,1,t.cooked);break;case"herbs":e.inv.herbs--,e.inv.herbs||delete e.inv.herbs,a.health=Math.min(100,a.health+20),o==="healer"&&(a.purpose=Math.min(100,a.purpose+15)),F(e,r,"chewed healing herbs",.3);break;case"craft":{let i=we[t.recipe];for(let[l,c]of Object.entries(i.needs))e.inv[l]-=c,e.inv[l]||delete e.inv[l];if(i.tool&&(e.inv[t.recipe]=1),t.recipe==="fire"&&(n.fires.push({x:e.x,y:e.y,ticks:200,owner:e.id,ownerName:e.name}),o==="firekeeper"&&(a.purpose=Math.min(100,a.purpose+25))),t.recipe==="shelter"){let l={x:e.x,y:e.y,owner:e.id,ownerName:e.name};n.shelters.push(l),e.home=l,o==="builder"&&(a.purpose=Math.min(100,a.purpose+60))}i.tool&&o==="toolmaker"&&(a.purpose=Math.min(100,a.purpose+30)),F(e,r,`made a ${i.label}`,.8),this.emit("craft",`${e.name} made a ${i.label}`,e);break}case"rest":a.energy=Math.min(100,a.energy+5*t.cost);break;case"wait":a.energy=Math.min(100,a.energy+1.5*t.cost);break;case"sleep":F(e,r,t.atHome?"slept in my shelter":"slept in the open",.2);break}}finishSocial(e,t){let n=this.simById(t.target),a=this.tick,r=this.world;if(!n||!n.alive)return;if(Math.hypot(n.x-e.x,n.y-e.y)>_.talkRange+6&&t.type!=="trade"&&t.type!=="ally"){F(e,a,`${n.name} walked off before I could finish`,.2);return}let o=ne(e,n).met==null;switch(["talk","lie"].includes(t.type)&&(ne(e,n).lastTalk=a,ne(n,e).lastTalk=a),ne(e,n).met=ne(e,n).met??a,ne(n,e).met=ne(n,e).met??a,t.type){case"talk":{let i=4+(e.traits.sociability+n.traits.sociability)/4;if(ee(e,n,i,2),ee(n,e,i,2),e.needs.social=Math.min(100,e.needs.social+15),n.needs.social=Math.min(100,n.needs.social+12),t.place!=null){let l=e.places.get(t.place);l&&!n.places.has(t.place)&&(n.places.set(t.place,{id:t.place,seen:l.seen,amount:l.amount,toldBy:e.id}),F(n,a,`${e.name} told me about a ${r.patches[t.place].label}`,.5)),F(e,a,`told ${n.name} about the ${r.patches[t.place].label}`,.3)}else F(e,a,`talked with ${n.name}`,o?.5:.2);o&&(F(n,a,`met ${e.name}`,.5),this.emit("social",`${e.name} and ${n.name} met`,e)),(e.goal.id==="leader"||e.goal.id==="trader")&&(e.needs.purpose=Math.min(100,e.needs.purpose+4));break}case"lie":{let i=r.patches[t.place];n.places.has(t.place)||n.places.set(t.place,{id:t.place,seen:a,amount:i.max,toldBy:e.id,lie:!0}),ee(n,e,4,2),e.needs.social=Math.min(100,e.needs.social+8),F(e,a,`lied to ${n.name} that the ${i.label} was full`,.7),F(n,a,`${e.name} told me the ${i.label} is full of food`,.5);break}case"gift":{if(!e.inv[t.item])break;e.inv[t.item]--,e.inv[t.item]||delete e.inv[t.item],n.inv[t.item]=(n.inv[t.item]||0)+1;let i=(t.item==="flowers"?20:10)+(n.needs.hunger>60&&se[t.item]?10:0);ee(n,e,i,8),ee(e,n,4),n.needs.social=Math.min(100,n.needs.social+10),e.needs.social=Math.min(100,e.needs.social+8),["protector","leader","healer"].includes(e.goal.id)&&(e.needs.purpose=Math.min(100,e.needs.purpose+8)),F(e,a,`gave ${n.name} ${t.item}`,.5),F(n,a,`${e.name} gave me ${t.item}`,.6);break}case"help":{let i=n.turn&&n.turn.cur;i&&["craft","gather"].includes(i.st.type)&&(i.elapsed=Math.min(i.dur-1,i.elapsed+2)),ee(n,e,12,8),ee(e,n,4),e.needs.social=Math.min(100,e.needs.social+10),e.goal.id==="protector"&&(e.needs.purpose=Math.min(100,e.needs.purpose+10)),F(e,a,`helped ${n.name}`,.4),F(n,a,`${e.name} helped me`,.6);break}case"steal":{let i=dn(this,e,n,t.item);i.ok||F(e,a,`tried to steal from ${n.name}, but ${i.why}`,.3);break}case"attack":bt(this,e,n);break;case"trade":case"ally":t.offer&&t.offer.pending&&(t.offer.pending=!1,t.offer.expired=!0,F(e,a,`${n.name} never answered my offer`,.3));break}}makeOffer(e,t,n){let a={id:this.nextOfferId++,kind:n.type,from:e.id,to:t.id,deal:n.deal||null,tick:this.tick,pending:!0};ne(e,t).lastOffer=this.tick;let r=e.name.toLowerCase(),o=ne(t,e),i=[],l=(d,p,y)=>i.push({name:d,label:p,score:y,cost:0}),c;if(n.type==="trade"){let d=n.deal;c=`${e.name} offers me ${d.giveN} ${Z(d.give,t)} for 1 of my ${Z(d.get,t)}.`;let p=ce(d.give)*d.giveN-ce(d.get)+(se[d.give]?t.needs.hunger/30:0);l("accept",`accept: give 1 ${Z(d.get,t)}, get ${d.giveN} ${Z(d.give,t)}`,.4+p/3+o.aff/60+(o.trust-50)/100+(t.goal.id==="trader"?.8:0)),l("refuse","refuse the trade",.5-p/6)}else{let d=re(this,e);c=d?`${e.name} asks me to join ${d.name}.`:`${e.name} proposes an alliance with me.`;let p=re(this,t);l("accept",d?`join ${d.name}`:`form a band with ${e.name}`,.25+o.aff/50+(o.trust-50)/100+t.traits.sociability*.05+(t.goal.social?.4:0)-(p?.6:0)),l("refuse","say no",.5-o.aff/100)}(t.traits.temper>=6||o.aff<-30)&&l(`attack-${r}`,`attack ${e.name}`,-.6+t.traits.temper*.07+(o.aff<-30?.8:0));for(let d=i.length-1;d>0;d--){let p=Math.floor(Math.random()*(d+1));[i[d],i[p]]=[i[p],i[d]]}let u={...wt(t,this),reply:!0},f=gn(t,this,u,c,i),h=this.tick;return this.decider.decide({simId:t.id,prompt:f,options:i.map(d=>({name:d.name,label:d.label,cost:0,score:d.score}))},!0).then(d=>this.onReply(a,e,t,i,f,c,d,h)),a}onReply(e,t,n,a,r,o,i,l){let c=a.find(h=>h.name===i.name),u=!c;if(c||(c=a.find(h=>h.name==="refuse")),n.decisions.push({tick:this.tick,asked:l,turn:n.turnNo,step:"reply",budget:0,left:0,menu:a.map(h=>({name:h.name,label:h.label,cost:0})),cut:[],probs:i.probs||{},name:c.name,raw:i.raw||null,invalid:u,ms:i.ms,decider:this.decider.name,prompt:r,reply:o}),n.decisions.length>_.decisionsKept&&n.decisions.shift(),!e.pending||!t.alive||!n.alive){e.pending=!1;return}e.pending=!1,e.answer=c.name;let f=this.tick;if(c.name==="accept"){if(e.kind==="trade"){let h=e.deal;if((t.inv[h.give]||0)<h.giveN||!(n.inv[h.get]>0)){F(t,f,`${n.name} agreed to trade, but one of us no longer had the goods`,.3);return}t.inv[h.give]-=h.giveN,t.inv[h.give]||delete t.inv[h.give],n.inv[h.get]-=1,n.inv[h.get]||delete n.inv[h.get],n.inv[h.give]=(n.inv[h.give]||0)+h.giveN,t.inv[h.get]=(t.inv[h.get]||0)+1,ee(t,n,8,6),ee(n,t,8,6);for(let d of[t,n])d.goal.id==="trader"&&(d.needs.purpose=Math.min(100,d.needs.purpose+25));F(t,f,`traded ${h.giveN} ${h.give} to ${n.name} for 1 ${h.get}`,.6),F(n,f,`traded 1 ${h.get} to ${t.name} for ${h.giveN} ${h.give}`,.6),this.emit("trade",`${t.name} traded ${h.giveN} ${h.give} to ${n.name} for 1 ${h.get}`,t)}else{let{band:h,fresh:d}=ln(this,t,n);ee(t,n,15,10),ee(n,t,15,10),F(t,f,d?`formed ${h.name} with ${n.name}`:`${n.name} joined ${h.name}`,.9),F(n,f,d?`formed ${h.name} with ${t.name}`:`joined ${h.name}`,.9),this.emit("band",d?`${t.name} and ${n.name} formed ${h.name}`:`${n.name} joined ${h.name}`,t)}Le(this,n,t,"accept",`accepting ${t.name}'s offer`)}else c.name==="refuse"?(ee(t,n,-5),F(t,f,`${n.name} turned down my ${e.kind==="trade"?"trade":"alliance"}`,.4),F(n,f,`turned down ${t.name}'s ${e.kind==="trade"?"trade":"alliance"}`,.3),Le(this,n,t,"refuse",`turning down ${t.name}'s offer`)):(Le(this,n,t,"attack",`attacking ${t.name} instead of answering their offer`),bt(this,n,t))}eatEffect(e,t,n,a){let r=se[t],o=e.needs;o.hunger=Math.max(0,o.hunger-r.hunger*n*(a?2:1)),o.thirst=Math.max(0,o.thirst-(r.thirst||0)*n),r.health?(o.health+=r.health*n,e.lastHarm="poisonous toadstools",F(e,this.tick,"ate toadstools and was violently sick",.9),this.emit("mishap",`${e.name} ate poisonous toadstools`,e)):F(e,this.tick,`ate ${n} ${Z(t,e)}${a?", roasted":""}`,.1)}};var Oe=[.5,.75,1,1.5,2,3,4,6,8,12,16,24],tt=class{constructor(e,t,n){this.canvas=e,this.ctx=e.getContext("2d"),this.mini=t,this.mctx=t.getContext("2d"),this.engine=n,this.world=n.world;let a=this.world.N;this.cam={x:a/2,y:a/2,zoom:1},this.selected=null,this.follow=!1,this.overlayDirty=!0,this.buildTerrain(),this.overlay=document.createElement("canvas"),this.overlay.width=this.overlay.height=a,this.octx=this.overlay.getContext("2d"),this.resize(),this.fit()}buildTerrain(){let{N:e,terrain:t,height:n}=this.world,a=document.createElement("canvas");a.width=a.height=e;let r=a.getContext("2d"),o=r.createImageData(e,e);for(let i=0;i<e*e;i++){let l=t[i],[c,u,f]=Kt[l],h=i%e,d=i/e|0,p=((h*73856093^d*19349663)&15)-7;(l===D.DEEP||l===D.SHALLOW)&&(p=Math.round((n[i]-.3)*30)+(p>>2)),l===D.FOREST&&((h*31+d*17^h*d)&7)===0&&(p-=18),o.data[i*4]=Math.max(0,Math.min(255,c+p)),o.data[i*4+1]=Math.max(0,Math.min(255,u+p)),o.data[i*4+2]=Math.max(0,Math.min(255,f+p)),o.data[i*4+3]=255}r.putImageData(o,0,0),this.terrain=a}resize(){let e=window.devicePixelRatio||1;this.dpr=e,this.canvas.width=Math.round(this.canvas.clientWidth*e),this.canvas.height=Math.round(this.canvas.clientHeight*e)}fit(){let e=this.world.N,t=Math.min(this.canvas.clientWidth,this.canvas.clientHeight)/(e*.8),n=Oe[0];for(let a of Oe)a<=t&&(n=a);this.cam.zoom=n,this.cam.x=e/2,this.cam.y=e/2}zoomAt(e,t,n){let a=Oe.indexOf(this.cam.zoom),r=Math.max(0,Math.min(Oe.length-1,(a<0?2:a)+e)),o=this.toWorld(t,n);this.cam.zoom=Oe[r];let i=this.toWorld(t,n);this.cam.x+=o[0]-i[0],this.cam.y+=o[1]-i[1],this.clampCam()}clampCam(){let e=this.world.N;this.cam.x=Math.max(0,Math.min(e,this.cam.x)),this.cam.y=Math.max(0,Math.min(e,this.cam.y))}toWorld(e,t){let n=this.cam.zoom;return[(e-this.canvas.clientWidth/2)/n+this.cam.x,(t-this.canvas.clientHeight/2)/n+this.cam.y]}toScreen(e,t){let n=this.cam.zoom;return[(e-this.cam.x)*n+this.canvas.clientWidth/2,(t-this.cam.y)*n+this.canvas.clientHeight/2]}simAt(e,t){let[n,a]=this.toWorld(e,t),r=Math.max(3,8/this.cam.zoom),o=null,i=1/0;for(let l of this.engine.sims){if(!l.alive)continue;let c=Math.hypot(l.x-n,l.y-1.5-a);c<r&&c<i&&(i=c,o=l)}return o}drawOverlay(){let e=this.octx,t=this.world;e.clearRect(0,0,t.N,t.N);for(let n of t.patches){if(n.kind==="water")continue;let a=le[n.kind],r=Math.ceil(n.amount/n.max*n.dots.length);e.fillStyle=n.poisonous?"#c9b6ff":a.color;for(let o=0;o<r;o++)e.fillRect(n.dots[o][0],n.dots[o][1],1,1)}for(let n of t.shelters)e.fillStyle="#5a3b1c",e.fillRect(n.x-3,n.y-2,7,3),e.fillStyle="#8a6a3a",e.fillRect(n.x-2,n.y-3,5,1),e.fillRect(n.x-1,n.y-4,3,1),e.fillStyle="#1c120a",e.fillRect(n.x,n.y-1,1,2);for(let n of t.bodies)e.fillStyle="#d8d2c4",e.fillRect(Math.round(n.x)-1,Math.round(n.y),3,1),e.fillStyle="#6b6458",e.fillRect(Math.round(n.x),Math.round(n.y)-2,1,2);this.overlayDirty=!1}nightAmount(){let e=this.engine.hourAt(this.engine.tick+this.engine.alpha);return e>=6&&e<18?0:e>=18&&e<20.5?(e-18)/2.5:e>=4.5&&e<6?(6-e)/1.5:1}draw(e){let t=this.ctx,n=this.dpr,a=this.cam.zoom,r=this.engine,o=r.alpha,i=this.canvas.width,l=this.canvas.height;if(this.overlayDirty&&this.drawOverlay(),this.follow&&this.selected&&this.selected.alive){let d=this.selected;this.cam.x+=(d.px+(d.x-d.px)*o-this.cam.x)*.2,this.cam.y+=(d.py+(d.y-d.py)*o-this.cam.y)*.2}t.setTransform(1,0,0,1,0,0),t.fillStyle="#0b2a4a",t.fillRect(0,0,i,l),t.imageSmoothingEnabled=!1;let c=a*n,u=i/2-this.cam.x*c,f=l/2-this.cam.y*c;t.setTransform(c,0,0,c,u,f),t.drawImage(this.terrain,0,0),t.drawImage(this.overlay,0,0);for(let d of this.world.fires){let p=(e/120+d.x)%3|0;t.fillStyle="#ff6a00",t.fillRect(Math.round(d.x)-1,Math.round(d.y),3,1),t.fillStyle=p?"#ffd000":"#ff9a00",t.fillRect(Math.round(d.x),Math.round(d.y)-1-(p===2?1:0),1,1)}for(let d of r.sims){if(!d.alive)continue;let p=Math.round(d.px+(d.x-d.px)*o),y=Math.round(d.py+(d.y-d.py)*o),m=d.turn&&d.turn.cur?d.turn.cur.st.type:null;if(m==="sleep"){t.fillStyle=d.colors.head,t.fillRect(p-2,y,1,1),t.fillStyle=d.colors.body,t.fillRect(p-1,y,2,1),t.fillStyle=d.colors.legs,t.fillRect(p+1,y,1,1);continue}t.fillStyle=d.colors.head,t.fillRect(p-1,y-3,2,1),t.fillStyle=d.colors.body,t.fillRect(p-1,y-2,2,2),t.fillStyle=d.colors.legs;let M=m==="move"||m==="explore"?(e/160|0)%2:2;M===2?t.fillRect(p-1,y,2,1):t.fillRect(p-1+M,y,1,1)}t.setTransform(1,0,0,1,0,0);let h=this.nightAmount();if(h>0){t.fillStyle=`rgba(8, 14, 48, ${h*.6})`,t.fillRect(0,0,i,l),t.globalCompositeOperation="lighter";for(let d of this.world.fires){let[p,y]=this.toScreen(d.x,d.y),m=Q(14,4)*a*n,b=t.createRadialGradient(p*n,y*n,0,p*n,y*n,m);b.addColorStop(0,`rgba(255, 140, 30, ${.35*h})`),b.addColorStop(1,"rgba(255, 140, 30, 0)"),t.fillStyle=b,t.fillRect(p*n-m,y*n-m,m*2,m*2)}t.globalCompositeOperation="source-over"}t.font=`${10*n}px ui-monospace, Menlo, monospace`,t.textAlign="center";for(let d of r.sims){if(!d.alive)continue;let[p,y]=this.toScreen(d.px+(d.x-d.px)*o+0,d.py+(d.y-d.py)*o-3),m=p*n,b=y*n,M=d.turn&&d.turn.pending;if(a>=3){if(t.fillStyle="rgba(0,0,0,0.6)",t.fillText(d.name,m+n,b-5*n+n),t.fillStyle=d===this.selected?"#ffb000":"#eadfc4",t.fillText(d.name,m,b-5*n),M){let $=(e/250|0)%4;t.fillStyle="#ffb000",t.fillText(".".repeat($),m,b-15*n)}}else M&&(e/300|0)%2&&(t.fillStyle="#ffb000",t.fillRect(m-n,b-3*n,2*n,2*n));if(d.speech&&a>=2){let $=d.speech.text;$.length>48&&($=$.slice(0,46)+"\u2026");let L=b-(a>=3?22:10)*n,v=t.measureText($).width,E=4*n;t.fillStyle="rgba(234, 223, 196, 0.92)",t.fillRect(m-v/2-E,L-11*n,v+E*2,15*n),t.fillRect(m-n,L+4*n,2*n,3*n),t.fillStyle="#1a1712",t.fillText($,m,L)}if(d===this.selected){let $=Math.max(5,4*a)*n;t.strokeStyle="#ffb000",t.lineWidth=n,t.strokeRect(m-$,b-$*.6,$*2,$*2)}}this.drawMini()}drawMini(){let e=this.mctx,t=this.world.N,n=this.mini.width,a=n/t;e.imageSmoothingEnabled=!0,e.drawImage(this.terrain,0,0,n,n),e.drawImage(this.overlay,0,0,n,n);for(let c of this.engine.sims)c.alive&&(e.fillStyle=c===this.selected?"#ffb000":c.colors.body,e.fillRect(Math.round(c.x*a)-1,Math.round(c.y*a)-1,3,3));for(let c of this.world.bodies)e.fillStyle="#fff",e.fillRect(Math.round(c.x*a),Math.round(c.y*a),1,1);let[r,o]=this.toWorld(0,0),[i,l]=this.toWorld(this.canvas.clientWidth,this.canvas.clientHeight);e.strokeStyle="#ffb000",e.lineWidth=1,e.strokeRect(r*a+.5,o*a+.5,(i-r)*a,(l-o)*a)}};var W=s=>String(s).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]),oe=(s,e=document)=>e.querySelector(s),Ys=["thirst","hunger","energy","health","warmth","social","purpose"],Ks=new Set(["thirst","hunger"]),nt=class{constructor(e,t){this.e=e,this.r=t,this.tab="sim",this.subtab="decisions",this.selectedId=null,this.renderedDecisions=0,this.lastSlow=0,this.bind(),this.renderLegend(),e.onEvent=n=>this.addEvent(n)}bind(){let e=this.e,t=this.r;oe("#pause").onclick=()=>this.togglePause(),document.querySelectorAll("[data-speed]").forEach(u=>{u.onclick=()=>{e.speed=+u.dataset.speed,e.paused=!1,this.syncButtons()}}),oe("#add").onclick=()=>{if(!e.decider)return;let u=e.addCastaway();this.select(u)},oe("#wreck").onclick=()=>{e.decider&&e.shipwreck()},oe("#newisle").onclick=()=>{let u=new URLSearchParams(location.search);u.set("seed",Ge()),location.search=u.toString()},oe("#follow").onclick=()=>{t.follow=!t.follow,this.syncButtons()},document.querySelectorAll("#side nav button").forEach(u=>{u.onclick=()=>{this.tab=u.dataset.tab,this.showTab()}}),oe("#side-toggle").onclick=()=>document.body.classList.toggle("side-closed");let n=t.canvas,a=null,r=new Map,o=null;n.addEventListener("pointerdown",u=>{if(n.setPointerCapture(u.pointerId),r.set(u.pointerId,[u.offsetX,u.offsetY]),r.size===2){let[f,h]=[...r.values()];o={d:Math.hypot(f[0]-h[0],f[1]-h[1])},a=null}else a={x:u.offsetX,y:u.offsetY,cx:t.cam.x,cy:t.cam.y,moved:!1}}),n.addEventListener("pointermove",u=>{if(r.has(u.pointerId)&&r.set(u.pointerId,[u.offsetX,u.offsetY]),o&&r.size===2){let[d,p]=[...r.values()],y=Math.hypot(d[0]-p[0],d[1]-p[1]);Math.abs(y-o.d)>40&&(t.zoomAt(y>o.d?1:-1,(d[0]+p[0])/2,(d[1]+p[1])/2),o.d=y);return}if(!a)return;let f=u.offsetX-a.x,h=u.offsetY-a.y;!a.moved&&Math.hypot(f,h)>4&&(a.moved=!0,t.follow=!1,this.syncButtons()),a.moved&&(t.cam.x=a.cx-f/t.cam.zoom,t.cam.y=a.cy-h/t.cam.zoom,t.clampCam())});let i=u=>{if(r.delete(u.pointerId),r.size<2&&(o=null),a&&!a.moved){let f=t.simAt(u.offsetX,u.offsetY);this.select(f)}a=null};n.addEventListener("pointerup",i),n.addEventListener("pointercancel",u=>{r.delete(u.pointerId),a=null,o=null}),n.addEventListener("wheel",u=>{u.preventDefault(),t.zoomAt(u.deltaY<0?1:-1,u.offsetX,u.offsetY)},{passive:!1});let l=t.mini,c=u=>{let f=l.getBoundingClientRect();t.cam.x=(u.clientX-f.left)/f.width*e.world.N,t.cam.y=(u.clientY-f.top)/f.height*e.world.N,t.follow=!1,this.syncButtons()};l.addEventListener("pointerdown",u=>{c(u),l.setPointerCapture(u.pointerId)}),l.addEventListener("pointermove",u=>{u.buttons&&c(u)}),addEventListener("keydown",u=>{if(u.target.closest&&u.target.closest("input, textarea"))return;let f=40/t.cam.zoom;if(u.key===" ")u.preventDefault(),this.togglePause();else if(u.key==="f")t.follow=!t.follow,this.syncButtons();else if(u.key==="+"||u.key==="=")t.zoomAt(1,t.canvas.clientWidth/2,t.canvas.clientHeight/2);else if(u.key==="-")t.zoomAt(-1,t.canvas.clientWidth/2,t.canvas.clientHeight/2);else if(u.key==="ArrowLeft")t.cam.x-=f;else if(u.key==="ArrowRight")t.cam.x+=f;else if(u.key==="ArrowUp")t.cam.y-=f;else if(u.key==="ArrowDown")t.cam.y+=f;else if(u.key==="Escape")this.select(null);else return;t.clampCam()}),this.syncButtons(),this.showTab()}togglePause(){this.e.decider&&(this.e.paused=!this.e.paused,this.syncButtons())}syncButtons(){oe("#pause").textContent=this.e.paused?"\u25B6 play":"\u275A\u275A pause",document.querySelectorAll("[data-speed]").forEach(e=>e.classList.toggle("on",!this.e.paused&&+e.dataset.speed===this.e.speed)),oe("#follow").classList.toggle("on",this.r.follow)}showTab(){document.querySelectorAll("#side nav button").forEach(e=>e.classList.toggle("on",e.dataset.tab===this.tab)),document.querySelectorAll("#side section").forEach(e=>{e.hidden=e.id!==`tab-${this.tab}`}),this.tab==="sim"&&this.renderSimTab(!0)}select(e){this.selectedId=e?e.id:null,this.r.selected=e||null,e||(this.r.follow=!1),this.renderedDecisions=0,this.tab="sim",document.body.classList.remove("side-closed"),this.showTab(),this.syncButtons()}get sim(){return this.e.sims.find(e=>e.id===this.selectedId)||null}update(e){let t=this.e,n=t.night?"\u263E":"\u2600";oe("#clock").textContent=`day ${t.dayAt(t.tick)} ${be(t,t.tick)} ${n}`;let a=t.tps.toFixed(1),r=t.stalled?" \xB7 waiting on decider":"";oe("#stats").textContent=`${t.alive} alive \xB7 ${t.thinking} thinking \xB7 ${a} ticks/s${r}`,oe("#stats").classList.toggle("warn",t.stalled);let o=t.decider;oe("#decider").textContent=o?`mind: ${o.label} \xB7 ${o.pending} queued \xB7 avg ${o.done?Math.round(o.totalMs/o.done):0} ms${o.errors?` \xB7 ${o.errors} errors`:""}`:"mind: not chosen yet",e-this.lastSlow>400&&(this.lastSlow=e,this.tab==="sim"&&this.renderSimTab(!1))}renderSimTab(e){let t=oe("#tab-sim"),n=this.sim;if(!n){let a=this.e.sims.slice().sort((r,o)=>o.alive-r.alive||r.name.localeCompare(o.name)).map(r=>`<li data-id="${r.id}" class="${r.alive?"":"dead"}"><i style="background:${r.colors.body}"></i>${W(r.name)}<span>${W(r.alive?r.status:`died of ${r.diedOf}`)}</span></li>`).join("");t.innerHTML=`<p class="hint">Click a castaway on the island, or pick one:</p><ul class="simlist">${a}</ul>`,t.querySelectorAll("li").forEach(r=>{r.onclick=()=>{let o=this.e.sims.find(i=>i.id===+r.dataset.id);this.select(o),o.alive&&(this.r.cam.x=o.x,this.r.cam.y=o.y,this.r.cam.zoom<3&&(this.r.cam.zoom=3))}});return}(e||!t.querySelector(".insp"))&&(t.innerHTML=`
        <div class="insp">
          <div class="insp-head">
            <button class="back" title="all castaways">\u25C2</button>
            <i class="swatch" style="background:${n.colors.body}"></i>
            <b>${W(n.name)}</b>
            <span class="goal">${W(n.goal.id)}</span>
          </div>
          <p class="story">${W(n.backstory)} <em>Goal: ${W(n.goal.text)}.</em></p>
          <div class="traits">${Ce.map(a=>`<span title="${a}">${a.slice(0,3)} <b>${n.traits[a]}</b></span>`).join("")}</div>
          <div class="needs"></div>
          <div class="inv"></div>
          <div class="plan"></div>
          <form class="whisper" autocomplete="off">
            <input name="w" maxlength="200" placeholder="whisper a thought into ${W(n.name)}'s head\u2026" ${n.alive?"":"disabled"}>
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
              <input name="q" maxlength="300" placeholder="ask ${W(n.name)} something\u2026" ${n.alive?"":"disabled"}>
              <button ${n.alive?"":"disabled"}>ask</button>
            </form>
            <p class="hint">${W(n.name)} answers in character from what they know. Questions jump the model's queue.</p>
          </div>
        </div>`,t.querySelector(".back").onclick=()=>this.select(null),t.querySelector(".whisper").onsubmit=a=>{a.preventDefault();let r=a.target.elements.w;r.value.trim()&&(this.e.whisper(n,r.value),r.value="",r.placeholder="whispered. It may stick, or fade overnight.")},t.querySelector(".askf").onsubmit=a=>{a.preventDefault();let r=a.target.elements.q;r.value.trim()&&(this.e.ask(n,r.value).then(()=>this.renderChat(t,n)),r.value="",this.renderChat(t,n))},t.querySelectorAll(".sub button").forEach(a=>{a.onclick=()=>{this.subtab=a.dataset.sub,this.syncSub(t),this.renderMemory(t,n)}}),this.renderedDecisions=0,this.syncSub(t)),this.renderNeeds(t,n),this.renderDecisions(t,n),this.subtab==="memory"&&this.renderMemory(t,n),this.subtab==="ask"&&this.renderChat(t,n)}renderChat(e,t){let n=e.querySelector(".chat");if(!n)return;let a=t.chat.map(r=>r.pending?"\u2026":r.text).join("|");n.dataset.key!==a&&(n.dataset.key=a,n.innerHTML=t.chat.length?t.chat.map(r=>`<p class="${r.who==="you"?"you":"them"}"><b>${W(r.who)}</b> ${r.pending?"<i>thinking\u2026</i>":W(r.text)}</p>`).join(""):'<p class="hint">Ask why they did something, who they trust, or what they plan.</p>',n.scrollTop=n.scrollHeight)}syncSub(e){e.querySelectorAll(".sub button").forEach(t=>t.classList.toggle("on",t.dataset.sub===this.subtab)),e.querySelectorAll(".subbody").forEach(t=>{t.hidden=t.dataset.body!==this.subtab})}renderNeeds(e,t){let n=t.needs,a=ke(n);e.querySelector(".needs").innerHTML=Ys.map(f=>{let h=Math.round(n[f]),d=Ks.has(f)?100-h:h;return`<div class="need ${d<20?"crit":d<45?"low":""}"><span class="k">${f}</span><span class="bar"><i style="width:${h}%"></i></span><span class="w">${W(a[f])}</span></div>`}).join("")+(t.alive?"":`<p class="dead-note">Died of ${W(t.diedOf)}.</p>`);let r=Object.entries(t.inv).filter(([,f])=>f>0).map(([f,h])=>`${h} ${W(Z(f,t))}`),o=re(this.e,t),i=o?` \xB7 ${o.leader===t.id?"leads":"in"} <b>${W(o.name)}</b>`:"",l=t.speech?`<p class="said">\u201C${W(t.speech.text)}\u201D</p>`:"";e.querySelector(".inv").innerHTML=`<span class="lbl">carrying</span> ${r.length?r.join(", "):"nothing"}${t.home?" \xB7 has a shelter":""}${i}${l}`;let c=t.turn,u="";if(!t.alive)u="";else if(!c)u=`<span class="lbl">status</span> ${W(t.status)}`;else{let f=c.steps.map((d,p)=>`<li class="${p<c.execIndex-1||p===c.execIndex-1&&!c.cur?"done":p===c.execIndex-1?"now":"next"}">${W(d.label)} <small>(${d.cost})</small></li>`).join(""),h=c.pending?'<li class="think">thinking\u2026</li>':"";u=`<span class="lbl">turn ${c.no} \xB7 budget ${c.budget} \xB7 ${c.ctx.left} left to plan</span><ol>${f}${h}</ol>`}t.lastInterrupt&&this.e.tick-t.lastInterrupt.tick<30&&(u+=`<p class="interrupt">interrupted: ${W(t.lastInterrupt.reason)}</p>`),e.querySelector(".plan").innerHTML=u}renderDecisions(e,t){let n=e.querySelector(".decs");if(!n)return;let a=t.decisions;this.renderedDecisions>a.length&&(n.innerHTML="",this.renderedDecisions=0),!a.length&&!n.innerHTML&&(n.innerHTML='<p class="hint empty">No decisions yet.</p>');let r=[];for(let o=this.renderedDecisions;o<a.length;o++)r.push(this.decisionHtml(a[o]));if(r.length){let o=n.querySelector(".empty");for(o&&o.remove(),n.insertAdjacentHTML("afterbegin",r.reverse().join(""));n.children.length>80;)n.lastElementChild.remove();this.renderedDecisions=a.length}}decisionHtml(e){let t=this.e,n=e.menu.map(r=>{let o=e.probs[r.name]||0,i=Math.round(o*100);return`<div class="opt ${r.name===e.name?"chosen":""}"><span class="bar"><i style="width:${Math.max(1,i)}%"></i></span><span class="p">${i}%</span><span class="t"><b>${W(r.name)}</b> ${W(r.label)}${r.cost?` <small>(${r.cost})</small>`:""}</span></div>`}).join(""),a=e.cut&&e.cut.length?`<details><summary>${e.cut.length} option(s) left off the menu</summary><ul>${e.cut.map(r=>`<li>${W(r)}</li>`).join("")}</ul></details>`:"";return`<div class="dec">
      ${e.reply?`<div class="dec-r">reply: ${W(e.reply)}</div>`:""}
      <div class="dec-h">day ${t.dayAt(e.tick)} ${be(t,e.tick)} \xB7 ${e.reply?"answer to an offer":`turn ${e.turn} step ${e.step} \xB7 ${e.left}/${e.budget} pts`} \xB7 ${e.ms} ms${e.invalid?` \xB7 <b>invalid answer${e.raw?`: ${W(e.raw)}`:""}</b>`:""}</div>
      ${n}${a}
      <details><summary>prompt</summary><pre>${W(e.prompt)}</pre></details>
    </div>`}renderMemory(e,t){let n=e.querySelector('[data-body="memory"]');if(!n||n.hidden)return;let a=this.e,r=a.world,o=t.mem,i=t.lastSleep?` <small>\xB7 last sleep ${Math.round(t.lastSleep.q*100)}%</small>`:"",l=o.diary.slice().reverse().map(m=>`<li><small>day ${m.day}</small> ${W(m.text)}</li>`).join(""),c=o.lessons.map(m=>`<li class="${m.whisper?"whisper":""}">${W(m.text)}${m.whisper?" <small>(your whisper)</small>":""}</li>`).join(""),u=[...o.opinions.entries()].reverse().map(([m,b])=>`<li><b>${W(m)}</b> ${W(b.text)}</li>`).join(""),f=[...t.rel.entries()].map(([m,b])=>({o:a.simById(m),r:b})).filter(m=>m.o).sort((m,b)=>b.r.aff-m.r.aff).map(({o:m,r:b})=>`<li class="${m.alive?"":"dead"}"><i style="background:${m.colors.body}"></i>${W(m.name)} <small>${W(pe(t,m))} \xB7 affinity ${Math.round(b.aff)} \xB7 trust ${Math.round(b.trust)}${m.alive?"":" \xB7 dead"}</small></li>`).join(""),h=[...t.places.values()].sort((m,b)=>b.seen-m.seen).map(m=>{let b=r.patches[m.id],M=b.kind==="water"?"":` \xB7 ${m.amount} left`,$=m.toldBy!=null?` \xB7 told by ${W(a.simById(m.toldBy)?.name||"someone")}${m.lie?" <b class='lie'>(a lie)</b>":""}`:"";return`<li>${W(he(b,t))} <small>(${Math.round(b.ax)}, ${Math.round(b.ay)}) \xB7 seen ${W(Ee(a.tick-m.seen))}${M}${$}</small></li>`}).join(""),d=t.log.slice(-40).reverse().map(m=>`<li class="${m.whisper?"whisper":m.imp>=.7?"imp":""}"><small>day ${a.dayAt(m.tick)} ${be(a,m.tick)}</small> ${W(m.text)}</li>`).join(""),p=[...t.biomesSeen].map(m=>Yt[m]).join(", "),y=`
      <h4>Kept after sleeping${i}</h4>
      ${t.whisper?`<p class="whisper">On their mind: \u201C${W(t.whisper.text)}\u201D <small>(your whisper, decided tonight)</small></p>`:""}
      <h5>Diary</h5><ul class="mem">${l||"<li class='hint'>Nothing yet. Notes are written when they sleep at night.</li>"}</ul>
      ${c?`<h5>Lessons</h5><ul class="mem">${c}</ul>`:""}
      ${u?`<h5>Opinions</h5><ul class="mem">${u}</ul>`:""}
      <h4>People</h4><ul class="mem people">${f||"<li class='hint'>Hasn't met anyone yet.</li>"}</ul>
      <h4>Places remembered (${t.places.size}/${_.memoryPlaces})</h4><ul class="mem">${h||"<li>none</li>"}</ul>
      <h4>Raw log, newest first</h4><ul class="mem log">${d}</ul>
      <p class="hint">Land seen: ${W(p||"none")}.</p>`;n._html!==y&&(n._html=y,n.innerHTML=y)}addEvent(e){let t=oe("#tab-events"),n=this.e,a=document.createElement("li");a.className=`ev ev-${e.type}`,a.innerHTML=`<small>day ${n.dayAt(e.tick)} ${be(n,e.tick)}</small> ${W(e.text)}`,a.onclick=()=>{let i=n.sims.find(l=>l.id===e.simId);e.x!=null&&(this.r.cam.x=e.x,this.r.cam.y=e.y,this.r.cam.zoom<3&&(this.r.cam.zoom=3)),i&&this.select(i)};let r=t.querySelector("ul");for(r||(t.innerHTML="<ul class='events'></ul>",r=t.querySelector("ul")),r.prepend(a);r.children.length>200;)r.lastElementChild.remove();let o=document.querySelector('#side nav [data-tab="events"]');this.tab!=="events"&&o.classList.add("ping"),this.tab==="events"&&o.classList.remove("ping")}renderLegend(){let e=Object.entries(le).map(([n,a])=>`<li><i style="background:${a.color}"></i>${W(a.label)} <small>${a.cost} pts \u2192 ${a.yield} ${W(a.item)}${a.regen?`, regrows in ${a.regen} ticks`:", never regrows"}${a.needs?`, needs a ${a.needs}`:""}</small></li>`).join(""),t=Object.values(we).map(n=>`<li>${W(n.label)} <small>${Object.entries(n.needs).map(([a,r])=>`${r} ${a}`).join(" + ")}${n.requires?` (holding ${n.requires})`:""}, ${n.cost} pts</small></li>`).join("");oe("#tab-island").innerHTML=`
      <p class="hint">Seed <b>${W(this.e.world.seed)}</b>. The seed is in the URL, so a link brings back the same island.</p>
      <h4>Resources</h4><ul class="legend"><li><i style="background:#4ec3ff"></i>fresh water <small>spring, pond, stream: 1 pt to drink</small></li>${e}<li><i style="background:#c9b6ff"></i>toadstools <small>look like mushrooms to most</small></li></ul>
      <h4>Crafting</h4><ul class="legend">${t}</ul>
      <h4>Keys</h4><p class="hint">drag pan \xB7 wheel zoom \xB7 space pause \xB7 f follow \xB7 esc deselect</p>`}};var Js=Object.defineProperty,Qs=Object.defineProperties,Vs=Object.getOwnPropertyDescriptors,ot=Object.getOwnPropertySymbols,Bn=Object.prototype.hasOwnProperty,zn=Object.prototype.propertyIsEnumerable,Ct=(s,e)=>(e=Symbol[s])?e:Symbol.for("Symbol."+s),Xs=Math.pow,Pt=(s,e,t)=>e in s?Js(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t,H=(s,e)=>{for(var t in e||(e={}))Bn.call(e,t)&&Pt(s,t,e[t]);if(ot)for(var t of ot(e))zn.call(e,t)&&Pt(s,t,e[t]);return s},ie=(s,e)=>Qs(s,Vs(e)),xn=(s,e)=>{var t={};for(var n in s)Bn.call(s,n)&&e.indexOf(n)<0&&(t[n]=s[n]);if(s!=null&&ot)for(var n of ot(s))e.indexOf(n)<0&&zn.call(s,n)&&(t[n]=s[n]);return t},I=(s,e,t)=>Pt(s,typeof e!="symbol"?e+"":e,t),k=(s,e,t)=>new Promise((n,a)=>{var r=l=>{try{i(t.next(l))}catch(c){a(c)}},o=l=>{try{i(t.throw(l))}catch(c){a(c)}},i=l=>l.done?n(l.value):Promise.resolve(l.value).then(r,o);i((t=t.apply(s,e)).next())}),$e=function(s,e){this[0]=s,this[1]=e},qt=(s,e,t)=>{var n=(o,i,l,c)=>{try{var u=t[o](i),f=(i=u.value)instanceof $e,h=u.done;Promise.resolve(f?i[0]:i).then(d=>f?n(o==="return"?o:"next",i[1]?{done:d.done,value:d.value}:d,l,c):l({value:d,done:h})).catch(d=>n("throw",d,l,c))}catch(d){c(d)}},a=o=>r[o]=i=>new Promise((l,c)=>n(o,i,l,c)),r={};return t=t.apply(s,e),r[Ct("asyncIterator")]=()=>r,a("next"),a("throw"),a("return"),r},Gn=(s,e,t)=>(e=s[Ct("asyncIterator")])?e.call(s):(s=s[Ct("iterator")](),e={},t=(n,a)=>(a=s[n])&&(e[n]=r=>new Promise((o,i,l)=>(r=a.call(s,r),l=r.done,Promise.resolve(r.value).then(c=>o({value:c,done:l}),i)))),t("next"),t("return"),e),Hn={maxFileSize:4*1024*1024*1024-1,shardSize:2*1024*1024*1024},Yn=1179993927,Kn="general.alignment",Zs="split.no",Jn="split.count",ea="split.tensors.count",ta={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},Qn=class extends Error{},na=class{constructor(s){this.bytes=s,I(this,"pos",0),I(this,"view"),this.view=new DataView(s.buffer,s.byteOffset,s.byteLength)}need(s){if(this.pos+s>this.bytes.byteLength)throw new Qn}u32(){this.need(4);let s=this.view.getUint32(this.pos,!0);return this.pos+=4,s}u16(){this.need(2);let s=this.view.getUint16(this.pos,!0);return this.pos+=2,s}u64(){this.need(8);let s=Number(this.view.getBigUint64(this.pos,!0));return this.pos+=8,s}skip(s){this.need(s),this.pos+=s}str(){let s=this.u64();this.need(s);let e=new TextDecoder().decode(this.bytes.subarray(this.pos,this.pos+s));return this.pos+=s,e}skipValue(s){if(s===8)this.skip(this.u64());else if(s===9){let e=this.u32(),t=this.u64();if(e===8||e===9)for(let n=0;n<t;n++)this.skipValue(e);else this.skip(t*this.typeSize(e))}else this.skip(this.typeSize(s))}slice(s){return this.bytes.slice(s,this.pos)}typeSize(s){let e=ta[s];if(e===void 0)throw new Error(`Unknown GGUF type ${s}`);return e}},sa=s=>{let e=new na(s);if(e.u32()!==Yn)throw new Error("Not a GGUF file");let t=e.u32();if(t<2)throw new Error(`Unsupported GGUF version ${t}`);let n=e.u64(),a=e.u64(),r=[],o=32,i=0,l="",c="";for(let h=0;h<a;h++){let d=e.pos,p=e.str(),y=e.u32();p===Kn&&y===4?o=e.u32():p===Jn&&y===2?i=e.u16():p==="general.architecture"&&y===8?l=e.str():p==="general.type"&&y===8?c=e.str():e.skipValue(y),r.push({key:p,raw:e.slice(d)})}let u=[];for(let h=0;h<n;h++){let d=e.pos,p=e.str(),y=e.u32();e.skip(y*8+4);let m=e.slice(d);u.push({name:p,raw:m,offset:e.u64()})}let f=Math.ceil(e.pos/o)*o;return{version:t,splitCount:i,arch:l,type:c,kvs:r,tensors:u,alignment:o,dataStart:f}},Vn=s=>k(void 0,null,function*(){let e=8388608;for(;;){e=Math.min(e,s.size);let t=new Uint8Array(yield s.slice(0,e).arrayBuffer());try{return sa(t)}catch(n){if(!(n instanceof Qn)||e===s.size)throw n;e*=4}}}),aa=s=>k(void 0,null,function*(){let e=yield Vn(s);return{arch:e.arch,type:e.type,splitCount:e.splitCount,tensorNames:e.tensors.map(t=>t.name)}}),ra=class{constructor(){I(this,"parts",[]),I(this,"length",0)}bytes(s){this.parts.push(s),this.length+=s.byteLength}num(s,e,t){let n=new Uint8Array(e);t(new DataView(n.buffer)),this.bytes(n)}u16(s){this.num(s,2,e=>e.setUint16(0,s,!0))}u32(s){this.num(s,4,e=>e.setUint32(0,s,!0))}i32(s){this.num(s,4,e=>e.setInt32(0,s,!0))}u64(s){this.num(s,8,e=>e.setBigUint64(0,BigInt(s),!0))}str(s){let e=new TextEncoder().encode(s);this.u64(e.byteLength),this.bytes(e)}finish(s){let e=Math.ceil(this.length/s)*s,t=new Uint8Array(e),n=0;for(let a of this.parts)t.set(a,n),n+=a.byteLength;return t}},oa=s=>k(void 0,null,function*(){let{maxFileSize:e,shardSize:t}=Hn;if(s.size<e)return[s];let n=yield Vn(s);if(n.splitCount>1)throw new Error("A shard of a split GGUF is bigger than 4GB, please split the model into smaller shards");let{tensors:a,alignment:r,dataStart:o}=n,i=s.size-o,l=[],c=0;a.forEach((d,p)=>{let y=p+1<a.length?a[p+1].offset:i;if(y<d.offset||p===0&&d.offset!==0)throw new Error("GGUF tensors are not stored in order");(l.length===0||y-c>t)&&(l.push([]),c=d.offset),l[l.length-1].push(d)});let u=n.kvs.find(d=>d.key===Kn),f=(s.name||"model").replace(/\.gguf$/i,""),h=d=>String(d).padStart(5,"0");return l.map((d,p)=>{let y=d[0].offset,m=p+1<l.length?l[p+1][0].offset:i,b=p===0?n.kvs.filter(v=>!v.key.startsWith("split.")):u?[u]:[],M=new ra;M.u32(Yn),M.u32(n.version),M.u64(d.length),M.u64(b.length+3);for(let v of b)M.bytes(v.raw);M.str(Zs),M.u32(2),M.u16(p),M.str(Jn),M.u32(2),M.u16(l.length),M.str(ea),M.u32(5),M.i32(a.length);for(let v of d)M.bytes(v.raw),M.u64(v.offset-y);let $=M.finish(r),L=s.slice(o+y,o+m);return new File([$,L],`${f}-${h(p+1)}-of-${h(l.length)}.gguf`)})}),Xn=1,Zn={erro_evt:{name:"erro_evt",structName:"glue_msg_error",className:"GlueMsgError",fields:[{type:"str",name:"message",isNullable:!1}]},load_req:{name:"load_req",structName:"glue_msg_load_req",className:"GlueMsgLoadReq",fields:[{type:"arr_str",name:"model_paths",isNullable:!1},{type:"str",name:"mmproj_path",isNullable:!0},{type:"bool",name:"n_ctx_auto",isNullable:!1},{type:"bool",name:"use_mmap",isNullable:!1},{type:"bool",name:"use_mlock",isNullable:!1},{type:"int",name:"n_gpu_layers",isNullable:!1},{type:"bool",name:"token_embd_on_gpu",isNullable:!0},{type:"int",name:"rpc_mem_max",isNullable:!0},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_threads",isNullable:!1},{type:"str",name:"model_alias",isNullable:!0},{type:"int",name:"log_level",isNullable:!0},{type:"bool",name:"embeddings",isNullable:!0},{type:"bool",name:"offload_kqv",isNullable:!0},{type:"int",name:"n_batch",isNullable:!0},{type:"int",name:"n_ubatch",isNullable:!0},{type:"int",name:"n_parallel",isNullable:!0},{type:"str",name:"pooling_type",isNullable:!0},{type:"str",name:"rope_scaling_type",isNullable:!0},{type:"float",name:"rope_freq_base",isNullable:!0},{type:"float",name:"rope_freq_scale",isNullable:!0},{type:"float",name:"yarn_ext_factor",isNullable:!0},{type:"float",name:"yarn_attn_factor",isNullable:!0},{type:"float",name:"yarn_beta_fast",isNullable:!0},{type:"float",name:"yarn_beta_slow",isNullable:!0},{type:"int",name:"yarn_orig_ctx",isNullable:!0},{type:"str",name:"cache_type_k",isNullable:!0},{type:"str",name:"cache_type_v",isNullable:!0},{type:"bool",name:"kv_unified",isNullable:!0},{type:"bool",name:"flash_attn",isNullable:!0},{type:"bool",name:"swa_full",isNullable:!0},{type:"int",name:"n_ctx_checkpoints",isNullable:!0},{type:"int",name:"checkpoint_min_step",isNullable:!0},{type:"str",name:"chat_template",isNullable:!0},{type:"bool",name:"jinja",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_keys",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_vals",isNullable:!0},{type:"bool",name:"reasoning",isNullable:!0},{type:"int",name:"image_min_tokens",isNullable:!0},{type:"int",name:"image_max_tokens",isNullable:!0},{type:"bool",name:"warmup",isNullable:!0},{type:"bool",name:"no_kv_offload",isNullable:!0},{type:"bool",name:"mmproj_offload",isNullable:!0},{type:"bool",name:"cont_batching",isNullable:!0},{type:"int",name:"n_keep",isNullable:!0},{type:"bool",name:"ctx_shift",isNullable:!0},{type:"bool",name:"cache_idle_slots",isNullable:!0},{type:"int",name:"n_cache_reuse",isNullable:!0},{type:"arr_str",name:"lora_paths",isNullable:!0},{type:"arr_float",name:"lora_scales",isNullable:!0},{type:"bool",name:"lora_init_without_apply",isNullable:!0},{type:"str",name:"spec_draft_model",isNullable:!0},{type:"int",name:"spec_draft_ngl",isNullable:!0},{type:"int",name:"spec_draft_n_max",isNullable:!0},{type:"int",name:"spec_draft_n_min",isNullable:!0},{type:"float",name:"spec_draft_p_min",isNullable:!0},{type:"int",name:"spec_draft_threads",isNullable:!0},{type:"int",name:"spec_draft_threads_batch",isNullable:!0},{type:"str",name:"spec_type",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_n",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_m",isNullable:!0},{type:"int",name:"spec_ngram_simple_min_hits",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_min",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_max",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_match",isNullable:!0},{type:"arr_str",name:"kv_overrides_keys",isNullable:!0},{type:"arr_str",name:"kv_overrides_vals",isNullable:!0},{type:"int",name:"reasoning_budget_tokens",isNullable:!0},{type:"str",name:"reasoning_budget_message",isNullable:!0},{type:"str",name:"reasoning_format",isNullable:!0},{type:"bool",name:"skip_chat_parsing",isNullable:!0},{type:"bool",name:"prefill_assistant",isNullable:!0}]},load_res:{name:"load_res",structName:"glue_msg_load_res",className:"GlueMsgLoadRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"n_rpc_workers",isNullable:!1},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_batch",isNullable:!1},{type:"int",name:"n_ubatch",isNullable:!1},{type:"int",name:"n_vocab",isNullable:!1},{type:"int",name:"n_ctx_train",isNullable:!1},{type:"int",name:"n_embd",isNullable:!1},{type:"int",name:"n_layer",isNullable:!1},{type:"arr_str",name:"metadata_key",isNullable:!1},{type:"arr_str",name:"metadata_val",isNullable:!1},{type:"int",name:"token_bos",isNullable:!1},{type:"int",name:"token_eos",isNullable:!1},{type:"int",name:"token_eot",isNullable:!1},{type:"arr_int",name:"list_tokens_eog",isNullable:!1},{type:"bool",name:"add_bos_token",isNullable:!1},{type:"bool",name:"add_eos_token",isNullable:!1},{type:"bool",name:"has_encoder",isNullable:!1},{type:"int",name:"token_decoder_start",isNullable:!1},{type:"str",name:"media_marker",isNullable:!1},{type:"bool",name:"has_image_input",isNullable:!1},{type:"bool",name:"has_audio_input",isNullable:!1},{type:"bool",name:"has_video_input",isNullable:!1},{type:"bool",name:"has_audio_output",isNullable:!1},{type:"bool",name:"has_chat",isNullable:!1},{type:"bool",name:"has_audio_stream",isNullable:!1},{type:"bool",name:"has_live_asr",isNullable:!1},{type:"bool",name:"has_audio_duplex",isNullable:!1},{type:"int",name:"audio_input_rate",isNullable:!1},{type:"int",name:"audio_output_rate",isNullable:!1},{type:"int",name:"audio_output_channels",isNullable:!1},{type:"arr_str",name:"audio_voices",isNullable:!1}]},cmpl_req:{name:"cmpl_req",structName:"glue_msg_completion_req",className:"GlueMsgCompletionReq",fields:[{type:"bool",name:"is_chat",isNullable:!1},{type:"bool",name:"is_asr",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},cmpl_res:{name:"cmpl_res",structName:"glue_msg_completion_res",className:"GlueMsgCompletionRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},embd_req:{name:"embd_req",structName:"glue_msg_embedding_req",className:"GlueMsgEmbeddingReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},embd_res:{name:"embd_res",structName:"glue_msg_embedding_res",className:"GlueMsgEmbeddingRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rrnk_req:{name:"rrnk_req",structName:"glue_msg_rerank_req",className:"GlueMsgRerankReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rrnk_res:{name:"rrnk_res",structName:"glue_msg_rerank_res",className:"GlueMsgRerankRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},sys1_req:{name:"sys1_req",structName:"glue_msg_systemone_req",className:"GlueMsgSystemoneReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},sys1_res:{name:"sys1_res",structName:"glue_msg_systemone_res",className:"GlueMsgSystemoneRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},tts__req:{name:"tts__req",structName:"glue_msg_tts_req",className:"GlueMsgTtsReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},tts__res:{name:"tts__res",structName:"glue_msg_tts_res",className:"GlueMsgTtsRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtst_req:{name:"rtst_req",structName:"glue_msg_realtime_start_req",className:"GlueMsgRealtimeStartReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rtst_res:{name:"rtst_res",structName:"glue_msg_realtime_start_res",className:"GlueMsgRealtimeStartRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtsd_req:{name:"rtsd_req",structName:"glue_msg_realtime_send_req",className:"GlueMsgRealtimeSendReq",fields:[{type:"int",name:"req_id",isNullable:!1},{type:"str",name:"data_json",isNullable:!1}]},rtsd_res:{name:"rtsd_res",structName:"glue_msg_realtime_send_res",className:"GlueMsgRealtimeSendRes",fields:[{type:"bool",name:"success",isNullable:!1}]},gres_req:{name:"gres_req",structName:"glue_msg_get_result_req",className:"GlueMsgGetResultReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},gres_res:{name:"gres_res",structName:"glue_msg_get_result_res",className:"GlueMsgGetResultRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"bool",name:"has_more",isNullable:!1},{type:"bool",name:"is_error",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"raw",name:"data_raw",isNullable:!1}]},cncl_req:{name:"cncl_req",structName:"glue_msg_cancel_req",className:"GlueMsgCancelReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},cncl_res:{name:"cncl_res",structName:"glue_msg_cancel_res",className:"GlueMsgCancelRes",fields:[{type:"bool",name:"success",isNullable:!1}]},slsv_req:{name:"slsv_req",structName:"glue_msg_slot_save_req",className:"GlueMsgSlotSaveReq",fields:[{type:"int",name:"id_slot",isNullable:!1}]},slsv_res:{name:"slsv_res",structName:"glue_msg_slot_save_res",className:"GlueMsgSlotSaveRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_req:{name:"slrs_req",structName:"glue_msg_slot_restore_req",className:"GlueMsgSlotRestoreReq",fields:[{type:"int",name:"id_slot",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_res:{name:"slrs_res",structName:"glue_msg_slot_restore_res",className:"GlueMsgSlotRestoreRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1}]},tokn_req:{name:"tokn_req",structName:"glue_msg_tokenize_req",className:"GlueMsgTokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},tokn_res:{name:"tokn_res",structName:"glue_msg_tokenize_res",className:"GlueMsgTokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_req:{name:"dtkn_req",structName:"glue_msg_detokenize_req",className:"GlueMsgDetokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_res:{name:"dtkn_res",structName:"glue_msg_detokenize_res",className:"GlueMsgDetokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},tbop_req:{name:"tbop_req",structName:"glue_msg_test_backend_ops_req",className:"GlueMsgTestBackendOpsReq",fields:[{type:"arr_str",name:"args",isNullable:!1}]},tbop_res:{name:"tbop_res",structName:"glue_msg_test_backend_ops_res",className:"GlueMsgTestBackendOpsRes",fields:[{type:"int",name:"retcode",isNullable:!1},{type:"bool",name:"success",isNullable:!1}]}},De=new Uint8Array([71,76,85,69]),Dt=0,ia=1,la=2,ca=3,da=4,ha=5,ua=6,fa=7,pa=8,ma=9,ga=10,es={str:da,int:la,float:ca,bool:ia,raw:ha,arr_str:ma,arr_int:fa,arr_float:pa,arr_bool:ua,arr_raw:ga,null:Dt};function ya(s){let e=0,t=new DataView(s.buffer),n=()=>{let b=t.getUint32(e,!0);return e+=4,b},a=()=>{let b=t.getInt32(e,!0);return e+=4,b},r=()=>{let b=t.getFloat32(e,!0);return e+=4,b},o=()=>n()!==0,i=b=>{let M=b??n(),$=new TextDecoder().decode(s.slice(e,e+M));return e+=M,$},l=()=>{let b=n(),M=s.slice(e,e+b);return e+=b,M},c=b=>{let M=n(),$=new Array(M);for(let L=0;L<M;L++)$[L]=b();return $},u=()=>null,f=b=>{switch(b.type){case"str":return i();case"int":return a();case"float":return r();case"bool":return o();case"raw":return l();case"arr_str":return c(i);case"arr_int":return c(a);case"arr_float":return c(r);case"arr_bool":return c(o);case"arr_raw":return c(l);case"null":return u()}},h=s[0]===De[0]&&s[1]===De[1]&&s[2]===De[2]&&s[3]===De[3];if(e+=4,!h)throw new Error("Invalid magic number");if(n()!==Xn)throw new Error("Invalid version number");let p=i(8),y=Zn[p];if(!y)throw new Error(`Unknown message name: ${p}`);let m={_name:p};for(let b of y.fields){let M=n();if(M===Dt){if(!b.isNullable)throw new Error(`${p}: Expect field ${b.name} to be non-nullable`);m[b.name]=null;continue}if(M!==es[b.type])throw new Error(`${p}: Expect field ${b.name} to have type ${b.type}`);m[b.name]=f(b)}return m}function ba(s){let e=Zn[s._name];if(!e)throw new Error(`Unknown message name: ${s._name}`);let t=[],n=p=>{let y=new ArrayBuffer(4);new DataView(y).setUint32(0,p,!0),t.push(new Uint8Array(y))},a=p=>{let y=new ArrayBuffer(4);new DataView(y).setInt32(0,p,!0),t.push(new Uint8Array(y))},r=p=>{let y=new ArrayBuffer(4);new DataView(y).setFloat32(0,p,!0),t.push(new Uint8Array(y))},o=p=>{n(p?1:0)},i=p=>{let y=new TextEncoder().encode(p);n(y.byteLength),t.push(y)},l=p=>{n(p.byteLength),t.push(p)},c=(p,y)=>{n(p.length);for(let m of p)y(m)},u=()=>{};t.push(De),n(Xn);{let p=new TextEncoder().encode(s._name);t.push(p)}for(let p of e.fields){let y=s[p.name];if(!p.isNullable&&y==null)throw new Error(`${s._name}: Expect field ${p.name} to be non-nullable`);if(y==null){n(Dt);continue}switch(n(es[p.type]),p.type){case"str":i(y);break;case"int":a(y);break;case"float":r(y);break;case"bool":o(y);break;case"raw":l(y);break;case"arr_str":c(y,i);break;case"arr_int":c(y,a);break;case"arr_float":c(y,r);break;case"arr_bool":c(y,o);break;case"arr_raw":c(y,l);break;case"null":u();break}}let f=t.reduce((p,y)=>p+y.byteLength,0),h=new Uint8Array(f),d=0;for(let p of t)h.set(p,d),d+=p.byteLength;return h}var fo=new TextDecoder,Mn=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,$n=s=>{let e=s.match(Mn);return e?{baseURL:s.replace(Mn,""),current:parseInt(e[1]),total:parseInt(e[2])}:{baseURL:s,current:1,total:1}},wa=s=>{s.every(t=>!!t.name)&&s.length>1&&s.sort((n,a)=>{let r=$n(n.name),o=$n(a.name);return r.current-o.current})},_a=s=>new Promise(e=>setTimeout(e,s)),Sn=s=>typeof document>"u"?new URL(s,self.location.href).href:new URL(s,document.baseURI).href,An=(s,e)=>Array(Math.max(e-String(s).length+1,0)).join("0")+s,xt=s=>s.reduce((e,t)=>e+t,0),lt=s=>!!s?.startsWith,ts="mmproj.gguf",ns="draft.gguf",En=s=>k(void 0,null,function*(){let e;try{e=yield aa(s)}catch{return{role:"model"}}if(e.arch==="clip")return{role:"mmproj"};if(e.type==="adapter")return{role:"lora"};if(e.arch==="dflash")return{role:"draft",spec_type:"draft-dflash"};if(e.arch==="eagle3")return{role:"draft",spec_type:"draft-eagle3"};if(e.splitCount<=1){let t=new Set,n=new Set;for(let a of e.tensorNames){let r=a.match(/^blk\.(\d+)\.(nextn\.)?/);r&&(t.add(r[1]),r[2]&&n.add(r[1]))}if(n.size>0&&[...t].every(a=>n.has(a)))return{role:"draft",spec_type:"draft-mtp"}}return{role:"model"}}),va=(s,e,...t)=>k(void 0,[s,e,...t],function*(n,a,r=[]){let o=[],i=null,l=null,c=[...r],u=(m,b)=>{if(l)throw new Error("More than one speculative draft model is given");l={blob:m,spec_type:b}};if(a){let m=yield En(a);u(a,m.role==="draft"?m.spec_type:"draft-simple")}for(let m of n){let b=yield En(m);if(b.role==="mmproj"){if(i)throw new Error("More than one mmproj file is given");i=m}else b.role==="lora"?c.push(m):b.role==="draft"?u(m,b.spec_type):o.push(m)}if(o.length===0)throw new Error("No model file is given");o.length===1&&o.splice(0,1,...yield oa(o[0])),wa(o);let f=o.map((m,b)=>({blob:m,name:`model-${An(b+1,5)}-of-${An(o.length,5)}.gguf`})),h=i?{blob:i,name:ts}:null,d=l,p=d?{blob:d.blob,name:ns,spec_type:d.spec_type}:null,y=c.map((m,b)=>({blob:m,name:`lora-${b+1}.gguf`}));return{llm:f,mmproj:h,draft:p,loras:y,all:[...f,...h?[h]:[],...p?[{blob:p.blob,name:p.name}]:[],...y]}}),Rn=()=>(s=>k(void 0,null,function*(){try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(s)}catch{return!1}}))(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11])),ka=()=>k(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11]))}),xa=()=>k(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}),it=()=>!!WebAssembly.Suspending,Nn=()=>!!navigator.gpu,ss=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11])),Ma=()=>k(void 0,null,function*(){if(!(yield ka()))throw new Error("WebAssembly runtime does not support exception handling");if(!(yield xa()))throw new Error("WebAssembly runtime does not support SIMD")}),Mt=()=>!!navigator.userAgent.match(/Firefox\/([0-9\.]+)(?:\s|$)/),$a=/^.*\.gguf(?:\?.*)?$/,Sa=s=>$a.test(s),as=()=>!!navigator.userAgent.match(/Version\/([0-9\._]+).*Mobile.*Safari.*/),rs=s=>{let e=URL.createObjectURL(lt(s)?new Blob([s],{type:"text/javascript"}):s);return new Worker(e,{type:"module"})},Aa=s=>(...e)=>{let t=[],n,a;return t.push(new Promise((r,o)=>{n=r,a=o})),s(...e,(r,o,i)=>{if(i){a(i);return}n([r,o]),t.push(new Promise((l,c)=>{n=l,a=c}))}),(function(){return qt(this,null,function*(){let r;for(let o=0,i=!1;!i;o++)[r,i]=yield new $e(t[o]),delete t[o],r!==void 0&&(yield r)})})()},rt=s=>it()||s,Ea=()=>!it()||!ss(),In=16,Tn={autoMinSize:2.5*1024*1024*1024,mainMemMax:3584},$t="b12637-0b51bb2",Ra=`// Start the main llama.cpp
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
`,Na=`let accessHandle;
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
`,Ia=`// Firefox resolves WebGPU promises (onSubmittedWorkDone, mapAsync) only on a 100 ms timer: https://bugzilla.mozilla.org/show_bug.cgi?id=1870699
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
`,Cn=`// transport for ggml-rpc between wasm instances, see cpp/wllama-rpc-transport.cpp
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
`,os=new WeakMap,Ta=s=>os.get(s),Ca=class{isSupported(){var s;return typeof navigator<"u"&&"storage"in navigator&&!!((s=navigator.storage)!=null&&s.getDirectory)}read(s){return k(this,null,function*(){try{let n=yield(yield(yield st()).getFileHandle(s)).getFile();return os.set(n,[is,s]),n}catch{return null}})}write(s,e,t,n=0){return k(this,null,function*(){let a=yield Pn(s,n),r=e.getReader();try{for(;;){let{done:o,value:i}=yield r.read();if(o)break;yield a.write(i)}}finally{yield a.close()}})}canWriteAt(){return!0}openWriter(s,e){return k(this,null,function*(){let t=yield Pn(s,e),n=Promise.resolve(),a=r=>n=n.then(r,r);return{write:(r,o)=>a(()=>t.writeAt(r,o)),close:()=>a(()=>t.close())}})}getSize(s){return k(this,null,function*(){try{return(yield(yield(yield st()).getFileHandle(s)).getFile()).size}catch{return-1}})}list(){return k(this,null,function*(){let s=yield st(),e=[];try{for(var t=Gn(s.entries()),n,a,r;n=!(a=yield t.next()).done;n=!1){let[o,i]=a.value;if(i.kind==="file"){let l=yield i.getFile();e.push({key:o,size:l.size})}}}catch(o){r=[o]}finally{try{n&&(a=t.return)&&(yield a.call(t))}finally{if(r)throw r[0]}}return e})}delete(s){return k(this,null,function*(){try{yield(yield st()).removeEntry(s)}catch(e){if(e?.name!=="NotFoundError")throw e}})}},is="cache";function st(){return k(this,null,function*(){return(yield navigator.storage.getDirectory()).getDirectoryHandle(is,{create:!0})})}function Pn(s,e){return k(this,null,function*(){let t=rs(Na),n,a;t.onmessage=o=>{o.data.ok?n(null):o.data.err&&a(o.data.err)},t.onerror=o=>{var i;return a?.((i=o.message)!=null?i:o)};let r=o=>new Promise((i,l)=>{n=i,a=l,t.postMessage(o,as()?void 0:{transfer:"buf"in o&&o.buf?[o.buf.buffer]:[]})});return yield r({action:"open",filename:s,offset:e}),{write:o=>r({action:"write",buf:o}),writeAt:(o,i)=>r({action:"write-at",buf:i,pos:o}),close:()=>k(this,null,function*(){yield r({action:"close"}),t.terminate()})}})}var Pa="fs.read_req",Fn="wllama_js",Fa=`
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
`,St=class{constructor(s,e,t,n){I(this,"resources"),I(this,"logger"),I(this,"suppressNativeLog"),I(this,"taskQueue",[]),I(this,"taskId",1),I(this,"resultQueue",[]),I(this,"busy",!1),I(this,"exited",!1),I(this,"exitCtrl",new AbortController),I(this,"worker"),I(this,"multiThread"),I(this,"nbThread"),I(this,"useAsyncFile"),I(this,"fileBlobs",new Map),this.resources=s,this.nbThread=e,this.multiThread=e>0,this.logger=n,this.suppressNativeLog=t,this.useAsyncFile=rt(s.compat)}compileWasm(){return k(this,null,function*(){let s=this.resources.wasmPath,e=()=>fetch(s,{credentials:"same-origin",signal:this.exitCtrl.signal});if(typeof WebAssembly.compileStreaming=="function")try{return yield WebAssembly.compileStreaming(e())}catch(n){this.throwIfExited(),this.logger.warn(`wasm streaming compile failed: ${n}; falling back to ArrayBuffer instantiation`)}let t=yield e();if(!t.ok)throw new Error(`Failed to fetch wasm from ${s}`);return yield WebAssembly.compile(yield t.arrayBuffer())})}getModuleCode(s){return k(this,null,function*(){let e;if(this.resources.jsPath)if(this.resources.jsPath.code)e=this.resources.jsPath.code;else if(lt(this.resources.jsPath)){let t=yield fetch(this.resources.jsPath,{signal:this.exitCtrl.signal});if(!t.ok)throw new Error(`Failed to fetch worker code from ${this.resources.jsPath}`);e=yield t.text()}else throw new Error("No JS code provided for worker");else return this.getEmbeddedModuleCode(s);return e.includes("var Module")?e:(this.logger.warn('The worker JS has no emscripten code, using the JS embedded in the wasm file. The "worker" option of setCompat() is no longer needed.'),this.getEmbeddedModuleCode(s))})}getEmbeddedModuleCode(s){let e=WebAssembly.Module.customSections(s,Fn);if(e.length===0)throw new Error(`The wasm file "${this.resources.wasmPath}" does not contain the JS code ("${Fn}" section). Make sure the wasm file comes from the same version of wllama.`);return new TextDecoder().decode(e[0])}throwIfExited(){if(this.exited)throw new q("The model was unloaded","model_not_loaded")}moduleInit(s,e){return k(this,null,function*(){let t,n;try{t=yield this.compileWasm(),n=Fa+(yield this.getModuleCode(t))}catch(c){throw this.throwIfExited(),c}this.throwIfExited(),this.resources.noWebGPU&&(n='try{Object.defineProperty(WorkerNavigator.prototype,"gpu",{get:()=>({requestAdapter:async()=>null})});}catch(e){}'+n);let a=n.replace("var Module","var ___Module"),r={pathConfig:{"wllama.wasm":this.resources.wasmPath},nbThread:this.nbThread,compat:this.resources.compat},o=[`const RUN_OPTIONS = ${JSON.stringify(r)};`,Ia,`function wModuleInit() { ${a}; return Module; }`,Cn,Ra].join(`;

`);this.worker=rs(o),this.worker.onmessage=this.onRecvMsg.bind(this),this.worker.onerror=this.logger.error;let i=yield this.pushTask({verb:"module.init",args:[new Blob([Cn,`;
`,n],{type:"text/javascript"}),this.useAsyncFile,t,e],callbackId:this.taskId++}),l=[];for(let c of s){let u=!this.useAsyncFile,f=yield this.fileAlloc(c.name,c.blob.size,u,this.useAsyncFile?Ta(c.blob):void 0);l.push(H({id:f},c)),this.useAsyncFile&&this.fileBlobs.set(c.name,c.blob)}return this.useAsyncFile||(yield Promise.all(l.map(c=>this.fileWrite(c.id,c.blob)))),i})}wllamaStart(){return k(this,null,function*(){let s=yield this.pushTask({verb:"wllama.start",args:[],callbackId:this.taskId++});return this.parseResult(s)})}wllamaAction(s,e){return k(this,null,function*(){let t=ba(e),n=yield this.pushTask({verb:"wllama.action",args:[s,t],callbackId:this.taskId++}),a=ya(n);if(a._name==="erro_evt")throw new q(a.message,"inference_error");return a})}wllamaExit(){return k(this,null,function*(){this.worker&&this.worker.terminate(),this.exited=!0,this.exitCtrl.abort(),this.rejectAll(new q("The model was unloaded","model_not_loaded"))})}rpcServe(s,e){return k(this,null,function*(){yield this.pushTask({verb:"rpc.serve",args:[s,e],callbackId:this.taskId++})})}wllamaDebug(){return k(this,null,function*(){let s=yield this.pushTask({verb:"wllama.debug",args:[],callbackId:this.taskId++});return JSON.parse(s)})}fileAlloc(s,e,t,n){return k(this,null,function*(){return(yield this.pushTask({verb:"fs.alloc",args:[s,e,t,n],callbackId:this.taskId++})).fileId})}fileWrite(s,e){return k(this,null,function*(){let t=e.stream().getReader(),n=0;for(;;){let{done:a,value:r}=yield t.read();if(a)break;let o=r.byteLength;yield this.pushTask({verb:"fs.write",args:[s,r,n],callbackId:this.taskId++},[r.buffer]),n+=o}})}fileReadResponse(s,e,t){return k(this,null,function*(){var n;try{let a=this.fileBlobs.get(s);if(!a)throw new Error(`blob not found for name="${s}"`);let o=yield a.slice(e,e+t).arrayBuffer();this.worker.postMessage({verb:"fs.read_res",args:[o]},{transfer:[o]})}catch(a){this.logger.error("fileReadResponse failed, terminating worker:",a),(n=this.worker)==null||n.terminate(),this.worker=void 0,this.abort(`File read failed: ${a}`,a.stack||"")}})}parseResult(s){let e=JSON.parse(s);if(e&&e.error)throw new Wn("Unknown error, please see console.log","");return e}pushTask(s,e){return new Promise((t,n)=>{if(this.exited){n(new q("The model was unloaded","model_not_loaded"));return}this.taskQueue.push({resolve:t,reject:n,param:s,buffers:e}),this.runTaskLoop()})}runTaskLoop(){return k(this,null,function*(){var s;if(!this.busy){for(this.busy=!0;;){let e=this.taskQueue.shift();if(!e)break;this.resultQueue.push(e),this.worker.postMessage(e.param,as()?void 0:{transfer:(s=e.buffers)!=null?s:[]})}this.busy=!1}})}onRecvMsg(s){if(!s.data)return;let{verb:e,args:t}=s.data;if(e&&e.startsWith("console.")){if(this.suppressNativeLog)return;e.endsWith("debug")&&this.logger.debug(...t),e.endsWith("log")&&this.logger.log(...t),e.endsWith("warn")&&this.logger.warn(...t),e.endsWith("error")&&this.logger.error(...t);return}else if(e==="signal.abort"){let[o,i,l,c]=t;c&&this.logger.error(c);let u="",f=String(i).replace("Build with -sASSERTIONS for more info.","");o==="abort"?(f=`(ABORT) ${f}`,u=l.replace(/\|/g,`
`)):o==="exception"&&(u=l),this.logger.error(`Stack trace (${o}):
`+u),this.abort(f,u);return}if(e===Pa){let[o,i,l]=t;this.fileReadResponse(o,i,l).catch(()=>{});return}let{callbackId:n,result:a,err:r}=s.data;if(n){let o=this.resultQueue.findIndex(i=>i.param.callbackId===n);if(o!==-1){let i=this.resultQueue.splice(o,1)[0];r?i.reject(r):i.resolve(a)}else this.logger.error(`Cannot find waiting task with callbackId = ${n}`)}}abort(s,e){this.rejectAll(new Wn(s.length==0?"(unknown error)":s,e))}rejectAll(s){for(;this.resultQueue.length>0;){let e=this.resultQueue.pop();if(!e)break;e.reject(s)}for(;this.taskQueue.length>0;){let e=this.taskQueue.pop();if(!e)break;e.reject(s)}}},Ft="https://huggingface.co",La=["Q4_K_M","Q8_0"];function Oa(s,e){return k(this,null,function*(){var t;let n=`${Ft}/api/models/${s}/tree/main?recursive=true`,a={Accept:"application/json"};e&&(a.Authorization=`Bearer ${e}`);let r=yield fetch(n,{headers:a});if(!r.ok){let o=r.statusText;try{o=(t=(yield r.json()).error)!=null?t:o}catch{}throw new Error(`HF API error (${r.status}): ${o}`)}return r.json()})}function At(s,e){let t=e.match(/^(.+)-(\d{5})-of-(\d{5})\.gguf$/i);if(!t)return e;let n=`${t[1]}-00001-of-${t[3]}.gguf`;return s.some(a=>a.path===n)?n:e}function Ln(s,e,t){let n=s.filter(a=>{if(a.type!=="file"||!a.path.toLowerCase().endsWith(".gguf"))return!1;let r=a.path.toLowerCase().includes("mmproj");return t?r:!r});if(n.length===0)return null;if(e){let a=e.toUpperCase(),r=n.find(o=>o.path.toUpperCase().includes(a));return r?At(n,r.path):null}for(let a of La){let r=n.find(o=>o.path.toUpperCase().includes(a));if(r)return At(n,r.path)}return At(n,n[0].path)}function qa(s){return k(this,null,function*(){let{repo:e,file:t,quant:n,mmprojFile:a,mmprojQuant:r,hfToken:o}=s,i=yield Oa(e,o),l=t??Ln(i,n,!1);if(!l)throw new Error(`No GGUF file found in repo "${e}"`);let c={url:`${Ft}/${e}/resolve/main/${l}`};if(a||r!==void 0){let u=a??Ln(i,r,!0);u&&(c.mmprojUrl=`${Ft}/${e}/resolve/main/${u}`)}if(o){let u=new URLSearchParams({token:o});c.url+=`?${u}`,c.mmprojUrl&&(c.mmprojUrl+=`?${u}`)}return c})}function Da(s,e){return k(this,null,function*(){if(!s.includes("/resolve/"))return;let t=s.replace("/resolve/","/raw/");try{let a=(yield fetch(t,{headers:e}).then(r=>r.text())).match(/^oid sha256:([0-9a-f]{64})$/m);return a?a[1]:void 0}catch{return}})}function Et(s){return{algorithm:"SHA-256",value:s}}var Ua=class{isSupported(){var s;return typeof navigator<"u"&&typeof((s=navigator.crossOriginStorage)==null?void 0:s.getFileHandle)=="function"}read(s){return k(this,null,function*(){try{return(yield navigator.crossOriginStorage.getFileHandle(Et(s))).getFile()}catch{return null}})}write(s,e){return k(this,null,function*(){let n=yield(yield navigator.crossOriginStorage.getFileHandle(Et(s),{create:!0,origins:"*"})).createWritable(),a=e.getReader();try{for(;;){let{done:r,value:o}=yield a.read();if(r)break;yield n.write(o)}}finally{yield n.close()}})}getSize(s){return k(this,null,function*(){try{return(yield(yield navigator.crossOriginStorage.getFileHandle(Et(s))).getFile()).size}catch{return-1}})}list(){return k(this,null,function*(){throw new Error("not implemented")})}delete(s){return k(this,null,function*(){throw new Error("not implemented")})}},ja=class{constructor(){I(this,"cos",new Ua),I(this,"priv",new Ca)}isSupported(){return this.priv.isSupported()}read(s,e){return k(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let t=yield this.cos.read(e.sha256);if(t)return t}return this.priv.read(s)})}write(s,e,t,n=0){return k(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){if(n>0)throw new Error("COS backend cannot write at an offset");yield this.cos.write(t.sha256,e)}else yield this.priv.write(s,e,void 0,n)})}canWriteAt(s){return!(s?.sha256&&this.cos.isSupported())}openWriter(s,e,t){if(!this.canWriteAt(t))throw new Error("COS backend cannot write at an offset");return this.priv.openWriter(s,e)}getSize(s,e){return k(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let t=yield this.cos.getSize(e.sha256);if(t!==-1)return t}return this.priv.getSize(s)})}list(){return k(this,null,function*(){return this.priv.list()})}delete(s){return k(this,null,function*(){return this.priv.delete(s)})}},me="__metadata__",qe="__partial__",Wa=5,Ba=4,Rt={partsMinSize:64*1024*1024,partSize:32*1024*1024,savePrefixEvery:256*1024*1024},za="polyfill_for_older_version";function Nt(s){if(s&&s.sha256)return{sha256:s.sha256}}var Ut=class{constructor(s=[new ja]){I(this,"sb");for(let e of s)if(e.isSupported()){this.sb=e;return}throw new Error("No supported storage backend found")}getNameFromURL(s){return k(this,null,function*(){return Tt(s,"")})}write(s,e,t){return k(this,null,function*(){yield this.sb.write(s,e),yield this.writeMetadata(s,t)})}download(s){return k(this,arguments,function*(e,t={}){var n,a,r,o,i,l,c,u,f,h,d,p,y,m,b,M;let $=yield Tt(e,""),L=yield Da(e,(n=t.headers)!=null?n:{}),v=L?{sha256:L}:void 0,E=(o=(r=(a=this.sb).canWriteAt)==null?void 0:r.call(a,v))!=null?o:!1,S=0,K="",g=yield this.sb.getSize($,v);if(g!==-1){let A=yield this.readMetadata($);if(A?.originalURL===e&&A.originalSize===g){let Y=H(H({},A),(i=t.metadataAdditional)!=null?i:{});JSON.stringify(Y)!==JSON.stringify(A)&&(yield this.writeMetadata($,Y));return}let T=A?null:yield this.readMetadata(`${qe}${$}`),z=Math.min((l=T?.contiguous)!=null?l:g,g);if(E&&T?.originalURL===e&&Un(T.etag)&&z<T.originalSize)S=z,K=T.etag;else{let Y=yield fetch(e,H({method:"HEAD"},t.headers?{headers:t.headers}:{})),V=parseInt((c=Y.headers.get("content-length"))!=null?c:"0",10),X=Dn(Y.headers.get("etag")),te=T?.contiguous===void 0||T.contiguous===V;if(V>0&&V===g&&te){yield this.writeMetadata($,H({originalURL:e,originalSize:V,etag:X,sha256:L},(u=t.metadataAdditional)!=null?u:{}));return}yield this.sb.delete($),yield this.sb.delete(`${me}${$}`)}}let x=(f=t.retries)!=null?f:Wa,N=t.progressCallback,P=0,C=0,O=0,U=S,G=S>0,B=S,j=E,w=qn(t.headers);for(;;){let A=!1;try{let T=yield fetch(e,H({headers:H(H({},w),S>0||j?{Range:`bytes=${S}-`}:{})},t.signal?{signal:t.signal}:{}));if(T.status===416&&S>0){S=0,G=!1;continue}if(!T.ok||!T.body)throw new On(`Failed to fetch ${e}: HTTP ${T.status}`);let z=(h=T.headers.get("etag"))!=null?h:"",Y=It(T);if(S>0){if(!(T.status===206&&z===K&&Y?.start===S)&&(S=0,G=!1,T.status===206)){yield T.body.cancel();continue}}else if(T.status===206&&!Y){if(yield T.body.cancel(),!j)throw new Error(`A partial response that cannot be checked: ${e}`);j=!1;continue}else if(T.status===206&&Y&&Y.start!==0)throw yield T.body.cancel(),new Error(`Wrong range from the server: ${e}`);K=z,P=T.status===206?(d=Y?.total)!=null?d:0:parseInt((p=T.headers.get("content-length"))!=null?p:"0",10),G=E&&Un(K)&&P>0,G&&S===0&&(yield this.sb.delete($),yield this.writeMetadata(`${qe}${$}`,{originalURL:e,originalSize:P,etag:K})),C=S;let V=(y=t.connections)!=null?y:Ba;if(G&&T.status===206&&V>1&&P-S>=Rt.partsMinSize&&this.sb.openWriter){let J=0;if(yield this.downloadParts({url:e,fileKey:$,hint:v,response:T,offset:S,total:P,etag:K,connections:V,options:t,onBytes:ge=>{C+=ge;let ye=Date.now();N&&ye-J>100&&(J=ye,N({loaded:C,total:P}))},onPrefix:ge=>B=ge}),N?.({loaded:C,total:P}),C<P)throw new Error(`Incomplete download: ${C} of ${P} bytes`);break}let X=0,te=new TransformStream({transform(J,ge){if(C+=J.byteLength,N){let ye=Date.now();ye-X>100&&(X=ye,N({loaded:C,total:P}))}ge.enqueue(J)},flush(){N?.({loaded:C,total:P||C})}});if(A=!0,yield this.sb.write($,T.body.pipeThrough(te),v,S),P>0&&C<P)throw new Error(`Incomplete download: ${C} of ${P} bytes`);break}catch(T){if(T instanceof On||((m=t.signal)==null?void 0:m.aborted)||T?.name==="QuotaExceededError"||T?.name==="NoModificationAllowedError")throw T;let Y=G?yield this.sb.getSize($,v):0,V=Math.min(Y,A?C:B);if(B=V,V>U?(O=0,U=V):O++,x===0||O>x)throw T;S=Math.max(V,0),O>0&&(yield _a(1e3*Xs(2,O-1)),(b=t.signal)==null||b.throwIfAborted())}}let R=H({originalURL:e,originalSize:P||C,etag:Dn(K)},(M=t.metadataAdditional)!=null?M:{});L&&(R.sha256=L),yield this.writeMetadata($,R),yield this.sb.delete(`${me}${qe}${$}`)})}downloadParts(s){return k(this,null,function*(){var e,t,n,a;let{url:r,fileKey:o,offset:i,total:l,etag:c}=s,u=Rt.partSize,f=Math.ceil((l-i)/u),h=C=>[i+C*u,Math.min(l,i+(C+1)*u)],d=Promise.resolve(),p=C=>d=d.then(()=>this.writeMetadata(`${qe}${o}`,{originalURL:r,originalSize:l,etag:c,contiguous:C}));yield p(i),s.onPrefix(i);let y=yield this.sb.openWriter(o,i,s.hint),m=new AbortController,b=()=>m.abort();(e=s.options.signal)==null||e.addEventListener("abort",b);let M=new Array(f).fill(!1),$=0,L=i,v=C=>k(this,null,function*(){for(M[C]=!0;$<f&&M[$];)$++;let O=Math.min(l,i+$*u);s.onPrefix(O),O-L>=Rt.savePrefixEvery&&(L=O,yield p(O))}),E=(C,O,U)=>k(this,null,function*(){let G=C.getReader(),B=()=>G.cancel().catch(()=>{});m.signal.addEventListener("abort",B);let j=O;try{for(;j<U;){let{done:w,value:R}=yield G.read();if(w&&m.signal.aborted)throw new DOMException("Aborted","AbortError");if(w)throw new Error(`Incomplete part: ${j} of ${U} bytes`);let A=Math.min(R.byteLength,U-j);yield y.write(j,R.subarray(0,A)),j+=A,s.onBytes(A)}}finally{m.signal.removeEventListener("abort",B),G.cancel().catch(()=>{})}}),S=1,K=()=>k(this,null,function*(){for(var C,O,U,G;S<f;){let B=S++,[j,w]=h(B),R=yield fetch(r,{headers:ie(H({},qn(s.options.headers)),{Range:`bytes=${j}-${w-1}`}),signal:m.signal});if(R.status!==206||!R.body||((C=R.headers.get("etag"))!=null?C:"")!==c||((O=It(R))==null?void 0:O.start)!==j||((U=It(R))==null?void 0:U.total)!==l)throw(G=R.body)==null||G.cancel().catch(()=>{}),new Error(`The file changed on the server or the range is not supported: ${r}`);yield E(R.body,j,w),yield v(B)}}),x=[k(this,null,function*(){yield E(s.response.body,...h(0)),yield v(0),yield K()}),...Array.from({length:s.connections-1},K)].map(C=>C.catch(O=>{throw m.abort(),O})),N=yield Promise.allSettled(x);(t=s.options.signal)==null||t.removeEventListener("abort",b),yield y.close();let P=N.flatMap(C=>C.status==="rejected"?[C.reason]:[]);if(P.length>0)throw(n=s.options.signal)!=null&&n.aborted?s.options.signal.reason:(a=P.find(C=>C?.name!=="AbortError"))!=null?a:P[0]})}open(s){return k(this,null,function*(){let e=Nt(yield this.getMetadata(s)),t=yield this.sb.read(s,e);if(t)return t;let n=yield Tt(s,""),a=Nt(yield this.getMetadata(n));return this.sb.read(n,a)})}getSize(s){return k(this,null,function*(){let e=Nt(yield this.getMetadata(s));return this.sb.getSize(s,e)})}getMetadata(s){return k(this,null,function*(){let e=yield this.readMetadata(s);if(e)return e;let t=yield this.sb.getSize(s);return t>0?{etag:za,originalSize:t,originalURL:""}:null})}readMetadata(s){return k(this,null,function*(){let e=yield this.sb.read(`${me}${s}`);if(!e)return null;try{return yield new Response(e).json()}catch{return null}})}list(){return k(this,null,function*(){let s=yield this.sb.list(),e={};for(let{key:n}of s)if(n.startsWith(me)){let a=yield this.sb.read(n);if(a){let r=yield new Response(a).json().catch(()=>null);e[n.slice(me.length)]=r}}let t=[];for(let{key:n,size:a}of s)n.startsWith(me)||t.push({name:n,size:a,metadata:e[n]||{originalSize:a,originalURL:"",etag:""}});return t})}clear(){return k(this,null,function*(){yield this.deleteMany(()=>!0)})}delete(s){return k(this,null,function*(){let e=yield this.getNameFromURL(s);yield this.deleteMany(t=>t.name===s||t.name===e)})}deleteMany(s){return k(this,null,function*(){let e=yield this.list();for(let t of e)s(t)&&(yield this.sb.delete(t.name),yield this.sb.delete(`${me}${t.name}`),yield this.sb.delete(`${me}${qe}${t.name}`))})}writeMetadata(s,e){return k(this,null,function*(){let t=new Blob([JSON.stringify(e)],{type:"text/plain"});yield this.sb.write(`${me}${s}`,t.stream())})}},ls=Ut,On=class extends Error{};function qn(s){return Object.fromEntries(Object.entries(s??{}).filter(([e])=>e.toLowerCase()!=="range"))}function Dn(s){return(s||"").replace(/[^A-Za-z0-9]/g,"")}function Un(s){return!!s&&!s.startsWith("W/")}function It(s){var e;let t=/^bytes (\d+)-\d+\/(\d+|\*)$/.exec((e=s.headers.get("content-range"))!=null?e:"");return t?{start:parseInt(t[1],10),total:t[2]==="*"?0:parseInt(t[2],10)}:null}function Tt(s,e){return k(this,null,function*(){let t=yield crypto.subtle.digest("SHA-1",new TextEncoder().encode(s)),a=Array.from(new Uint8Array(t)).map(r=>r.toString(16).padStart(2,"0")).join("");return`${e}${a}_${s.split("/").pop()}`})}var Ga=3;var Lt=class{constructor(s,e,t,n,a={}){I(this,"modelManager"),I(this,"url"),I(this,"mmprojUrl"),I(this,"draftUrl"),I(this,"loraUrls"),I(this,"size"),I(this,"files");var r;this.modelManager=s,this.url=e,this.mmprojUrl=t,this.draftUrl=a.draftUrl,this.loraUrls=(r=a.loraUrls)!=null?r:[],n?(this.files=this.getAllFiles(n),this.size=xt(this.files.map(o=>o.metadata.originalSize))):(this.files=[],this.size=0)}open(){return k(this,null,function*(){if(this.size===-1)throw new q("Model is deleted from the cache; Call ModelManager.downloadModel to re-download the model","load_error");let s=[];for(let e of this.files){let t=yield this.modelManager.cacheManager.open(e.name);if(!t)throw new Error(`Failed to open file ${e.name}; Hint: the model may be invalid, please refresh it`);s.push(t)}return s})}validate(){let s=this.getAllUrls().length;if(this.size===-1)return"deleted";if(this.size<16||this.files.length!==s)return"invalid";for(let e of this.files)if(!e.metadata||e.metadata.originalSize!==e.size)return"invalid";return"valid"}refresh(){return k(this,arguments,function*(s={}){var e;let t=this.getAllUrls(),n=t.map((c,u)=>({url:c,index:u}));this.modelManager.logger.debug("Downloading model files:",t);let a=(e=this.modelManager.params.parallelDownloads)!=null?e:Ga,r=yield this.getTotalDownloadSize(t),o=[],i=()=>k(this,null,function*(){for(;n.length>0;){let c=n.shift();if(!c)break;yield this.modelManager.cacheManager.download(c.url,ie(H({},s),{metadataAdditional:{originalURL:c.url,mmprojURL:this.mmprojUrl,draftURL:this.draftUrl,loraURLs:this.loraUrls.length?this.loraUrls:void 0},progressCallback:({loaded:u})=>{var f;o[c.index]=u,(f=s.progressCallback)==null||f.call(s,{loaded:xt(o),total:r})}}))}}),l=[];for(let c=0;c<a;c++)l.push(i()),o.push(0);if(yield Promise.all(l),this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),this.files.length!==t.length)throw new Error(`Model file not found after download: ${this.url}`);this.size=this.files.reduce((c,u)=>c+u.metadata.originalSize,0)})}remove(){return k(this,null,function*(){this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),yield this.modelManager.cacheManager.deleteMany(s=>!!this.files.find(e=>e.name===s.name)),this.size=-1})}getAllUrls(){let s=[...cs.parseModelUrl(this.url)];return this.mmprojUrl&&s.push(this.mmprojUrl),this.draftUrl&&s.push(this.draftUrl),s.push(...this.loraUrls),[...new Set(s)]}getAllFiles(s){let e=[];for(let t of this.getAllUrls()){let n=s.find(a=>a.metadata.originalURL===t);n&&e.push(n)}return e}getTotalDownloadSize(s){return k(this,null,function*(){let t=(yield Promise.all(s.map(n=>fetch(n,{method:"HEAD"})))).map(n=>Number(n.headers.get("content-length")||"0"));return xt(t)})}},cs=class ds{constructor(e={}){I(this,"cacheManager"),I(this,"params"),I(this,"logger"),this.cacheManager=e.cacheManager||new ls,this.params=e,this.logger=e.logger||console}static parseModelUrl(e){var t;if(Array.isArray(e))return e;let n=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,a=e.match(/\.gguf(\?.*)?$/),r=(t=a?.[1])!=null?t:"",o=e.match(n);if(!o)return[e];let i=e.replace(n,""),l=o[2];return Array.from({length:Number(l)},(u,f)=>(f+1).toString().padStart(5,"0")).map(u=>`${i}-${u}-of-${l}.gguf${r}`)}getModels(){return k(this,arguments,function*(e={}){var t;let n=yield this.cacheManager.list(),a=[];for(let r of n){if(!r.metadata.originalURL)continue;let o=ds.parseModelUrl(r.metadata.originalURL),i=r.metadata.mmprojURL,l=o.length===1||o[0]===r.metadata.originalURL,c=r.metadata.originalURL===r.metadata.draftURL||!!((t=r.metadata.loraURLs)!=null&&t.includes(r.metadata.originalURL));l&&!c&&a.push(new Lt(this,r.metadata.originalURL,i,n,{draftUrl:r.metadata.draftURL,loraUrls:r.metadata.loraURLs}))}return e.includeInvalid||(a=a.filter(r=>r.validate()==="valid")),a})}downloadModel(e){return k(this,arguments,function*(t,n={}){let a=lt(t)?{url:t}:t;if(!Sa(a.url))throw new q(`Invalid model URL: ${a.url}; URL must ends with ".gguf"`,"download_error");let r=new Lt(this,a.url,a.mmprojUrl,void 0,{draftUrl:a.draftUrl,loraUrls:a.loraUrls});return r.validate()!=="valid"&&(yield r.refresh(n)),r})}getModelOrDownload(e){return k(this,arguments,function*(t,n={}){var a;let r=yield this.getModels(),o=(l,c)=>l.length===c.length&&l.every((u,f)=>u===c[f]),i=r.find(l=>{var c;return l.url===t.url&&l.mmprojUrl===t.mmprojUrl&&l.draftUrl===t.draftUrl&&o(l.loraUrls,(c=t.loraUrls)!=null?c:[])});return i?((a=n.progressCallback)==null||a.call(n,{loaded:i.size,total:i.size}),i):this.downloadModel(t,n)})}clear(){return k(this,null,function*(){yield this.cacheManager.clear()})}};var jn={wasm:"https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.0.0/wasm/wllama.wasm"},hs=ie(H({},console),{debug:()=>{}}),q=class extends Error{constructor(s,e="unknown_error"){super(s),I(this,"type"),this.type=e}},at=class extends Error{constructor(){super("Operation aborted"),I(this,"name","AbortError")}},Wn=class extends Error{constructor(s,e){super(s),I(this,"name","RuntimeError"),I(this,"stack"),this.stack=e}},Ha=s=>{let e=new Int16Array(s.length);for(let a=0;a<s.length;a++)e[a]=Math.max(-1,Math.min(1,s[a]))*32767;let t=new Uint8Array(e.buffer),n="";for(let a=0;a<t.length;a+=32768)n+=String.fromCharCode(...t.subarray(a,a+32768));return btoa(n)};var Ya=8,Ka=20,Ja=class{constructor(s,e){this.proxy=s,this.reqId=e,I(this,"closed",!1),I(this,"pending",[]),I(this,"wakeUp",()=>{}),I(this,"sent",!1)}send(s){return k(this,null,function*(){if(!(yield this.proxy.wllamaAction("realtime_send",{_name:"rtsd_req",req_id:this.reqId,data_json:JSON.stringify(s)})).success)throw new q("Realtime session is closed","inference_error");this.sent=!0,this.wakeUp()})}appendAudio(s){return k(this,null,function*(){yield this.send({type:"input_audio_buffer.append",audio:Ha(s)})})}events(){return qt(this,null,function*(){let s=0;for(;this.pending.length>0||!this.closed;){if(this.pending.length>0){yield this.pending.shift();continue}let e=yield new $e(this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:this.reqId}));e.has_more||(this.closed=!0),this.sent&&(this.sent=!1,s=0),e.data_json?(s=0,this.pending.push(...JSON.parse(e.data_json))):++s>Ya&&(yield new $e(new Promise(t=>{let n=setTimeout(t,Ka);this.wakeUp=()=>{clearTimeout(n),t()}})))}})}close(){return k(this,null,function*(){this.closed||(this.closed=!0,this.pending=[],this.wakeUp(),yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:this.reqId}))})}},us=class Ot{constructor(e,t={}){I(this,"cacheManager"),I(this,"modelManager"),I(this,"compat",null),I(this,"proxy",null),I(this,"rpcWorkers",[]),I(this,"exitCount",0),I(this,"config"),I(this,"pathConfig"),I(this,"useMultiThread",!1),I(this,"nbThreads",1),I(this,"useEmbeddings",!1),I(this,"useRerank",!1),I(this,"loadedContextInfo",null),I(this,"seed"),I(this,"bosToken",-1),I(this,"eosToken",-1),I(this,"eotToken",-1),I(this,"eogTokens",new Set),I(this,"addBosToken",!1),I(this,"addEosToken",!1),I(this,"mediaMarker"),I(this,"chatTemplate"),I(this,"metadata"),I(this,"hasEncoder",!1),I(this,"decoderStartToken",-1),I(this,"chatTemplateKwargs",{});var n,a,r;if(Ma(),!e)throw new q("AssetsPathConfig is required");this.pathConfig=e,this.config=t,this.cacheManager=(n=t.cacheManager)!=null?n:new ls,this.modelManager=(r=t.modelManager)!=null?r:new cs({cacheManager:this.cacheManager,logger:(a=t.logger)!=null?a:console,parallelDownloads:t.parallelDownloads,allowOffline:t.allowOffline}),this.setCompat("default")}logger(){var e;return(e=this.config.logger)!=null?e:console}checkModelLoaded(){if(!this.isModelLoaded())throw new q("loadModel() is not yet called","model_not_loaded")}static getLibllamaVersion(){return $t}setCompat(e,t){this.compat=e==="default"?jn:e}isModelLoaded(){return!!this.proxy&&!!this.metadata}getBOS(){return this.bosToken}getEOS(){return this.eosToken}getEOT(){return this.eotToken}isTokenEOG(e){return e===this.eosToken||e===this.eotToken||this.eogTokens.has(e)}getDecoderStartToken(){return this.decoderStartToken}getModelMetadata(){return this.checkModelLoaded(),this.metadata}isMultithread(){return this.checkModelLoaded(),this.useMultiThread}getNumThreads(){return this.checkModelLoaded(),this.useMultiThread?this.nbThreads:1}isEncoderDecoderArchitecture(){return this.checkModelLoaded(),this.hasEncoder}mustAddBosToken(){return this.checkModelLoaded(),this.addBosToken}mustAddEosToken(){return this.checkModelLoaded(),this.addEosToken}getChatTemplate(){var e;return this.checkModelLoaded(),(e=this.chatTemplate)!=null?e:null}isSupportWebGPU(){return Nn()}loadModelFromUrl(e){return k(this,arguments,function*(t,n={}){var a;let r=lt(t)?{url:t}:t,i=((a=n.useCache)!=null?a:!0)?yield this.modelManager.getModelOrDownload(r,n):yield this.modelManager.downloadModel(r,n);return yield this.loadModel(i,n)})}loadModelFromHF(e){return k(this,arguments,function*(t,n={}){let a=yield qa(t);return yield this.loadModelFromUrl(a,n)})}loadModel(e){return k(this,arguments,function*(t,n={}){var a,r,o,i,l,c,u,f,h,d,p,y,m;let b;if(t instanceof Lt){let w=t;b=yield w.open();let R=w.draftUrl?w.files.findIndex(A=>A.metadata.originalURL===w.draftUrl):-1;if(R>=0){let[A]=b.splice(R,1);n=ie(H({},n),{spec_draft_model:(a=n.spec_draft_model)!=null?a:A})}}else b=[...t];if(b.some(w=>w.size===0))throw new q("Input model (or splits) must be non-empty Blob or File","load_error");if(!this.pathConfig.default)throw new q('"default" is missing from pathConfig',"load_error");if(this.proxy)throw new q("Module is already initialized","load_error");let M=yield Rn(),$=Math.floor((navigator.hardwareConcurrency||1)/2),L=(r=n.n_threads)!=null?r:$;this.nbThreads=L,this.useMultiThread=M&&L>1;let v=((o=n.lora_adapters)!=null?o:[]).map(w=>H({},w)),E=v.flatMap(w=>w.blob?[w.blob]:[]),S;try{S=yield va(b,n.spec_draft_model instanceof Blob?n.spec_draft_model:void 0,E)}catch(w){throw new q(w.message,"load_error")}let K=0,g=[...v.map(w=>{var R;let A=w.blob?`/models/${S.loras[K++].name}`:w.path;if(!A)throw new q("A LoRA adapter needs a path or a blob","load_error");return{path:A,scale:(R=w.scale)!=null?R:1}}),...S.loras.slice(E.length).map(w=>({path:`/models/${w.name}`,scale:1}))],x=this.getWorkerResources();n.n_gpu_layers===0?x.noWebGPU=!0:Mt()&&Nn()&&(x.compat||it())&&this.logger().warn("WebGPU on Firefox is slower than on other browsers, due to a Firefox bug (https://bugzilla.mozilla.org/show_bug.cgi?id=1870699). wllama works around most of it, see https://github.com/ngxson/wllama/issues/296");let N=this.pickRpcWorkers(n,x),P=n.rpc_workers===void 0?this.autoRpcMemMax(S.llm,x):void 0;this.proxy=new St(x,this.useMultiThread?L:0,(i=this.config.suppressNativeLog)!=null?i:!1,this.logger());let C=(l=n.log_level)!=null?l:2;this.config.suppressNativeLog&&(C=9999);let O=this.proxy,U=[],G=()=>k(this,null,function*(){if(this.proxy===O)yield this.exit();else{yield O.wllamaExit();for(let w of U)yield w.wllamaExit()}}),B;try{let w=yield this.startRpcWorkers(N,x,U);yield O.moduleInit(S.all,w),this.logger().debug("Calling wllamaStart...");let R=yield O.wllamaStart();if(!R.success)throw new q(`Error while calling start function, result = ${R}`);if(yield this.checkWasmVersion(R.version),this.logger().debug("Loading model..."),B=yield O.wllamaAction("load",{_name:"load_req",log_level:C,use_mmap:!rt(x.compat),use_mlock:!1,n_gpu_layers:(c=n.n_gpu_layers)!=null?c:99999,token_embd_on_gpu:(u=n.token_embd_on_gpu)!=null?u:!0,rpc_mem_max:P,n_ctx:(f=n.n_ctx)!=null?f:1024,n_threads:this.useMultiThread?L:1,n_ctx_auto:!1,mmproj_path:S.mmproj?`/models/${ts}`:void 0,model_paths:S.llm.map(A=>`models/${A.name}`),embeddings:n.embeddings,offload_kqv:n.offload_kqv,n_batch:n.n_batch,n_ubatch:n.n_ubatch,pooling_type:n.pooling_type,rope_scaling_type:n.rope_scaling_type,rope_freq_base:n.rope_freq_base,rope_freq_scale:n.rope_freq_scale,yarn_ext_factor:n.yarn_ext_factor,yarn_attn_factor:n.yarn_attn_factor,yarn_beta_fast:n.yarn_beta_fast,yarn_beta_slow:n.yarn_beta_slow,yarn_orig_ctx:n.yarn_orig_ctx,cache_type_k:n.cache_type_k,cache_type_v:n.cache_type_v,n_parallel:(h=n.n_parallel)!=null?h:4,kv_unified:(d=n.kv_unified)!=null?d:!0,flash_attn:n.flash_attn,swa_full:n.swa_full,chat_template:n.chat_template,jinja:n.jinja,reasoning:n.reasoning,image_min_tokens:n.image_min_tokens,image_max_tokens:n.image_max_tokens,warmup:n.warmup,no_kv_offload:n.no_kv_offload,mmproj_offload:n.mmproj_offload,cont_batching:n.cont_batching,n_keep:n.n_keep,ctx_shift:n.ctx_shift,cache_idle_slots:n.cache_idle_slots,n_cache_reuse:n.n_cache_reuse,lora_paths:g.length?g.map(A=>A.path):void 0,lora_scales:g.length?g.map(A=>{var T;return(T=A.scale)!=null?T:1}):void 0,lora_init_without_apply:n.lora_init_without_apply,spec_draft_model:S.draft?`/models/${ns}`:n.spec_draft_model,spec_draft_ngl:n.spec_draft_ngl,spec_draft_n_max:n.spec_draft_n_max,spec_draft_n_min:n.spec_draft_n_min,spec_draft_p_min:n.spec_draft_p_min,spec_draft_threads:n.spec_draft_threads,spec_draft_threads_batch:n.spec_draft_threads_batch,spec_type:(y=n.spec_type)!=null?y:(p=S.draft)==null?void 0:p.spec_type,spec_ngram_simple_size_n:n.spec_ngram_simple_size_n,spec_ngram_simple_size_m:n.spec_ngram_simple_size_m,spec_ngram_simple_min_hits:n.spec_ngram_simple_min_hits,spec_ngram_mod_n_min:n.spec_ngram_mod_n_min,spec_ngram_mod_n_max:n.spec_ngram_mod_n_max,spec_ngram_mod_n_match:n.spec_ngram_mod_n_match,kv_overrides_keys:n.kv_overrides?Object.keys(n.kv_overrides):void 0,kv_overrides_vals:n.kv_overrides?Object.values(n.kv_overrides):void 0,reasoning_budget_tokens:n.reasoning_budget_tokens,reasoning_budget_message:n.reasoning_budget_message,reasoning_format:n.reasoning_format,skip_chat_parsing:n.skip_chat_parsing,prefill_assistant:n.prefill_assistant}),!B.success&&!B.n_rpc_workers)throw new q("Failed to load model","load_error")}catch(w){throw yield G(),w}if(!B.success){this.logger().debug(`The model does not fit in one wasm instance, using ${B.n_rpc_workers} rpc workers`);let w=this.exitCount;if(yield G(),this.exitCount!==w+1)throw new q("exit() was called while the model was loading","load_error");return yield this.loadModel(b,ie(H({},n),{rpc_workers:B.n_rpc_workers}))}let j=ie(H({},B),{metadata:{}});for(let w=0;w<B.metadata_key.length;w++)j.metadata[B.metadata_key[w]]=B.metadata_val[w];this.seed=n.seed,this.bosToken=j.token_bos,this.eosToken=j.token_eos,this.eotToken=j.token_eot,this.useEmbeddings=!!n.embeddings,this.useRerank=n.pooling_type=="rank",this.metadata={hparams:{nVocab:j.n_vocab,nCtxTrain:j.n_ctx_train,nEmbd:j.n_embd,nLayer:j.n_layer},meta:j.metadata},this.hasEncoder=!!j.has_encoder,this.decoderStartToken=j.token_decoder_start,this.addBosToken=j.add_bos_token,this.addEosToken=j.add_eos_token,this.chatTemplate=j.metadata["tokenizer.chat_template"],this.loadedContextInfo=j,this.eogTokens=new Set(j.list_tokens_eog),this.mediaMarker=j.media_marker,this.chatTemplateKwargs=(m=n.default_template_kwargs)!=null?m:{},this.logger().debug({loadedCtxInfo:j})})}getLoadedContextInfo(){if(this.checkModelLoaded(),!this.loadedContextInfo)throw new q("Loaded context info is not available");return H({},this.loadedContextInfo)}createEmbedding(e){return k(this,null,function*(){if(this.checkModelLoaded(),!this.useEmbeddings)throw new q("Embeddings is not enabled. Please set it via LoadModelParams.embeddings");if(e.embd_normalize!==void 0&&(!Number.isInteger(e.embd_normalize)||e.embd_normalize<-1))throw new q("embd_normalize must be an integer >= -1","inference_error");let{input:t,files:n}=this.prepareEmbeddingInput(e.input),a=yield this.proxy.wllamaAction("embedding",{_name:"embd_req",data_json:JSON.stringify(ie(H({},e),{input:t})),files:n.map(r=>new Uint8Array(r))});if(!a.success)throw new q(a.message||"Model failed to start inference","inference_error");return yield this.getResponse(e,!1,a.req_id)})}createRerank(e){return k(this,null,function*(){var t,n;if(this.checkModelLoaded(),!this.useEmbeddings||!this.useRerank)throw new q("Rerank is not enabled. Please set it via LoadModelParams: embeddings = true and pooling_type = rank");let a=(t=e.top_n)!=null?t:e.documents.length,r=0,o=[];for(let i=0;i<e.documents.length;i++){let l=yield this.proxy.wllamaAction("rerank",{_name:"rrnk_req",data_json:JSON.stringify({query:e.query,document:e.documents[i]})});if(!l.success)throw new q("Model failed to start reranking","inference_error");let{score:c,tokens_evaluated:u}=yield this.getSingleResult(l.req_id,"reranking");r+=u,o.push({index:i,score:c})}return o.sort((i,l)=>l.score-i.score),{model:(n=this.getModelMetadata().meta["general.name"])!=null?n:"",object:"list",usage:{prompt_tokens:r,total_tokens:r},results:o.slice(0,a).map(({index:i,score:l})=>({index:i,relevance_score:l}))}})}createSystemOne(e){return k(this,null,function*(){this.checkModelLoaded();let t=yield this.proxy.wllamaAction("systemone",{_name:"sys1_req",data_json:JSON.stringify(e)});if(!t.success)throw new q("Model failed to start systemone","inference_error");return yield this.getSingleResult(t.req_id,"systemone")})}createSpeech(e){return k(this,null,function*(){this.checkModelLoaded();let t=this.getSpeechChunks(e,this.proxy);if(e.stream)return t;try{for(var n=Gn(t),a,r,o;a=!(r=yield n.next()).done;a=!1){let i=r.value;if(i.final)return{audio:i.audio,sample_rate:i.sample_rate}}}catch(i){o=[i]}finally{try{a&&(r=n.return)&&(yield r.call(n))}finally{if(o)throw o[0]}}throw new q("No speech result received","inference_error")})}createTranscription(e){return k(this,null,function*(){if(this.checkModelLoaded(),!this.supportInputModality("audio"))throw new q("Audio input is not supported by the loaded model","inference_error");if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(ie(H({},e),{stream:!1}))})}createRealtimeSession(){return k(this,arguments,function*(e={}){this.checkModelLoaded();let t=this.seed!==void 0?{seed:this.seed}:{},n=yield this.proxy.wllamaAction("realtime_start",{_name:"rtst_req",data_json:JSON.stringify(H(H({},t),e))});if(!n.success)throw new q(n.message||"Model failed to start realtime session","inference_error");return new Ja(this.proxy,n.req_id)})}createChatCompletion(e){return k(this,null,function*(){var t;if(Object.keys(this.chatTemplateKwargs).length>0&&(e=ie(H({},e),{chat_template_kwargs:H(H({},this.chatTemplateKwargs),(t=e.chat_template_kwargs)!=null?t:{})})),e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(ie(H({},e),{stream:!1}))})}createCompletion(e){return k(this,null,function*(){if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(ie(H({},e),{stream:!1}))})}createCompletionImpl(e){return k(this,null,function*(){this.checkModelLoaded();let t=!!e.stream,n=!!e.messages,a=!!e.file,r={};this.seed!==void 0&&(r.seed=this.seed);let o=[];if(a){let l=e,{file:c}=l,u=xn(l,["file"]);o=[c];let f={};for(let h of["stream","max_tokens","temperature"])u[h]!==void 0&&(f[h]=String(u[h]));e=H(H({},u),f)}if(n){let l=this.prepareMultimodalInput(e);e=l.params,o=l.files}let i=yield this.proxy.wllamaAction("completion",{_name:"cmpl_req",is_chat:n,is_asr:a,data_json:JSON.stringify(H(H({},e),r)),files:o.map(l=>new Uint8Array(l))});if(!i.success)throw new q("Model failed to start inference","inference_error");return yield this.getResponse(e,t,i.req_id)})}createCompletionGenerator(e){return new Promise(t=>{let n=Aa(a=>{this.createCompletionImpl(ie(H({},e),{onData:r=>a(r)})).then(()=>a(void 0,!0)).catch(r=>a(void 0,!1,r))});t(n())})}supportInputModality(e){if(this.checkModelLoaded(),e==="image")return!!this.loadedContextInfo.has_image_input;if(e==="audio")return!!this.loadedContextInfo.has_audio_input;if(e==="video")return!!this.loadedContextInfo.has_video_input;throw new q("Unsupported modality: "+e,"unknown_error")}saveSlotState(e=0){return k(this,null,function*(){this.checkModelLoaded();let t=yield this.proxy.wllamaAction("slot_save",{_name:"slsv_req",id_slot:e});if(!t.success)throw new q(t.message||"Failed to save slot state","inference_error");return t.data})}restoreSlotState(e,t=0){return k(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("slot_restore",{_name:"slrs_req",id_slot:t,data:e});if(!n.success)throw new q(n.message||"Failed to restore slot state","inference_error");return n.n_tokens})}tokenize(e){return k(this,arguments,function*(t,n={}){var a,r,o;this.checkModelLoaded();let i=yield this.proxy.wllamaAction("tokenize",{_name:"tokn_req",data_json:JSON.stringify({content:t,add_special:(a=n.addSpecial)!=null?a:!1,parse_special:(r=n.parseSpecial)!=null?r:!0,with_pieces:(o=n.withPieces)!=null?o:!1})});return JSON.parse(i.data_json).tokens})}detokenize(e){return k(this,null,function*(){this.checkModelLoaded();let t=yield this.proxy.wllamaAction("detokenize",{_name:"dtkn_req",data_json:JSON.stringify({tokens:e})});return JSON.parse(t.data_json).content})}exit(){return k(this,null,function*(){this.exitCount++;let e=this.proxy,t=this.rpcWorkers;this.proxy=null,this.rpcWorkers=[],yield e?.wllamaExit();for(let n of t)yield n.wllamaExit()})}pickRpcWorkers(e,t){if(e.rpc_workers!==void 0){let n=e.rpc_workers;if(!Number.isInteger(n)||n<0||n>In)throw new q(`rpc_workers must be an integer from 0 to ${In}`,"load_error");if(e.rpc_workers>0&&!this.useMultiThread)throw new q("rpc_workers needs multi-thread, see the Cross-Origin headers in README","load_error");if(e.rpc_workers>0&&!rt(t.compat))throw new q(Ot.RPC_NEEDS_ASYNC_READ,"load_error");return e.rpc_workers}return 0}autoRpcMemMax(e,t){let n=e.reduce((a,r)=>a+r.blob.size,0);if(!(n<Tn.autoMinSize)){if(!rt(t.compat)){if(n>=Hn.maxFileSize)throw new q(Ot.RPC_NEEDS_ASYNC_READ,"load_error");return}return this.useMultiThread?Tn.mainMemMax:void 0}}startRpcWorkers(e,t,n){return k(this,null,function*(){var a;if(e<=0)return;let r=16*1024*1024,o=64,i=this.useMultiThread?this.nbThreads:0,l=[];for(let u=0;u<e;u++){let f=5001+u,h=new SharedArrayBuffer(o+2*r),d=new St(ie(H({},t),{noWebGPU:!0}),i,(a=this.config.suppressNativeLog)!=null?a:!1,this.logger());this.rpcWorkers.push(d),n.push(d),yield d.moduleInit([],{env:{},channels:[{port:f,sab:h,role:"server"}]}),yield d.rpcServe(f,Math.max(i,1)),l.push({port:f,sab:h,role:"client"})}return{env:{WLLAMA_RPC_SERVERS:l.map(u=>`127.0.0.1:${u.port}`).join(",")},channels:l}})}testBackendOps(){return k(this,arguments,function*(e=[]){var t;if(!this.pathConfig.default)throw new q('"default" is missing from pathConfig',"load_error");if(!(yield Rn()))throw new q("Multi-threading is required to run backend ops tests, but it is not supported in the current environment.");let n=new St(this.getWorkerResources(),0,(t=this.config.suppressNativeLog)!=null?t:!1,this.logger());try{yield n.moduleInit([]);let a=yield n.wllamaStart();if(!a.success)throw new q(`Error while calling start function, result = ${a}`);let r=yield n.wllamaAction("test_backend_ops",{_name:"tbop_req",args:["test-backend-ops",...e]});return{retcode:r.retcode,success:r.success}}finally{yield n.wllamaExit()}})}_getDebugInfo(){return k(this,null,function*(){return this.checkModelLoaded(),yield this.proxy.wllamaDebug()})}jsonDecode(e){try{return JSON.parse(e)}catch{throw this.logger().error("Failed to parse JSON:",e),new q("Failed to parse model output","inference_error")}}replaceMedia(e,t){return e.map(n=>{if(n.type==="text")return n;if(!this.mediaMarker)throw new q("Media marker is undefined","inference_error");return t.push(n.data),{type:"text",text:this.mediaMarker}})}prepareMultimodalInput(e){let t=e.messages,n=[],a=[];for(let r of t)Array.isArray(r.content)?n.push(ie(H({},r),{content:this.replaceMedia(r.content,a)})):n.push(r);return{params:ie(H({},e),{messages:n}),files:a}}prepareEmbeddingInput(e){let t=[],n=i=>typeof i=="object"&&i!==null&&"type"in i&&(i.type==="text"||i.type==="image"),a=i=>Array.isArray(i)&&i.length>0&&i.every(n),r=i=>{if(i.some(c=>c.type==="text"&&typeof c.text!="string"))throw new q('Text input must contain a string in "text"',"inference_error");let l=this.replaceMedia(i,t).map(c=>c.text).join("");if(l.length===0)throw new q("Input content cannot be empty","inference_error");return l},o=e;if(a(e)?o=r(e):Array.isArray(e)&&e.length>0&&e.every(a)&&(o=e.map(r)),t.length>0&&!this.supportInputModality("image"))throw new q("Image input is not supported by the loaded model","inference_error");return{input:o,files:t}}cancelRequest(e){return k(this,null,function*(){try{yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:e})}catch(t){this.logger().warn("Failed to cancel request",e,t)}})}getSpeechChunks(e,t){return qt(this,null,function*(){let n=e,{speaker_ref:a,abortSignal:r}=n,o=xn(n,["speaker_ref","abortSignal"]);if(r?.aborted)throw new at;if(this.proxy!==t)throw new q("The model of this speech stream is not loaded anymore","inference_error");let i=this.seed!==void 0?{seed:this.seed}:{},l=yield new $e(t.wllamaAction("tts",{_name:"tts__req",data_json:JSON.stringify(H(H({},i),o)),files:a?[new Uint8Array(a)]:[]}));if(!l.success)throw new q(l.message||"Model failed to start speech generation","inference_error");let c=l.req_id,u=()=>k(this,null,function*(){this.proxy===t&&(yield this.cancelRequest(c))}),f=()=>void u();r?.addEventListener("abort",f,{once:!0});let h=!1;try{for(;;){if(r?.aborted)throw new at;let d=yield new $e(t.wllamaAction("get_result",{_name:"gres_req",req_id:c}));if(r?.aborted)throw new at;if(h=!d.has_more,d.data_json){let p=this.jsonDecode(d.data_json);if(d.is_error)throw new q(p.message||"Unknown speech error","inference_error");yield{audio:d.data_raw.slice().buffer,sample_rate:p.sample_rate,final:p.final}}if(h)return}}finally{r?.removeEventListener("abort",f),h||(yield new $e(u()))}})}getSingleResult(e,t){return k(this,null,function*(){let n=!1;try{for(;;){let a=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:e}),r=a.data_json;if(r&&r.length>0){if(a.is_error){let o=this.jsonDecode(r);throw new q(o.message||`Unknown ${t} error`,"inference_error")}return n=!0,this.jsonDecode(r)}if(!a.has_more){n=!0;break}}throw new q(`No ${t} result received`,"inference_error")}finally{n||(yield this.cancelRequest(e))}})}getResponse(e,t,n){return k(this,null,function*(){var a,r;let o=null,i=!1;try{for(;;){if((a=e.abortSignal)!=null&&a.aborted)throw new at;let l=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:n}),c=l.data_json;if(!c||c.length===0){if(l.has_more)continue;i=!0;break}if(c=="null")continue;let u=this.jsonDecode(c);if(o=u,l.is_error)throw this.logger().error("Model returned an error:",u),new q(u.message||"Unknown inference error","inference_error");if(t){Array.isArray(u)||(u=[u]);for(let f of u)(r=e.onData)==null||r.call(e,f),o=f}if(!l.has_more){i=!0;break}}}finally{i||(yield this.cancelRequest(n))}return o})}checkWasmVersion(e){return k(this,null,function*(){let t=a=>a?.split("-").pop();if(t(e)===t($t))return;let n=`wasm file version (${e??"unknown"}) does not match the expected version (${$t})`;if(this.config.skipVersionCheck){this.logger().warn(n);return}throw yield this.exit(),new q(`${n}. Use the wasm file from the same release, or set skipVersionCheck to ignore this error`,"version_mismatch")})}getWorkerResources(){let e={wasmPath:Sn(this.pathConfig.default),compat:!1};return(Mt()?!ss():Ea())&&(this.compat?(this.compat.wasm===jn.wasm&&(this.logger().warn("Compatibility mode is activated, using resources from CDN. To use local resources, please refer to @wllama/wllama-compat package."),this.logger().warn("IMPORTANT: Performance will be significantly degraded in compatibility mode.")),e.wasmPath=Sn(this.compat.wasm),e.jsPath=this.compat.worker,e.compat=!0):this.logger().warn("Not using compat mode, the browser does not support JSPI or wasm relaxed SIMD: WebGPU and models over 4GB are disabled")),Mt()&&!it()&&this.logger().warn('This version of Firefox does not support JSPI, WebGPU and models over 4GB are disabled. Consider updating it, or enabling "javascript.options.wasm_js_promise_integration" in "about:config".'),e}};I(us,"RPC_NEEDS_ASYNC_READ","The model does not fit in one wasm instance (4GB): rpc workers need a browser with JSPI, or the compat build (see setCompat)");var fs=us;var Qa={default:"https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm/wllama.wasm"};var ps=Qa;var Va=kt.split(`
`).filter(s=>!/^Answer with/.test(s)).join(`
`),jt={id:"qwen3.5-0.8b",name:"Qwen3.5 0.8B",repo:"unsloth/Qwen3.5-0.8B-GGUF",file:"Qwen3.5-0.8B-Q4_K_M.gguf",sizeMB:533},Xa={id:"qwen3.5-2b",name:"Qwen3.5 2B",repo:"unsloth/Qwen3.5-2B-GGUF",file:"Qwen3.5-2B-Q4_K_M.gguf",sizeMB:1281},ms={id:"d1-2b",name:"Liquid d1 2B",repo:"LiquidAI/d1-2B-GGUF",file:"d1-2B-Q4_K_M.gguf",sizeMB:1100,systemOne:!0},Se=[{id:"d1-2b+qwen3.5-0.8b",name:"d1 2B + Qwen3.5 0.8B",parts:{decide:ms,voice:jt},sizeMB:ms.sizeMB+jt.sizeMB,note:"a decision model picks every action, a small LLM does the talking"},{...jt,note:"one small model for everything; for most laptops and phones"},{...Xa,note:"one model for everything; smarter, needs a fast machine"}];function Wt(){return typeof navigator<"u"&&!!navigator.gpu}var Ie=class{constructor(e,t=_.llmParallel){this.model=e,this.name=e.id,this.label=e.name,this.parallel=t,this.busy=0,this.queue=[],this.active=new Map,this.done=0,this.totalMs=0,this.errors=0,this.lastError=null,this.wllama=null}get pending(){return this.queue.length+this.busy}textBusy(){return this.pending>this.parallel*2}async load(e){this.wllama=new fs(ps,{logger:hs,parallelDownloads:3});let t=this.model.systemOne?{n_ctx:_.llmContext,n_parallel:this.parallel,n_batch:_.d1Batch,n_ubatch:_.d1Batch}:{n_ctx:_.llmContext,n_parallel:this.parallel,reasoning:!1,cache_idle_slots:!0};await this.wllama.loadModelFromHF({repo:this.model.repo,file:this.model.file},{...t,progressCallback:({loaded:r,total:o})=>e&&e(r,o)});let n=this.wllama.isMultithread(),a=Wt();this.backend=a?"WebGPU":n?"CPU, multi-thread":"CPU, single thread",this.label=`${this.model.name} \xB7 ${this.backend}`}decide(e,t=!1){return new Promise(n=>{let a={req:e,resolve:n,t0:performance.now()};t?this.queue.unshift(a):this.queue.push(a),this.pump()})}text(e,t=!1){return this.decide({...e,isText:!0},t)}take(){let e=this.queue.findIndex(n=>n.req.simId==null||!this.active.has(n.req.simId));if(e<0)return null;let t=this.queue.splice(e,1)[0];return t.req.simId!=null&&this.active.set(t.req.simId,(this.active.get(t.req.simId)||0)+1),t}release(e){let t=e.req.simId;if(t==null)return;let n=(this.active.get(t)||1)-1;n>0?this.active.set(t,n):this.active.delete(t)}pump(){for(;this.busy<this.parallel&&this.queue.length;){let e=this.take();if(!e)break;if(this.busy++,e.req.isText){this.generate(e.req.messages,e.req.maxTokens).catch(t=>(this.errors++,this.lastError=String(t&&t.message?t.message:t),console.warn("text generation failed, using the fallback:",t),e.req.fallback)).then(t=>{this.release(e),this.busy--,this.texts=(this.texts||0)+1,e.resolve(t||e.req.fallback),this.pump()});continue}this.run(e.req).catch(t=>(this.errors++,this.lastError=String(t&&t.message?t.message:t),console.warn("decision failed, falling back to the end-turn option:",t),{name:e.req.options[e.req.options.length-1].name,probs:{},error:this.lastError})).then(t=>{t.ms=Math.round(performance.now()-e.t0),this.release(e),this.busy--,this.done++,this.totalMs+=t.ms,e.resolve(t),this.pump()})}}async run(e){if(this.model.systemOne)return this.runSystemOne(e);let{prompt:t,options:n}=e,a=n.map(u=>u.name),r=await this.wllama.createChatCompletion({messages:[{role:"system",content:kt},{role:"user",content:t}],max_tokens:_.llmMaxTokens,temperature:_.llmTemperature,grammar:`root ::= ${a.map(u=>JSON.stringify(u)).join(" | ")}`,logprobs:!0,top_logprobs:20,cache_prompt:!0}),o=r.choices[0],i=(o.message.content||"").trim(),l=a.includes(i)?i:null,c=o.logprobs&&o.logprobs.content?o.logprobs.content:[];return{name:l||a[a.length-1],probs:Za(a,c,l),raw:o.message.content,tokens:r.usage?r.usage.prompt_tokens:null,invalidRaw:!l}}async runSystemOne({prompt:e,options:t}){let n=e.lastIndexOf(`
Options:
`),a=n>=0?e.slice(0,n):e,r={};for(let m of t)r[m.name]=`${m.label}${m.cost?` (${m.cost} pts)`:""}`;let o=await this.wllama.createSystemOne({state:a,questions:{action:{type:"choice",instructions:`${Va}
Which of these should I do next?`,criteria:r}}}),i=o.answers&&o.answers.action,l=t.map(m=>m.name),c={},u=0;for(let m of l){let b=i&&i.probabilities?Math.max(0,i.probabilities[m]||0):0;c[m]=b,u+=b}if(u<=0){let m=i&&l.includes(i.choice)?i.choice:l[l.length-1];return{name:m,probs:{[m]:1},raw:i?i.choice:null,invalidRaw:!(i&&l.includes(i.choice)),tokens:o.usage?o.usage.input_tokens:null}}for(let m of l)c[m]/=u;let f=_.d1Temperature,h=l.map(m=>Math.pow(c[m],1/f)),d=h.reduce((m,b)=>m+b,0),p=Math.random()*d,y=i&&l.includes(i.choice)?i.choice:l[0];for(let m=0;m<l.length;m++)if(p-=h[m],p<=0){y=l[m];break}return{name:y,probs:c,raw:i?`${i.choice} (confidence ${Math.round((i.confidence||0)*100)}%)`:null,tokens:o.usage?o.usage.input_tokens:null}}async generate(e,t=60){return((await this.wllama.createChatCompletion({messages:e,max_tokens:t,temperature:.8,cache_prompt:!0})).choices[0].message.content||"").trim()}};function Za(s,e,t){let n=Object.fromEntries(s.map(l=>[l,0])),a=s.slice(),r="",o=1;for(let l of e){if(a.length<=1)break;let c=new Map;for(let h of l.top_logprobs||[]){let d=r?h.token:h.token.replace(/^\s+/,"");if(!d)continue;let p=a.filter(y=>y.startsWith(r+d));!p.length||c.has(d)||c.set(d,{p:Math.exp(h.logprob),members:p})}let u=r?l.token:l.token.replace(/^\s+/,"");if(!c.has(u))break;let f=[...c.values()].reduce((h,d)=>h+d.p,0);for(let[h,d]of c)if(h!==u)for(let p of d.members)n[p]+=o*d.p/f/d.members.length;o*=c.get(u).p/f,r+=u,a=c.get(u).members}let i=t&&a.includes(t)?[t]:a;for(let l of i)n[l]+=o/i.length;return n}var ct=class{constructor(e){this.model=e,this.name=e.id,this.label=e.name,this.dec=new Ie(e.parts.decide,_.llmParallel),this.voice=new Ie(e.parts.voice,_.voiceParallel)}get parallel(){return this.dec.parallel}get pending(){return this.dec.pending}get queue(){return this.dec.queue}get active(){return this.dec.active}get done(){return this.dec.done}get totalMs(){return this.dec.totalMs}get texts(){return this.voice.texts||0}get errors(){return this.dec.errors+this.voice.errors}get lastError(){return this.dec.lastError||this.voice.lastError}textBusy(){return this.voice.textBusy()}async load(e,t){let n=this.model.parts.decide,a=this.model.parts.voice,r=(n.sizeMB+a.sizeMB)*1e6,o=i=>(l,c)=>e&&e(i+l,Math.max(r,i+c));t&&t(n.name),await this.dec.load(o(0)),t&&t(a.name),await this.voice.load(o(n.sizeMB*1e6)),this.label=`${n.name} decides \xB7 ${a.name} talks \xB7 ${this.dec.backend}`}decide(e,t=!1){return this.dec.decide(e,t)}text(e,t=!1){return this.voice.text(e,t)}};var Ue=class{constructor(){this.name="stub",this.label="Stub (picks by need, no LLM)",this.parallel=_.parallel,this.busy=0,this.queue=[],this.active=new Map,this.done=0,this.totalMs=0}get pending(){return this.queue.length+this.busy}decide(e,t=!1){return new Promise(n=>{let a={req:e,resolve:n,t0:performance.now()};t?this.queue.unshift(a):this.queue.push(a),this.pump()})}text(e,t=!1){return this.decide({...e,isText:!0},t)}take(){let e=this.queue.findIndex(n=>n.req.simId==null||!this.active.has(n.req.simId));if(e<0)return null;let t=this.queue.splice(e,1)[0];return t.req.simId!=null&&this.active.set(t.req.simId,(this.active.get(t.req.simId)||0)+1),t}release(e){let t=e.req.simId;if(t==null)return;let n=(this.active.get(t)||1)-1;n>0?this.active.set(t,n):this.active.delete(t)}pump(){for(;this.busy<this.parallel&&this.queue.length;){let e=this.take();if(!e)break;this.busy++;let[t,n]=_.stubLatencyMs;setTimeout(()=>{if(this.release(e),e.req.isText){this.busy--,e.resolve(e.req.fallback),this.pump();return}let a=this.pick(e.req);a.ms=Math.round(performance.now()-e.t0),this.busy--,this.done++,this.totalMs+=a.ms,e.resolve(a),this.pump()},t+Math.random()*(n-t))}}pick({options:e}){let n=Math.max(...e.map(c=>c.score)),a=e.map(c=>Math.exp((c.score-n)/.45)),r=a.reduce((c,u)=>c+u,0),o={};e.forEach((c,u)=>{o[c.name]=a[u]/r});let i=Math.random(),l=e[e.length-1].name;for(let c of e)if(i-=o[c.name],i<=0){l=c.name;break}return{name:l,probs:o}}};var bs="island:model",gs=s=>String(s).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]);async function er(){try{return(await new Ut().list()).map(e=>e.metadata&&e.metadata.originalURL||e.name||"")}catch{return[]}}function tr(){try{return localStorage.getItem(bs)}catch{return null}}function ys(s){try{localStorage.setItem(bs,s)}catch{}}function ws(s,e){return new Promise(async t=>{if(e==="stub"){t(new Ue);return}let n=Se.find(b=>b.id===e),a=await er(),r=tr(),o=Wt(),i=navigator.hardwareConcurrency||1,l=self.crossOriginIsolated,u=(Se.some(b=>b.id===r)?r:null)||(o?Se[0].id:Se[1].id),f=Se.map(b=>{let $=(b.parts?Object.values(b.parts):[b]).filter(E=>!a.some(S=>S.includes(E.file))),L=!$.length,v=$.reduce((E,S)=>E+S.sizeMB,0);return`<button class="model ${b.id===u?"suggested":""}" data-id="${b.id}">
        <b>${gs(b.name)}</b>
        <span>${L?"downloaded, loads in seconds":`${v} MB download, once`}</span>
        <small>${gs(b.note)}</small>
      </button>`}).join("");s.innerHTML=`
      <div class="picker-box">
        <h2>Who thinks for the castaways?</h2>
        <p>Every move is picked by a small model running <b>in this browser</b>. Nothing is sent to a server.</p>
        <div class="models">${f}</div>
        <p class="dev">
          ${o?"WebGPU available: the model runs on your graphics chip.":"No WebGPU: the model runs on the CPU (slower)."}
          ${o?"":l?` Using up to ${i} threads.`:" Single thread on this page; open it in full screen for more threads."}
        </p>
        <button class="stub">or run without a model (castaways pick by need)</button>
        <div class="progress" hidden><div class="bar"><i></i></div><span class="msg"></span></div>
        <p class="err" hidden></p>
      </div>`,s.hidden=!1;let h=s.querySelector(".progress"),d=s.querySelector(".bar i"),p=s.querySelector(".msg"),y=s.querySelector(".err"),m=async b=>{if(b==="stub"){ys("stub"),s.hidden=!0,t(new Ue);return}let M=Se.find(v=>v.id===b);s.querySelectorAll("button").forEach(v=>{v.disabled=!0}),h.hidden=!1,y.hidden=!0,p.textContent=`Loading ${M.name}\u2026`;let $=M.parts?new ct(M):new Ie(M),L=M.name;try{await $.load((v,E)=>{let S=E?Math.round(v/E*100):0;d.style.width=`${S}%`,p.textContent=S>=100?`Starting ${L}\u2026`:`Downloading ${L}: ${Math.round(v/1e6)} / ${Math.round(E/1e6)} MB`},v=>{L=v,p.textContent=`Loading ${v}\u2026`}),ys(b),s.hidden=!0,t($)}catch(v){console.error(v),y.hidden=!1,y.textContent=`Could not load ${M.name}: ${v&&v.message?v.message:v}. Try the other model, or run without one.`,h.hidden=!0,s.querySelectorAll("button").forEach(E=>{E.disabled=!1})}};s.querySelectorAll(".model").forEach(b=>{b.onclick=()=>m(b.dataset.id)}),s.querySelector(".stub").onclick=()=>m("stub"),n&&m(n.id)})}var Te=new URLSearchParams(location.search),dt=Te.get("seed");dt||(dt=Ge(),Te.set("seed",dt),history.replaceState(null,"",`${location.pathname}?${Te}`));var Bt=parseInt(Te.get("size"),10);Bt>=32&&Bt<=2048&&ht(Bt);var zt=parseInt(Te.get("sims"),10);zt>=0&&zt<=200&&(_.startSims=zt);var vs=Xt(dt,_.size),fe=new et(vs,null);fe.paused=!0;var je=new tt(document.getElementById("view"),document.getElementById("mini"),fe),Gt=new nt(fe,je);fe.onTick=()=>{je.overlayDirty=!0};addEventListener("resize",()=>je.resize());var _s=performance.now();setInterval(()=>{let s=performance.now();fe.update(s-_s),_s=s},50);function ks(s){je.draw(s),Gt.update(s),requestAnimationFrame(ks)}requestAnimationFrame(ks);ws(document.getElementById("picker"),Te.get("model")).then(s=>{fe.decider=s;for(let e=0;e<_.startSims;e++)fe.addCastaway(null,null,!0);_.startSims&&fe.emit("castaway",`${_.startSims} castaways washed ashore`,null),fe.paused=!1,Gt.syncButtons()});window.island={world:vs,engine:fe,renderer:je,ui:Gt,CONFIG:_};
