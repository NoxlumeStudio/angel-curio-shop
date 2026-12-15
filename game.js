'use strict';
// Art, dialogue, and customer archetypes are intentionally centralized for later asset replacement.
const RULES={days:90,debt:45000,cash:1000,appraisal:15};
const ENDING_GOALS=Object.freeze({merchantCash:15000,legendCash:30000,legendCodex:18,majorEquipment:['shelf','case','cellar']});
// Reserved artwork IDs for the four scripted endings. Keep narrative branching separate.
const ENDING_STILLS=Object.freeze({
  ending_01:'assets/still_ending_01.webp',
  ending_02:'assets/still_ending_02.webp',
  ending_03:'assets/still_ending_03.webp',
  ending_04:'assets/still_ending_04.webp'
});
const ENDING_NAMES=Object.freeze({ending_01:'店没収',ending_02:'ギリギリ完済',ending_03:'闇市場の名商人',ending_04:'伝説の珍品商'});
function endingStillPath(endingId){return ENDING_STILLS[endingId]||null;}
const PRODUCTS=[
  {id:'dust',name:'天上の羽粉',icon:'✧',base:45,price:75,demand:1.3,tier:0,rarity:'普及',desc:'才能を高めるという粉末。効能は未確認。',comment:'ふふん、粉の輝きで見分けられますわ。'},
  {id:'tear',name:'天使の涙',icon:'💧',base:65,price:110,demand:1.1,tier:0,rarity:'普及',desc:'記憶を呼び覚ますと噂される蒸留液。',comment:'涙にも品格というものがありますの。'},
  {id:'feather',name:'天使の羽根',icon:'🪶',base:90,price:160,demand:1.1,tier:0,rarity:'並',desc:'淡い光を宿す羽根。貴族や収集家が求める。',comment:'本物の天使の羽根は、見れば分かりますわ。'},
  {id:'blood',name:'天使の生き血',icon:'🧪',base:120,price:200,demand:.9,tier:0,rarity:'並',desc:'万能薬の原料と宣伝される液体。',comment:'保存状態まで見逃しませんのよ。'},
  {id:'bone',name:'翼の付け根の骨',icon:'⚱',base:160,price:260,demand:.8,tier:0,rarity:'並',desc:'特殊な工芸品に使われる古い骨材。',comment:'古い骨にも天上の気配が残りますわ。'},
  {id:'voice',name:'天使の声を封じた瓶',icon:'♫',base:240,price:420,demand:.85,tier:1,rarity:'珍品',desc:'封じられた声が瓶の中でかすかに響く。',comment:'これは偽声ではありませんわね。'},
  {id:'halo_shard',name:'古い光輪の破片',icon:'◌',base:320,price:550,demand:.75,tier:1,rarity:'珍品',appraisal:'book',desc:'天上文字が刻まれた光輪の欠片。',comment:'文字の意味まで読み解いてみせますわ。'},
  {id:'oil',name:'天上の香油',icon:'♧',base:200,price:360,demand:1.05,tier:1,rarity:'珍品',desc:'光を含んだ香りが長く残る油。',comment:'香りだけで価値が伝わりますの。'},
  {id:'eye',name:'封印された天使の眼',icon:'◉',base:550,price:950,demand:.68,tier:2,rarity:'希少',appraisal:'seal',desc:'厳重な封印の奥に閉じ込められた眼。',comment:'この封印、素人には触れられませんわ。'},
  {id:'silver_bone',name:'白銀の翼骨標本',icon:'♜',base:700,price:1200,demand:.62,tier:2,rarity:'希少',desc:'銀の光沢を持つ翼骨の精巧な標本。',comment:'整った骨格こそ一流の証ですわ。'},
  {id:'memory',name:'天上の記憶結晶',icon:'◇',base:850,price:1450,demand:.56,tier:2,rarity:'希少',appraisal:'book',desc:'断片的な天上の記憶が眠る結晶。',comment:'この記憶、読めるのは私くらいですわ。'},
  {id:'core',name:'堕天使の心核',icon:'◆',base:1500,price:2600,demand:.44,tier:3,rarity:'伝説',appraisal:'seal',desc:'封印を施した暗い心核。',comment:'危険ですが、値打ちは確かですわ。'},
  {id:'ark',name:'天上の聖櫃',icon:'▣',base:2200,price:3800,demand:.37,tier:3,rarity:'伝説',appraisal:'seal',desc:'誰も中身を見たことのない聖なる小箱。',comment:'封印の精緻さに見惚れてしまいますわ。'},
  {id:'halo',name:'失われた光輪の原型',icon:'◎',base:3000,price:5200,demand:.32,tier:3,rarity:'伝説',appraisal:'book',desc:'失われた光輪の原初の形を伝える品。',comment:'まさに天上の至宝ですわ！'},
  // New merchandise has neutral purchase weighting; its manuscript is supplied separately.
  {id:'ear',name:'告解の耳殻',icon:'◈',base:55,price:95,demand:1,tier:0,rarity:'普及',desc:'',comment:''},
  {id:'nose',name:'芳香の鼻梁',icon:'◈',base:75,price:125,demand:1,tier:0,rarity:'普及',desc:'',comment:''},
  {id:'little_finger',name:'祈祷の小指',icon:'◈',base:110,price:190,demand:1,tier:0,rarity:'並',desc:'',comment:''},
  {id:'golden_hair',name:'金糸の遺髪',icon:'◈',base:145,price:250,demand:1,tier:0,rarity:'並',desc:'',comment:''},
  {id:'nail',name:'聖爪の小片',icon:'◈',base:180,price:310,demand:1,tier:0,rarity:'並',desc:'',comment:''},
  {id:'tongue',name:'沈黙の聖舌',icon:'◈',base:280,price:480,demand:1,tier:1,rarity:'珍品',desc:'',comment:''},
  {id:'teeth',name:'白磁の歯列',icon:'◈',base:360,price:620,demand:1,tier:1,rarity:'珍品',desc:'',comment:''},
  {id:'skin',name:'聖皮の薄片',icon:'◈',base:420,price:720,demand:1,tier:1,rarity:'珍品',desc:'',comment:''},
  {id:'spinal_cord',name:'禁じられた脊髄',icon:'◈',base:950,price:1650,demand:1,tier:2,rarity:'希少',desc:'',comment:''},
  {id:'trapped_soul',name:'囚われた聖魂',icon:'◈',base:2800,price:4800,demand:1,tier:3,rarity:'伝説',desc:'',comment:''}
];
const EQUIPMENT={
  shelf:{name:'展示棚の増設',price:800,desc:'商品3種類追加／保管＋8点'},
  case:{name:'鍵付き展示ケース',price:2000,requires:'shelf',desc:'高額商品3種類追加／保管＋6点'},
  cellar:{name:'地下保管庫',price:5000,requires:'case',desc:'最上級商品3種類追加／保管＋12点'},
  magnifier:{name:'真鍮の拡大鏡',price:300,desc:'全商品の鑑定費が15→12 G（20％減）'},
  book:{name:'天上文字の解読書',price:600,desc:'光輪破片・記憶結晶・光輪原型を鑑定可能。高額品の販売判断に有利'},
  meter:{name:'光量測定器',price:1000,desc:'品質Aの参考価値を精密表示・品質Aご祝儀＋4％'},
  seal:{name:'封印鑑定台',price:2000,desc:'封印された眼・心核・聖櫃を鑑定可能。未鑑定の売れにくさを軽減'},
  sign:{name:'真鍮の看板',price:800,desc:'来客候補＋1人'},
  ad:{name:'街角の広告掲示',price:1200,desc:'来客候補＋1人・中〜高額品を探す客が増加'},
  counter:{name:'高級接客カウンター',price:1500,desc:'高額商品の購入率上昇・珍品以上の販売時に心付け＋6％'}
};
const ROUTES={
  market:{name:'地上の闇市場',price:0,desc:'定番品を安定して扱う標準ルート。',tiers:[0,1],items:['dust','tear','feather','blood','bone','halo_shard','ear','nose','little_finger','nail'],mult:1,quality:[.2,.5,.3]},
  peddler:{name:'墜翼者の行商人',price:500,desc:'安価だが低品質の商品も多い。',tiers:[0,1],items:['dust','tear','feather','bone','voice','oil','ear','nose','golden_hair','nail','tongue'],mult:.84,quality:[.12,.37,.51]},
  auction:{name:'密輸商人の地下競売',price:1500,desc:'高価だが良品質の珍品を狙える。',tiers:[1,2],items:['voice','halo_shard','oil','eye','silver_bone','memory','tongue','teeth','skin','spinal_cord'],mult:1.16,quality:[.46,.44,.1]},
  heaven:{name:'天上の密輸ルート',price:4000,desc:'希少品・伝説級商品を少数扱う。',tiers:[2,3],items:['eye','silver_bone','memory','core','ark','halo','spinal_cord','trapped_soul'],mult:1.27,quality:[.54,.38,.08]}
};
const LISETTE_PORTRAIT='assets/lisette_portrait.png';
const CUSTOMERS=[
  {id:'customer_collector',image:'character_customer_collector.png',name:'灰衣の収集家',kind:'collector',coat:'#574f50',face:'#bdab94',hair:'#38353b',line:'珍しいものを見せてくれ。'},
  {id:'customer_researcher',image:'character_customer_researcher.png',name:'帳面を抱えた研究者',kind:'researcher',coat:'#3d5a60',face:'#b69b84',hair:'#40332d',line:'標本の保存状態を確かめたい。'},
  {id:'customer_healer',image:'character_customer_healer.png',name:'町の薬師',kind:'healer',coat:'#61705b',face:'#b6a38c',hair:'#645446',line:'良い材料があると聞きました。'},
  {id:'customer_noble',image:'character_customer_noble.png',name:'外套の貴族',kind:'noble',coat:'#65475d',face:'#d1ad90',hair:'#343035',line:'値打ちのある品を探している。'},
  {id:'customer_artisan',image:'character_customer_artisan.png',name:'旅の職人',kind:'artisan',coat:'#726044',face:'#b89e83',hair:'#514038',line:'仕上げに使える品はないか？'},
  {id:'customer_seer',image:'character_customer_seer.png',name:'夜市の占い師',kind:'seer',coat:'#5b5171',face:'#c8ad9a',hair:'#302f49',line:'導かれて、この店に来ました。'},
  {id:'npc_passerby',image:'character_npc_passerby.png',name:'通りすがりの客',kind:'passerby',coat:'#63584c',face:'#bca189',hair:'#4e4032',line:'今日は何か掘り出し物があるかい？',minDay:3},
  {id:'npc_smuggler',image:'character_npc_smuggler.png',name:'密輸商人',kind:'smuggler',coat:'#4c5961',face:'#b9a08b',hair:'#383a40',line:'今日は客として品を見せてもらおう。',afterEvent:'S03'},
  {id:'npc_discount_peddler',image:'character_npc_discount_peddler.png',name:'行商人',kind:'discount_peddler',coat:'#67533a',face:'#c4a386',hair:'#47362c',line:'お嬢さん、今日は買い手として寄ったぜ。',minDay:5},
  {id:'npc_regular',image:'character_npc_regular.png',name:'常連客',kind:'regular',coat:'#515a4b',face:'#c1a48f',hair:'#4b4037',line:'今日も店を覗きに来たぞ。',minSold:20},
  {id:'npc_grandmother',image:'character_npc_grandmother.png',name:'老婆',kind:'grandmother',coat:'#655968',face:'#c4aa91',hair:'#b5b0a9',line:'今日はおまけしてくれるかい？',minDay:10},
  {id:'npc_neighbor_merchant',image:'character_npc_neighbor_merchant.png',name:'近隣商人',kind:'neighbor_merchant',coat:'#526053',face:'#bfa38b',hair:'#4b3e33',line:'隣の店の様子も見てきたよ。',minDay:10},
  {id:'npc_noble_messenger',image:'character_npc_noble_messenger.png',name:'貴族の使い',kind:'noble_messenger',coat:'#444b62',face:'#c5aa91',hair:'#373741',line:'主人のために品を探しております。',requiresEquipment:'shelf'}
];
// N02's customer remains available to its event and to legacy queues, never to new daily lotteries.
const RETURN_CUSTOMER={id:'npc_return_customer',image:'character_npc_return_customer.png',name:'返品された羽根の客',kind:'return_customer',coat:'#4c5961',face:'#b9a08b',hair:'#383a40',line:'今度こそ静かな品を選びたいね。'};
// Event-only actors use fixed IDs and never enter the ordinary customer lottery.
const EVENT_ONLY_CUSTOMERS={
 npc_fake_peddler:{id:'npc_fake_peddler',image:'character_npc_fake_peddler.png',name:'偽物の行商人',coat:'#64503c',face:'#bc9e85',hair:'#49372c'},
 npc_wingless_child:{id:'npc_wingless_child',image:'character_npc_wingless_child.png',name:'翼のない子ども',coat:'#57606b',face:'#c1aa97',hair:'#72675b'}
};
const LEGACY_CUSTOMER_INDEX=[...CUSTOMERS.slice(0,7),RETURN_CUSTOMER,...CUSTOMERS.slice(8)];
const CUSTOMER_BY_ID={...Object.fromEntries(CUSTOMERS.map(c=>[c.id,c])),[RETURN_CUSTOMER.id]:RETURN_CUSTOMER,...EVENT_ONLY_CUSTOMERS};
const NORMAL_EVENT_CUSTOMER_IDS={N01:'npc_passerby',N02:'npc_return_customer',N03:'npc_discount_peddler',N04:'npc_regular',N06:'npc_grandmother',N07:'npc_fake_peddler',N09:'npc_wingless_child',N10:'npc_neighbor_merchant',N11:'npc_noble_messenger'};
const SPECIAL_EVENT_CUSTOMER_IDS={S01:'npc_covered_guest',S02:'npc_masked_collector',S03:'npc_smuggler',S05:'npc_auctioneer',S06:'npc_hooded_guest',D01:'npc_debt_collector',D02:'npc_debt_collector',D03:'npc_debt_collector'};
const SPECIAL_EVENT_CUSTOMERS={
 npc_covered_guest:{id:'npc_covered_guest',image:'character_npc_covered_guest.png',name:'顔を隠した客'},
 npc_masked_collector:{id:'npc_masked_collector',image:'character_npc_masked_collector.png',name:'仮面の収集家'},
 npc_auctioneer:{id:'npc_auctioneer',image:'character_npc_auctioneer.png',name:'競売人'},
 npc_hooded_guest:{id:'npc_hooded_guest',image:'character_npc_hooded_guest.png',name:'フードの客'},
 npc_debt_collector:{id:'npc_debt_collector',image:'character_npc_debt_collector.png',name:'借金取り'}
};
function customerForStep(step){return CUSTOMER_BY_ID[step?.customerId]||LEGACY_CUSTOMER_INDEX[step?.customerIndex]||CUSTOMERS[0];}
function eligibleCustomers(s=state){return CUSTOMERS.filter(c=>(!c.minDay||s.day>=c.minDay)&&(!c.minSold||s.unitsSold>=c.minSold)&&(!c.afterEvent||s.eventsSeen?.includes(c.afterEvent))&&(!c.requiresEquipment||s.equipment[c.requiresEquipment]));}
const SPEECH={
  prepare:['ふふん、今日も優雅に商売して差し上げますわ。','一流の鑑定眼があるのですもの、きっと儲かりますわ！'],
  opening:['さあ！ 本日も華麗に稼ぎますわよ！'],
  customer:['いらっしゃいませ。ご希望は何かしら？','まあ、お目が高いですわね。'],
  appraisalA:['ふふん！ 私の鑑定眼に狂いはありませんわ！'],
  appraisalOther:['この品の真価は、私にはお見通しですわ。'],
  sold:['お買い上げ、ありがとうございますわ！'],
  expensive:['おーっほっほ！ これぞ私の商才ですわ！'],
  reject:['まあ！ 価値が分からないなんて、困ったお客様ですこと。'],
  empty:['あら……品切れですの。これは失礼しましたわ。'],
  zero:['……今日は客の見る目がなかっただけですわ！'],
  loss:['お、おかしいですわ……計算が合いません……'],
  closed:['本日の営業はこれにて終了ですわ。帳簿を確認しましょう。'],
  bought:['素晴らしい品を手に入れましたわ！'],
  repaid:['借金が減りましたわ。もちろん計算どおりですのよ。'],
  victory:['ついに完済！ 私の才能を証明してみせましたわ！']
};
const KEY='angel-curio-shop-v02',LEGACY_KEY='angel-curio-shop-v01';const QUALITY={A:1.5,B:1,C:.7};
const APPRAISAL_EFFECT={commonUnknown:.96,premiumUnknown:.96,luxuryUnknown:.94,restrictedUnknown:.9,knownQualityA:1.04,knownLuxuryChance:1.02};
const SALES_SPEED={normal:0,x2:650,x4:270};
const LOW_STOCK_LIMIT=2;
const REPUTATION_RANKS=Object.freeze([
  {level:1,min:0,title:'無名の小店',trafficBonus:0,chanceBonus:0,tipRate:0,perkText:'標準営業'},
  {level:2,min:50,title:'街の評判店',trafficBonus:1,chanceBonus:0,tipRate:0,perkText:'来客候補＋1人'},
  {level:3,min:130,title:'噂の骨董堂',trafficBonus:1,chanceBonus:.03,tipRate:0,perkText:'来客候補＋1人・購入率＋3%'},
  {level:4,min:250,title:'王都の名門店',trafficBonus:2,chanceBonus:.04,tipRate:.04,perkText:'来客候補＋2人・購入率＋4%・心付け＋4%'},
  {level:5,min:420,title:'伝説の珍品商',trafficBonus:2,chanceBonus:.06,tipRate:.08,perkText:'来客候補＋2人・購入率＋6%・心付け＋8%'}
]);
let hasStoredGame=!!localStorage.getItem(KEY),hasLegacyGame=!!localStorage.getItem(LEGACY_KEY);
const $=s=>document.querySelector(s),fmt=n=>Math.round(n).toLocaleString('ja-JP')+' G',rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const product=id=>PRODUCTS.find(p=>p.id===id),escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const randomQuality=(weights=[.2,.5,.3])=>{let r=Math.random();return r<weights[0]?'A':r<weights[0]+weights[1]?'B':'C'};
let state,tab='shop',selected=null,flash=0,flashTag='',flashSerial=0,routeId='market',marketPage=0,codexPage=0,codexListPage=0,buyAmounts={},autoTimer=null;
function playSE(name,opts){if(typeof SE!=='undefined')SE.play(name,opts);}
const tierUnlocked=(p,s=state)=>p.tier===0||p.tier===1&&s.equipment.shelf||p.tier===2&&s.equipment.case||p.tier===3&&s.equipment.cellar;
const unlockedProducts=(s=state)=>PRODUCTS.filter(p=>tierUnlocked(p,s));
function marketStockChance(routeId,p){return routeId==='market'&&p.tier===1?.22:routeId==='peddler'&&p.tier===1?.45:[1,.9,.65,.45][p.tier];}
function shuffleMarketItems(items){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=rnd(0,i);[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
function applyMarketBargains(s){
  for(const [id] of Object.entries(ROUTES)){
    const display=s.marketDisplay?.[id]||[];
    if(display.some(k=>s.market[id]?.[k]?.bargain))continue;
    const pool=display.filter(k=>s.market[id]?.[k]?.stock>0);
    if(!pool.length)continue;
    if(id!=='market'&&Math.random()>=0.65)continue;
    const pick=pool[rnd(0,pool.length-1)],m=s.market[id][pick];
    m.origPrice=m.price;
    m.price=Math.max(1,Math.round(m.price*0.82));
    m.bargain=true;
  }
}
// Five cards are chosen once and saved for the day. Sold-out cards retain their place.
function refreshMarket(s){s.market={};s.marketDisplay={};for(const [id,route] of Object.entries(ROUTES)){s.market[id]={};for(const p of PRODUCTS){const available=route.items.includes(p.id)&&tierUnlocked(p,s);s.market[id][p.id]={price:Math.max(1,Math.round(p.base*route.mult*(.9+Math.random()*.2))),stock:available&&Math.random()<marketStockChance(id,p)?rnd(1,p.tier>=2?2:4):0,equipmentLocked:route.items.includes(p.id)&&!tierUnlocked(p,s),bargain:false};}s.marketDisplay[id]=shuffleMarketItems(route.items.filter(key=>s.market[id][key]?.stock>0)).slice(0,5);if(!s.marketDisplay[id].length){const unlocked=shuffleMarketItems(route.items.filter(key=>tierUnlocked(product(key),s)));if(unlocked.length){const key=unlocked[0],p=product(key);s.market[id][key].stock=rnd(1,p.tier>=2?2:4);s.marketDisplay[id].push(key);}}}applyMarketBargains(s);}
// Older saves have market stocks but no selected-card list. Reconstruct without another draw.
function restoreMarketDisplay(s){s.marketDisplay={};for(const [id,route] of Object.entries(ROUTES)){const available=route.items.filter(key=>tierUnlocked(product(key),s)&&s.market[id]?.[key]?.stock>0);s.marketDisplay[id]=available.sort((a,b)=>{const rank=key=>{let hash=0;for(const c of `${s.day}:${id}:${key}`)hash=((hash<<5)-hash+c.charCodeAt(0))|0;return hash>>>0;};return rank(a)-rank(b);}).slice(0,5);}}
// Buying an upgrade may introduce new merchandise, but never re-rolls existing stock.
function extendMarketForEquipment(s){for(const [id,route] of Object.entries(ROUTES)){s.marketDisplay[id]??=[];const unlockedNewly=[];for(const key of shuffleMarketItems(route.items)){const p=product(key),m=s.market[id]?.[key];if(!p||!m||!tierUnlocked(p,s)||!m.equipmentLocked)continue;m.stock=Math.random()<marketStockChance(id,p)?rnd(1,p.tier>=2?2:4):0;m.equipmentLocked=false;unlockedNewly.push(key);if(m.stock>0&&s.marketDisplay[id].length<5)s.marketDisplay[id].push(key);}if(!s.marketDisplay[id].length){const pool=unlockedNewly.length?unlockedNewly:shuffleMarketItems(route.items.filter(k=>tierUnlocked(product(k),s)));if(pool.length){const key=pool[0],p=product(key),m=s.market[id]?.[key];if(m){m.stock=Math.max(1,m.stock||rnd(1,p.tier>=2?2:4));m.equipmentLocked=false;s.marketDisplay[id].push(key);}}}}applyMarketBargains(s);}
function newState(){const s={version:2,day:1,cash:RULES.cash,debt:RULES.debt,principal:RULES.debt,phase:'prepare',inventory:[],display:{},shelfSlots:PRODUCTS.slice(0,12).map(p=>p.id),bulkDisplayMode:'recommended',prices:{},market:{},marketDisplay:{},equipment:Object.fromEntries(Object.keys(EQUIPMENT).map(x=>[x,false])),routes:{market:true},codex:{},sales:0,cogs:0,fees:0,expense:0,repaid:0,unitsSold:0,soldById:{},salesHistory:[],saleSerial:0,operatingExpense:0,wasteLoss:0,eventIncome:0,storyOutcomes:{},eventsSeen:[],eventCheckedDay:0,eventEffects:eventEffectsDefault(),log:[],report:null,finished:false,won:false,ending:null,free:false,service:null,speedMode:'normal',autoPaused:false,activeEvent:null,warningDismissed:null,debtCelebrationSeen:false,debtCelebration:null,firstAppraisalHintSeen:false,firstDisplayHintSeen:false,lateAdviceSeen:false,specialOrder:null,nextOrderDay:3,specialOrdersCompleted:0,orderSerial:0,profitStreak:0,lastReputationLevel:1,dialogue:{key:'prepare',text:SPEECH.prepare[0],mood:'proud'},muted:false,introSeen:false,postOpeningStep:0,analytics:{outsideSales:0,legacyIncomplete:false,equipmentCompletedDay:null,debtPaidDay:null}};for(const p of PRODUCTS)s.prices[p.id]=p.price;refreshMarket(s);s.demand=demandInitial(s.day);return s;}
function load(){let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}if(!s||typeof s!=='object'||!Array.isArray(s.inventory)||!s.market)return newState();
  const d=newState();for(const key of Object.keys(d))if(s[key]!==undefined)d[key]=s[key];d.prices={...d.prices,...s.prices};d.equipment={...d.equipment,...s.equipment};d.routes={...d.routes,...s.routes};d.codex={...d.codex,...s.codex};d.eventEffects={...eventEffectsDefault(),...s.eventEffects};d.eventsSeen=Array.isArray(s.eventsSeen)?s.eventsSeen.filter(id=>NORMAL_EVENTS[id]||SPECIAL_EVENTS[id]||DEBT_EVENT_DATA[id]):[];d.salesHistory=Array.isArray(s.salesHistory)?s.salesHistory:[];d.soldById=s.soldById&&typeof s.soldById==='object'?s.soldById:{};d.storyOutcomes=s.storyOutcomes&&typeof s.storyOutcomes==='object'?s.storyOutcomes:{};
  d.specialOrdersCompleted=Number(s.specialOrdersCompleted)||0;d.orderSerial=Number(s.orderSerial)||0;d.profitStreak=Number(s.profitStreak)||0;d.nextOrderDay=Number(s.nextOrderDay)||3;d.specialOrder=s.specialOrder&&product(s.specialOrder.productId)?s.specialOrder:null;
  // The additive analytics fields do not change the existing save key or economy state.
  if(s.analytics&&typeof s.analytics==='object')d.analytics={...d.analytics,...s.analytics};else d.analytics.legacyIncomplete=!!(s.sales||s.repaid||s.day>1);
  d.undisplayedNoticeDismissed=typeof s.undisplayedNoticeDismissed==='string'?s.undisplayedNoticeDismissed:null;
  d.lateAdvicePending=!!s.lateAdvicePending;
  if(s.lateAdviceSeen===undefined&&d.day>60){d.lateAdviceSeen=true;d.lateAdvicePending=false;}
  // Any save created before the opening existed is a continuing playthrough.
  if(s.introSeen===undefined){d.introSeen=true;d.postOpeningStep=2;}
  if(s.debtCelebrationSeen===undefined&&d.debt===0)d.debtCelebrationSeen=true;
  // Ver.56 and earlier could save the shop while post-opening dialogue still locked all controls.
  // Recover those Day 1 saves without resetting their market, inventory or money.
  if(d.introSeen&&d.postOpeningStep<2){d.postOpeningStep=2;d.dialogue={key:'prepare',text:SPEECH.prepare[0],mood:'proud'};}
  // Existing v0.1 saves used prepare/closed; preserve those phases. Future customer queue is persisted independently.
  if(d.phase==='serving'&&!d.service){d.phase='closed';d.report=d.report||{day:d.day,sales:0,cogs:0,lines:['前回の接客記録を復旧できませんでした。売上・在庫は保持しています。']};}
  // Legacy queues stored only customerIndex (0–5). Preserve their identities on load.
  if(Array.isArray(d.service?.queue))for(const step of d.service.queue){if(!CUSTOMER_BY_ID[step.customerId]){const old=LEGACY_CUSTOMER_INDEX[step.customerIndex];step.customerId=(old||CUSTOMERS[0]).id;}}
  if(!['prepare','serving','closed'].includes(d.phase))d.phase='prepare';
  if(d.ending&&(!ENDING_STILLS[d.ending.id]||!['still','result'].includes(d.ending.stage)))d.ending=null;
  d.inventory=d.inventory.filter(x=>product(x.id)&&x.qty>0&&QUALITY[x.quality]);
  // Migrate old paginated shelves to twelve stable, individually assignable slots.
  const slots=Array.isArray(s.shelfSlots)?s.shelfSlots:PRODUCTS.slice(0,12).map(p=>p.id);
  const seen=new Set();d.shelfSlots=Array.from({length:12},(_,i)=>{const id=slots[i];if(!product(id)||seen.has(id))return null;seen.add(id);return id;});
  d.display={...d.display,...s.display};for(const p of PRODUCTS){const total=d.inventory.filter(x=>x.id===p.id).reduce((a,x)=>a+x.qty,0);d.display[p.id]=Math.max(0,Math.min(total,Number.isFinite(Number(d.display[p.id]))?Math.floor(Number(d.display[p.id])):total));}
  for(const p of PRODUCTS)if(!d.shelfSlots.includes(p.id))d.display[p.id]=0;
  if(!SALES_SPEED[d.speedMode])d.speedMode='normal';
  if(d.dialogue?.key==='stock-warning'){const key=d.phase==='closed'?'closed':'prepare';d.dialogue={key,text:SPEECH[key][0],mood:'proud'};}
  if(!d.market.market)refreshMarket(d);
  else if(!s.marketDisplay||Object.keys(ROUTES).some(id=>!Array.isArray(s.marketDisplay[id])))restoreMarketDisplay(d);
  else for(const [id,route] of Object.entries(ROUTES))d.marketDisplay[id]=[...new Set(d.marketDisplay[id])].filter(key=>route.items.includes(key)&&tierUnlocked(product(key),d)).slice(0,5);
  // Preserve unrolled, equipment-locked inventory for saves created before slot tracking.
  for(const [id,route] of Object.entries(ROUTES))for(const key of route.items){const m=d.market[id]?.[key],p=product(key);if(m&&!tierUnlocked(p,d))m.equipmentLocked=true;}
  extendMarketForEquipment(d);
  if(!s.demand)d.demand=demandInitial(d.day);
  d.lastReputationLevel=Number(s.lastReputationLevel)||reputationInfo(d).level;
  return d;}
state=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));hasStoredGame=true;}catch{}}
// Upgrade an existing valid save once, preserving its market and all economic fields.
if(hasStoredGame){try{const legacy=JSON.parse(localStorage.getItem(KEY));if(legacy&&Array.isArray(legacy.inventory)&&legacy.market&&!legacy.demand&&!state.finished)save();}catch{}}
function say(key,mood='proud',i=0){state.dialogue={key,text:(SPEECH[key]||SPEECH.prepare)[i%((SPEECH[key]||SPEECH.prepare).length)],mood};}
function cap(){return 12+(state.equipment.shelf?8:0)+(state.equipment.case?6:0)+(state.equipment.cellar?12:0);}function stock(){return state.inventory.reduce((a,x)=>a+x.qty,0)}function qty(id){return state.inventory.filter(x=>x.id===id).reduce((a,x)=>a+x.qty,0)}
function displayed(id){if(!state.shelfSlots.includes(id))return 0;return Math.max(0,Math.min(qty(id),state.display[id]??qty(id)));}function displayStock(){return unlockedProducts().reduce((a,p)=>a+displayed(p.id),0)}
function inventoryWarning(){if(!['closed','prepare'].includes(state.phase)||state.finished)return null;if(state.day===1&&state.phase==='prepare'&&stock()===0&&state.sales===0)return null;const n=displayStock();return n===0?'empty':n<=LOW_STOCK_LIMIT?'low':null;}
function stockWarningText(warning){if(state.day===RULES.days&&!state.free)return '今日は最後の営業日ですわ。残りの商品を販売し、借金と最終精算を確認しましょう。';return warning==='empty'?'まあ！ 明日販売する商品がありませんわ！':'このままでは、すぐに棚が空っぽになってしまいますわね……';}
// The warning is a temporary dialogue overlay; preserve the underlying narrative line.
function speakStockWarning(){return inventoryWarning();}
function record(text){state.log.unshift(`第${state.day}日：${text}`);state.log=state.log.slice(0,100)}
function ensureAnalytics(){if(!state.analytics)state.analytics={outsideSales:0,legacyIncomplete:state.sales>0,equipmentCompletedDay:null,debtPaidDay:null};return state.analytics;}
function recordOutsideSale(delta){const stats=ensureAnalytics();stats.outsideSales+=delta;}
function completedSales(s=state){return (s.salesHistory||[]).filter(x=>x&&!x.returned&&product(x.id));}
function demandSaleStats(sales=completedSales()){const known=sales.filter(x=>typeof x.popularAtSale==='boolean'&&typeof x.boomActiveAtSale==='boolean'&&typeof x.boomAtSale==='boolean');return {known:known.length,total:sales.length,popular:known.filter(x=>x.popularAtSale).length,active:known.filter(x=>x.boomActiveAtSale).length,target:known.filter(x=>x.boomAtSale).length};}
function demandSaleTags(x){return [x.popularAtSale?'本日人気':null,x.boomAtSale?'ブーム対象':null].filter(Boolean).join('・');}
function latestSaleDay(id,s=state){const sold=completedSales(s).filter(x=>x.id===id);return sold.length?Math.max(...sold.map(x=>x.day)):null;}
function saleDemandLabel(id){const boom=demandBoomFor(),parts=[state.demand?.popularId===id?'本日人気':null,boom?'ブーム期間中':null,boom&&DEMAND_BOOMS[boom.id].ids.includes(id)?'ブーム対象':null].filter(Boolean);return parts.length?`【${parts.join('・')}】`:'';}
function reputationScore(s=state){
  const salesPts=completedSales(s).length*2;
  const codexPts=PRODUCTS.reduce((n,p)=>n+(s.codex?.[p.id]?1:0),0)*8;
  const equipPts=Object.values(s.equipment||{}).filter(Boolean).length*12;
  const orderPts=(s.specialOrdersCompleted||0)*15;
  const streakPts=(s.profitStreak||0)*4;
  return salesPts+codexPts+equipPts+orderPts+streakPts;
}
function reputationInfo(s=state){
  const score=reputationScore(s);
  let rank=REPUTATION_RANKS[0];
  for(const r of REPUTATION_RANKS)if(score>=r.min)rank=r;
  const next=REPUTATION_RANKS.find(r=>r.level===rank.level+1)||null;
  return {...rank,score,next,toNext:next?Math.max(0,next.min-score):0};
}
function createSpecialOrder(s=state){
  const pool=unlockedProducts(s);
  if(!pool.length)return null;
  const preferred=pool.filter(p=>p.tier>=1);
  const pickPool=preferred.length&&Math.random()<.6?preferred:pool;
  const p=pickPool[rnd(0,pickPool.length-1)];
  const orderQty=p.tier===0&&p.price<=160?2:1;
  const bonusTip=p.tier>=2?240:p.tier===1?140:80;
  const rewardPrice=Math.round(p.price*orderQty*1.38)+bonusTip;
  const clients=['外套の貴族','帳面を抱えた研究者','夜市の占い師','旅の職人','貴族の使い'];
  return {id:++s.orderSerial,productId:p.id,qty:orderQty,clientName:clients[rnd(0,clients.length-1)],rewardPrice,expiresDay:Math.min(RULES.days,s.day+2),createdDay:s.day};
}
function deliverSpecialOrder(){
  const ord=state.specialOrder;
  if(!ord||state.finished||state.activeEvent||state.phase==='serving'&&state.service?.stage!=='reaction')return false;
  const p=product(ord.productId);
  if(!p||qty(p.id)<ord.qty){playSE('error');return false;}
  let need=ord.qty,totalCost=0;
  const lots=state.inventory.filter(x=>x.id===p.id&&x.qty>0).sort((a,b)=>(a.known===b.known?0:a.known?1:-1)||(a.cost-b.cost));
  for(const lot of lots){
    if(need<=0)break;
    const take=Math.min(need,lot.qty);
    lot.qty-=take;need-=take;totalCost+=lot.cost*take;
  }
  state.inventory=state.inventory.filter(x=>x.qty>0);
  state.display[p.id]=Math.max(0,Math.min(qty(p.id),displayed(p.id)));
  const pay=ord.rewardPrice;
  state.cash+=pay;state.sales+=pay;state.cogs+=totalCost;recordOutsideSale(pay);
  state.unitsSold+=ord.qty;state.soldById[p.id]=(state.soldById[p.id]||0)+ord.qty;
  state.specialOrdersCompleted=(state.specialOrdersCompleted||0)+1;
  const boom=demandBoomFor();
  state.salesHistory.push({saleId:++state.saleSerial,day:state.day,id:p.id,quality:'B',known:true,cost:totalCost,price:pay,returned:false,event:true,popularAtSale:state.demand?.popularId===p.id,boomActiveAtSale:!!boom,boomAtSale:!!boom&&DEMAND_BOOMS[boom.id].ids.includes(p.id)});
  record(`【特注達成】${ord.clientName}へ${p.name}×${ord.qty}を納品し${fmt(pay)}を獲得！`);
  state.dialogue={key:'special-order-done',text:`おーっほっほ！ ${ord.clientName}様の特注「${p.name}」を見事に納品し、${fmt(pay)}をいただきましたわ！`,mood:'happy'};
  state.specialOrder=null;
  state.nextOrderDay=state.day+rnd(2,3);
  playSE('orderComplete');
  closeModal();save();render();return true;
}
function showSpecialOrderModal(){
  closeModal();
  const ord=state.specialOrder,p=ord&&product(ord.productId),owned=p?qty(p.id):0,ready=!!(ord&&p&&owned>=ord.qty);
  const servingBlocked=state.phase==='serving'&&state.service?.stage!=='reaction';
  const rep=reputationInfo(state);
  const orderHtml=ord&&p?`<section class="special-order-card"><div class="overline small">SPECIAL COMMISSION</div><h3>📜 ${escapeHtml(ord.clientName)}からの特注依頼</h3><p>依頼品：<strong>${escapeHtml(p.name)} × ${ord.qty}点</strong>（現在所持：${owned}点）</p><p>報酬：<strong>${fmt(ord.rewardPrice)}</strong>（相場より高値＋特別謝礼込み）</p><p>期限：第${ord.expiresDay}日まで（残り ${Math.max(1,ord.expiresDay-state.day+1)}日）</p><div class="actions"><button class="btn primary" data-act="deliver-order" ${!ready||servingBlocked||state.finished?'disabled':''}>${ready?(servingBlocked?'対応完了後に納品可':`納品して ${fmt(ord.rewardPrice)} を受け取る`):`在庫不足（あと ${ord.qty-owned}点）`}</button><button class="btn small" data-tab="market" ${servingBlocked?'disabled':''}>闇市場で探す →</button></div></section>`:`<section class="special-order-card empty-order"><div class="overline small">SPECIAL COMMISSION</div><h3>📜 現在の特注依頼はありません</h3><p class="hint">常連客や貴族から数日に1度、高値買取の「特注依頼」が届きます（次回目安：第${Math.max(state.day,state.nextOrderDay||3)}日以降）。</p></section>`;
  const repRows=REPUTATION_RANKS.map(r=>`<li class="${r.level===rep.level?'current':r.level<rep.level?'cleared':''}"><strong>Lv.${r.level} ${escapeHtml(r.title)}</strong>（評判pt ${r.min}〜）：${escapeHtml(r.perkText)}</li>`).join('');
  $('#modal').innerHTML=`<div class="modal special-order-modal" role="dialog" aria-modal="true" aria-label="特注依頼と店舗評判"><button class="btn small close" data-act="close">閉じる ×</button><h2>特注依頼と店舗評判</h2>${orderHtml}<section class="reputation-box"><div class="overline small">SHOP REPUTATION</div><h3>⭐ 現在の評判：Lv.${rep.level} ${escapeHtml(rep.title)} <small>（評判pt ${rep.score}${rep.next?` ／ 次まであと ${rep.toNext}`:' ／ 最高ランク！'}）</small></h3><p class="hint">販売数・図鑑登録・設備充実・特注達成・連続黒字で評判が上がり、来客数やチップが増えます。</p><ul class="reputation-list">${repRows}</ul></section></div>`;
  $('#modal').classList.remove('hidden');$('#modal .close')?.focus();playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();
}
function undisplayedInventory(s=state){const assigned=new Set(s.shelfSlots||[]);return PRODUCTS.filter(p=>!assigned.has(p.id)&&tierUnlocked(p,s)).map(p=>({id:p.id,name:p.name,count:s.inventory.filter(l=>l.id===p.id).reduce((n,l)=>n+l.qty,0)})).filter(x=>x.count>0);}
function undisplayedSignature(s=state){return `${s.day}:${undisplayedInventory(s).map(x=>`${x.id}:${x.count}`).join('|')}`;}
function undisplayedNoticeHtml(warningVisible=false){if(state.finished||state.postOpeningStep<2||state.activeEvent||state.debtCelebration||state.phase==='serving'||warningVisible)return '';const missing=undisplayedInventory(),signature=undisplayedSignature();if(!missing.length||state.undisplayedNoticeDismissed===signature)return '';const count=missing.reduce((n,x)=>n+x.count,0);return `<aside class="undisplayed-notice" aria-label="未陳列在庫のお知らせ" role="status"><span>未陳列の商品が<strong>${missing.length}種類・${count}点</strong>あります</span><button data-act="undisplayed-choose">商品を入れ替える</button><button data-act="undisplayed-dismiss" aria-label="今回の通知を閉じる">×</button></aside>`;}
function showUndisplayedChooser(){if(state.finished||state.activeEvent||state.phase==='serving'&&state.service?.stage!=='reaction')return;const missing=undisplayedInventory();if(!missing.length)return;closeModal();const slots=state.shelfSlots.map((id,i)=>`<button class="btn small" data-shelf-choose="${i}">棚${i+1}：${id?escapeHtml(product(id)?.name||'未解放'):'空き枠'}</button>`).join('');$('#modal').innerHTML=`<div class="modal undisplayed-choice-modal" role="dialog" aria-modal="true" aria-label="未陳列商品の入れ替え"><button class="btn small close" data-act="close">閉じる ×</button><h2>未陳列商品を販売棚へ</h2><p>現在の未陳列商品：${missing.map(x=>`${escapeHtml(x.name)} ${x.count}点`).join(' ／ ')}</p><p class="hint">入れ替える棚を選んでください。次に倉庫の商品を選択できます。元の陳列商品は倉庫へ戻ります。</p><div class="undisplayed-slot-list">${slots}</div></div>`;$('#modal').classList.remove('hidden');playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();}
function header(){const vals={day:'秋・第'+state.day+'日',cash:fmt(state.cash),debt:fmt(state.debt),left:state.free?'自由営業':Math.max(0,RULES.days-state.day+1)+'日'};for(const k in vals)$('#'+k).textContent=vals[k];document.querySelectorAll('.tabs [data-tab]').forEach(x=>{x.classList.toggle('active',x.dataset.tab===tab);x.disabled=state.postOpeningStep<2||!!state.activeEvent;});$('.tabs [data-act="open"]').disabled=state.phase!=='prepare'||state.finished||state.postOpeningStep<2||!!state.activeEvent;$('.tabs [data-act="next"]').disabled=state.phase!=='closed'||state.finished||state.postOpeningStep<2||!!state.activeEvent;$('.tabs [data-act="next"]').textContent=state.day>=RULES.days&&!state.free?'最終決算へ →':'翌日へ進む →';$('.tabs [data-act="report"]').disabled=state.phase!=='closed'||!state.report||state.postOpeningStep<2||!!state.activeEvent;$('.tabs [data-act="replay"]').disabled=state.postOpeningStep<2||!!state.activeEvent;$('.tabs [data-act="title"]').disabled=!!state.activeEvent;}
function fitImagePlate(frame,stage,width,height){if(!frame||!stage)return;const availableWidth=window.innerWidth||width,availableHeight=window.innerHeight||height;const fit=Math.min(availableWidth/width,availableHeight/height);const scale=Math.max(.01,fit);frame.style.width=`${width*scale}px`;frame.style.height=`${height*scale}px`;stage.style.transform=`scale(${scale})`;}
function fitShopStage(){fitImagePlate($('.shop-image-frame'),$('.shop-image-stage'),1920,1080);}
window.addEventListener?.('resize',fitShopStage);
function fitCodexStage(){fitImagePlate($('.codex-image-frame'),$('.codex-image-stage'),1920,1080);}
window.addEventListener?.('resize',fitCodexStage);
function render(){if(state.lateAdvicePending&&!state.activeEvent&&state.phase==='prepare'&&!state.finished){state.lateAdvicePending=false;state.dialogue={key:'late-advice',text:'残り30日ですわね……珍品を仕入れるのも大切ですけれど、そろそろ手元の現金にも気を配らなくてはなりませんわ！',mood:'proud'};save();}header();const nav=$('.tabs');$('#nav-origin').appendChild(nav);document.body?.classList?.toggle('image-shop-mode',['shop','market','ledger','codex'].includes(tab));document.body?.classList?.toggle('title-codex-mode',titleCodexActive);$('#view').innerHTML=tab==='shop'?imageShopView():tab==='market'?marketImageView():tab==='ledger'?ledgerImageView():codexView();const dock=tab==='shop'?$('#shop-nav-dock'):null;if(dock)dock.appendChild(nav);if(tab==='codex')fitCodexStage();else fitShopStage();syncStoryNovel();if(selected&&tab==='shop')showProductModal(selected,false);if(!titleCodexActive)scheduleAuto();if(typeof GUIDE!=='undefined')GUIDE.sync();}
let bulkDisplayNotice='';
// The existing shelf model tracks displayed quantities within inventory lots.
// Moving goods to display changes only display counts and slot IDs, never lot quantity.
function bulkDisplay(){
 if(state.finished||state.activeEvent||state.phase==='serving'&&state.service?.stage!=='reaction')return false;
 const beforeCash=state.cash,beforeStock=stock();
 let refilled=0,added=0;
 for(const id of state.shelfSlots){if(!id||!tierUnlocked(product(id)))continue;const current=displayed(id),available=qty(id);if(available>current){state.display[id]=available;refilled++;}}
 const candidates=unlockedProducts().filter(p=>qty(p.id)>0&&!state.shelfSlots.includes(p.id));
 const known=id=>state.inventory.some(lot=>lot.id===id&&lot.qty>0&&lot.known);
 // Prefer appraised lots over unknown expensive relics, then use today's demand.
 const score=p=>{const appraised=known(p.id),safety=appraised?100:p.tier>=2?-100:0,lots=state.inventory.filter(x=>x.id===p.id&&x.qty>0);
  if(state.bulkDisplayMode==='profit')return safety+Math.max(0,(state.prices[p.id]??p.price)-Math.min(...lots.map(x=>x.cost)));
  if(state.bulkDisplayMode==='clearance')return safety+(state.day-Math.min(...lots.map(x=>Number.isInteger(x.acquiredDay)?x.acquiredDay:state.day)))*10;
  return safety+(state.demand?.popularId===p.id?30:0)+(demandMultiplier(p.id)>1.3?20:0)+p.demand;};
 candidates.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
 // Replace empty (null) slots first, then sold-out (qty === 0) slots, then locked tier slots so all in-stock items get displayed.
 const slotOrder=[];
 for(let i=0;i<state.shelfSlots.length;i++)if(!state.shelfSlots[i])slotOrder.push(i);
 for(let i=0;i<state.shelfSlots.length;i++){const id=state.shelfSlots[i];if(id&&tierUnlocked(product(id))&&qty(id)===0)slotOrder.push(i);}
 for(let i=0;i<state.shelfSlots.length;i++){const id=state.shelfSlots[i];if(id&&!tierUnlocked(product(id)))slotOrder.push(i);}
 for(const slot of slotOrder){
  if(!candidates.length)break;
  const previous=state.shelfSlots[slot];
  if(previous)state.display[previous]=0;
  const p=candidates.shift();
  state.shelfSlots[slot]=p.id;
  state.display[p.id]=qty(p.id);
  added++;
 }
 refreshFutureOffers();
 bulkDisplayNotice=added||refilled?`${added}種類を新しく陳列・${refilled}種類を補充しました`:'陳列できる商品がありません';
 if(stock()!==beforeStock||state.cash!==beforeCash)throw Error('Bulk display must not change cash or total inventory');
 playSE(added||refilled?'bulkDisplay':'error');
 save();render();return true;
}
function secondaryNavHtml(){const blocked=state.postOpeningStep<2||!!state.activeEvent;return `<nav class="secondary-image-nav" aria-label="画面移動"><button data-act="guide">遊び方</button><button data-tab="shop" ${blocked?'disabled':''}>店へ戻る</button><button data-act="title" ${state.activeEvent?'disabled':''}>タイトルへ</button></nav>`;}
const shelfSlots=()=>state.shelfSlots.map(id=>id?product(id):null);
// Every game screen resolves merchandise art from the same product ID.
function productArt(p,kind='item-art'){return `<span class="${kind}" aria-hidden="true"><span class="product-fallback">${p.icon}</span><img class="product-art-image" data-optional-image src="assets/product_${p.id}.png" alt="" loading="lazy"></span>`;}
function shelfHtml(){const wanted=state.phase==='serving'&&state.service?.stage==='offer'?state.service.queue[state.service.index]?.productId:null;
  const lotStatus=id=>{const lots=state.inventory.filter(x=>x.id===id&&x.qty>0);return {known:lots.reduce((n,x)=>n+(x.known?x.qty:0),0),unknown:lots.reduce((n,x)=>n+(x.known?0:x.qty),0),qualityA:lots.reduce((n,x)=>n+(x.known&&x.quality==='A'?x.qty:0),0)};};
  const slots=shelfSlots().map((p,i)=>{if(!p)return `<button class="good empty" data-shelf-choose="${i}" aria-label="陳列枠${i+1}に商品を置く"><span class="name">＋ 商品を置く</span></button>`;
    const unlocked=tierUnlocked(p),n=displayed(p.id),requirement=p.tier===1?'shelf':p.tier===2?'case':'cellar';if(!unlocked)return `<button class="good locked" data-shelf-choose="${i}" aria-label="${p.name}・商品を入れ替える"><span class="lock-art" aria-hidden="true">🔒</span><span class="name">未解放</span><span class="qty">${EQUIPMENT[requirement].name}</span></button>`;
    const counts=lotStatus(p.id),df=demandFlags(p.id),demandCls=df.kind==='both'?'is-super':df.kind==='boom'?'is-boom':df.kind==='popular'?'is-popular':'';return `<button class="good ${n?'in-stock':'empty'} ${wanted===p.id?'wanted':''} ${demandCls}" data-select="${p.id}" aria-label="${p.name} 陳列${n}点・鑑定済${counts.known}点・未鑑定${counts.unknown}点・品質A${counts.qualityA}点">${demandShelfTagHtml(p.id)}<span class="soldout">${n?'':'品切れ'}</span>${productArt(p,'icon-art')}<span class="name">${p.name}</span><span class="qty">陳列 ${n} · 鑑${counts.known} 未${counts.unknown} A${counts.qualityA}</span></button>`;});
  const waiting=stock()-displayStock(),openSlots=state.shelfSlots.some((id,i)=>!id&&i<12),needsRefill=state.shelfSlots.some(id=>id&&qty(id)>displayed(id));
  const shelfHint=bulkDisplayNotice||(waiting>0&&(openSlots||needsRefill)?`倉庫${waiting}点あり → 一括陳列で補充。入れ替えは棚を選択。`:'一括陳列＝空き枠・同じ品の補充／入れ替え＝棚を選択');
  return `<section class="shelf" aria-label="12枠の商品陳列棚"><span class="shelf-frame-art" aria-hidden="true"></span><div class="shelf-caption">珍品陳列室 · CURIO CABINET</div><div class="goods">${slots.join('')}</div><div class="shelf-actions"><select class="bulk-display-mode" aria-label="一括陳列の優先方針" data-bulk-mode><option value="recommended" ${state.bulkDisplayMode==='recommended'?'selected':''}>おすすめ</option><option value="profit" ${state.bulkDisplayMode==='profit'?'selected':''}>高利益</option><option value="clearance" ${state.bulkDisplayMode==='clearance'?'selected':''}>在庫整理</option></select><button class="bulk-display-btn" data-act="bulk-display" ${state.finished||state.phase==='serving'&&state.service?.stage!=='reaction'?'disabled':''}>一括陳列</button><span class="bulk-display-notice" role="status">${escapeHtml(shelfHint)}</span><button class="audio-shelf-btn" data-act="audio-settings" aria-label="設定（音量・画面表示）">設定</button><button class="guide-shelf-btn" data-act="guide">遊び方</button></div></section>`;}
