var le=[{id:"dx",scale:350,was:200,desc:"(pad x - ship x) / 350 m, -1..1; + means the pad is to the right, 0 straight above it"},{id:"alt",scale:300,was:200,desc:"height above the ground / 300 m, 0..1; 0 on the ground"},{id:"vx",scale:30,was:20,desc:"sideways speed / 30 m/s, -1..1; + means moving right"},{id:"vy",scale:30,was:20,desc:"vertical speed / 30 m/s, -1..1; + means moving up, - falling (a safe touchdown is above -0.27)"},{id:"ang",scale:Math.PI,was:1,desc:"tilt / 180\xB0, -1..1; 0 upright, + nose tilted right (a safe touchdown is within \xB10.08)"},{id:"fuel",scale:1,was:1,desc:"fuel left, 0..1; 1 full, 0 empty"}],Hr=2,he=[{id:"thrust",act:"sigmoid",desc:"sigmoid -> main engine throttle 0..1 (0.5 just cancels gravity)"},{id:"turn",act:"tanh",desc:"tanh -> rotation, -1 turns left (counter-clockwise) .. +1 turns right"}],Je=4,Jr="abcdefgh",Yr=e=>1/(1+Math.exp(-e)),fe=class e{constructor(t,r=Math.random){this.hidden=t.slice(),this.sizes=[le.length,...t,he.length],this.layers=[];for(let n=1;n<this.sizes.length;n++){let s=this.sizes[n-1],a=this.sizes[n],o=Math.sqrt(1/s)*1.2,i=new Float64Array(a*s);for(let l=0;l<i.length;l++)i[l]=pt((r()*2-1)*o);this.layers.push({nIn:s,nOut:a,w:i,b:new Float64Array(a)})}this.acts=this.sizes.map(n=>new Float64Array(n))}forward(t){let r=this.acts[0];for(let s=0;s<r.length;s++)r[s]=t[s];let n=this.layers.length;for(let s=0;s<n;s++){let{nIn:a,nOut:o,w:i,b:l}=this.layers[s],c=this.acts[s+1];for(let d=0;d<o;d++){let p=l[d];for(let g=0;g<a;g++)p+=i[d*a+g]*r[g];c[d]=s<n-1?Math.tanh(p):he[d].act==="sigmoid"?Yr(p):Math.tanh(p)}r=c}return r}names(t){return t===0?le.map(r=>r.id):t===this.sizes.length-1?he.map(r=>r.id):Array.from({length:this.sizes[t]},(r,n)=>`${Jr[t-1]}${n+1}`)}all(){let t=[];return this.layers.forEach((r,n)=>{let s=this.names(n+1),a=this.names(n);for(let o=0;o<r.nOut;o++){for(let i=0;i<r.nIn;i++)t.push({name:`${s[o]}.${a[i]}`,l:n,o,i});t.push({name:`${s[o]}.bias`,l:n,o,i:-1})}}),t}find(t){let[r,n]=t.split(".");for(let s=0;s<this.layers.length;s++){let a=this.names(s+1).indexOf(r);if(a<0)continue;let o=n==="bias"?-1:this.names(s).indexOf(n);return n!=="bias"&&o<0?null:{name:t,l:s,o:a,i:o}}return null}get(t){let r=this.layers[t.l];return t.i<0?r.b[t.o]:r.w[t.o*r.nIn+t.i]}set(t,r){r=pt(Math.max(-Je,Math.min(Je,r)));let n=this.layers[t.l];return t.i<0?n.b[t.o]=r:n.w[t.o*n.nIn+t.i]=r,r}table(){let t=[];return this.layers.forEach((r,n)=>{let s=this.names(n+1),a=this.names(n);for(let o=0;o<r.nOut;o++){let i=a.map((l,c)=>`${l}=${j(r.w[o*r.nIn+c])}`);i.push(`bias=${j(r.b[o])}`),t.push(`${s[o]}: ${i.join(" ")}`)}}),t.join(`
`)}toJSON(){return{hidden:this.hidden,inputs:Hr,layers:this.layers.map(t=>({w:[...t.w],b:[...t.b]}))}}static fromJSON(t){let r=new e(t.hidden,()=>.5);if(t.layers.forEach((n,s)=>{if(!r.layers[s]||n.w.length!==r.layers[s].w.length)throw new Error("shape mismatch");r.layers[s].w.set(n.w),r.layers[s].b.set(n.b)}),!t.inputs){let n=r.layers[0];for(let s=0;s<n.nOut;s++)le.forEach((a,o)=>{n.w[s*n.nIn+o]=pt(n.w[s*n.nIn+o]*a.scale/a.was)})}return r}clone(){return e.fromJSON(this.toJSON())}},pt=e=>Math.round(e*100)/100,j=e=>(e>=0?"+":"")+e.toFixed(2);function tn(e){let t=String(e).split(/[\s,x×]+/).filter(Boolean).map(Number);return!t.length||t.length>3||t.some(r=>!Number.isInteger(r)||r<2||r>12)?null:t}var N={W:400,H:260,g:10,thrust:20,turnRate:2,burn:.06,maxT:40,legH:6,padW:50,safe:{vy:8,vx:5,ang:.26},dt:1/60},ae={air:30,near:40,nearRange:200,speed:40,tilt:20,landed:50,fuel:20},ye=Object.entries(ae).reduce((e,[t,r])=>e+(t==="nearRange"?0:r),0);function Fe(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let r=t;return r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),((r^r>>>14)>>>0)/4294967296}}function Ye(e){let t=Fe(e*7919+13),{W:r,padW:n}=N,s=50+t()*(r-100),a=25+t()*55,o=[],i=30+t()*60;for(let d=0;d<=r;d+=20)i=Math.max(12,Math.min(120,i+(t()-.5)*40)),Math.abs(d-s)>n/2+4&&o.push([d,i]);o.push([s-n/2,a],[s+n/2,a]),o.sort((d,p)=>d[0]-p[0]);let l;do l=30+t()*(r-60);while(Math.abs(l-s)<60);let c={x:l,y:215+t()*20,vx:(t()-.5)*16,vy:-t()*4,ang:(t()-.5)*.6};return{seed:e,padX:s,padY:a,pts:o,start:c}}function nn(e,t){let r=e.pts;if(t<=r[0][0])return r[0][1];for(let n=1;n<r.length;n++)if(t<=r[n][0]){let[s,a]=r[n-1],[o,i]=r[n];return a+(t-s)/(o-s)*(i-a)}return r[r.length-1][1]}var Kr=e=>Math.atan2(Math.sin(e),Math.cos(e)),me=class{constructor(t){this.sc=t,Object.assign(this,t.start),this.fuel=1,this.t=0,this.steps=0,this.thrust=0,this.turn=0,this.result=null,this.path=[[this.x,this.y]],this.minD=this.padDist(),this.trace=[]}padDist(){return Math.hypot(this.x-this.sc.padX,Math.max(0,this.y-N.legH-this.sc.padY))}alt(){return this.y-N.legH-nn(this.sc,this.x)}inputs(){return[this.sc.padX-this.x,this.alt(),this.vx,this.vy,this.ang,this.fuel].map((r,n)=>Math.max(-1,Math.min(1,r/le[n].scale)))}step(t){if(this.result)return;let r=N,n=r.dt,s=this.inputs(),a=t.forward(s);this.thrust=this.fuel>0?a[0]:0,this.turn=a[1],this.steps%60===0&&this.trace.push({t:this.t,inp:s,thrust:a[0],turn:a[1]}),this.ang=Kr(this.ang+this.turn*r.turnRate*n);let o=this.thrust*r.thrust;this.vx+=Math.sin(this.ang)*o*n,this.vy+=(Math.cos(this.ang)*o-r.g)*n,this.x+=this.vx*n,this.y+=this.vy*n,this.fuel=Math.max(0,this.fuel-r.burn*this.thrust*n),this.t+=n,this.steps++,this.steps%3===0&&this.path.push([this.x,this.y]),this.minD=Math.min(this.minD,this.padDist()),this.alt()<=0?this.touchdown():this.x<0||this.x>r.W?this.end("lost",`flew off the ${this.x<0?"left":"right"} edge`):this.y>r.H+120?this.end("lost","flew off into space"):this.t>=r.maxT&&this.end("timeout",`still hovering after ${r.maxT} s`)}touchdown(){let{safe:t,padW:r}=N;this.y=nn(this.sc,this.x)+N.legH,this.path.push([this.x,this.y]);let n=this.x-this.sc.padX,s=Math.abs(n)<=r/2,a=[];if(this.vy<-t.vy&&a.push(`fell too fast (vy ${this.vy.toFixed(1)} m/s, limit ${t.vy})`),Math.abs(this.vx)>t.vx&&a.push(`sliding sideways (vx ${this.vx.toFixed(1)} m/s, limit ${t.vx})`),Math.abs(this.ang)>t.ang&&a.push(`tilted ${te(this.ang)}\xB0 (limit ${te(t.ang)}\xB0)`),!a.length&&s)return this.end("landed","landed on the pad");if(s||a.push(`${Math.abs(n).toFixed(0)} m ${n<0?"left":"right"} of the pad`),a.length===1&&!s)return this.end("off-pad",`landed softly but ${a[0]}`);this.end("crashed",a.join(", "))}end(t,r){this.minD=Math.min(this.minD,this.padDist());let n=ae,s=t!=="lost"&&t!=="timeout",a=Math.hypot(this.vx,this.vy),o={air:n.air*Math.min(1,this.t/N.maxT),near:n.near*Math.max(0,1-this.minD/n.nearRange),speed:s?n.speed*Math.max(0,1-a/40):0,tilt:s?n.tilt*Math.max(0,1-Math.abs(this.ang)/1.2):0,landed:t==="landed"?n.landed:0,fuel:t==="landed"?n.fuel*this.fuel:0};for(let l in o)o[l]=Math.round(o[l]*10)/10;let i=Object.values(o).reduce((l,c)=>l+c,0);this.result={outcome:t,why:r,score:Math.round(i),parts:o,closest:Math.round(this.minD),endDist:Math.round(this.padDist()),off:Math.round(this.x-this.sc.padX),vx:this.vx,vy:this.vy,speed:a,ang:this.ang,fuel:this.fuel,t:this.t}}},te=e=>Math.round(e*180/Math.PI);var Vr=Math.ceil(N.maxT/N.dt)+2;function Ce(e,t){let r=0,n=0,s=[];for(let a of t){let o=new me(a);for(let i=0;i<Vr&&!o.result;i++)o.step(e);r+=o.result.score,s.push(o.result.score),o.result.outcome==="landed"&&n++}return{avg:r/t.length,landed:n,scores:s}}var Qr=e=>[e*3,e*2,e,e*.4,e*.1].map(t=>Math.round(t*100)/100).filter(t=>t>0);function rn(e,t,r){let n=Qr(r),s=e.clone(),a=Ce(s,t),o=[];for(let i of s.all()){let l=s.get(i);for(let c of[1,-1])for(let d of n){let p=s.set(i,l+c*d);if(p!==l){let g=Ce(s,t);o.push({name:i.name,ref:i,from:l,to:p,avg:g.avg,gain:g.avg-a.avg,landed:g.landed,scores:g.scores})}s.set(i,l)}}return o.sort((i,l)=>l.gain-i.gain),{step:r,sizes:n,base:a.avg,landed:a.landed,scores:a.scores,n:t.length,moves:o}}function sn(e,t,r,n){let s=e.clone(),a=[];for(let o=0;o<r.length;o++)for(let i=o+1;i<r.length;i++){let l=r[o],c=r[i];if(l.name===c.name)continue;s.set(l.ref,l.to),s.set(c.ref,c.to);let d=Ce(s,t);s.set(l.ref,l.from),s.set(c.ref,c.from),d.avg>Math.max(l.avg,c.avg)+.05&&a.push({a:o,b:i,avg:d.avg,gain:d.avg-n,landed:d.landed,scores:d.scores})}return a.sort((o,i)=>i.avg-o.avg)}function an(e,t,r){let n=e.clone();for(let o of r)n.set(o.ref,o.to);let s=Ce(n,t),a=r.map(o=>{if(r.length===1)return null;n.set(o.ref,o.from);let i=Ce(n,t);return n.set(o.ref,o.to),s.avg-i.avg});return{...s,credit:a}}var Xr=Object.defineProperty,Zr=Object.defineProperties,es=Object.getOwnPropertyDescriptors,Xe=Object.getOwnPropertySymbols,En=Object.prototype.hasOwnProperty,Nn=Object.prototype.propertyIsEnumerable,$t=(e,t)=>(t=Symbol[e])?t:Symbol.for("Symbol."+e),ts=Math.pow,Et=(e,t,r)=>t in e?Xr(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r,T=(e,t)=>{for(var r in t||(t={}))En.call(t,r)&&Et(e,r,t[r]);if(Xe)for(var r of Xe(t))Nn.call(t,r)&&Et(e,r,t[r]);return e},Z=(e,t)=>Zr(e,es(t)),on=(e,t)=>{var r={};for(var n in e)En.call(e,n)&&t.indexOf(n)<0&&(r[n]=e[n]);if(e!=null&&Xe)for(var n of Xe(e))t.indexOf(n)<0&&Nn.call(e,n)&&(r[n]=e[n]);return r},v=(e,t,r)=>Et(e,typeof t!="symbol"?t+"":t,r),y=(e,t,r)=>new Promise((n,s)=>{var a=l=>{try{i(r.next(l))}catch(c){s(c)}},o=l=>{try{i(r.throw(l))}catch(c){s(c)}},i=l=>l.done?n(l.value):Promise.resolve(l.value).then(a,o);i((r=r.apply(e,t)).next())}),be=function(e,t){this[0]=e,this[1]=t},Tt=(e,t,r)=>{var n=(o,i,l,c)=>{try{var d=r[o](i),p=(i=d.value)instanceof be,g=d.done;Promise.resolve(p?i[0]:i).then(w=>p?n(o==="return"?o:"next",i[1]?{done:w.done,value:w.value}:w,l,c):l({value:w,done:g})).catch(w=>n("throw",w,l,c))}catch(w){c(w)}},s=o=>a[o]=i=>new Promise((l,c)=>n(o,i,l,c)),a={};return r=r.apply(e,t),a[$t("asyncIterator")]=()=>a,s("next"),s("throw"),s("return"),a},An=(e,t,r)=>(t=e[$t("asyncIterator")])?t.call(e):(e=e[$t("iterator")](),t={},r=(n,s)=>(s=e[n])&&(t[n]=a=>new Promise((o,i,l)=>(a=s.call(e,a),l=a.done,Promise.resolve(a.value).then(c=>o({value:c,done:l}),i)))),r("next"),r("return"),t),Rn={maxFileSize:4*1024*1024*1024-1,shardSize:2*1024*1024*1024},Tn=1179993927,Fn="general.alignment",ns="split.no",Cn="split.count",rs="split.tensors.count",ss={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},Pn=class extends Error{},as=class{constructor(e){this.bytes=e,v(this,"pos",0),v(this,"view"),this.view=new DataView(e.buffer,e.byteOffset,e.byteLength)}need(e){if(this.pos+e>this.bytes.byteLength)throw new Pn}u32(){this.need(4);let e=this.view.getUint32(this.pos,!0);return this.pos+=4,e}u16(){this.need(2);let e=this.view.getUint16(this.pos,!0);return this.pos+=2,e}u64(){this.need(8);let e=Number(this.view.getBigUint64(this.pos,!0));return this.pos+=8,e}skip(e){this.need(e),this.pos+=e}str(){let e=this.u64();this.need(e);let t=new TextDecoder().decode(this.bytes.subarray(this.pos,this.pos+e));return this.pos+=e,t}skipValue(e){if(e===8)this.skip(this.u64());else if(e===9){let t=this.u32(),r=this.u64();if(t===8||t===9)for(let n=0;n<r;n++)this.skipValue(t);else this.skip(r*this.typeSize(t))}else this.skip(this.typeSize(e))}slice(e){return this.bytes.slice(e,this.pos)}typeSize(e){let t=ss[e];if(t===void 0)throw new Error(`Unknown GGUF type ${e}`);return t}},os=e=>{let t=new as(e);if(t.u32()!==Tn)throw new Error("Not a GGUF file");let r=t.u32();if(r<2)throw new Error(`Unsupported GGUF version ${r}`);let n=t.u64(),s=t.u64(),a=[],o=32,i=0,l="",c="";for(let g=0;g<s;g++){let w=t.pos,h=t.str(),f=t.u32();h===Fn&&f===4?o=t.u32():h===Cn&&f===2?i=t.u16():h==="general.architecture"&&f===8?l=t.str():h==="general.type"&&f===8?c=t.str():t.skipValue(f),a.push({key:h,raw:t.slice(w)})}let d=[];for(let g=0;g<n;g++){let w=t.pos,h=t.str(),f=t.u32();t.skip(f*8+4);let b=t.slice(w);d.push({name:h,raw:b,offset:t.u64()})}let p=Math.ceil(t.pos/o)*o;return{version:r,splitCount:i,arch:l,type:c,kvs:a,tensors:d,alignment:o,dataStart:p}},In=e=>y(void 0,null,function*(){let t=8388608;for(;;){t=Math.min(t,e.size);let r=new Uint8Array(yield e.slice(0,t).arrayBuffer());try{return os(r)}catch(n){if(!(n instanceof Pn)||t===e.size)throw n;t*=4}}}),is=e=>y(void 0,null,function*(){let t=yield In(e);return{arch:t.arch,type:t.type,splitCount:t.splitCount,tensorNames:t.tensors.map(r=>r.name)}}),ls=class{constructor(){v(this,"parts",[]),v(this,"length",0)}bytes(e){this.parts.push(e),this.length+=e.byteLength}num(e,t,r){let n=new Uint8Array(t);r(new DataView(n.buffer)),this.bytes(n)}u16(e){this.num(e,2,t=>t.setUint16(0,e,!0))}u32(e){this.num(e,4,t=>t.setUint32(0,e,!0))}i32(e){this.num(e,4,t=>t.setInt32(0,e,!0))}u64(e){this.num(e,8,t=>t.setBigUint64(0,BigInt(e),!0))}str(e){let t=new TextEncoder().encode(e);this.u64(t.byteLength),this.bytes(t)}finish(e){let t=Math.ceil(this.length/e)*e,r=new Uint8Array(t),n=0;for(let s of this.parts)r.set(s,n),n+=s.byteLength;return r}},cs=e=>y(void 0,null,function*(){let{maxFileSize:t,shardSize:r}=Rn;if(e.size<t)return[e];let n=yield In(e);if(n.splitCount>1)throw new Error("A shard of a split GGUF is bigger than 4GB, please split the model into smaller shards");let{tensors:s,alignment:a,dataStart:o}=n,i=e.size-o,l=[],c=0;s.forEach((w,h)=>{let f=h+1<s.length?s[h+1].offset:i;if(f<w.offset||h===0&&w.offset!==0)throw new Error("GGUF tensors are not stored in order");(l.length===0||f-c>r)&&(l.push([]),c=w.offset),l[l.length-1].push(w)});let d=n.kvs.find(w=>w.key===Fn),p=(e.name||"model").replace(/\.gguf$/i,""),g=w=>String(w).padStart(5,"0");return l.map((w,h)=>{let f=w[0].offset,b=h+1<l.length?l[h+1][0].offset:i,m=h===0?n.kvs.filter(M=>!M.key.startsWith("split.")):d?[d]:[],_=new ls;_.u32(Tn),_.u32(n.version),_.u64(w.length),_.u64(m.length+3);for(let M of m)_.bytes(M.raw);_.str(ns),_.u32(2),_.u16(h),_.str(Cn),_.u32(2),_.u16(l.length),_.str(rs),_.u32(5),_.i32(s.length);for(let M of w)_.bytes(M.raw),_.u64(M.offset-f);let k=_.finish(a),S=e.slice(o+f,o+b);return new File([k,S],`${p}-${g(h+1)}-of-${g(l.length)}.gguf`)})}),Ln=1,Un={erro_evt:{name:"erro_evt",structName:"glue_msg_error",className:"GlueMsgError",fields:[{type:"str",name:"message",isNullable:!1}]},load_req:{name:"load_req",structName:"glue_msg_load_req",className:"GlueMsgLoadReq",fields:[{type:"arr_str",name:"model_paths",isNullable:!1},{type:"str",name:"mmproj_path",isNullable:!0},{type:"bool",name:"n_ctx_auto",isNullable:!1},{type:"bool",name:"use_mmap",isNullable:!1},{type:"bool",name:"use_mlock",isNullable:!1},{type:"int",name:"n_gpu_layers",isNullable:!1},{type:"bool",name:"token_embd_on_gpu",isNullable:!0},{type:"int",name:"rpc_mem_max",isNullable:!0},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_threads",isNullable:!1},{type:"str",name:"model_alias",isNullable:!0},{type:"int",name:"log_level",isNullable:!0},{type:"bool",name:"embeddings",isNullable:!0},{type:"bool",name:"offload_kqv",isNullable:!0},{type:"int",name:"n_batch",isNullable:!0},{type:"int",name:"n_ubatch",isNullable:!0},{type:"int",name:"n_parallel",isNullable:!0},{type:"str",name:"pooling_type",isNullable:!0},{type:"str",name:"rope_scaling_type",isNullable:!0},{type:"float",name:"rope_freq_base",isNullable:!0},{type:"float",name:"rope_freq_scale",isNullable:!0},{type:"float",name:"yarn_ext_factor",isNullable:!0},{type:"float",name:"yarn_attn_factor",isNullable:!0},{type:"float",name:"yarn_beta_fast",isNullable:!0},{type:"float",name:"yarn_beta_slow",isNullable:!0},{type:"int",name:"yarn_orig_ctx",isNullable:!0},{type:"str",name:"cache_type_k",isNullable:!0},{type:"str",name:"cache_type_v",isNullable:!0},{type:"bool",name:"kv_unified",isNullable:!0},{type:"bool",name:"flash_attn",isNullable:!0},{type:"bool",name:"swa_full",isNullable:!0},{type:"int",name:"n_ctx_checkpoints",isNullable:!0},{type:"int",name:"checkpoint_min_step",isNullable:!0},{type:"str",name:"chat_template",isNullable:!0},{type:"bool",name:"jinja",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_keys",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_vals",isNullable:!0},{type:"bool",name:"reasoning",isNullable:!0},{type:"int",name:"image_min_tokens",isNullable:!0},{type:"int",name:"image_max_tokens",isNullable:!0},{type:"bool",name:"warmup",isNullable:!0},{type:"bool",name:"no_kv_offload",isNullable:!0},{type:"bool",name:"mmproj_offload",isNullable:!0},{type:"bool",name:"cont_batching",isNullable:!0},{type:"int",name:"n_keep",isNullable:!0},{type:"bool",name:"ctx_shift",isNullable:!0},{type:"bool",name:"cache_idle_slots",isNullable:!0},{type:"int",name:"n_cache_reuse",isNullable:!0},{type:"arr_str",name:"lora_paths",isNullable:!0},{type:"arr_float",name:"lora_scales",isNullable:!0},{type:"bool",name:"lora_init_without_apply",isNullable:!0},{type:"str",name:"spec_draft_model",isNullable:!0},{type:"int",name:"spec_draft_ngl",isNullable:!0},{type:"int",name:"spec_draft_n_max",isNullable:!0},{type:"int",name:"spec_draft_n_min",isNullable:!0},{type:"float",name:"spec_draft_p_min",isNullable:!0},{type:"int",name:"spec_draft_threads",isNullable:!0},{type:"int",name:"spec_draft_threads_batch",isNullable:!0},{type:"str",name:"spec_type",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_n",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_m",isNullable:!0},{type:"int",name:"spec_ngram_simple_min_hits",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_min",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_max",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_match",isNullable:!0},{type:"arr_str",name:"kv_overrides_keys",isNullable:!0},{type:"arr_str",name:"kv_overrides_vals",isNullable:!0},{type:"int",name:"reasoning_budget_tokens",isNullable:!0},{type:"str",name:"reasoning_budget_message",isNullable:!0},{type:"str",name:"reasoning_format",isNullable:!0},{type:"bool",name:"skip_chat_parsing",isNullable:!0},{type:"bool",name:"prefill_assistant",isNullable:!0}]},load_res:{name:"load_res",structName:"glue_msg_load_res",className:"GlueMsgLoadRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"n_rpc_workers",isNullable:!1},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_batch",isNullable:!1},{type:"int",name:"n_ubatch",isNullable:!1},{type:"int",name:"n_vocab",isNullable:!1},{type:"int",name:"n_ctx_train",isNullable:!1},{type:"int",name:"n_embd",isNullable:!1},{type:"int",name:"n_layer",isNullable:!1},{type:"arr_str",name:"metadata_key",isNullable:!1},{type:"arr_str",name:"metadata_val",isNullable:!1},{type:"int",name:"token_bos",isNullable:!1},{type:"int",name:"token_eos",isNullable:!1},{type:"int",name:"token_eot",isNullable:!1},{type:"arr_int",name:"list_tokens_eog",isNullable:!1},{type:"bool",name:"add_bos_token",isNullable:!1},{type:"bool",name:"add_eos_token",isNullable:!1},{type:"bool",name:"has_encoder",isNullable:!1},{type:"int",name:"token_decoder_start",isNullable:!1},{type:"str",name:"media_marker",isNullable:!1},{type:"bool",name:"has_image_input",isNullable:!1},{type:"bool",name:"has_audio_input",isNullable:!1},{type:"bool",name:"has_video_input",isNullable:!1},{type:"bool",name:"has_audio_output",isNullable:!1},{type:"bool",name:"has_chat",isNullable:!1},{type:"bool",name:"has_audio_stream",isNullable:!1},{type:"bool",name:"has_live_asr",isNullable:!1},{type:"bool",name:"has_audio_duplex",isNullable:!1},{type:"int",name:"audio_input_rate",isNullable:!1},{type:"int",name:"audio_output_rate",isNullable:!1},{type:"int",name:"audio_output_channels",isNullable:!1},{type:"arr_str",name:"audio_voices",isNullable:!1}]},cmpl_req:{name:"cmpl_req",structName:"glue_msg_completion_req",className:"GlueMsgCompletionReq",fields:[{type:"bool",name:"is_chat",isNullable:!1},{type:"bool",name:"is_asr",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},cmpl_res:{name:"cmpl_res",structName:"glue_msg_completion_res",className:"GlueMsgCompletionRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},embd_req:{name:"embd_req",structName:"glue_msg_embedding_req",className:"GlueMsgEmbeddingReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},embd_res:{name:"embd_res",structName:"glue_msg_embedding_res",className:"GlueMsgEmbeddingRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rrnk_req:{name:"rrnk_req",structName:"glue_msg_rerank_req",className:"GlueMsgRerankReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rrnk_res:{name:"rrnk_res",structName:"glue_msg_rerank_res",className:"GlueMsgRerankRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},sys1_req:{name:"sys1_req",structName:"glue_msg_systemone_req",className:"GlueMsgSystemoneReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},sys1_res:{name:"sys1_res",structName:"glue_msg_systemone_res",className:"GlueMsgSystemoneRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},tts__req:{name:"tts__req",structName:"glue_msg_tts_req",className:"GlueMsgTtsReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},tts__res:{name:"tts__res",structName:"glue_msg_tts_res",className:"GlueMsgTtsRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtst_req:{name:"rtst_req",structName:"glue_msg_realtime_start_req",className:"GlueMsgRealtimeStartReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rtst_res:{name:"rtst_res",structName:"glue_msg_realtime_start_res",className:"GlueMsgRealtimeStartRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtsd_req:{name:"rtsd_req",structName:"glue_msg_realtime_send_req",className:"GlueMsgRealtimeSendReq",fields:[{type:"int",name:"req_id",isNullable:!1},{type:"str",name:"data_json",isNullable:!1}]},rtsd_res:{name:"rtsd_res",structName:"glue_msg_realtime_send_res",className:"GlueMsgRealtimeSendRes",fields:[{type:"bool",name:"success",isNullable:!1}]},gres_req:{name:"gres_req",structName:"glue_msg_get_result_req",className:"GlueMsgGetResultReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},gres_res:{name:"gres_res",structName:"glue_msg_get_result_res",className:"GlueMsgGetResultRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"bool",name:"has_more",isNullable:!1},{type:"bool",name:"is_error",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"raw",name:"data_raw",isNullable:!1}]},cncl_req:{name:"cncl_req",structName:"glue_msg_cancel_req",className:"GlueMsgCancelReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},cncl_res:{name:"cncl_res",structName:"glue_msg_cancel_res",className:"GlueMsgCancelRes",fields:[{type:"bool",name:"success",isNullable:!1}]},slsv_req:{name:"slsv_req",structName:"glue_msg_slot_save_req",className:"GlueMsgSlotSaveReq",fields:[{type:"int",name:"id_slot",isNullable:!1}]},slsv_res:{name:"slsv_res",structName:"glue_msg_slot_save_res",className:"GlueMsgSlotSaveRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_req:{name:"slrs_req",structName:"glue_msg_slot_restore_req",className:"GlueMsgSlotRestoreReq",fields:[{type:"int",name:"id_slot",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_res:{name:"slrs_res",structName:"glue_msg_slot_restore_res",className:"GlueMsgSlotRestoreRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1}]},tokn_req:{name:"tokn_req",structName:"glue_msg_tokenize_req",className:"GlueMsgTokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},tokn_res:{name:"tokn_res",structName:"glue_msg_tokenize_res",className:"GlueMsgTokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_req:{name:"dtkn_req",structName:"glue_msg_detokenize_req",className:"GlueMsgDetokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_res:{name:"dtkn_res",structName:"glue_msg_detokenize_res",className:"GlueMsgDetokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},tbop_req:{name:"tbop_req",structName:"glue_msg_test_backend_ops_req",className:"GlueMsgTestBackendOpsReq",fields:[{type:"arr_str",name:"args",isNullable:!1}]},tbop_res:{name:"tbop_res",structName:"glue_msg_test_backend_ops_res",className:"GlueMsgTestBackendOpsRes",fields:[{type:"int",name:"retcode",isNullable:!1},{type:"bool",name:"success",isNullable:!1}]}},Ie=new Uint8Array([71,76,85,69]),Ft=0,ds=1,us=2,hs=3,fs=4,ms=5,ps=6,gs=7,ws=8,ys=9,bs=10,Dn={str:fs,int:us,float:hs,bool:ds,raw:ms,arr_str:ys,arr_int:gs,arr_float:ws,arr_bool:ps,arr_raw:bs,null:Ft};function _s(e){let t=0,r=new DataView(e.buffer),n=()=>{let m=r.getUint32(t,!0);return t+=4,m},s=()=>{let m=r.getInt32(t,!0);return t+=4,m},a=()=>{let m=r.getFloat32(t,!0);return t+=4,m},o=()=>n()!==0,i=m=>{let _=m??n(),k=new TextDecoder().decode(e.slice(t,t+_));return t+=_,k},l=()=>{let m=n(),_=e.slice(t,t+m);return t+=m,_},c=m=>{let _=n(),k=new Array(_);for(let S=0;S<_;S++)k[S]=m();return k},d=()=>null,p=m=>{switch(m.type){case"str":return i();case"int":return s();case"float":return a();case"bool":return o();case"raw":return l();case"arr_str":return c(i);case"arr_int":return c(s);case"arr_float":return c(a);case"arr_bool":return c(o);case"arr_raw":return c(l);case"null":return d()}},g=e[0]===Ie[0]&&e[1]===Ie[1]&&e[2]===Ie[2]&&e[3]===Ie[3];if(t+=4,!g)throw new Error("Invalid magic number");if(n()!==Ln)throw new Error("Invalid version number");let h=i(8),f=Un[h];if(!f)throw new Error(`Unknown message name: ${h}`);let b={_name:h};for(let m of f.fields){let _=n();if(_===Ft){if(!m.isNullable)throw new Error(`${h}: Expect field ${m.name} to be non-nullable`);b[m.name]=null;continue}if(_!==Dn[m.type])throw new Error(`${h}: Expect field ${m.name} to have type ${m.type}`);b[m.name]=p(m)}return b}function vs(e){let t=Un[e._name];if(!t)throw new Error(`Unknown message name: ${e._name}`);let r=[],n=h=>{let f=new ArrayBuffer(4);new DataView(f).setUint32(0,h,!0),r.push(new Uint8Array(f))},s=h=>{let f=new ArrayBuffer(4);new DataView(f).setInt32(0,h,!0),r.push(new Uint8Array(f))},a=h=>{let f=new ArrayBuffer(4);new DataView(f).setFloat32(0,h,!0),r.push(new Uint8Array(f))},o=h=>{n(h?1:0)},i=h=>{let f=new TextEncoder().encode(h);n(f.byteLength),r.push(f)},l=h=>{n(h.byteLength),r.push(h)},c=(h,f)=>{n(h.length);for(let b of h)f(b)},d=()=>{};r.push(Ie),n(Ln);{let h=new TextEncoder().encode(e._name);r.push(h)}for(let h of t.fields){let f=e[h.name];if(!h.isNullable&&f==null)throw new Error(`${e._name}: Expect field ${h.name} to be non-nullable`);if(f==null){n(Ft);continue}switch(n(Dn[h.type]),h.type){case"str":i(f);break;case"int":s(f);break;case"float":a(f);break;case"bool":o(f);break;case"raw":l(f);break;case"arr_str":c(f,i);break;case"arr_int":c(f,s);break;case"arr_float":c(f,a);break;case"arr_bool":c(f,o);break;case"arr_raw":c(f,l);break;case"null":d();break}}let p=r.reduce((h,f)=>h+f.byteLength,0),g=new Uint8Array(p),w=0;for(let h of r)g.set(h,w),w+=h.byteLength;return g}var Ta=new TextDecoder,ln=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,cn=e=>{let t=e.match(ln);return t?{baseURL:e.replace(ln,""),current:parseInt(t[1]),total:parseInt(t[2])}:{baseURL:e,current:1,total:1}},ks=e=>{e.every(r=>!!r.name)&&e.length>1&&e.sort((n,s)=>{let a=cn(n.name),o=cn(s.name);return a.current-o.current})},xs=e=>new Promise(t=>setTimeout(t,e)),dn=e=>typeof document>"u"?new URL(e,self.location.href).href:new URL(e,document.baseURI).href,un=(e,t)=>Array(Math.max(t-String(e).length+1,0)).join("0")+e,gt=e=>e.reduce((t,r)=>t+r,0),et=e=>!!e?.startsWith,On="mmproj.gguf",Wn="draft.gguf",hn=e=>y(void 0,null,function*(){let t;try{t=yield is(e)}catch{return{role:"model"}}if(t.arch==="clip")return{role:"mmproj"};if(t.type==="adapter")return{role:"lora"};if(t.arch==="dflash")return{role:"draft",spec_type:"draft-dflash"};if(t.arch==="eagle3")return{role:"draft",spec_type:"draft-eagle3"};if(t.splitCount<=1){let r=new Set,n=new Set;for(let s of t.tensorNames){let a=s.match(/^blk\.(\d+)\.(nextn\.)?/);a&&(r.add(a[1]),a[2]&&n.add(a[1]))}if(n.size>0&&[...r].every(s=>n.has(s)))return{role:"draft",spec_type:"draft-mtp"}}return{role:"model"}}),Ss=(e,t,...r)=>y(void 0,[e,t,...r],function*(n,s,a=[]){let o=[],i=null,l=null,c=[...a],d=(b,m)=>{if(l)throw new Error("More than one speculative draft model is given");l={blob:b,spec_type:m}};if(s){let b=yield hn(s);d(s,b.role==="draft"?b.spec_type:"draft-simple")}for(let b of n){let m=yield hn(b);if(m.role==="mmproj"){if(i)throw new Error("More than one mmproj file is given");i=b}else m.role==="lora"?c.push(b):m.role==="draft"?d(b,m.spec_type):o.push(b)}if(o.length===0)throw new Error("No model file is given");o.length===1&&o.splice(0,1,...yield cs(o[0])),ks(o);let p=o.map((b,m)=>({blob:b,name:`model-${un(m+1,5)}-of-${un(o.length,5)}.gguf`})),g=i?{blob:i,name:On}:null,w=l,h=w?{blob:w.blob,name:Wn,spec_type:w.spec_type}:null,f=c.map((b,m)=>({blob:b,name:`lora-${m+1}.gguf`}));return{llm:p,mmproj:g,draft:h,loras:f,all:[...p,...g?[g]:[],...h?[{blob:h.blob,name:h.name}]:[],...f]}}),fn=()=>(e=>y(void 0,null,function*(){try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(e)}catch{return!1}}))(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11])),Ms=()=>y(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11]))}),$s=()=>y(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}),Ze=()=>!!WebAssembly.Suspending,mn=()=>!!navigator.gpu,jn=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11])),Es=()=>y(void 0,null,function*(){if(!(yield Ms()))throw new Error("WebAssembly runtime does not support exception handling");if(!(yield $s()))throw new Error("WebAssembly runtime does not support SIMD")}),wt=()=>!!navigator.userAgent.match(/Firefox\/([0-9\.]+)(?:\s|$)/),Ns=/^.*\.gguf(?:\?.*)?$/,As=e=>Ns.test(e),qn=()=>!!navigator.userAgent.match(/Version\/([0-9\._]+).*Mobile.*Safari.*/),zn=e=>{let t=URL.createObjectURL(et(e)?new Blob([e],{type:"text/javascript"}):e);return new Worker(t,{type:"module"})},Rs=e=>(...t)=>{let r=[],n,s;return r.push(new Promise((a,o)=>{n=a,s=o})),e(...t,(a,o,i)=>{if(i){s(i);return}n([a,o]),r.push(new Promise((l,c)=>{n=l,s=c}))}),(function(){return Tt(this,null,function*(){let a;for(let o=0,i=!1;!i;o++)[a,i]=yield new be(r[o]),delete r[o],a!==void 0&&(yield a)})})()},Qe=e=>Ze()||e,Ts=()=>!Ze()||!jn(),pn=16,gn={autoMinSize:2.5*1024*1024*1024,mainMemMax:3584},yt="b12637-0b51bb2",Fs=`// Start the main llama.cpp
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
`,Cs=`let accessHandle;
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
`,Ps=`// Firefox resolves WebGPU promises (onSubmittedWorkDone, mapAsync) only on a 100 ms timer: https://bugzilla.mozilla.org/show_bug.cgi?id=1870699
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
`,wn=`// transport for ggml-rpc between wasm instances, see cpp/wllama-rpc-transport.cpp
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
`,Bn=new WeakMap,Is=e=>Bn.get(e),Ls=class{isSupported(){var e;return typeof navigator<"u"&&"storage"in navigator&&!!((e=navigator.storage)!=null&&e.getDirectory)}read(e){return y(this,null,function*(){try{let n=yield(yield(yield Ke()).getFileHandle(e)).getFile();return Bn.set(n,[Gn,e]),n}catch{return null}})}write(e,t,r,n=0){return y(this,null,function*(){let s=yield yn(e,n),a=t.getReader();try{for(;;){let{done:o,value:i}=yield a.read();if(o)break;yield s.write(i)}}finally{yield s.close()}})}canWriteAt(){return!0}openWriter(e,t){return y(this,null,function*(){let r=yield yn(e,t),n=Promise.resolve(),s=a=>n=n.then(a,a);return{write:(a,o)=>s(()=>r.writeAt(a,o)),close:()=>s(()=>r.close())}})}getSize(e){return y(this,null,function*(){try{return(yield(yield(yield Ke()).getFileHandle(e)).getFile()).size}catch{return-1}})}list(){return y(this,null,function*(){let e=yield Ke(),t=[];try{for(var r=An(e.entries()),n,s,a;n=!(s=yield r.next()).done;n=!1){let[o,i]=s.value;if(i.kind==="file"){let l=yield i.getFile();t.push({key:o,size:l.size})}}}catch(o){a=[o]}finally{try{n&&(s=r.return)&&(yield s.call(r))}finally{if(a)throw a[0]}}return t})}delete(e){return y(this,null,function*(){try{yield(yield Ke()).removeEntry(e)}catch(t){if(t?.name!=="NotFoundError")throw t}})}},Gn="cache";function Ke(){return y(this,null,function*(){return(yield navigator.storage.getDirectory()).getDirectoryHandle(Gn,{create:!0})})}function yn(e,t){return y(this,null,function*(){let r=zn(Cs),n,s;r.onmessage=o=>{o.data.ok?n(null):o.data.err&&s(o.data.err)},r.onerror=o=>{var i;return s?.((i=o.message)!=null?i:o)};let a=o=>new Promise((i,l)=>{n=i,s=l,r.postMessage(o,qn()?void 0:{transfer:"buf"in o&&o.buf?[o.buf.buffer]:[]})});return yield a({action:"open",filename:e,offset:t}),{write:o=>a({action:"write",buf:o}),writeAt:(o,i)=>a({action:"write-at",buf:i,pos:o}),close:()=>y(this,null,function*(){yield a({action:"close"}),r.terminate()})}})}var Us="fs.read_req",bn="wllama_js",Ds=`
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
`,bt=class{constructor(e,t,r,n){v(this,"resources"),v(this,"logger"),v(this,"suppressNativeLog"),v(this,"taskQueue",[]),v(this,"taskId",1),v(this,"resultQueue",[]),v(this,"busy",!1),v(this,"exited",!1),v(this,"exitCtrl",new AbortController),v(this,"worker"),v(this,"multiThread"),v(this,"nbThread"),v(this,"useAsyncFile"),v(this,"fileBlobs",new Map),this.resources=e,this.nbThread=t,this.multiThread=t>0,this.logger=n,this.suppressNativeLog=r,this.useAsyncFile=Qe(e.compat)}compileWasm(){return y(this,null,function*(){let e=this.resources.wasmPath,t=()=>fetch(e,{credentials:"same-origin",signal:this.exitCtrl.signal});if(typeof WebAssembly.compileStreaming=="function")try{return yield WebAssembly.compileStreaming(t())}catch(n){this.throwIfExited(),this.logger.warn(`wasm streaming compile failed: ${n}; falling back to ArrayBuffer instantiation`)}let r=yield t();if(!r.ok)throw new Error(`Failed to fetch wasm from ${e}`);return yield WebAssembly.compile(yield r.arrayBuffer())})}getModuleCode(e){return y(this,null,function*(){let t;if(this.resources.jsPath)if(this.resources.jsPath.code)t=this.resources.jsPath.code;else if(et(this.resources.jsPath)){let r=yield fetch(this.resources.jsPath,{signal:this.exitCtrl.signal});if(!r.ok)throw new Error(`Failed to fetch worker code from ${this.resources.jsPath}`);t=yield r.text()}else throw new Error("No JS code provided for worker");else return this.getEmbeddedModuleCode(e);return t.includes("var Module")?t:(this.logger.warn('The worker JS has no emscripten code, using the JS embedded in the wasm file. The "worker" option of setCompat() is no longer needed.'),this.getEmbeddedModuleCode(e))})}getEmbeddedModuleCode(e){let t=WebAssembly.Module.customSections(e,bn);if(t.length===0)throw new Error(`The wasm file "${this.resources.wasmPath}" does not contain the JS code ("${bn}" section). Make sure the wasm file comes from the same version of wllama.`);return new TextDecoder().decode(t[0])}throwIfExited(){if(this.exited)throw new x("The model was unloaded","model_not_loaded")}moduleInit(e,t){return y(this,null,function*(){let r,n;try{r=yield this.compileWasm(),n=Ds+(yield this.getModuleCode(r))}catch(c){throw this.throwIfExited(),c}this.throwIfExited(),this.resources.noWebGPU&&(n='try{Object.defineProperty(WorkerNavigator.prototype,"gpu",{get:()=>({requestAdapter:async()=>null})});}catch(e){}'+n);let s=n.replace("var Module","var ___Module"),a={pathConfig:{"wllama.wasm":this.resources.wasmPath},nbThread:this.nbThread,compat:this.resources.compat},o=[`const RUN_OPTIONS = ${JSON.stringify(a)};`,Ps,`function wModuleInit() { ${s}; return Module; }`,wn,Fs].join(`;

`);this.worker=zn(o),this.worker.onmessage=this.onRecvMsg.bind(this),this.worker.onerror=this.logger.error;let i=yield this.pushTask({verb:"module.init",args:[new Blob([wn,`;
`,n],{type:"text/javascript"}),this.useAsyncFile,r,t],callbackId:this.taskId++}),l=[];for(let c of e){let d=!this.useAsyncFile,p=yield this.fileAlloc(c.name,c.blob.size,d,this.useAsyncFile?Is(c.blob):void 0);l.push(T({id:p},c)),this.useAsyncFile&&this.fileBlobs.set(c.name,c.blob)}return this.useAsyncFile||(yield Promise.all(l.map(c=>this.fileWrite(c.id,c.blob)))),i})}wllamaStart(){return y(this,null,function*(){let e=yield this.pushTask({verb:"wllama.start",args:[],callbackId:this.taskId++});return this.parseResult(e)})}wllamaAction(e,t){return y(this,null,function*(){let r=vs(t),n=yield this.pushTask({verb:"wllama.action",args:[e,r],callbackId:this.taskId++}),s=_s(n);if(s._name==="erro_evt")throw new x(s.message,"inference_error");return s})}wllamaExit(){return y(this,null,function*(){this.worker&&this.worker.terminate(),this.exited=!0,this.exitCtrl.abort(),this.rejectAll(new x("The model was unloaded","model_not_loaded"))})}rpcServe(e,t){return y(this,null,function*(){yield this.pushTask({verb:"rpc.serve",args:[e,t],callbackId:this.taskId++})})}wllamaDebug(){return y(this,null,function*(){let e=yield this.pushTask({verb:"wllama.debug",args:[],callbackId:this.taskId++});return JSON.parse(e)})}fileAlloc(e,t,r,n){return y(this,null,function*(){return(yield this.pushTask({verb:"fs.alloc",args:[e,t,r,n],callbackId:this.taskId++})).fileId})}fileWrite(e,t){return y(this,null,function*(){let r=t.stream().getReader(),n=0;for(;;){let{done:s,value:a}=yield r.read();if(s)break;let o=a.byteLength;yield this.pushTask({verb:"fs.write",args:[e,a,n],callbackId:this.taskId++},[a.buffer]),n+=o}})}fileReadResponse(e,t,r){return y(this,null,function*(){var n;try{let s=this.fileBlobs.get(e);if(!s)throw new Error(`blob not found for name="${e}"`);let o=yield s.slice(t,t+r).arrayBuffer();this.worker.postMessage({verb:"fs.read_res",args:[o]},{transfer:[o]})}catch(s){this.logger.error("fileReadResponse failed, terminating worker:",s),(n=this.worker)==null||n.terminate(),this.worker=void 0,this.abort(`File read failed: ${s}`,s.stack||"")}})}parseResult(e){let t=JSON.parse(e);if(t&&t.error)throw new $n("Unknown error, please see console.log","");return t}pushTask(e,t){return new Promise((r,n)=>{if(this.exited){n(new x("The model was unloaded","model_not_loaded"));return}this.taskQueue.push({resolve:r,reject:n,param:e,buffers:t}),this.runTaskLoop()})}runTaskLoop(){return y(this,null,function*(){var e;if(!this.busy){for(this.busy=!0;;){let t=this.taskQueue.shift();if(!t)break;this.resultQueue.push(t),this.worker.postMessage(t.param,qn()?void 0:{transfer:(e=t.buffers)!=null?e:[]})}this.busy=!1}})}onRecvMsg(e){if(!e.data)return;let{verb:t,args:r}=e.data;if(t&&t.startsWith("console.")){if(this.suppressNativeLog)return;t.endsWith("debug")&&this.logger.debug(...r),t.endsWith("log")&&this.logger.log(...r),t.endsWith("warn")&&this.logger.warn(...r),t.endsWith("error")&&this.logger.error(...r);return}else if(t==="signal.abort"){let[o,i,l,c]=r;c&&this.logger.error(c);let d="",p=String(i).replace("Build with -sASSERTIONS for more info.","");o==="abort"?(p=`(ABORT) ${p}`,d=l.replace(/\|/g,`
`)):o==="exception"&&(d=l),this.logger.error(`Stack trace (${o}):
`+d),this.abort(p,d);return}if(t===Us){let[o,i,l]=r;this.fileReadResponse(o,i,l).catch(()=>{});return}let{callbackId:n,result:s,err:a}=e.data;if(n){let o=this.resultQueue.findIndex(i=>i.param.callbackId===n);if(o!==-1){let i=this.resultQueue.splice(o,1)[0];a?i.reject(a):i.resolve(s)}else this.logger.error(`Cannot find waiting task with callbackId = ${n}`)}}abort(e,t){this.rejectAll(new $n(e.length==0?"(unknown error)":e,t))}rejectAll(e){for(;this.resultQueue.length>0;){let t=this.resultQueue.pop();if(!t)break;t.reject(e)}for(;this.taskQueue.length>0;){let t=this.taskQueue.pop();if(!t)break;t.reject(e)}}},Nt="https://huggingface.co",Os=["Q4_K_M","Q8_0"];function Ws(e,t){return y(this,null,function*(){var r;let n=`${Nt}/api/models/${e}/tree/main?recursive=true`,s={Accept:"application/json"};t&&(s.Authorization=`Bearer ${t}`);let a=yield fetch(n,{headers:s});if(!a.ok){let o=a.statusText;try{o=(r=(yield a.json()).error)!=null?r:o}catch{}throw new Error(`HF API error (${a.status}): ${o}`)}return a.json()})}function _t(e,t){let r=t.match(/^(.+)-(\d{5})-of-(\d{5})\.gguf$/i);if(!r)return t;let n=`${r[1]}-00001-of-${r[3]}.gguf`;return e.some(s=>s.path===n)?n:t}function _n(e,t,r){let n=e.filter(s=>{if(s.type!=="file"||!s.path.toLowerCase().endsWith(".gguf"))return!1;let a=s.path.toLowerCase().includes("mmproj");return r?a:!a});if(n.length===0)return null;if(t){let s=t.toUpperCase(),a=n.find(o=>o.path.toUpperCase().includes(s));return a?_t(n,a.path):null}for(let s of Os){let a=n.find(o=>o.path.toUpperCase().includes(s));if(a)return _t(n,a.path)}return _t(n,n[0].path)}function js(e){return y(this,null,function*(){let{repo:t,file:r,quant:n,mmprojFile:s,mmprojQuant:a,hfToken:o}=e,i=yield Ws(t,o),l=r??_n(i,n,!1);if(!l)throw new Error(`No GGUF file found in repo "${t}"`);let c={url:`${Nt}/${t}/resolve/main/${l}`};if(s||a!==void 0){let d=s??_n(i,a,!0);d&&(c.mmprojUrl=`${Nt}/${t}/resolve/main/${d}`)}if(o){let d=new URLSearchParams({token:o});c.url+=`?${d}`,c.mmprojUrl&&(c.mmprojUrl+=`?${d}`)}return c})}function qs(e,t){return y(this,null,function*(){if(!e.includes("/resolve/"))return;let r=e.replace("/resolve/","/raw/");try{let s=(yield fetch(r,{headers:t}).then(a=>a.text())).match(/^oid sha256:([0-9a-f]{64})$/m);return s?s[1]:void 0}catch{return}})}function vt(e){return{algorithm:"SHA-256",value:e}}var zs=class{isSupported(){var e;return typeof navigator<"u"&&typeof((e=navigator.crossOriginStorage)==null?void 0:e.getFileHandle)=="function"}read(e){return y(this,null,function*(){try{return(yield navigator.crossOriginStorage.getFileHandle(vt(e))).getFile()}catch{return null}})}write(e,t){return y(this,null,function*(){let n=yield(yield navigator.crossOriginStorage.getFileHandle(vt(e),{create:!0,origins:"*"})).createWritable(),s=t.getReader();try{for(;;){let{done:a,value:o}=yield s.read();if(a)break;yield n.write(o)}}finally{yield n.close()}})}getSize(e){return y(this,null,function*(){try{return(yield(yield navigator.crossOriginStorage.getFileHandle(vt(e))).getFile()).size}catch{return-1}})}list(){return y(this,null,function*(){throw new Error("not implemented")})}delete(e){return y(this,null,function*(){throw new Error("not implemented")})}},Bs=class{constructor(){v(this,"cos",new zs),v(this,"priv",new Ls)}isSupported(){return this.priv.isSupported()}read(e,t){return y(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){let r=yield this.cos.read(t.sha256);if(r)return r}return this.priv.read(e)})}write(e,t,r,n=0){return y(this,null,function*(){if(r?.sha256&&this.cos.isSupported()){if(n>0)throw new Error("COS backend cannot write at an offset");yield this.cos.write(r.sha256,t)}else yield this.priv.write(e,t,void 0,n)})}canWriteAt(e){return!(e?.sha256&&this.cos.isSupported())}openWriter(e,t,r){if(!this.canWriteAt(r))throw new Error("COS backend cannot write at an offset");return this.priv.openWriter(e,t)}getSize(e,t){return y(this,null,function*(){if(t?.sha256&&this.cos.isSupported()){let r=yield this.cos.getSize(t.sha256);if(r!==-1)return r}return this.priv.getSize(e)})}list(){return y(this,null,function*(){return this.priv.list()})}delete(e){return y(this,null,function*(){return this.priv.delete(e)})}},pe="__metadata__",Pe="__partial__",Gs=5,Hs=4,kt={partsMinSize:64*1024*1024,partSize:32*1024*1024,savePrefixEvery:256*1024*1024},Js="polyfill_for_older_version";function xt(e){if(e&&e.sha256)return{sha256:e.sha256}}var Ct=class{constructor(e=[new Bs]){v(this,"sb");for(let t of e)if(t.isSupported()){this.sb=t;return}throw new Error("No supported storage backend found")}getNameFromURL(e){return y(this,null,function*(){return Mt(e,"")})}write(e,t,r){return y(this,null,function*(){yield this.sb.write(e,t),yield this.writeMetadata(e,r)})}download(e){return y(this,arguments,function*(t,r={}){var n,s,a,o,i,l,c,d,p,g,w,h,f,b,m,_;let k=yield Mt(t,""),S=yield qs(t,(n=r.headers)!=null?n:{}),M=S?{sha256:S}:void 0,H=(o=(a=(s=this.sb).canWriteAt)==null?void 0:a.call(s,M))!=null?o:!1,F=0,Y="",ee=yield this.sb.getSize(k,M);if(ee!==-1){let U=yield this.readMetadata(k);if(U?.originalURL===t&&U.originalSize===ee){let X=T(T({},U),(i=r.metadataAdditional)!=null?i:{});JSON.stringify(X)!==JSON.stringify(U)&&(yield this.writeMetadata(k,X));return}let E=U?null:yield this.readMetadata(`${Pe}${k}`),Me=Math.min((l=E?.contiguous)!=null?l:ee,ee);if(H&&E?.originalURL===t&&Sn(E.etag)&&Me<E.originalSize)F=Me,Y=E.etag;else{let X=yield fetch(t,T({method:"HEAD"},r.headers?{headers:r.headers}:{})),se=parseInt((c=X.headers.get("content-length"))!=null?c:"0",10),He=xn(X.headers.get("etag")),mt=E?.contiguous===void 0||E.contiguous===se;if(se>0&&se===ee&&mt){yield this.writeMetadata(k,T({originalURL:t,originalSize:se,etag:He,sha256:S},(d=r.metadataAdditional)!=null?d:{}));return}yield this.sb.delete(k),yield this.sb.delete(`${pe}${k}`)}}let Q=(p=r.retries)!=null?p:Gs,J=r.progressCallback,D=0,A=0,O=0,re=F,K=F>0,z=F,C=H,$=kn(r.headers);for(;;){let U=!1;try{let E=yield fetch(t,T({headers:T(T({},$),F>0||C?{Range:`bytes=${F}-`}:{})},r.signal?{signal:r.signal}:{}));if(E.status===416&&F>0){F=0,K=!1;continue}if(!E.ok||!E.body)throw new vn(`Failed to fetch ${t}: HTTP ${E.status}`);let Me=(g=E.headers.get("etag"))!=null?g:"",X=St(E);if(F>0){if(!(E.status===206&&Me===Y&&X?.start===F)&&(F=0,K=!1,E.status===206)){yield E.body.cancel();continue}}else if(E.status===206&&!X){if(yield E.body.cancel(),!C)throw new Error(`A partial response that cannot be checked: ${t}`);C=!1;continue}else if(E.status===206&&X&&X.start!==0)throw yield E.body.cancel(),new Error(`Wrong range from the server: ${t}`);Y=Me,D=E.status===206?(w=X?.total)!=null?w:0:parseInt((h=E.headers.get("content-length"))!=null?h:"0",10),K=H&&Sn(Y)&&D>0,K&&F===0&&(yield this.sb.delete(k),yield this.writeMetadata(`${Pe}${k}`,{originalURL:t,originalSize:D,etag:Y})),A=F;let se=(f=r.connections)!=null?f:Hs;if(K&&E.status===206&&se>1&&D-F>=kt.partsMinSize&&this.sb.openWriter){let $e=0;if(yield this.downloadParts({url:t,fileKey:k,hint:M,response:E,offset:F,total:D,etag:Y,connections:se,options:r,onBytes:Re=>{A+=Re;let Te=Date.now();J&&Te-$e>100&&($e=Te,J({loaded:A,total:D}))},onPrefix:Re=>z=Re}),J?.({loaded:A,total:D}),A<D)throw new Error(`Incomplete download: ${A} of ${D} bytes`);break}let He=0,mt=new TransformStream({transform($e,Re){if(A+=$e.byteLength,J){let Te=Date.now();Te-He>100&&(He=Te,J({loaded:A,total:D}))}Re.enqueue($e)},flush(){J?.({loaded:A,total:D||A})}});if(U=!0,yield this.sb.write(k,E.body.pipeThrough(mt),M,F),D>0&&A<D)throw new Error(`Incomplete download: ${A} of ${D} bytes`);break}catch(E){if(E instanceof vn||((b=r.signal)==null?void 0:b.aborted)||E?.name==="QuotaExceededError"||E?.name==="NoModificationAllowedError")throw E;let X=K?yield this.sb.getSize(k,M):0,se=Math.min(X,U?A:z);if(z=se,se>re?(O=0,re=se):O++,Q===0||O>Q)throw E;F=Math.max(se,0),O>0&&(yield xs(1e3*ts(2,O-1)),(m=r.signal)==null||m.throwIfAborted())}}let W=T({originalURL:t,originalSize:D||A,etag:xn(Y)},(_=r.metadataAdditional)!=null?_:{});S&&(W.sha256=S),yield this.writeMetadata(k,W),yield this.sb.delete(`${pe}${Pe}${k}`)})}downloadParts(e){return y(this,null,function*(){var t,r,n,s;let{url:a,fileKey:o,offset:i,total:l,etag:c}=e,d=kt.partSize,p=Math.ceil((l-i)/d),g=A=>[i+A*d,Math.min(l,i+(A+1)*d)],w=Promise.resolve(),h=A=>w=w.then(()=>this.writeMetadata(`${Pe}${o}`,{originalURL:a,originalSize:l,etag:c,contiguous:A}));yield h(i),e.onPrefix(i);let f=yield this.sb.openWriter(o,i,e.hint),b=new AbortController,m=()=>b.abort();(t=e.options.signal)==null||t.addEventListener("abort",m);let _=new Array(p).fill(!1),k=0,S=i,M=A=>y(this,null,function*(){for(_[A]=!0;k<p&&_[k];)k++;let O=Math.min(l,i+k*d);e.onPrefix(O),O-S>=kt.savePrefixEvery&&(S=O,yield h(O))}),H=(A,O,re)=>y(this,null,function*(){let K=A.getReader(),z=()=>K.cancel().catch(()=>{});b.signal.addEventListener("abort",z);let C=O;try{for(;C<re;){let{done:$,value:W}=yield K.read();if($&&b.signal.aborted)throw new DOMException("Aborted","AbortError");if($)throw new Error(`Incomplete part: ${C} of ${re} bytes`);let U=Math.min(W.byteLength,re-C);yield f.write(C,W.subarray(0,U)),C+=U,e.onBytes(U)}}finally{b.signal.removeEventListener("abort",z),K.cancel().catch(()=>{})}}),F=1,Y=()=>y(this,null,function*(){for(var A,O,re,K;F<p;){let z=F++,[C,$]=g(z),W=yield fetch(a,{headers:Z(T({},kn(e.options.headers)),{Range:`bytes=${C}-${$-1}`}),signal:b.signal});if(W.status!==206||!W.body||((A=W.headers.get("etag"))!=null?A:"")!==c||((O=St(W))==null?void 0:O.start)!==C||((re=St(W))==null?void 0:re.total)!==l)throw(K=W.body)==null||K.cancel().catch(()=>{}),new Error(`The file changed on the server or the range is not supported: ${a}`);yield H(W.body,C,$),yield M(z)}}),Q=[y(this,null,function*(){yield H(e.response.body,...g(0)),yield M(0),yield Y()}),...Array.from({length:e.connections-1},Y)].map(A=>A.catch(O=>{throw b.abort(),O})),J=yield Promise.allSettled(Q);(r=e.options.signal)==null||r.removeEventListener("abort",m),yield f.close();let D=J.flatMap(A=>A.status==="rejected"?[A.reason]:[]);if(D.length>0)throw(n=e.options.signal)!=null&&n.aborted?e.options.signal.reason:(s=D.find(A=>A?.name!=="AbortError"))!=null?s:D[0]})}open(e){return y(this,null,function*(){let t=xt(yield this.getMetadata(e)),r=yield this.sb.read(e,t);if(r)return r;let n=yield Mt(e,""),s=xt(yield this.getMetadata(n));return this.sb.read(n,s)})}getSize(e){return y(this,null,function*(){let t=xt(yield this.getMetadata(e));return this.sb.getSize(e,t)})}getMetadata(e){return y(this,null,function*(){let t=yield this.readMetadata(e);if(t)return t;let r=yield this.sb.getSize(e);return r>0?{etag:Js,originalSize:r,originalURL:""}:null})}readMetadata(e){return y(this,null,function*(){let t=yield this.sb.read(`${pe}${e}`);if(!t)return null;try{return yield new Response(t).json()}catch{return null}})}list(){return y(this,null,function*(){let e=yield this.sb.list(),t={};for(let{key:n}of e)if(n.startsWith(pe)){let s=yield this.sb.read(n);if(s){let a=yield new Response(s).json().catch(()=>null);t[n.slice(pe.length)]=a}}let r=[];for(let{key:n,size:s}of e)n.startsWith(pe)||r.push({name:n,size:s,metadata:t[n]||{originalSize:s,originalURL:"",etag:""}});return r})}clear(){return y(this,null,function*(){yield this.deleteMany(()=>!0)})}delete(e){return y(this,null,function*(){let t=yield this.getNameFromURL(e);yield this.deleteMany(r=>r.name===e||r.name===t)})}deleteMany(e){return y(this,null,function*(){let t=yield this.list();for(let r of t)e(r)&&(yield this.sb.delete(r.name),yield this.sb.delete(`${pe}${r.name}`),yield this.sb.delete(`${pe}${Pe}${r.name}`))})}writeMetadata(e,t){return y(this,null,function*(){let r=new Blob([JSON.stringify(t)],{type:"text/plain"});yield this.sb.write(`${pe}${e}`,r.stream())})}},Hn=Ct,vn=class extends Error{};function kn(e){return Object.fromEntries(Object.entries(e??{}).filter(([t])=>t.toLowerCase()!=="range"))}function xn(e){return(e||"").replace(/[^A-Za-z0-9]/g,"")}function Sn(e){return!!e&&!e.startsWith("W/")}function St(e){var t;let r=/^bytes (\d+)-\d+\/(\d+|\*)$/.exec((t=e.headers.get("content-range"))!=null?t:"");return r?{start:parseInt(r[1],10),total:r[2]==="*"?0:parseInt(r[2],10)}:null}function Mt(e,t){return y(this,null,function*(){let r=yield crypto.subtle.digest("SHA-1",new TextEncoder().encode(e)),s=Array.from(new Uint8Array(r)).map(a=>a.toString(16).padStart(2,"0")).join("");return`${t}${s}_${e.split("/").pop()}`})}var Ys=3;var At=class{constructor(e,t,r,n,s={}){v(this,"modelManager"),v(this,"url"),v(this,"mmprojUrl"),v(this,"draftUrl"),v(this,"loraUrls"),v(this,"size"),v(this,"files");var a;this.modelManager=e,this.url=t,this.mmprojUrl=r,this.draftUrl=s.draftUrl,this.loraUrls=(a=s.loraUrls)!=null?a:[],n?(this.files=this.getAllFiles(n),this.size=gt(this.files.map(o=>o.metadata.originalSize))):(this.files=[],this.size=0)}open(){return y(this,null,function*(){if(this.size===-1)throw new x("Model is deleted from the cache; Call ModelManager.downloadModel to re-download the model","load_error");let e=[];for(let t of this.files){let r=yield this.modelManager.cacheManager.open(t.name);if(!r)throw new Error(`Failed to open file ${t.name}; Hint: the model may be invalid, please refresh it`);e.push(r)}return e})}validate(){let e=this.getAllUrls().length;if(this.size===-1)return"deleted";if(this.size<16||this.files.length!==e)return"invalid";for(let t of this.files)if(!t.metadata||t.metadata.originalSize!==t.size)return"invalid";return"valid"}refresh(){return y(this,arguments,function*(e={}){var t;let r=this.getAllUrls(),n=r.map((c,d)=>({url:c,index:d}));this.modelManager.logger.debug("Downloading model files:",r);let s=(t=this.modelManager.params.parallelDownloads)!=null?t:Ys,a=yield this.getTotalDownloadSize(r),o=[],i=()=>y(this,null,function*(){for(;n.length>0;){let c=n.shift();if(!c)break;yield this.modelManager.cacheManager.download(c.url,Z(T({},e),{metadataAdditional:{originalURL:c.url,mmprojURL:this.mmprojUrl,draftURL:this.draftUrl,loraURLs:this.loraUrls.length?this.loraUrls:void 0},progressCallback:({loaded:d})=>{var p;o[c.index]=d,(p=e.progressCallback)==null||p.call(e,{loaded:gt(o),total:a})}}))}}),l=[];for(let c=0;c<s;c++)l.push(i()),o.push(0);if(yield Promise.all(l),this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),this.files.length!==r.length)throw new Error(`Model file not found after download: ${this.url}`);this.size=this.files.reduce((c,d)=>c+d.metadata.originalSize,0)})}remove(){return y(this,null,function*(){this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),yield this.modelManager.cacheManager.deleteMany(e=>!!this.files.find(t=>t.name===e.name)),this.size=-1})}getAllUrls(){let e=[...Jn.parseModelUrl(this.url)];return this.mmprojUrl&&e.push(this.mmprojUrl),this.draftUrl&&e.push(this.draftUrl),e.push(...this.loraUrls),[...new Set(e)]}getAllFiles(e){let t=[];for(let r of this.getAllUrls()){let n=e.find(s=>s.metadata.originalURL===r);n&&t.push(n)}return t}getTotalDownloadSize(e){return y(this,null,function*(){let r=(yield Promise.all(e.map(n=>fetch(n,{method:"HEAD"})))).map(n=>Number(n.headers.get("content-length")||"0"));return gt(r)})}},Jn=class Yn{constructor(t={}){v(this,"cacheManager"),v(this,"params"),v(this,"logger"),this.cacheManager=t.cacheManager||new Hn,this.params=t,this.logger=t.logger||console}static parseModelUrl(t){var r;if(Array.isArray(t))return t;let n=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,s=t.match(/\.gguf(\?.*)?$/),a=(r=s?.[1])!=null?r:"",o=t.match(n);if(!o)return[t];let i=t.replace(n,""),l=o[2];return Array.from({length:Number(l)},(d,p)=>(p+1).toString().padStart(5,"0")).map(d=>`${i}-${d}-of-${l}.gguf${a}`)}getModels(){return y(this,arguments,function*(t={}){var r;let n=yield this.cacheManager.list(),s=[];for(let a of n){if(!a.metadata.originalURL)continue;let o=Yn.parseModelUrl(a.metadata.originalURL),i=a.metadata.mmprojURL,l=o.length===1||o[0]===a.metadata.originalURL,c=a.metadata.originalURL===a.metadata.draftURL||!!((r=a.metadata.loraURLs)!=null&&r.includes(a.metadata.originalURL));l&&!c&&s.push(new At(this,a.metadata.originalURL,i,n,{draftUrl:a.metadata.draftURL,loraUrls:a.metadata.loraURLs}))}return t.includeInvalid||(s=s.filter(a=>a.validate()==="valid")),s})}downloadModel(t){return y(this,arguments,function*(r,n={}){let s=et(r)?{url:r}:r;if(!As(s.url))throw new x(`Invalid model URL: ${s.url}; URL must ends with ".gguf"`,"download_error");let a=new At(this,s.url,s.mmprojUrl,void 0,{draftUrl:s.draftUrl,loraUrls:s.loraUrls});return a.validate()!=="valid"&&(yield a.refresh(n)),a})}getModelOrDownload(t){return y(this,arguments,function*(r,n={}){var s;let a=yield this.getModels(),o=(l,c)=>l.length===c.length&&l.every((d,p)=>d===c[p]),i=a.find(l=>{var c;return l.url===r.url&&l.mmprojUrl===r.mmprojUrl&&l.draftUrl===r.draftUrl&&o(l.loraUrls,(c=r.loraUrls)!=null?c:[])});return i?((s=n.progressCallback)==null||s.call(n,{loaded:i.size,total:i.size}),i):this.downloadModel(r,n)})}clear(){return y(this,null,function*(){yield this.cacheManager.clear()})}};var Mn={wasm:"https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.0.0/wasm/wllama.wasm"},Kn=Z(T({},console),{debug:()=>{}}),x=class extends Error{constructor(e,t="unknown_error"){super(e),v(this,"type"),this.type=t}},Ve=class extends Error{constructor(){super("Operation aborted"),v(this,"name","AbortError")}},$n=class extends Error{constructor(e,t){super(e),v(this,"name","RuntimeError"),v(this,"stack"),this.stack=t}},Ks=e=>{let t=new Int16Array(e.length);for(let s=0;s<e.length;s++)t[s]=Math.max(-1,Math.min(1,e[s]))*32767;let r=new Uint8Array(t.buffer),n="";for(let s=0;s<r.length;s+=32768)n+=String.fromCharCode(...r.subarray(s,s+32768));return btoa(n)};var Vs=8,Qs=20,Xs=class{constructor(e,t){this.proxy=e,this.reqId=t,v(this,"closed",!1),v(this,"pending",[]),v(this,"wakeUp",()=>{}),v(this,"sent",!1)}send(e){return y(this,null,function*(){if(!(yield this.proxy.wllamaAction("realtime_send",{_name:"rtsd_req",req_id:this.reqId,data_json:JSON.stringify(e)})).success)throw new x("Realtime session is closed","inference_error");this.sent=!0,this.wakeUp()})}appendAudio(e){return y(this,null,function*(){yield this.send({type:"input_audio_buffer.append",audio:Ks(e)})})}events(){return Tt(this,null,function*(){let e=0;for(;this.pending.length>0||!this.closed;){if(this.pending.length>0){yield this.pending.shift();continue}let t=yield new be(this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:this.reqId}));t.has_more||(this.closed=!0),this.sent&&(this.sent=!1,e=0),t.data_json?(e=0,this.pending.push(...JSON.parse(t.data_json))):++e>Vs&&(yield new be(new Promise(r=>{let n=setTimeout(r,Qs);this.wakeUp=()=>{clearTimeout(n),r()}})))}})}close(){return y(this,null,function*(){this.closed||(this.closed=!0,this.pending=[],this.wakeUp(),yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:this.reqId}))})}},Vn=class Rt{constructor(t,r={}){v(this,"cacheManager"),v(this,"modelManager"),v(this,"compat",null),v(this,"proxy",null),v(this,"rpcWorkers",[]),v(this,"exitCount",0),v(this,"config"),v(this,"pathConfig"),v(this,"useMultiThread",!1),v(this,"nbThreads",1),v(this,"useEmbeddings",!1),v(this,"useRerank",!1),v(this,"loadedContextInfo",null),v(this,"seed"),v(this,"bosToken",-1),v(this,"eosToken",-1),v(this,"eotToken",-1),v(this,"eogTokens",new Set),v(this,"addBosToken",!1),v(this,"addEosToken",!1),v(this,"mediaMarker"),v(this,"chatTemplate"),v(this,"metadata"),v(this,"hasEncoder",!1),v(this,"decoderStartToken",-1),v(this,"chatTemplateKwargs",{});var n,s,a;if(Es(),!t)throw new x("AssetsPathConfig is required");this.pathConfig=t,this.config=r,this.cacheManager=(n=r.cacheManager)!=null?n:new Hn,this.modelManager=(a=r.modelManager)!=null?a:new Jn({cacheManager:this.cacheManager,logger:(s=r.logger)!=null?s:console,parallelDownloads:r.parallelDownloads,allowOffline:r.allowOffline}),this.setCompat("default")}logger(){var t;return(t=this.config.logger)!=null?t:console}checkModelLoaded(){if(!this.isModelLoaded())throw new x("loadModel() is not yet called","model_not_loaded")}static getLibllamaVersion(){return yt}setCompat(t,r){this.compat=t==="default"?Mn:t}isModelLoaded(){return!!this.proxy&&!!this.metadata}getBOS(){return this.bosToken}getEOS(){return this.eosToken}getEOT(){return this.eotToken}isTokenEOG(t){return t===this.eosToken||t===this.eotToken||this.eogTokens.has(t)}getDecoderStartToken(){return this.decoderStartToken}getModelMetadata(){return this.checkModelLoaded(),this.metadata}isMultithread(){return this.checkModelLoaded(),this.useMultiThread}getNumThreads(){return this.checkModelLoaded(),this.useMultiThread?this.nbThreads:1}isEncoderDecoderArchitecture(){return this.checkModelLoaded(),this.hasEncoder}mustAddBosToken(){return this.checkModelLoaded(),this.addBosToken}mustAddEosToken(){return this.checkModelLoaded(),this.addEosToken}getChatTemplate(){var t;return this.checkModelLoaded(),(t=this.chatTemplate)!=null?t:null}isSupportWebGPU(){return mn()}loadModelFromUrl(t){return y(this,arguments,function*(r,n={}){var s;let a=et(r)?{url:r}:r,i=((s=n.useCache)!=null?s:!0)?yield this.modelManager.getModelOrDownload(a,n):yield this.modelManager.downloadModel(a,n);return yield this.loadModel(i,n)})}loadModelFromHF(t){return y(this,arguments,function*(r,n={}){let s=yield js(r);return yield this.loadModelFromUrl(s,n)})}loadModel(t){return y(this,arguments,function*(r,n={}){var s,a,o,i,l,c,d,p,g,w,h,f,b;let m;if(r instanceof At){let $=r;m=yield $.open();let W=$.draftUrl?$.files.findIndex(U=>U.metadata.originalURL===$.draftUrl):-1;if(W>=0){let[U]=m.splice(W,1);n=Z(T({},n),{spec_draft_model:(s=n.spec_draft_model)!=null?s:U})}}else m=[...r];if(m.some($=>$.size===0))throw new x("Input model (or splits) must be non-empty Blob or File","load_error");if(!this.pathConfig.default)throw new x('"default" is missing from pathConfig',"load_error");if(this.proxy)throw new x("Module is already initialized","load_error");let _=yield fn(),k=Math.floor((navigator.hardwareConcurrency||1)/2),S=(a=n.n_threads)!=null?a:k;this.nbThreads=S,this.useMultiThread=_&&S>1;let M=((o=n.lora_adapters)!=null?o:[]).map($=>T({},$)),H=M.flatMap($=>$.blob?[$.blob]:[]),F;try{F=yield Ss(m,n.spec_draft_model instanceof Blob?n.spec_draft_model:void 0,H)}catch($){throw new x($.message,"load_error")}let Y=0,ee=[...M.map($=>{var W;let U=$.blob?`/models/${F.loras[Y++].name}`:$.path;if(!U)throw new x("A LoRA adapter needs a path or a blob","load_error");return{path:U,scale:(W=$.scale)!=null?W:1}}),...F.loras.slice(H.length).map($=>({path:`/models/${$.name}`,scale:1}))],Q=this.getWorkerResources();n.n_gpu_layers===0?Q.noWebGPU=!0:wt()&&mn()&&(Q.compat||Ze())&&this.logger().warn("WebGPU on Firefox is slower than on other browsers, due to a Firefox bug (https://bugzilla.mozilla.org/show_bug.cgi?id=1870699). wllama works around most of it, see https://github.com/ngxson/wllama/issues/296");let J=this.pickRpcWorkers(n,Q),D=n.rpc_workers===void 0?this.autoRpcMemMax(F.llm,Q):void 0;this.proxy=new bt(Q,this.useMultiThread?S:0,(i=this.config.suppressNativeLog)!=null?i:!1,this.logger());let A=(l=n.log_level)!=null?l:2;this.config.suppressNativeLog&&(A=9999);let O=this.proxy,re=[],K=()=>y(this,null,function*(){if(this.proxy===O)yield this.exit();else{yield O.wllamaExit();for(let $ of re)yield $.wllamaExit()}}),z;try{let $=yield this.startRpcWorkers(J,Q,re);yield O.moduleInit(F.all,$),this.logger().debug("Calling wllamaStart...");let W=yield O.wllamaStart();if(!W.success)throw new x(`Error while calling start function, result = ${W}`);if(yield this.checkWasmVersion(W.version),this.logger().debug("Loading model..."),z=yield O.wllamaAction("load",{_name:"load_req",log_level:A,use_mmap:!Qe(Q.compat),use_mlock:!1,n_gpu_layers:(c=n.n_gpu_layers)!=null?c:99999,token_embd_on_gpu:(d=n.token_embd_on_gpu)!=null?d:!0,rpc_mem_max:D,n_ctx:(p=n.n_ctx)!=null?p:1024,n_threads:this.useMultiThread?S:1,n_ctx_auto:!1,mmproj_path:F.mmproj?`/models/${On}`:void 0,model_paths:F.llm.map(U=>`models/${U.name}`),embeddings:n.embeddings,offload_kqv:n.offload_kqv,n_batch:n.n_batch,n_ubatch:n.n_ubatch,pooling_type:n.pooling_type,rope_scaling_type:n.rope_scaling_type,rope_freq_base:n.rope_freq_base,rope_freq_scale:n.rope_freq_scale,yarn_ext_factor:n.yarn_ext_factor,yarn_attn_factor:n.yarn_attn_factor,yarn_beta_fast:n.yarn_beta_fast,yarn_beta_slow:n.yarn_beta_slow,yarn_orig_ctx:n.yarn_orig_ctx,cache_type_k:n.cache_type_k,cache_type_v:n.cache_type_v,n_parallel:(g=n.n_parallel)!=null?g:4,kv_unified:(w=n.kv_unified)!=null?w:!0,flash_attn:n.flash_attn,swa_full:n.swa_full,chat_template:n.chat_template,jinja:n.jinja,reasoning:n.reasoning,image_min_tokens:n.image_min_tokens,image_max_tokens:n.image_max_tokens,warmup:n.warmup,no_kv_offload:n.no_kv_offload,mmproj_offload:n.mmproj_offload,cont_batching:n.cont_batching,n_keep:n.n_keep,ctx_shift:n.ctx_shift,cache_idle_slots:n.cache_idle_slots,n_cache_reuse:n.n_cache_reuse,lora_paths:ee.length?ee.map(U=>U.path):void 0,lora_scales:ee.length?ee.map(U=>{var E;return(E=U.scale)!=null?E:1}):void 0,lora_init_without_apply:n.lora_init_without_apply,spec_draft_model:F.draft?`/models/${Wn}`:n.spec_draft_model,spec_draft_ngl:n.spec_draft_ngl,spec_draft_n_max:n.spec_draft_n_max,spec_draft_n_min:n.spec_draft_n_min,spec_draft_p_min:n.spec_draft_p_min,spec_draft_threads:n.spec_draft_threads,spec_draft_threads_batch:n.spec_draft_threads_batch,spec_type:(f=n.spec_type)!=null?f:(h=F.draft)==null?void 0:h.spec_type,spec_ngram_simple_size_n:n.spec_ngram_simple_size_n,spec_ngram_simple_size_m:n.spec_ngram_simple_size_m,spec_ngram_simple_min_hits:n.spec_ngram_simple_min_hits,spec_ngram_mod_n_min:n.spec_ngram_mod_n_min,spec_ngram_mod_n_max:n.spec_ngram_mod_n_max,spec_ngram_mod_n_match:n.spec_ngram_mod_n_match,kv_overrides_keys:n.kv_overrides?Object.keys(n.kv_overrides):void 0,kv_overrides_vals:n.kv_overrides?Object.values(n.kv_overrides):void 0,reasoning_budget_tokens:n.reasoning_budget_tokens,reasoning_budget_message:n.reasoning_budget_message,reasoning_format:n.reasoning_format,skip_chat_parsing:n.skip_chat_parsing,prefill_assistant:n.prefill_assistant}),!z.success&&!z.n_rpc_workers)throw new x("Failed to load model","load_error")}catch($){throw yield K(),$}if(!z.success){this.logger().debug(`The model does not fit in one wasm instance, using ${z.n_rpc_workers} rpc workers`);let $=this.exitCount;if(yield K(),this.exitCount!==$+1)throw new x("exit() was called while the model was loading","load_error");return yield this.loadModel(m,Z(T({},n),{rpc_workers:z.n_rpc_workers}))}let C=Z(T({},z),{metadata:{}});for(let $=0;$<z.metadata_key.length;$++)C.metadata[z.metadata_key[$]]=z.metadata_val[$];this.seed=n.seed,this.bosToken=C.token_bos,this.eosToken=C.token_eos,this.eotToken=C.token_eot,this.useEmbeddings=!!n.embeddings,this.useRerank=n.pooling_type=="rank",this.metadata={hparams:{nVocab:C.n_vocab,nCtxTrain:C.n_ctx_train,nEmbd:C.n_embd,nLayer:C.n_layer},meta:C.metadata},this.hasEncoder=!!C.has_encoder,this.decoderStartToken=C.token_decoder_start,this.addBosToken=C.add_bos_token,this.addEosToken=C.add_eos_token,this.chatTemplate=C.metadata["tokenizer.chat_template"],this.loadedContextInfo=C,this.eogTokens=new Set(C.list_tokens_eog),this.mediaMarker=C.media_marker,this.chatTemplateKwargs=(b=n.default_template_kwargs)!=null?b:{},this.logger().debug({loadedCtxInfo:C})})}getLoadedContextInfo(){if(this.checkModelLoaded(),!this.loadedContextInfo)throw new x("Loaded context info is not available");return T({},this.loadedContextInfo)}createEmbedding(t){return y(this,null,function*(){if(this.checkModelLoaded(),!this.useEmbeddings)throw new x("Embeddings is not enabled. Please set it via LoadModelParams.embeddings");if(t.embd_normalize!==void 0&&(!Number.isInteger(t.embd_normalize)||t.embd_normalize<-1))throw new x("embd_normalize must be an integer >= -1","inference_error");let{input:r,files:n}=this.prepareEmbeddingInput(t.input),s=yield this.proxy.wllamaAction("embedding",{_name:"embd_req",data_json:JSON.stringify(Z(T({},t),{input:r})),files:n.map(a=>new Uint8Array(a))});if(!s.success)throw new x(s.message||"Model failed to start inference","inference_error");return yield this.getResponse(t,!1,s.req_id)})}createRerank(t){return y(this,null,function*(){var r,n;if(this.checkModelLoaded(),!this.useEmbeddings||!this.useRerank)throw new x("Rerank is not enabled. Please set it via LoadModelParams: embeddings = true and pooling_type = rank");let s=(r=t.top_n)!=null?r:t.documents.length,a=0,o=[];for(let i=0;i<t.documents.length;i++){let l=yield this.proxy.wllamaAction("rerank",{_name:"rrnk_req",data_json:JSON.stringify({query:t.query,document:t.documents[i]})});if(!l.success)throw new x("Model failed to start reranking","inference_error");let{score:c,tokens_evaluated:d}=yield this.getSingleResult(l.req_id,"reranking");a+=d,o.push({index:i,score:c})}return o.sort((i,l)=>l.score-i.score),{model:(n=this.getModelMetadata().meta["general.name"])!=null?n:"",object:"list",usage:{prompt_tokens:a,total_tokens:a},results:o.slice(0,s).map(({index:i,score:l})=>({index:i,relevance_score:l}))}})}createSystemOne(t){return y(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("systemone",{_name:"sys1_req",data_json:JSON.stringify(t)});if(!r.success)throw new x("Model failed to start systemone","inference_error");return yield this.getSingleResult(r.req_id,"systemone")})}createSpeech(t){return y(this,null,function*(){this.checkModelLoaded();let r=this.getSpeechChunks(t,this.proxy);if(t.stream)return r;try{for(var n=An(r),s,a,o;s=!(a=yield n.next()).done;s=!1){let i=a.value;if(i.final)return{audio:i.audio,sample_rate:i.sample_rate}}}catch(i){o=[i]}finally{try{s&&(a=n.return)&&(yield a.call(n))}finally{if(o)throw o[0]}}throw new x("No speech result received","inference_error")})}createTranscription(t){return y(this,null,function*(){if(this.checkModelLoaded(),!this.supportInputModality("audio"))throw new x("Audio input is not supported by the loaded model","inference_error");if(t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(Z(T({},t),{stream:!1}))})}createRealtimeSession(){return y(this,arguments,function*(t={}){this.checkModelLoaded();let r=this.seed!==void 0?{seed:this.seed}:{},n=yield this.proxy.wllamaAction("realtime_start",{_name:"rtst_req",data_json:JSON.stringify(T(T({},r),t))});if(!n.success)throw new x(n.message||"Model failed to start realtime session","inference_error");return new Xs(this.proxy,n.req_id)})}createChatCompletion(t){return y(this,null,function*(){var r;if(Object.keys(this.chatTemplateKwargs).length>0&&(t=Z(T({},t),{chat_template_kwargs:T(T({},this.chatTemplateKwargs),(r=t.chat_template_kwargs)!=null?r:{})})),t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(Z(T({},t),{stream:!1}))})}createCompletion(t){return y(this,null,function*(){if(t.stream&&t.onData)yield this.createCompletionImpl(t);else return t.stream?yield this.createCompletionGenerator(t):yield this.createCompletionImpl(Z(T({},t),{stream:!1}))})}createCompletionImpl(t){return y(this,null,function*(){this.checkModelLoaded();let r=!!t.stream,n=!!t.messages,s=!!t.file,a={};this.seed!==void 0&&(a.seed=this.seed);let o=[];if(s){let l=t,{file:c}=l,d=on(l,["file"]);o=[c];let p={};for(let g of["stream","max_tokens","temperature"])d[g]!==void 0&&(p[g]=String(d[g]));t=T(T({},d),p)}if(n){let l=this.prepareMultimodalInput(t);t=l.params,o=l.files}let i=yield this.proxy.wllamaAction("completion",{_name:"cmpl_req",is_chat:n,is_asr:s,data_json:JSON.stringify(T(T({},t),a)),files:o.map(l=>new Uint8Array(l))});if(!i.success)throw new x("Model failed to start inference","inference_error");return yield this.getResponse(t,r,i.req_id)})}createCompletionGenerator(t){return new Promise(r=>{let n=Rs(s=>{this.createCompletionImpl(Z(T({},t),{onData:a=>s(a)})).then(()=>s(void 0,!0)).catch(a=>s(void 0,!1,a))});r(n())})}supportInputModality(t){if(this.checkModelLoaded(),t==="image")return!!this.loadedContextInfo.has_image_input;if(t==="audio")return!!this.loadedContextInfo.has_audio_input;if(t==="video")return!!this.loadedContextInfo.has_video_input;throw new x("Unsupported modality: "+t,"unknown_error")}saveSlotState(t=0){return y(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("slot_save",{_name:"slsv_req",id_slot:t});if(!r.success)throw new x(r.message||"Failed to save slot state","inference_error");return r.data})}restoreSlotState(t,r=0){return y(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("slot_restore",{_name:"slrs_req",id_slot:r,data:t});if(!n.success)throw new x(n.message||"Failed to restore slot state","inference_error");return n.n_tokens})}tokenize(t){return y(this,arguments,function*(r,n={}){var s,a,o;this.checkModelLoaded();let i=yield this.proxy.wllamaAction("tokenize",{_name:"tokn_req",data_json:JSON.stringify({content:r,add_special:(s=n.addSpecial)!=null?s:!1,parse_special:(a=n.parseSpecial)!=null?a:!0,with_pieces:(o=n.withPieces)!=null?o:!1})});return JSON.parse(i.data_json).tokens})}detokenize(t){return y(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("detokenize",{_name:"dtkn_req",data_json:JSON.stringify({tokens:t})});return JSON.parse(r.data_json).content})}exit(){return y(this,null,function*(){this.exitCount++;let t=this.proxy,r=this.rpcWorkers;this.proxy=null,this.rpcWorkers=[],yield t?.wllamaExit();for(let n of r)yield n.wllamaExit()})}pickRpcWorkers(t,r){if(t.rpc_workers!==void 0){let n=t.rpc_workers;if(!Number.isInteger(n)||n<0||n>pn)throw new x(`rpc_workers must be an integer from 0 to ${pn}`,"load_error");if(t.rpc_workers>0&&!this.useMultiThread)throw new x("rpc_workers needs multi-thread, see the Cross-Origin headers in README","load_error");if(t.rpc_workers>0&&!Qe(r.compat))throw new x(Rt.RPC_NEEDS_ASYNC_READ,"load_error");return t.rpc_workers}return 0}autoRpcMemMax(t,r){let n=t.reduce((s,a)=>s+a.blob.size,0);if(!(n<gn.autoMinSize)){if(!Qe(r.compat)){if(n>=Rn.maxFileSize)throw new x(Rt.RPC_NEEDS_ASYNC_READ,"load_error");return}return this.useMultiThread?gn.mainMemMax:void 0}}startRpcWorkers(t,r,n){return y(this,null,function*(){var s;if(t<=0)return;let a=16*1024*1024,o=64,i=this.useMultiThread?this.nbThreads:0,l=[];for(let d=0;d<t;d++){let p=5001+d,g=new SharedArrayBuffer(o+2*a),w=new bt(Z(T({},r),{noWebGPU:!0}),i,(s=this.config.suppressNativeLog)!=null?s:!1,this.logger());this.rpcWorkers.push(w),n.push(w),yield w.moduleInit([],{env:{},channels:[{port:p,sab:g,role:"server"}]}),yield w.rpcServe(p,Math.max(i,1)),l.push({port:p,sab:g,role:"client"})}return{env:{WLLAMA_RPC_SERVERS:l.map(d=>`127.0.0.1:${d.port}`).join(",")},channels:l}})}testBackendOps(){return y(this,arguments,function*(t=[]){var r;if(!this.pathConfig.default)throw new x('"default" is missing from pathConfig',"load_error");if(!(yield fn()))throw new x("Multi-threading is required to run backend ops tests, but it is not supported in the current environment.");let n=new bt(this.getWorkerResources(),0,(r=this.config.suppressNativeLog)!=null?r:!1,this.logger());try{yield n.moduleInit([]);let s=yield n.wllamaStart();if(!s.success)throw new x(`Error while calling start function, result = ${s}`);let a=yield n.wllamaAction("test_backend_ops",{_name:"tbop_req",args:["test-backend-ops",...t]});return{retcode:a.retcode,success:a.success}}finally{yield n.wllamaExit()}})}_getDebugInfo(){return y(this,null,function*(){return this.checkModelLoaded(),yield this.proxy.wllamaDebug()})}jsonDecode(t){try{return JSON.parse(t)}catch{throw this.logger().error("Failed to parse JSON:",t),new x("Failed to parse model output","inference_error")}}replaceMedia(t,r){return t.map(n=>{if(n.type==="text")return n;if(!this.mediaMarker)throw new x("Media marker is undefined","inference_error");return r.push(n.data),{type:"text",text:this.mediaMarker}})}prepareMultimodalInput(t){let r=t.messages,n=[],s=[];for(let a of r)Array.isArray(a.content)?n.push(Z(T({},a),{content:this.replaceMedia(a.content,s)})):n.push(a);return{params:Z(T({},t),{messages:n}),files:s}}prepareEmbeddingInput(t){let r=[],n=i=>typeof i=="object"&&i!==null&&"type"in i&&(i.type==="text"||i.type==="image"),s=i=>Array.isArray(i)&&i.length>0&&i.every(n),a=i=>{if(i.some(c=>c.type==="text"&&typeof c.text!="string"))throw new x('Text input must contain a string in "text"',"inference_error");let l=this.replaceMedia(i,r).map(c=>c.text).join("");if(l.length===0)throw new x("Input content cannot be empty","inference_error");return l},o=t;if(s(t)?o=a(t):Array.isArray(t)&&t.length>0&&t.every(s)&&(o=t.map(a)),r.length>0&&!this.supportInputModality("image"))throw new x("Image input is not supported by the loaded model","inference_error");return{input:o,files:r}}cancelRequest(t){return y(this,null,function*(){try{yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:t})}catch(r){this.logger().warn("Failed to cancel request",t,r)}})}getSpeechChunks(t,r){return Tt(this,null,function*(){let n=t,{speaker_ref:s,abortSignal:a}=n,o=on(n,["speaker_ref","abortSignal"]);if(a?.aborted)throw new Ve;if(this.proxy!==r)throw new x("The model of this speech stream is not loaded anymore","inference_error");let i=this.seed!==void 0?{seed:this.seed}:{},l=yield new be(r.wllamaAction("tts",{_name:"tts__req",data_json:JSON.stringify(T(T({},i),o)),files:s?[new Uint8Array(s)]:[]}));if(!l.success)throw new x(l.message||"Model failed to start speech generation","inference_error");let c=l.req_id,d=()=>y(this,null,function*(){this.proxy===r&&(yield this.cancelRequest(c))}),p=()=>void d();a?.addEventListener("abort",p,{once:!0});let g=!1;try{for(;;){if(a?.aborted)throw new Ve;let w=yield new be(r.wllamaAction("get_result",{_name:"gres_req",req_id:c}));if(a?.aborted)throw new Ve;if(g=!w.has_more,w.data_json){let h=this.jsonDecode(w.data_json);if(w.is_error)throw new x(h.message||"Unknown speech error","inference_error");yield{audio:w.data_raw.slice().buffer,sample_rate:h.sample_rate,final:h.final}}if(g)return}}finally{a?.removeEventListener("abort",p),g||(yield new be(d()))}})}getSingleResult(t,r){return y(this,null,function*(){let n=!1;try{for(;;){let s=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:t}),a=s.data_json;if(a&&a.length>0){if(s.is_error){let o=this.jsonDecode(a);throw new x(o.message||`Unknown ${r} error`,"inference_error")}return n=!0,this.jsonDecode(a)}if(!s.has_more){n=!0;break}}throw new x(`No ${r} result received`,"inference_error")}finally{n||(yield this.cancelRequest(t))}})}getResponse(t,r,n){return y(this,null,function*(){var s,a;let o=null,i=!1;try{for(;;){if((s=t.abortSignal)!=null&&s.aborted)throw new Ve;let l=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:n}),c=l.data_json;if(!c||c.length===0){if(l.has_more)continue;i=!0;break}if(c=="null")continue;let d=this.jsonDecode(c);if(o=d,l.is_error)throw this.logger().error("Model returned an error:",d),new x(d.message||"Unknown inference error","inference_error");if(r){Array.isArray(d)||(d=[d]);for(let p of d)(a=t.onData)==null||a.call(t,p),o=p}if(!l.has_more){i=!0;break}}}finally{i||(yield this.cancelRequest(n))}return o})}checkWasmVersion(t){return y(this,null,function*(){let r=s=>s?.split("-").pop();if(r(t)===r(yt))return;let n=`wasm file version (${t??"unknown"}) does not match the expected version (${yt})`;if(this.config.skipVersionCheck){this.logger().warn(n);return}throw yield this.exit(),new x(`${n}. Use the wasm file from the same release, or set skipVersionCheck to ignore this error`,"version_mismatch")})}getWorkerResources(){let t={wasmPath:dn(this.pathConfig.default),compat:!1};return(wt()?!jn():Ts())&&(this.compat?(this.compat.wasm===Mn.wasm&&(this.logger().warn("Compatibility mode is activated, using resources from CDN. To use local resources, please refer to @wllama/wllama-compat package."),this.logger().warn("IMPORTANT: Performance will be significantly degraded in compatibility mode.")),t.wasmPath=dn(this.compat.wasm),t.jsPath=this.compat.worker,t.compat=!0):this.logger().warn("Not using compat mode, the browser does not support JSPI or wasm relaxed SIMD: WebGPU and models over 4GB are disabled")),wt()&&!Ze()&&this.logger().warn('This version of Firefox does not support JSPI, WebGPU and models over 4GB are disabled. Consider updating it, or enabling "javascript.options.wasm_js_promise_integration" in "about:config".'),t}};v(Vn,"RPC_NEEDS_ASYNC_READ","The model does not fit in one wasm instance (4GB): rpc workers need a browser with JSPI, or the compat build (see setCompat)");var Qn=Vn;var Zs={default:"https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm/wllama.wasm"};var Xn=Zs;var er={id:"qwen3.5-0.8b",name:"Qwen3.5 0.8B",repo:"unsloth/Qwen3.5-0.8B-GGUF",file:"Qwen3.5-0.8B-Q4_K_M.gguf",sizeMB:533},tr={id:"qwen3.5-2b",name:"Qwen3.5 2B",repo:"unsloth/Qwen3.5-2B-GGUF",file:"Qwen3.5-2B-Q4_K_M.gguf",sizeMB:1281};function tt(){return typeof navigator<"u"&&!!navigator.gpu}async function Pt(){try{return(await new Ct().list()).map(t=>t.metadata&&t.metadata.originalURL||t.name||"")}catch{return[]}}async function nr(e,t){return(t||await Pt()).some(r=>r.includes(e.file))}var Zn=!1;async function ea(){if(!Zn){Zn=!0;try{navigator.storage&&navigator.storage.persist&&!await navigator.storage.persisted()&&await navigator.storage.persist()}catch{}}}async function rr(e,t={},r){ea();let n=new Qn(Xn,{logger:Kn,parallelDownloads:3});return await n.loadModelFromHF({repo:e.repo,file:e.file},{...t,progressCallback:({loaded:s,total:a})=>r&&r(s,a)}),n}var It="neural-lander:prompts",ue={system:`You are the learning rule of a tiny neural network that flies a lunar lander. There is no backpropagation: the network only changes when you change its weights. This is reinforcement learning done by hand. Each round is one episode: the network flies {flightsPerRound} landings with fixed weights and earns a reward, the average score. Then you change at most {maxEdits} weights. Your goal is a reward that climbs over many rounds.

THE SHIP
- Gravity pulls it down at {gravity} m/s\xB2. The main engine pushes along the ship's nose: full throttle gives {thrust} m/s\xB2, so throttle 0.5 just cancels gravity when the ship is upright.
- Angle 0 is upright; a positive angle means the nose is tilted right. Thrusting while tilted right pushes the ship to the right.
- A safe landing is on the pad, falling slower than {safeVy} m/s, sideways slower than {safeVx} m/s, tilted less than {safeTilt}\xB0.

THE REWARD (up to {maxScore} per flight)
{scoring}

THE NETWORK (feed-forward, it has no memory)
Inputs:
{inputs}
Hidden layers: {hidden}. Each hidden neuron = tanh(bias + sum of weight \xD7 source). {wiring}
Outputs:
{outputs}
Turning: turn \xB11 rotates the ship at {turnRate} rad/s.
Weight names: a3.vy is the weight from input vy into neuron a3; thrust.a3 is from a3 into thrust; a3.bias is the bias of a3. Weights are clipped to -4..4.

HOW TO LEARN
- Think in weights. You cannot steer the ship; you can only change numbers in the network.
- Every edit is an experiment. Change few weights (a weight you write yourself moves at most {maxStep}; a move picked from the reward test is applied exactly as tested, even if it is bigger) so you can tell which change moved the reward.
- WEIGHT LEDGER: if raising a weight raised the reward, push it further the same way. If a change lowered the reward, move that weight the other way or leave it and try another one.
- REWARD TEST: every weight was moved alone, up and down by several sizes, and the courses re-flown, so you see the reward each move earns and how it changes each flight. It is the strongest evidence you have: start from its best moves. Moves measured alone usually score LOWER together than the better one alone, so combine moves only when they are listed as a measured pair, or when they fix different flights without hurting the others.
- EACH FLIGHT says what blocked its landing (falling speed, sideways speed, tilt, distance from the pad). Pick moves that fix that for the flights that crashed, without breaking the flights that went well.
- {testRule}
- Weights that already help, keep. Don't undo a change that raised the reward.
- Changes that lowered the reward before, and lines that write a weight's current value, are refused and not applied.
- {revertRule}

HOW TO ANSWER
First one line starting with THINK: which weights you change, in which direction, and what in the reward test, the ledger or the scorecard tells you to, in one or two short sentences.
Then 1 to {maxEdits} lines. Each line is either a move number from the reward test, like  M1  (that move is applied exactly as tested), or one weight in the form  name = value  with two decimals. Only those weights change. Writing a weight's current value changes nothing.`,round:`ROUND {round}. Reward this round: {avg} out of {maxScore}, landed {landed}/{flights}{prevReward}{best}.

YOUR LAST EDIT AND ITS REWARD
{lastEdit}

WEIGHT LEDGER (every weight you have changed, the reward change after each change, latest first)
{ledger}

SCORECARD (each part of the reward, against the round before your last edit)
{scorecard}

EACH FLIGHT (what blocked a landing)
{results}

Current weights:
{weights}

REWARD TEST (each weight moved alone, all courses re-flown)
{rewardTest}

Change at most {maxEdits} weights to raise the reward next round.`},sr={system:{flightsPerRound:"flights per round",maxEdits:"edits allowed",maxStep:"largest change per weight",revertRule:"whether worse rounds are undone for the model",testRule:"whether answers are tested on the same courses before they are flown",gravity:"gravity, m/s\xB2",thrust:"full-throttle push, m/s\xB2",turnRate:"rad/s at turn \xB11",safeVy:"safe falling speed",safeVx:"safe sideways speed",safeTilt:"safe tilt, degrees",maxScore:"best possible score",scoring:"how the score is made, one line per part",inputs:"the inputs and what they mean",hidden:"hidden neuron names, e.g. a1..a8",wiring:"which layer reads which",outputs:"the outputs and what they do"},round:{round:"round number",flights:"flights in the round",avg:"average score (the reward)",maxScore:"best possible score",landed:"safe landings",prevReward:"last round's reward and the change (with a leading ;), or nothing",best:"best average so far (with a leading ;), or nothing",lastEdit:"the last edit, the reward before and after, and which parts moved",ledger:"every weight changed so far, the reward change after each change, and which direction paid off",rewardTest:"every weight moved alone (up and down, five sizes), the courses re-flown: the reward each move earns and its change per flight, best first, and measured pairs",effects:"which weights to raise or lower to change thrust or turn, strongest first",scorecard:"each dimension (air time, closest approach, end distance, speeds, tilt, fuel, points) vs last and best round",flightTable:"one row per flight with every dimension and its points",results:"one line per flight: outcome, score, and what blocked a landing against the safe limits",worst:"number of the worst flight",trace:"the worst flight's inputs and outputs, once a second",sensitivity:"how each output moves when each input rises by 0.1",history:"your last six edits, the score after each and which dimensions got better or worse",weights:"the full weight table",maxEdits:"edits allowed",maxStep:"largest change per weight"}};function Lt(e,t){return e.replace(/\{(\w+)\}/g,(r,n)=>n in t?String(t[n]):r)}function ar(){try{let e=JSON.parse(localStorage.getItem(It));if(e&&typeof e.system=="string"&&typeof e.round=="string")return e}catch{}return{...ue}}function or(e){try{e.system===ue.system&&e.round===ue.round?localStorage.removeItem(It):localStorage.setItem(It,JSON.stringify(e))}catch{}}var Ut=e=>e.system===ue.system&&e.round===ue.round;var nt=[{id:"score",label:"score",better:"higher",tol:1,get:e=>e.score,show:e=>`${e.toFixed(1)} of ${ye}`},{id:"landed",label:"landed on the pad",better:"higher",tol:.01,get:e=>e.outcome==="landed"?1:0,share:!0},{id:"air",label:"time in the air",better:"higher",tol:.2,get:e=>e.t,unit:"s",part:"air"},{id:"closest",label:"closest the feet came to the pad",better:"lower",tol:2,get:e=>e.closest,unit:"m",part:"near"},{id:"endDist",short:"end distance",label:"distance from the pad at the end",better:"lower",tol:2,get:e=>e.endDist,unit:"m"},{id:"speed",label:"speed at the end",better:"lower",tol:.5,get:e=>e.speed,unit:"m/s",part:"speed",note:"points only on touchdown"},{id:"vy",short:"fall speed",label:"falling speed at the end",better:"lower",tol:.5,get:e=>Math.max(0,-e.vy),unit:"m/s",safe:N.safe.vy,sub:!0},{id:"vx",short:"side speed",label:"sideways speed at the end",better:"lower",tol:.5,get:e=>Math.abs(e.vx),unit:"m/s",safe:N.safe.vx,sub:!0},{id:"tilt",label:"tilt at the end",better:"lower",tol:1,get:e=>Math.abs(te(e.ang)),unit:"\xB0",part:"tilt",safe:te(N.safe.ang),note:"points only on touchdown"},{id:"fuel",label:"fuel left",better:"higher",tol:.03,get:e=>e.fuel,part:"fuel",note:"points only on a landing",digits:2}],lr={air:ae.air,near:ae.near,speed:ae.speed,tilt:ae.tilt,landed:ae.landed,fuel:ae.fuel};function Le(e){let t=e.length,r={},n={};for(let s of nt)r[s.id]=ir(e.reduce((a,o)=>a+s.get(o),0)/t,2);for(let s in lr)n[s]=ir(e.reduce((a,o)=>a+(o.parts&&o.parts[s]||0),0)/t,1);return{n:t,values:r,parts:n}}var ir=(e,t)=>Math.round(e*10**t)/10**t;function Dt(e,t,r){if(t==null||r==null)return null;let n=r-t;return Math.abs(n)<e.tol?"same":e.better==="higher"==n>0?"better":"worse"}function _e(e,t,r){return t==null?"?":e.share?`${Math.round(t*r)} of ${r}`:e.show?e.show(t):`${t.toFixed(e.digits??(e.unit==="m"||e.unit==="\xB0"?0:1))}${e.unit?e.unit==="\xB0"?"\xB0":` ${e.unit}`:""}`}function cr(e,t,r,n){let s=nt.map(a=>{let o=e.values[a.id],i=`${a.sub?"  - ":"- "}${a.label} (${a.better} is better${a.safe!=null?`, safe under ${a.safe}${a.unit==="\xB0"?"\xB0":""}`:""}): ${_e(a,o,e.n)}`;if(a.part&&(i+=`, ${e.parts[a.part].toFixed(1)} of ${lr[a.part]} points${a.note?` (${a.note})`:""}`),t){let l=Dt(a,t.values[a.id],o);i+=`. Last round ${_e(a,t.values[a.id],t.n)}: ${l==="same"?"about the same":l.toUpperCase()}`}return r&&r!==t&&(i+=`. Best round (${n}): ${_e(a,r.values[a.id],r.n)}`),`${i}.`});if(s.push(`- landing bonus: ${e.parts.landed.toFixed(1)} of ${ae.landed} points.`),t){let a=rt(t,e);s.push(`Compared with last round: ${a||"nothing changed much"}.`)}else s.push("There is no earlier round to compare with yet.");return s.join(`
`)}function rt(e,t,r=!1){let n=[],s=[];for(let a of nt){if(a.id==="score")continue;let o=Dt(a,e.values[a.id],t.values[a.id]);if(o!=="better"&&o!=="worse")continue;let i=`${r?a.short||a.id:a.label} ${_e(a,e.values[a.id],e.n)}\u2192${_e(a,t.values[a.id],t.n)}`;(o==="better"?n:s).push(i)}return[n.length?`better: ${n.join(", ")}`:"",s.length?`worse: ${s.join(", ")}`:""].filter(Boolean).join("; ")}function dr(e,t){let r=[];for(let n of nt){if(n.id==="score"||n.sub)continue;let s=Dt(n,e.values[n.id],t.values[n.id]);(s==="better"||s==="worse")&&r.push({id:n.id,w:s,text:`${n.short||n.id} ${_e(n,e.values[n.id],e.n)}\u2192${_e(n,t.values[n.id],t.n)}`})}return r}function ur(e){let t="flight  outcome    air_s closest_m end_m speed  fall  side tilt  fuel | pts: air near speed tilt land fuel = score",r=e.map((n,s)=>{let a=n.parts;return[`#${s+1}`.padEnd(7),n.outcome.padEnd(9),n.t.toFixed(1).padStart(6),String(n.closest).padStart(9),String(n.endDist).padStart(5),n.speed.toFixed(1).padStart(5),Math.max(0,-n.vy).toFixed(1).padStart(5),Math.abs(n.vx).toFixed(1).padStart(5),`${Math.abs(te(n.ang))}\xB0`.padStart(4),n.fuel.toFixed(2).padStart(5),"|     ",a.air.toFixed(1).padStart(4),a.near.toFixed(1).padStart(4),a.speed.toFixed(1).padStart(5),a.tilt.toFixed(1).padStart(4),String(a.landed).padStart(4),a.fuel.toFixed(1).padStart(4),`= ${n.score}`].join(" ")});return[t,...r].join(`
`)}function hr(e,t){let r=`#${t+1} ${e.outcome}`,n=`${e.t.toFixed(1)} s, score ${e.score}`;if(e.outcome==="landed")return`${r} at ${n}: a safe landing, fuel left ${e.fuel.toFixed(2)}.`;if(e.outcome==="lost"||e.outcome==="timeout"){let w=e.outcome==="lost"?e.why:"hovered until the time ran out";return`${r} at ${n}: ${w}; it came within ${e.closest} m of the pad and never touched down, so no touchdown points.`}let s=Math.abs(e.off)<=N.padW/2,a=Math.max(0,-e.vy),o=Math.abs(e.vx),i=Math.abs(te(e.ang)),l=te(N.safe.ang),c=[{bad:a>N.safe.vy,text:`falling speed ${a.toFixed(1)} m/s (limit ${N.safe.vy})`,ok:`falling ${a.toFixed(1)} ok`},{bad:o>N.safe.vx,text:`sideways speed ${o.toFixed(1)} m/s (limit ${N.safe.vx})`,ok:`sideways ${o.toFixed(1)} ok`},{bad:Math.abs(e.ang)>N.safe.ang,text:`tilt ${i}\xB0 (limit ${l}\xB0)`,ok:`tilt ${i}\xB0 ok`},{bad:!s,text:`${Math.abs(e.off)} m ${e.off<0?"left":"right"} of the pad`,ok:"on the pad"}],d=c.filter(w=>w.bad),p=c.filter(w=>!w.bad),g=s?"on the pad":`${Math.abs(e.off)} m ${e.off<0?"left":"right"} of the pad`;return`${r} ${g} at ${n}: ${d.length===1?"only ":""}${d.map(w=>w.text).join(", ")} blocked a landing${p.length?`; ${p.map(w=>w.ok).join(", ")}`:""}.`}var we=[{...tr,note:"the experiment: smarter, needs a fast machine"},{...er,note:"smaller and faster, for slower machines"}];function ta(e,t,r={}){let n=ae;return{gravity:N.g,thrust:N.thrust,turnRate:N.turnRate,safeVy:N.safe.vy,safeVx:N.safe.vx,safeTilt:te(N.safe.ang),maxScore:ye,scoring:[`- time in the air: up to ${n.air} (full marks for staying up ${N.maxT} s)`,`- closest the feet ever came to the middle of the pad: up to ${n.near} (0 at ${n.nearRange} m or more)`,`- on touchdown: up to ${n.speed} for touching down slowly and up to ${n.tilt} for being upright`,`- a safe landing on the pad: +${n.landed}, plus up to ${n.fuel} for fuel left`,`Leaving the screen ends the flight. Hovering until ${N.maxT} s gets the air and closeness points but nothing for touchdown.`].join(`
`),inputs:le.map(s=>`  ${s.id.padEnd(6)} ${s.desc}`).join(`
`),hidden:e.hidden.map((s,a)=>`${"abc"[a]}1..${"abc"[a]}${s}`).join(", then "),wiring:e.hidden.length>1?`Layer a reads the inputs; ${e.hidden.slice(1).map((s,a)=>`layer ${"bc"[a]} reads layer ${"ab"[a]}`).join(", ")}; the outputs read the last hidden layer.`:"Layer a reads the inputs; the outputs read layer a.",outputs:he.map(s=>`  ${s.id.padEnd(6)} ${s.desc}`).join(`
`),maxEdits:t,...r}}var ve=(e,t=1)=>(e>=0?"+":"")+e.toFixed(t),mr=e=>e>1?"better":e<-1?"worse":"about the same";function na(e){let t=[...e].reverse().find(a=>!a.reset&&a.edits&&a.edits.length);if(!t)return"You have not changed any weights yet. This is your first move.";let r=t.edits.map(a=>`${a.name} ${j(a.from)}\u2192${j(a.to)}`).join(", ");if(t.after==null)return`Round ${t.round}: you changed ${r}. Its reward is not known yet.`;let n=t.after-t.before,s=t.beforeStats&&t.afterStats?rt(t.beforeStats,t.afterStats,!0):"";return`Round ${t.round}: you changed ${r}.
Reward ${t.before.toFixed(1)} \u2192 ${t.after.toFixed(1)} (${ve(n)}, ${mr(n)}).${s?`
Parts of the reward: ${s}.`:""}${t.reverted?`
It scored below the best round, so the weights were put back to the best weights (shown below).`:""}`}function ra(e,t,r=14){let n=new Map;for(let i of e){if(i.reset){n.clear();continue}if(!i.edits||!i.edits.length||i.after==null)continue;let l=i.after-i.before;for(let c of i.edits)n.has(c.name)||n.set(c.name,[]),n.get(c.name).push({round:i.round,from:c.from,to:c.to,dr:l,k:i.edits.length,own:c.credit,undone:!!i.reverted})}if(!n.size)return"Empty: no change has been scored yet.";let s=new Map;for(let i of e){if(i.reset){s.clear();continue}if(!(!i.edits||i.after==null||i.after>=i.before-1))for(let l of i.edits){if(l.credit>.05)continue;let c=`${l.name} \u2192 ${j(l.to)}`;s.set(c,(s.get(c)||0)+1)}}let a=[...n.entries()].sort((i,l)=>l[1][l[1].length-1].round-i[1][i[1].length-1].round).slice(0,r).map(([i,l])=>{let c=l.reduce((h,f)=>h+Math.sign(f.to-f.from)*(f.own!=null?f.own:f.dr/f.k),0),d=c>2?"raising it has paid off":c<-2?"lowering it has paid off":"no clear effect yet",p=t.find(i),g=p?j(t.get(p)):"?",w=l.slice(-3).map(h=>`round ${h.round} ${j(h.from)}\u2192${j(h.to)}: reward ${ve(h.dr)}${h.k>1?` (with ${h.k-1} other${h.k>2?"s":""}${h.own!=null?`; this line's own share ${ve(h.own)}`:""})`:""}${h.undone?", undone":""}`).join("; ");return`${i} (now ${g}): ${w} \u2192 ${d}`}),o=[...s.entries()].slice(-12).map(([i,l])=>`${i}${l>1?` (${l} times)`:""}`);return a.join(`
`)+(o.length?`
Changes that lowered the reward, don't repeat them: ${o.join(", ")}.`:"")}var pr=e=>e.filter((t,r)=>e.findIndex(n=>n.name===t.name)===r),Ue=(e,t=10)=>e?pr(e.moves.filter(r=>r.gain>.05)).slice(0,t):[],fr=(e,t)=>e.length>1?` [${e.map((r,n)=>`#${n+1} ${ve(r-t[n],0)}`).join(" ")}]`:"";function sa(e,t=10){if(!e)return"(not measured)";let r=(i,l)=>`  ${l==null?"   ":`M${l+1}`.padEnd(3)} ${`${i.name} = ${i.to.toFixed(2)}`.padEnd(18)} (now ${j(i.from)}): reward ${i.avg.toFixed(1)} (${ve(i.gain)}), landed ${i.landed}/${e.n}${fr(i.scores,e.scores)}`,n=Ue(e,t),s=pr(e.moves.filter(i=>i.gain<-.05).reverse()).slice(0,4),a=(e.pairs||[]).slice(0,3),o=Math.max(...e.sizes);return[`The current weights score ${e.base.toFixed(1)} (landed ${e.landed}/${e.n}${e.n>1?`; per flight ${e.scores.map((i,l)=>`#${l+1} ${i}`).join(", ")}`:""}). Each line below moved ONE weight (by ${e.sizes.map(i=>i.toFixed(2)).join(", ")}, the best size kept) and re-flew the same ${e.n} courses. [#1 +5 \u2026] is how each flight's score changed:`,n.length?`Moves that raise the reward, best first (write M1 to use M1, applied exactly as listed):
${n.map((i,l)=>r(i,l)).join(`
`)}`:`No single move of up to ${o.toFixed(2)} raises the reward. Try two weights together.`,a.length?`Pairs measured together that beat both moves alone (write both lines):
${a.map(i=>`  M${i.a+1} + M${i.b+1}: reward ${i.avg.toFixed(1)} (${ve(i.gain)}), landed ${i.landed}/${e.n}${fr(i.scores,e.scores)}`).join(`
`)}`:n.length>1?"No pair of the top moves beats both moves alone: one move at a time is the safe choice.":"",s.length?`Moves that lower it most:
${s.map(i=>r(i)).join(`
`)}`:"","Moves are measured alone. Two good moves together usually score LOWER than the better one alone, unless they are listed as a pair above."].filter(Boolean).join(`
`)}function aa(e,t,r=14){let n=e.clone(),s=t.trace,a=s.map(c=>[...n.forward(c.inp)]),o=[];for(let c of n.all()){let d=n.get(c),p=n.layers[c.l],g=h=>{c.i<0?p.b[c.o]=h:p.w[c.o*p.nIn+c.i]=h};g(d+.5);let w=[0,0];s.forEach((h,f)=>{let b=n.forward(h.inp);w[0]+=(b[0]-a[f][0])/s.length,w[1]+=(b[1]-a[f][1])/s.length}),g(d),o.push({name:c.name,w0:d,d:w})}let i=Math.max(3,Math.ceil(r/4)),l=(c,d)=>[...o].sort((p,g)=>Math.abs(g.d[c])-Math.abs(p.d[c])).slice(0,i).map(p=>`${p.d[c]>0===d?"raise":"lower"} ${p.name} (strength ${Math.abs(p.d[c]).toFixed(3)})`).join(", ");return[`To RAISE thrust: ${l(0,!0)}.`,`To LOWER thrust: ${l(0,!1)}.`,`To turn more RIGHT (+): ${l(1,!0)}.`,`To turn more LEFT (-): ${l(1,!1)}.`].join(`
`)}function oa(e,t){return hr(e,t)}function ia(e){let t=e.trace,r=t.length<=10?t:Array.from({length:10},(o,i)=>t[Math.round(i*(t.length-1)/9)]),n=`${"t".padStart(4)} ${le.map(o=>o.id.padStart(5)).join(" ")} | thrust  turn`,s=r.map(o=>`${o.t.toFixed(0).padStart(4)} ${o.inp.map(i=>j(i).padStart(5)).join(" ")} | ${o.thrust.toFixed(2).padStart(6)} ${j(o.turn).padStart(5)}`),a=e.result;return s.push(`end: ${a.outcome} at ${a.t.toFixed(1)} s, vx ${a.vx.toFixed(1)}, vy ${a.vy.toFixed(1)}, angle ${te(a.ang)}\xB0, fuel ${a.fuel.toFixed(2)}`),[n,...s].join(`
`)}function la(e,t){let r=e.clone(),n=[`  input  ${he.map(s=>s.id.padStart(7)).join(" ")}`];return le.forEach((s,a)=>{let o=he.map(()=>0);for(let i of t.trace){let l=[...r.forward(i.inp)],c=i.inp.slice();c[a]+=.1,r.forward(c).forEach((p,g)=>{o[g]+=(p-l[g])/t.trace.length})}n.push(`  ${s.id.padEnd(6)} ${o.map(i=>(i>=0?"+":"")+i.toFixed(3)).map(i=>i.padStart(7)).join(" ")}`)}),n.join(`
`)}function ca(e){let t=e.filter(r=>!r.reset&&(r.edits.length||r.asked)).slice(-6);return t.length?t.map(r=>{if(!r.edits.length)return`round ${r.round}: every value you wrote was already the current value, so nothing changed`;let n=r.edits.map(o=>`${o.name} ${j(o.from)}\u2192${j(o.to)}`).join(", "),s=r.beforeStats&&r.afterStats?rt(r.beforeStats,r.afterStats,!0):"",a=r.after==null?"not flown yet":`average score ${r.before.toFixed(0)} \u2192 ${r.after.toFixed(0)} (${r.after>r.before+1?"better":r.after<r.before-1?"worse":"about the same"})${s?`; ${s}`:""}${r.reverted?", so it was undone":""}`;return`round ${r.round}: ${n}${r.note?` ("${r.note.slice(0,90)}")`:""} \u2192 ${a}`}).join(`
`):"None yet. This is your first edit."}function Ot(e){let{net:t,round:r,flights:n,history:s,best:a,maxEdits:o}=e,i=e.prompts||ue,l=n.map(b=>b.result),c=l.reduce((b,m)=>b+m.score,0)/l.length,d=Le(l),p=a&&a.stats&&a.round!==r?a:null,g=n.reduce((b,m)=>m.result.score<b.result.score?m:b,n[0]),w={round:r,flights:l.length,avg:c.toFixed(1),maxScore:ye,landed:l.filter(b=>b.outcome==="landed").length,best:a?`; best average so far ${a.avg.toFixed(1)} in round ${a.round}`:"",results:l.map(oa).join(`
`),scorecard:cr(d,e.prevStats||null,p&&p.stats,p&&p.round)+(a&&a.round===r?`
This round is the best so far.`:""),flightTable:ur(l),worst:n.indexOf(g)+1,trace:ia(g),sensitivity:la(t,g),history:ca(s),lastEdit:na(s),ledger:ra(s,t),effects:aa(t,g),rewardTest:sa(e.rewardTest),prevReward:e.prevAvg==null?"":`; last round ${e.prevAvg.toFixed(1)}, so ${ve(c-e.prevAvg)} (${mr(c-e.prevAvg)})`,weights:t.table(),maxEdits:o,maxStep:e.maxStep>0?e.maxStep.toFixed(2):"any amount"},h=ta(t,o,{flightsPerRound:l.length,maxStep:w.maxStep,revertRule:e.revert?"When a round scores below the best round, the weights are put back to the best weights for you, so a bad experiment costs only one round.":"Changes that make things worse are not undone for you: undo one yourself by writing its old value from the ledger.",testRule:e.tested?"Your answer is tested on the same courses before it is flown. If it would not raise the reward, you are told what it would score, per flight and per line, and asked again.":"New courses are flown every round, so your answer is not tested in advance: the reward test is measured on this round's courses only."}),f=Lt(i.round,w);return e.retryNote&&(f+=`

