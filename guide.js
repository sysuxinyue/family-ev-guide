(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)), cars=JSON.parse($('#data').textContent);
const yuan=n=>'¥'+Math.round(n).toLocaleString('zh-CN'), digits=n=>Math.round(n).toLocaleString('zh-CN');
function tax(n){const standard=n/1.13*.1;return Math.round(standard-Math.min(15000,standard/2))}
function total(c,now){const invoice=c.guide-(now?c.cut:0);return invoice+tax(invoice)+6500-(now?c.rebate:0)}
const modeText=$('#priceHint').textContent;
function mark(group,b){group.querySelectorAll('button').forEach(a=>a.setAttribute('aria-pressed',String(a===b)))}
$$('#priceMode button').forEach(b=>b.onclick=()=>{
 const now=b.dataset.mode==='now';mark($('#priceMode'),b);
 cars.forEach(c=>{$('[data-sum="'+c.id+'"]').textContent=(total(c,now)/1e4).toFixed(2)});
 $('#priceHint').textContent=now?modeText:'按当前指导价加购置税、保险上牌预留 6,500 元计算。用于评估活动结束后的预算余量，2027 年实际车价与补贴仍待公布。';
});
const dlg=$('#viewer');
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>$('#car-'+a.dataset.pick+' [data-photo="2"]').click()));
$$('.gallery').forEach(g=>{
 const photo=g.querySelector('.photo');
 g.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{photo.dataset.view=b.dataset.photo;mark(g.querySelector('.phototabs'),b);const credit=g.querySelector('small');const p=photo.querySelectorAll('img')[+b.dataset.photo];credit.textContent='图源 · '+(+b.dataset.photo<2?credit.dataset.origin:p.alt.split(' · ').slice(1).join(' · '))});
 photo.onclick=()=>{
  const pic=photo.querySelectorAll('img')[Number(photo.dataset.view)];
  dlg.querySelector('img').src=pic.src;dlg.querySelector('img').alt=pic.alt;
  $('#caption').textContent=pic.alt+(+photo.dataset.view>1?'':'　/　'+g.querySelector('small').textContent+'　·　车系示意');
  if(!dlg.open)dlg.showModal();
 };
});
$('#closePic').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const ratio=$('#ratio');
function energy(){const rate=Number(ratio.value)/100;$('#ratioOut').textContent=ratio.value+'%';
 cars.forEach(c=>{
 const d=Math.floor(c.km*rate*.85+1e-7), out=$('[data-cover="'+c.id+'"]');
 $('[data-distance="'+c.id+'"]').textContent=d;out.classList.toggle('stop',d<400);
 out.textContent=d<400?'还差 '+(400-d)+' km':'余量 '+(d-400)+' km';
 })}
ratio.oninput=energy;energy();
const model=$('#model'), invoice=$('#invoice'),insurance=$('#insurance'), extras=$('#extras'),back=$('#cashback');
const tips={
 r:"先按指导价。12 月官网列前排双零重力赠送，务必确认明年提车保留。选装自费在下方试算。",
 w:"按深圳科发店列出的直减 2 万元模拟。问清全款、首购和跨年交车条件。",
 j:"按观澜大道店 12 月 20 日的优惠模拟，核实首购全款是否能减 8,000 元。",
 h:"按 37 度增程四驱 Max，未减礼包或选装基金。可单选副驾零重力试算。",

 n:'澎程 N70 Max 按指导价，未扣指定现车保险补贴。若选择免息，不要同时填互斥的保补。',
 p:'澎程 N70 Pro 按指导价，不含置换补贴。双零重力可用座椅选项试算，如有折扣请直接改含选装开票价。',
 a:'按 602 公里纯电 Max 试算，主副驾零重力均为选装。选装价来自配置库，需核实组合条件。',
 f:'按 755 后驱闪充版试算。首购不计置换，未加四驱或其他选装包。',
 m:'按 643 公里标准版试算。仅当销售确认可享 6,000 元保补且你没有选互斥金融方案时，再填入另返。',
 z:'示例按尾款减 5,000 元，保险另返 6,000 元。若补贴已从车价中扣除，把另返金额改成 0。',
 i:'示例含现金减免 1 万元，需深圳订单确认。别把车色优惠再计作现金。',
 b:'按 710KM 卓越型基础配置试算。免费充电和免息不计入车价优惠。',
 x:'示例含 1 万元现金减免，不含 4,000 元后排娱乐屏等付费项目。',
 l:'整车购买含电池。免费换电券不折算为现金。',g:'按指导价试算。至高 8,000 元需核实该版本适用金额。'};
