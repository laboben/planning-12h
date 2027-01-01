/* Planning 12h — détection des anomalies de saisie du planning. */
(function(global){
  'use strict';
  function create({S,G,mn,fmt,$,esc,iso}){
    function render(y){
      const issues=[];
      const timePattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
      for(const [k,e] of Object.entries(S.j||{})){
        if(!k.startsWith(String(y)+'-')||!e||!e.t||!G(e.t))continue;
        const dateMatch=/^(\d{4})-(\d{2})-(\d{2})$/.exec(k);
        const date=dateMatch&&new Date(k+'T12:00:00');
        const validDate=!!(dateMatch&&date&&date.getFullYear()===+dateMatch[1]&&date.getMonth()+1===+dateMatch[2]&&date.getDate()===+dateMatch[3]);
        if(!validDate){issues.push({k,msg:'Date invalide dans les données',code:e.t,clickable:false});continue;}
        if(!e.d||!e.f){issues.push({k,msg:'Horaire début/fin non renseigné',code:e.t});continue;}
        if(!timePattern.test(String(e.d))||!timePattern.test(String(e.f))){issues.push({k,msg:'Format horaire invalide',code:e.t});continue;}
        const a=mn(e.d),b=mn(e.f),dur=((b-a+1440)%1440)/60;
        if(!Number.isFinite(dur)||dur<=0){issues.push({k,msg:'Durée impossible à calculer',code:e.t});continue;}
        if(dur<6||dur>16)issues.push({k,msg:'Durée saisie inhabituelle : '+fmt(dur)+' h',code:e.t});
        const pause=Number(e.p||0);
        if(!Number.isFinite(pause)||pause<0||pause>=dur*60)issues.push({k,msg:'Pause incohérente avec la durée du poste',code:e.t});
      }
      const el=$('planChecks');if(!el)return;
      if(!issues.length){el.innerHTML='<div style="padding:10px 12px;border-radius:12px;background:#12372d;color:#b8f5d5;font-weight:700">✓ Aucune anomalie de saisie détectée pour '+y+'.</div>';return;}
      const items=issues.slice(0,8).map(x=>{
        const dateLabel=x.clickable===false?esc(x.k):new Date(x.k+'T12:00').toLocaleDateString('fr-FR',{weekday:'short',day:'2-digit',month:'short'});
        const body='<span>'+dateLabel+' · '+esc(x.code)+'</span><span>'+esc(x.msg)+(x.clickable===false?'':' ↗')+'</span>';
        return x.clickable===false
          ? '<div style="display:flex;justify-content:space-between;gap:10px;text-align:left;background:#382b1c;border:1px solid #76562b;color:#ffe0a6;padding:10px;border-radius:10px">'+body+'</div>'
          : '<button data-checkdate="'+esc(x.k)+'" style="display:flex;justify-content:space-between;gap:10px;text-align:left;background:#382b1c;border:1px solid #76562b;color:#ffe0a6;padding:10px;border-radius:10px">'+body+'</button>';
      }).join('');
      el.innerHTML='<div style="display:grid;gap:7px"><p class="muted" style="margin:0">'+issues.length+' anomalie(s) à vérifier · les seuils de durée restent indicatifs.</p>'+items+(issues.length>8?'<p class="muted">Et '+(issues.length-8)+' autre(s) point(s) à vérifier.</p>':'')+'</div>';
      el.onclick=ev=>{const b=ev.target.closest('[data-checkdate]');if(b){sel=b.dataset.checkdate;vue=new Date(sel+'T12:00');rendu();onglet('plan')}};
    }
    return {render};
  }
  global.P12PlanningAnomalies=Object.freeze({create});
})(window);