${e.retryNote}`),{system:Lt(i.system,h),user:f,avg:c,stats:d}}function da(e,t,r=0){let n=[],s=[];for(let o=0;o<e.layers.length;o++){let i=e.names(o+1).map(c=>JSON.stringify(c)).join(" | "),l=[...e.names(o),"bias"].map(c=>JSON.stringify(c)).join(" | ");n.push(`to${o} ::= ${i}`,`from${o} ::= ${l}`),s.push(`to${o} "." from${o}`)}return[`root ::= "THINK: " note "\\n" ${Array.from({length:t},(o,i)=>i===0?"edit":"edit?").join(" ")}`,"note ::= [^\\n=]{8,240}",r?'edit ::= (pick | name " = " num) "\\n"':'edit ::= name " = " num "\\n"',...r?[`pick ::= ${Array.from({length:r},(o,i)=>`"M${i+1}"`).join(" | ")}`]:[],`name ::= ${s.join(" | ")}`,'num ::= "-"? [0-3] "." [0-9] [0-9] | "-"? "4.00"',...n].join(`
`)}function ua(e,t,r=[]){let n=(e.match(/THINK:\s*(.*)/)||[,""])[1].trim(),s=[],a=new Set;for(let o of e.matchAll(/^\s*M(\d+)\s*$/gm)){let i=r[Number(o[1])-1];!i||a.has(i.name)||(a.add(i.name),s.push({ref:t.find(i.name),name:i.name,to:i.to,pick:Number(o[1])}))}for(let o of e.matchAll(/^\s*([a-z]+\d*\.[a-z]+\d*)\s*=\s*(-?\d+(?:\.\d+)?)/gm)){let i=t.find(o[1]);!i||a.has(o[1])||(a.add(o[1]),s.push({ref:i,name:o[1],to:Number(o[2])}))}return{note:n,edits:s}}var st=class{constructor(t){this.model=t,this.id=t.id,this.label=t.name,this.wllama=null}async load(t){this.wllama=await rr(this.model,{n_ctx:8192,reasoning:!1},t);let r=tt()?"WebGPU":this.wllama.isMultithread()?"CPU":"CPU, 1 thread";this.label=`${this.model.name} \xB7 ${r}`}async propose(t,r){let{system:n,user:s}=Ot(t);r.prompt=`${n}

