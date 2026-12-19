var de=[{id:"dx",scale:350,was:200,desc:"(pad x - ship x) / 350 m, -1..1; + means the pad is to the right, 0 straight above it"},{id:"alt",scale:300,was:200,desc:"height above the ground / 300 m, 0..1; 0 on the ground"},{id:"vx",scale:30,was:20,desc:"sideways speed / 30 m/s, -1..1; + means moving right"},{id:"vy",scale:30,was:20,desc:"vertical speed / 30 m/s, -1..1; + means moving up, - falling (a safe touchdown is above -0.27)"},{id:"ang",scale:Math.PI,was:1,desc:"tilt / 180\xB0, -1..1; 0 upright, + nose tilted right (a safe touchdown is within \xB10.08)"},{id:"fuel",scale:1,was:1,desc:"fuel left, 0..1; 1 full, 0 empty"}],Rs=2,pe=[{id:"thrust",act:"sigmoid",desc:"sigmoid -> main engine throttle 0..1 (0.5 just cancels gravity)"},{id:"turn",act:"tanh",desc:"tanh -> rotation, -1 turns left (counter-clockwise) .. +1 turns right"}],ot=4,Ts="abcdefgh",Fs=e=>1/(1+Math.exp(-e)),ue=class e{constructor(t,r=Math.random){this.hidden=t.slice(),this.sizes=[de.length,...t,pe.length],this.layers=[];for(let n=1;n<this.sizes.length;n++){let s=this.sizes[n-1],a=this.sizes[n],o=Math.sqrt(1/s)*1.2,i=new Float64Array(a*s);for(let c=0;c<i.length;c++)i[c]=Ct((r()*2-1)*o);this.layers.push({nIn:s,nOut:a,w:i,b:new Float64Array(a)})}this.acts=this.sizes.map(n=>new Float64Array(n))}forward(t){let r=this.acts[0];for(let s=0;s<r.length;s++)r[s]=t[s];let n=this.layers.length;for(let s=0;s<n;s++){let{nIn:a,nOut:o,w:i,b:c}=this.layers[s],l=this.acts[s+1];for(let u=0;u<o;u++){let f=c[u];for(let p=0;p<a;p++)f+=i[u*a+p]*r[p];l[u]=s<n-1?Math.tanh(f):pe[u].act==="sigmoid"?Fs(f):Math.tanh(f)}r=l}return r}names(t){return t===0?de.map(r=>r.id):t===this.sizes.length-1?pe.map(r=>r.id):Array.from({length:this.sizes[t]},(r,n)=>`${Ts[t-1]}${n+1}`)}all(){let t=[];return this.layers.forEach((r,n)=>{let s=this.names(n+1),a=this.names(n);for(let o=0;o<r.nOut;o++){for(let i=0;i<r.nIn;i++)t.push({name:`${s[o]}.${a[i]}`,l:n,o,i});t.push({name:`${s[o]}.bias`,l:n,o,i:-1})}}),t}find(t){let[r,n]=t.split(".");for(let s=0;s<this.layers.length;s++){let a=this.names(s+1).indexOf(r);if(a<0)continue;let o=n==="bias"?-1:this.names(s).indexOf(n);return n!=="bias"&&o<0?null:{name:t,l:s,o:a,i:o}}return null}get(t){let r=this.layers[t.l];return t.i<0?r.b[t.o]:r.w[t.o*r.nIn+t.i]}set(t,r){r=Ct(Math.max(-ot,Math.min(ot,r)));let n=this.layers[t.l];return t.i<0?n.b[t.o]=r:n.w[t.o*n.nIn+t.i]=r,r}table(){let t=[];return this.layers.forEach((r,n)=>{let s=this.names(n+1),a=this.names(n);for(let o=0;o<r.nOut;o++){let i=a.map((c,l)=>`${c}=${H(r.w[o*r.nIn+l])}`);i.push(`bias=${H(r.b[o])}`),t.push(`${s[o]}: ${i.join(" ")}`)}}),t.join(`
`)}toJSON(){return{hidden:this.hidden,inputs:Rs,layers:this.layers.map(t=>({w:[...t.w],b:[...t.b]}))}}static fromJSON(t){let r=new e(t.hidden,()=>.5);if(t.layers.forEach((n,s)=>{if(!r.layers[s]||n.w.length!==r.layers[s].w.length)throw new Error("shape mismatch");r.layers[s].w.set(n.w),r.layers[s].b.set(n.b)}),!t.inputs){let n=r.layers[0];for(let s=0;s<n.nOut;s++)de.forEach((a,o)=>{n.w[s*n.nIn+o]=Ct(n.w[s*n.nIn+o]*a.scale/a.was)})}return r}clone(){return e.fromJSON(this.toJSON())}},Ct=e=>Math.round(e*100)/100,H=e=>(e>=0?"+":"")+e.toFixed(2);function Sn(e){let t=String(e).split(/[\s,x×]+/).filter(Boolean).map(Number);return!t.length||t.length>3||t.some(r=>!Number.isInteger(r)||r<2||r>12)?null:t}var $={W:400,H:260,g:10,thrust:20,turnRate:2,burn:.06,maxT:40,legH:6,padW:50,safe:{vy:8,vx:5,ang:.26},dt:1/60},ce={air:30,near:40,nearRange:200,speed:40,tilt:20,landed:50,fuel:20},xe=Object.entries(ce).reduce((e,[t,r])=>e+(t==="nearRange"?0:r),0);function qe(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let r=t;return r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),((r^r>>>14)>>>0)/4294967296}}function it(e){let t=qe(e*7919+13),{W:r,padW:n}=$,s=50+t()*(r-100),a=25+t()*55,o=[],i=30+t()*60;for(let u=0;u<=r;u+=20)i=Math.max(12,Math.min(120,i+(t()-.5)*40)),Math.abs(u-s)>n/2+4&&o.push([u,i]);o.push([s-n/2,a],[s+n/2,a]),o.sort((u,f)=>u[0]-f[0]);let c;do c=30+t()*(r-60);while(Math.abs(c-s)<60);let l={x:c,y:215+t()*20,vx:(t()-.5)*16,vy:-t()*4,ang:(t()-.5)*.6};return{seed:e,padX:s,padY:a,pts:o,start:l}}function $n(e,t){let r=e.pts;if(t<=r[0][0])return r[0][1];for(let n=1;n<r.length;n++)if(t<=r[n][0]){let[s,a]=r[n-1],[o,i]=r[n];return a+(t-s)/(o-s)*(i-a)}return r[r.length-1][1]}var Cs=e=>Math.atan2(Math.sin(e),Math.cos(e)),ge=class{constructor(t){this.sc=t,Object.assign(this,t.start),this.fuel=1,this.t=0,this.steps=0,this.thrust=0,this.turn=0,this.result=null,this.path=[[this.x,this.y]],this.minD=this.padDist(),this.trace=[]}padDist(){return Math.hypot(this.x-this.sc.padX,Math.max(0,this.y-$.legH-this.sc.padY))}alt(){return this.y-$.legH-$n(this.sc,this.x)}inputs(){return[this.sc.padX-this.x,this.alt(),this.vx,this.vy,this.ang,this.fuel].map((r,n)=>Math.max(-1,Math.min(1,r/de[n].scale)))}step(t){if(this.result)return;let r=$,n=r.dt,s=this.inputs(),a=t.forward(s);this.thrust=this.fuel>0?a[0]:0,this.turn=a[1],this.steps%60===0&&this.trace.push({t:this.t,inp:s,thrust:a[0],turn:a[1]}),this.ang=Cs(this.ang+this.turn*r.turnRate*n);let o=this.thrust*r.thrust;this.vx+=Math.sin(this.ang)*o*n,this.vy+=(Math.cos(this.ang)*o-r.g)*n,this.x+=this.vx*n,this.y+=this.vy*n,this.fuel=Math.max(0,this.fuel-r.burn*this.thrust*n),this.t+=n,this.steps++,this.steps%3===0&&this.path.push([this.x,this.y]),this.minD=Math.min(this.minD,this.padDist()),this.alt()<=0?this.touchdown():this.x<0||this.x>r.W?this.end("lost",`flew off the ${this.x<0?"left":"right"} edge`):this.y>r.H+120?this.end("lost","flew off into space"):this.t>=r.maxT&&this.end("timeout",`still hovering after ${r.maxT} s`)}touchdown(){let{safe:t,padW:r}=$;this.y=$n(this.sc,this.x)+$.legH,this.path.push([this.x,this.y]);let n=this.x-this.sc.padX,s=Math.abs(n)<=r/2,a=[];if(this.vy<-t.vy&&a.push(`fell too fast (vy ${this.vy.toFixed(1)} m/s, limit ${t.vy})`),Math.abs(this.vx)>t.vx&&a.push(`sliding sideways (vx ${this.vx.toFixed(1)} m/s, limit ${t.vx})`),Math.abs(this.ang)>t.ang&&a.push(`tilted ${ee(this.ang)}\xB0 (limit ${ee(t.ang)}\xB0)`),!a.length&&s)return this.end("landed","landed on the pad");if(s||a.push(`${Math.abs(n).toFixed(0)} m ${n<0?"left":"right"} of the pad`),a.length===1&&!s)return this.end("off-pad",`landed softly but ${a[0]}`);this.end("crashed",a.join(", "))}end(t,r){this.minD=Math.min(this.minD,this.padDist());let n=ce,s=t!=="lost"&&t!=="timeout",a=Math.hypot(this.vx,this.vy),o={air:n.air*Math.min(1,this.t/$.maxT),near:n.near*Math.max(0,1-this.minD/n.nearRange),speed:s?n.speed*Math.max(0,1-a/40):0,tilt:s?n.tilt*Math.max(0,1-Math.abs(this.ang)/1.2):0,landed:t==="landed"?n.landed:0,fuel:t==="landed"?n.fuel*this.fuel:0};for(let c in o)o[c]=Math.round(o[c]*10)/10;let i=Object.values(o).reduce((c,l)=>c+l,0);this.result={outcome:t,why:r,score:Math.round(i),parts:o,closest:Math.round(this.minD),endDist:Math.round(this.padDist()),off:Math.round(this.x-this.sc.padX),vx:this.vx,vy:this.vy,speed:a,ang:this.ang,fuel:this.fuel,t:this.t}}},ee=e=>Math.round(e*180/Math.PI);function Mn(e){for(;;){let t=e.next();if(t.done)return t.value}}async function Pt(e,t,r=10){let n=new MessageChannel,s;n.port1.onmessage=()=>s();let a=performance.now();try{for(;;){let o=e.next();if(o.done)return o.value;performance.now()-a<r||(t&&t(o.value),await new Promise(i=>{s=i,n.port2.postMessage(0)}),a=performance.now())}}finally{n.port1.close()}}var Ps=Math.ceil($.maxT/$.dt)+2;function ze(e,t){let r=0,n=0,s=[];for(let a of t){let o=new ge(a);for(let i=0;i<Ps&&!o.result;i++)o.step(e);r+=o.result.score,s.push(o.result.score),o.result.outcome==="landed"&&n++}return{avg:r/t.length,landed:n,scores:s}}var Is=e=>[e*3,e*2,e,e*.4,e*.1].map(t=>Math.round(t*100)/100).filter(t=>t>0),En=(...e)=>Mn(It(...e));function*It(e,t,r){let n=Is(r),s=e.clone(),a=ze(s,t),o=[],i=s.all();for(let[c,l]of i.entries()){let u=s.get(l);for(let f of[1,-1])for(let p of n){let m=s.set(l,u+f*p);if(m!==u){let h=ze(s,t);o.push({name:l.name,ref:l,from:u,to:m,avg:h.avg,gain:h.avg-a.avg,landed:h.landed,scores:h.scores})}s.set(l,u),yield c/i.length}}return o.sort((c,l)=>l.gain-c.gain),{step:r,sizes:n,base:a.avg,landed:a.landed,scores:a.scores,n:t.length,moves:o}}function*Ls(e,t,r,n,s){let a=e.clone(),o=[];for(let i=0;i<r.length;i++)for(let c=i+1;c<r.length;c++){let l=r[i],u=r[c];if(l.name===u.name)continue;a.set(l.ref,l.to),a.set(u.ref,u.to);let f=ze(a,t);a.set(l.ref,l.from),a.set(u.ref,u.from),f.avg>(s??Math.max(l.avg,u.avg))+.05&&o.push({a:i,b:c,avg:f.avg,gain:f.avg-n,landed:f.landed,scores:f.scores}),yield i/r.length}return o.sort((i,c)=>c.avg-i.avg)}var Nn=(...e)=>Mn(Lt(...e));function*Lt(e,t,r,n=40,s=5){let a=r.moves.slice(0,n);return(yield*Ls(e,t,a,r.base,-1/0)).filter(o=>o.gain>.05).slice(0,s).map(o=>{let i=a[o.a],c=a[o.b];return{name:`${i.name} + ${c.name}`,avg:o.avg,gain:o.gain,landed:o.landed,scores:o.scores,edits:[i,c].map(l=>({name:l.name,ref:l.ref,from:l.from,to:l.to}))}})}function An(e,t,r){let n=e.clone();for(let o of r)n.set(o.ref,o.to);let s=ze(n,t),a=r.map(o=>{if(r.length===1)return null;n.set(o.ref,o.from);let i=ze(n,t);return n.set(o.ref,o.to),s.avg-i.avg});return{...s,credit:a}}var Os=Object.defineProperty,Us=Object.defineProperties,Ds=Object.getOwnPropertyDescriptors,ut=Object.getOwnPropertySymbols,Vn=Object.prototype.hasOwnProperty,Qn=Object.prototype.propertyIsEnumerable,Jt=(e,t)=>(t=Symbol[e])?t:Symbol.for("Symbol."+e),Ws=Math.pow,Yt=(e,t,r)=>t in e?Os(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r,L=(e,t)=>{for(var r in t||(t={}))Vn.call(t,r)&&Yt(e,r,t[r]);if(ut)for(var r of ut(t))Qn.call(t,r)&&Yt(e,r,t[r]);return e},ne=(e,t)=>Us(e,Ds(t)),Rn=(e,t)=>{var r={};for(var n in e)Vn.call(e,n)&&t.indexOf(n)<0&&(r[n]=e[n]);if(e!=null&&ut)for(var n of ut(e))t.indexOf(n)<0&&Qn.call(e,n)&&(r[n]=e[n]);return r},v=(e,t,r)=>Yt(e,typeof t!="symbol"?t+"":t,r),w=(e,t,r)=>new Promise((n,s)=>{var a=c=>{try{i(r.next(c))}catch(l){s(l)}},o=c=>{try{i(r.throw(c))}catch(l){s(l)}},i=c=>c.done?n(c.value):Promise.resolve(c.value).then(a,o);i((r=r.apply(e,t)).next())}),Se=function(e,t){this[0]=e,this[1]=t},Xt=(e,t,r)=>{var n=(o,i,c,l)=>{try{var u=r[o](i),f=(i=u.value)instanceof Se,p=u.done;Promise.resolve(f?i[0]:i).then(m=>f?n(o==="return"?o:"next",i[1]?{done:m.done,value:m.value}:m,c,l):c({value:m,done:p})).catch(m=>n("throw",m,c,l))}catch(m){l(m)}},s=o=>a[o]=i=>new Promise((c,l)=>n(o,i,c,l)),a={};return r=r.apply(e,t),a[Jt("asyncIterator")]=()=>a,s("next"),s("throw"),s("return"),a},Xn=(e,t,r)=>(t=e[Jt("asyncIterator")])?t.call(e):(e=e[Jt("iterator")](),t={},r=(n,s)=>(s=e[n])&&(t[n]=a=>new Promise((o,i,c)=>(a=s.call(e,a),c=a.done,Promise.resolve(a.value).then(l=>o({value:l,done:c}),i)))),r("next"),r("return"),t),Zn={maxFileSize:4*1024*1024*1024-1,shardSize:2*1024*1024*1024},er=1179993927,tr="general.alignment",js="split.no",nr="split.count",qs="split.tensors.count",zs={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},rr=class extends Error{},Bs=class{constructor(e){this.bytes=e,v(this,"pos",0),v(this,"view"),this.view=new DataView(e.buffer,e.byteOffset,e.byteLength)}need(e){if(this.pos+e>this.bytes.byteLength)throw new rr}u32(){this.need(4);let e=this.view.getUint32(this.pos,!0);return this.pos+=4,e}u16(){this.need(2);let e=this.view.getUint16(this.pos,!0);return this.pos+=2,e}u64(){this.need(8);let e=Number(this.view.getBigUint64(this.pos,!0));return this.pos+=8,e}skip(e){this.need(e),this.pos+=e}str(){let e=this.u64();this.need(e);let t=new TextDecoder().decode(this.bytes.subarray(this.pos,this.pos+e));return this.pos+=e,t}skipValue(e){if(e===8)this.skip(this.u64());else if(e===9){let t=this.u32(),r=this.u64();if(t===8||t===9)for(let n=0;n<r;n++)this.skipValue(t);else this.skip(r*this.typeSize(t))}else this.skip(this.typeSize(e))}slice(e){return this.bytes.slice(e,this.pos)}typeSize(e){let t=zs[e];if(t===void 0)throw new Error(`Unknown GGUF type ${e}`);return t}},Gs=e=>{let t=new Bs(e);if(t.u32()!==er)throw new Error("Not a GGUF file");let r=t.u32();if(r<2)throw new Error(`Unsupported GGUF version ${r}`);let n=t.u64(),s=t.u64(),a=[],o=32,i=0,c="",l="";for(let p=0;p<s;p++){let m=t.pos,h=t.str(),b=t.u32();h===tr&&b===4?o=t.u32():h===nr&&b===2?i=t.u16():h==="general.architecture"&&b===8?c=t.str():h==="general.type"&&b===8?l=t.str():t.skipValue(b),a.push({key:h,raw:t.slice(m)})}let u=[];for(let p=0;p<n;p++){let m=t.pos,h=t.str(),b=t.u32();t.skip(b*8+4);let k=t.slice(m);u.push({name:h,raw:k,offset:t.u64()})}let f=Math.ceil(t.pos/o)*o;return{version:r,splitCount:i,arch:c,type:l,kvs:a,tensors:u,alignment:o,dataStart:f}},sr=e=>w(void 0,null,function*(){let t=8388608;for(;;){t=Math.min(t,e.size);let r=new Uint8Array(yield e.slice(0,t).arrayBuffer());try{return Gs(r)}catch(n){if(!(n instanceof rr)||t===e.size)throw n;t*=4}}}),Hs=e=>w(void 0,null,function*(){let t=yield sr(e);return{arch:t.arch,type:t.type,splitCount:t.splitCount,tensorNames:t.tensors.map(r=>r.name)}}),Js=class{constructor(){v(this,"parts",[]),v(this,"length",0)}bytes(e){this.parts.push(e),this.length+=e.byteLength}num(e,t,r){let n=new Uint8Array(t);r(new DataView(n.buffer)),this.bytes(n)}u16(e){this.num(e,2,t=>t.setUint16(0,e,!0))}u32(e){this.num(e,4,t=>t.setUint32(0,e,!0))}i32(e){this.num(e,4,t=>t.setInt32(0,e,!0))}u64(e){this.num(e,8,t=>t.setBigUint64(0,BigInt(e),!0))}str(e){let t=new TextEncoder().encode(e);this.u64(t.byteLength),this.bytes(t)}finish(e){let t=Math.ceil(this.length/e)*e,r=new Uint8Array(t),n=0;for(let s of this.parts)r.set(s,n),n+=s.byteLength;return r}},Ys=e=>w(void 0,null,function*(){let{maxFileSize:t,shardSize:r}=Zn;if(e.size<t)return[e];let n=yield sr(e);if(n.splitCount>1)throw new Error("A shard of a split GGUF is bigger than 4GB, please split the model into smaller shards");let{tensors:s,alignment:a,dataStart:o}=n,i=e.size-o,c=[],l=0;s.forEach((m,h)=>{let b=h+1<s.length?s[h+1].offset:i;if(b<m.offset||h===0&&m.offset!==0)throw new Error("GGUF tensors are not stored in order");(c.length===0||b-l>r)&&(c.push([]),l=m.offset),c[c.length-1].push(m)});let u=n.kvs.find(m=>m.key===tr),f=(e.name||"model").replace(/\.gguf$/i,""),p=m=>String(m).padStart(5,"0");return c.map((m,h)=>{let b=m[0].offset,k=h+1<c.length?c[h+1][0].offset:i,y=h===0?n.kvs.filter(I=>!I.key.startsWith("split.")):u?[u]:[],g=new Js;g.u32(er),g.u32(n.version),g.u64(m.length),g.u64(y.length+3);for(let I of y)g.bytes(I.raw);g.str(js),g.u32(2),g.u16(h),g.str(nr),g.u32(2),g.u16(c.length),g.str(qs),g.u32(5),g.i32(s.length);for(let I of m)g.bytes(I.raw),g.u64(I.offset-b);let x=g.finish(a),E=e.slice(o+b,o+k);return new File([x,E],`${f}-${p(h+1)}-of-${p(c.length)}.gguf`)})}),ar=1,or={erro_evt:{name:"erro_evt",structName:"glue_msg_error",className:"GlueMsgError",fields:[{type:"str",name:"message",isNullable:!1}]},load_req:{name:"load_req",structName:"glue_msg_load_req",className:"GlueMsgLoadReq",fields:[{type:"arr_str",name:"model_paths",isNullable:!1},{type:"str",name:"mmproj_path",isNullable:!0},{type:"bool",name:"n_ctx_auto",isNullable:!1},{type:"bool",name:"use_mmap",isNullable:!1},{type:"bool",name:"use_mlock",isNullable:!1},{type:"int",name:"n_gpu_layers",isNullable:!1},{type:"bool",name:"token_embd_on_gpu",isNullable:!0},{type:"int",name:"rpc_mem_max",isNullable:!0},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_threads",isNullable:!1},{type:"str",name:"model_alias",isNullable:!0},{type:"int",name:"log_level",isNullable:!0},{type:"bool",name:"embeddings",isNullable:!0},{type:"bool",name:"offload_kqv",isNullable:!0},{type:"int",name:"n_batch",isNullable:!0},{type:"int",name:"n_ubatch",isNullable:!0},{type:"int",name:"n_parallel",isNullable:!0},{type:"str",name:"pooling_type",isNullable:!0},{type:"str",name:"rope_scaling_type",isNullable:!0},{type:"float",name:"rope_freq_base",isNullable:!0},{type:"float",name:"rope_freq_scale",isNullable:!0},{type:"float",name:"yarn_ext_factor",isNullable:!0},{type:"float",name:"yarn_attn_factor",isNullable:!0},{type:"float",name:"yarn_beta_fast",isNullable:!0},{type:"float",name:"yarn_beta_slow",isNullable:!0},{type:"int",name:"yarn_orig_ctx",isNullable:!0},{type:"str",name:"cache_type_k",isNullable:!0},{type:"str",name:"cache_type_v",isNullable:!0},{type:"bool",name:"kv_unified",isNullable:!0},{type:"bool",name:"flash_attn",isNullable:!0},{type:"bool",name:"swa_full",isNullable:!0},{type:"int",name:"n_ctx_checkpoints",isNullable:!0},{type:"int",name:"checkpoint_min_step",isNullable:!0},{type:"str",name:"chat_template",isNullable:!0},{type:"bool",name:"jinja",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_keys",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_vals",isNullable:!0},{type:"bool",name:"reasoning",isNullable:!0},{type:"int",name:"image_min_tokens",isNullable:!0},{type:"int",name:"image_max_tokens",isNullable:!0},{type:"bool",name:"warmup",isNullable:!0},{type:"bool",name:"no_kv_offload",isNullable:!0},{type:"bool",name:"mmproj_offload",isNullable:!0},{type:"bool",name:"cont_batching",isNullable:!0},{type:"int",name:"n_keep",isNullable:!0},{type:"bool",name:"ctx_shift",isNullable:!0},{type:"bool",name:"cache_idle_slots",isNullable:!0},{type:"int",name:"n_cache_reuse",isNullable:!0},{type:"arr_str",name:"lora_paths",isNullable:!0},{type:"arr_float",name:"lora_scales",isNullable:!0},{type:"bool",name:"lora_init_without_apply",isNullable:!0},{type:"str",name:"spec_draft_model",isNullable:!0},{type:"int",name:"spec_draft_ngl",isNullable:!0},{type:"int",name:"spec_draft_n_max",isNullable:!0},{type:"int",name:"spec_draft_n_min",isNullable:!0},{type:"float",name:"spec_draft_p_min",isNullable:!0},{type:"int",name:"spec_draft_threads",isNullable:!0},{type:"int",name:"spec_draft_threads_batch",isNullable:!0},{type:"str",name:"spec_type",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_n",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_m",isNullable:!0},{type:"int",name:"spec_ngram_simple_min_hits",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_min",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_max",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_match",isNullable:!0},{type:"arr_str",name:"kv_overrides_keys",isNullable:!0},{type:"arr_str",name:"kv_overrides_vals",isNullable:!0},{type:"int",name:"reasoning_budget_tokens",isNullable:!0},{type:"str",name:"reasoning_budget_message",isNullable:!0},{type:"str",name:"reasoning_format",isNullable:!0},{type:"bool",name:"skip_chat_parsing",isNullable:!0},{type:"bool",name:"prefill_assistant",isNullable:!0}]},load_res:{name:"load_res",structName:"glue_msg_load_res",className:"GlueMsgLoadRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"n_rpc_workers",isNullable:!1},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_batch",isNullable:!1},{type:"int",name:"n_ubatch",isNullable:!1},{type:"int",name:"n_vocab",isNullable:!1},{type:"int",name:"n_ctx_train",isNullable:!1},{type:"int",name:"n_embd",isNullable:!1},{type:"int",name:"n_layer",isNullable:!1},{type:"arr_str",name:"metadata_key",isNullable:!1},{type:"arr_str",name:"metadata_val",isNullable:!1},{type:"int",name:"token_bos",isNullable:!1},{type:"int",name:"token_eos",isNullable:!1},{type:"int",name:"token_eot",isNullable:!1},{type:"arr_int",name:"list_tokens_eog",isNullable:!1},{type:"bool",name:"add_bos_token",isNullable:!1},{type:"bool",name:"add_eos_token",isNullable:!1},{type:"bool",name:"has_encoder",isNullable:!1},{type:"int",name:"token_decoder_start",isNullable:!1},{type:"str",name:"media_marker",isNullable:!1},{type:"bool",name:"has_image_input",isNullable:!1},{type:"bool",name:"has_audio_input",isNullable:!1},{type:"bool",name:"has_video_input",isNullable:!1},{type:"bool",name:"has_audio_output",isNullable:!1},{type:"bool",name:"has_chat",isNullable:!1},{type:"bool",name:"has_audio_stream",isNullable:!1},{type:"bool",name:"has_live_asr",isNullable:!1},{type:"bool",name:"has_audio_duplex",isNullable:!1},{type:"int",name:"audio_input_rate",isNullable:!1},{type:"int",name:"audio_output_rate",isNullable:!1},{type:"int",name:"audio_output_channels",isNullable:!1},{type:"arr_str",name:"audio_voices",isNullable:!1}]},cmpl_req:{name:"cmpl_req",structName:"glue_msg_completion_req",className:"GlueMsgCompletionReq",fields:[{type:"bool",name:"is_chat",isNullable:!1},{type:"bool",name:"is_asr",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},cmpl_res:{name:"cmpl_res",structName:"glue_msg_completion_res",className:"GlueMsgCompletionRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},embd_req:{name:"embd_req",structName:"glue_msg_embedding_req",className:"GlueMsgEmbeddingReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},embd_res:{name:"embd_res",structName:"glue_msg_embedding_res",className:"GlueMsgEmbeddingRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rrnk_req:{name:"rrnk_req",structName:"glue_msg_rerank_req",className:"GlueMsgRerankReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rrnk_res:{name:"rrnk_res",structName:"glue_msg_rerank_res",className:"GlueMsgRerankRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},sys1_req:{name:"sys1_req",structName:"glue_msg_systemone_req",className:"GlueMsgSystemoneReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},sys1_res:{name:"sys1_res",structName:"glue_msg_systemone_res",className:"GlueMsgSystemoneRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},tts__req:{name:"tts__req",structName:"glue_msg_tts_req",className:"GlueMsgTtsReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},tts__res:{name:"tts__res",structName:"glue_msg_tts_res",className:"GlueMsgTtsRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtst_req:{name:"rtst_req",structName:"glue_msg_realtime_start_req",className:"GlueMsgRealtimeStartReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rtst_res:{name:"rtst_res",structName:"glue_msg_realtime_start_res",className:"GlueMsgRealtimeStartRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtsd_req:{name:"rtsd_req",structName:"glue_msg_realtime_send_req",className:"GlueMsgRealtimeSendReq",fields:[{type:"int",name:"req_id",isNullable:!1},{type:"str",name:"data_json",isNullable:!1}]},rtsd_res:{name:"rtsd_res",structName:"glue_msg_realtime_send_res",className:"GlueMsgRealtimeSendRes",fields:[{type:"bool",name:"success",isNullable:!1}]},gres_req:{name:"gres_req",structName:"glue_msg_get_result_req",className:"GlueMsgGetResultReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},gres_res:{name:"gres_res",structName:"glue_msg_get_result_res",className:"GlueMsgGetResultRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"bool",name:"has_more",isNullable:!1},{type:"bool",name:"is_error",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"raw",name:"data_raw",isNullable:!1}]},cncl_req:{name:"cncl_req",structName:"glue_msg_cancel_req",className:"GlueMsgCancelReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},cncl_res:{name:"cncl_res",structName:"glue_msg_cancel_res",className:"GlueMsgCancelRes",fields:[{type:"bool",name:"success",isNullable:!1}]},slsv_req:{name:"slsv_req",structName:"glue_msg_slot_save_req",className:"GlueMsgSlotSaveReq",fields:[{type:"int",name:"id_slot",isNullable:!1}]},slsv_res:{name:"slsv_res",structName:"glue_msg_slot_save_res",className:"GlueMsgSlotSaveRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_req:{name:"slrs_req",structName:"glue_msg_slot_restore_req",className:"GlueMsgSlotRestoreReq",fields:[{type:"int",name:"id_slot",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_res:{name:"slrs_res",structName:"glue_msg_slot_restore_res",className:"GlueMsgSlotRestoreRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1}]},tokn_req:{name:"tokn_req",structName:"glue_msg_tokenize_req",className:"GlueMsgTokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},tokn_res:{name:"tokn_res",structName:"glue_msg_tokenize_res",className:"GlueMsgTokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_req:{name:"dtkn_req",structName:"glue_msg_detokenize_req",className:"GlueMsgDetokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_res:{name:"dtkn_res",structName:"glue_msg_detokenize_res",className:"GlueMsgDetokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},tbop_req:{name:"tbop_req",structName:"glue_msg_test_backend_ops_req",className:"GlueMsgTestBackendOpsReq",fields:[{type:"arr_str",name:"args",isNullable:!1}]},tbop_res:{name:"tbop_res",structName:"glue_msg_test_backend_ops_res",className:"GlueMsgTestBackendOpsRes",fields:[{type:"int",name:"retcode",isNullable:!1},{type:"bool",name:"success",isNullable:!1}]}},Ge=new Uint8Array([71,76,85,69]),Zt=0,Ks=1,Vs=2,Qs=3,Xs=4,Zs=5,ea=6,ta=7,na=8,ra=9,sa=10,ir={str:Xs,int:Vs,float:Qs,bool:Ks,raw:Zs,arr_str:ra,arr_int:ta,arr_float:na,arr_bool:ea,arr_raw:sa,null:Zt};function aa(e){let t=0,r=new DataView(e.buffer),n=()=>{let y=r.getUint32(t,!0);return t+=4,y},s=()=>{let y=r.getInt32(t,!0);return t+=4,y},a=()=>{let y=r.getFloat32(t,!0);return t+=4,y},o=()=>n()!==0,i=y=>{let g=y??n(),x=new TextDecoder().decode(e.slice(t,t+g));return t+=g,x},c=()=>{let y=n(),g=e.slice(t,t+y);return t+=y,g},l=y=>{let g=n(),x=new Array(g);for(let E=0;E<g;E++)x[E]=y();return x},u=()=>null,f=y=>{switch(y.type){case"str":return i();case"int":return s();case"float":return a();case"bool":return o();case"raw":return c();case"arr_str":return l(i);case"arr_int":return l(s);case"arr_float":return l(a);case"arr_bool":return l(o);case"arr_raw":return l(c);case"null":return u()}},p=e[0]===Ge[0]&&e[1]===Ge[1]&&e[2]===Ge[2]&&e[3]===Ge[3];if(t+=4,!p)throw new Error("Invalid magic number");if(n()!==ar)throw new Error("Invalid version number");let h=i(8),b=or[h];if(!b)throw new Error(`Unknown message name: ${h}`);let k={_name:h};for(let y of b.fields){let g=n();if(g===Zt){if(!y.isNullable)throw new Error(`${h}: Expect field ${y.name} to be non-nullable`);k[y.name]=null;continue}if(g!==ir[y.type])throw new Error(`${h}: Expect field ${y.name} to have type ${y.type}`);k[y.name]=f(y)}return k}function oa(e){let t=or[e._name];if(!t)throw new Error(`Unknown message name: ${e._name}`);let r=[],n=h=>{let b=new ArrayBuffer(4);new DataView(b).setUint32(0,h,!0),r.push(new Uint8Array(b))},s=h=>{let b=new ArrayBuffer(4);new DataView(b).setInt32(0,h,!0),r.push(new Uint8Array(b))},a=h=>{let b=new ArrayBuffer(4);new DataView(b).setFloat32(0,h,!0),r.push(new Uint8Array(b))},o=h=>{n(h?1:0)},i=h=>{let b=new TextEncoder().encode(h);n(b.byteLength),r.push(b)},c=h=>{n(h.byteLength),r.push(h)},l=(h,b)=>{n(h.length);for(let k of h)b(k)},u=()=>{};r.push(Ge),n(ar);{let h=new TextEncoder().encode(e._name);r.push(h)}for(let h of t.fields){let b=e[h.name];if(!h.isNullable&&b==null)throw new Error(`${e._name}: Expect field ${h.name} to be non-nullable`);if(b==null){n(Zt);continue}switch(n(ir[h.type]),h.type){case"str":i(b);break;case"int":s(b);break;case"float":a(b);break;case"bool":o(b);break;case"raw":c(b);break;case"arr_str":l(b,i);break;case"arr_int":l(b,s);break;case"arr_float":l(b,a);break;case"arr_bool":l(b,o);break;case"arr_raw":l(b,c);break;case"null":u();break}}let f=r.reduce((h,b)=>h+b.byteLength,0),p=new Uint8Array(f),m=0;for(let h of r)p.set(h,m),m+=h.byteLength;return p}var Ao=new TextDecoder,Tn=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,Fn=e=>{let t=e.match(Tn);return t?{baseURL:e.replace(Tn,""),current:parseInt(t[1]),total:parseInt(t[2])}:{baseURL:e,current:1,total:1}},ia=e=>{e.every(r=>!!r.name)&&e.length>1&&e.sort((n,s)=>{let a=Fn(n.name),o=Fn(s.name);return a.current-o.current})},la=e=>new Promise(t=>setTimeout(t,e)),Cn=e=>typeof document>"u"?new URL(e,self.location.href).href:new URL(e,document.baseURI).href,Pn=(e,t)=>Array(Math.max(t-String(e).length+1,0)).join("0")+e,Ot=e=>e.reduce((t,r)=>t+r,0),ft=e=>!!e?.startsWith,lr="mmproj.gguf",cr="draft.gguf",In=e=>w(void 0,null,function*(){let t;try{t=yield Hs(e)}catch{return{role:"model"}}if(t.arch==="clip")return{role:"mmproj"};if(t.type==="adapter")return{role:"lora"};if(t.arch==="dflash")return{role:"draft",spec_type:"draft-dflash"};if(t.arch==="eagle3")return{role:"draft",spec_type:"draft-eagle3"};if(t.splitCount<=1){let r=new Set,n=new Set;for(let s of t.tensorNames){let a=s.match(/^blk\.(\d+)\.(nextn\.)?/);a&&(r.add(a[1]),a[2]&&n.add(a[1]))}if(n.size>0&&[...r].every(s=>n.has(s)))return{role:"draft",spec_type:"draft-mtp"}}return{role:"model"}}),ca=(e,t,...r)=>w(void 0,[e,t,...r],function*(n,s,a=[]){let o=[],i=null,c=null,l=[...a],u=(k,y)=>{if(c)throw new Error("More than one speculative draft model is given");c={blob:k,spec_type:y}};if(s){let k=yield In(s);u(s,k.role==="draft"?k.spec_type:"draft-simple")}for(let k of n){let y=yield In(k);if(y.role==="mmproj"){if(i)throw new Error("More than one mmproj file is given");i=k}else y.role==="lora"?l.push(k):y.role==="draft"?u(k,y.spec_type):o.push(k)}if(o.length===0)throw new Error("No model file is given");o.length===1&&o.splice(0,1,...yield Ys(o[0])),ia(o);let f=o.map((k,y)=>({blob:k,name:`model-${Pn(y+1,5)}-of-${Pn(o.length,5)}.gguf`})),p=i?{blob:i,name:lr}:null,m=c,h=m?{blob:m.blob,name:cr,spec_type:m.spec_type}:null,b=l.map((k,y)=>({blob:k,name:`lora-${y+1}.gguf`}));return{llm:f,mmproj:p,draft:h,loras:b,all:[...f,...p?[p]:[],...h?[{blob:h.blob,name:h.name}]:[],...b]}}),Ln=()=>(e=>w(void 0,null,function*(){try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(e)}catch{return!1}}))(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11])),da=()=>w(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11]))}),ua=()=>w(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}),ht=()=>!!WebAssembly.Suspending,On=()=>!!navigator.gpu,dr=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11])),ha=()=>w(void 0,null,function*(){if(!(yield da()))throw new Error("WebAssembly runtime does not support exception handling");if(!(yield ua()))throw new Error("WebAssembly runtime does not support SIMD")}),Ut=()=>!!navigator.userAgent.match(/Firefox\/([0-9\.]+)(?:\s|$)/),fa=/^.*\.gguf(?:\?.*)?$/,ma=e=>fa.test(e),ur=()=>!!navigator.userAgent.match(/Version\/([0-9\._]+).*Mobile.*Safari.*/),hr=e=>{let t=URL.createObjectURL(ft(e)?new Blob([e],{type:"text/javascript"}):e);return new Worker(t,{type:"module"})},pa=e=>(...t)=>{let r=[],n,s;return r.push(new Promise((a,o)=>{n=a,s=o})),e(...t,(a,o,i)=>{if(i){s(i);return}n([a,o]),r.push(new Promise((c,l)=>{n=c,s=l}))}),(function(){return Xt(this,null,function*(){let a;for(let o=0,i=!1;!i;o++)[a,i]=yield new Se(r[o]),delete r[o],a!==void 0&&(yield a)})})()},dt=e=>ht()||e,ga=()=>!ht()||!dr(),Un=16,Dn={autoMinSize:2.5*1024*1024*1024,mainMemMax:3584},Dt="b12637-0b51bb2",wa=`// Start the main llama.cpp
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
`,ya=`let accessHandle;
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
`,ba=`// Firefox resolves WebGPU promises (onSubmittedWorkDone, mapAsync) only on a 100 ms timer: https://bugzilla.mozilla.org/show_bug.cgi?id=1870699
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
`,Wn=`// transport for ggml-rpc between wasm instances, see cpp/wllama-rpc-transport.cpp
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
`,fr=new WeakMap,_a=e=>fr.get(e),va=class{isSupported(){var e;return typeof navigator<"u"&&"storage"in navigator&&!!((e=navigator.storage)!=null&&e.getDirectory)}read(e){return w(this,null,function*(){try{let n=yield(yield(yield lt()).getFileHandle(e)).getFile();return fr.set(n,[mr,e]),n}catch{return null}})}write(e,t,r,n=0){return w(this,null,function*(){let s=yield jn(e,n),a=t.getReader();try{for(;;){let{done:o,value:i}=yield a.read();if(o)break;yield s.write(i)}}finally{yield s.close()}})}canWriteAt(){return!0}openWriter(e,t){return w(this,null,function*(){let r=yield jn(e,t),n=Promise.resolve(),s=a=>n=n.then(a,a);return{write:(a,o)=>s(()=>r.writeAt(a,o)),close:()=>s(()=>r.close())}})}getSize(e){return w(this,null,function*(){try{return(yield(yield(yield lt()).getFileHandle(e)).getFile()).size}catch{return-1}})}list(){return w(this,null,function*(){let e=yield lt(),t=[];try{for(var r=Xn(e.entries()),n,s,a;n=!(s=yield r.next()).done;n=!1){let[o,i]=s.value;if(i.kind==="file"){let c=yield i.getFile();t.push({key:o,size:c.size})}}}catch(o){a=[o]}finally{try{n&&(s=r.return)&&(yield s.call(r))}finally{if(a)throw a[0]}}return t})}delete(e){return w(this,null,function*(){try{yield(yield lt()).removeEntry(e)}catch(t){if(t?.name!=="NotFoundError")throw t}})}},mr="cache";function lt(){return w(this,null,function*(){return(yield navigator.storage.getDirectory()).getDirectoryHandle(mr,{create:!0})})}function jn(e,t){return w(this,null,function*(){let r=hr(ya),n,s;r.onmessage=o=>{o.data.ok?n(null):o.data.err&&s(o.data.err)},r.onerror=o=>{var i;return s?.((i=o.message)!=null?i:o)};let a=o=>new Promise((i,c)=>{n=i,s=c,r.postMessage(o,ur()?void 0:{transfer:"buf"in o&&o.buf?[o.buf.buffer]:[]})});return yield a({action:"open",filename:e,offset:t}),{write:o=>a({action:"write",buf:o}),writeAt:(o,i)=>a({action:"write-at",buf:i,pos:o}),close:()=>w(this,null,function*(){yield a({action:"close"}),r.terminate()})}})}var ka="fs.read_req",qn="wllama_js",xa=`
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
`,Wt=class{constructor(e,t,r,n){v(this,"resources"),v(this,"logger"),v(this,"suppressNativeLog"),v(this,"taskQueue",[]),v(this,"taskId",1),v(this,"resultQueue",[]),v(this,"busy",!1),v(this,"exited",!1),v(this,"exitCtrl",new AbortController),v(this,"worker"),v(this,"multiThread"),v(this,"nbThread"),v(this,"useAsyncFile"),v(this,"fileBlobs",new Map),this.resources=e,this.nbThread=t,this.multiThread=t>0,this.logger=n,this.suppressNativeLog=r,this.useAsyncFile=dt(e.compat)}compileWasm(){return w(this,null,function*(){let e=this.resources.wasmPath,t=()=>fetch(e,{credentials:"same-origin",signal:this.exitCtrl.signal});if(typeof WebAssembly.compileStreaming=="function")try{return yield WebAssembly.compileStreaming(t())}catch(n){this.throwIfExited(),this.logger.warn(`wasm streaming compile failed: ${n}; falling back to ArrayBuffer instantiation`)}let r=yield t();if(!r.ok)throw new Error(`Failed to fetch wasm from ${e}`);return yield WebAssembly.compile(yield r.arrayBuffer())})}getModuleCode(e){return w(this,null,function*(){let t;if(this.resources.jsPath)if(this.resources.jsPath.code)t=this.resources.jsPath.code;else if(ft(this.resources.jsPath)){let r=yield fetch(this.resources.jsPath,{signal:this.exitCtrl.signal});if(!r.ok)throw new Error(`Failed to fetch worker code from ${this.resources.jsPath}`);t=yield r.text()}else throw new Error("No JS code provided for worker");else return this.getEmbeddedModuleCode(e);return t.includes("var Module")?t:(this.logger.warn('The worker JS has no emscripten code, using the JS embedded in the wasm file. The "worker" option of setCompat() is no longer needed.'),this.getEmbeddedModuleCode(e))})}getEmbeddedModuleCode(e){let t=WebAssembly.Module.customSections(e,qn);if(t.length===0)throw new Error(`The wasm file "${this.resources.wasmPath}" does not contain the JS code ("${qn}" section). Make sure the wasm file comes from the same version of wllama.`);return new TextDecoder().decode(t[0])}throwIfExited(){if(this.exited)throw new M("The model was unloaded","model_not_loaded")}moduleInit(e,t){return w(this,null,function*(){let r,n;try{r=yield this.compileWasm(),n=xa+(yield this.getModuleCode(r))}catch(l){throw this.throwIfExited(),l}this.throwIfExited(),this.resources.noWebGPU&&(n='try{Object.defineProperty(WorkerNavigator.prototype,"gpu",{get:()=>({requestAdapter:async()=>null})});}catch(e){}'+n);let s=n.replace("var Module","var ___Module"),a={pathConfig:{"wllama.wasm":this.resources.wasmPath},nbThread:this.nbThread,compat:this.resources.compat},o=[`const RUN_OPTIONS = ${JSON.stringify(a)};`,ba,`function wModuleInit() { ${s}; return Module; }`,Wn,wa].join(`;

`);this.worker=hr(o),this.worker.onmessage=this.onRecvMsg.bind(this),this.worker.onerror=this.logger.error;let i=yield this.pushTask({verb:"module.init",args:[new Blob([Wn,`;
`,n],{type:"text/javascript"}),this.useAsyncFile,r,t],callbackId:this.taskId++}),c=[];for(let l of e){let u=!this.useAsyncFile,f=yield this.fileAlloc(l.name,l.blob.size,u,this.useAsyncFile?_a(l.blob):void 0);c.push(L({id:f},l)),this.useAsyncFile&&this.fileBlobs.set(l.name,l.blob)}return this.useAsyncFile||(yield Promise.all(c.map(l=>this.fileWrite(l.id,l.blob)))),i})}wllamaStart(){return w(this,null,function*(){let e=yield this.pushTask({verb:"wllama.start",args:[],callbackId:this.taskId++});return this.parseResult(e)})}wllamaAction(e,t){return w(this,null,function*(){let r=oa(t),n=yield this.pushTask({verb:"wllama.action",args:[e,r],callbackId:this.taskId++}),s=aa(n);if(s._name==="erro_evt")throw new M(s.message,"inference_error");return s})}wllamaExit(){return w(this,null,function*(){this.worker&&this.worker.terminate(),this.exited=!0,this.exitCtrl.abort(),this.rejectAll(new M("The model was unloaded","model_not_loaded"))})}rpcServe(e,t){return w(this,null,function*(){yield this.pushTask({verb:"rpc.serve",args:[e,t],callbackId:this.taskId++})})}wllamaDebug(){return w(this,null,function*(){let e=yield this.pushTask({verb:"wllama.debug",args:[],callbackId:this.taskId++});return JSON.parse(e)})}fileAlloc(e,t,r,n){return w(this,null,function*(){return(yield this.pushTask({verb:"fs.alloc",args:[e,t,r,n],callbackId:this.taskId++})).fileId})}fileWrite(e,t){return w(this,null,function*(){let r=t.stream().getReader(),n=0;for(;;){let{done:s,value:a}=yield r.read();if(s)break;let o=a.byteLength;yield this.pushTask({verb:"fs.write",args:[e,a,n],callbackId:this.taskId++},[a.buffer]),n+=o}})}fileReadResponse(e,t,r){return w(this,null,function*(){var n;try{let s=this.fileBlobs.get(e);if(!s)throw new Error(`blob not found for name="${e}"`);let o=yield s.slice(t,t+r).arrayBuffer();this.worker.postMessage({verb:"fs.read_res",args:[o]},{transfer:[o]})}catch(s){this.logger.error("fileReadResponse failed, terminating worker:",s),(n=this.worker)==null||n.terminate(),this.worker=void 0,this.abort(`File read failed: ${s}`,s.stack||"")}})}parseResult(e){let t=JSON.parse(e);if(t&&t.error)throw new Kn("Unknown error, please see console.log","");return t}pushTask(e,t){return new Promise((r,n)=>{if(this.exited){n(new M("The model was unloaded","model_not_loaded"));return}this.taskQueue.push({resolve:r,reject:n,param:e,buffers:t}),this.runTaskLoop()})}runTaskLoop(){return w(this,null,function*(){var e;if(!this.busy){for(this.busy=!0;;){let t=this.taskQueue.shift();if(!t)break;this.resultQueue.push(t),this.worker.postMessage(t.param,ur()?void 0:{transfer:(e=t.buffers)!=null?e:[]})}this.busy=!1}})}onRecvMsg(e){if(!e.data)return;let{verb:t,args:r}=e.data;if(t&&t.startsWith("console.")){if(this.suppressNativeLog)return;t.endsWith("debug")&&this.logger.debug(...r),t.endsWith("log")&&this.logger.log(...r),t.endsWith("warn")&&this.logger.warn(...r),t.endsWith("error")&&this.logger.error(...r);return}else if(t==="signal.abort"){let[o,i,c,l]=r;l&&this.logger.error(l);let u="",f=String(i).replace("Build with -sASSERTIONS for more info.","");o==="abort"?(f=`(ABORT) ${f}`,u=c.replace(/\|/g,`
`)):o==="exception"&&(u=c),this.logger.error(`Stack trace (${o}):
`+u),this.abort(f,u);return}if(t===ka){let[o,i,c]=r;this.fileReadResponse(o,i,c).catch(()=>{});return}let{callbackId:n,result:s,err:a}=e.data;if(n){let o=this.resultQueue.findIndex(i=>i.param.callbackId===n);if(o!==-1){let i=this.resultQueue.splice(o,1)[0];a?i.reject(a):i.resolve(s)}else this.logger.error(`Cannot find waiting task with callbackId = ${n}`)}}abort(e,t){this.rejectAll(new Kn(e.length==0?"(unknown error)":e,t))}rejectAll(e){for(;this.resultQueue.length>0;){let t=this.resultQueue.pop();if(!t)break;t.reject(e)}for(;this.taskQueue.length>0;){let t=this.taskQueue.pop();if(!t)break;t.reject(e)}}},Kt="https://huggingface.co",Sa=["Q4_K_M","Q8_0"];function $a(e,t){return w(this,null,function*(){var r;let n=`${Kt}/api/models/${e}/tree/main?recursive=true`,s={Accept:"application/json"};t&&(s.Authorization=`Bearer ${t}`);let a=yield fetch(n,{headers:s});if(!a.ok){let o=a.statusText;try{o=(r=(yield a.json()).error)!=null?r:o}catch{}throw new Error(`HF API error (${a.status}): ${o}`)}return a.json()})}function jt(e,t){let r=t.match(/^(.+)-(\d{5})-of-(\d{5})\.gguf$/i);if(!r)return t;let n=`${r[1]}-00001-of-${r[3]}.gguf`;return e.some(s=>s.path===n)?n:t}function zn(e,t,r){let n=e.filter(s=>{if(s.type!=="file"||!s.path.toLowerCase().endsWith(".gguf"))return!1;let a=s.path.toLowerCase().includes("mmproj");return r?a:!a});if(n.length===0)return null;if(t){let s=t.toUpperCase(),a=n.find(o=>o.path.toUpperCase().includes(s));return a?jt(n,a.path):null}for(let s of Sa){let a=n.find(o=>o.path.toUpperCase().includes(s));if(a)return jt(n,a.path)}return jt(n,n[0].path)}function Ma(e){return w(this,null,function*(){let{repo:t,file:r,quant:n,mmprojFile:s,mmprojQuant:a,hfToken:o}=e,i=yield $a(t,o),c=r??zn(i,n,!1);if(!c)throw new Error(`No GGUF file found in repo "${t}"`);let l={url:`${Kt}/${t}/resolve/main/${c}`};if(s||a!==void 0){let u=s??zn(i,a,!0);u&&(l.mmprojUrl=`${Kt}/${t}/resolve/main/${u}`)}if(o){let u=new URLSearchParams({token:o});l.url+=`?${u}`,l.mmprojUrl&&(l.mmprojUrl+=`?${u}`)}return l})}function Ea(e,t){return w(this,null,function*(){if(!e.includes("/resolve/"))return;let r=e.replace("/resolve/","/raw/");try{let s=(yield fetch(r,{headers:t}).then(a=>a.text())).match(/^oid sha256:([0-9a-f]{64})$/m);return s?s[1]:void 0}catch{return}})}function qt(e){return{algorithm:"SHA-256",value:e}}var Na=class{isSupported(){var e;return typeof navigator<"u"&&typeof((e=navigator.crossOriginStorage)==null?void 0:e.getFileHandle)=="function"}read(e){return w(this,null,function*(){try{return(yield navigator.crossOriginStorage.getFileHandle(qt(e))).getFile()}catch{return null}})}write(e,t){return w(this,null,function*(){let n=yield(yield navigator.crossOriginStorage.getFileHandle(qt(e),{create:!0,origins:"*"})).createWritable(),s=t.getReader();try{for(;;){let{done:a,value:o}=yield s.read();if(a)break;yield n.write(o)}}finally{yield n.close()}})}getSize(e){return w(this,null,function*(){try{return(yield(yield navigator.crossOriginStorage.getFileHandle(qt(e))).getFile()).size}catch{return-1}})}list(){return w(this,null,function*(){throw new Error("not implemented")})}delete(e){return w(this,null,function*(){throw new Error("not implemented")})}},Aa=class{constructor(){v(this,"cos",new Na),v(this,"priv",new va)}isSupported(){return this.priv.isSupported()}read(e,t){return w(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){let r=yield this.cos.read(t.sha256);if(r)return r}return this.priv.read(e)})}write(e,t,r,n=0){return w(this,null,function*(){if(r?.sha256&&this.cos.isSupported()){if(n>0)throw new Error("COS backend cannot write at an offset");yield this.cos.write(r.sha256,t)}else yield this.priv.write(e,t,void 0,n)})}canWriteAt(e){return!(e?.sha256&&this.cos.isSupported())}openWriter(e,t,r){if(!this.canWriteAt(r))throw new Error("COS backend cannot write at an offset");return this.priv.openWriter(e,t)}getSize(e,t){return w(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){let r=yield this.cos.getSize(t.sha256);if(r!==-1)return r}return this.priv.getSize(e)})}list(){return w(this,null,function*(){return this.priv.list()})}delete(e){return w(this,null,function*(){return this.priv.delete(e)})}},we="__metadata__",Be="__partial__",Ra=5,Ta=4,zt={partsMinSize:64*1024*1024,partSize:32*1024*1024,savePrefixEvery:256*1024*1024},Fa="polyfill_for_older_version";function Bt(e){if(e&&e.sha256)return{sha256:e.sha256}}var en=class{constructor(e=[new Aa]){v(this,"sb");for(let t of e)if(t.isSupported()){this.sb=t;return}throw new Error("No supported storage backend found")}getNameFromURL(e){return w(this,null,function*(){return Ht(e,"")})}write(e,t,r){return w(this,null,function*(){yield this.sb.write(e,t),yield this.writeMetadata(e,r)})}download(e){return w(this,arguments,function*(t,r={}){var n,s,a,o,i,c,l,u,f,p,m,h,b,k,y,g;let x=yield Ht(t,""),E=yield Ea(t,(n=r.headers)!=null?n:{}),I=E?{sha256:E}:void 0,G=(o=(a=(s=this.sb).canWriteAt)==null?void 0:a.call(s,I))!=null?o:!1,T=0,C="",X=yield this.sb.getSize(x,I);if(X!==-1){let B=yield this.readMetadata(x);if(B?.originalURL===t&&B.originalSize===X){let te=L(L({},B),(i=r.metadataAdditional)!=null?i:{});JSON.stringify(te)!==JSON.stringify(B)&&(yield this.writeMetadata(x,te));return}let F=B?null:yield this.readMetadata(`${Be}${x}`),Fe=Math.min((c=F?.contiguous)!=null?c:X,X);if(G&&F?.originalURL===t&&Jn(F.etag)&&Fe<F.originalSize)T=Fe,C=F.etag;else{let te=yield fetch(t,L({method:"HEAD"},r.headers?{headers:r.headers}:{})),le=parseInt((l=te.headers.get("content-length"))!=null?l:"0",10),at=Hn(te.headers.get("etag")),Ft=F?.contiguous===void 0||F.contiguous===le;if(le>0&&le===X&&Ft){yield this.writeMetadata(x,L({originalURL:t,originalSize:le,etag:at,sha256:E},(u=r.metadataAdditional)!=null?u:{}));return}yield this.sb.delete(x),yield this.sb.delete(`${we}${x}`)}}let V=(f=r.retries)!=null?f:Ra,K=r.progressCallback,z=0,_=0,S=0,j=T,q=T>0,W=T,O=G,A=Gn(r.headers);for(;;){let B=!1;try{let F=yield fetch(t,L({headers:L(L({},A),T>0||O?{Range:`bytes=${T}-`}:{})},r.signal?{signal:r.signal}:{}));if(F.status===416&&T>0){T=0,q=!1;continue}if(!F.ok||!F.body)throw new Bn(`Failed to fetch ${t}: HTTP ${F.status}`);let Fe=(p=F.headers.get("etag"))!=null?p:"",te=Gt(F);if(T>0){if(!(F.status===206&&Fe===C&&te?.start===T)&&(T=0,q=!1,F.status===206)){yield F.body.cancel();continue}}else if(F.status===206&&!te){if(yield F.body.cancel(),!O)throw new Error(`A partial response that cannot be checked: ${t}`);O=!1;continue}else if(F.status===206&&te&&te.start!==0)throw yield F.body.cancel(),new Error(`Wrong range from the server: ${t}`);C=Fe,z=F.status===206?(m=te?.total)!=null?m:0:parseInt((h=F.headers.get("content-length"))!=null?h:"0",10),q=G&&Jn(C)&&z>0,q&&T===0&&(yield this.sb.delete(x),yield this.writeMetadata(`${Be}${x}`,{originalURL:t,originalSize:z,etag:C})),_=T;let le=(b=r.connections)!=null?b:Ta;if(q&&F.status===206&&le>1&&z-T>=zt.partsMinSize&&this.sb.openWriter){let Ce=0;if(yield this.downloadParts({url:t,fileKey:x,hint:I,response:F,offset:T,total:z,etag:C,connections:le,options:r,onBytes:We=>{_+=We;let je=Date.now();K&&je-Ce>100&&(Ce=je,K({loaded:_,total:z}))},onPrefix:We=>W=We}),K?.({loaded:_,total:z}),_<z)throw new Error(`Incomplete download: ${_} of ${z} bytes`);break}let at=0,Ft=new TransformStream({transform(Ce,We){if(_+=Ce.byteLength,K){let je=Date.now();je-at>100&&(at=je,K({loaded:_,total:z}))}We.enqueue(Ce)},flush(){K?.({loaded:_,total:z||_})}});if(B=!0,yield this.sb.write(x,F.body.pipeThrough(Ft),I,T),z>0&&_<z)throw new Error(`Incomplete download: ${_} of ${z} bytes`);break}catch(F){if(F instanceof Bn||((k=r.signal)==null?void 0:k.aborted)||F?.name==="QuotaExceededError"||F?.name==="NoModificationAllowedError")throw F;let te=q?yield this.sb.getSize(x,I):0,le=Math.min(te,B?_:W);if(W=le,le>j?(S=0,j=le):S++,V===0||S>V)throw F;T=Math.max(le,0),S>0&&(yield la(1e3*Ws(2,S-1)),(y=r.signal)==null||y.throwIfAborted())}}let Y=L({originalURL:t,originalSize:z||_,etag:Hn(C)},(g=r.metadataAdditional)!=null?g:{});E&&(Y.sha256=E),yield this.writeMetadata(x,Y),yield this.sb.delete(`${we}${Be}${x}`)})}downloadParts(e){return w(this,null,function*(){var t,r,n,s;let{url:a,fileKey:o,offset:i,total:c,etag:l}=e,u=zt.partSize,f=Math.ceil((c-i)/u),p=_=>[i+_*u,Math.min(c,i+(_+1)*u)],m=Promise.resolve(),h=_=>m=m.then(()=>this.writeMetadata(`${Be}${o}`,{originalURL:a,originalSize:c,etag:l,contiguous:_}));yield h(i),e.onPrefix(i);let b=yield this.sb.openWriter(o,i,e.hint),k=new AbortController,y=()=>k.abort();(t=e.options.signal)==null||t.addEventListener("abort",y);let g=new Array(f).fill(!1),x=0,E=i,I=_=>w(this,null,function*(){for(g[_]=!0;x<f&&g[x];)x++;let S=Math.min(c,i+x*u);e.onPrefix(S),S-E>=zt.savePrefixEvery&&(E=S,yield h(S))}),G=(_,S,j)=>w(this,null,function*(){let q=_.getReader(),W=()=>q.cancel().catch(()=>{});k.signal.addEventListener("abort",W);let O=S;try{for(;O<j;){let{done:A,value:Y}=yield q.read();if(A&&k.signal.aborted)throw new DOMException("Aborted","AbortError");if(A)throw new Error(`Incomplete part: ${O} of ${j} bytes`);let B=Math.min(Y.byteLength,j-O);yield b.write(O,Y.subarray(0,B)),O+=B,e.onBytes(B)}}finally{k.signal.removeEventListener("abort",W),q.cancel().catch(()=>{})}}),T=1,C=()=>w(this,null,function*(){for(var _,S,j,q;T<f;){let W=T++,[O,A]=p(W),Y=yield fetch(a,{headers:ne(L({},Gn(e.options.headers)),{Range:`bytes=${O}-${A-1}`}),signal:k.signal});if(Y.status!==206||!Y.body||((_=Y.headers.get("etag"))!=null?_:"")!==l||((S=Gt(Y))==null?void 0:S.start)!==O||((j=Gt(Y))==null?void 0:j.total)!==c)throw(q=Y.body)==null||q.cancel().catch(()=>{}),new Error(`The file changed on the server or the range is not supported: ${a}`);yield G(Y.body,O,A),yield I(W)}}),V=[w(this,null,function*(){yield G(e.response.body,...p(0)),yield I(0),yield C()}),...Array.from({length:e.connections-1},C)].map(_=>_.catch(S=>{throw k.abort(),S})),K=yield Promise.allSettled(V);(r=e.options.signal)==null||r.removeEventListener("abort",y),yield b.close();let z=K.flatMap(_=>_.status==="rejected"?[_.reason]:[]);if(z.length>0)throw(n=e.options.signal)!=null&&n.aborted?e.options.signal.reason:(s=z.find(_=>_?.name!=="AbortError"))!=null?s:z[0]})}open(e){return w(this,null,function*(){let t=Bt(yield this.getMetadata(e)),r=yield this.sb.read(e,t);if(r)return r;let n=yield Ht(e,""),s=Bt(yield this.getMetadata(n));return this.sb.read(n,s)})}getSize(e){return w(this,null,function*(){let t=Bt(yield this.getMetadata(e));return this.sb.getSize(e,t)})}getMetadata(e){return w(this,null,function*(){let t=yield this.readMetadata(e);if(t)return t;let r=yield this.sb.getSize(e);return r>0?{etag:Fa,originalSize:r,originalURL:""}:null})}readMetadata(e){return w(this,null,function*(){let t=yield this.sb.read(`${we}${e}`);if(!t)return null;try{return yield new Response(t).json()}catch{return null}})}list(){return w(this,null,function*(){let e=yield this.sb.list(),t={};for(let{key:n}of e)if(n.startsWith(we)){let s=yield this.sb.read(n);if(s){let a=yield new Response(s).json().catch(()=>null);t[n.slice(we.length)]=a}}let r=[];for(let{key:n,size:s}of e)n.startsWith(we)||r.push({name:n,size:s,metadata:t[n]||{originalSize:s,originalURL:"",etag:""}});return r})}clear(){return w(this,null,function*(){yield this.deleteMany(()=>!0)})}delete(e){return w(this,null,function*(){let t=yield this.getNameFromURL(e);yield this.deleteMany(r=>r.name===e||r.name===t)})}deleteMany(e){return w(this,null,function*(){let t=yield this.list();for(let r of t)e(r)&&(yield this.sb.delete(r.name),yield this.sb.delete(`${we}${r.name}`),yield this.sb.delete(`${we}${Be}${r.name}`))})}writeMetadata(e,t){return w(this,null,function*(){let r=new Blob([JSON.stringify(t)],{type:"text/plain"});yield this.sb.write(`${we}${e}`,r.stream())})}},pr=en,Bn=class extends Error{};function Gn(e){return Object.fromEntries(Object.entries(e??{}).filter(([t])=>t.toLowerCase()!=="range"))}function Hn(e){return(e||"").replace(/[^A-Za-z0-9]/g,"")}function Jn(e){return!!e&&!e.startsWith("W/")}function Gt(e){var t;let r=/^bytes (\d+)-\d+\/(\d+|\*)$/.exec((t=e.headers.get("content-range"))!=null?t:"");return r?{start:parseInt(r[1],10),total:r[2]==="*"?0:parseInt(r[2],10)}:null}function Ht(e,t){return w(this,null,function*(){let r=yield crypto.subtle.digest("SHA-1",new TextEncoder().encode(e)),s=Array.from(new Uint8Array(r)).map(a=>a.toString(16).padStart(2,"0")).join("");return`${t}${s}_${e.split("/").pop()}`})}var Ca=3;var Vt=class{constructor(e,t,r,n,s={}){v(this,"modelManager"),v(this,"url"),v(this,"mmprojUrl"),v(this,"draftUrl"),v(this,"loraUrls"),v(this,"size"),v(this,"files");var a;this.modelManager=e,this.url=t,this.mmprojUrl=r,this.draftUrl=s.draftUrl,this.loraUrls=(a=s.loraUrls)!=null?a:[],n?(this.files=this.getAllFiles(n),this.size=Ot(this.files.map(o=>o.metadata.originalSize))):(this.files=[],this.size=0)}open(){return w(this,null,function*(){if(this.size===-1)throw new M("Model is deleted from the cache; Call ModelManager.downloadModel to re-download the model","load_error");let e=[];for(let t of this.files){let r=yield this.modelManager.cacheManager.open(t.name);if(!r)throw new Error(`Failed to open file ${t.name}; Hint: the model may be invalid, please refresh it`);e.push(r)}return e})}validate(){let e=this.getAllUrls().length;if(this.size===-1)return"deleted";if(this.size<16||this.files.length!==e)return"invalid";for(let t of this.files)if(!t.metadata||t.metadata.originalSize!==t.size)return"invalid";return"valid"}refresh(){return w(this,arguments,function*(e={}){var t;let r=this.getAllUrls(),n=r.map((l,u)=>({url:l,index:u}));this.modelManager.logger.debug("Downloading model files:",r);let s=(t=this.modelManager.params.parallelDownloads)!=null?t:Ca,a=yield this.getTotalDownloadSize(r),o=[],i=()=>w(this,null,function*(){for(;n.length>0;){let l=n.shift();if(!l)break;yield this.modelManager.cacheManager.download(l.url,ne(L({},e),{metadataAdditional:{originalURL:l.url,mmprojURL:this.mmprojUrl,draftURL:this.draftUrl,loraURLs:this.loraUrls.length?this.loraUrls:void 0},progressCallback:({loaded:u})=>{var f;o[l.index]=u,(f=e.progressCallback)==null||f.call(e,{loaded:Ot(o),total:a})}}))}}),c=[];for(let l=0;l<s;l++)c.push(i()),o.push(0);if(yield Promise.all(c),this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),this.files.length!==r.length)throw new Error(`Model file not found after download: ${this.url}`);this.size=this.files.reduce((l,u)=>l+u.metadata.originalSize,0)})}remove(){return w(this,null,function*(){this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),yield this.modelManager.cacheManager.deleteMany(e=>!!this.files.find(t=>t.name===e.name)),this.size=-1})}getAllUrls(){let e=[...gr.parseModelUrl(this.url)];return this.mmprojUrl&&e.push(this.mmprojUrl),this.draftUrl&&e.push(this.draftUrl),e.push(...this.loraUrls),[...new Set(e)]}getAllFiles(e){let t=[];for(let r of this.getAllUrls()){let n=e.find(s=>s.metadata.originalURL===r);n&&t.push(n)}return t}getTotalDownloadSize(e){return w(this,null,function*(){let r=(yield Promise.all(e.map(n=>fetch(n,{method:"HEAD"})))).map(n=>Number(n.headers.get("content-length")||"0"));return Ot(r)})}},gr=class wr{constructor(t={}){v(this,"cacheManager"),v(this,"params"),v(this,"logger"),this.cacheManager=t.cacheManager||new pr,this.params=t,this.logger=t.logger||console}static parseModelUrl(t){var r;if(Array.isArray(t))return t;let n=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,s=t.match(/\.gguf(\?.*)?$/),a=(r=s?.[1])!=null?r:"",o=t.match(n);if(!o)return[t];let i=t.replace(n,""),c=o[2];return Array.from({length:Number(c)},(u,f)=>(f+1).toString().padStart(5,"0")).map(u=>`${i}-${u}-of-${c}.gguf${a}`)}getModels(){return w(this,arguments,function*(t={}){var r;let n=yield this.cacheManager.list(),s=[];for(let a of n){if(!a.metadata.originalURL)continue;let o=wr.parseModelUrl(a.metadata.originalURL),i=a.metadata.mmprojURL,c=o.length===1||o[0]===a.metadata.originalURL,l=a.metadata.originalURL===a.metadata.draftURL||!!((r=a.metadata.loraURLs)!=null&&r.includes(a.metadata.originalURL));c&&!l&&s.push(new Vt(this,a.metadata.originalURL,i,n,{draftUrl:a.metadata.draftURL,loraUrls:a.metadata.loraURLs}))}return t.includeInvalid||(s=s.filter(a=>a.validate()==="valid")),s})}downloadModel(t){return w(this,arguments,function*(r,n={}){let s=ft(r)?{url:r}:r;if(!ma(s.url))throw new M(`Invalid model URL: ${s.url}; URL must ends with ".gguf"`,"download_error");let a=new Vt(this,s.url,s.mmprojUrl,void 0,{draftUrl:s.draftUrl,loraUrls:s.loraUrls});return a.validate()!=="valid"&&(yield a.refresh(n)),a})}getModelOrDownload(t){return w(this,arguments,function*(r,n={}){var s;let a=yield this.getModels(),o=(c,l)=>c.length===l.length&&c.every((u,f)=>u===l[f]),i=a.find(c=>{var l;return c.url===r.url&&c.mmprojUrl===r.mmprojUrl&&c.draftUrl===r.draftUrl&&o(c.loraUrls,(l=r.loraUrls)!=null?l:[])});return i?((s=n.progressCallback)==null||s.call(n,{loaded:i.size,total:i.size}),i):this.downloadModel(r,n)})}clear(){return w(this,null,function*(){yield this.cacheManager.clear()})}};var Yn={wasm:"https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.0.0/wasm/wllama.wasm"},yr=ne(L({},console),{debug:()=>{}}),M=class extends Error{constructor(e,t="unknown_error"){super(e),v(this,"type"),this.type=t}},ct=class extends Error{constructor(){super("Operation aborted"),v(this,"name","AbortError")}},Kn=class extends Error{constructor(e,t){super(e),v(this,"name","RuntimeError"),v(this,"stack"),this.stack=t}},Pa=e=>{let t=new Int16Array(e.length);for(let s=0;s<e.length;s++)t[s]=Math.max(-1,Math.min(1,e[s]))*32767;let r=new Uint8Array(t.buffer),n="";for(let s=0;s<r.length;s+=32768)n+=String.fromCharCode(...r.subarray(s,s+32768));return btoa(n)};var Ia=8,La=20,Oa=class{constructor(e,t){this.proxy=e,this.reqId=t,v(this,"closed",!1),v(this,"pending",[]),v(this,"wakeUp",()=>{}),v(this,"sent",!1)}send(e){return w(this,null,function*(){if(!(yield this.proxy.wllamaAction("realtime_send",{_name:"rtsd_req",req_id:this.reqId,data_json:JSON.stringify(e)})).success)throw new M("Realtime session is closed","inference_error");this.sent=!0,this.wakeUp()})}appendAudio(e){return w(this,null,function*(){yield this.send({type:"input_audio_buffer.append",audio:Pa(e)})})}events(){return Xt(this,null,function*(){let e=0;for(;this.pending.length>0||!this.closed;){if(this.pending.length>0){yield this.pending.shift();continue}let t=yield new Se(this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:this.reqId}));t.has_more||(this.closed=!0),this.sent&&(this.sent=!1,e=0),t.data_json?(e=0,this.pending.push(...JSON.parse(t.data_json))):++e>Ia&&(yield new Se(new Promise(r=>{let n=setTimeout(r,La);this.wakeUp=()=>{clearTimeout(n),r()}})))}})}close(){return w(this,null,function*(){this.closed||(this.closed=!0,this.pending=[],this.wakeUp(),yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:this.reqId}))})}},br=class Qt{constructor(t,r={}){v(this,"cacheManager"),v(this,"modelManager"),v(this,"compat",null),v(this,"proxy",null),v(this,"rpcWorkers",[]),v(this,"exitCount",0),v(this,"config"),v(this,"pathConfig"),v(this,"useMultiThread",!1),v(this,"nbThreads",1),v(this,"useEmbeddings",!1),v(this,"useRerank",!1),v(this,"loadedContextInfo",null),v(this,"seed"),v(this,"bosToken",-1),v(this,"eosToken",-1),v(this,"eotToken",-1),v(this,"eogTokens",new Set),v(this,"addBosToken",!1),v(this,"addEosToken",!1),v(this,"mediaMarker"),v(this,"chatTemplate"),v(this,"metadata"),v(this,"hasEncoder",!1),v(this,"decoderStartToken",-1),v(this,"chatTemplateKwargs",{});var n,s,a;if(ha(),!t)throw new M("AssetsPathConfig is required");this.pathConfig=t,this.config=r,this.cacheManager=(n=r.cacheManager)!=null?n:new pr,this.modelManager=(a=r.modelManager)!=null?a:new gr({cacheManager:this.cacheManager,logger:(s=r.logger)!=null?s:console,parallelDownloads:r.parallelDownloads,allowOffline:r.allowOffline}),this.setCompat("default")}logger(){var t;return(t=this.config.logger)!=null?t:console}checkModelLoaded(){if(!this.isModelLoaded())throw new M("loadModel() is not yet called","model_not_loaded")}static getLibllamaVersion(){return Dt}setCompat(t,r){this.compat=t==="default"?Yn:t}isModelLoaded(){return!!this.proxy&&!!this.metadata}getBOS(){return this.bosToken}getEOS(){return this.eosToken}getEOT(){return this.eotToken}isTokenEOG(t){return t===this.eosToken||t===this.eotToken||this.eogTokens.has(t)}getDecoderStartToken(){return this.decoderStartToken}getModelMetadata(){return this.checkModelLoaded(),this.metadata}isMultithread(){return this.checkModelLoaded(),this.useMultiThread}getNumThreads(){return this.checkModelLoaded(),this.useMultiThread?this.nbThreads:1}isEncoderDecoderArchitecture(){return this.checkModelLoaded(),this.hasEncoder}mustAddBosToken(){return this.checkModelLoaded(),this.addBosToken}mustAddEosToken(){return this.checkModelLoaded(),this.addEosToken}getChatTemplate(){var t;return this.checkModelLoaded(),(t=this.chatTemplate)!=null?t:null}isSupportWebGPU(){return On()}loadModelFromUrl(t){return w(this,arguments,function*(r,n={}){var s;let a=ft(r)?{url:r}:r,i=((s=n.useCache)!=null?s:!0)?yield this.modelManager.getModelOrDownload(a,n):yield this.modelManager.downloadModel(a,n);return yield this.loadModel(i,n)})}loadModelFromHF(t){return w(this,arguments,function*(r,n={}){let s=yield Ma(r);return yield this.loadModelFromUrl(s,n)})}loadModel(t){return w(this,arguments,function*(r,n={}){var s,a,o,i,c,l,u,f,p,m,h,b,k;let y;if(r instanceof Vt){let A=r;y=yield A.open();let Y=A.draftUrl?A.files.findIndex(B=>B.metadata.originalURL===A.draftUrl):-1;if(Y>=0){let[B]=y.splice(Y,1);n=ne(L({},n),{spec_draft_model:(s=n.spec_draft_model)!=null?s:B})}}else y=[...r];if(y.some(A=>A.size===0))throw new M("Input model (or splits) must be non-empty Blob or File","load_error");if(!this.pathConfig.default)throw new M('"default" is missing from pathConfig',"load_error");if(this.proxy)throw new M("Module is already initialized","load_error");let g=yield Ln(),x=Math.floor((navigator.hardwareConcurrency||1)/2),E=(a=n.n_threads)!=null?a:x;this.nbThreads=E,this.useMultiThread=g&&E>1;let I=((o=n.lora_adapters)!=null?o:[]).map(A=>L({},A)),G=I.flatMap(A=>A.blob?[A.blob]:[]),T;try{T=yield ca(y,n.spec_draft_model instanceof Blob?n.spec_draft_model:void 0,G)}catch(A){throw new M(A.message,"load_error")}let C=0,X=[...I.map(A=>{var Y;let B=A.blob?`/models/${T.loras[C++].name}`:A.path;if(!B)throw new M("A LoRA adapter needs a path or a blob","load_error");return{path:B,scale:(Y=A.scale)!=null?Y:1}}),...T.loras.slice(G.length).map(A=>({path:`/models/${A.name}`,scale:1}))],V=this.getWorkerResources();n.n_gpu_layers===0?V.noWebGPU=!0:Ut()&&On()&&(V.compat||ht())&&this.logger().warn("WebGPU on Firefox is slower than on other browsers, due to a Firefox bug (https://bugzilla.mozilla.org/show_bug.cgi?id=1870699). wllama works around most of it, see https://github.com/ngxson/wllama/issues/296");let K=this.pickRpcWorkers(n,V),z=n.rpc_workers===void 0?this.autoRpcMemMax(T.llm,V):void 0;this.proxy=new Wt(V,this.useMultiThread?E:0,(i=this.config.suppressNativeLog)!=null?i:!1,this.logger());let _=(c=n.log_level)!=null?c:2;this.config.suppressNativeLog&&(_=9999);let S=this.proxy,j=[],q=()=>w(this,null,function*(){if(this.proxy===S)yield this.exit();else{yield S.wllamaExit();for(let A of j)yield A.wllamaExit()}}),W;try{let A=yield this.startRpcWorkers(K,V,j);yield S.moduleInit(T.all,A),this.logger().debug("Calling wllamaStart...");let Y=yield S.wllamaStart();if(!Y.success)throw new M(`Error while calling start function, result = ${Y}`);if(yield this.checkWasmVersion(Y.version),this.logger().debug("Loading model..."),W=yield S.wllamaAction("load",{_name:"load_req",log_level:_,use_mmap:!dt(V.compat),use_mlock:!1,n_gpu_layers:(l=n.n_gpu_layers)!=null?l:99999,token_embd_on_gpu:(u=n.token_embd_on_gpu)!=null?u:!0,rpc_mem_max:z,n_ctx:(f=n.n_ctx)!=null?f:1024,n_threads:this.useMultiThread?E:1,n_ctx_auto:!1,mmproj_path:T.mmproj?`/models/${lr}`:void 0,model_paths:T.llm.map(B=>`models/${B.name}`),embeddings:n.embeddings,offload_kqv:n.offload_kqv,n_batch:n.n_batch,n_ubatch:n.n_ubatch,pooling_type:n.pooling_type,rope_scaling_type:n.rope_scaling_type,rope_freq_base:n.rope_freq_base,rope_freq_scale:n.rope_freq_scale,yarn_ext_factor:n.yarn_ext_factor,yarn_attn_factor:n.yarn_attn_factor,yarn_beta_fast:n.yarn_beta_fast,yarn_beta_slow:n.yarn_beta_slow,yarn_orig_ctx:n.yarn_orig_ctx,cache_type_k:n.cache_type_k,cache_type_v:n.cache_type_v,n_parallel:(p=n.n_parallel)!=null?p:4,kv_unified:(m=n.kv_unified)!=null?m:!0,flash_attn:n.flash_attn,swa_full:n.swa_full,chat_template:n.chat_template,jinja:n.jinja,reasoning:n.reasoning,image_min_tokens:n.image_min_tokens,image_max_tokens:n.image_max_tokens,warmup:n.warmup,no_kv_offload:n.no_kv_offload,mmproj_offload:n.mmproj_offload,cont_batching:n.cont_batching,n_keep:n.n_keep,ctx_shift:n.ctx_shift,cache_idle_slots:n.cache_idle_slots,n_cache_reuse:n.n_cache_reuse,lora_paths:X.length?X.map(B=>B.path):void 0,lora_scales:X.length?X.map(B=>{var F;return(F=B.scale)!=null?F:1}):void 0,lora_init_without_apply:n.lora_init_without_apply,spec_draft_model:T.draft?`/models/${cr}`:n.spec_draft_model,spec_draft_ngl:n.spec_draft_ngl,spec_draft_n_max:n.spec_draft_n_max,spec_draft_n_min:n.spec_draft_n_min,spec_draft_p_min:n.spec_draft_p_min,spec_draft_threads:n.spec_draft_threads,spec_draft_threads_batch:n.spec_draft_threads_batch,spec_type:(b=n.spec_type)!=null?b:(h=T.draft)==null?void 0:h.spec_type,spec_ngram_simple_size_n:n.spec_ngram_simple_size_n,spec_ngram_simple_size_m:n.spec_ngram_simple_size_m,spec_ngram_simple_min_hits:n.spec_ngram_simple_min_hits,spec_ngram_mod_n_min:n.spec_ngram_mod_n_min,spec_ngram_mod_n_max:n.spec_ngram_mod_n_max,spec_ngram_mod_n_match:n.spec_ngram_mod_n_match,kv_overrides_keys:n.kv_overrides?Object.keys(n.kv_overrides):void 0,kv_overrides_vals:n.kv_overrides?Object.values(n.kv_overrides):void 0,reasoning_budget_tokens:n.reasoning_budget_tokens,reasoning_budget_message:n.reasoning_budget_message,reasoning_format:n.reasoning_format,skip_chat_parsing:n.skip_chat_parsing,prefill_assistant:n.prefill_assistant}),!W.success&&!W.n_rpc_workers)throw new M("Failed to load model","load_error")}catch(A){throw yield q(),A}if(!W.success){this.logger().debug(`The model does not fit in one wasm instance, using ${W.n_rpc_workers} rpc workers`);let A=this.exitCount;if(yield q(),this.exitCount!==A+1)throw new M("exit() was called while the model was loading","load_error");return yield this.loadModel(y,ne(L({},n),{rpc_workers:W.n_rpc_workers}))}let O=ne(L({},W),{metadata:{}});for(let A=0;A<W.metadata_key.length;A++)O.metadata[W.metadata_key[A]]=W.metadata_val[A];this.seed=n.seed,this.bosToken=O.token_bos,this.eosToken=O.token_eos,this.eotToken=O.token_eot,this.useEmbeddings=!!n.embeddings,this.useRerank=n.pooling_type=="rank",this.metadata={hparams:{nVocab:O.n_vocab,nCtxTrain:O.n_ctx_train,nEmbd:O.n_embd,nLayer:O.n_layer},meta:O.metadata},this.hasEncoder=!!O.has_encoder,this.decoderStartToken=O.token_decoder_start,this.addBosToken=O.add_bos_token,this.addEosToken=O.add_eos_token,this.chatTemplate=O.metadata["tokenizer.chat_template"],this.loadedContextInfo=O,this.eogTokens=new Set(O.list_tokens_eog),this.mediaMarker=O.media_marker,this.chatTemplateKwargs=(k=n.default_template_kwargs)!=null?k:{},this.logger().debug({loadedCtxInfo:O})})}getLoadedContextInfo(){if(this.checkModelLoaded(),!this.loadedContextInfo)throw new M("Loaded context info is not available");return L({},this.loadedContextInfo)}createEmbedding(t){return w(this,null,function*(){if(this.checkModelLoaded(),!this.useEmbeddings)throw new M("Embeddings is not enabled. Please set it via LoadModelParams.embeddings");if(t.embd_normalize!==void 0&&(!Number.isInteger(t.embd_normalize)||t.embd_normalize<-1))throw new M("embd_normalize must be an integer >= -1","inference_error");let{input:r,files:n}=this.prepareEmbeddingInput(t.input),s=yield this.proxy.wllamaAction("embedding",{_name:"embd_req",data_json:JSON.stringify(ne(L({},t),{input:r})),files:n.map(a=>new Uint8Array(a))});if(!s.success)throw new M(s.message||"Model failed to start inference","inference_error");return yield this.getResponse(t,!1,s.req_id)})}createRerank(t){return w(this,null,function*(){var r,n;if(this.checkModelLoaded(),!this.useEmbeddings||!this.useRerank)throw new M("Rerank is not enabled. Please set it via LoadModelParams: embeddings = true and pooling_type = rank");let s=(r=t.top_n)!=null?r:t.documents.length,a=0,o=[];for(let i=0;i<t.documents.length;i++){let c=yield this.proxy.wllamaAction("rerank",{_name:"rrnk_req",data_json:JSON.stringify({query:t.query,document:t.documents[i]})});if(!c.success)throw new M("Model failed to start reranking","inference_error");let{score:l,tokens_evaluated:u}=yield this.getSingleResult(c.req_id,"reranking");a+=u,o.push({index:i,score:l})}return o.sort((i,c)=>c.score-i.score),{model:(n=this.getModelMetadata().meta["general.name"])!=null?n:"",object:"list",usage:{prompt_tokens:a,total_tokens:a},results:o.slice(0,s).map(({index:i,score:c})=>({index:i,relevance_score:c}))}})}createSystemOne(t){return w(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("systemone",{_name:"sys1_req",data_json:JSON.stringify(t)});if(!r.success)throw new M("Model failed to start systemone","inference_error");return yield this.getSingleResult(r.req_id,"systemone")})}createSpeech(t){return w(this,null,function*(){this.checkModelLoaded();let r=this.getSpeechChunks(t,this.proxy);if(t.stream)return r;try{for(var n=Xn(r),s,a,o;s=!(a=yield n.next()).done;s=!1){let i=a.value;if(i.final)return{audio:i.audio,sample_rate:i.sample_rate}}}catch(i){o=[i]}finally{try{s&&(a=n.return)&&(yield a.call(n))}finally{if(o)throw o[0]}}throw new M("No speech result received","inference_error")})}createTranscription(t){return w(this,null,function*(){if(this.checkModelLoaded(),!this.supportInputModality("audio"))throw new M("Audio input is not supported by the loaded model","inference_error");if(t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(ne(L({},t),{stream:!1}))})}createRealtimeSession(){return w(this,arguments,function*(t={}){this.checkModelLoaded();let r=this.seed!==void 0?{seed:this.seed}:{},n=yield this.proxy.wllamaAction("realtime_start",{_name:"rtst_req",data_json:JSON.stringify(L(L({},r),t))});if(!n.success)throw new M(n.message||"Model failed to start realtime session","inference_error");return new Oa(this.proxy,n.req_id)})}createChatCompletion(t){return w(this,null,function*(){var r;if(Object.keys(this.chatTemplateKwargs).length>0&&(t=ne(L({},t),{chat_template_kwargs:L(L({},this.chatTemplateKwargs),(r=t.chat_template_kwargs)!=null?r:{})})),t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(ne(L({},t),{stream:!1}))})}createCompletion(t){return w(this,null,function*(){if(t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(ne(L({},t),{stream:!1}))})}createCompletionImpl(t){return w(this,null,function*(){this.checkModelLoaded();let r=!!t.stream,n=!!t.messages,s=!!t.file,a={};this.seed!==void 0&&(a.seed=this.seed);let o=[];if(s){let c=t,{file:l}=c,u=Rn(c,["file"]);o=[l];let f={};for(let p of["stream","max_tokens","temperature"])u[p]!==void 0&&(f[p]=String(u[p]));t=L(L({},u),f)}if(n){let c=this.prepareMultimodalInput(t);t=c.params,o=c.files}let i=yield this.proxy.wllamaAction("completion",{_name:"cmpl_req",is_chat:n,is_asr:s,data_json:JSON.stringify(L(L({},t),a)),files:o.map(c=>new Uint8Array(c))});if(!i.success)throw new M("Model failed to start inference","inference_error");return yield this.getResponse(t,r,i.req_id)})}createCompletionGenerator(t){return new Promise(r=>{let n=pa(s=>{this.createCompletionImpl(ne(L({},t),{onData:a=>s(a)})).then(()=>s(void 0,!0)).catch(a=>s(void 0,!1,a))});r(n())})}supportInputModality(t){if(this.checkModelLoaded(),t==="image")return!!this.loadedContextInfo.has_image_input;if(t==="audio")return!!this.loadedContextInfo.has_audio_input;if(t==="video")return!!this.loadedContextInfo.has_video_input;throw new M("Unsupported modality: "+t,"unknown_error")}saveSlotState(t=0){return w(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("slot_save",{_name:"slsv_req",id_slot:t});if(!r.success)throw new M(r.message||"Failed to save slot state","inference_error");return r.data})}restoreSlotState(t,r=0){return w(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("slot_restore",{_name:"slrs_req",id_slot:r,data:t});if(!n.success)throw new M(n.message||"Failed to restore slot state","inference_error");return n.n_tokens})}tokenize(t){return w(this,arguments,function*(r,n={}){var s,a,o;this.checkModelLoaded();let i=yield this.proxy.wllamaAction("tokenize",{_name:"tokn_req",data_json:JSON.stringify({content:r,add_special:(s=n.addSpecial)!=null?s:!1,parse_special:(a=n.parseSpecial)!=null?a:!0,with_pieces:(o=n.withPieces)!=null?o:!1})});return JSON.parse(i.data_json).tokens})}detokenize(t){return w(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("detokenize",{_name:"dtkn_req",data_json:JSON.stringify({tokens:t})});return JSON.parse(r.data_json).content})}exit(){return w(this,null,function*(){this.exitCount++;let t=this.proxy,r=this.rpcWorkers;this.proxy=null,this.rpcWorkers=[],yield t?.wllamaExit();for(let n of r)yield n.wllamaExit()})}pickRpcWorkers(t,r){if(t.rpc_workers!==void 0){let n=t.rpc_workers;if(!Number.isInteger(n)||n<0||n>Un)throw new M(`rpc_workers must be an integer from 0 to ${Un}`,"load_error");if(t.rpc_workers>0&&!this.useMultiThread)throw new M("rpc_workers needs multi-thread, see the Cross-Origin headers in README","load_error");if(t.rpc_workers>0&&!dt(r.compat))throw new M(Qt.RPC_NEEDS_ASYNC_READ,"load_error");return t.rpc_workers}return 0}autoRpcMemMax(t,r){let n=t.reduce((s,a)=>s+a.blob.size,0);if(!(n<Dn.autoMinSize)){if(!dt(r.compat)){if(n>=Zn.maxFileSize)throw new M(Qt.RPC_NEEDS_ASYNC_READ,"load_error");return}return this.useMultiThread?Dn.mainMemMax:void 0}}startRpcWorkers(t,r,n){return w(this,null,function*(){var s;if(t<=0)return;let a=16*1024*1024,o=64,i=this.useMultiThread?this.nbThreads:0,c=[];for(let u=0;u<t;u++){let f=5001+u,p=new SharedArrayBuffer(o+2*a),m=new Wt(ne(L({},r),{noWebGPU:!0}),i,(s=this.config.suppressNativeLog)!=null?s:!1,this.logger());this.rpcWorkers.push(m),n.push(m),yield m.moduleInit([],{env:{},channels:[{port:f,sab:p,role:"server"}]}),yield m.rpcServe(f,Math.max(i,1)),c.push({port:f,sab:p,role:"client"})}return{env:{WLLAMA_RPC_SERVERS:c.map(u=>`127.0.0.1:${u.port}`).join(",")},channels:c}})}testBackendOps(){return w(this,arguments,function*(t=[]){var r;if(!this.pathConfig.default)throw new M('"default" is missing from pathConfig',"load_error");if(!(yield Ln()))throw new M("Multi-threading is required to run backend ops tests, but it is not supported in the current environment.");let n=new Wt(this.getWorkerResources(),0,(r=this.config.suppressNativeLog)!=null?r:!1,this.logger());try{yield n.moduleInit([]);let s=yield n.wllamaStart();if(!s.success)throw new M(`Error while calling start function, result = ${s}`);let a=yield n.wllamaAction("test_backend_ops",{_name:"tbop_req",args:["test-backend-ops",...t]});return{retcode:a.retcode,success:a.success}}finally{yield n.wllamaExit()}})}_getDebugInfo(){return w(this,null,function*(){return this.checkModelLoaded(),yield this.proxy.wllamaDebug()})}jsonDecode(t){try{return JSON.parse(t)}catch{throw this.logger().error("Failed to parse JSON:",t),new M("Failed to parse model output","inference_error")}}replaceMedia(t,r){return t.map(n=>{if(n.type==="text")return n;if(!this.mediaMarker)throw new M("Media marker is undefined","inference_error");return r.push(n.data),{type:"text",text:this.mediaMarker}})}prepareMultimodalInput(t){let r=t.messages,n=[],s=[];for(let a of r)Array.isArray(a.content)?n.push(ne(L({},a),{content:this.replaceMedia(a.content,s)})):n.push(a);return{params:ne(L({},t),{messages:n}),files:s}}prepareEmbeddingInput(t){let r=[],n=i=>typeof i=="object"&&i!==null&&"type"in i&&(i.type==="text"||i.type==="image"),s=i=>Array.isArray(i)&&i.length>0&&i.every(n),a=i=>{if(i.some(l=>l.type==="text"&&typeof l.text!="string"))throw new M('Text input must contain a string in "text"',"inference_error");let c=this.replaceMedia(i,r).map(l=>l.text).join("");if(c.length===0)throw new M("Input content cannot be empty","inference_error");return c},o=t;if(s(t)?o=a(t):Array.isArray(t)&&t.length>0&&t.every(s)&&(o=t.map(a)),r.length>0&&!this.supportInputModality("image"))throw new M("Image input is not supported by the loaded model","inference_error");return{input:o,files:r}}cancelRequest(t){return w(this,null,function*(){try{yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:t})}catch(r){this.logger().warn("Failed to cancel request",t,r)}})}getSpeechChunks(t,r){return Xt(this,null,function*(){let n=t,{speaker_ref:s,abortSignal:a}=n,o=Rn(n,["speaker_ref","abortSignal"]);if(a?.aborted)throw new ct;if(this.proxy!==r)throw new M("The model of this speech stream is not loaded anymore","inference_error");let i=this.seed!==void 0?{seed:this.seed}:{},c=yield new Se(r.wllamaAction("tts",{_name:"tts__req",data_json:JSON.stringify(L(L({},i),o)),files:s?[new Uint8Array(s)]:[]}));if(!c.success)throw new M(c.message||"Model failed to start speech generation","inference_error");let l=c.req_id,u=()=>w(this,null,function*(){this.proxy===r&&(yield this.cancelRequest(l))}),f=()=>void u();a?.addEventListener("abort",f,{once:!0});let p=!1;try{for(;;){if(a?.aborted)throw new ct;let m=yield new Se(r.wllamaAction("get_result",{_name:"gres_req",req_id:l}));if(a?.aborted)throw new ct;if(p=!m.has_more,m.data_json){let h=this.jsonDecode(m.data_json);if(m.is_error)throw new M(h.message||"Unknown speech error","inference_error");yield{audio:m.data_raw.slice().buffer,sample_rate:h.sample_rate,final:h.final}}if(p)return}}finally{a?.removeEventListener("abort",f),p||(yield new Se(u()))}})}getSingleResult(t,r){return w(this,null,function*(){let n=!1;try{for(;;){let s=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:t}),a=s.data_json;if(a&&a.length>0){if(s.is_error){let o=this.jsonDecode(a);throw new M(o.message||`Unknown ${r} error`,"inference_error")}return n=!0,this.jsonDecode(a)}if(!s.has_more){n=!0;break}}throw new M(`No ${r} result received`,"inference_error")}finally{n||(yield this.cancelRequest(t))}})}getResponse(t,r,n){return w(this,null,function*(){var s,a;let o=null,i=!1;try{for(;;){if((s=t.abortSignal)!=null&&s.aborted)throw new ct;let c=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:n}),l=c.data_json;if(!l||l.length===0){if(c.has_more)continue;i=!0;break}if(l=="null")continue;let u=this.jsonDecode(l);if(o=u,c.is_error)throw this.logger().error("Model returned an error:",u),new M(u.message||"Unknown inference error","inference_error");if(r){Array.isArray(u)||(u=[u]);for(let f of u)(a=t.onData)==null||a.call(t,f),o=f}if(!c.has_more){i=!0;break}}}finally{i||(yield this.cancelRequest(n))}return o})}checkWasmVersion(t){return w(this,null,function*(){let r=s=>s?.split("-").pop();if(r(t)===r(Dt))return;let n=`wasm file version (${t??"unknown"}) does not match the expected version (${Dt})`;if(this.config.skipVersionCheck){this.logger().warn(n);return}throw yield this.exit(),new M(`${n}. Use the wasm file from the same release, or set skipVersionCheck to ignore this error`,"version_mismatch")})}getWorkerResources(){let t={wasmPath:Cn(this.pathConfig.default),compat:!1};return(Ut()?!dr():ga())&&(this.compat?(this.compat.wasm===Yn.wasm&&(this.logger().warn("Compatibility mode is activated, using resources from CDN. To use local resources, please refer to @wllama/wllama-compat package."),this.logger().warn("IMPORTANT: Performance will be significantly degraded in compatibility mode.")),t.wasmPath=Cn(this.compat.wasm),t.jsPath=this.compat.worker,t.compat=!0):this.logger().warn("Not using compat mode, the browser does not support JSPI or wasm relaxed SIMD: WebGPU and models over 4GB are disabled")),Ut()&&!ht()&&this.logger().warn('This version of Firefox does not support JSPI, WebGPU and models over 4GB are disabled. Consider updating it, or enabling "javascript.options.wasm_js_promise_integration" in "about:config".'),t}};v(br,"RPC_NEEDS_ASYNC_READ","The model does not fit in one wasm instance (4GB): rpc workers need a browser with JSPI, or the compat build (see setCompat)");var _r=br;var Ua={default:"https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm/wllama.wasm"};var vr=Ua;var xr={id:"qwen3.5-0.8b",name:"Qwen3.5 0.8B",repo:"unsloth/Qwen3.5-0.8B-GGUF",file:"Qwen3.5-0.8B-Q4_K_M.gguf",sizeMB:533},Sr={id:"qwen3.5-2b",name:"Qwen3.5 2B",repo:"unsloth/Qwen3.5-2B-GGUF",file:"Qwen3.5-2B-Q4_K_M.gguf",sizeMB:1281};function mt(){return typeof navigator<"u"&&!!navigator.gpu}async function tn(){try{return(await new en().list()).map(t=>t.metadata&&t.metadata.originalURL||t.name||"")}catch{return[]}}async function $r(e,t){return(t||await tn()).some(r=>r.includes(e.file))}var kr=!1;async function Da(){if(!kr){kr=!0;try{navigator.storage&&navigator.storage.persist&&!await navigator.storage.persisted()&&await navigator.storage.persist()}catch{}}}async function Mr(e,t={},r){Da();let n=new _r(vr,{logger:yr,parallelDownloads:3});return await n.loadModelFromHF({repo:e.repo,file:e.file},{...t,progressCallback:({loaded:s,total:a})=>r&&r(s,a)}),n}var nn="neural-lander:prompts",fe={system:`You tune the weights of a tiny neural network that flies a lunar lander. Nothing else trains it: after each round of {flightsPerRound} flights you change up to {maxEdits} weights, and the next round shows whether the reward (the average score, up to {maxScore}) went up.

THE SHIP
Gravity pulls it down at {gravity} m/s\xB2. Full throttle pushes {thrust} m/s\xB2 along the nose, so throttle 0.5 hovers when upright. Angle + means the nose is tilted right, and thrusting while tilted pushes the ship that way. Turn \xB11 rotates it at {turnRate} rad/s. A safe landing is on the pad, falling slower than {safeVy} m/s, sideways slower than {safeVx} m/s, tilted less than {safeTilt}\xB0.

THE NETWORK
Inputs:
{inputs}
Hidden: {hidden}, each tanh(bias + sum of weight \xD7 input). {wiring}
Outputs:
{outputs}
a3.vy is the weight from input vy into neuron a3, thrust.a3 from a3 into thrust, a3.bias the bias of a3. Weights stay within -4..4.

PRIORITIES (work on the first one that most flights still fail)
1. Stay upright: turn against the tilt.
2. Don't fall like a rock: thrust against the falling speed.
3. Get over the pad: steer toward dx so the ship comes down above the pad.
4. Touch down slowly: more thrust as alt gets small, falling slower than {safeVy} m/s.
5. Land clean: little sideways speed and upright at touchdown, then save fuel.

HOW TO WORK
Find what the network does wrong for that priority, and which weights carry the signal (for example ang \u2192 a hidden neuron \u2192 turn). The reward test lists moves that were measured to help, of one weight or two together: use them, or try your own idea. Moves that each help alone often hurt together; a move of two weights was flown with both. Bold changes are fine while the ship is far from landing; small ones when it is close.

ANSWER
THINK: the priority you work on, what is wrong, and what you change, in one or two sentences.
Then 1 to {maxEdits} lines, each a move from the reward test like  M2  or a weight like  name = value  with two decimals.`,round:`ROUND {round}: reward {avg} of {maxScore}, landed {landed}/{flights}{prevReward}{best}.
What stopped a landing: {blockers}.

LAST EDIT
{lastEdit}

ROUND FLIGHTS
{results}

WEIGHTS
{weights}

REWARD TEST
{rewardTest}`},Er={system:{flightsPerRound:"flights per round",maxEdits:"edits allowed",maxStep:"largest change per weight",revertRule:"whether worse rounds are undone for the model",testRule:"whether answers are tested on the same courses before they are flown",gravity:"gravity, m/s\xB2",thrust:"full-throttle push, m/s\xB2",turnRate:"rad/s at turn \xB11",safeVy:"safe falling speed",safeVx:"safe sideways speed",safeTilt:"safe tilt, degrees",maxScore:"best possible score",scoring:"how the score is made, one line per part",inputs:"the inputs and what they mean",hidden:"hidden neuron names, e.g. a1..a8",wiring:"which layer reads which",outputs:"the outputs and what they do"},round:{round:"round number",flights:"flights in the round",avg:"average score (the reward)",maxScore:"best possible score",landed:"safe landings",prevReward:"last round's reward and the change (with a leading ;), or nothing",best:"best average so far (with a leading ;), or nothing",lastEdit:"the last edit, the reward before and after, and which parts moved",ledger:"every weight changed so far, the reward change after each change, and which direction paid off",rewardTest:"every weight moved alone (up and down, five sizes), the courses re-flown: the reward each move earns and on how many flights it is better or worse, best first, with the best pairs of moves flown together",effects:"which weights to raise or lower to change thrust or turn, strongest first",scorecard:"each dimension (air time, closest approach, end distance, speeds, tilt, fuel, points) vs last and best round",flightTable:"one row per flight with every dimension and its points",blockers:"how many flights each safe limit stopped (tilt, falling, pad, sideways), in priority order",scores:"each flight's score on one line: #1 31, #2 17, ...",results:"one line per flight: outcome, score, and what blocked a landing against the safe limits",worst:"number of the worst flight",trace:"the worst flight's inputs and outputs, once a second",sensitivity:"how each output moves when each input rises by 0.1",history:"your last six edits, the score after each and which dimensions got better or worse",weights:"the full weight table",maxEdits:"edits allowed",maxStep:"largest change per weight"}};function rn(e,t){return e.replace(/\{(\w+)\}/g,(r,n)=>n in t?String(t[n]):r)}function Nr(){try{let e=JSON.parse(localStorage.getItem(nn));if(e&&typeof e.system=="string"&&typeof e.round=="string")return e}catch{}return{...fe}}function sn(e){try{e.system===fe.system&&e.round===fe.round?localStorage.removeItem(nn):localStorage.setItem(nn,JSON.stringify(e))}catch{}}var He=e=>e.system===fe.system&&e.round===fe.round;var pt=[{id:"score",label:"score",better:"higher",tol:1,get:e=>e.score,show:e=>`${e.toFixed(1)} of ${xe}`},{id:"landed",label:"landed on the pad",better:"higher",tol:.01,get:e=>e.outcome==="landed"?1:0,share:!0},{id:"air",label:"time in the air",better:"higher",tol:.2,get:e=>e.t,unit:"s",part:"air"},{id:"closest",label:"closest the feet came to the pad",better:"lower",tol:2,get:e=>e.closest,unit:"m",part:"near"},{id:"endDist",short:"end distance",label:"distance from the pad at the end",better:"lower",tol:2,get:e=>e.endDist,unit:"m"},{id:"speed",label:"speed at the end",better:"lower",tol:.5,get:e=>e.speed,unit:"m/s",part:"speed",note:"points only on touchdown"},{id:"vy",short:"fall speed",label:"falling speed at the end",better:"lower",tol:.5,get:e=>Math.max(0,-e.vy),unit:"m/s",safe:$.safe.vy,sub:!0},{id:"vx",short:"side speed",label:"sideways speed at the end",better:"lower",tol:.5,get:e=>Math.abs(e.vx),unit:"m/s",safe:$.safe.vx,sub:!0},{id:"tilt",label:"tilt at the end",better:"lower",tol:1,get:e=>Math.abs(ee(e.ang)),unit:"\xB0",part:"tilt",safe:ee($.safe.ang),note:"points only on touchdown"},{id:"fuel",label:"fuel left",better:"higher",tol:.03,get:e=>e.fuel,part:"fuel",note:"points only on a landing",digits:2}],Rr={air:ce.air,near:ce.near,speed:ce.speed,tilt:ce.tilt,landed:ce.landed,fuel:ce.fuel};function Je(e){let t=e.length,r={},n={};for(let s of pt)r[s.id]=Ar(e.reduce((a,o)=>a+s.get(o),0)/t,2);for(let s in Rr)n[s]=Ar(e.reduce((a,o)=>a+(o.parts&&o.parts[s]||0),0)/t,1);return{n:t,values:r,parts:n}}var Ar=(e,t)=>Math.round(e*10**t)/10**t;function an(e,t,r){if(t==null||r==null)return null;let n=r-t;return Math.abs(n)<e.tol?"same":e.better==="higher"==n>0?"better":"worse"}function $e(e,t,r){return t==null?"?":e.share?`${Math.round(t*r)} of ${r}`:e.show?e.show(t):`${t.toFixed(e.digits??(e.unit==="m"||e.unit==="\xB0"?0:1))}${e.unit?e.unit==="\xB0"?"\xB0":` ${e.unit}`:""}`}function Tr(e,t,r,n){let s=pt.map(a=>{let o=e.values[a.id],i=`${a.sub?"  - ":"- "}${a.label} (${a.better} is better${a.safe!=null?`, safe under ${a.safe}${a.unit==="\xB0"?"\xB0":""}`:""}): ${$e(a,o,e.n)}`;if(a.part&&(i+=`, ${e.parts[a.part].toFixed(1)} of ${Rr[a.part]} points${a.note?` (${a.note})`:""}`),t){let c=an(a,t.values[a.id],o);i+=`. Last round ${$e(a,t.values[a.id],t.n)}: ${c==="same"?"about the same":c.toUpperCase()}`}return r&&r!==t&&(i+=`. Best round (${n}): ${$e(a,r.values[a.id],r.n)}`),`${i}.`});if(s.push(`- landing bonus: ${e.parts.landed.toFixed(1)} of ${ce.landed} points.`),t){let a=gt(t,e);s.push(`Compared with last round: ${a||"nothing changed much"}.`)}else s.push("There is no earlier round to compare with yet.");return s.join(`
`)}function gt(e,t,r=!1){let n=[],s=[];for(let a of pt){if(a.id==="score")continue;let o=an(a,e.values[a.id],t.values[a.id]);if(o!=="better"&&o!=="worse")continue;let i=`${r?a.short||a.id:a.label} ${$e(a,e.values[a.id],e.n)}\u2192${$e(a,t.values[a.id],t.n)}`;(o==="better"?n:s).push(i)}return[n.length?`better: ${n.join(", ")}`:"",s.length?`worse: ${s.join(", ")}`:""].filter(Boolean).join("; ")}function Fr(e,t){let r=[];for(let n of pt){if(n.id==="score"||n.sub)continue;let s=an(n,e.values[n.id],t.values[n.id]);(s==="better"||s==="worse")&&r.push({id:n.id,w:s,text:`${n.short||n.id} ${$e(n,e.values[n.id],e.n)}\u2192${$e(n,t.values[n.id],t.n)}`})}return r}function Cr(e){let t="flight  outcome    air_s closest_m end_m speed  fall  side tilt  fuel | pts: air near speed tilt land fuel = score",r=e.map((n,s)=>{let a=n.parts;return[`#${s+1}`.padEnd(7),n.outcome.padEnd(9),n.t.toFixed(1).padStart(6),String(n.closest).padStart(9),String(n.endDist).padStart(5),n.speed.toFixed(1).padStart(5),Math.max(0,-n.vy).toFixed(1).padStart(5),Math.abs(n.vx).toFixed(1).padStart(5),`${Math.abs(ee(n.ang))}\xB0`.padStart(4),n.fuel.toFixed(2).padStart(5),"|     ",a.air.toFixed(1).padStart(4),a.near.toFixed(1).padStart(4),a.speed.toFixed(1).padStart(5),a.tilt.toFixed(1).padStart(4),String(a.landed).padStart(4),a.fuel.toFixed(1).padStart(4),`= ${n.score}`].join(" ")});return[t,...r].join(`
`)}function Pr(e){let t=e.length,r=a=>e.filter(a).length,n=a=>a.outcome!=="landed"&&a.outcome!=="lost"&&a.outcome!=="timeout",s=[[r(a=>n(a)&&Math.abs(a.ang)>$.safe.ang),`tilted over ${ee($.safe.ang)}\xB0`],[r(a=>n(a)&&-a.vy>$.safe.vy),`falling faster than ${$.safe.vy} m/s`],[r(a=>n(a)&&Math.abs(a.off)>$.padW/2),"off the pad"],[r(a=>n(a)&&Math.abs(a.vx)>$.safe.vx),`sideways faster than ${$.safe.vx} m/s`],[r(a=>a.outcome==="lost"),"flew off the screen"],[r(a=>a.outcome==="timeout"),"never touched down"]].filter(([a])=>a>0).map(([a,o])=>`${o} ${a}/${t}`);return s.length?s.join(", "):"nothing, every flight landed"}function Ir(e,t){let r=`#${t+1} ${e.outcome}`,n=`${e.t.toFixed(1)} s, score ${e.score}`;if(e.outcome==="landed")return`${r} at ${n}: a safe landing, fuel left ${e.fuel.toFixed(2)}.`;if(e.outcome==="lost"||e.outcome==="timeout"){let m=e.outcome==="lost"?e.why:"hovered until the time ran out";return`${r} at ${n}: ${m}; it came within ${e.closest} m of the pad and never touched down, so no touchdown points.`}let s=Math.abs(e.off)<=$.padW/2,a=Math.max(0,-e.vy),o=Math.abs(e.vx),i=Math.abs(ee(e.ang)),c=ee($.safe.ang),l=[{bad:a>$.safe.vy,text:`falling speed ${a.toFixed(1)} m/s (limit ${$.safe.vy})`,ok:`falling ${a.toFixed(1)} ok`},{bad:o>$.safe.vx,text:`sideways speed ${o.toFixed(1)} m/s (limit ${$.safe.vx})`,ok:`sideways ${o.toFixed(1)} ok`},{bad:Math.abs(e.ang)>$.safe.ang,text:`tilt ${i}\xB0 (limit ${c}\xB0)`,ok:`tilt ${i}\xB0 ok`},{bad:!s,text:`${Math.abs(e.off)} m ${e.off<0?"left":"right"} of the pad`,ok:"on the pad"}],u=l.filter(m=>m.bad),f=l.filter(m=>!m.bad),p=s?"on the pad":`${Math.abs(e.off)} m ${e.off<0?"left":"right"} of the pad`;return`${r} ${p} at ${n}: ${u.length===1?"only ":""}${u.map(m=>m.text).join(", ")} blocked a landing${f.length?`; ${f.map(m=>m.ok).join(", ")}`:""}.`}var Me=[{...Sr,note:"the experiment: smarter, needs a fast machine"},{...xr,note:"smaller and faster, for slower machines"}];function Wa(e,t,r={}){let n=ce;return{gravity:$.g,thrust:$.thrust,turnRate:$.turnRate,safeVy:$.safe.vy,safeVx:$.safe.vx,safeTilt:ee($.safe.ang),maxScore:xe,scoring:[`- time in the air: up to ${n.air} (full marks for staying up ${$.maxT} s)`,`- closest the feet ever came to the middle of the pad: up to ${n.near} (0 at ${n.nearRange} m or more)`,`- on touchdown: up to ${n.speed} for touching down slowly and up to ${n.tilt} for being upright`,`- a safe landing on the pad: +${n.landed}, plus up to ${n.fuel} for fuel left`,`Leaving the screen ends the flight. Hovering until ${$.maxT} s gets the air and closeness points but nothing for touchdown.`].join(`
`),inputs:de.map(s=>`  ${s.id.padEnd(6)} ${s.desc}`).join(`
`),hidden:e.hidden.map((s,a)=>`${"abc"[a]}1..${"abc"[a]}${s}`).join(", then "),wiring:e.hidden.length>1?`Layer a reads the inputs; ${e.hidden.slice(1).map((s,a)=>`layer ${"bc"[a]} reads layer ${"ab"[a]}`).join(", ")}; the outputs read the last hidden layer.`:"Layer a reads the inputs; the outputs read layer a.",outputs:pe.map(s=>`  ${s.id.padEnd(6)} ${s.desc}`).join(`
`),maxEdits:t,...r}}var Ye=(e,t=1)=>(e>=0?"+":"")+e.toFixed(t),Lr=e=>e>1?"better":e<-1?"worse":"about the same";function ja(e){let t=[...e].reverse().find(a=>!a.reset&&a.edits&&a.edits.length);if(!t)return"You have not changed any weights yet. This is your first move.";let r=t.edits.map(a=>`${a.name} ${H(a.from)}\u2192${H(a.to)}`).join(", ");if(t.after==null)return`Round ${t.round}: you changed ${r}. Its reward is not known yet.`;let n=t.after-t.before,s=t.beforeStats&&t.afterStats?gt(t.beforeStats,t.afterStats,!0):"";return`Round ${t.round}: you changed ${r}.
Reward ${t.before.toFixed(1)} \u2192 ${t.after.toFixed(1)} (${Ye(n)}, ${Lr(n)}).${s?`
Parts of the reward: ${s}.`:""}${t.reverted?`
It scored below the best round, so the weights were put back to the best weights (shown below).`:""}`}function qa(e,t,r=14){let n=new Map;for(let i of e){if(i.reset){n.clear();continue}if(!i.edits||!i.edits.length||i.after==null)continue;let c=i.after-i.before;for(let l of i.edits)n.has(l.name)||n.set(l.name,[]),n.get(l.name).push({round:i.round,from:l.from,to:l.to,dr:c,k:i.edits.length,own:l.credit,undone:!!i.reverted})}if(!n.size)return"Empty: no change has been scored yet.";let s=new Map;for(let i of e){if(i.reset){s.clear();continue}if(!(!i.edits||i.after==null||i.after>=i.before-1))for(let c of i.edits){if(c.credit>.05)continue;let l=`${c.name} \u2192 ${H(c.to)}`;s.set(l,(s.get(l)||0)+1)}}let a=[...n.entries()].sort((i,c)=>c[1][c[1].length-1].round-i[1][i[1].length-1].round).slice(0,r).map(([i,c])=>{let l=c.reduce((h,b)=>h+Math.sign(b.to-b.from)*(b.own!=null?b.own:b.dr/b.k),0),u=l>2?"raising it has paid off":l<-2?"lowering it has paid off":"no clear effect yet",f=t.find(i),p=f?H(t.get(f)):"?",m=c.slice(-3).map(h=>`round ${h.round} ${H(h.from)}\u2192${H(h.to)}: reward ${Ye(h.dr)}${h.k>1?` (with ${h.k-1} other${h.k>2?"s":""}${h.own!=null?`; this line's own share ${Ye(h.own)}`:""})`:""}${h.undone?", undone":""}`).join("; ");return`${i} (now ${p}): ${m} \u2192 ${u}`}),o=[...s.entries()].slice(-12).map(([i,c])=>`${i}${c>1?` (${c} times)`:""}`);return a.join(`
`)+(o.length?`
Changes that lowered the reward, don't repeat them: ${o.join(", ")}.`:"")}var za=e=>e.filter((t,r)=>e.findIndex(n=>n.name===t.name)===r),Or=5,Ke=(e,t=Or)=>e?[...za(e.moves.filter(r=>r.gain>.05)),...e.combos||[]].sort((r,n)=>n.gain-r.gain).slice(0,t):[],Ba=(e,t)=>{if(e.length<2)return"";let r=e.filter((s,a)=>s>t[a]+.5).length,n=e.filter((s,a)=>s<t[a]-.5).length;return`, better on ${r} flights, worse on ${n}`};function Ga(e,t=Or){if(!e)return"(not measured)";let r=o=>o.edits?`${o.edits.map(i=>`${i.name} = ${i.to.toFixed(2)}`).join(" and ")} (now ${o.edits.map(i=>H(i.from)).join(", ")})`:`${`${o.name} = ${o.to.toFixed(2)}`.padEnd(18)} (now ${H(o.from)})`,n=(o,i)=>`  ${`M${i+1}`.padEnd(3)} ${r(o)}: reward ${o.avg.toFixed(1)} (${Ye(o.gain)}), landed ${o.landed}/${e.n}${Ba(o.scores,e.scores)}`,s=Ke(e,t),a=Math.max(...e.sizes);return[`Each move changed one weight, or two together, and re-flew the same ${e.n} courses (now ${e.base.toFixed(1)}, landed ${e.landed}/${e.n}).`,s.length?s.map((o,i)=>n(o,i)).join(`
`):`No move of one or two weights of up to ${a.toFixed(2)} raises the reward: try your own idea.`].join(`
`)}function Ha(e,t,r=14){let n=e.clone(),s=t.trace,a=s.map(l=>[...n.forward(l.inp)]),o=[];for(let l of n.all()){let u=n.get(l),f=n.layers[l.l],p=h=>{l.i<0?f.b[l.o]=h:f.w[l.o*f.nIn+l.i]=h};p(u+.5);let m=[0,0];s.forEach((h,b)=>{let k=n.forward(h.inp);m[0]+=(k[0]-a[b][0])/s.length,m[1]+=(k[1]-a[b][1])/s.length}),p(u),o.push({name:l.name,w0:u,d:m})}let i=Math.max(3,Math.ceil(r/4)),c=(l,u)=>[...o].sort((f,p)=>Math.abs(p.d[l])-Math.abs(f.d[l])).slice(0,i).map(f=>`${f.d[l]>0===u?"raise":"lower"} ${f.name} (strength ${Math.abs(f.d[l]).toFixed(3)})`).join(", ");return[`To RAISE thrust: ${c(0,!0)}.`,`To LOWER thrust: ${c(0,!1)}.`,`To turn more RIGHT (+): ${c(1,!0)}.`,`To turn more LEFT (-): ${c(1,!1)}.`].join(`
`)}function Ja(e,t){return Ir(e,t)}function Ya(e){let t=e.trace,r=t.length<=10?t:Array.from({length:10},(o,i)=>t[Math.round(i*(t.length-1)/9)]),n=`${"t".padStart(4)} ${de.map(o=>o.id.padStart(5)).join(" ")} | thrust  turn`,s=r.map(o=>`${o.t.toFixed(0).padStart(4)} ${o.inp.map(i=>H(i).padStart(5)).join(" ")} | ${o.thrust.toFixed(2).padStart(6)} ${H(o.turn).padStart(5)}`),a=e.result;return s.push(`end: ${a.outcome} at ${a.t.toFixed(1)} s, vx ${a.vx.toFixed(1)}, vy ${a.vy.toFixed(1)}, angle ${ee(a.ang)}\xB0, fuel ${a.fuel.toFixed(2)}`),[n,...s].join(`
`)}function Ka(e,t){let r=e.clone(),n=[`  input  ${pe.map(s=>s.id.padStart(7)).join(" ")}`];return de.forEach((s,a)=>{let o=pe.map(()=>0);for(let i of t.trace){let c=[...r.forward(i.inp)],l=i.inp.slice();l[a]+=.1,r.forward(l).forEach((f,p)=>{o[p]+=(f-c[p])/t.trace.length})}n.push(`  ${s.id.padEnd(6)} ${o.map(i=>(i>=0?"+":"")+i.toFixed(3)).map(i=>i.padStart(7)).join(" ")}`)}),n.join(`
`)}function Va(e){let t=e.filter(r=>!r.reset&&(r.edits.length||r.asked)).slice(-6);return t.length?t.map(r=>{if(!r.edits.length)return`round ${r.round}: every value you wrote was already the current value, so nothing changed`;let n=r.edits.map(o=>`${o.name} ${H(o.from)}\u2192${H(o.to)}`).join(", "),s=r.beforeStats&&r.afterStats?gt(r.beforeStats,r.afterStats,!0):"",a=r.after==null?"not flown yet":`average score ${r.before.toFixed(0)} \u2192 ${r.after.toFixed(0)} (${r.after>r.before+1?"better":r.after<r.before-1?"worse":"about the same"})${s?`; ${s}`:""}${r.reverted?", so it was undone":""}`;return`round ${r.round}: ${n}${r.note?` ("${r.note.slice(0,90)}")`:""} \u2192 ${a}`}).join(`
`):"None yet. This is your first edit."}function on(e){let{net:t,round:r,flights:n,history:s,best:a,maxEdits:o}=e,i=e.prompts||fe,c=n.map(k=>k.result),l=c.reduce((k,y)=>k+y.score,0)/c.length,u=Je(c),f=a&&a.stats&&a.round!==r?a:null,p=n.reduce((k,y)=>y.result.score<k.result.score?y:k,n[0]),m={round:r,flights:c.length,avg:l.toFixed(1),maxScore:xe,landed:c.filter(k=>k.outcome==="landed").length,best:a?`; best average so far ${a.avg.toFixed(1)} in round ${a.round}`:"",results:c.map(Ja).join(`
`),blockers:Pr(c),scores:c.map((k,y)=>`#${y+1} ${k.score}`).join(", "),scorecard:Tr(u,e.prevStats||null,f&&f.stats,f&&f.round)+(a&&a.round===r?`
This round is the best so far.`:""),flightTable:Cr(c),worst:n.indexOf(p)+1,trace:Ya(p),sensitivity:Ka(t,p),history:Va(s),lastEdit:ja(s),ledger:qa(s,t),effects:Ha(t,p),rewardTest:Ga(e.rewardTest),prevReward:e.prevAvg==null?"":`; last round ${e.prevAvg.toFixed(1)}, so ${Ye(l-e.prevAvg)} (${Lr(l-e.prevAvg)})`,weights:t.table(),maxEdits:o,maxStep:e.maxStep>0?e.maxStep.toFixed(2):"any amount"},h=Wa(t,o,{flightsPerRound:c.length,maxStep:m.maxStep,revertRule:e.revert?"When a round scores below the best round, the weights are put back to the best weights for you, so a bad experiment costs only one round.":"Changes that make things worse are not undone for you: undo one yourself by writing its old value from the ledger.",testRule:e.tested?"Your answer is tested on the same courses before it is flown. If it would not raise the reward, you are told what it would score, per flight and per line, and asked again.":"New courses are flown every round, so your answer is not tested in advance: the reward test is measured on this round's courses only."}),b=rn(i.round,m);return e.retryNote&&(b+=`

${e.retryNote}`),{system:rn(i.system,h),user:b,avg:l,stats:u}}function Qa(e,t,r=0){let n=[],s=[];for(let o=0;o<e.layers.length;o++){let i=e.names(o+1).map(l=>JSON.stringify(l)).join(" | "),c=[...e.names(o),"bias"].map(l=>JSON.stringify(l)).join(" | ");n.push(`to${o} ::= ${i}`,`from${o} ::= ${c}`),s.push(`to${o} "." from${o}`)}return[`root ::= "THINK: " note "\\n" ${Array.from({length:t},(o,i)=>i===0?"edit":"edit?").join(" ")}`,"note ::= [^\\n=]{8,400}",r?'edit ::= (pick | name " = " num) "\\n"':'edit ::= name " = " num "\\n"',...r?[`pick ::= ${Array.from({length:r},(o,i)=>`"M${i+1}"`).join(" | ")}`]:[],`name ::= ${s.join(" | ")}`,'num ::= "-"? [0-3] "." [0-9] [0-9] | "-"? "4.00"',...n].join(`
`)}function Xa(e,t,r=[]){let n=(e.match(/THINK:\s*(.*)/)||[,""])[1].trim(),s=[],a=new Set;for(let o of e.matchAll(/^\s*M(\d+)\s*$/gm)){let i=r[Number(o[1])-1];if(i)for(let c of i.edits||[i])a.has(c.name)||(a.add(c.name),s.push({ref:t.find(c.name),name:c.name,to:c.to,pick:Number(o[1])}))}for(let o of e.matchAll(/^\s*([a-z]+\d*\.[a-z]+\d*)\s*=\s*(-?\d+(?:\.\d+)?)/gm)){let i=t.find(o[1]);!i||a.has(o[1])||(a.add(o[1]),s.push({ref:i,name:o[1],to:Number(o[2])}))}return{note:n,edits:s}}var wt=class{constructor(t){this.model=t,this.id=t.id,this.label=t.name,this.wllama=null}async load(t){this.wllama=await Mr(this.model,{n_ctx:8192,reasoning:!1},t);let r=mt()?"WebGPU":this.wllama.isMultithread()?"CPU":"CPU, 1 thread";this.label=`${this.model.name} \xB7 ${r}`}async propose(t,r){let{system:n,user:s}=on(t),a=t.oneLine?1:t.maxEdits;r.prompt=`${n}

---

${s}`;let o="";return await this.wllama.createChatCompletion({messages:[{role:"system",content:n},{role:"user",content:s}],max_tokens:150+a*14,temperature:t.oneLine?1:.8,grammar:Qa(t.net,a,Ke(t.rewardTest).length),cache_prompt:!0,stream:!0,return_progress:!0,onData:i=>{i.prompt_progress&&(r.state="reading",r.read=i.prompt_progress.processed,r.total=i.prompt_progress.total);let c=i.choices&&i.choices[0]&&i.choices[0].delta;c&&c.content&&(o+=c.content,r.state="writing",r.text=o)}}),r.text=o,{raw:o,...Xa(o,t.net,Ke(t.rewardTest))}}};var be={id:"demo",name:"Demo coach",note:"a simple script, not an AI: it tries every change and keeps the best"},Ur=30;function Za(e){let{safe:t,padW:r}=$,n=e.filter(i=>i.outcome==="crashed"||i.outcome==="off-pad"),s=[["flew away",e.filter(i=>i.outcome==="lost").length],["never came down",e.filter(i=>i.outcome==="timeout").length],["fell too fast",n.filter(i=>i.vy<-t.vy).length],["came down tilted",n.filter(i=>Math.abs(i.ang)>t.ang).length],["missed the pad",n.filter(i=>Math.abs(i.off)>r/2).length],["slid sideways",n.filter(i=>Math.abs(i.vx)>t.vx).length]].sort((i,c)=>c[1]-i[1]),[a,o]=s[0];return`${o} of ${e.length} flights ${a}.`}var Ve=class{constructor(){this.id=be.id,this.label=be.name,this.script=!0}async propose(t,r){let n=t.rewardTest,s=Ke(n,1)[0],a=Za(t.flights.map(c=>c.result));if(r.state="writing",!s){let c=`${a} None of the ${n.tried} changes I tried helps on these courses.`;return r.text=c,{raw:"",note:c,edits:[]}}let o=(s.edits||[s]).map(c=>({ref:t.net.find(c.name),name:c.name,to:c.to,pick:1})),i=`${a} I tried ${n.tried} changes and kept the best: average score ${n.base.toFixed(0)} \u2192 ${s.avg.toFixed(0)}.`;return r.text=i,{raw:"",note:i,edits:o}}};var P={amber:"#ffb000",green:"#7cff6b",pink:"#ff5c8a",ink:"#eadfc4",dim:"#9c927b",line:"#3a362d"},yt={landed:P.green,"off-pad":P.amber,crashed:P.pink,lost:"#7a8cff",timeout:P.dim};function bt(e){let t=devicePixelRatio||1,r=Math.max(1,Math.round(e.clientWidth*t)),n=Math.max(1,Math.round(e.clientHeight*t));return(e.width!==r||e.height!==n)&&(e.width=r,e.height=n),t}var eo=(()=>{let e=qe(42);return Array.from({length:90},()=>[e(),e(),e()])})();function jr(e,t){let r=bt(e),n=e.getContext("2d"),s=e.width,a=e.height;n.fillStyle="#07080c",n.fillRect(0,0,s,a);for(let[E,I,G]of eo)n.fillStyle=`rgba(234,223,196,${.15+G*.4})`,n.fillRect(E*s,I*a*.8,r,r);let o=t.flight;if(!o)return;let i=o.sc,c=$.H+15,l=Math.min(s/$.W,a/c),u=(s-$.W*l)/2,f=a-(a-c*l)/2,p=E=>u+E*l,m=E=>f-E*l;n.beginPath(),n.moveTo(p(0),a);for(let[E,I]of i.pts)n.lineTo(p(E),m(I));n.lineTo(p($.W),a),n.closePath(),n.fillStyle="#1d1b17",n.fill(),n.strokeStyle=P.dim,n.lineWidth=r,n.beginPath(),i.pts.forEach(([E,I],G)=>G?n.lineTo(p(E),m(I)):n.moveTo(p(E),m(I))),n.stroke();let h=i.padX-$.padW/2,b=i.padX+$.padW/2;n.strokeStyle=P.amber,n.lineWidth=3*r,n.beginPath(),n.moveTo(p(h),m(i.padY)),n.lineTo(p(b),m(i.padY)),n.stroke();let k=performance.now()/500%2<1;n.fillStyle=k?P.amber:"#5a4310";for(let E of[h,b])n.fillRect(p(E)-1.5*r,m(i.padY+6),3*r,6*l);n.lineWidth=1.2*r;for(let E of t.past)n.strokeStyle=yt[E.result.outcome]+"66",Wr(n,E.path,p,m);n.strokeStyle="rgba(255,176,0,0.35)",Wr(n,o.path,p,m),no(n,p(o.x),m(o.y),o.ang,l,o.result?0:o.thrust,o.result?0:o.turn,o.result&&o.result.outcome==="crashed",r),n.font=`${11*r}px ui-monospace, Menlo, monospace`,n.textBaseline="top";let y=10*r,g=8*r,x=15*r;if(n.fillStyle=P.amber,n.fillText(t.title||`ROUND ${t.round} \xB7 FLIGHT ${t.index}/${t.perRound}`,y,g),g+=x,n.fillStyle=P.ink,n.fillText(`t ${o.t.toFixed(1).padStart(4)} s   alt ${Math.max(0,o.alt()).toFixed(0).padStart(3)} m`,y,g),g+=x,n.fillText(`vx ${Dr(o.vx)}  vy ${Dr(o.vy)}  tilt ${ee(o.ang)}\xB0`,y,g),g+=x,g+=2*r,ln(n,y,g,"fuel",o.fuel,P.ink,r),g+=x,ln(n,y,g,"thrust",o.thrust,P.amber,r),g+=x,ln(n,y,g,"turn",o.turn,P.green,r,!0),t.banner){let E=t.banner,I={landed:"LANDED","off-pad":"MISSED THE PAD",crashed:"CRASHED",lost:"LOST",timeout:"TIME OUT"}[E.outcome];n.font=`${11*r}px ui-monospace, Menlo, monospace`;let G=Math.min(s*.6,420*r),T=to(n,E.why,G),C=Math.max(...T.map(z=>n.measureText(z).width),160*r)+24*r,X=(30+T.length*15)*r,V=s/2-C/2,K=a*.16;n.fillStyle="rgba(12,11,9,0.85)",n.fillRect(V,K,C,X),n.strokeStyle=yt[E.outcome],n.lineWidth=r,n.strokeRect(V+.5,K+.5,C-1,X-1),n.textAlign="center",n.fillStyle=P.ink,T.forEach((z,_)=>n.fillText(z,s/2,K+(28+_*15)*r)),n.font=`bold ${15*r}px ui-monospace, Menlo, monospace`,n.fillStyle=yt[E.outcome],n.fillText(`${I}  ${E.score}`,s/2,K+7*r),n.textAlign="left"}}function to(e,t,r){let n=[],s="";for(let a of t.split(" ")){let o=s?`${s} ${a}`:a;s&&e.measureText(o).width>r?(n.push(s),s=a):s=o}return s&&n.push(s),n}var Dr=e=>(e>=0?"+":"")+e.toFixed(1).padStart(4);function Wr(e,t,r,n){if(!(t.length<2)){e.beginPath(),e.moveTo(r(t[0][0]),n(t[0][1]));for(let s=1;s<t.length;s++)e.lineTo(r(t[s][0]),n(t[s][1]));e.stroke()}}function ln(e,t,r,n,s,a,o,i=!1){let c=80*o,l=6*o,u=t+48*o;if(e.fillStyle=P.dim,e.fillText(n,t,r-2*o),e.fillStyle="#2a2720",e.fillRect(u,r,c,l),e.fillStyle=a,i){let f=u+c/2;e.fillRect(Math.min(f,f+s*c/2),r,Math.abs(s*c/2),l),e.fillStyle=P.dim,e.fillRect(f,r-o,o,l+2*o)}else e.fillRect(u,r,Math.max(0,Math.min(1,s))*c,l)}function no(e,t,r,n,s,a,o,i,c){e.save(),e.translate(t,r),e.rotate(n);let l=s;if(a>.02){let u=(4+a*14)*l*(.85+Math.random()*.3);e.fillStyle="rgba(255,176,0,0.85)",e.beginPath(),e.moveTo(-2.2*l,3*l),e.lineTo(2.2*l,3*l),e.lineTo(0,3*l+u),e.closePath(),e.fill(),e.fillStyle="rgba(255,240,200,0.9)",e.beginPath(),e.moveTo(-1*l,3*l),e.lineTo(1*l,3*l),e.lineTo(0,3*l+u*.5),e.closePath(),e.fill()}if(Math.abs(o)>.15){let u=o>0?-1:1;e.fillStyle=`rgba(234,223,196,${Math.min(.9,Math.abs(o))})`,e.beginPath(),e.arc(u*5.5*l,-4*l,(1+Math.abs(o)*1.6)*l,0,Math.PI*2),e.fill()}e.strokeStyle=i?P.pink:P.ink,e.fillStyle="#0c0b09",e.lineWidth=Math.max(1,1.2*c),e.beginPath(),e.moveTo(-4*l,2*l),e.lineTo(-4.5*l,-2.5*l),e.lineTo(-2*l,-6*l),e.lineTo(2*l,-6*l),e.lineTo(4.5*l,-2.5*l),e.lineTo(4*l,2*l),e.closePath(),e.fill(),e.stroke(),e.beginPath(),e.moveTo(-3*l,2*l),e.lineTo(-5.5*l,6*l),e.moveTo(-7*l,6*l),e.lineTo(-4*l,6*l),e.moveTo(3*l,2*l),e.lineTo(5.5*l,6*l),e.moveTo(4*l,6*l),e.lineTo(7*l,6*l),e.stroke(),e.fillStyle=i?P.pink:P.amber,e.fillRect(-1*l,-4.5*l,2*l,2*l),e.restore()}function qr(e,t,r,n){let s=bt(e),a=e.getContext("2d"),o=e.width,i=e.height;a.clearRect(0,0,o,i);let c=26*s,l=4*s,u=4*s,f=Math.max(t.length,30),p=t.length?t[0].i:0,m=y=>c+(y-p+.5)/f*(o-c-4*s),h=y=>i-l-Math.max(0,y)/xe*(i-l-u);a.font=`${9*s}px ui-monospace, Menlo, monospace`,a.textBaseline="middle";for(let y of[0,50,100,150,200])a.strokeStyle=P.line,a.lineWidth=s,a.beginPath(),a.moveTo(c,h(y)),a.lineTo(o,h(y)),a.stroke(),a.fillStyle=P.dim,a.fillText(String(y),2*s,h(y));n&&(a.setLineDash([3*s,3*s]),a.strokeStyle=P.green+"88",a.beginPath(),a.moveTo(c,h(n.avg)),a.lineTo(o,h(n.avg)),a.stroke(),a.setLineDash([])),a.strokeStyle=P.amber,a.lineWidth=1.5*s,a.beginPath();let b=!1;for(let y of r){if(y.to<p)continue;let g=m(Math.max(p,y.from)-.5),x=m(y.to+.5);b?a.lineTo(g,h(y.avg)):(a.moveTo(g,h(y.avg)),b=!0),a.lineTo(x,h(y.avg))}a.stroke();for(let y of r)y.from<=p||!y.edited||(a.fillStyle=y.reverted?P.pink:P.amber,a.fillRect(m(y.from-.5)-s/2,i-l-6*s,s,6*s));let k=Math.max(1.5,Math.min(3,o/f/3))*s;for(let y of t)a.fillStyle=yt[y.o],a.beginPath(),a.arc(m(y.i),h(y.s),k,0,Math.PI*2),a.fill()}var _t="ui-monospace, Menlo, monospace";function ro(e){let t=e.sc.padX-e.x,r=e.alt(),n=ee(e.ang),s=(a,o,i)=>a<0?o:i;return[Math.abs(t)<$.padW/2?"over the pad":`pad is ${s(t,"left","right")}`,r<25?"near ground":r<90?"getting low":"high up",Math.abs(e.vx)<2?"no drift":`drifting ${s(e.vx,"left","right")}`,e.vy<-$.safe.vy?"falling fast":e.vy<-1.5?"falling slowly":e.vy>1.5?"rising":"hovering",Math.abs(n)<5?"upright":Math.abs(n)>90?"upside down":`tilted ${s(n,"left","right")}`,e.fuel<=0?"no fuel":`fuel ${Math.max(1,Math.round(e.fuel*100))}%`]}var so=[0,0,0,0,0,1];function ao(e,t){let r=Object.create(e);r.acts=e.sizes.map(a=>new Float64Array(a));let n=[...r.forward(t)],s=t.map((a,o)=>{let i=t.slice();i[o]=so[o];let c=r.forward(i);return[n[0]-c[0],n[1]-c[1]]});return{out:n,by:s,acts:(r.forward(t),r.acts)}}var zr=(e,t,r)=>e.reduce((n,s,a)=>s[t]*r>(n<0?.04:e[n][t]*r)?a:n,-1),Pe=null;function oo(e,t,r){if(Pe&&Pe.f===t&&r>=Pe.at&&r-Pe.at<280)return Pe;let[n,s]=e.out,a=t.fuel<=0?-1:zr(e.by,0,n>=.5?1:-1),o=Math.abs(s)<.08?-1:zr(e.by,1,Math.sign(s));return Pe={f:t,at:r,why:[a,o],more:[n>=.5,!0],engine:t.fuel<=0?"NO FUEL":`ENGINE ${Math.round(n*100)}%`,turn:Math.abs(s)<.08?"NO TURN":`TURN ${s<0?"LEFT":"RIGHT"} ${Math.round(Math.abs(s)*100)}%`}}function Br(e,t){let r=bt(e),n=e.getContext("2d"),{net:s,flight:a,hot:o}=t,i=e.width/r,c=e.height/r;n.setTransform(r,0,0,r,0,0),n.clearRect(0,0,i,c);let l=ao(s,a.inputs()),u=oo(l,a,performance.now()),f=ro(a),p=s.sizes.length,m=i<430,h=m?98:122,b=m?128:206,k=20,y=4;n.font=`${m?9:10}px ${_t}`,n.textBaseline="middle",n.fillStyle=P.amber,n.textAlign="left",n.fillText(m?"SENSES":"WHAT IT SENSES",10,10),n.fillText(t.would?"IT WOULD":m?"DOES":"WHAT IT DOES",i-b+14,10),n.textAlign="center",n.fillText(m?"NETWORK":"THE NETWORK",(h+i-b)/2,10);let g=s.sizes.map((_,S)=>{let j=s.names(S);return Array.from({length:_},(q,W)=>({x:h+S*(i-h-b)/(p-1),y:k+(W+.5)*(c-k-y)/_,l:S,k:W,name:j[W]}))}),x=[];s.layers.forEach((_,S)=>{for(let j=0;j<_.nOut;j++)for(let q=0;q<_.nIn;q++){let W=g[S][q],O=g[S+1][j],A=_.w[j*_.nIn+q];x.push({a:W,b:O,w:A,signal:A*l.acts[S][q],name:`${O.name}.${W.name}`})}});let E=_=>{n.beginPath(),n.moveTo(_.a.x,_.a.y),n.lineTo(_.b.x,_.b.y),n.stroke()};for(let _ of x){let S=Math.min(1,Math.abs(_.w)/ot),j=o.has(_.name);n.strokeStyle=j?"rgba(255,176,0,0.55)":`rgba(156,146,123,${.1+.25*S})`,n.lineWidth=.5+2*S+(j?2.5:0),E(_)}n.setLineDash([7,4]),n.lineDashOffset=-t.flow*45;for(let _ of x){let S=Math.min(1,Math.abs(_.signal)/.8);S<.04||(n.strokeStyle=_.signal>0?`rgba(124,255,107,${.2+.75*S})`:`rgba(255,92,138,${.2+.75*S})`,n.lineWidth=.6+2.6*S,E(_))}n.setLineDash([]);let I=Math.max(3,Math.min(6,(c-k-y)/Math.max(...s.sizes)/2.6));for(let _ of g.flat()){let S=l.acts[_.l][_.k],j=Math.max(-1,Math.min(1,_.l===p-1&&_.k===0?S*2-1:S));_.r=I,_.act=S,n.fillStyle="#14130f",n.beginPath(),n.arc(_.x,_.y,I,0,Math.PI*2),n.fill(),n.fillStyle=j>=0?`rgba(255,176,0,${.1+.9*j})`:`rgba(122,140,255,${.1-.9*j})`,n.strokeStyle=o.has(`${_.name}.bias`)?P.amber:P.dim,n.lineWidth=o.has(`${_.name}.bias`)?2:1,n.fill(),n.stroke()}n.textAlign="right",n.font=`${m?10:11}px ${_t}`,g[0].forEach((_,S)=>{n.fillStyle=u.why.includes(S)?P.amber:Math.abs(l.acts[0][S])>.08?P.ink:P.dim,n.fillText(f[S],_.x-I-5,_.y)}),n.textAlign="left";let[G,T]=l.out,C=i-b+14,X=C+18,[V,K]=g[p-1],z=a.fuel>0?3+G*17:0;if(n.fillStyle=P.amber,n.beginPath(),n.moveTo(C,V.y-9),n.lineTo(C+10,V.y-9),n.lineTo(C+5,V.y-9+z),n.closePath(),n.fill(),Math.abs(T)>=.08){let _=Math.sign(T),S=4+Math.abs(T)*5;n.fillStyle=P.green,n.beginPath(),n.moveTo(C+5+_*S,K.y),n.lineTo(C+5-_*S*.6,K.y-S),n.lineTo(C+5-_*S*.6,K.y+S),n.closePath(),n.fill()}return[[V,u.engine,P.amber],[K,u.turn,P.green]].forEach(([_,S,j],q)=>{if(n.font=`bold ${m?10:12}px ${_t}`,n.fillStyle=j,n.fillText(S,X,_.y-7),u.why[q]<0)return;n.font=`${m?9:10}px ${_t}`,n.fillStyle=P.ink;let W=m?u.more[q]?"":"\u2193 ":u.more[q]?"because: ":"held back by: ";n.fillText(W+f[u.why[q]],X,_.y+8)}),n.setTransform(1,0,0,1,0,0),{nodes:g.flat(),edges:x}}function Gr(e,t,r){let n=null,s=6;for(let a of e.nodes){let o=Math.hypot(a.x-t,a.y-r)-a.r;o<s&&(s=o,n={node:a})}if(n)return n;s=4;for(let a of e.edges){let o=a.b.x-a.a.x,i=a.b.y-a.a.y,c=Math.max(0,Math.min(1,((t-a.a.x)*o+(r-a.a.y)*i)/(o*o+i*i))),l=Math.hypot(a.a.x+c*o-t,a.a.y+c*i-r);l<s&&(s=l,n={edge:a})}return n}var Hr="neural-lander:models";function Qe(){try{let e=JSON.parse(localStorage.getItem(Hr));if(Array.isArray(e))return e}catch{}return[]}function Jr(e){try{localStorage.setItem(Hr,JSON.stringify(e.slice(0,24)))}catch{}}function cn(e){Jr([e,...Qe().filter(t=>t.id!==e.id)])}function Yr(e){Jr(Qe().filter(t=>t.id!==e))}var io=1;function dn(e={}){let t=(n,s,a,o)=>{let i=Math.round(Number(n));return Number.isFinite(i)?Math.max(s,Math.min(a,i)):o},r=Sn(Array.isArray(e.hidden)?e.hidden.join(","):e.hidden||"");return r?{hidden:r,perRound:t(e.perRound,1,10,5),maxEdits:t(e.maxEdits,1,12,4),maxStep:e.maxStep==null?1:Math.max(0,Math.min(8,Number(e.maxStep)||0)),v:2,revert:e.revert!==!1,vary:e.vary===!0}:null}function Vr({cfg:e,levels:t,net:r,avg:n,landed:s,n:a,round:o,editor:i,prompts:c}){return{app:"neural-lander",v:io,saved:new Date().toISOString(),cfg:e,levels:t,net:r,score:n==null?void 0:{avg:Math.round(n*10)/10,landed:s,n:a,round:o,editor:i},...c?{prompts:c}:{}}}function vt(e){if(!e||e.app!=="neural-lander"||!e.net)throw new Error("This isn't a Neural Lander file.");let t=dn(e.cfg);if(!t)throw new Error("Its network shape isn't one this page can build.");let r;try{r=ue.fromJSON(e.net)}catch{throw new Error("Its weights don't fit its network shape.")}if(r.hidden.join()!==t.hidden.join())throw new Error("Its weights don't fit its network shape.");if(r.all().some(a=>!Number.isFinite(r.get(a))))throw new Error("Some of its weights aren't numbers.");let n=Number.isFinite(Number(e.levels))?Number(e.levels):null,s=e.prompts&&typeof e.prompts.system=="string"&&typeof e.prompts.round=="string"?{system:e.prompts.system,round:e.prompts.round}:null;return{cfg:t,levels:n,net:r.toJSON(),prompts:s,score:e.score||null}}var Kr=e=>{let t="";for(let r=0;r<e.length;r++)t+=String.fromCharCode(e[r]);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")},lo=e=>Uint8Array.from(atob(e.replace(/-/g,"+").replace(/_/g,"/")),t=>t.charCodeAt(0));async function Qr(e,t){return new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(t)).arrayBuffer())}async function Xr(e,t){let r=new TextEncoder().encode(JSON.stringify(e)),n=typeof CompressionStream=="function"?`z${Kr(await Qr(r,new CompressionStream("deflate-raw")))}`:`j${Kr(r)}`;return`${t}#share=${n}`}async function Zr(e){let t=/^#share=([zj])([A-Za-z0-9_-]+)$/.exec(e);if(!t)throw new Error("The link is cut off or broken.");let r=lo(t[2]);return t[1]==="z"&&(r=await Qr(r,new DecompressionStream("deflate-raw"))),JSON.parse(new TextDecoder().decode(r))}var R=e=>document.querySelector(e),J=e=>String(e).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),hs="neural-lander:v1",pn="neural-lander:editor",De=new URLSearchParams(location.search),fs={hidden:[4],perRound:5,maxEdits:4,maxStep:1,revert:!0,vary:!1,v:2},ms=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),Ae=()=>Math.random()*1e9|0;function Le(e=fs,t=Ae()){return{cfg:{...e},seed:t,run:ms(),levels:t,net:new ue(e.hidden,qe(t)).toJSON(),round:1,flightNo:0,history:[],scores:[],rounds:[],best:null}}var ps=()=>{try{return localStorage.getItem(pn)}catch{return null}},gn=e=>Me.some(t=>t.id===e),tt=De.get("editor"),wn=tt?tt===be.id:!gn(ps());function co(){if(De.has("fresh"))return null;try{let e=JSON.parse(localStorage.getItem(hs));if(e&&e.net&&e.cfg)return ue.fromJSON(e.net),e}catch{}return null}var d=co()||Le(fs,De.has("seed")?Number(De.get("seed")):wn?Ur:void 0);d.history=d.history.filter(e=>!e.mid);d.cfg.v||(d.cfg={...d.cfg,maxEdits:4,maxStep:.5,revert:!0,v:2});d.run||(d.run=ms());d.levels==null&&(d.levels=d.seed);delete d.skip;if(d.best&&d.best.net&&!Qe().some(e=>e.id.startsWith(`${d.run}:`))){let e=d.rounds.find(t=>t.round===d.best.round);cn({id:`${d.run}:${d.levels}:${d.cfg.perRound}:${d.cfg.vary?1:0}`,saved:Date.now(),avg:d.best.avg,landed:e?e.landed:0,n:e?e.n:d.cfg.perRound,round:d.best.round,editor:(d.history.find(t=>t.editor)||{}).editor||"unknown",hidden:d.cfg.hidden,net:d.best.net,levels:d.levels,perRound:d.cfg.perRound,vary:d.cfg.vary})}var Q=ue.fromJSON(d.net),es=0;function ve(){clearTimeout(es),es=setTimeout(()=>{d.net=Q.toJSON(),d.history=d.history.slice(-80),d.scores=d.scores.slice(-400),d.rounds=d.rounds.slice(-200);let e={...d,history:d.history.map(({prompt:t,...r})=>r)};try{localStorage.setItem(hs,JSON.stringify(e))}catch{}},200)}var ie="flying",U=null,Re=null,St=0,ye=0,Et=new Set(ts()?ts().edits.map(e=>e.name):[]),D=null,Ee=0,Xe=null,re=null,se=null,$t=wn&&!De.has("speed")&&d.flightNo===0,Z=Number(De.get("speed")??($t?1:3)),Oe=!1,ae=Nr(),Ne=null,kt="",xt=null,Ze=0,uo=0,Ie=null,Nt=new Map;function ts(){return[...d.history].reverse().find(e=>e.edits&&e.edits.length)}function ke(){let e=d.cfg.vary?d.levels+d.round*101:d.levels,t=Array.from({length:d.cfg.perRound},(r,n)=>it(e+n));U={scenarios:t,flights:[],cur:new ge(t[0]),from:d.flightNo},ie="flying",At()}var ns=()=>ie==="flying"?d.round:d.round-1;function rs(){if(performance.now()<ye)return!1;if(U.cur.result){if(!U.next)return!1;U.cur=U.next,U.next=null}let e=U.cur;return e.step(Q),e.result?($t&&($t=!1,bn(3)),U.flights.push(e),d.scores.push({i:d.flightNo++,s:e.result.score,o:e.result.outcome}),Re=e.result,St=performance.now()+(Z&&Z<=3?1800:900),Z&&Z<=10&&(ye=performance.now()+(Z<=3?700:250)),U.flights.length<U.scenarios.length?(U.next=new ge(U.scenarios[U.flights.length]),(!ye||performance.now()>=ye)&&(U.cur=U.next,U.next=null)):ho(),!1):!0}function ho(){for(let i of U.flights)Nt.set(i.sc.seed,i);let e=U.flights.map(i=>i.result),t=e.reduce((i,c)=>i+c.score,0)/e.length,r=e.filter(i=>i.outcome==="landed").length,n=d.history.length&&d.history[d.history.length-1].after==null&&d.history[d.history.length-1].edits.length?d.history[d.history.length-1]:null,s=Je(e),a={round:d.round,from:U.from,to:d.flightNo-1,avg:t,landed:r,n:e.length,edited:!!n,reverted:!1,stats:s};n&&(n.after=t,n.afterStats=s);let o=!1;if(d.cfg.revert&&n&&d.best&&t<d.best.avg-.01?(Q=ue.fromJSON(d.best.net),n.reverted=a.reverted=o=!0,Et=new Set):(!d.best||t>d.best.avg)&&(d.best={round:d.round,avg:t,net:Q.toJSON(),stats:s},Ie={round:d.round,flights:U.flights},cn({id:`${d.run}:${d.levels}:${d.cfg.perRound}:${d.cfg.vary?1:0}`,saved:Date.now(),avg:t,landed:r,n:e.length,round:d.round,editor:re?re.label:"nobody",hidden:d.cfg.hidden,net:Q.toJSON(),levels:d.levels,perRound:d.cfg.perRound,vary:d.cfg.vary})),d.rounds.push(a),d.round++,ve(),me(),Ne=U.flights,o){if(!d.cfg.vary&&Ie&&Ie.round===d.best.round){Mt(Ie.flights,d.best.avg,a.round);return}ke();return}Mt(U.flights,t,a.round)}function gs(e,t,r){let n=d.rounds.filter(s=>s.round<t&&s.stats).pop();return{net:Q,round:t,flights:e,history:d.history,best:d.best,prevStats:n?n.stats:null,prevAvg:n?n.avg:null,maxEdits:d.cfg.maxEdits,maxStep:d.cfg.maxStep,revert:d.cfg.revert,prompts:r,tested:!d.cfg.vary}}function ss(){d.levels=(d.levels+1000003)%2**31,d.best=null,Ie=null,Nt.clear()}async function Mt(e,t,r){if(e.every(g=>g.result.outcome==="landed")){let g=d.history[d.history.length-1];d.cfg.vary?(!g||!g.solved)&&(d.history.push({round:r,solved:!0,edits:[],before:t,after:null,note:`every flight landed (avg ${t.toFixed(0)}), so the weights are left alone`}),ve(),me()):(ss(),d.history.push({round:r,solved:!0,reset:!0,edits:[],before:t,after:null,note:`every flight landed (avg ${t.toFixed(0)}): the weights are left alone and the next round flies new landing courses`}),ve(),me(),po(r)),ke();return}if(!re&&!se){ke();return}if(!re){ie="waiting",U.waiting={flights:e,avg:t,round:r},go();return}ie="thinking";let n=Ee,s=re,a=D={state:"testing",pct:0,read:0,total:0,text:"",t0:performance.now(),round:r,editor:s.label,script:s.script};me();let o=gs(e,r,ae),i=e.map(g=>g.sc),c=xt;if(xt=null,!c){if(c=await Pt(It(Q,i,d.cfg.maxStep>0?d.cfg.maxStep:.5),x=>{a.pct=x*.4}),n!==Ee||(c.combos=await Pt(Lt(Q,i,c),x=>{a.pct=.4+x*.6}),n!==Ee))return;let g=c.moves.slice(0,40);c.tried=c.moves.length+g.reduce((x,E,I)=>x+g.slice(I+1).filter(G=>G.name!==E.name).length,0)}o.rewardTest=c,a.state="reading";let l,u=null,f=[],p=[],m=null,h=[];try{for(let g=0;g<(s.script?1:3);g++){for(;Xe;)await Xe.catch(()=>{});let x=g===0?kt:[f.length?os(f):"",h.length?as(h,c):"","This time write ONE line: your single best change."].filter(Boolean).join(`

`);Xe=s.propose(x?{...o,retryNote:x,oneLine:g>0}:o,a);try{l=await Xe}finally{Xe=null}p.push(l.raw),{ok:l.ok,refused:f}=mo(l.edits,c);let E=l.ok.map(C=>`${C.name}|${C.to.toFixed(2)}`).sort().join(","),I=h.find(C=>C.key===E);if(I&&l.ok.length&&(f=l.ok.map(C=>({name:C.name,to:C.to,why:`was part of an answer you just tried, which would score ${I.r.avg.toFixed(1)}`})),l.ok=[]),!l.ok.length){p.push(`(nothing usable: ${f.map(C=>`${C.name} = ${C.to.toFixed(2)} ${C.why}`).join("; ")}; asked again)`);continue}if(!o.tested)break;let G=An(Q,i,l.ok);l.ok.forEach((C,X)=>{C.credit=G.credit[X]});let T={out:l,r:G,key:E};if(h.push(T),(!m||G.avg>m.r.avg)&&(m=T),G.avg>c.base+.05)break;g<2&&p.push(`(tested before flying: reward ${c.base.toFixed(1)} \u2192 ${G.avg.toFixed(1)}; asked again)`)}m&&(l=m.out)}catch(g){console.error(g),u=String(g&&g.message?g.message:g),l={note:"",edits:[],ok:[],raw:a.text}}if(s.script&&Z&&Z<=3&&n===Ee&&await new Promise(g=>setTimeout(g,2600)),n!==Ee)return;kt="";let b=o.tested&&!u&&!(m&&m.r.avg>c.base+.05),k=b&&Ze>=uo;if(k){Ze=0,ss();let g=m?`; its best answer would have scored ${m.r.avg.toFixed(1)}`:"";d.history.push({round:r,solved:!1,reset:!0,edits:[],before:t,after:null,note:s.script?"stuck: no small change helps on these courses, so the next round flies new ones":`stuck: none of ${p.filter(x=>!x.startsWith("(")).length} answers would raise the reward on these courses${g}, so the next round flies new landing courses`}),D=null,ve(),me(),ke();return}if(b&&!k){Ze++,d.history.push({round:r,editor:s.label,demo:s.script,custom:!s.script&&!He(ae),note:l.note,raw:p.join(`
`),edits:[],held:!0,tried:h.map(g=>({avg:g.r.avg,edits:g.out.ok.map(x=>({name:x.name,from:x.from,to:x.to,credit:x.credit??void 0,pick:x.pick}))})),refused:f.length?f:void 0,asks:p.filter(g=>!g.startsWith("(")).length,before:t,after:null,ms:Math.round(performance.now()-a.t0),prompt:a.prompt}),kt=[h.length?as(h,c,"Last time none of your answers would have raised the reward, so nothing was flown"):"",!h.length&&f.length?os(f):""].filter(Boolean).join(`

`),xt=c,D=null,ve(),me(),setTimeout(()=>{n===Ee&&ie==="thinking"&&Mt(e,t,r)},400);return}Ze=0;let y=[];for(let g of l.ok){let x=Q.set(g.ref,g.to);y.push({name:g.name,from:g.from,to:x,cut:g.cut,pick:s.script?void 0:g.pick,credit:g.credit??void 0})}d.history.push({round:r,editor:s.label,demo:s.script,custom:!s.script&&!He(ae),note:l.note,raw:p.join(`
`)||l.raw,edits:y,asked:l.edits.length,refused:f.length?f:void 0,asks:p.filter(g=>!g.startsWith("(")).length,before:t,after:null,beforeStats:Je(e.map(g=>g.result)),ms:Math.round(performance.now()-a.t0),prompt:a.prompt,error:u,tries:s.script?void 0:h.length||void 0,predicted:m?m.r.avg:void 0}),Et=new Set(y.map(g=>g.name)),D=null,ve(),me(),ke()}function fo(){let e=new Map,t=(r,n)=>{if(r.credit>.05)return;let s=`${r.name}|${r.to.toFixed(2)}`;e.set(s,[...e.get(s)||[],n])};for(let r of d.history){if(r.reset){e.clear();continue}for(let n of r.tried||[])n.avg<r.before-1&&n.edits.forEach(s=>t(s,r.round));!r.edits||r.after==null||r.after>=r.before-1||r.edits.forEach(n=>t(n,r.round))}return e}function mo(e,t){let r=d.cfg.vary?new Map:fo(),n=new Set((t?[...t.moves.filter(l=>l.gain>.05),...(t.combos||[]).flatMap(l=>l.edits)]:[]).map(l=>`${l.name}|${l.to.toFixed(2)}`)),s=[],a=[],o=d.cfg.maxStep,i=(l,u)=>l.pick?`M${l.pick}`:`#${u}`,c=[...new Set(e.map(i))].slice(0,d.cfg.maxEdits);for(let l of e.filter((u,f)=>c.includes(i(u,f)))){let u=Q.get(l.ref),f=o>0&&!l.pick?Math.max(u-o,Math.min(u+o,l.to)):l.to,p=Math.round(Math.max(-4,Math.min(4,f))*100)/100,m=Math.abs(f-l.to)>.005?l.to:void 0,h=r.get(`${l.name}|${p.toFixed(2)}`);Math.abs(p-u)<.005?a.push({name:l.name,to:l.to,why:"is already the current value"}):h&&!n.has(`${l.name}|${p.toFixed(2)}`)?a.push({name:l.name,to:p,why:`lowered the reward before (round ${h.join(", ")})`}):s.push({ref:l.ref,name:l.name,from:u,to:p,cut:m,pick:l.pick})}return{ok:s,refused:a}}function as(e,t,r="Your answer was flown on the same courses before it was used, and it would not raise the reward"){let n=(a,o=1)=>(a>=0?"+":"")+a.toFixed(o),s=e.map((a,o)=>{let i=a.r.scores.filter((f,p)=>f>t.scores[p]+.5).length,c=a.r.scores.filter((f,p)=>f<t.scores[p]-.5).length,l=a.r.scores.length>1?`, better on ${i} flights, worse on ${c}`:"",u=a.out.ok.some(f=>f.credit!=null)?`; each line's share: ${a.out.ok.map(f=>`${f.name} ${n(f.credit)}`).join(", ")}`:"";return`- answer ${o+1}: ${a.out.ok.map(f=>`${f.name} = ${f.to.toFixed(2)}`).join(", ")} \u2192 reward ${a.r.avg.toFixed(1)} (${n(a.r.avg-t.base)}), landed ${a.r.landed}/${a.r.scores.length}${l}${u}`});return`${r} (now ${t.base.toFixed(1)}):
${s.join(`
`)}
Write a different answer: keep lines with a positive share, drop the others, or pick other moves from the REWARD TEST. One good move alone is often better than several together.`}function os(e){return`Your answer was refused, nothing was applied:
${e.map(t=>`- ${t.name} = ${t.to.toFixed(2)} ${t.why}`).join(`
`)}
Write different changes. Each line must change a weight to a NEW value (at most ${d.cfg.maxStep>0?d.cfg.maxStep:"any amount"} away from its current value). The REWARD TEST lists moves that work.`}async function ws(e,t){let r=Me.find(s=>s.id===e);if(!r)return;let n=new wt(r);se={label:r.name,pct:0},rt();try{await n.load((s,a)=>{se.pct=a?Math.round(s/a*100):0,t&&t(s,a)})}catch(s){throw se=null,rt(),s}try{localStorage.setItem(pn,e)}catch{}se=null,ys()&&nt(Le(d.cfg,d.seed),!0),yn(n)}function ys(){let e=d.history.filter(t=>t.edits&&t.edits.length);return!d.shared&&e.length>0&&e.every(t=>t.demo)}function yn(e){if(re=e,R("#offer").hidden=!0,rt(),ie==="waiting"&&U.waiting){let t=U.waiting;U.waiting=null,At(),Mt(t.flights,t.avg,t.round)}}function po(e){if(!re||!re.script||se||d.history.filter(r=>r.solved).length>1)return;let t=R("#offer");t.innerHTML=`<b>It landed all ${d.cfg.perRound} courses in round ${e}.</b> Now it gets new ones. A simple script taught it, by trying every change. Can a small AI model in your browser do it too?
    <div><button class="primary" id="offer-yes">let an AI try</button> <button id="offer-no">keep watching</button></div>`,t.hidden=!1,R("#offer-yes").onclick=()=>{t.hidden=!0,st()},R("#offer-no").onclick=()=>{t.hidden=!0}}function rt(){R("#editor-btn").textContent=se?`editor: loading ${se.label} ${se.pct}%`:`editor: ${re?re.label:"none"}`}async function st(){let e=R("#picker"),t=await tn(),r=ps(),n=mt(),s=navigator.hardwareConcurrency||1,a=gn(r)?r:n||s>=8?Me[0].id:Me[1].id,o=(await Promise.all(Me.map(async u=>{let f=await $r(u,t)?"downloaded, loads in seconds":`${u.sizeMB} MB download, once`;return`<button class="model ${u.id===a?"suggested":""}" data-id="${u.id}"><b>${J(u.name)}</b><span>${f}</span><small>${J(u.note)}</small></button>`}))).join("")+(re&&re.script?"":`<button class="model" data-id="${be.id}"><b>${be.name}</b><span>no download, starts now</span><small>${be.note}</small></button>`);e.innerHTML=`<div class="picker-box">
    <h2>Who rewrites the network's weights?</h2>
    <p>After every round of flights, a small AI model reads how they went and changes a few of the network's weights (its dials). Nothing else trains the network.${ys()?" It starts over from the same untrained network as the demo coach, so you can compare them.":""}</p>
    <div class="models">${o}</div>
    <p>${n?"WebGPU available: the model runs on your graphics chip.":"No WebGPU: the model runs on the CPU (slower)."}
    ${!n&&!self.crossOriginIsolated?" Open it in full screen to use more CPU threads.":""} The model runs in this browser; nothing is sent to a server.</p>
    <div class="progress" hidden><div class="bar"><i></i></div><span class="msg"></span></div>
    <p class="err" hidden></p>
    ${re?`<button class="close">keep ${J(re.label)}</button>`:'<button class="close">just watch for now</button>'}
  </div>`,e.hidden=!1;let i=e.querySelector(".bar i"),c=e.querySelector(".msg"),l=e.querySelector(".err");e.querySelector(".close").onclick=()=>{e.hidden=!0},e.querySelectorAll(".model").forEach(u=>{u.onclick=async()=>{let f=u.dataset.id;if(f===be.id){try{localStorage.setItem(pn,f)}catch{}e.hidden=!0,yn(new Ve);return}let p=Me.find(h=>h.id===f);e.querySelectorAll("button").forEach(h=>{h.disabled=!0}),e.querySelector(".progress").hidden=!1,l.hidden=!0,c.textContent=`Loading ${p.name}\u2026`;let m=e.querySelector(".close");m.disabled=!1,m.textContent="watch while it loads";try{await ws(f,(h,b)=>{let k=b?Math.round(h/b*100):0;i.style.width=`${k}%`,c.textContent=k>=100?`Starting ${p.name}\u2026`:`Downloading ${p.name}: ${Math.round(h/1e6)} / ${Math.round(b/1e6)} MB`}),e.hidden=!0}catch(h){console.error(h),l.hidden=!1,l.textContent=`Could not load ${p.name}: ${h&&h.message?h.message:h}. Try the smaller model.`,e.querySelector(".progress").hidden=!0,e.querySelectorAll("button").forEach(b=>{b.disabled=!1})}}})}function go(){R("#overlay").hidden=!1,hn()}function At(){R("#overlay").hidden=!0}function hn(){let e=R("#overlay");if(ie==="waiting"){e.hidden=!1,e.innerHTML=se?`<span class="who">Round done.</span> Waiting for ${J(se.label)} to load (${se.pct}%) before it edits the weights.`:'<span class="who">Round done.</span> Nobody is editing the weights. <button id="pick-now">choose an editor</button> <button id="fly-on">fly the same weights again</button>';let s=e.querySelector("#pick-now");s&&(s.onclick=st);let a=e.querySelector("#fly-on");a&&(a.onclick=()=>{U.waiting=null,At(),ke()});return}if(ie!=="thinking"||!D){e.hidden=!0;return}e.hidden=!1;let t=((performance.now()-D.t0)/1e3).toFixed(0),r=D.total?Math.round(D.read/D.total*100):0;if(D.state==="testing"||D.script){let s=D.state!=="testing";e.innerHTML=`<span class="who">${J(D.editor)}</span> ${s?"":`${D.script?"is trying":"will read a test of"} changes to the network\u2026 ${Math.round(D.pct*100)}%`}
      <div class="bar"><i style="width:${s?100:Math.round(D.pct*100)}%"></i></div>
      <pre>${J(D.text||"")}</pre>`;return}let n=D.state==="writing"?"is rewriting weights":`is reading the flight log${D.total?` (${D.read}/${D.total} tokens)`:""}`;e.innerHTML=`<span class="who">${J(D.editor)}</span> ${n} \xB7 ${t} s
    <div class="bar"><i style="width:${D.state==="writing"?100:r}%"></i></div>
    <pre>${J(D.text||"")}</pre>`,e.scrollTop=e.scrollHeight}function me(){let e=R("#log"),t=[...d.history].reverse().slice(0,40),r="";D&&(r+=`<div class="entry live"><div class="eh"><b>Round ${D.round}</b><small>${J(D.editor)} is ${D.script?"trying changes":"thinking"}\u2026</small></div></div>`),!t.length&&!D&&(r+=`<p class="hint">No edits yet. After each round of ${d.cfg.perRound} flights the editor rewrites a few weights; every edit shows up here with what happened next.</p>`);for(let s of t){if(s.reset||s.solved){r+=`<div class="entry${s.solved?" better":""}"><div class="eh"><b>Round ${s.round}</b><small>${J(s.note)}</small></div></div>`;continue}let a=s.after==null?"":s.after-s.before,o=s.after==null?"":a>1?"better":a<-1?"worse":"",i=s.edits.length?s.after==null?`<span class="delta">avg ${s.before.toFixed(0)} \u2192 flying\u2026</span>`:`<span class="delta ${a>1?"up":a<-1?"down":""}">avg ${s.before.toFixed(0)} \u2192 ${s.after.toFixed(0)} ${a>1?"\u25B2":a<-1?"\u25BC":"="}${s.reverted?" undone":""}</span>`:`<span class="delta">avg ${s.before.toFixed(0)} \xB7 ${s.held?"nothing flown":"no change"}</span>`;r+=`<div class="entry ${o}">
      <div class="eh"><b>Round ${s.round}</b>${i}</div>
      <small>${J(s.editor)}${s.ms?` \xB7 ${(s.ms/1e3).toFixed(1)} s`:""}${s.custom?" \xB7 your prompt":""}</small>
      ${s.error?`<p class="err">${J(s.error)}</p>`:""}
      ${s.beforeStats&&s.afterStats?wo(s.beforeStats,s.afterStats):""}
      ${s.note?`<p class="note">${J(s.note)}</p>`:""}
      ${s.edits.length?`<ul>${s.edits.map(c=>`<li${c.cut!=null?` title="asked for ${H(c.cut)}, cut to the step limit"`:""}>${c.pick?`<b title="move M${c.pick} from the reward test">M${c.pick}</b> `:""}${J(c.name)} <s>${H(c.from)}</s> \u2192 ${H(c.to)}${c.cut!=null?"*":""}${c.credit!=null?` <small title="this line's own share of the reward: the answer with it minus without it">${c.credit>=0?"+":""}${c.credit.toFixed(1)}</small>`:""}</li>`).join("")}</ul>${s.edits.some(c=>c.cut!=null)?`<small>* asked for a bigger move, cut to the \xB1${d.cfg.maxStep} step limit</small>`:""}`:`<small>${s.refused?"no weights changed":s.asked?`no weights changed: all ${s.asked} values it wrote were already the current ones`:"no weights changed"}</small>`}${s.refused?`<small class="refused">${s.asks>1?`asked ${s.asks} times; `:""}refused: ${s.refused.map(c=>`${J(c.name)} = ${H(c.to)} (${J(c.why)})`).join("; ")}</small>`:""}
      ${s.held&&s.tried&&s.tried.length?`<small class="refused">not flown, each would lower the reward: ${s.tried.map(c=>`${c.edits.map(l=>`${l.pick?`M${l.pick} `:""}${J(l.name)} = ${H(l.to)}`).join(", ")} \u2192 ${c.avg.toFixed(0)}`).join("; ")}. Asked again.</small>`:""}
      ${s.tries?`<small>tested before flying: ${s.tries>1?`${s.tries} answers, kept the best, `:""}predicted avg ${s.predicted.toFixed(0)}${s.explore?" (no better than now, flown anyway as an experiment)":""}</small>`:""}
      ${s.prompt?`<details><summary>what it read</summary><pre>${J(s.prompt)}</pre></details>`:""}
      ${s.raw?`<details><summary>what it wrote</summary><pre>${J(s.raw)}</pre></details>`:""}
    </div>`}e.innerHTML=r;let n=d.history.filter(s=>s.edits&&s.edits.length).length;R("#net-info").textContent=`${Q.sizes.join("-")} \xB7 ${Q.all().length} weights \xB7 ${n} edit${n===1?"":"s"}`}function wo(e,t){let r=Fr(e,t);return r.length?`<p class="dims">${r.map(n=>`<span class="${n.w}">${n.w==="better"?"\u25B2":"\u25BC"} ${J(n.text)}</span>`).join(" ")}</p>`:'<p class="dims">every dimension about the same</p>'}var fn=null,_e=R("#tip");R("#netc").addEventListener("mousemove",e=>{if(!fn)return;let t=e.target.getBoundingClientRect(),r=Gr(fn,e.clientX-t.left,e.clientY-t.top);if(!r){_e.hidden=!0;return}let n;if(r.edge){let o=r.edge,i=[...d.history].reverse().find(l=>l.edits&&l.edits.some(u=>u.name===o.name)),c=i&&i.edits.find(l=>l.name===o.name);n=`${o.name} = ${H(o.w)}${c?` \xB7 round ${i.round}: ${H(c.from)} \u2192 ${H(c.to)}`:" \xB7 never edited"}`}else{let o=r.node,i=o.l===0&&de[o.k],c=o.l===Q.sizes.length-1&&pe[o.k],l=o.act,u=o.l>0?` \xB7 bias ${H(Q.get({l:o.l-1,o:o.k,i:-1}))}`:"";n=`${o.name} = ${l.toFixed(2)}${u}${i?` \xB7 ${i.desc}`:c?` \xB7 ${c.desc}`:""}`}_e.textContent=n,_e.hidden=!1;let s=e.clientX-t.left,a=e.clientY-t.top;_e.style.left=`${Math.min(s+10,t.width-_e.offsetWidth-2)}px`,_e.style.top=`${a-_e.offsetHeight-8}px`});R("#netc").addEventListener("mouseleave",()=>{_e.hidden=!0});function bn(e){Z=e,document.querySelectorAll("[data-speed]").forEach(t=>t.classList.toggle("on",Number(t.dataset.speed)===e))}document.querySelectorAll("[data-speed]").forEach(e=>{e.onclick=()=>{$t=!1,bn(Number(e.dataset.speed))}});function _n(e){Oe=e,R("#pause").textContent=e?"play":"pause",R("#pause").classList.toggle("on",e)}R("#pause").onclick=()=>_n(!Oe);addEventListener("keydown",e=>{e.code==="Space"&&!e.target.closest?.("input, textarea, dialog")&&(e.preventDefault(),_n(!Oe))});R("#editor-btn").onclick=st;var oe=R("#settings"),bs="net";function _s(e){bs=e;for(let t of oe.querySelectorAll("[data-tab]"))t.setAttribute("aria-selected",String(t.dataset.tab===e));for(let t of oe.querySelectorAll("[data-panel]"))t.hidden=t.dataset.panel!==e;oe.classList.toggle("wide",e==="prompts"),e==="prompts"&&Tt()}for(let e of oe.querySelectorAll("[data-tab]"))e.onclick=()=>_s(e.dataset.tab);function yo(e=bs){let t=oe.querySelector("form");t.hidden.value=d.cfg.hidden.join(","),t.perRound.value=d.cfg.perRound,t.maxEdits.value=d.cfg.maxEdits,t.maxStep.value=d.cfg.maxStep,t.revert.checked=d.cfg.revert,t.vary.checked=d.cfg.vary,t.seed.value=d.seed,et=null,t.system.value=ae.system,t.round.value=ae.round,Rt(),Ue(""),_s(e),oe.showModal()}R("#settings-btn").onclick=()=>yo();R("#seed-random").onclick=()=>{oe.querySelector("form").seed.value=Ae()};function bo(e){let t=e.seed.value.trim();return t?/^\d{1,10}$/.test(t)&&Number(t)<2**31?Number(t):NaN:null}oe.addEventListener("close",()=>{let e=oe.querySelector("form"),t=oe.returnValue;if(t!=="apply"&&t!=="wipe")return;(e.system.value!==ae.system||e.round.value!==ae.round)&&(ae={system:e.system.value,round:e.round.value},sn(ae),vn());let r=dn({hidden:e.hidden.value,perRound:e.perRound.value,maxEdits:e.maxEdits.value,maxStep:e.maxStep.value,revert:e.revert.checked,vary:e.vary.checked});if(!r){alert("Hidden layers: 1 to 3 numbers between 2 and 12, like 8 or 10,6.");return}let n=bo(e);if(Number.isNaN(n)){alert("Seed: a whole number from 0 to 2147483647, or empty for a random one.");return}if(t==="apply"){if(r.hidden.join()!==d.cfg.hidden.join()){if(!confirm("A new shape means a new network with random weights and an empty history. Go ahead?"))return;nt(Le(r,n??Ae()));return}if(n!=null&&n!==d.seed){if(!confirm(`Seed ${n} means new starting weights and courses: start over from round 1? Past models stay saved.`))return;nt(Le(r,n));return}(r.perRound!==d.cfg.perRound||r.vary!==d.cfg.vary)&&(d.best=null),d.cfg=r,ve(),me()}else{let s=n==null?"new random weights and courses":n===d.seed?`the same starting weights and courses as this run (seed ${n})`:`the weights and courses of seed ${n}`;if(!confirm(`Start over from round 1 with ${s}, forgetting every round and edit? Past models stay saved.`))return;nt(Le(r,n??Ae()))}});function vs(){let e=d.best?d.rounds.find(t=>t.round===d.best.round):null;return Vr({cfg:d.cfg,levels:d.levels,net:d.best?d.best.net:Q.toJSON(),avg:d.best?d.best.avg:null,landed:e?e.landed:0,n:e?e.n:d.cfg.perRound,round:d.best?d.best.round:null,editor:(d.history.findLast(t=>t.editor)||{}).editor,prompts:He(ae)?null:ae})}var Ue=e=>{R("#share-msg").textContent=e},is=()=>`neural-lander-${d.cfg.hidden.join("x")}${d.best?`-avg${Math.round(d.best.avg)}`:""}.json`;function ks(e,t){let r=vt(e),n=Le(r.cfg,r.levels??Ae());n.net=r.net,n.shared=!0;let s=r.score&&r.score.avg!=null?` (avg ${r.score.avg}, landed ${r.score.landed}/${r.score.n}${r.score.editor?`, by ${r.score.editor}`:""})`:"";n.history.push({round:1,reset:!0,edits:[],note:`loaded shared weights from ${t}${s}${r.prompts?", with their prompts":""}`}),r.prompts&&(ae=r.prompts,sn(ae),vn()),nt(n)}R("#share-file").onclick=()=>{let e=URL.createObjectURL(new Blob([JSON.stringify(vs(),null,1)],{type:"application/json"}));Object.assign(document.createElement("a"),{href:e,download:is()}).click(),setTimeout(()=>URL.revokeObjectURL(e),1e3),Ue(`Saved ${is()}${d.best?"":" (no best round yet, so the current weights)"}.`)};R("#share-link").onclick=async()=>{let e;try{e=await Xr(vs(),location.href.split("#")[0].split("?")[0]),await navigator.clipboard.writeText(e),Ue(`Link copied (${(e.length/1024).toFixed(1)} KB). Whoever opens it starts from these weights.`)}catch(t){if(!e){Ue(`Couldn't make the link: ${t.message||t}`);return}Ue("Copy this link:");let r=Object.assign(document.createElement("input"),{value:e,readOnly:!0});r.style.width="100%",R("#share-msg").append(r),r.focus(),r.select()}};R("#share-load").onclick=()=>R("#share-input").click();R("#share-input").onchange=async e=>{let t=e.target.files[0];if(e.target.value="",!!t)try{let r=JSON.parse(await t.text());if(vt(r),!confirm(`Start a new run from the weights in ${t.name}? This run's best is already kept in Play.`))return;ks(r,t.name),oe.close("cancel")}catch(r){Ue(`Couldn't load ${t.name}: ${r instanceof SyntaxError?"it isn't JSON.":r.message}`)}};async function xs(){if(!location.hash.startsWith("#share="))return;let e=location.hash;history.replaceState(null,"",location.href.split("#")[0]);try{let t=await Zr(e);if(vt(t),d.round>1&&!confirm("Start a new run from the shared weights in this link? Your current run's best is already kept in Play."))return;ks(t,"a link")}catch(t){alert(`Couldn't load the shared link: ${t.message||t}`)}}var Ss=oe,Te=oe.querySelector("form");function vn(){for(let e of[R("#settings-btn"),oe.querySelector("[data-tab=prompts]")])e.classList.toggle("custom",!He(ae))}function Rt(){for(let e of Ss.querySelectorAll(".ph")){let t=e.dataset.for,r=Te[t].value;e.innerHTML=Object.entries(Er[t]).map(([n,s])=>`<button type="button" data-k="${n}" title="${J(s)}" class="${r.includes(`{${n}}`)?"":"unused"}">{${n}}</button>`).join(""),e.querySelectorAll("button").forEach(n=>{n.onclick=()=>{let s=Te[t],a=s.selectionStart??s.value.length;s.setRangeText(`{${n.dataset.k}}`,a,s.selectionEnd??a,"end"),s.focus(),Rt(),Tt()}})}}var et=null;function Tt(){let e=Ss.querySelector(".preview pre");if(!Ne){e.textContent="Fly one round first; the preview fills the prompts in with its flights.";return}let t={system:Te.system.value,round:Te.round.value},r=gs(Ne,d.round-1,t);if(!et||et.flights!==Ne){let a=Ne.map(i=>i.sc),o=En(Q,a,d.cfg.maxStep>0?d.cfg.maxStep:.5);o.combos=Nn(Q,a,o),et={flights:Ne,t:o}}r.rewardTest=et.t;let{system:n,user:s}=on(r);e.textContent=`${n}

---

${s}`}for(let e of["system","round"])Te[e].addEventListener("input",()=>{Rt(),Tt()});R("#prompts-reset").onclick=()=>{Te.system.value=fe.system,Te.round.value=fe.round,Rt(),Tt()};function nt(e,t=!1){Ee++,d=e,Q=ue.fromJSON(d.net),Et=new Set,Re=null,D=null,Ie=null,Ne=null,kt="",xt=null,Ze=0,Nt.clear(),R("#offer").hidden=!0,N&&!t&&kn(),ve(),me(),At(),ke()}var N=null,he={thrust:!1,left:!1,right:!1},_o={ArrowUp:"thrust",KeyW:"thrust",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"},vo={forward:()=>[he.thrust?1:0,(he.right?1:0)-(he.left?1:0)]};for(let[e,t]of[["keydown",!0],["keyup",!1]])addEventListener(e,r=>{let n=_o[r.code];!n||!N?.manual||r.target.closest?.("input, textarea, dialog")||(r.preventDefault(),he[n]=t)});addEventListener("blur",()=>{he.thrust=he.left=he.right=!1});function $s(e){let t=!e;he.thrust=he.left=he.right=!1,N={model:e,manual:t,net:t?vo:ue.fromJSON(e.net),cur:new ge(it(Ae())),next:null,results:[]},ye=0,Re=null,document.body.classList.add("playing"),R("#manual-btn").classList.toggle("on",t),xn()}function kn(){N=null,Re=null,document.body.classList.remove("playing"),R("#manual-btn").classList.remove("on"),xn()}function un(){if(performance.now()<ye)return!1;if(N.cur.result){if(!N.next)return!1;N.cur=N.next,N.next=null}let e=N.cur;if(e.step(N.net),!e.result)return!0;N.results.push(e.result),Re=e.result;let t=N.manual||Z&&Z<=3;return St=performance.now()+(t?1800:900),ye=performance.now()+(N.manual?1500:Z&&Z<=10?Z<=3?700:250:0),N.next=new ge(it(Ae())),xn(),!1}var ko=e=>`best of a run: avg ${e.avg.toFixed(0)}, landed ${e.landed}/${e.n}`;function xn(){let e=R("#playbar");if(!N){e.hidden=!0;return}e.hidden=!1;let t=N.results,r=t.filter(s=>s.outcome==="landed").length,n=t.length?t.reduce((s,a)=>s+a.score,0)/t.length:0;e.innerHTML=N.manual?`<b>MANUAL</b> you are the pilot \xB7 a new level every flight<br>
    <kbd>\u2191</kbd>/<kbd>W</kbd> thrust \xB7 <kbd>\u2190</kbd><kbd>\u2192</kbd>/<kbd>A</kbd><kbd>D</kbd> turn
    <span class="sc">${t.length?`\xB7 flown ${t.length}, landed ${r}, avg ${n.toFixed(0)}`:""}</span>
    <button id="play-stop" class="primary">back to training</button>
    <div class="pad"><button data-key="left">\u25C0</button><button data-key="thrust">\u25B2</button><button data-key="right">\u25B6</button></div>`:`<b>PLAYING</b> ${J(ko(N.model))} \xB7 ${J(N.model.editor)}<br>
    a new level every flight, no editing
    <span class="sc">${t.length?`\xB7 flown ${t.length}, landed ${r}, avg ${n.toFixed(0)}`:""}</span>
    <button id="play-stop" class="primary">back to training</button>`,R("#play-stop").onclick=kn,e.querySelectorAll("[data-key]").forEach(s=>{let a=o=>i=>{i.preventDefault(),he[s.dataset.key]=o,s.classList.toggle("on",o)};s.onpointerdown=o=>{s.setPointerCapture(o.pointerId),a(!0)(o)},s.onpointerup=s.onpointercancel=a(!1)})}var mn=R("#models");function Ms(){let e=Qe().sort((r,n)=>n.saved-r.saved),t=mn.querySelector(".list");if(!e.length){t.innerHTML='<p class="hint">Nothing saved yet. The best network of every training run is saved here as soon as it sets a best round.</p>';return}t.innerHTML=e.map((r,n)=>`<div class="model">
      <span><b>avg ${r.avg.toFixed(0)}</b> \xB7 landed ${r.landed}/${r.n} \xB7 round ${r.round}<br>
      <small>${J(r.editor)} \xB7 ${r.hidden.join("-")} hidden \xB7 ${new Date(r.saved).toLocaleString()}</small></span>
      <button data-k="${n}" class="primary">play</button><button data-del="${n}" title="forget this model">\xD7</button></div>`).join(""),t.querySelectorAll("[data-k]").forEach(r=>{r.onclick=()=>{mn.close(),$s(e[Number(r.dataset.k)])}}),t.querySelectorAll("[data-del]").forEach(r=>{r.onclick=()=>{Yr(e[Number(r.dataset.del)].id),Ms()}})}R("#models-btn").onclick=()=>{Ms(),mn.showModal()};R("#manual-btn").onclick=()=>{N?.manual?kn():($s(null),_n(!1))};var xo=matchMedia("(prefers-reduced-motion: reduce)"),ls=0,cs=0,ds=-1e9,us=0,Es=0;function Ns(e){if(Es=performance.now(),N){let r=N.lastNow??e;if(N.lastNow=e,!Oe)if(N.next&&e>=ye&&(N.cur=N.next,N.next=null),N.manual){for(N.acc=Math.min(.25,(N.acc||0)+(e-r)/1e3);N.acc>=$.dt;N.acc-=$.dt)if(!un()){N.acc=0;break}}else if(Z>0)for(let n=0;n<Z&&un();n++);else{let n=performance.now();for(let s=0;s<2e4&&performance.now()-n<12;s++)un()}}else if(ie==="flying"&&!Oe)if(U.next&&e>=ye&&(U.cur=U.next,U.next=null),Z>0)for(let r=0;r<Z&&ie==="flying"&&rs();r++);else{let r=performance.now();for(let n=0;n<2e4&&ie==="flying"&&performance.now()-r<12;n++)rs()}let t=N?N.cur:U.cur;if(jr(R("#game"),N?{flight:t,past:[],banner:e<St?Re:null,title:`${N.manual?"MANUAL":"PLAYING"} \xB7 FLIGHT ${N.results.length+(t.result?0:1)}`}:{flight:t,past:[Nt.get(t.sc.seed)].filter(r=>r&&r!==t),banner:e<St?Re:null,round:ns(),index:Math.min(U.flights.length+(t.result?0:1),U.scenarios.length),perRound:U.scenarios.length}),!Oe&&!t.result&&!xo.matches&&(ls+=Math.min(.1,(e-cs)/1e3)),cs=e,fn=Br(R("#netc"),{net:N&&!N.manual?N.net:Q,flight:t,flow:ls,hot:N?new Set:Et,would:!!(N&&N.manual)}),e-ds>120){ds=e,qr(R("#chart"),d.scores.slice(-150),d.rounds,d.best);let r=d.best?` \xB7 best avg ${d.best.avg.toFixed(0)} (round ${d.best.round})`:"",n=d.rounds[d.rounds.length-1];R("#status").textContent=`round ${ns()} \xB7 ${d.flightNo} flights${n?` \xB7 last avg ${n.avg.toFixed(0)}, landed ${n.landed}/${n.n}`:""}${r}`,R("#chart-info").textContent=d.rounds.length?"line = round average, dashed = best":"",se&&rt()}e-us>150&&(us=e,(ie==="thinking"||ie==="waiting"&&se)&&hn())}function As(e){Ns(e),requestAnimationFrame(As)}bn(Z);rt();vn();me();ke();requestAnimationFrame(As);setInterval(()=>{performance.now()-Es>100&&Ns(performance.now())},50);xs();addEventListener("hashchange",xs);tt==="none"||(wn?yn(new Ve):gn(tt)?ws(tt).catch(e=>{console.error(e),st()}):st());
