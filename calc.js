// 国保料の計算ロジック(旧ただし書方式)。軽減判定は未対応。
(function(){
const BASIC = 430000; // 住民税の基礎控除(合計所得2400万円以下)
function salaryIncome(r){ // 給与収入→給与所得(令和7年分以降)
  if(r<=1900000) return Math.max(0,r-650000);
  if(r<=3600000) return Math.floor(r*0.7-80000);
  if(r<=6600000) return Math.floor(r*0.8-440000);
  if(r<=8500000) return Math.floor(r*0.9-1100000);
  return r-1950000;
}
function pensionIncome(r,over65){ // 公的年金収入→雑所得(他の所得1000万円以下)
  if(over65){
    if(r<=3300000) return Math.max(0,r-1100000);
    if(r<=4100000) return Math.floor(r*0.75-275000);
    if(r<=7700000) return Math.floor(r*0.85-685000);
    if(r<=10000000) return Math.floor(r*0.95-1455000);
    return r-1955000;
  }
  if(r<=1300000) return Math.max(0,r-600000);
  if(r<=4100000) return Math.floor(r*0.75-275000);
  if(r<=7700000) return Math.floor(r*0.85-685000);
  if(r<=10000000) return Math.floor(r*0.95-1455000);
  return r-1955000;
}
// member: {age:'pre'|'u18'|'a18'|'a40'|'a65', type:'salary'|'business'|'pension', amount: 円}
function toShotoku(m){
  if(m.type==='salary') return salaryIncome(m.amount);
  if(m.type==='pension') return pensionIncome(m.amount, m.age==='a65');
  return Math.max(0,m.amount);
}
function part(rate, members, opts){
  // rate=[所得割%,均等割,平等割,限度額万円,(18歳以上均等割)]
  if(!members.length) return 0;
  let base=0, kin=0;
  members.forEach(m=>{
    base += Math.max(0, toShotoku(m)-BASIC);
    let k = rate[1];
    if(opts.kodomo){ k = (m.age==='pre'||m.age==='u18') ? 0 : rate[1]+rate[3]; }
    else if(opts.halfPre && m.age==='pre') k = k/2;
    kin += k;
  });
  const total = base*rate[0]/100 + kin + rate[2];
  const lim = (opts.kodomo? rate[4] : rate[3])*10000;
  return Math.min(Math.floor(total), lim);
}
function calc(city, members){
  const all = members;
  const care = members.filter(m=>m.age==='a40');
  const r = {
    med: part(city.med, all, {halfPre:true}),
    sup: part(city.sup, all, {halfPre:true}),
    kai: part(city.kai, care, {}),
    kod: part(city.kod, all, {kodomo:true}),
  };
  r.total = Math.floor((r.med+r.sup+r.kai+r.kod)/100)*100;
  return r;
}
window.Kokuho = {calc, toShotoku};
})();