---

${s}`;let a="";return await this.wllama.createChatCompletion({messages:[{role:"system",content:n},{role:"user",content:s}],max_tokens:110+t.maxEdits*14,temperature:.8,grammar:da(t.net,t.maxEdits,Ue(t.rewardTest).length),cache_prompt:!0,stream:!0,return_progress:!0,onData:o=>{o.prompt_progress&&(r.state="reading",r.read=o.prompt_progress.processed,r.total=o.prompt_progress.total);let i=o.choices&&o.choices[0]&&o.choices[0].delta;i&&i.content&&(a+=i.content,r.state="writing",r.text=a)}}),r.text=a,{raw:a,...ua(a,t.net,Ue(t.rewardTest))}}};var I={amber:"#ffb000",green:"#7cff6b",pink:"#ff5c8a",ink:"#eadfc4",dim:"#9c927b",line:"#3a362d"},at={landed:I.green,"off-pad":I.amber,crashed:I.pink,lost:"#7a8cff",timeout:I.dim};function jt(e){let t=devicePixelRatio||1,r=Math.max(1,Math.round(e.clientWidth*t)),n=Math.max(1,Math.round(e.clientHeight*t));return(e.width!==r||e.height!==n)&&(e.width=r,e.height=n),t}var ha=(()=>{let e=Fe(42);return Array.from({length:90},()=>[e(),e(),e()])})();function yr(e,t){let r=jt(e),n=e.getContext("2d"),s=e.width,a=e.height;n.fillStyle="#07080c",n.fillRect(0,0,s,a);for(let[S,M,H]of ha)n.fillStyle=`rgba(234,223,196,${.15+H*.4})`,n.fillRect(S*s,M*a*.8,r,r);let o=t.flight;if(!o)return;let i=o.sc,l=N.H+15,c=Math.min(s/N.W,a/l),d=(s-N.W*c)/2,p=a-(a-l*c)/2,g=S=>d+S*c,w=S=>p-S*c;n.beginPath(),n.moveTo(g(0),a);for(let[S,M]of i.pts)n.lineTo(g(S),w(M));n.lineTo(g(N.W),a),n.closePath(),n.fillStyle="#1d1b17",n.fill(),n.strokeStyle=I.dim,n.lineWidth=r,n.beginPath(),i.pts.forEach(([S,M],H)=>H?n.lineTo(g(S),w(M)):n.moveTo(g(S),w(M))),n.stroke();let h=i.padX-N.padW/2,f=i.padX+N.padW/2;n.strokeStyle=I.amber,n.lineWidth=3*r,n.beginPath(),n.moveTo(g(h),w(i.padY)),n.lineTo(g(f),w(i.padY)),n.stroke();let b=performance.now()/500%2<1;n.fillStyle=b?I.amber:"#5a4310";for(let S of[h,f])n.fillRect(g(S)-1.5*r,w(i.padY+6),3*r,6*c);n.lineWidth=1.2*r;for(let S of t.past)n.strokeStyle=at[S.result.outcome]+"66",wr(n,S.path,g,w);n.strokeStyle="rgba(255,176,0,0.35)",wr(n,o.path,g,w),ma(n,g(o.x),w(o.y),o.ang,c,o.result?0:o.thrust,o.result?0:o.turn,o.result&&o.result.outcome==="crashed",r),n.font=`${11*r}px ui-monospace, Menlo, monospace`,n.textBaseline="top";let m=10*r,_=8*r,k=15*r;if(n.fillStyle=I.amber,n.fillText(t.title||`ROUND ${t.round} \xB7 FLIGHT ${t.index}/${t.perRound}`,m,_),_+=k,n.fillStyle=I.ink,n.fillText(`t ${o.t.toFixed(1).padStart(4)} s   alt ${Math.max(0,o.alt()).toFixed(0).padStart(3)} m`,m,_),_+=k,n.fillText(`vx ${gr(o.vx)}  vy ${gr(o.vy)}  tilt ${te(o.ang)}\xB0`,m,_),_+=k,_+=2*r,Wt(n,m,_,"fuel",o.fuel,I.ink,r),_+=k,Wt(n,m,_,"thrust",o.thrust,I.amber,r),_+=k,Wt(n,m,_,"turn",o.turn,I.green,r,!0),t.banner){let S=t.banner,M={landed:"LANDED","off-pad":"MISSED THE PAD",crashed:"CRASHED",lost:"LOST",timeout:"TIME OUT"}[S.outcome];n.font=`${11*r}px ui-monospace, Menlo, monospace`;let H=Math.min(s*.6,420*r),F=fa(n,S.why,H),Y=Math.max(...F.map(D=>n.measureText(D).width),160*r)+24*r,ee=(30+F.length*15)*r,Q=s/2-Y/2,J=a*.16;n.fillStyle="rgba(12,11,9,0.85)",n.fillRect(Q,J,Y,ee),n.strokeStyle=at[S.outcome],n.lineWidth=r,n.strokeRect(Q+.5,J+.5,Y-1,ee-1),n.textAlign="center",n.fillStyle=I.ink,F.forEach((D,A)=>n.fillText(D,s/2,J+(28+A*15)*r)),n.font=`bold ${15*r}px ui-monospace, Menlo, monospace`,n.fillStyle=at[S.outcome],n.fillText(`${M}  ${S.score}`,s/2,J+7*r),n.textAlign="left"}}function fa(e,t,r){let n=[],s="";for(let a of t.split(" ")){let o=s?`${s} ${a}`:a;s&&e.measureText(o).width>r?(n.push(s),s=a):s=o}return s&&n.push(s),n}var gr=e=>(e>=0?"+":"")+e.toFixed(1).padStart(4);function wr(e,t,r,n){if(!(t.length<2)){e.beginPath(),e.moveTo(r(t[0][0]),n(t[0][1]));for(let s=1;s<t.length;s++)e.lineTo(r(t[s][0]),n(t[s][1]));e.stroke()}}function Wt(e,t,r,n,s,a,o,i=!1){let l=80*o,c=6*o,d=t+48*o;if(e.fillStyle=I.dim,e.fillText(n,t,r-2*o),e.fillStyle="#2a2720",e.fillRect(d,r,l,c),e.fillStyle=a,i){let p=d+l/2;e.fillRect(Math.min(p,p+s*l/2),r,Math.abs(s*l/2),c),e.fillStyle=I.dim,e.fillRect(p,r-o,o,c+2*o)}else e.fillRect(d,r,Math.max(0,Math.min(1,s))*l,c)}function ma(e,t,r,n,s,a,o,i,l){e.save(),e.translate(t,r),e.rotate(n);let c=s;if(a>.02){let d=(4+a*14)*c*(.85+Math.random()*.3);e.fillStyle="rgba(255,176,0,0.85)",e.beginPath(),e.moveTo(-2.2*c,3*c),e.lineTo(2.2*c,3*c),e.lineTo(0,3*c+d),e.closePath(),e.fill(),e.fillStyle="rgba(255,240,200,0.9)",e.beginPath(),e.moveTo(-1*c,3*c),e.lineTo(1*c,3*c),e.lineTo(0,3*c+d*.5),e.closePath(),e.fill()}if(Math.abs(o)>.15){let d=o>0?-1:1;e.fillStyle=`rgba(234,223,196,${Math.min(.9,Math.abs(o))})`,e.beginPath(),e.arc(d*5.5*c,-4*c,(1+Math.abs(o)*1.6)*c,0,Math.PI*2),e.fill()}e.strokeStyle=i?I.pink:I.ink,e.fillStyle="#0c0b09",e.lineWidth=Math.max(1,1.2*l),e.beginPath(),e.moveTo(-4*c,2*c),e.lineTo(-4.5*c,-2.5*c),e.lineTo(-2*c,-6*c),e.lineTo(2*c,-6*c),e.lineTo(4.5*c,-2.5*c),e.lineTo(4*c,2*c),e.closePath(),e.fill(),e.stroke(),e.beginPath(),e.moveTo(-3*c,2*c),e.lineTo(-5.5*c,6*c),e.moveTo(-7*c,6*c),e.lineTo(-4*c,6*c),e.moveTo(3*c,2*c),e.lineTo(5.5*c,6*c),e.moveTo(4*c,6*c),e.lineTo(7*c,6*c),e.stroke(),e.fillStyle=i?I.pink:I.amber,e.fillRect(-1*c,-4.5*c,2*c,2*c),e.restore()}function br(e,t,r){let n=jt(e),s=e.getContext("2d"),a=e.width,o=e.height;s.clearRect(0,0,a,o);let i=t.sizes.length,l=34*n,c=46*n,d=10*n,p=b=>l+b*(a-l-c)/(i-1),g=t.sizes.map((b,m)=>Array.from({length:b},(_,k)=>({x:p(m),y:d+(k+.5)*(o-2*d)/b,l:m,k}))),w=[];t.layers.forEach((b,m)=>{for(let _=0;_<b.nOut;_++)for(let k=0;k<b.nIn;k++)w.push({a:g[m][k],b:g[m+1][_],w:b.w[_*b.nIn+k],name:`${t.names(m+1)[_]}.${t.names(m)[k]}`})});let h=(b,m)=>{let _=Math.min(1,Math.abs(b.w)/Je);s.strokeStyle=m?I.amber:b.w>=0?`rgba(124,255,107,${.08+.8*_})`:`rgba(255,92,138,${.08+.8*_})`,s.lineWidth=(.4+2.8*_+(m?1:0))*n,s.beginPath(),s.moveTo(b.a.x,b.a.y),s.lineTo(b.b.x,b.b.y),s.stroke()};for(let b of w)r.has(b.name)||h(b,!1);for(let b of w)r.has(b.name)&&h(b,!0);let f=Math.max(3,Math.min(7,(o-2*d)/Math.max(...t.sizes)/2.6))*n;return s.font=`${10*n}px ui-monospace, Menlo, monospace`,s.textBaseline="middle",g.forEach((b,m)=>b.forEach(_=>{let k=t.acts[m][_.k],S=Math.max(-1,Math.min(1,m===i-1&&_.k===0?k*2-1:k));s.fillStyle=S>=0?`rgba(255,176,0,${.15+.85*S})`:`rgba(122,140,255,${.15-.85*S})`,s.strokeStyle=[...r].some(M=>M.startsWith(t.names(m)[_.k]+".bias"))?I.amber:I.dim,s.lineWidth=n,s.beginPath(),s.arc(_.x,_.y,f,0,Math.PI*2),s.fill(),s.stroke(),_.name=t.names(m)[_.k],_.r=f,m===0&&(s.fillStyle=I.dim,s.textAlign="right",s.fillText(_.name,_.x-f-3*n,_.y)),m===i-1&&(s.fillStyle=I.ink,s.textAlign="left",s.fillText(_.name,_.x+f+3*n,_.y))})),s.textAlign="left",{nodes:g.flat(),edges:w,dpr:n}}function _r(e,t,r){let n=null,s=6*e.dpr;for(let a of e.nodes){let o=Math.hypot(a.x-t,a.y-r)-a.r;o<s&&(s=o,n={node:a})}if(n)return n;s=4*e.dpr;for(let a of e.edges){let o=a.b.x-a.a.x,i=a.b.y-a.a.y,l=Math.max(0,Math.min(1,((t-a.a.x)*o+(r-a.a.y)*i)/(o*o+i*i))),c=Math.hypot(a.a.x+l*o-t,a.a.y+l*i-r);c<s&&(s=c,n={edge:a})}return n}function vr(e,t,r,n){let s=jt(e),a=e.getContext("2d"),o=e.width,i=e.height;a.clearRect(0,0,o,i);let l=26*s,c=4*s,d=4*s,p=Math.max(t.length,30),g=t.length?t[0].i:0,w=m=>l+(m-g+.5)/p*(o-l-4*s),h=m=>i-c-Math.max(0,m)/ye*(i-c-d);a.font=`${9*s}px ui-monospace, Menlo, monospace`,a.textBaseline="middle";for(let m of[0,50,100,150,200])a.strokeStyle=I.line,a.lineWidth=s,a.beginPath(),a.moveTo(l,h(m)),a.lineTo(o,h(m)),a.stroke(),a.fillStyle=I.dim,a.fillText(String(m),2*s,h(m));n&&(a.setLineDash([3*s,3*s]),a.strokeStyle=I.green+"88",a.beginPath(),a.moveTo(l,h(n.avg)),a.lineTo(o,h(n.avg)),a.stroke(),a.setLineDash([])),a.strokeStyle=I.amber,a.lineWidth=1.5*s,a.beginPath();let f=!1;for(let m of r){if(m.to<g)continue;let _=w(Math.max(g,m.from)-.5),k=w(m.to+.5);f?a.lineTo(_,h(m.avg)):(a.moveTo(_,h(m.avg)),f=!0),a.lineTo(k,h(m.avg))}a.stroke();for(let m of r)m.from<=g||!m.edited||(a.fillStyle=m.reverted?I.pink:I.amber,a.fillRect(w(m.from-.5)-s/2,i-c-6*s,s,6*s));let b=Math.max(1.5,Math.min(3,o/p/3))*s;for(let m of t)a.fillStyle=at[m.o],a.beginPath(),a.arc(w(m.i),h(m.s),b,0,Math.PI*2),a.fill()}var kr="neural-lander:models";function De(){try{let e=JSON.parse(localStorage.getItem(kr));if(Array.isArray(e))return e}catch{}return[]}function xr(e){try{localStorage.setItem(kr,JSON.stringify(e.slice(0,24)))}catch{}}function qt(e){xr([e,...De().filter(t=>t.id!==e.id)])}function Sr(e){xr(De().filter(t=>t.id!==e))}var P=e=>document.querySelector(e),q=e=>String(e).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Cr="neural-lander:v1",Pr="neural-lander:editor",Be=new URLSearchParams(location.search),Ir={hidden:[8],perRound:3,maxEdits:4,maxStep:.5,revert:!0,vary:!1,v:2},Lr=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),Kt=()=>Math.random()*1e9|0;function Bt(e=Ir,t=Kt()){return{cfg:{...e},seed:t,run:Lr(),levels:t,net:new fe(e.hidden,Fe(t)).toJSON(),round:1,flightNo:0,history:[],scores:[],rounds:[],best:null}}function pa(){if(Be.has("fresh"))return null;try{let e=JSON.parse(localStorage.getItem(Cr));if(e&&e.net&&e.cfg)return fe.fromJSON(e.net),e}catch{}return null}var u=pa()||Bt(Ir,Be.has("seed")?Number(Be.get("seed")):void 0);u.history=u.history.filter(e=>!e.mid);u.cfg.v||(u.cfg={...u.cfg,maxEdits:4,maxStep:.5,revert:!0,v:2});u.run||(u.run=Lr());u.levels==null&&(u.levels=u.seed);delete u.skip;if(u.best&&u.best.net&&!De().some(e=>e.id.startsWith(`${u.run}:`))){let e=u.rounds.find(t=>t.round===u.best.round);qt({id:`${u.run}:${u.levels}:${u.cfg.perRound}:${u.cfg.vary?1:0}`,saved:Date.now(),avg:u.best.avg,landed:e?e.landed:0,n:e?e.n:u.cfg.perRound,round:u.best.round,editor:(u.history.find(t=>t.editor)||{}).editor||"unknown",hidden:u.cfg.hidden,net:u.best.net,levels:u.levels,perRound:u.cfg.perRound,vary:u.cfg.vary})}var G=fe.fromJSON(u.net),Mr=0;function dt(){clearTimeout(Mr),Mr=setTimeout(()=>{u.net=G.toJSON(),u.history=u.history.slice(-80),u.scores=u.scores.slice(-400),u.rounds=u.rounds.slice(-200);let e={...u,history:u.history.map(({prompt:t,...r})=>r)};try{localStorage.setItem(Cr,JSON.stringify(e))}catch{}},200)}var oe="flying",L=null,xe=null,it=0,ge=0,ut=new Set($r()?$r().edits.map(e=>e.name):[]),B=null,Gt=0,Oe=null,ie=null,ne=null,V=Number(Be.get("speed")??3),Ge=!1,Se=ar(),lt=null,We=null,Vt=new Map;function $r(){return[...u.history].reverse().find(e=>e.edits&&e.edits.length)}function Ee(){let e=u.cfg.vary?u.levels+u.round*101:u.levels,t=Array.from({length:u.cfg.perRound},(r,n)=>Ye(e+n));L={scenarios:t,flights:[],cur:new me(t[0]),from:u.flightNo},oe="flying"}var Er=()=>oe==="flying"?u.round:u.round-1;function Nr(){if(performance.now()<ge)return!1;let e=L.cur;return e.step(G),e.result?(L.flights.push(e),u.scores.push({i:u.flightNo++,s:e.result.score,o:e.result.outcome}),xe=e.result,it=performance.now()+(V&&V<=3?1800:900),V&&V<=10&&(ge=performance.now()+(V<=3?700:250)),L.flights.length<L.scenarios.length?(L.next=new me(L.scenarios[L.flights.length]),(!ge||performance.now()>=ge)&&(L.cur=L.next,L.next=null)):ga(),!1):!0}function ga(){for(let i of L.flights)Vt.set(i.sc.seed,i);let e=L.flights.map(i=>i.result),t=e.reduce((i,l)=>i+l.score,0)/e.length,r=e.filter(i=>i.outcome==="landed").length,n=u.history.length&&u.history[u.history.length-1].after==null&&u.history[u.history.length-1].edits.length?u.history[u.history.length-1]:null,s=Le(e),a={round:u.round,from:L.from,to:u.flightNo-1,avg:t,landed:r,n:e.length,edited:!!n,reverted:!1,stats:s};n&&(n.after=t,n.afterStats=s);let o=!1;if(u.cfg.revert&&n&&u.best&&t<u.best.avg-.01?(G=fe.fromJSON(u.best.net),n.reverted=a.reverted=o=!0,ut=new Set):(!u.best||t>u.best.avg)&&(u.best={round:u.round,avg:t,net:G.toJSON(),stats:s},We={round:u.round,flights:L.flights},qt({id:`${u.run}:${u.levels}:${u.cfg.perRound}:${u.cfg.vary?1:0}`,saved:Date.now(),avg:t,landed:r,n:e.length,round:u.round,editor:ie?ie.label:"nobody",hidden:u.cfg.hidden,net:G.toJSON(),levels:u.levels,perRound:u.cfg.perRound,vary:u.cfg.vary})),u.rounds.push(a),u.round++,dt(),Ne(),lt=L.flights,o){if(!u.cfg.vary&&We&&We.round===u.best.round){Ht(We.flights,u.best.avg,a.round);return}Ee();return}Ht(L.flights,t,a.round)}function Ur(e,t,r){let n=u.rounds.filter(s=>s.round<t&&s.stats).pop();return{net:G,round:t,flights:e,history:u.history,best:u.best,prevStats:n?n.stats:null,prevAvg:n?n.avg:null,maxEdits:u.cfg.maxEdits,maxStep:u.cfg.maxStep,revert:u.cfg.revert,prompts:r,tested:!u.cfg.vary}}async function Ht(e,t,r){if(!ie&&!ne){Ee();return}if(!ie){oe="waiting",L.waiting={flights:e,avg:t,round:r},va();return}oe="thinking";let n=Gt,s=B={state:"reading",read:0,total:0,text:"",t0:performance.now(),round:r,editor:ie.label};Ne();let a=Ur(e,r,Se),o=e.map(f=>f.sc),i=a.rewardTest=rn(G,o,u.cfg.maxStep>0?u.cfg.maxStep:.5);i.pairs=sn(G,o,Ue(i,6),i.base);let l,c=null,d=[],p=[],g=null,w=[];try{for(let f=0;f<3;f++){for(;Oe;)await Oe.catch(()=>{});let b=[d.length?_a(d):"",w.length?ba(w,i):""].filter(Boolean).join(`

