/* Planning 12h — statistiques annuelles isolées de l'application principale. */
(function (global) {
  'use strict';
  function create({S,G,totaux,fmt,$}) {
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
        const hrs=totaux(pref).r;
        monthly.push({month:new Date(y,m,1).toLocaleDateString('fr-FR',{month:'short'}),monthLabel:new Date(y,m,1).toLocaleDateString('fr-FR',{month:'long'}),posts:ws.length,nights:ns,weekend:weekendCount,absence:es.filter(([k,e])=>!G(e.t)).length,hours:hrs});
      }
      const max=Math.max(1,...monthly.map(x=>x.posts));
      $('annualStatsChart').innerHTML=monthly.map(x=>`<div class="dash-bar" title="${x.month} : ${x.posts} postes, ${x.nights} nuits, ${fmt(x.hours)} h"><i style="height:${Math.max(4,x.posts/max*100)}px;background:var(--acc)"></i><span>${x.month}</span><small>${x.posts}</small></div>`).join('');
      $('annualStatsTable').innerHTML='<table><tr><th>Mois</th><th>Postes</th><th>Nuits</th><th>Week-end</th><th>Absences / repos</th><th>Heures OAT</th></tr>'+monthly.map(x=>`<tr><td>${x.month}</td><td>${x.posts}</td><td>${x.nights}</td><td>${x.weekend}</td><td>${x.absence}</td><td>${fmt(x.hours)}</td></tr>`).join('')+'</table>';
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
        const csv='\\ufeff'+rows.map(row=>row.map(csvCell).join(';')).join('\\r\\n');
        const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='planning12-synthese-mensuelle-'+y+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      };
    }
    return {renderAnnualStats};
  }
  global.P12AnnualStats = Object.freeze({create});
})(window);