function personHtml(c,index,guestSpeaking=false){const backdrop='<div class="window-arch"></div>';if(!c)return backdrop;
  const image=c.image||(c.assetId?`event_actor_${c.assetId}.png`:null);
  return `${backdrop}<div class="customer-image ${image?'has-portrait-slot':''} ${guestSpeaking?'speaking':''}" role="img" aria-label="${escapeHtml(c.name)}の立ち絵"><div class="silhouette" style="--coat:${c.coat};--face:${c.face};--hair:${c.hair}"><div class="body"></div><div class="collar"></div><div class="head"></div><div class="hair"></div><div class="eye"></div></div>${image?`<img class="customer-portrait-image" data-optional-image src="assets/${escapeHtml(image)}" alt="">`:''}</div>`;}
function showLockedModal(id){const p=product(id);if(!p||tierUnlocked(p))return;const key=p.tier===1?'shelf':p.tier===2?'case':'cellar',e=EQUIPMENT[key];closeModal();$('#modal').innerHTML=`<div class="modal" role="dialog" aria-modal="true"><button class="btn small close" data-act="close">閉じる ×</button><div class="overline">LOCKED DISPLAY</div><h2>🔒 未解放の商品枠</h2><p>この枠は「${e.name}」の購入で解放されます。</p><p class="hint">必要な設備：${e.name}（${fmt(e.price)}）</p><p class="hint">「帳簿と設備」から購入できます。設備の解放順序は従来どおりです。</p></div>`;$('#modal').classList.remove('hidden');$('#modal .close').focus();playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();}
function speedControls(){if(state.phase!=='serving')return '';return `<div class="speed-controls" aria-label="接客速度">${[['normal','通常'],['x2','×2'],['x4','×4']].map(([id,label])=>`<button class="btn small ${state.speedMode===id?'active':''}" data-speed="${id}" aria-pressed="${state.speedMode===id}">${label}</button>`).join('')}${state.speedMode!=='normal'?`<button class="btn small" data-auto-pause>${state.autoPaused?'再開 ▶':'一時停止 Ⅱ'}</button>`:''}</div>`;}
function customerOfferText(step,p){
  const kind=step.demandKind||demandFlags(p.id).kind;
  if(step.negotiated==='success')return `「なるほど、確かに見事な${p.name}だ！ それでは ${fmt(step.price)} で譲ってもらおう！」`;
  if(step.canBuy){
    if(kind==='both')return `「今いちばん話題の${p.name}！ご祝儀込みの ${fmt(step.price)} で譲っていただけますか？」`;
    if(kind==='boom')return `「流行中の${p.name}を探していたんだ！ご祝儀込みの ${fmt(step.price)} で頼みます！」`;
    if(kind==='popular')return `「今日人気の${p.name}ですね！ご祝儀込みの ${fmt(step.price)} でいただけますか？」`;
    return `「${p.name}を一つ、${fmt(step.price)}でいただけるかしら？」`;
  }
  if(step.reason==='empty')return kind?`「話題の${p.name}を探しに来たんだが……品切れか。」`:`「${p.name}を探しているんだが……品切れか。」`;
  return `「${p.name}は気になるが、${fmt(step.price)}では手が出ないな。」`;
}
function customerView(compact=false){let sv=state.service,step=sv?.queue?.[sv.index],eventGuest=state.dialogue?.speakerKind==='customer'&&Number.isInteger(state.dialogue.customerIndex)?state.dialogue.customerIndex:null,guestIndex=eventGuest??step?.customerIndex,guest=eventGuest!==null?CUSTOMERS[eventGuest]:step?customerForStep(step):null,card='';
  if(state.activeEvent&&NORMAL_EVENTS[state.activeEvent.id]){const ev=NORMAL_EVENTS[state.activeEvent.id],linked=CUSTOMER_BY_ID[NORMAL_EVENT_CUSTOMER_IDS[state.activeEvent.id]];guestIndex=undefined;guest=ev.actor?linked?{...linked,name:ev.actor}:{name:ev.actor,coat:'#534b44',face:'#b8a18e',hair:'#383034'}:null;card=`<div class="hint">秋の小事件・${state.activeEvent.id}</div><h3>${ev.title}</h3><p>${state.activeEvent.stage==='result'?'出来事がひと段落しました。':'リゼットの返事を会話欄で選んでください。'}</p>`;}
  else if(state.activeEvent&&(SPECIAL_EVENTS[state.activeEvent.id]||DEBT_EVENT_DATA[state.activeEvent.id])){const ev=state.activeEvent,def=SPECIAL_EVENTS[ev.id]||DEBT_EVENT_DATA[ev.id],actor=STORY_ACTORS[ev.id],actorId=SPECIAL_EVENT_CUSTOMER_IDS[ev.id],portrait=actorId&&(CUSTOMER_BY_ID[actorId]||SPECIAL_EVENT_CUSTOMERS[actorId]),stillActive=typeof storyNovelActive==='function'&&storyNovelActive();guestIndex=undefined;guest=!stillActive&&actor&&(ev.stage==='result'||!SPECIAL_EVENTS[ev.id]?.still||ev.line>=(SPECIAL_EVENTS[ev.id].guestFrom||0))?(portrait?{...portrait,name:actor}:{name:actor,coat:'#332f3b',face:'#a18e7b',hair:'#171721',assetId:ev.actorId}):null;card=`<div class="hint">${ev.id.startsWith('D')?'返済期限の訪問':'秋の特別事件'}・${ev.id}</div><h3>${def.title}</h3><p>${ev.id.startsWith('D')?`残債 ${fmt(state.debt)} ／ 残り${def.daysLeft}日`:'会話欄で物語を進めてください。'}</p>`;}
  else if(state.phase==='prepare')card=`<h3>開店前の静かな店内</h3><p>仕入れ・鑑定・値付けを済ませて、最初のお客様を迎えましょう。</p>`;
  else if(state.phase==='closed'){card=`<h3>本日の営業は終了</h3><p>上部の「営業報告」で売上を確認できます。帳簿で返済や設備投資を行いましょう。</p>`;}
  else if(step){const p=product(step.productId),dKind=step.demandKind||demandFlags(p.id).kind,manual=state.speedMode==='normal'||state.autoPaused,canNego=manual&&sv.stage==='offer'&&step.canBuy&&!step.negotiated&&!state.report?.counterEventDone,upsell=manual&&sv.stage==='reaction'&&sv.upsell;let controls='';let message='';
    if(sv.stage==='offer'){message=customerOfferText(step,p);
      controls=!manual?`<span class="hint">自動接客中…</span>`:step.canBuy?`<button class="btn primary" data-act="sell">販売する · ${fmt(step.price)}</button>${canNego?`<button class="btn small nego" data-act="negotiate">+15%交渉 (${Math.round(negotiateChance(step)*100)}%)</button>`:''}<button class="btn ghost small" data-act="decline">今回は売らない</button>`:`<button class="btn primary" data-act="advance">次のお客様へ →</button>`;
    }else{message=sv.reaction||'ありがとうございました。';controls=!manual?`<span class="hint">次のお客様へ移動中…</span>`:`${upsell?`<button class="btn small upsell" data-act="upsell">ついで買い：${escapeHtml(product(upsell.productId).name)} (+${fmt(upsell.price)})</button>`:''}<button class="btn primary" data-act="advance">${sv.index===sv.queue.length-1?'閉店・決算へ':'次のお客様へ →'}</button>`;}
    const dBadge=dKind?`<span class="badge badge-boom">${dKind==='both'?'W人気 +25%':dKind==='boom'?'ブーム +15%':'人気 +10%'}</span>`:'';
    card=`<div class="hint">${sv.index+1} / ${sv.queue.length}人目</div><h3>${escapeHtml(guest.name)} <span class="badge">希望：${p.name}</span>${dBadge}</h3><p>${escapeHtml(message)}</p><div class="actions">${controls}<button class="btn small" data-act="fastforward">残りの客を見送って閉店</button></div>`;
  }else card=`<h3>お客様の到着を待っています</h3>`;
  return `<section class="customer-zone ${state.dialogue?.speakerKind==='customer'?'guest-speaking':''}" aria-label="接客スペース"><div class="stage-label">接客カウンター　<button class="btn small" data-act="mute">音 ${state.muted?'OFF':'ON'}</button></div>${personHtml(guest,guestIndex,state.dialogue?.speakerKind==='customer')}<span class="counter-arch-art" aria-hidden="true"></span><span class="counter-ornament counter-ornament-left" aria-hidden="true"></span><span class="counter-ornament counter-ornament-right" aria-hidden="true"></span><span class="counter-ornament counter-ornament-top" aria-hidden="true"></span><span class="counter-ornament counter-ornament-bottom" aria-hidden="true"></span>${flash?`<div class="floating-money ${flashTag?'boom-sale':''}" key="${flash}">${flashTag?`<span class="floating-tag">✦ ${escapeHtml(flashTag)}！</span>`:''}＋${fmt(flash)}</div>`:''}${compact?`<div class="counter-speed-dock">${speedControls()}</div>`:`<div class="customer-card">${speedControls()}${card}</div>`}</section>`;}
