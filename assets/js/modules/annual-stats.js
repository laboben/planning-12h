/* Planning 12h — statistiques annuelles isolées de l'application principale. */
(function (global) {
  'use strict';
  function create({S,G,totaux,fmt,$,repos,CMP}) {
    if(!document.getElementById('p12AnnualMobileStyles')){
      const style=document.createElement('style');
      style.id='p12AnnualMobileStyles';
      style.textContent='.annual-stats-mobile{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.annual-stats-month{padding:12px;border:1px solid var(--line);border-radius:13px;background:var(--card2);min-width:0}.annual-stats-month h4{margin:0 0 9px;text-transform:capitalize;font-size:14px}.annual-stats-values{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.annual-stats-values div{min-width:0}.annual-stats-values small{display:block;color:var(--mut);font-size:10px;line-height:1.3}.annual-stats-values strong{display:block;font-size:16px;overflow-wrap:anywhere;margin-top:2px}@media(max-width:650px){.annual-stats-mobile{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:360px){.annual-stats-mobile{grid-template-columns:1fr}}';
      document.head.appendChild(style);
    }
    function frenchPublicHolidays(year){
      const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;
      const easter=new Date(Date.UTC(year,month-1,day));
      const addDays=n=>{const d=new Date(easter);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
      const fixed=[year+'-01-01',year+'-05-01',year+'-05-08',year+'-07-14',year+'-08-15',year+'-11-01',year+'-11-11',year+'-12-25'];
      return new Set([...fixed,addDays(1),addDays(39),addDays(50)]);
    }

    function compareYears(){
      const a=Number($('compareYearA').value),b=Number($('compareYearB').value);
      if(!a||!b)return;
      const summarize=year=>{
        const entries=Object.entries(S.j).filter(([k,e])=>k.startsWith(year+'-')&&e&&e.t);
        const work=entries.filter(([k,e])=>G(e.t));
        const saturday=work.filter(([k])=>new Date(k+'T12:00').getDay()===6).length;
        const sunday=work.filter(([k])=>new Date(k+'T12:00').getDay()===0).length;
        const codes={};work.forEach(([k,e])=>codes[e.t]=(codes[e.t]||0)+1);
        const totals=totaux(year+'-');
        const leave=typeof repos==='function'?repos(year):[];
        const findLeave=key=>leave.find(x=>x[0]===key)||[];
        const ca=findLeave('CA'),rtt=findLeave('RTT'),rc=findLeave('RC'),rp=findLeave('RP'),rh=findLeave('RH');
        return {year,posts:work.length,hours:totals.r,nights:work.filter(([k,e])=>e.t==='N').length,
          saturday,sunday,weekend:saturday+sunday,codes,caUsed:Number(ca[2]||0),caEntitled:Number(ca[1]||0),
          rttUsed:Number(rtt[2]||0),rttEntitled:Number(rtt[1]||0),rcUsed:Number(rc[2]||0),rcEntitled:Number(rc[1]||0),
          rpUsed:Number(rp[2]||0),rhUsed:Number(rh[2]||0),hoursToRecover:totals.hra,hoursRecovered:totals.hrr};
      };
      const x=summarize(a),z=summarize(b);
      const delta=(v,w)=>{const d=v-w,p=w?d/Math.abs(w)*100:null;return '<span class="annual-compare-delta '+(d>0?'positive':d<0?'negative':'neutral')+'">'+(d>0?'+':'')+fmt(d)+(p===null?'':' ('+(p>0?'+':'')+fmt(p)+' %)')+'</span>'};
      const count=(label,k,suffix='')=>'<div class="annual-compare-metric"><span>'+label+'</span><strong>'+fmt(x[k])+suffix+'</strong><small>'+fmt(z[k])+suffix+' en '+z.year+' · '+delta(x[k],z[k])+'</small></div>';
      const metrics=[
        count('Gardes travaillées','posts'),
        count('Heures OAT','hours',' h'),
        count('Nuits','nights'),
        count('Postes le week-end','weekend'),
        count('Samedis travaillés','saturday'),
        count('Dimanches travaillés','sunday')
      ].join('');
      const keys=[...new Set([...Object.keys(x.codes),...Object.keys(z.codes)])].sort((u,v)=>u.localeCompare(v,'fr'));
      const codes='<details class="annual-compare-disclosure"><summary>Répartition des postes par code</summary>'+(keys.length?'<div class="annual-compare-code-list">'+keys.map(k=>'<div><span>'+k+'</span><b>'+fmt(x.codes[k]||0)+'</b><small>'+fmt(z.codes[k]||0)+' en '+z.year+' · '+delta(x.codes[k]||0,z.codes[k]||0)+'</small></div>').join('')+'</div>':'<p class="muted">Aucun poste travaillé sur ces deux années.</p>')+'</details>';
      const leaves='<details class="annual-compare-disclosure"><summary>Congés et récupérations</summary><div class="annual-compare-leave-list">'+[
        ['Congés annuels posés','caUsed','caEntitled'],['RTT utilisés','rttUsed','rttEntitled'],['Repos compensateurs utilisés','rcUsed','rcEntitled'],['Repos de temps partiel utilisés','rpUsed',null],['Repos hebdomadaires saisis','rhUsed',null],['Heures à récupérer','hoursToRecover',null],['Heures récupérées','hoursRecovered',null]
      ].map(([label,key,ent])=>'<div><span>'+label+'</span><b>'+fmt(x[key])+(ent?' / '+fmt(x[ent]):'')+'</b><small>'+fmt(z[key])+(ent?' / '+fmt(z[ent]):'')+' en '+z.year+' · '+delta(x[key],z[key])+'</small></div>').join('')+'</div></details>';
      $('annualCompareResult').innerHTML='<div class="annual-compare-years"><b>'+x.year+'</b><span>comparé à</span><b>'+z.year+'</b></div><div class="annual-compare-grid">'+metrics+'</div>'+codes+leaves+'<p class="annual-compare-note">Les heures OAT et les compteurs sont calculés à partir des journées enregistrées. Les congés et repos affichent les droits calculés lorsqu’ils sont disponibles et les jours saisis.</p>';
    }
    function initYearComparator(y){
      const years=[...new Set([Number(y),Number(y)-1,...Object.keys(S.j).map(k=>Number(k.slice(0,4))).filter(Number.isFinite)])].sort((a,b)=>b-a);
      const sa=$('compareYearA'),sb=$('compareYearB');if(!sa||!sb)return;
      const previousA=Number(sa.value)||Number(y),previousB=Number(sb.value)||years.find(v=>v<Number(y))||Number(y)-1;
      const options=years.map(v=>'<option value="'+v+'">'+v+'</option>').join('');
      sa.innerHTML=options;sb.innerHTML=options;
      sa.value=String(years.includes(previousA)?previousA:Number(y));
      sb.value=String(years.includes(previousB)?previousB:(years.find(v=>v<Number(y))||years[years.length-1]||Number(y)-1));
      if(!sa.dataset.bound){sa.addEventListener('change',compareYears);sb.addEventListener('change',compareYears);sa.dataset.bound='1';}
      compareYears();
    }

    function renderCustomPeriod(){
      const from=$('annualPeriodFrom').value,to=$('annualPeriodTo').value;
      const status=$('annualPeriodStatus'),result=$('annualPeriodResult');
      if(!from||!to){status.textContent='Choisis une date de début et une date de fin.';result.innerHTML='';return;}
      if(from>to){status.textContent='La date de début doit être antérieure ou égale à la date de fin.';result.innerHTML='';return;}
      const start=new Date(from+'T12:00:00'),end=new Date(to+'T12:00:00');
      const monthCount=(end.getFullYear()-start.getFullYear())*12+end.getMonth()-start.getMonth()+1;
      const data={posts:0,nights:0,saturday:0,sunday:0,holiday:0,absence:0,hours:0,hoursToRecover:0,hoursRecovered:0,codes:{},leave:{CA:0,RTT:0,RC:0,RP:0,RH:0,RR:0,FE:0},recorded:0};
      const days=Math.round((end-start)/86400000)+1;
      for(const [key,entry] of Object.entries(S.j)){
        if(key<from||key>to||!entry||!entry.t)continue;
        const d=new Date(key+'T12:00:00');
        data.recorded++;
        const code=entry.t,category=CMP?.[code]||'';
        const daily=totaux(key);
        data.hours+=daily.r;data.hoursToRecover+=daily.hra;data.hoursRecovered+=daily.hrr;
        if(G(code)){
          data.posts++;data.codes[code]=(data.codes[code]||0)+1;
          if(code==='N')data.nights++;
          if(d.getDay()===6)data.saturday++;
          if(d.getDay()===0)data.sunday++;
        }else{
          data.absence++;
          const leaveKey=data.leave[category]!==undefined?category:(data.leave[code]!==undefined?code:null);
          if(leaveKey)data.leave[leaveKey]++;
        }
        if(code==='RR'&&category!=='RR')data.leave.RR++;
        if(code==='FE'&&category!=='FE')data.leave.FE++;
      }
      const fmtHours=v=>fmt(v)+' h';
      const metric=(label,value,suffix='')=>'<div class="annual-period-metric"><span>'+label+'</span><strong>'+fmt(value)+suffix+'</strong></div>';
      const metrics=[
        metric('Gardes travaillées',data.posts),
        metric('Heures OAT',data.hours,' h'),
        metric('Nuits',data.nights),
        metric('Samedis travaillés',data.saturday),
        metric('Dimanches travaillés',data.sunday),
        metric('Postes le week-end',data.saturday+data.sunday),
        metric('Moyenne de gardes / mois',fmt(data.posts/monthCount)),
        metric('Journées avec une saisie',data.recorded)
      ].join('');
      const codes=Object.entries(data.codes).sort((a,b)=>b[1]-a[1]).map(([code,count])=>'<div><span>'+code+'</span><b>'+fmt(count)+' poste(s)</b></div>').join('');
      const leaveLabels=[['CA','Congés annuels'],['RTT','RTT'],['RC','Repos compensateurs'],['RP','Repos de temps partiel'],['RH','Repos hebdomadaires'],['RR','Récupérations d’heures'],['FE','Récupérations jours fériés']];
      const leaves=leaveLabels.filter(([k])=>data.leave[k]>0).map(([k,label])=>'<div><span>'+label+'</span><b>'+fmt(data.leave[k])+' jour(s)</b></div>').join('');
      const range=start.toLocaleDateString('fr-FR',{day:'2-digit',month:'long',year:'numeric'})+' au '+end.toLocaleDateString('fr-FR',{day:'2-digit',month:'long',year:'numeric'});
      status.textContent=range+' · '+days+' jour(s) calendaires · '+monthCount+' mois concernés';
      result.innerHTML='<div class="annual-period-range">'+range+'</div><div class="annual-period-grid">'+metrics+'</div><div class="annual-period-section"><h4>Répartition des gardes par code horaire</h4>'+(codes?'<div class="annual-period-list">'+codes+'</div>':'<p class="muted">Aucune garde sur cette période.</p>')+'</div><div class="annual-period-section"><h4>Congés et récupérations</h4>'+(leaves?'<div class="annual-period-list">'+leaves+'</div>':'<p class="muted">Aucun congé ou repos de ces catégories saisi sur cette période.</p>')+'</div><div class="annual-period-hours"><span>Heures à récupérer</span><b>'+fmtHours(data.hoursToRecover)+'</b><span>Heures récupérées</span><b>'+fmtHours(data.hoursRecovered)+'</b></div><p class="annual-period-note">La moyenne mensuelle est calculée sur les mois calendaires touchés par la période. Les heures et journées sont issues des saisies présentes dans le planning.</p>';
    }
    function initCustomPeriod(y){
      const from=$('annualPeriodFrom'),to=$('annualPeriodTo');if(!from||!to)return;
      if(!from.value&&!to.value){from.value=String(y)+'-01-01';to.value=String(y)+'-12-31';}
      if(!from.dataset.bound){from.addEventListener('change',renderCustomPeriod);to.addEventListener('change',renderCustomPeriod);from.dataset.bound='1';}
      renderCustomPeriod();
    }
    function renderAnnualStats(y){
      const entries=Object.entries(S.j).filter(([k,e])=>k.startsWith(y+'-')&&e&&e.t);
      const work=entries.filter(([k,e])=>G(e.t));
      const nights=work.filter(([k,e])=>e.t==='N').length;
      const holidays=frenchPublicHolidays(Number(y));
      const saturday=work.filter(([k])=>new Date(k+'T12:00').getDay()===6).length;
      const sunday=work.filter(([k])=>new Date(k+'T12:00').getDay()===0).length;
      const holiday=work.filter(([k])=>holidays.has(k)).length;
      const weekend=saturday+sunday;
      const absence=entries.filter(([k,e])=>!G(e.t)).length;
      const hours=totaux(y+'-').r;
      const cards=[['Postes travaillés',work.length],['Nuits',nights],['Samedis travaillés',saturday],['Dimanches travaillés',sunday],['Jours fériés travaillés',holiday],['Absences / repos saisis',absence],['Heures OAT réalisées',fmt(hours)+' h']];
      $('annualStatsCards').innerHTML=cards.map(([a,b])=>`<div class="stat"><small>${a}</small><strong>${b}</strong></div>`).join('');
      initCustomPeriod(y);
      initYearComparator(y);
      const monthly=[];
      for(let m=0;m<12;m++){
        const pref=y+'-'+String(m+1).padStart(2,'0')+'-';
        const es=entries.filter(([k])=>k.startsWith(pref));
        const ws=es.filter(([k,e])=>G(e.t));
        const ns=ws.filter(([k,e])=>e.t==='N').length;
        const saturdayCount=ws.filter(([k])=>new Date(k+'T12:00').getDay()===6).length;
        const sundayCount=ws.filter(([k])=>new Date(k+'T12:00').getDay()===0).length;
        const holidayCount=ws.filter(([k])=>holidays.has(k)).length;
        const weekendCount=saturdayCount+sundayCount;
        const monthTotals=totaux(pref);
        const hrs=monthTotals.r;
        monthly.push({month:new Date(y,m,1).toLocaleDateString('fr-FR',{month:'short'}),monthLabel:new Date(y,m,1).toLocaleDateString('fr-FR',{month:'long'}),posts:ws.length,nights:ns,weekend:weekendCount,saturday:saturdayCount,sunday:sundayCount,holiday:holidayCount,absence:es.filter(([k,e])=>!G(e.t)).length,hours:hrs,sup:monthTotals.sup,hra:monthTotals.hra,hrr:monthTotals.hrr});
      }
      const max=Math.max(1,...monthly.map(x=>x.posts));
      $('annualStatsChart').innerHTML=monthly.map(x=>`<div class="dash-bar" title="${x.month} : ${x.posts} postes, ${x.nights} nuits, ${fmt(x.hours)} h"><i style="height:${Math.max(4,x.posts/max*100)}px;background:var(--acc)"></i><span>${x.month}</span><small>${x.posts}</small></div>`).join('');
      const annualMobile='<div class="annual-stats-mobile">'+monthly.map(x=>`<article class="annual-stats-month"><h4>${x.monthLabel}</h4><div class="annual-stats-values"><div><small>Postes</small><strong>${x.posts}</strong></div><div><small>Nuits</small><strong>${x.nights}</strong></div><div><small>Samedis</small><strong>${x.saturday}</strong></div><div><small>Dimanches</small><strong>${x.sunday}</strong></div><div><small>Jours fériés</small><strong>${x.holiday}</strong></div><div><small>Absences / repos</small><strong>${x.absence}</strong></div><div><small>Heures OAT</small><strong>${fmt(x.hours)} h</strong></div><div><small>Heures sup. payées</small><strong>${fmt(x.sup)} h</strong></div><div><small>Heures à récupérer</small><strong>${fmt(x.hra)} h</strong></div><div><small>Heures récupérées</small><strong>${fmt(x.hrr)} h</strong></div></div></article>`).join('')+'</div>';
      $('annualStatsTable').innerHTML=annualMobile;
      const activeMonths=monthly.filter(x=>x.posts>0);
      const peak=monthly.reduce((a,b)=>b.posts>a.posts?b:a,monthly[0]);
      const avg=activeMonths.length?hours/activeMonths.length:0;
      const insights=[['Mois le plus chargé',peak.posts?peak.month+' · '+peak.posts+' postes':'—'],['Moyenne OAT par mois actif',activeMonths.length?fmt(avg)+' h':'—'],['Part des nuits',work.length?fmt(nights/work.length*100)+' %':'—']];
      $('annualStatsInsights').innerHTML=insights.map(([a,b])=>`<div class="stat"><small>${a}</small><strong>${b}</strong></div>`).join('');
      const codes={};
      for(const [k,e] of work)codes[e.t]=(codes[e.t]||0)+1;
      const ranked=Object.entries(codes).sort((a,b)=>b[1]-a[1]);
      const codeMax=Math.max(1,...ranked.map(x=>x[1]));
      $('annualStatsCodes').innerHTML=ranked.length?ranked.map(([code,count])=>`<div class="dash-bar" title="${code} : ${count} poste(s)"><i style="height:${Math.max(4,count/codeMax*72)}px;background:var(--acc)"></i><span>${code}</span><small>${count}</small></div>`).join(''):'<p class="muted">Aucun poste enregistré pour cette année.</p>';
      $('exportStats').onclick=()=>{
        const csvCell=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
        const csvNumber=value=>String(Number(value||0).toFixed(2)).replace('.',',');
        const totalAbsence=monthly.reduce((n,x)=>n+x.absence,0);
        const total=totaux(y+'-');
        const rows=[['Mois','Postes travaillés','Nuits','Samedis travaillés','Dimanches travaillés','Jours fériés travaillés','Postes en week-end','Absences / repos saisis','Heures OAT','Heures supplémentaires payées','Heures à récupérer','Heures récupérées']];
        for(let m=0;m<12;m++){
          const pref=y+'-'+String(m+1).padStart(2,'0')+'-';
          const t=totaux(pref),x=monthly[m];
          rows.push([x.monthLabel,x.posts,x.nights,x.saturday,x.sunday,x.holiday,x.weekend,x.absence,csvNumber(x.hours),csvNumber(t.sup),csvNumber(t.hra),csvNumber(t.hrr)]);
        }
        rows.push(['TOTAL',work.length,nights,saturday,sunday,holiday,weekend,totalAbsence,csvNumber(hours),csvNumber(total.sup),csvNumber(total.hra),csvNumber(total.hrr)]);
        const csv='\ufeff'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
        const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='planning12-synthese-mensuelle-'+y+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      };
    }
    return {renderAnnualStats};
  }
  global.P12AnnualStats = Object.freeze({create});
})(window);