`);Oe=ie.propose(b?{...a,retryNote:b}:a,s);try{l=await Oe}finally{Oe=null}p.push(l.raw),{ok:l.ok,refused:d}=ya(l.edits,i);let m=l.ok.map(M=>`${M.name}|${M.to.toFixed(2)}`).sort().join(","),_=w.find(M=>M.key===m);if(_&&l.ok.length&&(d=l.ok.map(M=>({name:M.name,to:M.to,why:`was part of an answer you just tried, which would score ${_.r.avg.toFixed(1)}`})),l.ok=[]),!l.ok.length){p.push(`(nothing usable: ${d.map(M=>`${M.name} = ${M.to.toFixed(2)} ${M.why}`).join("; ")}; asked again)`);continue}if(!a.tested)break;let k=an(G,o,l.ok);l.ok.forEach((M,H)=>{M.credit=k.credit[H]});let S={out:l,r:k,key:m};if(w.push(S),(!g||k.avg>g.r.avg)&&(g=S),k.avg>i.base+.05)break;f<2&&p.push(`(tested before flying: reward ${i.base.toFixed(1)} \u2192 ${k.avg.toFixed(1)}; asked again)`)}g&&(l=g.out)}catch(f){console.error(f),c=String(f&&f.message?f.message:f),l={note:"",edits:[],ok:[],raw:s.text}}if(n!==Gt)return;let h=[];for(let f of l.ok){let b=G.set(f.ref,f.to);h.push({name:f.name,from:f.from,to:b,cut:f.cut,pick:f.pick,credit:f.credit??void 0})}u.history.push({round:r,editor:ie.label,custom:!Ut(Se),note:l.note,raw:p.join(`
`)||l.raw,edits:h,asked:l.edits.length,refused:d.length?d:void 0,asks:p.filter(f=>!f.startsWith("(")).length,before:t,after:null,beforeStats:Le(e.map(f=>f.result)),ms:Math.round(performance.now()-s.t0),prompt:s.prompt,error:c,tries:w.length||void 0,predicted:g?g.r.avg:void 0}),ut=new Set(h.map(f=>f.name)),B=null,dt(),Ne(),Ee()}function wa(){let e=new Map;for(let t of u.history){if(t.reset){e.clear();continue}if(!(!t.edits||t.after==null||t.after>=t.before-1))for(let r of t.edits){if(r.credit>.05)continue;let n=`${r.name}|${r.to.toFixed(2)}`;e.set(n,[...e.get(n)||[],t.round])}}return e}function ya(e,t){let r=wa(),n=new Set((t?t.moves:[]).filter(i=>i.gain>.05).map(i=>`${i.name}|${i.to.toFixed(2)}`)),s=[],a=[],o=u.cfg.maxStep;for(let i of e.slice(0,u.cfg.maxEdits)){let l=G.get(i.ref),c=o>0&&!i.pick?Math.max(l-o,Math.min(l+o,i.to)):i.to,d=Math.round(Math.max(-4,Math.min(4,c))*100)/100,p=Math.abs(c-i.to)>.005?i.to:void 0,g=r.get(`${i.name}|${d.toFixed(2)}`);Math.abs(d-l)<.005?a.push({name:i.name,to:i.to,why:"is already the current value"}):g&&!n.has(`${i.name}|${d.toFixed(2)}`)?a.push({name:i.name,to:d,why:`lowered the reward before (round ${g.join(", ")})`}):s.push({ref:i.ref,name:i.name,from:l,to:d,cut:p,pick:i.pick})}return{ok:s,refused:a}}function ba(e,t){let r=(s,a=1)=>(s>=0?"+":"")+s.toFixed(a),n=e.map((s,a)=>{let o=s.r.scores.length>1?` [${s.r.scores.map((l,c)=>`#${c+1} ${r(l-t.scores[c],0)}`).join(" ")}]`:"",i=s.out.ok.some(l=>l.credit!=null)?`; each line's share: ${s.out.ok.map(l=>`${l.name} ${r(l.credit)}`).join(", ")}`:"";return`- answer ${a+1}: ${s.out.ok.map(l=>`${l.name} = ${l.to.toFixed(2)}`).join(", ")} \u2192 reward ${s.r.avg.toFixed(1)} (${r(s.r.avg-t.base)}), landed ${s.r.landed}/${s.r.scores.length}${o}${i}`});return`Your answer was flown on the same courses before it was used, and it would not raise the reward (now ${t.base.toFixed(1)}):
${n.join(`
`)}
Write a different answer: keep lines with a positive share, drop the others, or pick other moves from the REWARD TEST. One good move alone is often better than several together.`}function _a(e){return`Your answer was refused, nothing was applied:
${e.map(t=>`- ${t.name} = ${t.to.toFixed(2)} ${t.why}`).join(`
`)}
Write different changes. Each line must change a weight to a NEW value (at most ${u.cfg.maxStep>0?u.cfg.maxStep:"any amount"} away from its current value). The REWARD TEST lists moves that work.`}async function Dr(e,t){let r=we.find(s=>s.id===e);if(!r)return;let n=new st(r);ne={label:r.name,pct:0},qe();try{await n.load((s,a)=>{ne.pct=a?Math.round(s/a*100):0,t&&t(s,a)})}catch(s){throw ne=null,qe(),s}try{localStorage.setItem(Pr,e)}catch{}if(ie=n,ne=null,qe(),oe==="waiting"&&L.waiting){let s=L.waiting;L.waiting=null,Qt(),Ht(s.flights,s.avg,s.round)}}function qe(){P("#editor-btn").textContent=ne?`editor: loading ${ne.label} ${ne.pct}%`:`editor: ${ie?ie.label:"none"}`}async function ct(){let e=P("#picker"),t=await Pt(),r=(()=>{try{return localStorage.getItem(Pr)}catch{return null}})(),n=tt(),s=navigator.hardwareConcurrency||1,a=we.some(d=>d.id===r)?r:n||s>=8?we[0].id:we[1].id,o=(await Promise.all(we.map(async d=>{let p=await nr(d,t)?"downloaded, loads in seconds":`${d.sizeMB} MB download, once`;return`<button class="model ${d.id===a?"suggested":""}" data-id="${d.id}"><b>${q(d.name)}</b><span>${p}</span><small>${q(d.note)}</small></button>`}))).join("");e.innerHTML=`<div class="picker-box">
    <h2>Who rewrites the network's weights?</h2>
    <p>The lander is already flying on random weights. After every round of flights the editor reads the flight log and the weight table, and changes a few weights. Nothing else trains the network.</p>
    <div class="models">${o}</div>
    <p>${n?"WebGPU available: the model runs on your graphics chip.":"No WebGPU: the model runs on the CPU (slower)."}
    ${!n&&!self.crossOriginIsolated?" Open it in full screen to use more CPU threads.":""} The model runs in this browser; nothing is sent to a server.</p>
    <div class="progress" hidden><div class="bar"><i></i></div><span class="msg"></span></div>
    <p class="err" hidden></p>
    ${ie?`<button class="close">keep ${q(ie.label)}</button>`:'<button class="close">just watch for now</button>'}
  </div>`,e.hidden=!1;let i=e.querySelector(".bar i"),l=e.querySelector(".msg"),c=e.querySelector(".err");e.querySelector(".close").onclick=()=>{e.hidden=!0},e.querySelectorAll(".model").forEach(d=>{d.onclick=async()=>{let p=d.dataset.id,g=we.find(h=>h.id===p);e.querySelectorAll("button").forEach(h=>{h.disabled=!0}),e.querySelector(".progress").hidden=!1,c.hidden=!0,l.textContent=`Loading ${g.name}\u2026`;let w=e.querySelector(".close");w.disabled=!1,w.textContent="watch while it loads";try{await Dr(p,(h,f)=>{let b=f?Math.round(h/f*100):0;i.style.width=`${b}%`,l.textContent=b>=100?`Starting ${g.name}\u2026`:`Downloading ${g.name}: ${Math.round(h/1e6)} / ${Math.round(f/1e6)} MB`}),e.hidden=!0}catch(h){console.error(h),c.hidden=!1,c.textContent=`Could not load ${g.name}: ${h&&h.message?h.message:h}. Try the smaller model.`,e.querySelector(".progress").hidden=!0,e.querySelectorAll("button").forEach(f=>{f.disabled=!1})}}})}function va(){P("#overlay").hidden=!1,Jt()}function Qt(){P("#overlay").hidden=!0}function Jt(){let e=P("#overlay");if(oe==="waiting"){e.hidden=!1,e.innerHTML=ne?`<span class="who">Round done.</span> Waiting for ${q(ne.label)} to load (${ne.pct}%) before it edits the weights.`:'<span class="who">Round done.</span> Nobody is editing the weights. <button id="pick-now">choose an editor</button> <button id="fly-on">fly the same weights again</button>';let s=e.querySelector("#pick-now");s&&(s.onclick=ct);let a=e.querySelector("#fly-on");a&&(a.onclick=()=>{L.waiting=null,Qt(),Ee()});return}if(oe!=="thinking"||!B){e.hidden=!0;return}e.hidden=!1;let t=((performance.now()-B.t0)/1e3).toFixed(0),r=B.total?Math.round(B.read/B.total*100):0,n=B.state==="writing"?"is rewriting weights":`is reading the flight log${B.total?` (${B.read}/${B.total} tokens)`:""}`;e.innerHTML=`<span class="who">${q(B.editor)}</span> ${n} \xB7 ${t} s
    <div class="bar"><i style="width:${B.state==="writing"?100:r}%"></i></div>
    <pre>${q(B.text||"")}</pre>`,e.scrollTop=e.scrollHeight}function Ne(){let e=P("#log"),t=[...u.history].reverse().slice(0,40),r="";B&&(r+=`<div class="entry live"><div class="eh"><b>Round ${B.round}</b><small>${q(B.editor)} is thinking\u2026</small></div></div>`),!t.length&&!B&&(r+=`<p class="hint">No edits yet. After each round of ${u.cfg.perRound} flights the editor rewrites a few weights; every edit shows up here with what happened next.</p>`);for(let s of t){if(s.reset){r+=`<div class="entry"><div class="eh"><b>Round ${s.round}</b><small>${q(s.note)}</small></div></div>`;continue}let a=s.after==null?"":s.after-s.before,o=s.after==null?"":a>1?"better":a<-1?"worse":"",i=s.edits.length?s.after==null?`<span class="delta">avg ${s.before.toFixed(0)} \u2192 flying\u2026</span>`:`<span class="delta ${a>1?"up":a<-1?"down":""}">avg ${s.before.toFixed(0)} \u2192 ${s.after.toFixed(0)} ${a>1?"\u25B2":a<-1?"\u25BC":"="}${s.reverted?" undone":""}</span>`:`<span class="delta">avg ${s.before.toFixed(0)} \xB7 no change</span>`;r+=`<div class="entry ${o}">
      <div class="eh"><b>Round ${s.round}</b>${i}</div>
      <small>${q(s.editor)}${s.ms?` \xB7 ${(s.ms/1e3).toFixed(1)} s`:""}${s.custom?" \xB7 your prompt":""}</small>
      ${s.error?`<p class="err">${q(s.error)}</p>`:""}
      ${s.beforeStats&&s.afterStats?ka(s.beforeStats,s.afterStats):""}
      ${s.note?`<p class="note">${q(s.note)}</p>`:""}
      ${s.edits.length?`<ul>${s.edits.map(l=>`<li${l.cut!=null?` title="asked for ${j(l.cut)}, cut to the step limit"`:""}>${l.pick?`<b title="move M${l.pick} from the reward test">M${l.pick}</b> `:""}${q(l.name)} <s>${j(l.from)}</s> \u2192 ${j(l.to)}${l.cut!=null?"*":""}${l.credit!=null?` <small title="this line's own share of the reward: the answer with it minus without it">${l.credit>=0?"+":""}${l.credit.toFixed(1)}</small>`:""}</li>`).join("")}</ul>${s.edits.some(l=>l.cut!=null)?`<small>* asked for a bigger move, cut to the \xB1${u.cfg.maxStep} step limit</small>`:""}`:`<small>${s.refused?"no weights changed":s.asked?`no weights changed: all ${s.asked} values it wrote were already the current ones`:"no weights changed"}</small>`}${s.refused?`<small class="refused">${s.asks>1?`asked ${s.asks} times; `:""}refused: ${s.refused.map(l=>`${q(l.name)} = ${j(l.to)} (${q(l.why)})`).join("; ")}</small>`:""}
      ${s.tries?`<small>tested before flying: ${s.tries>1?`${s.tries} answers, kept the best, `:""}predicted avg ${s.predicted.toFixed(0)}</small>`:""}
      ${s.prompt?`<details><summary>what it read</summary><pre>${q(s.prompt)}</pre></details>`:""}
      ${s.raw?`<details><summary>what it wrote</summary><pre>${q(s.raw)}</pre></details>`:""}
    </div>`}e.innerHTML=r;let n=u.history.filter(s=>s.edits&&s.edits.length).length;P("#net-info").textContent=`${G.sizes.join("-")} \xB7 ${G.all().length} weights \xB7 ${n} edit${n===1?"":"s"}`}function ka(e,t){let r=dr(e,t);return r.length?`<p class="dims">${r.map(n=>`<span class="${n.w}">${n.w==="better"?"\u25B2":"\u25BC"} ${q(n.text)}</span>`).join(" ")}</p>`:'<p class="dims">every dimension about the same</p>'}var je=null,ke=P("#tip");P("#netc").addEventListener("mousemove",e=>{if(!je)return;let t=e.target.getBoundingClientRect(),r=_r(je,(e.clientX-t.left)*je.dpr,(e.clientY-t.top)*je.dpr);if(!r){ke.hidden=!0;return}let n;if(r.edge){let o=r.edge,i=[...u.history].reverse().find(c=>c.edits&&c.edits.some(d=>d.name===o.name)),l=i&&i.edits.find(c=>c.name===o.name);n=`${o.name} = ${j(o.w)}${l?` \xB7 round ${i.round}: ${j(l.from)} \u2192 ${j(l.to)}`:" \xB7 never edited"}`}else{let o=r.node,i=o.l===0&&le[o.k],l=o.l===G.sizes.length-1&&he[o.k],c=G.acts[o.l][o.k],d=o.l>0?` \xB7 bias ${j(G.get({l:o.l-1,o:o.k,i:-1}))}`:"";n=`${o.name} = ${c.toFixed(2)}${d}${i?` \xB7 ${i.desc}`:l?` \xB7 ${l.desc}`:""}`}ke.textContent=n,ke.hidden=!1;let s=e.clientX-t.left,a=e.clientY-t.top;ke.style.left=`${Math.min(s+10,t.width-ke.offsetWidth-2)}px`,ke.style.top=`${a+14}px`});P("#netc").addEventListener("mouseleave",()=>{ke.hidden=!0});function Or(e){V=e,document.querySelectorAll("[data-speed]").forEach(t=>t.classList.toggle("on",Number(t.dataset.speed)===e))}document.querySelectorAll("[data-speed]").forEach(e=>{e.onclick=()=>Or(Number(e.dataset.speed))});function Xt(e){Ge=e,P("#pause").textContent=e?"play":"pause",P("#pause").classList.toggle("on",e)}P("#pause").onclick=()=>Xt(!Ge);addEventListener("keydown",e=>{e.code==="Space"&&!e.target.closest?.("input, textarea, dialog")&&(e.preventDefault(),Xt(!Ge))});P("#editor-btn").onclick=ct;var ze=P("#settings");P("#settings-btn").onclick=()=>{let e=ze.querySelector("form");e.hidden.value=u.cfg.hidden.join(","),e.perRound.value=u.cfg.perRound,e.maxEdits.value=u.cfg.maxEdits,e.maxStep.value=u.cfg.maxStep,e.revert.checked=u.cfg.revert,e.vary.checked=u.cfg.vary,ze.showModal()};ze.addEventListener("close",()=>{let e=ze.querySelector("form"),t=ze.returnValue;if(t==="apply"){let r=tn(e.hidden.value);if(!r){alert("Hidden layers: 1 to 3 numbers between 2 and 12, like 8 or 10,6.");return}let n={hidden:r,perRound:Rr(e.perRound.value,1,10,3),maxEdits:Rr(e.maxEdits.value,1,12,4),maxStep:Math.max(0,Math.min(8,Number(e.maxStep.value)||0)),v:2,revert:e.revert.checked,vary:e.vary.checked};if(r.join()!==u.cfg.hidden.join()){if(!confirm("A new shape means a new network with random weights and an empty history. Go ahead?"))return;Ar(Bt(n));return}(n.perRound!==u.cfg.perRound||n.vary!==u.cfg.vary)&&(u.best=null),u.cfg=n,dt(),Ne()}else if(t==="wipe"){if(!confirm("Start over: new random weights and new courses, from round 1, forgetting every round and edit? Past models stay saved."))return;Ar(Bt(u.cfg))}});var Ae=P("#prompts"),de=Ae.querySelector("form");function Wr(){P("#prompts-btn").classList.toggle("custom",!Ut(Se))}function ht(){for(let e of Ae.querySelectorAll(".ph")){let t=e.dataset.for,r=de[t].value;e.innerHTML=Object.entries(sr[t]).map(([n,s])=>`<button type="button" data-k="${n}" title="${q(s)}" class="${r.includes(`{${n}}`)?"":"unused"}">{${n}}</button>`).join(""),e.querySelectorAll("button").forEach(n=>{n.onclick=()=>{let s=de[t],a=s.selectionStart??s.value.length;s.setRangeText(`{${n.dataset.k}}`,a,s.selectionEnd??a,"end"),s.focus(),ht(),ft()}})}}function ft(){let e=Ae.querySelector(".preview pre");if(!lt){e.textContent="Fly one round first; the preview fills the prompts in with its flights.";return}let t={system:de.system.value,round:de.round.value},{system:r,user:n}=Ot(Ur(lt,u.round-1,t));e.textContent=`${r}