function serviceDialogue(){const sv=state.service,step=sv?.queue?.[sv.index];if(state.phase!=='serving'||!step)return null;const p=product(step.productId),auto=state.speedMode!=='normal'&&!state.autoPaused,canNego=!auto&&sv.stage==='offer'&&step.canBuy&&!step.negotiated&&!state.report?.counterEventDone,upsell=!auto&&sv.stage==='reaction'&&sv.upsell;let speaker,text,mood,actions='';if(sv.stage==='offer'){speaker=customerForStep(step).name;mood='surprised';text=customerOfferText(step,p);actions=auto?'<span class="service-auto-label">自動接客中…</span>':step.canBuy?`<button class="btn primary" data-act="sell">販売する · ${fmt(step.price)}</button>${canNego?`<button class="btn small nego" data-act="negotiate">+15%交渉 (${Math.round(negotiateChance(step)*100)}%)</button>`:''}<button class="btn ghost" data-act="decline">今回は売らない</button>`:'<button class="btn primary" data-act="advance">次のお客様へ</button>';}else{speaker='リゼット';mood=step.canBuy?'happy':'worried';text=sv.reaction||'ありがとうございました。';actions=auto?'<span class="service-auto-label">次のお客様へ移動中…</span>':`${upsell?`<button class="btn small upsell" data-act="upsell">ついで買い：${escapeHtml(product(upsell.productId).name)} (+${fmt(upsell.price)})</button>`:''}<button class="btn primary" data-act="advance">${sv.index===sv.queue.length-1?'閉店・決算へ':'次のお客様へ'}</button>`;}return {speaker,text,mood,speakerKind:speaker==='リゼット'?'lisette':'customer',buttons:`<div class="service-dialogue-actions">${actions}<button class="btn small service-close" data-act="fastforward">残りの客を見送って閉店</button></div>`};}
function dialogueView(warning=null){const normal=state.dialogue||{text:SPEECH.prepare[0],mood:'proud'},eventDialogue=storyEventUi()||normalEventUi(),service=eventDialogue?null:serviceDialogue(),d=state.debtCelebration?{speaker:'リゼット',text:DEBT_CELEBRATION_LINES[state.debtCelebration.index],mood:'happy'}:eventDialogue||service||(warning?{speaker:'リゼット',text:stockWarningText(warning),mood:'worried'}:normal),guestSpeaking=d.speakerKind==='customer';const marks={proud:'♛',happy:'✧',surprised:'!',worried:'…',angry:'♜'};const mood={proud:'得意',happy:'笑顔',surprised:'驚き',worried:'困惑',angry:'不満'};const intro=state.introSeen&&state.postOpeningStep<2;const event=state.activeEvent;const advance=state.debtCelebration?'debt':event&&event.stage!=='choice'?(NORMAL_EVENTS[event.id]?'normal':'story'):!event&&!service&&!warning&&intro?'intro':null;const controls=eventDialogue?(advance?'':eventDialogue.buttons):service?service.buttons:'';return `<section class="dialogue ${guestSpeaking?'guest-speaking':'lisette-speaking'} ${advance?'dialogue-tappable':''}" aria-label="会話欄" ${advance?`data-dialogue-advance="${advance}" tabindex="0" role="button" aria-label="会話を次へ進める"`:''}><span class="dialog-frame-art" aria-hidden="true"></span><div class="portrait" role="img" aria-label="リゼットの顔グラフィック、${mood[d.mood]||'通常'}"><div class="hero-mark">${marks[d.mood]||'♛'}</div><img class="lisette-portrait-image" data-optional-image src="${LISETTE_PORTRAIT}" alt=""><span class="expression">${mood[d.mood]||'通常'}</span></div><div class="dialogue-text"><span class="speaker">${escapeHtml(d.speaker||'リゼット')}${d.speaker==='地の文'?'':d.speaker&&d.speaker!=='リゼット'?' ／ お客様':' ／ 元天使の店主'}</span><p>${escapeHtml(d.text)}</p>${controls}${advance?'<span class="dialogue-tap-indicator" aria-hidden="true">▼</span>':''}</div></section>`;}
function reportHtml(){const r=state.report;if(!r||state.phase!=='closed')return '';return `<section class="report" id="report"><h3>第${r.day}日 · 営業報告</h3><ul>${r.lines.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul><div class="row"><span>売上</span><strong>${fmt(r.sales)}</strong></div><div class="row"><span>売れた商品の原価</span><strong>${fmt(r.cogs)}</strong></div><div class="row"><span>粗利益</span><strong>${fmt(r.sales-r.cogs)}</strong></div></section>`;}
function shopView(){let phase=state.phase,warn=inventoryWarning(),warningVisible=warn&&state.warningDismissed!==`${state.day}:${state.phase}`;return `<div class="section-head shop-status"><div><span class="overline small">AUTUMN · SHOP FLOOR</span><h2>商店 · ${phase==='prepare'?'開店準備':phase==='serving'?'営業・接客中':'閉店・決算'}</h2></div><span class="badge">陳列 ${displayStock()}点 ／ 保管 ${stock()} / ${cap()}点</span></div>${warningVisible?`<div class="stock-warning" role="status"><span>${stockWarningText(warn)}</span></div>`:''}<div class="shop-stage"><aside class="left-decoration" aria-label="左側の装飾専用領域"><span class="decoration-slot decoration-candles" aria-hidden="true"></span><span class="decoration-slot decoration-flowers" aria-hidden="true"></span><span class="decoration-slot decoration-antique" aria-hidden="true"></span></aside>${shelfHtml()}<div class="shop-right"><div id="shop-nav-dock"></div>${customerView()}</div></div>${dialogueView()}<p class="hint shop-hint">${phase==='serving'?'接客の終了後、次のお客様へ進む前に市場・陳列を利用できます。':'棚の商品を押すと商品管理ができます。商品管理から倉庫と陳列数を調整できます。'}</p>`;}
// All positions below share the unscaled 1920 × 1080 coordinate system of the finished still.
function imageShopView(){const warning=inventoryWarning(),warningVisible=warning&&state.warningDismissed!==`${state.day}:${state.phase}`&&!state.activeEvent;return `<div class="shop-image-frame"><div class="shop-image-stage" aria-label="天使の珍品商・完成背景"><div class="image-brand">天使の珍品商</div><div class="image-stats"><div><small>営業日</small><strong>秋・第${state.day}日</strong></div><div><small>現金</small><strong>${fmt(state.cash)}</strong></div><div><small>借金残高</small><strong>${fmt(state.debt)}</strong></div><div><small>返済期限</small><strong>${state.free?'自由営業':Math.max(0,RULES.days-state.day+1)+'日'}</strong></div></div><div class="image-shelf">${shelfHtml()}</div><div id="shop-nav-dock" class="image-menu"></div><div class="image-customer">${customerView(true)}</div>${demandRumorHtml()}<div class="image-dialogue">${dialogueView(warningVisible?warning:null)}${undisplayedNoticeHtml(warningVisible)}</div></div></div>`;}
function showReportModal(){if(state.phase!=='closed'||!state.report)return;closeModal();$('#modal').innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="report-title"><button class="btn small close" data-act="close">閉じる ×</button><div class="overline">DAILY SALES REPORT</div>${reportHtml().replace('<h3>','<h2 id="report-title">').replace('</h3>','</h2>')}</div>`;$('#modal').classList.remove('hidden');$('#modal .close').focus();playSE('page');if(typeof GUIDE!=='undefined')GUIDE.sync();}
function showDemandDetails(){closeModal();$('#modal').innerHTML=`<div class="modal demand-details-modal" role="dialog" aria-modal="true" aria-label="ブーム対象商品の在庫と仕入れ状況"><button class="btn small close" data-act="close">閉じる ×</button><h2>市場の噂・詳細</h2>${demandDetailsHtml()}</div>`;$('#modal').classList.remove('hidden');playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();}
function getFullscreenBridge(){try{if(window.parent&&window.parent!==window&&window.parent.__ANGEL_FULLSCREEN__)return window.parent.__ANGEL_FULLSCREEN__;}catch{}return null;}
function getPwaBridge(){try{if(window.parent&&window.parent!==window&&window.parent.__ANGEL_PWA__)return window.parent.__ANGEL_PWA__;}catch{}return null;}
function getGameFullscreenState(){
  const bridge=getFullscreenBridge();
  if(bridge)return bridge.getState();
  const active=!!(document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement);
  const el=document.documentElement;
  const supported=!!(el&&(el.requestFullscreen||el.webkitRequestFullscreen||el.mozRequestFullScreen||el.msRequestFullscreen))&&document.fullscreenEnabled!==false;
  const standalone=!!(window.navigator?.standalone||window.matchMedia?.('(display-mode: standalone)').matches||window.matchMedia?.('(display-mode: fullscreen)').matches);
  const isIOS=/iPhone|iPod/i.test(navigator.userAgent||'');
  const isSmartphone=isIOS||(/Android/i.test(navigator.userAgent||'')&&/Mobile/i.test(navigator.userAgent||''));
  return {active,supported,standalone,isIOS,isSmartphone,isSmartphonePWA:standalone&&isSmartphone};
}
function toggleGameFullscreen(){
  const bridge=getFullscreenBridge();
  if(bridge){bridge.toggle();return;}
  const active=!!(document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement);
  if(active){
    const ex=document.exitFullscreen||document.webkitExitFullscreen||document.mozCancelFullScreen||document.msExitFullscreen;
    try{Promise.resolve(ex?.call(document)).catch(()=>{});}catch{}
  }else{
    const el=document.documentElement,req=el&&(el.requestFullscreen||el.webkitRequestFullscreen||el.mozRequestFullScreen||el.msRequestFullscreen);
    try{Promise.resolve(req?.call(el)).catch(()=>{});}catch{}
  }
}
const SAVE_BACKUP_FORMAT='angel-curio-shop-save-backup-v1';
const SAVE_BACKUP_KEYS=[KEY,LEGACY_KEY,'angel-curio-shop-bgm-settings-v1','angel-curio-shop-se-settings-v1','angel-curio-shop-guide-seen-v2'];
let saveBackupMessage='',saveBackupError=false;
function buildSaveBackupPayload(){
  const keys={};
  for(const k of SAVE_BACKUP_KEYS){
    try{
      const raw=localStorage.getItem(k);
      if(raw!==null)keys[k]=raw;
    }catch{}
  }
  return {format:SAVE_BACKUP_FORMAT,appId:'angel-curio-shop',exportedAt:new Date().toISOString(),keys};
}
function parseAndValidateSaveBackup(jsonText){
  let parsed;
  try{parsed=JSON.parse(String(jsonText||''));}catch{return {ok:false,error:'JSONの形式が正しくありません。既存のセーブデータは変更していません。'};}
  if(!parsed||typeof parsed!=='object'||parsed.format!==SAVE_BACKUP_FORMAT||!parsed.keys||typeof parsed.keys!=='object'){
    return {ok:false,error:'『天使の珍品商』のセーブバックアップファイルではありません。既存データは保護されています。'};
  }
  const validated={};
  for(const k of SAVE_BACKUP_KEYS){
    if(!(k in parsed.keys))continue;
    const raw=parsed.keys[k];
    if(typeof raw!=='string')return {ok:false,error:`保存項目（${k}）の形式が不正です。既存データは変更していません。`};
    if(k===KEY){
      let mainSave;
      try{mainSave=JSON.parse(raw);}catch{return {ok:false,error:'90日版セーブデータが破損しているため読み込みを中止しました。'};}
      if(!mainSave||typeof mainSave!=='object'||!Array.isArray(mainSave.inventory)||!mainSave.market||typeof mainSave.market!=='object'){
        return {ok:false,error:'90日版セーブデータに必要な項目が不足しているため読み込みを中止しました。'};
      }
    }
    validated[k]=raw;
  }
  if(Object.keys(validated).length===0){
    return {ok:false,error:'バックアップ内に復元可能なデータが含まれていませんでした。'};
  }
  return {ok:true,keys:validated};
}
function exportSaveBackup(){
  try{
    if(hasStoredGame)save();
    const payload=buildSaveBackupPayload();
    const text=JSON.stringify(payload,null,2);
    const blob=new Blob([text],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const now=new Date();
    const stamp=`${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    const a=document.createElement('a');
    a.href=url;
    a.download=`angel-curio-shop-save-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1500);
    saveBackupError=false;
    saveBackupMessage='セーブデータをJSONファイルとして書き出しました。';
    playSE('page');
    return true;
  }catch{
    saveBackupError=true;
    saveBackupMessage='セーブデータの書き出しに失敗しました。';
    playSE('error');
    return false;
  }
}
function importSaveBackupText(jsonText,fromTitle=false){
  const res=parseAndValidateSaveBackup(jsonText);
  if(!res.ok){
    saveBackupError=true;
    saveBackupMessage=res.error;
    playSE('error');
    if(fromTitle)showTitleScreen('settings');else showAudioModal();
    return false;
  }
  try{
    for(const [k,v] of Object.entries(res.keys)){
      localStorage.setItem(k,v);
    }
    hasStoredGame=!!localStorage.getItem(KEY);
    hasLegacyGame=!!localStorage.getItem(LEGACY_KEY);
    if(typeof BGM.reloadSettings==='function')BGM.reloadSettings();
    if(typeof SE!=='undefined'&&typeof SE.reloadSettings==='function')SE.reloadSettings();
    if(hasStoredGame){
      state=load();
    }
    saveBackupError=false;
    saveBackupMessage='セーブデータを読み込みました。進行状況・設定を復元しています。';
    playSE('appraise');
    if(fromTitle){
      showTitleScreen('settings');
    }else{
      render();
      showAudioModal();
    }
    return true;
  }catch{
    saveBackupError=true;
    saveBackupMessage='端末の保存領域に書き込めませんでした。空き容量をご確認ください。';
    playSE('error');
    if(fromTitle)showTitleScreen('settings');else showAudioModal();
    return false;
  }
}
function promptImportSaveBackup(fromTitle=false){
  const input=document.createElement('input');
  input.type='file';
  input.accept='.json,application/json';
  input.addEventListener('change',()=>{
    const file=input.files?.[0];
    if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>importSaveBackupText(String(reader.result||''),fromTitle);
    reader.onerror=()=>{
      saveBackupError=true;
      saveBackupMessage='ファイルの読み込みに失敗しました。';
      playSE('error');
      if(fromTitle)showTitleScreen('settings');else showAudioModal();
    };
    reader.readAsText(file,'utf-8');
  });
  input.click();
}
function syncAudioModalFullscreenButton(){
  const btn=$('#modal .modal-fs-btn');if(!btn)return;
  const st=getGameFullscreenState();
  btn.dataset.fullscreen=st.active?'true':'false';
  btn.setAttribute('aria-pressed',st.active?'true':'false');
  btn.setAttribute('aria-label',st.active?'全画面表示を解除':'全画面表示に切り替え');
  const label=btn.querySelector('.modal-fs-label');
  if(label)label.textContent=st.active?'EXIT FULLSCREEN':'FULLSCREEN';
}
function showAudioModal(){
  closeModal();
  const bgm=BGM.getSettings(),se=typeof SE!=='undefined'?SE.getSettings():{volume:75,muted:!!state.muted},fs=getGameFullscreenState(),pwa=getPwaBridge()?.getState?.()||null;
  const fsGroupHtml=fs.isSmartphonePWA?'':`<div class="audio-setting-group"><div class="audio-setting-row"><strong>画面表示</strong><button class="btn small modal-fs-btn" data-act="modal-fullscreen-toggle" data-fullscreen="${fs.active?'true':'false'}" aria-pressed="${fs.active?'true':'false'}" aria-label="${fs.active?'全画面表示を解除':'全画面表示に切り替え'}"><svg class="modal-fs-expand" viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg><svg class="modal-fs-exit" viewBox="0 0 24 24" aria-hidden="true"><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="14" y1="10" x2="21" y2="3"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg><span class="modal-fs-label">${fs.active?'EXIT FULLSCREEN':'FULLSCREEN'}</span></button></div><p class="hint" style="margin:0">PCでは「Esc」キーでも全画面を解除できます。</p></div>`;
  const saveStatusHtml=saveBackupMessage?`<p class="save-backup-status ${saveBackupError?'is-error':''}" role="status">${escapeHtml(saveBackupMessage)}</p>`:'';
  const pwaInfoHtml=pwa?`<div class="audio-setting-group"><div class="audio-setting-row"><strong>アプリ情報${pwa.version?`（v${escapeHtml(pwa.version)}）`:''}</strong><button class="btn small" data-act="modal-check-update">${pwa.hasUpdate?'更新待機中（タイトルで適用）':'更新を確認'}</button></div><p class="hint" style="margin:0">${pwa.online?'プレイ中に強制リロードは行いません。最新版がある場合はタイトル画面で安全に適用できます。':'現在はオフラインキャッシュで動作しています。'}</p></div>`:'';
  $('#modal').innerHTML=`<div class="modal audio-settings-modal" role="dialog" aria-modal="true" aria-label="設定（音量・画面表示・セーブ管理）"><button class="btn small close" data-act="close">閉じる ×</button><div class="overline">SETTINGS</div><h2>設定</h2>${fsGroupHtml}<div class="audio-setting-group"><div class="audio-setting-row"><strong>BGM</strong><button class="btn small" data-act="modal-bgm-toggle">BGM ${bgm.enabled?'ON':'OFF'}</button></div><label for="bgm-volume">BGM音量：<span id="bgm-volume-label">${bgm.volume}</span>％</label><input id="bgm-volume" aria-label="BGM音量" type="range" min="0" max="100" step="1" value="${bgm.volume}"></div><div class="audio-setting-group"><div class="audio-setting-row"><strong>効果音（SE）</strong><button class="btn small" data-act="modal-se-toggle">効果音 ${state.muted?'OFF':'ON'}</button></div><label for="se-volume">効果音音量：<span id="se-volume-label">${se.volume}</span>％</label><input id="se-volume" aria-label="効果音音量" type="range" min="0" max="100" step="1" value="${se.volume}"></div><div class="audio-setting-group"><div class="audio-setting-row"><strong>セーブデータの引き継ぎ・保護</strong></div><div class="save-backup-actions"><button class="btn small" data-act="save-export">セーブを書き出す</button><button class="btn small" data-act="save-import">セーブを読み込む</button></div><p class="hint" style="margin:0">ブラウザー版とアプリ版の間での引き継ぎや、万が一のバックアップに利用できます。</p>${saveStatusHtml}</div>${pwaInfoHtml}<p class="hint">BGMは低い％ほど静かに聴こえるよう調整されています。音量設定は自動保存されます。</p><p class="studio-credit-line">© 2026 Tovrinea Studio</p></div>`;
  $('#modal').classList.remove('hidden');$('#modal .close')?.focus();playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();
}
window.addEventListener?.('message',e=>{if(e.origin===location.origin&&e.data?.type==='unified-viewport-sync')syncAudioModalFullscreenButton();});
document.addEventListener?.('fullscreenchange',syncAudioModalFullscreenButton);
const purchaseQuantity=id=>Math.max(1,Math.min(10,buyAmounts[`${routeId}:${id}`]||1));
const marketBulkDiscountRate=n=>n>=3?.94:1;
const marketTotalPrice=(unitPrice,n)=>Math.max(1,Math.round(unitPrice*n*marketBulkDiscountRate(n)));
function purchaseError(id,n=1){const p=product(id),m=state.market[routeId]?.[id];if(!p||!m||!tierUnlocked(p)||!ROUTES[routeId].items.includes(id)||!state.marketDisplay[routeId]?.includes(id))return 'この商品はこのルートで仕入れられません。';if(!state.routes[routeId])return 'まず仕入れルートの開拓が必要です。';if(!['prepare','closed','serving'].includes(state.phase)||state.finished||state.activeEvent)return '現在は仕入れできません。';if(state.phase==='serving'&&(!state.service||state.service.stage!=='reaction'||tab==='shop'))return '接客を終えてから仕入れへ移動してください。';if(!Number.isInteger(n)||n<1||n>10)return '購入数量は1〜10個です。';if(m.stock<n)return `入荷数不足（残り${m.stock}点）`;if(cap()-stock()<n)return `保管容量不足（空き${cap()-stock()}点）`;const total=marketTotalPrice(m.price,n);if(state.cash<total)return `現金不足（必要 ${fmt(total)}）`;return null;}
function purchaseWidget(p,m){const n=purchaseQuantity(p.id),reason=purchaseError(p.id,n),total=marketTotalPrice(m.price,n);return `<div class="purchase-widget"><div class="purchase-amount"><button class="btn small" data-buy-qty="${p.id}" data-delta="-1" ${n<=1?'disabled':''}>−</button><strong>${n}個</strong><button class="btn small" data-buy-qty="${p.id}" data-delta="1" ${n>=10?'disabled':''}>＋</button></div><div class="purchase-total">合計 ${fmt(total)}${n>=3?' (6%引)':''}</div><button class="btn primary small" data-buy-many="${p.id}" ${reason?'disabled':''}>まとめて仕入れる</button><button class="btn small" data-buy="${p.id}" ${purchaseError(p.id,1)?'disabled':''}>1点仕入れ</button>${reason?`<p class="purchase-error">${escapeHtml(reason)}</p>`:''}</div>`;}
function marketView(){const route=ROUTES[routeId],market=state.market[routeId]||{},routeArt={market:['⚖','地上の闇市場'],peddler:['♧','墜翼者の行商人'],auction:['♜','密輸商人の地下競売'],heaven:['✧','天上の密輸ルート']};const servingLocked=state.phase==='serving'&&state.service?.stage!=='reaction';const routeEntries=Object.entries(ROUTES);const routeCards=routeEntries.map(([id,r],i)=>{const unlocked=!!state.routes[id],selected=id===routeId,art=routeArt[id]||[['⚖',''],['♧',''],['♜',''],['✧','']][i];return `<div class="market-route ${selected?'current':''} ${unlocked?'':'route-locked'}"><button class="route-picker" data-route="${id}" aria-pressed="${selected}"><span class="route-art" aria-hidden="true"><span>${art[0]}</span><img data-optional-image src="assets/route_${id}.png" alt=""></span><span class="route-details"><strong>${r.name}</strong><small>${r.desc}</small></span></button>${unlocked?'<span class="route-availability">利用可能</span>':`<button class="route-unlock" data-unlock-route="${id}" ${servingLocked||state.finished||state.cash<r.price?'disabled':''}>解放 ${fmt(r.price)}</button>`}</div>`;}).join('');const items=(state.marketDisplay[routeId]||[]).filter(id=>route.items.includes(id)&&tierUnlocked(product(id))).map(product);return `<div class="market-stage"><section class="market-left"><div class="market-heading"><div><span class="overline">SUPPLY ROUTES · DAILY MARKET</span><h2>✧ 闇市場 ― 仕入れ</h2><p>日替わり相場・毎日特売品あり。3点以上まとめ買いで6%割引！</p></div><span class="badge">空き容量 ${cap()-stock()}点</span></div><div class="market-products"><div class="market-grid">${items.map(p=>{const m=market[p.id]||{price:0,stock:0},owned=qty(p.id);return `<article class="card market-product"><div class="market-product-head"><div class="item-art" aria-hidden="true"><span>${p.icon}</span><img data-optional-image src="assets/product_${p.id}.png" alt=""></div><div class="market-product-info"><h3>${p.name}${m.bargain?' [特売-18%]':''}</h3><p class="hint">${p.desc}</p><div class="price">${fmt(m.price)} <small>/点</small></div><p class="market-remaining">入荷残数 ${state.routes[routeId]?m.stock:'－'}点 ／ 所持 ${owned}点</p></div></div>${purchaseWidget(p,m)}</article>`}).join('')}</div>${items.length?'':'<p class="hint">このルートで扱う商品は、設備購入によって解放されます。</p>'}</div><p class="market-footnote">商品枠と仕入れルートの条件を満たした品のみ表示。${state.phase==='serving'?'営業中は仕入れできません。':state.phase==='closed'?'閉店後も仕入れ・陳列調整ができます。鑑定は翌日の開店準備中に行えます。':'仕入れ後は商品棚から鑑定できます。'}</p></section><aside class="market-right"><div id="market-nav-dock"></div><section class="market-routes"><header class="market-routes-title"><div><h2>✧ 仕入れ先 · ${route.name}</h2><p>ルートを選ぶと左の商品が切り替わります。</p></div><span class="badge">空き ${cap()-stock()}点</span></header><div class="market-route-list">${routeCards}</div></section></aside></div>${dialogueView()}`;}
function marketImageView(){
 const route=ROUTES[routeId],items=(state.marketDisplay[routeId]||[]).filter(id=>route.items.includes(id)&&tierUnlocked(product(id))).map(product),pages=1;marketPage=Math.min(marketPage,pages-1);
 const hasUnlockedInRoute=route.items.some(id=>tierUnlocked(product(id)));
 const minTier=Math.min(...route.tiers),reqEquip=minTier===1?EQUIPMENT.shelf:minTier===2?EQUIPMENT.case:minTier===3?EQUIPMENT.cellar:null;
 const servingLocked=state.phase==='serving'&&state.service?.stage!=='reaction';
 const ord=state.specialOrder,ordProd=ord&&product(ord.productId);
 const cards=items.length?items.slice(marketPage*5,marketPage*5+5).map(p=>{const m=state.market[routeId]?.[p.id]||{price:0,stock:0},n=purchaseQuantity(p.id),owned=qty(p.id),total=marketTotalPrice(m.price,n),reason=purchaseError(p.id,n);return `<article class="market-image-card" aria-label="${escapeHtml(p.name)}"><div class="market-card-art">${productArt(p)}${m.bargain?'<span class="market-bargain-tag">特売 -18%</span>':''}${ord?.productId===p.id?'<span class="market-order-tag">📜 特注</span>':''}</div><div class="market-card-info"><h3>${escapeHtml(p.name)}</h3>${demandBadgeHtml(p.id)}<strong>${fmt(m.price)} /点</strong><small>入荷残数 ${state.routes[routeId]?m.stock:'－'}点</small><span>合計 ${fmt(total)}${n>=3?' (6%引)':''}</span><em class="market-owned-line ${owned>0?'has-stock':''}" aria-label="現在の所持在庫 ${owned}点">所持 ${owned}点</em></div><div class="market-card-quantity"><button data-buy-qty="${p.id}" data-delta="-1" aria-label="${escapeHtml(p.name)}の数量を減らす" ${n<=1?'disabled':''}></button><strong>${n}個</strong><button data-buy-qty="${p.id}" data-delta="1" aria-label="${escapeHtml(p.name)}の数量を増やす" ${n>=10?'disabled':''}></button></div><button class="market-card-buy" data-buy-many="${p.id}" ${reason?'disabled':''} title="${escapeHtml(reason||'まとめて仕入れる')}">${reason?escapeHtml(reason):'仕入れる'}</button></article>`;}).join(''):`<div class="market-image-empty" role="status">${!hasUnlockedInRoute&&reqEquip?`<h3>このルートの商品は設備購入で解放されます</h3><p>「${escapeHtml(route.name)}」で扱う商品は、店舗拡張設備<strong>「${escapeHtml(reqEquip.name)}」（${fmt(reqEquip.price)}）</strong>を設置すると並びます。</p><button class="btn small primary" data-tab="ledger">帳簿と設備へ →</button>`:!state.routes[routeId]?`<h3>ルート未開拓</h3><p>右下の「解放 ${fmt(route.price)}」を押すと仕入れできるようになります。</p>`:`<h3>本日の入荷分はありません</h3><p>翌日になると新しい商品が入荷します。</p>`}</div>`;
 const routes=Object.entries(ROUTES).map(([id,r],i)=>{const usable=!!state.routes[id],active=id===routeId,rHasUnlocked=r.items.some(k=>tierUnlocked(product(k))),rMin=Math.min(...r.tiers),rReq=rMin===1?EQUIPMENT.shelf:rMin===2?EQUIPMENT.case:rMin===3?EQUIPMENT.cellar:null;const note=!rHasUnlocked&&rReq?`（要：${rReq.name}）`:'';return `<div class="market-image-route ${active?'current':''} ${usable?'':'route-locked'}" aria-label="${escapeHtml(r.name)}"><button class="market-route-select" data-route="${id}" aria-pressed="${active}"><span class="market-route-title">${escapeHtml(r.name)}</span><small>${escapeHtml(r.desc+note)}</small></button>${usable?'<span class="market-route-state">利用可能</span>':`<button class="market-route-state market-route-unlock" data-unlock-route="${id}" ${servingLocked||state.finished||state.cash<r.price?'disabled':''} title="${fmt(r.price)}で解放">解放 ${fmt(r.price)}</button>`}</div>`;}).join('');
 const warning=inventoryWarning(),warningVisible=warning&&state.warningDismissed!==`${state.day}:${state.phase}`&&!state.activeEvent;
 const ordHint=ordProd?` · 📜 特注：${ordProd.name}(${qty(ordProd.id)}/${ord.qty})`:'';
 return `<div class="shop-image-frame market-image-frame"><div class="shop-image-stage market-image-stage market-art-${routeId}" aria-label="闇市場・完成背景"><div class="market-panel-art market-panel-left" aria-hidden="true"></div><div class="market-panel-art market-panel-right" aria-hidden="true"></div><div class="image-brand">天使の珍品商</div><div class="image-stats"><div><small>営業日</small><strong>秋・第${state.day}日</strong></div><div><small>現金</small><strong>${fmt(state.cash)}</strong></div><div><small>借金残高</small><strong>${fmt(state.debt)}</strong></div><div><small>返済期限</small><strong>${state.free?'自由営業':Math.max(0,RULES.days-state.day+1)+'日'}</strong></div></div><div class="market-image-heading"><h2>闇市場 ─ 仕入れ</h2><span>選択中：${escapeHtml(route.name)} · 空き ${cap()-stock()}点 · 3点〜6%引${escapeHtml(ordHint)}</span>${pages>1?`<div class="market-image-pager"><button data-market-page="-1" ${marketPage===0?'disabled':''}>◀ 前へ</button><b>${marketPage+1} / ${pages}</b><button data-market-page="1" ${marketPage===pages-1?'disabled':''}>次へ ▶</button></div>`:''}</div><div class="market-image-cards">${cards}</div>${secondaryNavHtml()}<div class="market-image-route-title">現在の仕入れ先 · ${escapeHtml(route.name)}<small>別の仕入れ先を見るには下のルートを選択してください。</small></div><div class="market-image-routes">${routes}</div><div class="image-dialogue">${dialogueView(warningVisible?warning:null)}</div></div></div>`;
}
function equipmentRow(id){const e=EQUIPMENT[id],need=e.requires&&!state.equipment[e.requires],servingLocked=state.phase==='serving'&&state.service?.stage!=='reaction',locked=servingLocked||state.finished||state.cash<e.price||need;return `<div class="line"><div>${e.name}<br><span class="hint">${e.desc}${need?`（先に${EQUIPMENT[e.requires].name}が必要）`:''}</span></div>${state.equipment[id]?'<span class="status-ok">購入済</span>':`<button class="btn small" data-equip="${id}" ${locked?'disabled':''}>${fmt(e.price)}で購入</button>`}</div>`;}
function ledgerView(){const asset=state.inventory.reduce((a,x)=>a+x.qty*x.cost,0),profit=state.sales+(state.eventIncome||0)-state.cogs-state.fees-state.expense-state.operatingExpense-state.wasteLoss;return `<div class="section-head"><div><span class="overline small">THE LEDGER</span><h2>帳簿と設備</h2></div></div><div class="ledger-grid"><section class="ledger"><h3>借金返済</h3><div class="line"><span>借入元本</span><strong>${fmt(state.principal)}</strong></div><div class="line"><span>返済済み</span><strong>${fmt(state.repaid)}</strong></div><div class="line"><span>残債</span><strong>${fmt(state.debt)}</strong></div><div class="progress"><div style="width:${Math.min(100,100*state.repaid/state.principal)}%"></div></div><p class="hint">秋・第${RULES.days}日の営業終了までに完済。利息なし。早期完済後も営業継続できます。</p><div class="actions"><button class="btn primary" data-act="repay" ${state.cash<100||!state.debt||state.finished||state.phase==='serving'?'disabled':''}>100 G返済</button><button class="btn" data-act="repayall" ${state.cash<1||!state.debt||state.finished||state.phase==='serving'?'disabled':''}>返せるだけ返済</button></div></section><section class="ledger"><h3>収支</h3>${[['累計売上',state.sales],['売上原価',state.cogs],['イベント収入',state.eventIncome||0],['累計鑑定費',state.fees],['事件などの営業費用',state.operatingExpense],['商品廃棄損',state.wasteLoss],['累計粗利益',state.sales-state.cogs],['累計利益（投資後）',profit],['設備・ルート投資',state.expense],['在庫原価合計',asset],['現金残高',state.cash]].map(([name,n])=>`<div class="line"><span>${name}</span><strong>${fmt(n)}</strong></div>`).join('')}</section><section class="ledger"><h3>店舗拡張</h3>${['shelf','case','cellar'].map(equipmentRow).join('')}<p class="hint">現在：${unlockedProducts().length}商品／最大${cap()}点</p></section><section class="ledger"><h3>鑑定設備</h3>${['magnifier','book','meter','seal'].map(equipmentRow).join('')}</section><section class="ledger"><h3>集客・接客設備</h3>${['sign','ad','counter'].map(equipmentRow).join('')}<p class="hint">防犯用の封印錠は危険イベント実装時に追加予定です。</p></section><section class="ledger"><h3>取引履歴</h3><div class="history">${state.log.length?state.log.map(x=>`<p>${escapeHtml(x)}</p>`).join(''):'<p class="hint">まだ取引はありません。</p>'}</div></section></div><div class="actions" style="margin-top:14px"><button class="btn danger" data-act="restart">最初からやり直す</button></div>`;}
// All book coordinates use the native 1692 × 930 background, scaled as a single unit.
const CODEX_ORDER=['dust','tear','feather','blood','bone','voice','halo_shard','oil','eye','silver_bone','memory','core','ark','halo','ear','nose','little_finger','golden_hair','nail','tongue','teeth','skin','spinal_cord','trapped_soul'];
function codexEntries(){return CODEX_ORDER.map(id=>[id,CODEX_MANUSCRIPT[id]]);}
function codexPageContent(){
 const entries=codexEntries();codexPage=Math.max(0,Math.min(entries.length-1,codexPage));
 const [id,detail]=entries[codexPage],p=product(id),found=!!state.codex[id];
 const listed=entries.slice(codexListPage*14,codexListPage*14+14),hasManuscript=!!CODEX_MANUSCRIPT[id];
 const number=String(detail.number).padStart(2,'0'),count=PRODUCTS.filter(item=>!!state.codex[item.id]).length;
 const stars='★'.repeat(detail.stars)+'☆'.repeat(5-detail.stars);
 return `<div class="codex-progress">発見 ${count}/${PRODUCTS.length}</div>
  <nav class="codex-selection-grid" aria-label="珍品一覧 ${codexListPage+1}ページ">${listed.map(([entryId,d],i)=>{const index=codexListPage*14+i,registered=!!state.codex[entryId],item=product(entryId),no=String(d.number).padStart(2,'0');return `<button class="codex-selection ${index===codexPage?'selected':''} ${registered?'registered':'undiscovered'}" data-codex-page="${index}" aria-label="No.${no} ${registered?escapeHtml(item.name):'未発見'}" aria-current="${index===codexPage?'page':'false'}"><span class="codex-selection-number">No.${no}</span>${registered?`<span class="codex-selection-question">${item.icon}</span><img data-optional-image src="assets/product_${entryId}.png" alt="">`:'<span class="codex-selection-question">？</span>'}</button>`}).join('')}</nav>
  <nav class="codex-list-pager" aria-label="図鑑一覧ページ"><button data-codex-list="prev" ${codexListPage===0?'disabled':''} aria-label="図鑑一覧の前ページ">◀</button><span>${codexListPage+1}P / 2P</span><button data-codex-list="next" ${codexListPage===1?'disabled':''} aria-label="図鑑一覧の次ページ">▶</button></nav>
  <div class="codex-detail-transition" aria-live="polite">
   <h2 class="codex-detail-heading">No.${number}｜${found?escapeHtml(p.name):'？？？'}</h2>
   <div class="codex-detail-image">${found?`<span>${p.icon}</span><img data-optional-image src="assets/product_${id}.png" alt="${escapeHtml(p.name)}">`:'<span>？</span>'}</div>
   <div class="codex-detail-category">${found?escapeHtml(detail.category||'原稿未設定'):'不明'}</div>
   <div class="codex-detail-rarity">${found?`<span class="codex-detail-stars">${stars}</span> ${escapeHtml(CODEX_RARITY_LABELS[detail.stars-1])}`:''}</div>
   <div class="codex-detail-description">${found?(hasManuscript?detail.description.map(line=>`<p>${escapeHtml(line)}</p>`).join(''):'<p>図鑑本文は未登録です。</p>'):'<p>まだ鑑定されていない珍品です。</p>'}</div>
   <div class="codex-detail-acquisition">${found?`<ul>${detail.acquisition.map(line=>`<li>${escapeHtml(line)}</li>`).join('')}</ul>`:''}</div>
   ${found&&hasManuscript?`<div class="codex-memo-speaker">リゼット</div><div class="codex-memo-text">「${escapeHtml(detail.memo)}」</div>`:''}
  </div>`;
}
function codexView(){return `<div class="codex-image-frame"><section class="codex-image-stage" aria-label="珍品図鑑・魔導書"><div class="codex-content-overlay"><nav class="codex-image-nav" aria-label="画面移動">${titleCodexActive?'<button data-title-codex-return>タイトルへ戻る</button>':'<button data-tab="shop">店へ戻る</button><button data-act="title">タイトルへ</button><button data-act="guide" class="codex-guide-btn">遊び方</button>'}</nav><button class="codex-turn-arrow codex-turn-prev" data-codex-page="prev" aria-label="前の珍品へ" ${codexPage<=0?'disabled':''}></button><button class="codex-turn-arrow codex-turn-next" data-codex-page="next" aria-label="次の珍品へ" ${codexPage>=PRODUCTS.length-1?'disabled':''}></button><div class="codex-image-page-content">${codexPageContent()}</div></div></section></div>`;}
function updateCodexPage(){playSE('page');const host=$('.codex-image-page-content');if(!host)return render();host.innerHTML=codexPageContent();const prev=$('.codex-turn-prev'),next=$('.codex-turn-next');if(prev)prev.disabled=codexPage===0;if(next)next.disabled=codexPage===PRODUCTS.length-1;}
const appraisalFee=()=>Math.round(RULES.appraisal*(state.equipment.magnifier?.8:1));
function showProductModal(id,open=true){const p=product(id);if(!p)return;selected=id;const batches=state.inventory.map((x,i)=>({...x,index:i})).filter(x=>x.id===id);const readonly=state.finished,priceReadonly=state.finished,fee=appraisalFee();const df=demandFlags(id),demandBadges=demandProductBadges(id).map(escapeHtml).join(' ／ '),demandText=df.kind?`🔥 ${demandBadges} ─ 売れやすさ${df.chanceMult.toFixed(1)}倍・買取額+${Math.round((df.priceMult-1)*100)}%（少し強気の値付けもおすすめです）`:'通常需要';const displayControls=`<div class="demand-modal-status ${df.kind?'is-hot':''}">${demandText}</div><div class="display-controls"><strong>陳列 ${displayed(id)}点 ／ 倉庫 ${qty(id)-displayed(id)}点</strong><button class="btn small" data-display="${id}" data-delta="-1" ${state.finished||displayed(id)===0?'disabled':''}>倉庫へ戻す −1</button><button class="btn small" data-display="${id}" data-delta="1" ${state.finished||displayed(id)>=qty(id)?'disabled':''}>棚に出す ＋1</button><button class="btn small" data-display-all="${id}" ${state.finished||displayed(id)>=qty(id)?'disabled':''}>同じ商品を補充</button><button class="btn small" data-shelf-choose="${state.shelfSlots.indexOf(id)}" ${state.finished?'disabled':''}>この枠の商品を入れ替える</button></div>`;
   const lastSold=latestSaleDay(id),stockCost=batches.reduce((sum,x)=>sum+x.cost*x.qty,0);
   $('#modal').innerHTML=`<div class="modal product-detail-modal" role="dialog" aria-modal="true" aria-labelledby="product-title"><button class="btn small close" data-act="close">閉じる ×</button><div class="product-modal-head"><div><div class="overline">MERCHANDISE FILE</div><h2 id="product-title">${p.icon} ${p.name}</h2><p class="hint">${p.desc}</p></div><div class="modal-merchandise-art">${productArt(p)}</div></div>${displayControls}<div class="product-modal-columns"><section class="product-modal-summary" aria-label="在庫・価格"><table><tr><td>総在庫</td><td>${qty(id)}点</td></tr><tr><td>現在の在庫原価合計</td><td>${fmt(stockCost)}</td></tr><tr><td>最終販売</td><td>${lastSold===null?'販売実績なし':'Day '+lastSold}</td></tr><tr><td>販売からの経過</td><td>${lastSold===null?'—':Math.max(0,state.day-lastSold)+'営業日販売なし'}</td></tr><tr><td>希少性</td><td>${state.codex[id]?p.rarity:'未鑑定・詳細不明'}</td></tr><tr><td>基準販売価格</td><td>${fmt(p.price)}</td></tr><tr><td>現在の販売価格</td><td>${fmt(state.prices[id])}</td></tr></table><div class="overline small">販売価格</div><div class="price-box"><button class="btn small" data-price="-10" ${priceReadonly?'disabled':''}>−10</button><input id="sell-price" type="number" min="1" max="99999" value="${state.prices[id]}" aria-label="販売価格" ${priceReadonly?'disabled':''}><button class="btn small" data-price="10" ${priceReadonly?'disabled':''}>＋10</button><button class="btn small primary" data-act="setprice" ${priceReadonly?'disabled':''}>設定</button></div><p id="price-error" class="hint danger-text" role="alert" hidden></p></section><section class="product-modal-appraisal" aria-label="鑑定・仕入れロット"><div class="overline small">品質・仕入れロット</div><div class="product-modal-lots">${batches.length?batches.map(x=>{const missing=p.appraisal&&!state.equipment[p.appraisal];const ref=x.known?`参考価値 ${fmt(Math.round(p.price*(x.quality==='A'&&!state.equipment.meter?1.3:QUALITY[x.quality])*(x.quality==='A'?APPRAISAL_EFFECT.knownQualityA:1)))}${x.quality==='A'&&!state.equipment.meter?'前後（概算）':''}`:'';return `<div class="lot"><span>${x.known?'品質 '+x.quality:'未鑑定'} · ${x.qty}点<br><small>仕入れ原価 ${fmt(x.cost)}/点 ${ref}</small></span>${x.known?'<span class="hint">鑑定済</span>':`<button class="btn small" data-appraise="${x.index}" ${readonly||state.cash<fee||missing?'disabled':''}>${missing?`${EQUIPMENT[p.appraisal].name}が必要`:`鑑定 ${fmt(fee)}`}</button>`}</div>`}).join(''):'<p class="hint">在庫はありません。仕入れ先で入荷を探してください。</p>'}</div><p class="hint appraisal-guidance">鑑定で品質と希少性が判明。鑑定済み品質Aが売れると極上品ご祝儀 +${state.equipment.meter?22:18}% が自動加算されます。${state.finished?'最終精算後は鑑定できません。':''}</p></section></div></div>`;$('#modal').classList.remove('hidden');if(open){$('#modal .close').focus();playSE('modalOpen');}if(typeof GUIDE!=='undefined')GUIDE.sync();}
function closeModal(){selected=null;$('#modal').classList.add('hidden');$('#modal').innerHTML='';if(typeof GUIDE!=='undefined')GUIDE.sync();}
function showShelfChooser(slot){if(state.finished||!Number.isInteger(slot)||slot<0||slot>=12)return;selected=null;
 const current=state.shelfSlots[slot];const candidates=unlockedProducts().filter(p=>qty(p.id)>0&&!state.shelfSlots.includes(p.id));
 const options=candidates.map(p=>`<button class="btn small" data-shelf-assign="${slot}" data-shelf-product="${p.id}">${escapeHtml(p.name)}（倉庫 ${qty(p.id)}点）</button>`).join('');
 $('#modal').innerHTML=`<div class="modal shelf-choice-modal" role="dialog" aria-modal="true" aria-label="棚${slot+1}の商品入れ替え"><button class="btn small close" data-act="close">閉じる ×</button><h2>棚${slot+1}の商品を入れ替える</h2><p class="hint">入れ替え前の商品は倉庫に戻ります。所持数や鑑定状態は変わりません。</p><div class="shelf-choice-list">${options||'<p>倉庫に商品がありません。</p>'}</div><button class="btn small" data-shelf-assign="${slot}" data-shelf-product="" ${current?'':'disabled'}>この枠を空にする</button></div>`;
 $('#modal').classList.remove('hidden');$('#modal .close').focus();playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();}
function assignShelfSlot(slot,id){if(state.finished||!Number.isInteger(slot)||slot<0||slot>=12||id&&(!product(id)||!tierUnlocked(product(id))||qty(id)<1||state.shelfSlots.includes(id)&&state.shelfSlots[slot]!==id))return false;
 const previous=state.shelfSlots[slot];if(previous&&previous!==id)state.display[previous]=0;
 state.shelfSlots[slot]=id||null;if(id&&id!==previous)state.display[id]=qty(id);
 if(id&&!state.codex[id]&&!state.firstDisplayHintSeen){state.firstDisplayHintSeen=true;state.dialogue={key:'display-hint',text:'この珍品はまだ図鑑に登録されていません。鑑定すれば、珍品商としての実績になります。',mood:'proud'};}
 playSE('shelf');closeModal();save();render();return true;}
function buy(id){return buyMany(id,1);}
function buyMany(id,n){if(purchaseError(id,n)){playSE('error');return false;}const p=product(id),m=state.market[routeId][id],total=marketTotalPrice(m.price,n),unitCost=Math.max(1,Math.round(total/n)),before=displayed(id);for(let i=0;i<n;i++){const quality=randomQuality(ROUTES[routeId].quality);let lot=state.inventory.find(x=>x.id===id&&!x.known&&x.quality===quality&&x.cost===unitCost&&x.acquiredDay===state.day);if(lot)lot.qty++;else state.inventory.push({id,quality,known:false,cost:unitCost,qty:1,acquiredDay:state.day});}state.cash-=total;m.stock-=n;state.display[id]=state.phase==='prepare'?before+n:before;const tags=[m.bargain?'特売':null,n>=3?'まとめ買い6%引':null].filter(Boolean).join('・');record(`${ROUTES[routeId].name}で${p.name}を${n}点、${fmt(total)}で仕入れた${tags?`（${tags}）`:''}`);say('bought','happy');if(!state.firstAppraisalHintSeen){state.firstAppraisalHintSeen=true;state.dialogue={key:'appraisal-hint',text:'珍品図鑑への登録には鑑定が必要です。仕入れただけでは登録されません。',mood:'proud'};}playSE('buy');save();render();return true;}
function changeDisplay(id,delta){if(state.finished||!product(id)||!tierUnlocked(product(id)))return;state.display[id]=Math.max(0,Math.min(qty(id),displayed(id)+delta));if(delta>0)refreshFutureOffers();if(delta>0&&!state.codex[id]&&!state.firstDisplayHintSeen){state.firstDisplayHintSeen=true;state.dialogue={key:'display-hint',text:'この珍品はまだ図鑑に登録されていません。鑑定すれば、珍品商としての実績になります。',mood:'proud'};}playSE('shelf');save();render();}
function replenishSameProduct(id){if(state.finished||!state.shelfSlots.includes(id))return false;const missing=qty(id)-displayed(id);if(missing<=0)return false;changeDisplay(id,missing);return true;}
// Open-day customer identities and count are fixed. Only as-yet-unprocessed
// out-of-stock offers can reconsider goods that become available mid-shift.
function refreshFutureOffers(){if(state.phase!=='serving'||!state.service)return;const s=state.service;for(let i=s.index+1;i<s.queue.length;i++){
 const step=s.queue[i],p=product(step.productId);if(!p||step.canBuy||step.reason!=='empty'||displayed(p.id)<=0)continue;
 const lot=state.inventory.find(x=>x.id===p.id&&x.qty>0);if(!lot)continue;
 const fair=fairValue(p,lot)*demandPriceBonus(p.id),premium=p.tier>=2&&state.equipment.counter?1.25:1,appraisalBoost=lot.known&&p.tier>=2?APPRAISAL_EFFECT.knownLuxuryChance:1;
 const chanceBase=Math.max(.03,Math.min(.91,.88*p.demand*premium*appraisalBoost*Math.pow(fair/step.price,1.5)));
 const chance=Math.min(.95,chanceBase*demandMultiplier(p.id));
 step.canBuy=Math.random()<chance;step.reason=step.canBuy?'yes':'price';step.lotKey={id:lot.id,quality:lot.quality,cost:lot.cost,known:lot.known};
 }}
function appraise(index){const x=state.inventory[index],p=x&&product(x.id),fee=appraisalFee();if(!x||x.known||!p||p.appraisal&&!state.equipment[p.appraisal]||state.finished||state.cash<fee)return;x.known=true;state.cash-=fee;state.fees+=fee;state.codex[x.id]=true;record(`${p.name}を鑑定：品質${x.quality}`);say(x.quality==='A'?'appraisalA':'appraisalOther',x.quality==='A'?'proud':'happy');playSE(x.quality==='A'?'appraiseA':'appraise');save();render();}
function setPrice(raw){if(!selected||state.finished)return;const n=Number(raw);if(!Number.isInteger(n)||n<1||n>99999){const err=$('#price-error');if(err){err.textContent='販売価格は1～99,999 Gの整数で設定してください。';err.hidden=false;}playSE('error');return;}
 const old=state.prices[selected];state.prices[selected]=n;
 // Pending customers use their original discount ratio, but see the revised price.
 if(state.phase==='serving'&&old>0&&state.service?.queue)for(let i=state.service.index;i<state.service.queue.length;i++){const offer=state.service.queue[i];if(offer.productId===selected&&offer.stage!=='reaction')offer.price=Math.max(1,Math.round(offer.price*n/old));}
 playSE('price');save();render();}
function fairValue(p,lot){if(!lot)return p.price;if(lot.known)return p.price*QUALITY[lot.quality]*(lot.quality==='A'?APPRAISAL_EFFECT.knownQualityA:1);const unknown=p.tier===0?APPRAISAL_EFFECT.commonUnknown:p.tier===1?APPRAISAL_EFFECT.premiumUnknown:APPRAISAL_EFFECT.luxuryUnknown;return p.price*(p.appraisal&&!state.equipment[p.appraisal]?APPRAISAL_EFFECT.restrictedUnknown:unknown);}
function createQueue(){const rep=reputationInfo(),count=Math.max(1,rnd(5,8)+(state.equipment.sign?1:0)+(state.equipment.ad?1:0)+dailyEventTraffic()+demandTrafficBonus()+rep.trafficBonus),queue=[],available=unlockedProducts();for(let i=0;i<count;i++){const stocked=available.filter(p=>displayed(p.id)>(p.id==='eye'?(state.eventEffects.withheldEye||0):0));const pool=stocked.length&&Math.random()<.9?stocked:available;const weighted=pool.flatMap(p=>{const df=demandFlags(p.id),boost=(df.kind==='both'?10:df.kind?5:0)+(state.equipment.ad&&p.tier>=1?2:0);return Array.from({length:[7,9,12,12][p.tier]+boost},()=>p);});const p=weighted[rnd(0,weighted.length-1)],lots=displayed(p.id)>(p.id==='eye'?(state.eventEffects.withheldEye||0):0)?state.inventory.filter(x=>x.id===p.id&&x.qty>0):[];const lot=lots.length?lots[rnd(0,lots.length-1)]:null;const referral=state.eventEffects.referralDiscountCount>0&&i>=count-state.eventEffects.referralDiscountCount;const df=demandFlags(p.id),baseOffer=Math.max(1,Math.round(state.prices[p.id]*(state.eventEffects.discountAllToday||1)*(referral?.9:1)));const price=Math.max(1,Math.round(baseOffer*df.priceMult));const fair=fairValue(p,lot)*df.priceMult;const premium=p.tier>=2&&state.equipment.counter?1.25:1;const appraisalBoost=lot?.known&&p.tier>=2?APPRAISAL_EFFECT.knownLuxuryChance:1;const chanceBase=Math.max(.03,Math.min(.91,.88*p.demand*premium*appraisalBoost*Math.pow(fair/price,1.5)));const promotedChance=Math.min(.95,chanceBase*df.chanceMult+rep.chanceBonus);const chance=lot?.known&&state.eventEffects.qualityChanceToday?Math.min(.95,promotedChance+state.eventEffects.qualityChanceToday):promotedChance;
    const willing=!!lot&&Math.random()<chance;
    const candidates=eligibleCustomers();const chosenCustomer=candidates[rnd(0,candidates.length-1)];queue.push({customerId:chosenCustomer.id,customerIndex:CUSTOMERS.indexOf(chosenCustomer),productId:p.id,price,demandKind:df.kind,canBuy:willing,reason:!lot?'empty':willing?'yes':'price',lotKey:lot?{id:lot.id,quality:lot.quality,cost:lot.cost,known:lot.known}:null});}
  return queue;}
function openShop(){if(state.phase!=='prepare'||state.finished||state.activeEvent)return;state.phase='serving';state.autoPaused=false;state.service={queue:createQueue(),index:0,stage:'offer',reaction:'',upsell:null};state.report={day:state.day,sales:0,cogs:0,lines:[]};state.eventEffects.trafficToday=0;state.eventEffects.referralDiscountCount=0;state.eventEffects.discountAllToday=0;state.eventEffects.qualityChanceToday=0;state.eventEffects.withheldEye=0;say('opening','proud');playSE('openShop');save();tab='shop';render();}
function playChime(expensive=false){playSE(expensive?'sellHigh':'sell');}
function findLot(step){return displayed(step.productId)>0?state.inventory.find(x=>x.id===step.lotKey?.id&&x.quality===step.lotKey.quality&&x.cost===step.lotKey.cost&&x.known===step.lotKey.known&&x.qty>0):null;}
function negotiateChance(step){const p=product(step.productId),lot=findLot(step);let pct=.62;if(lot?.known)pct+=.10;if(state.equipment.counter)pct+=.08;if(demandFlags(p.id).kind)pct+=.10;return Math.min(.92,pct);}
function negotiateOffer(){const s=state.service;if(state.phase!=='serving'||!s||s.stage!=='offer')return;const step=s.queue[s.index];if(!step?.canBuy||step.negotiated||state.report?.counterEventDone)return;const p=product(step.productId),chance=negotiateChance(step);state.report.counterEventDone=true;if(Math.random()<chance){step.price=Math.max(step.price+1,Math.round(step.price*1.15));step.negotiated='success';playSE('price');say('appraisalA','proud');}else{step.canBuy=false;step.reason='price';step.negotiated='fail';s.stage='reaction';s.reaction='「うむ……そこまで高くなるなら、今回は遠慮しておこう。」';state.report.lines.push(`${customerForStep(step).name}：${p.name}の値上げ交渉は不調に終わった。`);say('reject','worried');playSE('decline');}save();render();}
function acceptUpsell(){const s=state.service,up=s?.upsell;if(state.phase!=='serving'||!s||s.stage!=='reaction'||!up)return;const p=product(up.productId),lot=displayed(up.productId)>0?state.inventory.find(x=>x.id===up.lotKey.id&&x.quality===up.lotKey.quality&&x.cost===up.lotKey.cost&&x.known===up.lotKey.known&&x.qty>0):null;if(!lot){s.upsell=null;playSE('decline');save();render();return;}const displayBefore=displayed(p.id),df=demandFlags(p.id);lot.qty--;state.display[p.id]=Math.max(0,displayBefore-1);state.inventory=state.inventory.filter(x=>x.qty>0);state.cash+=up.price;state.sales+=up.price;state.cogs+=lot.cost;state.report.sales+=up.price;state.report.cogs+=lot.cost;state.report.lines.push(`${customerForStep(s.queue[s.index]).name}：ついで買いで${p.name}（品質${lot.quality}）を${fmt(up.price)}で購入！`);record(`ついで買い：${p.name}を${fmt(up.price)}で販売`);state.unitsSold++;state.soldById[p.id]=(state.soldById[p.id]||0)+1;const activeBoom=demandBoomFor();state.salesHistory.push({saleId:++state.saleSerial,day:state.day,id:p.id,quality:lot.quality,known:lot.known,cost:lot.cost,price:up.price,returned:false,popularAtSale:df.popular,boomActiveAtSale:!!activeBoom,boomAtSale:df.boom});s.upsell=null;s.reaction=`「せっかくですから！」と${p.name}も追加で${fmt(up.price)}でお買い上げいただきましたわ！`;say('expensive','happy');flash=up.price;flashTag='ついで買い成立';const serial=++flashSerial;playSE('sellBoom');save();render();window.setTimeout(()=>{if(serial!==flashSerial)return;flash=0;flashTag='';const floating=document.querySelector('.floating-money');if(floating)floating.remove();},800);}
function sell(){const s=state.service;if(state.phase!=='serving'||!s||s.stage!=='offer')return;const step=s.queue[s.index];if(!step?.canBuy)return;let lot=findLot(step),p=product(step.productId);if(!lot){s.reaction='申し訳ありません。品切れになってしまいました。';say('empty','worried');s.stage='reaction';state.report.lines.push(`${p.name}は品切れだった。`);playSE('decline');save();render();return;}
  // Commit each sale atomically to inventory, cash, COGS and today's report before UI animation.
  const displayBefore=displayed(p.id),df=demandFlags(p.id),rep=reputationInfo();
  const qualityBonus=lot.known&&lot.quality==='A'?Math.max(8,Math.round(step.price*(state.equipment.meter?.22:.18))):0;
  const counterTip=state.equipment.counter&&p.tier>=1?Math.max(5,Math.round(step.price*.06)):0;
  const repTip=rep.tipRate>0?Math.round(step.price*rep.tipRate):0;
  const totalEarned=step.price+qualityBonus+counterTip+repTip;
  lot.qty--;state.display[p.id]=Math.max(0,displayBefore-1);state.inventory=state.inventory.filter(x=>x.qty>0);state.cash+=totalEarned;state.sales+=totalEarned;state.cogs+=lot.cost;state.report.sales+=totalEarned;state.report.cogs+=lot.cost;const activeBoom=demandBoomFor(),demandNotes=[df.popular?'本日人気':null,activeBoom?'ブーム期間中':null,df.boom?'ブーム対象':null,qualityBonus?`極上A +${fmt(qualityBonus)}`:null,counterTip+repTip?`心付け +${fmt(counterTip+repTip)}`:null].filter(Boolean);state.report.lines.push(`${customerForStep(step).name}：${p.name}（品質${lot.quality}）を${fmt(totalEarned)}で販売。${demandNotes.length?'【'+demandNotes.join('・')+'】':''}`);record(`${p.name}を${fmt(totalEarned)}で販売（原価${fmt(lot.cost)}）`);
  state.unitsSold++;state.soldById[p.id]=(state.soldById[p.id]||0)+1;state.salesHistory.push({saleId:++state.saleSerial,day:state.day,id:p.id,quality:lot.quality,known:lot.known,cost:lot.cost,price:totalEarned,returned:false,popularAtSale:df.popular,boomActiveAtSale:!!activeBoom,boomAtSale:df.boom});
  let milestoneEarned=0;const boomSalesToday=state.salesHistory.filter(x=>x.day===state.day&&!x.returned&&(x.popularAtSale||x.boomAtSale)).length;
  if(boomSalesToday>=DEMAND_PRICE_BONUS.milestoneCount&&!state.report.boomMilestonePaid){state.report.boomMilestonePaid=true;milestoneEarned=DEMAND_PRICE_BONUS.milestoneBonus;state.cash+=milestoneEarned;state.eventIncome=(state.eventIncome||0)+milestoneEarned;state.report.lines.push(`【流行繁盛ボーナス】流行品${boomSalesToday}点販売達成！ご祝儀＋${fmt(milestoneEarned)}`);record(`流行繁盛ボーナス：＋${fmt(milestoneEarned)}`);}
  s.upsell=null;
  if((state.speedMode==='normal'||state.autoPaused)&&!state.report.counterEventDone&&Math.random()<.3){const extras=state.shelfSlots.filter(id=>id&&id!==p.id&&tierUnlocked(product(id))&&displayed(id)>0);if(extras.length){const eid=extras[rnd(0,extras.length-1)],eLot=state.inventory.find(x=>x.id===eid&&x.qty>0);if(eLot){s.upsell={productId:eid,price:Math.max(1,Math.round(state.prices[eid]*demandPriceBonus(eid))),lotKey:{id:eLot.id,quality:eLot.quality,cost:eLot.cost,known:eLot.known}};state.report.counterEventDone=true;}}}
  s.stage='reaction';const bonusNotes=[];if(qualityBonus)bonusNotes.push(`品質A極上＋${fmt(qualityBonus)}`);if(counterTip+repTip)bonusNotes.push(`心付け＋${fmt(counterTip+repTip)}`);if(milestoneEarned)bonusNotes.push(`流行繁盛＋${fmt(milestoneEarned)}`);
  s.reaction=bonusNotes.length?`お買い上げありがとうございます！ ${fmt(totalEarned)}（${bonusNotes.join('・')}）を受け取りました。`:`お買い上げありがとうございます。${fmt(totalEarned)}を受け取りました。`;say(milestoneEarned||qualityBonus||totalEarned>=250?'expensive':'sold','happy');
  flash=totalEarned+milestoneEarned;flashTag=milestoneEarned?'流行繁盛ボーナス':qualityBonus?'品質A極上＋ご祝儀':df.kind==='both'?'W人気＋25%':df.kind==='boom'?'ブーム＋15%':df.kind==='popular'?'本日人気＋10%':'';const serial=++flashSerial;save();if(df.kind||milestoneEarned||qualityBonus)playSE('sellBoom');else playChime(totalEarned>=250);render();window.setTimeout(()=>{if(serial!==flashSerial)return;flash=0;flashTag='';const floating=document.querySelector('.floating-money');if(floating)floating.remove();},state.speedMode==='x4'?500:800);}
function decline(){const s=state.service;if(state.phase!=='serving'||s?.stage!=='offer')return;const step=s.queue[s.index];state.report.lines.push(`${customerForStep(step).name}への販売を見送った。`);s.stage='reaction';s.reaction='それでは、またの機会に。';say('reject','worried');playSE('decline');save();render();}
function advance(){const s=state.service;if(state.phase!=='serving'||!s)return;const step=s.queue[s.index];if(s.stage==='offer'&&step.canBuy)return;const wasOffer=s.stage==='offer';if(wasOffer){const p=product(step.productId);state.report.lines.push(step.reason==='empty'?`${p.name}を探す客が来たが、品切れだった。`:`${p.name}は値段が合わず売れなかった。`);say(step.reason==='empty'?'empty':'reject',step.reason==='empty'?'worried':'angry');}
  s.index++;s.stage='offer';s.reaction='';s.upsell=null;if(s.index>=s.queue.length){closeDay();return;}const upcoming=s.queue[s.index];if(upcoming.canBuy&&!findLot(upcoming)){upcoming.canBuy=false;upcoming.reason='empty';}if(step.canBuy)say('customer','proud');if(wasOffer)playSE('decline');else if(state.speedMode==='normal'||state.autoPaused)playSE('ui');save();render();}
function rejectForAuto(){const s=state.service,step=s?.queue[s.index];if(!step||s.stage!=='offer'||step.canBuy)return;const p=product(step.productId);state.report.lines.push(step.reason==='empty'?`${p.name}を探す客が来たが、品切れだった。`:`${p.name}は値段が合わず売れなかった。`);say(step.reason==='empty'?'empty':'reject',step.reason==='empty'?'worried':'angry');s.stage='reaction';s.reaction=step.reason==='empty'?'品切れでお売りできませんでした。':'今回は価格が折り合いませんでした。';playSE('decline');save();render();}
function clearAutoTimer(){if(autoTimer!==null){window.clearTimeout(autoTimer);autoTimer=null;}}
function scheduleAuto(){clearAutoTimer();if(tab!=='shop'||state.phase!=='serving'||state.speedMode==='normal'||state.autoPaused||state.activeEvent||!state.service)return;const delay=state.speedMode==='x4'?(state.service.stage==='reaction'?330:SALES_SPEED.x4):(state.service.stage==='reaction'?780:SALES_SPEED.x2);autoTimer=window.setTimeout(()=>{autoTimer=null;autoTick();},delay);}
function autoTick(){if(tab!=='shop'||state.phase!=='serving'||state.speedMode==='normal'||state.autoPaused||state.activeEvent||!state.service)return;const s=state.service;if(s.stage==='offer'){const step=s.queue[s.index];if(step.canBuy){if(!findLot(step)){step.canBuy=false;step.reason='empty';save();}else{sell();return;}}rejectForAuto();}else advance();}
function setSpeed(mode){if(state.phase!=='serving'||!Object.prototype.hasOwnProperty.call(SALES_SPEED,mode))return;state.speedMode=mode;state.autoPaused=false;playSE('ui');save();render();}
function toggleAutoPause(){if(state.phase!=='serving'||state.speedMode==='normal')return;state.autoPaused=!state.autoPaused;playSE('ui');save();render();}
// Future story events may set activeEvent and clear it when choices are complete.
function setActiveEvent(event){state.activeEvent=event||null;save();render();}
function closeDay(){if(state.phase!=='serving')return;clearAutoTimer();state.phase='closed';state.service=null;if(state.report.sales===0)say('zero','worried');else if(state.report.sales-state.report.cogs<0)say('loss','worried');else say('closed','proud');record(`閉店：売上${fmt(state.report.sales)}／粗利益${fmt(state.report.sales-state.report.cogs)}`);speakStockWarning();playSE('closeDay');save();render();}
function fastForward(confirmed=false){if(state.phase!=='serving')return;if(!confirmed){closeModal();$('#modal').innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ff-title"><button class="btn small close" data-act="close">閉じる ×</button><h2 id="ff-title">残りのお客様を見送って閉店</h2><p>残りのお客様は販売せずに退店します。閉店までスキップしますか？</p><div class="actions"><button class="btn primary" data-act="fastforward-confirm">見送って閉店する</button><button class="btn" data-act="close">戻る</button></div></div>';$('#modal').classList.remove('hidden');$('#modal .btn.primary')?.focus();playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();return;}closeModal();const s=state.service;for(let i=s.index;i<s.queue.length;i++){const step=s.queue[i];state.report.lines.push(`${customerForStep(step).name}：接客を見送った。`);}closeDay();}
function nextDay(){if(state.phase!=='closed'||state.finished||state.activeEvent)return;if(state.day>=RULES.days&&!state.free){showFinalSettlement();return;}const prevSales=state.report?.sales||0,prevGross=state.report?(state.report.sales-state.report.cogs):0;if(prevSales>0&&prevGross>0)state.profitStreak=(state.profitStreak||0)+1;else state.profitStreak=0;state.day++;bulkDisplayNotice='';state.phase='prepare';state.report=null;state.service=null;refreshMarket(state);demandAdvance(state);const repNow=reputationInfo(state),rankedUp=repNow.level>(state.lastReputationLevel||1);if(rankedUp)state.lastReputationLevel=repNow.level;let orderNotice='';if(state.specialOrder&&state.day>state.specialOrder.expiresDay){record(`特注期限切れ：${product(state.specialOrder.productId).name}`);state.specialOrder=null;state.nextOrderDay=state.day+rnd(2,3);}if(!state.specialOrder&&state.day>=(state.nextOrderDay||3)&&!state.finished&&state.day<RULES.days){state.specialOrder=createSpecialOrder(state);if(state.specialOrder){const op=product(state.specialOrder.productId);orderNotice=`【特注依頼】${state.specialOrder.clientName}様から「${op.name} ×${state.specialOrder.qty}」の特注（報酬${fmt(state.specialOrder.rewardPrice)}・第${state.specialOrder.expiresDay}日まで）が届きましたわ！`;}}const headline=demandDailyHeadline(state);if(headline)state.dialogue={key:'demand-'+headline.kind,text:headline.text,mood:headline.kind==='end'&&headline.text.includes('逃して')?'worried':'happy'};else if(rankedUp)state.dialogue={key:'rank-up',text:`【評判上昇】当店の評判が「Lv.${repNow.level} ${repNow.title}」になりましたわ！ ${repNow.perkText} ですのよ！`,mood:'happy'};else if(orderNotice)state.dialogue={key:'special-order',text:orderNotice,mood:'proud'};else say('prepare','proud',state.day%2);speakStockWarning();const evStarted=maybeStartNormalEvent();if(!evStarted)playSE(headline&&(headline.kind==='start'||headline.kind==='forecast')?'boomStart':rankedUp?'rankUp':'nextDay');if(state.day===60&&!state.lateAdviceSeen){state.lateAdviceSeen=true;state.lateAdvicePending=true;}save();render();}
const DEBT_CELEBRATION_LINES=[
 '……ついに、借金を返し終えましたわ！',
 'おーっほっほ！ これでようやく、この店は名実ともに私のものですわね！',
 '……けれど、ここで商売を終えるなんて、もったいありませんわ',
 'せっかく手に入れた私のお店ですもの。もっと立派にしてみせますわ！',
 '財を蓄え、珍品を鑑定し、その価値を誰よりも見抜く……',
 '目指すはただ一つ！',
 '伝説の珍品商ですわ！'
];
function repay(requested){if(state.phase==='serving'||state.finished||state.debt<=0)return;const amount=Math.min(requested,state.cash,state.debt);if(amount<=0)return;state.cash-=amount;state.debt-=amount;state.repaid+=amount;record(`${fmt(amount)}返済。残債${fmt(state.debt)}`);say('repaid','proud');if(state.debt===0){ensureAnalytics().debtPaidDay??=state.day;if(!state.debtCelebrationSeen){state.debtCelebrationSeen=true;if(state.day<RULES.days||state.free)state.debtCelebration={index:0};}}playSE(state.debt===0?'debtCleared':'repay');save();render();}
function advanceDebtCelebration(){if(!state.debtCelebration)return;state.debtCelebration.index++;if(state.debtCelebration.index>=DEBT_CELEBRATION_LINES.length){state.debtCelebration=null;state.dialogue={key:'goal-unlocked',text:'新たな経営目標が解放されました。伝説の珍品商を目指そう！ 詳しい達成条件は帳簿で確認できます。',mood:'happy'};}playSE('dialogue');save();render();}
function equip(id){const e=EQUIPMENT[id];if(!e||state.equipment[id]||e.requires&&!state.equipment[e.requires]||state.cash<e.price||state.finished||state.phase==='serving'&&state.service?.stage!=='reaction')return;state.cash-=e.price;state.expense+=e.price;state.equipment[id]=true;extendMarketForEquipment(state);record(`${e.name}を設置（${fmt(e.price)}）`);if(['shelf','case','cellar'].every(key=>state.equipment[key]))ensureAnalytics().equipmentCompletedDay??=state.day;say('bought','happy');playSE('equip');save();render();}
function unlockRoute(id){const r=ROUTES[id];if(!r||state.routes[id]||state.cash<r.price||state.finished||state.phase==='serving'&&state.service?.stage!=='reaction')return;state.cash-=r.price;state.expense+=r.price;state.routes[id]=true;routeId=id;extendMarketForEquipment(state);record(`${r.name}の仕入れルートを開拓（${fmt(r.price)}）`);playSE('unlockRoute');save();render();}
// Only the final, already-closed day is eligible. Codex counts valid product IDs, not arbitrary keys.
function registeredCodexCount(s=state){return PRODUCTS.reduce((n,p)=>n+(s.codex?.[p.id]===true?1:0),0);}
function endingFor(s=state){if(s.debt>0)return 'ending_01';if(s.cash>=ENDING_GOALS.legendCash&&ENDING_GOALS.majorEquipment.every(id=>s.equipment?.[id])&&registeredCodexCount(s)>=ENDING_GOALS.legendCodex)return 'ending_04';if(s.cash>=ENDING_GOALS.merchantCash)return 'ending_03';return 'ending_02';}
function showFinalSettlement(){
 if(state.finished||state.day!==RULES.days||state.phase!=='closed'||state.activeEvent)return;
 const payable=Math.min(state.cash,state.debt);
 $('#modal').innerHTML=`<div class="modal final-settlement" role="dialog" aria-modal="true" aria-labelledby="final-settlement-title"><h2 id="final-settlement-title">Day 90・最終精算</h2><p>最終返済を行ってから結果を確定できます。確定後は営業へ戻れません。</p><p>手元現金：<strong>${fmt(state.cash)}</strong></p><p>借金残高：<strong>${fmt(state.debt)}</strong></p><p>今回返済できる額：<strong>${fmt(payable)}</strong></p><p>全額返済後の残債：<strong>${fmt(state.debt-payable)}</strong> ／ 手元現金：<strong>${fmt(state.cash-payable)}</strong></p><div class="actions">${payable?`<button class="btn primary" data-act="final-repay">${fmt(payable)}を返済する</button>`:''}<button class="btn" data-act="final-confirm">この状態で最終精算を確定</button><button class="btn" data-act="close">戻る</button></div>${state.debt>0?'<p class="hint">借金が残っている状態で確定すると「店没収」になります。</p>':''}</div>`;
 $('#modal').classList.remove('hidden');playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();
}
function finalRepay(){if(state.finished||state.day!==RULES.days||state.phase!=='closed'||state.activeEvent)return;repay(state.cash);showFinalSettlement();}
function finish(confirmed=false){
 if(state.finished){if(state.ending)showEnding();return;}
 if(state.day!==RULES.days||state.phase!=='closed'||state.free||state.activeEvent)return;
 if(!confirmed){$('#modal').innerHTML=`<div class="modal final-settlement" role="dialog" aria-modal="true" aria-labelledby="final-confirm-title"><button class="btn small close" data-act="close">閉じる ×</button><h2 id="final-confirm-title">最終精算を確定しますか？</h2><p>借金残高：<strong>${fmt(state.debt)}</strong></p><p>最終所持金：<strong>${fmt(state.cash)}</strong></p><p class="hint">確定後は営業に戻れません。</p><div class="actions"><button class="btn primary" data-act="final-confirm-yes">最終精算を確定する</button><button class="btn" data-act="close">戻る</button></div></div>`;$('#modal').classList.remove('hidden');$('#modal .btn.primary')?.focus();playSE('modalOpen');if(typeof GUIDE!=='undefined')GUIDE.sync();return;}
 closeModal();
 const id=endingFor(state);
 state.ending={id,stage:'still',day:state.day,cash:state.cash,debt:state.debt,codexCount:registeredCodexCount(state),sales:state.sales,repaid:state.repaid,equipmentCount:['shelf','case','cellar'].filter(key=>state.equipment[key]).length};
 state.finished=true;state.won=id!=='ending_01';
 playSE(id==='ending_01'?'endingBad':'endingGood');
 save();render();showEnding();
}
function resultAnalyticsHtml(){
 const history=completedSales();
 const volume=Object.entries(state.soldById||{}).filter(([id,n])=>product(id)&&n>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
 const profits=new Map();for(const sale of history)profits.set(sale.id,(profits.get(sale.id)||0)+(sale.price-sale.cost));
 const mostProfit=[...profits].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
 const demandStats=demandSaleStats(history),partial=demandStats.known<demandStats.total||history.length<(state.unitsSold||0);
 const activeCount=demandStats.active,boomTargetCount=demandStats.target,popCount=demandStats.popular;
 const logs=state.log||[],debtLine=logs.find(line=>/返済。残債0 G/.test(line)),debtDay=debtLine?/第(\d+)日/.exec(debtLine)?.[1]:null;
 const equipmentDays=['shelf','case','cellar'].map(id=>{const entry=logs.find(line=>line.includes(`${EQUIPMENT[id].name}を設置`));return entry?Number(/第(\d+)日/.exec(entry)?.[1]):null;});
 const completed=state.analytics?.equipmentCompletedDay??(equipmentDays.every(Number.isFinite)?Math.max(...equipmentDays):null),paidDay=state.analytics?.debtPaidDay??debtDay;
 const outside=state.analytics?.outsideSales??0,incomplete=state.analytics?.legacyIncomplete!==false,storeSales=state.sales-outside;
 return `<section class="ending-review" aria-label="90日間の経営振り返り"><h3>経営の振り返り</h3><p>最多販売：${volume?escapeHtml(product(volume[0]).name)+'（'+volume[1]+'点）':'記録なし'}</p><p>最多粗利益：${mostProfit?escapeHtml(product(mostProfit[0]).name)+'（'+fmt(mostProfit[1])+'）':'記録なし'}</p><p>人気商品としての販売：${demandStats.known?popCount+'点':'記録なし'}</p><p>ブーム期間中の販売：${demandStats.known?activeCount+'点（対象品 '+boomTargetCount+'点）':'記録なし'}</p><p>借金完済日：${paidDay?'Day '+paidDay:'記録なし'} ／ 主要設備完成日：${completed?'Day '+completed:'記録なし'}</p><h3>売上の照合</h3><p>全取引の累計売上：${fmt(state.sales)}</p><p>${incomplete?'Ver.69以降の店頭外取引・返品調整（記録分）':'店頭営業売上'}：${fmt(incomplete?outside:storeSales)}</p>${incomplete?'<small>旧セーブの店頭外取引は全件を復元できないため、店頭営業売上の確定値は表示しません。</small>':`<p>店頭外取引・返品調整：${fmt(outside)}（店頭営業売上との差額）</p>`}${partial?'<small>※需要別集計は記録がある販売分のみ。旧データの不足分は推測していません。</small>':''}</section>`;
}
function showEnding(){
 if(!state.ending)return;
 const result=state.ending,id=result.id,title=ENDING_NAMES[id];
 clearAutoTimer();clearOpeningTimer();stopOpeningBgm();openingRun=null;closeModal();
 if(result.stage==='still')BGM.play(id);else BGM.stop(1000);
 const screen=$('#opening');screen.classList.remove('hidden');
 const stillUrl=endingStillPath(id);
 if(result.stage==='still'){
  const manuscript=ENDING_SCRIPTS[id];if(!manuscript)throw Error(`Missing formal ending manuscript: ${id}`);
  result.line=Math.max(0,Math.min(manuscript.lines.length-1,result.line||0));
  const [speaker,raw]=manuscript.lines[result.line],full=raw.replace('{debt}',Math.round(result.debt).toLocaleString('ja-JP'));
  screen.innerHTML=`<div class="opening-frame"><div class="opening-art loaded">${stillUrl?`<img class="opening-still-img" src="${escapeHtml(stillUrl)}" alt="" decoding="sync">`:''}</div><div class="opening-stage ending-stage"><div class="opening-top"><span class="scene-index">END ${id.slice(-2)}　${title}</span></div><div class="opening-dialogue" data-ending-next role="button" tabindex="0" aria-label="次の台詞へ"><div class="speaker">${speaker?escapeHtml(speaker):'演出'}</div><div class="line ${speaker?'':'ending-cue'}" id="ending-line">${escapeHtml(full.slice(0,result.shown||0))}</div><div class="prompt">クリック / タップで進む ▸</div></div></div></div>`;
  fitNovelStage();
  startEndingTyping(full);
 }else{
  screen.innerHTML=`<div class="opening-frame ending-result-fade"><div class="opening-art loaded">${stillUrl?`<img class="opening-still-img" src="${escapeHtml(stillUrl)}" alt="" decoding="sync">`:''}</div><div class="opening-stage ending-stage"><div class="ending-result"><div class="overline">END ${id.slice(-2)} · FINAL RESULT</div><h2>${title}</h2><p>${escapeHtml(ENDING_SCRIPTS[id].description)}</p><p>90日間の累計売上：${fmt(result.sales??state.sales)}</p><p>借金返済総額：${fmt(result.repaid??state.repaid)} ／ 借金残高：${fmt(result.debt)}</p><p>最終所持金：${fmt(result.cash)}</p><p>主要設備：${result.equipmentCount??ENDING_GOALS.majorEquipment.filter(key=>state.equipment[key]).length} / 3種類</p><p>図鑑登録：${result.codexCount} / ${PRODUCTS.length}種類</p><p>達成評価：${title}</p>${resultAnalyticsHtml()}<div class="actions"><button class="btn" data-act="title">タイトルへ</button><button class="btn" data-act="restart">もう一度遊ぶ</button><button class="btn" data-act="ending-replay">エンディングを再視聴</button></div><p class="ending-studio-credit">© 2026 Tovrinea Studio</p></div></div></div>`;
  fitNovelStage();
 }
}
let endingTypingTimer=null;
function clearEndingTyping(){if(endingTypingTimer){window.clearInterval(endingTypingTimer);endingTypingTimer=null;}}
function startEndingTyping(full){clearEndingTyping();const result=state.ending;if(result.shown>=full.length)return;endingTypingTimer=window.setInterval(()=>{if(state.ending!==result||result.stage!=='still'){clearEndingTyping();return;}result.shown=Math.min(full.length,(result.shown||0)+2);const line=$('#ending-line');if(line)line.textContent=full.slice(0,result.shown);if(result.shown>=full.length)clearEndingTyping();},24);}
function endingAdvance(){if(!state.finished||state.ending?.stage!=='still')return;const r=state.ending,script=ENDING_SCRIPTS[r.id],raw=script.lines[r.line||0][1],full=raw.replace('{debt}',Math.round(r.debt).toLocaleString('ja-JP'));if((r.shown||0)<full.length){r.shown=full.length;clearEndingTyping();const line=$('#ending-line');if(line)line.textContent=full;playSE('dialogue');return;}clearEndingTyping();r.line=(r.line||0)+1;r.shown=0;if(r.line>=script.lines.length){r.stage='result';playSE('page');}else{playSE('dialogue');}save();showEnding();}
function replayEnding(){if(!state.finished||!state.ending)return;clearEndingTyping();state.ending.stage='still';state.ending.line=0;state.ending.shown=0;BGM.play(state.ending.id,{restart:true});showEnding();}
function restart(){return startNewFromTitle();}
let titleCodexActive=false,titleCodexReturnTab='shop',titleMenuBusy=false;
function fitTitleStage(){fitImagePlate($('.title-image-frame'),$('.title-image-stage'),1920,1080);}
window.addEventListener?.('resize',fitTitleStage);
function titlePanel(kind,message=''){
 const bgm=BGM.getSettings();
 const se=typeof SE!=='undefined'?SE.getSettings():{volume:75,muted:!!state.muted};
 const saveStatusHtml=saveBackupMessage?`<p class="save-backup-status ${saveBackupError?'is-error':''}" role="status">${escapeHtml(saveBackupMessage)}</p>`:'';
 const contents=kind==='settings'?'<h2>設定</h2><p>効果音（SE）</p><button data-title-act="sound" class="title-panel-action">効果音 '+(state.muted?'OFF':'ON')+'</button><p><label for="se-volume">効果音音量：<span id="se-volume-label">'+se.volume+'</span>％</label></p><input id="se-volume" aria-label="効果音音量" type="range" min="0" max="100" step="1" value="'+se.volume+'" style="width:75%;accent-color:#cda85d"><p>BGM</p><button data-title-act="bgm-toggle" class="title-panel-action">BGM '+(bgm.enabled?'ON':'OFF')+'</button><p><label for="bgm-volume">BGM音量：<span id="bgm-volume-label">'+bgm.volume+'</span>％</label></p><input id="bgm-volume" aria-label="BGM音量" type="range" min="0" max="100" step="1" value="'+bgm.volume+'" style="width:75%;accent-color:#cda85d"><div class="title-save-box"><strong>セーブデータの引き継ぎ・保護</strong><div class="title-save-actions"><button data-title-act="save-export" class="title-panel-action">書き出し</button><button data-title-act="save-import" class="title-panel-action">読み込み</button></div>'+saveStatusHtml+'</div><p class="title-panel-note">音量設定はゲーム進行と別に保存されます。</p><p class="studio-credit-line">© 2026 Tovrinea Studio</p>':kind==='confirm-new'?'<h2>最初から始めますか？</h2><p>現在の90日版セーブデータを上書きして、1日目から始めます。</p><button data-title-act="new-confirm" class="title-panel-action primary">上書きして始める</button>':kind==='confirm-exit'?'<h2>ゲームを終了しますか？</h2><p>セーブデータはブラウザに保持されます。</p><button data-title-act="exit-confirm" class="title-panel-action">終了する</button>':kind==='confirm-migrate'?'<h2>旧30日版データを移行しますか？</h2><p>借金残高には40,000 Gが追加され、旧セーブはそのまま保持されます。'+(hasStoredGame?'現在の90日版セーブは上書きされます。':'')+'</p><button data-title-act="migrate-confirm" class="title-panel-action primary">移行して始める</button>':kind==='exit'?'<h2>またのご来店をお待ちしております。</h2><p>セーブデータは保持されています。</p>':'<h2>セーブデータを読み込めません</h2><p>'+escapeHtml(message)+'</p>';
 const label=kind==='settings'?'設定':kind==='confirm-new'?'最初から始める確認':kind==='confirm-exit'?'終了確認':kind==='confirm-migrate'?'データ移行確認':kind==='exit'?'終了案内':'読み込みエラー';
 return `<div class="title-overlay-shade"><section class="title-overlay-panel" role="dialog" aria-label="${label}">${contents}<button class="title-panel-action" data-title-act="back">タイトルへ戻る</button></section></div>`;
}
function showTitleScreen(panel=''){if(panel==='settings'){if(BGM.getSettings().enabled&&BGM.getSettings().volume>0)BGM.play('shop');else BGM.stop();}else BGM.stop();clearAutoTimer();clearOpeningTimer();clearEndingTyping();stopOpeningBgm();openingRun=null;titleCodexActive=false;document.body?.classList?.toggle('title-codex-mode',false);$('#opening').classList.add('hidden');$('#opening').innerHTML='';closeModal();
 const options=[['new','はじめから'],['continue','つづきから'],['codex','図鑑'],['settings','設定'],['exit','終了']];
 $('#title-screen').innerHTML=`<div class="title-image-frame"><div class="title-image-stage" aria-label="タイトル画面">${options.map(([key,label],i)=>`<button class="title-image-hit title-hit-${i+1}" data-title-act="${key}" aria-label="${label}" title="${label}" ${key==='continue'&&!hasStoredGame?'disabled':''}></button>`).join('')}<div class="title-studio-credit" aria-label="制作元">© 2026 Tovrinea Studio</div>${panel?titlePanel(panel):''}</div></div>`;$('#title-screen').classList.remove('hidden');fitTitleStage();titleMenuBusy=false;if(typeof GUIDE!=='undefined')GUIDE.sync();}
function hideTitleScreen(){$('#title-screen').classList.add('hidden');$('#title-screen').innerHTML='';}
function migrateLegacy(confirmed=false){if(!hasLegacyGame)return;if(!confirmed){showTitleScreen('confirm-migrate');return;}let old;try{old=JSON.parse(localStorage.getItem(LEGACY_KEY));}catch{}if(!old||!Array.isArray(old.inventory))return;const d=newState();d.day=Math.max(1,Math.min(RULES.days,Number(old.day)||1));d.cash=Math.max(0,Number(old.cash)||0);d.repaid=Math.max(0,Number(old.repaid)||0);d.debt=Math.max(0,RULES.debt-d.repaid);d.principal=RULES.debt;d.inventory=old.inventory.filter(x=>product(x.id)&&x.qty>0&&QUALITY[x.quality]);d.equipment.shelf=!!old.equipment?.shelf;d.equipment.sign=!!old.equipment?.sign;d.prices={...d.prices,...old.prices};d.sales=Number(old.sales)||0;d.cogs=Number(old.cogs)||0;d.fees=Number(old.fees)||0;d.expense=(Number(old.expense)||0)+(d.equipment.shelf?500:0);d.log=Array.isArray(old.log)?old.log:[];d.muted=!!old.muted;d.introSeen=true;d.postOpeningStep=2;d.phase='prepare';d.demand=demandInitial(d.day);state=d;refreshMarket(state);save();hideTitleScreen();tab='shop';render();}
function startNewFromTitle(confirmed=false){if(hasStoredGame&&!confirmed){showTitleScreen('confirm-new');return false;}const priorMute=state.muted;state=newState();state.muted=priorMute;hasStoredGame=true;tab='shop';routeId='market';closeModal();hideTitleScreen();if(typeof GUIDE!=='undefined'&&GUIDE.resetForNewGame)GUIDE.resetForNewGame();save();render();beginOpening(false);return true;}
function continueFromTitle(){if(!hasStoredGame)return false;let raw;try{raw=JSON.parse(localStorage.getItem(KEY));}catch{showTitleScreen('error','セーブデータの形式が破損しています。データは削除していません。');return false;}if(!raw||!Array.isArray(raw.inventory)||!raw.market||typeof raw.market!=='object'){showTitleScreen('error','必要な保存項目が不足しています。データは削除していません。');return false;}try{state=load();hideTitleScreen();render();if(!state.introSeen)beginOpening(false);else if(state.finished){if(!state.ending&&state.day===RULES.days&&state.phase==='closed'){state.finished=false;finish();}else showEnding();}else BGM.play('shop');return true;}catch{showTitleScreen('error','セーブデータの読み込み処理でエラーが発生しました。データは削除していません。');return false;}}
function openCodexFromTitle(){if(titleCodexActive)return;titleCodexReturnTab=tab;titleCodexActive=true;clearAutoTimer();hideTitleScreen();tab='codex';codexPage=0;codexListPage=0;render();}
function returnCodexToTitle(){if(!titleCodexActive)return;titleCodexActive=false;tab=titleCodexReturnTab;render();showTitleScreen();}
function confirmTitleExit(confirmed=false){if(!confirmed){showTitleScreen('confirm-exit');return;}showTitleScreen('exit');}
const AFTER_OPENING=[
  'さあ！ 私の華麗なる商人人生の幕開けですわ！',
  '……こほん。まずは商品を仕入れましょうか'
];
let openingRun=null;
let openingBgm=null;
function openingSound(url,loop=false){if(!url||typeof Audio!=='function')return null;try{const audio=new Audio(url);audio.loop=loop;audio.volume=loop?.35:.6;audio.play().catch(()=>{});return audio;}catch{return null;}}
function stopOpeningBgm(){if(openingBgm){openingBgm.pause();openingBgm=null;}}
function openingCue(name){if(!openingRun||openingRun.mode!=='scene')return;const cfg=OPENING_MEDIA[OPENING_SCENES[openingRun.scene].id];if(cfg?.se?.[name]){if(!state.muted)openingSound(cfg.se[name]);return;}const map={fall:'openingFall',market:'openingMarket',paper:'openingPaper',signature:'openingSignature',doorOpen:'openingDoorOpen',doorClose:'openingDoorClose'};if(map[name])playSE(map[name]);}
function clearOpeningTimer(){if(openingRun?.timer){window.clearInterval(openingRun.timer);openingRun.timer=null;}}
function preloadOpeningStills(){if(typeof Image!=='function')return;for(const media of Object.values(OPENING_MEDIA)){if(!media?.image)continue;const img=new Image();img.src=media.image;}}
function beginOpening(replay=false,returnToTitle=false){clearAutoTimer();clearOpeningTimer();stopOpeningBgm();BGM.play('opening',{restart:true});closeModal();preloadOpeningStills();openingRun={replay,returnToTitle,scene:0,line:0,shown:0,mode:'scene',timer:null,transitioning:false};$('#opening').classList.remove('hidden');showOpeningScene();}
function showOpeningScene(){if(!openingRun)return;const run=openingRun,scene=OPENING_SCENES[run.scene],media=OPENING_MEDIA[scene.id];run.transitioning=false;run.mode='scene';run.line=0;
$('#opening').innerHTML=`<div class="opening-frame"><div class="opening-art scene-${run.scene}" data-still="${scene.id}"><img class="opening-still-img" src="${escapeHtml(media.image)}" alt="" decoding="sync" fetchpriority="high"></div><div class="opening-stage"><div class="opening-placeholder"><span class="scene-symbol">${['☼','⚖','⚱','✒'][run.scene]}</span><div class="scene-context">${escapeHtml(media.placeholder)}</div><small>仮背景：${scene.id}</small></div><div class="opening-top"><span class="scene-index">SCENE 0${run.scene+1}　【${scene.act}】${scene.title}</span><button class="btn skip" data-opening-skip>スキップ »</button></div><div class="opening-dialogue" data-opening-next role="button" tabindex="0" aria-label="次の台詞へ"><div class="speaker" id="opening-speaker"></div><div class="line" id="opening-line"></div><div class="prompt">クリック / タップで進む ▸</div></div><div class="opening-fade" id="opening-fade"></div></div></div>`;
  fitNovelStage();
  // Missing art is deliberately non-blocking. The gradient placeholder remains visible.
  const img=$('#opening .opening-still-img'),art=$('#opening .opening-art'),placeholder=$('#opening .opening-placeholder');
  const markLoaded=()=>{if(openingRun===run&&run.mode==='scene'){art?.classList.add('loaded');placeholder?.classList.add('hidden');}};
  if(img){
    if(img.complete&&img.naturalWidth>0)markLoaded();
    else{
      img.onload=markLoaded;
      img.onerror=()=>{img.hidden=true;};
    }
  }
  // The entire opening uses one non-looping track; scene transitions never restart it.
  if(run.scene===0){const fade=$('#opening-fade');fade.style.background='#f5f4eb';fade.classList.add('visible');window.setTimeout(()=>{if(openingRun===run)fade.classList.remove('visible');},80);}
  if(run.scene===1)openingCue('market');if(run.scene===2)openingCue('paper');if(run.scene===3)openingCue('doorOpen');
  showOpeningLine();
}
function showOpeningLine(){clearOpeningTimer();if(!openingRun||openingRun.mode!=='scene')return;const [speaker,text]=OPENING_SCENES[openingRun.scene].lines[openingRun.line];$('#opening-speaker').textContent=speaker;const el=$('#opening-line');el.textContent='';openingRun.shown=0;
  const run=openingRun;run.timer=window.setInterval(()=>{if(openingRun!==run){clearOpeningTimer();return;}run.shown=Math.min(text.length,run.shown+2);el.textContent=text.slice(0,run.shown);if(run.shown>=text.length)clearOpeningTimer();},24);
}
function openingAdvance(){const run=openingRun;if(!run||run.transitioning)return;if(run.mode==='title'){playSE('openShop');finishOpening();return;}const lines=OPENING_SCENES[run.scene].lines;const full=lines[run.line][1];if(run.shown<full.length){clearOpeningTimer();run.shown=full.length;$('#opening-line').textContent=full;playSE('dialogue');return;}
  if(run.line<lines.length-1){run.line++;playSE('dialogue');showOpeningLine();return;}
  if(run.scene===0)openingCue('fall');else if(run.scene===2)openingCue('signature');else if(run.scene===3)openingCue('doorClose');else playSE('dialogue');
  run.transitioning=true;clearOpeningTimer();$('#opening-fade')?.classList.add('visible');window.setTimeout(()=>{if(openingRun!==run)return;if(run.scene<OPENING_SCENES.length-1){run.scene++;showOpeningScene();}else showOpeningTitle();},260);
}
function showOpeningTitle(){if(!openingRun)return;openingRun.mode='title';openingRun.transitioning=false;$('#opening').innerHTML=`<div class="opening-frame"><div class="opening-title" data-opening-next role="button" tabindex="0" aria-label="店舗へ進む"><div class="overline">THE ANGEL'S CURIO CABINET</div><h2>天使の珍品商</h2><p>90日以内に、借金45,000 Gを返済せよ。</p><div class="entry-prompt">クリック・タップで店舗へ ▸</div><button class="btn skip" data-opening-skip>スキップして店舗へ</button></div></div>`;fitNovelStage();}
function finishOpening(skipped=false){if(!openingRun)return;const {replay,returnToTitle}=openingRun;clearOpeningTimer();stopOpeningBgm();openingRun=null;$('#opening').classList.add('hidden');$('#opening').innerHTML='';if(returnToTitle){showTitleScreen();return;}BGM.play('shop');if(!replay){state.introSeen=true;state.postOpeningStep=2;state.dialogue=skipped?{key:'prepare',text:SPEECH.prepare[0],mood:'proud'}:{key:'intro',text:AFTER_OPENING[1],mood:'proud'};save();tab='shop';render();if(typeof GUIDE!=='undefined')GUIDE.maybeOpenFirstTime();}else render();}
function nextIntroLine(){if(!state.introSeen||state.postOpeningStep>=2)return;state.postOpeningStep++;if(state.postOpeningStep===1)state.dialogue={key:'intro',text:AFTER_OPENING[1],mood:'surprised'};else state.dialogue={key:'prepare',text:AFTER_OPENING[1],mood:'proud'};playSE('dialogue');save();render();}
document.addEventListener('click',e=>{if(!openingRun)return;if(e.target.closest('[data-opening-skip]')){playSE('ui');finishOpening(true);return;}if(e.target.closest('[data-opening-next]'))openingAdvance();});
document.addEventListener('click',e=>{if(e.target.closest?.('[data-ending-next]'))endingAdvance();});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('[data-ending-next]')){e.preventDefault();endingAdvance();}});
document.addEventListener('keydown',e=>{if(!openingRun)return;if(e.key==='Enter'||e.key===' '){if(e.target.closest('[data-opening-next]')){e.preventDefault();openingAdvance();}}});
// Only linear dialogue advances from the parchment. Choices and transaction buttons keep their own actions.
function advanceParchment(kind){if(openingRun)return;if(kind==='debt'&&state.debtCelebration)advanceDebtCelebration();else if(kind==='intro'&&state.introSeen&&state.postOpeningStep<2&&!state.activeEvent)nextIntroLine();else if(kind==='normal'&&state.activeEvent&&NORMAL_EVENTS[state.activeEvent.id]&&state.activeEvent.stage!=='choice')normalEventNext();else if(kind==='story'&&state.activeEvent&&!NORMAL_EVENTS[state.activeEvent.id]&&state.activeEvent.stage!=='choice')storyEventNext();}
let parchmentPointer=null;
document.addEventListener('pointerdown',e=>{parchmentPointer=e.target.closest?.('[data-dialogue-advance]')?{x:e.clientX,y:e.clientY}:null;});
document.addEventListener('click',e=>{const pane=e.target.closest?.('[data-dialogue-advance]');if(!pane||e.target.closest('button,a,input,select,textarea,[contenteditable="true"]'))return;if(parchmentPointer&&Math.hypot(e.clientX-parchmentPointer.x,e.clientY-parchmentPointer.y)>8)return;parchmentPointer=null;advanceParchment(pane.dataset.dialogueAdvance);});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('[data-dialogue-advance]')){e.preventDefault();advanceParchment(e.target.dataset.dialogueAdvance);}});
document.addEventListener('click',e=>{BGM.retry();if(typeof SE!=='undefined')SE.unlock();const b=e.target.closest?.('button');if(!b)return;if(b.dataset.titleAct){e.stopImmediatePropagation();if(b.disabled||titleMenuBusy)return;titleMenuBusy=true;try{const act=b.dataset.titleAct;if(act==='new'){playSE('ui');startNewFromTitle();}else if(act==='new-confirm'){playSE('ui');startNewFromTitle(true);}else if(act==='continue'){playSE('openShop');continueFromTitle();}else if(act==='codex'){playSE('page');openCodexFromTitle();}else if(act==='settings'){saveBackupMessage='';saveBackupError=false;playSE('ui');showTitleScreen('settings');}else if(act==='exit'){playSE('ui');confirmTitleExit();}else if(act==='exit-confirm'){playSE('ui');confirmTitleExit(true);}else if(act==='back'){saveBackupMessage='';saveBackupError=false;playSE('ui');showTitleScreen();}else if(act==='sound'){state.muted=!state.muted;if(hasStoredGame)save();showTitleScreen('settings');if(!state.muted)playSE('sell');}else if(act==='bgm-toggle'){BGM.setEnabled(!BGM.getSettings().enabled);playSE('ui');showTitleScreen('settings');}else if(act==='save-export'){exportSaveBackup();showTitleScreen('settings');}else if(act==='save-import'){playSE('ui');promptImportSaveBackup(true);}else if(act==='watch'){playSE('ui');hideTitleScreen();beginOpening(true,true);}else if(act==='migrate'){playSE('ui');migrateLegacy();}else if(act==='migrate-confirm'){playSE('ui');migrateLegacy(true);}}finally{titleMenuBusy=false;}return;}if(b.hasAttribute('data-title-codex-return')){e.stopImmediatePropagation();playSE('page');returnCodexToTitle();return;}if(titleCodexActive&&!b.hasAttribute('data-codex-page')&&!b.hasAttribute('data-codex-list'))e.stopImmediatePropagation();});
document.addEventListener('input',e=>{if(e.target?.id==='bgm-volume'){BGM.setVolume(e.target.value);const s=BGM.getSettings();if(s.enabled&&s.volume>0&&!BGM.getCurrent())BGM.play('shop');const label=$('#bgm-volume-label');if(label)label.textContent=s.volume;}else if(e.target?.id==='se-volume'&&typeof SE!=='undefined'){SE.setVolume(e.target.value);const label=$('#se-volume-label');if(label)label.textContent=SE.getSettings().volume;}});
document.addEventListener('change',e=>{if(e.target?.id==='se-volume'&&typeof SE!=='undefined'){SE.setVolume(e.target.value);playSE('sell');return;}if(!e.target?.matches?.('[data-bulk-mode]'))return;const mode=e.target.value;if(!['recommended','profit','clearance'].includes(mode)||state.finished)return;state.bulkDisplayMode=mode;bulkDisplayNotice='';playSE('ui');save();render();});
document.addEventListener('click',e=>{const button=e.target.closest?.('button[data-display-all]');if(button&&!button.disabled)replenishSameProduct(button.dataset.displayAll);});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target.id==='modal'){playSE('modalClose');closeModal();}return;}if(b.disabled)return;if(b.dataset.titleAct){if(b.dataset.titleAct==='new')startNewFromTitle();if(b.dataset.titleAct==='new-confirm')startNewFromTitle(true);if(b.dataset.titleAct==='continue')continueFromTitle();if(b.dataset.titleAct==='watch'){hideTitleScreen();beginOpening(true,true);}if(b.dataset.titleAct==='migrate')migrateLegacy();if(b.dataset.titleAct==='migrate-confirm')migrateLegacy(true);return;}if(b.dataset.act==='guide'&&typeof GUIDE!=='undefined'){playSE('ui');GUIDE.open();return;}if(b.dataset.act==='audio-settings'){saveBackupMessage='';saveBackupError=false;showAudioModal();return;}if(b.dataset.act==='modal-fullscreen-toggle'){playSE('ui');toggleGameFullscreen();window.setTimeout(syncAudioModalFullscreenButton,120);return;}if(b.dataset.act==='save-export'){exportSaveBackup();showAudioModal();return;}if(b.dataset.act==='save-import'){playSE('ui');promptImportSaveBackup(false);return;}if(b.dataset.act==='modal-check-update'){playSE('ui');const pwa=getPwaBridge();if(pwa?.checkForUpdate){b.textContent='確認中...';b.disabled=true;Promise.resolve(pwa.checkForUpdate(true)).then(r=>{b.disabled=false;b.textContent=r?.hasUpdate?'更新待機中（タイトルで適用）':r?.offline?'オフライン中です':'最新版です';}).catch(()=>{b.disabled=false;b.textContent='確認できませんでした';});}return;}if(b.dataset.act==='modal-bgm-toggle'){const next=!BGM.getSettings().enabled;BGM.setEnabled(next);if(next&&BGM.getSettings().volume>0&&!BGM.getCurrent())BGM.play('shop');playSE('ui');showAudioModal();return;}if(b.dataset.act==='modal-se-toggle'){state.muted=!state.muted;save();showAudioModal();if(!state.muted)playSE('sell');return;}if(b.dataset.act==='title'){playSE('ui');showTitleScreen();return;}if(openingRun)return;if(state.activeEvent){if(b.hasAttribute('data-normal-next'))normalEventNext();else if(b.dataset.normalChoice)normalEventChoose(b.dataset.normalChoice);else if(b.hasAttribute('data-story-next'))storyEventNext();else if(b.dataset.storyChoice)storyEventChoose(b.dataset.storyChoice);return;}if(b.dataset.ledgerMode){ledgerMode=b.dataset.ledgerMode;ledgerDetail=null;playSE('page');render();return;}if(b.dataset.ledgerCat){ledgerEquipCategory=b.dataset.ledgerCat;ledgerDetail=null;playSE('page');render();return;}if(b.dataset.ledgerRange){ledgerGraphRange=b.dataset.ledgerRange==='all'?'all':Number(b.dataset.ledgerRange);playSE('ui');render();return;}if(b.dataset.ledgerDetail){ledgerDetail=b.dataset.ledgerDetail;playSE('modalOpen');render();return;}if(b.hasAttribute('data-ledger-detail-close')){ledgerDetail=null;playSE('modalClose');render();return;}if(b.dataset.warning){state.warningDismissed=`${state.day}:${state.phase}`;if(b.dataset.warning==='market')tab='market';if(b.dataset.warning==='shop')tab='shop';playSE('ui');save();render();return;}if(state.introSeen&&state.postOpeningStep<2){if(b.dataset.act==='intro-next')nextIntroLine();return;}if(b.dataset.tab){if(state.phase==='serving'&&b.dataset.tab!=='shop'&&state.service?.stage!=='reaction')return;closeModal();tab=b.dataset.tab;playSE(tab==='codex'||tab==='ledger'?'page':'ui');render();return;}if(b.dataset.speed){setSpeed(b.dataset.speed);return;}if(b.hasAttribute('data-auto-pause')){toggleAutoPause();return;}if(b.dataset.buyQty){const key=`${routeId}:${b.dataset.buyQty}`;buyAmounts[key]=Math.max(1,Math.min(10,purchaseQuantity(b.dataset.buyQty)+Number(b.dataset.delta)));playSE('ui');render();return;}if(b.dataset.buyMany){buyMany(b.dataset.buyMany,purchaseQuantity(b.dataset.buyMany));return;}if(b.dataset.display){changeDisplay(b.dataset.display,Number(b.dataset.delta));return;}if(b.dataset.locked){showLockedModal(b.dataset.locked);return;}if(b.dataset.shelfChoose!==undefined){showShelfChooser(Number(b.dataset.shelfChoose));return;}if(b.dataset.shelfAssign!==undefined){assignShelfSlot(Number(b.dataset.shelfAssign),b.dataset.shelfProduct);return;}if(b.dataset.marketPage){marketPage=Math.max(0,marketPage+Number(b.dataset.marketPage));playSE('page');render();return;}if(b.dataset.route){routeId=b.dataset.route;marketPage=0;playSE('page');render();return;}if(b.dataset.unlockRoute){unlockRoute(b.dataset.unlockRoute);return;}if(b.dataset.select){showProductModal(b.dataset.select);return;}if(b.dataset.buy){buy(b.dataset.buy);return;}if(b.dataset.appraise!==undefined){appraise(Number(b.dataset.appraise));return;}if(b.dataset.price){setPrice(state.prices[selected]+Number(b.dataset.price));return;}if(b.dataset.equip){equip(b.dataset.equip);return;}
  switch(b.dataset.act){case'close':playSE('modalClose');closeModal();break;case'undisplayed-choose':showUndisplayedChooser();break;case'undisplayed-dismiss':playSE('ui');state.undisplayedNoticeDismissed=undisplayedSignature();save();render();break;case'demand-details':showDemandDetails();break;case'special-order':showSpecialOrderModal();break;case'deliver-order':deliverSpecialOrder();break;case'negotiate':negotiateOffer();break;case'upsell':acceptUpsell();break;case'final-repay':finalRepay();break;case'final-confirm':finish();break;case'final-confirm-yes':finish(true);break;case'bulk-display':bulkDisplay();break;case'setprice':setPrice($('#sell-price').value);break;case'open':openShop();break;case'sell':sell();break;case'decline':decline();break;case'advance':advance();break;case'fastforward':fastForward();break;case'fastforward-confirm':fastForward(true);break;case'next':nextDay();break;case'report':showReportModal();break;case'replay':playSE('ui');beginOpening(true);break;case'title':playSE('ui');showTitleScreen();break;case'repay':repay(100);break;case'repayall':repay(state.cash);break;case'mute':state.muted=!state.muted;save();render();if(!state.muted)playSE('sell');break;case'restart':playSE('ui');restart();break;case'ending-replay':playSE('ui');replayEnding();break;case'free':playSE('openShop');state.finished=false;state.free=true;state.phase='closed';state.service=null;closeModal();save();render();break;}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').classList.contains('hidden')){playSE('modalClose');closeModal();}if(e.key==='Enter'&&e.target.id==='sell-price')setPrice(e.target.value);});
