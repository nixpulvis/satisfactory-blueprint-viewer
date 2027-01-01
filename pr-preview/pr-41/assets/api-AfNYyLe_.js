import{A as se,B as ni,C as da,D as eo,E as i,F as a,G as o,H as s,I as c,J as l,K as u,L as d,M as f,N,O,P,Q,R,S,T as ee,U as y,V,W,Y,_,a as w,b,c as E,ct as D,d as m,dt,f as ne,ft as k,g as re,gt as ie,h as ae,ht as oe,i as A,it as e,j,k as ce,l as le,lt,m as de,mt as et,n as tt,o as nt,ot,p as it,q as at,r as ue,rt,s as ct,st,t as M,tt as p,u as h,ut as F,v as ut,w as te,x as en,y as I,z as tn}from"./factory-Uuun6muW.js";var nn=.05,rn=(e,t)=>{let[n,r]=[t[0]-e[0],t[2]-e[2]],i=Math.hypot(n,r)||1;return[n/i,r/i]},an=([e,t]=[0,1])=>[-e,-t];function on(e,t,n,r={}){let{level:a,lifts:o}=function(e){let t=function(e){let t=e.filter((t,n)=>!n||t.some((t,r)=>Math.abs(t-e[n-1][r])>nn));return t.filter((e,n)=>!n||n===t.length-1||[0,1,2].filter(r=>Math.abs(t[n-1][r]-e[r])<.01&&Math.abs(t[n+1][r]-e[r])<.01).length<2)}(e),n=[[t[0]]],r=[];return t.slice(1).forEach((e,i)=>{let a=t[i];if(e[0]===a[0]&&e[2]===a[2]&&Math.abs(e[1]-a[1])>.3){let[o,s]=i?[t[i-1],a]:[e,t[i+2]??e],c=i?rn(a,t[i-1]):void 0,l=t[i+2]&&rn(e,t[i+2]);r.push({x:a[0],z:a[2],from:a[1],to:e[1],along:Math.abs(s[0]-o[0])>Math.abs(s[2]-o[2])?`x`:`z`,ways:[c??an(l),l??an(c)]}),n.push([e])}else n.at(-1).push(e)}),{level:n.filter(e=>e.length>1),lifts:r}}(n);for(let n of a)e.belt(t,ni(n.map(([e,,t])=>[e,t])).map(([e,t])=>[e,n[0][1],t]),r);for(let{x:n,z:a,from:s,to:c,along:l,ways:u}of o)e.lift(d(t,{at:[n,0,a],turns:+(l===`x`)}),{at:[0,0],bottom:Math.min(s,c)-.1,top:Math.max(s,c)-.1,down:s>c,...r}),[s,c].forEach((e,o)=>i(t,{at:[n,e-.1,a],way:u[o],end:e===Math.max(s,c)?`top`:`bottom`,mark:r.mark}))}function sn(e,t,{pipe:n,merges:r,parts:i,joints:a,holes:o=[],arrows:s,style:c}){for(let e of o)ee(t,{...e,joins:`pipe`});if(n)return e.pipes(t,i.map(e=>e.path),{arrows:s,mark:e=>c?.(i[e].share).mark??1});for(let{path:n,share:r}of i)on(e,t,n,c?.(r));for(let e of a)S(t,{at:[e[0],e[1]-1.1,e[2]],ports:da(e,i,{merges:r})})}var cn=class extends lt{instanceMatrix;count;isInstancedMesh=!0;instanceColor=null;morphTexture=null;constructor(e,t,n,r){super(e,t),this.instanceMatrix=n,this.count=r}dispose(){this.dispatchEvent({type:`dispose`})}},ln=[{name:`Distribution Platform`,needs:[[`Desc_SpaceElevatorPart_1`,50]]},{name:`Construction Dock`,needs:[[`Desc_SpaceElevatorPart_1`,1e3],[`Desc_SpaceElevatorPart_2`,1e3],[`Desc_SpaceElevatorPart_3`,100]]},{name:`Main Body`,needs:[[`Desc_SpaceElevatorPart_2`,2500],[`Desc_SpaceElevatorPart_4`,500],[`Desc_SpaceElevatorPart_5`,100]]},{name:`Propulsion`,needs:[[`Desc_SpaceElevatorPart_7`,500],[`Desc_SpaceElevatorPart_6`,500],[`Desc_SpaceElevatorPart_8`,250],[`Desc_SpaceElevatorPart_9`,100]]},{name:`Assembly`,needs:[[`Desc_SpaceElevatorPart_9`,1e3],[`Desc_SpaceElevatorPart_10`,1e3],[`Desc_SpaceElevatorPart_12`,256],[`Desc_SpaceElevatorPart_11`,200]]}],un=({needs:e},t)=>Math.max(...e.map(([e,n])=>t[e]>0?n/t[e]:1/0)),dn=4,er=4,L=3,tr=4,nr=2.5,rr=8,ir=4,ar=.05,C=(e,t,n)=>[[e,t],[t,-e],[-e,-t],[-t,e]][(n%4+4)%4],or=(e,t)=>({min:e.map((e,n)=>Math.min(e,t[n])),max:e.map((e,n)=>Math.max(e,t[n]))});function z({min:e,max:t},{at:n},r=!1){let i=r?e[0]+t[0]-n[0]:n[0],a=n[2],[,o]=[[i-e[0],[-1,0]],[t[0]-i,[1,0]],[a-e[2]+.5,[0,-1]],[t[2]-a+.5,[0,1]]].reduce((e,t)=>t[0]<e[0]?t:e);return{x:i,far:i>(e[0]+t[0])/2,out:o}}var sr=class{piece;rows;columns;floors;lines;floorHeight;copies;at;turns;back;most;bare;known;constructor(e,{copies:t,rows:n=1,floors:r=1,at:i=[0,0,0],turns:a=0,back:o=!1,floorHeight:s,most:c={}}){this.piece=e;let l=Math.max(1,t),u=(e,t)=>Math.max(1,Math.min(t,Math.round(e))),d=(e=>e.ports.every(t=>!z(e,t).out[1]))(e)?u(n,l):1,f=u(r,Math.ceil(l/d));this.copies=l,this.columns=Math.ceil(l/(d*f)),this.lines=Math.ceil(l/this.columns),this.rows=Math.min(d,this.lines),this.floors=Math.ceil(this.lines/d),this.floorHeight=s??Math.ceil((e.max[1]-e.min[1]+(e.slab??0))/ir-.01)*ir,this.at=i,this.turns=a,this.back=o,this.most=c;let N=t=>z(e,t,this.isBack(t)).out.join(),O=new Set(e.ports.filter(e=>this.isOutside(e)).map(N));this.bare=new Set(e.ports.filter(e=>!O.has(N(e))).map(e=>e.id))}isBack({id:e}){return typeof this.back==`boolean`?this.back:this.back.includes(e)}spot(e){let t=Math.floor(e/this.columns);return[e%this.columns,t%this.rows,Math.floor(t/this.rows)]}end(e){return Math.min(this.copies,(e+1)*this.columns)-1}count(e){return this.end(e)-e*this.columns+1}carries(e,t){let n=Math.floor(t/this.columns),r=t%this.columns;return z(this.piece,e,this.isBack(e)).far?r+1:this.count(n)-r}joins(e){let t=this.piece.max[0]-this.piece.min[0];return e.flatMap(({port:e,at:n,next:r})=>{if(!r||[1,2].some(e=>Math.abs(n[e]-r[e])>ar))return[];let[i,a]=n[0]<r[0]?[n,r]:[r,n];if(i[0]+t-a[0]<ar)return[];let{far:o}=z(this.piece,e,this.isBack(e));return Array.from({length:this.copies},(e,t)=>t).flatMap(t=>{if(t===this.end(Math.floor(t/this.columns)))return[];let n=[this.toWorld(a,this.spot(t)),this.toWorld(i,this.spot(t+1))];return o!==e.out&&n.reverse(),[{port:e,path:n,copy:t,copies:this.carries(e,o?t:t+1)}]})})}blocks({id:e}){let{rows:t,floors:n}=this,r=Math.max(1,Math.floor((this.most[e]??1/0)/this.columns+1e-9)),i={along:t,up:n};for(let e=Math.min(t,r);e>0;e--){let a=Math.ceil(t/e),o=Math.ceil(n/Math.min(n,Math.floor(r/e)));a*o<i.along*i.up&&(i={along:a,up:o})}let[a,o]=[Math.ceil(t/i.along),Math.ceil(n/i.up)],s=[];for(let e=0;e<n;e+=o)for(let n=0;n<t;n+=a)n+e*t<this.lines&&s.push({row:n,floor:e,rows:a,floors:o});return s}linesOf({row:e,floor:t,rows:n,floors:r}){return Array.from({length:this.lines},(e,t)=>t).filter(i=>{let[a,o]=[i%this.rows-e,Math.floor(i/this.rows)-t];return a>=0&&a<n&&o>=0&&o<r})}throughOf(e){return!(this.copies%this.columns>0&&z(this.piece,e,this.isBack(e)).far)&&e.through||{}}steps(e,t){let{row:n,floor:r}=this.throughOf(e),i=this.linesOf(t),{min:a,max:o}=this.piece,s=e=>Math.floor(e/this.rows),c=n&&e.at[2]>(a[2]+o[2])/2,l=e=>i.filter(t=>s(t)===e).sort((e,t)=>c?t-e:e-t);if(!n&&!r){let e=Array.from({length:t.floors},(e,n)=>n%2?l(t.floor+n).reverse():l(t.floor+n)).flat();return e.map((t,n)=>({line:t,from:e[n-1],up:n>0&&s(t)!==s(e[n-1]),inside:!1}))}return Array.from({length:t.floors},(e,n)=>l(t.floor+n)).flatMap((e,t)=>e.map((i,a)=>{if(!t&&!a)return{line:i,up:!1,inside:!1};let o=t>0&&(!a||!!r&&!n);return{line:i,from:o?i-this.rows:e[a-1],up:o,inside:!!(o?r:n)}}))}isOutside(e){return this.blocks(e).some(t=>this.steps(e,t).some(e=>e.from!==void 0&&!e.inside))}toWorld([e,t,n],[r,i,a]=[0,0,0]){let{min:o,max:s}=this.piece,[c,l]=C(e-(o[0]+s[0])/2+r*(s[0]-o[0]),n-(o[2]+s[2])/2+i*(s[2]-o[2]),this.turns);return[this.at[0]+c,this.at[1]+(this.piece.slab??0)+t-o[1]+a*this.floorHeight,this.at[2]+l]}get solid(){let{min:e,max:t}=this.piece,[n,r,i]=e;return or(this.toWorld([n,r-(this.piece.slab??0),i]),this.toWorld(t,[this.columns-1,this.rows-1,this.floors-1]))}get built(){if(this.lines>1||!this.piece.tight)return this.space;let{min:e,max:t}=this.piece.tight;return or(this.toWorld([e[0],e[1]-(this.piece.slab??0),e[2]]),this.toWorld(t,[this.columns-1,this.rows-1,this.floors-1]))}get space(){let{min:e,max:t}=this.solid;if(this.lines<2)return{min:e,max:t};let{room:n}=this.layout,r=this.piece.ports.filter(e=>!this.bare.has(e.id)).map(e=>C(...z(this.piece,e,this.isBack(e)).out,this.turns));for(let[i,a]of[0,2].entries())r.some(e=>e[i]<0)&&(e[a]-=n),r.some(e=>e[i]>0)&&(t[a]+=n);return{min:e,max:t}}get layout(){return this.known??=this.plan()}lineOf(e){return this.layout.lines.get(e.id)??{raise:0,aside:0,lifts:[0,0]}}plan(){let{ports:e,min:t,max:n}=this.piece,r=new Map,i=new Map;for(let t of e){if(this.bare.has(t.id))continue;let{out:e}=z(this.piece,t,this.isBack(t)),n=e.join();r.set(n,[...r.get(n)??[],{port:t,out:e}])}for(let e of r.values()){let[r,a]=[!0,!1].map(t=>e.filter(({port:e})=>this.isOutside(e)===t));r.sort((e,t)=>+t.port.pipe-e.port.pipe||e.port.at[1]-t.port.at[1]);let o=r[0].out[0]?2:0,s=(t[o]+n[o])/2,c=a.map(({port:e})=>e.at[o]),l=a.map(({port:e})=>e.at[1]).sort((e,t)=>e-t),u=-1/0;for(let{port:e}of r){let t=e.at[1],n=e=>e>t+.01?t+Math.max(tr,Math.ceil(e-t-.01)):t;u=n(u+er);for(let e of l)Math.abs(e-u)<3&&(u=n(e+er));i.set(e.id,{raise:u-t,aside:0,lifts:[0,0]})}let d=e=>e<s?1:-1,f=(e,r,i=L)=>Array.from({length:2*(n[o]-t[o])},(e,t)=>i+t/2).flatMap(e=>r.map(t=>e*t)).find(r=>e+r>t[o]+1&&e+r<n[o]-1&&!c.some(t=>Math.abs(t-e)>.1&&Math.abs(t-e-r)<2.1));for(let[e,{port:t}]of[...r.entries()].reverse()){let n=t.at[o],a=d(n),s=i.get(t.id),l=r.slice(0,e).map(e=>e.port.at[o]).filter(e=>Math.abs(e-n)>.1),u=[0,1,2,3,4,5].map(e=>e*nr*a).find(e=>![...c,...l].some(t=>Math.abs(t-n-e)<2.4))??0,N=t.pipe?[]:r.filter(({port:e})=>!e.pipe&&Math.abs(e.at[o]-n)<2.4),O=N.length>1&&N.some(({port:e})=>this.blocks(e).some(e=>e.floor>0)),P=(O&&N.some(({port:e})=>e!==t&&this.blocks(e).some(e=>e.floor>0))||u&&!s.raise)&&f(n,[a]),Q=P&&O&&!this.blocks(t).some(e=>e.floors>2)?P:P&&f(n,[a],Math.abs(P)+L);P&&Q&&(!u||!s.raise)?s.lifts=[P,Q]:s.aside=u,c.push(...[0,...s.lifts].map(e=>n+s.aside+e))}for(let{port:e}of r){let{aside:t,lifts:n}=i.get(e.id),r=e.at[o]+t,a=d(r);n[0]||(n[1]=f(r,[a,-a])??L*a,c.push(r+n[1]))}}return{lines:i,room:r.size?rr:0}}gateOf(e,t=0,n=0){let{x:r,far:i,out:a}=z(this.piece,e,this.isBack(e)),[,o,s]=e.at;return{at:this.toWorld([r+(a[0]?0:n),o,s+(a[0]?n:0)],this.spot(i?this.end(t):t*this.columns)),out:C(...a,this.turns)}}gateAt(e,t){let n=this.linesOf(t),[{line:r}]=this.steps(e,t),i=n.reduce((e,t)=>e+this.count(t),0);if(this.lines<2||this.bare.has(e.id))return{...this.gateOf(e,r),copies:i};let{min:a,max:o}=this.space,{raise:s,aside:c}=this.lineOf(e),{at:l,out:u}=this.gateOf(e,r,c),d=(e,t)=>u[e]?u[e]>0?o[t]:a[t]:l[t];return{at:[d(0,0),l[1]+s,d(1,2)],out:u,copies:i}}gates(e){return this.blocks(e).map(t=>this.gateAt(e,t))}gate(e){return this.gateAt(e,this.blocks(e)[0])}taps(e,t){let n=Math.floor(t/this.columns),{far:r}=z(this.piece,e,this.isBack(e)),i=this.blocks(e).find(e=>this.linesOf(e).includes(n));if(this.lines<2||!i||t!==(r?this.end(n):n*this.columns))return[];let{row:a,floor:o}=this.throughOf(e),s=this.steps(e,i),{from:c,up:l,inside:u}=s.find(e=>e.line===n),d=e=>s.filter(t=>t.from===e&&t.inside).reduce((e,t)=>e+d(t.line),this.count(e)),f=(e,t)=>t?o.at:e>n?a.from:a.to;return[{...c!==void 0&&u&&{at:f(c,l)},copies:-d(n)},...s.filter(e=>e.from===n&&e.inside).map(e=>({at:f(e.line,e.up),copies:d(e.line)}))]}get feeds(){return this.lines<2?[]:this.piece.ports.flatMap(e=>this.blocks(e).map(t=>this.feedOf(e,t))).filter(e=>e.parts.length)}feedOf(e,t){let{copies:n,solid:r}=this,{row:i,floor:a}=this.throughOf(e),{raise:o,aside:s,lifts:c}=this.lineOf(e),l=[],u=[],d=[],f=this.steps(e,t),N=(e,t)=>f.filter(n=>n.from===e&&(t===void 0||n.inside===t)),O=(e,t)=>N(e,t).reduce((e,t)=>e+O(t.line),this.count(e)),P=(t,n=0,i=0)=>{let{at:a,out:c}=this.gateOf(e,t,s+i),l=(e,t)=>e?(e>0?r.max[t]:r.min[t])+e*(dn+n):a[t];return[l(c[0],0),a[1]+o,l(c[1],2)]},Q=({from:e,up:t})=>{let n=f.find(t=>t.line===e);return!!n&&t&&(n.from===void 0||n.up&&!n.inside&&!Q(n))},R=(e,t)=>e.up?c[+!!Q(e)]:(e.from+e.line-2*t)*(1/0),S=e=>{let t=f.find(t=>t.line===e),[n,r]=N(e,!1),i=t.from===void 0||t.inside?0:R(t,e),a=n&&!r?R(n,e):0;return i*a>0?Math.sign(a)*Math.min(Math.abs(i),Math.abs(a)):0},ee=e=>{let[t,n]=[e.from,e.line],[r,i]=[P(t,0,S(t)),P(n,0,S(n))];if(!e.up)return[r,i];let a=c[+!!Q(e)],o=P(t,L,a),s=e=>[e[0],i[1],e[2]];return[r,P(t,0,a),o,s(o),s(P(t,0,a)),s(P(t,0,S(n))),i]},y=(t,n)=>this.toWorld(t,this.spot(z(this.piece,e,this.isBack(e)).far?this.end(n):n*this.columns)),V=(t,r)=>{let i=t.filter((e,n)=>!n||e.some((e,r)=>Math.abs(e-t[n-1][r])>.01));l.push({path:e.out?i.reverse():i,share:r/n})};for(let n of f){let{line:r,from:c,up:l,inside:f}=n,{at:Q,out:R}=this.gateOf(e,r),W=N(r,!1).length>0,Y=W||c===void 0&&this.layout.lines.has(e.id),_=[];if(c===void 0){let n=this.gateAt(e,t).at;Y?_=[n,P(r)]:Math.hypot(...n.map((e,t)=>e-Q[t]))>.01&&V([n,Q],O(r))}else if(!f)_=ee(n);else if(l){let[e,t]=[y(a.at,c),y(a.at,r)];V([e,t],O(r)),u.push(e,t),d.push({at:[t[0],this.at[1]+this.spot(r*this.columns)[2]*this.floorHeight+a.thickness/2,t[2]],thickness:a.thickness})}else{let[e,t]=[Math.min(c,r),Math.max(c,r)],n=[y(i.from,e),y(i.to,t)];V(c<r?n:n.reverse(),O(r))}if(!Y&&(c===void 0||f))continue;let w=P(r),b=o||s?P(r,-3):w,E=R[0]?[b[0],Q[1],Q[2]]:[Q[0],Q[1],b[2]],D=[...b===w?[]:[b],...o?[[b[0],Q[1],b[2]]]:[],...s?[E]:[],Q];if(W||!_.length){_.length&&V(_,O(r));let e=P(r,0,S(r));V([e,w,...D],O(r,!0)),W&&u.push(e)}else V([..._,...D],O(r))}let W=f.filter(e=>!e.inside),Y=W.length>1&&{raise:o,aside:Math.abs(s),rows:W.length,up:W.filter(e=>e.up).length,...c[0]&&{beside:Math.abs(c[0])}};return{port:e,parts:l,joints:u,holes:[...new Map(d.map(e=>[e.at.join(),e])).values()],...Y&&{line:Y}}}},cr=`#plan1=`,lr=5e7;async function ur(e,t){let n=new Blob([e]).stream().pipeThrough(t).getReader(),r=[],i=0;for(let e;!(e=await n.read()).done;)if(r.push(e.value),(i+=e.value.length)>lr)throw Error(`the plan is too large`);return new Uint8Array(await new Blob(r).arrayBuffer())}async function dr(e,{name:t,text:n}){let r=await ur(new TextEncoder().encode(JSON.stringify([t,n])),new CompressionStream(`deflate-raw`)),i=``;for(let e of r)i+=String.fromCharCode(e);return e.split(`#`)[0]+cr+btoa(i).replaceAll(`+`,`-`).replaceAll(`/`,`_`).replace(/=+$/,``)}var ei=e=>e.startsWith(`#plan`);async function ti(e){if(!e.startsWith(cr))throw Error(`another version`);let t=Uint8Array.from(atob(e.slice(7).replaceAll(`-`,`+`).replaceAll(`_`,`/`)),e=>e.charCodeAt(0)),[n,r]=JSON.parse(new TextDecoder().decode(await ur(t,new DecompressionStream(`deflate-raw`))));if(typeof n!=`string`||typeof r!=`string`)throw Error(`not a plan`);return{name:n.slice(0,60),text:r}}var t=[{module:`factory`,name:`Analysis`,kind:`class`,text:`What a factory does: its flows, its efficiency, its power, and what is wrong. The ids are those of the buildings of factory.flat.`,code:`class Analysis {
    readonly factory: Factory;
    constructor(factory: Factory);
    /** The plain data of the factory for a Stack and for an app that plans: its net, its ports, its machines and works, and the space that it takes. */
    get piece(): Piece;
    /** Items or m³ in a minute: above 0 is what it makes, and below 0 is what it needs. What it uses itself does not count. */
    get net(): Map<Item, number>;
    /** The openings where belts and pipes come in and go out. They are the plain data that a Stack takes, thus their items are keys (Item.of). */
    get ports(): Port[];
    /** The machines, in groups with the same recipe, clock speed and efficiency. */
    get machines(): MachineGroup[];
    /** What each building takes, makes and needs, and its efficiency, by its id. */
    get works(): Map<string, Work>;
    /** What each belt, lift and pipe carries, by its id. */
    get flows(): Map<string, Flow>;
    /**
     * The flows if other items come in: itemAt tells which one at each opening. The file does not say that for a machine with more than one belt, thus
     * flows takes the first item of each opening. Without an answer of itemAt, the belts of such a machine are not in the list.
     */
    flowsWith(itemAt: (port: Port) => string | undefined): Map<string, Flow>;
    /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink, by its id. */
    get branches(): Map<string, Branch[]>;
    /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
    get power(): {
        consumption: number;
        maxConsumption: number;
        production: number;
    };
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
    /**
     * The parts of each pipe of a lane, in the direction of the fluid, by the id of the pipe. In a stack, a pipe can also join the copies inside, and then
     * some pipes go the other way. taps are the places where that is (Stack.taps). There is no answer for pipes in a loop.
     */
    pipeRuns(lane: Lane, taps: Tap[], itemAt?: (port: Port) => string | undefined): Map<string, PipeRun[]> | undefined;
    /** The ids of the belts, the lifts, the splitters and the mergers that never carry an item, because of the recipes of the machines. */
    get idle(): Set<string>;
    /** The numbers as plates for a model. */
    get plates(): Plate[];
    /** Belts, lifts and pipes that stand in each other, so that nobody can build them. */
    get clashes(): Clash[];
    /** How much faster than now all of it can run together, until a machine is at 250% or the fastest belt is full. */
    get mostSpeed(): number;
    /** The power grids. A building without a power line is alone in its grid. */
    get grids(): Grid[];
    /** What the game says about a building, and what it does here. */
    describe(building: BuildingData): About;
}`},{module:`factory`,name:`Grid`,kind:`interface`,text:`The buildings that power lines join with each other, and their power in MW, on average.`,code:`interface Grid {
    /** The ids of the buildings. */
    buildings: string[];
    consumption: number;
    production: number;
}`},{module:`factory`,name:`Beam`,kind:`class`,text:`A beam from one place to another.`,code:`class Beam extends Building {
    constructor(from: Vec3, to: Vec3, { type, ...options }?: BeamOptions);
    /** Its length is from one end to the other. */
    get size(): Size;
}`},{module:`factory`,name:`Belt`,kind:`class`,text:`A Conveyor Belt from one end to another, such as \`new Belt(smelter.outputs[0], constructor.inputs[0])\`. Each end is an opening, a building or a place. It
finds its way as in the game, with turns of 90°. Or give a list of points that it goes through, from where the items come in to where they go out. The first
and the last one can be openings too. A place is where a belt joins, 1 m above its floor.`,code:`class Belt extends Line {
    /** The most items that each mark carries in a minute, from Mk.1. */
    static readonly speeds: readonly number[];
    /** The lowest mark that carries this much in a minute, or 0 if none does. */
    static markFor(perMinute: number): number;
    constructor(from: LineEnd, to: LineEnd, options?: MarkedLineOptions);
    constructor(points: (Vec3 | BuildingPort)[], options?: MarkedLineOptions);
    get ports(): BuildingPort[];
    get mark(): number;
    /** The most items that it carries in a minute. */
    get speed(): number;
}`},{module:`factory`,name:`Building`,kind:`class`,text:`Anything that a player builds in the game. The other classes, such as Machine and Belt, extend it, and what needs no class of its own is a Building itself:
a power pole, a container, a wall or a railing. type is its class in the game, without Build_ and _C.
Its values are those of the file (BuildingData), and the rest comes from what the game says about its type.`,code:`class Building implements BuildingData {
    id: string;
    type: string;
    classPath?: string;
    mod?: string;
    settings?: BuildingData["settings"];
    position: Vec3;
    rotation: Quat;
    scale: Vec3;
    stops?: BuildingData["stops"];
    paint?: string;
    reversed?: boolean;
    ends?: BuildingData["ends"];
    constructor(type: BuildingType | (string & {}), { id, at, turns, rotation, height, paint, ends, stops, reversed }?: BuildingOptions);
    /** Give it values of the file. */
    protected set(values: Partial<BuildingData>): void;
    /** The building with the values of a file, in the class for its type: a Machine, a Belt, a Splitter and so on. */
    static from(data: BuildingData): Building;
    /** The name in the game. */
    get name(): string;
    /** The text of the game about it. A building of a mod has none. */
    get description(): string | undefined;
    /**
     * What it costs to build: each item, and how many. It counts the length of what has one, and the Power Shards and
     * Somersloops in a machine. It is undefined if this library does not know it, as for a building of a mod.
     */
    get cost(): [item: Item, count: number][] | undefined;
    /** The power that it needs in MW while it works, as the game says it. A machine without a recipe needs none, and one with a recipe that changes its power has the average. */
    get consumption(): number;
    /** The places where a Power Line can join it. It is empty if it has none, or if nobody measured them. */
    get powerConnectors(): Vec3[];
    /** If its shape or its size is a guess, because this library does not know it well. */
    get isGuess(): boolean;
    /** The kind of thing that it is. A page can hide one layer of a model. */
    get layer(): Layer;
    /** Its size before it is turned, in meters. A line has the size of the space that it takes. */
    get size(): Size;
    /** The middle of its top, or the place on a machine where its plate points to. A label looks good there. */
    get tip(): Vec3;
    /** The places where belts and pipes join it, measured in blueprints that the game saved. */
    get ports(): BuildingPort[];
    /** The \`ports\` where something goes in. A pipe of a junction or a buffer can go both ways, thus it is an input and an output. */
    get inputs(): BuildingPort[];
    /** The \`ports\` where something comes out. */
    get outputs(): BuildingPort[];
    /** What goes in and out. Only a machine has it. */
    protected get items(): {
        needs: Item[];
        makes: Item[];
    };
    /** Draw it in a model, or in one group of the model. moving says if items move on a belt or a lift. It gives the new group. */
    draw(model: Model, { group, moving }?: {
        group?: THREE.Object3D;
        moving?: boolean;
    }): THREE.Group;
}`},{module:`factory`,name:`Hypertube`,kind:`class`,text:"A Hypertube through a list of points. Its entrances and branches are buildings of their own, such as `PipeHyperStart`.",code:`class Hypertube extends Line {
    constructor(points: Vec3[], options?: LineOptions);
}`},{module:`factory`,name:`Lift`,kind:`class`,text:`A Conveyor Lift. at is the place where the items come in. Without a turn, it opens to +x.`,code:`class Lift extends Building {
    /** The most items that each mark carries in a minute, from Mk.1. */
    static readonly speeds: readonly number[];
    /** The lowest mark that carries this much in a minute, or 0 if none does. */
    static markFor(perMinute: number): number;
    /** Its end, relative to its start. */
    top: Vec3;
    /** How its end is turned. */
    topTurn?: Quat;
    /** The ids of the floor holes that it goes through. */
    holes?: BuildingData["holes"];
    constructor({ height, endTurns, mark, ends, holes, ...options }: LiftOptions);
    get ports(): BuildingPort[];
    get mark(): number;
    /** The most items that it carries in a minute. */
    get speed(): number;
}`},{module:`factory`,name:`Line`,kind:`class`,text:`What a player builds along a line. It goes through the points, with a round corner at each point between its ends, and has the curve that the game would give it.`,code:`abstract class Line extends Building {
    /** The points of the curve, relative to its start. */
    path: Vec3[];
    /** The same with only the points that the game saves. */
    spline?: BuildingData["spline"];
    constructor(type: BuildingType | (string & {}), points: Vec3[], { radius, ...options }?: LineOptions);
    /** Its two ends, each with the direction in which the line would go on. */
    protected get tips(): {
        at: Vec3;
        way: Vec3;
    }[];
}`},{module:`factory`,name:`Machine`,kind:`class`,text:`A machine, a miner, a pump or a generator: a building with a recipe and a clock speed. Set them with new or after it, as in the game. In a factory, use
withSettings.`,code:`class Machine extends Building {
    type: MachineType;
    /** The key of its recipe in RECIPES, one of \`recipes\`. A new machine has none. */
    recipe?: string;
    /** The clock speed: 1 is 100%, which is also what it has if it is not set. */
    clock?: number;
    /** How much more it makes with its Somersloops: 2 is the double. */
    readonly boost?: number;
    constructor(type: MachineType, { recipe, clock, somersloops, ...options }?: MachineOptions);
    /** What it can be set to: the keys in RECIPES, by name, with the alternate ones last. */
    get recipes(): string[];
    /** What it takes and makes in a minute, at its clock speed and with its Somersloops. Without a recipe, both lists are empty. */
    get rates(): {
        in: [item: Item, perMinute: number][];
        out: [item: Item, perMinute: number][];
    };
    /** The power that a generator makes in MW. */
    get production(): number;
    /** The Power Shards that its clock speed needs. */
    get powerShards(): number;
    /** The Somersloops in it. */
    get somersloops(): number;
    set somersloops(somersloops: number);
    /** How many Somersloops fit in it. */
    get somersloopSlots(): number;
    protected get items(): {
        needs: Item[];
        makes: Item[];
    };
}`},{module:`factory`,name:`Merger`,kind:`class`,text:`A Conveyor Merger: three inputs and one output.`,code:`class Merger extends Building {
    constructor(options?: SplitterOptions);
}`},{module:`factory`,name:`Pipe`,kind:`class`,text:"A Pipeline from one end to another, or through a list of points. It finds its way as a Belt does, but it can also go straight up. To part it, or to\nturn it at a right angle, put a `PipelineJunction_Cross` between two of them.",code:`class Pipe extends Line {
    /** The most m³ that each mark carries in a minute, from Mk.1. */
    static readonly speeds: readonly number[];
    /** The lowest mark that carries this much in a minute, or 0 if none does. */
    static markFor(perMinute: number): number;
    constructor(from: LineEnd, to: LineEnd, options?: MarkedLineOptions);
    constructor(points: (Vec3 | BuildingPort)[], options?: MarkedLineOptions);
    get ports(): BuildingPort[];
    get mark(): number;
    /** The most m³ that go through it in a minute. */
    get speed(): number;
}`},{module:`factory`,name:`PowerLine`,kind:`class`,text:`A Power Line between two buildings, or between two buildings of a Factory by their ids. Of buildings, it takes the two connectors that are nearest to each
other. It can also hang between two places, but such a line is only for a model: in a factory, it has to join buildings.`,code:`class PowerLine extends Building {
    /** The ids of the two buildings that it joins. */
    wire?: BuildingData["wire"];
    /** Its two ends. */
    line?: BuildingData["line"];
    constructor(from: Building | string | Vec3, to: Building | string | Vec3, { line, ...options }?: Pick<BuildingData, "line"> & {
        id?: string;
    });
    /** The curve that it hangs in, if its two places are known. */
    get curve(): THREE.QuadraticBezierCurve3 | undefined;
}`},{module:`factory`,name:`PriorityMerger`,kind:`class`,text:`A Priority Merger, with a priority for each input. In a new one, all are low.`,code:`class PriorityMerger extends Building {
    /** The priorities from Input1 to Input3, as in the file: 0 is low, 1 is medium and 2 is high. */
    priorities?: number[];
    constructor({ center, left, right, ...options }?: SplitterOptions & Sides<MergerPriority>);
}`},{module:`factory`,name:`ProgrammableSplitter`,kind:`class`,text:`A Programmable Splitter, where each output can have more than one setting. A new one lets all through its center, and nothing to its sides.`,code:`class ProgrammableSplitter extends Building {
    /** Its settings, as in the file. Without them, it has those of a new one. */
    rules?: OutputRule[];
    constructor({ center, left, right, ...options }?: SplitterOptions & Sides<SplitterFilter[]>);
}`},{module:`factory`,name:`Railway`,kind:`class`,text:`A Railway through a list of points.`,code:`class Railway extends Line {
    constructor(points: Vec3[], options?: LineOptions);
}`},{module:`factory`,name:`Sign`,kind:`class`,text:`A sign. Its place is its middle, and without a turn its front is toward +z.`,code:`class Sign extends Building {
    text?: string;
    constructor({ size, text, ...options }?: SignOptions);
}`},{module:`factory`,name:`SmartSplitter`,kind:`class`,text:`A Smart Splitter, with one setting for each output. A new one lets all through its center, and nothing to its sides.`,code:`class SmartSplitter extends Building {
    /** Its settings, as in the file. Without them, it has those of a new one. */
    rules?: OutputRule[];
    constructor({ center, left, right, ...options }?: SplitterOptions & Sides<SplitterFilter>);
}`},{module:`factory`,name:`Splitter`,kind:`class`,text:`A Conveyor Splitter: one input and three outputs.`,code:`class Splitter extends Building {
    constructor(options?: SplitterOptions);
}`},{module:`factory`,name:`BeamOptions`,kind:`interface`,text:``,code:`interface BeamOptions extends Pick<PlaceOptions, "id" | "paint"> {
    /** Which beam it is, by its class in the game. */
    type?: "Beam" | "Beam_Painted" | "Beam_H" | "Beam_Concrete" | "Beam_Shelf" | "Beam_Cable" | "Beam_Cable_Cluster";
}`},{module:`factory`,name:`BuildingOptions`,kind:`interface`,text:``,code:`interface BuildingOptions extends PlaceOptions, Pick<BuildingData, "stops" | "reversed"> {
    /** The height of a ladder, a Personnel Elevator, a Conveyor Pole or a pipe support, or of the floor that a floor hole goes through. All others have one size, and take none. */
    height?: number;
}`},{module:`factory`,name:`BuildingPort`,kind:`interface`,text:`A place where a belt or a pipe joins a building.`,code:`interface BuildingPort {
    /** The building that has it. */
    building: Building;
    /** The name in the game, as in \`ends\`. */
    name: string;
    /** If things come out of it. A pipe of a junction or a buffer can go both ways, and then it is not set. */
    out?: boolean;
    pipe: boolean;
    /** The place in the factory. */
    at: Vec3;
    /** The direction out of the building. */
    way: Vec3;
    /** What the recipe of a machine can bring through it. An empty list is anything, or that no recipe is set. */
    items: Item[];
}`},{module:`factory`,name:`LiftOptions`,kind:`interface`,text:``,code:`interface LiftOptions extends PlaceOptions, Pick<BuildingData, "holes"> {
    /** How far it brings the items up. Less than 0 is down. In the game, it is at least 4 m. */
    height: number;
    /** The quarter turns of its end, as its start sees it. Without them, both open to the same side. */
    endTurns?: number;
    /** The Mk. of it. */
    mark?: number;
}`},{module:`factory`,name:`LineEnd`,kind:`type`,text:"An end of a new belt or pipe: a building, one of its openings (`inputs`, `outputs` or `ports`), or only a place. Of a building, it takes the opening with the\nshortest way.",code:`type LineEnd = Building | BuildingPort | Vec3;`},{module:`factory`,name:`LineOptions`,kind:`interface`,text:`What is special about something that a player builds along a line.`,code:`interface LineOptions extends Pick<PlaceOptions, "id" | "paint" | "ends"> {
    /** The radius of the round corners in meters. In the game, the smallest one is 2 m. */
    radius?: number;
}`},{module:`factory`,name:`MachineOptions`,kind:`interface`,text:``,code:`interface MachineOptions extends PlaceOptions, Setting {
}`},{module:`factory`,name:`MarkedLineOptions`,kind:`interface`,text:``,code:`interface MarkedLineOptions extends LineOptions {
    /** The Mk. of it. */
    mark?: number;
}`},{module:`factory`,name:`MergerPriority`,kind:`type`,text:``,code:`type MergerPriority = "low" | "medium" | "high";`},{module:`factory`,name:`Sides`,kind:`interface`,text:`The three sides of a splitter where items go out, or of a merger where they come in, as a person sees them who looks the way that the items go.`,code:`interface Sides<T> {
    center?: T;
    left?: T;
    right?: T;
}`},{module:`factory`,name:`PlaceOptions`,kind:`interface`,text:`Where something stands, and its paint. All that a player builds takes these.`,code:`interface PlaceOptions extends Pick<BuildingData, "paint" | "ends"> {
    /** Without it, it gets one of its own. */
    id?: string;
    /** The middle of its bottom. The origin of a small part, such as a splitter, is its middle. */
    at?: Vec3;
    /** Quarter turns, as in the models. For another direction, there is \`rotation\`. */
    turns?: number;
    rotation?: Quat;
}`},{module:`factory`,name:`SignOptions`,kind:`interface`,text:``,code:`interface SignOptions extends Omit<PlaceOptions, "ends"> {
    /** The size, as in its class in the game: Large is 8 × 4 m (width × height). */
    size?: SignSize;
    /** What it says in a model. A blueprint file does not get it yet. */
    text?: string;
}`},{module:`factory`,name:`Size`,kind:`interface`,text:`Its size in meters before it is turned.`,code:`interface Size {
    /** Along x. */
    width: number;
    /** Along z. */
    length: number;
    height: number;
}`},{module:`factory`,name:`SplitterFilter`,kind:`type`,text:"The setting of an output: one of the game, or an item, such as `Desc_IronPlate`. `undefined` is Any Undefined: all that no other output has a rule for.",code:'type SplitterFilter = "any" | "none" | "undefined" | "overflow" | (`Desc_${string}` & {}) | (`BP_${string}` & {});'},{module:`factory`,name:`SplitterOptions`,kind:`type`,text:`What a splitter or a merger takes. Its place is its middle, where the belts join. Without a turn, the items go along +x.`,code:`type SplitterOptions = PlaceOptions;`},{module:`factory`,name:`DESIGNERS`,kind:`const`,text:`The sizes of the Blueprint Designers in foundations of 8 m: along x, along z, and up.`,code:`const DESIGNERS: {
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
    /** Read the .sbp file of a blueprint, and its .sbpcfg file for the description. It throws a BlueprintError if it is not one. */
    static read(name: string, sbp: ArrayBuffer, sbpcfg?: ArrayBuffer): Factory;
    /** Its own machines: the buildings that have a recipe and a clock speed. */
    get machines(): readonly Machine[];
    /** The same factory with something else in it, such as other buildings. */
    with(changes: FactoryOptions): Factory;
    /** The factory with one more part. */
    add(part: FactoryPart): Factory;
    /**
     * The factory with other recipes, clock speeds or Somersloops. The function gets each machine of flat, and gives what changes, or nothing. What the game does
     * not have throws an error, as on a machine.
     */
    withSettings(settingOf: (machine: Machine) => Setting | Nothing): Factory;
    /**
     * The factory with faster belts, lifts and pipes. The function gets each one of flat, and gives the least mark for it, or nothing. One that is faster stays,
     * unless the marks are exact.
     */
    withMarks(markOf: (line: Belt | Lift | Pipe) => number | Nothing, options?: {
        exact?: boolean;
    }): Factory;
    /** The factory with some of the lanes of its analysis the other way round, so that their items come in at the other end. All ids stay the same. */
    withTurnedLanes(lanes: Iterable<Pick<Lane, "lines" | "joints">>): Factory;
    /**
     * The factory without its power poles: the power lines go from building to building. In the game this needs the research Upgraded Power Connectors.
     * The lines go through all of the factory, thus it is flat.
     */
    withChainedPower(): Factory;
    /** The same factory without parts: all their buildings are its own. */
    get flat(): Factory;
    /**
     * What it costs to build: each item, and how many. It is the cost in the file if nothing changed since then, and the sum
     * of its buildings otherwise. That sum does not have what this library does not know, such as a building of a mod.
     */
    get cost(): [item: Item, count: number][];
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
    /** Draw it in a model, with a group for each layer. The result finds the building that a person points at. */
    draw(model: Model): Drawn<Building>;
    /** Draw it as one of many copies, such as in a row. If it has an upper floor, the viewer can move that away from the lower one. */
    drawCopy(model: Model, { group, ...options }?: CopyOptions): DrawnCopy;
    /** The height of the top of its upper floor, or nothing if it has only one floor. */
    get upperFloor(): number | undefined;
    /** Its buildings in groups, for a list: the name, how many, the layer, and if this package only guesses their shape. */
    countBuildings(): (import("../blueprint/catalog.js").Kind & {
        count: number;
        mod?: string;
    })[];
    /** What its machines make: the recipe, the machine and how many. */
    countRecipes(): {
        recipe: string;
        machine: string;
        count: number;
        clock?: number;
    }[];
    /** The buildings that stick out of a designer. Its middle is the middle of the factory's space, and its floor is at the height 0. */
    outside(designer: DesignerName | Vec3): Building[];
    /**
     * The factory as one blueprint, which is what a file of the game has: all buildings, also those of its parts. With a designer, it throws a FitError if something sticks out, and
     * the error has a list of it. Without one, any size is right, and the blueprint has the smallest designer that is large enough.
     */
    toBlueprint({ designer }?: ToBlueprint): Blueprint;
    /** The two files for the game. original is the .sbp file that the factory is from: what this library does not know stays as it is there. */
    write({ original, ...options }?: ToBlueprint & {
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
    /** Buildings and machines, or their plain data. */
    buildings?: readonly BuildingData[];
    parts?: readonly FactoryPart[];
    /** The designer that its blueprint is from. A new factory has none. */
    designer?: Vec3;
    /** What its own buildings cost as its file says, without the parts. Without it, the factory adds up what they cost. */
    cost?: Cost;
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
    readonly links: readonly Link[];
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
    into(id: string): Link[];
    /** The connections that take something away from a node. */
    outOf(id: string): Link[];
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
    throughCap(cap: Cap): number;
}`},{module:`factory`,name:`POWER`,kind:`const`,text:`The power in the net of a node, in MW. All other keys of a net are items.`,code:`const POWER = "Power";`},{module:`factory`,name:`NetworkNode`,kind:`interface`,text:`Something that takes or makes items or power.`,code:`interface NetworkNode {
    id: string;
    /** In a minute, or in MW for POWER: above 0 is what it makes, and below 0 is what it needs. */
    net: Readonly<Record<string, number>>;
    /** Its openings, if it is a factory. */
    ports?: Port[];
}`},{module:`factory`,name:`NetworkOptions`,kind:`interface`,text:``,code:`interface NetworkOptions<N extends NetworkNode = NetworkNode> {
    nodes: Iterable<N>;
    /** A power line has no direction, thus its from and its to can be the other way round. */
    links: Iterable<Link>;
    /** The nodes that get an item from outside, and those that send one there. */
    inputs?: Iterable<{
        to: string;
        item: string;
    }>;
    outputs?: Iterable<{
        from: string;
        item: string;
    }>;
}`},{module:`factory`,name:`NodeOptions`,kind:`type`,text:`What a person asks of one node: its goal, its limit, and more.`,code:`type NodeOptions = Omit<SolverNode, "id" | "piece">;`},{module:`factory`,name:`SolveOptions`,kind:`interface`,text:`What a person asks of a network.`,code:`interface SolveOptions {
    /** By the id of the node. */
    nodes?: Readonly<Record<string, NodeOptions>>;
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
    /** The Primary Color and the Secondary Color of the FICSIT Factory swatch, which most buildings have before a player paints them. */
    primary: THREE.MeshLambertMaterial;
    secondary: THREE.MeshLambertMaterial;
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
    iron: THREE.MeshLambertMaterial;
    post: THREE.MeshLambertMaterial;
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
}`},{module:`model`,name:`Bar`,kind:`interface`,text:``,code:`interface Bar extends Shape {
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
}`},{module:`model`,name:`box`,kind:`function`,text:`A box.`,code:`function box(group: Group, { size, at, material, edges }: Box): void;`},{module:`model`,name:`cylinder`,kind:`function`,text:`A cylinder that stands up.`,code:`function cylinder(group: Group, { radius, height, at, material }: Cylinder): void;`},{module:`model`,name:`drum`,kind:`function`,text:`A cylinder with flat sides, from one height to another.`,code:`function drum(group: Group, { radius, bottom, top, at: [x, z], material, sides }: Drum): void;`},{module:`model`,name:`bar`,kind:`function`,text:`A square bar between two points.`,code:`function bar(group: Group, { from, to, width, material }: Bar): void;`},{module:`model`,name:`ramp`,kind:`function`,text:`A prism that goes up along x.`,code:`function ramp(group: Group, { at, length, height, width, material, down }: Ramp): void;`},{module:`model`,name:`extrude`,kind:`function`,text:`A flat shape in x and y that is as wide along z as its width. The middle of the width is at 0.`,code:`function extrude(group: Group, { corners, width, material, edges }: Shape & {
    corners: [x: number, y: number][];
    width: number;
    edges?: boolean;
}): void;`},{module:`model`,name:`frame`,kind:`function`,text:`A thin box of lines around a space. at is its middle.`,code:`function frame(group: Group, { size, at }: Pick<Box, "size" | "at">): THREE.LineSegments<THREE.EdgesGeometry<THREE.BoxGeometry>, THREE.LineBasicMaterial, THREE.Object3DEventMap>;`},{module:`model`,name:`groupAt`,kind:`function`,text:`Make an empty group at a place, turned in quarter turns, for the shapes that you put in it. It draws nothing itself.`,code:`function groupAt(group: Group, { at, turns }?: Turned): THREE.Group<THREE.Object3DEventMap>;`},{module:`model`,name:`chain`,kind:`function`,text:`A path of straight lines through the points.`,code:`function chain(points: Vec3[]): THREE.CurvePath<THREE.Vector3>;`},{module:`model`,name:`smooth`,kind:`function`,text:`Make the corners of a path on the ground round, with a radius of 2 m at most.`,code:`function smooth(p: Vec2[]): Vec2[];`},{module:`model`,name:`ribbon`,kind:`function`,text:`The body of a belt: a flat bar along a path.`,code:`function ribbon(group: Group, { points, material, width, thickness }: Ribbon): void;`},{module:`model`,name:`arrow`,kind:`function`,text:`A Straight Arrow, a pattern in the middle of one foundation. y is the top of the foundation, and d is the direction: 0 = +x, 1 = +z, 2 = -x, 3 = -z.`,code:`function arrow(group: Group, { at: [x, y, z], direction }?: Place & {
    direction?: Direction;
}): void;`},{module:`model`,name:`block`,kind:`function`,text:`A box from one corner to the other.`,code:`function block(group: Group, { from, to, material }: {
    from: Vec3;
    to: Vec3;
    material: THREE.Material;
}): void;`},{module:`model`,name:`blocksAt`,kind:`const`,text:`Gives a function that draws boxes from one corner to the other, seen from a place.`,code:`const blocksAt: (group: Group, [x, y, z]?: Vec3) => (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, material: THREE.Material, edges?: boolean) => void;`},{module:`model`,name:`hypertubeRegulator`,kind:`function`,text:`A Hypertube Regulator. ax is the axis of the tube.`,code:`function hypertubeRegulator(group: Group, { at: [x, y, z], axis }: Place & {
    axis: "x" | "y";
}): void;`},{module:`model`,name:`person`,kind:`function`,text:`A person, to show how large the rest is.`,code:`function person(group: Group, { at: [x, y, z] }?: Place): void;`},{module:`model`,name:`quad`,kind:`function`,text:`A flat surface between four corners, with thin lines on its edges.`,code:`function quad(group: Group, { corners, material }: {
    corners: [Vec3, Vec3, Vec3, Vec3];
    material: THREE.Material;
}): void;`},{module:`model`,name:`ring`,kind:`function`,text:`way is 0 for a tube along x, 1 for a tube along z, and 2 for a tube that goes up.`,code:`function ring(group: Group, { at: [x, y, z], axis, material }: Place & {
    axis?: "x" | "y" | "z";
    material: THREE.Material;
}): void;`},{module:`model`,name:`ruler`,kind:`function`,text:`A ruler: a vertical line with a short bar at each height in ys.`,code:`function ruler(group: Group, { at: [x, z], heights }: {
    at: Vec2;
    heights: number[];
}): void;`},{module:`model`,name:`Direction`,kind:`type`,text:`A direction on the ground: 0 is +x, 1 is +z, 2 is -x and 3 is -z.`,code:`type Direction = 0 | 1 | 2 | 3;`},{module:`model`,name:`beltJoint`,kind:`function`,text:`The body of a splitter or a merger, with any ports. It is for code that finds the ports somewhere else, such as portsAt, and it does not check them.
The classes of satisfactory-engine/factory, such as SmartSplitter, make only what the game has. With its arrows it is still 2 m high, so that another one fits on it.`,code:`function beltJoint(group: Group, { at: [x, y, z], ports }?: Pick<Turned, "at"> & {
    ports?: BeltPort[];
}): void;`},{module:`model`,name:`portsAt`,kind:`function`,text:`The ports of a splitter or a merger where lines meet. A line that starts there with rules, or that ends there with a priority, gives them to its
port. The sides without a line have their port too: a merger takes items there, and a splitter sends them out. merges says which of the two it is,
because the lines alone do not: with one line in and one out, it can be both.`,code:`function portsAt(at: Vec3, lines: PortLine[], { merges }: {
    merges: boolean;
}): BeltPort[];`},{module:`model`,name:`BeltPort`,kind:`interface`,text:`A side of a splitter or a merger where a belt joins it, for beltJoint.`,code:`interface BeltPort {
    /** The direction out of the building. */
    way: Vec2;
    out: boolean;
    /** The rules of an output. An output of a Programmable Splitter can have more than one. */
    rules?: SplitterRule[];
    /** The priority of an input of a Priority Merger: 0 is low, 1 is medium and 2 is high. */
    priority?: number;
}`},{module:`model`,name:`PortLine`,kind:`interface`,text:`A belt that can go to a splitter, away from it or through it, in the direction of its items.`,code:`interface PortLine extends Pick<BeltPort, "rules" | "priority"> {
    path: Vec3[];
}`},{module:`model`,name:`SplitterRule`,kind:`type`,text:`What an output of a Smart Splitter lets through. any is the usual one, and undefined is all that no other output has a rule for.`,code:`type SplitterRule = "any" | "none" | "undefined" | "overflow" | "item";`},{module:`model`,name:`Model`,kind:`class`,text:`One 3D model: its parts, its plates and what moves in it. A page gets an empty model from the viewer and draws in it.
A model can have two floors. Then the lower and the upper parts go in groups of their own (floor), and the viewer can move them apart.`,code:`class Model {
    readonly root: THREE.Group<THREE.Object3DEventMap>;
    readonly labels: Label[];
    /** The parts for a legend: [name, the group that it is in]. */
    readonly parts: [name: string, group: THREE.Object3D][];
    /** The boxes of thin lines around the blueprints. */
    readonly frames: THREE.Object3D[];
    readonly lowerFloors: THREE.Object3D[];
    readonly upperFloors: THREE.Object3D[];
    readonly lifts: {
        group: THREE.Group;
        sides: THREE.Mesh[];
        items: THREE.Mesh[];
        down: boolean;
        bottom: number;
        to: number;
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
    /** A lift to the upper floor. It gets longer when the floors move apart. */
    floorLift(group: Group, { at: [x, z], down, bottom, to, ...style }: FloorLift): void;
    /** A power line from the lower floor to the upper one. It gets longer when the floors move apart. */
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
    label(text: string, p: Vec3, { sub, floor, lane, out, color, stamp, tall, dark }?: LabelStyle): void;
    /** Take all plates away, so that a page can put others in their place. */
    clearLabels(): void;
    /** Give a blueprint in the model a plate with its name. */
    nameStamp(group: Group, stamp: NameStamp): void;
    /** The viewer calls this when the model is complete, because the plates need the final places of the groups. */
    finish(): void;
    dispose(): void;
    /** Move the items, the lifts and the riders to their places. time is in seconds, and gap is the space between the floors. */
    pose(time: number, gap: number): void;
}`},{module:`model`,name:`itemShape`,kind:`const`,text:`The shape of the items on a belt. All models share it, thus nothing may dispose it.`,code:`const itemShape: THREE.BoxGeometry;`},{module:`model`,name:`liftPath`,kind:`function`,text:"The way of the items in a lift, as `flow` takes it. An item stays between the two ends.",code:`function liftPath({ at: [x, z], bottom, top, down }: Lift): Vec3[];`},{module:`model`,name:`BeltStyle`,kind:`interface`,text:``,code:`interface BeltStyle {
    /** The mark of the belt, 1 to 6. It sets the color. */
    mark?: number;
    /** If items move on it. */
    moving?: boolean;
}`},{module:`model`,name:`FloorLift`,kind:`interface`,text:`A lift that ends on the upper floor. Its top moves with that floor.`,code:`interface FloorLift extends BeltStyle {
    at: Vec2;
    /** The height of its lower end, in the lower part of the model. The usual one is on the lower floor. */
    bottom?: number;
    /** The height of the upper floor, before it moves up. */
    to?: number;
    /** The items go down. */
    down: boolean;
}`},{module:`model`,name:`Label`,kind:`interface`,text:`A plate with a text. It is a normal element on top of the picture, and the viewer puts it where it does not cover others.`,code:`interface Label {
    e: HTMLElement;
    text: string;
    /** The place that it points to. */
    p: Vec3;
    /** The floor of that place: 1 moves up with the upper floor. */
    floor: number;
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
    floor?: number;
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
}`},{module:`model`,name:`Floors`,kind:`type`,text:`How to show the two floors of a model: moved apart, as they are, or only one of them.`,code:`type Floors = "split" | "built" | "lower" | "upper";`},{module:`model`,name:`PointerAt`,kind:`interface`,text:`A place in the picture.`,code:`interface PointerAt {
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
    /** The height of the point that the camera looks at. gap is the space between the floors. */
    height(gap: number): number;
    /** How much wider than high the model is. A narrow view then moves the camera back. */
    wide?: number;
    /** Only for a model with two floors. */
    floors?: Floors;
    /** The view. A new one can change the camera, also if the key is the same. */
    view?: string;
    /** Hide the plates of the lower floor, because the upper one covers it. */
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
}`},{module:`model`,name:`beltParts`,kind:`function`,text:`The parts of a belt from all its points. Where it goes straight up or down, there is a lift.`,code:`function beltParts(points: Vec3[]): BeltParts;`},{module:`model`,name:`branches`,kind:`function`,text:`Draw lines that split or come together, with a splitter, a merger or a junction where they meet.`,code:`function branches(model: Model, group: Group, { pipe, merges, parts, joints, holes, arrows, style }: Branches): void;`},{module:`model`,name:`cornersOf`,kind:`function`,text:`Only the ends, the corners and the lifts of a path whose parts go along x, y or z.`,code:`function cornersOf(path: Vec3[]): Vec3[];`},{module:`model`,name:`BeltParts`,kind:`interface`,text:`The parts of a belt: those that are level, and the lifts between them.`,code:`interface BeltParts {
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
}`},{module:`blueprint`,name:`placed`,kind:`const`,text:`The place of a point of a building, such as a connector, in the blueprint.`,code:`const placed: ({ position, rotation }: Pick<BuildingData, "position" | "rotation">, p: Vec3) => Vec3;`},{module:`blueprint`,name:`Blueprint`,kind:`interface`,text:``,code:`interface Blueprint {
    name: string;
    description: string;
    /** The color of the icon, as #rrggbb. */
    color?: string;
    /** The number of the icon in the game. */
    icon?: number;
    /** The size of the blueprint designer in foundations: along x, along z, and up. */
    designer: Vec3;
    /** What it costs to build: the class of each item, such as Desc_IronPlate, and how many. */
    cost: [item: string, count: number][];
    buildings: BuildingData[];
    /** The build number of the game that saved it. */
    gameBuild: number;
}`},{module:`blueprint`,name:`BuildingData`,kind:`interface`,text:`One building of a blueprint. The sizes are in meters, y is up, and the ground is x and z.`,code:`interface BuildingData {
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
    /** The text on a sign in a model. A file has it in a form that this library does not read or write yet. */
    text?: string;
    /** The two buildings that a power line joins. */
    wire?: [from: string, to: string];
    /** The two ends of a wire. */
    line?: [Vec3, Vec3];
    /** The paint that the player chose, such as Concrete or Slot0. Slot0 is the usual orange of the game. */
    paint?: string;
    /** The class of the recipe without _C, such as Recipe_IronPlate. It is the key in RECIPES. */
    recipe?: string;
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
};`},{module:`blueprint`,name:`kindOf`,kind:`function`,text:`Everything about a building, from its class without Build_ and _C.`,code:`function kindOf(type: string): Kind;`},{module:`blueprint`,name:`BuildingType`,kind:`type`,text:`The buildings whose shape this library knows by their own name, by their class without Build_ and _C.`,code:`type BuildingType = keyof typeof KNOWN;`},{module:`blueprint`,name:`Kind`,kind:`interface`,text:``,code:`interface Kind {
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
}`},{module:`blueprint`,name:`Side`,kind:`type`,text:``,code:`type Side = "-x" | "+x" | "-z" | "+z";`},{module:`blueprint`,name:`SignSize`,kind:`type`,text:`The size of a sign, as in its class in the game.`,code:`type SignSize = keyof typeof SIGNS;`},{module:`blueprint`,name:`About`,kind:`interface`,text:``,code:`interface About {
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
    item: Item;
    /** Items, or m³ of a fluid. */
    perMinute: number;
    /** The rate at the full speed of the machine, if it waits or stops at times. */
    full?: number;
}`},{module:`blueprint`,name:`Drawn`,kind:`interface`,text:``,code:`interface Drawn<B extends BuildingData = BuildingData> {
    /** The group of each layer that has a building. A page can hide one with \`visible\`. */
    layers: Partial<Record<Layer, THREE.Object3D>>;
    /** The space that the buildings take. */
    size: THREE.Box3;
    /** The building that a line from the camera meets first. A layer that is hidden does not count. */
    pick(ray: THREE.Ray): B | undefined;
    /** Mark the building that a person points at, or the one that they chose. Without a building, the mark goes away. */
    mark(how: "hover" | "chosen", building?: BuildingData): void;
    /** The power lines that go through a building, each with the first building that is in its way. */
    crossings(): {
        wire: B;
        building: B;
    }[];
}`},{module:`blueprint`,name:`CopyOptions`,kind:`interface`,text:``,code:`interface CopyOptions {
    /** The group that it goes in. Without one, it goes in the model itself. */
    group?: Group;
    /** The place of its middle on the ground. */
    at?: Vec3;
    /** How to draw a belt or a lift, and the mark of a pipe. Without it, each has the mark of the file, and a belt has items if the machines use it. */
    style?(line: BuildingData): BeltStyle;
    /** If the fluid in a pipe goes against its path. The arrows on the pipes show the way. */
    against?(pipe: BuildingData): boolean;
    /** The parts of a pipe, each in the direction of its fluid (pipeRuns of an Analysis). Without them, the pipe has one part, as against says. */
    runs?(pipe: BuildingData): {
        path: Vec3[];
        moving: boolean;
    }[] | undefined;
    /** The name of a building for the legend. The belts and the pipes have theirs from the model. */
    nameOf?(building: BuildingData): string | undefined;
}`},{module:`blueprint`,name:`DrawnCopy`,kind:`interface`,text:`The parts of a copy. Without an upper floor, all is in lower.`,code:`interface DrawnCopy {
    /** What does not move: the parts between the floors. */
    whole: Group;
    lower: Group;
    upper: Group;
}`},{module:`blueprint`,name:`canWrite`,kind:`const`,text:`Whether this package knows how the game saves this type of building.`,code:`const canWrite: (type: string) => boolean;`},{module:`blueprint`,name:`iconOf`,kind:`const`,text:"The number of the icon of an item or a building, by its class, such as Desc_IronPlate or Build_StreetLight. It is for `icon` of a blueprint.",code:`const iconOf: (type: string) => number | undefined;`},{module:`blueprint`,name:`usualPaint`,kind:`function`,text:`The paint that the game gives a new building. A save shows it: concrete has its own, and so do the floors, ramps and roofs of FICSIT, and
what belongs to pipes. All else has the usual orange, also the barriers.`,code:`function usualPaint(type: string): string;`},{module:`blueprint`,name:`BlueprintFiles`,kind:`interface`,text:``,code:`interface BlueprintFiles {
    /** The content of the .sbp file: the buildings. */
    sbp: Uint8Array<ArrayBuffer>;
    /** The content of the .sbpcfg file: the description, the icon and its color. */
    sbpcfg: Uint8Array<ArrayBuffer>;
}`},{module:`blueprint`,name:`Cost`,kind:`type`,text:`What buildings cost: the class of each item, such as Desc_IronPlate, and how many.`,code:`type Cost = [item: string, count: number][];`},{module:`blueprint`,name:`markOf`,kind:`const`,text:`The mark of a belt, a lift or a pipe, from its type.`,code:`const markOf: ({ type }: Pick<BuildingData, "type">) => number;`},{module:`blueprint`,name:`withMark`,kind:`const`,text:`The type of a belt, a lift or a pipe with another mark. Any other type stays as it is.`,code:`const withMark: (type: string, mark: number) => string;`},{module:`blueprint`,name:`fromDrop`,kind:`function`,text:`The files of a drop. Call it in the event itself, because the browser takes the list away after it.`,code:`function fromDrop(data: DataTransfer): Promise<Added[]>;`},{module:`blueprint`,name:`fromInput`,kind:`const`,text:`The files that a person chose in a file input, one by one or as a whole folder.`,code:`const fromInput: (list: FileList) => Added[];`},{module:`blueprint`,name:`Added`,kind:`interface`,text:``,code:`interface Added {
    /** The folders and the name, such as blueprints/My Factory/Smelter.sbp. */
    path: string;
    file: File;
}`},{module:`plan`,name:`clashes`,kind:`function`,text:`What nobody can build. Lines that go on from each other, meet in a splitter or a merger, or join at a junction are right.`,code:`function clashes({ belts, pipes, splitters, junctions }: Lines): Clash[];`},{module:`plan`,name:`linesIn`,kind:`function`,text:`The belts, the lifts, the pipes, and the splitters and mergers of a blueprint.`,code:`function linesIn(buildings: BuildingData[]): Required<Lines>;`},{module:`plan`,name:`Clash`,kind:`interface`,text:``,code:`interface Clash {
    what: "lifts" | "lift at a splitter" | "splitters" | "belt through a lift" | "belts" | "pipes" | "belt and pipe";
    at: Vec3;
}`},{module:`plan`,name:`Lines`,kind:`interface`,text:`Lines in the world. The points of a belt are on its top, those of a pipe in its middle, and a splitter or a merger has its place 1 m above its foot.`,code:`interface Lines {
    belts?: Vec3[][];
    pipes?: Vec3[][];
    splitters?: Vec3[];
    /** Where pipes meet. Without these, they can meet where one ends. */
    junctions?: Vec3[];
}`},{module:`plan`,name:`LEAST_CLOCK`,kind:`const`,text:`The lowest clock speed, 1%.`,code:`const LEAST_CLOCK = 0.01;`},{module:`plan`,name:`MOST_CLOCK`,kind:`const`,text:`The highest clock speed, with three Power Shards. The lowest one is 1%.`,code:`const MOST_CLOCK = 2.5;`},{module:`plan`,name:`ORES`,kind:`const`,text:`What a miner takes from a node.`,code:`const ORES: string[];`},{module:`plan`,name:`PRESSURIZE`,kind:`const`,text:`What a Resource Well Pressurizer does. It only needs power, and its clock speed is the one of all extractors of its well.`,code:`const PRESSURIZE = "Extract FrackingSmasher";`},{module:`plan`,name:`PURITIES`,kind:`const`,text:`How much more or less than a normal node each purity gives.`,code:`const PURITIES: {
    impure: number;
    normal: number;
    pure: number;
};`},{module:`plan`,name:`RECIPES`,kind:`const`,text:`All recipes for machines, what the miners and the pumps do, and what the generators burn. The key is the class without _C, such as Recipe_IronPlate_C without its end.`,code:`const RECIPES: Record<string, Recipe>;`},{module:`plan`,name:`boostOf`,kind:`const`,text:`How much more a machine makes with some Somersloops: 2 is the double, with all of its slots full.`,code:`const boostOf: (type: string, somersloops: number) => number;`},{module:`plan`,name:`burning`,kind:`const`,text:`The recipe of a generator that burns a fuel.`,code:`const burning: (generator: string, fuel: string) => string;`},{module:`plan`,name:`extraction`,kind:`const`,text:`The recipe of a machine that takes an item from a node. Water from a pump has no purity, thus it is normal.`,code:`const extraction: (machine: string, item: string, purity?: Purity) => string;`},{module:`plan`,name:`generatorPower`,kind:`const`,text:`The power that a generator makes in MW. It grows evenly with the clock speed, and so does what it burns.`,code:`const generatorPower: (type: string, clock?: number) => number;`},{module:`plan`,name:`isGenerator`,kind:`const`,text:`If a type of building makes power from a fuel.`,code:`const isGenerator: (type: string) => boolean;`},{module:`plan`,name:`machinePower`,kind:`const`,text:`The power of a machine at 100%, in MW. The recipes of some machines have a power of their own (powerOf).`,code:`const machinePower: (machine: string) => number;`},{module:`plan`,name:`number`,kind:`const`,text:`A number as the apps write it: two digits after the point if it is small, and none if it is large.`,code:`const number: (v: number) => string;`},{module:`plan`,name:`powerAt`,kind:`const`,text:`The power of a machine at a clock speed, from its power at 100%.`,code:`const powerAt: (mw: number, clock: number, exponent?: number) => number;`},{module:`plan`,name:`powerOf`,kind:`function`,text:`The power that one machine needs in MW. A generator needs none. boost is what Somersloops do: 2 is the double output for four times the power.`,code:`function powerOf(recipe: Recipe, clock?: number, boost?: number): number;`},{module:`plan`,name:`recipesOf`,kind:`function`,text:`What a machine or a generator can be set to: the keys of its recipes in RECIPES, by name, with the alternate ones last.`,code:`function recipesOf(type: string): string[];`},{module:`plan`,name:`shardsFor`,kind:`const`,text:`The Power Shards that a clock speed needs.`,code:`const shardsFor: (clock: number) => number;`},{module:`plan`,name:`somersloopSlots`,kind:`const`,text:`The number of Somersloops that fit in a type of machine.`,code:`const somersloopSlots: (type: string) => number;`},{module:`plan`,name:`SINK_POWER`,kind:`const`,text:`The power of an AWESOME Sink in MW, while it works.`,code:`const SINK_POWER = 30;`},{module:`plan`,name:`MachineType`,kind:`type`,text:`The buildings that have a recipe and a clock speed: the machines, the miners and the pumps, and the generators, whose recipe is what they burn.`,code:`type MachineType = "SmelterMk1" | "FoundryMk1" | "ConstructorMk1" | "AssemblerMk1" | "ManufacturerMk1" | "OilRefinery" | "Packager" | "Blender" | "HadronCollider" | "Converter" | "QuantumEncoder" | "MinerMk1" | "MinerMk2" | "MinerMk3" | "WaterPump" | "OilPump" | "FrackingSmasher" | "FrackingExtractor" | "GeneratorBiomass_Automated" | "GeneratorCoal" | "GeneratorFuel" | "GeneratorNuclear";`},{module:`plan`,name:`Purity`,kind:`type`,text:``,code:`type Purity = keyof typeof PURITIES;`},{module:`plan`,name:`Recipe`,kind:`interface`,text:``,code:`interface Recipe {
    name: string;
    /** The class of the machine without Build_ and _C, such as ConstructorMk1. */
    machine: string;
    /** The seconds for one round. */
    time: number;
    in: [item: string, count: number][];
    out: [item: string, count: number][];
    /** The power in MW, only if it is different from the power of the machine. */
    mw?: number;
}`},{module:`plan`,name:`Item`,kind:`class`,text:`An item of the game: a part, a fluid or a gas. There is one object for each, thus two of them are the same item if they are ===. Plain data, such as
RECIPES, a file and the plan of an app, has only the key.`,code:`class Item {
    /** The class in the game without _C, such as Desc_IronPlate. */
    readonly key: string;
    /** The item with a key. One that this library does not know, such as from a mod, has its key as the name. */
    static of(key: string): Item;
    /** The name in the game. */
    get name(): string;
    /** If it is a fluid or a gas, so that it needs a pipe. */
    get isFluid(): boolean;
    /** The points for one in an AWESOME Sink. It is 0 if the sink does not take it: a fluid, or a few items such as Uranium Waste. */
    get sinkPoints(): number;
    /** The unit of its rates: /min for a part, and m³/min for a fluid. */
    get unit(): string;
    /** A rate of it as text, such as 30/min or 30 m³/min. */
    rateText(perMinute: number): string;
    /** The key, as in plain data. */
    toJSON(): string;
}`},{module:`plan`,name:`PHASES`,kind:`const`,text:`The phases of Project Assembly, in their order. PHASES[0] is Phase 1.`,code:`const PHASES: readonly Phase[];`},{module:`plan`,name:`minutesFor`,kind:`const`,text:`How many minutes a phase takes, if this many of each Project Part come in a minute. The slowest one decides. It is Infinity if one of them does not come.`,code:`const minutesFor: ({ needs }: Phase, rates: Record<string, number>) => number;`},{module:`plan`,name:`Phase`,kind:`interface`,text:``,code:`interface Phase {
    name: string;
    /** The Project Parts, and how many of each. */
    needs: [item: string, count: number][];
}`},{module:`plan`,name:`Limit`,kind:`interface`,text:``,code:`interface Limit {
    /** The part of the time that the machine works, from 0 to 1. The game shows it in percent. */
    efficiency: number;
    /** The item that it waits for, or the one that has no place to go. */
    item: string;
    waits: boolean;
}`},{module:`plan`,name:`Branch`,kind:`interface`,text:`The flow at one place where a belt or a pipe joins a building.`,code:`interface Branch {
    /** The name of the end, as in the file. */
    end: string;
    out: boolean;
    /** Items or m³ in a minute. It is not there if the machines do not tell. */
    perMinute?: number;
    pipe: boolean;
    /** The items that can be there. */
    items: Item[];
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
}`},{module:`plan`,name:`Flow`,kind:`interface`,text:`What goes through a belt, a lift or a pipe.`,code:`interface Flow {
    /** Items or m³ in a minute. In a pipe, a number below 0 goes against its path. */
    perMinute: number;
    /** The items, if the machines tell. More than one can be on a belt. */
    items: Item[];
    /** The most that it can carry. */
    most: number;
}`},{module:`plan`,name:`Setting`,kind:`interface`,text:`What a person can set on a machine or a generator. What is not here stays as it is in the file.`,code:`interface Setting {
    /** The key of the recipe in RECIPES (recipesOf), one that its type can have. For a generator, it is what it burns. */
    recipe?: string;
    /** The clock speed: 1 is 100%. The game has 1% to 250%. */
    clock?: number;
    /** The number of Somersloops. */
    somersloops?: number;
}`},{module:`plan`,name:`piecePower`,kind:`const`,text:`The power that a piece needs in MW, without what its generators make. run is how fast it works: 1 is the speed of the blueprint.`,code:`const piecePower: ({ machines, sinks, other }: Pick<Piece, "machines" | "sinks" | "other">, run?: number) => number;`},{module:`plan`,name:`pieceShards`,kind:`const`,text:`The Power Shards that all its machines need. run is how fast it works: 1 is the speed of the blueprint. The extractors of a well need none, because its pressurizer has them.`,code:`const pieceShards: ({ machines }: Pick<Piece, "machines">, run?: number) => number;`},{module:`plan`,name:`MachineGroup`,kind:`interface`,text:``,code:`interface MachineGroup {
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
};`},{module:`plan`,name:`Cap`,kind:`interface`,text:`The most of an item that some connections carry together, such as all that comes into a part of the factory.`,code:`interface Cap {
    id: string;
    /** In a minute. */
    rate: number;
    /** The connections, by their ids. One that is here twice counts twice, as its items go through the cap two times. */
    links: string[];
    /** Also what these nodes take from outside the plan, or have left of the item. */
    rest?: {
        node: string;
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
}`},{module:`plan`,name:`Shortfall`,kind:`interface`,text:`A goal that the plan does not reach, because some nodes need more copies than their limits permit.`,code:`interface Shortfall {
    /** The node with the goal. */
    id: string;
    /** The nodes and the caps that hold it back, with how much of each the whole goal needs. It can be the node itself. For a cap, run is what goes through it in a minute. */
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
    /** For each goal with a free size: the node or the cap whose clock speed or limit decides it. Without one, it makes its rate. */
    grown: Record<string, string>;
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
     * The belts and the pipes between the copies of each row, from the lanes of the blueprint (lanes of an Analysis, or lanesAt with the ports of the piece). A lane that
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
     * Where the pipe of a copy joins the other rows and floors inside the blueprints, for pipeRuns of an Analysis. For an output, read it the other way: the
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
    /** The ways of its pipe through the blueprint (through of an Analysis). With these, the copies join inside, and not in front of the stack. */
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
}`},{module:`plan`,name:`Through`,kind:`interface`,text:`The ways of one pipe through its blueprint. All places are those of the blueprint.`,code:`interface Through {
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
}`},{module:`plan`,name:`Route`,kind:`interface`,text:`The way of an item from one machine to another. Belts, splitters, junctions and containers only pass it on, so they are not in it.`,code:`interface Route {
    /** The id of the machine that makes it. Without one, it comes from outside the blueprint. */
    from?: string;
    /** The id of the machine or the AWESOME Sink that takes it. Without one, it leaves the blueprint. */
    to?: string;
    item: Item;
}`},{module:`plan`,name:`Plate`,kind:`interface`,text:``,code:`interface Plate {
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
    /** What it takes and makes in a minute. A machine that waits moves less than at its full speed. */
    in: [item: Item, perMinute: number][];
    out: [item: Item, perMinute: number][];
    /** The part of the time that it works, from 0 to 1. */
    efficiency: number;
    /** The power in MW, on average: what it needs, and what a generator makes. */
    consumption: number;
    production: number;
}`},{module:`plan`,name:`PipeRun`,kind:`interface`,text:`A straight part of a pipe, in the direction of the fluid. Without flow, moving is false.`,code:`interface PipeRun {
    path: [Vec3, Vec3];
    moving: boolean;
}`},{module:`plan`,name:`wiringOf`,kind:`function`,text:`What one line needs, such as "3 splitters, 4 m above the openings, with a 4 m lift down to each row".`,code:`function wiringOf({ port, line }: Pick<Feed<Opening>, "port" | "line">, floorHeight: number): string;`},{module:`plan`,name:`wiringSteps`,kind:`function`,text:`The steps for all lines in front of a stack. Without such lines, there are none.`,code:`function wiringSteps(stack: Pick<Stack<Opening>, "feeds" | "rows" | "floors">): string[];`},{module:`plan`,name:`hasPlan`,kind:`const`,text:`If the part of an address after the # has a plan in it.`,code:`const hasPlan: (hash: string) => boolean;`},{module:`plan`,name:`linkTo`,kind:`function`,text:`page is the address of Composer.`,code:`function linkTo(page: string, { name, text }: SharedPlan): Promise<string>;`},{module:`plan`,name:`planIn`,kind:`function`,text:`The plan in the part of an address after the #. It fails if a part of the link is gone.`,code:`function planIn(hash: string): Promise<SharedPlan>;`},{module:`plan`,name:`SharedPlan`,kind:`interface`,text:`A plan as Composer saves it in a file.`,code:`interface SharedPlan {
    name: string;
    /** The JSON of the file. */
    text: string;
}`}],ri=/(?<comment>\/\*[\s\S]*?\*\/|\/\/.*)|(?<string>"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(?<word>[A-Za-z_$][\w$]*)|(?<number>\b\d[\d.]*)/g,ii=new Set(`abstract as async await boolean break class const continue declare default else export extends false for from function get if import in interface keyof let new null number object of private readonly return string true type typeof undefined unknown void while`.split(` `));function ai(e,t){let n=[],r=0,i=(e,t,r)=>{let i=document.createElement(e);i.textContent=t;for(let[e,t]of Object.entries(r))i.setAttribute(e,t);n.push(i)};for(let{0:a,index:o,groups:s}of e.matchAll(ri)){n.push(e.slice(r,o)),r=o+a.length;let{comment:c,string:l,word:u}=s,d=u&&e[o-1]!==`.`&&!/^\??:/.test(e.slice(r))?t(u):void 0;c?i(`span`,a,{class:`t-comment`}):l?i(`span`,a,{class:`t-string`}):d?i(`a`,a,{href:d}):u&&ii.has(u)?i(`span`,a,{class:`t-keyword`}):n.push(a)}return n.push(e.slice(r)),n}function B(e,t=``){if(typeof e==`number`)return String(+e.toFixed(2));if(typeof e==`string`)return JSON.stringify(e);if(e instanceof Map)return`Map ${B(Object.fromEntries(e),t)}`;if(typeof e!=`object`||!e)return String(e);let n=Array.isArray(e),r=n?e.map(e=>B(e,t+`  `)):Object.entries(e).filter(([,e])=>e!==void 0).map(([e,n])=>`${/^[\w$]+$/.test(e)?e:JSON.stringify(e)}: ${B(n,t+`  `)}`),[i,a]=n?`[]`:`{}`;if(!r.length)return i+a;let o=r.join(`, `);return t.length+o.length<70&&!o.includes(`
`)?n?`[${o}]`:`{ ${o} }`:`${i}
${r.map(e=>`${t}  ${e},
`).join(``)}${t}${a}`}function oi(e,t,{chained:n}){let r=n?t.withChainedPower():t,i=r.draw(e);return{power:r.countBuildings().filter(e=>e.layer===`power`).map(e=>`${e.count} × ${e.name}`),"lines through a building":i.crossings().length}}function si(e,t,{copies:n,designer:r}){let{min:i,max:a}=t.analysis.piece,o=a[0]-i[0],c=new M({name:`Many Iron Rods`});for(let e=0;e<n;e++)c=c.add({id:`copy ${e+1}`,factory:t,at:[(e-n/2)*o-i[0],0,0]});c.draw(e);let l=c.outside(r);for(let{position:t}of l)f(e.root,{size:[2.6,2.6,2.6],at:t,material:s.chosen});return{net:Object.fromEntries([...c.analysis.net].map(([e,t])=>[e.name,t])),openings:c.analysis.ports.length,"does not fit":l.length}}function ci(e,t,{recipe:n}){let r=t.withSettings(()=>({recipe:n}));r.draw(e);let{idle:i}=r.analysis;for(let{id:t,position:n}of r.buildings)i.has(t)&&f(e.root,{size:[2.6,2.6,2.6],at:n,material:s.chosen});return{idle:i.size}}function li(e,{x:t,y:n,turns:r,to:i}){let a=new E(`SmelterMk1`),o=new E(`ConstructorMk1`,{at:[t,n,24],turns:r}),[s]=a.outputs,[c]=o.inputs,l=new A(s,i===`input`?c:[t,n+1,12]);for(let t of[a,o,l])t.draw(e);for(let{name:t,tip:n}of[a,o])e.label(t,n);return e.label(`outputs[0]`,s.at,{lane:!0,out:!0}),e.label(`inputs[0]`,c.at,{lane:!0,out:!1}),{cost:l.cost?.map(([e,t])=>`${t} ${e.name}`).join(`, `)}}function ui(e,t,{turned:n}){let r=t.analysis.lanes.filter(({port:e})=>!e.out&&e.turns),i=n?t.withTurnedLanes(r):t;i.draw(e);let{lanes:a}=i.analysis;for(let{port:t,at:n,next:r}of a)e.label(t.out?`Output`:`Input`,n,{lane:!0,out:t.out}),r&&(e.label(`next`,r),f(e.root,{size:n.map((e,t)=>Math.abs(e-r[t])+2.2),at:n.map((e,t)=>(e+r[t])/2),material:s.chosen}));return a.map(({port:e,lines:t,joints:n})=>({out:e.out,belts:t.size,joints:n.size}))}function di(e,{type:t}){let n=new E(t);n.recipe=n.recipes[0],n.clock=1.5,n.draw(e);let{rates:r}=n,i=new Set;e.label(n.name,n.tip);for(let{at:t,way:a,out:o,pipe:s,items:c}of n.ports){let n=t.map((e,t)=>e+4*a[t]),l=s?Y(1):W(1);j(e.root,{from:t,to:n,width:.5,material:l});let u=(o?r.out:r.in).find(e=>c.includes(e[0])&&!i.has(e));u&&i.add(u);let[d,f]=u??[];e.label(d?.name??`Not used`,n,{sub:d?.rateText(f),lane:!0,out:o})}let{size:a,consumption:o,powerShards:s,somersloopSlots:c,recipes:l,description:u}=n;return{description:u,size:a,consumption:o,powerShards:s,somersloopSlots:c,recipes:l.length}}function ea(e,t,{mark:n}){let r=t.withMarks(e=>!(e instanceof h)&&n);r.draw(e);let i=({buildings:e})=>e.find(e=>e instanceof A).mark;return{before:i(t),after:i(r)}}function ta(e,t,{kind:n}){let r=t[n],i=t.buildings.filter(e=>r.nodes.has(e.id));t.with({buildings:i}).draw(e);let a=e=>{let[t,n,i]=r.nodes.get(e).building.position;return[t,n+11,i]};for(let{from:t,to:n}of r.links)j(e.root,{from:a(t),to:a(n),width:.6,material:y.primary});return{nodes:r.nodes.size,links:r.links.length,groups:r.groups.map(e=>e.length)}}function na(e,t,{clock:n}){let r=t.withSettings(e=>e.recipe===`Recipe_IronRod`&&{clock:n});r.draw(e);let{plates:i,net:a,power:o,notes:s}=r.analysis;for(let{lines:t,at:n,size:r,rank:a,wrong:o}of i)e.label(t[0],n,{sub:t.slice(1).join(`
`),color:o?`#e0452f`:void 0,stamp:{size:r,n:1,rank:a},dark:a>0});return{net:a,power:o,notes:s}}function ra(e,t,{layer:n}){let r=M.read(`Reinforced Iron Plates`,t),i=r.draw(e);if(n!==`all`)for(let[e,t]of Object.entries(i.layers))t.visible=e===n;return r.countBuildings().filter(e=>n===`all`||e.layer===n).map(e=>`${e.count} × ${e.name}`)}async function ia(){let e=await dr(`https://nixpulvis.com/satisfactory-composer/`,{name:`Iron`,text:JSON.stringify({planner:1,places:[]})}),{hash:t}=new URL(e);return{link:e,hasPlan:ei(t),plan:await ti(t)}}function aa(e,{phase:t,rate:n}){let{name:r,needs:i}=ln[t-1],a=Object.fromEntries(i.map(([e])=>[e,n])),o=un(ln[t-1],a);i.forEach(([t,r],i)=>{let a=20*r/n/o;f(e.root,{size:[5,a,5],at:[i*9,a/2,0],material:y.primary,edges:!0}),e.label(I.of(t).name,[i*9,a,0],{sub:String(r)})}),e.label(r,[0,24,0],{sub:`${(o/60).toFixed(1)} hours`})}var oa=[`Desc_IronIngot`,`Desc_IronPlate`,`Desc_IronPlateReinforced`,`Desc_ModularFrame`,`Desc_ModularFrameHeavy`],sa=[{id:`a`,from:`Iron Ingots`,to:`Iron Rods`,item:`Desc_IronIngot`},{id:`b`,from:`Iron Ingots`,to:`Reinforced Iron Plates`,item:`Desc_IronIngot`},{id:`c`,from:`Iron Rods`,to:`Modular Frames`,item:`Desc_IronRod`},{id:`d`,from:`Reinforced Iron Plates`,to:`Modular Frames`,item:`Desc_IronPlateReinforced`}];function ca(e,t,{rate:n,limit:r}){let i=new tt({nodes:t.map(e=>({id:e.name,...e.analysis.piece})),links:sa}),a=i.solve({nodes:{"Modular Frames":{goal:{item:`Desc_ModularFrame`,rate:n}},...r&&{"Iron Ingots":{limit:r}}}}),o=0;for(let n of t){let{min:t,max:r}=i.nodes.get(n.name),{copies:s,speed:c}=a.copies(n.name);for(let i=0;i<s;i++)n.drawCopy(e,{at:[i*(r[0]-t[0]+4),0,o-t[2]]});e.label(`${s} × ${n.name}`,[0,r[1],o+(r[2]-t[2])/2],{sub:`${Math.round(c*100)}%`,stamp:{size:20,n:1}}),o+=r[2]-t[2]+10}return{runs:a.runs,flows:a.flows,needs:a.needs[`Iron Ingots`],shortfalls:a.shortfalls}}var la=45,T=e=>({mark:A.markFor(la*e),moving:!0});function ua(e,t,{floors:n,inside:r}){let{analysis:i}=t,{piece:a,lanes:o,through:s}=i,c=a.ports.map(e=>({...e,through:r?s.get(e.id):void 0})),l=new sr({...a,ports:c},{copies:n,floors:n});for(let r=0;r<n;r++){let n=new Map(o.flatMap(e=>{let t=l.taps(c.find(t=>t.id===e.port.id),r);return e.port.pipe&&t.length?[...i.pipeRuns(e,t)??[]]:[]}));t.drawCopy(e,{at:l.toWorld([0,0,0],l.spot(r)),runs:e=>n.get(e.id)})}for(let{port:t,...n}of l.feeds)sn(e,e.root,{...n,pipe:t.pipe,merges:t.out,arrows:!0});return Object.fromEntries(s)}var n=e=>e,r=e=>({controls:{},...e}),H=-2.85,to=e=>`${Math.round(e*100)}%`,U=(e,t,n,r,i={})=>({is:`range`,label:e,value:t,min:n,max:r,...i}),x=(e,t,n)=>({is:`choice`,label:e,value:t,options:n}),G=(e,t=!1)=>({is:`check`,label:e,value:t}),no=(...e)=>Object.fromEntries(e.map(e=>[e,Q[e].name])),ro={factory:`Reads, builds, draws and works out a factory of any size, and makes the files for the game. It is the best place to start.`,model:`Draws machines, belts, pipes and other parts, and has the viewer.`,blueprint:"Reads and writes the files of the game. A `Factory` uses it, so you need it only for what a file has.",plan:`Does the math of a factory: rates, power, belts, and how many copies you need.`},io=[{id:`view`,name:`View`,text:`Show a model, turn it, and find what a person clicks.`,examples:[{id:`viewer`,title:`Show a model`,text:"`createViewer` makes a view that a person can turn, move and zoom. In `build`, you add parts to an empty model.",controls:{},mount:function(e){let t=b(e),n=new M({buildings:[new w(`Foundation_8x1_01`,{at:[-4,.5,0]}),new w(`Foundation_8x1_01`,{at:[4,.5,0]}),new E(`ConstructorMk1`,{at:[-4,1,0]}),new w(`PowerPoleMk1`,{at:[4,1,0]})]});t.show({key:`constructor`,label:`A Constructor beside a power pole`,build:e=>n.draw(e),camera:()=>({az:-2.45,el:.5,dist:40,cx:0,cz:0}),height:()=>5})}},{id:`pick`,title:`Tell what a building is`,text:"Click a building. `drawn.pick` finds what is below the mouse, and `describe` of its analysis tells what the game says about it and what it does.",files:[`Iron Rods`],controls:{},mount:(e,t,n)=>function(e,t,n){let r,i=b(e,{onHover(e){r.mark(`hover`,e&&r.pick(e.ray)),i.refresh()},onClick(e){let a=r.pick(e.ray);r.mark(`chosen`,a),i.refresh(),a&&n(t.analysis.describe(a))}});i.show({key:t.name,label:t.name,build:e=>r=t.draw(e),camera:()=>({az:-2.45,el:.5,dist:48,cx:-4,cz:0}),height:()=>3});let a=t.buildings.find(e=>e.type===`ConstructorMk1`);n(t.analysis.describe(a))}(e,t.factory(`Iron Rods`),n)},{id:`floors`,title:`Look between two floors`,text:"`drawCopy` puts a factory in a larger model. If it has an upper floor, the viewer can move the floors apart.",files:[`Reinforced Iron Plates`],controls:{floors:x(`Floors`,`split`,{split:`Apart`,built:`As built`,lower:`Lower`,upper:`Upper`})},mount:(e,t)=>function(e,t){let n=b(e);return({floors:e})=>(n.show({key:t.name,label:`${t.name}, ${e}`,floors:e,build:e=>t.drawCopy(e),camera:()=>({az:-2.45,el:.4,dist:100,cx:0,cz:0}),height:e=>12+e/2}),{upperFloor:t.upperFloor})}(e,t.factory(`Reinforced Iron Plates`))}]},{id:`shapes-and-buildings`,name:`Buildings and shapes`,text:"What you build in the game, you make with `new`. The other parts of a model are functions.",examples:[r({id:`shapes`,az:H,title:`Basic shapes`,text:`All other parts are made of these. Sizes are in meters, and y is up.`,draw:function(e){let t=(t,n,r)=>(e.label(t,[n*9,5,r*10]),d(e.root,{at:[n*9,0,r*10]}));f(t(`box`,0,0),{size:[4,4,4],at:[0,2,0],material:y.primary,edges:!0}),N(t(`cylinder`,1,0),{radius:2,height:4,at:[0,2,0],material:y.steel}),P(t(`drum`,2,0),{radius:2.4,bottom:0,top:4,at:[0,0],sides:8,material:y.generator}),j(t(`bar`,3,0),{from:[-2,0,-2],to:[2,4,2],width:.6,material:y.primary}),R(t(`ramp`,4,0),{at:[-3,0,-2],length:6,height:4,width:4,material:y.concrete}),a(t(`extrude`,0,1),{corners:[[-2,0],[2,0],[2,2],[0,4],[-2,2]],width:4,material:y.extractor,edges:!0}),tn(t(`ribbon`,1,1),{points:[[-3,1,-2],[0,1,-2],[0,3,3]],material:y.secondary}),O(t(`quad`,2,1),{corners:[[-2,1,-2],[2,1,-2],[2,4,2],[-2,4,2]],material:y.glass}),c(t(`frame`,3,1),{size:[5,4,5],at:[0,2,0]})}}),r({id:`materials`,az:H,title:`Colors`,text:`The colors of machines, belts, pipes, other parts and mods.`,draw:function(e){let t=(t,n)=>n.forEach(([n,r],i)=>{f(e.root,{size:[6,2,5],at:[i*7,1,t],material:r,edges:!0}),e.label(n,[i*7,2,t])});return t(0,Object.keys(V).map(e=>[e,u[e]])),t(9,[1,2,3,4,5,6].map(e=>[`Belt Mk.${e}`,W(e)])),t(18,[...[1,2].map(e=>[`Pipe Mk.${e}`,Y(e)]),[`MATERIALS.primary`,y.primary],[`MATERIALS.secondary`,y.secondary],[`MATERIALS.concrete`,y.concrete],[`MATERIALS.glass`,y.glass],[`FicsitWiremod`,l(`FicsitWiremod`)]]),{smelter:o(V.smelter),FicsitWiremod:o(at(`FicsitWiremod`))}}}),n({id:`machines`,title:`Machines`,text:"A `Machine` knows its name, size, recipes, power, and where its belts and pipes join. Make one with its class in the game, and draw it or put it in a `Factory`.",controls:{type:x(`Machine`,`OilRefinery`,{SmelterMk1:`Smelter`,ConstructorMk1:`Constructor`,AssemblerMk1:`Assembler`,FoundryMk1:`Foundry`,ManufacturerMk1:`Manufacturer`,OilRefinery:`Refinery`,Blender:`Blender`,GeneratorCoal:`Coal-Powered Generator`})},draw:(e,{type:t})=>di(e,{type:t})}),r({id:`power`,az:H,title:`Generators and miners`,text:"A `PowerLine` joins two buildings, at the connectors that they have in the game.",draw:function(e){let[t,n,r,i]=[new E(`GeneratorCoal`),new E(`GeneratorFuel`,{at:[22,0,0]}),new E(`WaterPump`,{at:[50,0,-4]}),new E(`MinerMk2`,{at:[70,0,0]})],[a,o,s]=[new w(`PowerPoleMk1`,{at:[8,0,18]}),new w(`PowerPoleMk2`,{at:[35,0,18]}),new w(`PowerPoleMk3`,{at:[62,0,18]})],c=[new m(a,o),new m(o,s),new m(t,a),new m(n,o),new m(r,s),new m(i,s)],l=[t,n,r,i,a,o,s];for(let t of[...l,...c])t.draw(e);for(let{name:t,tip:n}of l)e.label(t,n)}}),r({id:`storage`,az:H,title:`Storage and special buildings`,text:`Containers, the AWESOME Sink, the Dimensional Depot Uploader, the HUB and the Space Elevator.`,draw:function(e){let t=[new w(`CentralStorage`),new w(`StorageContainerMk2`,{at:[9,0,0]}),new w(`IndustrialTank`,{at:[23,0,0]}),new w(`ResourceSink`,{at:[44,0,0],turns:2}),new w(`TradingPost`,{at:[64,0,0]}),new w(`SpaceElevator`,{at:[104,0,0]})];for(let n of t)n.draw(e),e.label(n.name,n.tip);return eo(e.root,{at:[4.5,0,-8]}),t.map(({name:e,size:t,description:n})=>({name:e,size:t,description:n}))}}),r({id:`trains`,title:`Trains`,text:`Stations, platforms, tracks, cars and signals.`,draw:function(e){let t=[new w(`TrainStation`),new w(`TrainDockingStation`,{at:[-16,0,0]}),new w(`TrainDockingStationLiquid`,{at:[-32,0,0]}),new de([[8,0,0],[40,0,0],[64,0,24]],{radius:24}),new w(`Locomotive`,{at:[34,.4,0]}),new w(`FreightWagon`,{at:[18,.4,0]}),new w(`RailroadPathSignal`,{at:[44,0,0]})];for(let n of t)n.draw(e),e.label(n.name,n.tip)}}),r({id:`hypertubes`,az:H,title:`Hypertubes and elevators`,text:"`model.rider` sends a person through the tube.",draw:function(e){let t=new nt([[0,2,.7],[0,2,18],[0,14,18],[21.5,14,18]],{radius:4}),n=[t,new w(`PipeHyperStart`,{at:[0,2,0]}),new w(`HypertubeTJunction`,{at:[24,14,18]}),new w(`Elevator`,{at:[22,0,4],height:16}),new w(`ElevatorFloorStop`,{at:[22,8,4]}),new w(`Ladder`,{at:[12,0,4],height:8})];for(let t of n)t.draw(e),e.label(t.name,t.tip);e.rider(e.root,t.path.map(e=>rt(t,e)))}}),r({id:`details`,az:H,title:`Lights, signs, beams and railings`,text:"All that you build is a `Building`. It knows its name, size, cost and power. The last parts are functions, because nobody builds them: they explain a model.",draw:function(e){let{root:t}=e;f(t,{size:[64,1,24],at:[24,-.5,4],material:y.slab,edges:!0});let n=[new w(`StreetLight`,{at:[-4,0,0]}),new w(`FloodlightWall`,{at:[6,9,0],turns:-1}),new w(`LargeFan`,{at:[14,2,0],turns:-1}),new ae({size:`Large`,at:[24,3,0],turns:2,text:`Iron Rods`}),new w(`PillarBase`,{at:[36,2,0]}),new w(`FoundationPassthrough_Lift`,{at:[9,-.5,10],height:1}),new w(`FoundationPassthrough_Pipe`,{at:[14,-.5,10],height:1}),new w(`FoundationPassthrough_Hypertube`,{at:[19,-.5,10],height:1}),new w(`Railing_01`,{at:[27,0,10],turns:1}),new ue([33,.5,10],[40,4,10],{type:`Beam_Painted`})];for(let t of n)t.draw(e),e.label(t.name,t.tip);let r=(t,n,r,i=0)=>e.label(t,[n,r,i]);return se(t,{at:[46,0],heights:[0,4,8]}),r(`ruler`,46,8),eo(t,{at:[50,0,0]}),r(`person`,50,1.8),ce(t,{at:[46,2,10],axis:`z`,material:y.primary}),r(`ring`,46,3.5,10),te(t,{at:[0,0,10],direction:0}),r(`arrow`,0,0,10),Object.fromEntries(n.map(({name:e,cost:t=[],consumption:n})=>[e,{cost:t.map(([e,t])=>`${t} ${e.name}`).join(`, `),consumption:n}]))}})]},{id:`groups-of-parts`,name:`Groups`,text:`A group draws nothing itself. It holds parts, so that you can place, turn and copy them together. Each draw adds to a group and gives a new one.`,examples:[n({id:`groups`,az:H,title:`Parts that belong together`,text:"`groupAt` makes an empty group at a place, turned in quarter turns. What you add to it moves and turns with it.",controls:{count:U(`Groups`,4,1,8),turns:U(`Turn of each next one`,.5,0,2,{step:.25})},draw:function(e,{count:t,turns:n}){for(let r=0;r<t;r++){let t=d(e.root,{at:[r*12,0,0],turns:n*r});f(t,{size:[4,1,4],at:[0,.5,0],material:y.slab,edges:!0}),N(t,{radius:.6,height:8,at:[0,5,0],material:y.steel});let i=d(t,{at:[0,9,0]});f(i,{size:[8,1,1],at:[3,0,0],material:y.primary,edges:!0}),f(i,{size:[1,3,1],at:[6.5,-2,0],material:y.dark})}}}),n({id:`repeat`,title:`Many copies`,text:"`merge` joins all parts of a group with the same material, and `repeat` draws one shape at many places. Hundreds of copies are then as fast to draw as one.",controls:{count:U(`Copies`,100,1,400)},draw:function(e,{count:t}){let n=new E(`ConstructorMk1`).draw(e),r=0;n.traverse(()=>r++),en(n);let i=Math.ceil(Math.sqrt(t)),a=Array.from({length:t},(e,t)=>[t%i*10,0,Math.floor(t/i)*12]);return function(e,t,n){if(!n.length)return;t.updateMatrixWorld(!0);let r=t.matrixWorld.clone().invert(),i=n.map(e=>new F().makeTranslation(...e));t.traverseVisible(t=>{let n=t instanceof lt;if(!n&&!(t instanceof dt))return;let a=r.clone().multiply(t.matrixWorld),o=t instanceof D?(e=>Array.from({length:e.count},(t,n)=>{let r=new F;return e.getMatrixAt(n,r),r}))(t).map(e=>e.premultiply(a)):[a],s=i.flatMap(e=>o.map(t=>new F().multiplyMatrices(e,t))),c=new st(new Float32Array(s.length*16),16),l;s.forEach((e,t)=>e.toArray(c.array,t*16)),n?l=new cn(t.geometry,t.material,c,s.length):(l=new D(t.geometry,t.material,0),l.instanceMatrix=c,l.count=s.length),l.frustumCulled=!1,l.renderOrder=t.renderOrder,e.add(l)})}(e.root,n,a.slice(1)),{"parts of one":r,"after merge":n.children.length,"after repeat":e.root.children.length-1}}})]},{id:`belts-and-pipes`,name:`Belts and pipes`,text:`Draw belts, lifts and pipes, choose their mark, and join them.`,examples:[n({id:`join`,title:`Join two machines`,text:"A `Belt` from an output to an input finds its own way, with turns of 90° as in the game. Each end can also be only a place, or a building, and then it takes the nearest opening. A way that the game does not have, such as one that is too steep, throws an error.",controls:{x:U(`To the side`,12,-24,24,{text:e=>`${e} m`}),y:U(`Up`,0,0,8,{text:e=>`${e} m`}),turns:U(`Quarter turns`,0,0,3),to:x(`The belt ends at`,`input`,{input:`the input`,point:`a point`})},draw:(e,{to:t,...n})=>li(e,{...n,to:t})}),n({id:`belt`,title:`Belts and lifts`,text:"A `Belt` can also go through a list of points. A `Lift` goes straight up or down. The items go from the first point to the last one.",controls:{mark:U(`Mk.`,1,1,6),height:U(`Lift`,8,4,16,{text:e=>`${e} m`})},draw:function(e,{mark:t,height:n}){let r=[new A([[0,1,0],[12,1,0],[12,1,10]],{mark:t}),new A([[12,1+n,10],[12,1+n,18],[28,1+n,18]],{mark:t})],i=new ct({at:[12,1,10],height:n,turns:1,endTurns:2,mark:t});for(let t of[...r,i])t.draw(e);e.label(i.name,i.tip,{sub:`${i.speed}/min`})}}),n({id:`pipes`,title:`Pipes`,text:"A `Pipe` finds its way between two buildings too, and it can go straight up. Where pipes meet, put a junction between them.",controls:{mark:U(`Mk.`,1,1,2)},draw:function(e,{mark:t}){let n=new E(`WaterPump`,{turns:2}),r=[-1,1].map(e=>new E(`GeneratorCoal`,{at:[e*14,0,46],turns:2})),i=new w(`PipelineJunction_Cross`,{at:[0,2,22]}),a=[new h(n.outputs[0],i,{mark:t}),...r.map(e=>new h(i,e,{mark:t}))],o=[n,i,...r];for(let t of[...o,...a])t.draw(e);for(let{name:t,tip:n}of o)e.label(t,n);return{speed:`${a[0].speed} m³/min`}}}),n({id:`splitters`,az:.3,title:`Splitters and mergers`,text:`There is one class for each building of the game, with only the settings that it has there. An orange arrow is an input, and a white one is an output. The signs behind them are the settings.`,controls:{turns:U(`Quarter turns`,0,0,3)},draw:function(e,{turns:t}){let n=[new _({at:[0,1,0],turns:t}),new le({at:[6,1,0],turns:t}),new re({at:[12,1,0],turns:t,left:`Desc_IronPlate`,right:`overflow`}),new it({at:[18,1,0],turns:t,left:[`Desc_Wire`,`Desc_Cable`],right:[`undefined`,`overflow`]}),new ne({at:[24,1,0],turns:t,center:`high`,left:`medium`})];for(let t of n)t.draw(e),e.label(t.name,t.tip)}}),n({id:`speeds`,title:`Which belt is fast enough`,text:"`Belt.markFor` and `Pipe.markFor` give the lowest mark that carries a rate, and `speeds` has what each mark carries.",controls:{rate:U(`Rate`,100,10,1300,{step:10,text:e=>`${e} per minute`})},draw:function(e,{rate:t}){let n=A.markFor(t),r=h.markFor(t);return n&&new A([[0,1,0],[30,1,0]],{mark:n}).draw(e),r&&new h([[0,1,6],[30,1,6]],{mark:r}).draw(e),e.label(n?`Belt Mk.${n}`:`No belt`,[15,1.7,0],{sub:`${p(t)}/min`}),e.label(r?`Pipe Mk.${r}`:`No pipe`,[15,1.7,6],{sub:`${p(t)} m³/min`}),{belts:A.speeds,pipes:h.speeds}}}),n({id:`marks`,title:`Faster belts`,text:"`withMarks` gives the factory with faster belts, lifts or pipes. The first one stays as it is.",files:[`Iron Rods`],controls:{mark:U(`Mk.`,3,1,6)},draw:(e,t,n)=>ea(e,n.factory(`Iron Rods`),t)}),n({id:`clashes`,title:`What nobody can build`,text:"`clashes` finds belts, lifts, splitters and pipes that stand in each other. Move the upper belt until all is right.",controls:{height:U(`Height of the belt`,3,2,8,{step:.5,text:e=>`${e} m`})},draw:function(e,{height:t}){let n=[[[-12,2,0],[12,2,0]],[[0,t,-12],[0,t,12]]],r=[[-12,2,6],[12,2,6]];for(let t of n)new A(t).draw(e);new h(r).draw(e);let i=ut({belts:n,pipes:[r]});for(let{what:t,at:n}of i)f(e.root,{size:[3,3,3],at:n,material:s.chosen}),e.label(t,n,{color:`#e0452f`});return i}})]},{id:`files`,name:`Blueprint files`,text:`Read, write and change the files of the game.`,examples:[n({id:`read`,title:`Read and draw a file`,text:"`Factory.read` reads a file of the game, and `draw` draws it. Each layer is a group that you can hide.",files:[`Reinforced Iron Plates`],controls:{layer:x(`Layer`,`all`,{all:`All`,...e})},draw:(e,{layer:t},n)=>ra(e,n.bytes(`Reinforced Iron Plates`),{layer:t})}),n({id:`write`,title:`Make a blueprint in code`,text:"`write` makes the two files that the game reads. Here, `Factory.read` reads them again.",controls:{copies:U(`Smelters`,3,1,4)},draw:function(e,{copies:t}){let n=Array.from({length:t},(e,n)=>{let r=8*n-4*(t-1);return[new w(`Foundation_8x1_01`,{at:[r,.5,0]}),new E(`SmelterMk1`,{at:[r,1,0],recipe:`Recipe_IngotCopper`,clock:1.5})]}).flat(),{sbp:r,sbpcfg:i}=new M({name:`Copper`,description:`Made in code`,buildings:n}).write({designer:`Mk.1`}),a=M.read(`Copper`,r.buffer,i.buffer);return a.draw(e),{sbp:`${r.length} bytes`,sbpcfg:`${i.length} bytes`,cost:a.cost.map(([e,t])=>`${t} ${e.name}`)}}}),n({id:`chain`,title:`Power without poles`,text:"`withChainedPower` lets the power lines go from building to building. In the game, this needs the research Upgraded Power Connectors.",files:[`Iron Rods`],controls:{chained:G(`Without poles`,!0)},draw:(e,t,n)=>oi(e,n.factory(`Iron Rods`),t)}),{id:`categories`,title:`Groups of the build menu`,text:"The game keeps the categories of the blueprints in the save file. `readCategories` finds them, and `groupBlueprints` sorts your files into them.",files:[`My Factory`],controls:{},give:e=>function(e){let{session:t}=ie(e),n=oe(e),r=[`Floors`,`Logic`,`Storage`].map(e=>({name:e}));return{session:t,groups:et(r,n)}}(e.bytes(`My Factory`))}]},{id:`rates`,name:`Rates and power`,text:`The math of one machine or one blueprint.`,examples:[n({id:`recipes`,title:`Recipes, power and speed`,text:`What one machine takes and makes in a minute, at a clock speed and with Somersloops.`,controls:{recipe:x(`Recipe`,`Recipe_IronPlateReinforced`,no(`Recipe_IronPlateReinforced`,`Recipe_ModularFrame`,`Recipe_Rotor`,`Recipe_Motor`)),clock:U(`Clock speed`,1,.01,2.5,{step:.01,text:to}),somersloops:U(`Somersloops`,0,0,2)},draw:function(e,{recipe:t,clock:n,somersloops:r}){let i=new E(`AssemblerMk1`,{recipe:t,clock:n,somersloops:r});i.draw(e);let a=(t,n,r)=>t.forEach(([i,a],o)=>{let s=(o-(t.length-1)/2)*5,[c,l]=r?[n,n+10]:[n-10,n];new A([[s,1,c],[s,1,l]]).draw(e),e.label(i.name,[s,1,n+(r?9:-9)],{sub:i.rateText(a),lane:!0,out:r})});return a(i.rates.in,-8,!1),a(i.rates.out,8,!0),{power:`${p(i.consumption)} MW`,powerShards:i.powerShards,somersloopSlots:i.somersloopSlots}}}),r({id:`piece`,title:`What goes in and out`,text:"The analysis of a factory follows the belts and the pipes. It finds the free ends (`ports`), and what goes in and out (`net`).",files:[`Iron Rods`],draw:(e,t,n)=>function(e,t){t.draw(e);let{ports:n,net:r,piece:i}=t.analysis,{min:a,max:o}=i;for(let{at:t,out:r,items:i}of n)e.label(r?`Output`:`Input`,t,{sub:i.map(e=>I.of(e).name).join(` or `),lane:!0,out:r});return c(e.root,{size:o.map((e,t)=>e-a[t]),at:o.map((e,t)=>(e+a[t])/2)}),Object.fromEntries([...r].map(([e,t])=>[e.name,t]))}(e,n.factory(`Iron Rods`))}),n({id:`numbers`,title:`What each belt carries`,text:`The analysis works out all belts, machines and the power. Give the rods a slower constructor, and see which machines then wait.`,files:[`Reinforced Iron Plates`],controls:{clock:U(`Clock speed of the rods`,1,.1,2.5,{step:.05,text:to})},draw:(e,t,n)=>na(e,n.factory(`Reinforced Iron Plates`),t)}),r({id:`routes`,title:`Which machine feeds which`,text:"`routes` follows each item from one machine to the next, through all belts and splitters between them.",files:[`Reinforced Iron Plates`],draw:(e,t,n)=>function(e,t){let n=t.machines;t.with({buildings:n}).draw(e);let r=e=>{let[n,r,i]=t.buildings.find(t=>t.id===e).position;return[n,r+13,i]},i=t.analysis.routes.filter(e=>e.from&&e.to);for(let{from:t,to:n,item:a}of i){let[i,o]=[r(t),r(n)];j(e.root,{from:i,to:o,width:.6,material:y.primary}),e.label(a.name,i.map((e,t)=>(e+o[t])/2))}return i.map(({item:e})=>e.name)}(e,n.factory(`Reinforced Iron Plates`))}),n({id:`idle`,az:.7,title:`Belts that carry nothing`,text:"A Refinery that makes only a fluid needs no belt behind it. `idle` finds such belts, and the model marks them.",files:[`Plastic`],controls:{recipe:x(`Recipe`,`Recipe_ResidualFuel`,no(`Recipe_ResidualFuel`,`Recipe_Plastic`))},draw:(e,t,n)=>ci(e,n.factory(`Plastic`),t)}),r({id:`sink`,az:H,title:`Points in the AWESOME Sink`,text:"An `Item` knows its name, its unit and its points.",draw:function(e){oa.map(I.of).forEach(({name:t,sinkPoints:n},r)=>{let i=3*Math.log10(n+1);f(e.root,{size:[5,i,5],at:[r*7,i/2,0],material:y.primary,edges:!0}),e.label(t,[r*7,i,0],{sub:`${n} points`})})}}),n({id:`phases`,az:H,title:`Phases of the Space Elevator`,text:"`PHASES` has the parts of each phase, and `minutesFor` says how long they take.",controls:{phase:U(`Phase`,2,1,5),rate:U(`Rate of each part`,5,1,60,{text:e=>`${e} per minute`})},draw:(e,t)=>aa(e,t)})]},{id:`factories`,name:`Factories`,text:`Put copies together, and find how many you need.`,examples:[n({id:`compose`,title:`Any size, from blueprints`,text:"A `Factory` holds buildings and other factories. Where the belts of two parts meet, they join. Only a blueprint designer has a size, and the model marks what sticks out of it.",files:[`Iron Rods`],controls:{copies:U(`Copies`,3,1,8),designer:x(`Designer`,`Mk.1`,{"Mk.1":`Mk.1`,"Mk.2":`Mk.2`,"Mk.3":`Mk.3`})},draw:(e,{copies:t,designer:n},r)=>si(e,r.factory(`Iron Rods`),{copies:t,designer:n})}),n({id:`networks`,title:`What is connected to what`,text:"A factory has one `Network` each for belts, pipes and power. A node is a machine, or a whole factory in a larger one.",files:[`Reinforced Iron Plates`],controls:{kind:x(`Network`,`belts`,{belts:`Belts`,power:`Power`})},draw:(e,{kind:t},n)=>ta(e,n.factory(`Reinforced Iron Plates`),{kind:t})}),n({id:`lanes`,title:`Lanes to the next copy`,text:"`lanes` has the belts that go straight through a blueprint, so that copies side by side join. `withTurnedLanes` lets the items come in at the other end.",files:[`Iron Rods`],controls:{turned:G(`Turn the input`)},draw:(e,t,n)=>ui(e,n.factory(`Iron Rods`),t)}),n({id:`stack`,title:`Rows and floors`,text:"`Stack` places the copies, and finds the belts that join them. `wiringSteps` says how to build those belts.",files:[`Iron Rods`],controls:{copies:U(`Copies`,8,1,16),rows:U(`Rows`,2,1,4),floors:U(`Floors`,2,1,3)},draw:(e,t,n)=>function(e,t,n){let{root:r}=e,{piece:i,lanes:a}=t.analysis,o=new sr(i,n);for(let r=0;r<n.copies;r++)t.drawCopy(e,{at:o.toWorld([0,0,0],o.spot(r)),style(e){let t=a.find(({lines:t})=>t.has(e.id));return T(t?o.carries(t.port,r):1/3)}});for(let{path:[t,n],copies:r}of o.joins(a))new A([t,n],T(r)).draw(e);for(let{port:t,...i}of o.feeds)sn(e,r,{...i,pipe:t.pipe,merges:t.out,style:e=>T(n.copies*e)});for(let t of i.ports)for(let{at:n,copies:r}of o.gates(t))e.label(t.out?`Output`:`Input`,n,{sub:`${la*r}/min`,lane:!0,out:t.out});let{min:s,max:c}=o.solid;for(let e=0;e<o.floors;e++)f(r,{size:[c[0]-s[0],i.slab,c[2]-s[2]],at:[(s[0]+c[0])/2,e*o.floorHeight+i.slab/2,(s[2]+c[2])/2],material:y.slab});return function(e){let t=e.feeds.flatMap(e=>e.line?[{...e.line,pipe:e.port.pipe}]:[]);if(!t.length)return[];let n=t.some(e=>!e.pipe),r=t.some(e=>e.pipe),i=[n&&`a splitter for an input or a merger for an output`,r&&`a junction for a pipe`].filter(Boolean).join(`, and `),a=t.some(e=>e.up);return[`Make the floor 8 m longer in front of the openings.`,`Build one line at a time. Put ${i} in front of each ${e.rows>1?`row`:`floor`}, with its middle 4 m from the blueprints. The last one needs none, because the line ends there.`,...t.some(e=>e.raise&&!e.pipe)?[`If the line is above the openings, start with the lift at the opening, and put the splitter or the merger on its end.`]:[],...e.rows>1?[`Join them along the rows.`]:[],...a?[`${e.rows>1?`At the last row, go`:`Go`} up to the next floor on the side away from the blueprints${e.rows>1?`, and back along its rows`:``}.`+(e.floors>2?` The next way up is beside this one, so that no two are in one place.`:``)]:[]]}(o)}(e,n.factory(`Iron Rods`),t)}),n({id:`through`,title:`Pipes through the floors`,text:"`through` tells where a pipe can go straight up to the next floor. Without it, the pipe goes around the blueprints.",files:[`Plastic`],controls:{floors:U(`Floors`,2,1,3),inside:G(`Through the blueprints`,!0)},draw:(e,t,n)=>ua(e,n.factory(`Plastic`),t)}),n({id:`solve`,title:`A whole factory`,text:"`solve` of a `Network` finds how much of each blueprint a goal needs, and `copies` how many copies that is. If a limit holds the goal back, `shortfalls` says which one.",files:[`Iron Ingots`,`Iron Rods`,`Reinforced Iron Plates`,`Modular Frames`],controls:{rate:U(`Modular Frames`,6,2,12,{text:e=>`${e}/min`}),limit:U(`Most copies of Iron Ingots`,0,0,4,{text:e=>e?String(e):`No limit`})},draw:(e,t,n)=>ca(e,[`Iron Ingots`,`Iron Rods`,`Reinforced Iron Plates`,`Modular Frames`].map(n.factory),t)}),{id:`share`,title:`A plan in a link`,text:"`linkTo` makes a link to Composer that has a whole plan in it, and `planIn` reads it.",controls:{},give:()=>ia()}]}],ao=new URL(`Iron Ingots-hq_1VJK1.sbp`,import.meta.url).href,oo=new URL(`Reinforced Iron Plates-DucVH9GE.sbp`,import.meta.url).href,so=new URL(`Modular Frames-C7vsqD31.sbp`,import.meta.url).href,co=new URL(`Plastic-CAhiJ4Z4.sbp`,import.meta.url).href,lo={"Iron Ingots":ao,"Reinforced Iron Plates":oo,"Iron Rods":new URL(`Iron Rods-Bgl3YEvh.sbp`,import.meta.url).href,"Modular Frames":so,Plastic:co,"My Factory":`data:application/octet-stream;base64,DQAAADwAAACAGgYAEQAAAFBlcnNpc3RlbnRfTGV2ZWwAAAAAAAsAAABNeSBGYWN0b3J5ADwAAAAAwMkwLF7fCAAoAAAAAAAAAAAAAAAFAAAAdGVzdAABAAAAAAAAAAAAAADBgyqeIiIiIgAAAgAAAAAAA4EBAAAAAAAALgoAAAAAAACBAQAAAAAAAC4KAAAAAAAAeJztVV1Kw0AQnvoX8S+CPoi+6Al6BLHVSkFLsfioEJM1LDS7YbN5yFPFC/QGHkf0VDrTtGljLWZb0IoOzLDZ2Z35Zr5JYln/8tdkHwCCSjtmoeJCVx3NfKmSK+ZK5UWwhd4TpZykqWTIlE6ghDs2akur2NW57T3UCZF6/l3UcstVPNTlmuNq9J47AQOSxxU0i6ibqIO7DfJupMmyTCQEC9ZQr4XH7rlgHlj4VHelqJ/2btSFzt1YIvOGQvEvmYibikvF0Uuxam3pfHL+6bXT2aH08d1MjTkYbcxYsC9780KGDm3nsZi0x7RsexQyJZpU8sT85CRSL6TPXVjGVUMKNlwUIpr2YJWgpj0pRPNNCYzqBXg4ngOau3RgwYDmrDktjOP4zLDotI6pST6CPtyPCPrrw6oMkyHdRYuise3NzVkQ4pYpjzOVlDVmymnN3rtKzNseF35UaF5vjecVYA7m9ZmMyWdpnYyV1iVV9L3jag/QjgAYp/mn/8a/Sd4B5TDH9w==`},uo=Object.assign({"./examples/belt.ts":`import { Belt, Lift } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { mark, height }: { mark: number; height: number },
) {
  // The points are where a belt joins, 1 m above its floor. A corner gets round.
  // prettier-ignore
  const belts = [
    new Belt([[0, 1, 0], [12, 1, 0], [12, 1, 10]], { mark }),
    new Belt([[12, 1 + height, 10], [12, 1 + height, 18], [28, 1 + height, 18]], { mark }),
  ];
  // It opens to the first belt, and its end looks the other way.
  const lift = new Lift({ at: [12, 1, 10], height, turns: 1, endTurns: 2, mark });
  for (const building of [...belts, lift]) building.draw(model);
  model.label(lift.name, lift.tip, { sub: \`\${lift.speed}/min\` });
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
`,"./examples/chain.ts":`import type { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  { chained }: { chained: boolean },
) {
  const shown = chained ? factory.withChainedPower() : factory;
  const drawn = shown.draw(model);
  return {
    power: shown
      .countBuildings()
      .filter((kind) => kind.layer === "power")
      .map((kind) => \`\${kind.count} × \${kind.name}\`),
    "lines through a building": drawn.crossings().length,
  };
}
`,"./examples/clashes.ts":`import { Belt, Pipe } from "satisfactory-engine/factory";
import { MARK, box, type Model, type Vec3 } from "satisfactory-engine/model";
import { clashes } from "satisfactory-engine/plan";

export default function (model: Model, { height }: { height: number }) {
  // prettier-ignore
  const belts: Vec3[][] = [
    [[-12, 2, 0], [12, 2, 0]],
    [[0, height, -12], [0, height, 12]],
  ];
  // prettier-ignore
  const pipe: Vec3[] = [[-12, 2, 6], [12, 2, 6]];
  for (const belt of belts) new Belt(belt).draw(model);
  new Pipe(pipe).draw(model);
  const found = clashes({ belts, pipes: [pipe] });
  for (const { what, at } of found) {
    box(model.root, { size: [3, 3, 3], at, material: MARK.chosen });
    model.label(what, at, { color: "#e0452f" });
  }
  return found;
}
`,"./examples/compose.ts":`import { Factory, type DesignerName } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  rods: Factory,
  { copies, designer }: { copies: number; designer: DesignerName },
) {
  const { min, max } = rods.analysis.piece,
    width = max[0] - min[0];
  let row = new Factory({ name: "Many Iron Rods" });
  for (let i = 0; i < copies; i++)
    row = row.add({
      id: \`copy \${i + 1}\`,
      factory: rods,
      at: [(i - copies / 2) * width - min[0], 0, 0], // the belts of the copies meet, so they join
    });

  row.draw(model); // any size
  const outside = row.outside(designer);
  for (const { position } of outside)
    box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  // row.write({ designer }) makes the files for the game, and throws an error if it does not fit.
  return {
    net: Object.fromEntries(
      [...row.analysis.net].map(([item, rate]) => [item.name, rate]),
    ),
    openings: row.analysis.ports.length,
    "does not fit": outside.length,
  };
}
`,"./examples/details.ts":`import { Beam, Building, Sign } from "satisfactory-engine/factory";
import {
  MATERIALS,
  arrow,
  box,
  person,
  ring,
  ruler,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  box(root, {
    size: [64, 1, 24],
    at: [24, -0.5, 4],
    material: MATERIALS.slab,
    edges: true,
  });
  const buildings = [
    new Building("StreetLight", { at: [-4, 0, 0] }),
    new Building("FloodlightWall", { at: [6, 9, 0], turns: -1 }),
    new Building("LargeFan", { at: [14, 2, 0], turns: -1 }),
    new Sign({ size: "Large", at: [24, 3, 0], turns: 2, text: "Iron Rods" }),
    new Building("PillarBase", { at: [36, 2, 0] }),
    // A floor hole is in the middle of its floor, and height is how thick that is.
    new Building("FoundationPassthrough_Lift", { at: [9, -0.5, 10], height: 1 }),
    new Building("FoundationPassthrough_Pipe", { at: [14, -0.5, 10], height: 1 }),
    new Building("FoundationPassthrough_Hypertube", { at: [19, -0.5, 10], height: 1 }),
    new Building("Railing_01", { at: [27, 0, 10], turns: 1 }),
    new Beam([33, 0.5, 10], [40, 4, 10], { type: "Beam_Painted" }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
  // What nobody builds: these explain a model.
  const label = (name: string, x: number, y: number, z = 0) =>
    model.label(name, [x, y, z]);
  ruler(root, { at: [46, 0], heights: [0, 4, 8] });
  label("ruler", 46, 8);
  person(root, { at: [50, 0, 0] });
  label("person", 50, 1.8);
  ring(root, { at: [46, 2, 10], axis: "z", material: MATERIALS.primary });
  label("ring", 46, 3.5, 10);
  arrow(root, { at: [0, 0, 10], direction: 0 });
  label("arrow", 0, 0, 10);

  // Each building knows its cost, and the power that it needs in MW.
  return Object.fromEntries(
    buildings.map(({ name, cost = [], consumption }) => [
      name,
      { cost: cost.map(([item, n]) => \`\${n} \${item.name}\`).join(", "), consumption },
    ]),
  );
}
`,"./examples/floors.ts":`import type { Factory } from "satisfactory-engine/factory";
import { createViewer, type Floors } from "satisfactory-engine/model";

export default function (element: HTMLElement, factory: Factory) {
  const viewer = createViewer(element);
  return ({ floors }: { floors: Floors }) => {
    viewer.show({
      key: factory.name,
      label: \`\${factory.name}, \${floors}\`,
      floors, // "split", "built", "lower" or "upper"
      build: (model) => factory.drawCopy(model),
      camera: () => ({ az: -2.45, el: 0.4, dist: 100, cx: 0, cz: 0 }),
      height: (gap) => 12 + gap / 2, // gap is the space between the floors
    });
    return { upperFloor: factory.upperFloor };
  };
}
`,"./examples/groups.ts":`import { MATERIALS, box, cylinder, groupAt, type Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { count, turns }: { count: number; turns: number },
) {
  for (let i = 0; i < count; i++) {
    // The shapes in a group have places relative to it, and turn with it.
    const crane = groupAt(model.root, { at: [i * 12, 0, 0], turns: turns * i });
    box(crane, {
      size: [4, 1, 4],
      at: [0, 0.5, 0],
      material: MATERIALS.slab,
      edges: true,
    });
    cylinder(crane, { radius: 0.6, height: 8, at: [0, 5, 0], material: MATERIALS.steel });

    // A group can be in another group.
    const arm = groupAt(crane, { at: [0, 9, 0] });
    box(arm, {
      size: [8, 1, 1],
      at: [3, 0, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    box(arm, { size: [1, 3, 1], at: [6.5, -2, 0], material: MATERIALS.dark });
  }
}
`,"./examples/hypertubes.ts":`import { placed } from "satisfactory-engine/blueprint";
import { Building, Hypertube } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  // prettier-ignore
  const tube = new Hypertube(
    [[0, 2, 0.7], [0, 2, 18], [0, 14, 18], [21.5, 14, 18]],
    { radius: 4 },
  );
  const buildings = [
    tube,
    new Building("PipeHyperStart", { at: [0, 2, 0] }),
    // One of its openings is toward the tube.
    new Building("HypertubeTJunction", { at: [24, 14, 18] }),
    new Building("Elevator", { at: [22, 0, 4], height: 16 }),
    new Building("ElevatorFloorStop", { at: [22, 8, 4] }),
    new Building("Ladder", { at: [12, 0, 4], height: 8 }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
  // The points of the curve are relative to the building.
  model.rider(
    model.root,
    tube.path.map((point) => placed(tube, point)),
  );
}
`,"./examples/idle.ts":`import type { Factory } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory, { recipe }: { recipe: string }) {
  const changed = factory.withSettings(() => ({ recipe })); // all machines
  changed.draw(model); // no item moves on an idle belt
  const { idle } = changed.analysis;
  for (const { id, position } of changed.buildings)
    if (idle.has(id))
      box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  return { idle: idle.size };
}
`,"./examples/join.ts":`import { Belt, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { x, y, turns, to }: { x: number; y: number; turns: number; to: "input" | "point" },
) {
  const smelter = new Machine("SmelterMk1");
  const constructor = new Machine("ConstructorMk1", { at: [x, y, 24], turns });
  const [output] = smelter.outputs;
  const [input] = constructor.inputs;
  const belt = new Belt(output, to === "input" ? input : [x, y + 1, 12]);

  for (const building of [smelter, constructor, belt]) building.draw(model);
  for (const { name, tip } of [smelter, constructor]) model.label(name, tip);
  model.label("outputs[0]", output.at, { lane: true, out: true });
  model.label("inputs[0]", input.at, { lane: true, out: false });
  return { cost: belt.cost?.map(([item, count]) => \`\${count} \${item.name}\`).join(", ") };
}
`,"./examples/lanes.ts":`import type { Factory } from "satisfactory-engine/factory";
import { MARK, box, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  { turned }: { turned: boolean },
) {
  const inputs = factory.analysis.lanes.filter(({ port }) => !port.out && port.turns);
  const shown = turned ? factory.withTurnedLanes(inputs) : factory;
  shown.draw(model);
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
`,"./examples/machines.ts":`import { Machine } from "satisfactory-engine/factory";
import {
  bar,
  beltMaterial,
  pipeMaterial,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";
import type { MachineType } from "satisfactory-engine/plan";

export default function (model: Model, { type }: { type: MachineType }) {
  const machine = new Machine(type);
  machine.recipe = machine.recipes[0];
  machine.clock = 1.5;
  machine.draw(model);

  const { rates } = machine;
  const shown = new Set<object>();
  model.label(machine.name, machine.tip);
  for (const { at, way, out, pipe, items } of machine.ports) {
    const end = at.map((v, i) => v + 4 * way[i]) as Vec3;
    const material = pipe ? pipeMaterial(1) : beltMaterial(1);
    bar(model.root, { from: at, to: end, width: 0.5, material });
    // Each input takes any of its items. Here, each item gets an input of its own.
    const next = (out ? rates.out : rates.in).find(
      (rate) => items.includes(rate[0]) && !shown.has(rate),
    );
    if (next) shown.add(next);
    const [item, perMinute] = next ?? [];
    model.label(item?.name ?? "Not used", end, {
      sub: item?.rateText(perMinute!),
      lane: true,
      out,
    });
  }
  const { size, consumption, powerShards, somersloopSlots, recipes, description } =
    machine;
  return {
    description,
    size,
    consumption, // in MW
    powerShards,
    somersloopSlots,
    recipes: recipes.length,
  };
}
`,"./examples/marks.ts":`import { Belt, Pipe, type Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory, { mark }: { mark: number }) {
  const faster = factory.withMarks((line) => !(line instanceof Pipe) && mark);
  faster.draw(model);
  const markIn = ({ buildings }: Factory) =>
    buildings.find((b) => b instanceof Belt)!.mark;
  return { before: markIn(factory), after: markIn(faster) };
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
    ["MATERIALS.primary", MATERIALS.primary],
    ["MATERIALS.secondary", MATERIALS.secondary],
    ["MATERIALS.concrete", MATERIALS.concrete],
    ["MATERIALS.glass", MATERIALS.glass],
    ["FicsitWiremod", modMaterial("FicsitWiremod")], // each mod has a color of its own
  ]);
  return {
    smelter: cssColor(MACHINE_COLORS.smelter),
    FicsitWiremod: cssColor(modColor("FicsitWiremod")),
  };
}
`,"./examples/networks.ts":`import type { Factory } from "satisfactory-engine/factory";
import { MATERIALS, bar, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  { kind }: { kind: "belts" | "power" },
) {
  const network = factory[kind]; // also: factory.pipes
  // Draw only what is in the network.
  const buildings = factory.buildings.filter((b) => network.nodes.has(b.id));
  factory.with({ buildings }).draw(model);

  const above = (id: string): Vec3 => {
    const [x, y, z] = network.nodes.get(id)!.building!.position;
    return [x, y + 11, z];
  };
  for (const { from, to } of network.links)
    bar(model.root, {
      from: above(from),
      to: above(to),
      width: 0.6,
      material: MATERIALS.primary,
    });
  return {
    nodes: network.nodes.size,
    links: network.links.length,
    groups: network.groups.map((nodes) => nodes.length), // for power, each is one grid
  };
}
`,"./examples/numbers.ts":`import type { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory, { clock }: { clock: number }) {
  // The constructor for the Iron Rods gets another clock speed.
  const changed = factory.withSettings(
    (machine) => machine.recipe === "Recipe_IronRod" && { clock },
  );
  changed.draw(model);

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
`,"./examples/phases.ts":`import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { Item, PHASES, minutesFor } from "satisfactory-engine/plan";

export default function (model: Model, { phase, rate }: { phase: number; rate: number }) {
  const { name, needs } = PHASES[phase - 1],
    // Here, all parts come at the same rate.
    rates = Object.fromEntries(needs.map(([item]) => [item, rate])),
    minutes = minutesFor(PHASES[phase - 1], rates);
  // The highest block is the part that takes the longest.
  needs.forEach(([item, count], i) => {
    const height = (20 * count) / rate / minutes;
    box(model.root, {
      size: [5, height, 5],
      at: [i * 9, height / 2, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    model.label(Item.of(item).name, [i * 9, height, 0], { sub: String(count) });
  });
  model.label(name, [0, 24, 0], { sub: \`\${(minutes / 60).toFixed(1)} hours\` });
}
`,"./examples/pick.ts":`import type { Drawn } from "satisfactory-engine/blueprint";
import type { Factory } from "satisfactory-engine/factory";
import { createViewer } from "satisfactory-engine/model";

export default function (
  element: HTMLElement,
  factory: Factory,
  tell: (about: object) => void,
) {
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
      if (building) tell(factory.analysis.describe(building));
    },
  });
  viewer.show({
    key: factory.name,
    label: factory.name,
    build: (model) => (drawn = factory.draw(model)),
    camera: () => ({ az: -2.45, el: 0.5, dist: 48, cx: -4, cz: 0 }),
    height: () => 3,
  });
  const constructor = factory.buildings.find((b) => b.type === "ConstructorMk1")!;
  tell(factory.analysis.describe(constructor));
}
`,"./examples/piece.ts":`import type { Factory } from "satisfactory-engine/factory";
import { frame, type Model, type Vec3 } from "satisfactory-engine/model";
import { Item } from "satisfactory-engine/plan";

export default function (model: Model, factory: Factory) {
  factory.draw(model);
  const { ports, net, piece } = factory.analysis,
    { min, max } = piece;
  for (const { at, out, items } of ports)
    model.label(out ? "Output" : "Input", at, {
      sub: items.map((key) => Item.of(key).name).join(" or "),
      lane: true,
      out,
    });
  frame(model.root, {
    size: max.map((v, i) => v - min[i]) as Vec3,
    at: max.map((v, i) => (v + min[i]) / 2) as Vec3,
  });
  return Object.fromEntries([...net].map(([item, rate]) => [item.name, rate])); // in a minute: above 0 it makes the item, and below 0 it needs it
}
`,"./examples/pipes.ts":`import { Building, Machine, Pipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { mark }: { mark: number }) {
  const pump = new Machine("WaterPump", { turns: 2 });
  const generators = [-1, 1].map(
    (side) => new Machine("GeneratorCoal", { at: [side * 14, 0, 46], turns: 2 }),
  );
  // Pipes part here.
  const junction = new Building("PipelineJunction_Cross", { at: [0, 2, 22] });
  const pipes = [
    new Pipe(pump.outputs[0], junction, { mark }),
    ...generators.map((generator) => new Pipe(junction, generator, { mark })),
  ];
  const buildings = [pump, junction, ...generators];
  for (const building of [...buildings, ...pipes]) building.draw(model);
  for (const { name, tip } of buildings) model.label(name, tip);
  return { speed: \`\${pipes[0].speed} m³/min\` };
}
`,"./examples/power.ts":`import { Building, Machine, PowerLine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const [coal, fuel, pump, miner] = [
    new Machine("GeneratorCoal"),
    new Machine("GeneratorFuel", { at: [22, 0, 0] }),
    new Machine("WaterPump", { at: [50, 0, -4] }),
    new Machine("MinerMk2", { at: [70, 0, 0] }),
  ];
  const [mk1, mk2, mk3] = [
    new Building("PowerPoleMk1", { at: [8, 0, 18] }),
    new Building("PowerPoleMk2", { at: [35, 0, 18] }),
    new Building("PowerPoleMk3", { at: [62, 0, 18] }),
  ];
  // A power line finds the connectors of its two buildings.
  const lines = [
    new PowerLine(mk1, mk2),
    new PowerLine(mk2, mk3),
    new PowerLine(coal, mk1),
    new PowerLine(fuel, mk2),
    new PowerLine(pump, mk3),
    new PowerLine(miner, mk3),
  ];
  const buildings = [coal, fuel, pump, miner, mk1, mk2, mk3];
  for (const building of [...buildings, ...lines]) building.draw(model);
  for (const { name, tip } of buildings) model.label(name, tip);
}
`,"./examples/read.ts":`import type { Layer } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

/** file is the content of a .sbp file, such as from file.arrayBuffer(). */
export default function (
  model: Model,
  file: ArrayBuffer,
  { layer }: { layer: Layer | "all" },
) {
  const factory = Factory.read("Reinforced Iron Plates", file);
  const drawn = factory.draw(model);
  if (layer !== "all")
    for (const [name, group] of Object.entries(drawn.layers))
      group.visible = name === layer;
  return factory
    .countBuildings()
    .filter((kind) => layer === "all" || kind.layer === layer)
    .map((kind) => \`\${kind.count} × \${kind.name}\`);
}
`,"./examples/recipes.ts":`import { Belt, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { number, type Item } from "satisfactory-engine/plan";

export default function (
  model: Model,
  { recipe, clock, somersloops }: { recipe: string; clock: number; somersloops: number },
) {
  const assembler = new Machine("AssemblerMk1", { recipe, clock, somersloops });
  assembler.draw(model);
  const side = (list: [item: Item, perMinute: number][], z: number, out: boolean) =>
    list.forEach(([item, rate], i) => {
      const x = (i - (list.length - 1) / 2) * 5;
      const [from, to] = out ? [z, z + 10] : [z - 10, z];
      // prettier-ignore
      new Belt([[x, 1, from], [x, 1, to]]).draw(model);
      model.label(item.name, [x, 1, z + (out ? 9 : -9)], {
        sub: item.rateText(rate),
        lane: true,
        out,
      });
    });
  side(assembler.rates.in, -8, false);
  side(assembler.rates.out, 8, true);
  return {
    power: \`\${number(assembler.consumption)} MW\`,
    powerShards: assembler.powerShards,
    somersloopSlots: assembler.somersloopSlots,
  };
}
`,"./examples/repeat.ts":`import { Machine } from "satisfactory-engine/factory";
import { merge, repeat, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { count }: { count: number }) {
  const shape = new Machine("ConstructorMk1").draw(model); // the first one
  let before = 0;
  shape.traverse(() => before++);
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
`,"./examples/routes.ts":`import type { Factory } from "satisfactory-engine/factory";
import { MATERIALS, bar, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory) {
  const machines = factory.machines;
  factory.with({ buildings: machines }).draw(model);
  const above = (id: string): Vec3 => {
    const [x, y, z] = factory.buildings.find((b) => b.id === id)!.position;
    return [x, y + 13, z];
  };
  // Belts, splitters and mergers are not in a route.
  const routes = factory.analysis.routes.filter((route) => route.from && route.to);
  for (const { from, to, item } of routes) {
    const [a, b] = [above(from!), above(to!)];
    bar(model.root, { from: a, to: b, width: 0.6, material: MATERIALS.primary });
    model.label(item.name, a.map((v, i) => (v + b[i]) / 2) as Vec3);
  }
  return routes.map(({ item }) => item.name);
}
`,"./examples/shapes.ts":`import {
  MATERIALS,
  bar,
  box,
  cylinder,
  drum,
  extrude,
  frame,
  quad,
  ramp,
  ribbon,
  groupAt,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  /** A group at its own place, with a label above it. */
  const place = (name: string, column: number, row: number) => {
    model.label(name, [column * 9, 5, row * 10]);
    return groupAt(model.root, { at: [column * 9, 0, row * 10] });
  };
  box(place("box", 0, 0), {
    size: [4, 4, 4],
    at: [0, 2, 0],
    material: MATERIALS.primary,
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
  bar(place("bar", 3, 0), {
    from: [-2, 0, -2],
    to: [2, 4, 2],
    width: 0.6,
    material: MATERIALS.primary,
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
    material: MATERIALS.secondary,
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
}
`,"./examples/share.ts":`import { hasPlan, linkTo, planIn } from "satisfactory-engine/plan";

export default async function () {
  const plan = { name: "Iron", text: JSON.stringify({ planner: 1, places: [] }) }; // a plan as Composer saves it
  const link = await linkTo("https://nixpulvis.com/satisfactory-composer/", plan);
  const { hash } = new URL(link);
  return { link, hasPlan: hasPlan(hash), plan: await planIn(hash) };
}
`,"./examples/sink.ts":`import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { Item } from "satisfactory-engine/plan";

const ITEMS = [
  "Desc_IronIngot",
  "Desc_IronPlate",
  "Desc_IronPlateReinforced",
  "Desc_ModularFrame",
  "Desc_ModularFrameHeavy",
];

export default function (model: Model) {
  // The height of each block is on a log scale.
  ITEMS.map(Item.of).forEach(({ name, sinkPoints }, i) => {
    const height = 3 * Math.log10(sinkPoints + 1);
    box(model.root, {
      size: [5, height, 5],
      at: [i * 7, height / 2, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    model.label(name, [i * 7, height, 0], { sub: \`\${sinkPoints} points\` });
  });
}
`,"./examples/solve.ts":`import type { Model } from "satisfactory-engine/model";
import { Network, type Factory } from "satisfactory-engine/factory";
import type { Link } from "satisfactory-engine/plan";

const LINKS: Link[] = [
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
  factories: Factory[],
  { rate, limit }: { rate: number; limit: number },
) {
  const network = new Network({
    nodes: factories.map((f) => ({ id: f.name, ...f.analysis.piece })),
    links: LINKS,
  });
  const solution = network.solve({
    nodes: {
      "Modular Frames": { goal: { item: "Desc_ModularFrame", rate } },
      ...(limit && { "Iron Ingots": { limit } }), // the most copies
    },
  });

  // One row for each factory, with as many copies as it needs.
  let z = 0;
  for (const factory of factories) {
    const { min, max } = network.nodes.get(factory.name)!,
      { copies, speed } = solution.copies(factory.name);
    for (let n = 0; n < copies; n++)
      factory.drawCopy(model, {
        at: [n * (max[0] - min[0] + 4), 0, z - min[2]],
      });
    model.label(\`\${copies} × \${factory.name}\`, [0, max[1], z + (max[2] - min[2]) / 2], {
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
`,"./examples/speeds.ts":`import { Belt, Pipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { number } from "satisfactory-engine/plan";

export default function (model: Model, { rate }: { rate: number }) {
  const belt = Belt.markFor(rate), // 0 if no belt is fast enough
    pipe = Pipe.markFor(rate);
  // prettier-ignore
  if (belt) new Belt([[0, 1, 0], [30, 1, 0]], { mark: belt }).draw(model);
  // prettier-ignore
  if (pipe) new Pipe([[0, 1, 6], [30, 1, 6]], { mark: pipe }).draw(model);
  model.label(belt ? \`Belt Mk.\${belt}\` : "No belt", [15, 1.7, 0], {
    sub: \`\${number(rate)}/min\`,
  });
  model.label(pipe ? \`Pipe Mk.\${pipe}\` : "No pipe", [15, 1.7, 6], {
    sub: \`\${number(rate)} m³/min\`,
  });
  return { belts: Belt.speeds, pipes: Pipe.speeds };
}
`,"./examples/splitters.ts":`import {
  Merger,
  PriorityMerger,
  ProgrammableSplitter,
  SmartSplitter,
  Splitter,
} from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { turns }: { turns: number }) {
  const buildings = [
    new Splitter({ at: [0, 1, 0], turns }),
    new Merger({ at: [6, 1, 0], turns }),
    // What is not here is as in a new one: all through the center.
    new SmartSplitter({
      at: [12, 1, 0],
      turns,
      left: "Desc_IronPlate",
      right: "overflow",
    }),
    new ProgrammableSplitter({
      at: [18, 1, 0],
      turns,
      left: ["Desc_Wire", "Desc_Cable"],
      right: ["undefined", "overflow"],
    }),
    new PriorityMerger({ at: [24, 1, 0], turns, center: "high", left: "medium" }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
}
`,"./examples/stack.ts":`import { Belt, type Factory } from "satisfactory-engine/factory";
import { MATERIALS, box, branches, type Model } from "satisfactory-engine/model";
import { Stack, wiringSteps } from "satisfactory-engine/plan";

/** Iron Ingots or Iron Rods per minute for one copy. */
const RATE = 45;
const style = (copies: number) => ({ mark: Belt.markFor(RATE * copies), moving: true });

export default function (
  model: Model,
  factory: Factory,
  options: { copies: number; rows: number; floors: number },
) {
  const { root } = model,
    { piece, lanes } = factory.analysis,
    stack = new Stack(piece, options);

  for (let i = 0; i < options.copies; i++)
    factory.drawCopy(model, {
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
    new Belt([from, to], style(copies)).draw(model);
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
`,"./examples/storage.ts":`import { Building } from "satisfactory-engine/factory";
import { person, type Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const buildings = [
    new Building("CentralStorage"),
    new Building("StorageContainerMk2", { at: [9, 0, 0] }),
    new Building("IndustrialTank", { at: [23, 0, 0] }),
    new Building("ResourceSink", { at: [44, 0, 0], turns: 2 }),
    new Building("TradingPost", { at: [64, 0, 0] }),
    new Building("SpaceElevator", { at: [104, 0, 0] }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
  person(model.root, { at: [4.5, 0, -8] }); // to see how large they are
  return buildings.map(({ name, size, description }) => ({ name, size, description }));
}
`,"./examples/through.ts":`import type { Factory } from "satisfactory-engine/factory";
import { branches, type Model } from "satisfactory-engine/model";
import { Stack } from "satisfactory-engine/plan";

export default function (
  model: Model,
  factory: Factory,
  { floors, inside }: { floors: number; inside: boolean },
) {
  const { analysis } = factory,
    { piece, lanes, through: ways } = analysis,
    ports = piece.ports.map((port) => ({
      ...port,
      through: inside ? ways.get(port.id) : undefined,
    })),
    stack = new Stack({ ...piece, ports }, { copies: floors, floors });

  // through says where a pipe can go straight on to the next row or floor.
  for (let i = 0; i < floors; i++) {
    // The direction of the fluid in each pipe. It can be another one than in one copy alone.
    const runs = new Map(
      lanes.flatMap((lane) => {
        const taps = stack.taps(
          ports.find((p) => p.id === lane.port.id)!,
          i,
        );
        return lane.port.pipe && taps.length
          ? [...(analysis.pipeRuns(lane, taps) ?? [])]
          : [];
      }),
    );
    factory.drawCopy(model, {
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
`,"./examples/trains.ts":`import { Building, Railway } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  // A platform is 16 m long and has its own track.
  const buildings = [
    new Building("TrainStation"),
    new Building("TrainDockingStation", { at: [-16, 0, 0] }),
    new Building("TrainDockingStationLiquid", { at: [-32, 0, 0] }),
    // prettier-ignore
    new Railway([[8, 0, 0], [40, 0, 0], [64, 0, 24]], { radius: 24 }),
    new Building("Locomotive", { at: [34, 0.4, 0] }),
    new Building("FreightWagon", { at: [18, 0.4, 0] }),
    new Building("RailroadPathSignal", { at: [44, 0, 0] }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
}
`,"./examples/viewer.ts":`import { Building, Factory, Machine } from "satisfactory-engine/factory";
import { createViewer } from "satisfactory-engine/model";

export default function (element: HTMLElement) {
  const viewer = createViewer(element);
  const factory = new Factory({
    buildings: [
      new Building("Foundation_8x1_01", { at: [-4, 0.5, 0] }),
      new Building("Foundation_8x1_01", { at: [4, 0.5, 0] }),
      new Machine("ConstructorMk1", { at: [-4, 1, 0] }),
      new Building("PowerPoleMk1", { at: [4, 1, 0] }),
    ],
  });
  viewer.show({
    key: "constructor",
    label: "A Constructor beside a power pole",
    build: (model) => factory.draw(model),
    camera: () => ({ az: -2.45, el: 0.5, dist: 40, cx: 0, cz: 0 }),
    height: () => 5,
  });
}
`,"./examples/write.ts":`import { Building, Factory, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { copies }: { copies: number }) {
  // The middle of the row is the middle of the designer.
  const buildings = Array.from({ length: copies }, (_, i) => {
    const x = 8 * i - 4 * (copies - 1);
    return [
      new Building("Foundation_8x1_01", { at: [x, 0.5, 0] }),
      new Machine("SmelterMk1", {
        at: [x, 1, 0],
        recipe: "Recipe_IngotCopper",
        clock: 1.5,
      }),
    ];
  }).flat();
  const factory = new Factory({ name: "Copper", description: "Made in code", buildings });
  const { sbp, sbpcfg } = factory.write({ designer: "Mk.1" }); // the two files for the game

  const again = Factory.read("Copper", sbp.buffer, sbpcfg.buffer);
  again.draw(model);
  return {
    sbp: \`\${sbp.length} bytes\`,
    sbpcfg: \`\${sbpcfg.length} bytes\`,
    cost: again.cost.map(([item, count]) => \`\${count} \${item.name}\`),
  };
}
`}),es=({id:e})=>uo[`./examples/${e}.ts`].replace(/^ *\/\/ prettier-ignore\n/gm,``).replace(/^import \{\n([^}]*?),?\n\}/gm,(e,t)=>`import { ${t.trim().replace(/\s+/g,` `)} }`).trim(),K=e=>document.getElementById(e);function q(e,t=[],n={}){let r=document.createElement(e);r.append(...typeof t==`string`?[t]:t);for(let[e,t]of Object.entries(n))r.setAttribute(e,t);return r}var J=({module:e,name:t})=>`${e}.${t}`,ts=new Map(t.map(e=>[e.name,e])),v=e=>{let t=ts.get(e);return t&&`#${J(t)}`},X=(e,t=v)=>e.split("`").map((e,n)=>{if(n%2==0)return e;let r=t(e.split(`.`)[0]);return q(`code`,r?[q(`a`,e,{href:r})]:e)}),ns=e=>[...e.matchAll(/import (?:type )?\{([^}]*)\} from "satisfactory-engine\/(\w+)"/g)].flatMap(([,e,t])=>e.split(`,`).map(e=>e.trim().replace(/^type /,``)).filter(Boolean).map(e=>`${t}.${e}`)),Z=new Map;async function rs(e){let t=new Map(await Promise.all(e.map(async e=>(Z.has(e)||Z.set(e,fetch(lo[e]).then(t=>t.ok?t.arrayBuffer():Promise.reject(Error(`${e} did not load.`)))),[e,await Z.get(e)]))));return{bytes:e=>t.get(e),factory:e=>M.read(e,t.get(e))}}function is(e,{az:t,el:n,aspect:r}){let i=new k(Math.cos(n)*Math.sin(t),Math.sin(n),Math.cos(n)*Math.cos(t)),a=new k(0,1,0).cross(i).normalize(),o=i.clone().cross(a),s=e.getSize(new k).divideScalar(2),c=Math.tan(35*Math.PI/360),l=[-1,1].flatMap(e=>[-1,1].flatMap(t=>[-1,1].map(n=>new k(e,t,n).multiply(s))));return Math.max(...l.map(e=>e.dot(i)+Math.max(Math.abs(e.dot(a))/(c*r),Math.abs(e.dot(o))/c)))*1.1/Math.max(1,1.15/r)}function as(e){let t=es(e),n=q(`pre`,``,{class:`result`,tabindex:`0`,"aria-label":`Result`}),r=q(`div`,[q(`h4`,`Result`),n],{class:`result-part`}),i=q(`div`,``,{class:`view`}),a=q(`button`,`Reset view`,{"data-a":`reset`}),o=()=>{},s=Object.entries(e.controls).map(([e,t])=>({key:e,...function(e,t){if(e.is===`choice`){let n=q(`select`,Object.entries(e.options).map(([e,t])=>q(`option`,t,{value:e})));return n.value=e.value,n.onchange=t,{row:q(`label`,[e.label,n]),read:()=>n.value}}let n=q(`input`,``,{type:e.is===`range`?`range`:`checkbox`});if(e.is===`check`)return n.checked=e.value,n.onchange=t,{row:q(`label`,[n,e.label]),read:()=>n.checked};let{min:r,max:i,step:a=1,text:o=String}=e,s=q(`output`,o(e.value));return Object.assign(n,{min:r,max:i,step:a}),n.valueAsNumber=e.value,n.oninput=()=>{s.textContent=o(n.valueAsNumber),t()},{row:q(`label`,[e.label,n,s]),read:()=>n.valueAsNumber}}(t,()=>o())})),c=()=>Object.fromEntries(s.map(({key:e,read:t})=>[e,t()])),l=q(`div`,[...s.map(({row:e})=>e),...`draw`in e?[a]:[]],{class:`tools`}),u=e=>{r.hidden=e===void 0,n.textContent=e===void 0?``:B(e)},d=e=>{console.error(e),r.hidden=!1,n.textContent=`This example did not work. ${e instanceof Error?e.message:``}`};r.hidden=!0;let f=`give`in e?[]:[q(`div`,[i,...l.childElementCount?[l]:[]],{class:`visual`})];async function N(){let t=await rs(e.files??[]);if(`give`in e)return u(await e.give(t));if(`mount`in e){let n=e.mount(i,t,u);return i.classList.remove(`bare`),n?(o=()=>u(n(c())),o()):void 0}let n=b(i,{controls:l});i.classList.remove(`bare`);let r=()=>{let r=new ot;n.show({key:e.id,label:`3D model: ${e.title}`,build(n){u(e.draw(n,c(),t)),r=new ot().setFromObject(n.root)},camera(){let{min:t,max:n}=r,a=e.az??-2.45;return{az:a,el:.5,dist:is(r,{az:a,el:.5,aspect:i.clientWidth/i.clientHeight}),cx:(t.x+n.x)/2,cz:(t.z+n.z)/2}},height:()=>(r.min.y+r.max.y)/2})},a=!1;o=()=>{a||(a=!0,requestAnimationFrame(()=>{a=!1;try{r()}catch(e){d(e)}}))},r()}return{card:q(`article`,[q(`h3`,[q(`a`,e.title,{href:`#`+e.id})]),q(`p`,X(e.text)),q(`div`,[...f,q(`div`,[q(`pre`,[q(`code`,ai(t,v))],{class:`code`,tabindex:`0`,"aria-label":`Code`}),r],{class:`text`})],{class:f.length?`example`:`example flat`})],{id:e.id,class:`card`}),uses:ns(t),start:()=>N().catch(d)}}var g=new Map,os=new Map,ss=new IntersectionObserver(e=>{for(let{isIntersecting:t,target:n}of e)t&&(ss.unobserve(n),os.get(n)())},{rootMargin:`500px`});for(let{id:e,name:t,text:n,examples:r}of io){let i=r.map(e=>{let{card:t,uses:n,start:r}=as(e);for(let t of n)g.set(t,[...g.get(t)??[],e]);return os.set(t,r),t});K(`examples`).append(q(`section`,[q(`h2`,t),q(`p`,X(n)),...i],{id:e})),K(`toc`).append(q(`a`,t,{href:`#`+e,class:`top`}),...r.map(({id:e,title:t})=>q(`a`,t,{href:`#`+e})))}K(`toc`).append(q(`a`,`All names`,{href:`#reference`,class:`top`}));var cs=t.map(e=>{let{name:t,kind:n,text:r,code:i}=e,a=g.get(J(e))??[],[o]=r.split(/(?<=[.])\s/),s=q(`details`,[q(`summary`,[q(`code`,t),q(`span`,n,{class:`kind`}),q(`span`,X(o,()=>void 0),{class:`first`})])],{id:J(e),class:`name`});return s.ontoggle=()=>{s.childElementCount>1||s.append(...r?[q(`p`,X(r))]:[],q(`pre`,[q(`code`,ai(i,e=>e===t?void 0:v(e)))],{class:`code`,tabindex:`0`,"aria-label":`Types`}),...a.length?[q(`p`,[`Examples: `,...a.flatMap(({id:e,title:t},n)=>[n?`, `:``,q(`a`,t,{href:`#`+e})])])]:[])},{entry:e,row:s}}),ls=Object.entries(ro).map(([e,t])=>{let n=cs.filter(({entry:t})=>t.module===e).map(({row:e})=>e);return q(`div`,[q(`h3`,[q(`code`,`satisfactory-engine/${e}`)]),q(`p`,X(t)),...n])});function us(){let e=document.getElementById(decodeURIComponent(location.hash.slice(1)));e&&(e instanceof HTMLDetailsElement&&(e.open=!e.hidden||e.open),e.scrollIntoView())}K(`names`).append(...ls),K(`search`).oninput=e=>{let t=e.target.value.trim().toLowerCase();for(let{entry:e,row:n}of cs)n.hidden=!`${e.name} ${e.text}`.toLowerCase().includes(t);for(let e of ls)e.hidden=!e.querySelector(`details:not([hidden])`);K(`nothing`).hidden=ls.some(e=>!e.hidden)},addEventListener(`hashchange`,us);var $=matchMedia(`(max-width: 1100px)`),ds=()=>K(`contents`).open=!$.matches;$.addEventListener(`change`,ds),ds(),K(`toc`).addEventListener(`click`,()=>$.matches&&ds()),us();for(let e of os.keys())ss.observe(e);