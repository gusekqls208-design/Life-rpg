const DB_NAME='LIFE_RPG_WINTER_ARC_PWA',DB_VERSION=1,STORE='save',$=id=>document.getElementById(id),today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},uid=()=>crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random()}`;
let db,dietHistoryDate=today(),dietCalMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),habitHistoryDate=today(),habitCalMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),data={xp:0,coins:0,habits:[],habitLogs:{},rankHistory:[],highestRank:'IRON',workouts:[],meals:[],nutritionGoal:{calories:2000,mode:'grams',protein:150,carbs:200,fat:67,proteinRatio:30,carbsRatio:40,fatRatio:30},weightLogs:[],questClaims:{},weeklyMissions:{},weeklyMissionClaims:{},weightGoal:null,achievementUnlocks:[]},draft=[],calMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
let pendingLevelUp=null,suppressLevelUp=true,pendingAchievementUnlocks=[],achievementFilter='all',jarvisMode='routine',jarvisCalMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),jarvisSelectedDate='';
const FOOD_SEARCH_CACHE=new Map();let foodSearchTimers={},foodSearchSeq={};const RANKS=[{name:'IRON',min:1,max:10,metal:'#8996a5',deep:'#303b49'},{name:'BRONZE',min:11,max:20,metal:'#c18455',deep:'#573a2c'},{name:'SILVER',min:21,max:30,metal:'#d1dce7',deep:'#526276'},{name:'GOLD',min:31,max:40,metal:'#e6bd68',deep:'#705125'},{name:'PLATINUM',min:41,max:50,metal:'#b9d2df',deep:'#466275'},{name:'EMERALD',min:51,max:60,metal:'#55c39b',deep:'#174d42'},{name:'DIAMOND',min:61,max:70,metal:'#83d9f2',deep:'#245779'},{name:'MASTER',min:71,max:80,metal:'#b39af0',deep:'#45366d'},{name:'GRAND MASTER',min:81,max:90,metal:'#e5c27b',deep:'#63436f'},{name:'CHALLENGER',min:91,max:9999,metal:'#f07b72',deep:'#602d38'}];const rankForLevel=n=>RANKS.find(r=>n>=r.min&&n<=r.max)||RANKS[0];function rankEmblem(r){
 const key=r.name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),rankIndex=RANKS.indexOf(r);
 const halo=rankIndex>=7?'<circle cx="50" cy="56" r="47" fill="none" stroke="'+r.metal+'" stroke-opacity=".32" stroke-width="1.2" stroke-dasharray="2 4"/><circle cx="50" cy="56" r="43" fill="none" stroke="'+r.metal+'" stroke-opacity=".16" stroke-width="2"/>':'';
 const engraving=rankIndex>=2?'<g fill="none" stroke="'+r.metal+'" stroke-opacity=".72" stroke-width="1.2"><path d="M17 28 Q11 34 17 42 M83 28 Q89 34 83 42 M20 67 Q14 72 20 78 M80 67 Q86 72 80 78"/><path d="M13 54 L19 59 M87 54 L81 59"/></g>':'';
 const studs=rankIndex>=3?'<g fill="'+r.metal+'" stroke="#fff" stroke-opacity=".5" stroke-width=".7"><circle cx="17" cy="22" r="2"/><circle cx="83" cy="22" r="2"/><circle cx="22" cy="69" r="1.8"/><circle cx="78" cy="69" r="1.8"/></g>':'';
 const gem=rankIndex>=4?'<path d="M50 12 56 18 50 24 44 18Z" fill="url(#edge-'+key+')" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>':'';
 const wings=rankIndex>=5?'<g fill="none" stroke="'+r.metal+'" stroke-linecap="round" stroke-linejoin="round"><path d="M18 39 C10 32 5 22 3 11 C12 15 20 23 25 33 L19 43 M82 39 C90 32 95 22 97 11 C88 15 80 23 75 33 L81 43" stroke-width="2.8"/><path d="M17 45 C9 43 5 39 2 33 C10 33 17 36 23 42 M83 45 C91 43 95 39 98 33 C90 33 83 36 77 42" stroke-width="2"/><path d="M9 20 L19 34 M91 20 L81 34 M8 36 L19 42 M92 36 L81 42" stroke-width="1" stroke-opacity=".72"/></g>':'';
 const sparks=rankIndex>=8?'<g fill="'+r.metal+'"><path d="M50 1 52 7 58 9 52 11 50 17 48 11 42 9 48 7Z"/><path d="M5 58 6.5 62 11 63.5 6.5 65 5 69 3.5 65 -1 63.5 3.5 62Z"/><path d="M95 58 96.5 62 101 63.5 96.5 65 95 69 93.5 65 89 63.5 93.5 62Z"/></g>':'';
 const crown=rankIndex>=9?'<path d="M36 17 32 7 43 12 50 3 57 12 68 7 64 17Z" fill="url(#edge-'+key+')" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/>':'';
 const filigree=rankIndex>=3?'<g fill="none" stroke="'+r.metal+'" stroke-width="1.1" stroke-linecap="round" opacity=".82"><path d="M24 18 Q14 12 20 7 Q27 10 29 18 M76 18 Q86 12 80 7 Q73 10 71 18 M24 86 Q15 91 22 99 M76 86 Q85 91 78 99"/><path d="M14 48 Q7 52 14 58 M86 48 Q93 52 86 58"/></g>':'';
 const laurels=rankIndex>=6?'<g fill="none" stroke="'+r.metal+'" stroke-width="1.5" stroke-linecap="round"><path d="M12 73 Q1 53 12 31 M12 43 Q4 39 5 32 Q13 34 15 41 M9 55 Q1 52 2 45 Q10 47 12 53 M13 67 Q6 66 5 59 Q13 59 15 65 M88 73 Q99 53 88 31 M88 43 Q96 39 95 32 Q87 34 85 41 M91 55 Q99 52 98 45 Q90 47 88 53 M87 67 Q94 66 95 59 Q87 59 85 65"/></g>':'';
 const orbit=rankIndex>=7?'<g fill="none" stroke="'+r.metal+'" stroke-opacity=".6" stroke-width=".8"><ellipse cx="50" cy="56" rx="48" ry="34" transform="rotate(-24 50 56)"/><ellipse cx="50" cy="56" rx="48" ry="34" transform="rotate(24 50 56)"/></g>':'';
 const starCrest=rankIndex>=8?'<g fill="'+r.metal+'" stroke="#fff" stroke-opacity=".55" stroke-width=".5"><path d="M50 0 53 8 62 11 53 14 50 22 47 14 38 11 47 8Z"/><path d="M7 25 9 30 14 32 9 34 7 39 5 34 0 32 5 30Z"/><path d="M93 25 95 30 100 32 95 34 93 39 91 34 86 32 91 30Z"/></g>':'';
 const innerFacet='<path d="M50 23 65 39 50 67 35 39Z" fill="url(#edge-'+key+')" stroke="#fff" stroke-opacity=".55"/><path d="M50 30 58 40 50 55 42 40Z" fill="#f7f4e9" fill-opacity=".78"/><path d="M50 31 50 64 M35 39 50 55 65 39" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width=".8"/>';
 return '<svg class="rank-emblem-svg rank-tier-'+rankIndex+'" viewBox="0 0 100 112" role="img" aria-label="'+r.name+' emblem">'+halo+orbit+laurels+wings+'<defs><linearGradient id="metal-'+key+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="'+r.metal+'"/><stop offset=".7" stop-color="'+r.deep+'"/><stop offset="1" stop-color="#080d15"/></linearGradient><linearGradient id="edge-'+key+'" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".5" stop-color="'+r.metal+'"/><stop offset="1" stop-color="'+r.deep+'"/></linearGradient><radialGradient id="core-'+key+'"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".55" stop-color="'+r.metal+'" stop-opacity=".12"/><stop offset="1" stop-color="'+r.deep+'" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="55" r="39" fill="url(#core-'+key+')"/><path d="M50 3 91 19 86 69 50 107 14 69 9 19Z" fill="#080e17" stroke="url(#edge-'+key+')" stroke-width="3.2"/><path d="M50 10 83 23 79 66 50 96 21 66 17 23Z" fill="url(#metal-'+key+')" stroke="#fff" stroke-opacity=".42" stroke-width=".8"/><path d="M50 15 78 26 75 63 50 89 25 63 22 26Z" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1"/><path d="M50 17 73 27 70 62 50 82 30 62 27 27Z" fill="#0b1420" stroke="'+r.metal+'" stroke-width="1.8"/>'+innerFacet+'<path d="M20 25 9 19 15 48 24 56M80 25 91 19 85 48 76 56" fill="none" stroke="'+r.metal+'" stroke-width="2"/><path d="M32 75 50 92 68 75" fill="none" stroke="'+r.metal+'" stroke-width="2"/>'+engraving+filigree+studs+gem+crown+sparks+starCrest+'</svg>';
}function renderRank(){let r=rankForLevel(level()),best=RANKS.find(x=>x.name===(data.highestRank||'IRON'))||RANKS[0];$('homeRank').setAttribute('role','button');$('homeRank').setAttribute('tabindex','0');$('homeRank').setAttribute('aria-label','등급 아카이브 열기');$('homeRank').innerHTML='<div class="rank-mini-emblem">'+rankEmblem(r)+'</div><div class="rank-mini-copy"><small>CURRENT RANK</small><strong>'+r.name+'</strong><span>최고 달성 등급 · '+best.name+'</span></div><div class="rank-mini-progress">'+(r.name==='CHALLENGER'?'MAX RANK':(r.max+1-level())+' LV TO NEXT')+'<br>🪙 '+(+data.coins||0)+'</div>'}function renderRankArchive(){
 const current=rankForLevel(level()),best=RANKS.find(x=>x.name===(data.highestRank||'IRON'))||RANKS[0];
 $('rankArchiveSummary').innerHTML='<div class="rank-archive-current"><div class="rank-archive-emblem">'+rankEmblem(current)+'</div><div><small>CURRENT RANK</small><strong>'+current.name+'</strong><span>다음 등급까지 '+(current.name==='CHALLENGER'?'최고 등급 달성':(current.max+1-level())+'레벨')+'</span></div></div><div class="rank-archive-best">최고 달성 등급 <b>'+best.name+'</b></div>';
 $('rankArchiveList').innerHTML=RANKS.map(r=>{let reached=RANKS.indexOf(r)<=RANKS.indexOf(best),active=r.name===current.name;return '<article class="rank-archive-item '+(active?'current':'')+' '+(reached?'reached':'locked')+'"><div class="rank-archive-item-emblem">'+rankEmblem(r)+'</div><div class="rank-archive-item-copy"><strong>'+r.name+'</strong><small>LV. '+r.min+(r.max===9999?' +':' – '+r.max)+'</small><span>'+(active?'현재 등급':reached?'달성 기록 보존':'아직 잠겨 있음')+'</span></div><b>'+(reached?'✓':'🔒')+'</b></article>'}).join('');
}
function habitVersionDue(v,date){let day=new Date(date+'T12:00:00').getDay();if(v.frequency==='weekdays')return day>=1&&day<=5;if(v.frequency==='custom')return (v.days||[]).map(Number).includes(day);return true}
function habitStats(start,end){
 const versions=data.habitVersions||[],dates=[];for(let d=start;d<=end;d=shiftDate(d,1))dates.push(d);
 let total=0,done=0,byId={};
 for(const v of versions){const from=v.start||start,to=v.end||'9999-12-31';let row=byId[v.id]??={id:v.id,name:v.name,done:0,total:0};if(v.name)row.name=v.name;
  for(const d of dates){if(d<from||d>to||!habitVersionDue(v,d))continue;row.total++;total++;if(data.habitLogs?.[d]?.[v.id]?.done){row.done++;done++}}
 }
 return {total,done,rate:total?Math.round(done/total*100):0,items:Object.values(byId).filter(x=>x.total>0).sort((a,b)=>a.name.localeCompare(b.name))};
}
function habitPeriodBounds(date,kind){
 const d=new Date(date+'T12:00:00');
 if(kind==='week'){const start=weekStart(date);return {start,end:shiftDate(start,6)}}
 const start=isoDate(new Date(d.getFullYear(),d.getMonth(),1)),end=isoDate(new Date(d.getFullYear(),d.getMonth()+1,0));
 return {start,end};
}
function previousHabitPeriodStart(start,kind){
 if(kind==='week')return shiftDate(start,-7);
 const d=new Date(start+'T12:00:00');return isoDate(new Date(d.getFullYear(),d.getMonth()-1,1));
}
function habitPeriodStreak(kind){
 const now=today(),current=habitPeriodBounds(now,kind),partial=habitStats(current.start,current.end);
 const currentPassed=partial.total>0&&partial.rate>=80;
 let streak=currentPassed?1:0;
 let cursor=previousHabitPeriodStart(current.start,kind);
 // 진행 중인 주/월은 아직 80%를 채우지 못했더라도 이전 스트릭을 즉시 끊지 않습니다.
 if(!currentPassed&&current.end<now)return 0;
 for(let i=0;i<120;i++){
  const period=habitPeriodBounds(cursor,kind),stats=habitStats(period.start,period.end);
  if(!stats.total||stats.rate<80)break;
  streak++;cursor=previousHabitPeriodStart(period.start,kind);
 }
 return streak;
}
function renderHabitReport(){
 const {start,end}=reportRange(),s=habitStats(start,end),label=reportMode==='week'?'주간':'월간';
 $('habitReportSummary').innerHTML='<div><small>'+label+' 전체 달성률</small><strong>'+s.rate+'%</strong><span>'+s.done+' / '+s.total+'회 완료</span></div>';
 $('habitReportDetails').innerHTML=s.items.map(x=>'<article class="habit-report-row"><div><strong>'+escapeHabit(x.name)+'</strong><small>'+x.done+' / '+x.total+'회 완료</small></div><b>'+(x.total?Math.round(x.done/x.total*100):0)+'%</b><div class="mission-track"><i style="width:'+(x.total?Math.round(x.done/x.total*100):0)+'%"></i></div></article>').join('')||'<div class="empty-state">이 기간에 기록된 습관이 없어요.</div>';
 $('habitReportDialog').showModal();
}

function makeAchievement(id,category,title,honor,desc,tier,symbol,check){return {id,category,title,honor,desc,tier,symbol,check}}
const ACHIEVEMENTS=[
makeAchievement('lv05','LEVEL','FIRST STEPS','새싹 모험가','레벨 5 달성','bronze','✦',s=>s.level>=5),
makeAchievement('lv10','LEVEL','AWAKENED','각성자','레벨 10 달성','bronze','☀',s=>s.level>=10),
makeAchievement('lv20','LEVEL','RISING HERO','성장하는 영웅','레벨 20 달성','silver','⚔',s=>s.level>=20),
makeAchievement('lv30','LEVEL','VETERAN','베테랑','레벨 30 달성','silver','🛡',s=>s.level>=30),
makeAchievement('lv40','LEVEL','ELITE','엘리트','레벨 40 달성','gold','✧',s=>s.level>=40),
makeAchievement('lv50','LEVEL','HALF CENTURY','정상의 길','레벨 50 달성','gold','♛',s=>s.level>=50),
makeAchievement('lv75','LEVEL','ASCENDANT','초월자','레벨 75 달성','platinum','❖',s=>s.level>=75),
makeAchievement('lv100','LEVEL','LEGEND','전설','레벨 100 달성','legendary','👑',s=>s.level>=100),
makeAchievement('lift100','STRENGTH','IRON BEGINNER','철의 시작','스쿼트·벤치·데드리프트 합계 100kg 달성','bronze','⚒',s=>s.liftTotal>=100),
makeAchievement('lift200','STRENGTH','IRON TRIO','철의 삼위일체','3대 합계 200kg 달성','bronze','⚒',s=>s.liftTotal>=200),
makeAchievement('lift300','STRENGTH','THREE HUNDRED','3대 300 클럽','3대 합계 300kg 달성','silver','🏋',s=>s.liftTotal>=300),
makeAchievement('lift400','STRENGTH','FOUR HUNDRED','강철의 힘','3대 합계 400kg 달성','silver','⚔',s=>s.liftTotal>=400),
makeAchievement('lift500','STRENGTH','FIVE HUNDRED','괴력의 소유자','3대 합계 500kg 달성','gold','💥',s=>s.liftTotal>=500),
makeAchievement('lift600','STRENGTH','SIX HUNDRED','파워 엘리트','3대 합계 600kg 달성','gold','✹',s=>s.liftTotal>=600),
makeAchievement('lift700','STRENGTH','SEVEN HUNDRED','아이언 마스터','3대 합계 700kg 달성','platinum','♜',s=>s.liftTotal>=700),
makeAchievement('lift800','STRENGTH','EIGHT HUNDRED','리빙 레전드','3대 합계 800kg 달성','legendary','♛',s=>s.liftTotal>=800),
makeAchievement('work01','WORKOUT','FIRST SESSION','첫 출전','첫 운동 기록 완료','bronze','🏁',s=>s.workoutDays>=1),
makeAchievement('work10','WORKOUT','TEN SESSIONS','꾸준한 시작','운동 기록 10일 달성','bronze','🔥',s=>s.workoutDays>=10),
makeAchievement('work25','WORKOUT','QUARTER CENTURY','루틴 정착','운동 기록 25일 달성','silver','⚡',s=>s.workoutDays>=25),
makeAchievement('work50','WORKOUT','FIFTY STRONG','훈련가','운동 기록 50일 달성','silver','🏋',s=>s.workoutDays>=50),
makeAchievement('work100','WORKOUT','CENTURION','백전노장','운동 기록 100일 달성','gold','🛡',s=>s.workoutDays>=100),
makeAchievement('work200','WORKOUT','TWO HUNDRED','철의 일상','운동 기록 200일 달성','gold','⚒',s=>s.workoutDays>=200),
makeAchievement('work365','WORKOUT','YEAR OF POWER','1년의 투지','운동 기록 365일 달성','platinum','☀',s=>s.workoutDays>=365),
makeAchievement('work500','WORKOUT','UNBREAKABLE','불굴의 의지','운동 기록 500일 달성','legendary','💎',s=>s.workoutDays>=500),
makeAchievement('habit01','HABIT','ONE SMALL WIN','작은 승리','습관 첫 완료','bronze','✓',s=>s.habitDone>=1),
makeAchievement('habit50','HABIT','HABIT BUILDER','습관 설계자','습관 누적 완료 50회','bronze','✧',s=>s.habitDone>=50),
makeAchievement('habit100','HABIT','CONSISTENCY','꾸준함의 힘','습관 누적 완료 100회','silver','🔥',s=>s.habitDone>=100),
makeAchievement('habit300','HABIT','DISCIPLINE MASTER','자기관리 마스터','습관 누적 완료 300회','gold','👑',s=>s.habitDone>=300),
makeAchievement('streak07','HABIT','SEVEN DAY STREAK','7일의 약속','하나의 습관을 7일 연속 완료','bronze','🌱',s=>s.habitStreak>=7),
makeAchievement('streak14','HABIT','TWO WEEK STREAK','흔들림 없는 2주','하나의 습관을 14일 연속 완료','silver','🌿',s=>s.habitStreak>=14),
makeAchievement('streak30','HABIT','MONTH OF DISCIPLINE','한 달의 루틴','하나의 습관을 30일 연속 완료','gold','🌳',s=>s.habitStreak>=30),
makeAchievement('streak100','HABIT','HABIT LEGEND','습관의 전설','하나의 습관을 100일 연속 완료','legendary','🌟',s=>s.habitStreak>=100),
makeAchievement('diet01','DIET','FIRST BITE','첫 식단 기록','첫 식사 기록 완료','bronze','🍽',s=>s.meals>=1),
makeAchievement('diet50','DIET','FUEL TRACKER','영양 기록가','식사 기록 50개 달성','bronze','🥗',s=>s.meals>=50),
makeAchievement('diet100','DIET','NUTRITION PRO','영양 전문가','식사 기록 100개 달성','silver','🥑',s=>s.meals>=100),
makeAchievement('diet300','DIET','MASTER OF FUEL','완벽한 연료 관리','식사 기록 300개 달성','gold','🍱',s=>s.meals>=300),
makeAchievement('protein07','DIET','PROTEIN WEEK','단백질 챌린저','하루 단백질 목표 7일 달성','silver','🥩',s=>s.proteinDays>=7),
makeAchievement('protein30','DIET','PROTEIN ELITE','단백질 엘리트','하루 단백질 목표 30일 달성','platinum','💪',s=>s.proteinDays>=30),
makeAchievement('bulkStart','BULK & CUT','BULK INITIATED','벌크업 여정','벌크업 목표 설정','bronze','⬆',s=>s.goalMode==='bulk'),
makeAchievement('bulk02','BULK & CUT','BULK BUILDER','매스 업','벌크업 시작 체중보다 2kg 증가','silver','🦬',s=>s.goalMode==='bulk'&&s.goalDelta>=2),
makeAchievement('bulkGoal','BULK & CUT','BULK MASTER','벌크업 마스터','설정한 벌크업 목표 체중 달성','gold','🏆',s=>s.goalMode==='bulk'&&s.goalReached),
makeAchievement('cutStart','BULK & CUT','CUT INITIATED','커팅 여정','커팅 목표 설정','bronze','⬇',s=>s.goalMode==='cut'),
makeAchievement('cut02','BULK & CUT','LEAN MACHINE','정교한 커팅','커팅 시작 체중보다 2kg 감량','silver','💎',s=>s.goalMode==='cut'&&s.goalDelta<=-2),
makeAchievement('cutGoal','BULK & CUT','CUTTING ACE','커팅 에이스','설정한 커팅 목표 체중 달성','gold','🦅',s=>s.goalMode==='cut'&&s.goalReached),
makeAchievement('quest01','SPECIAL','QUEST ACCEPTED','모험의 시작','일일 퀘스트 첫 완료','bronze','📜',s=>s.questDays>=1),
makeAchievement('quest30','SPECIAL','QUEST ADDICT','퀘스트 러너','일일 퀘스트 완료일 30일 달성','silver','🗺',s=>s.questDays>=30),
makeAchievement('quest100','SPECIAL','QUEST MASTER','퀘스트 마스터','일일 퀘스트 완료일 100일 달성','gold','⚔',s=>s.questDays>=100),
makeAchievement('perfect01','SPECIAL','PERFECT DAY','완벽한 하루','하루의 일일 퀘스트 4개 모두 완료','silver','🌠',s=>s.perfectQuestDays>=1),
makeAchievement('perfect07','SPECIAL','PERFECT WEEK','완벽한 한 주','일일 퀘스트 4개를 모두 완료한 날 7일 달성','platinum','✨',s=>s.perfectQuestDays>=7),
makeAchievement('weekly10','SPECIAL','WEEKLY CHAMPION','주간 미션 챔피언','주간 미션 10개 완료','gold','🏅',s=>s.weeklyMissions>=10)
];
function achievementStats(){
 const workoutDays=new Set((data.workouts||[]).map(w=>w.date)).size;
 const habitLogs=data.habitLogs||{},habitDone=Object.values(habitLogs).reduce((n,day)=>n+Object.values(day||{}).filter(x=>x?.done).length,0);
 let habitStreak=0;
 for(const id of (data.habits||[]).map(h=>h.id)){
  const dates=Object.entries(habitLogs).filter(([,v])=>v?.[id]?.done).map(([d])=>d).sort();
  let run=0,best=0,prev='';
  for(const d of dates){run=prev&&shiftDate(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d}
  habitStreak=Math.max(habitStreak,best);
 }
 const proteinByDay={};for(const m of data.meals||[])proteinByDay[m.date]=(proteinByDay[m.date]||0)+(+m.protein||0);
 const proteinDays=Object.values(proteinByDay).filter(v=>v>=goal().protein).length;
 let lift={squat:0,bench:0,deadlift:0};
 for(const w of data.workouts||[])for(const ex of w.exercises||[]){
  const key=liftKey(ex.name);
  if(!key)continue;
  for(const set of ex.sets||[])lift[key]=Math.max(lift[key],+set.weight||0);
 }
 const goalData=data.weightGoal||null,latest=(data.weightLogs||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
 const start=+(goalData?.startWeight||0),current=+(latest?.weight||0),target=+(goalData?.target||0);
 const goalDelta=goalData&&start&&current?current-start:0;
 const goalReached=!!(goalData&&target&&current&&(goalData.mode==='bulk'?current>=target:current<=target));
 const claims=data.questClaims||{},questDays=Object.values(claims).filter(day=>Object.values(day||{}).some(Boolean)).length;
 const perfectQuestDays=Object.values(claims).filter(day=>['strength','nutrition','cardio','consistency'].every(k=>day?.[k])).length;
 const weeklyMissions=Object.values(data.weeklyMissionClaims||{}).reduce((n,week)=>n+Object.values(week||{}).filter(Boolean).length,0);
 return {level:level(),workoutDays,meals:(data.meals||[]).length,habitDone,habitStreak,proteinDays,liftTotal:lift.squat+lift.bench+lift.deadlift,goalMode:goalData?.mode||'',goalDelta,goalReached,questDays,perfectQuestDays,weeklyMissions};
}
function evaluateAchievements(){
 data.achievementUnlocks??=[];
 const unlocked=new Set(data.achievementUnlocks.map(x=>typeof x==='string'?x:x.id));
 const stats=achievementStats(),fresh=[];
 for(const a of ACHIEVEMENTS)if(!unlocked.has(a.id)&&a.check(stats)){
  data.achievementUnlocks.push({id:a.id,date:today()});
  pendingAchievementUnlocks.push(a);fresh.push(a);
 }
 return fresh.length;
}
function badgeArtwork(a,locked=false){
 const palette={bronze:['#d49a68','#62402b'],silver:['#dce7f0','#526477'],gold:['#f2d18a','#80602e'],platinum:['#a9e3f3','#315d79'],legendary:['#d5b7ff','#513d79']}[a.tier]||['#80d1f5','#315d79'];
 const id='badge-'+a.id;
 return '<svg class="achievement-art" viewBox="0 0 100 112" role="img" aria-label="'+(locked?'잠긴 업적':a.title)+'"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".9"/><stop offset=".32" stop-color="'+palette[0]+'"/><stop offset="1" stop-color="'+palette[1]+'"/></linearGradient></defs><path d="M50 4 91 20 85 70 50 107 15 70 9 20Z" fill="#080e17" stroke="'+palette[0]+'" stroke-opacity=".75" stroke-width="2"/><path d="M50 10 84 24 79 67 50 96 21 67 16 24Z" fill="url(#'+id+')" stroke="#fff" stroke-opacity=".65" stroke-width="1"/><path d="M50 18 72 29 69 63 50 82 31 63 28 29Z" fill="#0d1825" stroke="'+palette[0]+'" stroke-width="1.5"/><circle cx="50" cy="50" r="20" fill="'+palette[0]+'" fill-opacity=".12"/><text x="50" y="59" text-anchor="middle" font-size="25" fill="'+(locked?'#6d7b89':'#f6f0df')+'">'+(locked?'?':a.symbol)+'</text><path d="M23 78 50 96 77 78" fill="none" stroke="'+palette[0]+'" stroke-width="2"/></svg>';
}
function renderAchievements(){
 const records=data.achievementUnlocks||[],map=new Map(records.map(x=>[typeof x==='string'?x:x.id,x]));
 const category=$('achievementCategory')?.value||'all';
 let list=ACHIEVEMENTS.filter(a=>(category==='all'||a.category===category));
 list=list.filter(a=>achievementFilter==='all'||(achievementFilter==='unlocked'?map.has(a.id):!map.has(a.id)));
 $('achievementSummary').innerHTML='<div><strong>'+map.size+' / '+ACHIEVEMENTS.length+'</strong><span>BADGES COLLECTED</span></div><div class="achievement-summary-track"><i style="width:'+(map.size/ACHIEVEMENTS.length*100)+'%"></i></div><small>'+Math.round(map.size/ACHIEVEMENTS.length*100)+'% COLLECTION COMPLETE</small>';
 $('achievementGrid').innerHTML=list.map(a=>{
  const rec=map.get(a.id),got=!!rec;
  return '<article class="achievement-card '+(got?'unlocked':'locked')+'"><div class="achievement-art-wrap">'+badgeArtwork(a,!got)+'</div><div class="achievement-card-copy"><small>'+a.category+'</small><strong>'+(got?a.title:'???')+'</strong><span>'+(got?a.honor:'미획득')+'</span><p>'+a.desc+'</p><small class="achievement-date">'+(got&&rec.date?dateLabel(rec.date):'LOCKED · 조건 달성 시 해금')+'</small></div></article>';
 }).join('')||'<div class="empty-state">이 조건에 해당하는 배지가 없어요.</div>';
 $('achievementFilters').querySelectorAll('[data-achievement-filter]').forEach(b=>b.classList.toggle('selected',b.dataset.achievementFilter===achievementFilter));
}
function showNextAchievement(){
 const dlg=$('achievementUnlockDialog');
 if(!dlg||dlg.open||document.querySelector('#levelUpDialog[open]')||!pendingAchievementUnlocks.length)return;
 const a=pendingAchievementUnlocks.shift();
 $('achievementUnlockBadge').innerHTML=badgeArtwork(a,false);
 $('achievementUnlockTitle').textContent=a.title;
 $('achievementUnlockHonor').textContent='칭호 획득 · '+a.honor;
 $('achievementUnlockDesc').textContent=a.desc;
 dlg.classList.remove('unlock-animate');void dlg.offsetWidth;dlg.classList.add('unlock-animate');dlg.showModal();
}
function openWeightGoalEditor(){
 const logs=(data.weightLogs||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)),last=logs.at(-1);
 if(!last){alert('먼저 현재 체중을 한 번 기록해 주세요.');$('weightInput').focus();return}
 const g=data.weightGoal||{};
 $('weightGoalMode').value=g.mode||'bulk';$('weightGoalTarget').value=g.target??'';
 $('weightGoalCurrent').textContent='현재 체중 '+last.weight.toFixed(1)+' kg';
 $('weightGoalDialog').showModal();
}
function renderWeightGoal(){
 const el=$('weightGoalCard');if(!el)return;
 const logs=(data.weightLogs||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)),last=logs.at(-1),g=data.weightGoal;
 if(!g){el.innerHTML='<div class="weight-goal-empty"><div><small>PERSONAL TARGET</small><strong>목표 체중을 설정해 보세요.</strong><span>벌크업 또는 커팅 목표와 진행률을 관리할 수 있어요.</span></div><button type="button" class="secondary" id="editWeightGoal">SET GOAL</button></div>'}
 else if(!last){el.innerHTML='<div class="weight-goal-empty"><div><small>WEIGHT GOAL</small><strong>현재 체중 기록이 필요해요.</strong></div><button type="button" class="secondary" id="editWeightGoal">EDIT GOAL</button></div>'}
 else{
  const start=+(g.startWeight||last.weight),target=+g.target,current=+last.weight,delta=current-start,distance=Math.abs(target-start),progress=distance?Math.max(0,Math.min(100,(delta/(target-start))*100)):0,remaining=Math.abs(target-current),reached=g.mode==='bulk'?current>=target:current<=target;
  const mode=g.mode==='bulk'?'BULKING':'CUTTING';
  el.innerHTML='<div class="weight-goal-head"><div><small>PERSONAL TARGET</small><strong>'+mode+'</strong></div><button type="button" class="text-button" id="editWeightGoal">EDIT ↗</button></div><div class="weight-goal-values"><div><small>CURRENT</small><strong>'+current.toFixed(1)+' <i>kg</i></strong></div><div class="weight-goal-arrow">→</div><div><small>TARGET</small><strong>'+target.toFixed(1)+' <i>kg</i></strong></div></div><div class="weight-goal-track"><i style="width:'+progress.toFixed(1)+'%"></i></div><div class="weight-goal-foot"><span>'+(reached?'🎉 GOAL ACHIEVED':'남은 체중 <b>'+remaining.toFixed(1)+' kg</b>')+'</span><strong>'+Math.round(progress)+'%</strong></div>';
 }
 const button=el.querySelector('#editWeightGoal');if(button)button.onclick=openWeightGoalEditor;
}

function showLevelUp(info){if(!info||suppressLevelUp||!$('levelUpDialog'))return;let old=rankForLevel(info.from),next=rankForLevel(info.to),promoted=old.name!==next.name,dlg=$('levelUpDialog');$('levelUpFrom').textContent=info.from;$('levelUpTo').textContent=info.to;$('levelUpRank').textContent=next.name;$('levelUpEmblem').innerHTML=rankEmblem(next);$('levelUpRankNotice').classList.toggle('hidden',!promoted);dlg.classList.toggle('rank-promotion',promoted);dlg.classList.remove('levelup-animate');void dlg.offsetWidth;dlg.classList.add('levelup-animate');$('levelUpMessage').textContent=promoted?'새로운 등급을 획득했습니다. 지금까지의 노력이 증명됐어요.':'한 단계 더 성장했습니다. 지금의 흐름을 이어가세요.';dlg.showModal()}function grantXP(amount){let from=level();data.xp=Math.max(0,(+data.xp||0)+amount);let to=level();if(to>from){let rank=rankForLevel(to),old=rankForLevel(from);data.rankHistory??=[];if(old.name!==rank.name&&!data.rankHistory.some(x=>x.rank===rank.name))data.rankHistory.push({rank:rank.name,level:to,date:today()});let best=RANKS.find(x=>x.name===(data.highestRank||'IRON'))||RANKS[0];if(RANKS.indexOf(rank)>RANKS.indexOf(best))data.highestRank=rank.name;pendingLevelUp={from,to};}return to>from}const COLORS={PUSH:'#78b9e8',PULL:'#82c5a5',LEGS:'#d6a16e',CARDIO:'#ad98ca'},dateLabel=d=>new Date(`${d}T12:00:00`).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),level=()=>Math.max(1,Math.floor(data.xp/100)+1),currentXP=()=>data.xp%100;
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function readSave(){return new Promise((ok,no)=>{let r=db.transaction(STORE).objectStore(STORE).get('main');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function writeSave(){evaluateAchievements();return new Promise((ok,no)=>{let tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(data,'main');tx.oncomplete=()=>{$('saveStatus').textContent='SAVED LOCALLY';if(pendingLevelUp){let p=pendingLevelUp;pendingLevelUp=null;setTimeout(()=>showLevelUp(p),180)}else setTimeout(showNextAchievement,180);ok()};tx.onerror=()=>no(tx.error)})}
function goal(){return {...{calories:2000,mode:'grams',protein:150,carbs:200,fat:67,proteinRatio:30,carbsRatio:40,fatRatio:30},...(data.nutritionGoal||{})}}
function targetGrams(){let g=goal();return {carbs:g.calories*g.carbsRatio/400,protein:g.calories*g.proteinRatio/400,fat:g.calories*g.fatRatio/900}}
function normalizeWorkouts(rows){let map=new Map();for(let w of rows||[]){let k=w.date+'|'+w.type;if(Array.isArray(w.exercises)){if(!map.has(k))map.set(k,{...w,exercises:w.exercises});else map.get(k).exercises.push(...w.exercises);continue}if(!map.has(k))map.set(k,{id:uid(),date:w.date,type:w.type,exercises:[],xpAwarded:0});let g=map.get(k),sets=w.setDetails?.length?w.setDetails:[{weight:+w.weight||0,reps:+w.reps||0}];g.exercises.push({id:w.id||uid(),name:w.exercise||w.type,sets:w.type==='CARDIO'?[]:sets,minutes:+w.minutes||0});g.xpAwarded=(g.xpAwarded||0)+1}return [...map.values()].sort((a,b)=>a.date.localeCompare(b.date))}
function todayWorkouts(){return data.workouts.filter(w=>w.date===today())}function todayMeals(){return data.meals.filter(m=>m.date===today())}
function quests(){let ws=todayWorkouts(),ms=todayMeals(),s=ws.some(w=>w.type!=='CARDIO'),c=ws.some(w=>w.type==='CARDIO'),n=ms.length>0;return [{id:'strength',title:'근력 운동',desc:'PUSH, PULL, LEGS 중 하나를 완료하세요.',xp:20,ok:s},{id:'nutrition',title:'식단 기록',desc:'오늘 먹은 식사를 한 끼 이상 기록하세요.',xp:10,ok:n},{id:'cardio',title:'유산소 운동',desc:'유산소 운동을 한 번 완료하세요.',xp:15,ok:c},{id:'consistency',title:'완벽한 하루',desc:'근력 운동과 식단, 유산소를 모두 기록하세요.',xp:25,ok:s&&n&&c}]}
function showXPGain(amount,label='XP EARNED'){if(!amount)return;let el=$('xpGainToast');if(!el)return;el.innerHTML=`<span>🔥</span><strong>+${amount} XP</strong><small>${label}</small>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');clearTimeout(window.__xpToastTimer);window.__xpToastTimer=setTimeout(()=>el.classList.remove('show'),1900)}
async function rewardQuests(notify=true){let k=today(),earned=0;data.questClaims[k]??={};for(let q of quests())if(q.ok&&!data.questClaims[k][q.id]){grantXP(q.xp);earned+=q.xp;data.questClaims[k][q.id]=true}await writeSave();if(notify&&earned)showXPGain(earned,'QUEST CLEARED')}

