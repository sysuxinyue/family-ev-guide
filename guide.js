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
// Chapter links retain the published fragments. The full report uses the very same elements.
 const chapters=all('.mainbook > section'), brief=el('brief'), page=document.body
 const costRows=all('#five details.bdisclose')
 one('.bbutton',brief).addEventListener('click',ev=>{
  if(!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey&&!ev.altKey)one('#car-i [data-photo="3"]').click()
 })
 one('.bsecond>a',brief).addEventListener('click',()=>{fuel='all'})
 let chapter=null, savedOpen=[]
 function showChapter(id,go){
  const target=el(id), current=target?.closest('.mainbook > section')
  const next=id==='report'?'report':current?.id||'brief'
  if(chapter!==next){
   if(chapter==='report')costRows.forEach((row,i)=>row.open=savedOpen[i])
   if(next==='report'){
    savedOpen=costRows.map(row=>row.open)
    costRows.forEach(row=>row.open=true)
   }
   if(next==='brief')delete page.dataset.chapter
   else page.dataset.chapter=next
   chapter=next
   for(const s of chapters)s.classList.toggle('bactive',s===brief?next==='brief':next==='report'||next===s.id)
   one('.whead').classList.toggle('paperhead',next!=='brief'||(window.scrollY>38&&id!=='top'))
   for(const a of all('.whead nav a')){
    const key=({cost:'five',alternatives:'list'})[next]||next
    if(a.hash==='#'+key)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
   }
   page.classList.add('has-chapters')
  }
  if(target){
   for(let host=target;host&&host!==page;host=host.parentElement){
    if(host.tagName==='DETAILS')host.open=true
   }
  }
 }
 window.addEventListener('beforeprint',()=>{
  for(const box of [...costRows,one('.breason')]){
   if(!box.open){box.dataset.autoprint='';box.open=true}
  }
 })
 window.addEventListener('afterprint',()=>{
  for(const box of all('[data-autoprint]')){box.open=false;delete box.dataset.autoprint}
 })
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
  showChapter(id,go)
  if(id==='list'&&go==='manual'){collection=false;renderFavorites()}
  if(!go)return
  let target=el(id)
  if(key&&key[1]==='car')target=el('cars')
  else if(panels.some(m=>m.id===id))target=el('compare')
  else if(key&&!['v','trim'].includes(key[1]))target=one('.carjump',el('car-'+chosen))
  if(target?.parentElement?.matches('details.bdisclose'))target=target.parentElement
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
 const scrollStyle=()=>head.classList.toggle('paperhead',!!document.body.dataset.chapter||window.scrollY>38)
 window.addEventListener('scroll',scrollStyle,{passive:true});window.addEventListener('pageshow',scrollStyle)
 scrollStyle()
})()

