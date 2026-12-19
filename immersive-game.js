import {createCityEconomy,CITY_DATA} from './city-simulation.js';
import {createBusinessSimulation,BUSINESS_TYPES} from './business-simulation.js';
window.MANDATE_DIAG?.('Game module started; imports succeeded.');
const $=id=>document.getElementById(id),money=n=>'₦'+Math.round(n).toLocaleString('en-NG');
const states=['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
const cities={lagos:'Lagos',abuja:'Abuja',ph:'Port Harcourt',ibadan:'Ibadan',kano:'Kano',enugu:'Enugu'};
let player=null,world=null,nearby=null,timer=null,cityEconomy=null,businessSim=null;
try{const s=JSON.parse(localStorage.getItem('mandate-life-v3'));if(s?.version>=3)player=s;}catch{}
states.forEach(s=>{const o=document.createElement('option');o.value=s;o.textContent=s;$('originState').append(o);});
$('beginBtn').onclick=()=>{window.MANDATE_DIAG?.('Create your life handler ran.');$('startScreen').classList.add('hidden');$('setupScreen').classList.remove('hidden');};
$('startLife').onclick=()=>{window.MANDATE_DIAG?.('Enter the world handler ran.');const name=$('playerName').value.trim();if(name.length<2){$('playerName').focus();return;}player={version:3,profile:{name,origin:$('originState').value,city:$('startCity').value,background:$('background').value},day:1,hour:7,money:({trader:125000,artisan:95000,civil:110000,graduate:85000})[$('background').value],bank:0,hunger:82,energy:90,hygiene:88,mood:75,health:100,inventory:['Phone','Clothes','House key'],employed:false,job:null,relationships:0,reputation:0,party:null,news:['You have arrived. Your new life begins.']};player.news.unshift('You moved to '+cities[player.profile.city]+'.');persist();startWorld();};
async function startWorld(){$('startScreen').classList.add('hidden');$('setupScreen').classList.add('hidden');$('hud').classList.remove('hidden');cityEconomy=createCityEconomy(player.profile,player.cityEconomy||null,msg=>{player.news.unshift(msg);});player.cityEconomy=cityEconomy.save();businessSim=createBusinessSimulation(player.profile,player.businessEconomy||null,msg=>player.news.unshift(msg));player.businessEconomy=businessSim.snapshot();try{const module=await import('./immersive-world.js');world=module.createLifeWorld({host:$('world'),onInteract:interact,onMove:updateWorld,getTime:()=>player.hour});}catch(error){console.error('MANDATE world failed to load:',error);$('hud').classList.add('hidden');$('setupScreen').classList.remove('hidden');alert('The 3D world could not load. Check your internet connection and try again. Your character details are saved on this screen.');return;}const pos={lagos:[5,1.7,15],abuja:[115,1.7,15],ph:[225,1.7,15],ibadan:[5,1.7,125],kano:[115,1.7,125],enugu:[225,1.7,125]}[player.profile.city];world.camera.position.set(...pos);world.controls.getObject().position.set(...pos);updateHud();timer=setInterval(tick,12000);}
function persist(){localStorage.setItem('mandate-life-v3',JSON.stringify(player));}
function updateHud(){$('hudName').textContent=player.profile.name;$('hudMoney').textContent=money(player.money);$('needs').innerHTML=[['Hunger',player.hunger],['Energy',player.energy],['Hygiene',player.hygiene],['Mood',player.mood]].map(([n,v])=>'<span class="need">'+n+' <b>'+Math.round(v)+'</b></span>').join('');}
function updateWorld(d){nearby=d.nearby;$('hudLocation').textContent=d.zone+', Nigeria';$('interaction').classList.toggle('hidden',!nearby);if(nearby)$('interactionText').textContent=nearby.name;}
function legacyTick(){player.hour++;if(player.hour>=24){player.hour=0;player.day++;player.hunger=Math.max(0,player.hunger-12);player.energy=Math.max(0,player.energy-8);player.hygiene=Math.max(0,player.hygiene-9);player.mood=Math.max(0,player.mood-3);}if(player.employed&&player.hour===17&&player.lastPayDay!==player.day){player.money+=player.job.pay;player.lastPayDay=player.day;player.news.unshift('You received wages: '+money(player.job.pay));}persist();updateHud();}
function show(html){$('actionContent').innerHTML=html;$('actionModal').classList.remove('hidden');}
function close(){ $('actionModal').classList.add('hidden');}
$('actionClose').onclick=close;
function action(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();close();persist();updateHud();};$('actionContent').append(b);}
function interact(){if(!nearby)return;switch(nearby.action){case'home':home();break;case'shop':shop();break;case'work':work();break;case'transport':transport();break;case'community':community();break;case'business':business();break;}}
function legacyHome(){show('<h2>Your home</h2><p>A modest rented room. A place to return to.</p><div class="statline"><span>Cash</span><b>'+money(player.money)+'</b></div>');action('Sleep and rest',()=>{player.energy=Math.min(100,player.energy+45);player.hunger=Math.max(0,player.hunger-8);player.hour=(player.hour+7)%24;player.news.unshift('You rested at home.');});action('Check belongings',()=>show('<h2>Your belongings</h2><p>'+player.inventory.join(' · ')+'</p><p>Cash '+money(player.money)+' · Bank '+money(player.bank)+'</p>'));}
function legacyShop(){show('<h2>Neighbourhood shop</h2><p>Food and everyday essentials.</p><div class="statline"><span>Food and drink</span><b>₦2,500</b></div><div class="statline"><span>Toiletries</span><b>₦3,000</b></div>');action('Buy food · ₦2,500',()=>{if(player.money<2500)return alert('Not enough money.');player.money-=2500;player.hunger=Math.min(100,player.hunger+35);player.mood=Math.min(100,player.mood+4);});action('Buy toiletries · ₦3,000',()=>{if(player.money<3000)return alert('Not enough money.');player.money-=3000;player.hygiene=Math.min(100,player.hygiene+30);player.inventory.push('Toiletries');});}
function legacyWork(){if(player.employed){show('<h2>Your job</h2><p>'+player.job.title+'</p><p>Daily wage '+money(player.job.pay)+'</p>');return;}show('<h2>Employment office</h2><p>Find an entry-level opportunity.</p>');[{title:'Retail assistant',pay:12000},{title:'Office clerk',pay:16000},{title:'Delivery rider',pay:14000},{title:'Junior technician',pay:19000}].forEach(j=>action('Apply: '+j.title+' · '+money(j.pay)+'/day',()=>{player.employed=true;player.job=j;player.news.unshift('You were hired as '+j.title+'.');}));}
function legacyTransport(){show('<h2>Bus stop</h2><p>Public transport saves time.</p>');action('Take a bus · ₦700',()=>{if(player.money<700)return alert('Not enough money.');player.money-=700;player.hour=(player.hour+1)%24;player.news.unshift('You travelled by bus.');});}
function community(){show('<h2>Community hall</h2><p>Meet neighbours and take part in local life.</p>');action('Attend a community meeting',()=>{player.hour=(player.hour+2)%24;player.relationships++;player.reputation++;player.news.unshift('You attended a neighbourhood meeting.');});action('Volunteer locally',()=>{player.hour=(player.hour+3)%24;player.reputation+=2;player.mood=Math.min(100,player.mood+8);});}
$('interactBtn').onclick=interact;
$('phoneBtn').onclick=()=>{$('phone').classList.toggle('hidden');phone();};$('closePhone').onclick=()=>$('phone').classList.add('hidden');
function legacyPhone(){$('phoneContent').innerHTML='<h2>Personal</h2><div class="phone-item"><b>Profile</b><small>'+player.profile.name+' · '+player.profile.origin+' · '+cities[player.profile.city]+'</small></div><div class="phone-item"><b>Wallet</b><small>Cash '+money(player.money)+' · Bank '+money(player.bank)+'</small></div><div class="phone-item"><b>Life</b><small>Day '+player.day+' · '+String(player.hour).padStart(2,'0')+':00 · '+(player.employed?player.job.title:'Unemployed')+'</small></div><div class="phone-item"><b>Relationships</b><small>'+player.relationships+' connections · Reputation '+player.reputation+'</small></div><div class="phone-item"><b>Belongings</b><small>'+player.inventory.join(', ')+'</small></div><div class="phone-item"><b>Recent events</b><small>'+player.news.slice(0,6).join('<br>')+'</small></div><button class="phone-action" id="politicsBtn">Politics & public life</button><button class="phone-action" id="saveBtn">Save game</button>';$('saveBtn').onclick=()=>{persist();alert('Saved.');};$('politicsBtn').onclick=politics;}
function stay(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();persist();updateHud();};$('actionContent').append(b);}
function politics(){
 if(player.office){government();return;}
 show('<h2>Public life</h2><p>Your civic reputation is built through local work, relationships and visible participation. Political actors are fictional; the issues are grounded in contemporary Nigeria.</p><div class="statline"><span>Community reputation</span><b>'+player.reputation+'</b></div><div class="statline"><span>Connections</span><b>'+player.relationships+'</b></div><div class="statline"><span>Party</span><b>'+(player.party?player.party.name:'Independent citizen')+'</b></div><div class="statline"><span>Campaign rallies</span><b>'+(player.campaignRallies||0)+'</b></div>');
 if(!player.party)stay('Found a political party · ₦25,000',()=>{if(player.money<25000){alert('Not enough money.');return;}player.money-=25000;player.party={name:player.profile.name+' Civic Movement',members:1};player.reputation+=3;player.news.unshift('You founded '+player.party.name+'.');});
 else {stay('Organise a local meeting · ₦5,000',()=>{if(player.money<5000){alert('Not enough money.');return;}player.money-=5000;player.relationships+=3;player.reputation+=2;player.campaignRallies=(player.campaignRallies||0)+1;player.news.unshift('Your party held a local meeting.');});}
 if(player.reputation>=10&&player.party&&!player.candidate)stay('Register as a candidate',()=>{player.candidate=true;player.campaignRallies=0;player.news.unshift('You registered as a candidate. The campaign begins.');});
 if(player.candidate&&!player.office){stay('Campaign in your state · ₦8,000',()=>{if(player.money<8000){alert('Not enough money.');return;}player.money-=8000;player.campaignRallies=(player.campaignRallies||0)+1;player.reputation+=1;player.news.unshift('You campaigned across your home state.');});if((player.campaignRallies||0)>=3)stay('Contest the national election',runElection);}
}
function runElection(){const base=28+player.reputation*1.1+(player.relationships||0)*.7+(player.campaignRallies||0)*2;const share=Math.max(8,Math.min(76,Math.round(base+(Math.random()*16-8))));const won=share>=50;player.lastElection={share,won,year:2028+Math.floor(player.day/365)};player.candidate=false;if(won){player.office='President';player.term=1;player.government={treasury:500000000000,approval:share,projects:[],policies:[]};player.news.unshift('Election result: '+share+'% of the national vote. You have been elected President.');}else{player.news.unshift('Election result: '+share+'% of the national vote. Your party enters opposition.');player.opposition=true;}show('<h2>Election result</h2><p>Your party received '+share+'% of the national vote.</p><h3>'+(won?'You have been elected President.':'You lost this election.')+'</h3><p>'+(won?'The work of governing begins.':'Build your movement and prepare for the next election.')+'</p>');}
function government(){const g=player.government;if(!g){player.office=null;return;}show('<h2>The Presidency</h2><p>You remain in first-person control of your life. Government decisions are handled through briefings and meetings, not a permanent dashboard.</p><div class="statline"><span>Federal treasury</span><b>'+money(g.treasury)+'</b></div><div class="statline"><span>Public approval</span><b>'+g.approval+'%</b></div><div class="statline"><span>Term</span><b>'+player.term+'</b></div><p>Choose a national priority:</p>');
 const policies=[['Electricity reliability',85000000000,'Power access improves gradually; fiscal room tightens.'],['Primary healthcare',50000000000,'Clinic access and medicine availability improve.'],['Road maintenance',65000000000,'Transport links and market access improve.'],['Basic education',45000000000,'School quality and attendance improve.'],['Small business support',40000000000,'Small firms receive targeted support.']];
 policies.forEach(([name,cost,effect])=>stay(name+' · '+money(cost),()=>{if(g.treasury<cost){alert('The treasury cannot fund this programme.');return;}g.treasury-=cost;g.policies.push(name);g.approval=Math.min(85,g.approval+2);player.reputation+=1;player.news.unshift('Government launched '+name+'. '+effect);}));
 stay('Hold a public town hall',()=>{g.approval=Math.min(90,g.approval+1);player.relationships+=2;player.news.unshift('You held a public town hall.');});
 stay('Advance the administration',()=>{player.day+=30;player.hour=8;g.treasury+=18000000000-g.policies.length*2500000000;g.approval=Math.max(10,Math.min(90,g.approval+(Math.random()>.48?1:-1)));player.news.unshift('A month has passed in government. Revenue and expenditure were reconciled.');if(player.day>=365*4){player.office=null;player.candidate=true;player.news.unshift('Your first presidential term has ended. The next election approaches.');}});}
