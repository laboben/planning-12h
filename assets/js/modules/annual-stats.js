/* Planning 12h — statistiques annuelles isolées de l'application principale. */
(function (global) {
  'use strict';
  function create({S,G,totaux,fmt,$}) {
    if(!document.getElementById('p12AnnualMobileStyles')){
      const style=document.createElement('style');
      style.id='p12AnnualMobileStyles';
      style.textContent='.annual-stats-mobile{display:none}.annual-stats-month{padding:12px;border:1px solid var(--line);border-radius:13px;background:var(--card2);min-width:0}.annual-stats-month h4{margin:0 0 9px;text-transform:capitalize;font-size:14px}.annual-stats-values{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.annual-stats-values div{min-width:0}.annual-stats-values small{display:block;color:var(--mut);font-size:10px;line-height:1.3}.annual-stats-values strong{display:block;font-size:16px;overflow-wrap:anywhere;margin-top:2px}@media(max-width:650px){#annualStatsTable>table{display:none}.annual-stats-mobile{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}@media(max-width:360px){.annual-stats-mobile{grid-template-columns:1fr}}';
      document.head.appendChild(style);
    }
    function renderAnnualStats(y){
      const entries=Object.entries(S.j).filter(([k,e])=>k.startsWith(y+'-')&&e&&e.t);
      const work=entries.filter(([k,e])=>G(e.t));
      const nights=work.filter(([k,e])=>e.t==='N').length;
      const weekend=work.filter(([k])=>[0,6].includes(new Date(k+'T12:00').getDay())).length;
      const absence=entries.filter(([k,e])=>!G(e.t)).length;
      const hours=totaux(y+'-').r;
      const cards=[['Postes travaillés',work.length],['Nuits',nights],['Postes en week-end',weekend],['Absences / repos saisis',absence],['Heures OAT réalisées',fmt(hours)+' h']];
      $('annualStatsCards').innerHTML=cards.map(([a,b])=>`<div class="stat"><small>${a}</small><strong>${b}</strong></div>`).join('');
      const monthly=[];
      for(let m=0;m<12;m++){
        const pref=y+'-'+String(m+1).padStart(2,'0')+'-';
        const es=entries.filter(([k])=>k.startsWith(pref));
        const ws=es.filter(([k,e])=>G(e.t));
        const ns=ws.filter(([k,e])=>e.t==='N').length;
        const weekendCount=ws.filter(([k])=>[0,6].includes(new Date(k+'T12:00').getDay())).length;
        const monthTotals=totaux(pref);
        const hrs=monthTotals.r;
        monthly.push({month:new Date(y,m,1).toLocaleDateString('fr-FR',{month:'short'}),monthLabel:new Date(y,m,1).toLocaleDateString('fr-FR',{month:'long'}),posts:ws.length,nights:ns,weekend:weekendCount,absence:es.filter(([k,e])=>!G(e.t)).length,hours:hrs,sup:monthTotals.sup,hra:monthTotals.hra,hrr:monthTotals.hrr});
      }
      const max=Math.max(1,...monthly.map(x=>x.posts));
      $('annualStatsChart').innerHTML=monthly.map(x=>`<div class="dash-bar" title="${x.month} : ${x.posts} postes, ${x.nights} nuits, ${fmt(x.hours)} h"><i style="height:${Math.max(4,x.posts/max*100)}px;background:var(--acc)"></i><span>${x.month}</span><small>${x.posts}</small></div>`).join('');
      const annualTable='<table><tr><th>Mois</th><th>Postes</th><th>Nuits</th><th>Week-end</th><th>Absences / repos</th><th>Heures OAT</th><th>Heures sup. payées</th><th>Heures à récupérer</th><th>Heures récupérées</th></tr>'+monthly.map(x=>`<tr><td>${x.month}</td><td>${x.posts}</td><td>${x.nights}</td><td>${x.weekend}</td><td>${x.absence}</td><td>${fmt(x.hours)}</td><td>${fmt(x.sup)}</td><td>${fmt(x.hra)}</td><td>${fmt(x.hrr)}</td></tr>`).join('')+'</table>';
      const annualMobile='<div class="annual-stats-mobile">'+monthly.map(x=>`<article class="annual-stats-month"><h4>${x.monthLabel}</h4><div class="annual-stats-values"><div><small>Postes</small><strong>${x.posts}</strong></div><div><small>Nuits</small><strong>${x.nights}</strong></div><div><small>Week-end</small><strong>${x.weekend}</strong></div><div><small>Absences / repos</small><strong>${x.absence}</strong></div><div><small>Heures OAT</small><strong>${fmt(x.hours)} h</strong></div><div><small>Heures sup. payées</small><strong>${fmt(x.sup)} h</strong></div><div><small>Heures à récupérer</small><strong>${fmt(x.hra)} h</strong></div><div><small>Heures récupérées</small><strong>${fmt(x.hrr)} h</strong></div></div></article>`).join('')+'</div>';
      $('annualStatsTable').innerHTML=annualTable+annualMobile;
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
        const rows=[['Mois','Postes travaillés','Nuits','Postes en week-end','Absences / repos saisis','Heures OAT','Heures supplémentaires payées','Heures à récupérer','Heures récupérées']];
        for(let m=0;m<12;m++){
          const pref=y+'-'+String(m+1).padStart(2,'0')+'-';
          const t=totaux(pref),x=monthly[m];
          rows.push([x.monthLabel,x.posts,x.nights,x.weekend,x.absence,csvNumber(x.hours),csvNumber(t.sup),csvNumber(t.hra),csvNumber(t.hrr)]);
        }
        rows.push(['TOTAL',work.length,nights,weekend,totalAbsence,csvNumber(hours),csvNumber(total.sup),csvNumber(total.hra),csvNumber(total.hrr)]);
        const csv='\ufeff'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
        const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='planning12-synthese-mensuelle-'+y+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      };
    }
    return {renderAnnualStats};
  }
  global.P12AnnualStats = Object.freeze({create});
})(window);