;(()=>{
/* TCO in yuan. City and road duty are mutually exclusive. Modelled consumption is at the battery. */
const fiveCars = {
 i:{short:'理想 i6',name:'理想 i6',trim:'两驱标准版',pic:'photos/947c661ca123ca.webp',s:96,city:16,road:20,oil:0,guide:249800,cut:10000,pack:0,tire:4400,grade:0},
 r:{short:'理想 L6',name:'理想 L6',trim:'Ultra 四驱',pic:'photos/erev-lwhitei11.webp',s:51,city:20,road:23,oil:7.1,guide:249800,cut:0,pack:20000,tire:4400,grade:95},
 n:{short:'澎程 N70 Max',name:'小米澎程 N70',trim:'Max 四驱',pic:'photos/n70-max.webp',s:76,city:20,road:22,oil:6.1,guide:239900,cut:0,pack:18000,tire:4000,grade:92},
 p:{short:'澎程 N70 Pro',name:'小米澎程 N70',trim:'Pro 前驱',pic:'photos/n70-pro.webp',s:52,city:19,road:22,oil:5.7,guide:209900,cut:0,pack:18000,tire:4000,grade:92}
};
const fiveKeys=['i','r','n'];
function fiveParams(o,key){
 const id=key==='n'?o.version:key, c=fiveCars[id], off=o.offer==='now';
 const seatCost=o.lounge && !(id==='r'&&off)?c.pack:0;
 const invoice=c.guide-(off?c.cut:0)+seatCost+o[key+'adj'];
 return {...c,id,key,invoice,seatCost,value:o[key+'res'],first:o[key+'first'],renew:o[key+'renew'],extra:o[key+'extra'],tire:o[key+'tire'],city:o[key+'city'],road:o[key+'road'],oil:o[key+'oil']||0};
}
function fiveModel(o){
 const cityKm=o.commute*o.days+o.local*12, tripKm=o.leg*2*o.trips;
 const year=cityKm+tripKm, distance=5*year, efficiency=1-o.loss/100;
 const parking=60*o.park, toll=tripKm*5*o.toll, daily=60*o.other;
 const cars=fiveKeys.map(k=>{
  const c=fiveParams(o,k), electric=k==='i', battery=c.s*o.capacity/100;
  const cityRange=battery*.60*100/c.city;
  const cityDemand=Math.ceil(cityKm/cityRange-1e-9)||0;
  const visits=electric?cityDemand:Math.min(cityDemand,o.visits);
  const cityE=Math.min(cityKm,visits*cityRange),cityGas=Math.max(0,cityKm-cityE);
  const tripRange=battery*(o.soc-15)/c.road;
  const localTripEV=(o.dest==='yes'?2*Math.min(o.leg,tripRange):Math.min(2*o.leg,tripRange))*o.trips;
  const tripE=electric?tripKm:localTripEV;
  const tripGas=tripKm-tripE;
  const cityKWh=(cityE*c.city+localTripEV*c.road)/100/efficiency;
  const roadKWh=(tripE-localTripEV)*c.road/100/efficiency;
  const petrolKm=cityGas+tripGas, litres=(cityGas+tripGas*(1+o.fuelExtra/100))*c.oil/100;
  const evRatio=year?(cityE+tripE)/year:1;
  const electricBill=5*(cityKWh*o.cityRate+roadKWh*o.roadRate);
  const gasBill=5*litres*(c.grade===95?o.g95:o.g92);
  const chargeFees=5*visits*o.stopFee;
  const insurance=c.first+4*c.renew;
  const wheel=distance/50000*c.tire;
  const check=Math.max(5,Math.floor(distance/20000)),fluid=Math.max(1,Math.floor(distance/80000));
  const plugs=Math.floor(petrolKm*5/40000);
  const engineVisits=k==='i'?0:k==='r'?Math.max(5,Math.floor(petrolKm*5/10000)):1+Math.max(1,Math.floor(petrolKm*4/30000));
  const baseline=k==='i'?400*check+600*fluid:k==='r'?400*check+800*fluid+800*engineVisits+150*Math.floor(engineVisits/2)+500*plugs:1414+3540+800+800*(check-5)+900*Math.max(0,engineVisits-2)+500*plugs;
  const service=Math.max(0,baseline+c.extra);
  const basicTax=c.invoice/1.13*.1, tax=Math.round(basicTax-Math.min(15000,basicTax/2));
  const upfront=c.invoice+tax+500+c.first;
  const energy=electricBill+gasBill;
  const roadExtra=Math.max(0,o.leg-tripRange);
  const running=energy+chargeFees+insurance+service+wheel+parking+toll+daily;
  const spend=upfront+running-c.first;
  const resale=c.guide*c.value/100;
  const net=spend-resale;
  return {...c,cityRange,tripRange,cityE,cityGas,tripE,tripGas,cityKWh,roadKWh,litres,visits,cityDemand,evRatio,petrolKm,electricBill,gasBill,chargeFees,insurance,wheel,engineVisits,baseline,service,tax,upfront,energy,roadExtra,running,spend,resale,net,parking,toll,daily};
 });
 const sorted=cars.slice().sort((a,b)=>a.net-b.net);
 return {year,cityKm,tripKm,distance,cars,sorted};
}
const defaults={"commute":20,"days":240,"local":250,"leg":400,"trips":3,"visits":52,"soc":90,"dest":"yes","version":"n","offer":"now","lounge":false,"park":250,"toll":0.5,"other":50,"cityRate":1.2,"roadRate":1.8,"loss":6,"capacity":100,"g95":8.71,"g92":8.04,"fuelExtra":15,"stopFee":0};
const root=document.getElementById('five'), at=s=>root.querySelector('#f'+s);
const mount=(id,s)=>at(id).innerHTML=s;
const fmt=n=>Math.round(n).toLocaleString('zh-CN'), wan=n=>(n/10000).toFixed(2), pct=n=>Math.round(100*n)+'%';
const carDefault=c=>({adj:0,first:6000,renew:5000,extra:0,tire:c.tire,city:c.city,road:c.road,oil:c.oil,res:35});
const setCar=(o,k,car)=>{for(const [s,v] of Object.entries(carDefault(car)))o[k+s]=v};
for(const k of fiveKeys)setCar(defaults,k,fiveCars[k]);
let o={...defaults};
function field(key,title,low,high,step=1){
 const opts=Array.isArray(low);
 const input=opts?'<select data-f="'+key+'">'+low.map(([v,s])=>'<option value="'+v+'">'+s+'</option>').join('')+'</select>':'<input type="number" inputmode="'+(low<0?'text':step<1?'decimal':'numeric')+'" required data-f="'+key+'" min="'+low+'" max="'+high+'" step="'+step+'">';
 return '<label><span>'+title+'</span>'+input+'</label>';
}
const inputs=(id,arr)=>mount(id,arr.map(args=>field(...args)).join(''));
inputs('basic',[
 ['commute','通勤往返 · 公里/天',0,150],['local','每月其他市区里程 · 公里',0,2500],
 ['trips','每年长途往返 · 趟',0,60],['cityRate','市区每度电含服务费 · 元',0,6,0.01],
 ['visits','增程车市区充电频率上限',[[10000,'按需充电'],[52,'每周一次'],[26,'每两周一次'],[12,'每月一次'],[0,'市区只用油']]],
 ['offer','下单条件',[['now','2026 年 12 月权益'],['base','无优惠，按指导价']]],
 ['version','澎程 N70 版本',[['n','Max 四驱 · 76 度'],['p','Pro 前驱 · 52 度']]],
 ['lounge','主副驾座椅',[[false,'标配及所含赠送'],[true,'都要双零重力']]]
]);
inputs('more',[
 ['days','每年通勤天数',0,365],['leg','长途单程 · 公里',1,1500],['soc','出发电量 · %',20,100],
 ['dest','返程前能否充回出发电量',[['yes','能，按市区电价'],['no','不能，途中补能']]],
 ['roadRate','高速每度电含服务费 · 元',0,6,0.01],['stopFee','每次市区补电另付停车 · 元',0,100,.5],
 ['g95','95 号汽油 · 元/升',1,30,.01],['g92','92 号汽油 · 元/升',1,30,.01],
 ['loss','充电损失率 · %',0,30],['capacity','平均可用容量占标称 · %',60,100],['fuelExtra','高速油耗上浮 · %',0,100],
 ['toll','高速通行 · 元/公里',0,3,.01],['park','每月固定停车 · 元',0,5000],['other','每月洗车等 · 元',0,3000]
]);
mount('custom',fiveKeys.map(k=>'<h4 id="fcname'+k+'"></h4><div class="finputs">'+[
 ['adj','车价调整 · 元',-120000,120000],['first','首年保险 · 元',0,30000],['renew','续保每年 · 元',0,30000],
 ['res','卖车价占原指导价 · %',0,90,.1],['extra','五年保养调整 · 元',-50000,50000],['tire','一套轮胎 · 元',0,30000],
 ['city','市区电耗 · 度/百公里',8,60,.1],['road','高速电耗 · 度/百公里',8,60,.1],
 ...(k==='i'?[]:[['oil','低电量油耗 · 升/百公里',3,20,.1]])
].map(([s,...args])=>field(k+s,...args)).join('')+'</div>').join(''));
const controls=Array.from(root.querySelectorAll('[data-f]'));
function populate(onlyN=false){for(const el of controls)if(!onlyN||el.dataset.f[0]==='n')el.value=String(o[el.dataset.f])}
function update(e){
 if(!e.target.dataset.f)return;
 if(e.target.dataset.f==='version'){
  o.version=e.target.value;
  setCar(o,'n',fiveCars[o.version]);populate(true);
 }
 let invalid=controls.find(el=>!el.validity.valid);
 at('error').hidden=!invalid;
 if(invalid){
  at('error').textContent='请检查「'+invalid.closest('label').querySelector('span').textContent+'」，范围 '+invalid.min+' 至 '+invalid.max+'，最小步长 '+invalid.step+'。下方仍为上一次完整试算。';
  return;
 }
 for(const el of controls){
  let k=el.dataset.f;
  o[k]=typeof defaults[k]==='number'?Number(el.value):k==='lounge'?el.value==='true':el.value;
 }
 render();
}
root.addEventListener('input',update);
root.addEventListener('change',update);
at('reset').onclick=()=>{o={...defaults};at('error').hidden=true;populate();render()};
function table(label,cars,rows){
 const name=c=>c.key==='n'?'N70 '+(c.id==='p'?'Pro':'Max'):c.short;
 return '<table aria-label="'+label+'"><thead><tr><th scope="col">'+label+'</th>'+cars.map(c=>'<th scope="col">'+name(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([s,v,b])=>'<tr'+(b?' class="ftotal"':'')+'><th scope="row">'+s+'</th>'+cars.map((c,j)=>'<td>'+(typeof v==='string'?fmt(c[v]):v(c,j))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
const money=(a,b)=>Math.round(a)===Math.round(b)?'持平':(a>b?'多花 ':'少花 ')+fmt(Math.abs(a-b))+' 元';
const cap=c=>c.upfront>270000?'超上限 '+fmt(c.upfront-270000)+' 元':c.upfront<=250000?'在 25 万内':'距上限 '+fmt(270000-c.upfront)+' 元';
function render(){
 const m=fiveModel(o), cars=m.cars,[i,r,n]=cars, pro=n.id==='p', now=o.offer==='now', best=m.sorted.filter(c=>c.upfront<=270000);
 const first=best[0], second=best[1], close=second&&second.net-first.net<3000;
 at('max').hidden=pro;at('pro').hidden=!pro;
 mount('context','每年约 '+fmt(m.year)+' 公里，五年共 '+fmt(m.distance)+' 公里。按'+(now?' 12 月权益':'指导价')+'、'+(o.lounge?'三车都带双零重力':'标配及赠送')+'试算，含保险、停车、保养和折旧。');
 for(const c of cars){
  at('cname'+c.key).textContent=c.short+' · '+c.trim;
  at(c.key).parentElement.classList.toggle('fwin',c===first);
  let seat=c.key==='i'?'双零重力标配':c.key==='r'&&now?'双零重力赠送':o.lounge?'已加双零重力':'标准座椅';
  mount(c.key,'<h3>'+c.short+'</h3><small>'+c.trim+' · '+seat+'</small><div class="famount"><strong>'+wan(c.net)+'</strong> 万元 <span>五年净成本</span></div><div class="fmonth">月均 '+fmt(c.net/60)+' 元 · 年均市区补电 '+c.visits+' 次</div><div class="fbase'+(c.upfront>270000?' fover':'')+'">落地 '+wan(c.upfront)+' 万 · '+cap(c)+'</div>');
 }
 let decision=!first?'三辆都超过 27 万，先减选装或重新谈价':close?first.short+' 和 '+second.short+' 费用接近':first.short+' 在预算内'+(second?'五年花费最低':'，其余两辆超预算');
 mount('pick',decision);
 let lead=second?'和 '+second.short+' 相比，'+first.short+' 五年'+money(first.net,second.net)+'，平均每月相差约 '+fmt((second.net-first.net)/60)+' 元。':'';
 let why=!first?'先按标准座椅试算，并核实实际开票价。':first.key==='i'?'你们有方便的公共快充，i6 一次能覆盖更多天的市区用车，太太常坐的副驾也自带腿托。':first.key==='r'?'L6 适合希望长途直接加油、又喜欢理想座椅的家庭。先试低电量时后排的声音和振动。':(pro?'Pro 靠较低的车价省钱。愿意多去充电站，或者偶尔烧油，再考虑它。':'Max 在长途少一次找桩的同时，还保留了大电池。先试地库开门空间和副驾腿托。');
 if(first&&first.key==='i'&&i.visits>o.visits)why+='若每年连 '+i.visits+' 次市区充电都不方便，优先试能加油的增程车。';
 if(first&&o.visits!==10000&&o.visits<r.cityDemand&&first.key!=='r')why+=' 在你设定的频率下，L6 每年约有 '+fmt(r.cityGas)+' 公里市区里程需要用油。';
 mount('reason',lead+why);
 const weigh=(c)=>c.upfront>270000?c.short+' 超过落地上限':c.short+' 每月比 i6 '+money(c.net/60,i.net/60);
 mount('trade',i.upfront>270000?'如果仍想选纯电，先确认 i6 能否再省 '+fmt(i.upfront-270000)+' 元落地费用。':'<b>如果更在意长途不等桩</b>　'+weigh(n)+'，'+weigh(r)+'。'+(n.upfront<=270000&&n.net<r.net?'两款增程中先试小米，重点看宽车身和副驾。若更喜欢理想的后排和服务，再看 L6 的座椅权益。':'两车都能加油接力，预算内优先看太太坐得更舒服的那辆。'));
 mount('quick','<a href="#five">回看三车结果 ↑</a><span>五年净成本　i6 '+wan(i.net)+' 万 · L6 '+wan(r.net)+' 万 · N70 '+wan(n.net)+' 万</span>');
 mount('summary','每年市区 '+fmt(m.cityKm)+' 公里，高速 '+fmt(m.tripKm)+' 公里。单看日常养车，i6 对比 L6 五年'+money(i.running,r.running)+'，对比 '+n.short+' '+money(i.running,n.running)+'。');
 mount('table',table('费用 · 元',cars,[
 ['含税车价','invoice'],['购置税','tax'],['首年险及上牌',c=>fmt(c.first+500)],['落地价','upfront',true],
 ['电费','electricBill'],['油费','gasBill'],['充电另付停车','chargeFees'],['五年保险','insurance'],['保养','service'],['轮胎损耗','wheel'],['固定停车','parking'],['高速通行','toll'],['洗车等','daily'],['五年养车费','running',true],['五年总支出','spend'],['预计卖车收回','resale'],['五年净成本','net',true],['每月分摊',c=>fmt(c.net/60)]
 ]));
 mount('gaps',[r,n].map(c=>'<p><b>'+c.short+' 相对 i6</b>　落地'+money(c.upfront,i.upfront)+'，油电'+money(c.energy,i.energy)+'，保养'+money(c.service,i.service)+'，五年总支出'+money(c.spend,i.spend)+'。卖车时如果'+(c.spend>=i.spend?'它比 i6':'i6 比它')+'多卖 '+fmt(Math.abs(c.spend-i.spend))+' 元，两车的五年净成本就相同。</p>').join(''));

 const scenario=v=>fiveModel({...o,...v}).cars;
 const promo=scenario({offer:'now'}), base=scenario({offer:'base'}), chairs=scenario({lounge:true}), rare=scenario({visits:26});
 const sims=[['当前设置',cars],['12 月权益',promo],['无优惠',base],['都要双零重力',chairs],['每两周充一次¹',rare],['每月充一次¹',scenario({visits:12})],['通勤 10 公里',scenario({commute:10})],['通勤 30 公里',scenario({commute:30})]];
 mount('scenarios',table('净成本 · 万',cars,sims.map(([key,v],idx)=>[key,(_,j)=>wan(v[j].net)+(v[j].upfront>270000?'*':''),!idx]))+'<div class="fmemo">* 表示落地超过 27 万。¹ 仅限制两辆增程的市区充电频率，纯电按需充。通勤行改的是每日往返总距离。</div>');
 const weekly=scenario({visits:52});
 mount('move','<b>搬家后充电变麻烦</b>　如果增程车从最多每周充一次变成每两周充一次，L6 五年油电合计'+money(rare[1].energy,weekly[1].energy)+'，'+n.short+' '+money(rare[2].energy,weekly[2].energy)+'。'+(i.cityDemand<=26?'i6 按这份里程每两周充一次仍大致够用。':'i6 仍要按需补电，全年市区约需 '+i.cityDemand+' 次。')+'若每次还要专程绕路，试驾时顺路去常用充电站看看晚高峰排队情况。');
 mount('price','<b>跨年再买</b>　按 12 月权益，i6 比 '+n.short+' 五年'+money(promo[0].net,promo[2].net)+'。取消限时权益后，i6 相比它'+money(base[0].net,base[2].net)+'。'+(Math.abs(base[0].net-base[2].net)<3000?'差距很小，保费或卖车价就能改变结果，优先看座椅和长途补能。':'把两份书面报价填入上方，再决定是否提前锁单。'));
 const alt={...o,version:pro?'n':'p',lounge:true};setCar(alt,'n',fiveCars[alt.version]);
 const twin=fiveModel(alt).cars[2];
 mount('seat','<b>两人都要腿托</b>　按当前下单条件，双零重力版 i6 落地 '+wan(chairs[0].upfront)+' 万，L6 '+wan(chairs[1].upfront)+' 万，'+n.short+' '+wan(chairs[2].upfront)+' 万（'+cap(chairs[2])+'）。另一版 '+twin.short+' 加座椅包约 '+wan(twin.upfront)+' 万，五年净成本约 '+wan(twin.net)+' 万，市区每年约充 '+twin.visits+' 次。另一版采用该车默认报价和能耗。');
 mount('used','残值对结果影响很大。每辆车五年后多卖指导价的 5%，净成本就会少约 '+fmt(Math.min(...cars.map(c=>c.guide))*.05)+'–'+fmt(Math.max(...cars.map(c=>c.guide))*.05)+' 元。默认残值 35% 只是比较假设，和补贴一样无法提前保证。');
 mount('station','只算市区、都想尽量用电，i6 约需 '+i.cityDemand+' 次/年，L6 约 '+r.cityDemand+' 次，'+n.short+' 约 '+n.cityDemand+' 次。'+(m.cityKm?'按平均里程，i6 约 '+(365*i.cityRange/m.cityKm).toFixed(1)+' 天补一次，L6 约 '+(365*r.cityRange/m.cityKm).toFixed(1)+' 天，N70 约 '+(365*n.cityRange/m.cityKm).toFixed(1)+' 天。':''));
 mount('charge',table('用车估算',cars,[
 ['市区每次可跑¹',c=>fmt(c.cityRange)+' km'],['市区补电/年',c=>c.visits+' 次',true],['市区用油里程/年',c=>fmt(c.cityGas)+' km'],
 ['高速纯电段²',c=>fmt(c.tripRange)+' km'],['去程还差',c=>fmt(c.roadExtra)+' km'],
 ['纯电占比',c=>m.year?pct(c.evRatio):'—'],['年购电量',c=>fmt(c.cityKWh+c.roadKWh)+' 度'],['年用油量',c=>fmt(c.litres)+' 升'],['五年油电合计',c=>fmt(c.energy)+' 元',true]
 ]));
 mount('long','<b>单程 '+fmt(o.leg)+' 公里</b>　¹ 市区按 80% 用到 20%。² 高速从 '+o.soc+'% 出发，保留 15%。'+(i.roadExtra>0?'i6 去程约需途中再买 '+(i.roadExtra*i.road/100/(1-o.loss/100)).toFixed(1)+' 度电，建议把充电安排在带娃休息时。':'按设定 i6 去程够用，仍建议留一处备选充电站。')+'L6 和 N70 去程分别约用 '+(r.roadExtra*r.oil/100*(1+o.fuelExtra/100)).toFixed(1)+' 和 '+(n.roadExtra*n.oil/100*(1+o.fuelExtra/100)).toFixed(1)+' 升油接力。'+(o.dest==='yes'?'返程前在目的地充回同一电量。':'回程前不补电，往返共用一份出发电量，剩余由高速充电或用油补足。')+'按当前电耗，i6 满电出发留 15% 约能跑 '+fmt(i.s*o.capacity*.85/i.road)+' 公里。');
 const detail=[
 ['日常少跑充电站','96 度 · 欣旺达或中创新航磷酸铁锂。车宽 1,935 毫米，三辆中最窄。双零重力和 18 点按摩标配。后排有侧窗遮阳帘，试试装好反向儿童座椅后，副驾腿托还能伸多远。'],
 ['把长途交给油箱','51 度 · 欣旺达磷酸铁锂，95 号油。车宽 1,960 毫米。二排两侧可通风和加热，靠背电调。18 点按摩和腿托看双零重力套装，跨年后确认是否赠送。低电量再试一次后排噪声。'],
 ['看重后排和上下车',(pro?'52 度 · 欣旺达磷酸铁锂，前驱，92 号油。':'76 度 · 中创新航三元锂，四驱，92 号油。')+'车宽 1,998 毫米，先在地库试开后门、抱娃。二排可前后移动，主副驾 16 点按摩，双零重力另选。Max 的大电池和空气悬架值得与 Pro 同路试乘。']
 ];
 mount('comfort',cars.map((c,j)=>'<div><h4>'+c.short+' · '+detail[j][0]+'</h4><p>'+detail[j][1]+'</p><div><a href="#front-'+c.key+'">座椅实拍</a>　<a href="#cell-'+c.key+'">电池与安全</a>　<a href="#voice-'+c.key+'">车主口碑</a></div></div>').join(''));
}
populate();render();
})();
