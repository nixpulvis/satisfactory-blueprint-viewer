import{$ as si,$t as om,A as i_,An as a_,At as i,Bt as a,C as o,Cn as s,Ct as c,D as l,Dn as u,Dt as d,E as f,En as p,Et as m,F as h,Fn as g,Ft as _,G,Gt as R,H,Ht as x,I as S,In as C,It as w,J,Jt as E,Kt as D,L,Lt as ee,M as te,Mn as k,Mt as ne,N as re,Nt as ie,O as ae,On as oe,Ot as se,P as ce,Pn as le,Pt as ue,Q as de,Qt as et,R as ts,Rt as la,S as oo,Sn as e,St as tr,T as eo,Tn as lo,Tt as ar,U as ra,Ut as is,V as sr,Vt as en,Wt as es,X as ca,Xt as ao,Y as er,Yt as da,Z as co,Zt as cn,_ as na,_n as rs,_t as dn,an,at,b as nr,bn as A,bt as rr,c as ir,cn as j,ct,d as or,dn as M,dt,en as N,f as cr,fn as lr,ft as ur,g as dr,gn as ei,gt as ti,h as ni,hn as ri,ht as ii,i as ai,in as oi,it,j as ci,jn as li,jt as ui,k as di,kn as P,kt as ea,l as ta,ln,lt,m as ia,mn as aa,mt as oa,n as sa,nn,nt,o as ua,on,ot,p as F,pn as to,pt as no,q,qt as ro,r as io,rn,rt,s as so,sn,st,t as uo,tn,tt,u as ns,un,ut,v as as,vn as os,vt as ss,w as cs,wn as ls,wt as us,x as O,xn as ds,xt as ec,y,yn as tc,yt as nc,zt as rc}from"./plates-BBrZwGaq.js";var ic=.05,ac=(e,t)=>{let[n,r]=[t[0]-e[0],t[2]-e[2]],i=Math.hypot(n,r)||1;return[n/i,r/i]},oc=([e,t]=[0,1])=>[-e,-t];function sc(e){let t=function(e){let t=e.filter((t,n)=>!n||t.some((t,r)=>Math.abs(t-e[n-1][r])>ic));return t.filter((e,n)=>!n||n===t.length-1||[0,1,2].filter(r=>Math.abs(t[n-1][r]-e[r])<.01&&Math.abs(t[n+1][r]-e[r])<.01).length<2)}(e),n=[[t[0]]],r=[];return t.slice(1).forEach((e,i)=>{let a=t[i];if(e[0]===a[0]&&e[2]===a[2]&&Math.abs(e[1]-a[1])>.3){let[o,s]=i?[t[i-1],a]:[e,t[i+2]??e],c=i?ac(a,t[i-1]):void 0,l=t[i+2]&&ac(e,t[i+2]);r.push({x:a[0],z:a[2],from:a[1],to:e[1],along:Math.abs(s[0]-o[0])>Math.abs(s[2]-o[2])?`x`:`z`,ways:[c??oc(l),l??oc(c)]}),n.push([e])}else n.at(-1).push(e)}),{level:n.filter(e=>e.length>1),lifts:r}}function cc(e,t,n,r={}){let{level:i,lifts:a}=sc(n);for(let n of i)e.belt(t,sn(n.map(([e,,t])=>[e,t])).map(([e,t])=>[e,n[0][1],t]),r);for(let{x:n,z:i,from:o,to:s,along:c,ways:l}of a)e.lift(j(t,{at:[n,0,i],turns:+(c===`x`)}),{at:[0,0],bottom:Math.min(o,s)-.1,top:Math.max(o,s)-.1,down:o>s,...r}),[o,s].forEach((e,a)=>ne(t,{at:[n,e-.1,i],way:l[a],end:e===Math.max(o,s)?`top`:`bottom`,mark:r.mark}))}function lc(e,t,{pipe:n,merges:r,parts:i,joints:a,holes:o=[],arrows:s,style:c}){for(let e of o)tr(t,{...e,joins:`pipe`});if(n)return e.pipes(t,i.map(e=>e.path),{arrows:s,mark:e=>c?.(i[e].share).mark??1});for(let{path:n,share:r}of i)cc(e,t,n,c?.(r));for(let e of a)st(t,{at:[e[0],e[1]-1.1,e[2]],ports:lt(e,i,{merges:r})})}var uc=class extends oe{instanceMatrix;count;isInstancedMesh=!0;instanceColor=null;morphTexture=null;constructor(e,t,n,r){super(e,t),this.instanceMatrix=n,this.count=r}dispose(){this.dispatchEvent({type:`dispose`})}},dc=.1,el=6,z=e=>{let{shape:t}=s(e.type);return t.is===`floor`?t:void 0};function tl({buildings:e}){let t=e.flatMap(e=>{let t=z(e);return t?[e.position[1]+t.h/2]:[]}),n=Math.min(...t,...e.flatMap(e=>s(e.type).shape.is===`machine`?[e.position[1]]:[])),r=t.filter(e=>e>n+el);return r.length?Math.min(...r):void 0}function nl(e){let t=new Map,n=[];for(let n of e){let e=[n.type,n.position[1].toFixed(2),n.paint].join();t.set(e,[...t.get(e)??[],n])}for(let e of t.values()){let{w:t,l:r,h:i}=z(e[0]),[a,,o]=e[0].position,s=e=>Math.abs(e-Math.round(e))<.01,c=new Map,l=[];for(let l of e){let[e,u]=[(l.position[0]-a)/t,(l.position[2]-o)/r];t!==r||!s(e)||!s(u)||Math.abs(l.rotation[0])+Math.abs(l.rotation[2])>.01||!s(4*Math.asin(Math.min(1,Math.abs(l.rotation[1])))/Math.PI)?n.push({b:l,from:[-t/2,-i/2,-r/2],to:[t/2,i/2,r/2]}):c.set([Math.round(e),Math.round(u)].join(),l)}let u=[...c].map(([e,t])=>({b:t,at:e.split(`,`).map(Number)})).sort((e,t)=>e.at[0]-t.at[0]||e.at[1]-t.at[1]);for(let{b:e,at:t}of u){let n=l.at(-1);n&&n.x===t[0]&&n.to===t[1]?n.to++:l.push({b:e,x:t[0],from:t[1],to:t[1]+1,wide:1})}let d=[];for(let e of l){let t=d.find(t=>t.x+t.wide===e.x&&t.from===e.from&&t.to===e.to);t?t.wide++:d.push(e)}for(let{b:e,x:s,from:c,to:l,wide:u}of d){let d=e.position[1],f=(e,n,s)=>[a+(e-.5)*t,d+s*i/2,o+(n-.5)*r];n.push({b:{...e,position:[0,0,0],rotation:[0,0,0,1]},from:f(s,c,-1),to:f(s+u,l,1)})}}return n}var rl=new Map;function il(e,t,n){let r=[t,...n.toArray().map(e=>e.toFixed(2)),...e.scale.toArray()].join();return rl.has(r)||(e.updateWorldMatrix(!0,!0),rl.set(r,f(e,n))),rl.get(r).clone()}function al(e,t,n,{at:r,style:i,against:a,runs:c,nameOf:u}={}){let d=n.buildings.map(e=>e.paint===`Slot0`?{...e,paint:void 0}:e),f=new Map(d.map(e=>[e.id,e])),p=j(t,{at:r}),[m,h]=[j(p),j(p)],g=new Map([p,m,h].map(e=>[e,j(e)])),_=tl(n),G=o(d),R={belts:!0,idle:i?new Set:ae(d)},H=e=>_!==void 0&&e>_-1.01,x=new Map,S=new Map(d.map(e=>[e.id,new P().compose(new k(...e.position),new li(...e.rotation),new k(...e.scale))])),C=l(d,S),w=new Set([...C.ends.values()].flat());e.lows.push(m),e.ups.push(h);for(let{b:e,from:t,to:n}of nl(d.filter(z))){let r=H(A(e,n)[1])?h:m,i=ol(g.get(r),e),a=z(e).glass?M.glassFloor:e.paint===`Concrete`?M.path:r===h?M.slabUpper:M.slab;N(i,{size:n.map((e,n)=>e-t[n]),at:n.map((e,n)=>(e+t[n])/2),material:a,edges:!0})}for(let t of d){let n=s(t.type),r=n.shape,o=t.path?.map(e=>A(t,e)),l=o?.map(e=>e[1])??[t.position[1]],d=H(Math.min(...l))?h:m;if(r.is===`floor`||r.is===`wire`)continue;if(r.is===`lift`){let n=sl(t,f);if(!n)continue;let[a,o]=[n.from,n.to].sort((e,t)=>e-t),s=i?.(t)??{mark:r.mark,moving:!R.idle.has(t.id)},c=_!==void 0&&!H(a)&&H(o),l=ol(c?p:d,{...t,position:[t.position[0],0,t.position[2]]},1),u=[...new Set([t,n.last])].flatMap(e=>oo(e,s.mark??r.mark,G).map(t=>({lift:e,head:t}))),x=e=>u.some(({head:t})=>t.end===e)?0:.5,[S,C]=[a-x(`bottom`),o+x(`top`)];for(let{lift:e,head:t}of u)ne(ol(g.get(c&&t.end===`top`?h:c?m:d),e),t);c?e.deckLift(l,{at:[0,0],down:n.from>n.to,bottom:S-.1,floor:C-1.1,...s}):e.lift(l,{at:[0,0],bottom:S,top:C,down:n.from>n.to,...s});continue}if(r.is===`belt`){o&&o.length>1&&e.belt(d,o.map(([e,t,n])=>[e,t+dc,n]),i?.(t)??{mark:r.mark,moving:!R.idle.has(t.id)});continue}if(r.is===`pipe`&&o?.length===2){x.set(d,[...x.get(d)??[],...(c?.(t)??[{path:a?.(t)?o.reverse():o,moving:!0}]).map(e=>({...e,mark:i?.(t).mark??r.mark}))]);continue}r.is===`pipe`&&e.note(`pipe`+r.mark,d),e.note(u?.(t),d);let J=ol(g.get(d),t);J.scale.set(...t.scale),cs(e,d,J,t,n,R,G);for(let e of C.joints.get(t.id)??[]){if(!w.has(e))continue;let n=S.get(t.id),r=il(J,t.type,e.clone().applyMatrix4(n.clone().invert()));J.add(r),e.copy(r.position).applyMatrix4(n)}}for(let[t,n]of C.ends){let[r,i]=n.map((e,n)=>({at:e.toArray(),up:H(f.get(t.wire[n])?.position[1]??e.y)})),[a,o]=r.up?[i,r]:[r,i];if(a.up===o.up){let n=o.up?h:m;e.note(u?.(t),n),ao(g.get(n),{from:a.at,to:o.at})}else e.note(u?.(t),p),e.deckWire(p,{from:a.at,to:o.at})}for(let[t,n]of x)e.pipes(t,n.map(e=>e.path),{arrows:e=>n[e].moving,mark:e=>n[e].mark});for(let e of g.values())ot(e);return{whole:p,low:m,up:h}}function ol(e,{position:t,rotation:n},r=0){let i=new lo;return i.position.set(...t),i.quaternion.set(...n),e.add(i),r?j(i,{turns:r}):i}function sl(e,t){let n=e=>e.holes?.[0],r=e=>e.holes?.[1],i=[...t.values()].filter(e=>e.top&&e.holes);if(n(e)&&i.some(t=>r(t)===n(e)))return;let a=e;for(let t=new Set([e]);r(a);){let e=i.find(e=>n(e)===r(a));if(!e||t.has(e))break;t.add(e),a=e}return{last:a,from:e.position[1],to:a.position[1]+(a.top?.[1]??4)}}var cl=({type:e})=>/^PowerPoleMk\d$/.test(e),ll=({type:e})=>/PowerSwitch$/.test(e),ul=1e3,dl=2,B=2,eu=1.3,tu=1.5,nu=1.2,ru=2.6,iu=.2,au=.5,V=(e,t)=>Math.hypot(e[0]-t[0],e[2]-t[2]),ou=(e,t)=>Math.max(Math.abs(e.x-t.x),Math.abs(e.z-t.z)),su=e=>e.slice(1).map((t,n)=>[e[n],t]),cu=([e,t])=>V(e,t)<.05&&Math.abs(e[1]-t[1])>.5;function lu(e,[t,n]){let r=n.map((e,n)=>e-t[n]),i=r.reduce((e,t)=>e+t*t,0)||1,a=Math.max(0,Math.min(1,r.reduce((n,r,i)=>n+r*(e[i]-t[i]),0)/i));return t.map((e,t)=>e+r[t]*a)}function uu([e,t],{x:n,z:r}){let i=V(e,t)||1;return((n-e[0])*(e[0]-t[0])+(r-e[2])*(e[2]-t[2]))/i>dl/2-iu&&Math.hypot(n-e[0],r-e[2])<dl}var du=(e,[t,n,r])=>Math.abs(Math.hypot(e.x-t,e.z-r)-1)<.05&&Math.min(Math.abs(e.x-t),Math.abs(e.z-r))<.05&&[e.low,e.high].some(e=>Math.abs(e-n)<.05),ed=e=>su(e).filter(e=>!cu(e)).flatMap(([e,t])=>{let n=Math.max(1,Math.ceil(V(e,t)/au));return Array.from({length:n+1},(r,i)=>e.map((e,r)=>e+(t[r]-e)*i/n))});function td({belts:e=[],pipes:t=[],splitters:n=[],junctions:r=[]}){let i=[],a=e.flatMap(e=>su(e).filter(cu).map(([[e,t,n],[,r]])=>({x:e,z:n,low:Math.min(t,r),high:Math.max(t,r)}))),o=(e,t)=>e.forEach((n,r)=>e.slice(r+1).forEach(e=>t(n,e))),s=e=>n.some(t=>Math.abs(t[0]-e[0])<ru&&Math.abs(t[2]-e[2])<ru&&Math.abs(t[1]-e[1])<tu);o(a,(e,t)=>{let n=Math.max(e.low,t.low);ou(e,t)<1.8&&Math.min(e.high,t.high)-n>.9&&i.push({what:`lifts`,at:[e.x,n,e.z]})}),o(n,(e,t)=>{ou({x:e[0],z:e[2]},{x:t[0],z:t[2]})<3.8&&Math.abs(e[1]-t[1])<1.8&&i.push({what:`splitters`,at:e})});for(let e of a)for(let[t,r,a]of n)!du(e,[t,r,a])&&ou(e,{x:t,z:a})<2.8&&e.low<r+.6&&e.high>r-.4&&i.push({what:`lift at a splitter`,at:[e.x,r,e.z]});let c=[...e.map(e=>({path:e,pipe:!1})),...t.map(e=>({path:e,pipe:!0}))].map(({path:e,pipe:t})=>({pipe:t,path:e,points:ed(e),level:su(e).filter(e=>!cu(e)),ends:[e[0],e.at(-1)],box:[0,1,2].map(t=>[Math.min(...e.map(e=>e[t]))-B,Math.max(...e.map(e=>e[t]))+B])}));for(let{points:e,pipe:t,path:n}of c){let r=[[n[0],n[1]],[n.at(-1),n.at(-2)]];for(let n of a){let a=e.find(e=>e[1]>n.low+tu&&e[1]<n.high-tu&&Math.hypot(e[0]-n.x,e[2]-n.z)<(dl+(t?eu:B))/2-iu&&!r.some(e=>uu(e,n)));a&&i.push({what:`belt through a lift`,at:a})}}return o(c,(e,t)=>{if(e.box.some(([e,n],r)=>e>t.box[r][1]||n<t.box[r][0]))return;let n=((e.pipe?eu:B)+(t.pipe?eu:B))/2-iu,a=e.pipe===t.pipe?[...e.ends.filter(n=>t.level.some(t=>e.pipe&&nd(n,lu(n,t)))),...t.ends.filter(n=>e.level.some(e=>t.pipe&&nd(n,lu(n,e)))),...e.ends.filter(e=>t.ends.some(t=>nd(e,t)))]:[],o=e.points.find(i=>[...a,...e.pipe&&t.pipe?r:[]].some(e=>V(i,e)<2.2&&Math.abs(i[1]-e[1])<B)||!e.pipe&&!t.pipe&&s(i)?!1:t.level.some(r=>{let a=lu(i,r);return V(i,a)<n&&Math.abs(i[1]-a[1])<((n,r)=>e.pipe&&t.pipe?eu:e.pipe&&n[1]<r[1]||t.pipe&&r[1]<n[1]?nu:tu)(i,a)-iu&&(e.pipe||t.pipe||!s(a))}));o&&i.push({what:e.pipe&&t.pipe?`pipes`:e.pipe||t.pipe?`belt and pipe`:`belts`,at:o})}),i}var nd=(e,t)=>V(e,t)<.6&&Math.abs(e[1]-t[1])<.6,rd=1e-9;function id(e,t,n){let r=e[0].length,i=t.length,a=t.map((e,r)=>[...e,...t.map((e,t)=>+(r===t)),n[r]]),o=t.map((e,t)=>r+t),s=e.map(e=>[...e,...Array(i+1).fill(0)]),c=new Set,l=(e,t)=>{let n=a[e][t];a[e]=a[e].map(e=>e/n);for(let n of[...a.filter((t,n)=>n!==e),...s]){let r=n[t];if(!(Math.abs(r)<rd)){for(let t=0;t<n.length;t++)n[t]-=r*a[e][t];n[t]=0}}o[e]=t};for(let e of s){for(let t=0;t<2e4;t++){let t=e.findIndex((e,t)=>t<r+i&&e>1e-7&&!c.has(t));if(t<0)break;let n=-1,s=1/0;for(let e=0;e<i;e++){if(a[e][t]<rd)continue;let c=a[e][r+i]/a[e][t];(c<s-rd||c<s+rd&&o[e]<o[n])&&([s,n]=[Math.min(s,c),e])}if(n<0)throw Error(`The plan has no limit.`);l(n,t)}e.forEach((e,t)=>t<r+i&&e<-1e-7&&c.add(t))}let u=Array(r).fill(0);return o.forEach((e,t)=>e<r&&(u[e]=Math.max(0,a[t][r+i]))),u}function ad(e,t){let n=new Set(e);for(let e of n)for(let r of t)r.from===e&&n.add(r.to);return n}var od=({links:e,rest:t=[]},{flows:n,needs:r,spare:i})=>e.reduce((e,t)=>e+(n[t]??0),0)+t.reduce((e,{stop:t,item:n})=>e+(r[t]?.[n]??i[t]?.[n]??0),0);function sd(e,t,n=[],r=[],i=[]){let a=cd(e,t,n,r),o=new Set(e.filter(e=>e.goal?.most&&a.reached[e.id]!==void 0&&a.most[e.id]===void 0).map(e=>e.id)),s=new Map,c={},l=[...e.filter(e=>e.limit??e.full).map(({id:e,limit:n,full:r})=>({id:e,limit:n,full:r,after:ad([e],t),used:t=>t.runs[e]})),...n.filter(e=>e.rate>0).map(e=>({id:e.id,limit:e.rate,after:ad([...t.filter(t=>e.links.includes(t.id)).map(e=>e.to),...(e.rest??[]).map(e=>e.stop)],t),used:t=>od(e,t)}))],u=(i=[],a)=>cd(e.map(e=>{let t=(s.get(e.id)??1)*(i.includes(e.id)?2:1);return t===1?e:{...e,goal:{...e.goal,rate:e.goal.rate*t}}}),t,n,r,a),d=a;for(;o.size;){let e=new Map,t;for(let{id:n,full:r,limit:i,after:a,used:s}of l){let c=s(d),l=[...o].filter(e=>a.has(e)),f=l.join(` `);if(!l.length||!(c>1e-6))continue;let p=1;if(i===void 0||c<i-1e-6){e.has(f)||e.set(f,u(l));let t=s(e.get(f))-c,n=e=>1+(e-c)/t;if(t<1e-6)continue;(p=n(i??Math.max(1,Math.floor(c/r+.5+1e-6))*r))<.499999&&(p=n(Math.ceil(c/r-1e-6)*r))}p>(t?.by??0)+1e-9&&(t={by:p,id:n,ends:l})}if(!t)break;for(let e of t.ends)o.delete(e),c[e]=t.id,Math.abs(t.by-1)>1e-6&&s.set(e,t.by);Math.abs(t.by-1)>1e-6&&(d=u())}return{...i.length?u([],i):d,grown:c}}function cd(e,t,n,r,i=[]){let a=e.filter(e=>e.goal&&e.goal.rate>0&&(e.piece.net[e.goal.item]??0)>0),o=new Map(e.map((e,t)=>[e.id,t])),s=t.filter(t=>{let[n,r]=[e[o.get(t.from)??-1],e[o.get(t.to)??-1]];return n&&r&&n.piece.net[t.item]>0&&r.piece.net[t.item]<0}),c=e.length,l=s.length,u=c+l+a.length,d=u+2,f=[],p=[],m=(e,...t)=>{let n=Array(d).fill(0);for(let[e,r]of t)n[e]+=r;f.push(n),p.push(e)};e.forEach((e,t)=>{e.limit!==void 0&&m(e.limit,[t,1]);for(let[n,r]of Object.entries(e.piece.net)){let i=s.flatMap((t,i)=>(r>0?t.from:t.to)===e.id&&t.item===n?[[c+i,1]]:[]);if(r>0){let o=a.findIndex(t=>t===e&&t.goal.item===n);(i.length||o>=0)&&m(0,[t,-r],...i,...o>=0?[[c+l+o,e.goal.rate]]:[])}else i.length&&(m(0,[t,r],...i),e.open?.includes(n)||m(0,[t,-r],...i.map(([e])=>[e,-1])))}});for(let{rate:t,links:r,rest:i=[]}of n)m(t,...s.flatMap((e,t)=>r.includes(e.id)?[[c+t,1]]:[]),...i.flatMap(({stop:t,item:n})=>{let r=e[o.get(t)??-1]?.piece.net[n]??0;return r?[[o.get(t),Math.abs(r)],...s.flatMap((e,i)=>(r>0?e.from:e.to)===t&&e.item===n?[[c+i,-1]]:[])]:[]}));for(let{parts:e}of r){let t=e.flatMap(e=>e.links);for(let{links:n,share:r}of e)for(let e of[1,-1])m(0,...s.flatMap((i,a)=>t.includes(i.id)?[[c+a,e*(+n.includes(i.id)-r)]]:[]))}let h=(...e)=>Array.from({length:d},(t,n)=>+e.includes(n)),g=a.map((e,t)=>{if(!e.goal.most)return!1;try{return id([h(c+l+t)],f,p),!0}catch{return!1}});a.forEach((e,t)=>{g[t]||m(1,[c+l+t,1]),m(0,[u+ +g[t],1],[c+l+t,-1])});let _=h(),R=h(...a.flatMap((e,t)=>g[t]?[]:[c+l+t])),H=Array(d).fill(0),x=Array(d).fill(0),S=Array(d).fill(0),C=Array(d).fill(0);s.forEach((t,n)=>e[o.get(t.to)].open?.includes(t.item)&&(C[c+n]=1)),s.forEach((e,t)=>e.first&&(C[c+t]=1));let w=t=>!!e[o.get(t.from)].limit||n.some(e=>e.links.includes(t.id));s.forEach((e,t)=>!e.first&&!w(e)&&s.some(t=>t.to===e.to&&t.item===e.item&&w(t))&&(x[c+t]=-1)),e.forEach((e,t)=>{H[t]=-1,!a.length&&e.limit&&(R[t]=1/e.limit)});for(let[t,{id:n,piece:r,stuck:i=[]}]of e.entries())for(let e of i)S[t]-=Math.max(0,r.net[e]??0),s.forEach((t,r)=>t.from===n&&t.item===e&&(S[c+r]+=1));a.length>1&&!g.every(Boolean)&&(_[u]=1);let J=g.some(Boolean)?[h(u+1),h(...a.flatMap((e,t)=>g[t]?[c+l+t]:[]))]:[],E=i.map(e=>{let t=Array(d).fill(0);return s.forEach((n,r)=>e.includes(n.id)&&(t[c+r]=-1)),t}),D=c?id([_,R,...J,...S.some(Boolean)?[S]:[],...E,...x.some(Boolean)?[x]:[],H,C],f,p):[],L={runs:{},flows:{},needs:{},spare:{},reached:{},most:{},grown:{}};s.forEach((e,t)=>L.flows[e.id]=D[c+t]),a.forEach((e,t)=>{L.reached[e.id]=g[t]?1:D[c+l+t],g[t]&&(L.most[e.id]=D[c+l+t]*e.goal.rate)}),e.forEach((e,t)=>{L.runs[e.id]=D[t],L.needs[e.id]={},L.spare[e.id]={};for(let[n,r]of Object.entries(e.piece.net)){let i=s.reduce((t,i)=>t+((r>0?i.from:i.to)===e.id&&i.item===n?L.flows[i.id]:0),0),a=Math.abs(r)*D[t]-i;a>1e-6&&(L[r>0?`spare`:`needs`][e.id][n]=a)}});let ee=t.filter(t=>e[o.get(t.to)??-1]?.piece.ports?.some(e=>e.sink&&(e.stores?!G(t.item):nt(t.item))));for(let t of e)for(let[e,n]of Object.entries(L.spare[t.id])){let r=ee.filter(n=>n.from===t.id&&n.item===e);if(r.length){for(let e of r)L.flows[e.id]=n/r.length,L.runs[e.to]||=1;delete L.spare[t.id][e]}}return L}function ld(e,t,{reached:n},r=[],i=[]){let a=e.filter(e=>n[e.id]<.999);if(!a.length||!(r.length||e.some(e=>e.limit!==void 0)))return[];let o=sd(e.map(e=>({...e,limit:void 0,goal:e.goal?.most?void 0:e.goal})),t,[],i),s=(e,t)=>e>t*(1+1e-6)+1e-9,c=[...e.filter(e=>e.limit!==void 0&&s(o.runs[e.id],e.limit)).map(e=>({id:e.id,run:o.runs[e.id],at:[e.id]})),...r.map(e=>({id:e.id,rate:e.rate,run:od(e,o),at:[...t.filter(t=>e.links.includes(t.id)).map(e=>e.to),...(e.rest??[]).map(e=>e.stop)]})).filter(e=>s(e.run,e.rate*(1+1e-5)))];return a.flatMap(({id:e})=>{let n=new Set([e]);for(let e of n)for(let r of t)r.to===e&&n.add(r.from);let r=c.filter(e=>e.at.some(e=>n.has(e))).map(({id:e,run:t})=>({id:e,run:t}));return r.length?[{id:e,by:r}]:[]})}function ud(e,{clock:t=1,have:n}={}){let r=e=>Math.max(0,Math.ceil(e-1e-6)),i=n===void 0||!r(e)?r(e/t):Math.max(1,r(n));return{copies:i,speed:i?Math.min(t,e/i):0}}var dd=4,ef=4,tf=3,nf=4,rf=2.5,af=8,of=4,sf=.05,cf=(e,t,n)=>[[e,t],[t,-e],[-e,-t],[-t,e]][(n%4+4)%4],lf=(e,t)=>({min:e.map((e,n)=>Math.min(e,t[n])),max:e.map((e,n)=>Math.max(e,t[n]))});function b({min:e,max:t},{at:n},r=!1){let i=r?e[0]+t[0]-n[0]:n[0],a=n[2],[,o]=[[i-e[0],[-1,0]],[t[0]-i,[1,0]],[a-e[2]+.5,[0,-1]],[t[2]-a+.5,[0,1]]].reduce((e,t)=>t[0]<e[0]?t:e);return{x:i,far:i>(e[0]+t[0])/2,out:o}}var uf=class{piece;rows;columns;floors;lines;floorHeight;copies;at;turns;back;most;bare;known;constructor(e,{copies:t,rows:n=1,floors:r=1,at:i=[0,0,0],turns:a=0,back:o=!1,floorHeight:s,most:c={}}){this.piece=e;let l=Math.max(1,t),u=(e,t)=>Math.max(1,Math.min(t,Math.round(e))),d=(e=>e.ports.every(t=>!b(e,t).out[1]))(e)?u(n,l):1,f=u(r,Math.ceil(l/d));this.copies=l,this.columns=Math.ceil(l/(d*f)),this.lines=Math.ceil(l/this.columns),this.rows=Math.min(d,this.lines),this.floors=Math.ceil(this.lines/d),this.floorHeight=s??Math.ceil((e.max[1]-e.min[1]+(e.slab??0))/of-.01)*of,this.at=i,this.turns=a,this.back=o,this.most=c;let p=t=>b(e,t,this.isBack(t)).out.join(),m=new Set(e.ports.filter(e=>this.isOutside(e)).map(p));this.bare=new Set(e.ports.filter(e=>!m.has(p(e))).map(e=>e.id))}isBack({id:e}){return typeof this.back==`boolean`?this.back:this.back.includes(e)}spot(e){let t=Math.floor(e/this.columns);return[e%this.columns,t%this.rows,Math.floor(t/this.rows)]}end(e){return Math.min(this.copies,(e+1)*this.columns)-1}count(e){return this.end(e)-e*this.columns+1}carries(e,t){let n=Math.floor(t/this.columns),r=t%this.columns;return b(this.piece,e,this.isBack(e)).far?r+1:this.count(n)-r}joins(e){let t=this.piece.max[0]-this.piece.min[0];return e.flatMap(({port:e,at:n,next:r})=>{if(!r||[1,2].some(e=>Math.abs(n[e]-r[e])>sf))return[];let[i,a]=n[0]<r[0]?[n,r]:[r,n];if(i[0]+t-a[0]<sf)return[];let{far:o}=b(this.piece,e,this.isBack(e));return Array.from({length:this.copies},(e,t)=>t).flatMap(t=>{if(t===this.end(Math.floor(t/this.columns)))return[];let n=[this.toWorld(a,this.spot(t)),this.toWorld(i,this.spot(t+1))];return o!==e.out&&n.reverse(),[{port:e,path:n,copy:t,copies:this.carries(e,o?t:t+1)}]})})}blocks({id:e}){let{rows:t,floors:n}=this,r=Math.max(1,Math.floor((this.most[e]??1/0)/this.columns+1e-9)),i={along:t,up:n};for(let e=Math.min(t,r);e>0;e--){let a=Math.ceil(t/e),o=Math.ceil(n/Math.min(n,Math.floor(r/e)));a*o<i.along*i.up&&(i={along:a,up:o})}let[a,o]=[Math.ceil(t/i.along),Math.ceil(n/i.up)],s=[];for(let e=0;e<n;e+=o)for(let n=0;n<t;n+=a)n+e*t<this.lines&&s.push({row:n,floor:e,rows:a,floors:o});return s}linesOf({row:e,floor:t,rows:n,floors:r}){return Array.from({length:this.lines},(e,t)=>t).filter(i=>{let[a,o]=[i%this.rows-e,Math.floor(i/this.rows)-t];return a>=0&&a<n&&o>=0&&o<r})}throughOf(e){return!(this.copies%this.columns>0&&b(this.piece,e,this.isBack(e)).far)&&e.through||{}}steps(e,t){let{row:n,floor:r}=this.throughOf(e),i=this.linesOf(t),{min:a,max:o}=this.piece,s=e=>Math.floor(e/this.rows),c=n&&e.at[2]>(a[2]+o[2])/2,l=e=>i.filter(t=>s(t)===e).sort((e,t)=>c?t-e:e-t);if(!n&&!r){let e=Array.from({length:t.floors},(e,n)=>n%2?l(t.floor+n).reverse():l(t.floor+n)).flat();return e.map((t,n)=>({line:t,from:e[n-1],up:n>0&&s(t)!==s(e[n-1]),inside:!1}))}return Array.from({length:t.floors},(e,n)=>l(t.floor+n)).flatMap((e,t)=>e.map((i,a)=>{if(!t&&!a)return{line:i,up:!1,inside:!1};let o=t>0&&(!a||!!r&&!n);return{line:i,from:o?i-this.rows:e[a-1],up:o,inside:!!(o?r:n)}}))}isOutside(e){return this.blocks(e).some(t=>this.steps(e,t).some(e=>e.from!==void 0&&!e.inside))}toWorld([e,t,n],[r,i,a]=[0,0,0]){let{min:o,max:s}=this.piece,[c,l]=cf(e-(o[0]+s[0])/2+r*(s[0]-o[0]),n-(o[2]+s[2])/2+i*(s[2]-o[2]),this.turns);return[this.at[0]+c,this.at[1]+(this.piece.slab??0)+t-o[1]+a*this.floorHeight,this.at[2]+l]}get solid(){let{min:e,max:t}=this.piece,[n,r,i]=e;return lf(this.toWorld([n,r-(this.piece.slab??0),i]),this.toWorld(t,[this.columns-1,this.rows-1,this.floors-1]))}get built(){if(this.lines>1||!this.piece.tight)return this.space;let{min:e,max:t}=this.piece.tight;return lf(this.toWorld([e[0],e[1]-(this.piece.slab??0),e[2]]),this.toWorld(t,[this.columns-1,this.rows-1,this.floors-1]))}get space(){let{min:e,max:t}=this.solid;if(this.lines<2)return{min:e,max:t};let{room:n}=this.layout,r=this.piece.ports.filter(e=>!this.bare.has(e.id)).map(e=>cf(...b(this.piece,e,this.isBack(e)).out,this.turns));for(let[i,a]of[0,2].entries())r.some(e=>e[i]<0)&&(e[a]-=n),r.some(e=>e[i]>0)&&(t[a]+=n);return{min:e,max:t}}get layout(){return this.known??=this.plan()}lineOf(e){return this.layout.lines.get(e.id)??{raise:0,aside:0,lifts:[0,0]}}plan(){let{ports:e,min:t,max:n}=this.piece,r=new Map,i=new Map;for(let t of e){if(this.bare.has(t.id))continue;let{out:e}=b(this.piece,t,this.isBack(t)),n=e.join();r.set(n,[...r.get(n)??[],{port:t,out:e}])}for(let e of r.values()){let[r,a]=[!0,!1].map(t=>e.filter(({port:e})=>this.isOutside(e)===t));r.sort((e,t)=>+t.port.pipe-e.port.pipe||e.port.at[1]-t.port.at[1]);let o=r[0].out[0]?2:0,s=(t[o]+n[o])/2,c=a.map(({port:e})=>e.at[o]),l=a.map(({port:e})=>e.at[1]).sort((e,t)=>e-t),u=-1/0;for(let{port:e}of r){let t=e.at[1],n=e=>e>t+.01?t+Math.max(nf,Math.ceil(e-t-.01)):t;u=n(u+ef);for(let e of l)Math.abs(e-u)<3&&(u=n(e+ef));i.set(e.id,{raise:u-t,aside:0,lifts:[0,0]})}let d=e=>e<s?1:-1,f=(e,r,i=tf)=>Array.from({length:2*(n[o]-t[o])},(e,t)=>i+t/2).flatMap(e=>r.map(t=>e*t)).find(r=>e+r>t[o]+1&&e+r<n[o]-1&&!c.some(t=>Math.abs(t-e)>.1&&Math.abs(t-e-r)<2.1));for(let[e,{port:t}]of[...r.entries()].reverse()){let n=t.at[o],a=d(n),s=i.get(t.id),l=r.slice(0,e).map(e=>e.port.at[o]).filter(e=>Math.abs(e-n)>.1),u=[0,1,2,3,4,5].map(e=>e*rf*a).find(e=>![...c,...l].some(t=>Math.abs(t-n-e)<2.4))??0,p=t.pipe?[]:r.filter(({port:e})=>!e.pipe&&Math.abs(e.at[o]-n)<2.4),m=p.length>1&&p.some(({port:e})=>this.blocks(e).some(e=>e.floor>0)),h=(m&&p.some(({port:e})=>e!==t&&this.blocks(e).some(e=>e.floor>0))||u&&!s.raise)&&f(n,[a]),g=h&&m&&!this.blocks(t).some(e=>e.floors>2)?h:h&&f(n,[a],Math.abs(h)+tf);h&&g&&(!u||!s.raise)?s.lifts=[h,g]:s.aside=u,c.push(...[0,...s.lifts].map(e=>n+s.aside+e))}for(let{port:e}of r){let{aside:t,lifts:n}=i.get(e.id),r=e.at[o]+t,a=d(r);n[0]||(n[1]=f(r,[a,-a])??tf*a,c.push(r+n[1]))}}return{lines:i,room:r.size?af:0}}gateOf(e,t=0,n=0){let{x:r,far:i,out:a}=b(this.piece,e,this.isBack(e)),[,o,s]=e.at;return{at:this.toWorld([r+(a[0]?0:n),o,s+(a[0]?n:0)],this.spot(i?this.end(t):t*this.columns)),out:cf(...a,this.turns)}}gateAt(e,t){let n=this.linesOf(t),[{line:r}]=this.steps(e,t),i=n.reduce((e,t)=>e+this.count(t),0);if(this.lines<2||this.bare.has(e.id))return{...this.gateOf(e,r),copies:i};let{min:a,max:o}=this.space,{raise:s,aside:c}=this.lineOf(e),{at:l,out:u}=this.gateOf(e,r,c),d=(e,t)=>u[e]?u[e]>0?o[t]:a[t]:l[t];return{at:[d(0,0),l[1]+s,d(1,2)],out:u,copies:i}}gates(e){return this.blocks(e).map(t=>this.gateAt(e,t))}gate(e){return this.gateAt(e,this.blocks(e)[0])}taps(e,t){let n=Math.floor(t/this.columns),{far:r}=b(this.piece,e,this.isBack(e)),i=this.blocks(e).find(e=>this.linesOf(e).includes(n));if(this.lines<2||!i||t!==(r?this.end(n):n*this.columns))return[];let{row:a,floor:o}=this.throughOf(e),s=this.steps(e,i),{from:c,up:l,inside:u}=s.find(e=>e.line===n),d=e=>s.filter(t=>t.from===e&&t.inside).reduce((e,t)=>e+d(t.line),this.count(e)),f=(e,t)=>t?o.at:e>n?a.from:a.to;return[{...c!==void 0&&u&&{at:f(c,l)},copies:-d(n)},...s.filter(e=>e.from===n&&e.inside).map(e=>({at:f(e.line,e.up),copies:d(e.line)}))]}get feeds(){return this.lines<2?[]:this.piece.ports.flatMap(e=>this.blocks(e).map(t=>this.feedOf(e,t))).filter(e=>e.parts.length)}feedOf(e,t){let{copies:n,solid:r}=this,{row:i,floor:a}=this.throughOf(e),{raise:o,aside:s,lifts:c}=this.lineOf(e),l=[],u=[],d=[],f=this.steps(e,t),p=(e,t)=>f.filter(n=>n.from===e&&(t===void 0||n.inside===t)),m=(e,t)=>p(e,t).reduce((e,t)=>e+m(t.line),this.count(e)),h=(t,n=0,i=0)=>{let{at:a,out:c}=this.gateOf(e,t,s+i),l=(e,t)=>e?(e>0?r.max[t]:r.min[t])+e*(dd+n):a[t];return[l(c[0],0),a[1]+o,l(c[1],2)]},g=({from:e,up:t})=>{let n=f.find(t=>t.line===e);return!!n&&t&&(n.from===void 0||n.up&&!n.inside&&!g(n))},_=(e,t)=>e.up?c[+!!g(e)]:(e.from+e.line-2*t)*(1/0),G=e=>{let t=f.find(t=>t.line===e),[n,r]=p(e,!1),i=t.from===void 0||t.inside?0:_(t,e),a=n&&!r?_(n,e):0;return i*a>0?Math.sign(a)*Math.min(Math.abs(i),Math.abs(a)):0},R=e=>{let[t,n]=[e.from,e.line],[r,i]=[h(t,0,G(t)),h(n,0,G(n))];if(!e.up)return[r,i];let a=c[+!!g(e)],o=h(t,tf,a),s=e=>[e[0],i[1],e[2]];return[r,h(t,0,a),o,s(o),s(h(t,0,a)),s(h(t,0,G(n))),i]},H=(t,n)=>this.toWorld(t,this.spot(b(this.piece,e,this.isBack(e)).far?this.end(n):n*this.columns)),x=(t,r)=>{let i=t.filter((e,n)=>!n||e.some((e,r)=>Math.abs(e-t[n-1][r])>.01));l.push({path:e.out?i.reverse():i,share:r/n})};for(let n of f){let{line:r,from:c,up:l,inside:f}=n,{at:g,out:_}=this.gateOf(e,r),S=p(r,!1).length>0,C=S||c===void 0&&this.layout.lines.has(e.id),w=[];if(c===void 0){let n=this.gateAt(e,t).at;C?w=[n,h(r)]:Math.hypot(...n.map((e,t)=>e-g[t]))>.01&&x([n,g],m(r))}else if(!f)w=R(n);else if(l){let[e,t]=[H(a.at,c),H(a.at,r)];x([e,t],m(r)),u.push(e,t),d.push({at:[t[0],this.at[1]+this.spot(r*this.columns)[2]*this.floorHeight+a.thickness/2,t[2]],thickness:a.thickness})}else{let[e,t]=[Math.min(c,r),Math.max(c,r)],n=[H(i.from,e),H(i.to,t)];x(c<r?n:n.reverse(),m(r))}if(!C&&(c===void 0||f))continue;let J=h(r),E=o||s?h(r,-3):J,D=_[0]?[E[0],g[1],g[2]]:[g[0],g[1],E[2]],L=[...E===J?[]:[E],...o?[[E[0],g[1],E[2]]]:[],...s?[D]:[],g];if(S||!w.length){w.length&&x(w,m(r));let e=h(r,0,G(r));x([e,J,...L],m(r,!0)),S&&u.push(e)}else x([...w,...L],m(r))}let S=f.filter(e=>!e.inside),C=S.length>1&&{raise:o,aside:Math.abs(s),rows:S.length,up:S.filter(e=>e.up).length,...c[0]&&{beside:Math.abs(c[0])}};return{port:e,parts:l,joints:u,holes:[...new Map(d.map(e=>[e.at.join(),e])).values()],...C&&{line:C}}}},U=.7,W=1,df=.5,v=.05,ep=({type:e})=>e.startsWith(`PipelineJunction`),tp=({type:e})=>/^Pipeline(MK2)?(_NoIndicator)?$/.test(e),np=(e,t)=>e.min.every((n,r)=>n<t.max[r]-v&&e.max[r]>t.min[r]+v),K=(e,t,n,[r,i]=[n,n])=>({min:e.map((e,i)=>Math.min(e,t[i])-(i===1?r:n)),max:e.map((e,r)=>Math.max(e,t[r])+(r===1?i:n))});function rp(e){let t=s(e.type).shape,n=e.position;if(t.is===`wire`)return[];if(e.path){let t=e.path.map(t=>F(t,e));return t.slice(1).map((n,r)=>tp(e)?K(t[r],n,U):K(t[r],n,1,[.5,1.5]))}if(e.top)return[K(n,F(e.top,e),1)];let r=t.is===`pole`?1:2,[i,a]=`w`in t&&`l`in t?[t.w,t.l]:[r,r],o=`h`in t?t.h:2,c=t.is===`floor`||!(`h`in t)||`mid`in t&&t.mid,l=[-1,1].flatMap(t=>[-1,1].map(n=>F([t*i/2,0,n*a/2],e))),u=n[1]-(c?o/2:0);return[{min:[Math.min(...l.map(e=>e[0])),u,Math.min(...l.map(e=>e[2]))],max:[Math.max(...l.map(e=>e[0])),u+o,Math.max(...l.map(e=>e[2]))]}]}function ip(e,t=ia(e).ports){let{buildings:n}=e,{min:r,max:i,slab:a}=ia(e),o=i[2]-r[2],c=new Map(n.map(e=>[e.id,e])),l=ce(n),u=n.flatMap(e=>rp(e).map(t=>({b:e,box:t}))),d=n.filter(e=>s(e.type).shape.is===`floor`&&Math.abs(rp(e)[0].min[1]-r[1])<v),f=d.length?rp(d[0])[0].max[1]-r[1]:0,p=new Map,m=[];for(let{port:n,at:a,next:o}of ns(e,t))o&&m.push({port:n,box:K(o,[a[0]<(r[0]+i[0])/2?i[0]:r[0],o[1],o[2]],n.pipe?U:1)});for(let e of t){if(!e.pipe)continue;let t=new Set,n=e=>{let r=c.get(e);if(r&&!t.has(r)&&(ep(r)||tp(r))){t.add(r);for(let e of op(r))n(l.get(h(r.id,e))?.[0]??``)}};n(e.end[0]);let s=e.at[0]<(r[0]+i[0])/2,d=m.filter(t=>t.port!==e&&t.port.at[0]<(r[0]+i[0])/2===s).map(e=>e.box),g=(e,t)=>![...u.filter(({b:e})=>!t(e)).map(e=>e.box),...d].some(t=>np(e,t)),_={},G=e=>[...t].filter(ep).flatMap(t=>y(t.type).flatMap(n=>{let r=F(n.at,t);return!l.has(h(t.id,n.name))&&Math.abs(r[2]-t.position[2]-e*W)<v?[{b:t,at:t.position}]:[]})),R=G(1).flatMap(e=>G(-1).map(t=>({a:e,z:t,long:t.at[2]+o-e.at[2]}))).filter(({a:e,z:t})=>Math.abs(e.at[0]-t.at[0])+Math.abs(e.at[1]-t.at[1])<v).sort((e,t)=>e.long-t.long);for(let{a:t,z:n}of R){let a=K(t.at,[t.at[0],t.at[1],i[2]],U),o=K([n.at[0],n.at[1],r[2]],n.at,U);if(a.min[2]=t.at[2]+W,a.max[2]=i[2],o.min[2]=r[2],o.max[2]=n.at[2]-W,[a,o].every(e=>e.min[2]>=e.max[2]||g(e,()=>!1))){_.row={from:t.at,to:n.at},m.push({port:e,box:a},{port:e,box:o});break}}let H=[...t].filter(tp).flatMap(e=>{let[t,n]=[e.path[0],e.path.at(-1)].map(t=>F(t,e)),r=Math.hypot(...t.map((e,t)=>n[t]-e));return e.path.length>2||Math.abs(t[1]-n[1])>v?[]:Array.from({length:Math.max(0,Math.floor((r-2)/df+1+1e-6))},(i,a)=>{let o=(W+a*df)/r;return{b:e,at:t.map((e,t)=>e+(n[t]-e)*o)}})});H.sort((t,n)=>ap(t.at,e.at)-ap(n.at,e.at));let x=H.find(({b:e,at:t})=>{let n=K([t[0],r[1]+f,t[2]],[t[0],i[1],t[2]],U,[0,0]);return g(n,t=>t===e)&&g(K(t,t,W,[.5,W]),t=>t===e)});x&&(_.floor={at:x.at,thickness:a||f}),(x||_.row)&&p.set(e.id,_)}return p}var ap=(e,t)=>Math.hypot(...e.map((e,n)=>e-t[n])),op=e=>tp(e)?[`PipelineConnection0`,`PipelineConnection1`]:y(e.type).map(e=>e.name);function sp(e,{ports:t,net:n}=so(e)){let r=new Map(e.buildings.map(e=>[e.id,e])),i=ce(e.buildings),a=new Set(t.filter(e=>e.out).map(e=>h(...e.end))),o=new Map,s=e=>re(e)?H[L(e)??``]:void 0,c=(e,t)=>te(e)?nt(t)>0:!!s(e)?.in.some(([e])=>e===t);function l(e,t){let n=new Set,o=new Set,s=(e,t)=>{let c=r.get(e);if(c&&!o.has(h(e,t))){if(o.add(h(e,t)),!S(c))return void n.add(c);for(let r of c.ends??[]){let o=h(e,r.name),l=i.get(o);r.name!==t&&(r.pipe||ci(c,r))&&(l?s(...l):a.has(o)&&n.add(void 0))}}};return s(e,t),n}function u(e,t,r){for(let i of r)i!==e&&(i?c(i,t):n[t]>0)&&o.set([e?.id,i?.id,t].join(`
`),{...e&&{from:e.id},...i&&{to:i.id},item:t})}for(let e of t){if(e.out)continue;let t=l(...e.end);for(let[r,i]of Object.entries(n))i<0&&G(r)===e.pipe&&(!e.items.length||e.items.includes(r))&&u(void 0,r,t)}for(let e of r.values())for(let t of e.ends??[]){let n=s(e)?.out.filter(([e])=>G(e)===t.pipe);if(!n?.length||!ci(e,t))continue;let r=h(e.id,t.name),o=i.get(r),c=o?l(...o):a.has(r)?[void 0]:[];for(let[t]of n)u(e,t,c)}return[...o.values()]}var cp=.05,I=(e,t)=>Math.hypot(...e.map((e,n)=>e-t[n])),lp=({type:e})=>e.startsWith(`PipelineJunction`),up=({type:e})=>/^Pipeline(MK2)?(_NoIndicator)?$/.test(e);function dp({buildings:e},{port:t,at:n,next:r},i,a){let o=new Map(e.map(e=>[e.id,e])),s=ce(e),c=new Map,l=new Map,u=new Set,d=[],f=0,p=e=>{let t=o.get(e);if(t&&!u.has(e)){if(u.add(e),lp(t)){l.set(e,t.position);for(let{name:n}of y(t.type))p(s.get(h(e,n))?.[0]??``)}else if(up(t)&&t.path){let n=[0,1].map(t=>{let n=s.get(`${e}
PipelineConnection${t}`),r=n&&o.get(n[0]);if(r&&(lp(r)||up(r)))return p(r.id),lp(r)?r.id:[e,r.id].sort().join(`
`);if(r){let n=Math.abs(i.get(e)??0);f+=n,c.set(`${e} ${t}`,n)}return`${e} ${t}`});d.push({pipe:e,ends:n,at:[F(t.path[0],t),F(t.path.at(-1),t)]})}}};p(t.end[0]);let m=e=>{for(let{ends:t,at:n}of d)for(let r of[0,1])if(I(n[r],e)<cp)return t[r];for(let[t,n]of l)if(I(n,e)<1.05)return t;let t=d.find(({at:[t,n]})=>I(t,e)+I(e,n)<I(t,n)+cp);if(!t)return;let n=`tap `+e.join();return d=d.flatMap(r=>r===t?[{...r,ends:[r.ends[0],n],at:[r.at[0],e]},{...r,ends:[n,r.ends[1]],at:[e,r.at[1]]}]:[r]),n},g,_=-1;for(let e of a){let t=m(e.at??n);if(!t)return;e.copies<0?g=t:c.set(t,(c.get(t)??0)+e.copies*f),_-=e.copies}let G=_>1e-6&&r&&m(r);if(G&&c.set(G,(c.get(G)??0)+_*f),!g)return;let R=new Map,H=new Set,x=new Set,S=!1,C=e=>{if(H.has(e)&&(S=!0),S)return 0;H.add(e);let n=c.get(e)??0;for(let r of d){let i=r.ends.indexOf(e);if(i<0||x.has(r))continue;x.add(r);let a=C(r.ends[1-i]),o=i===0===t.out?[r.at[1],r.at[0]]:r.at;R.set(r.pipe,[...R.get(r.pipe)??[],{path:o,moving:a>1e-6}]),n+=a}return n};return C(g),S?void 0:R}var em=`#plan1=`,tm=5e7;async function nm(e,t){let n=new Blob([e]).stream().pipeThrough(t).getReader(),r=[],i=0;for(let e;!(e=await n.read()).done;)if(r.push(e.value),(i+=e.value.length)>tm)throw Error(`the plan is too large`);return new Uint8Array(await new Blob(r).arrayBuffer())}async function rm(e,{name:t,text:n}){let r=await nm(new TextEncoder().encode(JSON.stringify([t,n])),new CompressionStream(`deflate-raw`)),i=``;for(let e of r)i+=String.fromCharCode(e);return e.split(`#`)[0]+em+btoa(i).replaceAll(`+`,`-`).replaceAll(`/`,`_`).replace(/=+$/,``)}var im=e=>e.startsWith(`#plan`);async function am(e){if(!e.startsWith(em))throw Error(`another version`);let t=Uint8Array.from(atob(e.slice(7).replaceAll(`-`,`+`).replaceAll(`_`,`/`)),e=>e.charCodeAt(0)),[n,r]=JSON.parse(new TextDecoder().decode(await nm(t,new DecompressionStream(`deflate-raw`))));if(typeof n!=`string`||typeof r!=`string`)throw Error(`not a plan`);return{name:n.slice(0,60),text:r}}var t=[{module:`factory`,name:`Analysis`,kind:`class`,text:`What a factory does: its flows, its efficiency, its power, and what is wrong. The ids are those of the buildings of factory.flat.`,code:`class Analysis {
    readonly factory: Factory;
    constructor(factory: Factory);
    /** What a Stack and the solver need to know about the factory. */
    get piece(): Piece;
    /** Items or m³ in a minute: above 0 is what it makes, and below 0 is what it needs. What it uses itself does not count. */
    get net(): Record<string, number>;
    /** The openings where belts and pipes come in and go out. */
    get ports(): Port[];
    /** The machines, in groups with the same recipe, clock speed and efficiency. */
    get machines(): MachineGroup[];
    /** What each building takes, makes and needs, and its efficiency, by its id. */
    get works(): Map<string, Work>;
    /** What each belt, lift and pipe carries, by its id. */
    get flows(): Numbers["flows"];
    /**
     * How much goes through each belt, lift and pipe in a minute, by its id. In a pipe, a number below 0 goes against its path. itemAt tells which item
     * comes in at an opening. The file does not say that for a machine with more than one belt, thus flows can be without the belts of such a machine.
     */
    ratesWith(itemAt?: (port: Port) => string | undefined): Map<string, number>;
    /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink, by its id. */
    get branches(): Numbers["branches"];
    /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
    get power(): Numbers["power"];
    /** What a person should know, such as a belt that is too slow or a machine that waits. */
    get notes(): string[];
    /** Which machine brings items to which, through all belts, splitters and pipes between them. */
    get routes(): Route[];
    /** The belts and the pipes that go straight through the factory, one for each opening. */
    get lanes(): Lane[];
    /** The lanes of other openings than those that the analysis finds, such as with names of your own. Their end is what counts. */
    lanesAt(ports: Port[]): Lane[];
    /** Where a pipe can go through the factory to the next row or floor, by the id of its opening. */
    get through(): Map<string, Through>;
    /** The numbers as plates for a model. */
    get plates(): Plate[];
    /** Belts, lifts and pipes that stand in each other, so that nobody can build them. */
    get clashes(): Clash[];
    /** How much faster than now all of it can run together, until a machine is at 250% or the fastest belt is full. */
    get mostSpeed(): number;
    /** The power grids. A building without a power line is alone in its grid. */
    get grids(): Grid[];
    /** What the game says about a building, and what it does here. */
    describe(building: Building): About;
}`},{module:`factory`,name:`Grid`,kind:`interface`,text:`The buildings that power lines join with each other, and their power in MW, on average.`,code:`interface Grid {
    /** The ids of the buildings. */
    buildings: string[];
    consumption: number;
    production: number;
}`},{module:`factory`,name:`DESIGNERS`,kind:`const`,text:`The sizes of the Blueprint Designers in foundations of 8 m: along x, along z, and up.`,code:`const DESIGNERS: {
    "Mk.1": [number, number, number];
    "Mk.2": [number, number, number];
    "Mk.3": [number, number, number];
};`},{module:`factory`,name:`Factory`,kind:`class`,text:`Buildings and other factories, at any size. It never changes: with, add and the others give a new factory.

Where an open belt or pipe of one part ends at the same place as one of another part, the two are joined.`,code:`class Factory {
    readonly name: string;
    readonly description: string;
    readonly color?: string;
    readonly icon?: number;
    /** Its own buildings, without those of its parts. */
    readonly buildings: readonly Building[];
    readonly parts: readonly FactoryPart[];
    readonly designer?: Vec3;
    constructor(options?: FactoryOptions);
    static fromBlueprint(blueprint: Blueprint): Factory;
    /** Read the .sbp file of a blueprint, and its .sbpcfg file for the description. It throws a BlueprintError if it is not one. */
    static read(name: string, sbp: ArrayBuffer, sbpcfg?: ArrayBuffer): Factory;
    /** The same factory with something else in it, such as other buildings. */
    with(changes: FactoryOptions): Factory;
    /** The factory with one more part. */
    add(part: FactoryPart): Factory;
    /** The factory with other recipes, clock speeds or Somersloops, by the id of the building in flat. */
    withSettings(settings: ReadonlyMap<string, Setting>): Factory;
    /** The factory with faster belts, lifts and pipes: the least mark of each one, by its id in flat. One that is faster stays, unless the marks are exact. */
    withMarks(marks: ReadonlyMap<string, number>, options?: {
        exact?: boolean;
    }): Factory;
    /** The factory with some of the lanes of its analysis the other way round, so that their items come in at the other end. All ids stay the same. */
    withTurnedLanes(lanes: Iterable<Pick<Lane, "lines" | "joints">>): Factory;
    /** The same factory without parts: all their buildings are its own. */
    get flat(): Factory;
    /** What it costs to build: the name of each item and how many. It is what the files say, thus it does not know of later changes. */
    get cost(): Blueprint["cost"];
    /** The newest build number of the game that saved a part of it. */
    get gameBuild(): number;
    /** What it does: the flows, the efficiency, the power, and what is wrong. */
    get analysis(): Analysis;
    /** Which machine or part brings solid items to which. */
    get belts(): Network<FactoryNode>;
    /** Which machine or part brings fluids to which. */
    get pipes(): Network<FactoryNode>;
    /** The power lines, with all that they join. */
    get power(): Network<FactoryNode>;
    /** The buildings that stick out of a designer. Its middle is the middle of the factory's space, and its floor is at the height 0. */
    outside(designer: DesignerName | Vec3): Building[];
    /**
     * The factory as one blueprint, with the buildings of all its parts. With a designer, it throws a FitError if something sticks out, and
     * the error has a list of it. Without one, any size is right, and the blueprint has the smallest designer that is large enough.
     */
    toBlueprint({ designer }?: ToBlueprint): Blueprint;
    /** The two files for the game. original is the .sbp file that the factory is from, as in writeBlueprint. */
    toFiles({ original, ...options }?: ToBlueprint & {
        original?: ArrayBuffer;
    }): BlueprintFiles;
}`},{module:`factory`,name:`FitError`,kind:`class`,text:`The factory does not fit in the designer. The message is for the person.`,code:`class FitError extends BlueprintError {
    /** The buildings that stick out. */
    readonly outside: Building[];
    constructor(message: string, 
    /** The buildings that stick out. */
    outside: Building[]);
}`},{module:`factory`,name:`DesignerName`,kind:`type`,text:``,code:`type DesignerName = keyof typeof DESIGNERS;`},{module:`factory`,name:`FactoryOptions`,kind:`interface`,text:``,code:`interface FactoryOptions {
    name?: string;
    description?: string;
    /** The color of the icon, as #rrggbb. */
    color?: string;
    /** The number of the icon in the game. */
    icon?: number;
    buildings?: readonly Building[];
    parts?: readonly FactoryPart[];
    /** The designer that its blueprint is from. A new factory has none. */
    designer?: Vec3;
    /** What its own buildings cost, without the parts. */
    cost?: Blueprint["cost"];
    gameBuild?: number;
}`},{module:`factory`,name:`FactoryPart`,kind:`interface`,text:`A factory in another one.`,code:`interface FactoryPart {
    /** Each part has another one, without a slash. The buildings in it get the id of the part and a slash before their own. */
    id: string;
    factory: Factory;
    /** Where its middle stands. */
    at?: Vec3;
    /** Quarter turns, as in the models. */
    turns?: number;
}`},{module:`factory`,name:`ToBlueprint`,kind:`interface`,text:``,code:`interface ToBlueprint {
    /** Check that it fits in this designer. Without it, the blueprint can have any size. */
    designer?: DesignerName | Vec3;
}`},{module:`factory`,name:`Network`,kind:`class`,text:`Nodes and the connections between them. Belts, pipes and power lines each have one of their own.`,code:`class Network<N extends NetworkNode = NetworkNode> {
    readonly nodes: ReadonlyMap<string, N>;
    readonly links: readonly NetworkLink[];
    readonly inputs: readonly {
        to: string;
        item: string;
    }[];
    readonly outputs: readonly {
        from: string;
        item: string;
    }[];
    /** It throws an error if a connection has an end that is not one of the nodes. */
    constructor({ nodes, links, inputs, outputs }: NetworkOptions<N>);
    /** The connections that bring something to a node. */
    into(id: string): NetworkLink[];
    /** The connections that take something away from a node. */
    outOf(id: string): NetworkLink[];
    /** The nodes that are connected with each other, also through others. For power, each group is one power grid. */
    get groups(): N[][];
    /** How much of each node the goals need. The net of a node is what one copy of it does. */
    solve(options?: SolveOptions): NetworkSolution;
    /**
     * The goals that the limits hold back, and which limits do it. reached says how much of each goal there is. A solution has its own shortfalls.
     * This one is for an app that solves in more than one step, and puts the results together.
     */
    shortfalls(options: SolveOptions, solution: Pick<Solution, "reached">): Shortfall[];
}`},{module:`factory`,name:`NetworkSolution`,kind:`class`,text:`The answer of Network.solve: how much of each node works, and what each connection carries.`,code:`class NetworkSolution implements Solution {
    readonly runs: Solution["runs"];
    readonly flows: Solution["flows"];
    readonly needs: Solution["needs"];
    readonly spare: Solution["spare"];
    readonly reached: Solution["reached"];
    readonly most: Solution["most"];
    readonly grown: Solution["grown"];
    constructor({ runs, flows, needs, spare, reached, most, grown }: Solution, findShortfalls: () => Shortfall[]);
    /** The goals that the limits hold back, and which limits do it. */
    get shortfalls(): Shortfall[];
    /** How many copies of a node to build, and the speed of each. clock is the highest speed that they may have, and have is how many there are. */
    copies(id: string, options?: {
        clock?: number;
        have?: number;
    }): {
        copies: number;
        speed: number;
    };
    /** How much goes through a cap in a minute. */
    through(cap: Cap): number;
}`},{module:`factory`,name:`POWER`,kind:`const`,text:`The power in the net of a node, in MW. All other keys of a net are items.`,code:`const POWER = "Power";`},{module:`factory`,name:`NetworkLink`,kind:`type`,text:`A connection from one node to another. A power line has no direction, thus its from and its to can be the other way round.`,code:`type NetworkLink = Link;`},{module:`factory`,name:`NetworkNode`,kind:`interface`,text:`Something that takes or makes items or power.`,code:`interface NetworkNode {
    id: string;
    /** In a minute, or in MW for POWER: above 0 is what it makes, and below 0 is what it needs. */
    net: Readonly<Record<string, number>>;
    /** Its openings, if it is a factory. */
    ports?: Port[];
}`},{module:`factory`,name:`NetworkOptions`,kind:`interface`,text:``,code:`interface NetworkOptions<N extends NetworkNode = NetworkNode> {
    nodes: Iterable<N>;
    links: Iterable<NetworkLink>;
    /** The nodes that get an item from outside, and those that send one there. */
    inputs?: Iterable<{
        to: string;
        item: string;
    }>;
    outputs?: Iterable<{
        from: string;
        item: string;
    }>;
}`},{module:`factory`,name:`SolveOptions`,kind:`interface`,text:`What a person asks of a network.`,code:`interface SolveOptions {
    /** By the id of the node: its goal, its limit, and the other settings of a Stop. */
    stops?: Readonly<Record<string, Omit<Stop, "id" | "piece">>>;
    caps?: Cap[];
    mixes?: Mix[];
    /** Lists of connections, by their ids, that carry only what the others can't bring. The first list carries the least. */
    last?: string[][];
}`},{module:`model`,name:`LINE`,kind:`const`,text:`The dark lines on the edges of the parts, and the thin light lines of a box around a blueprint.`,code:`const LINE: {
    edge: THREE.LineBasicMaterial;
    frame: THREE.LineBasicMaterial;
};`},{module:`model`,name:`MACHINE_COLORS`,kind:`const`,text:`The color of each machine.`,code:`const MACHINE_COLORS: Record<MachineKind, number>;`},{module:`model`,name:`MARK`,kind:`const`,text:`What lies over a building that a person points at or chose.`,code:`const MARK: {
    hover: THREE.MeshBasicMaterial;
    chosen: THREE.MeshBasicMaterial;
    /** The edges of the chosen building. They show through what is in front of it. */
    edge: THREE.LineBasicMaterial;
};`},{module:`model`,name:`MATERIALS`,kind:`const`,text:`The materials of all other parts.`,code:`const MATERIALS: {
    /** Splitters and mergers. */
    splitter: THREE.MeshLambertMaterial;
    /** The sign of an output that takes only what the others leave over. */
    overflow: THREE.MeshLambertMaterial;
    /** Power poles and wall outlets. */
    power: THREE.MeshLambertMaterial;
    dark: THREE.MeshLambertMaterial;
    /** The floor of a blueprint, and its upper floor, which you can see through. */
    slab: THREE.MeshLambertMaterial;
    slabUpper: THREE.MeshLambertMaterial;
    /** The items on a belt. */
    item: THREE.MeshLambertMaterial;
    concrete: THREE.MeshLambertMaterial;
    path: THREE.MeshLambertMaterial;
    slate: THREE.MeshLambertMaterial;
    iron: THREE.MeshLambertMaterial;
    post: THREE.MeshLambertMaterial;
    orange: THREE.MeshLambertMaterial;
    soil: THREE.MeshLambertMaterial;
    roof: THREE.MeshLambertMaterial;
    light: THREE.MeshBasicMaterial;
    alien: THREE.MeshBasicMaterial;
    glass: THREE.MeshLambertMaterial;
    /** A wall or a roof that must not hide what is behind it. */
    wall: THREE.MeshLambertMaterial;
    glassFloor: THREE.MeshLambertMaterial;
    tube: THREE.MeshLambertMaterial;
    generator: THREE.MeshLambertMaterial;
    extractor: THREE.MeshLambertMaterial;
    water: THREE.MeshLambertMaterial;
    platform: THREE.MeshLambertMaterial;
    steel: THREE.MeshLambertMaterial;
};`},{module:`model`,name:`beltMaterial`,kind:`const`,text:`The color of a belt or a lift: each mark has its own. Mk.6 is cyan in the game too.`,code:`const beltMaterial: (mark: number) => THREE.MeshLambertMaterial;`},{module:`model`,name:`cssColor`,kind:`const`,text:`A color as the text that a page uses, such as #c04a30.`,code:`const cssColor: (color: number) => string;`},{module:`model`,name:`machineMaterial`,kind:`const`,text:`The material of each kind of machine, in its color.`,code:`const machineMaterial: Record<MachineKind, THREE.MeshLambertMaterial>;`},{module:`model`,name:`modColor`,kind:`function`,text:`The color of the buildings of a mod, from its name. It is between teal and pink, because the usual buildings are orange, yellow, green or gray.`,code:`function modColor(mod: string): number;`},{module:`model`,name:`modMaterial`,kind:`const`,text:"The material of the buildings of a mod, in the color of `modColor`.",code:`const modMaterial: (mod: string) => THREE.Material<THREE.MaterialEventMap>;`},{module:`model`,name:`pipeMaterial`,kind:`const`,text:`The color of a pipe: each mark has its own, and no belt has one of these.`,code:`const pipeMaterial: (mark: number) => THREE.MeshLambertMaterial;`},{module:`model`,name:`signMaterial`,kind:`function`,text:`A material with a text on it, for a sign. aspect is the width of the sign for a height of 1.`,code:`function signMaterial(text: string, aspect?: number): THREE.Material;`},{module:`model`,name:`MachineKind`,kind:`type`,text:`The kinds of machines that have a shape and a color of their own.`,code:`type MachineKind = "smelter" | "foundry" | "constructor" | "assembler" | "manufacturer" | "refinery" | "blender";`},{module:`model`,name:`MaterialName`,kind:`type`,text:``,code:`type MaterialName = keyof typeof MATERIALS;`},{module:`model`,name:`Vec3`,kind:`type`,text:``,code:`type Vec3 = [x: number, y: number, z: number];`},{module:`model`,name:`Vec2`,kind:`type`,text:``,code:`type Vec2 = [x: number, z: number];`},{module:`model`,name:`Group`,kind:`type`,text:`What a function adds its shapes to.`,code:`type Group = THREE.Object3D;`},{module:`model`,name:`ORIGIN`,kind:`const`,text:`The place 0, 0, 0.`,code:`const ORIGIN: Vec3;`},{module:`model`,name:`Turned`,kind:`interface`,text:`A place, and a turn around the vertical axis.`,code:`interface Turned {
    /** The origin, if there is none. */
    at?: Vec3;
    /** Quarter turns. */
    turns?: number;
}`},{module:`model`,name:`Box`,kind:`interface`,text:``,code:`interface Box extends Shape {
    size: [width: number, height: number, length: number];
    /** Its middle. */
    at: Vec3;
    /** Draw dark lines on its edges. */
    edges?: boolean;
}`},{module:`model`,name:`Cylinder`,kind:`interface`,text:``,code:`interface Cylinder extends Shape {
    radius: number;
    height: number;
    /** Its middle. */
    at: Vec3;
}`},{module:`model`,name:`Drum`,kind:`interface`,text:``,code:`interface Drum extends Shape {
    radius: number;
    bottom: number;
    top: number;
    /** Its middle on the ground. */
    at: Vec2;
    /** The number of its flat sides. */
    sides?: number;
}`},{module:`model`,name:`Beam`,kind:`interface`,text:``,code:`interface Beam extends Shape {
    from: Vec3;
    to: Vec3;
    width: number;
}`},{module:`model`,name:`Ramp`,kind:`interface`,text:``,code:`interface Ramp extends Shape {
    /** The corner at which it starts. */
    at: Vec3;
    length: number;
    height: number;
    width: number;
    /** It goes down along x, and not up. */
    down?: boolean;
}`},{module:`model`,name:`Ribbon`,kind:`interface`,text:``,code:`interface Ribbon extends Shape {
    /** The points on its top. */
    points: Vec3[];
    width?: number;
    thickness?: number;
}`},{module:`model`,name:`box`,kind:`function`,text:`A box.`,code:`function box(group: Group, { size, at, material, edges }: Box): void;`},{module:`model`,name:`cylinder`,kind:`function`,text:`A cylinder that stands up.`,code:`function cylinder(group: Group, { radius, height, at, material }: Cylinder): void;`},{module:`model`,name:`drum`,kind:`function`,text:`A cylinder with flat sides, from one height to another.`,code:`function drum(group: Group, { radius, bottom, top, at: [x, z], material, sides }: Drum): void;`},{module:`model`,name:`beam`,kind:`function`,text:`A square beam between two points.`,code:`function beam(group: Group, { from, to, width, material }: Beam): void;`},{module:`model`,name:`ramp`,kind:`function`,text:`A prism that goes up along x.`,code:`function ramp(group: Group, { at, length, height, width, material, down }: Ramp): void;`},{module:`model`,name:`extrude`,kind:`function`,text:`A flat shape in x and y that is as wide along z as its width. The middle of the width is at 0.`,code:`function extrude(group: Group, { corners, width, material, edges }: Shape & {
    corners: [x: number, y: number][];
    width: number;
    edges?: boolean;
}): void;`},{module:`model`,name:`frame`,kind:`function`,text:`A thin box of lines around a space. at is its middle.`,code:`function frame(group: Group, { size, at }: Pick<Box, "size" | "at">): THREE.LineSegments<THREE.EdgesGeometry<THREE.BoxGeometry>, THREE.LineBasicMaterial, THREE.Object3DEventMap>;`},{module:`model`,name:`turned`,kind:`function`,text:`Make a group at a place, turned in quarter turns.`,code:`function turned(group: Group, { at, turns }?: Turned): THREE.Group<THREE.Object3DEventMap>;`},{module:`model`,name:`chain`,kind:`function`,text:`A path of straight lines through the points.`,code:`function chain(points: Vec3[]): THREE.CurvePath<THREE.Vector3>;`},{module:`model`,name:`smooth`,kind:`function`,text:`Make the corners of a path on the ground round, with a radius of 2 m at most.`,code:`function smooth(p: Vec2[]): Vec2[];`},{module:`model`,name:`ribbon`,kind:`function`,text:`The body of a belt: a flat bar along a path.`,code:`function ribbon(group: Group, { points, material, width, thickness }: Ribbon): void;`},{module:`model`,name:`machine`,kind:`function`,text:`Draw a machine.`,code:`function machine(group: Group, { kind, at: [x, y, z], width, length, height }: Machine): void;`},{module:`model`,name:`machineTip`,kind:`function`,text:`The place on a machine that its plate points to.`,code:`function machineTip({ kind, at: [x, y, z], width, length, height }: Machine): Vec3;`},{module:`model`,name:`Machine`,kind:`interface`,text:`A machine, and the space that it takes.`,code:`interface Machine {
    kind: MachineKind;
    /** The middle of its bottom. */
    at: Vec3;
    /** Its size along x. */
    width: number;
    /** Its size along z. */
    length: number;
    height: number;
}`},{module:`model`,name:`Direction`,kind:`type`,text:`A direction on the ground: 0 is +x, 1 is +z, 2 is -x and 3 is -z.`,code:`type Direction = 0 | 1 | 2 | 3;`},{module:`model`,name:`pipelineJunction`,kind:`function`,text:`A pipeline junction, a cube of 2 m. at is its middle. It joins up to four pipes, and it is the only exact corner of 90 degrees for a pipe.`,code:`function pipelineJunction(group: Group, { at }?: Place): void;`},{module:`model`,name:`LiftHead`,kind:`interface`,text:`The head of a conveyor lift, at its top or at its bottom. Items go in or out through its mouth.`,code:`interface LiftHead {
    /** The place on the axis of the lift where a belt joins it. */
    at: Vec3;
    /** The direction out of the mouth. */
    way: Vec2;
    end: "top" | "bottom";
    /** How far the mouth reaches from the axis, up to the machine that the lift joins. */
    reach?: number;
    mark?: number;
}`},{module:`model`,name:`liftHead`,kind:`function`,text:`Draw the head of a lift. Its corner at the back is cut, as in the game.`,code:`function liftHead(group: Group, { at, way: [dx, dz], end, reach, mark }: LiftHead): void;`},{module:`model`,name:`coalGenerator`,kind:`function`,text:`A coal generator, 10 x 26 m. The two ports are on the front, 11 m from the center.`,code:`function coalGenerator(group: Group, { at, turns }?: Turned): void;`},{module:`model`,name:`fuelGenerator`,kind:`function`,text:`A fuel generator, 20 x 20 m with cut corners. The one port is on the front.`,code:`function fuelGenerator(group: Group, { at, turns }?: Turned): void;`},{module:`model`,name:`miner`,kind:`function`,text:`A miner, 6 x 14 m. It is at the place of its node, and the belt comes out toward +z. The tower is at the back. The mark changes the heights a little.`,code:`function miner(group: Group, { at: [x, y, z], mark }?: Place & {
    mark?: 1 | 2 | 3;
}): void;`},{module:`model`,name:`fan`,kind:`function`,text:`A Large Fan, 4 x 4 x 2 m, that looks toward +z. It is at its middle.`,code:`function fan(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`waterExtractor`,kind:`function`,text:`A water extractor, 20 x 18 m. The port is on the front.`,code:`function waterExtractor(group: Group, { at, turns }?: Turned): void;`},{module:`model`,name:`blocksAt`,kind:`const`,text:`Gives a function that draws boxes from one corner to the other, seen from a place.`,code:`const blocksAt: (group: Group, [x, y, z]?: Vec3) => (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, material: THREE.Material, edges?: boolean) => void;`},{module:`model`,name:`block`,kind:`function`,text:`A box from one corner to the other.`,code:`function block(group: Group, { from, to, material }: {
    from: Vec3;
    to: Vec3;
    material: THREE.Material;
}): void;`},{module:`model`,name:`hypertube`,kind:`function`,text:`A hypertube along straight lines, or along a curve of its own.`,code:`function hypertube(group: Group, { points, path }: {
    points: Vec3[];
    path?: THREE.Curve<THREE.Vector3>;
}): void;`},{module:`model`,name:`hypertubeEntrance`,kind:`function`,text:`A Hypertube Entrance: an open cylinder with a ring around its mouth. The tube leaves it to +z. It is less than 1.5 m around its middle, to stay above the floor.`,code:`function hypertubeEntrance(group: Group, { at }?: Place): void;`},{module:`model`,name:`floorHole`,kind:`function`,text:`A hole in a floor, for a conveyor lift, a pipe or a hypertube: a square frame, or a round one, that shows at both sides of the floor.
at is the middle of the floor, and thickness is how thick the floor is.`,code:`function floorHole(group: Group, { at, joins, thickness }: Place & {
    joins: "lift" | "pipe" | "hypertube";
    thickness?: number;
}): void;`},{module:`model`,name:`hypertubeRegulator`,kind:`function`,text:`A Hypertube Regulator. ax is the axis of the tube.`,code:`function hypertubeRegulator(group: Group, { at: [x, y, z], axis }: Place & {
    axis: "x" | "y";
}): void;`},{module:`model`,name:`THREE_WAYS`,kind:`const`,text:`The openings of the junction with three equal ways, 120 degrees apart.`,code:`const THREE_WAYS: Vec3[];`},{module:`model`,name:`hypertubeJunction`,kind:`function`,text:`A branch or a junction: one short, thick tube for each opening.`,code:`function hypertubeJunction(group: Group, { at: [x, y, z], openings }?: Place & {
    openings?: Vec3[];
}): void;`},{module:`model`,name:`ring`,kind:`function`,text:`way is 0 for a tube along x, 1 for a tube along z, and 2 for a tube that goes up.`,code:`function ring(group: Group, { at: [x, y, z], axis, material }: Place & {
    axis?: "x" | "y" | "z";
    material: THREE.Material;
}): void;`},{module:`model`,name:`arrow`,kind:`function`,text:`A Straight Arrow, a pattern in the middle of one foundation. y is the top of the foundation, and d is the direction: 0 = +x, 1 = +z, 2 = -x, 3 = -z.`,code:`function arrow(group: Group, { at: [x, y, z], direction }?: Place & {
    direction?: Direction;
}): void;`},{module:`model`,name:`sign`,kind:`function`,text:`A sign with a text on its front. The front is toward +x or +z.`,code:`function sign(group: Group, { at: [x, y, z], width, height, text, facing }: Place & {
    width: number;
    height: number;
    text: string;
    facing?: "x" | "z";
}): void;`},{module:`model`,name:`railing`,kind:`function`,text:`A railing between two places at the same height, along x or z.`,code:`function railing(group: Group, { from: [x0, y, z0], to: [x1, , z1] }: {
    from: Vec3;
    to: Vec3;
}): void;`},{module:`model`,name:`ladder`,kind:`function`,text:`A ladder that goes up from at, with its back at -x.`,code:`function ladder(group: Group, { at: [x, y, z], height, turns }: Turned & {
    height: number;
}): void;`},{module:`model`,name:`elevatorShaft`,kind:`function`,text:`The shaft of a Personnel Elevator, with its cabin at the bottom: a post at each corner, and a ring each 4 m. at is the middle of its bottom.`,code:`function elevatorShaft(group: Group, { at, turns, height }: Turned & {
    height: number;
}): void;`},{module:`model`,name:`elevatorStop`,kind:`function`,text:`A floor stop of a Personnel Elevator, with its door at +x. at is the middle of its bottom.`,code:`function elevatorStop(group: Group, { at, turns }?: Turned): void;`},{module:`model`,name:`railway`,kind:`function`,text:`A railway along a list of points: two rails on ties.`,code:`function railway(group: Group, { points }: {
    points: Vec3[];
}): void;`},{module:`model`,name:`trainPlatform`,kind:`function`,text:`A train station or a platform, 16 m along the track and 34 m across. The openings are on the back.`,code:`function trainPlatform(group: Group, { at, turns, kind }?: Turned & {
    kind?: "station" | "item" | "fluid";
}): void;`},{module:`model`,name:`industrialContainer`,kind:`function`,text:`An industrial storage container, 5 x 11 x 8 m.`,code:`function industrialContainer(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`awesomeSink`,kind:`function`,text:`An AWESOME Sink. x and z are those of its input and of its middle. The body is a simple shape with the real size.`,code:`function awesomeSink(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`hub`,kind:`function`,text:`The HUB, 14 x 26 m. x and z are those of its origin, and the front is toward -x. The large parts are at the places of the solid boxes in the game file.
The cabin is in the middle, the platform is above the burners at -z, and the shuttle stands at +z between two arms. The shuttle is a simple shape.`,code:`function hub(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`dimensionalDepot`,kind:`function`,text:`A Dimensional Depot Uploader, 5 x 9 m, with its opening at the end with the larger z. The game shows the glow behind a window.`,code:`function dimensionalDepot(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`fluidBuffer`,kind:`function`,text:`An industrial fluid buffer, 14 x 14 x 12 m.`,code:`function fluidBuffer(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`trainCar`,kind:`function`,text:`An engine or a freight car, 16 m long with the gap.`,code:`function trainCar(group: Group, { at: [x, y, z], engine }?: Place & {
    engine?: boolean;
}): void;`},{module:`model`,name:`trainSignal`,kind:`function`,text:`A signal on a joint. dir is the direction of the train, in quarter turns from x to z. The signal stands on the right side of the track.
A block signal has one light, and a path signal has two.`,code:`function trainSignal(group: Group, { at: [x, y, z], kind, direction }?: Place & {
    kind?: "block" | "path";
    direction?: Direction;
}): void;`},{module:`model`,name:`pillarSupport`,kind:`function`,text:`A pillar support: a square block that is w0 wide at its base and w1 wide at its top.`,code:`function pillarSupport(group: Group, { at: [x, y, z], height, bottomWidth, topWidth, material }: Place & {
    height: number;
    bottomWidth: number;
    topWidth: number;
    material: THREE.Material;
}): void;`},{module:`model`,name:`ruler`,kind:`function`,text:`A ruler: a vertical line with a short bar at each height in ys.`,code:`function ruler(group: Group, { at: [x, z], heights }: {
    at: Vec2;
    heights: number[];
}): void;`},{module:`model`,name:`streetLight`,kind:`function`,text:`A street light. The pole goes back near its top, and then a long arm goes forward in the direction d: 0 = +x, 1 = +z, 2 = -x, 3 = -z. The sizes are from the game file.`,code:`function streetLight(group: Group, { at: [x, y, z], direction }?: Place & {
    direction?: Direction;
}): void;`},{module:`model`,name:`floodlight`,kind:`function`,text:`A wall mounted flood light that points straight down. z is the front of the wall, and the light goes forward to +z. The sizes are from the game file.`,code:`function floodlight(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`powerPole`,kind:`function`,text:`A power pole. height is the top of the black insulator, where the power lines end. They hang down from there beside its small plate.`,code:`function powerPole(group: Group, { at: [x, y, z], height }: Place & {
    height: number;
}): void;`},{module:`model`,name:`wallOutlet`,kind:`function`,text:`A wall outlet. d is the axis that it points along.`,code:`function wallOutlet(group: Group, { at: [x, y, z], axis }?: Place & {
    axis?: "x" | "y" | "z";
}): void;`},{module:`model`,name:`Wire`,kind:`interface`,text:``,code:`interface Wire {
    from: Vec3;
    to: Vec3;
    radius?: number;
}`},{module:`model`,name:`wireCurve`,kind:`function`,text:`The curve of a power line that hangs between two places.`,code:`function wireCurve({ from, to }: Pick<Wire, "from" | "to">): THREE.QuadraticBezierCurve3;`},{module:`model`,name:`wireShape`,kind:`function`,text:`The shape of a power line that hangs between two places, or nothing if they are at the same place.`,code:`function wireShape({ from, to, radius }: Wire): THREE.TubeGeometry | undefined;`},{module:`model`,name:`wire`,kind:`function`,text:`A power line that hangs between two places.`,code:`function wire(group: Group, options: Wire): void;`},{module:`model`,name:`quad`,kind:`function`,text:`A flat surface between four corners, with thin lines on its edges.`,code:`function quad(group: Group, { corners, material }: {
    corners: [Vec3, Vec3, Vec3, Vec3];
    material: THREE.Material;
}): void;`},{module:`model`,name:`person`,kind:`function`,text:`A person, to show how large the rest is.`,code:`function person(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`beltJoint`,kind:`function`,text:`The body of a splitter or a merger, with any ports. It is for code that finds the ports somewhere else, such as portsAt, and it does not check them.
splitter, merger and the others make only what the game has. With its arrows it is still 2 m high, so that another one fits on it.`,code:`function beltJoint(group: Group, { at: [x, y, z], ports }?: Pick<Turned, "at"> & {
    ports?: BeltPort[];
}): void;`},{module:`model`,name:`merger`,kind:`const`,text:`A Conveyor Merger: three inputs and one output. The items go along +x, or as turns says.`,code:`const merger: (group: Group, place?: Turned) => void;`},{module:`model`,name:`portsAt`,kind:`function`,text:`The ports of a splitter or a merger where lines meet. A line that starts there with rules, or that ends there with a priority, gives them to its
port. The sides without a line have their port too: a merger takes items there, and a splitter sends them out. merges says which of the two it is,
because the lines alone do not: with one line in and one out, it can be both.`,code:`function portsAt(at: Vec3, lines: PortLine[], { merges }: {
    merges: boolean;
}): BeltPort[];`},{module:`model`,name:`priorityMerger`,kind:`const`,text:`A Priority Merger, with a priority for each input. In a new one, all are low.`,code:`const priorityMerger: (group: Group, { center, left, right, ...place }?: Turned & Sides<MergerPriority>) => void;`},{module:`model`,name:`programmableSplitter`,kind:`const`,text:`A Programmable Splitter, where each output can have more than one rule.`,code:`const programmableSplitter: (group: Group, { center, left, right, ...place }?: Turned & Sides<SplitterRule[]>) => void;`},{module:`model`,name:`smartSplitter`,kind:`const`,text:`A Smart Splitter, with one rule for each output. A new one lets all through its center, and nothing to its sides.`,code:`const smartSplitter: (group: Group, { center, left, right, ...place }?: Turned & Sides<SplitterRule>) => void;`},{module:`model`,name:`splitter`,kind:`const`,text:`A Conveyor Splitter: one input and three outputs. The items go along +x, or as turns says.`,code:`const splitter: (group: Group, place?: Turned) => void;`},{module:`model`,name:`BeltPort`,kind:`interface`,text:`A side of a splitter or a merger where a belt joins it, for beltJoint.`,code:`interface BeltPort {
    /** The direction out of the building. */
    way: Vec2;
    out: boolean;
    /** The rules of an output. An output of a Programmable Splitter can have more than one. */
    rules?: SplitterRule[];
    /** The priority of an input of a Priority Merger: 0 is low, 1 is medium and 2 is high. */
    priority?: number;
}`},{module:`model`,name:`MergerPriority`,kind:`type`,text:``,code:`type MergerPriority = "low" | "medium" | "high";`},{module:`model`,name:`PortLine`,kind:`interface`,text:`A belt that can go to a splitter, away from it or through it, in the direction of its items.`,code:`interface PortLine extends Pick<BeltPort, "rules" | "priority"> {
    path: Vec3[];
}`},{module:`model`,name:`Sides`,kind:`interface`,text:`The three sides of a splitter where items go out, or of a merger where they come in, as a person sees them who looks the way that the items go.`,code:`interface Sides<T> {
    center?: T;
    left?: T;
    right?: T;
}`},{module:`model`,name:`SplitterRule`,kind:`type`,text:`What an output of a Smart Splitter lets through. any is the usual one, and undefined is all that no other output has a rule for.`,code:`type SplitterRule = "any" | "none" | "undefined" | "overflow" | "item";`},{module:`model`,name:`Model`,kind:`class`,text:`One 3D model: its parts, its plates and what moves in it. A page gets an empty model from the viewer and draws in it.
A model can have two decks. Then the lower and the upper parts go in groups of their own (deck), and the viewer can move them apart.`,code:`class Model {
    readonly root: THREE.Group<THREE.Object3DEventMap>;
    readonly labels: Label[];
    /** The parts for a legend: [name, the group that it is in]. */
    readonly parts: [name: string, group: THREE.Object3D][];
    /** The boxes of thin lines around the blueprints. */
    readonly frames: THREE.Object3D[];
    readonly lows: THREE.Object3D[];
    readonly ups: THREE.Object3D[];
    readonly lifts: {
        group: THREE.Group;
        sides: THREE.Mesh[];
        items: THREE.Mesh[];
        down: boolean;
        bottom: number;
        floor: number;
    }[];
    /** The items that move on belts. Each entry is one part, also if it is for many belts. */
    readonly items: {
        o: THREE.InstancedMesh;
        paths: Vec3[][];
        belts: Track[];
    }[];
    readonly riders: {
        o: THREE.Mesh;
        path: THREE.CurvePath<THREE.Vector3>;
        length: number;
        start: number;
        once: boolean;
    }[];
    constructor(plates: HTMLElement);
    /** Note a part for the legend. */
    note(name: string | false | undefined, group: Group): void;
    /** A belt along a path. The points are on its top. */
    belt(group: Group, path: Vec3[], style?: BeltStyle): void;
    /** A pipe with straight parts, and a junction at each corner. The points are in its middle. */
    pipe(group: Group, points: Vec3[], style?: PipeStyle): void;
    /** Pipes that belong together. There is a junction at each corner, and at each place where one pipe meets a different one. */
    pipes(group: Group, paths: Vec3[][], { mark, arrows }?: PipeStyle): void;
    /** The items of many belts or lifts as one part, which is much faster to draw than one part for each item. most is the limit for all belts together. */
    flow(group: Group, paths: Vec3[][], most?: number): void;
    /** A lift to the upper deck. It gets longer when the decks move apart. */
    deckLift(group: Group, { at: [x, z], down, bottom, floor, ...style }: DeckLift): void;
    /** A power line from the lower deck to the upper one. It gets longer when the decks move apart. */
    deckWire(group: Group, wire: {
        from: Vec3;
        to: Vec3;
    }): void;
    /** A lift that does not change. */
    lift(group: Group, lift: Lift): void;
    /** A person that rides through a tube. once is true if the person does not come back. */
    rider(group: Group, points: Vec3[], once?: boolean): void;
    /** A box of thin lines around a blueprint. */
    addFrame(f: THREE.Object3D): void;
    label(text: string, p: Vec3, { sub, deck, lane, out, color, stamp, tall, dark }?: LabelStyle): void;
    /** Take all plates away, so that a page can put others in their place. */
    clearLabels(): void;
    /** Give a blueprint in the model a plate with its name. */
    nameStamp(group: Group, stamp: NameStamp): void;
    /** The viewer calls this when the model is complete, because the plates need the final places of the groups. */
    finish(): void;
    dispose(): void;
    /** Move the items, the lifts and the riders to their places. time is in seconds, and gap is the space between the decks. */
    pose(time: number, gap: number): void;
}`},{module:`model`,name:`itemShape`,kind:`const`,text:`The shape of the items on a belt. All models share it, thus nothing may dispose it.`,code:`const itemShape: THREE.BoxGeometry;`},{module:`model`,name:`liftPath`,kind:`function`,text:"The way of the items in a lift, as `flow` takes it. An item stays between the two ends.",code:`function liftPath({ at: [x, z], bottom, top, down }: Lift): Vec3[];`},{module:`model`,name:`BeltStyle`,kind:`interface`,text:``,code:`interface BeltStyle {
    /** The mark of the belt, 1 to 6. It sets the color. */
    mark?: number;
    /** If items move on it. */
    moving?: boolean;
}`},{module:`model`,name:`DeckLift`,kind:`interface`,text:`A lift that ends on the upper deck. Its top moves with that deck.`,code:`interface DeckLift extends BeltStyle {
    at: Vec2;
    /** The height of its lower end, in the lower part of the model. The usual one is the floor of the lower deck. */
    bottom?: number;
    /** The height of the upper deck, before it moves up. */
    floor?: number;
    /** The items go down. */
    down: boolean;
}`},{module:`model`,name:`Label`,kind:`interface`,text:`A plate with a text. It is a normal element on top of the picture, and the viewer puts it where it does not cover others.`,code:`interface Label {
    e: HTMLElement;
    text: string;
    /** The place that it points to. */
    p: Vec3;
    /** The deck of that place: 1 moves up with the upper deck. */
    deck: number;
    /** A plate beside the end of a lane. out is true if the lane goes out. */
    lane: boolean;
    out: boolean;
    /**
     * The plate of a whole blueprint or of a building: its size on the ground, and how many the model has with this name. The plates with a lower rank
     * get their places before all the others. Without a rank, it is 0.
     */
    stamp?: {
        size: number;
        n: number;
        rank?: number;
    };
    /** A plate for a height. The viewer shows these in place of the others when a person asks for them. */
    tall: boolean;
    v: THREE.Vector3;
    w: number;
    h: number;
    x: number;
    y: number;
    tx: number;
    ty: number;
    X?: number;
    Y: number;
    off: number;
    on: boolean;
    was?: boolean;
    lead: boolean;
    /** Which of the spots around its place a stamp has, or -1 if none was free. */
    spot?: number;
}`},{module:`model`,name:`LabelStyle`,kind:`interface`,text:``,code:`interface LabelStyle {
    sub?: string;
    deck?: number;
    lane?: boolean;
    out?: boolean;
    color?: string;
    stamp?: Label["stamp"];
    tall?: boolean;
    /** A dark plate, also for a stamp. */
    dark?: boolean;
}`},{module:`model`,name:`Lift`,kind:`interface`,text:`A lift from one height to another, which does not change.`,code:`interface Lift extends BeltStyle {
    at: Vec2;
    bottom: number;
    top: number;
    /** The items go down. */
    down?: boolean;
}`},{module:`model`,name:`NameStamp`,kind:`interface`,text:`The plate with the name of a blueprint.`,code:`interface NameStamp {
    name: string;
    /** The middle of its top, in its group. */
    at: Vec3;
    /** Its size on the ground. */
    size: number;
}`},{module:`model`,name:`PipeStyle`,kind:`interface`,text:``,code:`interface PipeStyle {
    /** The mark of the pipe, 1 or 2. It sets the color. A function says it for each pipe of a list. */
    mark?: number | ((pipe: number) => number);
    /** Small arrows on its top show the way of the fluid, from the first point to the last, because a pipe has no items on it. A function says it for each pipe of a list. */
    arrows?: boolean | ((pipe: number) => boolean);
}`},{module:`model`,name:`along`,kind:`const`,text:`How far along its free space something is in a view, from 0 at the start to 1 at the end. at is where it starts, size is its length, and
room is the length of the view. If it stays that far along when the view gets smaller, it stays in sight.`,code:`const along: (at: number, size: number, room: number) => number;`},{module:`model`,name:`createViewer`,kind:`function`,text:`Make a viewer in an element. The person turns the model with the mouse or a finger, and moves and zooms it with two.`,code:`function createViewer<S extends Scene = Scene>(box: HTMLElement, { controls, onShow, onParts, onHover, onClick, onPress, wheel, frame, noGraphics }?: ViewerOptions<S>): Viewer<S>;`},{module:`model`,name:`Camera`,kind:`interface`,text:`The camera that a new scene starts with: its two angles, its distance, and the point on the ground that it looks at.`,code:`interface Camera {
    az: number;
    el: number;
    dist: number;
    cx: number;
    cz: number;
}`},{module:`model`,name:`Decks`,kind:`type`,text:`How to show the two decks of a model: moved apart, as they are, or only one of them.`,code:`type Decks = "split" | "built" | "low" | "up";`},{module:`model`,name:`PointerAt`,kind:`interface`,text:`A place in the picture.`,code:`interface PointerAt {
    /** The line from the camera through this place, to find what is there. */
    ray: THREE.Ray;
    /** The place in the box of the viewer, in pixels. */
    x: number;
    y: number;
}`},{module:`model`,name:`Scene`,kind:`interface`,text:``,code:`interface Scene {
    /** The same key is the same model with a different setting: the camera then stays where the person put it. */
    key: string;
    /** What the model shows, for a screen reader. */
    label: string;
    /** Draw the model. */
    build(model: Model): void;
    /** The camera to start with. The viewer calls it after build. */
    camera(): Camera;
    /** The height of the point that the camera looks at. gap is the space between the decks. */
    height(gap: number): number;
    /** How much wider than high the model is. A narrow view then moves the camera back. */
    wide?: number;
    /** Only for a model with two decks. */
    decks?: Decks;
    /** The view. A new one can change the camera, also if the key is the same. */
    view?: string;
    /** Hide the plates of the lower deck, because the upper one covers it. */
    hideLower?: boolean;
    /** How much farther the camera goes if a new size of the same model does not fit. */
    spare?: number;
    /** What stays in sight when a panel makes the view smaller (see \`frame\`), such as the part that the person chose. Without it, the middle of the view. */
    focus?(): THREE.Box3 | undefined;
    /** Where the light comes from. */
    sun?: [number, number, number];
}`},{module:`model`,name:`Viewer`,kind:`interface`,text:``,code:`interface Viewer<S extends Scene = Scene> {
    show(scene: S): void;
    /** Look at the parts again after a group in the model was hidden or shown. */
    refresh(): void;
    /** The line from the camera through a point of the window, to find what is there. */
    ray(x: number, y: number): THREE.Ray;
}`},{module:`model`,name:`ViewerOptions`,kind:`interface`,text:``,code:`interface ViewerOptions<S extends Scene = Scene> {
    /** An element with buttons that control the view. Each has data-a: top, reset, in, out, labels or heights. The button for the labels can have its two texts in data-show and data-hide. */
    controls?: HTMLElement;
    onShow?(scene: S): void;
    /** The parts that a person can see now, and how many of each. */
    onParts?(parts: Map<string, number>): void;
    /**
     * A press on the model, before the viewer uses it to turn the model. If this returns true, the page uses the press itself, such as to
     * move a part. The page then listens to the pointer until the person lets go.
     */
    onPress?(e: PointerEvent, ray: THREE.Ray): boolean;
    /**
     * What the mouse points at, each time that this can be different: the line from the camera through the mouse. It is undefined when the
     * mouse leaves the model, or turns it. A finger points at nothing.
     */
    onHover?(at: PointerAt | undefined): void;
    /** A click or a tap on the model, but not the end of a drag. */
    onClick?(at: PointerAt): void;
    /**
     * When the mouse wheel zooms. "always" is for a page where the model is the main thing. "pressed" is for a page that a person scrolls:
     * the wheel zooms after a press on the model, until the mouse leaves it. A pinch on a touchpad, or Ctrl and the wheel, always zooms.
     */
    wheel?: "always" | "pressed";
    /**
     * What gives the view its size, such as the size of the window. If this is still the same and the view gets a new size, for example because
     * a panel opens beside it, the picture keeps its zoom. It only slides, so that its middle, or the \`focus\` of the scene, stays in sight.
     * It slides back when the view gets its old size again. Without this, the picture always follows the size of the view.
     */
    frame?(): string;
    /** Texts for when the model can't show. */
    noGraphics?: string;
}`},{module:`model`,name:`beltLine`,kind:`function`,text:`Draw a belt with its lifts. The points are on the top of the belt.`,code:`function beltLine(model: Model, group: Group, points: Vec3[], style?: BeltStyle): void;`},{module:`model`,name:`beltParts`,kind:`function`,text:`The parts of a belt from all its points. Where it goes straight up or down, there is a lift.`,code:`function beltParts(points: Vec3[]): BeltParts;`},{module:`model`,name:`branches`,kind:`function`,text:`Draw lines that split or come together, with a splitter, a merger or a junction where they meet.`,code:`function branches(model: Model, group: Group, { pipe, merges, parts, joints, holes, arrows, style }: Branches): void;`},{module:`model`,name:`cornersOf`,kind:`function`,text:`Only the ends, the corners and the lifts of a path whose parts go along x, y or z.`,code:`function cornersOf(path: Vec3[]): Vec3[];`},{module:`model`,name:`BeltParts`,kind:`interface`,text:`The parts of a belt: those that are level, and the lifts between them.`,code:`interface BeltParts {
    level: Vec3[][];
    /** along is the direction of the belt that comes to the lift, or that leaves it. */
    lifts: {
        x: number;
        z: number;
        from: number;
        to: number;
        along: "x" | "z";
        /** The directions out of the two ends of the lift, to the belts there. If the line starts or ends with the lift, it goes straight on. */
        ways: [from: Vec2, to: Vec2];
    }[];
}`},{module:`model`,name:`Branches`,kind:`interface`,text:`Lines that split or come together, as the feeds of a Stack do.`,code:`interface Branches extends Pick<PipeStyle, "arrows"> {
    pipe: boolean;
    /** The lines come together, as those of an output do. Otherwise they split. */
    merges: boolean;
    parts: {
        path: Vec3[];
        share: number;
    }[];
    joints: Vec3[];
    /** The middle of each hole that a pipe needs in a floor. */
    holes?: {
        at: Vec3;
        thickness: number;
    }[];
    /** The style of a belt or a pipe from its share of all that flows. */
    style?: (share: number) => BeltStyle;
}`},{module:`model`,name:`junctionsOf`,kind:`function`,text:`The places where pipes need a junction: each corner, and each place where the end or a corner of one pipe is on a different pipe.
Two pipes that go on from one to the other in a straight line need none. Pipes that only cross do not meet.`,code:`function junctionsOf(paths: Vec3[][]): Vec3[];`},{module:`model`,name:`merge`,kind:`function`,text:`Join all the parts of a group that have the same material into one part. A model with hundreds of buildings then draws fast.
Use it only for a group in which nothing moves.`,code:`function merge(group: THREE.Object3D): void;`},{module:`model`,name:`repeat`,kind:`function`,text:`Draw a shape at many places, without a copy for each one. Hundreds of blueprints are then as fast to draw as one.
Nothing in the shape may move. The new parts use the geometry of the shape.`,code:`function repeat(group: THREE.Object3D, shape: THREE.Object3D, places: Vec3[]): void;`},{module:`blueprint`,name:`SaveError`,kind:`class`,text:`The file is not a save, or this version can't read it. The message is for the person.`,code:`class SaveError extends Error {
}`},{module:`blueprint`,name:`groupBlueprints`,kind:`function`,text:`Put a list of blueprints in the groups of a save. A group without a blueprint of the list is not in the result. A blueprint that
the save does not know goes at the end, in the same place where the game puts it.`,code:`function groupBlueprints<T extends {
    name: string;
}>(list: T[], categories: Category[]): {
    name: string;
    none: boolean;
    subcategories: {
        name: string;
        blueprints: T[];
    }[];
}[];`},{module:`blueprint`,name:`readCategories`,kind:`function`,text:`Read the groups of the blueprints from a complete save file, in the order of the build menu. A save from before Update 7 has none.`,code:`function readCategories(save: ArrayBuffer): Category[];`},{module:`blueprint`,name:`readSaveInfo`,kind:`const`,text:`Read the start of a save: which session it is, and when the game saved it. The first megabyte of the file is enough, unless it has very many mods.`,code:`const readSaveInfo: (start: ArrayBuffer) => SaveInfo;`},{module:`blueprint`,name:`Category`,kind:`interface`,text:``,code:`interface Category {
    name: string;
    /** The category of the game for each blueprint that the player did not put in one. */
    none: boolean;
    subcategories: Subcategory[];
}`},{module:`blueprint`,name:`SaveInfo`,kind:`interface`,text:``,code:`interface SaveInfo {
    /** The name of the session. The game has a folder with this name for the blueprints. */
    session: string;
    /** When the game saved it, in milliseconds since 1970. */
    saved: number;
}`},{module:`blueprint`,name:`Subcategory`,kind:`interface`,text:``,code:`interface Subcategory {
    name: string;
    /** The names of the blueprints, in the order of the game. */
    blueprints: string[];
}`},{module:`blueprint`,name:`BlueprintError`,kind:`class`,text:`The file is not a blueprint, or this version can't read it. The message is for the person.`,code:`class BlueprintError extends Error {
}`},{module:`blueprint`,name:`curve`,kind:`function`,text:`The points of a curve of the game.`,code:`function curve(points: SplinePoint[]): Vec3[];`},{module:`blueprint`,name:`placed`,kind:`const`,text:`The place of a point of a building, such as a connector, in the blueprint.`,code:`const placed: ({ position, rotation }: Pick<Building, "position" | "rotation">, p: Vec3) => Vec3;`},{module:`blueprint`,name:`readBlueprint`,kind:`function`,text:`Read a blueprint. main is the content of the .sbp file. config is the content of the .sbpcfg file, which has the description
and the color of the icon. The blueprint is complete without it.`,code:`function readBlueprint(name: string, main: ArrayBuffer, config?: ArrayBuffer): Blueprint;`},{module:`blueprint`,name:`Blueprint`,kind:`interface`,text:``,code:`interface Blueprint {
    name: string;
    description: string;
    /** The color of the icon, as #rrggbb. */
    color?: string;
    /** The number of the icon in the game. */
    icon?: number;
    /** The size of the blueprint designer in foundations: along x, along z, and up. */
    designer: Vec3;
    /** What it costs to build: the name of each item and how many. */
    cost: [item: string, count: number][];
    buildings: Building[];
    /** The build number of the game that saved it. */
    gameBuild: number;
}`},{module:`blueprint`,name:`Building`,kind:`interface`,text:`One building of a blueprint. The sizes are in meters, y is up, and the ground is x and z.`,code:`interface Building {
    id: string;
    /** The class of the building without Build_ and _C, such as ConstructorMk1. */
    type: string;
    /** The full class in the game's files, such as /Game/FactoryGame/Buildable/Factory/SmelterMk1/Build_SmelterMk1.Build_SmelterMk1_C. */
    classPath?: string;
    /** The mod that has this building, by the name of its folder. A building of the game has none. */
    mod?: string;
    /** What else the file says about a building of a mod: the name of each setting and its value. */
    settings?: [name: string, value: string][];
    position: Vec3;
    rotation: Quat;
    scale: Vec3;
    /** The points of a belt, a pipe, a tube or a railway, from its start to its end. They are relative to the building. */
    path?: Vec3[];
    /** The points of the same line with their directions, as the game saves them. \`path\` is the curve through them. */
    spline?: SplinePoint[];
    /** The end of a lift, relative to its start. */
    top?: Vec3;
    /** How the end of a lift is turned, relative to its start. Without a turn, both open to the same side. */
    topTurn?: Quat;
    /** The ids of the floor holes at the start and at the end of a lift. A lift stops in the middle of the floor there, and another one goes on. */
    holes?: [start?: string, end?: string];
    /** The length of a support, a beam or a ladder, if the player can change it, or how thick the floor of a floor hole is. */
    length?: number;
    /** The floor stops of a Personnel Elevator. Each one is a building of its own. The game joins their power inside of the elevator. */
    stops?: ElevatorStop[];
    /** The two buildings that a power line joins. */
    wire?: [from: string, to: string];
    /** The two ends of a wire. */
    line?: [Vec3, Vec3];
    /** The paint that the player chose, such as Concrete or Slot0. Slot0 is the usual orange of the game. */
    paint?: string;
    recipe?: string;
    /** The class of the recipe without _C, such as Recipe_IronPlate. */
    recipeClass?: string;
    /** The clock speed: 1 is 100%. */
    clock?: number;
    /** How much more it makes with Somersloops: 2 is the double. */
    boost?: number;
    /** The rules of a Smart Splitter or a Programmable Splitter. A file without them has the usual ones of the game. */
    rules?: OutputRule[];
    /** The priorities of the inputs of a Priority Merger, from Input1 to Input3: 0 is low, 1 is medium and 2 is high. */
    priorities?: number[];
    /** If a train platform looks the other way than the station that it belongs to. */
    reversed?: boolean;
    /**
     * The places where a belt or a pipe can join this building. In a new blueprint, a railway has ends too: TrackConnection0 and 1 of a track join
     * other tracks, and PlatformConnection0 and 1 of a train platform join its own track and the next platform. A signal has a GuardedConnection to
     * the track before it and an ObservedConnection to the one after it, and a switch has a ControlledConnection to the end that parts.
     */
    ends?: End[];
}`},{module:`blueprint`,name:`ElevatorStop`,kind:`interface`,text:`A floor of a Personnel Elevator.`,code:`interface ElevatorStop {
    /** The id of the Elevator Floor Stop. */
    id: string;
    /** The name that the player sees in the cabin, and the number of the icon on its button. */
    name: string;
    icon?: number;
}`},{module:`blueprint`,name:`End`,kind:`interface`,text:``,code:`interface End {
    /** The name in the game. Items go through a belt or a lift from ConveyorAny0 to ConveyorAny1. Others have Input or Output in the name. */
    name: string;
    pipe: boolean;
    /** What it joins: the id of the other building, and the name of its end. An end without it is free. */
    to?: [id: string, name: string];
}`},{module:`blueprint`,name:`OutputRule`,kind:`interface`,text:`What one output of a splitter lets through. An output can have more than one rule.`,code:`interface OutputRule {
    output: "Output1" | "Output2" | "Output3";
    rule: SplitterRule;
    /** The class of the item without _C, such as Desc_IronPlate, if the rule is for one item. */
    item?: string;
}`},{module:`blueprint`,name:`Quat`,kind:`type`,text:``,code:`type Quat = [x: number, y: number, z: number, w: number];`},{module:`blueprint`,name:`SplinePoint`,kind:`interface`,text:`A point of a curve: its place, and the directions in which the curve comes in and goes out.`,code:`interface SplinePoint {
    at: Vec3;
    arrive: Vec3;
    leave: Vec3;
}`},{module:`blueprint`,name:`LAYERS`,kind:`const`,text:`The layers of a drawn blueprint, with their names for a page.`,code:`const LAYERS: {
    readonly machines: "Machines";
    readonly belts: "Belts";
    readonly pipes: "Pipes and tubes";
    readonly power: "Power";
    readonly floors: "Floors";
    readonly walls: "Walls and roofs";
    readonly other: "Other";
};`},{module:`blueprint`,name:`kindOf`,kind:`function`,text:`Everything about a building, from its class without Build_ and _C.`,code:`function kindOf(type: string): Kind;`},{module:`blueprint`,name:`Kind`,kind:`interface`,text:``,code:`interface Kind {
    name: string;
    layer: Layer;
    shape: Shape;
    /** Its size is a guess, because this list does not have the building. */
    guess?: boolean;
    /** This package knows nothing about it, thus its shape is only a small box. */
    unknown?: boolean;
}`},{module:`blueprint`,name:`Layer`,kind:`type`,text:``,code:`type Layer = keyof typeof LAYERS;`},{module:`blueprint`,name:`PortName`,kind:`type`,text:`The names of the belt connections of splitters and mergers in the game.`,code:'type PortName = `${"Input" | "Output"}${1 | 2 | 3}`;'},{module:`blueprint`,name:`Shape`,kind:`type`,text:`The shape of a building. The sizes are in meters: w along x, l along z, h up. x and z are the directions of the building itself.
The origin is the middle of its bottom, or its middle if the shape says so.`,code:`type Shape = {
    is: "machine";
    kind: MachineKind;
    w: number;
    l: number;
    h: number;
}`},{module:`blueprint`,name:`Side`,kind:`type`,text:``,code:`type Side = "-x" | "+x" | "-z" | "+z";`},{module:`blueprint`,name:`describeBuilding`,kind:`function`,text:`What to tell a person about one building of a blueprint. With the numbers of the blueprint, it also tells what goes through a belt, and if a machine waits.`,code:`function describeBuilding(b: Building, { buildings }: Pick<Blueprint, "buildings">, numbers?: Pick<Numbers, "piece" | "flows"> & Partial<Pick<Numbers, "branches">>): About;`},{module:`blueprint`,name:`About`,kind:`interface`,text:``,code:`interface About {
    name: string;
    /** The name of its layer, such as Machines. */
    group: string;
    /** What the game says about it. A building of a mod has none, and neither has one that players can't build themselves. */
    description?: string;
    /** What this one is set to, and its size: names and values for a list. */
    facts: [name: string, value: string][];
    /** What it does now: what a belt carries, the power, and why a machine waits. */
    numbers: [name: string, value: string][];
    /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink. */
    branches: {
        out: boolean;
        side?: "left" | "center" | "right";
        /** The items or the fluid. It can be empty. */
        items: string;
        /** The rate as text, if it is known. */
        rate?: string;
        /** The building where its belts or pipes come from or lead to. Without it, they leave the blueprint. */
        to?: {
            id: string;
            name: string;
        };
    }[];
    /** What its recipe takes and makes at its clock speed. If the machine waits at times, it is less than this. */
    recipe?: {
        name: string;
        in: Rate[];
        out: Rate[];
    };
    /** The mod that has it, by the name of its folder. */
    mod?: string;
    /** Its color in the model as #rrggbb, if it is from a mod or if this package does not know it. */
    color?: string;
    /** Its shape in the model is a guess. */
    guess: boolean;
    /** How many the blueprint has, with this one. */
    count: number;
}`},{module:`blueprint`,name:`Rate`,kind:`interface`,text:`How much of an item goes through a machine in a minute.`,code:`interface Rate {
    item: string;
    /** Items, or m³ of a fluid. */
    perMinute: number;
    /** The rate at the full speed of the machine, if it waits or stops at times. */
    full?: number;
    fluid: boolean;
}`},{module:`blueprint`,name:`countBuildings`,kind:`function`,text:`The buildings of a blueprint in groups, for a list: the name, how many, the layer, and if this package only guesses their shape.`,code:`function countBuildings({ buildings }: Blueprint): (Kind & {
    count: number;
    mod?: string;
})[];`},{module:`blueprint`,name:`countRecipes`,kind:`function`,text:`What the machines make: the recipe, the machine and how many.`,code:`function countRecipes({ buildings }: Blueprint): {
    recipe: string;
    machine: string;
    count: number;
    clock?: number;
}[];`},{module:`blueprint`,name:`drawBlueprint`,kind:`function`,text:`Draw a blueprint in a model.`,code:`function drawBlueprint(model: Model, { buildings }: Blueprint): Drawn;`},{module:`blueprint`,name:`Drawn`,kind:`interface`,text:``,code:`interface Drawn {
    /** The group of each layer that has a building. A page can hide one with \`visible\`. */
    layers: Partial<Record<Layer, THREE.Object3D>>;
    /** The space that the buildings take. */
    size: THREE.Box3;
    /** The building that a line from the camera meets first. A layer that is hidden does not count. */
    pick(ray: THREE.Ray): Building | undefined;
    /** Mark the building that a person points at, or the one that they chose. Without a building, the mark goes away. */
    mark(how: "hover" | "chosen", building?: Building): void;
    /** The power lines that go through a building, each with the first building that is in its way. */
    crossings(): {
        wire: Building;
        building: Building;
    }[];
}`},{module:`blueprint`,name:`drawCopy`,kind:`function`,text:`Draw a blueprint in a group. at is the place of its middle on the ground.`,code:`function drawCopy(model: Model, parent: Group, blueprint: Blueprint, { at, style, against, runs, nameOf }?: CopyOptions & {
    at?: Vec3;
}): DrawnCopy;`},{module:`blueprint`,name:`upperFloor`,kind:`function`,text:`The height of the top of the upper floor, or nothing if the blueprint has only one floor.`,code:`function upperFloor({ buildings }: Blueprint): number | undefined;`},{module:`blueprint`,name:`CopyOptions`,kind:`interface`,text:``,code:`interface CopyOptions {
    /** How to draw a belt or a lift, and the mark of a pipe. Without it, each has the mark of the file, and a belt has items if the machines use it. */
    style?(line: Building): BeltStyle;
    /** If the fluid in a pipe goes against its path. The arrows on the pipes show the way. */
    against?(pipe: Building): boolean;
    /** The parts of a pipe, each in the direction of its fluid (pipeRuns). Without them, the pipe has one part, as against says. */
    runs?(pipe: Building): {
        path: Vec3[];
        moving: boolean;
    }[] | undefined;
    /** The name of a building for the legend. The belts and the pipes have theirs from the model. */
    nameOf?(building: Building): string | undefined;
}`},{module:`blueprint`,name:`DrawnCopy`,kind:`interface`,text:`The parts of a copy. Without an upper floor, all is in low.`,code:`interface DrawnCopy {
    /** What does not move: the parts between the decks. */
    whole: Group;
    low: Group;
    up: Group;
}`},{module:`blueprint`,name:`idleBelts`,kind:`function`,text:`The ids of the belts, the lifts, the splitters and the mergers that never carry an item, because of the recipes of the machines.
An example is the belt after a refinery that makes only a fluid. If the blueprint does not tell, such as for a machine without a
recipe, the belt is not in the list.`,code:`function idleBelts(buildings: Building[]): Set<string>;`},{module:`blueprint`,name:`chainPower`,kind:`function`,text:`The blueprint without its power poles: the power lines go from building to building instead. In the game this needs the research
Upgraded Power Connectors, which gives each building two connections. The buildings that were on the same poles become one line, with a
free connection at each of its two ends, for the next copy. Of all orders it takes one where the fewest power lines go through a building.

Buildings that were not on a pole stay as they are, and so do the poles that also power something else, such as a switch.`,code:`function chainPower<B extends Blueprint>(blueprint: B): B;`},{module:`blueprint`,name:`connectorsOf`,kind:`function`,text:`The places where belts and pipes join a type of building, measured in blueprints that the game saved.`,code:`function connectorsOf(type: string): Connector[];`},{module:`blueprint`,name:`Connector`,kind:`interface`,text:`A place where a belt or a pipe joins a building, as the building sees it.`,code:`interface Connector {
    name: string;
    pipe: boolean;
    at: Vec3;
    /** The direction out of the building. */
    way: Vec3;
}`},{module:`blueprint`,name:`canWrite`,kind:`const`,text:`Whether writeBlueprint knows how the game saves this type of building.`,code:`const canWrite: (type: string) => boolean;`},{module:`blueprint`,name:`iconOf`,kind:`const`,text:"The number of the icon of an item or a building, by its class, such as Desc_IronPlate or Build_StreetLight. It is for `icon` of a blueprint.",code:`const iconOf: (type: string) => number | undefined;`},{module:`blueprint`,name:`roundedSpline`,kind:`function`,text:`The curve of a belt along straight lines, with a round corner at each point between its ends. In the game, the smallest radius is 2 m.`,code:`function roundedSpline(corners: Vec3[], radius?: number): SplinePoint[];`},{module:`blueprint`,name:`usualPaint`,kind:`function`,text:`The paint that the game gives a new building. A save shows it: concrete has its own, and so do the floors, ramps and roofs of FICSIT, and
what belongs to pipes. All else has the usual orange, also the barriers.`,code:`function usualPaint(type: string): string;`},{module:`blueprint`,name:`writeBlueprint`,kind:`function`,text:`Write the two files of a blueprint for the game. The ends of the buildings say what is joined, and it is enough if one of the two ends does.

If the blueprint comes from a file, give the content of that .sbp file as \`original\`. Then each building that is still there keeps all that
the file says about it, also what this package does not know, such as the rules of a Smart Splitter. Its place, its recipe and its speed can
be new ones, and also its type, for example for a faster belt.
It throws a BlueprintError for a new building of a type that no measured blueprint had.`,code:`function writeBlueprint(blueprint: Blueprint, original?: ArrayBuffer): BlueprintFiles;`},{module:`blueprint`,name:`BlueprintFiles`,kind:`interface`,text:``,code:`interface BlueprintFiles {
    /** The content of the .sbp file: the buildings. */
    sbp: Uint8Array<ArrayBuffer>;
    /** The content of the .sbpcfg file: the description, the icon and its color. */
    sbpcfg: Uint8Array<ArrayBuffer>;
}`},{module:`blueprint`,name:`markOf`,kind:`const`,text:`The mark of a belt, a lift or a pipe, from its type.`,code:`const markOf: ({ type }: Pick<Building, "type">) => number;`},{module:`blueprint`,name:`upgraded`,kind:`function`,text:"The blueprint with faster belts, lifts and pipes: the least mark of each one, by its id. One that is faster in the file stays, unless they are exact.\nOlder: Use `withMarks` of a `Factory`.",code:`function upgraded(blueprint: Blueprint, marks: ReadonlyMap<string, number>, { exact }?: {
    exact?: boolean | undefined;
}): Blueprint;`},{module:`blueprint`,name:`withMark`,kind:`const`,text:`The type of a belt, a lift or a pipe with another mark. Any other type stays as it is.`,code:`const withMark: (type: string, mark: number) => string;`},{module:`blueprint`,name:`fromDrop`,kind:`function`,text:`The files of a drop. Call it in the event itself, because the browser takes the list away after it.`,code:`function fromDrop(data: DataTransfer): Promise<Added[]>;`},{module:`blueprint`,name:`fromInput`,kind:`const`,text:`The files that a person chose in a file input, one by one or as a whole folder.`,code:`const fromInput: (list: FileList) => Added[];`},{module:`blueprint`,name:`Added`,kind:`interface`,text:``,code:`interface Added {
    /** The folders and the name, such as blueprints/My Factory/Smelter.sbp. */
    path: string;
    file: File;
}`},{module:`plan`,name:`clashes`,kind:`function`,text:`What nobody can build. Lines that go on from each other, meet in a splitter or a merger, or join at a junction are right.`,code:`function clashes({ belts, pipes, splitters, junctions }: Lines): Clash[];`},{module:`plan`,name:`linesIn`,kind:`function`,text:`The belts, the lifts, the pipes, and the splitters and mergers of a blueprint.`,code:`function linesIn(buildings: Building[]): Required<Lines>;`},{module:`plan`,name:`Clash`,kind:`interface`,text:``,code:`interface Clash {
    what: "lifts" | "lift at a splitter" | "splitters" | "belt through a lift" | "belts" | "pipes" | "belt and pipe";
    at: Vec3;
}`},{module:`plan`,name:`Lines`,kind:`interface`,text:`Lines in the world. The points of a belt are on its top, those of a pipe in its middle, and a splitter or a merger has its place 1 m above its foot.`,code:`interface Lines {
    belts?: Vec3[][];
    pipes?: Vec3[][];
    splitters?: Vec3[];
    /** Where pipes meet. Without these, they can meet where one ends. */
    junctions?: Vec3[];
}`},{module:`plan`,name:`BELTS`,kind:`const`,text:`Items per minute on a belt or a lift, from Mk.1 to Mk.6.`,code:`const BELTS: number[];`},{module:`plan`,name:`LEAST_CLOCK`,kind:`const`,text:`The lowest clock speed, 1%.`,code:`const LEAST_CLOCK = 0.01;`},{module:`plan`,name:`MOST_CLOCK`,kind:`const`,text:`The highest clock speed, with three Power Shards. The lowest one is 1%.`,code:`const MOST_CLOCK = 2.5;`},{module:`plan`,name:`ORES`,kind:`const`,text:`What a miner takes from a node.`,code:`const ORES: string[];`},{module:`plan`,name:`PRESSURIZE`,kind:`const`,text:`What a Resource Well Pressurizer does. It only needs power, and its clock speed is the one of all extractors of its well.`,code:`const PRESSURIZE = "Extract FrackingSmasher";`},{module:`plan`,name:`PIPES`,kind:`const`,text:`m³ per minute in a pipe, Mk.1 and Mk.2.`,code:`const PIPES: number[];`},{module:`plan`,name:`PURITIES`,kind:`const`,text:`How much more or less than a normal node each purity gives.`,code:`const PURITIES: {
    impure: number;
    normal: number;
    pure: number;
};`},{module:`plan`,name:`RECIPES`,kind:`const`,text:`All recipes for machines, what the miners and the pumps do, and what the generators burn. The key is the class without _C, such as Recipe_IronPlate_C without its end.`,code:`const RECIPES: Record<string, Recipe>;`},{module:`plan`,name:`boostOf`,kind:`const`,text:`How much more a machine makes with some Somersloops: 2 is the double, with all of its slots full.`,code:`const boostOf: (type: string, somersloops: number) => number;`},{module:`plan`,name:`burning`,kind:`const`,text:`The recipe of a generator that burns a fuel.`,code:`const burning: (generator: string, fuel: string) => string;`},{module:`plan`,name:`extraction`,kind:`const`,text:`The recipe of a machine that takes an item from a node. Water from a pump has no purity, thus it is normal.`,code:`const extraction: (machine: string, item: string, purity?: Purity) => string;`},{module:`plan`,name:`generatorPower`,kind:`const`,text:`The power that a generator makes in MW. It grows evenly with the clock speed, and so does what it burns.`,code:`const generatorPower: (type: string, clock?: number) => number;`},{module:`plan`,name:`isFluid`,kind:`const`,text:`If an item is a fluid or a gas, so that it needs a pipe.`,code:`const isFluid: (item: string) => boolean;`},{module:`plan`,name:`isGenerator`,kind:`const`,text:`If a type of building makes power from a fuel.`,code:`const isGenerator: (type: string) => boolean;`},{module:`plan`,name:`isMachine`,kind:`const`,text:`If a type of building has recipes.`,code:`const isMachine: (type: string) => boolean;`},{module:`plan`,name:`itemName`,kind:`const`,text:`The name of an item, from its class without _C, such as Desc_IronPlate.`,code:`const itemName: (item: string) => string;`},{module:`plan`,name:`machinePower`,kind:`const`,text:`The power of a machine at 100%, in MW. The recipes of some machines have a power of their own (powerOf).`,code:`const machinePower: (machine: string) => number;`},{module:`plan`,name:`markFor`,kind:`const`,text:`The lowest mark that is fast enough. It is 0 if no belt or pipe is.`,code:`const markFor: (rate: number, fluid?: boolean) => number;`},{module:`plan`,name:`number`,kind:`const`,text:`A number as the apps write it: two digits after the point if it is small, and none if it is large.`,code:`const number: (v: number) => string;`},{module:`plan`,name:`perMinute`,kind:`const`,text:`A rate as text, such as 30/min or 30 m³/min.`,code:`const perMinute: (rate: number, fluid: boolean) => string;`},{module:`plan`,name:`powerAt`,kind:`const`,text:`The power of a machine at a clock speed, from its power at 100%.`,code:`const powerAt: (mw: number, clock: number, exponent?: number) => number;`},{module:`plan`,name:`powerOf`,kind:`function`,text:`The power that one machine needs in MW. A generator needs none. boost is what Somersloops do: 2 is the double output for four times the power.`,code:`function powerOf(recipe: Recipe, clock?: number, boost?: number): number;`},{module:`plan`,name:`rateText`,kind:`const`,text:`The rate of an item as text, with the unit that fits it.`,code:`const rateText: (item: string, rate: number) => string;`},{module:`plan`,name:`ratesOf`,kind:`function`,text:`What a recipe takes and makes in a minute, at a clock speed and with Somersloops.`,code:`function ratesOf({ time, in: needs, out }: Recipe, clock?: number, boost?: number): {
    in: [item: string, perMinute: number][];
    out: [item: string, perMinute: number][];
};`},{module:`plan`,name:`recipesOf`,kind:`function`,text:`What a machine or a generator can be set to: the keys of its recipes in RECIPES, by name, with the alternate ones last.`,code:`function recipesOf(type: string): string[];`},{module:`plan`,name:`shardsFor`,kind:`const`,text:`The Power Shards that a clock speed needs.`,code:`const shardsFor: (clock: number) => number;`},{module:`plan`,name:`sinkPoints`,kind:`const`,text:`The points for one of an item in an AWESOME Sink. It is 0 if the sink does not take it: a fluid, or a few items such as Uranium Waste.`,code:`const sinkPoints: (item: string) => number;`},{module:`plan`,name:`somersloopSlots`,kind:`const`,text:`The number of Somersloops that fit in a type of machine.`,code:`const somersloopSlots: (type: string) => number;`},{module:`plan`,name:`unit`,kind:`const`,text:`The unit of a rate: /min for items, and m³/min for a fluid.`,code:`const unit: (item: string) => " m³/min" | "/min";`},{module:`plan`,name:`SINK_POWER`,kind:`const`,text:`The power of an AWESOME Sink in MW, while it works.`,code:`const SINK_POWER = 30;`},{module:`plan`,name:`Purity`,kind:`type`,text:``,code:`type Purity = keyof typeof PURITIES;`},{module:`plan`,name:`Recipe`,kind:`interface`,text:``,code:`interface Recipe {
    name: string;
    /** The class of the machine without Build_ and _C, such as ConstructorMk1. */
    machine: string;
    /** The seconds for one round. */
    time: number;
    in: [item: string, count: number][];
    out: [item: string, count: number][];
    /** The power in MW, only if it is different from the power of the machine. */
    mw?: number;
}`},{module:`plan`,name:`Limit`,kind:`interface`,text:``,code:`interface Limit {
    /** The part of the time that the machine works, from 0 to 1. The game shows it in percent. */
    efficiency: number;
    /** The item that it waits for, or the one that has no place to go. */
    item: string;
    waits: boolean;
}`},{module:`plan`,name:`flowsOf`,kind:`const`,text:"How much goes through each belt, lift and pipe in a minute, by the id of the building. In a pipe, a number below 0 goes against its path.\nWhat flows in at a splitter or a junction flows out of it again, so the machines and the free ends give all numbers. A line is not in the\nlist if that is not enough, such as in a loop.\n\nitemAt tells what comes in at a port. It is only needed for a machine with more than one belt, because the file does not say which item is on which.\nOlder: Use `ratesWith` of the `analysis` of a `Factory`.",code:`const flowsOf: (blueprint: Blueprint, itemAt?: (port: Port) => string | undefined, piece?: Piece) => Map<string, number>;`},{module:`plan`,name:`itemsOf`,kind:`function`,text:`The items on each belt, lift and pipe, by the id of the building. More than one can be on the same belt. itemAt tells what comes in at a port.`,code:`function itemsOf(blueprint: Blueprint, itemAt: (port: Port) => string | undefined, { ports }?: Piece): Map<string, string[]>;`},{module:`plan`,name:`lanesOf`,kind:`function`,text:"The belts and the pipes that go straight through a blueprint, one lane for each opening.\nOlder: Use `Factory.fromBlueprint(blueprint).analysis.lanes`.",code:`function lanesOf(blueprint: Blueprint, ports?: Port[]): Lane[];`},{module:`plan`,name:`Branch`,kind:`interface`,text:`The flow at one place where a belt or a pipe joins a building.`,code:`interface Branch {
    /** The name of the end, as in the file. */
    end: string;
    out: boolean;
    /** Items or m³ in a minute. It is not there if the machines do not tell. */
    perMinute?: number;
    pipe: boolean;
    /** The items that can be there. */
    items: string[];
    /** Where it is on a splitter or a merger, as a person sees it who looks the way that the belt goes. */
    side?: "left" | "center" | "right";
    /** The id of the building where the belts or the pipes come from or lead to. Without it, they leave the blueprint. */
    to?: string;
}`},{module:`plan`,name:`Lane`,kind:`interface`,text:``,code:`interface Lane {
    port: Port;
    /** The exact place of its opening. A port that is a splitter without a belt has only its middle. */
    at: Vec3;
    /** The ids of the belts, the lifts and the pipes in it. All of them need the same mark, because in a row they carry what the other copies use. */
    lines: Set<string>;
    /** The ids of its splitters, mergers and junctions. */
    joints: Set<string>;
    /** Where it can go on to the next copy of a row: the free end behind its last splitter, merger or junction. */
    next?: Vec3;
}`},{module:`plan`,name:`pieceOf`,kind:`function`,text:"What a blueprint needs and makes, and where. The first item of each opening is the one that its belts are made for.\nOlder: Use `Factory.fromBlueprint(blueprint).analysis.piece`.",code:`function pieceOf(blueprint: Blueprint): Piece;`},{module:`plan`,name:`canSet`,kind:`const`,text:`If a person can set the recipe and the clock speed of a building.`,code:`const canSet: (b: Building) => boolean;`},{module:`plan`,name:`mostSpeed`,kind:`function`,text:"How much faster than now the whole blueprint can run, if all its machines get a higher clock speed: until one of them is at 250%, or until the fastest belt or pipe is full.\nOlder: Use `Factory.fromBlueprint(blueprint).analysis.mostSpeed`.",code:`function mostSpeed(blueprint: Blueprint, { piece, flows }?: Pick<Numbers, "piece" | "flows">): number;`},{module:`plan`,name:`numbersOf`,kind:`function`,text:"All that a page can show about one blueprint: what goes in and out, what each line carries, the power, and what is wrong.\nOlder: Use `Factory.fromBlueprint(blueprint).analysis`.",code:`function numbersOf(blueprint: Blueprint, piece?: Piece): Numbers;`},{module:`plan`,name:`somersloopsOf`,kind:`const`,text:`The number of Somersloops in a machine.`,code:`const somersloopsOf: (b: Building) => number;`},{module:`plan`,name:`withSettings`,kind:`function`,text:"The blueprint with other settings, by the id of the building. The first blueprint does not change.\nOlder: Use `withSettings` of a `Factory`.",code:`function withSettings(blueprint: Blueprint, settings: ReadonlyMap<string, Setting>): Blueprint;`},{module:`plan`,name:`Flow`,kind:`interface`,text:`What goes through a belt, a lift or a pipe.`,code:`interface Flow {
    /** Items or m³ in a minute. In a pipe, a number below 0 goes against its path. */
    perMinute: number;
    /** The items, if the machines tell. More than one can be on a belt. */
    items: string[];
    /** The most that it can carry. */
    most: number;
}`},{module:`plan`,name:`Numbers`,kind:`interface`,text:``,code:`interface Numbers {
    /** What goes in and out, and the machines. */
    piece: Piece;
    /** By the id of the belt, the lift or the pipe. A line is not in the list if the machines do not tell what it carries. */
    flows: Map<string, Flow>;
    /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink, by its id. */
    branches: Map<string, Branch[]>;
    /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
    power: {
        consumption: number;
        maxConsumption: number;
        production: number;
    };
    /** What a person should know: the notes of the piece, and the belts and the pipes that are too slow. */
    notes: string[];
}`},{module:`plan`,name:`Setting`,kind:`interface`,text:`What a person can set on a machine or a generator. What is not here stays as it is in the file.`,code:`interface Setting {
    /** The key of the recipe in RECIPES (recipesOf). For a generator, it is what it burns. */
    recipe?: string;
    /** The clock speed: 1 is 100%. It stays between 1% and 250%, as in the game. */
    clock?: number;
    /** The number of Somersloops. */
    somersloops?: number;
}`},{module:`plan`,name:`mostPower`,kind:`const`,text:`The most power that it needs at once, when no machine waits.`,code:`const mostPower: (piece: Pick<Piece, "machines" | "sinks" | "other">) => number;`},{module:`plan`,name:`piecePower`,kind:`const`,text:`The power that a piece needs in MW, without what its generators make. run is how fast it works: 1 is the speed of the blueprint.`,code:`const piecePower: ({ machines, sinks, other }: Pick<Piece, "machines" | "sinks" | "other">, run?: number) => number;`},{module:`plan`,name:`pieceShards`,kind:`const`,text:`The Power Shards that all its machines need. run is how fast it works: 1 is the speed of the blueprint. The extractors of a well need none, because its pressurizer has them.`,code:`const pieceShards: ({ machines }: Pick<Piece, "machines">, run?: number) => number;`},{module:`plan`,name:`MachineGroup`,kind:`interface`,text:``,code:`interface MachineGroup {
    recipe: string;
    count: number;
    clock: number;
    boost: number;
    /** The part of the time that they work. It is below 1 if they wait for parts, or if their product has no place to go. */
    efficiency: number;
}`},{module:`plan`,name:`Piece`,kind:`interface`,text:``,code:`interface Piece {
    machines: MachineGroup[];
    /** Items per minute at the speed of the blueprint: above 0 is what it makes, and below 0 is what it needs. What it uses or sinks itself does not count. */
    net: Record<string, number>;
    ports: Port[];
    /** The number of AWESOME Sinks. */
    sinks: number;
    /** What its own machines send to them in a minute. */
    sunk: Record<string, number>;
    /** The machines that work less than their clock speed permits, by the id of the building. */
    limits: Map<string, Limit>;
    /** What each building takes, makes and needs, by its id. */
    works: Map<string, Work>;
    /** The power that its generators make, in MW. */
    production: number;
    /** The power of all that is not a machine or a sink, such as pumps and lights, in MW. */
    other: number;
    /** The corners of the space that it takes. */
    min: Vec3;
    max: Vec3;
    /** The corners of its buildings alone, without the rest of the foundations below them. Two blueprints can share a foundation. */
    tight: {
        min: Vec3;
        max: Vec3;
    };
    /** The thickness of the floor that its machines need below them, if it is not in the blueprint. If it is, this is 0. */
    slab: number;
    /** What the plan leaves out, for the person. */
    notes: string[];
}`},{module:`plan`,name:`Port`,kind:`interface`,text:``,code:`interface Port {
    /** It is the same each time for the same blueprint. */
    id: string;
    out: boolean;
    pipe: boolean;
    /** The place in the blueprint. */
    at: Vec3;
    /** The building with this opening, and the name of its end. The ids change when the game saves the blueprint again. */
    end: [id: string, name: string];
    /** What can go through it. A belt takes everything, thus a port that feeds a machine with two parts has both. An empty list is anything. The first one is what its belts are made for. */
    items: string[];
    /** The most that its belt or pipe can carry in a minute. */
    most: number;
    /** An input whose items can also come in at the other end of its lane, if a person turns its splitters (withTurnedLanes of a Factory). */
    turns?: boolean;
    /** It goes only to an AWESOME Sink, thus it takes everything that has points. */
    sink?: boolean;
    /** With sink: it takes all parts, also those without points, such as a container in a plan. */
    stores?: boolean;
    /** It is a machine or a splitter without a belt, thus the place is not exact. */
    bare?: boolean;
}`},{module:`plan`,name:`copiesOf`,kind:`function`,text:`The copies to build for a run, and the speed of each. clock is the highest speed that they may have: with 2 for 200%, half as many are enough.
have is how many copies there are: all of them work, and share the run. The solution of a Network has this for each of its nodes (copies).`,code:`function copiesOf(run: number, { clock, have }?: {
    clock?: number;
    have?: number;
}): {
    copies: number;
    speed: number;
};`},{module:`plan`,name:`shortfalls`,kind:`function`,text:"Which limits hold the goals back, and what they would have to be. solution is what solve gives for the same plan. A goal that fails without a limit is not in the list.\nOlder: Use `shortfalls` of a `Network`, or of its solution.",code:`function shortfalls(stops: Stop[], links: Link[], { reached }: Pick<Solution, "reached">, caps?: Cap[], mixes?: Mix[]): Shortfall[];`},{module:`plan`,name:`solve`,kind:`function`,text:`If the plan has goals, it makes as much of them as its limits permit, with the fewest copies. If it has no goal, all copies with a limit
run as fast as the others can keep up. An input with a connection takes all from its connections. An input without one takes it from outside.
A connection to an AWESOME Sink carries only what is left when all others have their part. Thus a sink changes nothing else in the plan.
A mix is always kept, also if the plan then makes less.
A goal with most that no limit holds back has a free size: it is rate, or more if a stop before it is then full. A stop with a limit can be
such a stop too, if others make the same item without a limit. A cap works as a limit: the plan never passes it, and uses all of it if it can.
last has lists of connections, by their ids, that carry only what the others can't bring, such as the inputs of a Priority Merger with a low
priority. The first list carries the least. The size of the goals does not depend on it.
Older: Use \`solve\` of a \`Network\`.`,code:`function solve(stops: Stop[], links: Link[], caps?: Cap[], mixes?: Mix[], last?: string[][]): Solution;`},{module:`plan`,name:`throughCap`,kind:`const`,text:"How much goes through a cap in a minute.\nOlder: Use `through` of the solution of a `Network`.",code:`const throughCap: ({ links, rest }: Cap, { flows, needs, spare }: Pick<Solution, "flows" | "needs" | "spare">) => number;`},{module:`plan`,name:`Cap`,kind:`interface`,text:`The most of an item that some connections carry together, such as all that comes into a part of the factory.`,code:`interface Cap {
    id: string;
    /** In a minute. */
    rate: number;
    /** The connections, by their ids. */
    links: string[];
    /** Also what these stops take from outside the plan, or have left of the item. */
    rest?: {
        stop: string;
        item: string;
    }[];
}`},{module:`plan`,name:`Goal`,kind:`interface`,text:``,code:`interface Goal {
    item: string;
    /** In a minute. */
    rate: number;
    /** As much as the limits of the plan permit, after all goals without this have their part. If no limit holds it back, it is rate. */
    most?: boolean;
}`},{module:`plan`,name:`Link`,kind:`interface`,text:``,code:`interface Link {
    id: string;
    from: string;
    to: string;
    item: string;
    /** What it brings goes in before the rest, such as water that comes back. */
    first?: boolean;
}`},{module:`plan`,name:`Mix`,kind:`interface`,text:`How several sources share what one input takes: each part brings the same share of it, also when the input takes more.`,code:`interface Mix {
    /** The connections of each part, by their ids, and its share: 0.25 is a quarter. All shares together are 1. */
    parts: {
        links: string[];
        share: number;
    }[];
}`},{module:`plan`,name:`Shortfall`,kind:`interface`,text:`A goal that the plan does not reach, because some stops need more copies than their limits permit.`,code:`interface Shortfall {
    /** The stop with the goal. */
    id: string;
    /** The stops and the caps that hold it back, with how much of each the whole goal needs. It can be the stop itself. For a cap, run is what goes through it in a minute. */
    by: {
        id: string;
        run: number;
    }[];
}`},{module:`plan`,name:`Solution`,kind:`interface`,text:``,code:`interface Solution {
    /** How much of each blueprint works: 1.5 is one and a half copies. */
    runs: Record<string, number>;
    /** What each connection carries in a minute. */
    flows: Record<string, number>;
    /** What each blueprint takes from outside the plan. */
    needs: Record<string, Record<string, number>>;
    /** What is left of each item that a blueprint makes. */
    spare: Record<string, Record<string, number>>;
    /** The part of each goal that the plan makes: 1 is all of it. */
    reached: Record<string, number>;
    /** For each goal with most that a limit holds back: how much it makes in a minute. */
    most: Record<string, number>;
    /** For each goal with a free size: the stop or the cap whose clock speed or limit decides it. Without one, it makes its rate. */
    grown: Record<string, string>;
}`},{module:`plan`,name:`Stop`,kind:`interface`,text:``,code:`interface Stop {
    id: string;
    piece: Pick<Piece, "net"> & Partial<Pick<Piece, "ports">>;
    /** The most copies. Without it, the plan takes as many as it needs. */
    limit?: number;
    /**
     * How much one copy does at the clock speed that a person set: 2 for 200%. If no limit holds the goals with most behind it back, they get
     * the size where all copies of it are at that speed: at least one, and as many whole copies as are the nearest to what one copy of the ends needs.
     */
    full?: number;
    /** What must be left of an item after the connections took their part, in a minute. */
    goal?: Goal;
    /** Items that also come from outside if the connections do not bring enough, such as fresh water beside water that goes around. */
    open?: string[];
    /**
     * Items that stop it when they have no place to go, because it makes something else too. If the goals permit, it makes no more of them than its
     * connections take: a refinery does not grow for its byproduct if another stop can bring the rest of that.
     */
    stuck?: string[];
}`},{module:`plan`,name:`Stack`,kind:`class`,text:`Copies of one blueprint in rows, columns and floors, and the lines that join them.`,code:`class Stack<P extends Opening = Port> {
    readonly piece: Stackable<P>;
    readonly rows: number;
    readonly columns: number;
    readonly floors: number;
    /** The rows of all floors together. The last one can be shorter. */
    readonly lines: number;
    readonly floorHeight: number;
    constructor(piece: Stackable<P>, { copies, rows, floors, at, turns, back, floorHeight, most }: StackOptions);
    /** Where a copy stands. The rows fill up one after the other, and then the floors. */
    spot(copy: number): Spot;
    /** How many copies of its row use the lane of an opening in this copy: itself, and those behind it. All go through the copy at the opening of the row. */
    carries(port: P, copy: number): number;
    /**
     * The belts and the pipes between the copies of each row, from the lanes of the blueprint (lanesOf, with the ports of the piece). A lane that
     * does not go straight through the blueprint has none.
     */
    joins(lanes: (Pick<Lane, "at" | "next"> & {
        port: P;
    })[]): Join<P>[];
    /** The place of a point of a copy in the world. */
    toWorld([x, y, z]: Vec3, [column, row, floor]?: Spot): Vec3;
    /** The space of the blueprints and their floors, without the lines. */
    get solid(): {
        min: Vec3;
        max: Vec3;
    };
    /** The space that nothing else can stand in: the buildings alone, or all of the space if lines go around the copies. */
    get built(): {
        min: Vec3;
        max: Vec3;
    };
    /** The space that the copies take, with the lines that join them. */
    get space(): {
        min: Vec3;
        max: Vec3;
    };
    /** All places where something from outside joins the stack: one for each belt or pipe that the opening needs. */
    gates(port: P): Gate[];
    /** The first of these places. It is the only one if one belt or pipe can carry everything. */
    gate(port: P): Gate;
    /**
     * Where the pipe of a copy joins the other rows and floors inside the blueprints, for pipeRuns. For an output, read it the other way: the
     * items go out where copies is below 0. What it does not name goes on to the next copies of the row. Only the copy at the opening of its
     * row has any.
     */
    taps(port: P, copy: number): Tap[];
    /**
     * The lines from the openings of the stack to its rows and floors: along the rows, and up at the first row. A pipe goes through the
     * blueprints where it can.
     */
    get feeds(): Feed<P>[];
}`},{module:`plan`,name:`canHaveRows`,kind:`const`,text:`If the copies can stand in more than one row. Not if an opening is at the side where the next row is.`,code:`const canHaveRows: (piece: Stackable<Opening>) => boolean;`},{module:`plan`,name:`Feed`,kind:`interface`,text:`The lines of one opening in a stack, in the direction in which the items go. An opening has more than one feed if one line cannot carry everything.`,code:`interface Feed<P extends Opening = Port> {
    port: P;
    /** share is how much of all goes through this part. */
    parts: {
        path: Vec3[];
        share: number;
    }[];
    /** Where a splitter, a merger or a junction is. */
    joints: Vec3[];
    /** The middle of each hole that a pipe needs in a floor, and how thick the floor is. */
    holes: {
        at: Vec3;
        thickness: number;
    }[];
    /** How the line in front of the stack is built: how far it is above the opening and to its side, how many rows it serves, and how many times it goes up. A feed inside the blueprints has none. */
    line?: {
        raise: number;
        aside: number;
        rows: number;
        up: number;
        beside?: number;
    };
}`},{module:`plan`,name:`Gate`,kind:`interface`,text:`An opening in the world. out is the direction away from the blueprint.`,code:`interface Gate {
    at: Vec3;
    out: Vec2;
    /** How many copies get their items through it. */
    copies: number;
}`},{module:`plan`,name:`Join`,kind:`interface`,text:`A belt or a pipe from one copy of a row to the one beside it, in the direction of the items.`,code:`interface Join<P extends Opening = Port> {
    port: P;
    path: [from: Vec3, to: Vec3];
    /** The number of the first of the two copies. The other one is the next. */
    copy: number;
    /** How many copies get their items through it, or send them. */
    copies: number;
}`},{module:`plan`,name:`Opening`,kind:`type`,text:`What a stack needs to know about an opening of a blueprint.`,code:`type Opening = Pick<Port, "id" | "out" | "pipe" | "at"> & {
    /** The ways of its pipe through the blueprint (throughOf). With these, the copies join inside, and not in front of the stack. */
    through?: Through;
};`},{module:`plan`,name:`Spot`,kind:`type`,text:`Where a copy stands. The columns are along x of the blueprint, and the rows along z.`,code:`type Spot = [column: number, row: number, floor: number];`},{module:`plan`,name:`StackOptions`,kind:`interface`,text:``,code:`interface StackOptions {
    copies: number;
    /** The most rows and floors. A stack has fewer if there are not enough copies. The columns follow from the copies. */
    rows?: number;
    floors?: number;
    /** The middle of the first copy on the ground, and its height. */
    at?: Vec3;
    /** Quarter turns. */
    turns?: number;
    /** The row uses its openings at the other end: all of them, or only those with these ids. The blueprint must have a lane that can go both ways there. */
    back?: boolean | readonly string[];
    /** From one floor to the next. The usual one is the height of the blueprint and of the floor below it, on the height grid of the game. */
    floorHeight?: number;
    /** How many copies one belt or one pipe can serve, by the id of the opening. With more copies, the stack has more lines, each for some of the rows and floors. */
    most?: Record<string, number>;
}`},{module:`plan`,name:`Stackable`,kind:`interface`,text:`What a stack needs to know about a blueprint. A Piece has all of it.`,code:`interface Stackable<P extends Opening = Port> {
    ports: P[];
    min: Vec3;
    max: Vec3;
    /** The corners of its buildings alone, if they are smaller. */
    tight?: {
        min: Vec3;
        max: Vec3;
    };
    /** The thickness of the floor below each copy, if it is not in the blueprint. Then the copies stand that much higher. */
    slab?: number;
}`},{module:`plan`,name:`Tap`,kind:`interface`,text:`A place where the pipe of a copy joins others or the outside. copies is how many get their items through it from this copy. It is below 0
where the items of this copy come in.`,code:`interface Tap {
    /** A place in the blueprint. Without one, it is the opening. */
    at?: Vec3;
    copies: number;
}`},{module:`plan`,name:`turnLanes`,kind:`function`,text:"The blueprint with these lanes the other way round. All ids stay the same.\nOlder: Use `withTurnedLanes` of a `Factory`.",code:`function turnLanes(blueprint: Blueprint, lanes: Pick<Lane, "lines" | "joints">[]): Blueprint;`},{module:`plan`,name:`throughOf`,kind:`function`,text:"The ways of each pipe through a blueprint, by the id of its port. A pipe that has no room for one is not in it, or has only the other one.\nOlder: Use `Factory.fromBlueprint(blueprint).analysis.through`.",code:`function throughOf(blueprint: Blueprint, ports?: Port[]): Map<string, Through>;`},{module:`plan`,name:`Through`,kind:`interface`,text:`The ways of one pipe through its blueprint. All places are those of the blueprint.`,code:`interface Through {
    /** To the next row, along z: from a junction of this copy to a junction of the next one, where both have a free arm. */
    row?: {
        from: Vec3;
        to: Vec3;
    };
    /** To the next floor, straight up from a point of a pipe to the same point of the copy above. thickness is that of the floor, which needs a hole there. */
    floor?: {
        at: Vec3;
        thickness: number;
    };
}`},{module:`plan`,name:`routesOf`,kind:`function`,text:"The rules of Smart Splitters do not count, thus a route can be one that they stop.\nOlder: Use `Factory.fromBlueprint(blueprint).analysis.routes`.",code:`function routesOf(blueprint: Blueprint, { ports, net }?: Pick<Piece, "ports" | "net">): Route[];`},{module:`plan`,name:`Route`,kind:`interface`,text:`The way of an item from one machine to another. Belts, splitters, junctions and containers only pass it on, so they are not in it.`,code:`interface Route {
    /** The id of the machine that makes it. Without one, it comes from outside the blueprint. */
    from?: string;
    /** The id of the machine or the AWESOME Sink that takes it. Without one, it leaves the blueprint. */
    to?: string;
    item: string;
}`},{module:`plan`,name:`platesOf`,kind:`function`,text:"Belts that only pass on to each other have one plate together. A thing that carries and makes nothing has none, such as a light: the power is not on the plates.\nOlder: Use `Factory.fromBlueprint(blueprint).analysis.plates`.",code:`function platesOf({ buildings }: Blueprint, { flows, piece }: Pick<Numbers, "flows" | "piece">): Plate[];`},{module:`plan`,name:`Plate`,kind:`interface`,text:``,code:`interface Plate {
    /** The building that it is about. For a line of belts, it is the one in the middle. */
    id: string;
    layer: Layer;
    lines: string[];
    /** The place that it points to. */
    at: Vec3;
    /** How long or wide the thing is, in meters. */
    size: number;
    /** Which plates get their places first: 0 is a building, and 1 is a belt or a pipe. */
    rank: number;
    /** A belt is too slow, or a machine waits or stops at times. */
    wrong: boolean;
}`},{module:`plan`,name:`Work`,kind:`interface`,text:``,code:`interface Work {
    /** What it takes and makes in a minute: the keys of the items. A machine that waits moves less than at its full speed. */
    in: [item: string, perMinute: number][];
    out: [item: string, perMinute: number][];
    /** The part of the time that it works, from 0 to 1. */
    efficiency: number;
    /** The power in MW, on average: what it needs, and what a generator makes. */
    consumption: number;
    production: number;
}`},{module:`plan`,name:`pipeRuns`,kind:`function`,text:`The parts of each pipe of a lane, by the id of the pipe. flows is what flowsOf gives for the blueprint, and taps are the places where the
copy joins the others (Stack.taps). There is no answer for pipes in a loop.`,code:`function pipeRuns({ buildings }: Blueprint, { port, at, next }: Lane, flows: Map<string, number>, taps: Tap[]): Map<string, PipeRun[]> | undefined;`},{module:`plan`,name:`PipeRun`,kind:`interface`,text:`A straight part of a pipe, in the direction of the fluid. Without flow, moving is false.`,code:`interface PipeRun {
    path: [Vec3, Vec3];
    moving: boolean;
}`},{module:`plan`,name:`wiringOf`,kind:`function`,text:`What one line needs, such as "3 splitters, 4 m above the openings, with a 4 m lift down to each row".`,code:`function wiringOf({ port, line }: Pick<Feed<Opening>, "port" | "line">, floorHeight: number): string;`},{module:`plan`,name:`wiringSteps`,kind:`function`,text:`The steps for all lines in front of a stack. Without such lines, there are none.`,code:`function wiringSteps(stack: Pick<Stack<Opening>, "feeds" | "rows" | "floors">): string[];`},{module:`plan`,name:`hasPlan`,kind:`const`,text:`If the part of an address after the # has a plan in it.`,code:`const hasPlan: (hash: string) => boolean;`},{module:`plan`,name:`linkTo`,kind:`function`,text:`page is the address of Composer.`,code:`function linkTo(page: string, { name, text }: SharedPlan): Promise<string>;`},{module:`plan`,name:`planIn`,kind:`function`,text:`The plan in the part of an address after the #. It fails if a part of the link is gone.`,code:`function planIn(hash: string): Promise<SharedPlan>;`},{module:`plan`,name:`SharedPlan`,kind:`interface`,text:`A plan as Composer saves it in a file.`,code:`interface SharedPlan {
    name: string;
    /** The JSON of the file. */
    text: string;
}`}],sm=/(?<comment>\/\*[\s\S]*?\*\/|\/\/.*)|(?<string>"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(?<word>[A-Za-z_$][\w$]*)|(?<number>\b\d[\d.]*)/g,cm=new Set(`abstract as async await boolean break class const continue declare default else export extends false for from function get if import in interface keyof let new null number object of private readonly return string true type typeof undefined unknown void while`.split(` `));function lm(e,t){let n=[],r=0,i=(e,t,r)=>{let i=document.createElement(e);i.textContent=t;for(let[e,t]of Object.entries(r))i.setAttribute(e,t);n.push(i)};for(let{0:a,index:o,groups:s}of e.matchAll(sm)){n.push(e.slice(r,o)),r=o+a.length;let{comment:c,string:l,word:u}=s,d=u&&e[o-1]!==`.`&&!/^\??:/.test(e.slice(r))?t(u):void 0;c?i(`span`,a,{class:`t-comment`}):l?i(`span`,a,{class:`t-string`}):d?i(`a`,a,{href:d}):u&&cm.has(u)?i(`span`,a,{class:`t-keyword`}):n.push(a)}return n.push(e.slice(r)),n}function um(e,t=``){if(typeof e==`number`)return String(+e.toFixed(2));if(typeof e==`string`)return JSON.stringify(e);if(e instanceof Map)return`Map ${um(Object.fromEntries(e),t)}`;if(typeof e!=`object`||!e)return String(e);let n=Array.isArray(e),r=n?e.map(e=>um(e,t+`  `)):Object.entries(e).filter(([,e])=>e!==void 0).map(([e,n])=>`${/^[\w$]+$/.test(e)?e:JSON.stringify(e)}: ${um(n,t+`  `)}`),[i,a]=n?`[]`:`{}`;if(!r.length)return i+a;let o=r.join(`, `);return t.length+o.length<70&&!o.includes(`
`)?n?`[${o}]`:`{ ${o} }`:`${i}
${r.map(e=>`${t}  ${e},
`).join(``)}${t}${a}`}function dm(e,t,{chained:n}){let r=n?function(e){let{buildings:t}=e,n=new Map(t.map(e=>[e.id,e])),r=t.filter(e=>e.wire?.every(e=>n.has(e))),i=new Map;for(let[e,t]of r.map(e=>e.wire))i.set(e,[...i.get(e)??[],t]),i.set(t,[...i.get(t)??[],e]);let a=new Set,o=[],s=new Set;for(let e of t.filter(cl)){if(s.has(e.id)||!i.has(e.id))continue;let t=new Set([e.id]);for(let e of t)i.get(e).forEach(e=>t.add(e));t.forEach(e=>s.add(e));let c=[...t].map(e=>n.get(e)),l=c.filter(e=>!cl(e));if(l.length&&!l.some(e=>ll(e)||l.length>1&&!eo(e.type).length)){o.push(l);for(let e of[...c.filter(cl),...r.filter(e=>t.has(e.wire[0]))])a.add(e)}}if(!o.length)return e;let c={...e,buildings:t.filter(e=>!a.has(e))},l=o.map(e=>e.map((t,n)=>e.map((e,r)=>n<r?function(e,t){let n=[e,t].map(e=>A(e,eo(e.type)[0]));return{id:`PowerLine ${e.id} ${t.id}`,type:`PowerLine`,position:n[1],rotation:[0,0,0,1],scale:[1,1,1],wire:[e.id,t.id],line:n}}(t,e):void 0))),u=function(e,t){let n={root:new lo,belt:(e,t)=>on(e,{points:t,material:M.path}),lift:(e,{bottom:t,top:n})=>N(e,{size:[2,n-t,2],at:[0,(n+t)/2,0],material:M.path}),flow:()=>{}};return new Set(O(n,{...e,buildings:[...e.buildings,...t]}).crossings().map(({wire:e})=>e))}(c,l.flat(2).filter(e=>e!==void 0)),d=l.flatMap(e=>{let t=(t,n)=>e[Math.min(t,n)][Math.max(t,n)],n=function(e,t){let n=e=>e.slice(1).reduce((n,r,i)=>n+t(e[i],r),0),r=Array.from({length:e},(e,t)=>t),i=t=>{let r=t;for(let t=!0;t;){t=!1;for(let i=0;i<e-1;i++)for(let a=i+1;a<e;a++){let e=[...r.slice(0,i),...r.slice(i,a+1).reverse(),...r.slice(a+1)];n(e)<n(r)-1e-6&&([r,t]=[e,!0])}}return r};return r.map(e=>{let n=[e],a=r.filter(t=>t!==e);for(;a.length;)a.sort((e,r)=>t(n.at(-1),e)-t(n.at(-1),r)),n.push(a.shift());return i(n)}).reduce((e,t)=>n(t)<n(e)-1e-6?t:e,r)}(e.length,(e,n)=>{let r=t(e,n),[i,a]=r.line;return Math.hypot(...i.map((e,t)=>e-a[t]))+(u.has(r)?ul:0)});return n.slice(1).map((e,r)=>t(n[r],e))});return{...c,buildings:[...c.buildings,...d]}}(t):t,i=O(e,r);return{power:nr(r).filter(e=>e.layer===`power`).map(e=>`${e.count} × ${e.name}`),"lines through a building":i.crossings().length}}var eh=class{factory;known=new Map;constructor(e){this.factory=e}once(e,t){return this.known.has(e)||this.known.set(e,t()),this.known.get(e)}get blueprint(){return this.factory.toBlueprint()}get numbers(){return this.once(`numbers`,()=>ai(this.blueprint,this.piece))}get piece(){return this.once(`piece`,()=>so(this.blueprint))}get net(){return this.piece.net}get ports(){return this.piece.ports}get machines(){return this.piece.machines}get works(){return this.piece.works}get flows(){return this.numbers.flows}ratesWith(e=()=>void 0){let t=new Map(this.ports.map(t=>[t.id,e(t)]));return this.once(`rates ${JSON.stringify([...t.values()])}`,()=>ta(this.blueprint,e=>t.get(e.id)))}get branches(){return this.numbers.branches}get power(){return this.numbers.power}get notes(){return this.numbers.notes}get routes(){return this.once(`routes`,()=>sp(this.blueprint,this.piece))}get lanes(){return this.once(`lanes`,()=>ns(this.blueprint,this.ports))}lanesAt(e){return ns(this.blueprint,e)}get through(){return this.once(`through`,()=>ip(this.blueprint,this.ports))}get plates(){return this.once(`plates`,()=>uo(this.blueprint,this.numbers))}get clashes(){return this.once(`clashes`,()=>td(function(e){let t={belts:[],pipes:[],splitters:[],junctions:[]};for(let n of e)n.path?(/^Pipeline/.test(n.type)?t.pipes:/^Conveyor/.test(n.type)?t.belts:[]).push(n.path.map(e=>A(n,e))):n.top&&/^ConveyorLift/.test(n.type)?t.belts.push([A(n,[0,0,0]),A(n,n.top)]):/^ConveyorAttachment/.test(n.type)?t.splitters.push(n.position):/^PipelineJunction/.test(n.type)&&t.junctions.push(n.position);return t}(this.blueprint.buildings)))}get mostSpeed(){return this.once(`mostSpeed`,()=>io(this.blueprint,this.numbers))}get grids(){return this.once(`grids`,()=>this.factory.flat.power.groups.map(e=>{let t=e.flatMap(({id:e})=>this.works.get(e)??[]);return{buildings:e.map(({id:e})=>e),consumption:t.reduce((e,t)=>e+t.consumption,0),production:t.reduce((e,t)=>e+t.production,0)}}))}describe(e){return di(e,this.blueprint,this.numbers)}},th=`Power`,nh=class{nodes;links;inputs;outputs;known;constructor({nodes:e,links:t,inputs:n=[],outputs:r=[]}){this.nodes=new Map([...e].map(e=>[e.id,e])),this.links=[...t],this.inputs=[...n],this.outputs=[...r];for(let e of[...this.links.flatMap(e=>[e.from,e.to]),...this.inputs.map(e=>e.to),...this.outputs.map(e=>e.from)])if(!this.nodes.has(e))throw Error(`The network has a connection to ${e}, but no node with this id.`)}into(e){return this.links.filter(t=>t.to===e)}outOf(e){return this.links.filter(t=>t.from===e)}get groups(){if(this.known)return this.known;let e=new Map([...this.nodes.keys()].map(e=>[e,[]]));for(let{from:t,to:n}of this.links)e.get(t).push(n),e.get(n).push(t);let t=new Set,n=[];for(let r of this.nodes.keys()){if(t.has(r))continue;let i=new Set([r]);for(let t of i)for(let n of e.get(t))i.add(n);for(let e of i)t.add(e);n.push([...i].map(e=>this.nodes.get(e)))}return this.known=n}stops({stops:e={}}){for(let t of Object.keys(e))if(!this.nodes.has(t))throw Error(`There is a goal or a limit for ${t}, but no node with this id.`);return[...this.nodes.values()].map(({id:t,net:n,ports:r})=>({...e[t],id:t,piece:{net:n,...r&&{ports:r}}}))}solve(e={}){let t=sd(this.stops(e),[...this.links],e.caps,e.mixes,e.last);return new rh(t,()=>this.shortfalls(e,t))}shortfalls(e,t){return ld(this.stops(e),[...this.links],t,e.caps,e.mixes)}},rh=class{findShortfalls;runs;flows;needs;spare;reached;most;grown;known;constructor({runs:e,flows:t,needs:n,spare:r,reached:i,most:a,grown:o},s){this.findShortfalls=s,this.runs=e,this.flows=t,this.needs=n,this.spare=r,this.reached=i,this.most=a,this.grown=o}get shortfalls(){return this.known??=this.findShortfalls()}copies(e,t){return ud(this.runs[e]??0,t)}through(e){return od(e,this)}},ih={"Mk.1":[4,4,4],"Mk.2":[5,5,5],"Mk.3":[6,6,6]},ah=8,oh=.2,sh=.1,ch=class extends os{outside;constructor(e,t){super(e),this.outside=t}},lh=e=>typeof e==`string`?ih[e]:e;function uh(e,{id:t,at:n=[0,0,0],turns:r=0}){let i=e=>`${t}/${e}`,[a,o]=[Math.sin(r*Math.PI/4),Math.cos(r*Math.PI/4)],s=e=>A({position:n,rotation:[0,a,0,o]},e),[c,l,u,d]=e.rotation;return{...e,id:i(e.id),position:s(e.position),rotation:[o*c+a*u,o*l+a*d,o*u-a*c,o*d-a*l],...e.line&&{line:e.line.map(s)},...e.wire&&{wire:e.wire.map(i)},...e.holes&&{holes:e.holes.map(e=>e&&i(e))},...e.stops&&{stops:e.stops.map(e=>({...e,id:i(e.id)}))},...e.ends&&{ends:e.ends.map(e=>e.to?{...e,to:[i(e.to[0]),e.to[1]]}:e)}}}function dh(e){let{shape:t}=s(e.type),n=e.position[1],r=`h`in t?t.h:0,i=e.path??(e.top&&[[0,0,0],e.top]);if(i){let t=i.map(t=>A(e,t)[1]);return[Math.min(...t),Math.max(...t)]}return t.is===`floor`?[n-r/2,n+r/2]:[n,n+r]}var T=class e{options;name;description;color;icon;buildings;parts;designer;known={};constructor(e={}){this.options=e;let{name:t=``,description:n=``,color:r,icon:i,buildings:a=[],parts:o=[],designer:s}=e;if(this.name=t,this.description=n,this.color=r,this.icon=i,this.buildings=a,this.parts=o,this.designer=s,new Set(o.map(e=>e.id)).size<o.length)throw Error(`Two parts of the factory have the same id.`);if(o.some(e=>e.id.includes(`/`)))throw Error(`The id of a part can't have a slash in it.`)}static fromBlueprint(t){return new e(t)}static read(t,n,r){return new e(ds(t,n,r))}with(t){return new e({...this.options,...t})}add(e){return this.with({parts:[...this.parts,e]})}withSettings(e){return this.change(e,(e,t)=>ua(e,t))}withMarks(e,t={}){return this.change(e,(e,n)=>dr(e,n,t))}withTurnedLanes(e){let t=new Map([...e].flatMap(({lines:e,joints:t})=>[...e,...t].map(e=>[e,!0])));return this.change(t,(e,t)=>ir(e,[{lines:new Set(t.keys()),joints:new Set}]))}change(e,t){return e.size?this.with({buildings:t(this.blueprintOf(this.buildings),new Map(e)).buildings,parts:this.parts.map(n=>{let r=n.id+`/`;return{...n,factory:n.factory.change(new Map([...e].flatMap(([e,t])=>e.startsWith(r)?[[e.slice(r.length),t]]:[])),t)}})}):this}get flat(){return this.parts.length?this.known.flat??=this.with({buildings:function(e,t){let n=ce(e),r=e.flatMap(e=>(e.ends??[]).flatMap(r=>n.has(h(e.id,r.name))||!(i_(e)||y(e.type).some(e=>e.name===r.name))?[]:{b:e,e:r,at:or(e,r.name),part:t(e.id)})).sort((e,t)=>e.at[0]-t.at[0]),i=new Map,a=new Set;return r.forEach((e,t)=>{let n=h(e.b.id,e.e.name);if(!a.has(n))for(let o=t+1;o<r.length&&r[o].at[0]-e.at[0]<sh;o++){let t=r[o],s=h(t.b.id,t.e.name);if(!(a.has(s)||e.part===t.part||e.e.pipe!==t.e.pipe||e.at.some((e,n)=>Math.abs(e-t.at[n])>=sh))&&(e.e.pipe||ci(e.b,e.e)!==ci(t.b,t.e))){i.set(n,[t.b.id,t.e.name]).set(s,[e.b.id,e.e.name]),a.add(n).add(s);break}}}),i.size?e.map(e=>e.ends?.some(t=>i.has(h(e.id,t.name)))?{...e,ends:e.ends.map(t=>i.has(h(e.id,t.name))?{...t,to:i.get(h(e.id,t.name))}:t)}:e):e}([...this.buildings,...this.parts.flatMap(e=>e.factory.flat.buildings.map(t=>uh(t,e)))],e=>this.partOf(e)?.id),parts:[],designer:void 0,cost:this.cost,gameBuild:this.gameBuild}):this}partOf(e){return this.parts.find(t=>e.startsWith(t.id+`/`))}get cost(){let e=new Map;for(let[t,n]of[...this.options.cost??[],...this.parts.flatMap(e=>e.factory.cost)])e.set(t,(e.get(t)??0)+n);return[...e].sort((e,t)=>t[1]-e[1])}get gameBuild(){return Math.max(this.options.gameBuild??0,...this.parts.map(e=>e.factory.gameBuild))}get analysis(){return this.known.analysis??=new eh(this)}get belts(){return this.known.belts??=this.itemNetwork(!1)}get pipes(){return this.known.pipes??=this.itemNetwork(!0)}get power(){return this.known.power??=this.powerNetwork()}itemNetwork(e){let{routes:t,works:n}=this.analysis,r=t=>Object.fromEntries(Object.entries(t).filter(([t])=>G(t)===e)),i=e=>this.partOf(e)?.id??e,a=t.filter(t=>G(t.item)===e),o=new Set(a.flatMap(({from:e,to:t})=>[e,t].flatMap(e=>e===void 0?[]:i(e)))),s=new Map,c=new Map,l=new Map,u=[];for(let e of this.buildings){if(!re(e)&&!te(e))continue;let t={},i=n.get(e.id);for(let[e,n]of i?.out??[])t[e]=(t[e]??0)+n;for(let[e,n]of i?.in??[])t[e]=(t[e]??0)-n;let a={id:e.id,net:r(t),building:e};(o.has(a.id)||Object.keys(a.net).length)&&u.push(a)}for(let{id:t,factory:n}of this.parts){let i=r(n.analysis.net);(o.has(t)||Object.keys(i).length)&&u.push({id:t,net:i,ports:n.analysis.ports.filter(t=>t.pipe===e),factory:n})}for(let{from:e,to:t,item:n}of a){let[r,a]=[e,t].map(e=>e===void 0?void 0:i(e));if(r!==void 0&&a!==void 0){let e=[r,a,n].join(` `);r!==a&&l.set(e,{id:e,from:r,to:a,item:n})}else a===void 0?r!==void 0&&c.set([r,n].join(` `),{from:r,item:n}):s.set([a,n].join(` `),{to:a,item:n})}return new nh({nodes:u,links:l.values(),inputs:s.values(),outputs:c.values()})}powerNetwork(){let{works:e}=this.analysis,t=this.flat.buildings.flatMap(e=>[...e.wire?[[e.id,...e.wire]]:[],...(e.stops??[]).map(t=>[`${e.id} ${t.id}`,e.id,t.id])]),n=new Set(this.flat.buildings.map(e=>e.id)),r=e=>this.partOf(e)?.id??e,i=t.filter(([,e,t])=>n.has(e)&&n.has(t)).map(([e,t,n])=>({id:e,from:r(t),to:r(n),item:th})),a=new Set(i.flatMap(e=>[e.from,e.to])),o=(e,t)=>e===t?{}:{[th]:e-t},s=[];for(let t of this.buildings){let{production:n=0,consumption:r=0}=e.get(t.id)??{};(a.has(t.id)||n||r)&&s.push({id:t.id,net:o(n,r),building:t})}for(let{id:e,factory:t}of this.parts){let{production:n,consumption:r}=t.analysis.power;(a.has(e)||n||r)&&s.push({id:e,net:o(n,r),factory:t})}return new nh({nodes:s,links:i.filter(e=>e.from!==e.to)})}outside(e){let[t,n,r]=lh(e).map(e=>e*ah),i=(e,t)=>Math.abs(e)>t/2+oh;return this.flat.buildings.filter(e=>{let[a,o]=dh(e);return a<-.2||o>r+oh||cr(e).some(([e,,r])=>i(e,t)||i(r,n))})}toBlueprint({designer:e}={}){if(e===void 0)return this.known.blueprint??=this.blueprintOf(this.flat.buildings);let t=this.outside(e);if(t.length){let[n,r,i]=lh(e).map(e=>e*ah);throw new ch(`${t.length===1?`1 building does`:`${t.length} buildings do`} not fit in the ${typeof e==`string`?`Blueprint Designer ${e}`:`designer`}: ${n} × ${r} × ${i} m (width × depth × height).`,t)}return{...this.toBlueprint(),designer:[...lh(e)]}}toFiles({original:e,...t}={}){return as(this.toBlueprint(t),e)}blueprintOf(e){let{name:t,description:n,color:r,icon:i,cost:a,gameBuild:o}=this;return{name:t,description:n,color:r,icon:i,designer:this.designerFor(e),cost:a,buildings:[...e],gameBuild:o}}designerFor(e){if(this.designer&&!this.parts.length)return this.designer;let t=e.flatMap(e=>cr(e)),[n,r]=[0,2].map(e=>t.reduce((t,n)=>Math.max(t,Math.abs(n[e])),0)*2),i=[n,r,e.reduce((e,t)=>Math.max(e,dh(t)[1]),0)].map(e=>Math.ceil((e-oh)/ah));return Object.values(ih).find(e=>i.every((t,n)=>t<=e[n]))??i.map(e=>Math.max(1,e))}};function eg(e,t,{copies:n,designer:r}){let i=T.fromBlueprint(t),{min:a,max:o}=i.analysis.piece,s=o[0]-a[0],c=new T({name:`Many Iron Rods`});for(let e=0;e<n;e++)c=c.add({id:`copy ${e+1}`,factory:i,at:[(e-n/2)*s-a[0],0,0]});O(e,c.toBlueprint());let l=c.outside(r);for(let{position:t}of l)N(e.root,{size:[2.6,2.6,2.6],at:t,material:un.chosen});return{net:c.analysis.net,openings:c.analysis.ports.length,"does not fit":l.length}}function tg(e,t,{recipe:n}){let r=t.buildings.filter(sa),i=ua(t,new Map(r.map(e=>[e.id,{recipe:n}])));O(e,i);let a=ae(i.buildings);for(let{id:t,position:n}of i.buildings)a.has(t)&&N(e.root,{size:[2.6,2.6,2.6],at:n,material:un.chosen});return{idle:a.size}}function ng(e,t,{turned:n}){let r=T.fromBlueprint(t),i=r.analysis.lanes.filter(({port:e})=>!e.out&&e.turns),a=n?r.withTurnedLanes(i):r;O(e,a.toBlueprint());let{lanes:o}=a.analysis;for(let{port:t,at:n,next:r}of o)e.label(t.out?`Output`:`Input`,n,{lane:!0,out:t.out}),r&&(e.label(`next`,r),N(e.root,{size:n.map((e,t)=>Math.abs(e-r[t])+2.2),at:n.map((e,t)=>(e+r[t])/2),material:un.chosen}));return o.map(({port:e,lines:t,joints:n})=>({out:e.out,belts:t.size,joints:n.size}))}var rg=[[`smelter`,5,10,8.5],[`constructor`,8,10,8.5],[`foundry`,10,10,9],[`assembler`,9,16,11],[`manufacturer`,18,20,12],[`blender`,18,16,15],[`refinery`,10,22,30]];function ig(e,t,{mark:n}){let r=t.buildings.filter(e=>/^Conveyor(Belt|Lift)/.test(e.type)),i=dr(t,new Map(r.map(e=>[e.id,n])));return O(e,i),{before:ni(r[0]),after:ni(i.buildings.find(e=>e.id===r[0].id))}}function ag(e,t,{kind:n}){let r=T.fromBlueprint(t),i=r[n],a=r.buildings.filter(e=>i.nodes.has(e.id));O(e,r.with({buildings:a}).toBlueprint());let o=e=>{let[t,n,r]=i.nodes.get(e).building.position;return[t,n+11,r]};for(let{from:t,to:n}of i.links)om(e.root,{from:o(t),to:o(n),width:.6,material:M.orange});return{nodes:i.nodes.size,links:i.links.length,groups:i.groups.map(e=>e.length)}}function og(e,t,{clock:n}){let r=t.buildings.find(e=>sa(e)&&e.recipeClass===`Recipe_IronRod`),i=T.fromBlueprint(t).withSettings(new Map([[r.id,{clock:n}]]));O(e,i.toBlueprint());let{plates:a,net:o,power:s,notes:c}=i.analysis;for(let{lines:t,at:n,size:r,rank:i,wrong:o}of a)e.label(t[0],n,{sub:t.slice(1).join(`
`),color:o?`#e0452f`:void 0,stamp:{size:r,n:1,rank:i},dark:i>0});return{net:o,power:s,notes:c}}function sg(e,t,{layer:n}){let r=ds(`Reinforced Iron Plates`,t),i=O(e,r);if(n!==`all`)for(let[e,t]of Object.entries(i.layers))t.visible=e===n;return nr(r).filter(e=>n===`all`||e.layer===n).map(e=>`${e.count} × ${e.name}`)}async function cg(){let e=await rm(`https://nixpulvis.com/satisfactory-composer/`,{name:`Iron`,text:JSON.stringify({planner:1,places:[]})}),{hash:t}=new URL(e);return{link:e,hasPlan:im(t),plan:await am(t)}}var lg=[`Desc_IronIngot`,`Desc_IronPlate`,`Desc_IronPlateReinforced`,`Desc_ModularFrame`,`Desc_ModularFrameHeavy`],ug=[{id:`a`,from:`Iron Ingots`,to:`Iron Rods`,item:`Desc_IronIngot`},{id:`b`,from:`Iron Ingots`,to:`Reinforced Iron Plates`,item:`Desc_IronIngot`},{id:`c`,from:`Iron Rods`,to:`Modular Frames`,item:`Desc_IronRod`},{id:`d`,from:`Reinforced Iron Plates`,to:`Modular Frames`,item:`Desc_IronPlateReinforced`}];function dg(e,t,{rate:n,limit:r}){let i=new nh({nodes:t.map(e=>({id:e.name,...T.fromBlueprint(e).analysis.piece})),links:ug}),a=i.solve({stops:{"Modular Frames":{goal:{item:`Desc_ModularFrame`,rate:n}},...r&&{"Iron Ingots":{limit:r}}}}),o=0;for(let n of t){let{min:t,max:r}=i.nodes.get(n.name),{copies:s,speed:c}=a.copies(n.name);for(let i=0;i<s;i++)al(e,e.root,n,{at:[i*(r[0]-t[0]+4),0,o-t[2]]});e.label(`${s} × ${n.name}`,[0,r[1],o+(r[2]-t[2])/2],{sub:`${Math.round(c*100)}%`,stamp:{size:20,n:1}}),o+=r[2]-t[2]+10}return{runs:a.runs,flows:a.flows,needs:a.needs[`Iron Ingots`],shortfalls:a.shortfalls}}var e_=45,t_=e=>({mark:J(e_*e),moving:!0});function n_(e,t,{floors:n,inside:r}){let{analysis:i}=T.fromBlueprint(t),{piece:a,lanes:o,through:s}=i,c=i.ratesWith(),l=a.ports.map(e=>({...e,through:r?s.get(e.id):void 0})),u=new uf({...a,ports:l},{copies:n,floors:n});for(let r=0;r<n;r++){let n=new Map(o.flatMap(e=>{let n=u.taps(l.find(t=>t.id===e.port.id),r);return e.port.pipe&&n.length?[...dp(t,e,c,n)??[]]:[]}));al(e,e.root,t,{at:u.toWorld([0,0,0],u.spot(r)),runs:e=>n.get(e.id)})}for(let{port:t,...n}of u.feeds)lc(e,e.root,{...n,pipe:t.pipe,merges:t.out,arrows:!0});return Object.fromEntries(s)}var r_=(e,t,n,r={})=>({id:e,type:t,position:n,rotation:[0,0,0,1],scale:[1,1,1],...r}),n=e=>e,r=e=>({controls:{},...e}),Y=-2.85,o_=e=>`${Math.round(e*100)}%`,X=(e,t,n,r,i={})=>({is:`range`,label:e,value:t,min:n,max:r,...i}),Z=(e,t,n)=>({is:`choice`,label:e,value:t,options:n}),s_=(e,t=!1)=>({is:`check`,label:e,value:t}),c_=(...e)=>Object.fromEntries(e.map(e=>[e,H[e].name])),l_={factory:`Puts buildings and blueprints together to a factory of any size, and tells what it does. It is the best place to start.`,model:`Draws machines, belts, pipes and other parts, and has the viewer.`,blueprint:`Reads and writes the blueprint files of the game, and draws them.`,plan:`Does the math of a factory: rates, power, belts, and how many copies you need.`},u_=[{id:`view`,name:`View`,text:`Show a model, turn it, and find what a person clicks.`,examples:[{id:`viewer`,title:`Show a model`,text:`createViewer makes a view that a person can turn, move and zoom. In build, you add parts to an empty model.`,controls:{},mount:function(e){it(e).show({key:`constructor`,label:`A Constructor beside a power pole`,build({root:e}){N(e,{size:[16,1,16],at:[0,.5,0],material:M.slab,edges:!0}),cn(e,{kind:`constructor`,at:[-2,1,0],width:8,length:10,height:8.5}),ee(e,{at:[5,1,0],height:7})},camera:()=>({az:-2.45,el:.5,dist:40,cx:0,cz:0}),height:()=>5})}},{id:`pick`,title:`Tell what a building is`,text:`Click a building. drawn.pick finds what is below the mouse, and describeBuilding tells what the game says about it and what it does.`,files:[`Iron Rods`],controls:{},mount:(e,t,n)=>function(e,t,n){let r=ai(t),i,a=it(e,{onHover(e){i.mark(`hover`,e&&i.pick(e.ray)),a.refresh()},onClick(e){let o=i.pick(e.ray);i.mark(`chosen`,o),a.refresh(),o&&n(di(o,t,r))}});a.show({key:t.name,label:t.name,build:e=>i=O(e,t),camera:()=>({az:-2.45,el:.5,dist:48,cx:-4,cz:0}),height:()=>3}),n(di(t.buildings.find(e=>e.type===`ConstructorMk1`),t,r))}(e,t.blueprint(`Iron Rods`),n)},{id:`decks`,title:`Look between two floors`,text:`drawCopy puts a blueprint in a larger model. If it has an upper floor, the viewer can move the floors apart.`,files:[`Reinforced Iron Plates`],controls:{decks:Z(`Floors`,`split`,{split:`Apart`,built:`As built`,low:`Lower`,up:`Upper`})},mount:(e,t)=>function(e,t){let n=it(e);return({decks:e})=>(n.show({key:t.name,label:`${t.name}, ${e}`,decks:e,build:e=>al(e,e.root,t),camera:()=>({az:-2.45,el:.4,dist:100,cx:0,cz:0}),height:e=>12+e/2}),{upperFloor:tl(t)})}(e,t.blueprint(`Reinforced Iron Plates`))}]},{id:`shapes-and-buildings`,name:`Buildings and shapes`,text:`The parts that you can put in a model.`,examples:[r({id:`shapes`,az:Y,title:`Basic shapes`,text:`All other parts are made of these. Sizes are in meters, and y is up.`,draw:function(e){let t=(t,n,r)=>(e.label(t,[n*9,5,r*10]),j(e.root,{at:[n*9,0,r*10]}));N(t(`box`,0,0),{size:[4,4,4],at:[0,2,0],material:M.orange,edges:!0}),tn(t(`cylinder`,1,0),{radius:2,height:4,at:[0,2,0],material:M.steel}),nn(t(`drum`,2,0),{radius:2.4,bottom:0,top:4,at:[0,0],sides:8,material:M.generator}),om(t(`beam`,3,0),{from:[-2,0,-2],to:[2,4,2],width:.6,material:M.orange}),an(t(`ramp`,4,0),{at:[-3,0,-2],length:6,height:4,width:4,material:M.concrete}),rn(t(`extrude`,0,1),{corners:[[-2,0],[2,0],[2,2],[0,4],[-2,2]],width:4,material:M.extractor,edges:!0}),on(t(`ribbon`,1,1),{points:[[-3,1,-2],[0,1,-2],[0,3,3]],material:M.slate}),la(t(`quad`,2,1),{corners:[[-2,1,-2],[2,1,-2],[2,4,2],[-2,4,2]],material:M.glass}),oi(t(`frame`,3,1),{size:[5,4,5],at:[0,2,0]}),N(j(t(`turned`,4,1),{turns:.5}),{size:[4,4,4],at:[0,2,0],material:M.splitter,edges:!0})}}),r({id:`materials`,az:Y,title:`Colors`,text:`The colors of machines, belts, pipes, other parts and mods.`,draw:function(e){let t=(t,n)=>n.forEach(([n,r],i)=>{N(e.root,{size:[6,2,5],at:[i*7,1,t],material:r,edges:!0}),e.label(n,[i*7,2,t])});return t(0,Object.keys(ln).map(e=>[e,aa[e]])),t(9,[1,2,3,4,5,6].map(e=>[`Belt Mk.${e}`,lr(e)])),t(18,[...[1,2].map(e=>[`Pipe Mk.${e}`,rs(e)]),[`MATERIALS.orange`,M.orange],[`MATERIALS.concrete`,M.concrete],[`MATERIALS.glass`,M.glass],[`FicsitWiremod`,ei(`FicsitWiremod`)]]),{smelter:to(ln.smelter),FicsitWiremod:to(ri(`FicsitWiremod`))}}}),r({id:`machines`,az:Y,title:`Machines`,text:`Each kind of machine has one shape, which takes the size that you give it.`,draw:function(e){let t=0;for(let[n,r,i,a]of rg){let o={kind:n,at:[t+r/2,0,0],width:r,length:i,height:a};cn(e.root,o),e.label(n,et(o)),t+=r+4}}}),r({id:`power`,az:Y,title:`Generators and miners`,text:`Generators, a miner, a water extractor and the parts that bring power.`,draw:function(e){let{root:t}=e;ti(t,{at:[0,0,0]}),e.label(`coalGenerator`,[0,9,-6]),us(t,{at:[22,0,0]}),e.label(`fuelGenerator`,[22,11,0]),da(t,{at:[50,0,-4]}),e.label(`waterExtractor`,[50,11,0]),ie(t,{at:[70,0,0],mark:2}),e.label(`miner`,[70,17,0]);let n=[[8,7,16],[35,7,16],[62,7,16]];for(let[e,r,i]of n)ee(t,{at:[e,0,i],height:r});e.label(`powerPole`,n[0]),ao(t,{from:n[0],to:n[1]}),ao(t,{from:n[1],to:n[2]}),e.label(`wire`,[21.5,5,16]),E(t,{at:[70,5,9.4],axis:`z`}),e.label(`wallOutlet`,[70,5,9.4])}}),r({id:`storage`,az:Y,title:`Storage and special buildings`,text:`Containers, the AWESOME Sink, the Dimensional Depot Uploader and the HUB.`,draw:function(e){let{root:t}=e;dn(t,{at:[0,0,0]}),e.label(`dimensionalDepot`,[0,4.4,0]),i(t,{at:[9,0,0]}),e.label(`industrialContainer`,[9,8,0]),c(t,{at:[23,0,0]}),e.label(`fluidBuffer`,[23,12,0]),ii(t,{at:[44,0,0]}),e.label(`awesomeSink`,[42,24,0]),ar(t,{at:[64,0,0]}),e.label(`hub`,[64,28,8.4]),ue(t,{at:[4.5,0,-8]}),e.label(`person`,[4.5,1.8,-8])}}),r({id:`trains`,title:`Trains`,text:`Stations, platforms, tracks, cars and signals.`,draw:function(e){let{root:t}=e;[`station`,`item`,`fluid`].forEach((n,r)=>{D(t,{at:[-16*r,0,0],kind:n}),e.label(`trainPlatform, ${n}`,[-16*r,n===`station`?19:13,0])}),a(t,{points:[[8,0,0],[56,0,0]]}),e.label(`railway`,[50,.4,0]),R(t,{at:[36,.4,0],engine:!0}),e.label(`trainCar`,[36,6,0]),R(t,{at:[20,.4,0]}),ro(t,{at:[48,0,0],kind:`path`}),e.label(`trainSignal`,[48,8,3.4])}}),r({id:`hypertubes`,az:Y,title:`Hypertubes and elevators`,text:`model.rider sends a person through the tube.`,draw:function(e){let{root:t}=e;d(t,{at:[0,2,0]}),e.label(`hypertubeEntrance`,[0,3.4,-1]);let n=[[0,2,.7],[0,2,18],[0,14,30],[22,14,30]];m(t,{points:n}),e.rider(t,n),e.label(`hypertube`,[0,9,24]),ea(t,{at:[12,14,30],axis:`x`}),e.label(`hypertubeRegulator`,[12,15.4,30]),se(t,{at:[24,14,30],openings:[[-1,0,0],[1,0,0],[0,0,-1]]}),e.label(`hypertubeJunction`,[24,15.2,30]),ss(t,{at:[22,0,6],height:16}),e.label(`elevatorShaft`,[22,16,6]),nc(t,{at:[22,8,6]}),e.label(`elevatorStop`,[26,10,6]),ui(t,{at:[12,0,6],height:8}),e.label(`ladder`,[12,8,6])}}),r({id:`details`,az:Y,title:`Lights, signs and small parts`,text:`What else can stand on a floor.`,draw:function(e){let{root:t}=e,n=(t,n,r,i=0)=>e.label(t,[n,r,i]);N(t,{size:[64,1,24],at:[24,-.5,4],material:M.slab,edges:!0}),es(t,{at:[-4,0,0],direction:1}),n(`streetLight`,-4,10,5),ec(t,{at:[6,9,0]}),n(`floodlight`,6,9.5,2),rr(t,{at:[14,2,0]}),n(`fan`,14,4),is(t,{at:[22,3,0],width:6,height:3,text:`Iron Rods`,facing:`z`}),n(`sign`,22,4.6),_(t,{at:[31,0,0],height:6,bottomWidth:4,topWidth:2,material:M.concrete}),n(`pillarSupport`,31,6),x(t,{at:[38,0],heights:[0,4,8]}),n(`ruler`,38,8),en(t,{at:[46,2,0],axis:`z`,material:M.orange}),n(`ring`,46,3.5),oa(t,{at:[0,0,10],direction:0}),n(`arrow`,0,0,10),tr(t,{at:[9,-.5,10],joins:`lift`}),tr(t,{at:[14,-.5,10],joins:`pipe`}),tr(t,{at:[19,-.5,10],joins:`hypertube`}),n(`floorHole`,14,0,10),ne(t,{at:[27,1,10],way:[0,1],end:`bottom`}),n(`liftHead`,27,2,10),w(t,{at:[35,1,10]}),n(`pipelineJunction`,35,2,10),rc(t,{from:[42,0,10],to:[52,0,10]}),n(`railing`,47,1.2,10)}}),n({id:`repeat`,title:`Many copies`,text:`merge joins all parts with the same material, and repeat draws one shape at many places. Hundreds of copies are then as fast to draw as one.`,controls:{count:X(`Copies`,100,1,400)},draw:function(e,{count:t}){let n=j(e.root);cn(n,{kind:`constructor`,at:[0,0,0],width:8,length:10,height:8.5});let r=n.children.length;ot(n);let i=Math.ceil(Math.sqrt(t)),a=Array.from({length:t},(e,t)=>[t%i*10,0,Math.floor(t/i)*12]);return function(e,t,n){if(!n.length)return;t.updateMatrixWorld(!0);let r=t.matrixWorld.clone().invert(),i=n.map(e=>new P().makeTranslation(...e));t.traverseVisible(t=>{let n=t instanceof oe;if(!n&&!(t instanceof a_))return;let a=r.clone().multiply(t.matrixWorld),o=t instanceof u?(e=>Array.from({length:e.count},(t,n)=>{let r=new P;return e.getMatrixAt(n,r),r}))(t).map(e=>e.premultiply(a)):[a],s=i.flatMap(e=>o.map(t=>new P().multiplyMatrices(e,t))),c=new p(new Float32Array(s.length*16),16),l;s.forEach((e,t)=>e.toArray(c.array,t*16)),n?l=new uc(t.geometry,t.material,c,s.length):(l=new u(t.geometry,t.material,0),l.instanceMatrix=c,l.count=s.length),l.frustumCulled=!1,l.renderOrder=t.renderOrder,e.add(l)})}(e.root,n,a.slice(1)),{"parts of one":r,"after merge":n.children.length,"after repeat":e.root.children.length-1}}})]},{id:`belts-and-pipes`,name:`Belts and pipes`,text:`Draw belts, lifts and pipes, choose their mark, and join them.`,examples:[n({id:`belt`,title:`Belts and lifts`,text:`beltLine draws a belt through a list of points. Where it goes straight up or down, it becomes a lift.`,controls:{mark:X(`Mk.`,1,1,6),height:X(`Lift`,8,4,16,{text:e=>`${e} m`})},draw:function(e,{mark:t,height:n}){let r=[[0,1,0],[12,1,0],[12,1,10],[12,1+n,10],[12,1+n,18],[28,1+n,18]];return cc(e,e.root,r,{mark:t,moving:!0}),sc(r).lifts}}),n({id:`curve`,title:`Belts with round corners`,text:`roundedSpline makes the points that the game saves for a belt, and curve gives the line through them. The posts show the points.`,controls:{radius:X(`Radius`,2,2,10,{text:e=>`${e} m`})},draw:function(e,{radius:t}){let n=na([[0,1,0],[20,1,0],[20,1,20],[40,1,20]],t);e.belt(e.root,tc(n),{moving:!0});for(let{at:t}of n)tn(e.root,{radius:.3,height:3,at:[t[0],1.5,t[2]],material:M.orange});return n}}),n({id:`pipes`,title:`Pipes`,text:`The arrows show the way of the fluid. Each corner gets a pipeline junction, and so does each place where pipes meet.`,controls:{mark:X(`Mk.`,1,1,2)},draw:function(e,{mark:t}){let n=[[[0,1,0],[30,1,0]],[[10,1,0],[10,1,12],[0,1,12]],[[20,1,0],[20,9,0],[20,9,12]]];e.pipes(e.root,n,{mark:t,arrows:!0});let r=at(n);for(let t of r)e.label(`junction`,t);return r}}),n({id:`splitters`,az:.3,title:`Splitters and mergers`,text:`There is one function for each building of the game. An orange arrow is an input, and a white one is an output. The signs behind them are the settings.`,controls:{turns:X(`Quarter turns`,0,0,3)},draw:function(e,{turns:t}){let{root:n}=e;no(n,{at:[0,0,0],turns:t}),ct(n,{at:[6,0,0],turns:t}),ur(n,{at:[12,0,0],turns:t,left:`item`,right:`overflow`}),dt(n,{at:[18,0,0],turns:t,left:[`item`,`overflow`]}),ut(n,{at:[24,0,0],turns:t,center:`high`,left:`medium`}),[`Splitter`,`Merger`,`Smart Splitter`,`Programmable Splitter`,`Priority Merger`].forEach((t,n)=>e.label(t,[n*6,2,0]))}}),n({id:`connectors`,title:`Where belts and pipes join`,text:`connectorsOf has the place and the direction of each input and output, measured in blueprints from the game.`,controls:{type:Z(`Building`,`ManufacturerMk1`,{ManufacturerMk1:`Manufacturer`,Blender:`Blender`,OilRefinery:`Refinery`,AssemblerMk1:`Assembler`,GeneratorCoal:`Coal-Powered Generator`,ConveyorAttachmentSplitter:`Conveyor Splitter`})},draw:function(e,{type:t}){let n={id:`one`,type:t,position:[0,0,0],rotation:[0,0,0,1],scale:[1,1,1]},r={name:s(t).name,description:``,designer:[4,4,4],cost:[],buildings:[n],gameBuild:0};O(e,r);let i=y(t);for(let{name:t,pipe:n,at:r,way:a}of i){let i=r.map((e,t)=>e+4*a[t]);om(e.root,{from:r,to:i,width:.5,material:n?M.extractor:M.orange}),e.label(t,i)}return i}}),n({id:`speeds`,title:`Which belt is fast enough`,text:`markFor gives the lowest mark that carries a rate, on a belt or in a pipe.`,controls:{rate:X(`Rate`,100,10,1300,{step:10,text:e=>`${e} per minute`})},draw:function(e,{rate:t}){let n=J(t),r=J(t,!0);return n&&e.belt(e.root,[[0,1,0],[30,1,0]],{mark:n,moving:!0}),r&&e.pipe(e.root,[[0,1,6],[30,1,6]],{mark:r,arrows:!0}),e.label(n?`Belt Mk.${n}`:`No belt`,[15,1.7,0],{sub:ca(t,!1)}),e.label(r?`Pipe Mk.${r}`:`No pipe`,[15,1.7,6],{sub:ca(t,!0)}),{BELTS:ts,PIPES:sr}}}),n({id:`marks`,title:`Faster belts`,text:`upgraded gives the blueprint with faster belts, lifts or pipes. The first blueprint stays as it is.`,files:[`Iron Rods`],controls:{mark:X(`Mk.`,3,1,6)},draw:(e,t,n)=>ig(e,n.blueprint(`Iron Rods`),t)}),n({id:`clashes`,title:`What nobody can build`,text:`clashes finds belts, lifts, splitters and pipes that stand in each other. Move the upper belt until all is right.`,controls:{height:X(`Height of the belt`,3,2,8,{step:.5,text:e=>`${e} m`})},draw:function(e,{height:t}){let n=[[[-12,2,0],[12,2,0]],[[0,t,-12],[0,t,12]]],r=[[-12,2,6],[12,2,6]];for(let t of n)cc(e,e.root,t,{moving:!0});e.pipe(e.root,r);let i=td({belts:n,pipes:[r]});for(let{what:t,at:n}of i)N(e.root,{size:[3,3,3],at:n,material:un.chosen}),e.label(t,n,{color:`#e0452f`});return i}})]},{id:`files`,name:`Blueprint files`,text:`Read, write and change the files of the game.`,examples:[n({id:`read`,title:`Read and draw a file`,text:`readBlueprint reads a file of the game, and drawBlueprint draws it. Each layer is a group that you can hide.`,files:[`Reinforced Iron Plates`],controls:{layer:Z(`Layer`,`all`,{all:`All`,...e})},draw:(e,{layer:t},n)=>sg(e,n.bytes(`Reinforced Iron Plates`),{layer:t})}),n({id:`write`,title:`Make a blueprint in code`,text:`writeBlueprint makes the two files that the game reads. Here, readBlueprint reads them again and draws them.`,controls:{copies:X(`Smelters`,3,1,4)},draw:function(e,{copies:t}){let n={name:`Copper`,description:`Made in code`,designer:[4,4,4],cost:[],buildings:Array.from({length:t},(e,t)=>[r_(`floor ${t}`,`Foundation_8x1_01`,[8*t,.5,0]),r_(`smelter ${t}`,`SmelterMk1`,[8*t,1,0],{recipeClass:`Recipe_IngotCopper`,clock:1.5})]).flat(),gameBuild:0},{sbp:r,sbpcfg:i}=as(n),a=ds(`Copper`,r.buffer,i.buffer);return O(e,a),{sbp:`${r.length} bytes`,sbpcfg:`${i.length} bytes`,cost:a.cost}}}),n({id:`chain`,title:`Power without poles`,text:`chainPower lets the power lines go from building to building. In the game, this needs the research Upgraded Power Connectors.`,files:[`Iron Rods`],controls:{chained:s_(`Without poles`,!0)},draw:(e,t,n)=>dm(e,n.blueprint(`Iron Rods`),t)}),{id:`categories`,title:`Groups of the build menu`,text:`The game keeps the categories of the blueprints in the save file. readCategories finds them, and groupBlueprints sorts your files into them.`,files:[`My Factory`],controls:{},give:e=>function(e){let{session:t}=C(e),n=g(e),r=[`Floors`,`Logic`,`Storage`].map(e=>({name:e}));return{session:t,groups:le(r,n)}}(e.bytes(`My Factory`))}]},{id:`rates`,name:`Rates and power`,text:`The math of one machine or one blueprint.`,examples:[n({id:`recipes`,title:`Recipes, power and speed`,text:`What one machine takes and makes in a minute, at a clock speed and with Somersloops.`,controls:{recipe:Z(`Recipe`,`Recipe_IronPlateReinforced`,c_(`Recipe_IronPlateReinforced`,`Recipe_ModularFrame`,`Recipe_Rotor`,`Recipe_Motor`)),clock:X(`Clock speed`,1,.01,2.5,{step:.01,text:o_}),somersloops:X(`Somersloops`,0,0,2)},draw:function(e,{recipe:t,clock:n,somersloops:r}){let i=H[t],a=rt(i.machine),o=ra(i.machine,Math.min(r,a)),s=si(i,n,o);cn(e.root,{kind:`assembler`,at:[0,0,0],width:9,length:16,height:11});let c=(t,n,r)=>t.forEach(([i,a],o)=>{let s=(o-(t.length-1)/2)*5;e.belt(e.root,r?[[s,1,n],[s,1,n+10]]:[[s,1,n-10],[s,1,n]],{moving:!0}),e.label(q(i),[s,1,n+(r?9:-9)],{sub:de(i,a),lane:!0,out:r})});return c(s.in,-8,!1),c(s.out,8,!0),{power:`${er(co(i,n,o))} MW`,shards:tt(n),slots:a,boost:o}}}),r({id:`piece`,title:`What goes in and out`,text:`The analysis of a factory follows the belts and the pipes. It finds the free ends (ports), and what goes in and out (net).`,files:[`Iron Rods`],draw:(e,t,n)=>function(e,t){O(e,t);let{ports:n,net:r,piece:i}=T.fromBlueprint(t).analysis,{min:a,max:o}=i;for(let{at:t,out:r,items:i}of n)e.label(r?`Output`:`Input`,t,{sub:i.map(q).join(` or `),lane:!0,out:r});return oi(e.root,{size:o.map((e,t)=>e-a[t]),at:o.map((e,t)=>(e+a[t])/2)}),r}(e,n.blueprint(`Iron Rods`))}),n({id:`numbers`,title:`What each belt carries`,text:`The analysis works out all belts, machines and the power. Give the rods a slower constructor, and see which machines then wait.`,files:[`Reinforced Iron Plates`],controls:{clock:X(`Clock speed of the rods`,1,.1,2.5,{step:.05,text:o_})},draw:(e,t,n)=>og(e,n.blueprint(`Reinforced Iron Plates`),t)}),r({id:`routes`,title:`Which machine feeds which`,text:`routes follows each item from one machine to the next, through all belts and splitters between them.`,files:[`Reinforced Iron Plates`],draw:(e,t,n)=>function(e,t){O(e,{...t,buildings:t.buildings.filter(sa)});let n=e=>{let[n,r,i]=t.buildings.find(t=>t.id===e).position;return[n,r+13,i]},{analysis:r}=T.fromBlueprint(t),i=r.routes.filter(e=>e.from&&e.to);for(let{from:t,to:r,item:a}of i){let[i,o]=[n(t),n(r)];om(e.root,{from:i,to:o,width:.6,material:M.orange}),e.label(q(a),i.map((e,t)=>(e+o[t])/2))}return i.map(({item:e})=>q(e))}(e,n.blueprint(`Reinforced Iron Plates`))}),n({id:`idle`,az:.7,title:`Belts that carry nothing`,text:`A Refinery that makes only a fluid needs no belt behind it. idleBelts finds such belts, and the model marks them.`,files:[`Plastic`],controls:{recipe:Z(`Recipe`,`Recipe_ResidualFuel`,c_(`Recipe_ResidualFuel`,`Recipe_Plastic`))},draw:(e,t,n)=>tg(e,n.blueprint(`Plastic`),t)}),r({id:`sink`,az:Y,title:`Points in the AWESOME Sink`,text:`sinkPoints gives the points for one item.`,draw:function(e){lg.forEach((t,n)=>{let r=nt(t),i=3*Math.log10(r+1);N(e.root,{size:[5,i,5],at:[n*7,i/2,0],material:M.orange,edges:!0}),e.label(q(t),[n*7,i,0],{sub:`${r} points`})})}})]},{id:`factories`,name:`Factories`,text:`Put copies together, and find how many you need.`,examples:[n({id:`compose`,title:`Any size, from blueprints`,text:`A Factory holds buildings and other factories. Where the belts of two parts meet, they join. Only a blueprint designer has a size, and the model marks what sticks out of it.`,files:[`Iron Rods`],controls:{copies:X(`Copies`,3,1,8),designer:Z(`Designer`,`Mk.1`,{"Mk.1":`Mk.1`,"Mk.2":`Mk.2`,"Mk.3":`Mk.3`})},draw:(e,{copies:t,designer:n},r)=>eg(e,r.blueprint(`Iron Rods`),{copies:t,designer:n})}),n({id:`networks`,title:`What is connected to what`,text:`A factory has one Network each for belts, pipes and power. A node is a machine, or a whole factory in a larger one.`,files:[`Reinforced Iron Plates`],controls:{kind:Z(`Network`,`belts`,{belts:`Belts`,power:`Power`})},draw:(e,{kind:t},n)=>ag(e,n.blueprint(`Reinforced Iron Plates`),{kind:t})}),n({id:`lanes`,title:`Lanes to the next copy`,text:`lanes has the belts that go straight through a blueprint, so that copies side by side join. withTurnedLanes lets the items come in at the other end.`,files:[`Iron Rods`],controls:{turned:s_(`Turn the input`)},draw:(e,t,n)=>ng(e,n.blueprint(`Iron Rods`),t)}),n({id:`stack`,title:`Rows and floors`,text:`Stack places the copies, and finds the belts that join them. wiringSteps says how to build those belts.`,files:[`Iron Rods`],controls:{copies:X(`Copies`,8,1,16),rows:X(`Rows`,2,1,4),floors:X(`Floors`,2,1,3)},draw:(e,t,n)=>function(e,t,n){let{root:r}=e,{piece:i,lanes:a}=T.fromBlueprint(t).analysis,o=new uf(i,n);for(let i=0;i<n.copies;i++)al(e,r,t,{at:o.toWorld([0,0,0],o.spot(i)),style(e){let t=a.find(({lines:t})=>t.has(e.id));return t_(t?o.carries(t.port,i):1/3)}});for(let{path:[t,n],copies:i}of o.joins(a))cc(e,r,[t,n],t_(i));for(let{port:t,...i}of o.feeds)lc(e,r,{...i,pipe:t.pipe,merges:t.out,style:e=>t_(n.copies*e)});for(let t of i.ports)for(let{at:n,copies:r}of o.gates(t))e.label(t.out?`Output`:`Input`,n,{sub:`${e_*r}/min`,lane:!0,out:t.out});let{min:s,max:c}=o.solid;for(let e=0;e<o.floors;e++)N(r,{size:[c[0]-s[0],i.slab,c[2]-s[2]],at:[(s[0]+c[0])/2,e*o.floorHeight+i.slab/2,(s[2]+c[2])/2],material:M.slab});return function(e){let t=e.feeds.flatMap(e=>e.line?[{...e.line,pipe:e.port.pipe}]:[]);if(!t.length)return[];let n=t.some(e=>!e.pipe),r=t.some(e=>e.pipe),i=[n&&`a splitter for an input or a merger for an output`,r&&`a junction for a pipe`].filter(Boolean).join(`, and `),a=t.some(e=>e.up);return[`Make the floor 8 m longer in front of the openings.`,`Build one line at a time. Put ${i} in front of each ${e.rows>1?`row`:`floor`}, with its middle 4 m from the blueprints. The last one needs none, because the line ends there.`,...t.some(e=>e.raise&&!e.pipe)?[`If the line is above the openings, start with the lift at the opening, and put the splitter or the merger on its end.`]:[],...e.rows>1?[`Join them along the rows.`]:[],...a?[`${e.rows>1?`At the last row, go`:`Go`} up to the next floor on the side away from the blueprints${e.rows>1?`, and back along its rows`:``}.`+(e.floors>2?` The next way up is beside this one, so that no two are in one place.`:``)]:[]]}(o)}(e,n.blueprint(`Iron Rods`),t)}),n({id:`through`,title:`Pipes through the floors`,text:`through tells where a pipe can go straight up to the next floor. Without it, the pipe goes around the blueprints.`,files:[`Plastic`],controls:{floors:X(`Floors`,2,1,3),inside:s_(`Through the blueprints`,!0)},draw:(e,t,n)=>n_(e,n.blueprint(`Plastic`),t)}),n({id:`solve`,title:`A whole factory`,text:`solve of a Network finds how much of each blueprint a goal needs, and copies how many copies that is. If a limit holds the goal back, shortfalls says which one.`,files:[`Iron Ingots`,`Iron Rods`,`Reinforced Iron Plates`,`Modular Frames`],controls:{rate:X(`Modular Frames`,6,2,12,{text:e=>`${e}/min`}),limit:X(`Most copies of Iron Ingots`,0,0,4,{text:e=>e?String(e):`No limit`})},draw:(e,t,n)=>dg(e,[`Iron Ingots`,`Iron Rods`,`Reinforced Iron Plates`,`Modular Frames`].map(n.blueprint),t)}),{id:`share`,title:`A plan in a link`,text:`linkTo makes a link to Composer that has a whole plan in it, and planIn reads it.`,controls:{},give:()=>cg()}]}],d_=new URL(`Iron Ingots-DzSgkv8a.sbp`,import.meta.url).href,e1=new URL(`Reinforced Iron Plates-Caa9tuf_.sbp`,import.meta.url).href,t1=new URL(`Modular Frames-C7vsqD31.sbp`,import.meta.url).href,n1=new URL(`Plastic-CAhiJ4Z4.sbp`,import.meta.url).href,r1={"Iron Ingots":d_,"Reinforced Iron Plates":e1,"Iron Rods":new URL(`Iron Rods-Bgl3YEvh.sbp`,import.meta.url).href,"Modular Frames":t1,Plastic:n1,"My Factory":`data:application/octet-stream;base64,DQAAADwAAACAGgYAEQAAAFBlcnNpc3RlbnRfTGV2ZWwAAAAAAAsAAABNeSBGYWN0b3J5ADwAAAAAwMkwLF7fCAAoAAAAAAAAAAAAAAAFAAAAdGVzdAABAAAAAAAAAAAAAADBgyqeIiIiIgAAAgAAAAAAA4EBAAAAAAAALgoAAAAAAACBAQAAAAAAAC4KAAAAAAAAeJztVV1Kw0AQnvoX8S+CPoi+6Al6BLHVSkFLsfioEJM1LDS7YbN5yFPFC/QGHkf0VDrTtGljLWZb0IoOzLDZ2Z35Zr5JYln/8tdkHwCCSjtmoeJCVx3NfKmSK+ZK5UWwhd4TpZykqWTIlE6ghDs2akur2NW57T3UCZF6/l3UcstVPNTlmuNq9J47AQOSxxU0i6ibqIO7DfJupMmyTCQEC9ZQr4XH7rlgHlj4VHelqJ/2btSFzt1YIvOGQvEvmYibikvF0Uuxam3pfHL+6bXT2aH08d1MjTkYbcxYsC9780KGDm3nsZi0x7RsexQyJZpU8sT85CRSL6TPXVjGVUMKNlwUIpr2YJWgpj0pRPNNCYzqBXg4ngOau3RgwYDmrDktjOP4zLDotI6pST6CPtyPCPrrw6oMkyHdRYuise3NzVkQ4pYpjzOVlDVmymnN3rtKzNseF35UaF5vjecVYA7m9ZmMyWdpnYyV1iVV9L3jag/QjgAYp/mn/8a/Sd4B5TDH9w==`},i1=Object.assign({"./examples/belt.ts":`import { beltLine, beltParts, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  { mark, height }: { mark: number; height: number },
) {
  // The points are on the top of the belt.
  const points: Vec3[] = [
    [0, 1, 0],
    [12, 1, 0],
    [12, 1, 10],
    [12, 1 + height, 10],
    [12, 1 + height, 18],
    [28, 1 + height, 18],
  ];
  beltLine(model, model.root, points, { mark, moving: true });
  return beltParts(points).lifts;
}
`,"./examples/categories.ts":`import {
  groupBlueprints,
  readCategories,
  readSaveInfo,
} from "satisfactory-engine/blueprint";

/** save is the content of a .sav file. */
export default function (save: ArrayBuffer) {
  const { session } = readSaveInfo(save); // the start of the file is enough for this
  const categories = readCategories(save);
  const files = ["Floors", "Logic", "Storage"].map((name) => ({ name }));
  return { session, groups: groupBlueprints(files, categories) };
}
`,"./examples/chain.ts":`import {
  chainPower,
  countBuildings,
  drawBlueprint,
  type Blueprint,
} from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { chained }: { chained: boolean },
) {
  const shown = chained ? chainPower(blueprint) : blueprint;
  const drawn = drawBlueprint(model, shown);
  return {
    power: countBuildings(shown)
      .filter((kind) => kind.layer === "power")
      .map((kind) => \`\${kind.count} × \${kind.name}\`),
    "lines through a building": drawn.crossings().length,
  };
}
`,"./examples/clashes.ts":`import { MARK, beltLine, box, type Model, type Vec3 } from "satisfactory-engine/model";
import { clashes } from "satisfactory-engine/plan";

export default function (model: Model, { height }: { height: number }) {
  // prettier-ignore
  const belts: Vec3[][] = [
    [[-12, 2, 0], [12, 2, 0]],
    [[0, height, -12], [0, height, 12]],
  ];
  // prettier-ignore
  const pipe: Vec3[] = [[-12, 2, 6], [12, 2, 6]];
  for (const belt of belts) beltLine(model, model.root, belt, { moving: true });
  model.pipe(model.root, pipe);
  const found = clashes({ belts, pipes: [pipe] });
  for (const { what, at } of found) {
    box(model.root, { size: [3, 3, 3], at, material: MARK.chosen });
    model.label(what, at, { color: "#e0452f" });
  }
  return found;
}
`,"./examples/compose.ts":`import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory, type DesignerName } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { copies, designer }: { copies: number; designer: DesignerName },
) {
  const rods = Factory.fromBlueprint(blueprint),
    { min, max } = rods.analysis.piece,
    width = max[0] - min[0];
  let row = new Factory({ name: "Many Iron Rods" });
  for (let i = 0; i < copies; i++)
    row = row.add({
      id: \`copy \${i + 1}\`,
      factory: rods,
      at: [(i - copies / 2) * width - min[0], 0, 0], // the belts of the copies meet, so they join
    });

  drawBlueprint(model, row.toBlueprint()); // any size
  const outside = row.outside(designer);
  for (const { position } of outside)
    box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  // row.toFiles({ designer }) makes the files for the game, and throws an error if it does not fit.
  return {
    net: row.analysis.net,
    openings: row.analysis.ports.length,
    "does not fit": outside.length,
  };
}
`,"./examples/connectors.ts":`import {
  connectorsOf,
  drawBlueprint,
  kindOf,
  type Blueprint,
  type Building,
} from "satisfactory-engine/blueprint";
import { MATERIALS, beam, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { type }: { type: string }) {
  const building: Building = {
    id: "one",
    type,
    position: [0, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
  };
  const blueprint: Blueprint = {
    name: kindOf(type).name,
    description: "",
    designer: [4, 4, 4],
    cost: [],
    buildings: [building],
    gameBuild: 0,
  };
  drawBlueprint(model, blueprint);
  const connectors = connectorsOf(type);
  for (const { name, pipe, at, way } of connectors) {
    const end = at.map((v, i) => v + 4 * way[i]) as Vec3;
    beam(model.root, {
      from: at,
      to: end,
      width: 0.5,
      material: pipe ? MATERIALS.extractor : MATERIALS.orange,
    });
    model.label(name, end);
  }
  return connectors;
}
`,"./examples/curve.ts":`import { curve, roundedSpline } from "satisfactory-engine/blueprint";
import { MATERIALS, cylinder, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { radius }: { radius: number }) {
  const corners: Vec3[] = [
    [0, 1, 0],
    [20, 1, 0],
    [20, 1, 20],
    [40, 1, 20],
  ];
  const spline = roundedSpline(corners, radius); // the points that the game saves, each with two directions
  model.belt(model.root, curve(spline), { moving: true });
  for (const { at } of spline)
    cylinder(model.root, {
      radius: 0.3,
      height: 3,
      at: [at[0], 1.5, at[2]],
      material: MATERIALS.orange,
    });
  return spline;
}
`,"./examples/decks.ts":`import { drawCopy, upperFloor, type Blueprint } from "satisfactory-engine/blueprint";
import { createViewer, type Decks } from "satisfactory-engine/model";

export default function (element: HTMLElement, blueprint: Blueprint) {
  const viewer = createViewer(element);
  return ({ decks }: { decks: Decks }) => {
    viewer.show({
      key: blueprint.name,
      label: \`\${blueprint.name}, \${decks}\`,
      decks, // "split", "built", "low" or "up"
      build: (model) => drawCopy(model, model.root, blueprint),
      camera: () => ({ az: -2.45, el: 0.4, dist: 100, cx: 0, cz: 0 }),
      height: (gap) => 12 + gap / 2, // gap is the space between the decks
    });
    return { upperFloor: upperFloor(blueprint) };
  };
}
`,"./examples/details.ts":`import {
  MATERIALS,
  arrow,
  box,
  fan,
  floodlight,
  floorHole,
  liftHead,
  pillarSupport,
  pipelineJunction,
  railing,
  ring,
  ruler,
  sign,
  streetLight,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  const label = (name: string, x: number, y: number, z = 0) =>
    model.label(name, [x, y, z]);
  box(root, {
    size: [64, 1, 24],
    at: [24, -0.5, 4],
    material: MATERIALS.slab,
    edges: true,
  });
  streetLight(root, { at: [-4, 0, 0], direction: 1 });
  label("streetLight", -4, 10, 5);
  floodlight(root, { at: [6, 9, 0] });
  label("floodlight", 6, 9.5, 2);
  fan(root, { at: [14, 2, 0] });
  label("fan", 14, 4);
  sign(root, { at: [22, 3, 0], width: 6, height: 3, text: "Iron Rods", facing: "z" });
  label("sign", 22, 4.6);
  pillarSupport(root, {
    at: [31, 0, 0],
    height: 6,
    bottomWidth: 4,
    topWidth: 2,
    material: MATERIALS.concrete,
  });
  label("pillarSupport", 31, 6);
  ruler(root, { at: [38, 0], heights: [0, 4, 8] });
  label("ruler", 38, 8);
  ring(root, { at: [46, 2, 0], axis: "z", material: MATERIALS.orange });
  label("ring", 46, 3.5);

  arrow(root, { at: [0, 0, 10], direction: 0 });
  label("arrow", 0, 0, 10);
  floorHole(root, { at: [9, -0.5, 10], joins: "lift" });
  floorHole(root, { at: [14, -0.5, 10], joins: "pipe" });
  floorHole(root, { at: [19, -0.5, 10], joins: "hypertube" });
  label("floorHole", 14, 0, 10);
  liftHead(root, { at: [27, 1, 10], way: [0, 1], end: "bottom" });
  label("liftHead", 27, 2, 10);
  pipelineJunction(root, { at: [35, 1, 10] });
  label("pipelineJunction", 35, 2, 10);
  railing(root, { from: [42, 0, 10], to: [52, 0, 10] });
  label("railing", 47, 1.2, 10);
}
`,"./examples/hypertubes.ts":`import {
  elevatorShaft,
  elevatorStop,
  hypertube,
  hypertubeEntrance,
  hypertubeJunction,
  hypertubeRegulator,
  ladder,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  hypertubeEntrance(root, { at: [0, 2, 0] });
  model.label("hypertubeEntrance", [0, 3.4, -1]);
  // prettier-ignore
  const way: Vec3[] = [[0, 2, 0.7], [0, 2, 18], [0, 14, 30], [22, 14, 30]];
  hypertube(root, { points: way });
  model.rider(root, way);
  model.label("hypertube", [0, 9, 24]);
  hypertubeRegulator(root, { at: [12, 14, 30], axis: "x" });
  model.label("hypertubeRegulator", [12, 15.4, 30]);
  // One opening is toward the tube.
  hypertubeJunction(root, {
    at: [24, 14, 30],
    openings: [
      [-1, 0, 0],
      [1, 0, 0],
      [0, 0, -1],
    ],
  });
  model.label("hypertubeJunction", [24, 15.2, 30]);

  elevatorShaft(root, { at: [22, 0, 6], height: 16 });
  model.label("elevatorShaft", [22, 16, 6]);
  elevatorStop(root, { at: [22, 8, 6] });
  model.label("elevatorStop", [26, 10, 6]);
  ladder(root, { at: [12, 0, 6], height: 8 });
  model.label("ladder", [12, 8, 6]);
}
`,"./examples/idle.ts":`import { drawBlueprint, idleBelts, type Blueprint } from "satisfactory-engine/blueprint";
import { MARK, box, type Model } from "satisfactory-engine/model";
import { canSet, withSettings } from "satisfactory-engine/plan";

export default function (
  model: Model,
  blueprint: Blueprint,
  { recipe }: { recipe: string },
) {
  const refineries = blueprint.buildings.filter(canSet);
  const changed = withSettings(
    blueprint,
    new Map(refineries.map((b) => [b.id, { recipe }])),
  );
  drawBlueprint(model, changed); // no item moves on an idle belt
  const idle = idleBelts(changed.buildings);
  for (const { id, position } of changed.buildings)
    if (idle.has(id))
      box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  return { idle: idle.size };
}
`,"./examples/lanes.ts":`import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { MARK, box, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { turned }: { turned: boolean },
) {
  const factory = Factory.fromBlueprint(blueprint);
  const inputs = factory.analysis.lanes.filter(({ port }) => !port.out && port.turns);
  const shown = turned ? factory.withTurnedLanes(inputs) : factory;
  drawBlueprint(model, shown.toBlueprint());
  const { lanes } = shown.analysis;
  for (const { port, at, next } of lanes) {
    model.label(port.out ? "Output" : "Input", at, { lane: true, out: port.out });
    if (!next) continue;
    model.label("next", next); // here the lane goes on to the next copy
    box(model.root, {
      size: at.map((v, i) => Math.abs(v - next[i]) + 2.2) as Vec3,
      at: at.map((v, i) => (v + next[i]) / 2) as Vec3,
      material: MARK.chosen,
    });
  }
  return lanes.map(({ port, lines, joints }) => ({
    out: port.out,
    belts: lines.size,
    joints: joints.size,
  }));
}
`,"./examples/machines.ts":`import {
  machine,
  machineTip,
  type Machine,
  type MachineKind,
  type Model,
} from "satisfactory-engine/model";

const SIZES: [kind: MachineKind, width: number, length: number, height: number][] = [
  ["smelter", 5, 10, 8.5],
  ["constructor", 8, 10, 8.5],
  ["foundry", 10, 10, 9],
  ["assembler", 9, 16, 11],
  ["manufacturer", 18, 20, 12],
  ["blender", 18, 16, 15],
  ["refinery", 10, 22, 30],
];

export default function (model: Model) {
  let x = 0;
  for (const [kind, width, length, height] of SIZES) {
    const m: Machine = { kind, at: [x + width / 2, 0, 0], width, length, height };
    machine(model.root, m);
    model.label(kind, machineTip(m)); // the place on the machine where a label points
    x += width + 4;
  }
}
`,"./examples/marks.ts":`import {
  drawBlueprint,
  markOf,
  upgraded,
  type Blueprint,
} from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, blueprint: Blueprint, { mark }: { mark: number }) {
  const belts = blueprint.buildings.filter((b) => /^Conveyor(Belt|Lift)/.test(b.type));
  const faster = upgraded(blueprint, new Map(belts.map((b) => [b.id, mark])));
  drawBlueprint(model, faster);
  return {
    before: markOf(belts[0]),
    after: markOf(faster.buildings.find((b) => b.id === belts[0].id)!),
  };
}
`,"./examples/materials.ts":`import {
  MACHINE_COLORS,
  MATERIALS,
  beltMaterial,
  box,
  cssColor,
  machineMaterial,
  modColor,
  modMaterial,
  pipeMaterial,
  type MachineKind,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const row = (
    z: number,
    list: [name: string, material: Parameters<typeof box>[1]["material"]][],
  ) =>
    list.forEach(([name, material], i) => {
      box(model.root, { size: [6, 2, 5], at: [i * 7, 1, z], material, edges: true });
      model.label(name, [i * 7, 2, z]);
    });
  const machines = Object.keys(MACHINE_COLORS) as MachineKind[];
  row(
    0,
    machines.map((kind) => [kind, machineMaterial[kind]]),
  );
  row(
    9,
    [1, 2, 3, 4, 5, 6].map((mark) => [\`Belt Mk.\${mark}\`, beltMaterial(mark)]),
  );
  row(18, [
    ...[1, 2].map((mark): [string, ReturnType<typeof pipeMaterial>] => [
      \`Pipe Mk.\${mark}\`,
      pipeMaterial(mark),
    ]),
    ["MATERIALS.orange", MATERIALS.orange],
    ["MATERIALS.concrete", MATERIALS.concrete],
    ["MATERIALS.glass", MATERIALS.glass],
    ["FicsitWiremod", modMaterial("FicsitWiremod")], // each mod has a color of its own
  ]);
  return {
    smelter: cssColor(MACHINE_COLORS.smelter),
    FicsitWiremod: cssColor(modColor("FicsitWiremod")),
  };
}
`,"./examples/networks.ts":`import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { MATERIALS, beam, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { kind }: { kind: "belts" | "power" },
) {
  const factory = Factory.fromBlueprint(blueprint),
    network = factory[kind]; // also: factory.pipes
  // Draw only what is in the network.
  const buildings = factory.buildings.filter((b) => network.nodes.has(b.id));
  drawBlueprint(model, factory.with({ buildings }).toBlueprint());

  const above = (id: string): Vec3 => {
    const [x, y, z] = network.nodes.get(id)!.building!.position;
    return [x, y + 11, z];
  };
  for (const { from, to } of network.links)
    beam(model.root, {
      from: above(from),
      to: above(to),
      width: 0.6,
      material: MATERIALS.orange,
    });
  return {
    nodes: network.nodes.size,
    links: network.links.length,
    groups: network.groups.map((nodes) => nodes.length), // for power, each is one grid
  };
}
`,"./examples/numbers.ts":`import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { canSet } from "satisfactory-engine/plan";

export default function (
  model: Model,
  blueprint: Blueprint,
  { clock }: { clock: number },
) {
  // The constructor for the Iron Rods gets another clock speed.
  const rods = blueprint.buildings.find(
    (b) => canSet(b) && b.recipeClass === "Recipe_IronRod",
  )!;
  const changed = Factory.fromBlueprint(blueprint).withSettings(
    new Map([[rods.id, { clock }]]),
  );
  drawBlueprint(model, changed.toBlueprint());

  const { plates, net, power, notes } = changed.analysis;
  for (const { lines, at, size, rank, wrong } of plates)
    model.label(lines[0], at, {
      sub: lines.slice(1).join("\\n"),
      color: wrong ? "#e0452f" : undefined,
      stamp: { size, n: 1, rank },
      dark: rank > 0,
    });
  return { net, power, notes };
}
`,"./examples/pick.ts":`import {
  describeBuilding,
  drawBlueprint,
  type Blueprint,
  type Drawn,
} from "satisfactory-engine/blueprint";
import { createViewer } from "satisfactory-engine/model";
import { numbersOf } from "satisfactory-engine/plan";

export default function (
  element: HTMLElement,
  blueprint: Blueprint,
  tell: (about: object) => void,
) {
  const numbers = numbersOf(blueprint);
  let drawn: Drawn;
  const viewer = createViewer(element, {
    onHover(at) {
      drawn.mark("hover", at && drawn.pick(at.ray));
      viewer.refresh();
    },
    onClick(at) {
      const building = drawn.pick(at.ray);
      drawn.mark("chosen", building);
      viewer.refresh();
      if (building) tell(describeBuilding(building, blueprint, numbers));
    },
  });
  viewer.show({
    key: blueprint.name,
    label: blueprint.name,
    build: (model) => (drawn = drawBlueprint(model, blueprint)),
    camera: () => ({ az: -2.45, el: 0.5, dist: 48, cx: -4, cz: 0 }),
    height: () => 3,
  });
  tell(
    describeBuilding(
      blueprint.buildings.find((b) => b.type === "ConstructorMk1")!,
      blueprint,
      numbers,
    ),
  );
}
`,"./examples/piece.ts":`import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { frame, type Model, type Vec3 } from "satisfactory-engine/model";
import { itemName } from "satisfactory-engine/plan";

export default function (model: Model, blueprint: Blueprint) {
  drawBlueprint(model, blueprint);
  const { ports, net, piece } = Factory.fromBlueprint(blueprint).analysis,
    { min, max } = piece;
  for (const { at, out, items } of ports)
    model.label(out ? "Output" : "Input", at, {
      sub: items.map(itemName).join(" or "),
      lane: true,
      out,
    });
  frame(model.root, {
    size: max.map((v, i) => v - min[i]) as Vec3,
    at: max.map((v, i) => (v + min[i]) / 2) as Vec3,
  });
  return net; // in a minute: above 0 it makes the item, and below 0 it needs it
}
`,"./examples/pipes.ts":`import { junctionsOf, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { mark }: { mark: number }) {
  // prettier-ignore
  const pipes: Vec3[][] = [
    [[0, 1, 0], [30, 1, 0]],
    [[10, 1, 0], [10, 1, 12], [0, 1, 12]],
    [[20, 1, 0], [20, 9, 0], [20, 9, 12]],
  ];
  model.pipes(model.root, pipes, { mark, arrows: true });
  const junctions = junctionsOf(pipes); // the model draws a junction at each of these
  for (const at of junctions) model.label("junction", at);
  return junctions;
}
`,"./examples/power.ts":`import {
  coalGenerator,
  fuelGenerator,
  miner,
  powerPole,
  wallOutlet,
  waterExtractor,
  wire,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  coalGenerator(root, { at: [0, 0, 0] });
  model.label("coalGenerator", [0, 9, -6]);
  fuelGenerator(root, { at: [22, 0, 0] });
  model.label("fuelGenerator", [22, 11, 0]);
  waterExtractor(root, { at: [50, 0, -4] });
  model.label("waterExtractor", [50, 11, 0]);
  miner(root, { at: [70, 0, 0], mark: 2 });
  model.label("miner", [70, 17, 0]);

  // prettier-ignore
  const poles: Vec3[] = [[8, 7, 16], [35, 7, 16], [62, 7, 16]];
  for (const [x, height, z] of poles) powerPole(root, { at: [x, 0, z], height });
  model.label("powerPole", poles[0]);
  wire(root, { from: poles[0], to: poles[1] });
  wire(root, { from: poles[1], to: poles[2] });
  model.label("wire", [21.5, 5, 16]);
  wallOutlet(root, { at: [70, 5, 9.4], axis: "z" });
  model.label("wallOutlet", [70, 5, 9.4]);
}
`,"./examples/read.ts":`import {
  countBuildings,
  drawBlueprint,
  readBlueprint,
  type Layer,
} from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";

/** file is the content of a .sbp file, such as from file.arrayBuffer(). */
export default function (
  model: Model,
  file: ArrayBuffer,
  { layer }: { layer: Layer | "all" },
) {
  const blueprint = readBlueprint("Reinforced Iron Plates", file);
  const drawn = drawBlueprint(model, blueprint);
  if (layer !== "all")
    for (const [name, group] of Object.entries(drawn.layers))
      group.visible = name === layer;
  return countBuildings(blueprint)
    .filter((kind) => layer === "all" || kind.layer === layer)
    .map((kind) => \`\${kind.count} × \${kind.name}\`);
}
`,"./examples/recipes.ts":`import { machine, type Model } from "satisfactory-engine/model";
import {
  RECIPES,
  boostOf,
  powerOf,
  rateText,
  ratesOf,
  itemName,
  number,
  shardsFor,
  somersloopSlots,
} from "satisfactory-engine/plan";

export default function (
  model: Model,
  { recipe, clock, somersloops }: { recipe: string; clock: number; somersloops: number },
) {
  const r = RECIPES[recipe],
    slots = somersloopSlots(r.machine),
    boost = boostOf(r.machine, Math.min(somersloops, slots)),
    rates = ratesOf(r, clock, boost);
  machine(model.root, {
    kind: "assembler",
    at: [0, 0, 0],
    width: 9,
    length: 16,
    height: 11,
  });
  const side = (list: [item: string, perMinute: number][], z: number, out: boolean) =>
    list.forEach(([item, rate], i) => {
      const x = (i - (list.length - 1) / 2) * 5;
      model.belt(
        model.root,
        out
          ? [
              [x, 1, z],
              [x, 1, z + 10],
            ]
          : [
              [x, 1, z - 10],
              [x, 1, z],
            ],
        { moving: true },
      );
      model.label(itemName(item), [x, 1, z + (out ? 9 : -9)], {
        sub: rateText(item, rate),
        lane: true,
        out,
      });
    });
  side(rates.in, -8, false);
  side(rates.out, 8, true);
  return {
    power: \`\${number(powerOf(r, clock, boost))} MW\`,
    shards: shardsFor(clock),
    slots,
    boost,
  };
}
`,"./examples/repeat.ts":`import {
  machine,
  merge,
  repeat,
  turned,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";

export default function (model: Model, { count }: { count: number }) {
  const shape = turned(model.root); // the first one
  machine(shape, {
    kind: "constructor",
    at: [0, 0, 0],
    width: 8,
    length: 10,
    height: 8.5,
  });
  const before = shape.children.length;
  merge(shape); // one part for each material

  const side = Math.ceil(Math.sqrt(count)),
    places = Array.from({ length: count }, (_, i): Vec3 => [
      (i % side) * 10,
      0,
      Math.floor(i / side) * 12,
    ]);
  repeat(model.root, shape, places.slice(1));
  return {
    "parts of one": before,
    "after merge": shape.children.length,
    "after repeat": model.root.children.length - 1,
  };
}
`,"./examples/routes.ts":`import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { MATERIALS, beam, type Model, type Vec3 } from "satisfactory-engine/model";
import { canSet, itemName } from "satisfactory-engine/plan";

export default function (model: Model, blueprint: Blueprint) {
  drawBlueprint(model, { ...blueprint, buildings: blueprint.buildings.filter(canSet) }); // only the machines
  const above = (id: string): Vec3 => {
    const [x, y, z] = blueprint.buildings.find((b) => b.id === id)!.position;
    return [x, y + 13, z];
  };
  // Belts, splitters and mergers are not in a route.
  const { analysis } = Factory.fromBlueprint(blueprint),
    routes = analysis.routes.filter((route) => route.from && route.to);
  for (const { from, to, item } of routes) {
    const [a, b] = [above(from!), above(to!)];
    beam(model.root, { from: a, to: b, width: 0.6, material: MATERIALS.orange });
    model.label(itemName(item), a.map((v, i) => (v + b[i]) / 2) as Vec3);
  }
  return routes.map(({ item }) => itemName(item));
}
`,"./examples/shapes.ts":`import {
  MATERIALS,
  beam,
  box,
  cylinder,
  drum,
  extrude,
  frame,
  quad,
  ramp,
  ribbon,
  turned,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  /** A group at its own place, with a label above it. */
  const place = (name: string, column: number, row: number) => {
    model.label(name, [column * 9, 5, row * 10]);
    return turned(model.root, { at: [column * 9, 0, row * 10] });
  };
  box(place("box", 0, 0), {
    size: [4, 4, 4],
    at: [0, 2, 0],
    material: MATERIALS.orange,
    edges: true,
  });
  cylinder(place("cylinder", 1, 0), {
    radius: 2,
    height: 4,
    at: [0, 2, 0],
    material: MATERIALS.steel,
  });
  drum(place("drum", 2, 0), {
    radius: 2.4,
    bottom: 0,
    top: 4,
    at: [0, 0],
    sides: 8,
    material: MATERIALS.generator,
  });
  beam(place("beam", 3, 0), {
    from: [-2, 0, -2],
    to: [2, 4, 2],
    width: 0.6,
    material: MATERIALS.orange,
  });
  ramp(place("ramp", 4, 0), {
    at: [-3, 0, -2],
    length: 6,
    height: 4,
    width: 4,
    material: MATERIALS.concrete,
  });
  const corners: [x: number, y: number][] = [
    [-2, 0],
    [2, 0],
    [2, 2],
    [0, 4],
    [-2, 2],
  ];
  extrude(place("extrude", 0, 1), {
    corners,
    width: 4,
    material: MATERIALS.extractor,
    edges: true,
  });
  ribbon(place("ribbon", 1, 1), {
    points: [
      [-3, 1, -2],
      [0, 1, -2],
      [0, 3, 3],
    ],
    material: MATERIALS.slate,
  });
  quad(place("quad", 2, 1), {
    corners: [
      [-2, 1, -2],
      [2, 1, -2],
      [2, 4, 2],
      [-2, 4, 2],
    ],
    material: MATERIALS.glass,
  });
  frame(place("frame", 3, 1), { size: [5, 4, 5], at: [0, 2, 0] });
  box(turned(place("turned", 4, 1), { turns: 0.5 }), {
    size: [4, 4, 4],
    at: [0, 2, 0],
    material: MATERIALS.splitter,
    edges: true,
  });
}
`,"./examples/share.ts":`import { hasPlan, linkTo, planIn } from "satisfactory-engine/plan";

export default async function () {
  const plan = { name: "Iron", text: JSON.stringify({ planner: 1, places: [] }) }; // a plan as Composer saves it
  const link = await linkTo("https://nixpulvis.com/satisfactory-composer/", plan);
  const { hash } = new URL(link);
  return { link, hasPlan: hasPlan(hash), plan: await planIn(hash) };
}
`,"./examples/sink.ts":`import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { itemName, sinkPoints } from "satisfactory-engine/plan";

const ITEMS = [
  "Desc_IronIngot",
  "Desc_IronPlate",
  "Desc_IronPlateReinforced",
  "Desc_ModularFrame",
  "Desc_ModularFrameHeavy",
];

export default function (model: Model) {
  // The height of each block is on a log scale.
  ITEMS.forEach((item, i) => {
    const points = sinkPoints(item),
      height = 3 * Math.log10(points + 1);
    box(model.root, {
      size: [5, height, 5],
      at: [i * 7, height / 2, 0],
      material: MATERIALS.orange,
      edges: true,
    });
    model.label(itemName(item), [i * 7, height, 0], { sub: \`\${points} points\` });
  });
}
`,"./examples/solve.ts":`import { drawCopy, type Blueprint } from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";
import { Factory, Network, type NetworkLink } from "satisfactory-engine/factory";

const LINKS: NetworkLink[] = [
  { id: "a", from: "Iron Ingots", to: "Iron Rods", item: "Desc_IronIngot" },
  { id: "b", from: "Iron Ingots", to: "Reinforced Iron Plates", item: "Desc_IronIngot" },
  { id: "c", from: "Iron Rods", to: "Modular Frames", item: "Desc_IronRod" },
  {
    id: "d",
    from: "Reinforced Iron Plates",
    to: "Modular Frames",
    item: "Desc_IronPlateReinforced",
  },
];

export default function (
  model: Model,
  blueprints: Blueprint[],
  { rate, limit }: { rate: number; limit: number },
) {
  const network = new Network({
    nodes: blueprints.map((b) => ({
      id: b.name,
      ...Factory.fromBlueprint(b).analysis.piece,
    })),
    links: LINKS,
  });
  const solution = network.solve({
    stops: {
      "Modular Frames": { goal: { item: "Desc_ModularFrame", rate } },
      ...(limit && { "Iron Ingots": { limit } }), // the most copies
    },
  });

  // One row for each blueprint, with as many copies as it needs.
  let z = 0;
  for (const blueprint of blueprints) {
    const { min, max } = network.nodes.get(blueprint.name)!,
      { copies, speed } = solution.copies(blueprint.name);
    for (let n = 0; n < copies; n++)
      drawCopy(model, model.root, blueprint, {
        at: [n * (max[0] - min[0] + 4), 0, z - min[2]],
      });
    model.label(\`\${copies} × \${blueprint.name}\`, [0, max[1], z + (max[2] - min[2]) / 2], {
      sub: \`\${Math.round(speed * 100)}%\`,
      stamp: { size: 20, n: 1 },
    });
    z += max[2] - min[2] + 10;
  }
  return {
    runs: solution.runs,
    flows: solution.flows,
    needs: solution.needs["Iron Ingots"],
    shortfalls: solution.shortfalls,
  };
}
`,"./examples/speeds.ts":`import type { Model } from "satisfactory-engine/model";
import { BELTS, PIPES, markFor, perMinute } from "satisfactory-engine/plan";

export default function (model: Model, { rate }: { rate: number }) {
  const belt = markFor(rate), // 0 if no belt is fast enough
    pipe = markFor(rate, true);
  if (belt)
    model.belt(
      model.root,
      [
        [0, 1, 0],
        [30, 1, 0],
      ],
      { mark: belt, moving: true },
    );
  if (pipe)
    model.pipe(
      model.root,
      [
        [0, 1, 6],
        [30, 1, 6],
      ],
      { mark: pipe, arrows: true },
    );
  model.label(belt ? \`Belt Mk.\${belt}\` : "No belt", [15, 1.7, 0], {
    sub: perMinute(rate, false),
  });
  model.label(pipe ? \`Pipe Mk.\${pipe}\` : "No pipe", [15, 1.7, 6], {
    sub: perMinute(rate, true),
  });
  return { BELTS, PIPES };
}
`,"./examples/splitters.ts":`import {
  merger,
  priorityMerger,
  programmableSplitter,
  smartSplitter,
  splitter,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model, { turns }: { turns: number }) {
  const { root } = model;
  splitter(root, { at: [0, 0, 0], turns });
  merger(root, { at: [6, 0, 0], turns });
  // What is not here is as in a new one: all through the center.
  smartSplitter(root, { at: [12, 0, 0], turns, left: "item", right: "overflow" });
  programmableSplitter(root, { at: [18, 0, 0], turns, left: ["item", "overflow"] });
  priorityMerger(root, { at: [24, 0, 0], turns, center: "high", left: "medium" });

  const names = ["Splitter", "Merger", "Smart Splitter", "Programmable Splitter"];
  [...names, "Priority Merger"].forEach((name, i) => model.label(name, [i * 6, 2, 0]));
}
`,"./examples/stack.ts":`import { drawCopy, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import {
  MATERIALS,
  beltLine,
  box,
  branches,
  type Model,
} from "satisfactory-engine/model";
import { Stack, markFor, wiringSteps } from "satisfactory-engine/plan";

/** Iron Ingots or Iron Rods per minute for one copy. */
const RATE = 45;
const style = (copies: number) => ({ mark: markFor(RATE * copies), moving: true });

export default function (
  model: Model,
  blueprint: Blueprint,
  options: { copies: number; rows: number; floors: number },
) {
  const { root } = model,
    { piece, lanes } = Factory.fromBlueprint(blueprint).analysis,
    stack = new Stack(piece, options);

  for (let i = 0; i < options.copies; i++)
    drawCopy(model, root, blueprint, {
      at: stack.toWorld([0, 0, 0], stack.spot(i)),
      style(belt) {
        const lane = lanes.find(({ lines }) => lines.has(belt.id));
        return style(lane ? stack.carries(lane.port, i) : 1 / 3); // a lane also carries the items of the copies behind it
      },
    });
  // The belts from copy to copy, and those that go to all rows and floors.
  for (const {
    path: [from, to],
    copies,
  } of stack.joins(lanes))
    beltLine(model, root, [from, to], style(copies));
  for (const { port, ...feed } of stack.feeds)
    branches(model, root, {
      ...feed,
      pipe: port.pipe,
      merges: port.out,
      style: (share) => style(options.copies * share),
    });

  for (const port of piece.ports)
    for (const { at, copies } of stack.gates(port))
      model.label(port.out ? "Output" : "Input", at, {
        sub: \`\${RATE * copies}/min\`,
        lane: true,
        out: port.out,
      });
  const { min, max } = stack.solid;
  for (let floor = 0; floor < stack.floors; floor++)
    box(root, {
      size: [max[0] - min[0], piece.slab, max[2] - min[2]],
      at: [
        (min[0] + max[0]) / 2,
        floor * stack.floorHeight + piece.slab / 2,
        (min[2] + max[2]) / 2,
      ],
      material: MATERIALS.slab,
    });
  return wiringSteps(stack); // how to build the lines in the game
}
`,"./examples/storage.ts":`import {
  awesomeSink,
  dimensionalDepot,
  fluidBuffer,
  hub,
  industrialContainer,
  person,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  dimensionalDepot(root, { at: [0, 0, 0] });
  model.label("dimensionalDepot", [0, 4.4, 0]);
  industrialContainer(root, { at: [9, 0, 0] });
  model.label("industrialContainer", [9, 8, 0]);
  fluidBuffer(root, { at: [23, 0, 0] });
  model.label("fluidBuffer", [23, 12, 0]);
  awesomeSink(root, { at: [44, 0, 0] });
  model.label("awesomeSink", [42, 24, 0]);
  hub(root, { at: [64, 0, 0] });
  model.label("hub", [64, 28, 8.4]);
  person(root, { at: [4.5, 0, -8] });
  model.label("person", [4.5, 1.8, -8]);
}
`,"./examples/through.ts":`import { drawCopy, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { branches, type Model } from "satisfactory-engine/model";
import { Stack, pipeRuns } from "satisfactory-engine/plan";

export default function (
  model: Model,
  blueprint: Blueprint,
  { floors, inside }: { floors: number; inside: boolean },
) {
  const { analysis } = Factory.fromBlueprint(blueprint),
    { piece, lanes, through: ways } = analysis,
    flows = analysis.ratesWith(),
    ports = piece.ports.map((port) => ({
      ...port,
      through: inside ? ways.get(port.id) : undefined,
    })),
    stack = new Stack({ ...piece, ports }, { copies: floors, floors });

  // through says where a pipe can go straight on to the next row or floor.
  for (let i = 0; i < floors; i++) {
    // The direction of the fluid in each pipe. It can be another one than in the blueprint alone.
    const runs = new Map(
      lanes.flatMap((lane) => {
        const taps = stack.taps(
          ports.find((p) => p.id === lane.port.id)!,
          i,
        );
        return lane.port.pipe && taps.length
          ? [...(pipeRuns(blueprint, lane, flows, taps) ?? [])]
          : [];
      }),
    );
    drawCopy(model, model.root, blueprint, {
      at: stack.toWorld([0, 0, 0], stack.spot(i)),
      runs: (pipe) => runs.get(pipe.id),
    });
  }
  for (const { port, ...feed } of stack.feeds)
    branches(model, model.root, {
      ...feed,
      pipe: port.pipe,
      merges: port.out,
      arrows: true,
    });
  return Object.fromEntries(ways);
}
`,"./examples/trains.ts":`import {
  railway,
  trainCar,
  trainPlatform,
  trainSignal,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  // A platform is 16 m long and has its own track.
  (["station", "item", "fluid"] as const).forEach((kind, i) => {
    trainPlatform(root, { at: [-16 * i, 0, 0], kind });
    model.label(\`trainPlatform, \${kind}\`, [-16 * i, kind === "station" ? 19 : 13, 0]);
  });
  railway(root, {
    points: [
      [8, 0, 0],
      [56, 0, 0],
    ],
  });
  model.label("railway", [50, 0.4, 0]);
  trainCar(root, { at: [36, 0.4, 0], engine: true });
  model.label("trainCar", [36, 6, 0]);
  trainCar(root, { at: [20, 0.4, 0] });
  trainSignal(root, { at: [48, 0, 0], kind: "path" });
  model.label("trainSignal", [48, 8, 3.4]);
}
`,"./examples/viewer.ts":`import {
  MATERIALS,
  box,
  createViewer,
  machine,
  powerPole,
} from "satisfactory-engine/model";

export default function (element: HTMLElement) {
  const viewer = createViewer(element);
  viewer.show({
    key: "constructor",
    label: "A Constructor beside a power pole",
    build({ root }) {
      box(root, {
        size: [16, 1, 16],
        at: [0, 0.5, 0],
        material: MATERIALS.slab,
        edges: true,
      });
      machine(root, {
        kind: "constructor",
        at: [-2, 1, 0],
        width: 8,
        length: 10,
        height: 8.5,
      });
      powerPole(root, { at: [5, 1, 0], height: 7 });
    },
    camera: () => ({ az: -2.45, el: 0.5, dist: 40, cx: 0, cz: 0 }),
    height: () => 5,
  });
}
`,"./examples/write.ts":`import {
  drawBlueprint,
  readBlueprint,
  writeBlueprint,
  type Blueprint,
  type Building,
} from "satisfactory-engine/blueprint";
import type { Model, Vec3 } from "satisfactory-engine/model";

const building = (
  id: string,
  type: string,
  position: Vec3,
  more: Partial<Building> = {},
): Building => ({
  id,
  type,
  position,
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ...more,
});

export default function (model: Model, { copies }: { copies: number }) {
  const buildings = Array.from({ length: copies }, (_, i) => [
    building(\`floor \${i}\`, "Foundation_8x1_01", [8 * i, 0.5, 0]),
    building(\`smelter \${i}\`, "SmelterMk1", [8 * i, 1, 0], {
      recipeClass: "Recipe_IngotCopper",
      clock: 1.5,
    }),
  ]).flat();
  const blueprint: Blueprint = {
    name: "Copper",
    description: "Made in code",
    designer: [4, 4, 4],
    cost: [],
    buildings,
    gameBuild: 0,
  };
  const { sbp, sbpcfg } = writeBlueprint(blueprint); // the two files for the game

  const again = readBlueprint("Copper", sbp.buffer, sbpcfg.buffer);
  drawBlueprint(model, again);
  return {
    sbp: \`\${sbp.length} bytes\`,
    sbpcfg: \`\${sbpcfg.length} bytes\`,
    cost: again.cost,
  };
}
`}),a1=({id:e})=>i1[`./examples/${e}.ts`].replace(/^ *\/\/ prettier-ignore\n/gm,``).replace(/^import \{\n([^}]*?),?\n\}/gm,(e,t)=>`import { ${t.trim().replace(/\s+/g,` `)} }`).trim(),Q=e=>document.getElementById(e);function $(e,t=[],n={}){let r=document.createElement(e);r.append(...typeof t==`string`?[t]:t);for(let[e,t]of Object.entries(n))r.setAttribute(e,t);return r}var o1=({module:e,name:t})=>`${e}.${t}`,s1=new Map(t.map(e=>[e.name,e])),c1=e=>{let t=s1.get(e);return t&&`#${o1(t)}`},l1=e=>[...e.matchAll(/import (?:type )?\{([^}]*)\} from "satisfactory-engine\/(\w+)"/g)].flatMap(([,e,t])=>e.split(`,`).map(e=>e.trim().replace(/^type /,``)).filter(Boolean).map(e=>`${t}.${e}`)),u1=new Map;async function d1(e){let t=new Map(await Promise.all(e.map(async e=>(u1.has(e)||u1.set(e,fetch(r1[e]).then(t=>t.ok?t.arrayBuffer():Promise.reject(Error(`${e} did not load.`)))),[e,await u1.get(e)]))));return{bytes:e=>t.get(e),blueprint:e=>ds(e,t.get(e))}}function e0(e,{az:t,el:n,aspect:r}){let i=new k(Math.cos(n)*Math.sin(t),Math.sin(n),Math.cos(n)*Math.cos(t)),a=new k(0,1,0).cross(i).normalize(),o=i.clone().cross(a),s=e.getSize(new k).divideScalar(2),c=Math.tan(35*Math.PI/360),l=[-1,1].flatMap(e=>[-1,1].flatMap(t=>[-1,1].map(n=>new k(e,t,n).multiply(s))));return Math.max(...l.map(e=>e.dot(i)+Math.max(Math.abs(e.dot(a))/(c*r),Math.abs(e.dot(o))/c)))*1.1/Math.max(1,1.15/r)}function t0(e){let t=a1(e),n=$(`pre`,``,{class:`result`,tabindex:`0`,"aria-label":`Result`}),r=$(`div`,[$(`h4`,`Result`),n],{class:`result-part`}),i=$(`div`,``,{class:`view`}),a=$(`button`,`Reset view`,{"data-a":`reset`}),o=()=>{},s=Object.entries(e.controls).map(([e,t])=>({key:e,...function(e,t){if(e.is===`choice`){let n=$(`select`,Object.entries(e.options).map(([e,t])=>$(`option`,t,{value:e})));return n.value=e.value,n.onchange=t,{row:$(`label`,[e.label,n]),read:()=>n.value}}let n=$(`input`,``,{type:e.is===`range`?`range`:`checkbox`});if(e.is===`check`)return n.checked=e.value,n.onchange=t,{row:$(`label`,[n,e.label]),read:()=>n.checked};let{min:r,max:i,step:a=1,text:o=String}=e,s=$(`output`,o(e.value));return Object.assign(n,{min:r,max:i,step:a}),n.valueAsNumber=e.value,n.oninput=()=>{s.textContent=o(n.valueAsNumber),t()},{row:$(`label`,[e.label,n,s]),read:()=>n.valueAsNumber}}(t,()=>o())})),c=()=>Object.fromEntries(s.map(({key:e,read:t})=>[e,t()])),l=$(`div`,[...s.map(({row:e})=>e),...`draw`in e?[a]:[]],{class:`tools`}),u=e=>{r.hidden=e===void 0,n.textContent=e===void 0?``:um(e)},d=e=>{console.error(e),r.hidden=!1,n.textContent=`This example did not work. ${e instanceof Error?e.message:``}`};r.hidden=!0;let f=`give`in e?[]:[$(`div`,[i,...l.childElementCount?[l]:[]],{class:`visual`})];async function p(){let t=await d1(e.files??[]);if(`give`in e)return u(await e.give(t));if(`mount`in e){let n=e.mount(i,t,u);return i.classList.remove(`bare`),n?(o=()=>u(n(c())),o()):void 0}let n=it(i,{controls:l});i.classList.remove(`bare`);let r=()=>{let r=new ls;n.show({key:e.id,label:`3D model: ${e.title}`,build(n){u(e.draw(n,c(),t)),r=new ls().setFromObject(n.root)},camera(){let{min:t,max:n}=r,a=e.az??-2.45;return{az:a,el:.5,dist:e0(r,{az:a,el:.5,aspect:i.clientWidth/i.clientHeight}),cx:(t.x+n.x)/2,cz:(t.z+n.z)/2}},height:()=>(r.min.y+r.max.y)/2})},a=!1;o=()=>{a||(a=!0,requestAnimationFrame(()=>{a=!1;try{r()}catch(e){d(e)}}))},r()}return{card:$(`article`,[$(`h3`,[$(`a`,e.title,{href:`#`+e.id})]),$(`p`,e.text),$(`div`,[...f,$(`div`,[$(`pre`,[$(`code`,lm(t,c1))],{class:`code`,tabindex:`0`,"aria-label":`Code`}),r],{class:`text`})],{class:f.length?`example`:`example flat`})],{id:e.id,class:`card`}),uses:l1(t),start:()=>p().catch(d)}}var n0=new Map,r0=new Map,i0=new IntersectionObserver(e=>{for(let{isIntersecting:t,target:n}of e)t&&(i0.unobserve(n),r0.get(n)())},{rootMargin:`500px`});for(let{id:e,name:t,text:n,examples:r}of u_){let i=r.map(e=>{let{card:t,uses:n,start:r}=t0(e);for(let t of n)n0.set(t,[...n0.get(t)??[],e]);return r0.set(t,r),t});Q(`examples`).append($(`section`,[$(`h2`,t),$(`p`,n),...i],{id:e})),Q(`toc`).append($(`a`,t,{href:`#`+e,class:`top`}),...r.map(({id:e,title:t})=>$(`a`,t,{href:`#`+e})))}Q(`toc`).append($(`a`,`All names`,{href:`#reference`,class:`top`}));var a0=t.map(e=>{let{name:t,kind:n,text:r,code:i}=e,a=n0.get(o1(e))??[],[o]=r.split(/(?<=[.])\s/),s=$(`details`,[$(`summary`,[$(`code`,t),$(`span`,n,{class:`kind`}),$(`span`,o,{class:`first`})])],{id:o1(e),class:`name`});return s.ontoggle=()=>{s.childElementCount>1||s.append(...r?[$(`p`,r)]:[],$(`pre`,[$(`code`,lm(i,e=>e===t?void 0:c1(e)))],{class:`code`,tabindex:`0`,"aria-label":`Types`}),...a.length?[$(`p`,[`Examples: `,...a.flatMap(({id:e,title:t},n)=>[n?`, `:``,$(`a`,t,{href:`#`+e})])])]:[])},{entry:e,row:s}}),o0=Object.entries(l_).map(([e,t])=>{let n=a0.filter(({entry:t})=>t.module===e).map(({row:e})=>e);return $(`div`,[$(`h3`,[$(`code`,`satisfactory-engine/${e}`)]),$(`p`,t),...n])});function s0(){let e=document.getElementById(decodeURIComponent(location.hash.slice(1)));e&&(e instanceof HTMLDetailsElement&&(e.open=!e.hidden||e.open),e.scrollIntoView())}Q(`names`).append(...o0),Q(`search`).oninput=e=>{let t=e.target.value.trim().toLowerCase();for(let{entry:e,row:n}of a0)n.hidden=!`${e.name} ${e.text}`.toLowerCase().includes(t);for(let e of o0)e.hidden=!e.querySelector(`details:not([hidden])`);Q(`nothing`).hidden=o0.some(e=>!e.hidden)},addEventListener(`hashchange`,s0);var c0=matchMedia(`(max-width: 1100px)`),l0=()=>Q(`contents`).open=!c0.matches;c0.addEventListener(`change`,l0),l0(),Q(`toc`).addEventListener(`click`,()=>c0.matches&&l0()),s0();for(let e of r0.keys())i0.observe(e);