---

${n}`}P("#prompts-btn").onclick=()=>{de.system.value=Se.system,de.round.value=Se.round,ht(),ft(),Ae.showModal()};for(let e of["system","round"])de[e].addEventListener("input",()=>{ht(),ft()});P("#prompts-reset").onclick=()=>{de.system.value=ue.system,de.round.value=ue.round,ht(),ft()};Ae.addEventListener("close",()=>{Ae.returnValue==="save"&&(Se={system:de.system.value,round:de.round.value},or(Se),Wr())});function Ar(e){Gt++,u=e,G=fe.fromJSON(u.net),ut=new Set,xe=null,B=null,We=null,lt=null,Vt.clear(),R&&Zt(),dt(),Ne(),Qt(),Ee()}var Rr=(e,t,r,n)=>{let s=parseInt(e,10);return Number.isFinite(s)?Math.max(t,Math.min(r,s)):n},R=null,ce={thrust:!1,left:!1,right:!1},xa={ArrowUp:"thrust",KeyW:"thrust",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"},Sa={forward:()=>[ce.thrust?1:0,(ce.right?1:0)-(ce.left?1:0)]};for(let[e,t]of[["keydown",!0],["keyup",!1]])addEventListener(e,r=>{let n=xa[r.code];!n||!R?.manual||r.target.closest?.("input, textarea, dialog")||(r.preventDefault(),ce[n]=t)});addEventListener("blur",()=>{ce.thrust=ce.left=ce.right=!1});function jr(e){let t=!e;ce.thrust=ce.left=ce.right=!1,R={model:e,manual:t,net:t?Sa:fe.fromJSON(e.net),cur:new me(Ye(Kt())),next:null,results:[]},ge=0,xe=null,document.body.classList.add("playing"),P("#manual-btn").classList.toggle("on",t),en()}function Zt(){R=null,xe=null,document.body.classList.remove("playing"),P("#manual-btn").classList.remove("on"),en()}function zt(){if(performance.now()<ge)return!1;let e=R.cur;if(e.step(R.net),!e.result)return!0;R.results.push(e.result),xe=e.result;let t=R.manual||V&&V<=3;return it=performance.now()+(t?1800:900),ge=performance.now()+(R.manual?1500:V&&V<=10?V<=3?700:250:0),R.next=new me(Ye(Kt())),en(),!1}var Ma=e=>`best of a run: avg ${e.avg.toFixed(0)}, landed ${e.landed}/${e.n}`;function en(){let e=P("#playbar");if(!R){e.hidden=!0;return}e.hidden=!1;let t=R.results,r=t.filter(s=>s.outcome==="landed").length,n=t.length?t.reduce((s,a)=>s+a.score,0)/t.length:0;e.innerHTML=R.manual?`<b>MANUAL</b> you are the pilot \xB7 a new level every flight<br>
    <kbd>\u2191</kbd>/<kbd>W</kbd> thrust \xB7 <kbd>\u2190</kbd><kbd>\u2192</kbd>/<kbd>A</kbd><kbd>D</kbd> turn
    <span class="sc">${t.length?`\xB7 flown ${t.length}, landed ${r}, avg ${n.toFixed(0)}`:""}</span>
    <button id="play-stop" class="primary">back to training</button>
    <div class="pad"><button data-key="left">\u25C0</button><button data-key="thrust">\u25B2</button><button data-key="right">\u25B6</button></div>`:`<b>PLAYING</b> ${q(Ma(R.model))} \xB7 ${q(R.model.editor)}<br>
    a new level every flight, no editing
    <span class="sc">${t.length?`\xB7 flown ${t.length}, landed ${r}, avg ${n.toFixed(0)}`:""}</span>
    <button id="play-stop" class="primary">back to training</button>`,P("#play-stop").onclick=Zt,e.querySelectorAll("[data-key]").forEach(s=>{let a=o=>i=>{i.preventDefault(),ce[s.dataset.key]=o,s.classList.toggle("on",o)};s.onpointerdown=o=>{s.setPointerCapture(o.pointerId),a(!0)(o)},s.onpointerup=s.onpointercancel=a(!1)})}var Yt=P("#models");function qr(){let e=De().sort((r,n)=>n.saved-r.saved),t=Yt.querySelector(".list");if(!e.length){t.innerHTML='<p class="hint">Nothing saved yet. The best network of every training run is saved here as soon as it sets a best round.</p>';return}t.innerHTML=e.map((r,n)=>`<div class="model">
      <span><b>avg ${r.avg.toFixed(0)}</b> \xB7 landed ${r.landed}/${r.n} \xB7 round ${r.round}<br>
      <small>${q(r.editor)} \xB7 ${r.hidden.join("-")} hidden \xB7 ${new Date(r.saved).toLocaleString()}</small></span>
      <button data-k="${n}" class="primary">play</button><button data-del="${n}" title="forget this model">\xD7</button></div>`).join(""),t.querySelectorAll("[data-k]").forEach(r=>{r.onclick=()=>{Yt.close(),jr(e[Number(r.dataset.k)])}}),t.querySelectorAll("[data-del]").forEach(r=>{r.onclick=()=>{Sr(e[Number(r.dataset.del)].id),qr()}})}P("#models-btn").onclick=()=>{qr(),Yt.showModal()};P("#manual-btn").onclick=()=>{R?.manual?Zt():(jr(null),Xt(!1))};var Tr=-1e9,Fr=0,zr=0;function Br(e){if(zr=performance.now(),R){let r=R.lastNow??e;if(R.lastNow=e,!Ge)if(R.next&&e>=ge&&(R.cur=R.next,R.next=null),R.manual){for(R.acc=Math.min(.25,(R.acc||0)+(e-r)/1e3);R.acc>=N.dt;R.acc-=N.dt)if(!zt()){R.acc=0;break}}else if(V>0)for(let n=0;n<V&&zt();n++);else{let n=performance.now();for(let s=0;s<2e4&&performance.now()-n<12;s++)zt()}}else if(oe==="flying"&&!Ge)if(L.next&&e>=ge&&(L.cur=L.next,L.next=null),V>0)for(let r=0;r<V&&oe==="flying"&&Nr();r++);else{let r=performance.now();for(let n=0;n<2e4&&oe==="flying"&&performance.now()-r<12;n++)Nr()}let t=R?R.cur:L.cur;if(yr(P("#game"),R?{flight:t,past:[],banner:e<it?xe:null,title:`${R.manual?"MANUAL":"PLAYING"} \xB7 FLIGHT ${R.results.length+(t.result?0:1)}`}:{flight:t,past:[Vt.get(t.sc.seed)].filter(r=>r&&r!==t),banner:e<it?xe:null,round:Er(),index:Math.min(L.flights.length+(t.result?0:1),L.scenarios.length),perRound:L.scenarios.length}),e-Tr>120){Tr=e,je=br(P("#netc"),R&&!R.manual?R.net:G,R?new Set:ut),vr(P("#chart"),u.scores.slice(-150),u.rounds,u.best);let r=u.best?` \xB7 best avg ${u.best.avg.toFixed(0)} (round ${u.best.round})`:"",n=u.rounds[u.rounds.length-1];P("#status").textContent=`round ${Er()} \xB7 ${u.flightNo} flights${n?` \xB7 last avg ${n.avg.toFixed(0)}, landed ${n.landed}/${n.n}`:""}${r}`,P("#chart-info").textContent=u.rounds.length?"line = round average, dashed = best":"",ne&&qe()}e-Fr>150&&(Fr=e,(oe==="thinking"||oe==="waiting"&&ne)&&Jt())}function Gr(e){Br(e),requestAnimationFrame(Gr)}Or(V);qe();Wr();Ne();Ee();requestAnimationFrame(Gr);setInterval(()=>{performance.now()-zr>100&&Br(performance.now())},50);var ot=Be.get("editor");ot==="none"||(ot&&we.some(e=>e.id===ot)?Dr(ot).catch(e=>{console.error(e),ct()}):ct());
