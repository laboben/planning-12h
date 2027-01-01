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
        monthly.push({month:new Date(y,m,1).toLocaleDateString('fr-FR',{month:'short'}),posts:ws.length,nights:ns,weekend:weekendCount,hours:hrs});
      }
      const max=Math.max(1,...monthly.map(x=>x.posts));
      $('annualStatsChart').innerHTML=monthly.map(x=>`<div class="dash-bar" title="${x.month} : ${x.posts} postes, ${x.nights} nuits, ${fmt(x.hours)} h"><i style="height:${Math.max(4,x.posts/max*100)}px;background:var(--acc)"></i><span>${x.month}</span><small>${x.posts}</small></div>`).join('');
      $('annualStatsTable').innerHTML='<table><tr><th>Mois</th><th>Postes</th><th>Nuits</th><th>Week-end</th><th>Heures OAT</th></tr>'+monthly.map(x=>`<tr><td>${x.month}</td><td>${x.posts}</td><td>${x.nights}</td><td>${x.weekend}</td><td>${fmt(x.hours)}</td></tr>`).join('')+'</table>';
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
        const csv=['Mois;Postes;Nuits;Week-end;Heures OAT',...monthly.map(x=>`${x.month};${x.posts};${x.nights};${x.weekend};${String(x.hours).replace('.',',')}`),`Total;${work.length};${nights};${weekend};${String(hours).replace('.',',')}`].join('\\n');
        const blob=new Blob(['\\ufeff'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='planning12-statistiques-'+y+'.csv';a.click();URL.revokeObjectURL(url);
      };
    }
    return {renderAnnualStats};
  }
  global.P12AnnualStats = Object.freeze({create});
})(window);