window.MANDATE_DIAG?.('Game controls attached.');
if(player)startWorld();else $('startScreen').classList.remove('hidden');
window.addEventListener('beforeunload',persist);

// --- Deeper personal-life and household economy layer (v4 save migration) ---
function ensureLifeSystems(){
 if(player.version<4){player.version=4;player.household=player.household||{rent:18000,rentDueDay:8,rentArrears:0};player.bank=player.bank||0;player.workedDays=player.workedDays||0;player.business=player.business||null;player.expenses=player.expenses||{food:0,transport:0,rent:0};player.news.unshift('Your personal finances now track work, rent and everyday spending.');persist();}
 player.household=player.household||{rent:18000,rentDueDay:8,rentArrears:0};
 player.expenses=player.expenses||{food:0,transport:0,rent:0};
 player.workedDays=player.workedDays||0;
}
function advanceHours(hours){
 for(let i=0;i<hours;i++){
  player.hour++;
  if(player.hour>=24){
   player.hour=0;player.day++;
   player.hunger=Math.max(0,player.hunger-10);
   player.energy=Math.max(0,player.energy-5);
   player.hygiene=Math.max(0,player.hygiene-7);
   player.mood=Math.max(0,player.mood-2);
   if(player.day%7===1)collectRent();
   if(player.day%30===1)collectUtilities();
  }else{
   player.hunger=Math.max(0,player.hunger-1.15);
   if(player.hour>=22||player.hour<6)player.energy=Math.max(0,player.energy-1.3);
   else player.energy=Math.max(0,player.energy-.35);
   player.hygiene=Math.max(0,player.hygiene-.25);
  }
 }
 if(businessSim){businessSim.advanceTo(player.day);player.businessEconomy=businessSim.snapshot();}
}
function collectRent(){
 const due=player.household.rent+(player.household.rentArrears||0);
 if(player.money>=due){player.money-=due;player.household.rentArrears=0;player.expenses.rent+=player.household.rent;player.news.unshift('Weekly rent paid: '+money(player.household.rent)+'.');}
 else{player.household.rentArrears=due;player.mood=Math.max(0,player.mood-7);player.news.unshift('Rent is overdue. Your landlord is requesting payment.');}
}
function collectUtilities(){
 const bill=4500;
 if(player.money>=bill){player.money-=bill;player.news.unshift('Monthly electricity and water contribution paid: '+money(bill)+'.');}
 else{player.news.unshift('You could not cover the household utility contribution this month.');player.mood=Math.max(0,player.mood-3);}
}
function tick(){
 ensureLifeSystems();
 advanceHours(1);
 if(player.hunger<20)player.mood=Math.max(0,player.mood-.4);
 if(player.energy<15)player.mood=Math.max(0,player.mood-.3);
 persist();updateHud();
}
function work(){
 ensureLifeSystems();
 if(player.employed){
  show('<h2>Work</h2><p>'+player.job.title+' · '+money(player.job.pay)+' per completed shift.</p><p>Work is no longer passive income. Complete a shift to earn your wage.</p>');
  action('Complete today’s shift · 8 hours',()=>{
   if(player.workedDay===player.day){alert('You have already completed a shift today.');return;}
   if(player.energy<20){alert('You are too exhausted to work a full shift. Rest first.');return;}
   if(player.hunger<15){alert('You need food before taking a shift.');return;}
   advanceHours(8);player.energy=Math.max(0,player.energy-24);player.hunger=Math.max(0,player.hunger-8);
   player.money+=player.job.pay;player.workedDay=player.day;player.workedDays++;
   player.news.unshift('You completed an 8-hour shift as '+player.job.title+' and earned '+money(player.job.pay)+'.');
  });
  action('Resign from this job',()=>{player.employed=false;player.job=null;player.news.unshift('You resigned from your job.');});
  return;
 }
 show('<h2>Employment office</h2><p>Choose a job. Wages are paid only after completing an eight-hour shift.</p>');
 [{title:'Retail assistant',pay:12000,energy:20},{title:'Office clerk',pay:16000,energy:17},{title:'Delivery rider',pay:14000,energy:24},{title:'Junior technician',pay:19000,energy:22}].forEach(j=>action('Apply: '+j.title+' · '+money(j.pay)+'/shift',()=>{player.employed=true;player.job=j;player.news.unshift('You were hired as '+j.title+'. Your first shift is available now.');}));
}
function home(){
 ensureLifeSystems();
 show('<h2>Your home</h2><p>A modest rented room. Your household has recurring costs.</p><div class="statline"><span>Weekly rent</span><b>'+money(player.household.rent)+'</b></div><div class="statline"><span>Rent arrears</span><b>'+money(player.household.rentArrears||0)+'</b></div>');
 action('Sleep · 7 hours',()=>{advanceHours(7);player.energy=Math.min(100,player.energy+58);player.hunger=Math.max(0,player.hunger-5);player.mood=Math.min(100,player.mood+5);player.news.unshift('You slept and recovered at home.');});
 action('Pay rent early',()=>{const due=player.household.rent+(player.household.rentArrears||0);if(player.money<due){alert('You do not have enough cash to pay the rent.');return;}player.money-=due;player.household.rentArrears=0;player.expenses.rent+=player.household.rent;player.news.unshift('You paid '+money(due)+' toward rent.');});
 action('Inspect belongings',()=>show('<h2>Your belongings</h2><p>'+player.inventory.join(' · ')+'</p><p>Cash '+money(player.money)+' · Bank '+money(player.bank)+'</p>'));
}
function phone(){
 ensureLifeSystems();
 const rentDue=player.household.rent+(player.household.rentArrears||0);
 $('phoneContent').innerHTML='<h2>Personal</h2><div class="phone-item"><b>Profile</b><small>'+player.profile.name+' · '+player.profile.origin+' · '+cities[player.profile.city]+'</small></div><div class="phone-item"><b>Wallet</b><small>Cash '+money(player.money)+' · Bank '+money(player.bank)+'</small></div><div class="phone-item"><b>Household</b><small>Weekly rent '+money(player.household.rent)+' · Outstanding '+money(player.household.rentArrears||0)+'</small></div><div class="phone-item"><b>Work</b><small>'+(player.employed?player.job.title+' · '+money(player.job.pay)+' per shift':'Unemployed')+' · '+player.workedDays+' shifts completed</small></div><div class="phone-item"><b>Life</b><small>Day '+player.day+' · '+String(player.hour).padStart(2,'0')+':00 · '+(player.employed?'Employed':'Unemployed')+'</small></div><div class="phone-item"><b>Relationships</b><small>'+player.relationships+' connections · Reputation '+player.reputation+'</small></div><div class="phone-item"><b>Recent events</b><small>'+player.news.slice(0,6).join('<br>')+'</small></div><button class="phone-action" id="bankBtn">Banking</button><button class="phone-action" id="workPhoneBtn">Work</button><button class="phone-action" id="politicsBtn">Politics & public life</button><button class="phone-action" id="saveBtn">Save game</button>';
 $('saveBtn').onclick=()=>{persist();alert('Saved.');};
 $('politicsBtn').onclick=politics;
 $('workPhoneBtn').onclick=()=>{ $('phone').classList.add('hidden');work();};
 $('businessPhoneBtn').onclick=()=>{ $('phone').classList.add('hidden');business();};
 $('bankBtn').onclick=banking;
}
function banking(){
 show('<h2>Banking</h2><p>Move money between your cash and bank balance.</p><div class="statline"><span>Cash</span><b>'+money(player.money)+'</b></div><div class="statline"><span>Bank</span><b>'+money(player.bank)+'</b></div>');
 action('Deposit ₦5,000',()=>{if(player.money<5000){alert('Not enough cash.');return;}player.money-=5000;player.bank+=5000;player.news.unshift('You deposited ₦5,000 into your bank account.');});
 action('Withdraw ₦5,000',()=>{if(player.bank<5000){alert('Insufficient bank balance.');return;}player.bank-=5000;player.money+=5000;player.news.unshift('You withdrew ₦5,000 from your bank account.');});
 action('Deposit all cash',()=>{if(player.money<=0){alert('You have no cash to deposit.');return;}player.bank+=player.money;player.news.unshift('You deposited all available cash.');player.money=0;});
}
if(player){ensureLifeSystems();businessSim=createBusinessSimulation(player.profile,player.businessEconomy||null,msg=>player.news.unshift(msg));updateHud();}


