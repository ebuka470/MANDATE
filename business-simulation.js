export const BUSINESS_TYPES = {
 provisions:{name:'Provision shop',setup:35000,unitCost:420,unitPrice:650,capacity:80,demand:18,dailyCost:850,description:'Everyday essentials and household goods.',staffWage:2600},
 food:{name:'Food stall',setup:28000,unitCost:280,unitPrice:500,capacity:70,demand:24,dailyCost:1100,description:'Affordable meals for workers and passers-by.',staffWage:2400},
 accessories:{name:'Phone accessories kiosk',setup:55000,unitCost:1100,unitPrice:1750,capacity:55,demand:10,dailyCost:950,description:'Chargers, cables and basic phone accessories.',staffWage:3000}
};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),round50=n=>Math.max(50,Math.round(n/50)*50);
const SUPPLIERS=[
 {name:'Main Market Wholesaler',factor:1,days:1},
 {name:'Bulk Goods Depot',factor:.94,days:2},
 {name:'Express Distributor',factor:1.12,days:0}
];
export function createBusinessSimulation(profile,save,onEvent=()=>{}){
 const city=profile.city,state=save||{city,lastDay:1,player:null,firms:[]};
 state.city=city;state.lastDay=state.lastDay||state.day||1;
 if(!Array.isArray(state.firms)||!state.firms.length)state.firms=[
  {id:'npc-1',name:'Mama Bisi Stores',type:'provisions',stock:48,cash:120000,price:1,customers:0,revenue:0},
  {id:'npc-2',name:'Corner Choice',type:'food',stock:52,cash:95000,price:1.04,customers:0,revenue:0},
  {id:'npc-3',name:'Unity Traders',type:'accessories',stock:36,cash:150000,price:.97,customers:0,revenue:0}
 ];
 state.player=state.player||null;
 const spec=()=>BUSINESS_TYPES[state.player.type];
 function create(type,name){const s=BUSINESS_TYPES[type];if(!s||state.player)return{ok:false,message:'You already own a business, or this type is unavailable.'};state.player={name:name||s.name,type,stock:0,unitPrice:s.unitPrice,revenue:0,expenses:0,profit:0,totalSales:0,customers:0,open:true,till:0,pendingOrders:[],staff:null,payrollDue:0,daysOpen:0};return{ok:true};}
 function buyStock(qty){const p=state.player;if(!p)return{ok:false,message:'Start a business first.'};const s=spec(),n=Math.floor(qty),cost=n*s.unitCost;if(n<1||p.stock+n>s.capacity)return{ok:false,message:'That quantity exceeds your storage capacity.'};p.stock+=n;p.expenses+=cost;p.profit-=cost;return{ok:true,cost};}
 function orderStock(qty,day,supplierIndex=0){const p=state.player;if(!p)return{ok:false,message:'Start a business first.'};const s=spec(),n=Math.floor(qty),pending=p.pendingOrders.reduce((sum,o)=>sum+o.qty,0);if(n<1||p.stock+pending+n>s.capacity)return{ok:false,message:'That order exceeds your storage capacity.'};const supplier=SUPPLIERS[supplierIndex];if(!supplier)return{ok:false,message:'Choose a valid supplier.'};const cost=Math.round(n*s.unitCost*supplier.factor);const arrivalDay=day+supplier.days;if(supplier.days===0)p.stock+=n;else p.pendingOrders.push({qty:n,cost,arrivalDay,supplier:supplier.name});p.expenses+=cost;p.profit-=cost;return{ok:true,cost,arrivalDay,supplier:supplier.name};}
 function hireStaff(day){const p=state.player;if(!p||p.staff)return{ok:false,message:'You already have an employee.'};const setupCost=5000;if(p.till<setupCost)return{ok:false,message:'Your business till needs ₦5,000 for onboarding. Transfer working cash into the till first.'};p.till-=setupCost;p.expenses+=setupCost;p.profit-=setupCost;p.staff={name:'Shop assistant',dailyWage:spec().staffWage,hiredDay:day,daysPaid:0};return{ok:true,setupCost};}
 function fireStaff(){const p=state.player;if(!p?.staff)return{ok:false,message:'There is no employee to dismiss.'};p.staff=null;return{ok:true};}
 function fundTill(amount){const p=state.player,n=Math.floor(amount);if(!p||n<1)return{ok:false,message:'Enter a valid amount.'};p.till+=n;return{ok:true,amount:n};}
 function collectTill(){const p=state.player;if(!p||p.till<=0)return{ok:false,message:'There is no cash available to collect.'};const amount=p.till;p.till=0;return{ok:true,amount};}
 function factor(day){return ({lagos:1.13,abuja:1.02,ph:1.08,ibadan:.96,kano:.93,enugu:.98}[city]||1)*(.88+((day*7)%9)*.035);}
 function sell(qty,day){const p=state.player;if(!p||!p.open)return{ok:false,message:'Your business is closed.'};const s=spec(),n=Math.floor(qty);if(n<1||p.stock<n)return{ok:false,message:'Not enough stock available.'};const sold=Math.min(n,Math.max(1,Math.round(s.demand*factor(day))));const revenue=sold*p.unitPrice;p.stock-=sold;p.revenue+=revenue;p.profit+=revenue-sold*s.unitCost;p.totalSales+=sold;p.customers+=sold;p.till+=revenue;return{ok:true,sold,revenue,remaining:p.stock};}
 function advanceTo(day){const end=Math.min(day,Math.max(state.lastDay||1,1)+180);for(let d=(state.lastDay||1)+1;d<=end;d++){
  state.firms.forEach(f=>{const s=BUSINESS_TYPES[f.type],demand=Math.max(2,Math.round(s.demand*factor(d)*f.price)),sold=Math.min(f.stock,demand),revenue=sold*round50(s.unitPrice*f.price);f.stock-=sold;f.customers+=sold;f.revenue+=revenue;f.cash+=revenue-s.dailyCost;f.stock=Math.min(100,f.stock+Math.max(5,Math.round(s.capacity*.32)));f.price=clamp(f.price+(f.stock<8?.025:f.stock>55?-.012:0),.82,1.28);});
  const p=state.player;if(p){p.pendingOrders=p.pendingOrders.filter(o=>{if(o.arrivalDay<=d){p.stock=Math.min(spec().capacity,p.stock+o.qty);onEvent(p.name+' received '+o.qty+' units from '+o.supplier+'.');return false;}return true;});
   if(p.open){p.daysOpen++;const s=spec();if(p.staff){const demand=Math.max(0,Math.round(s.demand*factor(d)*.58)),sold=Math.min(p.stock,demand),revenue=sold*p.unitPrice;p.stock-=sold;p.till+=revenue;p.revenue+=revenue;p.totalSales+=sold;p.customers+=sold;p.profit+=revenue-sold*s.unitCost;p.expenses+=sold*s.unitCost+s.dailyCost+p.staff.dailyWage;p.profit-=s.dailyCost+p.staff.dailyWage;p.till-=s.dailyCost+p.staff.dailyWage;p.staff.daysPaid++;if(sold>0&&d%3===0)onEvent(p.name+' served '+sold+' customers today.');}
    else{p.expenses+=s.dailyCost;p.profit-=s.dailyCost;p.till-=s.dailyCost;}
    if(p.stock===0&&d%3===0)onEvent(p.name+' is out of stock. Restock to serve customers.');
   }
  }
 }state.lastDay=Math.max(state.lastDay||1,day);}
 function snapshot(){return{city,lastDay:state.lastDay||1,player:state.player,firms:state.firms.map(f=>({...f}))};}
 return{state,create,buyStock,orderStock,hireStaff,fireStaff,fundTill,collectTill,sell,advanceTo,snapshot,types:BUSINESS_TYPES,suppliers:SUPPLIERS};
}