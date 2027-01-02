import{$ as te,A as ei,B as sa,C as ca,D as i,E as a,F as o,G as s,H as c,I as l,J as u,K as d,L as f,M,N as m,O as h,P as g,Q,R as v,S as ee,T as y,U as E,V,W,Y,Z as e,_,a as T,b,c as ne,d as re,et,f as D,g as ae,h as oe,i as O,j as se,k,l as ce,m as le,n as ue,o as A,p,q as de,r as ie,s as j,t as N,u as P,v as tt,w as nt,x,y as rt,z as it}from"./factory-BcSXwG2z.js";var at=class extends s{instanceMatrix;count;isInstancedMesh=!0;instanceColor=null;morphTexture=null;constructor(e,t,n,r){super(e,t),this.instanceMatrix=n,this.count=r}dispose(){this.dispatchEvent({type:`dispose`})}},I=class extends Error{name=`PlanError`},ot=`#plan2=`,st=5e7,ct=60,L=`file:`,lt=e=>{let t=``;for(let n of new Uint8Array(e))t+=String.fromCharCode(n);return btoa(t)},ut=e=>Uint8Array.from(atob(e),e=>e.charCodeAt(0)),dt=e=>typeof e==`object`&&!!e&&!Array.isArray(e);async function en(e,t){let n=new Blob([e]).stream().pipeThrough(t).getReader(),r=[],i=0;for(let e;!(e=await n.read()).done;)if(r.push(e.value),(i+=e.value.length)>st)throw new I(`The plan is too large.`);return new Uint8Array(await new Blob(r).arrayBuffer())}var tn=e=>dt(e)&&typeof e.item==`string`&&e.item?{...e,item:u.of(e.item)}:e,nn=(e,t)=>{let n=t.length+1;for(;t.some(t=>t.id===e+n);)n++;return e+n},rn=class e{name;data;factories=new Map;constructor({name:e=`Plan`,data:t={places:[],links:[]}}={}){this.name=e,this.data=t}get places(){return this.data.places}get links(){return this.data.links}add(e,{at:t=[0,0,0],turns:n=0,output:r,limit:i,clock:a}={}){let o={id:nn(`p`,this.places),source:typeof e==`string`?e:this.bring(e),at:[...t],turns:(n%4+4)%4,...r&&{output:r},...i!==void 0&&{limit:i},...a!==void 0&&{clock:a}};return this.places.push(o),o}bring(t){let{name:n}=t,r=L+n;if(!n)throw Error(`A factory needs a name to be in a plan.`);if(this.factories.get(r)===t)return r;if(this.factories.has(r)||this.data.files?.some(e=>e.name===n))throw Error(`The plan has another factory with the name ${n}.`);let{sbp:i,sbpcfg:a}=t.writeBlueprint();return(this.data.files??=[]).push(e.packBlueprint(n,i,a)),this.factories.set(r,t),r}factoryAt({source:t}){let n=this.factories.get(t);if(n)return n;let r=t.startsWith(L)&&this.data.files?.find(e=>L+e.name===t);if(!r)return;let i=e.readBlueprint(r);return this.factories.set(t,i),i}static packBlueprint(e,t,n){return{name:e,sbp:lt(t),...n&&{sbpcfg:lt(n)}}}static readBlueprint({name:e,sbp:t,sbpcfg:n}){return N.readBlueprint(e,ut(t).buffer,n?ut(n).buffer:void 0)}connect(e,t,n=this.between(e,t)){for(let{id:n}of[e,t])if(!this.places.some(e=>e.id===n))throw Error(`The plan has no place ${n}.`);let r={id:nn(`l`,this.links),from:e.id,fromPort:``,to:t.id,toPort:``,item:n};return this.links.push(r),r}between(e,t){let[n,r]=[e,t].map(e=>this.knownAt(e)),i=r.analysis.net,a=[...n.analysis.net].flatMap(([e,t])=>t>0&&(i.get(e)??0)<0?[e]:[]);if(a.length!==1)throw Error(a.length?`Say which item goes there: ${a.map(e=>e.name).join(`, `)}.`:`${n.name} makes nothing that ${r.name} needs.`);return a[0]}knownAt(e){let t=this.factoryAt(e);if(!t)throw Error(`The plan has no factory for ${e.source}. Put it in factories.`);return t}get network(){return new ue({nodes:this.places.map(e=>({id:e.id,factory:this.knownAt(e)})),links:this.links})}write({files:e=!0}={}){let{files:t,...n}=this.data;return JSON.stringify({composer:1,name:this.name,...n,...e&&t&&{files:t}})}static read(t){let n;try{n=JSON.parse(t)}catch(e){throw new I(`This is not a plan.`,{cause:e})}if(!dt(n)||n.composer!==1||!Array.isArray(n.places)||!Array.isArray(n.links))throw new I(`This is not a plan.`);let{composer:r,name:i,...a}=n,o={...a,places:n.places.map((e=>t=>dt(t)&&e in t?{...t,[e]:tn(t[e])}:t)(`output`)),links:n.links.map(tn)};return new e({...typeof i==`string`&&i&&{name:i.slice(0,ct)},data:o})}async linkTo(e,t){let n=await en(new TextEncoder().encode(this.write(t)),new CompressionStream(`deflate-raw`));return e.split(`#`)[0]+ot+lt(n).replaceAll(`+`,`-`).replaceAll(`/`,`_`).replace(/=+$/,``)}static isLink(e){return/#plan\d*=/.test(e)}static async fromLink(t){let[,n]=t.split(ot),r;if(n===void 0)throw new I(e.isLink(t)?`This link is from another version.`:`This link has no plan.`);try{r=new TextDecoder().decode(await en(ut(n.replaceAll(`-`,`+`).replaceAll(`_`,`/`)),new DecompressionStream(`deflate-raw`)))}catch(e){throw e instanceof I?e:new I(`A part of this link is gone.`,{cause:e})}return e.read(r)}},an=[{name:`Distribution Platform`,needs:[[`Desc_SpaceElevatorPart_1`,50]]},{name:`Construction Dock`,needs:[[`Desc_SpaceElevatorPart_1`,1e3],[`Desc_SpaceElevatorPart_2`,1e3],[`Desc_SpaceElevatorPart_3`,100]]},{name:`Main Body`,needs:[[`Desc_SpaceElevatorPart_2`,2500],[`Desc_SpaceElevatorPart_4`,500],[`Desc_SpaceElevatorPart_5`,100]]},{name:`Propulsion`,needs:[[`Desc_SpaceElevatorPart_7`,500],[`Desc_SpaceElevatorPart_6`,500],[`Desc_SpaceElevatorPart_8`,250],[`Desc_SpaceElevatorPart_9`,100]]},{name:`Assembly`,needs:[[`Desc_SpaceElevatorPart_9`,1e3],[`Desc_SpaceElevatorPart_10`,1e3],[`Desc_SpaceElevatorPart_12`,256],[`Desc_SpaceElevatorPart_11`,200]]}],on=class e{number;name;needs;static all=an.map(({name:t,needs:n},r)=>new e(r+1,t,n.map(([e,t])=>[u.of(e),t])));constructor(e,t,n){this.number=e,this.name=t,this.needs=n}minutesFor(e){return Math.max(...this.needs.map(([t,n])=>(e.get(t)??0)>0?n/e.get(t):1/0))}},sn={version:`1.2.5.3`,checked:`2027-01-02`},R={AlienPowerBuilding:[[`Alien Technology Research - Power Augmenter`]],AssemblerMk1:[[`Tier 2 - Part Assembly`]],BigGarageDoor_16x8_Steel:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Blender:[[`Tier 7 - Control System Development`]],BlueprintDesigner:[[`Tier 4 - FICSIT Blueprints`]],BlueprintDesigner_MK2:[[`Tier 6 - FICSIT Blueprints Mk.2`]],BlueprintDesigner_MK3:[[`Tier 9 - FICSIT Blueprints Mk.3`]],CeilingLight:[[`Caterium Research - Quickwire`,`Tier 3 - Basic Steel Production`]],CentralStorage:[[`Alien Technology Research - Dimensional Depot`]],ConstructorMk1:[[`Tier 0 - HUB Upgrade 3`]],Converter:[[`Tier 9 - Matter Conversion`]],ConveyorAttachmentMerger:[[`Tier 1 - Logistics`]],ConveyorAttachmentMergerPriority:[[`Quartz Research - Material Resonance Screening`]],ConveyorAttachmentSplitter:[[`Tier 1 - Logistics`]],ConveyorAttachmentSplitterProgrammable:[[`Caterium Research - Programmable Splitter`]],ConveyorAttachmentSplitterSmart:[[`Caterium Research - Smart Splitter`]],ConveyorBeltMk1:[[`Tier 0 - HUB Upgrade 4`]],ConveyorBeltMk2:[[`Tier 2 - Logistics Mk.2`]],ConveyorBeltMk3:[[`Tier 4 - Logistics Mk.3`]],ConveyorBeltMk4:[[`Tier 5 - Logistics Mk.4`]],ConveyorBeltMk5:[[`Tier 7 - Logistics Mk.5`]],ConveyorBeltMk6:[[`Tier 9 - Peak Efficiency`]],ConveyorLiftMk1:[[`Tier 1 - Logistics`]],ConveyorLiftMk2:[[`Tier 2 - Logistics Mk.2`]],ConveyorLiftMk3:[[`Tier 4 - Logistics Mk.3`]],ConveyorLiftMk4:[[`Tier 5 - Logistics Mk.4`]],ConveyorLiftMk5:[[`Tier 7 - Logistics Mk.5`]],ConveyorLiftMk6:[[`Tier 9 - Peak Efficiency`]],ConveyorPole:[[`Tier 0 - HUB Upgrade 4`]],ConveyorPoleStackable:[[`Tier 2 - Logistics Mk.2`]],DroneStation:[[`Tier 8 - Aeronautical Engineering`]],Elevator:[[`Quartz Research - Silica`,`Tier 4 - Advanced Steel Production`]],ElevatorFloorStop:[[`Quartz Research - Silica`,`Tier 4 - Advanced Steel Production`]],FloodlightPole:[[`Caterium Research - Quickwire`,`Tier 4 - Advanced Steel Production`]],FloodlightWall:[[`Caterium Research - Quickwire`,`Tier 4 - Advanced Steel Production`]],FluidTruckStation:[[`Tier 5 - Logistics Mk.4`]],Foundation_8x1_01:[[`Tier 1 - Base Building`]],Foundation_8x2_01:[[`Tier 1 - Base Building`]],Foundation_8x4_01:[[`Tier 1 - Base Building`]],Foundation_ConcretePolished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Foundation_ConcretePolished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Foundation_ConcretePolished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Foundation_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Foundation_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Foundation_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],FoundryMk1:[[`Tier 3 - Basic Steel Production`]],FrackingExtractor:[[`Tier 8 - Advanced Aluminum Production`]],FrackingSmasher:[[`Tier 8 - Advanced Aluminum Production`]],GeneratorBiomass_Automated:[[`Tier 0 - HUB Upgrade 6`]],GeneratorCoal:[[`Tier 3 - Coal Power`]],GeneratorFuel:[[`Tier 5 - Petroleum Power`]],GeneratorGeoThermal:[[`Caterium Research - Geothermal Generator`]],GeneratorNuclear:[[`Tier 8 - Nuclear Power`]],HadronCollider:[[`Tier 8 - Particle Enrichment`]],HyperPoleStackable:[[`Tier 4 - Hypertubes`]],HyperTubeJunction:[[`Tier 4 - Hypertubes`]],HypertubeTJunction:[[`Tier 4 - Hypertubes`]],IndustrialTank:[[`Tier 5 - Petroleum Power`]],InvertedRamp_DCorner_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_DCorner_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_DCorner_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_DCorner_Polished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_DCorner_Polished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_DCorner_Polished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_Polished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_Polished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_Polished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_UCorner_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_UCorner_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_UCorner_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],InvertedRamp_UCorner_Polished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_UCorner_Polished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],InvertedRamp_UCorner_Polished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],JumpPadAdjustable:[[`Tier 2 - Jump Pads`]],LandingPad:[[`Tier 2 - Jump Pads`]],LookoutTower:[[`Tier 1 - Base Building`]],Mam:[[`Tier 1 - Field Research`]],ManufacturerMk1:[[`Tier 6 - Industrial Manufacturing`]],MinerMk1:[[`Tier 0 - HUB Upgrade 5`]],MinerMk2:[[`Tier 4 - Advanced Steel Production`]],MinerMk3:[[`Tier 8 - Leading-Edge Production`]],OilPump:[[`Tier 5 - Oil Processing`]],OilRefinery:[[`Tier 5 - Oil Processing`]],Packager:[[`Tier 5 - Fluid Packaging`]],PipeHyper:[[`Tier 4 - Hypertubes`]],PipeHyperStart:[[`Tier 4 - Hypertubes`]],PipeHyperSupport:[[`Tier 4 - Hypertubes`]],PipeStorageTank:[[`Tier 3 - Coal Power`]],PipeSupportStackable:[[`Tier 4 - Logistics Mk.3`]],Pipeline:[[`Tier 3 - Coal Power`]],PipelineJunction_Cross:[[`Tier 3 - Coal Power`]],PipelineJunction_T:[[`Tier 3 - Coal Power`]],PipelineMK2:[[`Tier 6 - Pipeline Engineering Mk.2`]],PipelinePump:[[`Tier 3 - Coal Power`]],PipelinePumpMk2:[[`Tier 6 - Pipeline Engineering Mk.2`]],PipelineSupport:[[`Tier 3 - Coal Power`]],Portal:[[`Tier 9 - Spatial Energy Regulation`]],PortalPotty:[[`Alien Technology Research - SPWN`]],PortalSatellite:[[`Tier 9 - Spatial Energy Regulation`]],PowerLine:[[`Tier 0 - HUB Upgrade 2`]],PowerPoleMk1:[[`Tier 0 - HUB Upgrade 3`]],PowerPoleMk2:[[`Caterium Research - Power Poles Mk.2`]],PowerPoleMk3:[[`Caterium Research - Power Poles Mk.3`]],PowerStorageMk1:[[`Tier 4 - Expanded Power Infrastructure`]],PowerSwitch:[[`Caterium Research - Power Switch`]],PowerTower:[[`Tier 4 - Expanded Power Infrastructure`]],PowerTowerPlatform:[[`Tier 4 - Expanded Power Infrastructure`]],PriorityPowerSwitch:[[`Caterium Research - Priority Power Switch`]],QuantumEncoder:[[`Tier 9 - Quantum Encoding`]],RadarTower:[[`Quartz Research - Radar Technology`]],RailroadBlockSignal:[[`Tier 6 - Railway Signalling`]],RailroadEndStop:[[`Tier 6 - Monorail Train Technology`]],RailroadPathSignal:[[`Tier 6 - Railway Signalling`]],RailroadTrack:[[`Tier 6 - Monorail Train Technology`]],RampDouble_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],RampDouble_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],RampDouble_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],RampDouble_Polished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],RampDouble_Polished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],RampDouble_Polished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_8x1_01:[[`Tier 1 - Base Building`]],Ramp_8x2_01:[[`Tier 1 - Base Building`]],Ramp_8x4_01:[[`Tier 1 - Base Building`]],Ramp_DownCorner_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_DownCorner_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_DownCorner_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_DownCorner_Polished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_DownCorner_Polished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_DownCorner_Polished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_Polished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_Polished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_Polished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_UpCorner_Metal_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_UpCorner_Metal_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_UpCorner_Metal_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Ramp_UpCorner_Polished_8x1:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_UpCorner_Polished_8x2:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Ramp_UpCorner_Polished_8x4:[[`Tier 1 - Base Building`,`Tier 5 - Oil Processing`]],Recipe_AILimiter:[[`Caterium Research - AI Limiter`],[`Tier 7 - Control System Development`]],Recipe_AlienDNACapsule:[[`Alien Megafauna Research - Bio-Organic Properties`]],Recipe_AlienPowerFuel:[[`Alien Technology Research - Alien Power Matrix`]],Recipe_Alternate_AILimiter_Plastic:[[`Recipe_Alternate_AILimiter_Plastic`]],Recipe_Alternate_AdheredIronPlate:[[`Recipe_Alternate_AdheredIronPlate`]],Recipe_Alternate_AlcladCasing:[[`Recipe_Alternate_AlcladCasing`]],Recipe_Alternate_AluminumRod:[[`Recipe_Alternate_AluminumRod`]],Recipe_Alternate_AutomatedMiner:[[`Recipe_Alternate_AutomatedMiner`]],Recipe_Alternate_BoltedFrame:[[`Recipe_Alternate_BoltedFrame`]],Recipe_Alternate_Cable_1:[[`Recipe_Alternate_Cable_1`]],Recipe_Alternate_Cable_2:[[`Recipe_Alternate_Cable_2`]],Recipe_Alternate_CateriumIngot_Leached:[[`Recipe_Alternate_CateriumIngot_Leached`]],Recipe_Alternate_CateriumIngot_Tempered:[[`Recipe_Alternate_CateriumIngot_Tempered`]],Recipe_Alternate_CircuitBoard_1:[[`Recipe_Alternate_CircuitBoard_1`]],Recipe_Alternate_CircuitBoard_2:[[`Recipe_Alternate_CircuitBoard_2`]],Recipe_Alternate_ClassicBattery:[[`Recipe_Alternate_ClassicBattery`]],Recipe_Alternate_Coal_1:[[`Sulfur Research - Compacted Coal`],[`Recipe_Alternate_Coal_1`]],Recipe_Alternate_Coal_2:[[`Sulfur Research - Compacted Coal`],[`Recipe_Alternate_Coal_2`]],Recipe_Alternate_CoatedCable:[[`Recipe_Alternate_CoatedCable`]],Recipe_Alternate_CoatedIronCanister:[[`Recipe_Alternate_CoatedIronCanister`]],Recipe_Alternate_CoatedIronPlate:[[`Recipe_Alternate_CoatedIronPlate`]],Recipe_Alternate_CokeSteelIngot:[[`Recipe_Alternate_CokeSteelIngot`]],Recipe_Alternate_Computer_1:[[`Recipe_Alternate_Computer_1`]],Recipe_Alternate_Computer_2:[[`Recipe_Alternate_Computer_2`]],Recipe_Alternate_Concrete:[[`Recipe_Alternate_Concrete`]],Recipe_Alternate_CoolingDevice:[[`Recipe_Alternate_CoolingDevice`]],Recipe_Alternate_CopperAlloyIngot:[[`Recipe_Alternate_CopperAlloyIngot`]],Recipe_Alternate_CopperIngot_Leached:[[`Recipe_Alternate_CopperIngot_Leached`]],Recipe_Alternate_CopperIngot_Tempered:[[`Recipe_Alternate_CopperIngot_Tempered`]],Recipe_Alternate_CopperRotor:[[`Recipe_Alternate_CopperRotor`]],Recipe_Alternate_CrystalOscillator:[[`Recipe_Alternate_CrystalOscillator`]],Recipe_Alternate_DarkMatter_Crystallization:[[`Recipe_Alternate_DarkMatter_Crystallization`]],Recipe_Alternate_DarkMatter_Trap:[[`Recipe_Alternate_DarkMatter_Trap`]],Recipe_Alternate_Diamond_Cloudy:[[`Recipe_Alternate_Diamond_Cloudy`]],Recipe_Alternate_Diamond_OilBased:[[`Recipe_Alternate_Diamond_OilBased`]],Recipe_Alternate_Diamond_Petroleum:[[`Recipe_Alternate_Diamond_Petroleum`]],Recipe_Alternate_Diamond_Pink:[[`Recipe_Alternate_Diamond_Pink`]],Recipe_Alternate_Diamond_Turbo:[[`Recipe_Alternate_Diamond_Turbo`]],Recipe_Alternate_DilutedFuel:[[`Recipe_Alternate_DilutedFuel`]],Recipe_Alternate_DilutedPackagedFuel:[[`Recipe_Alternate_DilutedPackagedFuel`]],Recipe_Alternate_ElectricMotor:[[`Recipe_Alternate_ElectricMotor`]],Recipe_Alternate_ElectroAluminumScrap:[[`Recipe_Alternate_ElectroAluminumScrap`]],Recipe_Alternate_ElectrodeCircuitBoard:[[`Recipe_Alternate_ElectrodeCircuitBoard`]],Recipe_Alternate_ElectromagneticControlRod_1:[[`Recipe_Alternate_ElectromagneticControlRod_1`]],Recipe_Alternate_EncasedIndustrialBeam:[[`Recipe_Alternate_EncasedIndustrialBeam`]],Recipe_Alternate_EnrichedCoal:[[`Sulfur Research - Compacted Coal`]],Recipe_Alternate_FertileUranium:[[`Recipe_Alternate_FertileUranium`]],Recipe_Alternate_FlexibleFramework:[[`Recipe_Alternate_FlexibleFramework`]],Recipe_Alternate_FusedWire:[[`Recipe_Alternate_FusedWire`]],Recipe_Alternate_Gunpowder_1:[[`Recipe_Alternate_Gunpowder_1`]],Recipe_Alternate_HeatFusedFrame:[[`Recipe_Alternate_HeatFusedFrame`]],Recipe_Alternate_HeatSink_1:[[`Recipe_Alternate_HeatSink_1`]],Recipe_Alternate_HeavyFlexibleFrame:[[`Recipe_Alternate_HeavyFlexibleFrame`]],Recipe_Alternate_HeavyOilResidue:[[`Recipe_Alternate_HeavyOilResidue`]],Recipe_Alternate_HighSpeedConnector:[[`Recipe_Alternate_HighSpeedConnector`]],Recipe_Alternate_HighSpeedWiring:[[`Recipe_Alternate_HighSpeedWiring`]],Recipe_Alternate_IngotIron:[[`Recipe_Alternate_IngotIron`]],Recipe_Alternate_IngotSteel_1:[[`Recipe_Alternate_IngotSteel_1`]],Recipe_Alternate_IngotSteel_2:[[`Recipe_Alternate_IngotSteel_2`]],Recipe_Alternate_InstantPlutoniumCell:[[`Recipe_Alternate_InstantPlutoniumCell`]],Recipe_Alternate_InstantScrap:[[`Recipe_Alternate_InstantScrap`]],Recipe_Alternate_IonizedFuel_Dark:[[`Recipe_Alternate_IonizedFuel_Dark`]],Recipe_Alternate_IronIngot_Basic:[[`Recipe_Alternate_IronIngot_Basic`]],Recipe_Alternate_IronIngot_Leached:[[`Recipe_Alternate_IronIngot_Leached`]],Recipe_Alternate_ModularFrame:[[`Recipe_Alternate_ModularFrame`]],Recipe_Alternate_ModularFrameHeavy:[[`Recipe_Alternate_ModularFrameHeavy`]],Recipe_Alternate_Motor_1:[[`Recipe_Alternate_Motor_1`]],Recipe_Alternate_NuclearFuelRod_1:[[`Recipe_Alternate_NuclearFuelRod_1`]],Recipe_Alternate_OCSupercomputer:[[`Recipe_Alternate_OCSupercomputer`]],Recipe_Alternate_PlasticSmartPlating:[[`Recipe_Alternate_PlasticSmartPlating`]],Recipe_Alternate_Plastic_1:[[`Recipe_Alternate_Plastic_1`]],Recipe_Alternate_PlutoniumFuelUnit:[[`Recipe_Alternate_PlutoniumFuelUnit`]],Recipe_Alternate_PolyesterFabric:[[`Mycelia Research - Synthetic Polyester Fabric`]],Recipe_Alternate_PolymerResin:[[`Recipe_Alternate_PolymerResin`]],Recipe_Alternate_PureCateriumIngot:[[`Recipe_Alternate_PureCateriumIngot`]],Recipe_Alternate_PureCopperIngot:[[`Recipe_Alternate_PureCopperIngot`]],Recipe_Alternate_PureIronIngot:[[`Recipe_Alternate_PureIronIngot`]],Recipe_Alternate_PureQuartzCrystal:[[`Recipe_Alternate_PureQuartzCrystal`]],Recipe_Alternate_Quartz_Fused:[[`Recipe_Alternate_Quartz_Fused`]],Recipe_Alternate_Quartz_Purified:[[`Recipe_Alternate_Quartz_Purified`]],Recipe_Alternate_Quickwire:[[`Recipe_Alternate_Quickwire`]],Recipe_Alternate_RadioControlSystem:[[`Recipe_Alternate_RadioControlSystem`]],Recipe_Alternate_RadioControlUnit_1:[[`Recipe_Alternate_RadioControlUnit_1`]],Recipe_Alternate_RecycledRubber:[[`Recipe_Alternate_RecycledRubber`]],Recipe_Alternate_ReinforcedIronPlate_1:[[`Recipe_Alternate_ReinforcedIronPlate_1`]],Recipe_Alternate_ReinforcedIronPlate_2:[[`Recipe_Alternate_ReinforcedIronPlate_2`]],Recipe_Alternate_RocketFuel_Nitro:[[`Recipe_Alternate_RocketFuel_Nitro`]],Recipe_Alternate_Rotor:[[`Recipe_Alternate_Rotor`]],Recipe_Alternate_RubberConcrete:[[`Recipe_Alternate_RubberConcrete`]],Recipe_Alternate_Screw:[[`Recipe_Alternate_Screw`]],Recipe_Alternate_Screw_2:[[`Recipe_Alternate_Screw_2`]],Recipe_Alternate_Silica:[[`Recipe_Alternate_Silica`]],Recipe_Alternate_Silica_Distilled:[[`Tier 7 - Control System Development`]],Recipe_Alternate_SloppyAlumina:[[`Recipe_Alternate_SloppyAlumina`]],Recipe_Alternate_Stator:[[`Recipe_Alternate_Stator`]],Recipe_Alternate_SteamedCopperSheet:[[`Recipe_Alternate_SteamedCopperSheet`]],Recipe_Alternate_SteelBeam_Aluminum:[[`Recipe_Alternate_SteelBeam_Aluminum`]],Recipe_Alternate_SteelBeam_Molded:[[`Recipe_Alternate_SteelBeam_Molded`]],Recipe_Alternate_SteelCanister:[[`Recipe_Alternate_SteelCanister`]],Recipe_Alternate_SteelCastedPlate:[[`Recipe_Alternate_SteelCastedPlate`]],Recipe_Alternate_SteelPipe_Iron:[[`Recipe_Alternate_SteelPipe_Iron`]],Recipe_Alternate_SteelPipe_Molded:[[`Recipe_Alternate_SteelPipe_Molded`]],Recipe_Alternate_SteelRod:[[`Recipe_Alternate_SteelRod`]],Recipe_Alternate_SuperStateComputer:[[`Recipe_Alternate_SuperStateComputer`]],Recipe_Alternate_TurboBlendFuel:[[`Recipe_Alternate_TurboBlendFuel`]],Recipe_Alternate_TurboHeavyFuel:[[`Recipe_Alternate_TurboHeavyFuel`]],Recipe_Alternate_TurboMotor_1:[[`Recipe_Alternate_TurboMotor_1`]],Recipe_Alternate_TurboPressureMotor:[[`Recipe_Alternate_TurboPressureMotor`]],Recipe_Alternate_Turbofuel:[[`Sulfur Research - Turbofuel`]],Recipe_Alternate_UraniumCell_1:[[`Recipe_Alternate_UraniumCell_1`]],Recipe_Alternate_WetConcrete:[[`Recipe_Alternate_WetConcrete`]],Recipe_Alternate_Wire_1:[[`Recipe_Alternate_Wire_1`]],Recipe_Alternate_Wire_2:[[`Recipe_Alternate_Wire_2`]],Recipe_AluminaSolution:[[`Tier 7 - Bauxite Refinement`]],Recipe_AluminumCasing:[[`Tier 7 - Bauxite Refinement`]],Recipe_AluminumScrap:[[`Tier 7 - Bauxite Refinement`]],Recipe_AluminumSheet:[[`Tier 7 - Bauxite Refinement`]],Recipe_Battery:[[`Tier 7 - Control System Development`]],Recipe_Bauxite_Caterium:[[`Tier 9 - Matter Conversion`]],Recipe_Bauxite_Copper:[[`Tier 9 - Matter Conversion`]],Recipe_Biofuel:[[`Tier 2 - Obstacle Clearing`]],Recipe_Biomass_AlienProtein:[[`Alien Megafauna Research - Bio-Organic Properties`]],Recipe_Biomass_Leaves:[[`Tier 0 - HUB Upgrade 6`]],Recipe_Biomass_Mycelia:[[`Mycelia Research - Mycelia`]],Recipe_Biomass_Wood:[[`Tier 0 - HUB Upgrade 6`]],Recipe_Cable:[[`Tier 0 - HUB Upgrade 2`]],Recipe_Cartridge:[[`Sulfur Research - The Rifle`]],Recipe_CartridgeChaos:[[`Sulfur Research - Turbo Rifle Ammo`]],Recipe_CartridgeChaos_Packaged:[[`Sulfur Research - Turbo Rifle Ammo`]],Recipe_CartridgeSmart:[[`Caterium Research - Bullet Guidance System`]],Recipe_Caterium_Copper:[[`Tier 9 - Matter Conversion`]],Recipe_Caterium_Quartz:[[`Tier 9 - Matter Conversion`]],Recipe_CircuitBoard:[[`Tier 5 - Oil Processing`]],Recipe_Coal_Iron:[[`Tier 9 - Matter Conversion`]],Recipe_Coal_Limestone:[[`Tier 9 - Matter Conversion`]],Recipe_Computer:[[`Tier 6 - Industrial Manufacturing`]],Recipe_ComputerSuper:[[`Tier 7 - Control System Development`]],Recipe_Concrete:[[`Tier 0 - HUB Upgrade 3`]],Recipe_CoolingSystem:[[`Tier 8 - Advanced Aluminum Production`]],Recipe_CopperDust:[[`Tier 8 - Particle Enrichment`]],Recipe_CopperSheet:[[`Tier 2 - Part Assembly`]],Recipe_Copper_Quartz:[[`Tier 9 - Matter Conversion`]],Recipe_Copper_Sulfur:[[`Tier 9 - Matter Conversion`]],Recipe_CrystalOscillator:[[`Quartz Research - Crystal Oscillator`],[`Tier 7 - Bauxite Refinement`]],Recipe_DarkEnergy:[[`Tier 9 - Quantum Encoding`]],Recipe_DarkMatter:[[`Tier 9 - Quantum Encoding`]],Recipe_Diamond:[[`Tier 9 - Matter Conversion`]],Recipe_ElectromagneticControlRod:[[`Tier 8 - Nuclear Power`]],Recipe_EncasedIndustrialBeam:[[`Tier 4 - Advanced Steel Production`]],Recipe_Fabric:[[`Mycelia Research - Fabric`]],Recipe_FicsiteIngot_AL:[[`Tier 9 - Matter Conversion`]],Recipe_FicsiteIngot_CAT:[[`Tier 9 - Matter Conversion`]],Recipe_FicsiteIngot_Iron:[[`Tier 9 - Matter Conversion`]],Recipe_FicsiteMesh:[[`Tier 9 - Matter Conversion`]],Recipe_Ficsonium:[[`Tier 9 - Peak Efficiency`]],Recipe_FicsoniumFuelRod:[[`Tier 9 - Peak Efficiency`]],Recipe_FilterGasMask:[[`Mycelia Research - Gas Mask`]],Recipe_FilterHazmat:[[`Tier 7 - Hazmat Suit`]],Recipe_FluidCanister:[[`Tier 5 - Fluid Packaging`]],Recipe_Fuel:[[`Tier 5 - Fluid Packaging`]],Recipe_FusedModularFrame:[[`Tier 8 - Advanced Aluminum Production`]],Recipe_GasTank:[[`Tier 8 - Advanced Aluminum Production`]],Recipe_Gunpowder:[[`Sulfur Research - Black Powder`]],Recipe_GunpowderMK2:[[`Sulfur Research - Smokeless Powder`]],Recipe_HeatSink:[[`Tier 8 - Advanced Aluminum Production`]],Recipe_HighSpeedConnector:[[`Caterium Research - High-Speed Connector`],[`Tier 7 - Control System Development`]],Recipe_IngotAluminum:[[`Tier 7 - Bauxite Refinement`]],Recipe_IngotCaterium:[[`Caterium Research - Caterium Ingots`],[`Tier 5 - Petroleum Power`]],Recipe_IngotCopper:[[`Tier 0 - HUB Upgrade 2`]],Recipe_IngotSAM:[[`Alien Technology Research - SAM Reanimation`],[`Tier 9 - Matter Conversion`]],Recipe_IngotSteel:[[`Tier 3 - Basic Steel Production`]],Recipe_IonizedFuel:[[`Sulfur Research - Ionized Fuel`]],Recipe_IronPlateReinforced:[[`Tier 0 - HUB Upgrade 3`]],Recipe_Iron_Limestone:[[`Tier 9 - Matter Conversion`]],Recipe_Limestone_Sulfur:[[`Tier 9 - Matter Conversion`]],Recipe_LiquidBiofuel:[[`Tier 5 - Fluid Packaging`]],Recipe_LiquidFuel:[[`Tier 5 - Oil Processing`]],Recipe_ModularFrame:[[`Tier 2 - Part Assembly`]],Recipe_ModularFrameHeavy:[[`Tier 6 - Industrial Manufacturing`]],Recipe_Motor:[[`Tier 4 - Advanced Steel Production`]],Recipe_MotorTurbo:[[`Tier 8 - Leading-Edge Production`]],Recipe_NitricAcid:[[`Tier 8 - Particle Enrichment`]],Recipe_Nitrogen_Bauxite:[[`Tier 9 - Matter Conversion`]],Recipe_Nitrogen_Caterium:[[`Tier 9 - Matter Conversion`]],Recipe_Nobelisk:[[`Sulfur Research - The Nobelisk Detonator`]],Recipe_NobeliskCluster:[[`Sulfur Research - Cluster Nobelisk`]],Recipe_NobeliskGas:[[`Mycelia Research - Toxic Cellular Modification`]],Recipe_NobeliskNuke:[[`Sulfur Research - Nuclear Deterrent Development`]],Recipe_NobeliskShockwave:[[`Quartz Research - Explosive Resonance Application`]],Recipe_NonFissileUranium:[[`Tier 8 - Particle Enrichment`]],Recipe_NuclearFuelRod:[[`Tier 8 - Nuclear Power`]],Recipe_PackagedAlumina:[[`Tier 7 - Bauxite Refinement`]],Recipe_PackagedBiofuel:[[`Tier 5 - Fluid Packaging`]],Recipe_PackagedCrudeOil:[[`Tier 5 - Fluid Packaging`]],Recipe_PackagedIonizedFuel:[[`Sulfur Research - Ionized Fuel`]],Recipe_PackagedNitricAcid:[[`Tier 8 - Particle Enrichment`]],Recipe_PackagedNitrogen:[[`Tier 8 - Advanced Aluminum Production`]],Recipe_PackagedOilResidue:[[`Tier 5 - Fluid Packaging`]],Recipe_PackagedRocketFuel:[[`Sulfur Research - Rocket Fuel`]],Recipe_PackagedSulfuricAcid:[[`Tier 7 - Control System Development`]],Recipe_PackagedTurboFuel:[[`Sulfur Research - Turbofuel`],[`Tier 7 - Control System Development`],[`Sulfur Research - Compacted Coal`,`Tier 5 - Oil Processing`]],Recipe_PackagedWater:[[`Tier 5 - Fluid Packaging`]],Recipe_PetroleumCoke:[[`Tier 5 - Oil Processing`]],Recipe_Plastic:[[`Tier 5 - Oil Processing`]],Recipe_Plutonium:[[`Tier 8 - Particle Enrichment`]],Recipe_PlutoniumCell:[[`Tier 8 - Particle Enrichment`]],Recipe_PlutoniumFuelRod:[[`Tier 8 - Particle Enrichment`]],Recipe_PowerCrystalShard_1:[[`Power Slugs Research - Blue Power Slugs`]],Recipe_PowerCrystalShard_2:[[`Power Slugs Research - Yellow Power Slugs`]],Recipe_PowerCrystalShard_3:[[`Power Slugs Research - Purple Power Slugs`]],Recipe_PressureConversionCube:[[`Tier 8 - Particle Enrichment`]],Recipe_Protein_Crab:[[`Alien Megafauna Research - Hatcher Research`]],Recipe_Protein_Hog:[[`Alien Megafauna Research - Hog Research`]],Recipe_Protein_Spitter:[[`Alien Megafauna Research - Spitter Research`]],Recipe_Protein_Stinger:[[`Alien Megafauna Research - Stinger Research`]],Recipe_PureAluminumIngot:[[`Recipe_PureAluminumIngot`]],Recipe_QuantumEnergy:[[`Tier 9 - Quantum Encoding`]],Recipe_QuartzCrystal:[[`Quartz Research - Quartz Crystals`],[`Tier 7 - Bauxite Refinement`]],Recipe_Quartz_Bauxite:[[`Tier 9 - Matter Conversion`]],Recipe_Quartz_Coal:[[`Tier 9 - Matter Conversion`]],Recipe_Quickwire:[[`Caterium Research - Quickwire`],[`Tier 5 - Petroleum Power`]],Recipe_RadioControlUnit:[[`Tier 7 - Control System Development`]],Recipe_Rebar_Explosive:[[`Sulfur Research - Explosive Rebar`]],Recipe_Rebar_Spreadshot:[[`Quartz Research - Shatter Rebar`]],Recipe_Rebar_Stunshot:[[`Caterium Research - Stun Rebar`]],Recipe_ResidualFuel:[[`Tier 5 - Oil Processing`]],Recipe_ResidualPlastic:[[`Tier 5 - Oil Processing`]],Recipe_ResidualRubber:[[`Tier 5 - Oil Processing`]],Recipe_RocketFuel:[[`Sulfur Research - Rocket Fuel`]],Recipe_Rotor:[[`Tier 2 - Part Assembly`]],Recipe_Rubber:[[`Tier 5 - Oil Processing`]],Recipe_SAMFluctuator:[[`Alien Technology Research - SAM Fluctuator`],[`Tier 9 - Matter Conversion`]],Recipe_Screw:[[`Tier 0 - HUB Upgrade 3`]],Recipe_Silica:[[`Quartz Research - Silica`],[`Tier 7 - Bauxite Refinement`]],Recipe_SingularityCell:[[`Tier 9 - Spatial Energy Regulation`]],Recipe_SpaceElevatorPart_1:[[`Tier 2 - Part Assembly`]],Recipe_SpaceElevatorPart_10:[[`Tier 9 - Matter Conversion`]],Recipe_SpaceElevatorPart_11:[[`Tier 9 - Spatial Energy Regulation`]],Recipe_SpaceElevatorPart_12:[[`Tier 9 - Quantum Encoding`]],Recipe_SpaceElevatorPart_2:[[`Tier 3 - Basic Steel Production`]],Recipe_SpaceElevatorPart_3:[[`Tier 4 - Advanced Steel Production`]],Recipe_SpaceElevatorPart_4:[[`Tier 6 - Industrial Manufacturing`]],Recipe_SpaceElevatorPart_5:[[`Tier 6 - Industrial Manufacturing`]],Recipe_SpaceElevatorPart_6:[[`Tier 8 - Nuclear Power`]],Recipe_SpaceElevatorPart_7:[[`Tier 7 - Control System Development`]],Recipe_SpaceElevatorPart_8:[[`Tier 8 - Leading-Edge Production`]],Recipe_SpaceElevatorPart_9:[[`Tier 8 - Particle Enrichment`]],Recipe_SpikedRebar:[[`Alien Megafauna Research - The Rebar Gun`]],Recipe_Stator:[[`Tier 4 - Advanced Steel Production`]],Recipe_SteelBeam:[[`Tier 3 - Basic Steel Production`]],Recipe_SteelPipe:[[`Tier 3 - Basic Steel Production`]],Recipe_Sulfur_Coal:[[`Tier 9 - Matter Conversion`]],Recipe_Sulfur_Iron:[[`Tier 9 - Matter Conversion`]],Recipe_SulfuricAcid:[[`Tier 7 - Control System Development`]],Recipe_SuperpositionOscillator:[[`Tier 9 - Quantum Encoding`]],Recipe_SyntheticPowerShard:[[`Power Slugs Research - Synthetic Power Shards`]],Recipe_TemporalProcessor:[[`Tier 9 - Quantum Encoding`]],Recipe_TimeCrystal:[[`Tier 9 - Matter Conversion`]],Recipe_UnpackageAlumina:[[`Tier 7 - Bauxite Refinement`]],Recipe_UnpackageBioFuel:[[`Tier 5 - Fluid Packaging`]],Recipe_UnpackageFuel:[[`Tier 5 - Fluid Packaging`]],Recipe_UnpackageIonizedFuel:[[`Sulfur Research - Ionized Fuel`]],Recipe_UnpackageNitricAcid:[[`Tier 8 - Particle Enrichment`]],Recipe_UnpackageNitrogen:[[`Tier 8 - Advanced Aluminum Production`]],Recipe_UnpackageOil:[[`Tier 5 - Fluid Packaging`]],Recipe_UnpackageOilResidue:[[`Tier 5 - Fluid Packaging`]],Recipe_UnpackageRocketFuel:[[`Sulfur Research - Rocket Fuel`]],Recipe_UnpackageSulfuricAcid:[[`Tier 7 - Control System Development`]],Recipe_UnpackageTurboFuel:[[`Sulfur Research - Turbofuel`],[`Tier 7 - Control System Development`],[`Sulfur Research - Compacted Coal`,`Tier 5 - Oil Processing`]],Recipe_UnpackageWater:[[`Tier 5 - Fluid Packaging`]],Recipe_UraniumCell:[[`Tier 8 - Nuclear Power`]],Recipe_Uranium_Bauxite:[[`Tier 9 - Matter Conversion`]],Recipe_Wire:[[`Tier 0 - HUB Upgrade 2`]],ResourceSink:[[`Tier 2 - Resource Sink Bonus Program`]],ResourceSinkShop:[[`Tier 2 - Resource Sink Bonus Program`]],SmelterMk1:[[`Tier 0 - HUB Upgrade 2`]],SpaceElevator:[[`Tier 0 - HUB Upgrade 6`]],StandaloneWidgetSign_Huge:[[`Quartz Research - Quartz Crystals`,`Tier 4 - Advanced Steel Production`]],StandaloneWidgetSign_Large:[[`Quartz Research - Quartz Crystals`,`Tier 4 - Advanced Steel Production`]],SteelWall_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_8x4_Gate_01:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_8x4_Window_01:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_8x4_Window_02:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_8x4_Window_03:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_8x4_Window_04:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_FlipTris_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_FlipTris_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_FlipTris_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_FlipTris_8x8:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_Tris_8x1:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_Tris_8x2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_Tris_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],SteelWall_Tris_8x8:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],StorageContainerMk1:[[`Tier 0 - HUB Upgrade 5`]],StorageContainerMk2:[[`Tier 4 - Logistics Mk.3`]],StoragePlayer:[[`Tier 1 - Field Research`]],TrainDockingStation:[[`Tier 6 - Monorail Train Technology`]],TrainDockingStationLiquid:[[`Tier 6 - Monorail Train Technology`]],TrainPlatformEmpty:[[`Tier 6 - Monorail Train Technology`]],TrainPlatformEmpty_02:[[`Tier 6 - Monorail Train Technology`]],TrainStation:[[`Tier 6 - Monorail Train Technology`]],TruckStation:[[`Tier 3 - Vehicular Transport`]],Valve:[[`Tier 5 - Oil Processing`]],VehiclePath_Explorer:[[`Quartz Research - The Explorer`]],VehiclePath_Tractor:[[`Tier 3 - Vehicular Transport`]],VehiclePath_Truck:[[`Tier 5 - Logistics Mk.4`]],VehiclePath_Universal:[[`Tier 3 - Vehicular Transport`]],WallSet_Steel_Angular_8x4:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],WallSet_Steel_Angular_8x8:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_8x4_01:[[`Tier 1 - Base Building`]],Wall_8x4_02:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_Door_8x4_01_Steel:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_Door_8x4_03_Steel:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_Orange_8x1:[[`Tier 1 - Base Building`]],Wall_Steel_8x4_Corner_01:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_Steel_8x4_Corner_2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_Steel_8x8_Corner_01:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_Steel_8x8_Corner_2:[[`Tier 1 - Base Building`,`Tier 3 - Basic Steel Production`]],Wall_Window_8x4_05:[[`Quartz Research - Silica`,`Tier 3 - Basic Steel Production`]],Wall_Window_8x4_06:[[`Quartz Research - Silica`,`Tier 3 - Basic Steel Production`]],Wall_Window_8x4_07:[[`Quartz Research - Silica`,`Tier 3 - Basic Steel Production`]],Wall_Window_Thin_8x4_01:[[`Quartz Research - Silica`,`Tier 3 - Basic Steel Production`]],Wall_Window_Thin_8x4_02:[[`Quartz Research - Silica`,`Tier 3 - Basic Steel Production`]],WaterPump:[[`Tier 3 - Coal Power`]],Workshop:[[`Tier 0 - HUB Upgrade 1`]]},cn=class e{key;kind;group;name;static known=e.fromData();constructor(e,t,n,r){this.key=e,this.kind=t,this.group=n,this.name=r}static fromData(){let t=[`milestone`,`research`,`alternate`],n=[...new Set(Object.values(R).flat(2))].map(t=>{if(t.startsWith(`Recipe_`)){let{machine:n,name:r}=b.of(t);return new e(t,`alternate`,Q(n).name,r.replace(`Alternate: `,``))}let[n,r]=t.split(` - `);return new e(t,n.startsWith(`Tier `)?`milestone`:`research`,n,r)}),r=e=>e.kind===`alternate`?``:e.group;return n.sort((e,n)=>t.indexOf(e.kind)-t.indexOf(n.kind)||r(e).localeCompare(r(n))||e.name.localeCompare(n.name)),new Map(n.map(e=>[e.key,e]))}static get all(){return[...e.known.values()]}static of(t){let n=e.known.get(t);if(!n)throw Error(`The game has no unlock ${t}.`);return n}static waysTo(t){let n=String(t);return(Object.hasOwn(R,n)?R[n]:[]).map(t=>t.map(e.of))}get recipes(){return this.unlocked.filter(e=>e.startsWith(`Recipe_`)).map(b.of)}get buildings(){return this.unlocked.filter(e=>!e.startsWith(`Recipe_`))}get unlocked(){return Object.keys(R).filter(e=>R[e].some(e=>e.includes(this.key)))}get tier(){return this.kind===`milestone`?Number(this.group.slice(5)):void 0}get phase(){return this.tier===void 0?void 0:on.all[Math.max(0,Math.floor((this.tier-1)/2))]}toJSON(){return this.key}toString(){return this.key}},ln=class e extends Set{static from(t){let n=new Set(t);return new e(cn.all.filter(({key:e})=>n.has(e)))}canUse(e){return!this.missingFor(e).length}missingFor(e){if(e instanceof u)return un(function(e){let t=dn.get(e);if(!t){let n=e=>e.machine===`Packager`,r=er().has(e)?[]:b.all.filter(t=>t.out.some(([t])=>t===e)&&!(n(t)&&t.out.length>1));r.sort((e,t)=>Number(e.isAlternate)-Number(t.isAlternate)),dn.set(e,t=r.map(e=>[e,...n(e)?e.in.map(([e])=>e):[]]))}return t}(e).map(e=>this.missingForAll(e)));if(e instanceof P){let t=e instanceof j?e.fuel:void 0;return this.missingForAll([e.type,...e.recipe?[e.recipe]:[],...t?[t]:[]])}let t=un(cn.waysTo(e).map(e=>e.filter(e=>!this.has(e)))),n=e instanceof b?e.machine:void 0;return n?[...new Set([...t,...this.missingFor(n)])]:t}missingForAll(e){return[...new Set(e.flatMap(e=>this.missingFor(e)))]}toJSON(){return[...this].map(e=>e.key)}},un=e=>[...e].sort((e,t)=>e.length-t.length)[0]??[],dn=new Map,er=()=>new Set(A.types.flatMap(e=>new A(e).items)),tr=(e,t)=>`${e} ${t}${e===1?``:`s`}`,z=e=>`${+e.toFixed(1)} m`,nr=4,rr=4,B=3,ir=4,ar=2.5,or=8,sr=4,cr=.05,lr=(e,t,n)=>[[e,t],[t,-e],[-e,-t],[-t,e]][(n%4+4)%4],ur=(e,t)=>({min:e.map((e,n)=>Math.min(e,t[n])),max:e.map((e,n)=>Math.max(e,t[n]))});function F({min:e,max:t},{at:n},r=!1){let i=r?e[0]+t[0]-n[0]:n[0],a=n[2],[,o]=[[i-e[0],[-1,0]],[t[0]-i,[1,0]],[a-e[2]+.5,[0,-1]],[t[2]-a+.5,[0,1]]].reduce((e,t)=>t[0]<e[0]?t:e);return{x:i,far:i>(e[0]+t[0])/2,out:o}}var dr=class e{factory;rows;columns;floors;lines;floorHeight;copies;at;turns;back;most;bare;known;one;slab;through;constructor(t,{copies:n,rows:r=1,floors:i=1,at:a=[0,0,0],turns:o=0,back:s=!1,floorHeight:c,most:l={},through:u}){this.factory=t;let{ports:d,space:f,floorBelow:M=0}=t;this.one=f,this.slab=M,this.through=u;let m=Math.max(1,n),h=(e,t)=>Math.max(1,Math.min(t,Math.round(e))),g=e.canHaveRows(t)?h(r,m):1,Q=h(i,Math.ceil(m/g));this.copies=m,this.columns=Math.ceil(m/(g*Q)),this.lines=Math.ceil(m/this.columns),this.rows=Math.min(g,this.lines),this.floors=Math.ceil(this.lines/g),this.floorHeight=c??Math.ceil((f.max[1]-f.min[1]+M)/sr-.01)*sr,this.at=a,this.turns=o,this.back=s,this.most=l;let v=e=>F(f,e,this.isBack(e)).out.join(),ee=new Set(d.filter(e=>this.isOutside(e)).map(v));this.bare=new Set(d.filter(e=>!ee.has(v(e))).map(e=>e.id))}static canHaveRows({ports:e,space:t}){return e.every(e=>!F(t,e).out[1])}isBack({id:e}){return typeof this.back==`boolean`?this.back:this.back.includes(e)}spot(e){let t=Math.floor(e/this.columns);return[e%this.columns,t%this.rows,Math.floor(t/this.rows)]}end(e){return Math.min(this.copies,(e+1)*this.columns)-1}count(e){return this.end(e)-e*this.columns+1}carries(e,t){let n=Math.floor(t/this.columns),r=t%this.columns;return F(this.one,e,this.isBack(e)).far?r+1:this.count(n)-r}joins(e){let t=this.one.max[0]-this.one.min[0];return e.flatMap(({port:e,at:n,next:r})=>{if(!r||[1,2].some(e=>Math.abs(n[e]-r[e])>cr))return[];let[i,a]=n[0]<r[0]?[n,r]:[r,n];if(i[0]+t-a[0]<cr)return[];let{far:o}=F(this.one,e,this.isBack(e));return Array.from({length:this.copies},(e,t)=>t).flatMap(t=>{if(t===this.end(Math.floor(t/this.columns)))return[];let n=[this.toWorld(a,this.spot(t)),this.toWorld(i,this.spot(t+1))];return o!==e.out&&n.reverse(),[{port:e,path:n,copy:t,copies:this.carries(e,o?t:t+1)}]})})}blocks({id:e}){let{rows:t,floors:n}=this,r=Math.max(1,Math.floor((this.most[e]??1/0)/this.columns+1e-9)),i={along:t,up:n};for(let e=Math.min(t,r);e>0;e--){let a=Math.ceil(t/e),o=Math.ceil(n/Math.min(n,Math.floor(r/e)));a*o<i.along*i.up&&(i={along:a,up:o})}let[a,o]=[Math.ceil(t/i.along),Math.ceil(n/i.up)],s=[];for(let e=0;e<n;e+=o)for(let n=0;n<t;n+=a)n+e*t<this.lines&&s.push({row:n,floor:e,rows:a,floors:o});return s}linesOf({row:e,floor:t,rows:n,floors:r}){return Array.from({length:this.lines},(e,t)=>t).filter(i=>{let[a,o]=[i%this.rows-e,Math.floor(i/this.rows)-t];return a>=0&&a<n&&o>=0&&o<r})}throughOf(e){return!(this.copies%this.columns>0&&F(this.one,e,this.isBack(e)).far)&&this.through?.get(e.id)||{}}steps(e,t){let{row:n,floor:r}=this.throughOf(e),i=this.linesOf(t),{min:a,max:o}=this.one,s=e=>Math.floor(e/this.rows),c=n&&e.at[2]>(a[2]+o[2])/2,l=e=>i.filter(t=>s(t)===e).sort((e,t)=>c?t-e:e-t);if(!n&&!r){let e=Array.from({length:t.floors},(e,n)=>n%2?l(t.floor+n).reverse():l(t.floor+n)).flat();return e.map((t,n)=>({line:t,from:e[n-1],up:n>0&&s(t)!==s(e[n-1]),inside:!1}))}return Array.from({length:t.floors},(e,n)=>l(t.floor+n)).flatMap((e,t)=>e.map((i,a)=>{if(!t&&!a)return{line:i,up:!1,inside:!1};let o=t>0&&(!a||!!r&&!n);return{line:i,from:o?i-this.rows:e[a-1],up:o,inside:!!(o?r:n)}}))}isOutside(e){return this.blocks(e).some(t=>this.steps(e,t).some(e=>e.from!==void 0&&!e.inside))}toWorld([e,t,n],[r,i,a]=[0,0,0]){let{min:o,max:s}=this.one,[c,l]=lr(e-(o[0]+s[0])/2+r*(s[0]-o[0]),n-(o[2]+s[2])/2+i*(s[2]-o[2]),this.turns);return[this.at[0]+c,this.at[1]+this.slab+t-o[1]+a*this.floorHeight,this.at[2]+l]}get solid(){let{min:e,max:t}=this.one,[n,r,i]=e;return ur(this.toWorld([n,r-this.slab,i]),this.toWorld(t,[this.columns-1,this.rows-1,this.floors-1]))}get built(){if(this.lines>1||!this.factory.built)return this.space;let{min:e,max:t}=this.factory.built;return ur(this.toWorld([e[0],e[1]-this.slab,e[2]]),this.toWorld(t,[this.columns-1,this.rows-1,this.floors-1]))}get space(){let{min:e,max:t}=this.solid;if(this.lines<2)return{min:e,max:t};let{room:n}=this.layout,r=this.factory.ports.filter(e=>!this.bare.has(e.id)).map(e=>lr(...F(this.one,e,this.isBack(e)).out,this.turns));for(let[i,a]of[0,2].entries())r.some(e=>e[i]<0)&&(e[a]-=n),r.some(e=>e[i]>0)&&(t[a]+=n);return{min:e,max:t}}get layout(){return this.known??=this.plan()}lineOf(e){return this.layout.lines.get(e.id)??{raise:0,aside:0,lifts:[0,0]}}plan(){let{min:e,max:t}=this.one,{ports:n}=this.factory,r=new Map,i=new Map;for(let e of n){if(this.bare.has(e.id))continue;let{out:t}=F(this.one,e,this.isBack(e)),n=t.join();r.set(n,[...r.get(n)??[],{port:e,out:t}])}for(let n of r.values()){let[r,a]=[!0,!1].map(e=>n.filter(({port:t})=>this.isOutside(t)===e));r.sort((e,t)=>+t.port.pipe-e.port.pipe||e.port.at[1]-t.port.at[1]);let o=r[0].out[0]?2:0,s=(e[o]+t[o])/2,c=a.map(({port:e})=>e.at[o]),l=a.map(({port:e})=>e.at[1]).sort((e,t)=>e-t),u=-1/0;for(let{port:e}of r){let t=e.at[1],n=e=>e>t+.01?t+Math.max(ir,Math.ceil(e-t-.01)):t;u=n(u+rr);for(let e of l)Math.abs(e-u)<3&&(u=n(e+rr));i.set(e.id,{raise:u-t,aside:0,lifts:[0,0]})}let d=e=>e<s?1:-1,f=(n,r,i=B)=>Array.from({length:2*(t[o]-e[o])},(e,t)=>i+t/2).flatMap(e=>r.map(t=>e*t)).find(r=>n+r>e[o]+1&&n+r<t[o]-1&&!c.some(e=>Math.abs(e-n)>.1&&Math.abs(e-n-r)<2.1));for(let[e,{port:t}]of[...r.entries()].reverse()){let n=t.at[o],a=d(n),s=i.get(t.id),l=r.slice(0,e).map(e=>e.port.at[o]).filter(e=>Math.abs(e-n)>.1),u=[0,1,2,3,4,5].map(e=>e*ar*a).find(e=>![...c,...l].some(t=>Math.abs(t-n-e)<2.4))??0,M=t.pipe?[]:r.filter(({port:e})=>!e.pipe&&Math.abs(e.at[o]-n)<2.4),m=M.length>1&&M.some(({port:e})=>this.blocks(e).some(e=>e.floor>0)),h=(m&&M.some(({port:e})=>e!==t&&this.blocks(e).some(e=>e.floor>0))||u&&!s.raise)&&f(n,[a]),g=h&&m&&!this.blocks(t).some(e=>e.floors>2)?h:h&&f(n,[a],Math.abs(h)+B);h&&g&&(!u||!s.raise)?s.lifts=[h,g]:s.aside=u,c.push(...[0,...s.lifts].map(e=>n+s.aside+e))}for(let{port:e}of r){let{aside:t,lifts:n}=i.get(e.id),r=e.at[o]+t,a=d(r);n[0]||(n[1]=f(r,[a,-a])??B*a,c.push(r+n[1]))}}return{lines:i,room:r.size?or:0}}gateOf(e,t=0,n=0){let{x:r,far:i,out:a}=F(this.one,e,this.isBack(e)),[,o,s]=e.at;return{at:this.toWorld([r+(a[0]?0:n),o,s+(a[0]?n:0)],this.spot(i?this.end(t):t*this.columns)),out:lr(...a,this.turns)}}gateAt(e,t){let n=this.linesOf(t),[{line:r}]=this.steps(e,t),i=n.reduce((e,t)=>e+this.count(t),0);if(this.lines<2||this.bare.has(e.id))return{...this.gateOf(e,r),copies:i};let{min:a,max:o}=this.space,{raise:s,aside:c}=this.lineOf(e),{at:l,out:u}=this.gateOf(e,r,c),d=(e,t)=>u[e]?u[e]>0?o[t]:a[t]:l[t];return{at:[d(0,0),l[1]+s,d(1,2)],out:u,copies:i}}gates(e){return this.blocks(e).map(t=>this.gateAt(e,t))}gate(e){return this.gateAt(e,this.blocks(e)[0])}taps(e,t){let n=Math.floor(t/this.columns),{far:r}=F(this.one,e,this.isBack(e)),i=this.blocks(e).find(e=>this.linesOf(e).includes(n));if(this.lines<2||!i||t!==(r?this.end(n):n*this.columns))return[];let{row:a,floor:o}=this.throughOf(e),s=this.steps(e,i),{from:c,up:l,inside:u}=s.find(e=>e.line===n),d=e=>s.filter(t=>t.from===e&&t.inside).reduce((e,t)=>e+d(t.line),this.count(e)),f=(e,t)=>t?o.at:e>n?a.from:a.to;return[{...c!==void 0&&u&&{at:f(c,l)},copies:-d(n)},...s.filter(e=>e.from===n&&e.inside).map(e=>({at:f(e.line,e.up),copies:d(e.line)}))]}get feeds(){return this.lines<2?[]:this.factory.ports.flatMap(e=>this.blocks(e).map(t=>this.feedOf(e,t))).filter(e=>e.parts.length)}feedOf(e,t){let{copies:n,solid:r}=this,{row:i,floor:a}=this.throughOf(e),{raise:o,aside:s,lifts:c}=this.lineOf(e),l=[],u=[],d=[],f=this.steps(e,t),M=(e,t)=>f.filter(n=>n.from===e&&(t===void 0||n.inside===t)),m=(e,t)=>M(e,t).reduce((e,t)=>e+m(t.line),this.count(e)),h=(t,n=0,i=0)=>{let{at:a,out:c}=this.gateOf(e,t,s+i),l=(e,t)=>e?(e>0?r.max[t]:r.min[t])+e*(nr+n):a[t];return[l(c[0],0),a[1]+o,l(c[1],2)]},g=({from:e,up:t})=>{let n=f.find(t=>t.line===e);return!!n&&t&&(n.from===void 0||n.up&&!n.inside&&!g(n))},Q=(e,t)=>e.up?c[+!!g(e)]:(e.from+e.line-2*t)*(1/0),v=e=>{let t=f.find(t=>t.line===e),[n,r]=M(e,!1),i=t.from===void 0||t.inside?0:Q(t,e),a=n&&!r?Q(n,e):0;return i*a>0?Math.sign(a)*Math.min(Math.abs(i),Math.abs(a)):0},ee=e=>{let[t,n]=[e.from,e.line],[r,i]=[h(t,0,v(t)),h(n,0,v(n))];if(!e.up)return[r,i];let a=c[+!!g(e)],o=h(t,B,a),s=e=>[e[0],i[1],e[2]];return[r,h(t,0,a),o,s(o),s(h(t,0,a)),s(h(t,0,v(n))),i]},y=(t,n)=>this.toWorld(t,this.spot(F(this.one,e,this.isBack(e)).far?this.end(n):n*this.columns)),E=(t,r)=>{let i=t.filter((e,n)=>!n||e.some((e,r)=>Math.abs(e-t[n-1][r])>.01));l.push({path:e.out?i.reverse():i,share:r/n})};for(let n of f){let{line:r,from:c,up:l,inside:f}=n,{at:g,out:Q}=this.gateOf(e,r),V=M(r,!1).length>0,W=V||c===void 0&&this.layout.lines.has(e.id),Y=[];if(c===void 0){let n=this.gateAt(e,t).at;W?Y=[n,h(r)]:te(n,g)>.01&&E([n,g],m(r))}else if(!f)Y=ee(n);else if(l){let[e,t]=[y(a.at,c),y(a.at,r)];E([e,t],m(r)),u.push(e,t),d.push({at:[t[0],this.at[1]+this.spot(r*this.columns)[2]*this.floorHeight+a.thickness/2,t[2]],thickness:a.thickness})}else{let[e,t]=[Math.min(c,r),Math.max(c,r)],n=[y(i.from,e),y(i.to,t)];E(c<r?n:n.reverse(),m(r))}if(!W&&(c===void 0||f))continue;let _=h(r),T=o||s?h(r,-3):_,b=Q[0]?[T[0],g[1],g[2]]:[g[0],g[1],T[2]],ne=[...T===_?[]:[T],...o?[[T[0],g[1],T[2]]]:[],...s?[b]:[],g];if(V||!Y.length){Y.length&&E(Y,m(r));let e=h(r,0,v(r));E([e,_,...ne],m(r,!0)),V&&u.push(e)}else E([...Y,...ne],m(r))}let V=f.filter(e=>!e.inside),W=V.length>1&&{raise:o,aside:Math.abs(s),rows:V.length,up:V.filter(e=>e.up).length,...c[0]&&{beside:Math.abs(c[0])}};return{port:e,parts:l,joints:u,holes:[...new Map(d.map(e=>[e.at.join(),e])).values()],...W&&{line:W},wiring:W?function(e,t,n){let r=e.pipe?`junction`:e.out?`merger`:`splitter`,i=e.pipe?`pipe`:`lift`,{raise:a,aside:o,rows:s,up:c,beside:l}=t;return[tr(s-1,r),a?`${z(a)} above the openings, with a ${i} of ${z(a)} ${e.out?`up from`:`down to`} each row`:`level with the openings`,...o?[`${z(o)} to the side of them`]:[],...c?[`and ${tr(c,i)} of ${z(n)} from floor to floor${l?`, ${z(l)} to the side`:``}`]:[]].join(`, `)}(e,W,this.floorHeight):``}}get wiringSteps(){return function(e,t){let n=e.flatMap(e=>e.line?[{...e.line,pipe:e.port.pipe}]:[]);if(!n.length)return[];let r=n.some(e=>!e.pipe),i=n.some(e=>e.pipe),a=[r&&`a splitter for an input or a merger for an output`,i&&`a junction for a pipe`].filter(Boolean).join(`, and `),o=n.some(e=>e.up);return[`Make the floor 8 m longer in front of the openings.`,`Build one line at a time. Put ${a} in front of each ${t.rows>1?`row`:`floor`}, with its middle 4 m from the copies. The last one needs none, because the line ends there.`,...n.some(e=>e.raise&&!e.pipe)?[`If the line is above the openings, start with the lift at the opening, and put the splitter or the merger on its end.`]:[],...t.rows>1?[`Join them along the rows.`]:[],...o?[`${t.rows>1?`At the last row, go`:`Go`} up to the next floor on the side away from the copies${t.rows>1?`, and back along its rows`:``}.`+(t.floors>2?` The next way up is beside this one, so that no two are in one place.`:``)]:[]]}(this.feeds,this)}get name(){return this.factory instanceof N?this.factory.name:``}draw(e){if(!(this.factory instanceof N))throw Error(`Only a stack of a Factory can draw itself.`);let t=this.factory,{layout:n,analysis:r}=t,{lanes:i}=n,{net:a,numbers:o}=r,{flows:s}=o,c=({port:e})=>e,l=new Map(i.flatMap(e=>[...e.lines].map(t=>[t,e]))),u=({id:e,items:[n],end:r,out:i})=>Math.abs(s.get(r[0])?.perMinute??(a.get(n)??0)/Math.max(1,t.ports.filter(t=>t.id===e||t.out===i&&t.items[0]===n).length)),d=new Map(t.ports.map(e=>[e.id,u(e)])),f=({id:e,pipe:t},n,r=1)=>{let i=d.get(e)*n,a=t?D:O;return{mark:Math.max(r,a.markFor(i)||a.speeds.length),moving:i>1e-6}},M=({port:t,parts:n,joints:r,holes:i},a)=>e.branches(e.root,{parts:n,joints:r,holes:i,pipe:t.pipe,merges:t.out,arrows:!0,style:e=>f(t,a*e)});for(let r=0;r<this.copies;r++){let a=new Map;for(let e of i){let t=e.port.pipe?this.taps(c(e),r):[];if(t.length)for(let[r,i]of n.pipeRuns(e,t)??[])a.set(r,i)}t.drawCopy(e,{group:g(e.root,{at:this.toWorld([0,0,0],this.spot(r)),turns:this.turns}),style:e=>{let t=l.get(e.id),n=e instanceof O||e instanceof ce||e instanceof D?e.mark:1;return t?f(t.port,this.carries(c(t),r),n):{mark:n,moving:!!s.get(e.id)?.perMinute}},runs:e=>a.get(e.id)})}for(let{port:e,path:t,copies:n}of this.joins(i.map(e=>({...e,port:c(e)}))))M({port:e,parts:[{path:t,share:1}],joints:[],holes:[]},n);for(let{port:e,...t}of this.feeds)M({port:e,...t},this.copies);if(!this.slab)return;let{min:m,max:h}=this.solid;for(let t=0;t<this.floors;t++)k(e.root,{size:[h[0]-m[0],this.slab,h[2]-m[2]],at:[(m[0]+h[0])/2,m[1]+t*this.floorHeight+this.slab/2,(m[2]+h[2])/2],material:v.slab})}},t=[{module:`factory`,name:`Analysis`,kind:`class`,text:"What a factory does: what goes in and out, what each building does, the power and the problems. All buildings in it are those of `factory.flat`.",code:`class Analysis extends Results {
    /** What goes in and out in a minute: above 0 is what the factory makes, and below 0 is what it needs. What it uses itself does not count. */
    get net(): ItemMap;
    /** What its own machines send to its AWESOME Sinks in a minute. */
    get sunk(): ItemMap;
    /** What is wrong, such as a belt that is too slow, or a machine that stops because nothing brings what it needs. */
    get problems(): Problem[];
    /** What one building does, such as what a machine makes or what a belt carries. It throws an error if the building is not in the factory. */
    of(building: Pick<BuildingData, "id">): BuildingAnalysis;
    /** The machines in groups with the same recipe, clock speed and efficiency. */
    get machines(): MachineGroup[];
    /** Which machine brings items to which, through all belts, splitters and pipes between them. The rules of Smart Splitters do not count. */
    get routes(): Route[];
    /** The belts, the lifts, the splitters and the mergers that never carry an item, because of the recipes of the machines. */
    get idle(): Building[];
    /** What the game says about a building, and what it does here, as text to show. */
    describe(building: BuildingData): About;
    /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
    get power(): Power;
    /** Its power if all of it runs at another speed: 2 is twice as fast as now, and 0 is not at all. */
    powerAt(speed: number): Power;
    /** The power grids. A building without a power line is alone in its grid. */
    get grids(): Grid[];
    /**
     * How much faster than now all of it can run together, until a machine is at 250% or a belt or a pipe is full. belt and pipe are the marks of the fastest ones
     * that the player has. Without them, those are the fastest ones of the game.
     */
    mostSpeed({ belt, pipe }?: {
        belt?: number;
        pipe?: number;
    }): number;
    /** The Power Shards that all its machines need. speed is how fast it runs: 1 is as now. */
    powerShards(speed?: number): number;
}`},{module:`factory`,name:`Branch`,kind:`interface`,text:`The flow at one place where a belt or a pipe joins a building.`,code:`interface Branch {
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
    /** The building where the belts or the pipes come from or lead to. Without it, they leave the factory. */
    to?: Building;
}`},{module:`factory`,name:`BuildingAnalysis`,kind:`interface`,text:`What one building does in a factory.`,code:`interface BuildingAnalysis {
    /** What it takes and makes in a minute, with its clock speed and its efficiency. For an AWESOME Sink, in has the items that come on a belt of their own. */
    in: ItemMap;
    out: ItemMap;
    /** The part of the time that it works, from 0 to 1. It is 0 for a machine that stands still, or that has no recipe. */
    efficiency: number;
    /** The power in MW, on average: what it needs, and what a generator makes. */
    consumption: number;
    production: number;
    /** What a belt, a lift or a pipe carries. Other buildings have none, and neither has a line if the machines do not tell. */
    flow?: Flow;
    /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink. Other buildings have none. */
    branches: Branch[];
    /** The problems of the factory that are about this building. */
    problems: Problem[];
}`},{module:`factory`,name:`Grid`,kind:`interface`,text:`A group of buildings that power lines connect, with their average power in MW.`,code:`interface Grid {
    buildings: Building[];
    consumption: number;
    production: number;
}`},{module:`factory`,name:`MachineGroup`,kind:`interface`,text:`Machines of a factory that have the same settings and do the same.`,code:`interface MachineGroup {
    /** One of them. It has the recipe, the fuel or the item, the clock speed and the Somersloops of all. */
    machine: Machine;
    count: number;
    /** The part of the time that they work. It is below 1 if they wait for parts, or if their product has no place to go. */
    efficiency: number;
}`},{module:`factory`,name:`Power`,kind:`interface`,text:`The power that a factory consumes and produces, in MW.`,code:`interface Power {
    /** What it needs on average. A machine that waits needs less. */
    consumption: number;
    /** The most that it needs at once. */
    maxConsumption: number;
    /** What its generators make. */
    production: number;
}`},{module:`factory`,name:`Problem`,kind:`interface`,text:`Something that a person should know, such as a belt that is too slow or a machine that waits.`,code:`interface Problem {
    kind: ProblemKind;
    /** The problem as a sentence, for a person. */
    text: string;
    /** The buildings that have it. */
    buildings: Building[];
    /** The items that it is about. It is empty for a machine without a recipe or a fuel. */
    items: Item[];
}`},{module:`factory`,name:`Route`,kind:`interface`,text:`The route of an item from one machine to another. Belts, splitters, junctions and containers only pass items on, so a route does not list them.`,code:`interface Route {
    /** The machine that makes it. Without one, it comes from outside the factory. */
    from?: Building;
    /** The machine or the AWESOME Sink that takes it. Without one, it leaves the factory. */
    to?: Building;
    item: Item;
}`},{module:`factory`,name:`Beam`,kind:`class`,text:`A beam from one place to another.`,code:`class Beam extends Building {
    constructor(from: Vec3, to: Vec3, { type, ...options }?: BeamOptions);
    /** Its length is from one end to the other. */
    get size(): Size;
}`},{module:`factory`,name:`Belt`,kind:`class`,text:`A Conveyor Belt from one end to another, such as \`new Belt(smelter.outputs[0], constructor.inputs[0])\`. Each end is an opening, a building or a place. The
belt finds its own path, with turns of 90° as in the game. To control the path, pass a list of points in the direction of the items. The first and the last
point can also be openings. A place is the point where a belt connects, 1 m above its floor.`,code:`class Belt extends Line {
    /** The most items that each mark carries in a minute, from Mk.1. */
    static readonly speeds: readonly number[];
    /** The lowest mark that carries this much in a minute, or 0 if none does. */
    static markFor(perMinute: number): number;
    /** The material of each mark, which has a color of its own. */
    static materialFor(mark: number): THREE.MeshLambertMaterial;
    constructor(from: LineEnd, to: LineEnd, options?: MarkedLineOptions);
    constructor(points: (Vec3 | BuildingPort)[], options?: MarkedLineOptions);
    get ports(): BuildingPort[];
    /** Its Mk. Set it to build a faster one in the same place. In a factory, use withMarks. */
    get mark(): number;
    set mark(mark: number);
    /** The most items that it carries in a minute. */
    get speed(): number;
}`},{module:`factory`,name:`Building`,kind:`class`,text:"Anything that a player builds in the game. Classes such as `Machine` and `Belt` extend `Building`. Use `Building` itself for everything without a class of\nits own, such as a power pole, a container, a wall or a railing. `type` is the class name in the game, without `Build_` and `_C`.\nThe values come from the blueprint file (`BuildingData`). All other information comes from the data of the game for that type.",code:`class Building implements BuildingData {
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
    /** The number of its icon in the game, for the \`icon\` of a Factory. */
    get icon(): number | undefined;
    /** The paint that the game gives it when it is new, such as Slot16 for a foundation. \`paint\` is the one that it has. */
    get usualPaint(): string;
    /** The place in the factory of a point of the building, such as a point of its path. */
    toWorld(point: Vec3): Vec3;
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
    /** Draw it in a model, or in one group of the model. moving says if items move on a belt or a lift. It gives the new group. */
    draw(model: Model, { group, moving }?: {
        group?: THREE.Object3D;
        moving?: boolean;
    }): THREE.Group;
}`},{module:`factory`,name:`Extractor`,kind:`class`,text:`A machine that extracts a resource: a miner, an Oil Extractor, a Water Extractor or a Resource Well Extractor.`,code:`class Extractor extends Machine {
    /** All types of them. */
    static readonly types: readonly ExtractorType[];
    /** How much more or less than a normal node each purity gives. */
    static readonly purities: Readonly<Record<Purity, number>>;
    type: ExtractorType;
    /** It has none, because it takes what its node has. */
    recipe?: undefined;
    /** What its node has, one of \`items\`. A new one has none, and a file does not say it. A Water Extractor does not need it, because it takes only water. */
    item?: Item;
    /** The purity of its node. It is normal if it is not set. Water has none. */
    purity?: Purity;
    constructor(type: ExtractorType, { item, purity, clock, ...options }?: ExtractorOptions);
    /** What it can take from a node, by name. */
    get items(): Item[];
}`},{module:`factory`,name:`Generator`,kind:`class`,text:`A generator that makes power from a fuel, such as a Coal-Powered Generator. Set the fuel in the constructor or later.`,code:`class Generator extends Machine {
    /** All types of them. */
    static readonly types: readonly GeneratorType[];
    type: GeneratorType;
    /** It has none, because it burns a fuel. */
    recipe?: undefined;
    /** What it burns, one of \`fuels\`. A new generator has none, and a file does not say it. */
    fuel?: Item;
    constructor(type: GeneratorType, { fuel, clock, ...options }?: GeneratorOptions);
    /** What it can burn, by name. */
    get fuels(): Item[];
    /** The power that it makes in MW. Without a fuel, it makes none. */
    get production(): number;
}`},{module:`factory`,name:`Hypertube`,kind:`class`,text:"A Hypertube through a list of points. Its entrances and branches are buildings of their own, such as `PipeHyperStart`.",code:`class Hypertube extends Line {
    constructor(points: Vec3[], options?: LineOptions);
}`},{module:`factory`,name:`Lift`,kind:`class`,text:"A Conveyor Lift. `at` is the place where the items come in. If you do not turn the lift, it opens toward +x.",code:`class Lift extends Building {
    /** The most items that each mark carries in a minute, from Mk.1. */
    static readonly speeds: readonly number[];
    /** The lowest mark that carries this much in a minute, or 0 if none does. */
    static markFor(perMinute: number): number;
    /** The material of each mark, which has a color of its own. */
    static materialFor(mark: number): THREE.MeshLambertMaterial;
    /** Its end, relative to its start. */
    top: Vec3;
    /** How its end is turned. */
    topTurn?: Quat;
    /** The ids of the floor holes that it goes through. */
    holes?: BuildingData["holes"];
    constructor({ height, endTurns, mark, ends, holes, ...options }: LiftOptions);
    get ports(): BuildingPort[];
    /** Its Mk. Set it to build a faster one in the same place. In a factory, use withMarks. */
    get mark(): number;
    set mark(mark: number);
    /** The most items that it carries in a minute. */
    get speed(): number;
}`},{module:`factory`,name:`Line`,kind:`class`,text:`A building that follows a list of points, such as a belt. It has a round corner at each point between its ends, and the same curve as in the game.`,code:`abstract class Line extends Building {
    /** The points of the curve, relative to its start. */
    path: Vec3[];
    /** The same with only the points that the game saves. */
    spline?: BuildingData["spline"];
    constructor(type: BuildingType | (string & {}), points: Vec3[], { radius, ...options }?: LineOptions);
}`},{module:`factory`,name:`Machine`,kind:`class`,text:"A machine with a recipe and a clock speed. Set both in the constructor or later. To change a machine that is already in a factory, call `withSettings` of\nthe factory. `Generator` and `Extractor` are also machines, but they have no recipe.",code:`class Machine extends Building {
    type: MachineType | GeneratorType | ExtractorType;
    /** Its recipe, one of \`recipes\`. A new machine has none. */
    recipe?: Recipe;
    /** The clock speed: 1 is 100%, which is also what it has if it is not set. */
    clock?: number;
    /** How much more it makes with its Somersloops: 2 is the double. */
    readonly boost?: number;
    /** The lowest clock speed, 1%. */
    static readonly minClock = 0.01;
    /** The highest clock speed, 250%, with three Power Shards. */
    static readonly maxClock = 2.5;
    /** The Power Shards that a clock speed needs. */
    static powerShardsFor(clock: number): number;
    /** How much more power a machine needs at a clock speed than at 100%. It is 2.5 at 200%. Only the machines whose power changes with their recipe follow another curve. */
    static powerFactor(clock: number): number;
    constructor(type: MachineType, { recipe, clock, somersloops, ...options }?: MachineOptions);
    /** What it can make, by name, with the alternate recipes last. */
    get recipes(): Recipe[];
    /** What it takes and makes in a minute, at its clock speed and with its Somersloops. Until it has a recipe, a fuel or an item, both lists are empty. */
    get rates(): {
        in: ItemList;
        out: ItemList;
    };
    /** The Power Shards that its clock speed needs. */
    get powerShards(): number;
    /** The Somersloops in it. */
    get somersloops(): number;
    set somersloops(somersloops: number);
    /** How many Somersloops fit in it. */
    get somersloopSlots(): number;
}`},{module:`factory`,name:`Merger`,kind:`class`,text:`A Conveyor Merger: three inputs and one output.`,code:`class Merger extends Building {
    constructor(options?: SplitterOptions);
}`},{module:`factory`,name:`Pipe`,kind:`class`,text:"A Pipeline from one end to another, or through a list of points. It finds its path as a `Belt` does, but it can also go straight up. To split a pipeline or\nto turn it at a right angle, place a `PipelineJunction_Cross` between two pipes.",code:`class Pipe extends Line {
    /** The most m³ that each mark carries in a minute, from Mk.1. */
    static readonly speeds: readonly number[];
    /** The lowest mark that carries this much in a minute, or 0 if none does. */
    static markFor(perMinute: number): number;
    /** The material of each mark, which has a color of its own. */
    static materialFor(mark: number): THREE.MeshLambertMaterial;
    constructor(from: LineEnd, to: LineEnd, options?: MarkedLineOptions);
    constructor(points: (Vec3 | BuildingPort)[], options?: MarkedLineOptions);
    get ports(): BuildingPort[];
    /** Its Mk. Set it to build a faster one in the same place. In a factory, use withMarks. */
    get mark(): number;
    set mark(mark: number);
    /** The most m³ that go through it in a minute. */
    get speed(): number;
}`},{module:`factory`,name:`PowerLine`,kind:`class`,text:"A Power Line between two buildings. Pass the buildings, or their ids in a `Factory`. If you pass buildings, the line uses the two connectors that are\nnearest to each other. A line can also hang between two places, but only in a model. In a factory, a power line must connect buildings.",code:`class PowerLine extends Building {
    /** The ids of the two buildings that it joins. */
    wire?: BuildingData["wire"];
    /** Its two ends. */
    line?: BuildingData["line"];
    constructor(from: Building | string | Vec3, to: Building | string | Vec3, { line, ...options }?: Pick<BuildingData, "line"> & {
        id?: string;
    });
    /** The curve that it hangs in, if its two places are known. */
    get curve(): THREE.QuadraticBezierCurve3 | undefined;
}`},{module:`factory`,name:`PriorityMerger`,kind:`class`,text:`A Priority Merger, with a priority for each input. By default, each input has a low priority.`,code:`class PriorityMerger extends Building {
    constructor({ center, left, right, ...options }?: SplitterOptions & Sides<MergerPriority>);
    /** The priority of its center. */
    get center(): MergerPriority;
    set center(priority: MergerPriority);
    /** The priority of its left input. */
    get left(): MergerPriority;
    set left(priority: MergerPriority);
    /** The priority of its right input. */
    get right(): MergerPriority;
    set right(priority: MergerPriority);
}`},{module:`factory`,name:`ProgrammableSplitter`,kind:`class`,text:`A Programmable Splitter, with one or more settings for each output. By default, all items go through the center output, and none go to the sides.`,code:`class ProgrammableSplitter extends Building {
    constructor({ center, left, right, ...options }?: SplitterOptions & Sides<SplitterFilter[]>);
    /** The settings of its center. */
    get center(): SplitterFilter[];
    set center(filters: SplitterFilter[]);
    /** The settings of its left output. */
    get left(): SplitterFilter[];
    set left(filters: SplitterFilter[]);
    /** The settings of its right output. */
    get right(): SplitterFilter[];
    set right(filters: SplitterFilter[]);
}`},{module:`factory`,name:`Railway`,kind:`class`,text:`A Railway through a list of points.`,code:`class Railway extends Line {
    constructor(points: Vec3[], options?: LineOptions);
}`},{module:`factory`,name:`Sign`,kind:`class`,text:`A sign. Its place is its middle. If you do not turn the sign, its front points toward +z.`,code:`class Sign extends Building {
    text?: string;
    constructor({ size, text, ...options }?: SignOptions);
}`},{module:`factory`,name:`SmartSplitter`,kind:`class`,text:`A Smart Splitter, with one setting for each output. By default, all items go through the center output, and none go to the sides.`,code:`class SmartSplitter extends Building {
    constructor({ center, left, right, ...options }?: SplitterOptions & Sides<SplitterFilter>);
    /** The setting of its center. */
    get center(): SplitterFilter;
    set center(filter: SplitterFilter);
    /** The setting of its left output. */
    get left(): SplitterFilter;
    set left(filter: SplitterFilter);
    /** The setting of its right output. */
    get right(): SplitterFilter;
    set right(filter: SplitterFilter);
}`},{module:`factory`,name:`Splitter`,kind:`class`,text:`A Conveyor Splitter: one input and three outputs.`,code:`class Splitter extends Building {
    constructor(options?: SplitterOptions);
}`},{module:`factory`,name:`BeamOptions`,kind:`interface`,text:"What `new Beam` takes.",code:`interface BeamOptions extends Pick<PlaceOptions, "id" | "paint"> {
    /** Which beam it is, by its class in the game. */
    type?: "Beam" | "Beam_Painted" | "Beam_H" | "Beam_Concrete" | "Beam_Shelf" | "Beam_Cable" | "Beam_Cable_Cluster";
}`},{module:`factory`,name:`BuildingOptions`,kind:`interface`,text:"What `new Building` takes.",code:`interface BuildingOptions extends PlaceOptions, Pick<BuildingData, "stops" | "reversed"> {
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
}`},{module:`factory`,name:`ExtractorOptions`,kind:`interface`,text:"What `new Extractor` takes.",code:`interface ExtractorOptions extends PlaceOptions, Pick<Setting, "item" | "purity" | "clock"> {
}`},{module:`factory`,name:`GeneratorOptions`,kind:`interface`,text:"What `new Generator` takes.",code:`interface GeneratorOptions extends PlaceOptions, Pick<Setting, "fuel" | "clock"> {
}`},{module:`factory`,name:`LiftOptions`,kind:`interface`,text:"What `new Lift` takes.",code:`interface LiftOptions extends PlaceOptions, Pick<BuildingData, "holes"> {
    /** How far it brings the items up. Less than 0 is down. In the game, it is at least 4 m. */
    height: number;
    /** The quarter turns of its end, as its start sees it. Without them, both open to the same side. */
    endTurns?: number;
    /** The Mk. of it. */
    mark?: number;
}`},{module:`factory`,name:`LineEnd`,kind:`type`,text:"An end of a new belt or pipe: a building, one of its openings (`inputs`, `outputs` or `ports`), or a place. If the end is a building, the line uses the\nopening with the shortest path.",code:`type LineEnd = Building | BuildingPort | Vec3;`},{module:`factory`,name:`LineOptions`,kind:`interface`,text:`The options that all buildings along a line share.`,code:`interface LineOptions extends Pick<PlaceOptions, "id" | "paint" | "ends"> {
    /** The radius of the round corners in meters. In the game, the smallest one is 2 m. */
    radius?: number;
}`},{module:`factory`,name:`MachineOptions`,kind:`interface`,text:"What `new Machine` takes.",code:`interface MachineOptions extends PlaceOptions, Pick<Setting, "recipe" | "clock" | "somersloops"> {
}`},{module:`factory`,name:`MarkedLineOptions`,kind:`interface`,text:"What `new Belt` and `new Pipe` take.",code:`interface MarkedLineOptions extends LineOptions {
    /** The Mk. of it. */
    mark?: number;
}`},{module:`factory`,name:`MergerPriority`,kind:`type`,text:`The priority of an input of a Priority Merger.`,code:`type MergerPriority = "low" | "medium" | "high";`},{module:`factory`,name:`Sides`,kind:`interface`,text:`The three outputs of a splitter, or the three inputs of a merger. Left and right are as you see them when you look in the direction of the items.`,code:`interface Sides<T> {
    center?: T;
    left?: T;
    right?: T;
}`},{module:`factory`,name:`PlaceOptions`,kind:`interface`,text:`The place, the turn and the paint of a building. The constructor of each building that has a place accepts these options.`,code:`interface PlaceOptions extends Pick<BuildingData, "paint" | "ends"> {
    /** Without it, it gets one of its own. */
    id?: string;
    /** The middle of its bottom. The origin of a small part, such as a splitter, is its middle. */
    at?: Vec3;
    /** Quarter turns, as in the models. For another direction, there is \`rotation\`. */
    turns?: number;
    rotation?: Quat;
}`},{module:`factory`,name:`SignOptions`,kind:`interface`,text:"What `new Sign` takes.",code:`interface SignOptions extends Omit<PlaceOptions, "ends"> {
    /** The size, as in its class in the game: Large is 8 × 4 m (width × height). */
    size?: SignSize;
    /** What it says in a model. A blueprint file does not get it yet. */
    text?: string;
}`},{module:`factory`,name:`Size`,kind:`interface`,text:`The size of a building in meters, before you turn it.`,code:`interface Size {
    /** Along x. */
    width: number;
    /** Along z. */
    length: number;
    height: number;
}`},{module:`factory`,name:`SplitterFilter`,kind:`type`,text:"The setting of a splitter output: a setting of the game, or an `Item` to let through. `undefined` is Any Undefined: all items without a rule on another output.",code:`type SplitterFilter = "any" | "none" | "undefined" | "overflow" | Item;`},{module:`factory`,name:`SplitterOptions`,kind:`type`,text:`The options of a splitter or a merger. Its place is its middle, where the belts meet. If you do not turn it, items move toward +x.`,code:`type SplitterOptions = PlaceOptions;`},{module:`factory`,name:`BuildingData`,kind:`interface`,text:`One building of a factory, as plain data. Sizes are in meters. The y axis points up, and x and z span the ground.`,code:`interface BuildingData {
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
    /** The key of the recipe, which is its class without _C, such as Recipe_IronPlate. A Machine has the Recipe itself. */
    recipe?: string | {
        readonly key: string;
    };
    /** The key of what a generator burns, such as Desc_Coal. The files of the game do not say it. A Generator has the Item itself. */
    fuel?: string | {
        readonly key: string;
    };
    /** The key of what a miner or a pump takes from its node, and the purity of the node. The files of the game do not say it. An Extractor has the Item itself. */
    item?: string | {
        readonly key: string;
    };
    purity?: Purity;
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
     * The places where a belt or a pipe can join this building. In a new factory, a railway has ends too: TrackConnection0 and 1 of a track join
     * other tracks, and PlatformConnection0 and 1 of a train platform join its own track and the next platform. A signal has a GuardedConnection to
     * the track before it and an ObservedConnection to the one after it, and a switch has a ControlledConnection to the end that parts.
     */
    ends?: End[];
}`},{module:`factory`,name:`ElevatorStop`,kind:`interface`,text:`A floor of a Personnel Elevator.`,code:`interface ElevatorStop {
    /** The id of the Elevator Floor Stop. */
    id: string;
    /** The name that the player sees in the cabin, and the number of the icon on its button. */
    name: string;
    icon?: number;
}`},{module:`factory`,name:`End`,kind:`interface`,text:`One connection of a building for a belt, a lift or a pipe.`,code:`interface End {
    /** The name in the game. Items go through a belt or a lift from ConveyorAny0 to ConveyorAny1. Others have Input or Output in the name. */
    name: string;
    pipe: boolean;
    /** What it joins: the id of the other building, and the name of its end. An end without it is free. */
    to?: [id: string, name: string];
}`},{module:`factory`,name:`FactoryData`,kind:`interface`,text:`A whole factory as plain data, such as from a blueprint file.`,code:`interface FactoryData {
    name: string;
    description: string;
    /** The color of the icon, as #rrggbb. */
    color?: string;
    /** The number of the icon in the game. */
    icon?: number;
    /** The size of its Blueprint Designer in foundations: along x, along z, and up. */
    designer: Vec3;
    /** What it costs to build: the class of each item, such as Desc_IronPlate, and how many. */
    cost: [item: string, count: number][];
    buildings: BuildingData[];
    /** The build number of the game that saved it. */
    gameBuild: number;
}`},{module:`factory`,name:`OutputRule`,kind:`interface`,text:`A rule for the items that one output of a splitter lets through. An output can have more than one rule.`,code:`interface OutputRule {
    output: "Output1" | "Output2" | "Output3";
    rule: SplitterRule;
    /** The class of the item without _C, such as Desc_IronPlate, if the rule is for one item. */
    item?: string;
}`},{module:`factory`,name:`Quat`,kind:`type`,text:`A rotation, as a quaternion.`,code:`type Quat = [x: number, y: number, z: number, w: number];`},{module:`factory`,name:`SplinePoint`,kind:`interface`,text:`A point of a curve: its place, and the directions in which the curve comes in and goes out.`,code:`interface SplinePoint {
    at: Vec3;
    arrive: Vec3;
    leave: Vec3;
}`},{module:`factory`,name:`LAYERS`,kind:`const`,text:`The layers of a drawn factory, with the names to show on a page.`,code:`const LAYERS: {
    readonly machines: "Machines";
    readonly belts: "Belts";
    readonly pipes: "Pipes and tubes";
    readonly power: "Power";
    readonly floors: "Floors";
    readonly walls: "Walls and roofs";
    readonly other: "Other";
};`},{module:`factory`,name:`kindOf`,kind:`function`,text:"Look up the shape and the other catalog data of a building. Pass its class name in the game, without `Build_` and `_C`.",code:`function kindOf(type: string): Kind;`},{module:`factory`,name:`BuildingType`,kind:`type`,text:"The class names of the buildings that have their own entry in the catalog of shapes, without `Build_` and `_C`.",code:`type BuildingType = keyof typeof KNOWN;`},{module:`factory`,name:`Kind`,kind:`interface`,text:`What the catalog knows about a type of building.`,code:`interface Kind {
    name: string;
    layer: Layer;
    shape: Shape;
    /** Its size is a guess, because this list does not have the building. */
    guess?: boolean;
    /** This package knows nothing about it, thus its shape is only a small box. */
    unknown?: boolean;
}`},{module:`factory`,name:`Layer`,kind:`type`,text:"A group of buildings that a page can show or hide, by its key in `LAYERS`.",code:`type Layer = keyof typeof LAYERS;`},{module:`factory`,name:`PortName`,kind:`type`,text:`The names of the belt connections of splitters and mergers in the game.`,code:'type PortName = `${"Input" | "Output"}${1 | 2 | 3}`;'},{module:`factory`,name:`Shape`,kind:`type`,text:`The shape of a building. The sizes are in meters: w along x, l along z, h up. x and z are the directions of the building itself.
The origin is the middle of its bottom, or its middle if the shape says so.`,code:`type Shape = {
    is: "machine";
    kind: MachineKind;
    w: number;
    l: number;
    h: number;
}
/** A box. mid says that the origin is the middle of its height. */
 | {
    is: "box";
    w: number;
    l: number;
    h: number;
    color: "primary" | "secondary" | "generator" | "extractor" | "steel" | "platform" | "concrete" | "splitter" | "power" | "dark" | "light" | "alien";
    mid?: boolean;
    /** The origin is the back of the box, and the box goes along x from there. */
    back?: boolean;
    /** It is a splitter or a merger, with arrows at its inputs and outputs. */
    ports?: PortName[];
    /** A sign shows its text, if it has one. */
    sign?: boolean;
}
/** A floor, 8 m or 4 m wide. */
 | {
    is: "floor";
    w: number;
    l: number;
    h: number;
    glass?: boolean;
} | {
    is: "wall";
    w: number;
    h: number;
    window?: boolean;
}
/** A surface over a square, from the heights of its corners: -x -z, +x -z, +x +z, -x +z. solid fills the space below it. */
 | {
    is: "slope";
    corners: [number, number, number, number];
    solid: boolean;
}
/** A part of the library, such as coal. */
 | PartShape | {
    is: "pole";
    h: number;
} | {
    is: "support";
}
/** A ladder that goes up from its origin. Its back is at -x, on the wall. The player sets its height. */
 | {
    is: "ladder";
}
/** The shaft of a Personnel Elevator, 8 m × 8 m. The player sets its height, and its stops are buildings of their own. */
 | {
    is: "elevator";
}
/** A Hypertube Entrance. Its mouth is away from the tube that joins it. */
 | {
    is: "entrance";
}
/** A hole in a floor or a wall, for what goes through it. */
 | {
    is: "hole";
    joins: "lift" | "pipe" | "hypertube";
    wall?: boolean;
}
/** A beam that goes from its origin along x. The origin is the middle of its end, and w is how thick it is. The player sets its length. */
 | {
    is: "beam";
    w: number;
}
/** Some boxes, for a building with a front. Each one has its two corners and its material. */
 | {
    is: "blocks";
    h: number;
    list: [x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: MaterialName][];
}
/** A railing along z. */
 | {
    is: "railing";
    l: number;
}
/** A big or a small pillar support: a block that is w wide at its bottom and top wide at its top. The origin is its middle. */
 | {
    is: "taper";
    w: number;
    top: number;
    h: number;
    color: MaterialName;
}
/** A catwalk of 4 m × 4 m, with a railing on the sides in rails. A ramp starts at its origin and goes up along x. */
 | {
    is: "catwalk";
    rails: Side[];
    rise?: number;
} | {
    is: "belt";
    mark: number;
} | {
    is: "lift";
    mark: number;
} | {
    is: "pipe";
    mark: number;
} | {
    is: "tube";
} | {
    is: "rail" | "wire";
};`},{module:`factory`,name:`Side`,kind:`type`,text:`A side of a catwalk, such as one with a rail.`,code:`type Side = "-x" | "+x" | "-z" | "+z";`},{module:`factory`,name:`SignSize`,kind:`type`,text:`The size of a sign, as in its class in the game.`,code:`type SignSize = keyof typeof SIGNS;`},{module:`factory`,name:`clashes`,kind:`function`,text:`Find lines that overlap, which nobody can build in the game. Lines that continue each other, or that meet in a splitter, a merger or a junction, do not clash.`,code:`function clashes({ belts, pipes, splitters, junctions }: Lines): Clash[];`},{module:`factory`,name:`Clash`,kind:`interface`,text:`A place where two things stand in each other, and what they are.`,code:`interface Clash {
    what: "lifts" | "lift at a splitter" | "splitters" | "belt through a lift" | "belts" | "pipes" | "belt and pipe";
    at: Vec3;
}`},{module:`factory`,name:`Lines`,kind:`interface`,text:`Lines in world coordinates. The points of a belt are on its top, and those of a pipe are in its middle. The place of a splitter or a merger is 1 m above its foot.`,code:`interface Lines {
    belts?: Vec3[][];
    pipes?: Vec3[][];
    splitters?: Vec3[];
    /** Where pipes meet. Without these, they can meet where one ends. */
    junctions?: Vec3[];
}`},{module:`factory`,name:`CopyOptions`,kind:`interface`,text:"How `factory.drawCopy` draws a copy.",code:`interface CopyOptions {
    /** The group that it goes in. Without one, it goes in the model itself. */
    group?: Group;
    /** The place of its middle on the ground. */
    at?: Vec3;
    /** How to draw a belt or a lift, and the mark of a pipe. Without it, each has the mark of the file, and a belt has items if the machines use it. */
    style?(line: BuildingData): BeltStyle;
    /** If the fluid in a pipe goes against its path. The arrows on the pipes show the way. */
    against?(pipe: BuildingData): boolean;
    /** The parts of a pipe, each in the direction of its fluid (\`pipeRuns\` of a \`Layout\`). Without them, the pipe has one part, as against says. */
    runs?(pipe: BuildingData): {
        path: Vec3[];
        moving: boolean;
    }[] | undefined;
    /** The name of a building for the legend. The belts and the pipes have theirs from the model. */
    nameOf?(building: BuildingData): string | undefined;
}`},{module:`factory`,name:`DrawnCopy`,kind:`interface`,text:"The parts of a drawn copy. If the factory has no upper floor, `lower` contains all parts.",code:`interface DrawnCopy {
    /** What does not move: the parts between the floors. */
    whole: Group;
    lower: Group;
    upper: Group;
}`},{module:`factory`,name:`Cost`,kind:`type`,text:"The cost of buildings: the class name of each item, such as `Desc_IronPlate`, and its amount.",code:`type Cost = [item: string, count: number][];`},{module:`factory`,name:`About`,kind:`interface`,text:`What a page can say about one building: its name, its text in the game, and what it does in the factory.`,code:`interface About {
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
        /** The building where its belts or pipes come from or lead to. Without it, they leave the factory. */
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
    /** Its color in the model as #rrggbb, if it is from a mod or if this library does not know it. */
    color?: string;
    /** Its shape in the model is a guess. */
    guess: boolean;
    /** How many the factory has, with this one. */
    count: number;
}`},{module:`factory`,name:`Rate`,kind:`interface`,text:`The amount of an item that a machine takes or makes in a minute.`,code:`interface Rate {
    item: Item;
    /** Items, or m³ of a fluid. */
    perMinute: number;
    /** The rate at the full speed of the machine, if it waits or stops at times. */
    full?: number;
}`},{module:`factory`,name:`Drawn`,kind:`interface`,text:"What `factory.draw(model)` returns: the drawn factory, with what a page needs to hide its layers, and to find and mark its buildings.",code:`interface Drawn<B extends BuildingData = Building> {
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
}`},{module:`factory`,name:`Factory`,kind:`class`,text:"A factory of any size, which contains buildings and other factories. A factory never changes. Methods such as `with` and `add` return a new factory.\n\nIf an open belt or pipe of one part ends at the same place as one of another part, the factory joins the two.",code:`class Factory {
    /** How large a blueprint can be in each Blueprint Designer, in foundations of 8 m: along x, along z, and up. */
    static readonly blueprintSizes: Readonly<Record<DesignerName, Vec3>>;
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
    static readBlueprint(name: string, sbp: ArrayBuffer, sbpcfg?: ArrayBuffer): Factory;
    /** Its own machines, with the generators and the extractors. */
    get machines(): readonly Machine[];
    /** The same factory with something else in it, such as other buildings. */
    with(changes: FactoryOptions): Factory;
    /** The factory with one more part. */
    add(part: FactoryPart): Factory;
    /**
     * The factory with other recipes, fuels, clock speeds or Somersloops. The function gets each machine of flat, and gives what changes, or nothing. What the game does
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
    /** The factory with some of the lanes of its layout the other way round, so that their items come in at the other end. All ids stay the same. */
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
    /** What it does: what goes in and out, what each building does, the power, and the problems. */
    get analysis(): Analysis;
    /** Where its belts and pipes go: the lanes, the ways through it, and the clashes. */
    get layout(): Layout;
    /** Which machine or part brings solid items to which. */
    get belts(): Network;
    /** Which machine or part brings fluids to which. */
    get pipes(): Network;
    /** The power lines, with all that they join. */
    get power(): Network;
    /** Draw it in a model, with a group for each layer. The result finds the building that a person points at. */
    draw(model: Model): Drawn;
    /** Draw it as one of many copies, such as in a row. If it has an upper floor, the viewer can move that away from the lower one. */
    drawCopy(model: Model, { group, ...options }?: CopyOptions): DrawnCopy;
    /** The openings where its belts and pipes come in and go out. */
    get ports(): FactoryPort[];
    /** The \`ports\` where something comes in. */
    get inputs(): FactoryPort[];
    /** The \`ports\` where something goes out. */
    get outputs(): FactoryPort[];
    /** The corners of the space that it takes. Where it has no floor, that is whole foundations, which a player builds below it. */
    get space(): {
        min: Vec3;
        max: Vec3;
    };
    /** The corners of its buildings alone, without the rest of the foundations below them. Two factories can share a foundation. */
    get built(): {
        min: Vec3;
        max: Vec3;
    };
    /** The size of its space in meters. */
    get size(): Size;
    /** The thickness of the floor that its machines need below them, if it has none. It is 0 if it has one. */
    get floorBelow(): number;
    /** The height of the top of its upper floor, or nothing if it has only one floor. */
    get upperFloor(): number | undefined;
    /** Its buildings in groups, for a list: the name, how many, the layer, and if this library only guesses their shape. */
    countBuildings(): (Kind & {
        count: number;
        mod?: string;
        color?: string;
    })[];
    /** The buildings that stick out of a designer. Its middle is the middle of the factory's space, and its floor is at the height 0. */
    outside(designer: DesignerName | Vec3): Building[];
    /**
     * The factory as plain data, without classes: all buildings, also those of its parts. A factory without a designer gets the smallest one that is large
     * enough, or as many foundations as it needs.
     */
    toData(): FactoryData;
    /**
     * The two files of a blueprint for the game. With a designer, it throws a FitError if something sticks out of it, and the error has a list of that. Without
     * one, the factory can have any size. original is the .sbp file that the factory is from: what this library does not know stays as it is there.
     */
    writeBlueprint({ designer, original }?: WriteOptions): BlueprintFiles;
}`},{module:`factory`,name:`FitError`,kind:`class`,text:`The error for a factory that does not fit in its Blueprint Designer. You can show the message to the person.`,code:`class FitError extends BlueprintError {
    /** The buildings that stick out. */
    readonly outside: Building[];
    constructor(message: string, 
    /** The buildings that stick out. */
    outside: Building[]);
}`},{module:`factory`,name:`DesignerName`,kind:`type`,text:`The mark of a Blueprint Designer.`,code:`type DesignerName = keyof typeof SIZES;`},{module:`factory`,name:`FactoryOptions`,kind:`interface`,text:"What `new Factory` takes.",code:`interface FactoryOptions {
    name?: string;
    description?: string;
    /** The color of the icon, as #rrggbb. */
    color?: string;
    /** The number of the icon in the game. */
    icon?: number;
    /** Buildings and machines, or their plain data. */
    buildings?: readonly BuildingData[];
    parts?: readonly FactoryPart[];
    /** The Blueprint Designer of its file. A new factory has none. */
    designer?: Vec3;
    /** What its own buildings cost as its file says, without the parts. Without it, the factory adds up what they cost. */
    cost?: Cost;
    gameBuild?: number;
}`},{module:`factory`,name:`FactoryPart`,kind:`interface`,text:`A factory that is a part of another factory, with its place.`,code:`interface FactoryPart {
    /** Each part has another one, without a slash. The buildings in it get the id of the part and a slash before their own. */
    id: string;
    factory: Factory;
    /** Where its middle stands. */
    at?: Vec3;
    /** Quarter turns, as in the models. */
    turns?: number;
}`},{module:`factory`,name:`WriteOptions`,kind:`interface`,text:"How `factory.writeBlueprint` writes the files.",code:`interface WriteOptions {
    /** Check that it fits in this designer. Without it, the factory can have any size. */
    designer?: DesignerName | Vec3;
    /** The content of the .sbp file that the factory is from. */
    original?: ArrayBuffer;
}`},{module:`factory`,name:`Layout`,kind:`class`,text:"Where the belts and the pipes of a factory go: its lanes, the ways through it, and what stands in something else. All ids are those of the buildings of `factory.flat`.",code:`class Layout extends Results {
    /** The belts and the pipes that go straight through the factory, one for each opening. */
    get lanes(): Lane[];
    /** The lanes of other openings than those that the analysis finds, such as with names of your own. Their end is what counts. */
    lanesAt(ports: FactoryPort[]): Lane[];
    /** Where a pipe can go through the factory to the next row or floor, by the id of its opening. */
    get through(): Map<string, Through>;
    /**
     * The parts of each pipe of a lane, in the direction of the fluid, by the id of the pipe. In a stack, a pipe can also join the copies inside, and then
     * some pipes go the other way. taps are the places where that is (Stack.taps). There is no answer for pipes in a loop.
     */
    pipeRuns(lane: Lane, taps: Tap[], itemAt?: (port: FactoryPort) => Item | undefined): Map<string, PipeRun[]> | undefined;
    /**
     * The flows if other items come in: itemAt tells which one at each opening. The file does not say that for a machine with more than one belt, thus
     * \`analysis\` takes the first item of each opening. Without an answer of itemAt, the belts of such a machine are not in the list.
     */
    flowsWith(itemAt: (port: FactoryPort) => Item | undefined): Map<string, Flow>;
    /** Where its belts, lifts, pipes, splitters and junctions are. Put lines of your own beside them, and \`clashes\` finds if they fit. */
    get lines(): Lines;
    /** Belts, lifts and pipes that stand in each other, so that nobody can build them. */
    get clashes(): Clash[];
    /** The numbers as plates for a model. */
    get plates(): Plate[];
}`},{module:`factory`,name:`Network`,kind:`class`,text:`Nodes and the connections between them. A factory has separate networks for belts, pipes and power lines.`,code:`class Network {
    readonly nodes: ReadonlyMap<string, NetworkNode>;
    readonly links: readonly Link[];
    readonly inputs: readonly {
        to: string;
        item: Item;
    }[];
    readonly outputs: readonly {
        from: string;
        item: Item;
    }[];
    /** It throws an error if a connection has an end that is not one of the nodes. */
    constructor({ nodes, links, inputs, outputs }: NetworkOptions);
    /** The connections that bring something to a node. */
    into(id: string): Link[];
    /** The connections that take something away from a node. */
    outOf(id: string): Link[];
    /** The nodes that are connected with each other, also through others. For power, each group is one power grid. */
    get groups(): NetworkNode[][];
    /** How much of each node the outputs need. The net of a node is what one copy of it does. */
    solve(options?: SolveOptions): NetworkSolution;
    /**
     * The outputs that the limits hold back, and which limits do it. reached says how much of each output there is. A solution has its own shortfalls.
     * This one is for an app that solves in more than one step, and puts the results together.
     */
    shortfalls(options: SolveOptions, { reached }: Pick<NetworkSolution, "reached">): Shortfall[];
    /**
     * How many copies to build for a run, and the speed of each. clock is the highest speed that they may have: with 2 for 200%, half as many are enough.
     * have is how many copies there are: all of them work, and share the run.
     */
    static copiesFor(run: number, options?: {
        clock?: number;
        have?: number;
    }): {
        copies: number;
        speed: number;
    };
}`},{module:`factory`,name:`NetworkSolution`,kind:`class`,text:"The result of `Network.solve`: how much of each node the network needs, and what each connection carries.",code:`class NetworkSolution {
    /** How much of each node works, by its id: 1.5 is one and a half copies. */
    readonly runs: Record<string, number>;
    /** What each connection carries in a minute, by its id. */
    readonly flows: Record<string, number>;
    /** What each node takes from outside the network, by its id. */
    readonly needs: Record<string, Map<Item, number>>;
    /** What is left of each item that a node makes, by its id. */
    readonly spare: Record<string, Map<Item, number>>;
    /** The part of each output that there is, by the id of its node: 1 is all of it. */
    readonly reached: Record<string, number>;
    /** For each output with most that a limit holds back: how much it makes in a minute. */
    readonly most: Record<string, number>;
    /** For each output with a free size: the node or the cap whose clock speed or limit decides it. Without one, it makes its rate. */
    readonly grown: Record<string, string>;
    /** The outputs that the limits hold back, and which limits do it. */
    get shortfalls(): Shortfall[];
    /** How many copies of a node to build, and the speed of each. The options are those of \`Network.copiesFor\`. */
    copies(id: string, options?: {
        clock?: number;
        have?: number;
    }): {
        copies: number;
        speed: number;
    };
    /** How much goes through a cap in a minute. */
    throughCap(cap: Cap): number;
}`},{module:`factory`,name:`Cap`,kind:`interface`,text:`The maximum amount of an item that a set of connections carries together, such as all connections into one part of a factory.`,code:`interface Cap {
    id: string;
    /** In a minute. It is Infinity if there is only a \`least\`. */
    rate: number;
    /** What goes through in any case, as \`least\` of a node. */
    least?: number;
    /** The connections, by their ids. One that is here twice counts twice, as its items go through the cap two times. */
    links: string[];
    /** Also what these nodes take from outside the network, or have left of the item. */
    rest?: {
        node: string;
        item: Item;
    }[];
}`},{module:`factory`,name:`Output`,kind:`interface`,text:`The amount of an item that must remain after the connections take their share.`,code:`interface Output {
    item: Item;
    /** In a minute. */
    rate: number;
    /** As much as the limits of the plan permit, after all outputs without this have their part. If no limit holds it back, it is rate. */
    most?: boolean;
}`},{module:`factory`,name:`Link`,kind:`interface`,text:`A connection that brings an item from one node of a network to another.`,code:`interface Link {
    id: string;
    from: string;
    to: string;
    item: Item;
    /** What it brings goes in before the rest, such as water that comes back. */
    first?: boolean;
}`},{module:`factory`,name:`NetworkNode`,kind:`interface`,text:`A machine or a factory in a network, which takes or makes items or power.`,code:`interface NetworkNode {
    id: string;
    /** In a minute, or in MW for \`Item.power\`: above 0 is what it makes, and below 0 is what it needs. */
    net: ReadonlyMap<Item, number>;
    /** Its openings, if it is a factory. */
    ports?: readonly FactoryPort[];
    /** What the node is: a building, or a factory. */
    building?: Building;
    factory?: Factory;
}`},{module:`factory`,name:`NetworkOptions`,kind:`interface`,text:"What `new Network` takes.",code:`interface NetworkOptions {
    /** A factory with an id is enough: it knows its net. */
    nodes: Iterable<NetworkNode | {
        id: string;
        factory: Factory;
    }>;
    /** A power line has no direction, thus its from and its to can be the other way round. */
    links: Iterable<Link>;
    /** The nodes that get an item from outside, and those that send one there. */
    inputs?: Iterable<{
        to: string;
        item: Item;
    }>;
    outputs?: Iterable<{
        from: string;
        item: Item;
    }>;
}`},{module:`factory`,name:`NodeOptions`,kind:`interface`,text:`The requirements for one node, such as its output and its limit.`,code:`interface NodeOptions {
    /** The most copies. Without it, the network takes as many as it needs. */
    limit?: number;
    /**
     * How much it does in any case, if the limits and the other outputs permit it. What nobody needs of that is left over, and no other node makes more to
     * use it.
     */
    least?: number;
    /** Without a limit: the outputs with a free size behind it grow until it does this much. It can do more. */
    size?: number;
    /**
     * How much one copy does at the clock speed that a person set: 2 for 200%. If no limit holds the outputs with \`most\` behind it back, they get
     * the size where all copies of it are at that speed: at least one, and as many whole copies as are the nearest to what one copy of the ends needs.
     */
    full?: number;
    /** What must be left of an item after the connections took their part. */
    output?: Output;
    /** Items that also come from outside if the connections do not bring enough, such as fresh water beside water that goes around. */
    open?: Item[];
    /**
     * Items that stop it when they have no place to go, because it makes something else too. If the outputs permit, it makes no more of them than its
     * connections take: a refinery does not grow for its byproduct if another node can bring the rest of that.
     */
    stuck?: Item[];
}`},{module:`factory`,name:`SolveOptions`,kind:`interface`,text:"The requirements that `Network.solve` must meet.",code:`interface SolveOptions {
    /** By the id of the node. */
    nodes?: Readonly<Record<string, NodeOptions>>;
    caps?: Cap[];
    mixes?: Mix[];
    /** Lists of connections, by their ids, that carry only what the others can't bring. The first list carries the least. */
    last?: string[][];
}`},{module:`factory`,name:`Mix`,kind:`interface`,text:`How several sources share what one input takes: each part brings the same share of it, also when the input takes more.`,code:`interface Mix {
    /** The connections of each part, by their ids, and its share: 0.25 is a quarter. All shares together are 1. */
    parts: {
        links: string[];
        share: number;
    }[];
}`},{module:`factory`,name:`Shortfall`,kind:`interface`,text:`An output that a network does not reach, because some nodes need more copies than their limits permit.`,code:`interface Shortfall {
    /** The node with the output. */
    id: string;
    /** The nodes and the caps that hold it back, with how much of each the whole output needs. It can be the node itself. For a cap, run is what goes through it in a minute. */
    by: {
        id: string;
        run: number;
    }[];
}`},{module:`factory`,name:`Plan`,kind:`class`,text:"A design for what a person wants to build: factories at their places, the connections between them, and how much to make. Save a plan as a file with `write`\nand load it with `read`. To share a plan as a link, use `linkTo` and `fromLink`.",code:`class Plan<Data extends PlanData = PlanData> {
    name: string;
    /** All of it, as an app can change it. */
    readonly data: Data;
    /** The factories by the source of their places. Those with a file in the plan come by themselves, and an app adds its own. */
    readonly factories: Map<string, Factory>;
    constructor({ name, data }?: PlanOptions<Data>);
    get places(): Data["places"];
    get links(): Data["links"];
    /** Add a factory, or something that the app knows by its source. A factory also brings its file, thus a plan can have only one with each name. */
    add(what: Factory | string, { at, turns, output, limit, clock }?: PlaceInPlan): Data["places"][number];
    /** The factory at a place. It is undefined if the plan has only its source. */
    factoryAt({ source }: PlanPlace): Factory | undefined;
    /** The files of a blueprint as a plan has them: the .sbp file, and the .sbpcfg file if there is one. */
    static packBlueprint(name: string, sbp: ArrayBuffer | Uint8Array, sbpcfg?: ArrayBuffer | Uint8Array): PlanFile;
    /** The factory in the files of a blueprint that a plan has. It throws an error for a damaged file, as \`Factory.readBlueprint\` does. */
    static readBlueprint({ name, sbp, sbpcfg }: PlanFile): Factory;
    /** Connect two places. Without an item, it is the one that the first makes and the second needs. */
    connect(from: PlanPlace, to: PlanPlace, item?: Item): Data["links"][number];
    /** The factories and their connections, without the outputs and the limits. */
    get network(): Network;
    /** The text of a file with the plan. Without its files, it has the blueprints only by their names. */
    write({ files }?: {
        files?: boolean;
    }): string;
    /**
     * Read the text of a file. It throws a PlanError if that is not a plan. It does not look at each value: somebody can have changed the text by hand, and only
     * the app knows all that is in its plans. The items of the connections and the outputs are an Item, and what else an app has in a plan is as it is in the file.
     */
    static read<Data extends PlanData = PlanData>(text: string): Plan<Data>;
    /** A link that has the whole plan in it, after the #, which a browser never sends to a server. page is the address of the app, such as Composer. */
    linkTo(page: string, options?: {
        files?: boolean;
    }): Promise<string>;
    /** If an address has a plan in it. */
    static isLink(url: string): boolean;
    /** The plan in a link. It throws a PlanError if a part of the link is gone. */
    static fromLink<Data extends PlanData = PlanData>(url: string): Promise<Plan<Data>>;
}`},{module:`factory`,name:`PlanError`,kind:`class`,text:`The error for a text or a link that is not a plan, or that is not complete.`,code:`class PlanError extends Error {
    name: string;
}`},{module:`factory`,name:`PlaceInPlan`,kind:`type`,text:"Where `plan.add` puts a factory, and how much of it to build.",code:`type PlaceInPlan = Partial<Omit<PlanPlace, "id" | "source">>;`},{module:`factory`,name:`PlanData`,kind:`interface`,text:"The contents of a plan, as plain data. An app can add its own fields to the plan, its places and its connections, and a `Plan` keeps them. In a file, the\nkey of an item represents it, such as `Desc_IronPlate`.",code:`interface PlanData {
    places: PlanPlace[];
    links: PlanLink[];
    /** The blueprints that are not part of the app. */
    files?: PlanFile[];
}`},{module:`factory`,name:`PlanFile`,kind:`interface`,text:"The two files of a blueprint as a plan has them: with the name, and as text in base64, because a plan is a JSON file. `BlueprintFiles` has their bytes.",code:`interface PlanFile {
    name: string;
    /** The content of the .sbp file. */
    sbp: string;
    /** The content of the .sbpcfg file. A blueprint without it has no description and no icon. */
    sbpcfg?: string;
}`},{module:`factory`,name:`PlanLink`,kind:`interface`,text:`A connection in a plan.`,code:`interface PlanLink {
    id: string;
    from: string;
    /** The id of the output. It is empty if nobody chose one. */
    fromPort: string;
    to: string;
    toPort: string;
    item: Item;
}`},{module:`factory`,name:`PlanOptions`,kind:`interface`,text:"What `new Plan` takes.",code:`interface PlanOptions<Data extends PlanData> {
    name?: string;
    data?: Data;
}`},{module:`factory`,name:`PlanPlace`,kind:`interface`,text:`A factory in a plan.`,code:`interface PlanPlace {
    id: string;
    /** What stands there. The source of a factory with a file in the plan is "file:" and its name. All others belong to the app, such as an example that it has. */
    source: string;
    /** The middle of its first copy on the ground, and its height, in meters. */
    at: Vec3;
    /** Quarter turns, from 0 to 3. */
    turns: number;
    /** What must be left of an item in a minute, after the connections took their part. most is as much as the limits permit. */
    output?: {
        item: Item;
        rate: number;
        most?: boolean;
    };
    /** The most copies. */
    limit?: number;
    /** The highest clock speed: 1 is 100%. */
    clock?: number;
}`},{module:`factory`,name:`Item`,kind:`class`,text:"An item of the game: a part, a fluid or a gas. Each item has exactly one object, so you can compare items with `===`. Plain data, such as a file or the plan\nof an app, contains only the key of an item.",code:`class Item {
    /** The class in the game without _C, such as Desc_IronPlate. */
    readonly key: string;
    /** The item with a key. One that this library does not know, such as from a mod, has its key as the name. */
    static of(key: string): Item;
    /** The power in a network of power lines, or of generators. Its rates are in MW. */
    static readonly power: Item;
    /** The name in the game. */
    get name(): string;
    /** If it is a fluid or a gas, so that it needs a pipe. */
    get isFluid(): boolean;
    /** The points for one in an AWESOME Sink. It is 0 if the sink does not take it: a fluid, or a few items such as Uranium Waste. */
    get sinkPoints(): number;
    /** The number of its icon in the game, for the \`icon\` of a Factory. */
    get icon(): number | undefined;
    /** The unit of its rates: /min for a part, m³/min for a fluid, and MW for power. */
    get unit(): string;
    /** A rate of it as text, such as 30/min or 30 m³/min. */
    rateText(perMinute: number): string;
    /** The key, as in plain data. */
    toJSON(): string;
    /** The key, so that an item can be a part of an id. */
    toString(): string;
}`},{module:`factory`,name:`ItemMap`,kind:`class`,text:"A map from items to values, such as the rate of each item in a minute. As plain data, it is an object with the keys of the items, which `from` reads.",code:`class ItemMap<Value = number> extends Map<Item, Value> {
    static from<Value = number>(data: Readonly<Record<string, Value>>): ItemMap<Value>;
    /** A copy with another value for an item, or without the item if there is none. */
    with(item: Item, value?: Value): ItemMap<Value>;
    toJSON(): Record<string, Value>;
}`},{module:`factory`,name:`Phase`,kind:`class`,text:`A phase of Project Assembly: the Project Parts that the Space Elevator needs.`,code:`class Phase {
    /** From 1 to 5. */
    readonly number: number;
    readonly name: string;
    /** The Project Parts, and how many of each. */
    readonly needs: Readonly<ItemList>;
    /** The phases in their order. \`Phase.all[0]\` is Phase 1. */
    static readonly all: readonly Phase[];
    /** How many minutes it takes, if this many of each Project Part come in a minute. The slowest one decides. It is Infinity if one of them does not come. */
    minutesFor(rates: ReadonlyMap<Item, number>): number;
}`},{module:`factory`,name:`Recipe`,kind:`class`,text:"A recipe of the game: what a machine takes and makes. Each recipe has exactly one object, so you can compare recipes with `===`. To list the recipes that a\nmachine accepts, read `recipes` of a `Machine`.",code:`class Recipe {
    /** The class in the game without _C, such as Recipe_IronPlate. */
    readonly key: string;
    /** The recipe with a key. One that this library does not know, such as from a mod, has only a name. */
    static of(key: string): Recipe;
    /** All recipes for machines. */
    static get all(): Recipe[];
    /** The name in the game. */
    get name(): string;
    /** The type of the machine for it. It is undefined if this library does not know the recipe. */
    get machine(): MachineType | undefined;
    /** The seconds for one round. */
    get time(): number;
    /** What one round takes: each item, and how many. */
    get in(): ItemList;
    /** What one round makes. */
    get out(): ItemList;
    /** What it takes and makes in a minute at 100%. \`rates\` of a Machine has it for its clock speed. */
    get rates(): {
        in: ItemList;
        out: ItemList;
    };
    /** The power that its machine needs at 100%, in MW. */
    get consumption(): number;
    /** If it is an alternate recipe, which a player finds with a Hard Drive. */
    get isAlternate(): boolean;
    /** The key, as in plain data. */
    toJSON(): string;
    /** The key, as in a file. */
    toString(): string;
}`},{module:`factory`,name:`ItemList`,kind:`type`,text:`A list of items with a number for each, such as an amount or a rate in a minute.`,code:`type ItemList = [item: Item, amount: number][];`},{module:`factory`,name:`numberFormat`,kind:`const`,text:`Format a number as the apps show it. Small numbers have up to two digits after the point, and large numbers have none.`,code:`const numberFormat: (v: number) => string;`},{module:`factory`,name:`ExtractorType`,kind:`type`,text:`The miners, the pumps and the Resource Well Extractor, which extract a resource from a node.`,code:`type ExtractorType = "MinerMk1" | "MinerMk2" | "MinerMk3" | "WaterPump" | "OilPump" | "FrackingExtractor";`},{module:`factory`,name:`GeneratorType`,kind:`type`,text:`The buildings that make power from a fuel.`,code:`type GeneratorType = "GeneratorBiomass_Automated" | "GeneratorCoal" | "GeneratorFuel" | "GeneratorNuclear";`},{module:`factory`,name:`MachineType`,kind:`type`,text:`The machines that have a recipe, and the Resource Well Pressurizer.`,code:`type MachineType = "SmelterMk1" | "FoundryMk1" | "ConstructorMk1" | "AssemblerMk1" | "ManufacturerMk1" | "OilRefinery" | "Packager" | "Blender" | "HadronCollider" | "Converter" | "QuantumEncoder" | "FrackingSmasher";`},{module:`factory`,name:`Purity`,kind:`type`,text:`The purity of a resource node.`,code:`type Purity = keyof typeof PURITIES;`},{module:`factory`,name:`Lane`,kind:`interface`,text:`The belts or the pipes that go straight through a factory from one of its openings.`,code:`interface Lane {
    port: FactoryPort;
    /** The exact place of its opening. A port that is a splitter without a belt has only its middle. */
    at: Vec3;
    /** The ids of the belts, the lifts and the pipes in it. All of them need the same mark, because in a row they carry what the other copies use. */
    lines: Set<string>;
    /** The ids of its splitters, mergers and junctions. */
    joints: Set<string>;
    /** Where it can go on to the next copy of a row: the free end behind its last splitter, merger or junction. */
    next?: Vec3;
}`},{module:`factory`,name:`Flow`,kind:`interface`,text:`The flow through a belt, a lift or a pipe.`,code:`interface Flow {
    /** Items or m³ in a minute. In a pipe, a number below 0 goes against its path. */
    perMinute: number;
    /** The items, if the machines tell. More than one can be on a belt. */
    items: Item[];
    /** The most that it can carry. */
    most: number;
}`},{module:`factory`,name:`Setting`,kind:`interface`,text:`The settings of a machine, a generator or an extractor. If you leave out a setting, the value from the file stays.`,code:`interface Setting {
    /** One of the \`recipes\` of the machine. */
    recipe?: Recipe;
    /** What a generator burns, one of its \`fuels\`. */
    fuel?: Item;
    /** What an extractor takes from its node, one of its \`items\`. */
    item?: Item;
    /** The purity of the node of an extractor. */
    purity?: Purity;
    /** The clock speed: 1 is 100%. The game has 1% to 250%. */
    clock?: number;
    /** The number of Somersloops. */
    somersloops?: number;
}`},{module:`factory`,name:`FactoryPort`,kind:`interface`,text:`A place where a belt or a pipe comes into a factory or leaves it.`,code:`interface FactoryPort {
    /** It is the same each time for the same factory. */
    id: string;
    out: boolean;
    pipe: boolean;
    /** The place in the factory. */
    at: Vec3;
    /** The building with this opening, and the name of its end. The ids change when the game saves the factory again. */
    end: [id: string, name: string];
    /** What can go through it. A belt takes everything, thus a port that feeds a machine with two parts has both. An empty list is anything. The first one is what its belts are made for. */
    items: Item[];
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
}`},{module:`factory`,name:`Plate`,kind:`interface`,text:`The label of one building or one line of belts, with its numbers.`,code:`interface Plate {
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
}`},{module:`factory`,name:`ProblemKind`,kind:`type`,text:"- `no recipe`: a machine has no recipe, so the numbers leave it out.\n- `unknown recipe`: this library does not know the recipe.\n- `no fuel`: a generator has no fuel, so the numbers have only its power.\n- `wrong item`: an item comes to a machine whose recipe does not use it, and blocks the belt.\n- `no input`: a machine stops, because nothing brings an item that it needs.\n- `no output`: a machine stops, because its product has no place to go.\n- `too little`: a machine waits at times, because it gets too little of an item.\n- `too much`: a machine stops at times, because it makes more than the factory can use.\n- `too slow`: a belt, a lift or a pipe is too slow for what it must carry.\n- `not connected`: the factory makes an item and also needs it, but no belt or pipe brings it there.",code:`type ProblemKind = "no recipe" | "unknown recipe" | "no fuel" | "wrong item" | "no input" | "no output" | "too little" | "too much" | "too slow" | "not connected";`},{module:`factory`,name:`Through`,kind:`interface`,text:`The ways of one pipe through its factory. All places are those of the factory.`,code:`interface Through {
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
}`},{module:`factory`,name:`PipeRun`,kind:`interface`,text:"A straight part of a pipe, in the direction of the fluid. If nothing flows, `moving` is false.",code:`interface PipeRun {
    path: [Vec3, Vec3];
    moving: boolean;
}`},{module:`factory`,name:`GAME_DATA`,kind:`const`,text:`The version of the game that the recipes, the names, the costs and the unlocks of this library were checked against, and the day of that check, such as
2027-01-02.`,code:`const GAME_DATA: Readonly<{
    version: string;
    checked: string;
}>;`},{module:`factory`,name:`Unlock`,kind:`class`,text:"Something that a player unlocks: a milestone, a research in the MAM, or an alternate recipe. Each one has exactly one object, so you can compare them with\n`===`. `Unlocks` has those of one player.",code:`class Unlock {
    /** Its group and its name, such as "Tier 3 - Coal Power". For an alternate recipe, it is the key of the recipe. */
    readonly key: string;
    readonly kind: UnlockKind;
    /** The tier, such as "Tier 3", the research tree, such as "Quartz Research", or the machine of an alternate recipe, such as "Constructor". */
    readonly group: string;
    /** The name in the game, such as "Coal Power". */
    readonly name: string;
    /** All of them: the milestones by tier, then the research by tree, and then the alternate recipes by name. */
    static get all(): Unlock[];
    /** The one with a key. It throws an error if the game has none. */
    static of(key: string): Unlock;
    /** The ways to unlock a recipe or a type of building. One way is enough, and it needs all in it. It is empty for what a player has from the start. */
    static waysTo(what: Recipe | string): Unlock[][];
    /** The recipes for machines that it unlocks, alone or together with others. */
    get recipes(): Recipe[];
    /** The types of buildings that it unlocks, alone or together with others. */
    get buildings(): string[];
    /** The tier of a milestone, from 0 to 9. Only milestones have one. */
    get tier(): number | undefined;
    /** The phase in which a player can get a milestone: the first tiers, up to Tier 2, in Phase 1, and then two more in each phase. Only milestones have one. */
    get phase(): Phase | undefined;
    /** The key, as in plain data. */
    toJSON(): string;
    /** The key, as in a file. */
    toString(): string;
}`},{module:`factory`,name:`Unlocks`,kind:`class`,text:"What one player has unlocked: a `Set` of `Unlock`. `new Unlocks(Unlock.all)` has everything, and `new Unlocks()` nothing. As plain data, it is a list of keys,\nwhich `from` reads.",code:`class Unlocks extends Set<Unlock> {
    /** Read a list of keys. It leaves out what the game does not have, such as a key from another version. */
    static from(keys: Iterable<string>): Unlocks;
    /**
     * If the player can use something. A recipe needs its machine too, a machine its recipe or its fuel, and an item a recipe that makes it, if nobody finds it in
     * the world. What the library does not know, such as a recipe of a mod, counts as unlocked.
     */
    canUse(what: Unlockable): boolean;
    /** What the player still has to unlock to use something. If there is more than one way, it is the one with the least to unlock. */
    missingFor(what: Unlockable): Unlock[];
    /** The keys, as plain data. */
    toJSON(): string[];
}`},{module:`factory`,name:`Unlockable`,kind:`type`,text:`What a player can use: a machine with its recipe or its fuel, a recipe, an item, or a type of building.`,code:`type Unlockable = Machine | Recipe | Item | string;`},{module:`factory`,name:`UnlockKind`,kind:`type`,text:`How a player gets an unlock: with a milestone in the HUB, with research in the MAM, or as an alternate recipe from a Hard Drive.`,code:`type UnlockKind = "milestone" | "research" | "alternate";`},{module:`factory`,name:`Stack`,kind:`class`,text:`Arranges copies of one factory in rows, columns and floors, and finds the lines that connect them.`,code:`class Stack<P extends Opening = FactoryPort> {
    /** What it has copies of. An app that draws a factory in its own way can give only its places. */
    readonly factory: Stackable<P>;
    readonly rows: number;
    readonly columns: number;
    readonly floors: number;
    /** The rows of all floors together. The last one can be shorter. */
    readonly lines: number;
    readonly floorHeight: number;
    constructor(
    /** What it has copies of. An app that draws a factory in its own way can give only its places. */
    factory: Stackable<P>, { copies, rows, floors, at, turns, back, floorHeight, most, through }: StackOptions);
    /** If the copies of a factory can stand in more than one row. Not if an opening is at the side where the next row is. */
    static canHaveRows({ ports, space }: Stackable<Opening>): boolean;
    /** Where a copy stands. The rows fill up one after the other, and then the floors. */
    spot(copy: number): Spot;
    /** How many copies of its row use the lane of an opening in this copy: itself, and those behind it. All go through the copy at the opening of the row. */
    carries(port: P, copy: number): number;
    /**
     * The belts and the pipes between the copies of each row, from the lanes of the factory (\`lanes\` of a \`Layout\`, or \`lanesAt\` with the openings of an app). A lane that
     * does not go straight through the factory has none.
     */
    joins(lanes: (Pick<Lane, "at" | "next"> & {
        port: P;
    })[]): Join<P>[];
    /** The place of a point of a copy in the world. */
    toWorld([x, y, z]: Vec3, [column, row, floor]?: Spot): Vec3;
    /** The space of the factories and their floors, without the lines. */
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
     * Where the pipe of a copy joins the other rows and floors inside the factories, for \`pipeRuns\` of a \`Layout\`. For an output, read it the other way: the
     * items go out where copies is below 0. What it does not name goes on to the next copies of the row. Only the copy at the opening of its
     * row has any.
     */
    taps(port: P, copy: number): Tap[];
    /**
     * The lines from the openings of the stack to its rows and floors: along the rows, and up at the first row. A pipe goes through the
     * factories where it can.
     */
    get feeds(): Feed<P>[];
    /** The steps to build all lines in front of the stack in the game. Without such lines, there are none. */
    get wiringSteps(): string[];
    /** The name of its factory. */
    get name(): string;
    /**
     * Draw all copies, with the lines that join them and the floors that a player builds below them. Each belt and each pipe has the mark that it needs for all
     * copies behind it. It needs a Factory, and not only its places.
     */
    draw(model: Model): void;
}`},{module:`factory`,name:`Feed`,kind:`interface`,text:`The lines that serve one opening in a stack, in the direction of the items. If one line cannot carry everything, an opening has more than one feed.`,code:`interface Feed<P extends Opening = FactoryPort> {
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
    /** How the line in front of the stack is built: how far it is above the opening and to its side, how many rows it serves, and how many times it goes up. A feed inside the factories has none. */
    line?: {
        raise: number;
        aside: number;
        rows: number;
        up: number;
        beside?: number;
    };
    /** What the line in front of the stack needs, such as "3 splitters, 4 m above the openings, with a 4 m lift down to each row". It is empty if there is none. */
    wiring: string;
}`},{module:`factory`,name:`Gate`,kind:`interface`,text:"An opening of a stack, in world coordinates. `out` is the direction away from the factory.",code:`interface Gate {
    at: Vec3;
    out: Vec2;
    /** How many copies get their items through it. */
    copies: number;
}`},{module:`factory`,name:`Join`,kind:`interface`,text:`A belt or a pipe from one copy in a row to the copy beside it, in the direction of the items.`,code:`interface Join<P extends Opening = FactoryPort> {
    port: P;
    path: [from: Vec3, to: Vec3];
    /** The number of the first of the two copies. The other one is the next. */
    copy: number;
    /** How many copies get their items through it, or send them. */
    copies: number;
}`},{module:`factory`,name:`Opening`,kind:`type`,text:"The information that a `Stack` needs about an opening of a factory.",code:`type Opening = Pick<FactoryPort, "id" | "out" | "pipe" | "at">;`},{module:`factory`,name:`Spot`,kind:`type`,text:`The place of a copy in a stack. Columns follow the x axis of the factory, and rows follow the z axis.`,code:`type Spot = [column: number, row: number, floor: number];`},{module:`factory`,name:`StackOptions`,kind:`interface`,text:"What `new Stack` takes.",code:`interface StackOptions {
    copies: number;
    /** The most rows and floors. A stack has fewer if there are not enough copies. The columns follow from the copies. */
    rows?: number;
    floors?: number;
    /** The middle of the first copy on the ground, and its height. */
    at?: Vec3;
    /** Quarter turns. */
    turns?: number;
    /** The row uses its openings at the other end: all of them, or only those with these ids. The factory must have a lane that can go both ways there. */
    back?: boolean | readonly string[];
    /** From one floor to the next. The usual one is the height of the factory and of the floor below it, on the height grid of the game. */
    floorHeight?: number;
    /** How many copies one belt or one pipe can serve, by the id of the opening. With more copies, the stack has more lines, each for some of the rows and floors. */
    most?: Record<string, number>;
    /** The ways of its pipes through the factory (\`through\` of a \`Layout\`), by the id of the opening. With these, the copies join inside, and not in front of the stack. */
    through?: ReadonlyMap<string, Through>;
}`},{module:`factory`,name:`Stackable`,kind:`interface`,text:"The information that a `Stack` needs about a factory. A `Factory` provides all of it.",code:`interface Stackable<P extends Opening = FactoryPort> {
    ports: P[];
    /** The corners of the space that one copy takes. */
    space: {
        min: Vec3;
        max: Vec3;
    };
    /** The corners of its buildings alone, if they are smaller. */
    built?: {
        min: Vec3;
        max: Vec3;
    };
    /** The thickness of the floor below each copy, if it is not in the factory. Then the copies stand that much higher. */
    floorBelow?: number;
}`},{module:`factory`,name:`Tap`,kind:`interface`,text:"A place where the pipe of a copy connects to other copies or to the outside. `copies` is the number of copies that get their items from this copy through\nthat place. It is below 0 where the items of this copy come in.",code:`interface Tap {
    /** A place in the factory. Without one, it is the opening. */
    at?: Vec3;
    copies: number;
}`},{module:`model`,name:`pathLength`,kind:`const`,text:`How long a line through some points is.`,code:`const pathLength: (path: readonly Vec3[]) => number;`},{module:`model`,name:`LINE`,kind:`const`,text:`The dark lines on the edges of the parts, and the thin light lines of a box around a factory.`,code:`const LINE: {
    edge: THREE.LineBasicMaterial;
    frame: THREE.LineBasicMaterial;
};`},{module:`model`,name:`MARK`,kind:`const`,text:`The materials that highlight a building when a person points at it or selects it.`,code:`const MARK: {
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
    /** The floor of a factory, and its upper floor, which you can see through. */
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
};`},{module:`model`,name:`cssColor`,kind:`const`,text:"Convert a color to CSS text, such as `#c04a30`.",code:`const cssColor: (color: number) => string;`},{module:`model`,name:`machineMaterial`,kind:`const`,text:`The material of each kind of machine, in its color.`,code:`const machineMaterial: Record<MachineKind, THREE.MeshLambertMaterial>;`},{module:`model`,name:`modColor`,kind:`function`,text:`Choose a color for the buildings of a mod from its name. The color is between teal and pink, because the usual buildings are orange, yellow, green or gray.`,code:`function modColor(mod: string): number;`},{module:`model`,name:`modMaterial`,kind:`const`,text:"The material of the buildings of a mod, in the color of `modColor`.",code:`const modMaterial: (mod: string) => THREE.Material<THREE.MaterialEventMap>;`},{module:`model`,name:`MachineKind`,kind:`type`,text:`The kinds of machines that have a shape and a color of their own.`,code:`type MachineKind = "smelter" | "foundry" | "constructor" | "assembler" | "manufacturer" | "refinery" | "blender";`},{module:`model`,name:`MaterialName`,kind:`type`,text:"The name of a material in `MATERIALS`.",code:`type MaterialName = keyof typeof MATERIALS;`},{module:`model`,name:`Vec3`,kind:`type`,text:`A place, a size or a direction, in meters. y is up.`,code:`type Vec3 = [x: number, y: number, z: number];`},{module:`model`,name:`Vec2`,kind:`type`,text:`A place on the ground, in meters.`,code:`type Vec2 = [x: number, z: number];`},{module:`model`,name:`Group`,kind:`type`,text:`The group that a drawing function adds its shapes to.`,code:`type Group = THREE.Object3D;`},{module:`model`,name:`ORIGIN`,kind:`const`,text:`The place 0, 0, 0.`,code:`const ORIGIN: Vec3;`},{module:`model`,name:`Turned`,kind:`interface`,text:`A place, and a turn around the vertical axis.`,code:`interface Turned {
    /** The origin, if there is none. */
    at?: Vec3;
    /** Quarter turns. */
    turns?: number;
}`},{module:`model`,name:`Box`,kind:`interface`,text:"What `box` takes.",code:`interface Box {
    material: THREE.Material;
    size: [width: number, height: number, length: number];
    /** Its middle. */
    at: Vec3;
    /** Draw dark lines on its edges. */
    edges?: boolean;
}`},{module:`model`,name:`Cylinder`,kind:`interface`,text:"What `cylinder` takes.",code:`interface Cylinder {
    material: THREE.Material;
    radius: number;
    height: number;
    /** Its middle. */
    at: Vec3;
}`},{module:`model`,name:`Drum`,kind:`interface`,text:"What `drum` takes: an upright cylinder from one height to another.",code:`interface Drum {
    material: THREE.Material;
    radius: number;
    bottom: number;
    top: number;
    /** Its middle on the ground. */
    at: Vec2;
    /** The number of its flat sides. */
    sides?: number;
}`},{module:`model`,name:`Bar`,kind:`interface`,text:"What `bar` takes: a straight piece from one place to another.",code:`interface Bar {
    material: THREE.Material;
    from: Vec3;
    to: Vec3;
    width: number;
}`},{module:`model`,name:`Ramp`,kind:`interface`,text:"What `ramp` takes.",code:`interface Ramp {
    material: THREE.Material;
    /** The corner at which it starts. */
    at: Vec3;
    length: number;
    height: number;
    width: number;
    /** It goes down along x, and not up. */
    down?: boolean;
}`},{module:`model`,name:`Ribbon`,kind:`interface`,text:"What `ribbon` takes: a flat band along some points.",code:`interface Ribbon {
    material: THREE.Material;
    /** The points on its top. */
    points: Vec3[];
    width?: number;
    thickness?: number;
}`},{module:`model`,name:`box`,kind:`function`,text:`A box.`,code:`function box(group: Group, { size, at, material, edges }: Box): void;`},{module:`model`,name:`cylinder`,kind:`function`,text:`A cylinder that stands up.`,code:`function cylinder(group: Group, { radius, height, at, material }: Cylinder): void;`},{module:`model`,name:`drum`,kind:`function`,text:`A cylinder with flat sides, from one height to another.`,code:`function drum(group: Group, { radius, bottom, top, at: [x, z], material, sides }: Drum): void;`},{module:`model`,name:`bar`,kind:`function`,text:`A square bar between two points.`,code:`function bar(group: Group, { from, to, width, material }: Bar): void;`},{module:`model`,name:`ramp`,kind:`function`,text:`A prism that goes up along x.`,code:`function ramp(group: Group, { at, length, height, width, material, down }: Ramp): void;`},{module:`model`,name:`extrude`,kind:`function`,text:`Extend a flat shape in x and y along the z axis by a width. The middle of the width is at 0.`,code:`function extrude(group: Group, { corners, width, material, edges }: {
    corners: [x: number, y: number][];
    width: number;
    material: THREE.Material;
    edges?: boolean;
}): void;`},{module:`model`,name:`frame`,kind:`function`,text:"A box of thin lines around a space. `at` is its middle.",code:`function frame(group: Group, { size, at }: Pick<Box, "size" | "at">): THREE.LineSegments<THREE.EdgesGeometry<THREE.BoxGeometry>, THREE.LineBasicMaterial, THREE.Object3DEventMap>;`},{module:`model`,name:`groupAt`,kind:`function`,text:`Create an empty group at a place, rotated in quarter turns. The shapes that you add move and turn with the group.`,code:`function groupAt(group: Group, { at, turns }?: Turned): THREE.Group<THREE.Object3DEventMap>;`},{module:`model`,name:`chain`,kind:`function`,text:`A path of straight lines through the points.`,code:`function chain(points: Vec3[]): THREE.CurvePath<THREE.Vector3>;`},{module:`model`,name:`smooth`,kind:`function`,text:`Round the corners of a path on the ground, with a maximum radius of 2 m.`,code:`function smooth(p: Vec2[]): Vec2[];`},{module:`model`,name:`ribbon`,kind:`function`,text:`The body of a belt: a flat bar along a path.`,code:`function ribbon(group: Group, { points, material, width, thickness }: Ribbon): void;`},{module:`model`,name:`arrow`,kind:`function`,text:"A Straight Arrow, a pattern in the middle of one foundation. `at` is on the top of the foundation, and `direction` is where the arrow points.",code:`function arrow(group: Group, { at: [x, y, z], direction }?: {
    at?: Vec3;
    direction?: Direction;
}): void;`},{module:`model`,name:`block`,kind:`function`,text:`A box from one corner to the other.`,code:`function block(group: Group, { from, to, material }: {
    from: Vec3;
    to: Vec3;
    material: THREE.Material;
}): void;`},{module:`model`,name:`hypertubeRegulator`,kind:`function`,text:"A Hypertube Regulator. `axis` is the axis of the tube.",code:`function hypertubeRegulator(group: Group, { at: [x, y, z], axis }: {
    at?: Vec3;
    axis: "x" | "y";
}): void;`},{module:`model`,name:`person`,kind:`function`,text:`A person, to show the scale of a model.`,code:`function person(group: Group, { at: [x, y, z] }?: {
    at?: Vec3;
}): void;`},{module:`model`,name:`quad`,kind:`function`,text:`A flat surface between four corners, with thin lines on its edges.`,code:`function quad(group: Group, { corners, material }: {
    corners: [Vec3, Vec3, Vec3, Vec3];
    material: THREE.Material;
}): void;`},{module:`model`,name:`ring`,kind:`function`,text:'A ring around a tube. `axis` is the axis of the tube: `"x"`, `"z"`, or `"y"` for a tube that goes up.',code:`function ring(group: Group, { at: [x, y, z], axis, material }: {
    at?: Vec3;
    axis?: "x" | "y" | "z";
    material: THREE.Material;
}): void;`},{module:`model`,name:`ruler`,kind:`function`,text:"A ruler: a vertical line with a short bar at each height in `heights`.",code:`function ruler(group: Group, { at: [x, z], heights }: {
    at: Vec2;
    heights: number[];
}): void;`},{module:`model`,name:`Direction`,kind:`type`,text:`A direction on the ground: 0 is +x, 1 is +z, 2 is -x and 3 is -z.`,code:`type Direction = 0 | 1 | 2 | 3;`},{module:`model`,name:`BeltPort`,kind:`interface`,text:`A side of a splitter or a merger where a belt joins it, for beltJoint.`,code:`interface BeltPort {
    /** The direction out of the building. */
    way: Vec2;
    out: boolean;
    /** The rules of an output. An output of a Programmable Splitter can have more than one. */
    rules?: SplitterRule[];
    /** The priority of an input of a Priority Merger: 0 is low, 1 is medium and 2 is high. */
    priority?: number;
}`},{module:`model`,name:`PortLine`,kind:`interface`,text:`A belt that can go to a splitter, away from it or through it, in the direction of its items.`,code:`interface PortLine extends Pick<BeltPort, "rules" | "priority"> {
    path: Vec3[];
}`},{module:`model`,name:`SplitterRule`,kind:`type`,text:"The items that an output of a Smart Splitter lets through. `any` is the usual rule. `undefined` lets through all items without a rule on another output.",code:`type SplitterRule = "any" | "none" | "undefined" | "overflow" | "item";`},{module:`model`,name:`Model`,kind:`class`,text:"A 3D model, which holds the parts, the plates and everything that moves. The viewer passes an empty model to the `draw` method of what it shows.\nA model can have two floors. In that case, the lower and the upper parts go in separate groups (`lowerFloors` and `upperFloors`), and the viewer\ncan move the floors apart.",code:`class Model {
    readonly root: THREE.Group<THREE.Object3DEventMap>;
    readonly labels: Label[];
    /** The parts for a legend: [name, the group that it is in]. */
    readonly parts: [name: string, group: THREE.Object3D][];
    /** The boxes of thin lines around the factories. */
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
    /** Lines that split or come together, with a splitter, a merger or a junction where they meet. */
    branches(group: Group, lines: Branches): void;
    /**
     * The body of a splitter or a merger in a plan, with any ports, such as those of \`Model.portsAt\`. It does not check them. The classes of
     * satisfactory-engine/factory, such as SmartSplitter, make only what the game has. at is the middle of its bottom.
     */
    beltJoint(group: Group, joint?: {
        at?: Vec3;
        ports?: BeltPort[];
    }): void;
    /**
     * The ports of a splitter or a merger where lines meet, for \`beltJoint\`. A line that starts there with rules, or that ends there with a priority, gives them
     * to its port. The sides without a line have their port too. merges says which of the two it is, because the lines alone do not: with one line in and one
     * out, it can be both.
     */
    static portsAt(at: Vec3, lines: PortLine[], options: {
        merges: boolean;
    }): BeltPort[];
    /** The items of many belts or lifts as one part, which is much faster to draw than one part for each item. most is the limit for all belts together. */
    flow(group: Group, paths: Vec3[][], most?: number): void;
    /** A lift to the upper floor. It gets longer when the floors move apart. */
    floorLift(group: Group, { at: [x, z], down, bottom, to, ...style }: FloorLift): void;
    /** A power line from the lower floor to the upper one. It gets longer when the floors move apart. */
    floorWire(group: Group, wire: {
        from: Vec3;
        to: Vec3;
    }): void;
    /** A lift that does not change. */
    lift(group: Group, lift: PlainLift): void;
    /** A person that rides through a tube. once is true if the person does not come back. */
    rider(group: Group, points: Vec3[], once?: boolean): void;
    /** A box of thin lines around a factory. */
    addFrame(f: THREE.Object3D): void;
    /** A plate with a text that points to a place. \`sub\` is a second line in smaller letters. */
    label(text: string, p: Vec3, { sub, floor, lane, out, color, stamp, tall, dark }?: LabelStyle): void;
    /** Take all plates away, so that a page can put others in their place. */
    clearLabels(): void;
    /** Give a factory in the model a plate with its name. */
    nameStamp(group: Group, stamp: NameStamp): void;
    /** The viewer calls this when the model is complete, because the plates need the final places of the groups. */
    finish(): void;
    /** Free the memory of the graphics card. The viewer calls this when it shows something else. */
    dispose(): void;
    /** Move the items, the lifts and the riders to their places. time is in seconds, and gap is the space between the floors. */
    pose(time: number, gap: number): void;
}`},{module:`model`,name:`BeltStyle`,kind:`interface`,text:`How to draw a belt.`,code:`interface BeltStyle {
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
}`},{module:`model`,name:`Label`,kind:`interface`,text:`A plate with a text. The plate is an HTML element on top of the picture, and the viewer places it where it does not cover other plates.`,code:`interface Label {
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
     * The plate of a whole factory or of a building: its size on the ground, and how many the model has with this name. The plates with a lower rank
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
}`},{module:`model`,name:`LabelStyle`,kind:`interface`,text:`How to draw a label.`,code:`interface LabelStyle {
    sub?: string;
    floor?: number;
    lane?: boolean;
    out?: boolean;
    color?: string;
    stamp?: Label["stamp"];
    tall?: boolean;
    /** A dark plate, also for a stamp. */
    dark?: boolean;
}`},{module:`model`,name:`NameStamp`,kind:`interface`,text:`The plate with the name of a factory.`,code:`interface NameStamp {
    name: string;
    /** The middle of its top, in its group. */
    at: Vec3;
    /** Its size on the ground. */
    size: number;
}`},{module:`model`,name:`PipeStyle`,kind:`interface`,text:`How to draw a pipe.`,code:`interface PipeStyle {
    /** The mark of the pipe, 1 or 2. It sets the color. A function says it for each pipe of a list. */
    mark?: number | ((pipe: number) => number);
    /** Small arrows on its top show the way of the fluid, from the first point to the last, because a pipe has no items on it. A function says it for each pipe of a list. */
    arrows?: boolean | ((pipe: number) => boolean);
}`},{module:`model`,name:`Viewer`,kind:`class`,text:`Shows a model in an element of your page. A person turns the model with the mouse or one finger, and moves and zooms it with two fingers.`,code:`class Viewer {
    constructor(element: HTMLElement, options?: ViewerOptions);
    /** Draw a factory, or a model of your own, and show it. It replaces the one before it. */
    show(what: Drawable, options?: ShowOptions): void;
    /** Mark the building that a person points at, or the one that they chose. Without a building, the mark goes away. */
    mark(how: "hover" | "chosen", building?: Building): void;
    /** Look at the parts again after a group in the model was hidden or shown. */
    refresh(): void;
    /** The line from the camera through a point of the window, to find what is there. */
    ray(x: number, y: number): THREE.Ray;
}`},{module:`model`,name:`along`,kind:`const`,text:"Calculate how far along its free space something is in a view, from 0 at the start to 1 at the end. `at` is where it starts, `size` is its length, and\n`room` is the length of the view. If you keep this value when the view gets smaller, the thing stays in sight.",code:`const along: (at: number, size: number, room: number) => number;`},{module:`model`,name:`Camera`,kind:`interface`,text:`Where the camera is: its two angles, its distance, and the point that it looks at.`,code:`interface Camera {
    /** The direction around the model, in radians. At 0, the camera is at the side where z is positive. */
    azimuth: number;
    /** The angle above the ground, in radians. */
    elevation: number;
    /** The distance to the target, in meters. */
    distance: number;
    /** The point that it looks at. If both floors show, the viewer adds half of the space between them to its height. */
    target: Vec3;
}`},{module:`model`,name:`Drawable`,kind:`interface`,text:"What a `Viewer` can show: a `Factory`, a `Stack`, a building, or any object of your own with a name and a `draw` method.",code:`interface Drawable {
    name: string;
    /**
     * Draw it in an empty model. The viewer uses what \`factory.draw\` returns: the size that the camera must fit, and the functions that find and mark a
     * building. Your own method can return some of these, or nothing. Without a size, the viewer measures the model.
     */
    draw(model: Model): Partial<Pick<Drawn, "size" | "pick" | "mark">> | THREE.Object3D | void;
}`},{module:`model`,name:`Floors`,kind:`type`,text:`How to show the two floors of a model: moved apart, as they are, or only one of them.`,code:`type Floors = "split" | "built" | "lower" | "upper";`},{module:`model`,name:`PointerAt`,kind:`interface`,text:`A place in the picture.`,code:`interface PointerAt {
    /** The building that is there. */
    building?: Building;
    /** The line from the camera through this place, to find something else that is there. */
    ray: THREE.Ray;
    /** The place in the box of the viewer, in pixels. */
    x: number;
    y: number;
}`},{module:`model`,name:`ShowOptions`,kind:`interface`,text:"How `viewer.show` shows a model. Everything in it is optional.",code:`interface ShowOptions {
    /** The camera to start with. The viewer works out what you leave out, so that the whole model fits. */
    camera?: Partial<Camera>;
    /** The same key is the same model with a different setting: the camera then stays where the person put it. Without it, this is the name. */
    key?: string;
    /** What the model shows, for a screen reader. Without it, this is "3D model of" and the name. */
    label?: string;
    /** Only for a model with two floors, such as one from \`factory.drawCopy\`. */
    floors?: Floors;
    /** Hide the plates of the lower floor, because the upper one covers it. */
    hideLower?: boolean;
    /** How much wider than high the model is. A narrow view then moves the camera back. */
    wide?: number;
    /** How much farther the camera goes if a new size of the same model does not fit. */
    spare?: number;
    /** What stays in sight when a panel makes the view smaller (see \`frame\`), such as the part that the person chose. Without it, the middle of the view. */
    focus?(): THREE.Box3 | undefined;
    /** Where the light comes from. */
    sun?: [number, number, number];
}`},{module:`model`,name:`ViewerOptions`,kind:`interface`,text:"What `new Viewer` takes: the buttons of the page, and what to call when a person does something.",code:`interface ViewerOptions {
    /** An element with buttons that control the view. Each has data-a: top, reset, labels or heights. The button for the labels can have its two texts in data-show and data-hide. */
    controls?: HTMLElement;
    /** The parts that a person can see now, and how many of each. */
    onParts?(parts: Map<string, number>): void;
    /**
     * A press on the model, before the viewer uses it to turn the model. If this returns true, the page uses the press itself, such as to
     * move a part. The page then listens to the pointer until the person lets go.
     */
    onPress?(e: PointerEvent, ray: THREE.Ray): boolean;
    /**
     * What the mouse points at, each time that this can be different. There is no building when the mouse leaves the model, or turns it. A
     * finger points at nothing.
     */
    onHover?(at: PointerAt): void;
    /** A click or a tap on the model, but not the end of a drag. */
    onClick?(at: PointerAt): void;
    /**
     * When the mouse wheel zooms. "always" is for a page where the model is the main thing. "pressed" is for a page that a person scrolls:
     * the wheel zooms after a press on the model, until the mouse leaves it. A pinch on a touchpad, or Ctrl and the wheel, always zooms.
     */
    wheel?: "always" | "pressed";
    /**
     * What gives the view its size, such as the size of the window. If this is still the same and the view gets a new size, for example because
     * a panel opens beside it, the picture keeps its zoom. It only slides, so that its middle, or the \`focus\` of the model, stays in sight.
     * It slides back when the view gets its old size again. Without this, the picture always follows the size of the view.
     */
    frame?(): string;
    /** The text for a browser that has no 3D graphics. */
    noGraphics?: string;
}`},{module:`model`,name:`beltParts`,kind:`function`,text:`Split the points of a belt into level parts and lifts. Each part that goes straight up or down becomes a lift.`,code:`function beltParts(points: Vec3[]): BeltParts;`},{module:`model`,name:`cornersOf`,kind:`function`,text:`Reduce a path to its ends, its corners and its lifts. Each part of the path must follow the x, y or z axis.`,code:`function cornersOf(path: Vec3[]): Vec3[];`},{module:`model`,name:`BeltParts`,kind:`interface`,text:`The parts of a belt: those that are level, and the lifts between them.`,code:`interface BeltParts {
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
}`},{module:`model`,name:`Branches`,kind:`interface`,text:"Lines that split or merge, such as the feeds of a `Stack`.",code:`interface Branches extends Pick<PipeStyle, "arrows"> {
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
}`},{module:`model`,name:`merge`,kind:`function`,text:`Join all parts of a group that share a material into one part. This lets a model with hundreds of buildings draw fast.
Use this function only for a group in which nothing moves.`,code:`function merge(group: THREE.Object3D): void;`},{module:`model`,name:`repeat`,kind:`function`,text:`Draw a shape at many places without a copy for each place. Hundreds of factories then draw as fast as one.
The parts of the shape must not move. The new parts share the geometry of the shape.`,code:`function repeat(group: THREE.Object3D, shape: THREE.Object3D, places: Vec3[]): void;`},{module:`blueprint`,name:`Save`,kind:`class`,text:"A save file of the game (`.sav`). It contains the name of the session and the blueprint categories of the build menu.",code:`class Save {
    /** The name of the session. The game has a folder with this name for the blueprints. */
    readonly session: string;
    /** When the game saved it, in milliseconds since 1970. */
    readonly saved: number;
    /**
     * Read a save. It throws a SaveError if it is not one. For only the session and the time, the first megabyte of the file is enough, unless it has very many
     * mods.
     */
    static read(file: ArrayBuffer): Save;
    /**
     * The categories of the blueprints, in the order of the build menu. A save from before Update 7 has none. This needs the complete file, and throws a SaveError
     * if it can't read them.
     */
    get categories(): Category[];
    /** Blueprints without a save: all of them in the category Undefined, in the order of their names, which is where the game puts them. */
    static ungrouped<T extends {
        name: string;
    }>(blueprints: T[]): Category<T>[];
    /**
     * Put blueprints in the categories of the save, by their names. A category without one of them is not in the result. A blueprint that the save does not know
     * goes at the end, in the same place where the game puts it.
     */
    group<T extends {
        name: string;
    }>(blueprints: T[]): Category<T>[];
}`},{module:`blueprint`,name:`SaveError`,kind:`class`,text:`The error for a file that is not a save, or that this version cannot read. You can show the message to the person.`,code:`class SaveError extends Error {
}`},{module:`blueprint`,name:`Category`,kind:`interface`,text:`A category of the build menu.`,code:`interface Category<T = string> {
    name: string;
    /** The category of the game for each blueprint that the player did not put in one. */
    none: boolean;
    subcategories: Subcategory<T>[];
}`},{module:`blueprint`,name:`Subcategory`,kind:`interface`,text:"A subcategory of the build menu, with its blueprints in the order of the game. A save has their names, and `group` puts your own blueprints there.",code:`interface Subcategory<T = string> {
    name: string;
    blueprints: T[];
}`},{module:`blueprint`,name:`BlueprintError`,kind:`class`,text:`The error for a file that is not a blueprint, or that this version cannot read. You can show the message to the person.`,code:`class BlueprintError extends Error {
}`},{module:`blueprint`,name:`BlueprintFiles`,kind:`interface`,text:`The two files of a blueprint, as the game saves them.`,code:`interface BlueprintFiles {
    /** The content of the .sbp file: the buildings. */
    sbp: Uint8Array<ArrayBuffer>;
    /** The content of the .sbpcfg file: the description, the icon and its color. */
    sbpcfg: Uint8Array<ArrayBuffer>;
}`},{module:`blueprint`,name:`fromDrop`,kind:`function`,text:"Collect the files that a person dropped on the page. Call this function inside the `drop` event, because the browser clears the list after the event.",code:`function fromDrop(data: DataTransfer): Promise<Added[]>;`},{module:`blueprint`,name:`fromInput`,kind:`const`,text:`Collect the files that a person chose in a file input, as single files or as a whole folder.`,code:`const fromInput: (list: FileList) => Added[];`},{module:`blueprint`,name:`Added`,kind:`interface`,text:`A file that a person added, with its path.`,code:`interface Added {
    /** The folders and the name, such as blueprints/My Factory/Smelter.sbp. */
    path: string;
    file: File;
}`}],ti=/(?<comment>\/\*[\s\S]*?\*\/|\/\/.*)|(?<string>"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(?<word>[A-Za-z_$][\w$]*)|(?<number>\b\d[\d.]*)/g,ni=new Set(`abstract as async await boolean break class const continue declare default else export extends false for from function get if import in interface keyof let new null number object of private readonly return string true type typeof undefined unknown void while`.split(` `));function ri(e,t){let n=[],r=0,i=(e,t,r)=>{let i=document.createElement(e);i.textContent=t;for(let[e,t]of Object.entries(r))i.setAttribute(e,t);n.push(i)};for(let{0:a,index:o,groups:s}of e.matchAll(ti)){n.push(e.slice(r,o)),r=o+a.length;let{comment:c,string:l,word:u}=s,d=u&&e[o-1]!==`.`&&!/^\??:/.test(e.slice(r))?t(u):void 0;c?i(`span`,a,{class:`t-comment`}):l?i(`span`,a,{class:`t-string`}):d?i(`a`,a,{href:d}):u&&ni.has(u)?i(`span`,a,{class:`t-keyword`}):n.push(a)}return n.push(e.slice(r)),n}function H(e,t=``){if(typeof e==`number`)return String(+e.toFixed(2));if(typeof e==`string`)return JSON.stringify(e);if(e instanceof Map)return`Map ${H(Object.fromEntries(e),t)}`;if(typeof e!=`object`||!e)return String(e);let n=Array.isArray(e),r=n?e.map(e=>H(e,t+`  `)):Object.entries(e).filter(([,e])=>e!==void 0).map(([e,n])=>`${/^[\w$]+$/.test(e)?e:JSON.stringify(e)}: ${H(n,t+`  `)}`),[i,a]=n?`[]`:`{}`;if(!r.length)return i+a;let o=r.join(`, `);return t.length+o.length<70&&!o.includes(`
`)?n?`[${o}]`:`{ ${o} }`:`${i}
${r.map(e=>`${t}  ${e},
`).join(``)}${t}${a}`}function ii(e,t,{chained:n}){let r=n?t.withChainedPower():t,i=r.draw(e);return{power:r.countBuildings().filter(e=>e.layer===`power`).map(e=>`${e.count} × ${e.name}`),"lines through a building":i.crossings().length}}function ai(e,t,{copies:n,designer:r}){let{space:i,size:a}=t,o=new N({name:`Many Iron Rods`});for(let e=0;e<n;e++)o=o.add({id:`copy ${e+1}`,factory:t,at:[(e-n/2)*a.width-i.min[0],0,0]});o.draw(e);let s=o.outside(r);for(let{position:t}of s)k(e.root,{size:[2.6,2.6,2.6],at:t,material:f.chosen});return{net:Object.fromEntries([...o.analysis.net].map(([e,t])=>[e.name,t])),openings:o.ports.length,"does not fit":s.length}}function oi(e,{fuel:t,purity:n}){let r=new j(`GeneratorCoal`);r.fuel=u.of(t);let i=new A(`MinerMk1`,{at:[24,0,0]});i.item=u.of(`Desc_OreIron`),i.purity=n;for(let t of[r,i])t.draw(e);for(let{at:t,items:n}of r.inputs){let[i,a]=r.rates.in.find(([e])=>n.includes(e));e.label(i.name,t,{sub:i.rateText(a),lane:!0})}let[[a,o]]=i.rates.out,s=`${a.name} ${a.rateText(o)}`;return e.label(i.name,i.tip,{sub:s}),e.label(r.name,r.tip,{sub:`${r.production} MW`}),{fuels:r.fuels.map(e=>e.name)}}function si(e,t,{recipe:n}){let r=t.withSettings(()=>({recipe:b.of(n)}));r.draw(e);let{idle:i}=r.analysis;for(let{position:t}of i)k(e.root,{size:[2.6,2.6,2.6],at:t,material:f.chosen});return{idle:i.length}}function ci(e,{x:t,y:n,turns:r,to:i}){let a=new P(`SmelterMk1`),o=new P(`ConstructorMk1`,{at:[t,n,24],turns:r}),[s]=a.outputs,[c]=o.inputs,l=new O(s,i===`input`?c:[t,n+1,12]);for(let t of[a,o,l])t.draw(e);for(let{name:t,tip:n}of[a,o])e.label(t,n);return e.label(`outputs[0]`,s.at,{lane:!0,out:!0}),e.label(`inputs[0]`,c.at,{lane:!0,out:!1}),{cost:l.cost?.map(([e,t])=>`${t} ${e.name}`).join(`, `)}}function li(e,t,{turned:n}){let r=t.layout.lanes.filter(({port:e})=>!e.out&&e.turns),i=n?t.withTurnedLanes(r):t;i.draw(e);let{lanes:a}=i.layout;for(let{port:t,at:n,next:r}of a)e.label(t.out?`Output`:`Input`,n,{lane:!0,out:t.out}),r&&(e.label(`next`,r),k(e.root,{size:n.map((e,t)=>Math.abs(e-r[t])+2.2),at:n.map((e,t)=>(e+r[t])/2),material:f.chosen}));return a.map(({port:e,lines:t,joints:n})=>({out:e.out,belts:t.size,joints:n.size}))}function ui(e,{type:t}){let n=new P(t);n.recipe=n.recipes[0],n.clock=1.5,n.draw(e);let{rates:r}=n,i=new Set;e.label(n.name,n.tip);for(let{at:t,way:a,out:o,pipe:s,items:c}of n.ports){let n=t.map((e,t)=>e+4*a[t]),l=s?D.materialFor(1):O.materialFor(1);h(e.root,{from:t,to:n,width:.5,material:l});let u=(o?r.out:r.in).find(e=>c.includes(e[0])&&!i.has(e));u&&i.add(u);let[d,f]=u??[];e.label(d?.name??`Not used`,n,{sub:d?.rateText(f),lane:!0,out:o})}let{size:a,consumption:o,powerShards:s,somersloopSlots:c,recipes:l,description:u}=n;return{description:u,size:a,consumption:o,powerShards:s,somersloopSlots:c,recipes:l.length}}function di(e,t,{mark:n}){let r=t.withMarks(e=>!(e instanceof D)&&n);r.draw(e);let i=({buildings:e})=>e.find(e=>e instanceof O).mark;return{before:i(t),after:i(r)}}function ea(e,t,{kind:n}){let r=t[n],i=t.buildings.filter(e=>r.nodes.has(e.id));t.with({buildings:i}).draw(e);let a=e=>{let[t,n,i]=r.nodes.get(e).building.position;return[t,n+11,i]};for(let{from:t,to:n}of r.links)h(e.root,{from:a(t),to:a(n),width:.6,material:v.primary});return{nodes:r.nodes.size,links:r.links.length,groups:r.groups.map(e=>e.length)}}function ta(e,t,{clock:n}){let r=t.withSettings(e=>e.recipe?.name===`Iron Rod`&&{clock:n});r.draw(e);let{net:i,power:a,problems:o}=r.analysis;for(let{lines:t,at:n,size:i,rank:a,wrong:o}of r.layout.plates)e.label(t[0],n,{sub:t.slice(1).join(`
`),color:o?`#e0452f`:void 0,stamp:{size:i,n:1,rank:a},dark:a>0});return{net:i,power:a,problems:o.map(({text:e})=>e)}}function na(e,t,{layer:n}){let r=N.readBlueprint(`Reinforced Iron Plates`,t),i=r.draw(e);if(n!==`all`)for(let[e,t]of Object.entries(i.layers))t.visible=e===n;return r.countBuildings().filter(e=>n===`all`||e.layer===n).map(e=>`${e.count} × ${e.name}`)}async function ra(e,t){let n=new rn({name:`Iron Rods`}),r=n.add(e,{clock:1.5}),i=n.add(t,{at:[0,0,40],output:{item:u.of(`Desc_IronRod`),rate:240}});n.connect(r,i);let a=await n.linkTo(`https://nixpulvis.com/satisfactory-composer/`),o=await rn.fromLink(a);return{link:`${a.slice(0,60)}… (${a.length} characters)`,name:o.name,places:o.places,links:o.links}}function ia(e,{phase:t,rate:n}){let{name:r,needs:i}=on.all[t-1],a=new Map(i.map(([e])=>[e,n])),o=on.all[t-1].minutesFor(a);i.forEach(([t,r],i)=>{let a=20*r/n/o;k(e.root,{size:[5,a,5],at:[i*9,a/2,0],material:v.primary,edges:!0}),e.label(t.name,[i*9,a,0],{sub:String(r)})}),e.label(r,[0,24,0],{sub:`${(o/60).toFixed(1)} hours`})}var aa=[`Desc_IronIngot`,`Desc_IronPlate`,`Desc_IronPlateReinforced`,`Desc_ModularFrame`,`Desc_ModularFrameHeavy`];function oa(e,{tier:t,research:n,alternates:r}){let i=new ln;for(let e of cn.all)({milestone:(e.tier??0)<=t,research:n,alternate:r})[e.kind]&&i.add(e);let a=b.all.filter(e=>i.canUse(e));return[...new Set(a.map(e=>e.machine))].forEach((t,n)=>{let r=a.filter(e=>e.machine===t).length;k(e.root,{size:[5,r/2,5],at:[n*8,r/4,0],material:v.primary,edges:!0}),e.label(Q(t).name,[n*8,r/2,0],{sub:String(r)})}),{recipes:`${a.length} of ${b.all.length}`,forPlastic:i.missingFor(b.of(`Recipe_Plastic`)).map(e=>e.name),gameVersion:sn.version}}var[n,r,la,ua]=[`Desc_IronIngot`,`Desc_IronRod`,`Desc_IronPlateReinforced`,`Desc_ModularFrame`].map(u.of),da=[{id:`a`,from:`Iron Ingots`,to:`Iron Rods`,item:n},{id:`b`,from:`Iron Ingots`,to:`Reinforced Iron Plates`,item:n},{id:`c`,from:`Iron Rods`,to:`Modular Frames`,item:r},{id:`d`,from:`Reinforced Iron Plates`,to:`Modular Frames`,item:la}];function eo(e,t,{rate:n,limit:r}){let i=t.map(e=>({id:e.name,factory:e})),a=new ue({nodes:i,links:da}).solve({nodes:{"Modular Frames":{output:{item:ua,rate:n}},...r&&{"Iron Ingots":{limit:r}}}}),o=0;for(let n of t){let{space:t,size:r}=n,{copies:i,speed:s}=a.copies(n.name);for(let a=0;a<i;a++)n.drawCopy(e,{at:[a*(r.width+4),0,o-t.min[2]]});e.label(`${i} × ${n.name}`,[0,r.height,o+r.length/2],{sub:`${Math.round(s*100)}%`,stamp:{size:20,n:1}}),o+=r.length+10}return{runs:a.runs,flows:a.flows,needs:a.needs[`Iron Ingots`],shortfalls:a.shortfalls}}function to(e,t,{floors:n,inside:r}){let{through:i}=t.layout;return new dr(t,{copies:n,floors:n,through:r?i:void 0}).draw(e),Object.fromEntries(i)}var U=e=>e,S=e=>({controls:{},...e}),G=-2.85,no=e=>`${Math.round(e*100)}%`,K=(e,t,n,r,i={})=>({is:`range`,label:e,value:t,min:n,max:r,...i}),q=(e,t,n)=>({is:`choice`,label:e,value:t,options:n}),J=(e,t=!1)=>({is:`check`,label:e,value:t}),ro=(...e)=>Object.fromEntries(e.map(e=>[e,b.of(e).name])),io={factory:`Builds, reads, draws and analyzes factories of any size. It also provides the items, recipes and Space Elevator phases of the game. Start with this module.`,model:`Draws shapes, belts and pipes in 3D, and provides the viewer that shows them.`,blueprint:"Collects the files that a person adds, reads the blueprint categories from a save, and defines the errors for bad files. To read or write a blueprint, call `Factory.readBlueprint` or `writeBlueprint` in the `factory` module."},ao=[{id:`view`,name:`View`,text:`Show a model that a person can turn, and respond to clicks on it.`,examples:[{id:`viewer`,title:`Show a model`,text:"A `Viewer` shows a model that a person can turn, move and zoom. `show` draws a `Factory`, a `Stack` or a single building, and sets the camera so that all of it fits. To show something else, pass an object with a `name` and a `draw` method, which gets an empty model to draw in.",controls:{},mount:function(e){let t=new N({name:`Constructor beside a power pole`,buildings:[new T(`Foundation_8x1_01`,{at:[-4,.5,0]}),new T(`Foundation_8x1_01`,{at:[4,.5,0]}),new P(`ConstructorMk1`,{at:[-4,1,0]}),new T(`PowerPoleMk1`,{at:[4,1,0]})]});new x(e).show(t)}},{id:`pick`,title:`Identify a building`,text:"Click a building to see its details. The viewer passes the building under the mouse to `onHover` and `onClick`, and `viewer.mark` highlights it. `factory.analysis.describe` returns the game's description of the building and what it does in this factory.",files:[`Iron Rods`],controls:{},mount:(e,t,n)=>function(e,t,n){let r=new x(e,{onHover:({building:e})=>r.mark(`hover`,e),onClick({building:e}){r.mark(`chosen`,e),e&&n(t.analysis.describe(e))}});r.show(t)}(e,t.factory(`Iron Rods`),n)},{id:`floors`,title:`Look between two floors`,text:"`drawCopy` adds a factory to a larger model. If the factory has an upper floor, the viewer can move the floors apart.",files:[`Reinforced Iron Plates`],controls:{floors:q(`Floors`,`split`,{split:`Apart`,built:`As built`,lower:`Lower`,upper:`Upper`})},mount:(e,t)=>function(e,t){let n=new x(e),r={name:t.name,draw(e){t.drawCopy(e)}};return({floors:e})=>(n.show(r,{floors:e}),{upperFloor:t.upperFloor})}(e,t.factory(`Reinforced Iron Plates`))}]},{id:`shapes-and-buildings`,name:`Buildings and shapes`,text:"Create anything that you can build in the game with `new`. Draw all other parts of a model with functions.",examples:[S({id:`shapes`,azimuth:G,title:`Basic shapes`,text:`All other parts consist of these shapes. Sizes are in meters, and y points up.`,draw:function(e){let t=(t,n,r)=>(e.label(t,[n*9,5,r*10]),g(e.root,{at:[n*9,0,r*10]}));k(t(`box`,0,0),{size:[4,4,4],at:[0,2,0],material:v.primary,edges:!0}),ei(t(`cylinder`,1,0),{radius:2,height:4,at:[0,2,0],material:v.steel}),se(t(`drum`,2,0),{radius:2.4,bottom:0,top:4,at:[0,0],sides:8,material:v.generator}),h(t(`bar`,3,0),{from:[-2,0,-2],to:[2,4,2],width:.6,material:v.primary}),o(t(`ramp`,4,0),{at:[-3,0,-2],length:6,height:4,width:4,material:v.concrete}),M(t(`extrude`,0,1),{corners:[[-2,0],[2,0],[2,2],[0,4],[-2,2]],width:4,material:v.extractor,edges:!0}),l(t(`ribbon`,1,1),{points:[[-3,1,-2],[0,1,-2],[0,3,3]],material:v.secondary}),y(t(`quad`,2,1),{corners:[[-2,1,-2],[2,1,-2],[2,4,2],[-2,4,2]],material:v.glass}),m(t(`frame`,3,1),{size:[5,4,5],at:[0,2,0]})}}),S({id:`materials`,azimuth:G,title:`Colors`,text:`The library exports the colors of machines, belts, pipes, other parts and mods. Use them to match your own shapes to the rest of a model.`,draw:function(e){let t=(t,n)=>n.forEach(([n,r],i)=>{k(e.root,{size:[6,2,5],at:[i*7,1,t],material:r,edges:!0}),e.label(n,[i*7,2,t])});return t(0,Object.keys(sa).map(e=>[e,sa[e]])),t(9,[1,2,3,4,5,6].map(e=>[`Belt Mk.${e}`,O.materialFor(e)])),t(18,[...[1,2].map(e=>[`Pipe Mk.${e}`,D.materialFor(e)]),[`MATERIALS.primary`,v.primary],[`MATERIALS.secondary`,v.secondary],[`MATERIALS.concrete`,v.concrete],[`MATERIALS.glass`,v.glass],[`FicsitWiremod`,c(`FicsitWiremod`)]]),{smelter:it(sa.smelter.color.getHex()),FicsitWiremod:it(V(`FicsitWiremod`))}}}),U({id:`machines`,title:`Machines`,text:"A `Machine` knows its name, size, recipes and power, and where belts and pipes connect to it. Create a machine from its class name in the game. Then draw the machine or add it to a `Factory`.",controls:{type:q(`Machine`,`OilRefinery`,{SmelterMk1:`Smelter`,ConstructorMk1:`Constructor`,AssemblerMk1:`Assembler`,FoundryMk1:`Foundry`,ManufacturerMk1:`Manufacturer`,OilRefinery:`Refinery`,Blender:`Blender`})},draw:(e,{type:t})=>ui(e,{type:t})}),U({id:`fuel`,title:`Generators and miners`,text:"Generators and extractors are machines without a recipe. A `Generator` has a `fuel`. An `Extractor`, such as a miner or a pump, has the `item` and the `purity` of its node.",controls:{fuel:q(`Fuel`,`Desc_Coal`,Object.fromEntries(new j(`GeneratorCoal`).fuels.map(({key:e,name:t})=>[e,t]))),purity:q(`Purity`,`normal`,Object.fromEntries(Object.keys(A.purities).map(e=>[e,e[0].toUpperCase()+e.slice(1)])))},draw:(e,t)=>oi(e,{...t,purity:t.purity})}),S({id:`power`,azimuth:G,title:`Power lines`,text:"A `PowerLine` connects two buildings at the same connectors as in the game.",draw:function(e){let[t,n,r,i]=[new j(`GeneratorCoal`),new j(`GeneratorFuel`,{at:[22,0,0]}),new A(`WaterPump`,{at:[50,0,-4]}),new A(`MinerMk2`,{at:[70,0,0]})],[a,o,s]=[new T(`PowerPoleMk1`,{at:[8,0,18]}),new T(`PowerPoleMk2`,{at:[35,0,18]}),new T(`PowerPoleMk3`,{at:[62,0,18]})],c=[new p(a,o),new p(o,s),new p(t,a),new p(n,o),new p(r,s),new p(i,s)],l=[t,n,r,i,a,o,s];for(let t of[...l,...c])t.draw(e);for(let{name:t,tip:n}of l)e.label(t,n)}}),S({id:`storage`,azimuth:G,title:`Storage and special buildings`,text:`This example draws containers, the AWESOME Sink, the Dimensional Depot Uploader, the HUB and the Space Elevator.`,draw:function(e){let t=[new T(`CentralStorage`),new T(`StorageContainerMk2`,{at:[9,0,0]}),new T(`IndustrialTank`,{at:[23,0,0]}),new T(`ResourceSink`,{at:[44,0,0],turns:2}),new T(`TradingPost`,{at:[64,0,0]}),new T(`SpaceElevator`,{at:[104,0,0]})];for(let n of t)n.draw(e),e.label(n.name,n.tip);return nt(e.root,{at:[4.5,0,-8]}),t.map(({name:e,size:t,description:n})=>({name:e,size:t,description:n}))}}),S({id:`trains`,title:`Trains`,text:`This example draws stations, platforms, tracks, cars and signals.`,draw:function(e){let t=[new T(`TrainStation`),new T(`TrainDockingStation`,{at:[-16,0,0]}),new T(`TrainDockingStationLiquid`,{at:[-32,0,0]}),new ae([[8,0,0],[40,0,0],[64,0,24]],{radius:24}),new T(`Locomotive`,{at:[34,.4,0]}),new T(`FreightWagon`,{at:[18,.4,0]}),new T(`RailroadPathSignal`,{at:[44,0,0]})];for(let n of t)n.draw(e),e.label(n.name,n.tip)}}),S({id:`hypertubes`,azimuth:G,title:`Hypertubes and elevators`,text:"Draw a `Hypertube` through a list of points. Then call `model.rider` to send a person through it.",draw:function(e){let t=new ne([[0,2,.7],[0,2,18],[0,14,18],[21.5,14,18]],{radius:4}),n=[t,new T(`PipeHyperStart`,{at:[0,2,0]}),new T(`HypertubeTJunction`,{at:[24,14,18]}),new T(`Elevator`,{at:[22,0,4],height:16}),new T(`ElevatorFloorStop`,{at:[22,8,4]}),new T(`Ladder`,{at:[12,0,4],height:8})];for(let t of n)t.draw(e),e.label(t.name,t.tip);e.rider(e.root,t.path.map(e=>t.toWorld(e)))}}),S({id:`details`,azimuth:G,title:`Lights, signs, beams and railings`,text:"Everything that you build is a `Building`, which knows its name, size, cost and power. The last parts in this example are functions, because they explain a model and do not exist in the build menu.",draw:function(e){let{root:t}=e;k(t,{size:[64,1,24],at:[24,-.5,4],material:v.slab,edges:!0});let n=[new T(`StreetLight`,{at:[-4,0,0]}),new T(`FloodlightWall`,{at:[6,9,0],turns:-1}),new T(`LargeFan`,{at:[14,2,0],turns:-1}),new _({size:`Large`,at:[24,3,0],turns:2,text:`Iron Rods`}),new T(`PillarBase`,{at:[36,2,0]}),new T(`FoundationPassthrough_Lift`,{at:[9,-.5,10],height:1}),new T(`FoundationPassthrough_Pipe`,{at:[14,-.5,10],height:1}),new T(`FoundationPassthrough_Hypertube`,{at:[19,-.5,10],height:1}),new T(`Railing_01`,{at:[27,0,10],turns:1}),new ie([33,.5,10],[40,4,10],{type:`Beam_Painted`})];for(let t of n)t.draw(e),e.label(t.name,t.tip);let r=(t,n,r,i=0)=>e.label(t,[n,r,i]);return i(t,{at:[46,0],heights:[0,4,8]}),r(`ruler`,46,8),nt(t,{at:[50,0,0]}),r(`person`,50,1.8),a(t,{at:[46,2,10],axis:`z`,material:v.primary}),r(`ring`,46,3.5,10),ca(t,{at:[0,0,10],direction:0}),r(`arrow`,0,0,10),Object.fromEntries(n.map(({name:e,cost:t=[],consumption:n})=>[e,{cost:t.map(([e,t])=>`${t} ${e.name}`).join(`, `),consumption:n}]))}})]},{id:`groups-of-parts`,name:`Groups`,text:`A group holds parts so that you can place, turn and copy them together. The group itself draws nothing. Pass the group to a drawing function, and the function adds its shape to that group.`,examples:[U({id:`groups`,azimuth:G,title:`Parts that belong together`,text:"`groupAt` creates an empty group at a place and rotates it in quarter turns. All parts that you add to the group move and turn with it.",controls:{count:K(`Groups`,4,1,8),turns:K(`Turn of each next one`,.5,0,2,{step:.25})},draw:function(e,{count:t,turns:n}){for(let r=0;r<t;r++){let t=g(e.root,{at:[r*12,0,0],turns:n*r});k(t,{size:[4,1,4],at:[0,.5,0],material:v.slab,edges:!0}),ei(t,{radius:.6,height:8,at:[0,5,0],material:v.steel});let i=g(t,{at:[0,9,0]});k(i,{size:[8,1,1],at:[3,0,0],material:v.primary,edges:!0}),k(i,{size:[1,3,1],at:[6.5,-2,0],material:v.dark})}}}),U({id:`repeat`,title:`Many copies`,text:"To draw hundreds of copies as fast as one, combine two functions. `merge` joins all parts of a group that share a material, and `repeat` draws one shape at many places.",controls:{count:K(`Copies`,100,1,400)},draw:function(e,{count:t}){let n=new P(`ConstructorMk1`).draw(e),r=0;n.traverse(()=>r++),ee(n);let i=Math.ceil(Math.sqrt(t)),a=Array.from({length:t},(e,t)=>[t%i*10,0,Math.floor(t/i)*12]);return function(e,t,n){if(!n.length)return;t.updateMatrixWorld(!0);let r=t.matrixWorld.clone().invert(),i=n.map(e=>new d().makeTranslation(...e));t.traverseVisible(t=>{let n=t instanceof s;if(!n&&!(t instanceof de))return;let a=r.clone().multiply(t.matrixWorld),o=t instanceof W?(e=>Array.from({length:e.count},(t,n)=>{let r=new d;return e.getMatrixAt(n,r),r}))(t).map(e=>e.premultiply(a)):[a],c=i.flatMap(e=>o.map(t=>new d().multiplyMatrices(e,t))),l=new E(new Float32Array(c.length*16),16),u;c.forEach((e,t)=>e.toArray(l.array,t*16)),n?u=new at(t.geometry,t.material,l,c.length):(u=new W(t.geometry,t.material,0),u.instanceMatrix=l,u.count=c.length),u.frustumCulled=!1,u.renderOrder=t.renderOrder,e.add(u)})}(e.root,n,a.slice(1)),{"parts of one":r,"after merge":n.children.length,"after repeat":e.root.children.length-1}}})]},{id:`belts-and-pipes`,name:`Belts and pipes`,text:`Draw belts, lifts and pipes, choose their mark, and connect them to machines.`,examples:[U({id:`join`,title:`Join two machines`,text:"A `Belt` from an output to an input finds its own path, with turns of 90° as in the game. Each end can also be a point or a building. If an end is a building, the belt uses the opening with the shortest path. If the game does not allow the path, for example because it is too steep, the constructor throws an error.",controls:{x:K(`To the side`,12,-24,24,{text:e=>`${e} m`}),y:K(`Up`,0,0,8,{text:e=>`${e} m`}),turns:K(`Quarter turns`,0,0,3),to:q(`The belt ends at`,`input`,{input:`the input`,point:`a point`})},draw:(e,{to:t,...n})=>ci(e,{...n,to:t})}),U({id:`belt`,title:`Belts and lifts`,text:"To control the path of a `Belt`, pass a list of points. Items move from the first point to the last. A `Lift` carries items straight up or down.",controls:{mark:K(`Mk.`,1,1,6),height:K(`Lift`,8,4,16,{text:e=>`${e} m`})},draw:function(e,{mark:t,height:n}){let r=[new O([[0,1,0],[12,1,0],[12,1,10]],{mark:t}),new O([[12,1+n,10],[12,1+n,18],[28,1+n,18]],{mark:t})],i=new ce({at:[12,1,10],height:n,turns:1,endTurns:2,mark:t});for(let t of[...r,i])t.draw(e);e.label(i.name,i.tip,{sub:`${i.speed}/min`})}}),U({id:`pipes`,title:`Pipes`,text:"A `Pipe` also finds its own path between two buildings, and it can go straight up. Where pipes meet, place a junction between them.",controls:{mark:K(`Mk.`,1,1,2)},draw:function(e,{mark:t}){let n=new A(`WaterPump`,{turns:2}),r=[-1,1].map(e=>new j(`GeneratorCoal`,{at:[e*14,0,46],turns:2})),i=new T(`PipelineJunction_Cross`,{at:[0,2,22]}),a=[new D(n.outputs[0],i,{mark:t}),...r.map(e=>new D(i,e,{mark:t}))],o=[n,i,...r];for(let t of[...o,...a])t.draw(e);for(let{name:t,tip:n}of o)e.label(t,n);return{speed:`${a[0].speed} m³/min`}}}),U({id:`splitters`,azimuth:.3,title:`Splitters and mergers`,text:"Each splitter and merger in the game has its own class, which accepts only the settings that the game offers. You can change `center`, `left` and `right` until the building is in a factory. Orange arrows mark inputs, and white arrows mark outputs. The signs behind the arrows show the settings.",controls:{turns:K(`Quarter turns`,0,0,3)},draw:function(e,{turns:t}){let n=[new rt({at:[0,1,0],turns:t}),new re({at:[6,1,0],turns:t}),new tt({at:[12,1,0],turns:t,left:u.of(`Desc_IronPlate`),right:`overflow`}),new oe({at:[18,1,0],turns:t,left:[u.of(`Desc_Wire`),u.of(`Desc_Cable`)],right:[`undefined`,`overflow`]}),new le({at:[24,1,0],turns:t,center:`high`,left:`medium`})];for(let t of n)t.draw(e),e.label(t.name,t.tip)}}),U({id:`speeds`,title:`Choose a belt that is fast enough`,text:"`Belt.markFor` and `Pipe.markFor` return the lowest mark that can carry a rate. `speeds` lists the rate that each mark carries.",controls:{rate:K(`Rate`,100,10,1300,{step:10,text:e=>`${e} per minute`})},draw:function(e,{rate:t}){let n=O.markFor(t),r=D.markFor(t);return n&&new O([[0,1,0],[30,1,0]],{mark:n}).draw(e),r&&new D([[0,1,6],[30,1,6]],{mark:r}).draw(e),e.label(n?`Belt Mk.${n}`:`No belt`,[15,1.7,0],{sub:`${Y(t)}/min`}),e.label(r?`Pipe Mk.${r}`:`No pipe`,[15,1.7,6],{sub:`${Y(t)} m³/min`}),{belts:O.speeds,pipes:D.speeds}}}),U({id:`marks`,title:`Upgrade belts`,text:"`withMarks` returns a new factory with faster belts, lifts or pipes. The original factory does not change.",files:[`Iron Rods`],controls:{mark:K(`Mk.`,3,1,6)},draw:(e,t,n)=>di(e,n.factory(`Iron Rods`),t)}),U({id:`clashes`,title:`Find parts that overlap`,text:"`clashes` finds belts, lifts, splitters and pipes that overlap, which nobody can build in the game. Move the upper belt until the list is empty.",controls:{height:K(`Height of the belt`,3,2,8,{step:.5,text:e=>`${e} m`})},draw:function(e,{height:t}){let n=[new O([-12,2,0],[12,2,0]),new O([0,t,-12],[0,t,12]),new D([-12,2,6],[12,2,6])],r=new N({buildings:n});r.draw(e);let{clashes:i}=r.layout;for(let{what:t,at:n}of i)k(e.root,{size:[3,3,3],at:n,material:f.chosen}),e.label(t,n,{color:`#e0452f`});return i}})]},{id:`files`,name:`Blueprint files`,text:`Read, change and write the blueprint files of the game.`,examples:[U({id:`read`,title:`Read and draw a file`,text:"`Factory.readBlueprint` reads a blueprint file, and `draw` adds the factory to a model. Each layer is a group that you can hide.",files:[`Reinforced Iron Plates`],controls:{layer:q(`Layer`,`all`,{all:`All`,...e})},draw:(e,{layer:t},n)=>na(e,n.bytes(`Reinforced Iron Plates`),{layer:t})}),U({id:`write`,title:`Create a blueprint in code`,text:"`writeBlueprint` creates the two files that the game reads. This example then reads those files again with `Factory.readBlueprint`.",controls:{copies:K(`Smelters`,3,1,4)},draw:function(e,{copies:t}){let n=Array.from({length:t},(e,n)=>{let r=8*n-4*(t-1);return[new T(`Foundation_8x1_01`,{at:[r,.5,0]}),new P(`SmelterMk1`,{at:[r,1,0],recipe:b.of(`Recipe_IngotCopper`),clock:1.5})]}).flat(),{sbp:r,sbpcfg:i}=new N({name:`Copper`,description:`Made in code`,buildings:n}).writeBlueprint({designer:`Mk.1`}),a=N.readBlueprint(`Copper`,r.buffer,i.buffer);return a.draw(e),{sbp:`${r.length} bytes`,sbpcfg:`${i.length} bytes`,cost:a.cost.map(([e,t])=>`${t} ${e.name}`)}}}),U({id:`chain`,title:`Connect power without poles`,text:"`withChainedPower` removes the power poles and runs the power lines from building to building. In the game, you must first research Upgraded Power Connectors.",files:[`Iron Rods`],controls:{chained:J(`Without poles`,!0)},draw:(e,t,n)=>ii(e,n.factory(`Iron Rods`),t)}),{id:`categories`,title:`Group blueprints as in the build menu`,text:"The game stores the blueprint categories in the save file. `Save.read` opens that file, and `group` sorts your blueprints into its categories.",files:[`My Factory`],controls:{},give:e=>function(e){let t=et.read(e),n=[`Floors`,`Logic`,`Storage`].map(e=>({name:e}));return{session:t.session,groups:t.group(n)}}(e.bytes(`My Factory`))}]},{id:`rates`,name:`Rates and power`,text:`Calculate what one machine or one factory takes, makes and consumes.`,examples:[U({id:`recipes`,title:`Recipes, power and speed`,text:`Calculate what one machine takes and makes in a minute. Change the clock speed and the Somersloops to see how the rates and the power change.`,controls:{recipe:q(`Recipe`,`Recipe_IronPlateReinforced`,ro(`Recipe_IronPlateReinforced`,`Recipe_ModularFrame`,`Recipe_Rotor`,`Recipe_Motor`)),clock:K(`Clock speed`,1,.01,2.5,{step:.01,text:no}),somersloops:K(`Somersloops`,0,0,2)},draw:function(e,{recipe:t,clock:n,somersloops:r}){let i=new P(`AssemblerMk1`);i.recipe=b.of(t),i.clock=n,i.somersloops=r,i.draw(e);let{inputs:a,outputs:o,rates:s}=i,c=(t,n)=>n.forEach(([n,r],i)=>{let{at:a,way:o,out:s}=t[i],c=a.map((e,t)=>e+10*o[t]);new O(s?[t[i],c]:[c,t[i]]).draw(e);let l=n.rateText(r);e.label(n.name,c,{sub:l,lane:!0,out:s})});return c(a,s.in),c(o,s.out),{power:`${Y(i.consumption)} MW`,powerShards:i.powerShards,somersloopSlots:i.somersloopSlots}}}),S({id:`piece`,title:`Find what goes in and out`,text:"The `analysis` of a factory follows its belts and pipes. `net` contains what goes in and out of the factory. Below 0 is what it needs, and above 0 is what it makes. To find the open ends of the belts and pipes, read `ports` of the factory.",files:[`Iron Rods`],draw:(e,t,n)=>function(e,t){t.draw(e);for(let{at:n,out:r,items:i}of t.ports)e.label(r?`Output`:`Input`,n,{sub:i.map(e=>e.name).join(` or `),lane:!0,out:r});let{min:n,max:r}=t.space;m(e.root,{size:r.map((e,t)=>e-n[t]),at:r.map((e,t)=>(e+n[t])/2)});let{net:i}=t.analysis;return Object.fromEntries([...i].map(([e,t])=>[e.name,t]))}(e,n.factory(`Iron Rods`))}),U({id:`problems`,azimuth:G,title:`Ask what one building does`,text:"`analysis.of` returns what one building does: what a machine takes and makes, its efficiency, or the flow on a belt. `problems` lists what is wrong in the whole factory. With Copper Ingots on the belt, the Constructor cannot make Iron Rods, so both machines stop.",controls:{recipe:q(`Recipe of the Smelter`,`Recipe_IngotCopper`,ro(`Recipe_IngotCopper`,`Recipe_IngotIron`))},draw:function(e,{recipe:t}){let n=new P(`SmelterMk1`,{recipe:b.of(t)}),r=new P(`ConstructorMk1`,{at:[0,0,20],recipe:b.of(`Recipe_IronRod`),clock:2}),i=new O(n,r),a=new N({buildings:[n,r,i]});a.draw(e);let{analysis:o}=a,{out:s,efficiency:c,problems:l}=o.of(n);return{"output of the Smelter":s,"its efficiency":c,"its problems":l.map(({kind:e})=>e),"on the belt":o.of(i).flow?.perMinute,"all problems":o.problems.map(({text:e})=>e)}}}),U({id:`numbers`,title:`Find what holds a factory back`,text:"The `analysis` calculates the power and lists the `problems` of the factory, such as a machine that waits. `layout.plates` has the numbers for the model. Lower the clock speed of the Constructors that make rods, and see which machines then wait.",files:[`Reinforced Iron Plates`],controls:{clock:K(`Clock speed of the rods`,1,.1,2.5,{step:.05,text:no})},draw:(e,t,n)=>ta(e,n.factory(`Reinforced Iron Plates`),t)}),S({id:`routes`,title:`Find which machine feeds which`,text:"`routes` traces each item from one machine to the next, through all belts and splitters between them.",files:[`Reinforced Iron Plates`],draw:(e,t,n)=>function(e,t){let n=t.machines;t.with({buildings:n}).draw(e);let r=({position:[e,t,n]})=>[e,t+13,n],i=t.analysis.routes.filter(e=>e.from&&e.to);for(let{from:t,to:n,item:a}of i){let[i,o]=[r(t),r(n)];h(e.root,{from:i,to:o,width:.6,material:v.primary}),e.label(a.name,i.map((e,t)=>(e+o[t])/2))}return i.map(({item:e})=>e.name)}(e,n.factory(`Reinforced Iron Plates`))}),U({id:`idle`,azimuth:.7,title:`Find belts that carry nothing`,text:"A Refinery that makes only a fluid needs no belt at its output. `idle` finds such belts, and this example marks them in the model.",files:[`Plastic`],controls:{recipe:q(`Recipe`,`Recipe_ResidualFuel`,ro(`Recipe_ResidualFuel`,`Recipe_Plastic`))},draw:(e,t,n)=>si(e,n.factory(`Plastic`),t)}),S({id:`sink`,azimuth:G,title:`Points in the AWESOME Sink`,text:"An `Item` knows its name, its unit, and the points that it earns in the AWESOME Sink.",draw:function(e){aa.map(u.of).forEach(({name:t,sinkPoints:n},r)=>{let i=3*Math.log10(n+1);k(e.root,{size:[5,i,5],at:[r*7,i/2,0],material:v.primary,edges:!0}),e.label(t,[r*7,i,0],{sub:`${n} points`})})}}),U({id:`phases`,azimuth:G,title:`Phases of the Space Elevator`,text:"`Phase.all` lists the phases in order. `needs` lists the parts of one phase, and `minutesFor` calculates how long those parts take at your rates.",controls:{phase:K(`Phase`,2,1,5),rate:K(`Rate of each part`,5,1,60,{text:e=>`${e} per minute`})},draw:(e,t)=>ia(e,t)}),U({id:`unlocks`,azimuth:G,title:`What a player has unlocked`,text:"`Unlock.all` lists the milestones, the research in the MAM and the alternate recipes of the game. `Unlocks` has those of one player: `canUse` says if they can use a machine or a recipe, and `missingFor` what they still need for it. Move the tier up, and see which recipes of each machine the milestones unlock. `GAME_DATA` is the version of the game that this data was checked against.",controls:{tier:K(`Tier`,3,0,9),research:J(`All research in the MAM`,!1),alternates:J(`All alternate recipes`,!1)},draw:(e,t)=>oa(e,t)})]},{id:`factories`,name:`Factories`,text:`Combine factories, connect them, and calculate how many copies you need.`,examples:[U({id:`compose`,title:`Factories in factories`,text:"A `Factory` can contain buildings and other factories. Where the belts of two parts meet, the library joins them. A factory can have any size, but a Blueprint Designer cannot. This example marks the buildings that do not fit in the designer.",files:[`Iron Rods`],controls:{copies:K(`Copies`,3,1,8),designer:q(`Designer`,`Mk.1`,{"Mk.1":`Mk.1`,"Mk.2":`Mk.2`,"Mk.3":`Mk.3`})},draw:(e,{copies:t,designer:n},r)=>ai(e,r.factory(`Iron Rods`),{copies:t,designer:n})}),U({id:`networks`,title:`Inspect the connections`,text:"A `Network` contains nodes and the connections between them. Each factory has one network for belts, one for pipes and one for power. A node is a machine, or a whole factory inside a larger one.",files:[`Reinforced Iron Plates`],controls:{kind:q(`Network`,`belts`,{belts:`Belts`,power:`Power`})},draw:(e,{kind:t},n)=>ea(e,n.factory(`Reinforced Iron Plates`),{kind:t})}),U({id:`lanes`,title:`Connect copies side by side`,text:"A lane is a belt that goes straight through a factory, so that copies side by side connect. `lanes` lists the lanes of a factory. To bring the items in at the other end, call `withTurnedLanes`.",files:[`Iron Rods`],controls:{turned:J(`Turn the input`)},draw:(e,t,n)=>li(e,n.factory(`Iron Rods`),t)}),U({id:`stack`,title:`Rows and floors`,text:"A `Stack` arranges copies of a factory in rows and floors, and finds the belts that connect them. `draw` adds the copies and the belts to a model. `wiringSteps` returns instructions for building those belts in the game.",files:[`Iron Rods`],controls:{copies:K(`Copies`,8,1,16),rows:K(`Rows`,2,1,4),floors:K(`Floors`,2,1,3)},draw:(e,t,n)=>function(e,t,n){let r=new dr(t,n);r.draw(e);for(let n of t.ports)for(let{at:t,copies:i}of r.gates(n)){let r=`for ${i} ${i===1?`copy`:`copies`}`;e.label(n.out?`Output`:`Input`,t,{sub:r,lane:!0,out:n.out})}return r.wiringSteps}(e,n.factory(`Iron Rods`),t)}),U({id:`through`,title:`Run pipes through the floors`,text:"`through` finds where a pipe can go straight up to the next floor. If you do not pass it to the `Stack`, the pipe goes around the copies.",files:[`Plastic`],controls:{floors:K(`Floors`,2,1,3),inside:J(`Through the copies`,!0)},draw:(e,t,n)=>to(e,n.factory(`Plastic`),t)}),U({id:`solve`,title:`Calculate how many copies you need`,text:"Set the output that you want, and call `solve` on a `Network`. In the solution, `copies` returns how many copies of each factory you need. If a limit prevents that output, `shortfalls` reports which one.",files:[`Iron Ingots`,`Iron Rods`,`Reinforced Iron Plates`,`Modular Frames`],controls:{rate:K(`Modular Frames`,6,2,12,{text:e=>`${e}/min`}),limit:K(`Most copies of Iron Ingots`,0,0,4,{text:e=>e?String(e):`No limit`})},draw:(e,t,n)=>eo(e,[`Iron Ingots`,`Iron Rods`,`Reinforced Iron Plates`,`Modular Frames`].map(n.factory),t)}),{id:`plan`,title:`Share a plan as a link`,text:"A `Plan` describes what a person wants to build: the factories and their places, the connections, and how much to make. `linkTo` stores the whole plan in a link that opens in Satisfactory Composer. To save the plan as a file, call `write`.",files:[`Iron Ingots`,`Iron Rods`],controls:{},give:e=>ra(e.factory(`Iron Ingots`),e.factory(`Iron Rods`))}]}],oo=new URL(`Iron Ingots-hq_1VJK1.sbp`,import.meta.url).href,so=new URL(`Reinforced Iron Plates-DucVH9GE.sbp`,import.meta.url).href,co=new URL(`Modular Frames-C7vsqD31.sbp`,import.meta.url).href,lo=new URL(`Plastic-CAhiJ4Z4.sbp`,import.meta.url).href,uo={"Iron Ingots":oo,"Reinforced Iron Plates":so,"Iron Rods":new URL(`Iron Rods-Bgl3YEvh.sbp`,import.meta.url).href,"Modular Frames":co,Plastic:lo,"My Factory":`data:application/octet-stream;base64,DQAAADwAAACAGgYAEQAAAFBlcnNpc3RlbnRfTGV2ZWwAAAAAAAsAAABNeSBGYWN0b3J5ADwAAAAAwMkwLF7fCAAoAAAAAAAAAAAAAAAFAAAAdGVzdAABAAAAAAAAAAAAAADBgyqeIiIiIgAAAgAAAAAAA4EBAAAAAAAALgoAAAAAAACBAQAAAAAAAC4KAAAAAAAAeJztVV1Kw0AQnvoX8S+CPoi+6Al6BLHVSkFLsfioEJM1LDS7YbN5yFPFC/QGHkf0VDrTtGljLWZb0IoOzLDZ2Z35Zr5JYln/8tdkHwCCSjtmoeJCVx3NfKmSK+ZK5UWwhd4TpZykqWTIlE6ghDs2akur2NW57T3UCZF6/l3UcstVPNTlmuNq9J47AQOSxxU0i6ibqIO7DfJupMmyTCQEC9ZQr4XH7rlgHlj4VHelqJ/2btSFzt1YIvOGQvEvmYibikvF0Uuxam3pfHL+6bXT2aH08d1MjTkYbcxYsC9780KGDm3nsZi0x7RsexQyJZpU8sT85CRSL6TPXVjGVUMKNlwUIpr2YJWgpj0pRPNNCYzqBXg4ngOau3RgwYDmrDktjOP4zLDotI6pST6CPtyPCPrrw6oMkyHdRYuise3NzVkQ4pYpjzOVlDVmymnN3rtKzNseF35UaF5vjecVYA7m9ZmMyWdpnYyV1iVV9L3jag/QjgAYp/mn/8a/Sd4B5TDH9w==`},es=Object.assign({"./examples/belt.ts":`import { Belt, Lift } from "satisfactory-engine/factory";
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
`,"./examples/categories.ts":`import { Save } from "satisfactory-engine/blueprint";

/** file is the content of a .sav file. */
export default function (file: ArrayBuffer) {
  const save = Save.read(file);
  const blueprints = ["Floors", "Logic", "Storage"].map((name) => ({ name }));
  return { session: save.session, groups: save.group(blueprints) };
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
`,"./examples/clashes.ts":`import { Belt, Factory, Pipe } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (model: Model, { height }: { height: number }) {
  const buildings = [
    new Belt([-12, 2, 0], [12, 2, 0]),
    new Belt([0, height, -12], [0, height, 12]),
    new Pipe([-12, 2, 6], [12, 2, 6]),
  ];
  const factory = new Factory({ buildings });
  factory.draw(model);
  const { clashes } = factory.layout;
  for (const { what, at } of clashes) {
    box(model.root, { size: [3, 3, 3], at, material: MARK.chosen });
    model.label(what, at, { color: "#e0452f" });
  }
  return clashes;
}
`,"./examples/compose.ts":`import { Factory, type DesignerName } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  rods: Factory,
  { copies, designer }: { copies: number; designer: DesignerName },
) {
  const { space, size } = rods;
  let row = new Factory({ name: "Many Iron Rods" });
  for (let i = 0; i < copies; i++)
    row = row.add({
      id: \`copy \${i + 1}\`,
      factory: rods,
      at: [(i - copies / 2) * size.width - space.min[0], 0, 0], // the belts of the copies meet, so they join
    });

  row.draw(model); // any size
  const outside = row.outside(designer);
  for (const { position } of outside)
    box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  // row.writeBlueprint({ designer }) makes the files for the game, and throws an error if it does not fit.
  return {
    net: Object.fromEntries(
      [...row.analysis.net].map(([item, rate]) => [item.name, rate]),
    ),
    openings: row.ports.length,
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
import { Viewer, type Drawable, type Floors } from "satisfactory-engine/model";

export default function (element: HTMLElement, factory: Factory) {
  const viewer = new Viewer(element);
  const copy: Drawable = {
    name: factory.name,
    draw(model) {
      factory.drawCopy(model);
    },
  };
  return ({ floors }: { floors: Floors }) => {
    viewer.show(copy, { floors }); // "split", "built", "lower" or "upper"
    return { upperFloor: factory.upperFloor };
  };
}
`,"./examples/fuel.ts":`import { Extractor, Generator, Item, type Purity } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { fuel, purity }: { fuel: string; purity: Purity },
) {
  const generator = new Generator("GeneratorCoal");
  generator.fuel = Item.of(fuel); // one of generator.fuels

  const miner = new Extractor("MinerMk1", { at: [24, 0, 0] });
  miner.item = Item.of("Desc_OreIron"); // one of miner.items
  miner.purity = purity; // of its node

  for (const machine of [generator, miner]) machine.draw(model);
  for (const { at, items } of generator.inputs) {
    // Each input takes one item here: the fuel or the water.
    const [item, perMinute] = generator.rates.in.find(([item]) => items.includes(item))!;
    model.label(item.name, at, { sub: item.rateText(perMinute), lane: true });
  }
  const [[ore, perMinute]] = miner.rates.out;
  const sub = \`\${ore.name} \${ore.rateText(perMinute)}\`;
  model.label(miner.name, miner.tip, { sub });
  model.label(generator.name, generator.tip, { sub: \`\${generator.production} MW\` });
  return { fuels: generator.fuels.map((item) => item.name) };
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
`,"./examples/hypertubes.ts":`import { Building, Hypertube } from "satisfactory-engine/factory";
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
    tube.path.map((point) => tube.toWorld(point)),
  );
}
`,"./examples/idle.ts":`import { Recipe, type Factory } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory, { recipe }: { recipe: string }) {
  const changed = factory.withSettings(() => ({ recipe: Recipe.of(recipe) })); // all machines
  changed.draw(model); // no item moves on an idle belt
  const { idle } = changed.analysis;
  for (const { position } of idle)
    box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  return { idle: idle.length };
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
  const inputs = factory.layout.lanes.filter(({ port }) => !port.out && port.turns);
  const shown = turned ? factory.withTurnedLanes(inputs) : factory;
  shown.draw(model);
  const { lanes } = shown.layout;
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
`,"./examples/machines.ts":`import { Belt, Machine, Pipe, type MachineType } from "satisfactory-engine/factory";
import { bar, type Model, type Vec3 } from "satisfactory-engine/model";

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
    const material = pipe ? Pipe.materialFor(1) : Belt.materialFor(1);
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
`,"./examples/materials.ts":`import { Belt, Pipe } from "satisfactory-engine/factory";
import {
  MATERIALS,
  box,
  cssColor,
  machineMaterial,
  modColor,
  modMaterial,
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
  const machines = Object.keys(machineMaterial) as MachineKind[];
  row(
    0,
    machines.map((kind) => [kind, machineMaterial[kind]]),
  );
  row(
    9,
    [1, 2, 3, 4, 5, 6].map((mark) => [\`Belt Mk.\${mark}\`, Belt.materialFor(mark)]),
  );
  row(18, [
    ...[1, 2].map((mark): [string, ReturnType<typeof Pipe.materialFor>] => [
      \`Pipe Mk.\${mark}\`,
      Pipe.materialFor(mark),
    ]),
    ["MATERIALS.primary", MATERIALS.primary],
    ["MATERIALS.secondary", MATERIALS.secondary],
    ["MATERIALS.concrete", MATERIALS.concrete],
    ["MATERIALS.glass", MATERIALS.glass],
    ["FicsitWiremod", modMaterial("FicsitWiremod")], // each mod has a color of its own
  ]);
  return {
    smelter: cssColor(machineMaterial.smelter.color.getHex()),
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
    (machine) => machine.recipe?.name === "Iron Rod" && { clock },
  );
  changed.draw(model);

  const { net, power, problems } = changed.analysis;
  for (const { lines, at, size, rank, wrong } of changed.layout.plates)
    model.label(lines[0], at, {
      sub: lines.slice(1).join("\\n"),
      color: wrong ? "#e0452f" : undefined,
      stamp: { size, n: 1, rank },
      dark: rank > 0,
    });
  return { net, power, problems: problems.map(({ text }) => text) };
}
`,"./examples/phases.ts":`import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { Phase } from "satisfactory-engine/factory";

export default function (model: Model, { phase, rate }: { phase: number; rate: number }) {
  const { name, needs } = Phase.all[phase - 1];
  // Here, all parts come at the same rate.
  const rates = new Map(needs.map(([item]) => [item, rate]));
  const minutes = Phase.all[phase - 1].minutesFor(rates);
  // The highest block is the part that takes the longest.
  needs.forEach(([item, count], i) => {
    const height = (20 * count) / rate / minutes;
    box(model.root, {
      size: [5, height, 5],
      at: [i * 9, height / 2, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    model.label(item.name, [i * 9, height, 0], { sub: String(count) });
  });
  model.label(name, [0, 24, 0], { sub: \`\${(minutes / 60).toFixed(1)} hours\` });
}
`,"./examples/pick.ts":`import type { Factory } from "satisfactory-engine/factory";
import { Viewer } from "satisfactory-engine/model";

export default function (
  element: HTMLElement,
  factory: Factory,
  tell: (about: object) => void,
) {
  const viewer = new Viewer(element, {
    onHover: ({ building }) => viewer.mark("hover", building),
    onClick({ building }) {
      viewer.mark("chosen", building);
      if (building) tell(factory.analysis.describe(building));
    },
  });
  viewer.show(factory);
}
`,"./examples/piece.ts":`import type { Factory } from "satisfactory-engine/factory";
import { frame, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory) {
  factory.draw(model);
  for (const { at, out, items } of factory.ports)
    model.label(out ? "Output" : "Input", at, {
      sub: items.map((item) => item.name).join(" or "),
      lane: true,
      out,
    });
  const { min, max } = factory.space;
  frame(model.root, {
    size: max.map((v, i) => v - min[i]) as Vec3,
    at: max.map((v, i) => (v + min[i]) / 2) as Vec3,
  });
  const { net } = factory.analysis;
  return Object.fromEntries([...net].map(([item, rate]) => [item.name, rate])); // in a minute: above 0 it makes the item, and below 0 it needs it
}
`,"./examples/pipes.ts":`import { Building, Extractor, Generator, Pipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { mark }: { mark: number }) {
  const pump = new Extractor("WaterPump", { turns: 2 });
  const generators = [-1, 1].map(
    (side) => new Generator("GeneratorCoal", { at: [side * 14, 0, 46], turns: 2 }),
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
`,"./examples/plan.ts":`import { Plan, Item, type Factory } from "satisfactory-engine/factory";

export default async function (ingots: Factory, rods: Factory) {
  const plan = new Plan({ name: "Iron Rods" });
  const smelters = plan.add(ingots, { clock: 1.5 });
  const constructors = plan.add(rods, {
    at: [0, 0, 40],
    output: { item: Item.of("Desc_IronRod"), rate: 240 },
  });
  plan.connect(smelters, constructors); // the item that one makes and the other needs

  // The whole plan is in the link, with the blueprint files of both factories.
  const link = await plan.linkTo("https://nixpulvis.com/satisfactory-composer/");
  const same = await Plan.fromLink(link);
  return {
    link: \`\${link.slice(0, 60)}… (\${link.length} characters)\`,
    name: same.name,
    places: same.places,
    links: same.links,
  };
}
`,"./examples/power.ts":`import { Building, Extractor, Generator, PowerLine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const [coal, fuel, pump, miner] = [
    new Generator("GeneratorCoal"),
    new Generator("GeneratorFuel", { at: [22, 0, 0] }),
    new Extractor("WaterPump", { at: [50, 0, -4] }),
    new Extractor("MinerMk2", { at: [70, 0, 0] }),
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
`,"./examples/problems.ts":`import { Belt, Factory, Machine, Recipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { recipe }: { recipe: string }) {
  const smelter = new Machine("SmelterMk1", { recipe: Recipe.of(recipe) });
  const constructor = new Machine("ConstructorMk1", {
    at: [0, 0, 20],
    recipe: Recipe.of("Recipe_IronRod"),
    clock: 2,
  });
  const belt = new Belt(smelter, constructor);
  const factory = new Factory({ buildings: [smelter, constructor, belt] });
  factory.draw(model);

  const { analysis } = factory;
  const { out, efficiency, problems } = analysis.of(smelter);
  return {
    "output of the Smelter": out, // in a minute
    "its efficiency": efficiency, // 1 is 100%
    "its problems": problems.map(({ kind }) => kind),
    "on the belt": analysis.of(belt).flow?.perMinute,
    "all problems": analysis.problems.map(({ text }) => text),
  };
}
`,"./examples/read.ts":`import { Factory, type Layer } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

/** file is the content of a .sbp file, such as from file.arrayBuffer(). */
export default function (
  model: Model,
  file: ArrayBuffer,
  { layer }: { layer: Layer | "all" },
) {
  const factory = Factory.readBlueprint("Reinforced Iron Plates", file);
  const drawn = factory.draw(model);
  if (layer !== "all")
    for (const [name, group] of Object.entries(drawn.layers))
      group.visible = name === layer;
  return factory
    .countBuildings()
    .filter((kind) => layer === "all" || kind.layer === layer)
    .map((kind) => \`\${kind.count} × \${kind.name}\`);
}
`,"./examples/recipes.ts":`import {
  Belt,
  Machine,
  Recipe,
  numberFormat,
  type BuildingPort,
  type ItemList,
} from "satisfactory-engine/factory";
import type { Model, Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  { recipe, clock, somersloops }: { recipe: string; clock: number; somersloops: number },
) {
  const assembler = new Machine("AssemblerMk1");
  assembler.recipe = Recipe.of(recipe); // one of assembler.recipes
  assembler.clock = clock;
  assembler.somersloops = somersloops;
  assembler.draw(model);

  const { inputs, outputs, rates } = assembler;
  const show = (ports: BuildingPort[], items: ItemList) =>
    items.forEach(([item, perMinute], i) => {
      const { at, way, out } = ports[i];
      const end = at.map((v, k) => v + 10 * way[k]) as Vec3;
      new Belt(out ? [ports[i], end] : [end, ports[i]]).draw(model);
      const sub = item.rateText(perMinute);
      model.label(item.name, end, { sub, lane: true, out });
    });
  show(inputs, rates.in);
  show(outputs, rates.out);
  return {
    power: \`\${numberFormat(assembler.consumption)} MW\`,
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
`,"./examples/routes.ts":`import type { Building, Factory } from "satisfactory-engine/factory";
import { MATERIALS, bar, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory) {
  const machines = factory.machines;
  factory.with({ buildings: machines }).draw(model);
  const above = ({ position: [x, y, z] }: Building): Vec3 => [x, y + 13, z];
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
`,"./examples/sink.ts":`import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { Item } from "satisfactory-engine/factory";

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
import { Network, Item, type Factory, type Link } from "satisfactory-engine/factory";

const [ingot, rod, plate, frame] = [
  "Desc_IronIngot",
  "Desc_IronRod",
  "Desc_IronPlateReinforced",
  "Desc_ModularFrame",
].map(Item.of);
const LINKS: Link[] = [
  { id: "a", from: "Iron Ingots", to: "Iron Rods", item: ingot },
  { id: "b", from: "Iron Ingots", to: "Reinforced Iron Plates", item: ingot },
  { id: "c", from: "Iron Rods", to: "Modular Frames", item: rod },
  { id: "d", from: "Reinforced Iron Plates", to: "Modular Frames", item: plate },
];

export default function (
  model: Model,
  factories: Factory[],
  { rate, limit }: { rate: number; limit: number },
) {
  const nodes = factories.map((factory) => ({ id: factory.name, factory }));
  const network = new Network({ nodes, links: LINKS });
  const solution = network.solve({
    nodes: {
      "Modular Frames": { output: { item: frame, rate } },
      ...(limit && { "Iron Ingots": { limit } }), // the most copies
    },
  });

  // One row for each factory, with as many copies as it needs.
  let z = 0;
  for (const factory of factories) {
    const { space, size } = factory;
    const { copies, speed } = solution.copies(factory.name);
    for (let n = 0; n < copies; n++)
      factory.drawCopy(model, {
        at: [n * (size.width + 4), 0, z - space.min[2]],
      });
    model.label(\`\${copies} × \${factory.name}\`, [0, size.height, z + size.length / 2], {
      sub: \`\${Math.round(speed * 100)}%\`,
      stamp: { size: 20, n: 1 },
    });
    z += size.length + 10;
  }
  return {
    runs: solution.runs,
    flows: solution.flows,
    needs: solution.needs["Iron Ingots"],
    shortfalls: solution.shortfalls,
  };
}
`,"./examples/speeds.ts":`import { Belt, Pipe, numberFormat } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { rate }: { rate: number }) {
  const belt = Belt.markFor(rate), // 0 if no belt is fast enough
    pipe = Pipe.markFor(rate);
  // prettier-ignore
  if (belt) new Belt([[0, 1, 0], [30, 1, 0]], { mark: belt }).draw(model);
  // prettier-ignore
  if (pipe) new Pipe([[0, 1, 6], [30, 1, 6]], { mark: pipe }).draw(model);
  model.label(belt ? \`Belt Mk.\${belt}\` : "No belt", [15, 1.7, 0], {
    sub: \`\${numberFormat(rate)}/min\`,
  });
  model.label(pipe ? \`Pipe Mk.\${pipe}\` : "No pipe", [15, 1.7, 6], {
    sub: \`\${numberFormat(rate)} m³/min\`,
  });
  return { belts: Belt.speeds, pipes: Pipe.speeds };
}
`,"./examples/splitters.ts":`import {
  Merger,
  PriorityMerger,
  ProgrammableSplitter,
  SmartSplitter,
  Splitter,
  Item,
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
      left: Item.of("Desc_IronPlate"),
      right: "overflow",
    }),
    new ProgrammableSplitter({
      at: [18, 1, 0],
      turns,
      left: [Item.of("Desc_Wire"), Item.of("Desc_Cable")],
      right: ["undefined", "overflow"],
    }),
    new PriorityMerger({ at: [24, 1, 0], turns, center: "high", left: "medium" }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
}
`,"./examples/stack.ts":`import { Stack, type Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  options: { copies: number; rows: number; floors: number },
) {
  const stack = new Stack(factory, options);
  stack.draw(model);

  // Where belts from outside join the stack, and how many copies each one serves.
  for (const port of factory.ports)
    for (const { at, copies } of stack.gates(port)) {
      const sub = \`for \${copies} \${copies === 1 ? "copy" : "copies"}\`;
      model.label(port.out ? "Output" : "Input", at, { sub, lane: true, out: port.out });
    }
  return stack.wiringSteps; // how to build the lines in the game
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
`,"./examples/through.ts":`import { Stack, type Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  { floors, inside }: { floors: number; inside: boolean },
) {
  // Where a pipe can go straight on to the next row or floor.
  const { through } = factory.layout;
  const stack = new Stack(factory, {
    copies: floors,
    floors,
    through: inside ? through : undefined,
  });
  stack.draw(model);
  return Object.fromEntries(through);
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
`,"./examples/unlocks.ts":`import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { GAME_DATA, Recipe, Unlock, Unlocks, kindOf } from "satisfactory-engine/factory";

export default function (
  model: Model,
  {
    tier,
    research,
    alternates,
  }: { tier: number; research: boolean; alternates: boolean },
) {
  const unlocks = new Unlocks();
  for (const unlock of Unlock.all) {
    const isUnlocked = {
      milestone: (unlock.tier ?? 0) <= tier,
      research,
      alternate: alternates,
    };
    if (isUnlocked[unlock.kind]) unlocks.add(unlock);
  }
  const recipes = Recipe.all.filter((recipe) => unlocks.canUse(recipe));
  // The height of each block is the number of recipes that the player can use.
  const machines = [...new Set(recipes.map((recipe) => recipe.machine!))];
  machines.forEach((machine, i) => {
    const count = recipes.filter((recipe) => recipe.machine === machine).length;
    box(model.root, {
      size: [5, count / 2, 5],
      at: [i * 8, count / 4, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    model.label(kindOf(machine).name, [i * 8, count / 2, 0], { sub: String(count) });
  });
  return {
    recipes: \`\${recipes.length} of \${Recipe.all.length}\`,
    forPlastic: unlocks
      .missingFor(Recipe.of("Recipe_Plastic"))
      .map((unlock) => unlock.name),
    gameVersion: GAME_DATA.version,
  };
}
`,"./examples/viewer.ts":`import { Building, Factory, Machine } from "satisfactory-engine/factory";
import { Viewer } from "satisfactory-engine/model";

export default function (element: HTMLElement) {
  const factory = new Factory({
    name: "Constructor beside a power pole",
    buildings: [
      new Building("Foundation_8x1_01", { at: [-4, 0.5, 0] }),
      new Building("Foundation_8x1_01", { at: [4, 0.5, 0] }),
      new Machine("ConstructorMk1", { at: [-4, 1, 0] }),
      new Building("PowerPoleMk1", { at: [4, 1, 0] }),
    ],
  });
  const viewer = new Viewer(element);
  viewer.show(factory);
}
`,"./examples/write.ts":`import { Building, Factory, Machine, Recipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { copies }: { copies: number }) {
  // The middle of the row is the middle of the designer.
  const buildings = Array.from({ length: copies }, (_, i) => {
    const x = 8 * i - 4 * (copies - 1);
    return [
      new Building("Foundation_8x1_01", { at: [x, 0.5, 0] }),
      new Machine("SmelterMk1", {
        at: [x, 1, 0],
        recipe: Recipe.of("Recipe_IngotCopper"),
        clock: 1.5,
      }),
    ];
  }).flat();
  const factory = new Factory({ name: "Copper", description: "Made in code", buildings });
  const { sbp, sbpcfg } = factory.writeBlueprint({ designer: "Mk.1" }); // the two files for the game

  const again = Factory.readBlueprint("Copper", sbp.buffer, sbpcfg.buffer);
  again.draw(model);
  return {
    sbp: \`\${sbp.length} bytes\`,
    sbpcfg: \`\${sbpcfg.length} bytes\`,
    cost: again.cost.map(([item, count]) => \`\${count} \${item.name}\`),
  };
}
`}),ts=({id:e})=>es[`./examples/${e}.ts`].replace(/^ *\/\/ prettier-ignore\n/gm,``).replace(/^import \{\n([^}]*?),?\n\}/gm,(e,t)=>`import { ${t.trim().replace(/\s+/g,` `)} }`).trim(),C=e=>document.getElementById(e);function X(e,t=[],n={}){let r=document.createElement(e);r.append(...typeof t==`string`?[t]:t);for(let[e,t]of Object.entries(n))r.setAttribute(e,t);return r}var ns=({module:e,name:t})=>`${e}.${t}`,rs=new Map(t.map(e=>[e.name,e])),is=e=>{let t=rs.get(e);return t&&`#${ns(t)}`},Z=(e,t=is)=>e.split("`").map((e,n)=>{if(n%2==0)return e;let r=t(e.split(`.`)[0]);return X(`code`,r?[X(`a`,e,{href:r})]:e)}),as=e=>[...e.matchAll(/import (?:type )?\{([^}]*)\} from "satisfactory-engine\/(\w+)"/g)].flatMap(([,e,t])=>e.split(`,`).map(e=>e.trim().replace(/^type /,``)).filter(Boolean).map(e=>`${t}.${e}`)),w=new Map;async function os(e){let t=new Map(await Promise.all(e.map(async e=>(w.has(e)||w.set(e,fetch(uo[e]).then(t=>t.ok?t.arrayBuffer():Promise.reject(Error(`${e} did not load.`)))),[e,await w.get(e)]))));return{bytes:e=>t.get(e),factory:e=>N.readBlueprint(e,t.get(e))}}function ss(e){let t=ts(e),n=X(`pre`,``,{class:`result`,tabindex:`0`,"aria-label":`Result`}),r=X(`div`,[X(`h4`,`Result`),n],{class:`result-part`}),i=X(`div`,``,{class:`view`}),a=X(`button`,`Reset view`,{"data-a":`reset`}),o=()=>{},s=Object.entries(e.controls).map(([e,t])=>({key:e,...function(e,t){if(e.is===`choice`){let n=X(`select`,Object.entries(e.options).map(([e,t])=>X(`option`,t,{value:e})));return n.value=e.value,n.onchange=t,{row:X(`label`,[e.label,n]),read:()=>n.value}}let n=X(`input`,``,{type:e.is===`range`?`range`:`checkbox`});if(e.is===`check`)return n.checked=e.value,n.onchange=t,{row:X(`label`,[n,e.label]),read:()=>n.checked};let{min:r,max:i,step:a=1,text:o=String}=e,s=X(`output`,o(e.value));return Object.assign(n,{min:r,max:i,step:a}),n.valueAsNumber=e.value,n.oninput=()=>{s.textContent=o(n.valueAsNumber),t()},{row:X(`label`,[e.label,n,s]),read:()=>n.valueAsNumber}}(t,()=>o())})),c=()=>Object.fromEntries(s.map(({key:e,read:t})=>[e,t()])),l=X(`div`,[...s.map(({row:e})=>e),...`draw`in e?[a]:[]],{class:`tools`}),u=e=>{r.hidden=e===void 0,n.textContent=e===void 0?``:H(e)},d=e=>{console.error(e),r.hidden=!1,n.textContent=`This example did not work. ${e instanceof Error?e.message:``}`};r.hidden=!0;let f=`give`in e?[]:[X(`div`,[i,...l.childElementCount?[l]:[]],{class:`visual`})];async function M(){let t=await os(e.files??[]);if(`give`in e)return u(await e.give(t));if(`mount`in e){let n=e.mount(i,t,u);return i.classList.remove(`bare`),n?(o=()=>u(n(c())),o()):void 0}let n=new x(i,{controls:l});i.classList.remove(`bare`);let{title:r,azimuth:a}=e,s=()=>n.show({name:r,draw:n=>u(e.draw(n,c(),t))},{camera:{azimuth:a}}),f=!1;o=()=>{f||(f=!0,requestAnimationFrame(()=>{f=!1;try{s()}catch(e){d(e)}}))},s()}return{card:X(`article`,[X(`h3`,[X(`a`,e.title,{href:`#`+e.id})]),X(`p`,Z(e.text)),X(`div`,[...f,X(`div`,[X(`pre`,[X(`code`,ri(t,is))],{class:`code`,tabindex:`0`,"aria-label":`Code`}),r],{class:`text`})],{class:f.length?`example`:`example flat`})],{id:e.id,class:`card`}),uses:as(t),start:()=>M().catch(d)}}var cs=new Map,ls=new Map,us=new IntersectionObserver(e=>{for(let{isIntersecting:t,target:n}of e)t&&(us.unobserve(n),ls.get(n)())},{rootMargin:`500px`});for(let{id:e,name:t,text:n,examples:r}of ao){let i=r.map(e=>{let{card:t,uses:n,start:r}=ss(e);for(let t of n)cs.set(t,[...cs.get(t)??[],e]);return ls.set(t,r),t});C(`examples`).append(X(`section`,[X(`h2`,t),X(`p`,Z(n)),...i],{id:e})),C(`toc`).append(X(`a`,t,{href:`#`+e,class:`top`}),...r.map(({id:e,title:t})=>X(`a`,t,{href:`#`+e})))}C(`toc`).append(X(`a`,`All names`,{href:`#reference`,class:`top`}));var ds=t.map(e=>{let{name:t,kind:n,text:r,code:i}=e,a=cs.get(ns(e))??[],[o]=r.split(/(?<=[.])\s/),s=X(`details`,[X(`summary`,[X(`code`,t),X(`span`,n,{class:`kind`}),X(`span`,Z(o,()=>void 0),{class:`first`})])],{id:ns(e),class:`name`});return s.ontoggle=()=>{s.childElementCount>1||s.append(...r?[X(`p`,Z(r))]:[],X(`pre`,[X(`code`,ri(i,e=>e===t?void 0:is(e)))],{class:`code`,tabindex:`0`,"aria-label":`Types`}),...a.length?[X(`p`,[`Examples: `,...a.flatMap(({id:e,title:t},n)=>[n?`, `:``,X(`a`,t,{href:`#`+e})])])]:[])},{entry:e,row:s}}),ec=Object.entries(io).map(([e,t])=>{let n=ds.filter(({entry:t})=>t.module===e).map(({row:e})=>e);return X(`div`,[X(`h3`,[X(`code`,`satisfactory-engine/${e}`)]),X(`p`,Z(t)),...n])});function tc(){let e=document.getElementById(decodeURIComponent(location.hash.slice(1)));e&&(e instanceof HTMLDetailsElement&&(e.open=!e.hidden||e.open),e.scrollIntoView())}C(`names`).append(...ec),C(`search`).oninput=e=>{let t=e.target.value.trim().toLowerCase();for(let{entry:e,row:n}of ds)n.hidden=!`${e.name} ${e.text} ${e.code}`.toLowerCase().includes(t);for(let e of ec)e.hidden=!e.querySelector(`details:not([hidden])`);C(`nothing`).hidden=ec.some(e=>!e.hidden)},addEventListener(`hashchange`,tc);var $=matchMedia(`(max-width: 1100px)`),nc=()=>C(`contents`).open=!$.matches;$.addEventListener(`change`,nc),nc(),C(`toc`).addEventListener(`click`,()=>$.matches&&nc()),tc();for(let e of ls.keys())us.observe(e);