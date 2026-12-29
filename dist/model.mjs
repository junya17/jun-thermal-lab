export const materials=[
['石膏ボード',.22,10,'#d8d6cd'],['高性能グラスウール',.034,1,'#f1c976'],['グラスウール',.038,1,'#f4dc9a'],['構造用合板',.13,50,'#b78a61'],['木材（仮定）',.12,50,'#a36b42'],['XPS',.028,100,'#75b7db'],['硬質ウレタン',.024,60,'#dbae69'],['セルロースファイバー',.04,2,'#aeb9b0'],['防湿フィルム',.33,100000,'#8b8fd4'],['モルタル',1.5,25,'#b8bdc3'],['コンクリート',1.6,80,'#9cabb3']];
export const layer=(i,d)=>({i,d,k:materials[i][1],mu:materials[i][2]});
export const initial=()=>({name:'木造住宅・試算',kind:'仮定値',ti:22,to:0,rhi:50,rho:75,rsi:.11,rse:.04,layers:[layer(0,12.5),layer(8,.2),layer(1,105),layer(3,9)],wood:15,woodK:.12,woodLayer:2,parts:[{name:'外壁（窓を除く）',a:100,u:.35,h:1,wall:true},{name:'天井・屋根',a:60,u:.20,h:1},{name:'床',a:60,u:.35,h:1},{name:'窓',a:20,u:1.8,h:1},{name:'玄関ドア',a:3,u:2,h:1}],bridges:[{name:'接合部',l:30,psi:.1,h:1}],floor:120,leak:60,volume:288,ach:.5,hrv:0,extraAch:0,solarA:12,g:.5,irr:250,shade:.8,internal:300,copH:3,copC:3.5,hours:8,days:30,tariff:31,rotation:35});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const n=(v,def=0)=>Number.isFinite(+v)?+v:def;
export function sat(t){return 610.94*Math.exp(17.625*t/(t+243.04))}
export function dew(t,rh){const g=Math.log(clamp(rh,.01,100)/100)+17.625*t/(243.04+t);return 243.04*g/(17.625-g)}
export function wall(s){
 const rs=s.layers.map(l=>Math.max(0,n(l.d))/1000/Math.max(.0001,n(l.k))), sd=s.layers.map(l=>Math.max(0,n(l.d))/1000*Math.max(0,n(l.mu)));
 const rsi=Math.max(0,n(s.rsi)),rse=Math.max(0,n(s.rse)),r=rsi+rse+rs.reduce((a,b)=>a+b,0),u=1/Math.max(.000001,r);
 const q=u*(s.ti-s.to),pi=sat(s.ti)*clamp(s.rhi,0,100)/100,po=sat(s.to)*clamp(s.rho,0,100)/100,sdTotal=sd.reduce((a,b)=>a+b,0);
 const points=[{name:'室内側表面',t:s.ti-q*rsi,p:pi,x:0}];let rr=rsi,zz=0,x=0;
 s.layers.forEach((l,i)=>{rr+=rs[i];zz+=sd[i];x+=Math.max(0,n(l.d));points.push({name:materials[l.i]?.[0]+' 外側',t:s.ti-q*rr,p:pi+(po-pi)*(sdTotal?zz/sdTotal:0),x})});
 // Sample within each layer too, because vapor pressure can exceed saturation between interfaces.
 let samples=[];for(let i=0;i<points.length-1;i++){let a=points[i],b=points[i+1];for(let j=0;j<=20;j++){let f=j/20,t=a.t+(b.t-a.t)*f,p=a.p+(b.p-a.p)*f;samples.push({t,p,ps:sat(t),x:a.x+(b.x-a.x)*f})}}
 points.forEach(p=>p.ps=sat(p.t));
 let idx=Math.floor(clamp(s.woodLayer,0,s.layers.length-1)),w=s.layers[idx],rw=w?r-rs[idx]+Math.max(0,w.d)/1000/Math.max(.0001,s.woodK):r,uw=1/Math.max(.000001,rw),f=clamp(s.wood/100,0,1);
 return {r,u,q,points,samples,sdTotal,uw,ue:u*(1-f)+uw*f,surface:points[0].t,woodSurface:s.ti-uw*(s.ti-s.to)*rsi,dew:dew(s.ti,s.rhi),internal:sdTotal>0&&samples.some(p=>p.p>p.ps),maxRH:sdTotal>0?Math.max(...samples.map(p=>p.p/p.ps*100)):NaN};
}
export function calc(s){
 const w=wall(s),area=s.parts.reduce((a,p)=>a+Math.max(0,n(p.a)),0);
 const parts=s.parts.map(p=>({...p,u:p.wall?w.ue:Math.max(0,n(p.u)),loss:Math.max(0,n(p.a))*(p.wall?w.ue:Math.max(0,n(p.u)))*clamp(n(p.h),0,1)}));
 const bridge=s.bridges.reduce((a,b)=>a+Math.max(0,n(b.l))*Math.max(0,n(b.psi))*clamp(n(b.h),0,1),0),env=parts.reduce((a,p)=>a+p.loss,0)+bridge,ua=area?env/area:NaN;
 const vent=.33*Math.max(0,s.volume)*(Math.max(0,s.ach)*(1-clamp(s.hrv/100,0,1))+Math.max(0,s.extraAch)),dt=s.ti-s.to,solar=Math.max(0,s.solarA)*clamp(s.g,0,1)*Math.max(0,s.irr)*clamp(s.shade,0,1),gain=solar+Math.max(0,s.internal),net=(env+vent)*dt-gain,heat=Math.max(0,net),cool=Math.max(0,-net),costH=heat/1000/Math.max(.01,s.copH)*s.hours*s.days*s.tariff,costC=cool/1000/Math.max(.01,s.copC)*s.hours*s.days*s.tariff;
 return {w,area,parts,bridge,env,ua,vent,dt,solar,heat,cool,costH,costC,c:s.floor>0?s.leak/s.floor:NaN,loss:env*dt,ventLoss:vent*dt}
}
