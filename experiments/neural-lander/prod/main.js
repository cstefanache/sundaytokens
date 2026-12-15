var de=[{id:"dx",scale:350,was:200,desc:"(pad x - ship x) / 350 m, -1..1; + means the pad is to the right, 0 straight above it"},{id:"alt",scale:300,was:200,desc:"height above the ground / 300 m, 0..1; 0 on the ground"},{id:"vx",scale:30,was:20,desc:"sideways speed / 30 m/s, -1..1; + means moving right"},{id:"vy",scale:30,was:20,desc:"vertical speed / 30 m/s, -1..1; + means moving up, - falling (a safe touchdown is above -0.27)"},{id:"ang",scale:Math.PI,was:1,desc:"tilt / 180\xB0, -1..1; 0 upright, + nose tilted right (a safe touchdown is within \xB10.08)"},{id:"fuel",scale:1,was:1,desc:"fuel left, 0..1; 1 full, 0 empty"}],hs=2,pe=[{id:"thrust",act:"sigmoid",desc:"sigmoid -> main engine throttle 0..1 (0.5 just cancels gravity)"},{id:"turn",act:"tanh",desc:"tanh -> rotation, -1 turns left (counter-clockwise) .. +1 turns right"}],et=4,fs="abcdefgh",ms=e=>1/(1+Math.exp(-e)),ue=class e{constructor(t,n=Math.random){this.hidden=t.slice(),this.sizes=[de.length,...t,pe.length],this.layers=[];for(let r=1;r<this.sizes.length;r++){let s=this.sizes[r-1],a=this.sizes[r],o=Math.sqrt(1/s)*1.2,i=new Float64Array(a*s);for(let c=0;c<i.length;c++)i[c]=Nt((n()*2-1)*o);this.layers.push({nIn:s,nOut:a,w:i,b:new Float64Array(a)})}this.acts=this.sizes.map(r=>new Float64Array(r))}forward(t){let n=this.acts[0];for(let s=0;s<n.length;s++)n[s]=t[s];let r=this.layers.length;for(let s=0;s<r;s++){let{nIn:a,nOut:o,w:i,b:c}=this.layers[s],l=this.acts[s+1];for(let d=0;d<o;d++){let f=c[d];for(let p=0;p<a;p++)f+=i[d*a+p]*n[p];l[d]=s<r-1?Math.tanh(f):pe[d].act==="sigmoid"?ms(f):Math.tanh(f)}n=l}return n}names(t){return t===0?de.map(n=>n.id):t===this.sizes.length-1?pe.map(n=>n.id):Array.from({length:this.sizes[t]},(n,r)=>`${fs[t-1]}${r+1}`)}all(){let t=[];return this.layers.forEach((n,r)=>{let s=this.names(r+1),a=this.names(r);for(let o=0;o<n.nOut;o++){for(let i=0;i<n.nIn;i++)t.push({name:`${s[o]}.${a[i]}`,l:r,o,i});t.push({name:`${s[o]}.bias`,l:r,o,i:-1})}}),t}find(t){let[n,r]=t.split(".");for(let s=0;s<this.layers.length;s++){let a=this.names(s+1).indexOf(n);if(a<0)continue;let o=r==="bias"?-1:this.names(s).indexOf(r);return r!=="bias"&&o<0?null:{name:t,l:s,o:a,i:o}}return null}get(t){let n=this.layers[t.l];return t.i<0?n.b[t.o]:n.w[t.o*n.nIn+t.i]}set(t,n){n=Nt(Math.max(-et,Math.min(et,n)));let r=this.layers[t.l];return t.i<0?r.b[t.o]=n:r.w[t.o*r.nIn+t.i]=n,n}table(){let t=[];return this.layers.forEach((n,r)=>{let s=this.names(r+1),a=this.names(r);for(let o=0;o<n.nOut;o++){let i=a.map((c,l)=>`${c}=${D(n.w[o*n.nIn+l])}`);i.push(`bias=${D(n.b[o])}`),t.push(`${s[o]}: ${i.join(" ")}`)}}),t.join(`
`)}toJSON(){return{hidden:this.hidden,inputs:hs,layers:this.layers.map(t=>({w:[...t.w],b:[...t.b]}))}}static fromJSON(t){let n=new e(t.hidden,()=>.5);if(t.layers.forEach((r,s)=>{if(!n.layers[s]||r.w.length!==n.layers[s].w.length)throw new Error("shape mismatch");n.layers[s].w.set(r.w),n.layers[s].b.set(r.b)}),!t.inputs){let r=n.layers[0];for(let s=0;s<r.nOut;s++)de.forEach((a,o)=>{r.w[s*r.nIn+o]=Nt(r.w[s*r.nIn+o]*a.scale/a.was)})}return n}clone(){return e.fromJSON(this.toJSON())}},Nt=e=>Math.round(e*100)/100,D=e=>(e>=0?"+":"")+e.toFixed(2);function fn(e){let t=String(e).split(/[\s,x×]+/).filter(Boolean).map(Number);return!t.length||t.length>3||t.some(n=>!Number.isInteger(n)||n<2||n>12)?null:t}var M={W:400,H:260,g:10,thrust:20,turnRate:2,burn:.06,maxT:40,legH:6,padW:50,safe:{vy:8,vx:5,ang:.26},dt:1/60},ce={air:30,near:40,nearRange:200,speed:40,tilt:20,landed:50,fuel:20},ke=Object.entries(ce).reduce((e,[t,n])=>e+(t==="nearRange"?0:n),0);function Le(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}function tt(e){let t=Le(e*7919+13),{W:n,padW:r}=M,s=50+t()*(n-100),a=25+t()*55,o=[],i=30+t()*60;for(let d=0;d<=n;d+=20)i=Math.max(12,Math.min(120,i+(t()-.5)*40)),Math.abs(d-s)>r/2+4&&o.push([d,i]);o.push([s-r/2,a],[s+r/2,a]),o.sort((d,f)=>d[0]-f[0]);let c;do c=30+t()*(n-60);while(Math.abs(c-s)<60);let l={x:c,y:215+t()*20,vx:(t()-.5)*16,vy:-t()*4,ang:(t()-.5)*.6};return{seed:e,padX:s,padY:a,pts:o,start:l}}function mn(e,t){let n=e.pts;if(t<=n[0][0])return n[0][1];for(let r=1;r<n.length;r++)if(t<=n[r][0]){let[s,a]=n[r-1],[o,i]=n[r];return a+(t-s)/(o-s)*(i-a)}return n[n.length-1][1]}var ps=e=>Math.atan2(Math.sin(e),Math.cos(e)),ge=class{constructor(t){this.sc=t,Object.assign(this,t.start),this.fuel=1,this.t=0,this.steps=0,this.thrust=0,this.turn=0,this.result=null,this.path=[[this.x,this.y]],this.minD=this.padDist(),this.trace=[]}padDist(){return Math.hypot(this.x-this.sc.padX,Math.max(0,this.y-M.legH-this.sc.padY))}alt(){return this.y-M.legH-mn(this.sc,this.x)}inputs(){return[this.sc.padX-this.x,this.alt(),this.vx,this.vy,this.ang,this.fuel].map((n,r)=>Math.max(-1,Math.min(1,n/de[r].scale)))}step(t){if(this.result)return;let n=M,r=n.dt,s=this.inputs(),a=t.forward(s);this.thrust=this.fuel>0?a[0]:0,this.turn=a[1],this.steps%60===0&&this.trace.push({t:this.t,inp:s,thrust:a[0],turn:a[1]}),this.ang=ps(this.ang+this.turn*n.turnRate*r);let o=this.thrust*n.thrust;this.vx+=Math.sin(this.ang)*o*r,this.vy+=(Math.cos(this.ang)*o-n.g)*r,this.x+=this.vx*r,this.y+=this.vy*r,this.fuel=Math.max(0,this.fuel-n.burn*this.thrust*r),this.t+=r,this.steps++,this.steps%3===0&&this.path.push([this.x,this.y]),this.minD=Math.min(this.minD,this.padDist()),this.alt()<=0?this.touchdown():this.x<0||this.x>n.W?this.end("lost",`flew off the ${this.x<0?"left":"right"} edge`):this.y>n.H+120?this.end("lost","flew off into space"):this.t>=n.maxT&&this.end("timeout",`still hovering after ${n.maxT} s`)}touchdown(){let{safe:t,padW:n}=M;this.y=mn(this.sc,this.x)+M.legH,this.path.push([this.x,this.y]);let r=this.x-this.sc.padX,s=Math.abs(r)<=n/2,a=[];if(this.vy<-t.vy&&a.push(`fell too fast (vy ${this.vy.toFixed(1)} m/s, limit ${t.vy})`),Math.abs(this.vx)>t.vx&&a.push(`sliding sideways (vx ${this.vx.toFixed(1)} m/s, limit ${t.vx})`),Math.abs(this.ang)>t.ang&&a.push(`tilted ${te(this.ang)}\xB0 (limit ${te(t.ang)}\xB0)`),!a.length&&s)return this.end("landed","landed on the pad");if(s||a.push(`${Math.abs(r).toFixed(0)} m ${r<0?"left":"right"} of the pad`),a.length===1&&!s)return this.end("off-pad",`landed softly but ${a[0]}`);this.end("crashed",a.join(", "))}end(t,n){this.minD=Math.min(this.minD,this.padDist());let r=ce,s=t!=="lost"&&t!=="timeout",a=Math.hypot(this.vx,this.vy),o={air:r.air*Math.min(1,this.t/M.maxT),near:r.near*Math.max(0,1-this.minD/r.nearRange),speed:s?r.speed*Math.max(0,1-a/40):0,tilt:s?r.tilt*Math.max(0,1-Math.abs(this.ang)/1.2):0,landed:t==="landed"?r.landed:0,fuel:t==="landed"?r.fuel*this.fuel:0};for(let c in o)o[c]=Math.round(o[c]*10)/10;let i=Object.values(o).reduce((c,l)=>c+l,0);this.result={outcome:t,why:n,score:Math.round(i),parts:o,closest:Math.round(this.minD),endDist:Math.round(this.padDist()),off:Math.round(this.x-this.sc.padX),vx:this.vx,vy:this.vy,speed:a,ang:this.ang,fuel:this.fuel,t:this.t}}},te=e=>Math.round(e*180/Math.PI);var gs=Math.ceil(M.maxT/M.dt)+2;function Ue(e,t){let n=0,r=0,s=[];for(let a of t){let o=new ge(a);for(let i=0;i<gs&&!o.result;i++)o.step(e);n+=o.result.score,s.push(o.result.score),o.result.outcome==="landed"&&r++}return{avg:n/t.length,landed:r,scores:s}}var ws=e=>[e*3,e*2,e,e*.4,e*.1].map(t=>Math.round(t*100)/100).filter(t=>t>0);function Et(e,t,n){let r=ws(n),s=e.clone(),a=Ue(s,t),o=[];for(let i of s.all()){let c=s.get(i);for(let l of[1,-1])for(let d of r){let f=s.set(i,c+l*d);if(f!==c){let p=Ue(s,t);o.push({name:i.name,ref:i,from:c,to:f,avg:p.avg,gain:p.avg-a.avg,landed:p.landed,scores:p.scores})}s.set(i,c)}}return o.sort((i,c)=>c.gain-i.gain),{step:n,sizes:r,base:a.avg,landed:a.landed,scores:a.scores,n:t.length,moves:o}}function ys(e,t,n,r,s){let a=e.clone(),o=[];for(let i=0;i<n.length;i++)for(let c=i+1;c<n.length;c++){let l=n[i],d=n[c];if(l.name===d.name)continue;a.set(l.ref,l.to),a.set(d.ref,d.to);let f=Ue(a,t);a.set(l.ref,l.from),a.set(d.ref,d.from),f.avg>(s??Math.max(l.avg,d.avg))+.05&&o.push({a:i,b:c,avg:f.avg,gain:f.avg-r,landed:f.landed,scores:f.scores})}return o.sort((i,c)=>c.avg-i.avg)}function At(e,t,n,r=40,s=5){let a=n.moves.slice(0,r);return ys(e,t,a,n.base,-1/0).filter(o=>o.gain>.05).slice(0,s).map(o=>{let i=a[o.a],c=a[o.b];return{name:`${i.name} + ${c.name}`,avg:o.avg,gain:o.gain,landed:o.landed,scores:o.scores,edits:[i,c].map(l=>({name:l.name,ref:l.ref,from:l.from,to:l.to}))}})}function pn(e,t,n){let r=e.clone();for(let o of n)r.set(o.ref,o.to);let s=Ue(r,t),a=n.map(o=>{if(n.length===1)return null;r.set(o.ref,o.from);let i=Ue(r,t);return r.set(o.ref,o.to),s.avg-i.avg});return{...s,credit:a}}var bs=Object.defineProperty,_s=Object.defineProperties,vs=Object.getOwnPropertyDescriptors,at=Object.getOwnPropertySymbols,Ln=Object.prototype.hasOwnProperty,Un=Object.prototype.propertyIsEnumerable,Wt=(e,t)=>(t=Symbol[e])?t:Symbol.for("Symbol."+e),ks=Math.pow,jt=(e,t,n)=>t in e?bs(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,F=(e,t)=>{for(var n in t||(t={}))Ln.call(t,n)&&jt(e,n,t[n]);if(at)for(var n of at(t))Un.call(t,n)&&jt(e,n,t[n]);return e},Z=(e,t)=>_s(e,vs(t)),gn=(e,t)=>{var n={};for(var r in e)Ln.call(e,r)&&t.indexOf(r)<0&&(n[r]=e[r]);if(e!=null&&at)for(var r of at(e))t.indexOf(r)<0&&Un.call(e,r)&&(n[r]=e[r]);return n},v=(e,t,n)=>jt(e,typeof t!="symbol"?t+"":t,n),w=(e,t,n)=>new Promise((r,s)=>{var a=c=>{try{i(n.next(c))}catch(l){s(l)}},o=c=>{try{i(n.throw(c))}catch(l){s(l)}},i=c=>c.done?r(c.value):Promise.resolve(c.value).then(a,o);i((n=n.apply(e,t)).next())}),xe=function(e,t){this[0]=e,this[1]=t},Gt=(e,t,n)=>{var r=(o,i,c,l)=>{try{var d=n[o](i),f=(i=d.value)instanceof xe,p=d.done;Promise.resolve(f?i[0]:i).then(g=>f?r(o==="return"?o:"next",i[1]?{done:g.done,value:g.value}:g,c,l):c({value:g,done:p})).catch(g=>r("throw",g,c,l))}catch(g){l(g)}},s=o=>a[o]=i=>new Promise((c,l)=>r(o,i,c,l)),a={};return n=n.apply(e,t),a[Wt("asyncIterator")]=()=>a,s("next"),s("throw"),s("return"),a},On=(e,t,n)=>(t=e[Wt("asyncIterator")])?t.call(e):(e=e[Wt("iterator")](),t={},n=(r,s)=>(s=e[r])&&(t[r]=a=>new Promise((o,i,c)=>(a=s.call(e,a),c=a.done,Promise.resolve(a.value).then(l=>o({value:l,done:c}),i)))),n("next"),n("return"),t),Dn={maxFileSize:4*1024*1024*1024-1,shardSize:2*1024*1024*1024},Wn=1179993927,jn="general.alignment",xs="split.no",qn="split.count",Ss="split.tensors.count",$s={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},zn=class extends Error{},Ms=class{constructor(e){this.bytes=e,v(this,"pos",0),v(this,"view"),this.view=new DataView(e.buffer,e.byteOffset,e.byteLength)}need(e){if(this.pos+e>this.bytes.byteLength)throw new zn}u32(){this.need(4);let e=this.view.getUint32(this.pos,!0);return this.pos+=4,e}u16(){this.need(2);let e=this.view.getUint16(this.pos,!0);return this.pos+=2,e}u64(){this.need(8);let e=Number(this.view.getBigUint64(this.pos,!0));return this.pos+=8,e}skip(e){this.need(e),this.pos+=e}str(){let e=this.u64();this.need(e);let t=new TextDecoder().decode(this.bytes.subarray(this.pos,this.pos+e));return this.pos+=e,t}skipValue(e){if(e===8)this.skip(this.u64());else if(e===9){let t=this.u32(),n=this.u64();if(t===8||t===9)for(let r=0;r<n;r++)this.skipValue(t);else this.skip(n*this.typeSize(t))}else this.skip(this.typeSize(e))}slice(e){return this.bytes.slice(e,this.pos)}typeSize(e){let t=$s[e];if(t===void 0)throw new Error(`Unknown GGUF type ${e}`);return t}},Ns=e=>{let t=new Ms(e);if(t.u32()!==Wn)throw new Error("Not a GGUF file");let n=t.u32();if(n<2)throw new Error(`Unsupported GGUF version ${n}`);let r=t.u64(),s=t.u64(),a=[],o=32,i=0,c="",l="";for(let p=0;p<s;p++){let g=t.pos,m=t.str(),y=t.u32();m===jn&&y===4?o=t.u32():m===qn&&y===2?i=t.u16():m==="general.architecture"&&y===8?c=t.str():m==="general.type"&&y===8?l=t.str():t.skipValue(y),a.push({key:m,raw:t.slice(g)})}let d=[];for(let p=0;p<r;p++){let g=t.pos,m=t.str(),y=t.u32();t.skip(y*8+4);let _=t.slice(g);d.push({name:m,raw:_,offset:t.u64()})}let f=Math.ceil(t.pos/o)*o;return{version:n,splitCount:i,arch:c,type:l,kvs:a,tensors:d,alignment:o,dataStart:f}},Bn=e=>w(void 0,null,function*(){let t=8388608;for(;;){t=Math.min(t,e.size);let n=new Uint8Array(yield e.slice(0,t).arrayBuffer());try{return Ns(n)}catch(r){if(!(r instanceof zn)||t===e.size)throw r;t*=4}}}),Es=e=>w(void 0,null,function*(){let t=yield Bn(e);return{arch:t.arch,type:t.type,splitCount:t.splitCount,tensorNames:t.tensors.map(n=>n.name)}}),As=class{constructor(){v(this,"parts",[]),v(this,"length",0)}bytes(e){this.parts.push(e),this.length+=e.byteLength}num(e,t,n){let r=new Uint8Array(t);n(new DataView(r.buffer)),this.bytes(r)}u16(e){this.num(e,2,t=>t.setUint16(0,e,!0))}u32(e){this.num(e,4,t=>t.setUint32(0,e,!0))}i32(e){this.num(e,4,t=>t.setInt32(0,e,!0))}u64(e){this.num(e,8,t=>t.setBigUint64(0,BigInt(e),!0))}str(e){let t=new TextEncoder().encode(e);this.u64(t.byteLength),this.bytes(t)}finish(e){let t=Math.ceil(this.length/e)*e,n=new Uint8Array(t),r=0;for(let s of this.parts)n.set(s,r),r+=s.byteLength;return n}},Rs=e=>w(void 0,null,function*(){let{maxFileSize:t,shardSize:n}=Dn;if(e.size<t)return[e];let r=yield Bn(e);if(r.splitCount>1)throw new Error("A shard of a split GGUF is bigger than 4GB, please split the model into smaller shards");let{tensors:s,alignment:a,dataStart:o}=r,i=e.size-o,c=[],l=0;s.forEach((g,m)=>{let y=m+1<s.length?s[m+1].offset:i;if(y<g.offset||m===0&&g.offset!==0)throw new Error("GGUF tensors are not stored in order");(c.length===0||y-l>n)&&(c.push([]),l=g.offset),c[c.length-1].push(g)});let d=r.kvs.find(g=>g.key===jn),f=(e.name||"model").replace(/\.gguf$/i,""),p=g=>String(g).padStart(5,"0");return c.map((g,m)=>{let y=g[0].offset,_=m+1<c.length?c[m+1][0].offset:i,h=m===0?r.kvs.filter(C=>!C.key.startsWith("split.")):d?[d]:[],b=new As;b.u32(Wn),b.u32(r.version),b.u64(g.length),b.u64(h.length+3);for(let C of h)b.bytes(C.raw);b.str(xs),b.u32(2),b.u16(m),b.str(qn),b.u32(2),b.u16(c.length),b.str(Ss),b.u32(5),b.i32(s.length);for(let C of g)b.bytes(C.raw),b.u64(C.offset-y);let k=b.finish(a),S=e.slice(o+y,o+_);return new File([k,S],`${f}-${p(m+1)}-of-${p(c.length)}.gguf`)})}),Gn=1,Hn={erro_evt:{name:"erro_evt",structName:"glue_msg_error",className:"GlueMsgError",fields:[{type:"str",name:"message",isNullable:!1}]},load_req:{name:"load_req",structName:"glue_msg_load_req",className:"GlueMsgLoadReq",fields:[{type:"arr_str",name:"model_paths",isNullable:!1},{type:"str",name:"mmproj_path",isNullable:!0},{type:"bool",name:"n_ctx_auto",isNullable:!1},{type:"bool",name:"use_mmap",isNullable:!1},{type:"bool",name:"use_mlock",isNullable:!1},{type:"int",name:"n_gpu_layers",isNullable:!1},{type:"bool",name:"token_embd_on_gpu",isNullable:!0},{type:"int",name:"rpc_mem_max",isNullable:!0},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_threads",isNullable:!1},{type:"str",name:"model_alias",isNullable:!0},{type:"int",name:"log_level",isNullable:!0},{type:"bool",name:"embeddings",isNullable:!0},{type:"bool",name:"offload_kqv",isNullable:!0},{type:"int",name:"n_batch",isNullable:!0},{type:"int",name:"n_ubatch",isNullable:!0},{type:"int",name:"n_parallel",isNullable:!0},{type:"str",name:"pooling_type",isNullable:!0},{type:"str",name:"rope_scaling_type",isNullable:!0},{type:"float",name:"rope_freq_base",isNullable:!0},{type:"float",name:"rope_freq_scale",isNullable:!0},{type:"float",name:"yarn_ext_factor",isNullable:!0},{type:"float",name:"yarn_attn_factor",isNullable:!0},{type:"float",name:"yarn_beta_fast",isNullable:!0},{type:"float",name:"yarn_beta_slow",isNullable:!0},{type:"int",name:"yarn_orig_ctx",isNullable:!0},{type:"str",name:"cache_type_k",isNullable:!0},{type:"str",name:"cache_type_v",isNullable:!0},{type:"bool",name:"kv_unified",isNullable:!0},{type:"bool",name:"flash_attn",isNullable:!0},{type:"bool",name:"swa_full",isNullable:!0},{type:"int",name:"n_ctx_checkpoints",isNullable:!0},{type:"int",name:"checkpoint_min_step",isNullable:!0},{type:"str",name:"chat_template",isNullable:!0},{type:"bool",name:"jinja",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_keys",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_vals",isNullable:!0},{type:"bool",name:"reasoning",isNullable:!0},{type:"int",name:"image_min_tokens",isNullable:!0},{type:"int",name:"image_max_tokens",isNullable:!0},{type:"bool",name:"warmup",isNullable:!0},{type:"bool",name:"no_kv_offload",isNullable:!0},{type:"bool",name:"mmproj_offload",isNullable:!0},{type:"bool",name:"cont_batching",isNullable:!0},{type:"int",name:"n_keep",isNullable:!0},{type:"bool",name:"ctx_shift",isNullable:!0},{type:"bool",name:"cache_idle_slots",isNullable:!0},{type:"int",name:"n_cache_reuse",isNullable:!0},{type:"arr_str",name:"lora_paths",isNullable:!0},{type:"arr_float",name:"lora_scales",isNullable:!0},{type:"bool",name:"lora_init_without_apply",isNullable:!0},{type:"str",name:"spec_draft_model",isNullable:!0},{type:"int",name:"spec_draft_ngl",isNullable:!0},{type:"int",name:"spec_draft_n_max",isNullable:!0},{type:"int",name:"spec_draft_n_min",isNullable:!0},{type:"float",name:"spec_draft_p_min",isNullable:!0},{type:"int",name:"spec_draft_threads",isNullable:!0},{type:"int",name:"spec_draft_threads_batch",isNullable:!0},{type:"str",name:"spec_type",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_n",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_m",isNullable:!0},{type:"int",name:"spec_ngram_simple_min_hits",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_min",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_max",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_match",isNullable:!0},{type:"arr_str",name:"kv_overrides_keys",isNullable:!0},{type:"arr_str",name:"kv_overrides_vals",isNullable:!0},{type:"int",name:"reasoning_budget_tokens",isNullable:!0},{type:"str",name:"reasoning_budget_message",isNullable:!0},{type:"str",name:"reasoning_format",isNullable:!0},{type:"bool",name:"skip_chat_parsing",isNullable:!0},{type:"bool",name:"prefill_assistant",isNullable:!0}]},load_res:{name:"load_res",structName:"glue_msg_load_res",className:"GlueMsgLoadRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"n_rpc_workers",isNullable:!1},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_batch",isNullable:!1},{type:"int",name:"n_ubatch",isNullable:!1},{type:"int",name:"n_vocab",isNullable:!1},{type:"int",name:"n_ctx_train",isNullable:!1},{type:"int",name:"n_embd",isNullable:!1},{type:"int",name:"n_layer",isNullable:!1},{type:"arr_str",name:"metadata_key",isNullable:!1},{type:"arr_str",name:"metadata_val",isNullable:!1},{type:"int",name:"token_bos",isNullable:!1},{type:"int",name:"token_eos",isNullable:!1},{type:"int",name:"token_eot",isNullable:!1},{type:"arr_int",name:"list_tokens_eog",isNullable:!1},{type:"bool",name:"add_bos_token",isNullable:!1},{type:"bool",name:"add_eos_token",isNullable:!1},{type:"bool",name:"has_encoder",isNullable:!1},{type:"int",name:"token_decoder_start",isNullable:!1},{type:"str",name:"media_marker",isNullable:!1},{type:"bool",name:"has_image_input",isNullable:!1},{type:"bool",name:"has_audio_input",isNullable:!1},{type:"bool",name:"has_video_input",isNullable:!1},{type:"bool",name:"has_audio_output",isNullable:!1},{type:"bool",name:"has_chat",isNullable:!1},{type:"bool",name:"has_audio_stream",isNullable:!1},{type:"bool",name:"has_live_asr",isNullable:!1},{type:"bool",name:"has_audio_duplex",isNullable:!1},{type:"int",name:"audio_input_rate",isNullable:!1},{type:"int",name:"audio_output_rate",isNullable:!1},{type:"int",name:"audio_output_channels",isNullable:!1},{type:"arr_str",name:"audio_voices",isNullable:!1}]},cmpl_req:{name:"cmpl_req",structName:"glue_msg_completion_req",className:"GlueMsgCompletionReq",fields:[{type:"bool",name:"is_chat",isNullable:!1},{type:"bool",name:"is_asr",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},cmpl_res:{name:"cmpl_res",structName:"glue_msg_completion_res",className:"GlueMsgCompletionRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},embd_req:{name:"embd_req",structName:"glue_msg_embedding_req",className:"GlueMsgEmbeddingReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},embd_res:{name:"embd_res",structName:"glue_msg_embedding_res",className:"GlueMsgEmbeddingRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rrnk_req:{name:"rrnk_req",structName:"glue_msg_rerank_req",className:"GlueMsgRerankReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rrnk_res:{name:"rrnk_res",structName:"glue_msg_rerank_res",className:"GlueMsgRerankRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},sys1_req:{name:"sys1_req",structName:"glue_msg_systemone_req",className:"GlueMsgSystemoneReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},sys1_res:{name:"sys1_res",structName:"glue_msg_systemone_res",className:"GlueMsgSystemoneRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},tts__req:{name:"tts__req",structName:"glue_msg_tts_req",className:"GlueMsgTtsReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},tts__res:{name:"tts__res",structName:"glue_msg_tts_res",className:"GlueMsgTtsRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtst_req:{name:"rtst_req",structName:"glue_msg_realtime_start_req",className:"GlueMsgRealtimeStartReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rtst_res:{name:"rtst_res",structName:"glue_msg_realtime_start_res",className:"GlueMsgRealtimeStartRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtsd_req:{name:"rtsd_req",structName:"glue_msg_realtime_send_req",className:"GlueMsgRealtimeSendReq",fields:[{type:"int",name:"req_id",isNullable:!1},{type:"str",name:"data_json",isNullable:!1}]},rtsd_res:{name:"rtsd_res",structName:"glue_msg_realtime_send_res",className:"GlueMsgRealtimeSendRes",fields:[{type:"bool",name:"success",isNullable:!1}]},gres_req:{name:"gres_req",structName:"glue_msg_get_result_req",className:"GlueMsgGetResultReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},gres_res:{name:"gres_res",structName:"glue_msg_get_result_res",className:"GlueMsgGetResultRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"bool",name:"has_more",isNullable:!1},{type:"bool",name:"is_error",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"raw",name:"data_raw",isNullable:!1}]},cncl_req:{name:"cncl_req",structName:"glue_msg_cancel_req",className:"GlueMsgCancelReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},cncl_res:{name:"cncl_res",structName:"glue_msg_cancel_res",className:"GlueMsgCancelRes",fields:[{type:"bool",name:"success",isNullable:!1}]},slsv_req:{name:"slsv_req",structName:"glue_msg_slot_save_req",className:"GlueMsgSlotSaveReq",fields:[{type:"int",name:"id_slot",isNullable:!1}]},slsv_res:{name:"slsv_res",structName:"glue_msg_slot_save_res",className:"GlueMsgSlotSaveRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_req:{name:"slrs_req",structName:"glue_msg_slot_restore_req",className:"GlueMsgSlotRestoreReq",fields:[{type:"int",name:"id_slot",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_res:{name:"slrs_res",structName:"glue_msg_slot_restore_res",className:"GlueMsgSlotRestoreRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1}]},tokn_req:{name:"tokn_req",structName:"glue_msg_tokenize_req",className:"GlueMsgTokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},tokn_res:{name:"tokn_res",structName:"glue_msg_tokenize_res",className:"GlueMsgTokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_req:{name:"dtkn_req",structName:"glue_msg_detokenize_req",className:"GlueMsgDetokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_res:{name:"dtkn_res",structName:"glue_msg_detokenize_res",className:"GlueMsgDetokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},tbop_req:{name:"tbop_req",structName:"glue_msg_test_backend_ops_req",className:"GlueMsgTestBackendOpsReq",fields:[{type:"arr_str",name:"args",isNullable:!1}]},tbop_res:{name:"tbop_res",structName:"glue_msg_test_backend_ops_res",className:"GlueMsgTestBackendOpsRes",fields:[{type:"int",name:"retcode",isNullable:!1},{type:"bool",name:"success",isNullable:!1}]}},De=new Uint8Array([71,76,85,69]),Ht=0,Ts=1,Fs=2,Cs=3,Ps=4,Is=5,Ls=6,Us=7,Os=8,Ds=9,Ws=10,Jn={str:Ps,int:Fs,float:Cs,bool:Ts,raw:Is,arr_str:Ds,arr_int:Us,arr_float:Os,arr_bool:Ls,arr_raw:Ws,null:Ht};function js(e){let t=0,n=new DataView(e.buffer),r=()=>{let h=n.getUint32(t,!0);return t+=4,h},s=()=>{let h=n.getInt32(t,!0);return t+=4,h},a=()=>{let h=n.getFloat32(t,!0);return t+=4,h},o=()=>r()!==0,i=h=>{let b=h??r(),k=new TextDecoder().decode(e.slice(t,t+b));return t+=b,k},c=()=>{let h=r(),b=e.slice(t,t+h);return t+=h,b},l=h=>{let b=r(),k=new Array(b);for(let S=0;S<b;S++)k[S]=h();return k},d=()=>null,f=h=>{switch(h.type){case"str":return i();case"int":return s();case"float":return a();case"bool":return o();case"raw":return c();case"arr_str":return l(i);case"arr_int":return l(s);case"arr_float":return l(a);case"arr_bool":return l(o);case"arr_raw":return l(c);case"null":return d()}},p=e[0]===De[0]&&e[1]===De[1]&&e[2]===De[2]&&e[3]===De[3];if(t+=4,!p)throw new Error("Invalid magic number");if(r()!==Gn)throw new Error("Invalid version number");let m=i(8),y=Hn[m];if(!y)throw new Error(`Unknown message name: ${m}`);let _={_name:m};for(let h of y.fields){let b=r();if(b===Ht){if(!h.isNullable)throw new Error(`${m}: Expect field ${h.name} to be non-nullable`);_[h.name]=null;continue}if(b!==Jn[h.type])throw new Error(`${m}: Expect field ${h.name} to have type ${h.type}`);_[h.name]=f(h)}return _}function qs(e){let t=Hn[e._name];if(!t)throw new Error(`Unknown message name: ${e._name}`);let n=[],r=m=>{let y=new ArrayBuffer(4);new DataView(y).setUint32(0,m,!0),n.push(new Uint8Array(y))},s=m=>{let y=new ArrayBuffer(4);new DataView(y).setInt32(0,m,!0),n.push(new Uint8Array(y))},a=m=>{let y=new ArrayBuffer(4);new DataView(y).setFloat32(0,m,!0),n.push(new Uint8Array(y))},o=m=>{r(m?1:0)},i=m=>{let y=new TextEncoder().encode(m);r(y.byteLength),n.push(y)},c=m=>{r(m.byteLength),n.push(m)},l=(m,y)=>{r(m.length);for(let _ of m)y(_)},d=()=>{};n.push(De),r(Gn);{let m=new TextEncoder().encode(e._name);n.push(m)}for(let m of t.fields){let y=e[m.name];if(!m.isNullable&&y==null)throw new Error(`${e._name}: Expect field ${m.name} to be non-nullable`);if(y==null){r(Ht);continue}switch(r(Jn[m.type]),m.type){case"str":i(y);break;case"int":s(y);break;case"float":a(y);break;case"bool":o(y);break;case"raw":c(y);break;case"arr_str":l(y,i);break;case"arr_int":l(y,s);break;case"arr_float":l(y,a);break;case"arr_bool":l(y,o);break;case"arr_raw":l(y,c);break;case"null":d();break}}let f=n.reduce((m,y)=>m+y.byteLength,0),p=new Uint8Array(f),g=0;for(let m of n)p.set(m,g),g+=m.byteLength;return p}var ro=new TextDecoder,wn=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,yn=e=>{let t=e.match(wn);return t?{baseURL:e.replace(wn,""),current:parseInt(t[1]),total:parseInt(t[2])}:{baseURL:e,current:1,total:1}},zs=e=>{e.every(n=>!!n.name)&&e.length>1&&e.sort((r,s)=>{let a=yn(r.name),o=yn(s.name);return a.current-o.current})},Bs=e=>new Promise(t=>setTimeout(t,e)),bn=e=>typeof document>"u"?new URL(e,self.location.href).href:new URL(e,document.baseURI).href,_n=(e,t)=>Array(Math.max(t-String(e).length+1,0)).join("0")+e,Rt=e=>e.reduce((t,n)=>t+n,0),it=e=>!!e?.startsWith,Yn="mmproj.gguf",Kn="draft.gguf",vn=e=>w(void 0,null,function*(){let t;try{t=yield Es(e)}catch{return{role:"model"}}if(t.arch==="clip")return{role:"mmproj"};if(t.type==="adapter")return{role:"lora"};if(t.arch==="dflash")return{role:"draft",spec_type:"draft-dflash"};if(t.arch==="eagle3")return{role:"draft",spec_type:"draft-eagle3"};if(t.splitCount<=1){let n=new Set,r=new Set;for(let s of t.tensorNames){let a=s.match(/^blk\.(\d+)\.(nextn\.)?/);a&&(n.add(a[1]),a[2]&&r.add(a[1]))}if(r.size>0&&[...n].every(s=>r.has(s)))return{role:"draft",spec_type:"draft-mtp"}}return{role:"model"}}),Gs=(e,t,...n)=>w(void 0,[e,t,...n],function*(r,s,a=[]){let o=[],i=null,c=null,l=[...a],d=(_,h)=>{if(c)throw new Error("More than one speculative draft model is given");c={blob:_,spec_type:h}};if(s){let _=yield vn(s);d(s,_.role==="draft"?_.spec_type:"draft-simple")}for(let _ of r){let h=yield vn(_);if(h.role==="mmproj"){if(i)throw new Error("More than one mmproj file is given");i=_}else h.role==="lora"?l.push(_):h.role==="draft"?d(_,h.spec_type):o.push(_)}if(o.length===0)throw new Error("No model file is given");o.length===1&&o.splice(0,1,...yield Rs(o[0])),zs(o);let f=o.map((_,h)=>({blob:_,name:`model-${_n(h+1,5)}-of-${_n(o.length,5)}.gguf`})),p=i?{blob:i,name:Yn}:null,g=c,m=g?{blob:g.blob,name:Kn,spec_type:g.spec_type}:null,y=l.map((_,h)=>({blob:_,name:`lora-${h+1}.gguf`}));return{llm:f,mmproj:p,draft:m,loras:y,all:[...f,...p?[p]:[],...m?[{blob:m.blob,name:m.name}]:[],...y]}}),kn=()=>(e=>w(void 0,null,function*(){try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(e)}catch{return!1}}))(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11])),Hs=()=>w(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11]))}),Js=()=>w(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}),ot=()=>!!WebAssembly.Suspending,xn=()=>!!navigator.gpu,Vn=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11])),Ys=()=>w(void 0,null,function*(){if(!(yield Hs()))throw new Error("WebAssembly runtime does not support exception handling");if(!(yield Js()))throw new Error("WebAssembly runtime does not support SIMD")}),Tt=()=>!!navigator.userAgent.match(/Firefox\/([0-9\.]+)(?:\s|$)/),Ks=/^.*\.gguf(?:\?.*)?$/,Vs=e=>Ks.test(e),Qn=()=>!!navigator.userAgent.match(/Version\/([0-9\._]+).*Mobile.*Safari.*/),Xn=e=>{let t=URL.createObjectURL(it(e)?new Blob([e],{type:"text/javascript"}):e);return new Worker(t,{type:"module"})},Qs=e=>(...t)=>{let n=[],r,s;return n.push(new Promise((a,o)=>{r=a,s=o})),e(...t,(a,o,i)=>{if(i){s(i);return}r([a,o]),n.push(new Promise((c,l)=>{r=c,s=l}))}),(function(){return Gt(this,null,function*(){let a;for(let o=0,i=!1;!i;o++)[a,i]=yield new xe(n[o]),delete n[o],a!==void 0&&(yield a)})})()},st=e=>ot()||e,Xs=()=>!ot()||!Vn(),Sn=16,$n={autoMinSize:2.5*1024*1024*1024,mainMemMax:3584},Ft="b12637-0b51bb2",Zs=`// Start the main llama.cpp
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
`,ea=`let accessHandle;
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
`,ta=`// Firefox resolves WebGPU promises (onSubmittedWorkDone, mapAsync) only on a 100 ms timer: https://bugzilla.mozilla.org/show_bug.cgi?id=1870699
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
`,Mn=`// transport for ggml-rpc between wasm instances, see cpp/wllama-rpc-transport.cpp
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
`,Zn=new WeakMap,na=e=>Zn.get(e),ra=class{isSupported(){var e;return typeof navigator<"u"&&"storage"in navigator&&!!((e=navigator.storage)!=null&&e.getDirectory)}read(e){return w(this,null,function*(){try{let r=yield(yield(yield nt()).getFileHandle(e)).getFile();return Zn.set(r,[er,e]),r}catch{return null}})}write(e,t,n,r=0){return w(this,null,function*(){let s=yield Nn(e,r),a=t.getReader();try{for(;;){let{done:o,value:i}=yield a.read();if(o)break;yield s.write(i)}}finally{yield s.close()}})}canWriteAt(){return!0}openWriter(e,t){return w(this,null,function*(){let n=yield Nn(e,t),r=Promise.resolve(),s=a=>r=r.then(a,a);return{write:(a,o)=>s(()=>n.writeAt(a,o)),close:()=>s(()=>n.close())}})}getSize(e){return w(this,null,function*(){try{return(yield(yield(yield nt()).getFileHandle(e)).getFile()).size}catch{return-1}})}list(){return w(this,null,function*(){let e=yield nt(),t=[];try{for(var n=On(e.entries()),r,s,a;r=!(s=yield n.next()).done;r=!1){let[o,i]=s.value;if(i.kind==="file"){let c=yield i.getFile();t.push({key:o,size:c.size})}}}catch(o){a=[o]}finally{try{r&&(s=n.return)&&(yield s.call(n))}finally{if(a)throw a[0]}}return t})}delete(e){return w(this,null,function*(){try{yield(yield nt()).removeEntry(e)}catch(t){if(t?.name!=="NotFoundError")throw t}})}},er="cache";function nt(){return w(this,null,function*(){return(yield navigator.storage.getDirectory()).getDirectoryHandle(er,{create:!0})})}function Nn(e,t){return w(this,null,function*(){let n=Xn(ea),r,s;n.onmessage=o=>{o.data.ok?r(null):o.data.err&&s(o.data.err)},n.onerror=o=>{var i;return s?.((i=o.message)!=null?i:o)};let a=o=>new Promise((i,c)=>{r=i,s=c,n.postMessage(o,Qn()?void 0:{transfer:"buf"in o&&o.buf?[o.buf.buffer]:[]})});return yield a({action:"open",filename:e,offset:t}),{write:o=>a({action:"write",buf:o}),writeAt:(o,i)=>a({action:"write-at",buf:i,pos:o}),close:()=>w(this,null,function*(){yield a({action:"close"}),n.terminate()})}})}var sa="fs.read_req",En="wllama_js",aa=`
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
`,Ct=class{constructor(e,t,n,r){v(this,"resources"),v(this,"logger"),v(this,"suppressNativeLog"),v(this,"taskQueue",[]),v(this,"taskId",1),v(this,"resultQueue",[]),v(this,"busy",!1),v(this,"exited",!1),v(this,"exitCtrl",new AbortController),v(this,"worker"),v(this,"multiThread"),v(this,"nbThread"),v(this,"useAsyncFile"),v(this,"fileBlobs",new Map),this.resources=e,this.nbThread=t,this.multiThread=t>0,this.logger=r,this.suppressNativeLog=n,this.useAsyncFile=st(e.compat)}compileWasm(){return w(this,null,function*(){let e=this.resources.wasmPath,t=()=>fetch(e,{credentials:"same-origin",signal:this.exitCtrl.signal});if(typeof WebAssembly.compileStreaming=="function")try{return yield WebAssembly.compileStreaming(t())}catch(r){this.throwIfExited(),this.logger.warn(`wasm streaming compile failed: ${r}; falling back to ArrayBuffer instantiation`)}let n=yield t();if(!n.ok)throw new Error(`Failed to fetch wasm from ${e}`);return yield WebAssembly.compile(yield n.arrayBuffer())})}getModuleCode(e){return w(this,null,function*(){let t;if(this.resources.jsPath)if(this.resources.jsPath.code)t=this.resources.jsPath.code;else if(it(this.resources.jsPath)){let n=yield fetch(this.resources.jsPath,{signal:this.exitCtrl.signal});if(!n.ok)throw new Error(`Failed to fetch worker code from ${this.resources.jsPath}`);t=yield n.text()}else throw new Error("No JS code provided for worker");else return this.getEmbeddedModuleCode(e);return t.includes("var Module")?t:(this.logger.warn('The worker JS has no emscripten code, using the JS embedded in the wasm file. The "worker" option of setCompat() is no longer needed.'),this.getEmbeddedModuleCode(e))})}getEmbeddedModuleCode(e){let t=WebAssembly.Module.customSections(e,En);if(t.length===0)throw new Error(`The wasm file "${this.resources.wasmPath}" does not contain the JS code ("${En}" section). Make sure the wasm file comes from the same version of wllama.`);return new TextDecoder().decode(t[0])}throwIfExited(){if(this.exited)throw new x("The model was unloaded","model_not_loaded")}moduleInit(e,t){return w(this,null,function*(){let n,r;try{n=yield this.compileWasm(),r=aa+(yield this.getModuleCode(n))}catch(l){throw this.throwIfExited(),l}this.throwIfExited(),this.resources.noWebGPU&&(r='try{Object.defineProperty(WorkerNavigator.prototype,"gpu",{get:()=>({requestAdapter:async()=>null})});}catch(e){}'+r);let s=r.replace("var Module","var ___Module"),a={pathConfig:{"wllama.wasm":this.resources.wasmPath},nbThread:this.nbThread,compat:this.resources.compat},o=[`const RUN_OPTIONS = ${JSON.stringify(a)};`,ta,`function wModuleInit() { ${s}; return Module; }`,Mn,Zs].join(`;

`);this.worker=Xn(o),this.worker.onmessage=this.onRecvMsg.bind(this),this.worker.onerror=this.logger.error;let i=yield this.pushTask({verb:"module.init",args:[new Blob([Mn,`;
`,r],{type:"text/javascript"}),this.useAsyncFile,n,t],callbackId:this.taskId++}),c=[];for(let l of e){let d=!this.useAsyncFile,f=yield this.fileAlloc(l.name,l.blob.size,d,this.useAsyncFile?na(l.blob):void 0);c.push(F({id:f},l)),this.useAsyncFile&&this.fileBlobs.set(l.name,l.blob)}return this.useAsyncFile||(yield Promise.all(c.map(l=>this.fileWrite(l.id,l.blob)))),i})}wllamaStart(){return w(this,null,function*(){let e=yield this.pushTask({verb:"wllama.start",args:[],callbackId:this.taskId++});return this.parseResult(e)})}wllamaAction(e,t){return w(this,null,function*(){let n=qs(t),r=yield this.pushTask({verb:"wllama.action",args:[e,n],callbackId:this.taskId++}),s=js(r);if(s._name==="erro_evt")throw new x(s.message,"inference_error");return s})}wllamaExit(){return w(this,null,function*(){this.worker&&this.worker.terminate(),this.exited=!0,this.exitCtrl.abort(),this.rejectAll(new x("The model was unloaded","model_not_loaded"))})}rpcServe(e,t){return w(this,null,function*(){yield this.pushTask({verb:"rpc.serve",args:[e,t],callbackId:this.taskId++})})}wllamaDebug(){return w(this,null,function*(){let e=yield this.pushTask({verb:"wllama.debug",args:[],callbackId:this.taskId++});return JSON.parse(e)})}fileAlloc(e,t,n,r){return w(this,null,function*(){return(yield this.pushTask({verb:"fs.alloc",args:[e,t,n,r],callbackId:this.taskId++})).fileId})}fileWrite(e,t){return w(this,null,function*(){let n=t.stream().getReader(),r=0;for(;;){let{done:s,value:a}=yield n.read();if(s)break;let o=a.byteLength;yield this.pushTask({verb:"fs.write",args:[e,a,r],callbackId:this.taskId++},[a.buffer]),r+=o}})}fileReadResponse(e,t,n){return w(this,null,function*(){var r;try{let s=this.fileBlobs.get(e);if(!s)throw new Error(`blob not found for name="${e}"`);let o=yield s.slice(t,t+n).arrayBuffer();this.worker.postMessage({verb:"fs.read_res",args:[o]},{transfer:[o]})}catch(s){this.logger.error("fileReadResponse failed, terminating worker:",s),(r=this.worker)==null||r.terminate(),this.worker=void 0,this.abort(`File read failed: ${s}`,s.stack||"")}})}parseResult(e){let t=JSON.parse(e);if(t&&t.error)throw new In("Unknown error, please see console.log","");return t}pushTask(e,t){return new Promise((n,r)=>{if(this.exited){r(new x("The model was unloaded","model_not_loaded"));return}this.taskQueue.push({resolve:n,reject:r,param:e,buffers:t}),this.runTaskLoop()})}runTaskLoop(){return w(this,null,function*(){var e;if(!this.busy){for(this.busy=!0;;){let t=this.taskQueue.shift();if(!t)break;this.resultQueue.push(t),this.worker.postMessage(t.param,Qn()?void 0:{transfer:(e=t.buffers)!=null?e:[]})}this.busy=!1}})}onRecvMsg(e){if(!e.data)return;let{verb:t,args:n}=e.data;if(t&&t.startsWith("console.")){if(this.suppressNativeLog)return;t.endsWith("debug")&&this.logger.debug(...n),t.endsWith("log")&&this.logger.log(...n),t.endsWith("warn")&&this.logger.warn(...n),t.endsWith("error")&&this.logger.error(...n);return}else if(t==="signal.abort"){let[o,i,c,l]=n;l&&this.logger.error(l);let d="",f=String(i).replace("Build with -sASSERTIONS for more info.","");o==="abort"?(f=`(ABORT) ${f}`,d=c.replace(/\|/g,`
`)):o==="exception"&&(d=c),this.logger.error(`Stack trace (${o}):
`+d),this.abort(f,d);return}if(t===sa){let[o,i,c]=n;this.fileReadResponse(o,i,c).catch(()=>{});return}let{callbackId:r,result:s,err:a}=e.data;if(r){let o=this.resultQueue.findIndex(i=>i.param.callbackId===r);if(o!==-1){let i=this.resultQueue.splice(o,1)[0];a?i.reject(a):i.resolve(s)}else this.logger.error(`Cannot find waiting task with callbackId = ${r}`)}}abort(e,t){this.rejectAll(new In(e.length==0?"(unknown error)":e,t))}rejectAll(e){for(;this.resultQueue.length>0;){let t=this.resultQueue.pop();if(!t)break;t.reject(e)}for(;this.taskQueue.length>0;){let t=this.taskQueue.pop();if(!t)break;t.reject(e)}}},qt="https://huggingface.co",oa=["Q4_K_M","Q8_0"];function ia(e,t){return w(this,null,function*(){var n;let r=`${qt}/api/models/${e}/tree/main?recursive=true`,s={Accept:"application/json"};t&&(s.Authorization=`Bearer ${t}`);let a=yield fetch(r,{headers:s});if(!a.ok){let o=a.statusText;try{o=(n=(yield a.json()).error)!=null?n:o}catch{}throw new Error(`HF API error (${a.status}): ${o}`)}return a.json()})}function Pt(e,t){let n=t.match(/^(.+)-(\d{5})-of-(\d{5})\.gguf$/i);if(!n)return t;let r=`${n[1]}-00001-of-${n[3]}.gguf`;return e.some(s=>s.path===r)?r:t}function An(e,t,n){let r=e.filter(s=>{if(s.type!=="file"||!s.path.toLowerCase().endsWith(".gguf"))return!1;let a=s.path.toLowerCase().includes("mmproj");return n?a:!a});if(r.length===0)return null;if(t){let s=t.toUpperCase(),a=r.find(o=>o.path.toUpperCase().includes(s));return a?Pt(r,a.path):null}for(let s of oa){let a=r.find(o=>o.path.toUpperCase().includes(s));if(a)return Pt(r,a.path)}return Pt(r,r[0].path)}function la(e){return w(this,null,function*(){let{repo:t,file:n,quant:r,mmprojFile:s,mmprojQuant:a,hfToken:o}=e,i=yield ia(t,o),c=n??An(i,r,!1);if(!c)throw new Error(`No GGUF file found in repo "${t}"`);let l={url:`${qt}/${t}/resolve/main/${c}`};if(s||a!==void 0){let d=s??An(i,a,!0);d&&(l.mmprojUrl=`${qt}/${t}/resolve/main/${d}`)}if(o){let d=new URLSearchParams({token:o});l.url+=`?${d}`,l.mmprojUrl&&(l.mmprojUrl+=`?${d}`)}return l})}function ca(e,t){return w(this,null,function*(){if(!e.includes("/resolve/"))return;let n=e.replace("/resolve/","/raw/");try{let s=(yield fetch(n,{headers:t}).then(a=>a.text())).match(/^oid sha256:([0-9a-f]{64})$/m);return s?s[1]:void 0}catch{return}})}function It(e){return{algorithm:"SHA-256",value:e}}var da=class{isSupported(){var e;return typeof navigator<"u"&&typeof((e=navigator.crossOriginStorage)==null?void 0:e.getFileHandle)=="function"}read(e){return w(this,null,function*(){try{return(yield navigator.crossOriginStorage.getFileHandle(It(e))).getFile()}catch{return null}})}write(e,t){return w(this,null,function*(){let r=yield(yield navigator.crossOriginStorage.getFileHandle(It(e),{create:!0,origins:"*"})).createWritable(),s=t.getReader();try{for(;;){let{done:a,value:o}=yield s.read();if(a)break;yield r.write(o)}}finally{yield r.close()}})}getSize(e){return w(this,null,function*(){try{return(yield(yield navigator.crossOriginStorage.getFileHandle(It(e))).getFile()).size}catch{return-1}})}list(){return w(this,null,function*(){throw new Error("not implemented")})}delete(e){return w(this,null,function*(){throw new Error("not implemented")})}},ua=class{constructor(){v(this,"cos",new da),v(this,"priv",new ra)}isSupported(){return this.priv.isSupported()}read(e,t){return w(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){let n=yield this.cos.read(t.sha256);if(n)return n}return this.priv.read(e)})}write(e,t,n,r=0){return w(this,null,function*(){if(n?.sha256&&this.cos.isSupported()){if(r>0)throw new Error("COS backend cannot write at an offset");yield this.cos.write(n.sha256,t)}else yield this.priv.write(e,t,void 0,r)})}canWriteAt(e){return!(e?.sha256&&this.cos.isSupported())}openWriter(e,t,n){if(!this.canWriteAt(n))throw new Error("COS backend cannot write at an offset");return this.priv.openWriter(e,t)}getSize(e,t){return w(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){let n=yield this.cos.getSize(t.sha256);if(n!==-1)return n}return this.priv.getSize(e)})}list(){return w(this,null,function*(){return this.priv.list()})}delete(e){return w(this,null,function*(){return this.priv.delete(e)})}},we="__metadata__",Oe="__partial__",ha=5,fa=4,Lt={partsMinSize:64*1024*1024,partSize:32*1024*1024,savePrefixEvery:256*1024*1024},ma="polyfill_for_older_version";function Ut(e){if(e&&e.sha256)return{sha256:e.sha256}}var Jt=class{constructor(e=[new ua]){v(this,"sb");for(let t of e)if(t.isSupported()){this.sb=t;return}throw new Error("No supported storage backend found")}getNameFromURL(e){return w(this,null,function*(){return Dt(e,"")})}write(e,t,n){return w(this,null,function*(){yield this.sb.write(e,t),yield this.writeMetadata(e,n)})}download(e){return w(this,arguments,function*(t,n={}){var r,s,a,o,i,c,l,d,f,p,g,m,y,_,h,b;let k=yield Dt(t,""),S=yield ca(t,(r=n.headers)!=null?r:{}),C=S?{sha256:S}:void 0,H=(o=(a=(s=this.sb).canWriteAt)==null?void 0:a.call(s,C))!=null?o:!1,$=0,J="",ee=yield this.sb.getSize(k,C);if(ee!==-1){let U=yield this.readMetadata(k);if(U?.originalURL===t&&U.originalSize===ee){let X=F(F({},U),(i=n.metadataAdditional)!=null?i:{});JSON.stringify(X)!==JSON.stringify(U)&&(yield this.writeMetadata(k,X));return}let A=U?null:yield this.readMetadata(`${Oe}${k}`),Re=Math.min((c=A?.contiguous)!=null?c:ee,ee);if(H&&A?.originalURL===t&&Cn(A.etag)&&Re<A.originalSize)$=Re,J=A.etag;else{let X=yield fetch(t,F({method:"HEAD"},n.headers?{headers:n.headers}:{})),le=parseInt((l=X.headers.get("content-length"))!=null?l:"0",10),Ze=Fn(X.headers.get("etag")),Mt=A?.contiguous===void 0||A.contiguous===le;if(le>0&&le===ee&&Mt){yield this.writeMetadata(k,F({originalURL:t,originalSize:le,etag:Ze,sha256:S},(d=n.metadataAdditional)!=null?d:{}));return}yield this.sb.delete(k),yield this.sb.delete(`${we}${k}`)}}let Q=(f=n.retries)!=null?f:ha,Y=n.progressCallback,O=0,R=0,W=0,ie=$,K=$>0,G=$,I=H,E=Tn(n.headers);for(;;){let U=!1;try{let A=yield fetch(t,F({headers:F(F({},E),$>0||I?{Range:`bytes=${$}-`}:{})},n.signal?{signal:n.signal}:{}));if(A.status===416&&$>0){$=0,K=!1;continue}if(!A.ok||!A.body)throw new Rn(`Failed to fetch ${t}: HTTP ${A.status}`);let Re=(p=A.headers.get("etag"))!=null?p:"",X=Ot(A);if($>0){if(!(A.status===206&&Re===J&&X?.start===$)&&($=0,K=!1,A.status===206)){yield A.body.cancel();continue}}else if(A.status===206&&!X){if(yield A.body.cancel(),!I)throw new Error(`A partial response that cannot be checked: ${t}`);I=!1;continue}else if(A.status===206&&X&&X.start!==0)throw yield A.body.cancel(),new Error(`Wrong range from the server: ${t}`);J=Re,O=A.status===206?(g=X?.total)!=null?g:0:parseInt((m=A.headers.get("content-length"))!=null?m:"0",10),K=H&&Cn(J)&&O>0,K&&$===0&&(yield this.sb.delete(k),yield this.writeMetadata(`${Oe}${k}`,{originalURL:t,originalSize:O,etag:J})),R=$;let le=(y=n.connections)!=null?y:fa;if(K&&A.status===206&&le>1&&O-$>=Lt.partsMinSize&&this.sb.openWriter){let Te=0;if(yield this.downloadParts({url:t,fileKey:k,hint:C,response:A,offset:$,total:O,etag:J,connections:le,options:n,onBytes:Pe=>{R+=Pe;let Ie=Date.now();Y&&Ie-Te>100&&(Te=Ie,Y({loaded:R,total:O}))},onPrefix:Pe=>G=Pe}),Y?.({loaded:R,total:O}),R<O)throw new Error(`Incomplete download: ${R} of ${O} bytes`);break}let Ze=0,Mt=new TransformStream({transform(Te,Pe){if(R+=Te.byteLength,Y){let Ie=Date.now();Ie-Ze>100&&(Ze=Ie,Y({loaded:R,total:O}))}Pe.enqueue(Te)},flush(){Y?.({loaded:R,total:O||R})}});if(U=!0,yield this.sb.write(k,A.body.pipeThrough(Mt),C,$),O>0&&R<O)throw new Error(`Incomplete download: ${R} of ${O} bytes`);break}catch(A){if(A instanceof Rn||((_=n.signal)==null?void 0:_.aborted)||A?.name==="QuotaExceededError"||A?.name==="NoModificationAllowedError")throw A;let X=K?yield this.sb.getSize(k,C):0,le=Math.min(X,U?R:G);if(G=le,le>ie?(W=0,ie=le):W++,Q===0||W>Q)throw A;$=Math.max(le,0),W>0&&(yield Bs(1e3*ks(2,W-1)),(h=n.signal)==null||h.throwIfAborted())}}let j=F({originalURL:t,originalSize:O||R,etag:Fn(J)},(b=n.metadataAdditional)!=null?b:{});S&&(j.sha256=S),yield this.writeMetadata(k,j),yield this.sb.delete(`${we}${Oe}${k}`)})}downloadParts(e){return w(this,null,function*(){var t,n,r,s;let{url:a,fileKey:o,offset:i,total:c,etag:l}=e,d=Lt.partSize,f=Math.ceil((c-i)/d),p=R=>[i+R*d,Math.min(c,i+(R+1)*d)],g=Promise.resolve(),m=R=>g=g.then(()=>this.writeMetadata(`${Oe}${o}`,{originalURL:a,originalSize:c,etag:l,contiguous:R}));yield m(i),e.onPrefix(i);let y=yield this.sb.openWriter(o,i,e.hint),_=new AbortController,h=()=>_.abort();(t=e.options.signal)==null||t.addEventListener("abort",h);let b=new Array(f).fill(!1),k=0,S=i,C=R=>w(this,null,function*(){for(b[R]=!0;k<f&&b[k];)k++;let W=Math.min(c,i+k*d);e.onPrefix(W),W-S>=Lt.savePrefixEvery&&(S=W,yield m(W))}),H=(R,W,ie)=>w(this,null,function*(){let K=R.getReader(),G=()=>K.cancel().catch(()=>{});_.signal.addEventListener("abort",G);let I=W;try{for(;I<ie;){let{done:E,value:j}=yield K.read();if(E&&_.signal.aborted)throw new DOMException("Aborted","AbortError");if(E)throw new Error(`Incomplete part: ${I} of ${ie} bytes`);let U=Math.min(j.byteLength,ie-I);yield y.write(I,j.subarray(0,U)),I+=U,e.onBytes(U)}}finally{_.signal.removeEventListener("abort",G),K.cancel().catch(()=>{})}}),$=1,J=()=>w(this,null,function*(){for(var R,W,ie,K;$<f;){let G=$++,[I,E]=p(G),j=yield fetch(a,{headers:Z(F({},Tn(e.options.headers)),{Range:`bytes=${I}-${E-1}`}),signal:_.signal});if(j.status!==206||!j.body||((R=j.headers.get("etag"))!=null?R:"")!==l||((W=Ot(j))==null?void 0:W.start)!==I||((ie=Ot(j))==null?void 0:ie.total)!==c)throw(K=j.body)==null||K.cancel().catch(()=>{}),new Error(`The file changed on the server or the range is not supported: ${a}`);yield H(j.body,I,E),yield C(G)}}),Q=[w(this,null,function*(){yield H(e.response.body,...p(0)),yield C(0),yield J()}),...Array.from({length:e.connections-1},J)].map(R=>R.catch(W=>{throw _.abort(),W})),Y=yield Promise.allSettled(Q);(n=e.options.signal)==null||n.removeEventListener("abort",h),yield y.close();let O=Y.flatMap(R=>R.status==="rejected"?[R.reason]:[]);if(O.length>0)throw(r=e.options.signal)!=null&&r.aborted?e.options.signal.reason:(s=O.find(R=>R?.name!=="AbortError"))!=null?s:O[0]})}open(e){return w(this,null,function*(){let t=Ut(yield this.getMetadata(e)),n=yield this.sb.read(e,t);if(n)return n;let r=yield Dt(e,""),s=Ut(yield this.getMetadata(r));return this.sb.read(r,s)})}getSize(e){return w(this,null,function*(){let t=Ut(yield this.getMetadata(e));return this.sb.getSize(e,t)})}getMetadata(e){return w(this,null,function*(){let t=yield this.readMetadata(e);if(t)return t;let n=yield this.sb.getSize(e);return n>0?{etag:ma,originalSize:n,originalURL:""}:null})}readMetadata(e){return w(this,null,function*(){let t=yield this.sb.read(`${we}${e}`);if(!t)return null;try{return yield new Response(t).json()}catch{return null}})}list(){return w(this,null,function*(){let e=yield this.sb.list(),t={};for(let{key:r}of e)if(r.startsWith(we)){let s=yield this.sb.read(r);if(s){let a=yield new Response(s).json().catch(()=>null);t[r.slice(we.length)]=a}}let n=[];for(let{key:r,size:s}of e)r.startsWith(we)||n.push({name:r,size:s,metadata:t[r]||{originalSize:s,originalURL:"",etag:""}});return n})}clear(){return w(this,null,function*(){yield this.deleteMany(()=>!0)})}delete(e){return w(this,null,function*(){let t=yield this.getNameFromURL(e);yield this.deleteMany(n=>n.name===e||n.name===t)})}deleteMany(e){return w(this,null,function*(){let t=yield this.list();for(let n of t)e(n)&&(yield this.sb.delete(n.name),yield this.sb.delete(`${we}${n.name}`),yield this.sb.delete(`${we}${Oe}${n.name}`))})}writeMetadata(e,t){return w(this,null,function*(){let n=new Blob([JSON.stringify(t)],{type:"text/plain"});yield this.sb.write(`${we}${e}`,n.stream())})}},tr=Jt,Rn=class extends Error{};function Tn(e){return Object.fromEntries(Object.entries(e??{}).filter(([t])=>t.toLowerCase()!=="range"))}function Fn(e){return(e||"").replace(/[^A-Za-z0-9]/g,"")}function Cn(e){return!!e&&!e.startsWith("W/")}function Ot(e){var t;let n=/^bytes (\d+)-\d+\/(\d+|\*)$/.exec((t=e.headers.get("content-range"))!=null?t:"");return n?{start:parseInt(n[1],10),total:n[2]==="*"?0:parseInt(n[2],10)}:null}function Dt(e,t){return w(this,null,function*(){let n=yield crypto.subtle.digest("SHA-1",new TextEncoder().encode(e)),s=Array.from(new Uint8Array(n)).map(a=>a.toString(16).padStart(2,"0")).join("");return`${t}${s}_${e.split("/").pop()}`})}var pa=3;var zt=class{constructor(e,t,n,r,s={}){v(this,"modelManager"),v(this,"url"),v(this,"mmprojUrl"),v(this,"draftUrl"),v(this,"loraUrls"),v(this,"size"),v(this,"files");var a;this.modelManager=e,this.url=t,this.mmprojUrl=n,this.draftUrl=s.draftUrl,this.loraUrls=(a=s.loraUrls)!=null?a:[],r?(this.files=this.getAllFiles(r),this.size=Rt(this.files.map(o=>o.metadata.originalSize))):(this.files=[],this.size=0)}open(){return w(this,null,function*(){if(this.size===-1)throw new x("Model is deleted from the cache; Call ModelManager.downloadModel to re-download the model","load_error");let e=[];for(let t of this.files){let n=yield this.modelManager.cacheManager.open(t.name);if(!n)throw new Error(`Failed to open file ${t.name}; Hint: the model may be invalid, please refresh it`);e.push(n)}return e})}validate(){let e=this.getAllUrls().length;if(this.size===-1)return"deleted";if(this.size<16||this.files.length!==e)return"invalid";for(let t of this.files)if(!t.metadata||t.metadata.originalSize!==t.size)return"invalid";return"valid"}refresh(){return w(this,arguments,function*(e={}){var t;let n=this.getAllUrls(),r=n.map((l,d)=>({url:l,index:d}));this.modelManager.logger.debug("Downloading model files:",n);let s=(t=this.modelManager.params.parallelDownloads)!=null?t:pa,a=yield this.getTotalDownloadSize(n),o=[],i=()=>w(this,null,function*(){for(;r.length>0;){let l=r.shift();if(!l)break;yield this.modelManager.cacheManager.download(l.url,Z(F({},e),{metadataAdditional:{originalURL:l.url,mmprojURL:this.mmprojUrl,draftURL:this.draftUrl,loraURLs:this.loraUrls.length?this.loraUrls:void 0},progressCallback:({loaded:d})=>{var f;o[l.index]=d,(f=e.progressCallback)==null||f.call(e,{loaded:Rt(o),total:a})}}))}}),c=[];for(let l=0;l<s;l++)c.push(i()),o.push(0);if(yield Promise.all(c),this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),this.files.length!==n.length)throw new Error(`Model file not found after download: ${this.url}`);this.size=this.files.reduce((l,d)=>l+d.metadata.originalSize,0)})}remove(){return w(this,null,function*(){this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),yield this.modelManager.cacheManager.deleteMany(e=>!!this.files.find(t=>t.name===e.name)),this.size=-1})}getAllUrls(){let e=[...nr.parseModelUrl(this.url)];return this.mmprojUrl&&e.push(this.mmprojUrl),this.draftUrl&&e.push(this.draftUrl),e.push(...this.loraUrls),[...new Set(e)]}getAllFiles(e){let t=[];for(let n of this.getAllUrls()){let r=e.find(s=>s.metadata.originalURL===n);r&&t.push(r)}return t}getTotalDownloadSize(e){return w(this,null,function*(){let n=(yield Promise.all(e.map(r=>fetch(r,{method:"HEAD"})))).map(r=>Number(r.headers.get("content-length")||"0"));return Rt(n)})}},nr=class rr{constructor(t={}){v(this,"cacheManager"),v(this,"params"),v(this,"logger"),this.cacheManager=t.cacheManager||new tr,this.params=t,this.logger=t.logger||console}static parseModelUrl(t){var n;if(Array.isArray(t))return t;let r=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,s=t.match(/\.gguf(\?.*)?$/),a=(n=s?.[1])!=null?n:"",o=t.match(r);if(!o)return[t];let i=t.replace(r,""),c=o[2];return Array.from({length:Number(c)},(d,f)=>(f+1).toString().padStart(5,"0")).map(d=>`${i}-${d}-of-${c}.gguf${a}`)}getModels(){return w(this,arguments,function*(t={}){var n;let r=yield this.cacheManager.list(),s=[];for(let a of r){if(!a.metadata.originalURL)continue;let o=rr.parseModelUrl(a.metadata.originalURL),i=a.metadata.mmprojURL,c=o.length===1||o[0]===a.metadata.originalURL,l=a.metadata.originalURL===a.metadata.draftURL||!!((n=a.metadata.loraURLs)!=null&&n.includes(a.metadata.originalURL));c&&!l&&s.push(new zt(this,a.metadata.originalURL,i,r,{draftUrl:a.metadata.draftURL,loraUrls:a.metadata.loraURLs}))}return t.includeInvalid||(s=s.filter(a=>a.validate()==="valid")),s})}downloadModel(t){return w(this,arguments,function*(n,r={}){let s=it(n)?{url:n}:n;if(!Vs(s.url))throw new x(`Invalid model URL: ${s.url}; URL must ends with ".gguf"`,"download_error");let a=new zt(this,s.url,s.mmprojUrl,void 0,{draftUrl:s.draftUrl,loraUrls:s.loraUrls});return a.validate()!=="valid"&&(yield a.refresh(r)),a})}getModelOrDownload(t){return w(this,arguments,function*(n,r={}){var s;let a=yield this.getModels(),o=(c,l)=>c.length===l.length&&c.every((d,f)=>d===l[f]),i=a.find(c=>{var l;return c.url===n.url&&c.mmprojUrl===n.mmprojUrl&&c.draftUrl===n.draftUrl&&o(c.loraUrls,(l=n.loraUrls)!=null?l:[])});return i?((s=r.progressCallback)==null||s.call(r,{loaded:i.size,total:i.size}),i):this.downloadModel(n,r)})}clear(){return w(this,null,function*(){yield this.cacheManager.clear()})}};var Pn={wasm:"https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.0.0/wasm/wllama.wasm"},sr=Z(F({},console),{debug:()=>{}}),x=class extends Error{constructor(e,t="unknown_error"){super(e),v(this,"type"),this.type=t}},rt=class extends Error{constructor(){super("Operation aborted"),v(this,"name","AbortError")}},In=class extends Error{constructor(e,t){super(e),v(this,"name","RuntimeError"),v(this,"stack"),this.stack=t}},ga=e=>{let t=new Int16Array(e.length);for(let s=0;s<e.length;s++)t[s]=Math.max(-1,Math.min(1,e[s]))*32767;let n=new Uint8Array(t.buffer),r="";for(let s=0;s<n.length;s+=32768)r+=String.fromCharCode(...n.subarray(s,s+32768));return btoa(r)};var wa=8,ya=20,ba=class{constructor(e,t){this.proxy=e,this.reqId=t,v(this,"closed",!1),v(this,"pending",[]),v(this,"wakeUp",()=>{}),v(this,"sent",!1)}send(e){return w(this,null,function*(){if(!(yield this.proxy.wllamaAction("realtime_send",{_name:"rtsd_req",req_id:this.reqId,data_json:JSON.stringify(e)})).success)throw new x("Realtime session is closed","inference_error");this.sent=!0,this.wakeUp()})}appendAudio(e){return w(this,null,function*(){yield this.send({type:"input_audio_buffer.append",audio:ga(e)})})}events(){return Gt(this,null,function*(){let e=0;for(;this.pending.length>0||!this.closed;){if(this.pending.length>0){yield this.pending.shift();continue}let t=yield new xe(this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:this.reqId}));t.has_more||(this.closed=!0),this.sent&&(this.sent=!1,e=0),t.data_json?(e=0,this.pending.push(...JSON.parse(t.data_json))):++e>wa&&(yield new xe(new Promise(n=>{let r=setTimeout(n,ya);this.wakeUp=()=>{clearTimeout(r),n()}})))}})}close(){return w(this,null,function*(){this.closed||(this.closed=!0,this.pending=[],this.wakeUp(),yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:this.reqId}))})}},ar=class Bt{constructor(t,n={}){v(this,"cacheManager"),v(this,"modelManager"),v(this,"compat",null),v(this,"proxy",null),v(this,"rpcWorkers",[]),v(this,"exitCount",0),v(this,"config"),v(this,"pathConfig"),v(this,"useMultiThread",!1),v(this,"nbThreads",1),v(this,"useEmbeddings",!1),v(this,"useRerank",!1),v(this,"loadedContextInfo",null),v(this,"seed"),v(this,"bosToken",-1),v(this,"eosToken",-1),v(this,"eotToken",-1),v(this,"eogTokens",new Set),v(this,"addBosToken",!1),v(this,"addEosToken",!1),v(this,"mediaMarker"),v(this,"chatTemplate"),v(this,"metadata"),v(this,"hasEncoder",!1),v(this,"decoderStartToken",-1),v(this,"chatTemplateKwargs",{});var r,s,a;if(Ys(),!t)throw new x("AssetsPathConfig is required");this.pathConfig=t,this.config=n,this.cacheManager=(r=n.cacheManager)!=null?r:new tr,this.modelManager=(a=n.modelManager)!=null?a:new nr({cacheManager:this.cacheManager,logger:(s=n.logger)!=null?s:console,parallelDownloads:n.parallelDownloads,allowOffline:n.allowOffline}),this.setCompat("default")}logger(){var t;return(t=this.config.logger)!=null?t:console}checkModelLoaded(){if(!this.isModelLoaded())throw new x("loadModel() is not yet called","model_not_loaded")}static getLibllamaVersion(){return Ft}setCompat(t,n){this.compat=t==="default"?Pn:t}isModelLoaded(){return!!this.proxy&&!!this.metadata}getBOS(){return this.bosToken}getEOS(){return this.eosToken}getEOT(){return this.eotToken}isTokenEOG(t){return t===this.eosToken||t===this.eotToken||this.eogTokens.has(t)}getDecoderStartToken(){return this.decoderStartToken}getModelMetadata(){return this.checkModelLoaded(),this.metadata}isMultithread(){return this.checkModelLoaded(),this.useMultiThread}getNumThreads(){return this.checkModelLoaded(),this.useMultiThread?this.nbThreads:1}isEncoderDecoderArchitecture(){return this.checkModelLoaded(),this.hasEncoder}mustAddBosToken(){return this.checkModelLoaded(),this.addBosToken}mustAddEosToken(){return this.checkModelLoaded(),this.addEosToken}getChatTemplate(){var t;return this.checkModelLoaded(),(t=this.chatTemplate)!=null?t:null}isSupportWebGPU(){return xn()}loadModelFromUrl(t){return w(this,arguments,function*(n,r={}){var s;let a=it(n)?{url:n}:n,i=((s=r.useCache)!=null?s:!0)?yield this.modelManager.getModelOrDownload(a,r):yield this.modelManager.downloadModel(a,r);return yield this.loadModel(i,r)})}loadModelFromHF(t){return w(this,arguments,function*(n,r={}){let s=yield la(n);return yield this.loadModelFromUrl(s,r)})}loadModel(t){return w(this,arguments,function*(n,r={}){var s,a,o,i,c,l,d,f,p,g,m,y,_;let h;if(n instanceof zt){let E=n;h=yield E.open();let j=E.draftUrl?E.files.findIndex(U=>U.metadata.originalURL===E.draftUrl):-1;if(j>=0){let[U]=h.splice(j,1);r=Z(F({},r),{spec_draft_model:(s=r.spec_draft_model)!=null?s:U})}}else h=[...n];if(h.some(E=>E.size===0))throw new x("Input model (or splits) must be non-empty Blob or File","load_error");if(!this.pathConfig.default)throw new x('"default" is missing from pathConfig',"load_error");if(this.proxy)throw new x("Module is already initialized","load_error");let b=yield kn(),k=Math.floor((navigator.hardwareConcurrency||1)/2),S=(a=r.n_threads)!=null?a:k;this.nbThreads=S,this.useMultiThread=b&&S>1;let C=((o=r.lora_adapters)!=null?o:[]).map(E=>F({},E)),H=C.flatMap(E=>E.blob?[E.blob]:[]),$;try{$=yield Gs(h,r.spec_draft_model instanceof Blob?r.spec_draft_model:void 0,H)}catch(E){throw new x(E.message,"load_error")}let J=0,ee=[...C.map(E=>{var j;let U=E.blob?`/models/${$.loras[J++].name}`:E.path;if(!U)throw new x("A LoRA adapter needs a path or a blob","load_error");return{path:U,scale:(j=E.scale)!=null?j:1}}),...$.loras.slice(H.length).map(E=>({path:`/models/${E.name}`,scale:1}))],Q=this.getWorkerResources();r.n_gpu_layers===0?Q.noWebGPU=!0:Tt()&&xn()&&(Q.compat||ot())&&this.logger().warn("WebGPU on Firefox is slower than on other browsers, due to a Firefox bug (https://bugzilla.mozilla.org/show_bug.cgi?id=1870699). wllama works around most of it, see https://github.com/ngxson/wllama/issues/296");let Y=this.pickRpcWorkers(r,Q),O=r.rpc_workers===void 0?this.autoRpcMemMax($.llm,Q):void 0;this.proxy=new Ct(Q,this.useMultiThread?S:0,(i=this.config.suppressNativeLog)!=null?i:!1,this.logger());let R=(c=r.log_level)!=null?c:2;this.config.suppressNativeLog&&(R=9999);let W=this.proxy,ie=[],K=()=>w(this,null,function*(){if(this.proxy===W)yield this.exit();else{yield W.wllamaExit();for(let E of ie)yield E.wllamaExit()}}),G;try{let E=yield this.startRpcWorkers(Y,Q,ie);yield W.moduleInit($.all,E),this.logger().debug("Calling wllamaStart...");let j=yield W.wllamaStart();if(!j.success)throw new x(`Error while calling start function, result = ${j}`);if(yield this.checkWasmVersion(j.version),this.logger().debug("Loading model..."),G=yield W.wllamaAction("load",{_name:"load_req",log_level:R,use_mmap:!st(Q.compat),use_mlock:!1,n_gpu_layers:(l=r.n_gpu_layers)!=null?l:99999,token_embd_on_gpu:(d=r.token_embd_on_gpu)!=null?d:!0,rpc_mem_max:O,n_ctx:(f=r.n_ctx)!=null?f:1024,n_threads:this.useMultiThread?S:1,n_ctx_auto:!1,mmproj_path:$.mmproj?`/models/${Yn}`:void 0,model_paths:$.llm.map(U=>`models/${U.name}`),embeddings:r.embeddings,offload_kqv:r.offload_kqv,n_batch:r.n_batch,n_ubatch:r.n_ubatch,pooling_type:r.pooling_type,rope_scaling_type:r.rope_scaling_type,rope_freq_base:r.rope_freq_base,rope_freq_scale:r.rope_freq_scale,yarn_ext_factor:r.yarn_ext_factor,yarn_attn_factor:r.yarn_attn_factor,yarn_beta_fast:r.yarn_beta_fast,yarn_beta_slow:r.yarn_beta_slow,yarn_orig_ctx:r.yarn_orig_ctx,cache_type_k:r.cache_type_k,cache_type_v:r.cache_type_v,n_parallel:(p=r.n_parallel)!=null?p:4,kv_unified:(g=r.kv_unified)!=null?g:!0,flash_attn:r.flash_attn,swa_full:r.swa_full,chat_template:r.chat_template,jinja:r.jinja,reasoning:r.reasoning,image_min_tokens:r.image_min_tokens,image_max_tokens:r.image_max_tokens,warmup:r.warmup,no_kv_offload:r.no_kv_offload,mmproj_offload:r.mmproj_offload,cont_batching:r.cont_batching,n_keep:r.n_keep,ctx_shift:r.ctx_shift,cache_idle_slots:r.cache_idle_slots,n_cache_reuse:r.n_cache_reuse,lora_paths:ee.length?ee.map(U=>U.path):void 0,lora_scales:ee.length?ee.map(U=>{var A;return(A=U.scale)!=null?A:1}):void 0,lora_init_without_apply:r.lora_init_without_apply,spec_draft_model:$.draft?`/models/${Kn}`:r.spec_draft_model,spec_draft_ngl:r.spec_draft_ngl,spec_draft_n_max:r.spec_draft_n_max,spec_draft_n_min:r.spec_draft_n_min,spec_draft_p_min:r.spec_draft_p_min,spec_draft_threads:r.spec_draft_threads,spec_draft_threads_batch:r.spec_draft_threads_batch,spec_type:(y=r.spec_type)!=null?y:(m=$.draft)==null?void 0:m.spec_type,spec_ngram_simple_size_n:r.spec_ngram_simple_size_n,spec_ngram_simple_size_m:r.spec_ngram_simple_size_m,spec_ngram_simple_min_hits:r.spec_ngram_simple_min_hits,spec_ngram_mod_n_min:r.spec_ngram_mod_n_min,spec_ngram_mod_n_max:r.spec_ngram_mod_n_max,spec_ngram_mod_n_match:r.spec_ngram_mod_n_match,kv_overrides_keys:r.kv_overrides?Object.keys(r.kv_overrides):void 0,kv_overrides_vals:r.kv_overrides?Object.values(r.kv_overrides):void 0,reasoning_budget_tokens:r.reasoning_budget_tokens,reasoning_budget_message:r.reasoning_budget_message,reasoning_format:r.reasoning_format,skip_chat_parsing:r.skip_chat_parsing,prefill_assistant:r.prefill_assistant}),!G.success&&!G.n_rpc_workers)throw new x("Failed to load model","load_error")}catch(E){throw yield K(),E}if(!G.success){this.logger().debug(`The model does not fit in one wasm instance, using ${G.n_rpc_workers} rpc workers`);let E=this.exitCount;if(yield K(),this.exitCount!==E+1)throw new x("exit() was called while the model was loading","load_error");return yield this.loadModel(h,Z(F({},r),{rpc_workers:G.n_rpc_workers}))}let I=Z(F({},G),{metadata:{}});for(let E=0;E<G.metadata_key.length;E++)I.metadata[G.metadata_key[E]]=G.metadata_val[E];this.seed=r.seed,this.bosToken=I.token_bos,this.eosToken=I.token_eos,this.eotToken=I.token_eot,this.useEmbeddings=!!r.embeddings,this.useRerank=r.pooling_type=="rank",this.metadata={hparams:{nVocab:I.n_vocab,nCtxTrain:I.n_ctx_train,nEmbd:I.n_embd,nLayer:I.n_layer},meta:I.metadata},this.hasEncoder=!!I.has_encoder,this.decoderStartToken=I.token_decoder_start,this.addBosToken=I.add_bos_token,this.addEosToken=I.add_eos_token,this.chatTemplate=I.metadata["tokenizer.chat_template"],this.loadedContextInfo=I,this.eogTokens=new Set(I.list_tokens_eog),this.mediaMarker=I.media_marker,this.chatTemplateKwargs=(_=r.default_template_kwargs)!=null?_:{},this.logger().debug({loadedCtxInfo:I})})}getLoadedContextInfo(){if(this.checkModelLoaded(),!this.loadedContextInfo)throw new x("Loaded context info is not available");return F({},this.loadedContextInfo)}createEmbedding(t){return w(this,null,function*(){if(this.checkModelLoaded(),!this.useEmbeddings)throw new x("Embeddings is not enabled. Please set it via LoadModelParams.embeddings");if(t.embd_normalize!==void 0&&(!Number.isInteger(t.embd_normalize)||t.embd_normalize<-1))throw new x("embd_normalize must be an integer >= -1","inference_error");let{input:n,files:r}=this.prepareEmbeddingInput(t.input),s=yield this.proxy.wllamaAction("embedding",{_name:"embd_req",data_json:JSON.stringify(Z(F({},t),{input:n})),files:r.map(a=>new Uint8Array(a))});if(!s.success)throw new x(s.message||"Model failed to start inference","inference_error");return yield this.getResponse(t,!1,s.req_id)})}createRerank(t){return w(this,null,function*(){var n,r;if(this.checkModelLoaded(),!this.useEmbeddings||!this.useRerank)throw new x("Rerank is not enabled. Please set it via LoadModelParams: embeddings = true and pooling_type = rank");let s=(n=t.top_n)!=null?n:t.documents.length,a=0,o=[];for(let i=0;i<t.documents.length;i++){let c=yield this.proxy.wllamaAction("rerank",{_name:"rrnk_req",data_json:JSON.stringify({query:t.query,document:t.documents[i]})});if(!c.success)throw new x("Model failed to start reranking","inference_error");let{score:l,tokens_evaluated:d}=yield this.getSingleResult(c.req_id,"reranking");a+=d,o.push({index:i,score:l})}return o.sort((i,c)=>c.score-i.score),{model:(r=this.getModelMetadata().meta["general.name"])!=null?r:"",object:"list",usage:{prompt_tokens:a,total_tokens:a},results:o.slice(0,s).map(({index:i,score:c})=>({index:i,relevance_score:c}))}})}createSystemOne(t){return w(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("systemone",{_name:"sys1_req",data_json:JSON.stringify(t)});if(!n.success)throw new x("Model failed to start systemone","inference_error");return yield this.getSingleResult(n.req_id,"systemone")})}createSpeech(t){return w(this,null,function*(){this.checkModelLoaded();let n=this.getSpeechChunks(t,this.proxy);if(t.stream)return n;try{for(var r=On(n),s,a,o;s=!(a=yield r.next()).done;s=!1){let i=a.value;if(i.final)return{audio:i.audio,sample_rate:i.sample_rate}}}catch(i){o=[i]}finally{try{s&&(a=r.return)&&(yield a.call(r))}finally{if(o)throw o[0]}}throw new x("No speech result received","inference_error")})}createTranscription(t){return w(this,null,function*(){if(this.checkModelLoaded(),!this.supportInputModality("audio"))throw new x("Audio input is not supported by the loaded model","inference_error");if(t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(Z(F({},t),{stream:!1}))})}createRealtimeSession(){return w(this,arguments,function*(t={}){this.checkModelLoaded();let n=this.seed!==void 0?{seed:this.seed}:{},r=yield this.proxy.wllamaAction("realtime_start",{_name:"rtst_req",data_json:JSON.stringify(F(F({},n),t))});if(!r.success)throw new x(r.message||"Model failed to start realtime session","inference_error");return new ba(this.proxy,r.req_id)})}createChatCompletion(t){return w(this,null,function*(){var n;if(Object.keys(this.chatTemplateKwargs).length>0&&(t=Z(F({},t),{chat_template_kwargs:F(F({},this.chatTemplateKwargs),(n=t.chat_template_kwargs)!=null?n:{})})),t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(Z(F({},t),{stream:!1}))})}createCompletion(t){return w(this,null,function*(){if(t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(Z(F({},t),{stream:!1}))})}createCompletionImpl(t){return w(this,null,function*(){this.checkModelLoaded();let n=!!t.stream,r=!!t.messages,s=!!t.file,a={};this.seed!==void 0&&(a.seed=this.seed);let o=[];if(s){let c=t,{file:l}=c,d=gn(c,["file"]);o=[l];let f={};for(let p of["stream","max_tokens","temperature"])d[p]!==void 0&&(f[p]=String(d[p]));t=F(F({},d),f)}if(r){let c=this.prepareMultimodalInput(t);t=c.params,o=c.files}let i=yield this.proxy.wllamaAction("completion",{_name:"cmpl_req",is_chat:r,is_asr:s,data_json:JSON.stringify(F(F({},t),a)),files:o.map(c=>new Uint8Array(c))});if(!i.success)throw new x("Model failed to start inference","inference_error");return yield this.getResponse(t,n,i.req_id)})}createCompletionGenerator(t){return new Promise(n=>{let r=Qs(s=>{this.createCompletionImpl(Z(F({},t),{onData:a=>s(a)})).then(()=>s(void 0,!0)).catch(a=>s(void 0,!1,a))});n(r())})}supportInputModality(t){if(this.checkModelLoaded(),t==="image")return!!this.loadedContextInfo.has_image_input;if(t==="audio")return!!this.loadedContextInfo.has_audio_input;if(t==="video")return!!this.loadedContextInfo.has_video_input;throw new x("Unsupported modality: "+t,"unknown_error")}saveSlotState(t=0){return w(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("slot_save",{_name:"slsv_req",id_slot:t});if(!n.success)throw new x(n.message||"Failed to save slot state","inference_error");return n.data})}restoreSlotState(t,n=0){return w(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("slot_restore",{_name:"slrs_req",id_slot:n,data:t});if(!r.success)throw new x(r.message||"Failed to restore slot state","inference_error");return r.n_tokens})}tokenize(t){return w(this,arguments,function*(n,r={}){var s,a,o;this.checkModelLoaded();let i=yield this.proxy.wllamaAction("tokenize",{_name:"tokn_req",data_json:JSON.stringify({content:n,add_special:(s=r.addSpecial)!=null?s:!1,parse_special:(a=r.parseSpecial)!=null?a:!0,with_pieces:(o=r.withPieces)!=null?o:!1})});return JSON.parse(i.data_json).tokens})}detokenize(t){return w(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("detokenize",{_name:"dtkn_req",data_json:JSON.stringify({tokens:t})});return JSON.parse(n.data_json).content})}exit(){return w(this,null,function*(){this.exitCount++;let t=this.proxy,n=this.rpcWorkers;this.proxy=null,this.rpcWorkers=[],yield t?.wllamaExit();for(let r of n)yield r.wllamaExit()})}pickRpcWorkers(t,n){if(t.rpc_workers!==void 0){let r=t.rpc_workers;if(!Number.isInteger(r)||r<0||r>Sn)throw new x(`rpc_workers must be an integer from 0 to ${Sn}`,"load_error");if(t.rpc_workers>0&&!this.useMultiThread)throw new x("rpc_workers needs multi-thread, see the Cross-Origin headers in README","load_error");if(t.rpc_workers>0&&!st(n.compat))throw new x(Bt.RPC_NEEDS_ASYNC_READ,"load_error");return t.rpc_workers}return 0}autoRpcMemMax(t,n){let r=t.reduce((s,a)=>s+a.blob.size,0);if(!(r<$n.autoMinSize)){if(!st(n.compat)){if(r>=Dn.maxFileSize)throw new x(Bt.RPC_NEEDS_ASYNC_READ,"load_error");return}return this.useMultiThread?$n.mainMemMax:void 0}}startRpcWorkers(t,n,r){return w(this,null,function*(){var s;if(t<=0)return;let a=16*1024*1024,o=64,i=this.useMultiThread?this.nbThreads:0,c=[];for(let d=0;d<t;d++){let f=5001+d,p=new SharedArrayBuffer(o+2*a),g=new Ct(Z(F({},n),{noWebGPU:!0}),i,(s=this.config.suppressNativeLog)!=null?s:!1,this.logger());this.rpcWorkers.push(g),r.push(g),yield g.moduleInit([],{env:{},channels:[{port:f,sab:p,role:"server"}]}),yield g.rpcServe(f,Math.max(i,1)),c.push({port:f,sab:p,role:"client"})}return{env:{WLLAMA_RPC_SERVERS:c.map(d=>`127.0.0.1:${d.port}`).join(",")},channels:c}})}testBackendOps(){return w(this,arguments,function*(t=[]){var n;if(!this.pathConfig.default)throw new x('"default" is missing from pathConfig',"load_error");if(!(yield kn()))throw new x("Multi-threading is required to run backend ops tests, but it is not supported in the current environment.");let r=new Ct(this.getWorkerResources(),0,(n=this.config.suppressNativeLog)!=null?n:!1,this.logger());try{yield r.moduleInit([]);let s=yield r.wllamaStart();if(!s.success)throw new x(`Error while calling start function, result = ${s}`);let a=yield r.wllamaAction("test_backend_ops",{_name:"tbop_req",args:["test-backend-ops",...t]});return{retcode:a.retcode,success:a.success}}finally{yield r.wllamaExit()}})}_getDebugInfo(){return w(this,null,function*(){return this.checkModelLoaded(),yield this.proxy.wllamaDebug()})}jsonDecode(t){try{return JSON.parse(t)}catch{throw this.logger().error("Failed to parse JSON:",t),new x("Failed to parse model output","inference_error")}}replaceMedia(t,n){return t.map(r=>{if(r.type==="text")return r;if(!this.mediaMarker)throw new x("Media marker is undefined","inference_error");return n.push(r.data),{type:"text",text:this.mediaMarker}})}prepareMultimodalInput(t){let n=t.messages,r=[],s=[];for(let a of n)Array.isArray(a.content)?r.push(Z(F({},a),{content:this.replaceMedia(a.content,s)})):r.push(a);return{params:Z(F({},t),{messages:r}),files:s}}prepareEmbeddingInput(t){let n=[],r=i=>typeof i=="object"&&i!==null&&"type"in i&&(i.type==="text"||i.type==="image"),s=i=>Array.isArray(i)&&i.length>0&&i.every(r),a=i=>{if(i.some(l=>l.type==="text"&&typeof l.text!="string"))throw new x('Text input must contain a string in "text"',"inference_error");let c=this.replaceMedia(i,n).map(l=>l.text).join("");if(c.length===0)throw new x("Input content cannot be empty","inference_error");return c},o=t;if(s(t)?o=a(t):Array.isArray(t)&&t.length>0&&t.every(s)&&(o=t.map(a)),n.length>0&&!this.supportInputModality("image"))throw new x("Image input is not supported by the loaded model","inference_error");return{input:o,files:n}}cancelRequest(t){return w(this,null,function*(){try{yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:t})}catch(n){this.logger().warn("Failed to cancel request",t,n)}})}getSpeechChunks(t,n){return Gt(this,null,function*(){let r=t,{speaker_ref:s,abortSignal:a}=r,o=gn(r,["speaker_ref","abortSignal"]);if(a?.aborted)throw new rt;if(this.proxy!==n)throw new x("The model of this speech stream is not loaded anymore","inference_error");let i=this.seed!==void 0?{seed:this.seed}:{},c=yield new xe(n.wllamaAction("tts",{_name:"tts__req",data_json:JSON.stringify(F(F({},i),o)),files:s?[new Uint8Array(s)]:[]}));if(!c.success)throw new x(c.message||"Model failed to start speech generation","inference_error");let l=c.req_id,d=()=>w(this,null,function*(){this.proxy===n&&(yield this.cancelRequest(l))}),f=()=>void d();a?.addEventListener("abort",f,{once:!0});let p=!1;try{for(;;){if(a?.aborted)throw new rt;let g=yield new xe(n.wllamaAction("get_result",{_name:"gres_req",req_id:l}));if(a?.aborted)throw new rt;if(p=!g.has_more,g.data_json){let m=this.jsonDecode(g.data_json);if(g.is_error)throw new x(m.message||"Unknown speech error","inference_error");yield{audio:g.data_raw.slice().buffer,sample_rate:m.sample_rate,final:m.final}}if(p)return}}finally{a?.removeEventListener("abort",f),p||(yield new xe(d()))}})}getSingleResult(t,n){return w(this,null,function*(){let r=!1;try{for(;;){let s=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:t}),a=s.data_json;if(a&&a.length>0){if(s.is_error){let o=this.jsonDecode(a);throw new x(o.message||`Unknown ${n} error`,"inference_error")}return r=!0,this.jsonDecode(a)}if(!s.has_more){r=!0;break}}throw new x(`No ${n} result received`,"inference_error")}finally{r||(yield this.cancelRequest(t))}})}getResponse(t,n,r){return w(this,null,function*(){var s,a;let o=null,i=!1;try{for(;;){if((s=t.abortSignal)!=null&&s.aborted)throw new rt;let c=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:r}),l=c.data_json;if(!l||l.length===0){if(c.has_more)continue;i=!0;break}if(l=="null")continue;let d=this.jsonDecode(l);if(o=d,c.is_error)throw this.logger().error("Model returned an error:",d),new x(d.message||"Unknown inference error","inference_error");if(n){Array.isArray(d)||(d=[d]);for(let f of d)(a=t.onData)==null||a.call(t,f),o=f}if(!c.has_more){i=!0;break}}}finally{i||(yield this.cancelRequest(r))}return o})}checkWasmVersion(t){return w(this,null,function*(){let n=s=>s?.split("-").pop();if(n(t)===n(Ft))return;let r=`wasm file version (${t??"unknown"}) does not match the expected version (${Ft})`;if(this.config.skipVersionCheck){this.logger().warn(r);return}throw yield this.exit(),new x(`${r}. Use the wasm file from the same release, or set skipVersionCheck to ignore this error`,"version_mismatch")})}getWorkerResources(){let t={wasmPath:bn(this.pathConfig.default),compat:!1};return(Tt()?!Vn():Xs())&&(this.compat?(this.compat.wasm===Pn.wasm&&(this.logger().warn("Compatibility mode is activated, using resources from CDN. To use local resources, please refer to @wllama/wllama-compat package."),this.logger().warn("IMPORTANT: Performance will be significantly degraded in compatibility mode.")),t.wasmPath=bn(this.compat.wasm),t.jsPath=this.compat.worker,t.compat=!0):this.logger().warn("Not using compat mode, the browser does not support JSPI or wasm relaxed SIMD: WebGPU and models over 4GB are disabled")),Tt()&&!ot()&&this.logger().warn('This version of Firefox does not support JSPI, WebGPU and models over 4GB are disabled. Consider updating it, or enabling "javascript.options.wasm_js_promise_integration" in "about:config".'),t}};v(ar,"RPC_NEEDS_ASYNC_READ","The model does not fit in one wasm instance (4GB): rpc workers need a browser with JSPI, or the compat build (see setCompat)");var or=ar;var _a={default:"https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm/wllama.wasm"};var ir=_a;var cr={id:"qwen3.5-0.8b",name:"Qwen3.5 0.8B",repo:"unsloth/Qwen3.5-0.8B-GGUF",file:"Qwen3.5-0.8B-Q4_K_M.gguf",sizeMB:533},dr={id:"qwen3.5-2b",name:"Qwen3.5 2B",repo:"unsloth/Qwen3.5-2B-GGUF",file:"Qwen3.5-2B-Q4_K_M.gguf",sizeMB:1281};function lt(){return typeof navigator<"u"&&!!navigator.gpu}async function Yt(){try{return(await new Jt().list()).map(t=>t.metadata&&t.metadata.originalURL||t.name||"")}catch{return[]}}async function ur(e,t){return(t||await Yt()).some(n=>n.includes(e.file))}var lr=!1;async function va(){if(!lr){lr=!0;try{navigator.storage&&navigator.storage.persist&&!await navigator.storage.persisted()&&await navigator.storage.persist()}catch{}}}async function hr(e,t={},n){va();let r=new or(ir,{logger:sr,parallelDownloads:3});return await r.loadModelFromHF({repo:e.repo,file:e.file},{...t,progressCallback:({loaded:s,total:a})=>n&&n(s,a)}),r}var Kt="neural-lander:prompts",fe={system:`You tune the weights of a tiny neural network that flies a lunar lander. Nothing else trains it: after each round of {flightsPerRound} flights you change up to {maxEdits} weights, and the next round shows whether the reward (the average score, up to {maxScore}) went up.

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
{rewardTest}`},fr={system:{flightsPerRound:"flights per round",maxEdits:"edits allowed",maxStep:"largest change per weight",revertRule:"whether worse rounds are undone for the model",testRule:"whether answers are tested on the same courses before they are flown",gravity:"gravity, m/s\xB2",thrust:"full-throttle push, m/s\xB2",turnRate:"rad/s at turn \xB11",safeVy:"safe falling speed",safeVx:"safe sideways speed",safeTilt:"safe tilt, degrees",maxScore:"best possible score",scoring:"how the score is made, one line per part",inputs:"the inputs and what they mean",hidden:"hidden neuron names, e.g. a1..a8",wiring:"which layer reads which",outputs:"the outputs and what they do"},round:{round:"round number",flights:"flights in the round",avg:"average score (the reward)",maxScore:"best possible score",landed:"safe landings",prevReward:"last round's reward and the change (with a leading ;), or nothing",best:"best average so far (with a leading ;), or nothing",lastEdit:"the last edit, the reward before and after, and which parts moved",ledger:"every weight changed so far, the reward change after each change, and which direction paid off",rewardTest:"every weight moved alone (up and down, five sizes), the courses re-flown: the reward each move earns and on how many flights it is better or worse, best first, with the best pairs of moves flown together",effects:"which weights to raise or lower to change thrust or turn, strongest first",scorecard:"each dimension (air time, closest approach, end distance, speeds, tilt, fuel, points) vs last and best round",flightTable:"one row per flight with every dimension and its points",blockers:"how many flights each safe limit stopped (tilt, falling, pad, sideways), in priority order",scores:"each flight's score on one line: #1 31, #2 17, ...",results:"one line per flight: outcome, score, and what blocked a landing against the safe limits",worst:"number of the worst flight",trace:"the worst flight's inputs and outputs, once a second",sensitivity:"how each output moves when each input rises by 0.1",history:"your last six edits, the score after each and which dimensions got better or worse",weights:"the full weight table",maxEdits:"edits allowed",maxStep:"largest change per weight"}};function Vt(e,t){return e.replace(/\{(\w+)\}/g,(n,r)=>r in t?String(t[r]):n)}function mr(){try{let e=JSON.parse(localStorage.getItem(Kt));if(e&&typeof e.system=="string"&&typeof e.round=="string")return e}catch{}return{...fe}}function Qt(e){try{e.system===fe.system&&e.round===fe.round?localStorage.removeItem(Kt):localStorage.setItem(Kt,JSON.stringify(e))}catch{}}var We=e=>e.system===fe.system&&e.round===fe.round;var ct=[{id:"score",label:"score",better:"higher",tol:1,get:e=>e.score,show:e=>`${e.toFixed(1)} of ${ke}`},{id:"landed",label:"landed on the pad",better:"higher",tol:.01,get:e=>e.outcome==="landed"?1:0,share:!0},{id:"air",label:"time in the air",better:"higher",tol:.2,get:e=>e.t,unit:"s",part:"air"},{id:"closest",label:"closest the feet came to the pad",better:"lower",tol:2,get:e=>e.closest,unit:"m",part:"near"},{id:"endDist",short:"end distance",label:"distance from the pad at the end",better:"lower",tol:2,get:e=>e.endDist,unit:"m"},{id:"speed",label:"speed at the end",better:"lower",tol:.5,get:e=>e.speed,unit:"m/s",part:"speed",note:"points only on touchdown"},{id:"vy",short:"fall speed",label:"falling speed at the end",better:"lower",tol:.5,get:e=>Math.max(0,-e.vy),unit:"m/s",safe:M.safe.vy,sub:!0},{id:"vx",short:"side speed",label:"sideways speed at the end",better:"lower",tol:.5,get:e=>Math.abs(e.vx),unit:"m/s",safe:M.safe.vx,sub:!0},{id:"tilt",label:"tilt at the end",better:"lower",tol:1,get:e=>Math.abs(te(e.ang)),unit:"\xB0",part:"tilt",safe:te(M.safe.ang),note:"points only on touchdown"},{id:"fuel",label:"fuel left",better:"higher",tol:.03,get:e=>e.fuel,part:"fuel",note:"points only on a landing",digits:2}],gr={air:ce.air,near:ce.near,speed:ce.speed,tilt:ce.tilt,landed:ce.landed,fuel:ce.fuel};function je(e){let t=e.length,n={},r={};for(let s of ct)n[s.id]=pr(e.reduce((a,o)=>a+s.get(o),0)/t,2);for(let s in gr)r[s]=pr(e.reduce((a,o)=>a+(o.parts&&o.parts[s]||0),0)/t,1);return{n:t,values:n,parts:r}}var pr=(e,t)=>Math.round(e*10**t)/10**t;function Xt(e,t,n){if(t==null||n==null)return null;let r=n-t;return Math.abs(r)<e.tol?"same":e.better==="higher"==r>0?"better":"worse"}function Se(e,t,n){return t==null?"?":e.share?`${Math.round(t*n)} of ${n}`:e.show?e.show(t):`${t.toFixed(e.digits??(e.unit==="m"||e.unit==="\xB0"?0:1))}${e.unit?e.unit==="\xB0"?"\xB0":` ${e.unit}`:""}`}function wr(e,t,n,r){let s=ct.map(a=>{let o=e.values[a.id],i=`${a.sub?"  - ":"- "}${a.label} (${a.better} is better${a.safe!=null?`, safe under ${a.safe}${a.unit==="\xB0"?"\xB0":""}`:""}): ${Se(a,o,e.n)}`;if(a.part&&(i+=`, ${e.parts[a.part].toFixed(1)} of ${gr[a.part]} points${a.note?` (${a.note})`:""}`),t){let c=Xt(a,t.values[a.id],o);i+=`. Last round ${Se(a,t.values[a.id],t.n)}: ${c==="same"?"about the same":c.toUpperCase()}`}return n&&n!==t&&(i+=`. Best round (${r}): ${Se(a,n.values[a.id],n.n)}`),`${i}.`});if(s.push(`- landing bonus: ${e.parts.landed.toFixed(1)} of ${ce.landed} points.`),t){let a=dt(t,e);s.push(`Compared with last round: ${a||"nothing changed much"}.`)}else s.push("There is no earlier round to compare with yet.");return s.join(`
`)}function dt(e,t,n=!1){let r=[],s=[];for(let a of ct){if(a.id==="score")continue;let o=Xt(a,e.values[a.id],t.values[a.id]);if(o!=="better"&&o!=="worse")continue;let i=`${n?a.short||a.id:a.label} ${Se(a,e.values[a.id],e.n)}\u2192${Se(a,t.values[a.id],t.n)}`;(o==="better"?r:s).push(i)}return[r.length?`better: ${r.join(", ")}`:"",s.length?`worse: ${s.join(", ")}`:""].filter(Boolean).join("; ")}function yr(e,t){let n=[];for(let r of ct){if(r.id==="score"||r.sub)continue;let s=Xt(r,e.values[r.id],t.values[r.id]);(s==="better"||s==="worse")&&n.push({id:r.id,w:s,text:`${r.short||r.id} ${Se(r,e.values[r.id],e.n)}\u2192${Se(r,t.values[r.id],t.n)}`})}return n}function br(e){let t="flight  outcome    air_s closest_m end_m speed  fall  side tilt  fuel | pts: air near speed tilt land fuel = score",n=e.map((r,s)=>{let a=r.parts;return[`#${s+1}`.padEnd(7),r.outcome.padEnd(9),r.t.toFixed(1).padStart(6),String(r.closest).padStart(9),String(r.endDist).padStart(5),r.speed.toFixed(1).padStart(5),Math.max(0,-r.vy).toFixed(1).padStart(5),Math.abs(r.vx).toFixed(1).padStart(5),`${Math.abs(te(r.ang))}\xB0`.padStart(4),r.fuel.toFixed(2).padStart(5),"|     ",a.air.toFixed(1).padStart(4),a.near.toFixed(1).padStart(4),a.speed.toFixed(1).padStart(5),a.tilt.toFixed(1).padStart(4),String(a.landed).padStart(4),a.fuel.toFixed(1).padStart(4),`= ${r.score}`].join(" ")});return[t,...n].join(`
`)}function _r(e){let t=e.length,n=a=>e.filter(a).length,r=a=>a.outcome!=="landed"&&a.outcome!=="lost"&&a.outcome!=="timeout",s=[[n(a=>r(a)&&Math.abs(a.ang)>M.safe.ang),`tilted over ${te(M.safe.ang)}\xB0`],[n(a=>r(a)&&-a.vy>M.safe.vy),`falling faster than ${M.safe.vy} m/s`],[n(a=>r(a)&&Math.abs(a.off)>M.padW/2),"off the pad"],[n(a=>r(a)&&Math.abs(a.vx)>M.safe.vx),`sideways faster than ${M.safe.vx} m/s`],[n(a=>a.outcome==="lost"),"flew off the screen"],[n(a=>a.outcome==="timeout"),"never touched down"]].filter(([a])=>a>0).map(([a,o])=>`${o} ${a}/${t}`);return s.length?s.join(", "):"nothing, every flight landed"}function vr(e,t){let n=`#${t+1} ${e.outcome}`,r=`${e.t.toFixed(1)} s, score ${e.score}`;if(e.outcome==="landed")return`${n} at ${r}: a safe landing, fuel left ${e.fuel.toFixed(2)}.`;if(e.outcome==="lost"||e.outcome==="timeout"){let g=e.outcome==="lost"?e.why:"hovered until the time ran out";return`${n} at ${r}: ${g}; it came within ${e.closest} m of the pad and never touched down, so no touchdown points.`}let s=Math.abs(e.off)<=M.padW/2,a=Math.max(0,-e.vy),o=Math.abs(e.vx),i=Math.abs(te(e.ang)),c=te(M.safe.ang),l=[{bad:a>M.safe.vy,text:`falling speed ${a.toFixed(1)} m/s (limit ${M.safe.vy})`,ok:`falling ${a.toFixed(1)} ok`},{bad:o>M.safe.vx,text:`sideways speed ${o.toFixed(1)} m/s (limit ${M.safe.vx})`,ok:`sideways ${o.toFixed(1)} ok`},{bad:Math.abs(e.ang)>M.safe.ang,text:`tilt ${i}\xB0 (limit ${c}\xB0)`,ok:`tilt ${i}\xB0 ok`},{bad:!s,text:`${Math.abs(e.off)} m ${e.off<0?"left":"right"} of the pad`,ok:"on the pad"}],d=l.filter(g=>g.bad),f=l.filter(g=>!g.bad),p=s?"on the pad":`${Math.abs(e.off)} m ${e.off<0?"left":"right"} of the pad`;return`${n} ${p} at ${r}: ${d.length===1?"only ":""}${d.map(g=>g.text).join(", ")} blocked a landing${f.length?`; ${f.map(g=>g.ok).join(", ")}`:""}.`}var be=[{...dr,note:"the experiment: smarter, needs a fast machine"},{...cr,note:"smaller and faster, for slower machines"}];function ka(e,t,n={}){let r=ce;return{gravity:M.g,thrust:M.thrust,turnRate:M.turnRate,safeVy:M.safe.vy,safeVx:M.safe.vx,safeTilt:te(M.safe.ang),maxScore:ke,scoring:[`- time in the air: up to ${r.air} (full marks for staying up ${M.maxT} s)`,`- closest the feet ever came to the middle of the pad: up to ${r.near} (0 at ${r.nearRange} m or more)`,`- on touchdown: up to ${r.speed} for touching down slowly and up to ${r.tilt} for being upright`,`- a safe landing on the pad: +${r.landed}, plus up to ${r.fuel} for fuel left`,`Leaving the screen ends the flight. Hovering until ${M.maxT} s gets the air and closeness points but nothing for touchdown.`].join(`
`),inputs:de.map(s=>`  ${s.id.padEnd(6)} ${s.desc}`).join(`
`),hidden:e.hidden.map((s,a)=>`${"abc"[a]}1..${"abc"[a]}${s}`).join(", then "),wiring:e.hidden.length>1?`Layer a reads the inputs; ${e.hidden.slice(1).map((s,a)=>`layer ${"bc"[a]} reads layer ${"ab"[a]}`).join(", ")}; the outputs read the last hidden layer.`:"Layer a reads the inputs; the outputs read layer a.",outputs:pe.map(s=>`  ${s.id.padEnd(6)} ${s.desc}`).join(`
`),maxEdits:t,...n}}var qe=(e,t=1)=>(e>=0?"+":"")+e.toFixed(t),kr=e=>e>1?"better":e<-1?"worse":"about the same";function xa(e){let t=[...e].reverse().find(a=>!a.reset&&a.edits&&a.edits.length);if(!t)return"You have not changed any weights yet. This is your first move.";let n=t.edits.map(a=>`${a.name} ${D(a.from)}\u2192${D(a.to)}`).join(", ");if(t.after==null)return`Round ${t.round}: you changed ${n}. Its reward is not known yet.`;let r=t.after-t.before,s=t.beforeStats&&t.afterStats?dt(t.beforeStats,t.afterStats,!0):"";return`Round ${t.round}: you changed ${n}.
Reward ${t.before.toFixed(1)} \u2192 ${t.after.toFixed(1)} (${qe(r)}, ${kr(r)}).${s?`
Parts of the reward: ${s}.`:""}${t.reverted?`
It scored below the best round, so the weights were put back to the best weights (shown below).`:""}`}function Sa(e,t,n=14){let r=new Map;for(let i of e){if(i.reset){r.clear();continue}if(!i.edits||!i.edits.length||i.after==null)continue;let c=i.after-i.before;for(let l of i.edits)r.has(l.name)||r.set(l.name,[]),r.get(l.name).push({round:i.round,from:l.from,to:l.to,dr:c,k:i.edits.length,own:l.credit,undone:!!i.reverted})}if(!r.size)return"Empty: no change has been scored yet.";let s=new Map;for(let i of e){if(i.reset){s.clear();continue}if(!(!i.edits||i.after==null||i.after>=i.before-1))for(let c of i.edits){if(c.credit>.05)continue;let l=`${c.name} \u2192 ${D(c.to)}`;s.set(l,(s.get(l)||0)+1)}}let a=[...r.entries()].sort((i,c)=>c[1][c[1].length-1].round-i[1][i[1].length-1].round).slice(0,n).map(([i,c])=>{let l=c.reduce((m,y)=>m+Math.sign(y.to-y.from)*(y.own!=null?y.own:y.dr/y.k),0),d=l>2?"raising it has paid off":l<-2?"lowering it has paid off":"no clear effect yet",f=t.find(i),p=f?D(t.get(f)):"?",g=c.slice(-3).map(m=>`round ${m.round} ${D(m.from)}\u2192${D(m.to)}: reward ${qe(m.dr)}${m.k>1?` (with ${m.k-1} other${m.k>2?"s":""}${m.own!=null?`; this line's own share ${qe(m.own)}`:""})`:""}${m.undone?", undone":""}`).join("; ");return`${i} (now ${p}): ${g} \u2192 ${d}`}),o=[...s.entries()].slice(-12).map(([i,c])=>`${i}${c>1?` (${c} times)`:""}`);return a.join(`
`)+(o.length?`
Changes that lowered the reward, don't repeat them: ${o.join(", ")}.`:"")}var $a=e=>e.filter((t,n)=>e.findIndex(r=>r.name===t.name)===n),xr=5,Zt=(e,t=xr)=>e?[...$a(e.moves.filter(n=>n.gain>.05)),...e.combos||[]].sort((n,r)=>r.gain-n.gain).slice(0,t):[],Ma=(e,t)=>{if(e.length<2)return"";let n=e.filter((s,a)=>s>t[a]+.5).length,r=e.filter((s,a)=>s<t[a]-.5).length;return`, better on ${n} flights, worse on ${r}`};function Na(e,t=xr){if(!e)return"(not measured)";let n=o=>o.edits?`${o.edits.map(i=>`${i.name} = ${i.to.toFixed(2)}`).join(" and ")} (now ${o.edits.map(i=>D(i.from)).join(", ")})`:`${`${o.name} = ${o.to.toFixed(2)}`.padEnd(18)} (now ${D(o.from)})`,r=(o,i)=>`  ${`M${i+1}`.padEnd(3)} ${n(o)}: reward ${o.avg.toFixed(1)} (${qe(o.gain)}), landed ${o.landed}/${e.n}${Ma(o.scores,e.scores)}`,s=Zt(e,t),a=Math.max(...e.sizes);return[`Each move changed one weight, or two together, and re-flew the same ${e.n} courses (now ${e.base.toFixed(1)}, landed ${e.landed}/${e.n}).`,s.length?s.map((o,i)=>r(o,i)).join(`
`):`No move of one or two weights of up to ${a.toFixed(2)} raises the reward: try your own idea.`].join(`
`)}function Ea(e,t,n=14){let r=e.clone(),s=t.trace,a=s.map(l=>[...r.forward(l.inp)]),o=[];for(let l of r.all()){let d=r.get(l),f=r.layers[l.l],p=m=>{l.i<0?f.b[l.o]=m:f.w[l.o*f.nIn+l.i]=m};p(d+.5);let g=[0,0];s.forEach((m,y)=>{let _=r.forward(m.inp);g[0]+=(_[0]-a[y][0])/s.length,g[1]+=(_[1]-a[y][1])/s.length}),p(d),o.push({name:l.name,w0:d,d:g})}let i=Math.max(3,Math.ceil(n/4)),c=(l,d)=>[...o].sort((f,p)=>Math.abs(p.d[l])-Math.abs(f.d[l])).slice(0,i).map(f=>`${f.d[l]>0===d?"raise":"lower"} ${f.name} (strength ${Math.abs(f.d[l]).toFixed(3)})`).join(", ");return[`To RAISE thrust: ${c(0,!0)}.`,`To LOWER thrust: ${c(0,!1)}.`,`To turn more RIGHT (+): ${c(1,!0)}.`,`To turn more LEFT (-): ${c(1,!1)}.`].join(`
`)}function Aa(e,t){return vr(e,t)}function Ra(e){let t=e.trace,n=t.length<=10?t:Array.from({length:10},(o,i)=>t[Math.round(i*(t.length-1)/9)]),r=`${"t".padStart(4)} ${de.map(o=>o.id.padStart(5)).join(" ")} | thrust  turn`,s=n.map(o=>`${o.t.toFixed(0).padStart(4)} ${o.inp.map(i=>D(i).padStart(5)).join(" ")} | ${o.thrust.toFixed(2).padStart(6)} ${D(o.turn).padStart(5)}`),a=e.result;return s.push(`end: ${a.outcome} at ${a.t.toFixed(1)} s, vx ${a.vx.toFixed(1)}, vy ${a.vy.toFixed(1)}, angle ${te(a.ang)}\xB0, fuel ${a.fuel.toFixed(2)}`),[r,...s].join(`
`)}function Ta(e,t){let n=e.clone(),r=[`  input  ${pe.map(s=>s.id.padStart(7)).join(" ")}`];return de.forEach((s,a)=>{let o=pe.map(()=>0);for(let i of t.trace){let c=[...n.forward(i.inp)],l=i.inp.slice();l[a]+=.1,n.forward(l).forEach((f,p)=>{o[p]+=(f-c[p])/t.trace.length})}r.push(`  ${s.id.padEnd(6)} ${o.map(i=>(i>=0?"+":"")+i.toFixed(3)).map(i=>i.padStart(7)).join(" ")}`)}),r.join(`
`)}function Fa(e){let t=e.filter(n=>!n.reset&&(n.edits.length||n.asked)).slice(-6);return t.length?t.map(n=>{if(!n.edits.length)return`round ${n.round}: every value you wrote was already the current value, so nothing changed`;let r=n.edits.map(o=>`${o.name} ${D(o.from)}\u2192${D(o.to)}`).join(", "),s=n.beforeStats&&n.afterStats?dt(n.beforeStats,n.afterStats,!0):"",a=n.after==null?"not flown yet":`average score ${n.before.toFixed(0)} \u2192 ${n.after.toFixed(0)} (${n.after>n.before+1?"better":n.after<n.before-1?"worse":"about the same"})${s?`; ${s}`:""}${n.reverted?", so it was undone":""}`;return`round ${n.round}: ${r}${n.note?` ("${n.note.slice(0,90)}")`:""} \u2192 ${a}`}).join(`
`):"None yet. This is your first edit."}function en(e){let{net:t,round:n,flights:r,history:s,best:a,maxEdits:o}=e,i=e.prompts||fe,c=r.map(_=>_.result),l=c.reduce((_,h)=>_+h.score,0)/c.length,d=je(c),f=a&&a.stats&&a.round!==n?a:null,p=r.reduce((_,h)=>h.result.score<_.result.score?h:_,r[0]),g={round:n,flights:c.length,avg:l.toFixed(1),maxScore:ke,landed:c.filter(_=>_.outcome==="landed").length,best:a?`; best average so far ${a.avg.toFixed(1)} in round ${a.round}`:"",results:c.map(Aa).join(`
`),blockers:_r(c),scores:c.map((_,h)=>`#${h+1} ${_.score}`).join(", "),scorecard:wr(d,e.prevStats||null,f&&f.stats,f&&f.round)+(a&&a.round===n?`
This round is the best so far.`:""),flightTable:br(c),worst:r.indexOf(p)+1,trace:Ra(p),sensitivity:Ta(t,p),history:Fa(s),lastEdit:xa(s),ledger:Sa(s,t),effects:Ea(t,p),rewardTest:Na(e.rewardTest),prevReward:e.prevAvg==null?"":`; last round ${e.prevAvg.toFixed(1)}, so ${qe(l-e.prevAvg)} (${kr(l-e.prevAvg)})`,weights:t.table(),maxEdits:o,maxStep:e.maxStep>0?e.maxStep.toFixed(2):"any amount"},m=ka(t,o,{flightsPerRound:c.length,maxStep:g.maxStep,revertRule:e.revert?"When a round scores below the best round, the weights are put back to the best weights for you, so a bad experiment costs only one round.":"Changes that make things worse are not undone for you: undo one yourself by writing its old value from the ledger.",testRule:e.tested?"Your answer is tested on the same courses before it is flown. If it would not raise the reward, you are told what it would score, per flight and per line, and asked again.":"New courses are flown every round, so your answer is not tested in advance: the reward test is measured on this round's courses only."}),y=Vt(i.round,g);return e.retryNote&&(y+=`

${e.retryNote}`),{system:Vt(i.system,m),user:y,avg:l,stats:d}}function Ca(e,t,n=0){let r=[],s=[];for(let o=0;o<e.layers.length;o++){let i=e.names(o+1).map(l=>JSON.stringify(l)).join(" | "),c=[...e.names(o),"bias"].map(l=>JSON.stringify(l)).join(" | ");r.push(`to${o} ::= ${i}`,`from${o} ::= ${c}`),s.push(`to${o} "." from${o}`)}return[`root ::= "THINK: " note "\\n" ${Array.from({length:t},(o,i)=>i===0?"edit":"edit?").join(" ")}`,"note ::= [^\\n=]{8,400}",n?'edit ::= (pick | name " = " num) "\\n"':'edit ::= name " = " num "\\n"',...n?[`pick ::= ${Array.from({length:n},(o,i)=>`"M${i+1}"`).join(" | ")}`]:[],`name ::= ${s.join(" | ")}`,'num ::= "-"? [0-3] "." [0-9] [0-9] | "-"? "4.00"',...r].join(`
`)}function Pa(e,t,n=[]){let r=(e.match(/THINK:\s*(.*)/)||[,""])[1].trim(),s=[],a=new Set;for(let o of e.matchAll(/^\s*M(\d+)\s*$/gm)){let i=n[Number(o[1])-1];if(i)for(let c of i.edits||[i])a.has(c.name)||(a.add(c.name),s.push({ref:t.find(c.name),name:c.name,to:c.to,pick:Number(o[1])}))}for(let o of e.matchAll(/^\s*([a-z]+\d*\.[a-z]+\d*)\s*=\s*(-?\d+(?:\.\d+)?)/gm)){let i=t.find(o[1]);!i||a.has(o[1])||(a.add(o[1]),s.push({ref:i,name:o[1],to:Number(o[2])}))}return{note:r,edits:s}}var ut=class{constructor(t){this.model=t,this.id=t.id,this.label=t.name,this.wllama=null}async load(t){this.wllama=await hr(this.model,{n_ctx:8192,reasoning:!1},t);let n=lt()?"WebGPU":this.wllama.isMultithread()?"CPU":"CPU, 1 thread";this.label=`${this.model.name} \xB7 ${n}`}async propose(t,n){let{system:r,user:s}=en(t),a=t.oneLine?1:t.maxEdits;n.prompt=`${r}

---

${s}`;let o="";return await this.wllama.createChatCompletion({messages:[{role:"system",content:r},{role:"user",content:s}],max_tokens:150+a*14,temperature:t.oneLine?1:.8,grammar:Ca(t.net,a,Zt(t.rewardTest).length),cache_prompt:!0,stream:!0,return_progress:!0,onData:i=>{i.prompt_progress&&(n.state="reading",n.read=i.prompt_progress.processed,n.total=i.prompt_progress.total);let c=i.choices&&i.choices[0]&&i.choices[0].delta;c&&c.content&&(o+=c.content,n.state="writing",n.text=o)}}),n.text=o,{raw:o,...Pa(o,t.net,Zt(t.rewardTest))}}};var L={amber:"#ffb000",green:"#7cff6b",pink:"#ff5c8a",ink:"#eadfc4",dim:"#9c927b",line:"#3a362d"},ht={landed:L.green,"off-pad":L.amber,crashed:L.pink,lost:"#7a8cff",timeout:L.dim};function nn(e){let t=devicePixelRatio||1,n=Math.max(1,Math.round(e.clientWidth*t)),r=Math.max(1,Math.round(e.clientHeight*t));return(e.width!==n||e.height!==r)&&(e.width=n,e.height=r),t}var Ia=(()=>{let e=Le(42);return Array.from({length:90},()=>[e(),e(),e()])})();function Mr(e,t){let n=nn(e),r=e.getContext("2d"),s=e.width,a=e.height;r.fillStyle="#07080c",r.fillRect(0,0,s,a);for(let[S,C,H]of Ia)r.fillStyle=`rgba(234,223,196,${.15+H*.4})`,r.fillRect(S*s,C*a*.8,n,n);let o=t.flight;if(!o)return;let i=o.sc,c=M.H+15,l=Math.min(s/M.W,a/c),d=(s-M.W*l)/2,f=a-(a-c*l)/2,p=S=>d+S*l,g=S=>f-S*l;r.beginPath(),r.moveTo(p(0),a);for(let[S,C]of i.pts)r.lineTo(p(S),g(C));r.lineTo(p(M.W),a),r.closePath(),r.fillStyle="#1d1b17",r.fill(),r.strokeStyle=L.dim,r.lineWidth=n,r.beginPath(),i.pts.forEach(([S,C],H)=>H?r.lineTo(p(S),g(C)):r.moveTo(p(S),g(C))),r.stroke();let m=i.padX-M.padW/2,y=i.padX+M.padW/2;r.strokeStyle=L.amber,r.lineWidth=3*n,r.beginPath(),r.moveTo(p(m),g(i.padY)),r.lineTo(p(y),g(i.padY)),r.stroke();let _=performance.now()/500%2<1;r.fillStyle=_?L.amber:"#5a4310";for(let S of[m,y])r.fillRect(p(S)-1.5*n,g(i.padY+6),3*n,6*l);r.lineWidth=1.2*n;for(let S of t.past)r.strokeStyle=ht[S.result.outcome]+"66",$r(r,S.path,p,g);r.strokeStyle="rgba(255,176,0,0.35)",$r(r,o.path,p,g),Ua(r,p(o.x),g(o.y),o.ang,l,o.result?0:o.thrust,o.result?0:o.turn,o.result&&o.result.outcome==="crashed",n),r.font=`${11*n}px ui-monospace, Menlo, monospace`,r.textBaseline="top";let h=10*n,b=8*n,k=15*n;if(r.fillStyle=L.amber,r.fillText(t.title||`ROUND ${t.round} \xB7 FLIGHT ${t.index}/${t.perRound}`,h,b),b+=k,r.fillStyle=L.ink,r.fillText(`t ${o.t.toFixed(1).padStart(4)} s   alt ${Math.max(0,o.alt()).toFixed(0).padStart(3)} m`,h,b),b+=k,r.fillText(`vx ${Sr(o.vx)}  vy ${Sr(o.vy)}  tilt ${te(o.ang)}\xB0`,h,b),b+=k,b+=2*n,tn(r,h,b,"fuel",o.fuel,L.ink,n),b+=k,tn(r,h,b,"thrust",o.thrust,L.amber,n),b+=k,tn(r,h,b,"turn",o.turn,L.green,n,!0),t.banner){let S=t.banner,C={landed:"LANDED","off-pad":"MISSED THE PAD",crashed:"CRASHED",lost:"LOST",timeout:"TIME OUT"}[S.outcome];r.font=`${11*n}px ui-monospace, Menlo, monospace`;let H=Math.min(s*.6,420*n),$=La(r,S.why,H),J=Math.max(...$.map(O=>r.measureText(O).width),160*n)+24*n,ee=(30+$.length*15)*n,Q=s/2-J/2,Y=a*.16;r.fillStyle="rgba(12,11,9,0.85)",r.fillRect(Q,Y,J,ee),r.strokeStyle=ht[S.outcome],r.lineWidth=n,r.strokeRect(Q+.5,Y+.5,J-1,ee-1),r.textAlign="center",r.fillStyle=L.ink,$.forEach((O,R)=>r.fillText(O,s/2,Y+(28+R*15)*n)),r.font=`bold ${15*n}px ui-monospace, Menlo, monospace`,r.fillStyle=ht[S.outcome],r.fillText(`${C}  ${S.score}`,s/2,Y+7*n),r.textAlign="left"}}function La(e,t,n){let r=[],s="";for(let a of t.split(" ")){let o=s?`${s} ${a}`:a;s&&e.measureText(o).width>n?(r.push(s),s=a):s=o}return s&&r.push(s),r}var Sr=e=>(e>=0?"+":"")+e.toFixed(1).padStart(4);function $r(e,t,n,r){if(!(t.length<2)){e.beginPath(),e.moveTo(n(t[0][0]),r(t[0][1]));for(let s=1;s<t.length;s++)e.lineTo(n(t[s][0]),r(t[s][1]));e.stroke()}}function tn(e,t,n,r,s,a,o,i=!1){let c=80*o,l=6*o,d=t+48*o;if(e.fillStyle=L.dim,e.fillText(r,t,n-2*o),e.fillStyle="#2a2720",e.fillRect(d,n,c,l),e.fillStyle=a,i){let f=d+c/2;e.fillRect(Math.min(f,f+s*c/2),n,Math.abs(s*c/2),l),e.fillStyle=L.dim,e.fillRect(f,n-o,o,l+2*o)}else e.fillRect(d,n,Math.max(0,Math.min(1,s))*c,l)}function Ua(e,t,n,r,s,a,o,i,c){e.save(),e.translate(t,n),e.rotate(r);let l=s;if(a>.02){let d=(4+a*14)*l*(.85+Math.random()*.3);e.fillStyle="rgba(255,176,0,0.85)",e.beginPath(),e.moveTo(-2.2*l,3*l),e.lineTo(2.2*l,3*l),e.lineTo(0,3*l+d),e.closePath(),e.fill(),e.fillStyle="rgba(255,240,200,0.9)",e.beginPath(),e.moveTo(-1*l,3*l),e.lineTo(1*l,3*l),e.lineTo(0,3*l+d*.5),e.closePath(),e.fill()}if(Math.abs(o)>.15){let d=o>0?-1:1;e.fillStyle=`rgba(234,223,196,${Math.min(.9,Math.abs(o))})`,e.beginPath(),e.arc(d*5.5*l,-4*l,(1+Math.abs(o)*1.6)*l,0,Math.PI*2),e.fill()}e.strokeStyle=i?L.pink:L.ink,e.fillStyle="#0c0b09",e.lineWidth=Math.max(1,1.2*c),e.beginPath(),e.moveTo(-4*l,2*l),e.lineTo(-4.5*l,-2.5*l),e.lineTo(-2*l,-6*l),e.lineTo(2*l,-6*l),e.lineTo(4.5*l,-2.5*l),e.lineTo(4*l,2*l),e.closePath(),e.fill(),e.stroke(),e.beginPath(),e.moveTo(-3*l,2*l),e.lineTo(-5.5*l,6*l),e.moveTo(-7*l,6*l),e.lineTo(-4*l,6*l),e.moveTo(3*l,2*l),e.lineTo(5.5*l,6*l),e.moveTo(4*l,6*l),e.lineTo(7*l,6*l),e.stroke(),e.fillStyle=i?L.pink:L.amber,e.fillRect(-1*l,-4.5*l,2*l,2*l),e.restore()}function Nr(e,t,n){let r=nn(e),s=e.getContext("2d"),a=e.width,o=e.height;s.clearRect(0,0,a,o);let i=t.sizes.length,c=34*r,l=46*r,d=10*r,f=_=>c+_*(a-c-l)/(i-1),p=t.sizes.map((_,h)=>Array.from({length:_},(b,k)=>({x:f(h),y:d+(k+.5)*(o-2*d)/_,l:h,k}))),g=[];t.layers.forEach((_,h)=>{for(let b=0;b<_.nOut;b++)for(let k=0;k<_.nIn;k++)g.push({a:p[h][k],b:p[h+1][b],w:_.w[b*_.nIn+k],name:`${t.names(h+1)[b]}.${t.names(h)[k]}`})});let m=(_,h)=>{let b=Math.min(1,Math.abs(_.w)/et);s.strokeStyle=h?L.amber:_.w>=0?`rgba(124,255,107,${.08+.8*b})`:`rgba(255,92,138,${.08+.8*b})`,s.lineWidth=(.4+2.8*b+(h?1:0))*r,s.beginPath(),s.moveTo(_.a.x,_.a.y),s.lineTo(_.b.x,_.b.y),s.stroke()};for(let _ of g)n.has(_.name)||m(_,!1);for(let _ of g)n.has(_.name)&&m(_,!0);let y=Math.max(3,Math.min(7,(o-2*d)/Math.max(...t.sizes)/2.6))*r;return s.font=`${10*r}px ui-monospace, Menlo, monospace`,s.textBaseline="middle",p.forEach((_,h)=>_.forEach(b=>{let k=t.acts[h][b.k],S=Math.max(-1,Math.min(1,h===i-1&&b.k===0?k*2-1:k));s.fillStyle=S>=0?`rgba(255,176,0,${.15+.85*S})`:`rgba(122,140,255,${.15-.85*S})`,s.strokeStyle=[...n].some(C=>C.startsWith(t.names(h)[b.k]+".bias"))?L.amber:L.dim,s.lineWidth=r,s.beginPath(),s.arc(b.x,b.y,y,0,Math.PI*2),s.fill(),s.stroke(),b.name=t.names(h)[b.k],b.r=y,h===0&&(s.fillStyle=L.dim,s.textAlign="right",s.fillText(b.name,b.x-y-3*r,b.y)),h===i-1&&(s.fillStyle=L.ink,s.textAlign="left",s.fillText(b.name,b.x+y+3*r,b.y))})),s.textAlign="left",{nodes:p.flat(),edges:g,dpr:r}}function Er(e,t,n){let r=null,s=6*e.dpr;for(let a of e.nodes){let o=Math.hypot(a.x-t,a.y-n)-a.r;o<s&&(s=o,r={node:a})}if(r)return r;s=4*e.dpr;for(let a of e.edges){let o=a.b.x-a.a.x,i=a.b.y-a.a.y,c=Math.max(0,Math.min(1,((t-a.a.x)*o+(n-a.a.y)*i)/(o*o+i*i))),l=Math.hypot(a.a.x+c*o-t,a.a.y+c*i-n);l<s&&(s=l,r={edge:a})}return r}function Ar(e,t,n,r){let s=nn(e),a=e.getContext("2d"),o=e.width,i=e.height;a.clearRect(0,0,o,i);let c=26*s,l=4*s,d=4*s,f=Math.max(t.length,30),p=t.length?t[0].i:0,g=h=>c+(h-p+.5)/f*(o-c-4*s),m=h=>i-l-Math.max(0,h)/ke*(i-l-d);a.font=`${9*s}px ui-monospace, Menlo, monospace`,a.textBaseline="middle";for(let h of[0,50,100,150,200])a.strokeStyle=L.line,a.lineWidth=s,a.beginPath(),a.moveTo(c,m(h)),a.lineTo(o,m(h)),a.stroke(),a.fillStyle=L.dim,a.fillText(String(h),2*s,m(h));r&&(a.setLineDash([3*s,3*s]),a.strokeStyle=L.green+"88",a.beginPath(),a.moveTo(c,m(r.avg)),a.lineTo(o,m(r.avg)),a.stroke(),a.setLineDash([])),a.strokeStyle=L.amber,a.lineWidth=1.5*s,a.beginPath();let y=!1;for(let h of n){if(h.to<p)continue;let b=g(Math.max(p,h.from)-.5),k=g(h.to+.5);y?a.lineTo(b,m(h.avg)):(a.moveTo(b,m(h.avg)),y=!0),a.lineTo(k,m(h.avg))}a.stroke();for(let h of n)h.from<=p||!h.edited||(a.fillStyle=h.reverted?L.pink:L.amber,a.fillRect(g(h.from-.5)-s/2,i-l-6*s,s,6*s));let _=Math.max(1.5,Math.min(3,o/f/3))*s;for(let h of t)a.fillStyle=ht[h.o],a.beginPath(),a.arc(g(h.i),m(h.s),_,0,Math.PI*2),a.fill()}var Rr="neural-lander:models";function ze(){try{let e=JSON.parse(localStorage.getItem(Rr));if(Array.isArray(e))return e}catch{}return[]}function Tr(e){try{localStorage.setItem(Rr,JSON.stringify(e.slice(0,24)))}catch{}}function rn(e){Tr([e,...ze().filter(t=>t.id!==e.id)])}function Fr(e){Tr(ze().filter(t=>t.id!==e))}var Oa=1;function sn(e={}){let t=(r,s,a,o)=>{let i=Math.round(Number(r));return Number.isFinite(i)?Math.max(s,Math.min(a,i)):o},n=fn(Array.isArray(e.hidden)?e.hidden.join(","):e.hidden||"");return n?{hidden:n,perRound:t(e.perRound,1,10,5),maxEdits:t(e.maxEdits,1,12,4),maxStep:e.maxStep==null?1:Math.max(0,Math.min(8,Number(e.maxStep)||0)),v:2,revert:e.revert!==!1,vary:e.vary===!0}:null}function Pr({cfg:e,levels:t,net:n,avg:r,landed:s,n:a,round:o,editor:i,prompts:c}){return{app:"neural-lander",v:Oa,saved:new Date().toISOString(),cfg:e,levels:t,net:n,score:r==null?void 0:{avg:Math.round(r*10)/10,landed:s,n:a,round:o,editor:i},...c?{prompts:c}:{}}}function ft(e){if(!e||e.app!=="neural-lander"||!e.net)throw new Error("This isn't a Neural Lander file.");let t=sn(e.cfg);if(!t)throw new Error("Its network shape isn't one this page can build.");let n;try{n=ue.fromJSON(e.net)}catch{throw new Error("Its weights don't fit its network shape.")}if(n.hidden.join()!==t.hidden.join())throw new Error("Its weights don't fit its network shape.");if(n.all().some(a=>!Number.isFinite(n.get(a))))throw new Error("Some of its weights aren't numbers.");let r=Number.isFinite(Number(e.levels))?Number(e.levels):null,s=e.prompts&&typeof e.prompts.system=="string"&&typeof e.prompts.round=="string"?{system:e.prompts.system,round:e.prompts.round}:null;return{cfg:t,levels:r,net:n.toJSON(),prompts:s,score:e.score||null}}var Cr=e=>{let t="";for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")},Da=e=>Uint8Array.from(atob(e.replace(/-/g,"+").replace(/_/g,"/")),t=>t.charCodeAt(0));async function Ir(e,t){return new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(t)).arrayBuffer())}async function Lr(e,t){let n=new TextEncoder().encode(JSON.stringify(e)),r=typeof CompressionStream=="function"?`z${Cr(await Ir(n,new CompressionStream("deflate-raw")))}`:`j${Cr(n)}`;return`${t}#share=${r}`}async function Ur(e){let t=/^#share=([zj])([A-Za-z0-9_-]+)$/.exec(e);if(!t)throw new Error("The link is cut off or broken.");let n=Da(t[2]);return t[1]==="z"&&(n=await Ir(n,new DecompressionStream("deflate-raw"))),JSON.parse(new TextDecoder().decode(n))}var T=e=>document.querySelector(e),q=e=>String(e).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Yr="neural-lander:v1",Kr="neural-lander:editor",Qe=new URLSearchParams(location.search),Vr={hidden:[4],perRound:5,maxEdits:4,maxStep:1,revert:!0,vary:!1,v:2},Qr=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),Ne=()=>Math.random()*1e9|0;function Ke(e=Vr,t=Ne()){return{cfg:{...e},seed:t,run:Qr(),levels:t,net:new ue(e.hidden,Le(t)).toJSON(),round:1,flightNo:0,history:[],scores:[],rounds:[],best:null}}function Wa(){if(Qe.has("fresh"))return null;try{let e=JSON.parse(localStorage.getItem(Yr));if(e&&e.net&&e.cfg)return ue.fromJSON(e.net),e}catch{}return null}var u=Wa()||Ke(Vr,Qe.has("seed")?Number(Qe.get("seed")):void 0);u.history=u.history.filter(e=>!e.mid);u.cfg.v||(u.cfg={...u.cfg,maxEdits:4,maxStep:.5,revert:!0,v:2});u.run||(u.run=Qr());u.levels==null&&(u.levels=u.seed);delete u.skip;if(u.best&&u.best.net&&!ze().some(e=>e.id.startsWith(`${u.run}:`))){let e=u.rounds.find(t=>t.round===u.best.round);rn({id:`${u.run}:${u.levels}:${u.cfg.perRound}:${u.cfg.vary?1:0}`,saved:Date.now(),avg:u.best.avg,landed:e?e.landed:0,n:e?e.n:u.cfg.perRound,round:u.best.round,editor:(u.history.find(t=>t.editor)||{}).editor||"unknown",hidden:u.cfg.hidden,net:u.best.net,levels:u.levels,perRound:u.cfg.perRound,vary:u.cfg.vary})}var B=ue.fromJSON(u.net),Or=0;function _e(){clearTimeout(Or),Or=setTimeout(()=>{u.net=B.toJSON(),u.history=u.history.slice(-80),u.scores=u.scores.slice(-400),u.rounds=u.rounds.slice(-200);let e={...u,history:u.history.map(({prompt:t,...n})=>n)};try{localStorage.setItem(Yr,JSON.stringify(e))}catch{}},200)}var ae="flying",P=null,Ee=null,yt=0,ye=0,vt=new Set(Dr()?Dr().edits.map(e=>e.name):[]),z=null,pt=0,Be=null,se=null,oe=null,V=Number(Qe.get("speed")??3),Xe=!1,ne=mr(),Me=null,gt="",Ge=null,He=0,ja=0,Fe=null,kt=new Map;function Dr(){return[...u.history].reverse().find(e=>e.edits&&e.edits.length)}function ve(){let e=u.cfg.vary?u.levels+u.round*101:u.levels,t=Array.from({length:u.cfg.perRound},(n,r)=>tt(e+r));P={scenarios:t,flights:[],cur:new ge(t[0]),from:u.flightNo},ae="flying",xt()}var Wr=()=>ae==="flying"?u.round:u.round-1;function jr(){if(performance.now()<ye)return!1;if(P.cur.result){if(!P.next)return!1;P.cur=P.next,P.next=null}let e=P.cur;return e.step(B),e.result?(P.flights.push(e),u.scores.push({i:u.flightNo++,s:e.result.score,o:e.result.outcome}),Ee=e.result,yt=performance.now()+(V&&V<=3?1800:900),V&&V<=10&&(ye=performance.now()+(V<=3?700:250)),P.flights.length<P.scenarios.length?(P.next=new ge(P.scenarios[P.flights.length]),(!ye||performance.now()>=ye)&&(P.cur=P.next,P.next=null)):qa(),!1):!0}function qa(){for(let i of P.flights)kt.set(i.sc.seed,i);let e=P.flights.map(i=>i.result),t=e.reduce((i,c)=>i+c.score,0)/e.length,n=e.filter(i=>i.outcome==="landed").length,r=u.history.length&&u.history[u.history.length-1].after==null&&u.history[u.history.length-1].edits.length?u.history[u.history.length-1]:null,s=je(e),a={round:u.round,from:P.from,to:u.flightNo-1,avg:t,landed:n,n:e.length,edited:!!r,reverted:!1,stats:s};r&&(r.after=t,r.afterStats=s);let o=!1;if(u.cfg.revert&&r&&u.best&&t<u.best.avg-.01?(B=ue.fromJSON(u.best.net),r.reverted=a.reverted=o=!0,vt=new Set):(!u.best||t>u.best.avg)&&(u.best={round:u.round,avg:t,net:B.toJSON(),stats:s},Fe={round:u.round,flights:P.flights},rn({id:`${u.run}:${u.levels}:${u.cfg.perRound}:${u.cfg.vary?1:0}`,saved:Date.now(),avg:t,landed:n,n:e.length,round:u.round,editor:se?se.label:"nobody",hidden:u.cfg.hidden,net:B.toJSON(),levels:u.levels,perRound:u.cfg.perRound,vary:u.cfg.vary})),u.rounds.push(a),u.round++,_e(),me(),Me=P.flights,o){if(!u.cfg.vary&&Fe&&Fe.round===u.best.round){bt(Fe.flights,u.best.avg,a.round);return}ve();return}bt(P.flights,t,a.round)}function Xr(e,t,n){let r=u.rounds.filter(s=>s.round<t&&s.stats).pop();return{net:B,round:t,flights:e,history:u.history,best:u.best,prevStats:r?r.stats:null,prevAvg:r?r.avg:null,maxEdits:u.cfg.maxEdits,maxStep:u.cfg.maxStep,revert:u.cfg.revert,prompts:n,tested:!u.cfg.vary}}function qr(){u.levels=(u.levels+1000003)%2**31,u.best=null,Fe=null,kt.clear()}async function bt(e,t,n){if(e.every(h=>h.result.outcome==="landed")){let h=u.history[u.history.length-1];u.cfg.vary?(!h||!h.solved)&&(u.history.push({round:n,solved:!0,edits:[],before:t,after:null,note:`every flight landed (avg ${t.toFixed(0)}), so the weights are left alone`}),_e(),me()):(qr(),u.history.push({round:n,solved:!0,reset:!0,edits:[],before:t,after:null,note:`every flight landed (avg ${t.toFixed(0)}): the weights are left alone and the next round flies new landing courses`}),_e(),me()),ve();return}if(!se&&!oe){ve();return}if(!se){ae="waiting",P.waiting={flights:e,avg:t,round:n},Ga();return}ae="thinking";let r=pt,s=z={state:"reading",read:0,total:0,text:"",t0:performance.now(),round:n,editor:se.label};me();let a=Xr(e,n,ne),o=e.map(h=>h.sc),i=a.rewardTest=Ge||Et(B,o,u.cfg.maxStep>0?u.cfg.maxStep:.5);Ge||(i.combos=At(B,o,i)),Ge=null;let c,l=null,d=[],f=[],p=null,g=[];try{for(let h=0;h<3;h++){for(;Be;)await Be.catch(()=>{});let b=h===0?gt:[d.length?Br(d):"",g.length?zr(g,i):"","This time write ONE line: your single best change."].filter(Boolean).join(`

`);Be=se.propose(b?{...a,retryNote:b,oneLine:h>0}:a,s);try{c=await Be}finally{Be=null}f.push(c.raw),{ok:c.ok,refused:d}=Ba(c.edits,i);let k=c.ok.map($=>`${$.name}|${$.to.toFixed(2)}`).sort().join(","),S=g.find($=>$.key===k);if(S&&c.ok.length&&(d=c.ok.map($=>({name:$.name,to:$.to,why:`was part of an answer you just tried, which would score ${S.r.avg.toFixed(1)}`})),c.ok=[]),!c.ok.length){f.push(`(nothing usable: ${d.map($=>`${$.name} = ${$.to.toFixed(2)} ${$.why}`).join("; ")}; asked again)`);continue}if(!a.tested)break;let C=pn(B,o,c.ok);c.ok.forEach(($,J)=>{$.credit=C.credit[J]});let H={out:c,r:C,key:k};if(g.push(H),(!p||C.avg>p.r.avg)&&(p=H),C.avg>i.base+.05)break;h<2&&f.push(`(tested before flying: reward ${i.base.toFixed(1)} \u2192 ${C.avg.toFixed(1)}; asked again)`)}p&&(c=p.out)}catch(h){console.error(h),l=String(h&&h.message?h.message:h),c={note:"",edits:[],ok:[],raw:s.text}}if(r!==pt)return;gt="";let m=a.tested&&!l&&!(p&&p.r.avg>i.base+.05),y=m&&He>=ja;if(y){He=0,qr();let h=p?`; its best answer would have scored ${p.r.avg.toFixed(1)}`:"";u.history.push({round:n,solved:!1,reset:!0,edits:[],before:t,after:null,note:`stuck: none of ${f.filter(b=>!b.startsWith("(")).length} answers would raise the reward on these courses${h}, so the next round flies new landing courses`}),z=null,_e(),me(),ve();return}if(m&&!y){He++,u.history.push({round:n,editor:se.label,custom:!We(ne),note:c.note,raw:f.join(`
`),edits:[],held:!0,tried:g.map(h=>({avg:h.r.avg,edits:h.out.ok.map(b=>({name:b.name,from:b.from,to:b.to,credit:b.credit??void 0,pick:b.pick}))})),refused:d.length?d:void 0,asks:f.filter(h=>!h.startsWith("(")).length,before:t,after:null,ms:Math.round(performance.now()-s.t0),prompt:s.prompt}),gt=[g.length?zr(g,i,"Last time none of your answers would have raised the reward, so nothing was flown"):"",!g.length&&d.length?Br(d):""].filter(Boolean).join(`

`),Ge=i,z=null,_e(),me(),setTimeout(()=>{r===pt&&ae==="thinking"&&bt(e,t,n)},400);return}He=0;let _=[];for(let h of c.ok){let b=B.set(h.ref,h.to);_.push({name:h.name,from:h.from,to:b,cut:h.cut,pick:h.pick,credit:h.credit??void 0})}u.history.push({round:n,editor:se.label,custom:!We(ne),note:c.note,raw:f.join(`
`)||c.raw,edits:_,asked:c.edits.length,refused:d.length?d:void 0,asks:f.filter(h=>!h.startsWith("(")).length,before:t,after:null,beforeStats:je(e.map(h=>h.result)),ms:Math.round(performance.now()-s.t0),prompt:s.prompt,error:l,tries:g.length||void 0,predicted:p?p.r.avg:void 0}),vt=new Set(_.map(h=>h.name)),z=null,_e(),me(),ve()}function za(){let e=new Map,t=(n,r)=>{if(n.credit>.05)return;let s=`${n.name}|${n.to.toFixed(2)}`;e.set(s,[...e.get(s)||[],r])};for(let n of u.history){if(n.reset){e.clear();continue}for(let r of n.tried||[])r.avg<n.before-1&&r.edits.forEach(s=>t(s,n.round));!n.edits||n.after==null||n.after>=n.before-1||n.edits.forEach(r=>t(r,n.round))}return e}function Ba(e,t){let n=u.cfg.vary?new Map:za(),r=new Set((t?[...t.moves.filter(l=>l.gain>.05),...(t.combos||[]).flatMap(l=>l.edits)]:[]).map(l=>`${l.name}|${l.to.toFixed(2)}`)),s=[],a=[],o=u.cfg.maxStep,i=(l,d)=>l.pick?`M${l.pick}`:`#${d}`,c=[...new Set(e.map(i))].slice(0,u.cfg.maxEdits);for(let l of e.filter((d,f)=>c.includes(i(d,f)))){let d=B.get(l.ref),f=o>0&&!l.pick?Math.max(d-o,Math.min(d+o,l.to)):l.to,p=Math.round(Math.max(-4,Math.min(4,f))*100)/100,g=Math.abs(f-l.to)>.005?l.to:void 0,m=n.get(`${l.name}|${p.toFixed(2)}`);Math.abs(p-d)<.005?a.push({name:l.name,to:l.to,why:"is already the current value"}):m&&!r.has(`${l.name}|${p.toFixed(2)}`)?a.push({name:l.name,to:p,why:`lowered the reward before (round ${m.join(", ")})`}):s.push({ref:l.ref,name:l.name,from:d,to:p,cut:g,pick:l.pick})}return{ok:s,refused:a}}function zr(e,t,n="Your answer was flown on the same courses before it was used, and it would not raise the reward"){let r=(a,o=1)=>(a>=0?"+":"")+a.toFixed(o),s=e.map((a,o)=>{let i=a.r.scores.filter((f,p)=>f>t.scores[p]+.5).length,c=a.r.scores.filter((f,p)=>f<t.scores[p]-.5).length,l=a.r.scores.length>1?`, better on ${i} flights, worse on ${c}`:"",d=a.out.ok.some(f=>f.credit!=null)?`; each line's share: ${a.out.ok.map(f=>`${f.name} ${r(f.credit)}`).join(", ")}`:"";return`- answer ${o+1}: ${a.out.ok.map(f=>`${f.name} = ${f.to.toFixed(2)}`).join(", ")} \u2192 reward ${a.r.avg.toFixed(1)} (${r(a.r.avg-t.base)}), landed ${a.r.landed}/${a.r.scores.length}${l}${d}`});return`${n} (now ${t.base.toFixed(1)}):
${s.join(`
`)}
Write a different answer: keep lines with a positive share, drop the others, or pick other moves from the REWARD TEST. One good move alone is often better than several together.`}function Br(e){return`Your answer was refused, nothing was applied:
${e.map(t=>`- ${t.name} = ${t.to.toFixed(2)} ${t.why}`).join(`
`)}
Write different changes. Each line must change a weight to a NEW value (at most ${u.cfg.maxStep>0?u.cfg.maxStep:"any amount"} away from its current value). The REWARD TEST lists moves that work.`}async function Zr(e,t){let n=be.find(s=>s.id===e);if(!n)return;let r=new ut(n);oe={label:n.name,pct:0},Ve();try{await r.load((s,a)=>{oe.pct=a?Math.round(s/a*100):0,t&&t(s,a)})}catch(s){throw oe=null,Ve(),s}try{localStorage.setItem(Kr,e)}catch{}if(se=r,oe=null,Ve(),ae==="waiting"&&P.waiting){let s=P.waiting;P.waiting=null,xt(),bt(s.flights,s.avg,s.round)}}function Ve(){T("#editor-btn").textContent=oe?`editor: loading ${oe.label} ${oe.pct}%`:`editor: ${se?se.label:"none"}`}async function _t(){let e=T("#picker"),t=await Yt(),n=(()=>{try{return localStorage.getItem(Kr)}catch{return null}})(),r=lt(),s=navigator.hardwareConcurrency||1,a=be.some(d=>d.id===n)?n:r||s>=8?be[0].id:be[1].id,o=(await Promise.all(be.map(async d=>{let f=await ur(d,t)?"downloaded, loads in seconds":`${d.sizeMB} MB download, once`;return`<button class="model ${d.id===a?"suggested":""}" data-id="${d.id}"><b>${q(d.name)}</b><span>${f}</span><small>${q(d.note)}</small></button>`}))).join("");e.innerHTML=`<div class="picker-box">
    <h2>Who rewrites the network's weights?</h2>
    <p>The lander is already flying on random weights. After every round of flights the editor reads the flight log and the weight table, and changes a few weights. Nothing else trains the network.</p>
    <div class="models">${o}</div>
    <p>${r?"WebGPU available: the model runs on your graphics chip.":"No WebGPU: the model runs on the CPU (slower)."}
    ${!r&&!self.crossOriginIsolated?" Open it in full screen to use more CPU threads.":""} The model runs in this browser; nothing is sent to a server.</p>
    <div class="progress" hidden><div class="bar"><i></i></div><span class="msg"></span></div>
    <p class="err" hidden></p>
    ${se?`<button class="close">keep ${q(se.label)}</button>`:'<button class="close">just watch for now</button>'}
  </div>`,e.hidden=!1;let i=e.querySelector(".bar i"),c=e.querySelector(".msg"),l=e.querySelector(".err");e.querySelector(".close").onclick=()=>{e.hidden=!0},e.querySelectorAll(".model").forEach(d=>{d.onclick=async()=>{let f=d.dataset.id,p=be.find(m=>m.id===f);e.querySelectorAll("button").forEach(m=>{m.disabled=!0}),e.querySelector(".progress").hidden=!1,l.hidden=!0,c.textContent=`Loading ${p.name}\u2026`;let g=e.querySelector(".close");g.disabled=!1,g.textContent="watch while it loads";try{await Zr(f,(m,y)=>{let _=y?Math.round(m/y*100):0;i.style.width=`${_}%`,c.textContent=_>=100?`Starting ${p.name}\u2026`:`Downloading ${p.name}: ${Math.round(m/1e6)} / ${Math.round(y/1e6)} MB`}),e.hidden=!0}catch(m){console.error(m),l.hidden=!1,l.textContent=`Could not load ${p.name}: ${m&&m.message?m.message:m}. Try the smaller model.`,e.querySelector(".progress").hidden=!0,e.querySelectorAll("button").forEach(y=>{y.disabled=!1})}}})}function Ga(){T("#overlay").hidden=!1,on()}function xt(){T("#overlay").hidden=!0}function on(){let e=T("#overlay");if(ae==="waiting"){e.hidden=!1,e.innerHTML=oe?`<span class="who">Round done.</span> Waiting for ${q(oe.label)} to load (${oe.pct}%) before it edits the weights.`:'<span class="who">Round done.</span> Nobody is editing the weights. <button id="pick-now">choose an editor</button> <button id="fly-on">fly the same weights again</button>';let s=e.querySelector("#pick-now");s&&(s.onclick=_t);let a=e.querySelector("#fly-on");a&&(a.onclick=()=>{P.waiting=null,xt(),ve()});return}if(ae!=="thinking"||!z){e.hidden=!0;return}e.hidden=!1;let t=((performance.now()-z.t0)/1e3).toFixed(0),n=z.total?Math.round(z.read/z.total*100):0,r=z.state==="writing"?"is rewriting weights":`is reading the flight log${z.total?` (${z.read}/${z.total} tokens)`:""}`;e.innerHTML=`<span class="who">${q(z.editor)}</span> ${r} \xB7 ${t} s
    <div class="bar"><i style="width:${z.state==="writing"?100:n}%"></i></div>
    <pre>${q(z.text||"")}</pre>`,e.scrollTop=e.scrollHeight}function me(){let e=T("#log"),t=[...u.history].reverse().slice(0,40),n="";z&&(n+=`<div class="entry live"><div class="eh"><b>Round ${z.round}</b><small>${q(z.editor)} is thinking\u2026</small></div></div>`),!t.length&&!z&&(n+=`<p class="hint">No edits yet. After each round of ${u.cfg.perRound} flights the editor rewrites a few weights; every edit shows up here with what happened next.</p>`);for(let s of t){if(s.reset||s.solved){n+=`<div class="entry${s.solved?" better":""}"><div class="eh"><b>Round ${s.round}</b><small>${q(s.note)}</small></div></div>`;continue}let a=s.after==null?"":s.after-s.before,o=s.after==null?"":a>1?"better":a<-1?"worse":"",i=s.edits.length?s.after==null?`<span class="delta">avg ${s.before.toFixed(0)} \u2192 flying\u2026</span>`:`<span class="delta ${a>1?"up":a<-1?"down":""}">avg ${s.before.toFixed(0)} \u2192 ${s.after.toFixed(0)} ${a>1?"\u25B2":a<-1?"\u25BC":"="}${s.reverted?" undone":""}</span>`:`<span class="delta">avg ${s.before.toFixed(0)} \xB7 ${s.held?"nothing flown":"no change"}</span>`;n+=`<div class="entry ${o}">
      <div class="eh"><b>Round ${s.round}</b>${i}</div>
      <small>${q(s.editor)}${s.ms?` \xB7 ${(s.ms/1e3).toFixed(1)} s`:""}${s.custom?" \xB7 your prompt":""}</small>
      ${s.error?`<p class="err">${q(s.error)}</p>`:""}
      ${s.beforeStats&&s.afterStats?Ha(s.beforeStats,s.afterStats):""}
      ${s.note?`<p class="note">${q(s.note)}</p>`:""}
      ${s.edits.length?`<ul>${s.edits.map(c=>`<li${c.cut!=null?` title="asked for ${D(c.cut)}, cut to the step limit"`:""}>${c.pick?`<b title="move M${c.pick} from the reward test">M${c.pick}</b> `:""}${q(c.name)} <s>${D(c.from)}</s> \u2192 ${D(c.to)}${c.cut!=null?"*":""}${c.credit!=null?` <small title="this line's own share of the reward: the answer with it minus without it">${c.credit>=0?"+":""}${c.credit.toFixed(1)}</small>`:""}</li>`).join("")}</ul>${s.edits.some(c=>c.cut!=null)?`<small>* asked for a bigger move, cut to the \xB1${u.cfg.maxStep} step limit</small>`:""}`:`<small>${s.refused?"no weights changed":s.asked?`no weights changed: all ${s.asked} values it wrote were already the current ones`:"no weights changed"}</small>`}${s.refused?`<small class="refused">${s.asks>1?`asked ${s.asks} times; `:""}refused: ${s.refused.map(c=>`${q(c.name)} = ${D(c.to)} (${q(c.why)})`).join("; ")}</small>`:""}
      ${s.held&&s.tried&&s.tried.length?`<small class="refused">not flown, each would lower the reward: ${s.tried.map(c=>`${c.edits.map(l=>`${l.pick?`M${l.pick} `:""}${q(l.name)} = ${D(l.to)}`).join(", ")} \u2192 ${c.avg.toFixed(0)}`).join("; ")}. Asked again.</small>`:""}
      ${s.tries?`<small>tested before flying: ${s.tries>1?`${s.tries} answers, kept the best, `:""}predicted avg ${s.predicted.toFixed(0)}${s.explore?" (no better than now, flown anyway as an experiment)":""}</small>`:""}
      ${s.prompt?`<details><summary>what it read</summary><pre>${q(s.prompt)}</pre></details>`:""}
      ${s.raw?`<details><summary>what it wrote</summary><pre>${q(s.raw)}</pre></details>`:""}
    </div>`}e.innerHTML=n;let r=u.history.filter(s=>s.edits&&s.edits.length).length;T("#net-info").textContent=`${B.sizes.join("-")} \xB7 ${B.all().length} weights \xB7 ${r} edit${r===1?"":"s"}`}function Ha(e,t){let n=yr(e,t);return n.length?`<p class="dims">${n.map(r=>`<span class="${r.w}">${r.w==="better"?"\u25B2":"\u25BC"} ${q(r.text)}</span>`).join(" ")}</p>`:'<p class="dims">every dimension about the same</p>'}var Je=null,$e=T("#tip");T("#netc").addEventListener("mousemove",e=>{if(!Je)return;let t=e.target.getBoundingClientRect(),n=Er(Je,(e.clientX-t.left)*Je.dpr,(e.clientY-t.top)*Je.dpr);if(!n){$e.hidden=!0;return}let r;if(n.edge){let o=n.edge,i=[...u.history].reverse().find(l=>l.edits&&l.edits.some(d=>d.name===o.name)),c=i&&i.edits.find(l=>l.name===o.name);r=`${o.name} = ${D(o.w)}${c?` \xB7 round ${i.round}: ${D(c.from)} \u2192 ${D(c.to)}`:" \xB7 never edited"}`}else{let o=n.node,i=o.l===0&&de[o.k],c=o.l===B.sizes.length-1&&pe[o.k],l=B.acts[o.l][o.k],d=o.l>0?` \xB7 bias ${D(B.get({l:o.l-1,o:o.k,i:-1}))}`:"";r=`${o.name} = ${l.toFixed(2)}${d}${i?` \xB7 ${i.desc}`:c?` \xB7 ${c.desc}`:""}`}$e.textContent=r,$e.hidden=!1;let s=e.clientX-t.left,a=e.clientY-t.top;$e.style.left=`${Math.min(s+10,t.width-$e.offsetWidth-2)}px`,$e.style.top=`${a+14}px`});T("#netc").addEventListener("mouseleave",()=>{$e.hidden=!0});function es(e){V=e,document.querySelectorAll("[data-speed]").forEach(t=>t.classList.toggle("on",Number(t.dataset.speed)===e))}document.querySelectorAll("[data-speed]").forEach(e=>{e.onclick=()=>es(Number(e.dataset.speed))});function cn(e){Xe=e,T("#pause").textContent=e?"play":"pause",T("#pause").classList.toggle("on",e)}T("#pause").onclick=()=>cn(!Xe);addEventListener("keydown",e=>{e.code==="Space"&&!e.target.closest?.("input, textarea, dialog")&&(e.preventDefault(),cn(!Xe))});T("#editor-btn").onclick=_t;var re=T("#settings"),ts="net";function ns(e){ts=e;for(let t of re.querySelectorAll("[data-tab]"))t.setAttribute("aria-selected",String(t.dataset.tab===e));for(let t of re.querySelectorAll("[data-panel]"))t.hidden=t.dataset.panel!==e;re.classList.toggle("wide",e==="prompts"),e==="prompts"&&$t()}for(let e of re.querySelectorAll("[data-tab]"))e.onclick=()=>ns(e.dataset.tab);function Ja(e=ts){let t=re.querySelector("form");t.hidden.value=u.cfg.hidden.join(","),t.perRound.value=u.cfg.perRound,t.maxEdits.value=u.cfg.maxEdits,t.maxStep.value=u.cfg.maxStep,t.revert.checked=u.cfg.revert,t.vary.checked=u.cfg.vary,t.seed.value=u.seed,Ye=null,t.system.value=ne.system,t.round.value=ne.round,St(),Ce(""),ns(e),re.showModal()}T("#settings-btn").onclick=()=>Ja();T("#seed-random").onclick=()=>{re.querySelector("form").seed.value=Ne()};function Ya(e){let t=e.seed.value.trim();return t?/^\d{1,10}$/.test(t)&&Number(t)<2**31?Number(t):NaN:null}re.addEventListener("close",()=>{let e=re.querySelector("form"),t=re.returnValue;if(t!=="apply"&&t!=="wipe")return;(e.system.value!==ne.system||e.round.value!==ne.round)&&(ne={system:e.system.value,round:e.round.value},Qt(ne),dn());let n=sn({hidden:e.hidden.value,perRound:e.perRound.value,maxEdits:e.maxEdits.value,maxStep:e.maxStep.value,revert:e.revert.checked,vary:e.vary.checked});if(!n){alert("Hidden layers: 1 to 3 numbers between 2 and 12, like 8 or 10,6.");return}let r=Ya(e);if(Number.isNaN(r)){alert("Seed: a whole number from 0 to 2147483647, or empty for a random one.");return}if(t==="apply"){if(n.hidden.join()!==u.cfg.hidden.join()){if(!confirm("A new shape means a new network with random weights and an empty history. Go ahead?"))return;wt(Ke(n,r??Ne()));return}if(r!=null&&r!==u.seed){if(!confirm(`Seed ${r} means new starting weights and courses: start over from round 1? Past models stay saved.`))return;wt(Ke(n,r));return}(n.perRound!==u.cfg.perRound||n.vary!==u.cfg.vary)&&(u.best=null),u.cfg=n,_e(),me()}else{let s=r==null?"new random weights and courses":r===u.seed?`the same starting weights and courses as this run (seed ${r})`:`the weights and courses of seed ${r}`;if(!confirm(`Start over from round 1 with ${s}, forgetting every round and edit? Past models stay saved.`))return;wt(Ke(n,r??Ne()))}});function rs(){let e=u.best?u.rounds.find(t=>t.round===u.best.round):null;return Pr({cfg:u.cfg,levels:u.levels,net:u.best?u.best.net:B.toJSON(),avg:u.best?u.best.avg:null,landed:e?e.landed:0,n:e?e.n:u.cfg.perRound,round:u.best?u.best.round:null,editor:(u.history.findLast(t=>t.editor)||{}).editor,prompts:We(ne)?null:ne})}var Ce=e=>{T("#share-msg").textContent=e},Gr=()=>`neural-lander-${u.cfg.hidden.join("x")}${u.best?`-avg${Math.round(u.best.avg)}`:""}.json`;function ss(e,t){let n=ft(e),r=Ke(n.cfg,n.levels??Ne());r.net=n.net;let s=n.score&&n.score.avg!=null?` (avg ${n.score.avg}, landed ${n.score.landed}/${n.score.n}${n.score.editor?`, by ${n.score.editor}`:""})`:"";r.history.push({round:1,reset:!0,edits:[],note:`loaded shared weights from ${t}${s}${n.prompts?", with their prompts":""}`}),n.prompts&&(ne=n.prompts,Qt(ne),dn()),wt(r)}T("#share-file").onclick=()=>{let e=URL.createObjectURL(new Blob([JSON.stringify(rs(),null,1)],{type:"application/json"}));Object.assign(document.createElement("a"),{href:e,download:Gr()}).click(),setTimeout(()=>URL.revokeObjectURL(e),1e3),Ce(`Saved ${Gr()}${u.best?"":" (no best round yet, so the current weights)"}.`)};T("#share-link").onclick=async()=>{let e;try{e=await Lr(rs(),location.href.split("#")[0].split("?")[0]),await navigator.clipboard.writeText(e),Ce(`Link copied (${(e.length/1024).toFixed(1)} KB). Whoever opens it starts from these weights.`)}catch(t){if(!e){Ce(`Couldn't make the link: ${t.message||t}`);return}Ce("Copy this link:");let n=Object.assign(document.createElement("input"),{value:e,readOnly:!0});n.style.width="100%",T("#share-msg").append(n),n.focus(),n.select()}};T("#share-load").onclick=()=>T("#share-input").click();T("#share-input").onchange=async e=>{let t=e.target.files[0];if(e.target.value="",!!t)try{let n=JSON.parse(await t.text());if(ft(n),!confirm(`Start a new run from the weights in ${t.name}? This run's best is already kept in Play.`))return;ss(n,t.name),re.close("cancel")}catch(n){Ce(`Couldn't load ${t.name}: ${n instanceof SyntaxError?"it isn't JSON.":n.message}`)}};async function as(){if(!location.hash.startsWith("#share="))return;let e=location.hash;history.replaceState(null,"",location.href.split("#")[0]);try{let t=await Ur(e);if(ft(t),u.round>1&&!confirm("Start a new run from the shared weights in this link? Your current run's best is already kept in Play."))return;ss(t,"a link")}catch(t){alert(`Couldn't load the shared link: ${t.message||t}`)}}var os=re,Ae=re.querySelector("form");function dn(){for(let e of[T("#settings-btn"),re.querySelector("[data-tab=prompts]")])e.classList.toggle("custom",!We(ne))}function St(){for(let e of os.querySelectorAll(".ph")){let t=e.dataset.for,n=Ae[t].value;e.innerHTML=Object.entries(fr[t]).map(([r,s])=>`<button type="button" data-k="${r}" title="${q(s)}" class="${n.includes(`{${r}}`)?"":"unused"}">{${r}}</button>`).join(""),e.querySelectorAll("button").forEach(r=>{r.onclick=()=>{let s=Ae[t],a=s.selectionStart??s.value.length;s.setRangeText(`{${r.dataset.k}}`,a,s.selectionEnd??a,"end"),s.focus(),St(),$t()}})}}var Ye=null;function $t(){let e=os.querySelector(".preview pre");if(!Me){e.textContent="Fly one round first; the preview fills the prompts in with its flights.";return}let t={system:Ae.system.value,round:Ae.round.value},n=Xr(Me,u.round-1,t);if(!Ye||Ye.flights!==Me){let a=Me.map(i=>i.sc),o=Et(B,a,u.cfg.maxStep>0?u.cfg.maxStep:.5);o.combos=At(B,a,o),Ye={flights:Me,t:o}}n.rewardTest=Ye.t;let{system:r,user:s}=en(n);e.textContent=`${r}

---

${s}`}for(let e of["system","round"])Ae[e].addEventListener("input",()=>{St(),$t()});T("#prompts-reset").onclick=()=>{Ae.system.value=fe.system,Ae.round.value=fe.round,St(),$t()};function wt(e){pt++,u=e,B=ue.fromJSON(u.net),vt=new Set,Ee=null,z=null,Fe=null,Me=null,gt="",Ge=null,He=0,kt.clear(),N&&un(),_e(),me(),xt(),ve()}var N=null,he={thrust:!1,left:!1,right:!1},Ka={ArrowUp:"thrust",KeyW:"thrust",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"},Va={forward:()=>[he.thrust?1:0,(he.right?1:0)-(he.left?1:0)]};for(let[e,t]of[["keydown",!0],["keyup",!1]])addEventListener(e,n=>{let r=Ka[n.code];!r||!N?.manual||n.target.closest?.("input, textarea, dialog")||(n.preventDefault(),he[r]=t)});addEventListener("blur",()=>{he.thrust=he.left=he.right=!1});function is(e){let t=!e;he.thrust=he.left=he.right=!1,N={model:e,manual:t,net:t?Va:ue.fromJSON(e.net),cur:new ge(tt(Ne())),next:null,results:[]},ye=0,Ee=null,document.body.classList.add("playing"),T("#manual-btn").classList.toggle("on",t),hn()}function un(){N=null,Ee=null,document.body.classList.remove("playing"),T("#manual-btn").classList.remove("on"),hn()}function an(){if(performance.now()<ye)return!1;if(N.cur.result){if(!N.next)return!1;N.cur=N.next,N.next=null}let e=N.cur;if(e.step(N.net),!e.result)return!0;N.results.push(e.result),Ee=e.result;let t=N.manual||V&&V<=3;return yt=performance.now()+(t?1800:900),ye=performance.now()+(N.manual?1500:V&&V<=10?V<=3?700:250:0),N.next=new ge(tt(Ne())),hn(),!1}var Qa=e=>`best of a run: avg ${e.avg.toFixed(0)}, landed ${e.landed}/${e.n}`;function hn(){let e=T("#playbar");if(!N){e.hidden=!0;return}e.hidden=!1;let t=N.results,n=t.filter(s=>s.outcome==="landed").length,r=t.length?t.reduce((s,a)=>s+a.score,0)/t.length:0;e.innerHTML=N.manual?`<b>MANUAL</b> you are the pilot \xB7 a new level every flight<br>
    <kbd>\u2191</kbd>/<kbd>W</kbd> thrust \xB7 <kbd>\u2190</kbd><kbd>\u2192</kbd>/<kbd>A</kbd><kbd>D</kbd> turn
    <span class="sc">${t.length?`\xB7 flown ${t.length}, landed ${n}, avg ${r.toFixed(0)}`:""}</span>
    <button id="play-stop" class="primary">back to training</button>
    <div class="pad"><button data-key="left">\u25C0</button><button data-key="thrust">\u25B2</button><button data-key="right">\u25B6</button></div>`:`<b>PLAYING</b> ${q(Qa(N.model))} \xB7 ${q(N.model.editor)}<br>
    a new level every flight, no editing
    <span class="sc">${t.length?`\xB7 flown ${t.length}, landed ${n}, avg ${r.toFixed(0)}`:""}</span>
    <button id="play-stop" class="primary">back to training</button>`,T("#play-stop").onclick=un,e.querySelectorAll("[data-key]").forEach(s=>{let a=o=>i=>{i.preventDefault(),he[s.dataset.key]=o,s.classList.toggle("on",o)};s.onpointerdown=o=>{s.setPointerCapture(o.pointerId),a(!0)(o)},s.onpointerup=s.onpointercancel=a(!1)})}var ln=T("#models");function ls(){let e=ze().sort((n,r)=>r.saved-n.saved),t=ln.querySelector(".list");if(!e.length){t.innerHTML='<p class="hint">Nothing saved yet. The best network of every training run is saved here as soon as it sets a best round.</p>';return}t.innerHTML=e.map((n,r)=>`<div class="model">
      <span><b>avg ${n.avg.toFixed(0)}</b> \xB7 landed ${n.landed}/${n.n} \xB7 round ${n.round}<br>
      <small>${q(n.editor)} \xB7 ${n.hidden.join("-")} hidden \xB7 ${new Date(n.saved).toLocaleString()}</small></span>
      <button data-k="${r}" class="primary">play</button><button data-del="${r}" title="forget this model">\xD7</button></div>`).join(""),t.querySelectorAll("[data-k]").forEach(n=>{n.onclick=()=>{ln.close(),is(e[Number(n.dataset.k)])}}),t.querySelectorAll("[data-del]").forEach(n=>{n.onclick=()=>{Fr(e[Number(n.dataset.del)].id),ls()}})}T("#models-btn").onclick=()=>{ls(),ln.showModal()};T("#manual-btn").onclick=()=>{N?.manual?un():(is(null),cn(!1))};var Hr=-1e9,Jr=0,cs=0;function ds(e){if(cs=performance.now(),N){let n=N.lastNow??e;if(N.lastNow=e,!Xe)if(N.next&&e>=ye&&(N.cur=N.next,N.next=null),N.manual){for(N.acc=Math.min(.25,(N.acc||0)+(e-n)/1e3);N.acc>=M.dt;N.acc-=M.dt)if(!an()){N.acc=0;break}}else if(V>0)for(let r=0;r<V&&an();r++);else{let r=performance.now();for(let s=0;s<2e4&&performance.now()-r<12;s++)an()}}else if(ae==="flying"&&!Xe)if(P.next&&e>=ye&&(P.cur=P.next,P.next=null),V>0)for(let n=0;n<V&&ae==="flying"&&jr();n++);else{let n=performance.now();for(let r=0;r<2e4&&ae==="flying"&&performance.now()-n<12;r++)jr()}let t=N?N.cur:P.cur;if(Mr(T("#game"),N?{flight:t,past:[],banner:e<yt?Ee:null,title:`${N.manual?"MANUAL":"PLAYING"} \xB7 FLIGHT ${N.results.length+(t.result?0:1)}`}:{flight:t,past:[kt.get(t.sc.seed)].filter(n=>n&&n!==t),banner:e<yt?Ee:null,round:Wr(),index:Math.min(P.flights.length+(t.result?0:1),P.scenarios.length),perRound:P.scenarios.length}),e-Hr>120){Hr=e,Je=Nr(T("#netc"),N&&!N.manual?N.net:B,N?new Set:vt),Ar(T("#chart"),u.scores.slice(-150),u.rounds,u.best);let n=u.best?` \xB7 best avg ${u.best.avg.toFixed(0)} (round ${u.best.round})`:"",r=u.rounds[u.rounds.length-1];T("#status").textContent=`round ${Wr()} \xB7 ${u.flightNo} flights${r?` \xB7 last avg ${r.avg.toFixed(0)}, landed ${r.landed}/${r.n}`:""}${n}`,T("#chart-info").textContent=u.rounds.length?"line = round average, dashed = best":"",oe&&Ve()}e-Jr>150&&(Jr=e,(ae==="thinking"||ae==="waiting"&&oe)&&on())}function us(e){ds(e),requestAnimationFrame(us)}es(V);Ve();dn();me();ve();requestAnimationFrame(us);setInterval(()=>{performance.now()-cs>100&&ds(performance.now())},50);as();addEventListener("hashchange",as);var mt=Qe.get("editor");mt==="none"||(mt&&be.some(e=>e.id===mt)?Zr(mt).catch(e=>{console.error(e),_t()}):_t());