// Page turns are view-only; they never touch inventory, money, codex flags or saves.
document.addEventListener('click',e=>{const button=e.target.closest?.('button[data-codex-page]');if(!button||tab!=='codex'||state.activeEvent||button.disabled)return;const direction=button.dataset.codexPage;codexPage=direction==='prev'?codexPage-1:direction==='next'?codexPage+1:Number(direction);codexPage=Math.max(0,Math.min(PRODUCTS.length-1,codexPage));codexListPage=codexPage<14?0:1;updateCodexPage();});
// Optional asset slots: missing images never interrupt gameplay, while new PNG files take over automatically.
document.addEventListener('click',e=>{const button=e.target.closest?.('button[data-codex-list]');if(!button||tab!=='codex'||state.activeEvent||button.disabled)return;codexListPage=Math.max(0,Math.min(1,codexListPage+(button.dataset.codexList==='next'?1:-1)));codexPage=codexListPage*14;updateCodexPage();});
document.addEventListener('error',e=>{if(e.target.matches?.('[data-optional-image]')){e.target.hidden=true;if(e.target.parentElement?.classList.contains('story-still-overlay'))e.target.parentElement.hidden=true;if(e.target.classList.contains('customer-portrait-image'))e.target.parentElement?.classList.remove('has-portrait-slot');}},true);
document.addEventListener('load',e=>{if(e.target.matches?.('[data-optional-image]'))e.target.parentElement?.classList.add('has-art');},true);
// The opening, event novels, endings and results share the same scaled plate.
// A transform preserves artwork coordinates and hit targets even at browser zoom.
function fitNovelStage(){const layer=$('#opening');if(!layer)return;const frame=layer.querySelector('.opening-frame'),stage=layer.querySelector('.opening-stage,.opening-title');if(!stage)return;const width=layer.clientWidth||window.innerWidth||1920,height=layer.clientHeight||window.innerHeight||1080;const fit=Math.min(width/1920,height/1080),scale=Math.max(.01,fit);if(frame){frame.style.width=`${Math.round(1920*scale)}px`;frame.style.height=`${Math.round(1080*scale)}px`;}stage.style.transform=`scale(${scale})`;}
if(typeof MutationObserver!=='undefined')new MutationObserver(fitNovelStage).observe($('#opening'),{childList:true});
window.addEventListener?.('resize',fitNovelStage);
window.visualViewport?.addEventListener?.('resize',fitNovelStage);
render();showTitleScreen();
