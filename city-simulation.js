// MANDATE city economy: local prices, market stock, restocking and inter-city transport.
export const CITY_DATA={
 lagos:{name:'Lagos',price:1.22,baseFare:1800,markets:['Mile 12 Market','Oyingbo Market'],jobs:['Retail assistant','Office clerk','Delivery rider','Junior technician']},
 abuja:{name:'Abuja',price:1.3,baseFare:2200,markets:['Wuse Market','Garki Model Market'],jobs:['Retail assistant','Office clerk','Delivery rider','Junior technician']},
 ph:{name:'Port Harcourt',price:1.12,baseFare:1500,markets:['Mile 1 Market','Oil Mill Market'],jobs:['Retail assistant','Office clerk','Delivery rider','Junior technician']},
 ibadan:{name:'Ibadan',price:.94,baseFare:1100,markets:['Bodija Market','Oja Oba'],jobs:['Retail assistant','Office clerk','Delivery rider','Junior technician']},
 kano:{name:'Kano',price:.88,baseFare:1000,markets:['Kurmi Market','Sabon Gari Market'],jobs:['Retail assistant','Office clerk','Delivery rider','Junior technician']},
 enugu:{name:'Enugu',price:1.02,baseFare:1200,markets:['Ogbete Main Market','New Market'],jobs:['Retail assistant','Office clerk','Delivery rider','Junior technician']}
};
export const GOODS=[
 {id:'meal',name:'Rice and stew',base:1800,hunger:28,mood:2,stock:32},
 {id:'snack',name:'Bread and akara',base:650,hunger:13,mood:1,stock:48},
 {id:'water',name:'Sachet water',base:100,hunger:2,mood:0,stock:100},
 {id:'soap',name:'Bathing soap',base:550,hygiene:18,stock:35},
 {id:'detergent',name:'Washing powder',base:800,hygiene:12,stock:24},
 {id:'fuel',name:'Transport fuel contribution',base:1200,stock:18}
];
const round=n=>Math.max(50,Math.round(n/50)*50);
export function createCityEconomy(profile,save,onEvent=()=>{}){
 const key=profile.city,city=CITY_DATA[key]||CITY_DATA.lagos;
 const state=save||{city:key,day:1,stock:{},business:{sales:0,turnover:0}};
 state.city=key;state.stock=state.stock||{};
 for(const good of GOODS)if(!state.stock[good.id])state.stock[good.id]={qty:good.stock,restockDay:1};
 function price(good){return round(good.base*city.price);}
 function restock(day){
  for(const good of GOODS){const item=state.stock[good.id];if(day>item.restockDay){const cycles=Math.min(4,day-item.restockDay);item.qty=Math.min(good.stock*2,item.qty+good.stock*cycles);item.restockDay=day;}}
  state.day=day;
 }
 function inventory(day){restock(day);return GOODS.map(g=>({id:g.id,name:g.name,price:price(g),qty:state.stock[g.id].qty,hunger:g.hunger||0,hygiene:g.hygiene||0,mood:g.mood||0}));}
 function buy(id,qty,day){
  restock(day);const good=GOODS.find(g=>g.id===id),item=state.stock[id];if(!good||!item||qty<1||item.qty<qty)return {ok:false,message:'The shop does not have enough stock.'};
  const cost=price(good)*qty;item.qty-=qty;state.business.sales+=qty;state.business.turnover+=cost;
  onEvent('Bought '+qty+' × '+good.name+' for ₦'+cost.toLocaleString('en-NG')+'.');
  return {ok:true,cost,good,qty};
 }
 function fare(destination){
  const order=Object.keys(CITY_DATA),a=order.indexOf(key),b=order.indexOf(destination);
  if(a<0||b<0||a===b)return 0;
  return round((city.baseFare+Math.abs(a-b)*650)*1.0);
 }
 return {city,state,inventory,buy,fare,save:()=>state};
}