const val=el=>Math.max(Number(el.min),Math.min(Number(el.max),Number(el.value)||0));
function calculate(){
 let p=val(invoice),t=tax(p),gross=p+t+val(insurance)+val(extras),n=gross-val(back),valid=p>0&&n>=0&&[invoice,insurance,extras,back].every(el=>el.value!==''&&+el.value===val(el));
 $('#allIn').textContent=valid?yuan(n):'请核对金额'; $('#gross').textContent=valid?yuan(gross):'—';
 $('#tax').textContent=valid?yuan(t):'—';$('#left').textContent=valid?((n>270000?'超出上限 ':'距上限余 ')+digits(Math.abs(n-270000))+' 元'):'开票价须大于零，金额请填在有效范围内';
 $('#left').classList.toggle('over',!valid||n>270000);
 $('#delta').textContent=valid?(n===250000?'持平':(n>250000?'高 ':'低 ')+digits(Math.abs(n-250000))+' 元'):'—';
 calcLoan();
}
const seatSel=$('#seatpack');
function packageOptions(key,now){
 const data=key==='r'?[[0,now?'标配或确认赠送双零重力':'标配座椅'],[20000,'自费双零重力 + 20,000 元'],[10000,'自费单张零重力 + 10,000 元']]:['p','n'].includes(key)?[[0,'标配前排座椅'],[18000,'前排双零重力 + 18,000 元（配置表）']]:['h','a'].includes(key)?[[0,'标配主副驾 12 向电调'],[6000,'副驾零重力 + 6,000 元'],[10000,'主驾零重力 + 10,000 元'],[16000,'双零重力试算 + 16,000 元']]:key==='m'?[[0,'基础版座椅'],[7000,now?'科技舒享套装 + 7,000 元':'按 12 月套装价模拟 + 7,000 元']]:key==='z'?[[0,now?'未加价或确认赠送':'不加座椅包'],[16000,'双零重力 + 16,000 元']]:key==='x'?[[0,'标配前排 10 点按摩'],...(now?[[5000,'AI 座椅套装 + 5,000 元']]:[]),[20000,'AI 座椅套装 + 20,000 元']]:[]
 $('#packwrap').hidden=!data.length
 seatSel.replaceChildren(...data.map(([value,label])=>new Option(label,value)))
 seatSel.dataset.current=0
}
seatSel.onchange=()=>{
 invoice.value=Number(invoice.value)-Number(seatSel.dataset.current)+Number(seatSel.value);
 seatSel.dataset.current=seatSel.value;$('#tip').textContent='已把座椅选装费加进上方开票价并重算购置税。请勿再填入票外费用。';calculate()
}
$$('[data-pkg]').forEach(a=>a.onclick=()=>{model.value=a.dataset.pkg;prefill(true);seatSel.selectedIndex=1;seatSel.onchange()})
function prefill(now){
 packageOptions(model.value,now);
 const c=model.value==='p'?{id:'p',guide:209900,cut:0,rebate:0}:cars.find(item=>item.id===model.value);invoice.value=c.guide-(now?c.cut:0);insurance.value=6500;extras.value=0;back.value=now?c.rebate:0;
 mark($('#calcMode'),$('#calcMode [data-mode="'+(now?'now':'base')+'"]'));$('#tip').textContent=now?tips[c.id]:'按当前指导价重算，未假定明年继续提供 12 月活动。';calculate()
}
model.onchange=()=>prefill(!$('#calcMode [data-mode="base"][aria-pressed="true"]'));
$$('#calcMode button').forEach(b=>b.onclick=()=>prefill(b.dataset.mode==='now'));
[insurance,invoice,extras,back].forEach(el=>el.oninput=()=>{if(el===invoice){seatSel.dataset.current='0';seatSel.selectedIndex=0;if(seatSel.options.length)seatSel.options[0].textContent='按手填开票价，不再加费'}mark($('#calcMode'),null);$('#tip').textContent='按你的输入试算。若销售报价已经扣减某项优惠，不要在另返补贴里重复填写。';calculate()});
function calcLoan(){
 const p=$('#principal'),m=$('#months'),f=$('#fees'),out=$('#monthly');
 if([p,m,f].some(el=>el.value===''||+el.value!==val(el))||!Number.isInteger(+m.value)||+p.value>val(invoice)){out.textContent='请核对期数及金额，贷款本金不应超过开票价。';return}
 out.textContent='月供约 '+yuan(+p.value/+m.value)+'，还本合计 '+yuan(+p.value)+'。'+(+f.value===0?'按此假设与全款同价。':'比全款多支出 '+yuan(+f.value)+'。');
}
$$('.loanform input').forEach(x=>x.oninput=calcLoan);prefill(true);
const checks=$$('.todo input[type="checkbox"]'),trial=$('#trial-model'),saveNote=$('#trial-save');
const baseKey='szCarFamily202612', sessionCopies=new Map();
const activeKey=()=>baseKey+(trial.value?'/'+trial.value:'');
let works=true;
function readItem(key){
 if(sessionCopies.has(key)) return sessionCopies.get(key);
 try{return localStorage.getItem(key)}catch{works=false;return null}
}
function saveItem(key,data){
 sessionCopies.set(key,data);
 try{localStorage.setItem(key,data)}catch{works=false}
}
function progress(){
 $('#progress').textContent=checks.filter(x=>x.checked).length+' / '+checks.length;
 $('#reset').textContent=trial.value?'清空本车勾选':'清空通用勾选';
 $('#reset').disabled=!checks.some(x=>x.checked);
 saveNote.textContent=works?'选择车型后可分别勾选。记录只保存在当前浏览器里。':'浏览器已关闭本地存储，勾选记录仅在此页面打开期间有效。';
}
function readChecks(){
 let stored=[];
 try{const data=JSON.parse(readItem(activeKey())||'[]');if(Array.isArray(data))stored=data}catch{}
 checks.forEach(x=>x.checked=stored[Number(x.value)]===true);
 progress();
}
function writeChecks(){
 const flags=[]; checks.forEach(x=>flags[Number(x.value)]=x.checked);
 saveItem(activeKey(),JSON.stringify(flags));progress();
}
const lastCar=readItem(baseKey+'/active');
if(lastCar&&[...trial.options].some(o=>o.value===lastCar))trial.value=lastCar;
checks.forEach(x=>x.onchange=writeChecks);
trial.onchange=()=>{saveItem(baseKey+'/active',trial.value);readChecks()};
$('#reset').onclick=()=>{checks.forEach(x=>x.checked=false);writeChecks()};
readChecks();
$$('.fullshot').forEach(btn=>btn.onclick=()=>{
 const image=btn.querySelector('img'), large=dlg.querySelector('img');
 large.src=image.src;large.alt=image.alt;$('#caption').textContent=image.alt;
 if(!dlg.open)dlg.showModal();
});
$('#copy').onclick=async()=>{
 const src=$('#message'),b=$('#copy');let success=false;
 try{await navigator.clipboard.writeText(src.textContent);success=true}catch{
 const range=document.createRange();range.selectNodeContents(src);const s=getSelection();s.removeAllRanges();s.addRange(range);
 try{success=document.execCommand('copy');if(success)s.removeAllRanges()}catch{}
 }
 b.textContent=success?'已复制':'已选中，请复制';setTimeout(()=>b.textContent='复制话术',3500);
};
$('#print').onclick=()=>window.print();
})();
;
(()=>{
 const el=id=>document.getElementById(id),units=el('scunits'),stars=el('scstars'),volume=el('scqty'),host=el('sclist')
 const all=Array.from(host.children,node=>({node,t:JSON.parse(node.dataset.factors),name:node.querySelector('a').firstChild.textContent}))
 const tenth=x=>Math.floor(x*10+.500000001)
 function update(){
  const s=+units.value,p=+stars.value,h=100-s-p
  el('schome').textContent=h
  el('scunitsOut').textContent=s
  el('scstarsOut').textContent=p
  const def=s===8&&p===12&&volume.checked
  for(const entry of all){
   const {t,node}=entry
   const f=tenth(t.home*h/100),v=tenth(t.sales*s),r=tenth(p*(volume.checked ? .75*t.rating+.25*t.sample:t.rating))
   entry.total=f+v+r
   for(const [cls,val]of [['base',f],['sales',v],['op',r],['total',entry.total]])node.querySelector('.sc'+cls).textContent=(val/10).toFixed(1)
  }
  all.sort((a,b)=>b.total-a.total||a.t.tie-b.t.tie)
  all.forEach(({node,t},i)=>{
   node.querySelector('.scord').textContent=String(i+1).padStart(2,'0')
   host.appendChild(node)
  })
  el('scresult').textContent=(def?'默认排名':'试算排名')+'　'+all.slice(0,3).map(e=>e.name).join('　›　')
  el('scqty').parentElement.querySelector('small').textContent=!p?'当前不计口碑分':volume.checked?'占口碑的 ¼，另 ¾ 看满意度':'口碑分全部看调整后的满意度'
 }
 for(const input of [units,stars,volume])input.addEventListener('input',update)
 el('screset').addEventListener('click',()=>{units.value=8;stars.value=12;volume.checked=true;update()})
 let saved
 window.addEventListener('beforeprint',()=>{
   if(!saved)saved=[units.value,stars.value,volume.checked]
   units.value=8;stars.value=12;volume.checked=true;update()
 })
 window.addEventListener('afterprint',()=>{
   if(!saved)return
   units.value=saved[0];stars.value=saved[1];volume.checked=saved[2];saved=null;update()
 })
 update()
})()
;
(()=>{
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 const root=$('#paints'),dialog=$('#paintview'),large=dialog.querySelector('img');
 const ids=['常规免费','限时免费','赠色待核','套件待核','选装 7,000 元','选装 3,000 元'];
 let items=[],idx=0;
 function draw(i){
  idx=(i+items.length)%items.length;
  const tile=items[idx],pic=tile.querySelector('img');
  large.src=pic.src; large.alt=pic.alt;
  $('#pname').textContent=tile.closest('.paintcar').dataset.model+' · '+tile.dataset.name;
  $('#pstate').textContent=ids[+tile.dataset.type]+(tile.dataset.choice==='1'?' · 首选':'')+'　'+(idx+1)+' / '+items.length;
  $('#pcredit').href=tile.dataset.url;$('#pcredit').textContent=tile.dataset.credit+' ';
  $('#pprev').disabled=$('#pnext').disabled=items.length<2;
 }
 $$('.paintpic').forEach(b=>b.onclick=()=>{
  items=Array.from(b.closest('.pgrid').querySelectorAll('button')).filter(x=>!x.hidden);
  draw(items.indexOf(b));dialog.showModal();
 });
 $('#pprev').onclick=()=>draw(idx-1);$('#pnext').onclick=()=>draw(idx+1);
 $('#pclose').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();draw(idx+(e.key==='ArrowLeft'?-1:1))}});
 let touch;large.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
 large.addEventListener('touchend',e=>{if(!touch)return;let end=e.changedTouches[0],dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY; touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6)draw(idx+(dx>0?-1:1))},{passive:true});
 dialog.addEventListener('close',()=>large.removeAttribute('src'))
})();
;
(()=>{
 const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>Array.from(p.querySelectorAll(s));
 const area=$('#interiors'),groups=$$('.trgroup'),dlg=$('#trimzoom'),hero=$('#trimzoom img');
 const setPressed=(bar,attr,value)=>$$('button',bar).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===String(value))));
 function setrow(g,x){g.dataset.row=x;setPressed($('.trrow',g),'rowto',x)}
 function sync(){}
 for(const g of groups){
   let key=g.dataset.which;
   const ext=$('.exphoto',g);
   ext.src=$('#paint-'+key+' .paintpic[data-choice="1"] img').src;
   $$('.trrow button',g).forEach(b=>b.onclick=()=>{setrow(g,b.dataset.rowto);sync()})
 }
 let group,options,which,exterior,row;
 function draw(){
   const btn=exterior?$('.exterior',group):options[which];
   const pic=exterior?$('img',btn):$('.seat-'+row,btn);
   hero.src=pic.src;hero.alt=pic.alt;
   $('#tztitle').textContent=group.dataset.model+' · '+btn.dataset.title+'　'+(exterior?'车漆':(row?'后排':'前排'));
   $('#tzmeta').textContent=btn.dataset.fee+(exterior?'':' · '+(which+1)+' / '+options.length+' · '+btn.dataset.credit);
   const src=$('#tzsource');src.href=exterior?btn.dataset.photoUrl:pic.dataset.full;
   src.textContent=exterior?btn.dataset.credit+' ':'汽车之家实拍 ';
   $('#tzrow').hidden=exterior;
   $('#tzrow').textContent=row?'看前排':'看后排';
   $('#tzpaint').textContent=exterior?'回到内饰':'看推荐车漆';
   $('#tzprev').disabled=$('#tznext').disabled=exterior;
 }
 function shift(n){if(!exterior){which=(which+n+options.length)%options.length;draw()}}
 $$('.trpic').forEach(b=>b.onclick=()=>{
   group=b.closest('.trgroup');options=$$('.trpic:not(.exterior)',group).filter(x=>!x.hidden);
   exterior=b.classList.contains('exterior');which=Math.max(0,options.indexOf(b));row=Number(group.dataset.row);
   draw();dlg.showModal()
 });
 $('#tzprev').onclick=()=>shift(-1);$('#tznext').onclick=()=>shift(1);
 $('#tzpaint').onclick=()=>{exterior=!exterior;draw()};
 $('#tzrow').onclick=()=>{row=1-row;setrow(group,row);sync();draw()};
 $('#tzclose').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
 dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}});
 dlg.addEventListener('close',()=>hero.removeAttribute('src'));
 let touch;hero.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
 hero.addEventListener('touchend',e=>{if(!touch)return;const end=e.changedTouches[0],dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)shift(dx>0?-1:1)},{passive:true})
})();
;
(()=>{
 const list=document.querySelector('#vrows'), ctl=document.querySelector('#vsort')
 const rows=[...list.children]
 for(const btn of ctl.querySelectorAll('button'))btn.addEventListener('click',()=>{
  for(const b of ctl.querySelectorAll('button'))b.setAttribute('aria-pressed',String(btn===b))
  const attr=btn.dataset.by
  const byRank=(x,y)=>Number(x.dataset.original)-Number(y.dataset.original)
  rows.sort(attr==='original'?byRank:(x,y)=>Number(y.dataset[attr])-Number(x.dataset[attr])||byRank(x,y))
  list.append(...rows)
  document.querySelector('#vstatus').textContent=attr==='original'?'已恢复推荐顺序':'已按'+btn.textContent+'从高到低排列'
 })
})()
;
(()=>{
 const el=id=>document.getElementById(id), all=(s,p=document)=>Array.from(p.querySelectorAll(s)), one=(s,p=document)=>p.querySelector(s)
 const choose=el('carswitch'), radios=all('.car'), panels=all('.comparepanel')
 let chosen='i', collection=false, likes=new Set()
 try{likes=new Set(JSON.parse(localStorage.getItem('bay-favorites')||'[]'))}catch{}
 const f=el('favoriteonly')
 let fuel='all'
 for(const b of all('[data-modef]'))b.onclick=()=>{fuel=b.dataset.modef;collection=false;renderFavorites()}
 const commute=el('commute')
 function refreshWeek(){
  const daily=+commute.value,total=5*daily
  el('commutevalue').textContent=daily
  el('weekvalue').textContent='五天共 '+total+' 公里'
  for(const box of all('[data-routekm]')){
   const d=Math.floor(Number(box.dataset.routekm)*.42+1e-7),delta=d-total
   one('b',box).textContent=d+' km'
   one('small',box).textContent=delta>=0?'还余 '+delta+' 公里':'还差 '+(-delta)+' 公里'
   box.classList.toggle('low',delta<0)
  }
 }
 commute.oninput=refreshWeek;refreshWeek()
 function renderFavorites(){
  all('.myheart').forEach(b=>{const active=likes.has(b.dataset.fav);b.setAttribute('aria-pressed',active);b.title=active?'取消心选':'加入心选'})
  one('b',f).textContent=likes.size
  f.setAttribute('aria-pressed',collection)
  all('.journal').forEach(v=>v.hidden=collection?!likes.has(v.dataset.modelkey):(fuel!=='all'&&v.dataset.fuel!==fuel))
  el('threeinfo').hidden=collection||fuel!=='all'
  el('drivefilter').hidden=collection
  all('[data-modef]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modef===fuel)))
  el('jstore').hidden=!collection
  for(const row of all('.journeys'))row.hidden=!one('.journal:not([hidden])',row)
  el('jstore').innerHTML=(likes.size?'这台设备上收藏了 '+likes.size+' 款车。':'点照片上的爱心，留下你想试的车。心选只保存在当前浏览器。')+' <button type="button">查看全部车型</button>'
  one('button',el('jstore')).onclick=()=>{collection=false;fuel='all';renderFavorites()}
  one('#list h2').textContent=collection?'一起去试的车':fuel==='ext'?'五款增程，先选哪一辆？':fuel==='bev'?'九款纯电，按推荐分看':'先一起看看这三辆'
 }
 for(const b of all('.myheart'))b.onclick=()=>{
  const k=b.dataset.fav;likes.has(k)?likes.delete(k):likes.add(k)
  try{localStorage.setItem('bay-favorites',JSON.stringify([...likes]))}catch{}
  renderFavorites()
 }
 f.onclick=()=>{collection=!collection;renderFavorites();location.hash='list';el('list').scrollIntoView()}
 renderFavorites()
 all('.freecolors').forEach(b=>b.onclick=()=>{
  const state=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',state)
  const panel=b.closest('.looks'),opts=all('.paintpic',panel)
  for(const item of opts)item.hidden=state&&item.dataset.type!=='0'
  all('.trpic',panel).forEach(item=>item.hidden=state&&item.dataset.fee!=='常规免费')
  const ext=one('.trpic.exterior',panel)
  if(ext)all('.trpair',panel).forEach(v=>v.hidden=ext.hidden)
  one('.pgrid',panel).style.setProperty('--displaycols',Math.min(['paint-n','paint-r','paint-j'].includes(panel.id)?3:4,opts.filter(x=>!x.hidden).length))
  b.textContent=state?'显示所有配色':'只看常规免费色'
 })
 all('[data-quote]').forEach(b=>b.onclick=()=>{el('model').value=b.dataset.quote;el('model').dispatchEvent(new Event('change'))})
 let active='front', cmp='seats'
 function route(hash,go){
  let id=hash.slice(1)||'top',key=id.match(/^(car|front|paint|trim|cell|voice|deal|v)-([ifzblmagnxrjhw])$/)
  if(key){
   chosen=key[2];active=({car:'front',trim:'paint',v:'deal'})[key[1]]||key[1]
  }
  choose.value=chosen
  for(const c of radios){
   c.hidden=c.dataset.id!==chosen
   for(const p of all('.modelpanel',c))p.hidden=p.id!==active+'-'+chosen
   for(const b of all('.localjump',c))b.setAttribute('aria-current',String(b.hash==='#'+active+'-'+chosen))
  }
  if(panels.some(m=>m.id===id))cmp=id
  if(id==='voice-table')cmp='market'
  for(const p of panels)p.hidden=p.id!==cmp
  for(const a of all('.comparenav a'))a.setAttribute('aria-current',String(a.hash==='#'+cmp))
  if(id==='policy')el('policy').open=true
  if(id==='list'&&go==='manual'){collection=false;renderFavorites()}
  if(!go)return
  let target=el(id)
  if(key&&key[1]==='car')target=el('cars')
  else if(panels.some(m=>m.id===id))target=el('compare')
  else if(key&&!['v','trim'].includes(key[1]))target=one('.carjump',el('car-'+chosen))
  if(target)target.scrollIntoView({behavior:'instant',block:'start'})
 }
 function follow(hash){
  if(location.hash!==hash){try{history.pushState(null,'',hash)}catch{location.hash=hash}}
  route(hash,'manual')
 }
 all('.sameview').forEach(v=>v.onchange=()=>{const k=v.value;v.value=chosen;follow('#'+active+'-'+k)})
 choose.onchange=()=>{const k=choose.value;follow('#car-'+k)}
 for(const a of all('a[href^="#"]'))a.addEventListener('click',ev=>{
   if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return
   ev.preventDefault()
   follow(a.hash)
 })
 window.addEventListener('popstate',()=>route(location.hash,true))
 window.addEventListener('hashchange',()=>route(location.hash,true))
 route(location.hash,!!location.hash)
 window.addEventListener('load',()=>{if(location.hash)route(location.hash,true)},{once:true})
 window.addEventListener('beforeprint',()=>{all('img[loading=lazy]').forEach(x=>x.loading='eager')})
})()
;
(()=>{
 const cover=document.querySelector('.drivecover'), head=document.querySelector('.whead')
 const frames=[...cover.querySelectorAll('.panorama')], links=[...cover.querySelectorAll('.captioncar a')]
 let index=0, touch=null
 function show(delta){
  index=(index+delta+frames.length)%frames.length
  frames.forEach((el,n)=>{
   el.classList.toggle('active',n===index)
   el.setAttribute('aria-hidden',String(n!==index))
   links[n].hidden=n!==index
  })
  cover.dataset.scene=frames[index].dataset.key
  document.getElementById('slideno').textContent=String(index+1).padStart(2,'0')
 }
 cover.querySelector('.backscene').onclick=()=>show(-1)
 cover.querySelector('.nextscene').onclick=()=>show(1)
 cover.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}
 })
 cover.addEventListener('touchstart',e=>{touch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true})
 cover.addEventListener('touchcancel',()=>touch=null)
 cover.addEventListener('touchend',e=>{
  if(!touch)return
  let dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null
  if(Math.abs(dx)>50&&Math.abs(dx)>1.6*Math.abs(dy))show(dx<0?1:-1)
 },{passive:true})
 const scrollStyle=()=>head.classList.toggle('paperhead',window.scrollY>38)
 window.addEventListener('scroll',scrollStyle,{passive:true});window.addEventListener('pageshow',scrollStyle)
 scrollStyle()
})()