let reportMode='week',reportOffset=0;
const isoDate=d=>{let x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
function shiftDate(date,days){let d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return isoDate(d)}
function weekStart(date){let d=new Date(date+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return isoDate(d)}
function rangeDates(start,end){return {start,end,workouts:data.workouts.filter(w=>w.date>=start&&w.date<=end),meals:data.meals.filter(m=>m.date>=start&&m.date<=end),weights:data.weightLogs.filter(w=>w.date>=start&&w.date<=end)}}
function getWeeklyMissionSet(){
 const key=weekStart(today());data.weeklyMissions??={};data.weeklyMissionClaims??={};
 let missions=data.weeklyMissions[key];
 if(!missions){
  const prevEnd=shiftDate(key,-1),prevStart=shiftDate(key,-7),prev=rangeDates(prevStart,prevEnd),g=goal();
  const strengthDays=new Set(prev.workouts.filter(w=>w.type!=='CARDIO').map(w=>w.date)).size;
  const cardioDays=new Set(prev.workouts.filter(w=>w.type==='CARDIO').map(w=>w.date)).size;
  const proteinByDay={};prev.meals.forEach(m=>proteinByDay[m.date]=(proteinByDay[m.date]||0)+(+m.protein||0));
  const proteinGoalDays=Object.values(proteinByDay).filter(v=>v>=g.protein).length;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  missions=[
   {id:'strength',type:'strength',title:'근력 루틴 만들기',desc:'이번 주 근력 운동을 꾸준히 완료하세요.',target:clamp(strengthDays?strengthDays+1:3,2,5),reward:35},
   {id:'cardio',type:'cardio',title:'심폐 지구력 키우기',desc:'이번 주 유산소 운동을 실천하세요.',target:clamp(cardioDays?cardioDays+1:1,1,3),reward:25},
   {id:'protein',type:'protein',title:'단백질 챙기기',desc:'하루 단백질 목표를 달성하세요.',target:clamp(proteinGoalDays?proteinGoalDays+1:4,3,6),reward:30}
  ];
 }
 const localized={
  strength:['근력 루틴 만들기','이번 주 근력 운동을 꾸준히 완료하세요.'],
  cardio:['심폐 지구력 키우기','이번 주 유산소 운동을 실천하세요.'],
  protein:['단백질 챙기기','하루 단백질 목표를 달성하세요.']
 };
 for(const m of missions){
  const key=[m.id,m.type,m.title,m.desc].filter(Boolean).join(' ').toLowerCase();
  let l=localized[m.id]||localized[m.type];
  if(!l&&/strength|weight|근력|웨이트/.test(key))l=localized.strength;
  if(!l&&/cardio|running|유산소|심폐/.test(key))l=localized.cardio;
  if(!l&&/protein|nutrition|diet|meal|단백질|식단/.test(key))l=localized.protein;
  // 예전 저장 데이터에 남아 있는 영문 미션도 화면에는 한국어로 표시합니다.
  if(!l&&/[a-z]/i.test((m.title||'')+' '+(m.desc||'')))l=['이번 주 성장 미션','이번 주 운동과 식단 목표를 꾸준히 실천하세요.'];
  if(l){m.title=l[0];m.desc=l[1]}
 }
 missions=missions.filter(m=>m.id!=='habit'&&m.type!=='habit');
 data.weeklyMissions[key]=missions;return missions;
}
function missionProgress(m,start=weekStart(today()),end=shiftDate(weekStart(today()),6)){
 const rows=rangeDates(start,end);
 if(m.type==='strength')return new Set(rows.workouts.filter(w=>w.type!=='CARDIO').map(w=>w.date)).size;
 if(m.type==='cardio')return new Set(rows.workouts.filter(w=>w.type==='CARDIO').map(w=>w.date)).size;
 const byDay={};rows.meals.forEach(x=>byDay[x.date]=(byDay[x.date]||0)+(+x.protein||0));
 return Object.values(byDay).filter(v=>v>=goal().protein).length;
}
async function claimWeeklyMissionRewards(){
 const key=weekStart(today()),missions=getWeeklyMissionSet();data.weeklyMissionClaims??={};data.weeklyMissionClaims[key]??={};let earned=0;
 for(const m of missions){if(missionProgress(m)>=m.target&&!data.weeklyMissionClaims[key][m.id]){data.weeklyMissionClaims[key][m.id]=true;grantXP(m.reward);earned+=m.reward}}
 if(earned){await writeSave();showXPGain(earned,'WEEKLY MISSION CLEARED')}
}
function renderWeeklyMissions(){
 const key=weekStart(today()),missions=getWeeklyMissionSet();
 $('weeklyMissions').innerHTML=missions.map(m=>{let p=missionProgress(m),done=p>=m.target,claimed=!!data.weeklyMissionClaims?.[key]?.[m.id];return `<article class="weekly-mission ${done?'done':''}"><div class="weekly-mission-top"><div><strong>${escapeHabit(m.title)}</strong><small>${escapeHabit(m.desc)}</small></div><b>${done?'완료':p+' / '+m.target}</b></div><div class="mission-track"><i style="width:${Math.min(100,p/m.target*100)}%"></i></div><span class="mission-reward">${claimed?'✓ 보상 획득':'🔥 +'+m.reward+' XP'}</span></article>`}).join('');
}
function exerciseNames(){return [...new Set(data.workouts.flatMap(w=>(w.exercises||[]).map(e=>e.name)).filter(Boolean))].sort((a,b)=>a.localeCompare(b))}
function reportRange(){
 const now=new Date(),base=reportMode==='week'?new Date(weekStart(today())+'T12:00:00'):new Date(now.getFullYear(),now.getMonth(),1);
 if(reportMode==='week'){base.setDate(base.getDate()+reportOffset*7);return {start:isoDate(base),end:shiftDate(isoDate(base),6)}}
 const d=new Date(base.getFullYear(),base.getMonth()+reportOffset,1),end=new Date(d.getFullYear(),d.getMonth()+1,0);
 return {start:isoDate(d),end:isoDate(end)};
}
function renderJarvisAnalysis(){
 const box=$('jarvisAnalysis');if(!box)return;
 const dates=[...new Set(data.workouts.map(w=>w.date).filter(Boolean))].sort((a,b)=>b.localeCompare(a));
 if(!dates.length){box.innerHTML='<div class="jarvis-empty">운동 기록이 쌓이면 J.A.R.V.I.S.가 분석을 시작합니다.</div>';return}
 const oldDate=jarvisSelectedDate||$('jarvisDate')?.value,day=oldDate||dates[0],names=exerciseNames(),oldName=$('reportExercise')?.value,name=names.includes(oldName)?oldName:(names[0]||'');if(!jarvisSelectedDate){jarvisSelectedDate=day;jarvisCalMonth=new Date(+day.slice(0,4),+day.slice(5,7)-1,1)}
 const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const nameOpts=names.map(n=>'<option value="'+esc(n)+'" '+(n===name?'selected':'')+'>'+esc(n)+'</option>').join('');
 const tabs='<div class="jarvis-mode-tabs" id="jarvisModeTabs"><button type="button" data-jarvis-mode="routine" class="'+(jarvisMode==='routine'?'selected':'')+'">DAILY ROUTINE</button><button type="button" data-jarvis-mode="exercise" class="'+(jarvisMode==='exercise'?'selected':'')+'">EXERCISE ANALYSIS</button></div>';
 let body='';
 if(jarvisMode==='routine'){
  const ws=data.workouts.filter(w=>w.date===day).sort((a,b)=>a.type.localeCompare(b.type)),es=ws.flatMap(w=>(w.exercises||[]).map(e=>({type:w.type,name:e.name,sets:e.sets||[],dropSet:e.dropSet,minutes:e.minutes,distance:e.distance,rounds:e.rounds})));
  const setCount=es.reduce((n,e)=>n+e.sets.filter(s=>(+s.reps||0)>0).length,0),repCount=es.reduce((n,e)=>n+e.sets.reduce((t,s)=>t+(+s.reps||0),0),0),vol=ws.reduce((n,w)=>n+volume(w),0),notes=[setCount+'개 작업 세트 · 총 '+repCount+'회 반복을 기록했습니다.'];
  [...new Set(ws.map(w=>w.type))].forEach(type=>{const prev=data.workouts.filter(w=>w.type===type&&w.date<day).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);if(!prev.length){notes.push(type+'은 비교할 과거 세션이 없어 이번 기록을 기준점으로 저장합니다.');return}const now=ws.filter(w=>w.type===type).reduce((n,w)=>n+volume(w),0),avg=prev.reduce((n,w)=>n+volume(w),0)/prev.length,pct=avg?(now-avg)/avg*100:0;notes.push(type+' 볼륨은 최근 '+prev.length+'회 평균 대비 '+(pct>0?'+':'')+Math.round(pct)+'%입니다.');});
  body='<div class="jarvis-status good"><small>SESSION OVERVIEW</small><strong>'+(ws.map(w=>w.type).join(' / ')||'NO SESSION')+'</strong><span>'+dateLabel(day)+'</span></div><div class="jarvis-grid"><div><small>EXERCISES</small><b>'+es.length+'</b></div><div><small>WORKING SETS</small><b>'+setCount+'</b></div><div><small>TOTAL VOLUME</small><b>'+Math.round(vol).toLocaleString()+' kg</b></div></div><div class="jarvis-section-title">J.A.R.V.I.S. SESSION INSIGHT</div><div class="jarvis-insights">'+notes.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div><div class="jarvis-section-title">TRAINING BREAKDOWN</div><div class="jarvis-exercise-list">'+(es.map(e=>'<article class="jarvis-exercise-card"><div class="jarvis-exercise-heading"><strong>'+esc(e.name)+'</strong><span>'+esc(e.type)+'</span></div><div class="jarvis-set-line">'+(e.sets.length?e.sets.map((s,i)=>'<span>S'+(i+1)+' · '+(+s.weight||0)+'kg × '+(+s.reps||0)+'</span>').join(''):[e.minutes?'TIME '+e.minutes+'분':'',e.distance?'DISTANCE '+e.distance+'km':'',e.rounds?'ROUNDS '+e.rounds:''].filter(Boolean).join(' · '))+'</div>'+(e.dropSet?'<small class="jarvis-drop-tag">DROP SET</small>':'')+'</article>').join('')||'<div class="jarvis-empty">이 날짜의 운동 기록이 없습니다.</div>')+'</div>';
 }else{
  const rows=[];for(const w of data.workouts.slice().sort((a,b)=>a.date.localeCompare(b.date)))for(const e of w.exercises||[]){if(exerciseCanonical(e.name)!==exerciseCanonical(name)||!e.sets?.length)continue;const ss=e.sets.map(s=>({weight:+s.weight||0,reps:+s.reps||0})).filter(s=>s.reps>0);if(ss.length)rows.push({date:w.date,type:w.type,sets:ss,vol:ss.reduce((n,s)=>n+s.weight*s.reps,0)})}
  const recent=rows.slice(-5),last=recent.at(-1),prev=recent.at(-2),lastTop=last?Math.max(...last.sets.map(s=>s.weight)):0,prevTop=prev?Math.max(...prev.sets.map(s=>s.weight)):null,loadDelta=prev?lastTop-prevTop:null,loadTrend=loadDelta===null?'비교 기록 없음':loadDelta>0?'▲ +'+loadDelta+' kg':loadDelta<0?'▼ '+loadDelta+' kg':'변화 없음',volumeDelta=prev&&prev.vol>0?(last.vol-prev.vol)/prev.vol*100:null,volumeTrend=volumeDelta===null?'비교 기록 없음':(volumeDelta>0?'▲ +':volumeDelta<0?'▼ ':'')+Math.abs(volumeDelta).toFixed(1)+'%',topSet=last?last.sets.reduce((best,set)=>set.weight>best.weight||(set.weight===best.weight&&set.reps>best.reps)?set:best,last.sets[0]):null;
  if(!name||!last)body='<div class="jarvis-empty">선택한 운동의 세트 기록이 아직 없습니다.</div>';
  else{
   const key=exerciseCanonical(name),lateral=/사이드레터럴|레터럴레이즈|lateralraise/.test(key),compound=/스쿼트|squat|데드리프트|deadlift|벤치프레스|benchpress/.test(key),range=lateral?[15,30]:compound?[5,10]:[8,15],reps=last.sets.reduce((n,s)=>n+s.reps,0),avg=reps/last.sets.length,top=Math.max(...last.sets.map(s=>s.weight)),e1rm=Math.max(0,...last.sets.filter(s=>s.weight>0&&s.reps<=10).map(s=>s.weight*(1+s.reps/30))),prevAvg=prev?prev.sets.reduce((n,s)=>n+s.reps,0)/prev.sets.length:null,delta=prev?avg-prevAvg:0,allTop=last.sets.every(s=>s.reps>=range[1]),low=last.sets.some(s=>s.reps<range[0]);
   const status=recent.length<2?'BUILDING BASELINE':allTop?'PROGRESSION SIGNAL':low?'REVIEW LOAD':delta>0?'REPS IMPROVING':delta<0?'PERFORMANCE DIP':'STABLE PERFORMANCE';
   const advice=recent.length<2?'비교할 이전 기록이 부족합니다. 다음 세션과 비교할 기준점으로 사용하세요.':allTop?'모든 세트가 반복 범위 상단에 도달했습니다. 다음 세션에서 소폭 증량을 검토하되 자세와 여유 반복을 함께 확인하세요.':low?'일부 세트가 반복 범위 하단보다 낮습니다. 중량을 올리지 말고 수행 품질과 세트 간 반복 저하를 먼저 확인하세요.':delta>0?'직전 세션보다 평균 반복 수가 증가했습니다. 현재 중량을 유지하며 반복 수를 안정적으로 확보하세요.':delta<0?'직전 세션보다 반복 수가 감소했습니다. 한 번의 저하만으로 중량을 낮추지 말고 다음 기록과 함께 판단하세요.':'최근 기록이 안정적입니다. 현재 중량과 반복 범위를 유지하며 기록을 더 쌓아 보세요.';
   body='<div class="jarvis-status '+(allTop?'good':low||delta<0?'warn':'neutral')+'"><small>EXERCISE PERFORMANCE</small><strong>'+status+'</strong><span>'+esc(name)+'</span></div><div class="jarvis-grid"><div><small>LOAD TREND</small><b>'+loadTrend+'</b></div><div><small>VOLUME TREND</small><b>'+volumeTrend+'</b></div><div><small>TOP SET</small><b>'+topSet.weight+' kg × '+topSet.reps+'</b></div><div><small>EST. 1RM</small><b>'+(e1rm?e1rm.toFixed(1)+' kg':'—')+'</b></div></div><div class="jarvis-section-title">PERFORMANCE TREND</div><div class="jarvis-insights"><p>최근 세션 평균 반복 수 '+avg.toFixed(1)+'회'+(prev?' · 직전 '+prevAvg.toFixed(1)+'회':'')+'</p><p>최근 세션 볼륨 '+Math.round(last.vol).toLocaleString()+' kg · '+dateLabel(last.date)+'</p><p>'+esc(advice)+'</p></div><div class="jarvis-section-title">RECENT SESSION LOG</div><div class="jarvis-exercise-list">'+recent.slice().reverse().map(r=>'<article class="jarvis-exercise-card"><div class="jarvis-exercise-heading"><strong>'+dateLabel(r.date)+'</strong><span>'+esc(r.type)+'</span></div><div class="jarvis-set-line">'+r.sets.map((s,i)=>'<span>S'+(i+1)+' · '+s.weight+'kg × '+s.reps+'</span>').join('')+'</div></article>').join('')+'</div>';
  }
 }
 let calendar='';if(jarvisMode==='routine'){const y=jarvisCalMonth.getFullYear(),m=jarvisCalMonth.getMonth(),first=new Date(y,m,1).getDay(),daysInMonth=new Date(y,m+1,0).getDate(),logged=new Set(dates),cells=Array(first).fill('<span class="calendar-blank"></span>');for(let d=1;d<=daysInMonth;d++){const date=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');cells.push('<button type="button" class="calendar-day jarvis-calendar-day '+(date===day?'selected ':'')+(date===today()?'today ':'')+(logged.has(date)?'has-workout':'')+'" data-jarvis-date="'+date+'"><span>'+d+'</span><i class="calendar-dots">'+(logged.has(date)?'<b></b>':'')+'</i></button>')}calendar='<div class="jarvis-date-calendar" id="jarvisDateCalendar"><div class="calendar-head"><button type="button" data-jarvis-month="-1" aria-label="이전 달">‹</button><strong>'+jarvisCalMonth.toLocaleDateString('ko-KR',{year:'numeric',month:'long'})+'</strong><button type="button" data-jarvis-month="1" aria-label="다음 달">›</button></div><div class="calendar-week"><span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span></div><div class="calendar-grid" id="jarvisCalendarGrid">'+cells.join('')+'</div><div class="jarvis-calendar-caption">● 운동 기록이 있는 날짜 · 날짜를 눌러 분석</div></div>'}box.innerHTML='<div class="jarvis-top"><div><span class="jarvis-orb">J</span><div><small>FITLIFE INTELLIGENCE SYSTEM</small><strong>J.A.R.V.I.S.</strong></div></div><span class="jarvis-live">OFFLINE ANALYSIS</span></div>'+tabs+(jarvisMode==='routine'?calendar:'<div class="jarvis-controls"><label>운동 종목<select id="reportExercise">'+nameOpts+'</select></label></div>')+body+'<div class="jarvis-foot">기록 기반 분석 · 실제 AI API는 사용하지 않습니다. RIR·자세·회복 상태는 기록되지 않았다면 추정하지 않습니다.</div>';
 $('jarvisModeTabs').onclick=e=>{const b=e.target.closest('[data-jarvis-mode]');if(!b)return;jarvisMode=b.dataset.jarvisMode;renderJarvisAnalysis()};if($('jarvisDateCalendar'))$('jarvisDateCalendar').onclick=e=>{const b=e.target.closest('[data-jarvis-date]');if(b){jarvisSelectedDate=b.dataset.jarvisDate;jarvisCalMonth=new Date(+jarvisSelectedDate.slice(0,4),+jarvisSelectedDate.slice(5,7)-1,1);renderJarvisAnalysis();return}const month=e.target.closest('[data-jarvis-month]');if(month){jarvisCalMonth=new Date(jarvisCalMonth.getFullYear(),jarvisCalMonth.getMonth()+Number(month.dataset.jarvisMonth),1);renderJarvisAnalysis()}};if($('reportExercise'))$('reportExercise').onchange=renderJarvisAnalysis;
}
function reportMetrics(start,end){
  const r=rangeDates(start,end);
  const strength=new Set(r.workouts.filter(w=>w.type!=='CARDIO').map(w=>w.date)).size;
  const cardio=new Set(r.workouts.filter(w=>w.type==='CARDIO').map(w=>w.date)).size;
    const dayTotals={};r.meals.forEach(m=>{let d=dayTotals[m.date]??={cal:0,p:0};d.cal+=+m.calories||0;d.p+=+m.protein||0});
  const logged=Object.values(dayTotals),avgCal=logged.length?logged.reduce((a,x)=>a+x.cal,0)/logged.length:0,avgProtein=logged.length?logged.reduce((a,x)=>a+x.p,0)/logged.length:0;
  const weights=r.weights.slice().sort((a,b)=>a.date.localeCompare(b.date)),weightChange=weights.length>1?weights.at(-1).weight-weights[0].weight:null;
  const active=new Set([...r.workouts.map(w=>w.date),...r.meals.map(m=>m.date)].filter(Boolean));
  let longest=0,run=0,previous=null;
  for(const date of [...active].sort()){run=previous&&shiftDate(previous,1)===date?run+1:1;longest=Math.max(longest,run);previous=date}
  const missionKeys=Object.keys(data.weeklyMissions||{}).filter(k=>k<=end&&shiftDate(k,6)>=start);
  const missionTotal=missionKeys.reduce((n,k)=>n+(data.weeklyMissions[k]||[]).length,0);
  const missionDone=missionKeys.reduce((n,k)=>n+Object.keys(data.weeklyMissionClaims?.[k]||{}).length,0);
  const habits=habitStats(start,end);return {strength,cardio,avgCal,avgProtein,weightChange,activeDays:active.size,longest,missionTotal,missionDone,habitDone:habits.done,habitTotal:habits.total,habitRate:habits.rate};
}
function reportComparison(id,current,previous,unit='',higherBetter=true,decimals=0){
 const el=$(id);if(current===null||previous===null||!Number.isFinite(current)||!Number.isFinite(previous)){el.className='report-compare report-neutral';el.textContent='이전 기록 없음';return}
 const diff=current-previous;if(Math.abs(diff)<0.000001){el.className='report-compare report-neutral';el.textContent='변화 없음';return}
 const positive=higherBetter?diff>0:diff<0,amount=decimals?Math.abs(diff).toFixed(decimals):String(Math.abs(Math.round(diff)));
 el.className='report-compare '+(positive?'report-positive':'report-negative');
 el.textContent=(diff>0?'▲ +':'▼ ')+amount+unit+' · 이전 기간 대비';
}
function reportGoalComparison(id,current,previous,target,unit=''){
 const el=$(id);if(!current||!previous){el.className='report-compare report-neutral';el.textContent='비교할 이전 기록 없음';return}
 const improvement=Math.abs(previous-target)-Math.abs(current-target);
 if(Math.abs(improvement)<0.000001){el.className='report-compare report-neutral';el.textContent='목표와의 거리 동일';return}
 el.className='report-compare '+(improvement>0?'report-positive':'report-negative');
 el.textContent=(improvement>0?'▲ 목표에 가까워짐 ':'▼ 목표에서 멀어짐 ')+Math.abs(Math.round(improvement))+unit;
}
function renderReport(){
 $('reportPrev').disabled=reportOffset<=-120;$('reportNext').disabled=reportOffset>=0;
 const isAchievements=reportMode==='achievements';$('reportPeriodNav').classList.toggle('hidden',isAchievements);$('reportSummary').classList.toggle('hidden',isAchievements);$('reportAchievementsPanel').classList.toggle('hidden',!isAchievements);
 document.querySelectorAll('[data-report-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.reportMode===reportMode));
 if(isAchievements){renderAchievements();return}
 const {start,end}=reportRange();let prevStart,prevEnd;
 if(reportMode==='week'){prevStart=shiftDate(start,-7);prevEnd=shiftDate(end,-7)}
 else{const d=new Date(start+'T12:00:00'),p=new Date(d.getFullYear(),d.getMonth()-1,1),last=new Date(d.getFullYear(),d.getMonth(),0);prevStart=isoDate(p);prevEnd=isoDate(last)}
 const current=reportMetrics(start,end),previous=reportMetrics(prevStart,prevEnd);
 const label=reportMode==='week'?new Date(start+'T12:00:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric'})+' – '+new Date(end+'T12:00:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric'}):new Date(start+'T12:00:00').toLocaleDateString('ko-KR',{year:'numeric',month:'long'});
 $('reportPeriodLabel').textContent=label;
 $('reportWorkoutDays').textContent=current.strength+'회';$('reportCardioDays').textContent=current.cardio+'회';
 $('reportAvgCalories').textContent=Math.round(current.avgCal).toLocaleString('ko-KR')+' kcal';$('reportAvgProtein').textContent=Math.round(current.avgProtein)+' g';
 $('reportActiveDays').textContent=current.longest+'일';$('reportBestStreak').textContent=current.activeDays+'일';
 $('reportMissionCount').textContent=current.missionTotal?current.missionDone+' / '+current.missionTotal+'개':'기록 없음';$('reportHabitRate').textContent=current.habitRate+'%';$('reportHabitCount').textContent=current.habitDone+' / '+current.habitTotal+'회 완료';$('reportHabitCard').dataset.start=start;$('reportHabitCard').dataset.end=end;
 const weight=current.weightChange;
 $('reportWeightChange').textContent=weight===null?'—':(weight>0?'+':'')+weight.toFixed(1)+' kg';
 $('reportWeightChange').className=weight===null?'':Math.abs(weight)<0.000001?'report-neutral':weight<0?'report-positive':'report-negative';
 reportComparison('reportWorkoutCompare',current.strength,previous.strength,'회');
 reportComparison('reportCardioCompare',current.cardio,previous.cardio,'회');
 reportComparison('reportActiveCompare',current.longest,previous.longest,'일');
 reportComparison('reportMissionCompare',current.missionDone,previous.missionDone,'개');
 if(weight!==null&&previous.weightChange!==null)reportComparison('reportWeightCompare',weight,previous.weightChange,' kg',false,1);
 else{const el=$('reportWeightCompare');el.className='report-compare report-neutral';el.textContent='체중 기록이 더 필요해요'}
 const g=goal();
 reportGoalComparison('reportCaloriesCompare',current.avgCal,previous.avgCal,g.calories,' kcal');
 reportGoalComparison('reportProteinCompare',current.avgProtein,previous.avgProtein,g.protein,' g');
 const diff=(a,b,label)=>a===b?label+' 변화 없음':label+(a>b?' '+(a-b)+'회 증가':' '+(b-a)+'회 감소');
 $('reportNarrative').textContent='이번 기간에는 웨이트 '+current.strength+'회, 유산소 '+current.cardio+'회 운동했어요. 총 '+current.activeDays+'일 활동했고, 최장 연속 활동은 '+current.longest+'일이에요. 이전 '+(reportMode==='week'?'주':'월')+'과 비교하면 '+diff(current.strength,previous.strength,'웨이트')+', '+diff(current.cardio,previous.cardio,'유산소')+'예요.';
}
function renderCharacterPreview(){const stages=[{file:1,from:1,to:9},{file:2,from:10,to:19},{file:3,from:20,to:29},{file:4,from:30,to:39},{file:6,from:40,to:49},{file:5,from:50,to:59},{file:7,from:60,to:69},{file:8,from:70,to:79},{file:9,from:80,to:89},{file:10,from:90,to:9999}],lv=level(),current=stages.findIndex(s=>lv>=s.from&&lv<=s.to);$('characterPreviewStages').innerHTML=stages.map((s,i)=>'<div class="character-stage '+(i===current?'current':'')+' '+(i<current?'unlocked':'future')+'"><img src="./stage'+String(s.file).padStart(2,'0')+'_cutout.png" alt="Stage '+String(s.file).padStart(2,'0')+'"><strong>'+((s.to===9999?'LV. 90+':'LV. '+s.from+'–'+s.to))+'</strong><small>'+(i===current?'CURRENT STAGE':i<current?'PREVIOUS FORM':'FUTURE EVOLUTION')+'</small></div>').join('')}
function renderHome(){let lv=level();$('level').textContent=lv;renderRank();$('xpText').textContent=`${currentXP()} / 100 XP`;$('xpBar').style.width=`${currentXP()}%`;let stage=lv>=90?10:lv>=80?9:lv>=70?8:lv>=60?7:lv>=50?5:lv>=40?6:lv>=30?4:lv>=20?3:lv>=10?2:1;const stageFiles={1:'stage01_cutout.png',2:'stage02_cutout.png',3:'stage03_cutout.png',4:'stage04_cutout.png',5:'stage05_cutout.png',6:'stage06_cutout.png',7:'stage07_cutout.png',8:'stage08_cutout.png',9:'stage09_cutout.png',10:'stage10_cutout.png'};$('stageLabel').textContent=`STAGE ${String(stage).padStart(2,'0')}`;$('avatar').onerror=()=>$('avatar').src='./placeholder.svg';$('avatar').src='./'+stageFiles[stage];let ws=todayWorkouts(),ms=todayMeals(),types=[...new Set(ws.map(w=>w.type))],tot=ms.reduce((a,m)=>({cal:a.cal+m.calories,p:a.p+m.protein}),{cal:0,p:0});$('todayWorkoutTypes').innerHTML=types.length?`<span class="status-state completed">COMPLETED</span><span class="status-main">${types.join(' · ')}</span><small class="status-extra">${ws.length} SESSION${ws.length===1?'':'S'} LOGGED</small>`:`<span class="status-state pending">PENDING</span><span class="status-main">No session</span><small class="status-extra">Ready when you are</small>`;let g=goal();$('todayCalories').innerHTML='<span class="home-intake">'+Math.round(tot.cal)+'</span><small class="home-goal">/ '+Math.round(g.calories)+' kcal</small>';$('todayProtein').innerHTML='<span class="home-intake">'+Math.round(tot.p)+'</span><small class="home-goal">/ '+Math.round(g.protein)+' g</small>';$('quests').innerHTML=quests().map(q=>`<div class="quest ${q.ok?'done':''}"><div class="quest-mark">${q.ok?'🔥':'○'}</div><div class="quest-copy"><strong>${q.title}</strong><small>${q.desc}</small>${q.progress!==undefined?`<small class="quest-progress">${q.progress} / ${q.total} 완료</small>`:''}</div><span class="quest-reward">${q.ok?'완료':q.noBonus?'습관 보상 포함':'🔥 +'+q.xp+' XP'}</span></div>`).join('');renderWeight();renderActivityStreak();renderWeeklyMissions()}
function renderWeight(){let logs=data.weightLogs.slice().sort((a,b)=>a.date.localeCompare(b.date)),last=logs.at(-1),first=logs[0];$('latestWeight').textContent=last?last.weight.toFixed(1)+' kg':'-- kg';$('weightChange').textContent=logs.length>1?((last.weight-first.weight>0?'+':'')+(last.weight-first.weight).toFixed(1)+' kg overall'):'No data';let a=logs.slice(-12),chart=$('weightChart');if(!a.length)chart.innerHTML='<div class="empty">Add your first weight record.</div>';else if(a.length===1)chart.innerHTML=`<div class="single-point"><i></i><strong>${a[0].weight.toFixed(1)} kg</strong><small>${dateLabel(a[0].date)}</small></div>`;else{let vals=a.map(x=>x.weight),lo=Math.min(...vals),hi=Math.max(...vals),range=Math.max(1,hi-lo),W=600,H=190,p=22,pts=a.map((x,i)=>({x:p+i*(W-2*p)/(a.length-1),y:123-(x.weight-lo)/range*100,...x}));chart.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Weight trend"><line x1="${p}" y1="145" x2="${W-p}" y2="145" class="chart-axis"/><polyline points="${pts.map(x=>x.x+','+x.y).join(' ')}" class="weight-line"/>${pts.map(x=>`<circle cx="${x.x}" cy="${x.y}" r="5" class="weight-dot"><title>${x.date}: ${x.weight} kg</title></circle><text x="${x.x}" y="${Math.max(12,x.y-10)}" class="weight-value" text-anchor="middle">${x.weight.toFixed(1)}</text><text x="${x.x}" y="184" class="weight-date" text-anchor="middle">${x.date.slice(5).replace('-','/')}</text>`).join('')}</svg>`} $('weightHistory').textContent=logs.slice(-4).reverse().map(x=>dateLabel(x.date)+' · '+x.weight.toFixed(1)+' kg').join('   /   ');$('weightDetail').innerHTML=logs.slice().reverse().map(x=>`<div class="record"><div class="record-head"><strong>${x.weight.toFixed(1)} kg</strong><small>${dateLabel(x.date)}</small><button class="delete" data-delete-weight="${x.date}">DELETE</button></div></div>`).join('')||'<div class="empty-state">No weight records yet.</div>';renderWeightGoal()}

function addSet(w='',r=''){let n=$('sets').children.length+1,d=document.createElement('div');d.className='set-row';d.innerHTML=`<span>${n}</span><input type="number" min="0" step=".5" placeholder="KG" value="${w}"><input type="number" min="1" placeholder="REPS" value="${r}"><button type="button" class="remove-set">×</button>`;d.querySelector('button').onclick=()=>{d.remove();[...$('sets').children].forEach((x,i)=>x.firstElementChild.textContent=i+1)};$('sets').append(d)}
function exerciseCanonical(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/[\s_-]+/g,'').replace(/바벨/g,'').replace(/백스쿼트/g,'스쿼트').replace(/플랫벤치프레스/g,'벤치프레스').replace(/컨벤셔널데드리프트/g,'데드리프트')}function exerciseMatches(query){let q=query.trim().toLowerCase();if(q.length<1)return [];let seen=new Map();for(let w of data.workouts.filter(x=>x.type===$('workoutType').value).sort((a,b)=>b.date.localeCompare(a.date))){for(let e of w.exercises||[]){let k=e.name.trim().toLowerCase();if(k.startsWith(q)&&!seen.has(k))seen.set(k,e.name)}}return [...seen.values()].slice(0,7)}
function renderExerciseSuggestions(){let box=$('exerciseSuggestions'),q=$('exercise').value.trim();if($('workoutType').value==='CARDIO'||!q){box.classList.add('hidden');box.innerHTML='';return}let names=exerciseMatches(q);box.innerHTML=names.map((name,i)=>`<button type="button" class="autocomplete-option" data-exercise-select="${i}">${name}</button>`).join('');box.classList.toggle('hidden',!names.length);box.dataset.names=JSON.stringify(names)}
function renderDraft(){$('draftExercises').innerHTML=draft.map((e,i)=>{let meta=e.sets.length?e.sets.map(s=>s.weight+'kg × '+s.reps).join(' · '):[e.minutes?'TIME '+e.minutes+'분':'',e.distance?'DISTANCE '+e.distance+'km':'',e.pace?'PACE '+formatPace(e.pace):'',e.rounds?'CIRCUIT '+e.rounds+'라운드':''].filter(Boolean).join(' · ')||'기록 없음';return `<div class="draft-item"><div><strong>${e.name}</strong><small>${meta}${e.dropSet?' · 777 DROP SET':''}</small></div><button class="delete" data-remove-draft="${i}">REMOVE</button></div>`}).join('');$('draftCount').textContent=draft.length+' EXERCISE'+(draft.length===1?'':'S')+' READY'}
function volume(w){const bwRows=(data.weightLogs||[]).filter(x=>x.date<=w.date&&(+x.weight||0)>0).sort((a,b)=>b.date.localeCompare(a.date)),bw=+(bwRows[0]?.weight||0);return (w.exercises||[]).reduce((n,e)=>{let name=String(e.name||'').toLowerCase(),isPull=/pull.?up|chin.?up|풀업|친업|턱걸이/.test(name);return n+(e.sets||[]).reduce((s,x)=>{let load=+x.weight||0,reps=+x.reps||0;if(!isPull)return s+load*reps;if(!bw)return s;let effective=/assist|assisted|보조/.test(name)?Math.max(0,bw-load):(load>0?bw+load:bw);return s+effective*reps},0)},0)}
function activeDates(){return new Set([...data.workouts.map(w=>w.date),...data.meals.map(m=>m.date)].filter(Boolean))}
function renderActivityStreak(){let active=activeDates(),d=new Date();d.setHours(12,0,0,0);let key=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`,todayKey=key(d),streak=0,cursor=new Date(d);if(!active.has(todayKey))cursor.setDate(cursor.getDate()-1);while(active.has(key(cursor))){streak++;cursor.setDate(cursor.getDate()-1)}let dates=[...active].sort(),longest=0,run=0,prev=null;for(let k of dates){let x=new Date(k+'T12:00:00');if(prev){let p=new Date(prev+'T12:00:00');p.setDate(p.getDate()+1);run=key(p)===k?run+1:1}else run=1;longest=Math.max(longest,run);prev=k}let monday=new Date(d);monday.setDate(d.getDate()-(d.getDay()+6)%7);let days=['MON','TUE','WED','THU','FRI','SAT','SUN'],week=days.map((label,i)=>{let x=new Date(monday);x.setDate(monday.getDate()+i);let k=key(x),on=active.has(k),future=k>todayKey;return `<div class="streak-day ${on?'done':''} ${k===todayKey?'today':''}"><small>${label}</small><span>${on?'✓':future?'·':'—'}</span></div>`}),weekCount=days.reduce((n,_,i)=>{let x=new Date(monday);x.setDate(monday.getDate()+i);return n+(key(x)<=todayKey&&active.has(key(x))?1:0)},0);$('streakCount').textContent=streak;$('streakWeek').innerHTML=week.join('');$('streakWeekCount').textContent=weekCount+' / 7 DAYS';$('streakLongest').textContent=longest+' DAYS'}
function liftKey(name){const n=String(name||'').normalize('NFKC').toLowerCase().replace(/[\s_-]+/g,'');if(['benchpress','barbellbenchpress','bench','벤치프레스','벤치','바벨벤치프레스','플랫벤치프레스','벤치 프레스'].includes(n))return 'bench';if(['squat','backsquat','barbellbacksquat','스쿼트','백스쿼트','바벨스쿼트','바벨백스쿼트','스쿼트(바벨)'].includes(n))return 'squat';if(['deadlift','conventionaldeadlift','바벨데드리프트','데드리프트','컨벤셔널데드리프트','데드 리프트'].includes(n))return 'deadlift';return null}
function renderExerciseGrowth(){let defs=[{key:'squat',name:'SQUAT'},{key:'bench',name:'BENCH PRESS'},{key:'deadlift',name:'DEADLIFT'}],best={};for(let w of data.workouts){for(let e of w.exercises||[]){let key=liftKey(e.name);if(!key||!e.sets?.length)continue;for(let s of e.sets){let weight=+s.weight||0,reps=+s.reps||0;if(weight<=0||reps<=0)continue;let old=best[key];if(!old||weight>old.weight||(weight===old.weight&&reps>old.reps))best[key]={weight,reps,oneRM:weight*(1+reps/30),date:w.date}}}}let total=defs.reduce((n,x)=>n+(best[x.key]?.weight||0),0),estimatedTotal=defs.reduce((n,x)=>n+(best[x.key]?.oneRM||0),0);$('exerciseGrowth').innerHTML=`<article class="total-strength"><small>3-LIFT TOTAL · ACTUAL BEST WEIGHTS</small><strong>${total.toLocaleString()} <i>KG</i></strong><span>BEST RECORDED WEIGHT · SQUAT + BENCH + DEADLIFT</span><div class="total-estimated"><small>ESTIMATED 1RM TOTAL</small><strong>${estimatedTotal.toFixed(1)} <i>KG</i></strong><span>SUM OF EACH LIFT'S BEST ESTIMATED 1RM</span></div></article>`+defs.map(x=>{let r=best[x.key];return `<article class="growth-card lift-card"><div class="growth-title"><strong>${x.name}</strong><span>${r?'RECORDED':'NO RECORD'}</span></div><div class="lift-main">${r?`${r.weight} <small>KG × ${r.reps} REPS</small>`:'—'}</div><div class="lift-estimate"><span>ESTIMATED 1RM</span><strong>${r?r.oneRM.toFixed(1)+' kg':'—'}</strong></div></article>`}).join('')}function renderCalendar(){let y=calMonth.getFullYear(),m=calMonth.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),map={};data.workouts.forEach(w=>(map[w.date]??=[]).push(w.type));$('calendarTitle').textContent=calMonth.toLocaleDateString('en-US',{month:'long',year:'numeric'});let cells=Array(first).fill('<span class="calendar-blank"></span>');for(let d=1;d<=days;d++){let date=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,types=[...new Set(map[date]||[])];cells.push(`<button type="button" class="calendar-day ${date===($('workoutHistoryDate').value||today())?'selected':''} ${date===today()?'today':''}" data-calendar-date="${date}"><span>${d}</span><i class="calendar-dots">${types.map(t=>`<b style="background:${COLORS[t]}" title="${t}"></b>`).join('')}</i></button>`)}$('calendarGrid').innerHTML=cells.join('');if($('workoutSelectedDateLabel'))$('workoutSelectedDateLabel').textContent=dateLabel($('workoutHistoryDate').value||today())}
function renderHistory(){let date=$('workoutHistoryDate').value||today(),rows=data.workouts.filter(w=>w.date===date).sort((a,b)=>a.type.localeCompare(b.type));$('workoutDate').value=date;$('workoutHistory').innerHTML=rows.map(w=>`<article class="record workout-record" data-open-record="${w.id}"><div class="record-head"><div><strong><i class="type-dot" style="background:${COLORS[w.type]}"></i>${w.type}</strong><small>${w.exercises.length} exercises · ${dateLabel(w.date)}</small></div><span class="record-volume">${volume(w).toLocaleString()} kg</span></div><div class="record-meta">${w.exercises.map(e=>e.name).join(' · ')}</div><small class="tap-hint">TAP TO VIEW DETAILS</small></article>`).join('')||'<div class="empty-state">No workout records for this date.</div>';renderCalendar();renderExerciseGrowth()}
function formatPace(value){let seconds=Math.round((+value||0)*60);return Math.floor(seconds/60)+"'"+String(seconds%60).padStart(2,'0')+'"/km'}function showDetails(id){let w=data.workouts.find(x=>x.id===id);if(!w)return;$('workoutDetailTitle').textContent=w.type+' · '+dateLabel(w.date);$('workoutDetailBody').innerHTML=w.exercises.map(e=>'<article class="detail-exercise"><strong>'+escapeHabit(e.name)+'</strong>'+(e.dropSet?'<span class="drop-set-tag">777 DROP SET COMPLETED</span>':'')+(e.sets?.length?'<div class="set-table"><div class="set-table-head"><span>SET</span><span>WEIGHT</span><span>REPS</span><span>VOLUME</span></div>'+e.sets.map((s,i)=>'<div class="set-table-row"><span>'+(i+1)+'</span><span>'+s.weight+' kg</span><span>'+s.reps+'</span><span>'+(s.weight*s.reps).toLocaleString()+' kg</span></div>').join('')+'</div>':'<p class="record-meta">'+((e.minutes?'TIME '+e.minutes+'분':'')+(e.distance?(e.minutes?' · ':'')+'DISTANCE '+e.distance+'km':'')+(e.pace?(e.minutes&&e.distance?' · ':'')+'평균 페이스 '+formatPace(e.pace):'')+(e.rounds?((e.minutes||e.distance)?' · ':'')+'CIRCUIT '+e.rounds+'라운드':'')||'CARDIO 기록')+'</p>')+'</article>').join('');$('workoutTotalVolume').textContent=volume(w).toLocaleString()+' kg total volume';$('deleteWorkoutRecord').dataset.deleteWorkout=w.id;$('workoutDetailDialog').showModal()}
function foodLibrary(){let map=new Map(),hidden=new Set(data.foodLibraryHidden||[]);for(const f of data.foods||[]){if(f.name&&!hidden.has(f.name.trim().toLowerCase()))map.set(f.name.trim().toLowerCase(),f)}for(let m of data.meals.slice().reverse().sort((a,b)=>(b.date||'').localeCompare(a.date||''))){let k=(m.name||'').trim().toLowerCase();if(k&&!hidden.has(k)&&!map.has(k))map.set(k,{name:m.name,calories:+m.baseCalories||+m.calories||0,carbs:+m.baseCarbs||+m.carbs||0,protein:+m.baseProtein||+m.protein||0,fat:+m.baseFat||+m.fat||0,baseAmount:+m.baseAmount||1,unit:m.unit||'회',legacy:true})}return [...map.values()]}
function foodMatches(query){let q=query.trim().toLowerCase();if(q.length<1)return [];return foodLibrary().filter(m=>m.name.toLowerCase().includes(q)).slice(0,5)}
function normalizeFoodResult(x,source){
 if(!x||typeof x!=='object')return null;
 const serving=Array.isArray(x.servings?.serving)?x.servings.serving[0]:Array.isArray(x.serving)?x.serving[0]:x.servings?.serving||x.serving||x;
 const n=(...v)=>{for(const z of v){const k=Number(z);if(z!==undefined&&z!==null&&z!==''&&Number.isFinite(k))return k}return 0};
 let name=x.name||x.food_name||x.product_name||x.title||'';
 const brand=x.brand||x.brand_name||x.brands||'';
 if(!name)return null;
 let amount=n(x.baseAmount,x.base_amount,serving.metric_serving_amount,x.serving_size,100),unit=x.unit||x.baseUnit||serving.metric_serving_unit||'g';
 if(typeof amount==='string')amount=parseFloat(amount)||100;
 if(!amount||amount<=0)amount=100;
 let calories=n(x.calories,serving.calories,x.energy_kcal,x['energy-kcal_100g'],x.nutriments?.['energy-kcal_100g']);
 let carbs=n(x.carbs,x.carbohydrate,serving.carbohydrate,x.carbohydrates_100g,x.nutriments?.carbohydrates_100g);
 let protein=n(x.protein,serving.protein,x.proteins_100g,x.nutriments?.proteins_100g);
 let fat=n(x.fat,serving.fat,x.fat_100g,x.nutriments?.fat_100g);
 if(source==='Open Food Facts'){amount=100;unit='g';}
 else if(!serving.metric_serving_amount&&!x.baseAmount&&!x.base_amount){amount=100;unit='g';}
 if(!calories&&!carbs&&!protein&&!fat)return null;
 return {name:(brand&&source==='Open Food Facts'?name+' · '+brand:name),calories,carbs,protein,fat,baseAmount:amount,unit,source,brand:String(brand||''),url:x.url||x.food_url||x.url||'',id:String(x.id||x.food_id||x.code||'')};
}
const BASIC_FOOD_DB=[
{name:'우유',aliases:['흰우유','일반우유','전유'],calories:67,carbs:4.86,protein:3.09,fat:3.85},
{name:'저지방 우유',aliases:['저지방우유'],calories:42,carbs:4.9,protein:3.4,fat:1.0},
{name:'쌀밥',aliases:['밥','흰쌀밥','백미밥'],calories:166,carbs:37.33,protein:3.36,fat:0.32},
{name:'현미밥',aliases:['현미'],calories:153,carbs:32.7,protein:3.2,fat:1.2},
{name:'달걀',aliases:['계란','생달걀'],calories:143,carbs:0.72,protein:12.56,fat:9.51},
{name:'삶은 달걀',aliases:['삶은계란','삶은달걀'],calories:155,carbs:1.12,protein:12.58,fat:10.61},
{name:'닭가슴살',aliases:['닭 가슴살','닭고기 가슴살'],calories:120,carbs:0,protein:23.1,fat:2.6},
{name:'소고기 우둔살',aliases:['우둔살','소고기'],calories:137,carbs:0,protein:21.5,fat:5.0},
{name:'돼지고기 안심',aliases:['돼지고기','돼지안심'],calories:136,carbs:0,protein:21.0,fat:5.0},
{name:'연어',aliases:['생연어'],calories:208,carbs:0,protein:20.4,fat:13.4},
{name:'참치 살코기',aliases:['참치','참치회'],calories:132,carbs:0,protein:28.2,fat:1.3},
{name:'두부',aliases:['모두부'],calories:76,carbs:1.9,protein:8.1,fat:4.8},
{name:'바나나',aliases:[],calories:89,carbs:22.84,protein:1.09,fat:0.33},
{name:'사과',aliases:[],calories:52,carbs:13.81,protein:0.26,fat:0.17},
{name:'블루베리',aliases:[],calories:57,carbs:14.49,protein:0.74,fat:0.33},
{name:'고구마',aliases:['찐고구마'],calories:86,carbs:20.1,protein:1.6,fat:0.1},
{name:'감자',aliases:[],calories:77,carbs:17.49,protein:2.05,fat:0.09},
{name:'오트밀',aliases:['귀리','귀리 플레이크'],calories:379,carbs:67.7,protein:13.15,fat:6.52},
{name:'아몬드',aliases:[],calories:579,carbs:21.55,protein:21.15,fat:49.93},
{name:'땅콩버터',aliases:['피넛버터'],calories:588,carbs:20.0,protein:25.0,fat:50.0},
{name:'브로콜리',aliases:[],calories:34,carbs:6.64,protein:2.82,fat:0.37},
{name:'양배추',aliases:[],calories:25,carbs:5.8,protein:1.28,fat:0.1},
{name:'토마토',aliases:[],calories:18,carbs:3.89,protein:0.88,fat:0.2},
{name:'오이',aliases:[],calories:15,carbs:3.63,protein:0.65,fat:0.11},
{name:'당근',aliases:[],calories:41,carbs:9.58,protein:0.93,fat:0.24},
{name:'식빵',aliases:['빵'],calories:265,carbs:49.0,protein:9.0,fat:3.2},
{name:'파스타면',aliases:['스파게티면','건면 파스타'],calories:371,carbs:74.7,protein:13.0,fat:1.5},
{name:'김치',aliases:['배추김치'],calories:15,carbs:2.4,protein:1.1,fat:0.5},
{name:'김치찌개',aliases:['김치 찌개'],calories:61,carbs:2.98,protein:3.77,fat:3.75},
{name:'된장찌개',aliases:['된장 찌개'],calories:46,carbs:4.44,protein:3.38,fat:1.63},
{name:'비빔밥',aliases:[],calories:142,carbs:22.5,protein:4.47,fat:3.81},
{name:'고등어',aliases:[],calories:205,carbs:0,protein:19.0,fat:13.9},
{name:'새우',aliases:[],calories:99,carbs:0.2,protein:24.0,fat:0.3},
{name:'기내식',aliases:['기내 식'],calories:396,carbs:48,protein:15,fat:16,baseAmount:1,unit:'개'}
];
function basicFoodMatches(query){
 const q=query.toLocaleLowerCase('ko').replace(/\s+/g,'');
 return BASIC_FOOD_DB.map(f=>{const names=[f.name,...(f.aliases||[])],match=names.some(x=>x.toLocaleLowerCase('ko').replace(/\s+/g,'')===q),prefix=names.some(x=>x.toLocaleLowerCase('ko').replace(/\s+/g,'').startsWith(q)),contains=names.some(x=>x.toLocaleLowerCase('ko').replace(/\s+/g,'').includes(q));return {...f,match,prefix,contains}})
 .filter(f=>f.contains).sort((a,b)=>(b.match-a.match)||(b.prefix-a.prefix)).map(({match,prefix,contains,...f})=>({...f,baseAmount:f.baseAmount??100,unit:f.unit??'g',source:'기본 음식 DB',foodKind:'basic',brand:'',id:'basic-'+f.name}));
}
function classifyFoodSearchItem(food,query){
 // 출처별 DB 구분을 그대로 사용한다. 이름이나 제조사 유무로 임의 분류하지 않는다.
 if(food.source==='내 음식'||food.source==='기본 음식 DB')return 'basic';
 if(food.source==='Open Food Facts')return 'brand';
 return food.foodKind==='brand'?'brand':'basic';
}
function extractMfdsFoods(payload){
 const body=payload?.body??payload?.response?.body??payload;
 let rows=body?.items?.item??body?.items??body?.item??[];
 if(rows&&!Array.isArray(rows))rows=[rows];
 const num=v=>{if(v===undefined||v===null||v==='')return 0;const z=Number(String(v).replace(/,/g,'').replace(/[g㎎mL]/gi,''));return Number.isFinite(z)?z:0};
 const seen=new Set(),out=[];
 for(const x of rows){
  const name=String(x.FOOD_NM_KR||x.foodNm||x.FOOD_NM||'').trim();
  const calories=num(x.AMT_NUM1),protein=num(x.AMT_NUM3),fat=num(x.AMT_NUM4),carbs=num(x.AMT_NUM6);
  if(!name||(!calories&&!protein&&!fat&&!carbs))continue;
  const basis=String(x.SERVING_SIZE||'100g'),basisNum=parseFloat(basis.replace(/,/g,''))||100;
  const category=[x.FOOD_CAT1_NM,x.FOOD_CAT2_NM,x.FOOD_CAT3_NM,x.FOOD_TYPE_NM,x.DESC_KOR].filter(Boolean).join(' ');
  // 식약처 통합 API의 공식 DB 구분값을 그대로 사용한다.
  const dbGroup=String(x.DB_GRP_NM||x.DB_GRP_NM_KR||'').trim();
  const foodKind=dbGroup.includes('가공식품')?'brand':dbGroup.includes('음식')?'basic':'basic';
  const brand=String(x.MAKER_NM||x.COMPANY_NM||x.companyNm||'').trim();
  const key=[name,basis,calories,protein,fat,carbs,dbGroup].join('|');
  if(seen.has(key))continue;seen.add(key);
  out.push({name,calories,carbs,protein,fat,baseAmount:basisNum,unit:/ml/i.test(basis)?'ml':'g',source:'식약처',brand,category,dbGroup,foodKind,url:'',id:String(x.FOOD_CD||x.foodCd||'')});
 }
 return out;
}
async function searchExternalFoods(query,onUpdate){
 const q=query.trim(),key='food-v4:'+q.toLocaleLowerCase('ko');
 if(q.length<2)return [];
 const cached=FOOD_SEARCH_CACHE.get(key);
 if(cached&&Date.now()-cached.time<300000){onUpdate?.(cached.items,true);return cached.items}
 // 여러 단어 검색은 전체 문구와 개별 핵심어를 각각 조회해 결과를 합친다.
 const tokens=[...new Set(q.toLocaleLowerCase('ko').split(/\\s+/).map(x=>x.trim()).filter(x=>x.length>=2))].slice(0,4);
 const queries=[...new Set([q,...tokens])];
 const jobs=queries.flatMap(term=>[
  fetch('https://fitlife-food-api.gusekqls208.workers.dev/?q='+encodeURIComponent(term)).then(r=>{if(!r.ok)throw Error('식약처 '+r.status);return r.json()}).then(extractMfdsFoods).catch(()=>[]),
  fetch('https://world.openfoodfacts.org/cgi/search.pl?search_terms='+encodeURIComponent(term)+'&search_simple=1&action=process&json=1&page_size=30&fields=code,product_name,brands,nutriments,serving_size').then(r=>{if(!r.ok)throw Error('OFF '+r.status);return r.json()}).then(j=>(j.products||[]).map(p=>normalizeFoodResult(p,'Open Food Facts')).filter(Boolean).map(f=>({...f,foodKind:'brand'}))).catch(()=>[])
 ]);
 let collected=[];
 const merge=()=>{
  const candidates=[...tokens.flatMap(t=>basicFoodMatches(t)),...collected.flat()].map(f=>({...f,foodKind:classifyFoodSearchItem(f,q)}));
  const ranked=candidates.map((f,index)=>{
   const name=String(f.name||'').toLocaleLowerCase('ko').replace(/\\s+/g,'');
   const brand=String(f.brand||'').toLocaleLowerCase('ko').replace(/\\s+/g,'');
   const combined=name+' '+brand;
   const compactQuery=q.toLocaleLowerCase('ko').replace(/\\s+/g,'');
   const matchedTokens=tokens.filter(t=>(name+' '+brand).includes(t));
   // 모든 검색어 토큰이 상품명 또는 브랜드명에 포함된 결과만 노출한다.
   if(tokens.length>1&&matchedTokens.length!==tokens.length)return null;
   if(tokens.length===1&&matchedTokens.length===0)return null;
   const exact=name===compactQuery;
   const prefix=name.startsWith(compactQuery);
   const score=(matchedTokens.length*300)+(exact?1000:prefix?500:0)+(brand.includes(compactQuery)?200:0)-Math.min(100,name.length-compactQuery.length);
   return {f,index,score};
  }).filter(Boolean).sort((a,b)=>(a.f.foodKind==='brand')-(b.f.foodKind==='brand')||b.score-a.score||a.index-b.index);
  const seen=new Set();
  return ranked.filter(x=>{const k=(x.f.name+'|'+(x.f.brand||'')+'|'+x.f.foodKind).toLocaleLowerCase('ko');if(seen.has(k))return false;seen.add(k);return true}).map(x=>x.f).slice(0,60);
 };
 await Promise.all(jobs.map(async job=>{collected.push(await job);onUpdate?.(merge(),false)}));
 const items=merge();FOOD_SEARCH_CACHE.set(key,{time:Date.now(),items});
 if(FOOD_SEARCH_CACHE.size>100)FOOD_SEARCH_CACHE.delete(FOOD_SEARCH_CACHE.keys().next().value);
 onUpdate?.(items,true);return items;
}
function renderFoodOption(f,n,i){return '<button type="button" class="autocomplete-option food-option" data-food-select="'+n+':'+i+'"><strong>'+escapeDietText(f.name)+'</strong><small>'+displayDietNumber(f.baseAmount||100)+escapeDietText(f.unit||'g')+' 기준 · '+displayDietNumber(f.calories)+' kcal · C '+displayDietNumber(f.carbs)+'g · P '+displayDietNumber(f.protein)+'g · F '+displayDietNumber(f.fat)+'g · '+escapeDietText(f.source||'내 음식')+'</small></button>'}
function renderFoodSuggestions(n){
 const input=$('mealName'+n),box=$('foodSuggestions'+n),q=input.value.trim(),local=foodMatches(q);
 let items=local.map(f=>({...f,source:'내 음식',foodKind:'basic'}));
 const draw=(external,complete)=>{
  if(foodSearchSeq[n]!==seq||$('mealName'+n).value.trim()!==q)return;
  const queryKey=q.toLocaleLowerCase('ko').replace(/\\s+/g,'');
  const all=[...items,...external],seen=new Set(),unique=[];
  for(const f of all){
   f.foodKind=classifyFoodSearchItem(f,q);
   const k=(f.name+'|'+(f.brand||'')+'|'+f.foodKind).toLocaleLowerCase('ko');
   if(!seen.has(k)){seen.add(k);unique.push(f)}
  }
  const rankGroup=list=>{
   const matched=list.map((f,index)=>{
    const name=String(f.name||'').toLocaleLowerCase('ko').replace(/\\s+/g,'');
    const brand=String(f.brand||'').toLocaleLowerCase('ko').replace(/\\s+/g,'');
    const exact=name===queryKey;
    const prefix=name.startsWith(queryKey);
    const brandMatch=brand.includes(queryKey);
    const contains=name.includes(queryKey)||brandMatch;
    return {f,index,exact,prefix,contains,score:exact?1000:prefix?800-Math.min(100,name.length-queryKey.length):brandMatch?300:contains?200-Math.min(100,name.indexOf(queryKey)):0};
   }).filter(x=>x.contains);
   const strong=matched.filter(x=>x.exact||x.prefix);
   const chosen=strong.length?strong:matched;
   return chosen.sort((x,y)=>y.score-x.score||x.index-y.index).map(x=>x.f);
  };
  const basic=rankGroup(unique.filter(f=>f.foodKind==='basic'));
  const brands=rankGroup(unique.filter(f=>f.foodKind==='brand'));
  const ordered=[...basic,...brands];
  box.dataset.foods=JSON.stringify(ordered);
  let html='',last='';
  ordered.forEach((f,i)=>{const section=f.foodKind==='brand'?'브랜드 제품':'기본 음식';if(section!==last){html+='<div class="food-search-status">'+section+'</div>';last=section}html+=renderFoodOption(f,n,i)});
  html+=complete?(ordered.length?'<div class="food-search-status">기본 음식 · 브랜드 제품 검색 결과</div>':'<div class="food-search-status">검색 결과가 없어요. 직접 입력하거나 내 음식에서 등록할 수 있어요.</div>'):'<div class="food-search-status">다른 데이터베이스도 검색 중…</div>';
  box.innerHTML=html;box.classList.toggle('hidden',!q);
 };
 clearTimeout(foodSearchTimers[n]);
 if(q.length<2){box.dataset.foods=JSON.stringify(items);box.innerHTML=items.map((f,i)=>renderFoodOption(f,n,i)).join('');box.classList.toggle('hidden',!items.length);return}
 const seq=(foodSearchSeq[n]||0)+1;foodSearchSeq[n]=seq;
 box.innerHTML='<div class="food-search-status">식약처 · Open Food Facts 검색 중…</div>';box.classList.remove('hidden');
 foodSearchTimers[n]=setTimeout(()=>searchExternalFoods(q,draw),180);
}
function setMealMacros(n,food,quantity){let ratio=(+quantity||0)/(+food.baseAmount||1);$('mealCal'+n).value=((+food.calories||0)*ratio).toFixed(1);$('mealCarb'+n).value=((+food.carbs||0)*ratio).toFixed(1);$('mealPro'+n).value=((+food.protein||0)*ratio).toFixed(1);$('mealFat'+n).value=((+food.fat||0)*ratio).toFixed(1)}
function displayDietNumber(value){return String(Number((+value||0).toFixed(2)))}
function updateMealCalculated(n){let b=currentMealBase(n),q=+$('mealQuantity'+n).value||0,r=q/(b.baseAmount||1);$('mealCalculated'+n).textContent='섭취량 '+displayDietNumber(q)+' '+b.unit+' · '+displayDietNumber((b.calories*r)||0)+' kcal · C '+displayDietNumber((b.carbs*r)||0)+'g · P '+displayDietNumber((b.protein*r)||0)+'g · F '+displayDietNumber((b.fat*r)||0)+'g'}
function currentMealBase(n){return {name:$('mealName'+n).value.trim(),calories:+$('mealBaseCal'+n).value||0,carbs:+$('mealBaseCarb'+n).value||0,protein:+$('mealBasePro'+n).value||0,fat:+$('mealBaseFat'+n).value||0,baseAmount:+$('mealBaseAmount'+n).value||1,unit:$('mealUnit'+n).value.trim()||'g'}}

function renderFoodLibrary(){
 const q=($('foodLibrarySearch')?.value||'').trim().toLowerCase(),foods=foodLibrary().filter(f=>!q||f.name.toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
 $('foodLibraryCount').textContent=`총 ${foods.length}개 음식 · 눌러서 정보 수정`;
 $('foodLibraryList').innerHTML=foods.length?foods.map(f=>`<button type="button" class="food-library-row" data-edit-food="${encodeURIComponent(f.name)}"><span class="food-library-row-main"><strong>${escapeDietText(f.name)}</strong><small>${f.legacy?'기존 식단 기록에서 가져옴':'저장된 음식'}</small></span><span class="food-library-row-macros"><b>${Math.round(+f.calories||0)} kcal</b><small>C ${displayDietNumber(f.carbs)} · P ${displayDietNumber(f.protein)} · F ${displayDietNumber(f.fat)}</small></span><span class="food-library-chevron">›</span></button>`).join(''):'<div class="empty-state">저장된 음식이 없어요. 새 음식을 추가해 보세요.</div>';
}
function openFoodLibrary(){ $('foodLibrarySearch').value='';$('foodLibraryEditor').classList.add('hidden');$('foodLibraryListView').classList.remove('hidden');renderFoodLibrary();$('foodLibraryDialog').showModal(); }
function editFoodLibrary(name){
 const f=name?foodLibrary().find(x=>x.name===name):null;
 $('foodLibraryEditTitle').textContent=f?'음식 정보 수정':'새 음식 추가';
 $('foodLibraryEditName').value=f?.name||'';
 $('foodLibraryEditBaseAmount').value=f?.baseAmount??100;
 $('foodLibraryEditUnit').value=f?.unit||'g';
 $('foodLibraryEditCalories').value=f?.calories??0;
 $('foodLibraryEditCarbs').value=f?.carbs??0;
 $('foodLibraryEditProtein').value=f?.protein??0;
 $('foodLibraryEditFat').value=f?.fat??0;
 $('foodLibraryEditOriginal').value=f?.name||'';
 $('deleteFoodLibrary').classList.toggle('hidden',!f);
 $('foodLibraryListView').classList.add('hidden');$('foodLibraryEditor').classList.remove('hidden');
}
function closeFoodLibraryEditor(){ $('foodLibraryEditor').classList.add('hidden');$('foodLibraryListView').classList.remove('hidden'); }
async function saveFoodLibraryEditor(){
 const name=$('foodLibraryEditName').value.trim(),baseAmount=+$('foodLibraryEditBaseAmount').value,unit=$('foodLibraryEditUnit').value.trim(),calories=+$('foodLibraryEditCalories').value,carbs=+$('foodLibraryEditCarbs').value,protein=+$('foodLibraryEditProtein').value,fat=+$('foodLibraryEditFat').value,original=$('foodLibraryEditOriginal').value;
 if(!name)return alert('음식 이름을 입력해 주세요.');
 if(!Number.isFinite(baseAmount)||baseAmount<=0||!unit||[calories,carbs,protein,fat].some(x=>!Number.isFinite(x)||x<0))return alert('기준량과 영양정보를 올바르게 입력해 주세요.');
 const key=name.toLowerCase(),duplicate=foodLibrary().find(x=>x.name.toLowerCase()===key&&x.name.toLowerCase()!==original.toLowerCase());
 if(duplicate)return alert('이미 같은 이름의 음식이 있어요.');
 data.foods??=[];data.foodLibraryHidden??=[];
 if(original){data.foods=data.foods.filter(x=>x.name.trim().toLowerCase()!==original.toLowerCase());data.foodLibraryHidden=data.foodLibraryHidden.filter(x=>x!==original.toLowerCase())}
 data.foodLibraryHidden=data.foodLibraryHidden.filter(x=>x!==key);
 data.foods.push({name,baseAmount,unit,calories,carbs,protein,fat});
 await writeSave();$('foodLibrarySearch').value='';closeFoodLibraryEditor();renderFoodLibrary();
}
async function deleteFoodLibraryEntry(){
 const original=$('foodLibraryEditOriginal').value;if(!original)return;
 if(!confirm('「'+original+'」을(를) 음식 라이브러리에서 삭제할까요? 기존 식단 기록은 그대로 유지됩니다.'))return;
 data.foods=(data.foods||[]).filter(x=>x.name.trim().toLowerCase()!==original.toLowerCase());
 data.foodLibraryHidden??=[];if(!data.foodLibraryHidden.includes(original.toLowerCase()))data.foodLibraryHidden.push(original.toLowerCase());
 await writeSave();closeFoodLibraryEditor();renderFoodLibrary();
}
function renderDiet(){let ms=data.meals.filter(m=>m.date===dietHistoryDate),g=goal(),t=targetGrams(),tot=ms.reduce((a,m)=>({cal:a.cal+m.calories,c:a.c+m.carbs,p:a.p+m.protein,f:a.f+m.fat}),{cal:0,c:0,p:0,f:0});$('caloriesNow').textContent=displayDietNumber(tot.cal);$('caloriesGoal').textContent=g.calories;$('caloriePct').textContent=Math.round(tot.cal/g.calories*100)+'%';$('calorieBar').style.width=Math.min(100,tot.cal/g.calories*100)+'%';$('calorieRing').style.setProperty('--p',Math.min(100,tot.cal/g.calories*100)+'%');[['carbs',tot.c,t.carbs],['protein',tot.p,t.protein],['fat',tot.f,t.fat]].forEach(([k,v,z])=>{$(k+'Now').textContent=displayDietNumber(v)+'g';$(k+'Goal').textContent='/ '+z.toFixed(1)+'g';let remaining=z-v;$(k+'Remaining').textContent=z>0?(remaining>=0?'남음 '+remaining.toFixed(1)+'g':'초과 '+Math.abs(remaining).toFixed(1)+'g'):'목표 미설정';$(k+'Bar').style.width=Math.min(100,z?100*v/z:0)+'%'});$('mealCards').innerHTML=[1,2,3,4,5].map(n=>{let entries=ms.filter(m=>m.meal===n),sum=entries.reduce((a,m)=>({cal:a.cal+(+m.calories||0),c:a.c+(+m.carbs||0),p:a.p+(+m.protein||0),f:a.f+(+m.fat||0)}),{cal:0,c:0,p:0,f:0});return `<article class="meal-card"><button class="meal-toggle" data-meal-toggle="${n}"><div class="meal-heading"><strong>MEAL ${String(n).padStart(2,'0')}</strong><small>${entries.length?entries.map(m=>m.name).join(', '):'No meal logged yet'}</small><div class="meal-summary"><strong>${entries.length?displayDietNumber(sum.cal)+' kcal':'— kcal'}</strong><span class="macro-carbs">C ${displayDietNumber(sum.c)}g</span><span class="macro-protein">P ${displayDietNumber(sum.p)}g</span><span class="macro-fat">F ${displayDietNumber(sum.f)}g</span></div></div><span class="chevron">＋</span></button><div class="meal-content hidden" id="mealContent${n}"><label class="field-label">FOOD NAME<input id="mealName${n}" autocomplete="off" placeholder="What did you eat?"></label><div id="foodSuggestions${n}" class="autocomplete-list food-suggestions hidden"></div><div class="food-quantity-grid"><label class="field-label food-amount-field">먹은 양<input id="mealQuantity${n}" type="number" min="0" step=".01" value="100"></label><label class="field-label food-unit-field">단위<input id="mealUnit${n}" type="text" value="g" maxlength="12" placeholder="g / 개 / 봉지"></label></div><details class="food-base-settings"><summary>기준량 및 영양정보 설정 <span>처음 등록하거나 수정할 때</span></summary><div class="food-base-inner"><div class="food-base-grid"><label class="field-label">기준량<input id="mealBaseAmount${n}" type="number" min=".01" step=".01" value="100"></label><p class="food-unit-hint">아래 영양성분은 위 기준량에 해당하는 값이에요.</p></div><div class="meal-macros"><label class="field-label">KCAL<input id="mealBaseCal${n}" type="number" min="0" step=".1" placeholder="0"></label><label class="field-label macro-carbs">CARBS<input id="mealBaseCarb${n}" type="number" min="0" step=".1" placeholder="g"></label><label class="field-label macro-protein">PROTEIN<input id="mealBasePro${n}" type="number" min="0" step=".1" placeholder="g"></label><label class="field-label macro-fat">FAT<input id="mealBaseFat${n}" type="number" min="0" step=".1" placeholder="g"></label></div></div></details><div class="food-calculated" id="mealCalculated${n}">섭취량 기준 영양성분이 자동 계산돼요.</div><button class="primary wide" data-save-meal="${n}">SAVE MEAL +10 XP</button><div class="meal-entries">${entries.map(m=>`<div class="meal-entry meal-entry-redesigned"><div class="meal-entry-main"><strong>${escapeDietText(m.name)}</strong><button type="button" class="diet-edit-entry" data-edit-meal="${m.id}">EDIT</button><div class="meal-entry-meta"><span class="meal-entry-quantity">섭취량 · ${displayDietNumber(m.quantity??m.baseAmount??0)} ${escapeDietText(m.unit||'')}</span><b>${displayDietNumber(m.calories)} kcal</b></div><div class="meal-entry-macros"><span class="macro-carbs">C ${displayDietNumber(m.carbs)}g</span><span class="macro-protein">P ${displayDietNumber(m.protein)}g</span><span class="macro-fat">F ${displayDietNumber(m.fat)}g</span></div></div><button class="delete" data-delete-meal="${m.id}">×</button></div>`).join('')}</div></div></article>`}).join('');renderDietCalendar();renderDietHistory();}
function renderDietCalendar(){let y=dietCalMonth.getFullYear(),m=dietCalMonth.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),logged=new Set(data.meals.map(x=>x.date));$('dietCalendarTitle').textContent=dietCalMonth.toLocaleDateString('en-US',{month:'long',year:'numeric'});let cells=Array(first).fill('<span class="calendar-blank"></span>');for(let d=1;d<=days;d++){let date=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,has=logged.has(date);cells.push(`<button type="button" class="calendar-day diet-calendar-day ${date===dietHistoryDate?'selected':''} ${date===today()?'today':''} ${has?'has-diet':''}" data-diet-date="${date}" aria-label="${date}${has?' 식단 기록 있음':''}"><span>${d}</span><i class="calendar-dots">${has?'<b></b>':''}</i></button>`)}$('dietCalendarGrid').innerHTML=cells.join('');if($('dietSelectedDateLabel'))$('dietSelectedDateLabel').textContent=dateLabel(dietHistoryDate);$('dietCalendarPrev').disabled=y===2000&&m===0;$('dietCalendarNext').disabled=y===new Date().getFullYear()&&m===new Date().getMonth()}
function renderDietHistory(){let date=dietHistoryDate,rows=data.meals.filter(x=>x.date===date).slice().sort((a,b)=>(+a.meal||0)-(+b.meal||0));$('dietHistoryTitle').textContent=new Date(date+'T12:00:00').toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'})+' 식단';$('dietHistoryCount').textContent=rows.length?rows.length+'개 기록':'기록 없음';let groups=[1,2,3,4,5].map(n=>({meal:n,items:rows.filter(m=>(+m.meal||0)===n)})).filter(g=>g.items.length);$('dietHistoryRecords').innerHTML=groups.length?groups.map(g=>{let total=g.items.reduce((sum,m)=>sum+(+m.calories||0),0);return `<article class="meal-card diet-history-meal-group"><div class="meal-toggle diet-history-meal-heading"><div class="meal-heading"><strong>MEAL ${String(g.meal).padStart(2,'0')}</strong><small>${g.items.length}개 메뉴 · ${Math.round(total)} kcal</small></div></div><div class="meal-content diet-history-meal-foods"><div class="meal-entries">${g.items.map(m=>`<div class="meal-entry meal-entry-redesigned"><div class="meal-entry-main"><strong>${escapeDietText(m.name)}</strong><div class="meal-entry-meta"><span class="meal-entry-quantity">섭취량 · ${displayDietNumber(m.quantity??m.baseAmount??0)} ${escapeDietText(m.unit||'')}</span><b>${displayDietNumber(m.calories)} kcal</b></div><div class="meal-entry-macros"><span class="macro-carbs">C ${displayDietNumber(m.carbs)}g</span><span class="macro-protein">P ${displayDietNumber(m.protein)}g</span><span class="macro-fat">F ${displayDietNumber(m.fat)}g</span></div></div></div>`).join('')}</div></div></article>`}).join(''):'<div class="empty diet-history-empty">이 날짜에는 저장된 식단 기록이 없습니다.</div>'}
function escapeDietText(value){return String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}


function escapeHabit(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function habitDue(h,date=today()){let day=new Date(date+'T12:00:00').getDay();if(h.frequency==='weekdays')return day>=1&&day<=5;if(h.frequency==='custom')return (h.days||[]).map(Number).includes(day);return true}
function habitSchedule(h){return h.frequency==='weekdays'?'평일':h.frequency==='custom'?(h.days||[]).map(Number).sort((a,b)=>[1,2,3,4,5,6,0].indexOf(a)-[1,2,3,4,5,6,0].indexOf(b)).map(x=>['일','월','화','수','목','금','토'][x]).join(' · '):'매일'}
function ensureHabitVersions(){data.habitVersions??=[];for(const h of data.habits||[]){if(data.habitVersions.some(v=>v.id===h.id&&!v.end))continue;const logs=Object.keys(data.habitLogs||{}).filter(d=>data.habitLogs[d]?.[h.id]).sort();data.habitVersions.push({...h,start:h.createdAt||logs[0]||today(),end:null})}}
function renderHabits(){data.habits??=[];data.habitLogs??={};ensureHabitVersions();let day=today(),logs=data.habitLogs[day]||{},due=data.habits.filter(h=>habitDue(h)),done=due.filter(h=>logs[h.id]?.done).length;$('habitTodayCount').textContent=done+' / '+due.length+' 완료';$('habitCompletionRate').textContent=(due.length?Math.round(done/due.length*100):0)+'%';$('habitRewardTotal').textContent=(Object.values(data.habitLogs).reduce((n,dayLog)=>n+Object.values(dayLog||{}).filter(x=>x.done).length*5,0))+' EXP';$('habitWeeklyStreak').textContent=habitPeriodStreak('week')+'주';$('habitMonthlyStreak').textContent=habitPeriodStreak('month')+'개월';$('habitList').innerHTML=data.habits.map(h=>{let log=logs[h.id],dueToday=habitDue(h),input=h.targetType==='checkbox'?'':('<input class="habit-value" data-habit-value="'+h.id+'" type="number" min="0" step=".1" placeholder="'+(h.targetValue||1)+' '+escapeHabit(h.unit||'')+'" value="'+(log?.value??'')+'">');return '<article class="habit-card '+(log?.done?'done':'')+(!dueToday?' not-due':'')+'"><div class="habit-card-main"><div class="habit-icon">'+escapeHabit(h.icon||'✦')+'</div><div class="habit-copy"><strong>'+escapeHabit(h.name)+'</strong><small>'+escapeHabit(habitSchedule(h))+' · '+(dueToday?(h.targetType==='checkbox'?'완료 체크':('목표 '+h.targetValue+' '+escapeHabit(h.unit||''))):'오늘은 쉬는 날')+'</small></div><button class="habit-edit" data-habit-edit="'+h.id+'" aria-label="습관 수정">···</button></div><div class="habit-card-action">'+(dueToday?(input+(log?.done?'<span class="habit-done-label">완료 ✓</span>':'<button class="primary habit-complete" data-habit-complete="'+h.id+'">완료하기</button>')):'<span class="habit-rest-label">설정한 요일에 다시 표시돼요</span>')+'</div></article>'}).join('')||'<div class="empty-state">아직 등록한 습관이 없어요. 작은 습관부터 추가해 보세요.</div>';renderHabitCalendar();renderHabitHistory();}
function renderHabitCalendar(){let y=habitCalMonth.getFullYear(),m=habitCalMonth.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),logged=new Set(Object.entries(data.habitLogs||{}).filter(([,items])=>Object.values(items||{}).some(x=>x?.done)).map(([date])=>date));$('habitCalendarTitle').textContent=habitCalMonth.toLocaleDateString('en-US',{month:'long',year:'numeric'});let cells=Array(first).fill('<span class="calendar-blank"></span>');for(let d=1;d<=days;d++){let date=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,has=logged.has(date);cells.push(`<button type="button" class="calendar-day habit-calendar-day ${date===habitHistoryDate?'selected':''} ${date===today()?'today':''} ${has?'has-habit':''}" data-habit-date="${date}" aria-label="${date}${has?' 습관 달성 기록 있음':''}"><span>${d}</span><i class="calendar-dots">${has?'<b></b>':''}</i></button>`)}$('habitCalendarGrid').innerHTML=cells.join('');$('habitCalendarPrev').disabled=y===2000&&m===0;$('habitCalendarNext').disabled=y===new Date().getFullYear()&&m===new Date().getMonth()}
function renderHabitHistory(){let date=habitHistoryDate,items=data.habitLogs?.[date]||{},completed=Object.entries(items).filter(([,log])=>log?.done);$('habitHistoryTitle').textContent=new Date(date+'T12:00:00').toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'})+' 달성 기록';$('habitHistoryCount').textContent=completed.length?completed.length+'개 달성':'기록 없음';$('habitHistoryRecords').innerHTML=completed.length?completed.map(([id,log])=>{let version=(data.habitVersions||[]).find(v=>v.id===id&&(!v.start||v.start<=date)&&(!v.end||v.end>=date)),habit=data.habits.find(h=>h.id===id),name=version?.name||habit?.name||'삭제된 습관',icon=version?.icon||habit?.icon||'✓',unit=version?.unit||habit?.unit||'',value=log.value===true?'완료':String(log.value??'완료')+(unit?' '+unit:'');return '<article class="habit-history-record"><span class="habit-history-record-icon">'+escapeHabit(icon)+'</span><div class="habit-history-record-copy"><strong>'+escapeHabit(name)+'</strong><small>'+escapeHabit(value)+'</small></div><b>✓</b></article>'}).join(''):'<div class="empty-state">이 날짜에는 달성한 습관 기록이 없습니다.</div>'}
function openHabitEditor(h){$('habitId').value=h?.id||'';$('habitName').value=h?.name||'';$('habitIcon').value=h?.icon||'✦';$('habitFrequency').value=h?.frequency||'daily';$('habitTargetType').value=h?.targetType||'checkbox';$('habitTargetValue').value=h?.targetValue||1;$('habitUnit').value=h?.unit||'회';document.querySelectorAll('#habitWeekdayPicker input').forEach(x=>x.checked=(h?.days||[]).map(Number).includes(+x.value));$('habitWeekdayPicker').classList.toggle('hidden',$('habitFrequency').value!=='custom');$('habitTargetFields').classList.toggle('hidden',$('habitTargetType').value==='checkbox');$('habitEditorTitle').textContent=h?'습관 수정':'습관 만들기';$('deleteHabit').classList.toggle('hidden',!h);$('deleteHabit').dataset.deleteHabit=h?.id||'';$('habitEditorDialog').showModal()}
async function completeHabit(id){let h=data.habits.find(x=>x.id===id);if(!h)return;data.habitLogs??={};data.habitLogs[today()]??={};if(data.habitLogs[today()][id]?.done)return;let value=true;if(h.targetType!=='checkbox'){let el=document.querySelector('[data-habit-value="'+id+'"]');value=+(el?.value||0);if(value<(+h.targetValue||1))return alert('목표 수치를 채워 주세요.');}data.habitLogs[today()][id]={done:true,value};grantXP(5);data.coins=(+data.coins||0)+2;await writeSave();showXPGain(5,'습관 완료 · 코인 +2');renderHabits();renderHome()}
$('addHabit').onclick=()=>openHabitEditor();$('closeHabitEditor').onclick=()=>$('habitEditorDialog').close();$('deleteHabit').onclick=async()=>{let id=$('deleteHabit').dataset.deleteHabit;if(!id)return;if(!confirm('이 습관을 삭제할까요? 기존 달성 기록은 보존됩니다.'))return;data.habitVersions??=[];let activeVersion=data.habitVersions.find(v=>v.id===id&&!v.end);if(activeVersion)activeVersion.end=today();data.habits=data.habits.filter(h=>h.id!==id);await writeSave();$('habitEditorDialog').close();renderHabits()};$('habitFrequency').onchange=()=> $('habitWeekdayPicker').classList.toggle('hidden',$('habitFrequency').value!=='custom');$('habitTargetType').onchange=()=> $('habitTargetFields').classList.toggle('hidden',$('habitTargetType').value==='checkbox');
$('habitForm').onsubmit=async e=>{e.preventDefault();let id=$('habitId').value,name=$('habitName').value.trim(),frequency=$('habitFrequency').value,targetType=$('habitTargetType').value,days=[...document.querySelectorAll('#habitWeekdayPicker input:checked')].map(x=>+x.value);if(!name)return;if(frequency==='custom'&&!days.length)return alert('반복할 요일을 하나 이상 선택해 주세요.');let item={id:id||uid(),name,icon:$('habitIcon').value.trim()||'✦',frequency,days,targetType,targetValue:targetType==='checkbox'?1:(+$('habitTargetValue').value||1),unit:$('habitUnit').value.trim()||'회'};let i=data.habits.findIndex(x=>x.id===item.id);data.habitVersions??=[];if(i>=0){let activeVersion=data.habitVersions.find(v=>v.id===item.id&&!v.end);if(activeVersion)activeVersion.end=today();data.habits[i]=item;data.habitVersions.push({...item,start:shiftDate(today(),1),end:null})}else{item.createdAt=today();data.habits.push(item);data.habitVersions.push({...item,start:today(),end:null})}await writeSave();$('habitEditorDialog').close();renderHabits();renderHome()};
$('habitCalendarPrev').onclick=()=>{habitCalMonth=new Date(habitCalMonth.getFullYear(),habitCalMonth.getMonth()-1,1);renderHabitCalendar()};$('habitCalendarNext').onclick=()=>{habitCalMonth=new Date(habitCalMonth.getFullYear(),habitCalMonth.getMonth()+1,1);renderHabitCalendar()};$('habitCalendarGrid').onclick=e=>{let b=e.target.closest('[data-habit-date]');if(!b)return;habitHistoryDate=b.dataset.habitDate;renderHabitCalendar();renderHabitHistory()};
$('habitList').onclick=async e=>{let edit=e.target.closest('[data-habit-edit]');if(edit){let h=data.habits.find(x=>x.id===edit.dataset.habitEdit);if(!h)return;openHabitEditor(h);return}let done=e.target.closest('[data-habit-complete]');if(done)await completeHabit(done.dataset.habitComplete)};
$('habitTemplates').onclick=e=>{let b=e.target.closest('[data-habit-template]');if(!b)return;let [name,icon,targetType,targetValue,unit]=b.dataset.habitTemplate.split('|');openHabitEditor({name,icon,targetType,targetValue:+targetValue,unit,frequency:'daily'})};

function switchTab(t){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===t));window.scrollTo({top:0,left:0,behavior:'auto'});document.querySelector('main')?.scrollTo({top:0,left:0,behavior:'auto'});document.querySelectorAll('.screen').forEach(s=>{if(s.id===t){s.scrollTop=0;s.querySelectorAll('[data-scroll-region]').forEach(x=>x.scrollTop=0)}});if(t==='home')renderHome();if(t==='workout')renderHistory();if(t==='diet')renderDiet();if(t==='habit')renderHabits();if(t==='report')renderReport();if(t==='jarvis')renderJarvisAnalysis()}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
$('homeRank').onclick=()=>{renderRankArchive();$('rankArchiveDialog').showModal()};
$('avatarPreview').onclick=()=>{renderCharacterPreview();$('characterPreviewDialog').showModal()};
$('closeCharacterPreview').onclick=()=>$('characterPreviewDialog').close();
$('homeRank').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();renderRankArchive();$('rankArchiveDialog').showModal()}};
$('closeRankArchive').onclick=()=>$('rankArchiveDialog').close();
$('reportHabitCard').onclick=()=>renderHabitReport();
$('closeHabitReport').onclick=()=>$('habitReportDialog').close();

document.querySelectorAll('[data-report-mode]').forEach(b=>b.onclick=()=>{reportMode=b.dataset.reportMode;reportOffset=0;renderReport()});
$('reportPrev').onclick=()=>{reportOffset--;renderReport()};$('reportNext').onclick=()=>{reportOffset=Math.min(0,reportOffset+1);renderReport()};

document.querySelectorAll('[data-status-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.statusTab));
document.querySelectorAll('[data-workout-type]').forEach(b=>b.onclick=()=>{let cardio=b.dataset.workoutType==='CARDIO';document.querySelectorAll('[data-workout-type]').forEach(x=>x.classList.toggle('selected',x===b));$('workoutType').value=b.dataset.workoutType;$('exercise').dataset.selected='false';$('exerciseSuggestions').classList.add('hidden');$('strengthFields').classList.toggle('hidden',cardio);$('cardioFields').classList.toggle('hidden',!cardio);$('exerciseField').classList.remove('hidden');$('exercise').placeholder=cardio?'예: Treadmill Running, Cycling, Swimming':'예: Bench Press';$('exercise').value='';draft=[];renderDraft();});
$('workoutDate').onchange=()=>{$('workoutHistoryDate').value=$('workoutDate').value;renderHistory();};$('exercise').oninput=()=>{$('exercise').dataset.selected='false';renderExerciseSuggestions();};$('exerciseSuggestions').onclick=e=>{let b=e.target.closest('[data-exercise-select]');if(!b)return;let names=JSON.parse($('exerciseSuggestions').dataset.names||'[]'),name=names[+b.dataset.exerciseSelect];if(!name)return;$('exercise').value=name;$('exercise').dataset.selected='true';$('exerciseSuggestions').classList.add('hidden');};$('addSet').onclick=()=>addSet();$('dropSetToggle').onclick=()=>{let b=$('dropSetToggle');b.classList.toggle('selected');b.textContent=b.classList.contains('selected')?'✓ 777 COMPLETED':'+ 777 DROP SET'};$('workoutHistoryDate').onchange=renderHistory;
$('addExercise').onclick=()=>{let type=$('workoutType').value,name=$('exercise').value.trim();if(type==='CARDIO'){if(!name)return alert('유산소 운동명을 입력해 주세요.');let min=Math.max(0,+$('minutes').value||0),distance=Math.max(0,+$('distance').value||0),rounds=Math.max(0,Math.floor(+$('cardioRounds').value||0));draft.push({id:uid(),name,sets:[],...(min>0?{minutes:min}:{}),...(distance>0?{distance}:{}),...(min>0&&distance>0?{pace:min/distance}:{}),...(rounds>0?{rounds}:{})})}else{if(!name)return alert('운동 종목을 입력해 주세요.');let sets=[...$('sets').children].map(r=>({weight:+r.children[1].value||0,reps:+r.children[2].value||0}));if(!sets.length||sets.some(s=>!s.reps))return alert('Enter reps for each set.');draft.push({id:uid(),name,sets,minutes:0,dropSet:$('dropSetToggle').classList.contains('selected')})}$('exercise').value='';$('exercise').dataset.selected='false';$('exercise').placeholder=$('workoutType').value==='CARDIO'?'예: Treadmill Running, Cycling, Swimming':'예: Bench Press';$('exerciseSuggestions').classList.add('hidden');$('minutes').value='';$('distance').value='';$('cardioRounds').value='';$('sets').innerHTML='';$('dropSetToggle').classList.remove('selected');$('dropSetToggle').textContent='+ 777 DROP SET';addSet();renderDraft()};
$('workoutForm').onsubmit=async e=>{e.preventDefault();if(!draft.length)return alert('Add at least one exercise first.');let date=$('workoutDate').value,type=$('workoutType').value;if(!date)return alert('Select a workout date first.');let w=data.workouts.find(x=>x.date===date&&x.type===type);if(w)w.exercises.push(...draft);else{data.workouts.push({id:uid(),date,type,exercises:[...draft],xpAwarded:1});grantXP(25);showXPGain(25,'WORKOUT LOGGED')}draft=[];renderDraft();await rewardQuests();await claimWeeklyMissionRewards();renderHistory();renderHome()};
$('draftExercises').onclick=e=>{let b=e.target.closest('[data-remove-draft]');if(b){draft.splice(+b.dataset.removeDraft,1);renderDraft()}};
$('calendarGrid').onclick=e=>{let b=e.target.closest('[data-calendar-date]');if(b){$('workoutHistoryDate').value=b.dataset.calendarDate;$('workoutDate').value=b.dataset.calendarDate;renderHistory();}};
$('calendarPrev').onclick=()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()-1,1);renderCalendar()};$('calendarNext').onclick=()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+1,1);renderCalendar()};
$('workoutHistory').onclick=e=>{let b=e.target.closest('[data-open-record]');if(b)showDetails(b.dataset.openRecord)};
$('deleteWorkoutRecord').onclick=async()=>{let id=$('deleteWorkoutRecord').dataset.deleteWorkout,w=data.workouts.find(x=>x.id===id);if(!w)return;data.workouts=data.workouts.filter(x=>x.id!==id);data.xp=Math.max(0,data.xp-25*(w.xpAwarded||1));await writeSave();$('workoutDetailDialog').close();renderHistory();renderHome()};
$('weightForm').onsubmit=async e=>{e.preventDefault();let date=$('weightDate').value||today(),w=Math.round(+$('weightInput').value*10)/10;if(!w||w<20||w>300)return alert('Enter a valid weight between 20 and 300 kg.');let i=data.weightLogs.findIndex(x=>x.date===date),item={date,weight:w};if(i>=0)data.weightLogs[i]=item;else data.weightLogs.push(item);data.weightLogs.sort((a,b)=>a.date.localeCompare(b.date));$('weightInput').value='';await writeSave();renderWeight();renderHome()};
$('openWeight').onclick=()=>{$('weightDialog').showModal();renderWeight()};$('closeWeight').onclick=()=>$('weightDialog').close();$('weightGoalForm').onsubmit=async e=>{e.preventDefault();let logs=(data.weightLogs||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)),last=logs.at(-1),mode=$('weightGoalMode').value,target=Math.round(+$('weightGoalTarget').value*10)/10;if(!last)return alert('먼저 현재 체중을 기록해 주세요.');if(!Number.isFinite(target)||target<20||target>300)return alert('목표 체중을 20~300kg 사이로 입력해 주세요.');if(mode==='bulk'&&target<=last.weight)return alert('벌크업 목표는 현재 체중보다 높게 설정해 주세요.');if(mode==='cut'&&target>=last.weight)return alert('커팅 목표는 현재 체중보다 낮게 설정해 주세요.');data.weightGoal={mode,target,startWeight:last.weight,startDate:today()};await writeSave();$('weightGoalDialog').close();renderWeight()};$('closeWeightGoal').onclick=()=>$('weightGoalDialog').close();$('achievementFilters').onclick=e=>{let b=e.target.closest('[data-achievement-filter]');if(!b)return;achievementFilter=b.dataset.achievementFilter;renderAchievements()};$('achievementCategory').onchange=renderAchievements;$('closeAchievementUnlock').onclick=()=>{$('achievementUnlockDialog').close();setTimeout(showNextAchievement,120)};$('closeLevelUp').onclick=()=>{$('levelUpDialog').close();setTimeout(showNextAchievement,120)};
$('dietCalendarPrev').onclick=()=>{dietCalMonth=new Date(dietCalMonth.getFullYear(),dietCalMonth.getMonth()-1,1);renderDietCalendar()};$('dietCalendarNext').onclick=()=>{dietCalMonth=new Date(dietCalMonth.getFullYear(),dietCalMonth.getMonth()+1,1);renderDietCalendar()};$('dietCalendarJump').onclick=()=>$('dietCalendarGrid').scrollIntoView({behavior:'smooth',block:'center'});$('workoutCalendarJump').onclick=()=>$('calendarGrid').scrollIntoView({behavior:'smooth',block:'center'});$('dietCalendarGrid').onclick=e=>{let day=e.target.closest('[data-diet-date]');if(!day)return;dietHistoryDate=day.dataset.dietDate;$('dietSelectedDate').value=dietHistoryDate;renderDiet()};