// --- City life systems v5: live neighbourhood markets and inter-city transport ---
function activeCity(){return CITY_DATA[player.profile.city]||CITY_DATA.lagos;}

function business(){
 ensureLifeSystems();if(!businessSim)businessSim=createBusinessSimulation(player.profile,player.businessEconomy||null,msg=>player.news.unshift(msg));
 const owner=businessSim.state.player;
 if(!owner){show('<h2>Start a local business</h2><p>Build an enterprise in '+activeCity().name+'. Source stock, build regular customers and manage staff.</p><div class="statline"><span>Available cash</span><b>'+money(player.money)+'</b></div>');Object.entries(BUSINESS_TYPES).forEach(([key,s])=>{const b=document.createElement('button');b.textContent='Open '+s.name+' · '+money(s.setup);b.disabled=player.money<s.setup;b.onclick=()=>{if(player.money<s.setup)return alert('You need more working capital.');const r=businessSim.create(key,s.name);if(!r.ok)return alert(r.message);player.money-=s.setup;player.businessEconomy=businessSim.snapshot();player.news.unshift('You opened '+s.name+' in '+activeCity().name+'.');persist();updateHud();business();};$('actionContent').append(b);const d=document.createElement('p');d.textContent=s.description+' Unit cost '+money(s.unitCost)+' · suggested price '+money(s.unitPrice)+'.';$('actionContent').append(d);});return;}
 const b=businessSim.branchFor(player.profile.city),s=BUSINESS_TYPES[owner.type];
 if(!b){show('<h2>No branch in '+activeCity().name+'</h2><p>Current branches: '+owner.branches.map(x=>x.city).join(', ')+'</p>');action('Open branch here · ₦120,000',()=>{if(player.money<120000)return alert('You need ₦120,000 expansion capital.');const r=businessSim.createBranch(player.profile.city,player.day);if(!r.ok)return alert(r.message);player.money-=r.cost;player.news.unshift('You opened a branch in '+activeCity().name+'.');});return;}
 const debts=b.creditBook.filter(x=>x.status!=='paid'),owed=debts.reduce((n,x)=>n+x.amount-x.paid,0);
 show('<h2>'+b.name+'</h2><p>'+activeCity().name+' · '+s.name+' · '+(b.open?'Open':'Closed')+'</p><div class="statline"><span>Stock</span><b>'+b.stock+' / '+s.capacity+'</b></div><div class="statline"><span>In transit</span><b>'+b.pendingOrders.reduce((n,o)=>n+o.qty,0)+' units</b></div><div class="statline"><span>Business till</span><b>'+money(b.till)+'</b></div><div class="statline"><span>Revenue</span><b>'+money(b.revenue)+'</b></div><div class="statline"><span>Operating profit</span><b>'+money(b.profit)+'</b></div><div class="statline"><span>Customer satisfaction</span><b>'+Math.round(b.satisfaction)+'/100</b></div><div class="statline"><span>Repeat customers</span><b>'+b.repeatCustomers+'</b></div><div class="statline"><span>Credit outstanding</span><b>'+money(owed)+'</b></div><div class="statline"><span>Staff</span><b>'+(b.staff?'Shop assistant · '+money(b.staff.dailyWage)+'/day':'Owner-operated')+'</b></div><p>Branches: '+owner.branches.map(x=>x.city).join(' · ')+'</p>');
 action('Order 20 units · Main wholesaler',()=>{const r=businessSim.orderStock(20,player.day,0);if(!r.ok)return alert(r.message);if(player.money<r.cost){if(r.arrivalDay>player.day)b.pendingOrders.pop();else b.stock-=20;b.expenses-=r.cost;b.profit+=r.cost;return alert('Not enough personal cash.');}player.money-=r.cost;player.news.unshift('Supplier relationship: '+r.relationship+'/10. Delivery day '+r.arrivalDay+'.');});
 action('Order 20 units · Bulk depot',()=>{const r=businessSim.orderStock(20,player.day,1);if(!r.ok)return alert(r.message);if(player.money<r.cost){b.pendingOrders.pop();b.expenses-=r.cost;b.profit+=r.cost;return alert('Not enough personal cash.');}player.money-=r.cost;});
 action('Transfer ₦10,000 into till',()=>{if(player.money<10000)return alert('Not enough cash.');businessSim.fundTill(10000);player.money-=10000;});
 if(!b.staff)action('Hire assistant · ₦5,000 onboarding',()=>{const r=businessSim.hireStaff(player.day);if(!r.ok)return alert(r.message);});
 else action('Dismiss assistant',()=>businessSim.fireStaff());
 action('Collect till',()=>{const r=businessSim.collectTill();if(!r.ok)return alert(r.message);player.money+=r.amount;});
 action('Serve cash customers',()=>{const r=businessSim.sell(10,player.day);if(!r.ok)return alert(r.message);player.news.unshift('Served '+r.sold+' customers.');});
 action('Sell on customer credit',()=>{const name=prompt('Customer name:');if(!name)return;const r=businessSim.sellOnCredit(3,player.day,name);if(!r.ok)return alert(r.message);player.news.unshift('Recorded '+money(r.revenue)+' credit for '+name+'.');});
 debts.slice(0,3).forEach(d=>action('Collect '+d.customer+' · '+money(d.amount-d.paid),()=>{const r=businessSim.collectDebt(d.id,d.amount-d.paid);if(!r.ok)alert(r.message);}));
 action('Change selling price',()=>{const v=Number(prompt('New unit price:',String(b.unitPrice)));if(Number.isFinite(v)&&v>=50&&v<=50000)b.unitPrice=Math.round(v);else alert('Enter a price between ₦50 and ₦50,000.');});
 action(b.open?'Close branch':'Reopen branch',()=>{b.open=!b.open;});
 if(owner.branches.length<4)action('Expand to another city · ₦120,000',()=>{const opts=Object.entries(CITY_DATA).filter(([k])=>!businessSim.branchFor(k));if(!opts.length)return alert('All available cities already have a branch.');const choice=Number(prompt('Choose a city:\n'+opts.map((x,i)=>(i+1)+'. '+x[1].name).join('\n'),'1'))-1;if(!Number.isInteger(choice)||!opts[choice])return;const r=businessSim.createBranch(opts[choice][0],player.day);if(!r.ok)return alert(r.message);if(player.money<r.cost){owner.branches.pop();return alert('Not enough expansion capital.');}player.money-=r.cost;player.news.unshift('Expanded into '+opts[choice][1].name+'.');});
}
function shop(){
 if(!cityEconomy)cityEconomy=createCityEconomy(player.profile,player.cityEconomy||null,msg=>player.news.unshift(msg));
 const stock=cityEconomy.inventory(player.day);
 show('<h2>Neighbourhood market</h2><p>'+activeCity().markets.join(' · ')+' supply this neighbourhood. Prices reflect the local cost level. Stock replenishes over time.</p><div class="statline"><span>Your cash</span><b>'+money(player.money)+'</b></div>');
 stock.forEach(g=>{
  const line=document.createElement('div');line.className='statline';line.innerHTML='<span>'+g.name+'<small style="display:block;color:#a8b2ad">₦'+g.price.toLocaleString('en-NG')+' · '+g.qty+' in stock</small></span>';
  $('actionContent').append(line);
  const b=document.createElement('button');b.textContent='Buy · '+money(g.price);b.disabled=g.qty<1||player.money<g.price;b.onclick=()=>{
   const result=cityEconomy.buy(g.id,1,player.day);if(!result.ok){alert(result.message);return;}
   player.money-=result.cost;
   player.hunger=Math.min(100,player.hunger+(result.good.hunger||0));
   player.hygiene=Math.min(100,player.hygiene+(result.good.hygiene||0));
   player.mood=Math.min(100,player.mood+(result.good.mood||0));
   if(g.id==='soap'||g.id==='detergent')player.inventory.push(result.good.name);
   player.cityEconomy=cityEconomy.save();persist();updateHud();shop();
  };$('actionContent').append(b);
 });
}
function transport(){
 const destinations=Object.entries(CITY_DATA).filter(([key])=>key!==player.profile.city);
 show('<h2>Inter-city transport</h2><p>Choose a destination. Fares vary by route. Travel advances the clock and changes the city you live in.</p><div class="statline"><span>Current city</span><b>'+activeCity().name+'</b></div>');
 destinations.forEach(([key,city])=>{
  const fare=cityEconomy?cityEconomy.fare(key):1800;
  action('Travel to '+city.name+' · '+money(fare),()=>{
   if(player.money<fare){alert('You cannot afford this fare.');return;}
   player.money-=fare;advanceHours(4);player.profile.city=key;
   businessSim=createBusinessSimulation(player.profile,player.businessEconomy||null,msg=>player.news.unshift(msg));player.businessEconomy=businessSim.snapshot();
   player.cityEconomy=player.cityEconomy||{};
   cityEconomy=createCityEconomy(player.profile,player.cityEconomy,msg=>player.news.unshift(msg));
   player.cityEconomy=cityEconomy.save();
   const positions={lagos:[5,1.7,15],abuja:[115,1.7,15],ph:[225,1.7,15],ibadan:[5,1.7,125],kano:[115,1.7,125],enugu:[225,1.7,125]};
   if(world?.travelTo)world.travelTo(key);
   else if(world){const p=positions[key];world.camera.position.set(...p);world.controls.getObject().position.set(...p);}
   player.news.unshift('You arrived in '+city.name+'. You are now settling into a new city.');
   $('hudLocation').textContent=city.name+', Nigeria';persist();updateHud();
  });
 });
}
