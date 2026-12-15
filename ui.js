(function(){
const D = window.KOKUHO_DATA, root = document.getElementById('app');
const prefKey = root.dataset.pref, citySlug = root.dataset.city || '';
const pref = D.prefs[prefKey], cities = pref.cities;
const base = root.dataset.base || './';
const AGES = [['a18','18〜39歳'],['a40','40〜64歳'],['a65','65〜74歳'],['u18','小学生〜17歳'],['pre','未就学児']];
const TYPES = [['salary','給与収入(額面)'],['business','事業などの所得'],['pension','公的年金の収入']];
const unified = !!pref.unified;
const yen = n => n.toLocaleString('ja-JP');
let members = [{age:'a18',type:'salary',man:400}];

const form = root.querySelector('.members');
function opt(list, v){ return list.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${l}</option>`).join(''); }
function drawForm(){
  form.innerHTML = members.map((m,i)=>`
   <div class="member" data-i="${i}">
     <div class="who"><span>${i===0?'あなた(世帯主)':'家族 '+i}</span>${i>0?`<button type="button" data-del="${i}">この人を外す</button>`:''}</div>
     <div><label for="age${i}">年齢</label><select id="age${i}" data-k="age">${opt(AGES,m.age)}</select></div>
     <div><label for="type${i}">収入の種類</label><select id="type${i}" data-k="type">${opt(TYPES,m.type)}</select></div>
     <div class="amount"><label for="man${i}" style="flex:none">前年の金額</label><input id="man${i}" data-k="man" type="number" inputmode="decimal" min="0" step="1" value="${m.man}"><span>万円</span></div>
   </div>`).join('');
}
form.addEventListener('input', e=>{
  const el=e.target, i=+el.closest('.member').dataset.i, k=el.dataset.k;
  members[i][k] = k==='man' ? Math.max(0, parseFloat(el.value)||0) : el.value;
  render();
});
form.addEventListener('click', e=>{
  const d=e.target.dataset.del; if(d===undefined) return;
  members.splice(+d,1); drawForm(); render();
});
root.querySelector('[data-add]').addEventListener('click', ()=>{
  if(members.length>=6) return;
  members.push({age:'u18',type:'salary',man:0}); drawForm(); render();
  form.querySelector(`#age${members.length-1}`).focus();
});

function mlist(){ return members.map(m=>({age:m.age,type:m.type,amount:Math.round(m.man*10000)})); }
function render(){
  const ms = mlist();
  const all = cities.map(c=>({c, r:Kokuho.calc(c,ms)})).sort((a,b)=>a.r.total-b.r.total);
  const max = all[all.length-1].r.total || 1;
  const slipEl = root.querySelector('.slip-area');
  if(citySlug && slipEl){
    const idx = all.findIndex(x=>x.c.slug===citySlug), me = all[idx];
    slipEl.innerHTML = `
     <div class="slip" aria-live="polite">
       <div class="head"><span>${me.c.name} 国民健康保険料(${D.year})</span><span>年額</span></div>
       <div class="body">
         <div class="total"><span class="yen num">${yen(me.r.total)}</span><span class="unit">円</span></div>
         <div class="monthly num">10回払いなら1回 約${yen(Math.round(me.r.total/10/100)*100)}円 / 月割りで約${yen(Math.round(me.r.total/12/100)*100)}円</div>
         <table><tbody>
           <tr><td>医療分</td><td class="num">${yen(me.r.med)}円</td></tr>
           <tr><td>後期高齢者支援金分</td><td class="num">${yen(me.r.sup)}円</td></tr>
           <tr><td>介護分(40〜64歳のみ)</td><td class="num">${yen(me.r.kai)}円</td></tr>
           <tr><td>子ども・子育て支援金分</td><td class="num">${yen(me.r.kod)}円</td></tr>
         </tbody></table>
       </div>
       ${unified?'':`<div class="stamp"><span>${pref.name.slice(-1)}内</span><b class="num">${idx+1}位</b><span>/${all.length}</span></div>`}
     </div>
     ${unified?`<p class="gap">${pref.name}は保険料が統一されているので、${pref.name}内のどこに住んでも同じ所得・同じ家族なら保険料は同じです。</p>`:`<p class="gap">同じ条件なら、${pref.name}で一番安い${all[0].c.name}より<b class="num">${yen(me.r.total-all[0].r.total)}円</b>高く、一番高い${all[all.length-1].c.name}より<b class="num">${yen(all[all.length-1].r.total-me.r.total)}円</b>安い計算です。</p>`}`;
  }
  root.querySelector('.rank').innerHTML = all.map((x,i)=>`
    <li class="${x.c.slug===citySlug?'me':''}"><span class="pos num">${i+1}</span>
      <a href="${prefKey}-${x.c.slug}.html">${x.c.name}${x.c.asset?'※':''}</a>
      <span class="bar" style="width:${Math.max(4,Math.round(x.r.total/max*100))}%"></span>
      <span class="yen num">${yen(x.r.total)}円</span></li>`).join('');
}
drawForm(); render();
})();