$('openFoodLibrary').onclick=openFoodLibrary;
$('closeFoodLibrary').onclick=()=>$('foodLibraryDialog').close();
$('foodLibrarySearch').addEventListener('input',renderFoodLibrary);
$('addFoodLibrary').onclick=()=>editFoodLibrary(null);
$('foodLibraryList').onclick=e=>{const b=e.target.closest('[data-edit-food]');if(b)editFoodLibrary(decodeURIComponent(b.dataset.editFood))};
$('foodLibraryBack').onclick=closeFoodLibraryEditor;
$('saveFoodLibrary').onclick=saveFoodLibraryEditor;
$('deleteFoodLibrary').onclick=deleteFoodLibraryEntry;

$('mealCards').addEventListener('input',e=>{let m=e.target.closest('input[id^="mealName"]');if(m){renderFoodSuggestions(+m.id.replace('mealName',''));return}let q=e.target.closest('input[id^="mealQuantity"]');if(q){let n=+q.id.replace('mealQuantity',''),base=currentMealBase(n);setMealMacros(n,base,q.value);updateMealCalculated(n);return}let b=e.target.closest('input[id^="mealBase"],input[id^="mealUnit"]');if(b){let n=+(b.id.match(/\d+$/)||[])[0];if(n){let base=currentMealBase(n);setMealMacros(n,base,$('mealQuantity'+n).value);}}});
$('mealCards').onclick=async e=>{let f=e.target.closest('[data-food-select]');if(f){let [n,i]=f.dataset.foodSelect.split(':').map(Number),box=$('foodSuggestions'+n),foods=JSON.parse(box.dataset.foods||'[]'),food=foods[i];if(food){$('mealName'+n).value=food.name;$('mealBaseAmount'+n).value=food.baseAmount||100;$('mealUnit'+n).value=food.unit||'g';$('mealBaseCal'+n).value=food.calories;$('mealBaseCarb'+n).value=food.carbs;$('mealBasePro'+n).value=food.protein;$('mealBaseFat'+n).value=food.fat;$('mealQuantity'+n).value=food.baseAmount||100;setMealMacros(n,food,$('mealQuantity'+n).value);updateMealCalculated(n);box.classList.add('hidden')}return}let t=e.target.closest('[data-meal-toggle]');if(t){$('mealContent'+t.dataset.mealToggle).classList.toggle('hidden');return}let s=e.target.closest('[data-save-meal]');if(s){let n=+s.dataset.saveMeal,name=$('mealName'+n).value.trim();if(!name)return alert('음식 이름을 입력해 주세요.');let base=currentMealBase(n),quantity=+$('mealQuantity'+n).value||0;if(!base.baseAmount||!base.unit||quantity<=0)return alert('기준량, 단위, 섭취량을 확인해 주세요.');let ratio=quantity/base.baseAmount,cal=(+base.calories||0)*ratio,carb=(+base.carbs||0)*ratio,pro=(+base.protein||0)*ratio,fat=(+base.fat||0)*ratio;data.foods??=[];data.foodLibraryHidden??=[];data.foodLibraryHidden=data.foodLibraryHidden.filter(x=>x!==name.toLowerCase());let idx=data.foods.findIndex(x=>x.name.trim().toLowerCase()===name.toLowerCase());let master={name,baseAmount:base.baseAmount,unit:base.unit,calories:base.calories,carbs:base.carbs,protein:base.protein,fat:base.fat};if(idx>=0)data.foods[idx]=master;else data.foods.push(master);const mealDate=dietHistoryDate||today();data.meals.push({id:uid(),date:mealDate,meal:n,name,quantity,unit:base.unit,baseAmount:base.baseAmount,baseCalories:base.calories,baseCarbs:base.carbs,baseProtein:base.protein,baseFat:base.fat,calories:cal,carbs:carb,protein:pro,fat});await rewardQuests();await claimWeeklyMissionRewards();renderDiet();renderHome();return}let d=e.target.closest('[data-delete-meal]');if(d){let target=data.meals.find(m=>m.id===d.dataset.deleteMeal),lastFoodInMeal=target&&data.meals.filter(m=>m.date===target.date&&+m.meal===+target.meal).length===1;data.meals=data.meals.filter(m=>m.id!==d.dataset.deleteMeal);await writeSave();renderDiet();renderHome()}};
document.addEventListener('click',async e=>{let edit=e.target.closest('[data-edit-meal]');if(edit){let m=data.meals.find(x=>x.id===edit.dataset.editMeal);if(!m)return;let qty=prompt('섭취량을 수정하세요 ('+(m.unit||'g')+')',String(m.quantity??m.baseAmount??100));if(qty===null)return;let q=Number(qty),base=Number(m.baseAmount)||100;if(!Number.isFinite(q)||q<=0||base<=0)return alert('올바른 섭취량을 입력해 주세요.');let ratio=q/base;m.quantity=q;m.calories=(+m.baseCalories||0)*ratio;m.carbs=(+m.baseCarbs||0)*ratio;m.protein=(+m.baseProtein||0)*ratio;m.fat=(+m.baseFat||0)*ratio;await writeSave();renderDiet();return}let b=e.target.closest('[data-delete-weight]');if(b){data.weightLogs=data.weightLogs.filter(x=>x.date!==b.dataset.deleteWeight);await writeSave();renderWeight();renderHome()}});
function updateRatioSum(){$('ratioSum').textContent='TOTAL '+((+$('ratioCarbs').value||0)+(+$('ratioProtein').value||0)+(+$('ratioFat').value||0)).toFixed(1)+'%'}
function syncMacros(){let c=Math.max(0,+$('goalCalories').value||0),rC=Math.max(0,+$('ratioCarbs').value||0),rP=Math.max(0,+$('ratioProtein').value||0),rF=Math.max(0,+$('ratioFat').value||0),sum=rC+rP+rF;if(c>0&&sum>0){$('gramsCarbs').value=(c*(rC/sum)/4).toFixed(1);$('gramsProtein').value=(c*(rP/sum)/4).toFixed(1);$('gramsFat').value=(c*(rF/sum)/9).toFixed(1)}updateRatioSum()}
$('dietSelectedDate').value=dietHistoryDate;$('openGoals').onclick=()=>{let g=goal();$('goalCalories').value=g.calories;$('gramsCarbs').value=(g.calories*g.carbsRatio/400).toFixed(1);$('gramsProtein').value=(g.calories*g.proteinRatio/400).toFixed(1);$('gramsFat').value=(g.calories*g.fatRatio/900).toFixed(1);$('ratioCarbs').value=g.carbsRatio;$('ratioProtein').value=g.proteinRatio;$('ratioFat').value=g.fatRatio;updateRatioSum();$('goalDialog').showModal()};
['ratioCarbs','ratioProtein','ratioFat'].forEach(id=>$(id).oninput=()=>syncMacros());$('goalCalories').oninput=()=>syncMacros();
$('goalForm').onsubmit=async e=>{e.preventDefault();syncMacros();let c=+$('goalCalories').value,r=+$('ratioCarbs').value+ +$('ratioProtein').value+ +$('ratioFat').value;if(c<=0)return alert('Enter macro grams to set a calorie target.');if(Math.abs(r-100)>.2)return alert('Macro ratio must total 100%. Adjust the ratio values.');let ratioTotal=(+$('ratioCarbs').value||0)+(+$('ratioProtein').value||0)+(+$('ratioFat').value||0),normalizedCarbs=+((+$('ratioCarbs').value||0)/ratioTotal*100).toFixed(1),normalizedProtein=+((+$('ratioProtein').value||0)/ratioTotal*100).toFixed(1),normalizedFat=+(100-normalizedCarbs-normalizedProtein).toFixed(1);$('ratioCarbs').value=normalizedCarbs.toFixed(1);$('ratioProtein').value=normalizedProtein.toFixed(1);$('ratioFat').value=normalizedFat.toFixed(1);syncMacros();data.nutritionGoal={...goal(),calories:c,mode:'grams',carbsRatio:normalizedCarbs,proteinRatio:normalizedProtein,fatRatio:normalizedFat,carbs:+$('gramsCarbs').value,protein:+$('gramsProtein').value,fat:+$('gramsFat').value};await writeSave();$('goalDialog').close();renderDiet()};
$('exportData').onclick=()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='life-rpg-backup-'+today()+'.json';a.click();URL.revokeObjectURL(url)};
$('importData').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!x||!Array.isArray(x.workouts)||!Array.isArray(x.meals))throw Error();data={...data,...x};data.workouts=normalizeWorkouts(data.workouts);await writeSave();renderHome();renderHistory();renderDiet();alert('Backup restored.')}catch{alert('Invalid backup file.')}e.target.value=''};
async function init(){db=await openDB();let saved=await readSave();if(saved){data={...data,...saved};data.workouts=normalizeWorkouts(data.workouts)}data.habits??=[];data.foods??=[];data.habitLogs??={};data.habitVersions??=[];data.rankHistory??=[];data.achievementUnlocks??=[];data.weightGoal??=null;ensureHabitVersions();data.highestRank??=rankForLevel(level()).name;$('todayLabel').textContent=new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}).toUpperCase();['weightDate','workoutDate','workoutHistoryDate','dietSelectedDate'].forEach(id=>$(id).value=today());dietHistoryDate=today();$('sets').innerHTML='';addSet();renderDraft();await rewardQuests(false);getWeeklyMissionSet();await claimWeeklyMissionRewards();renderHome();renderHistory();renderDiet();renderHabits();renderReport();$('exercise').dataset.selected='false';suppressLevelUp=false;if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{})}

document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('gesturechange',e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});

init().catch(e=>{console.error(e);alert('Unable to initialize local storage. Please use Safari or Chrome with site storage enabled.')});