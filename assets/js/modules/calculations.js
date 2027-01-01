/* Planning 12h — moteur de calculs isolé. Les règles et formules sont conservées à l'identique. */
(function (global) {
  'use strict';
  function createEntryHelpers({G,mn,std}) {
    function autoHr(e){if(!G(e.t)||!e.d||!e.f)return 0;const dur=((mn(e.f)-mn(e.d)+1440)%1440-(+e.p||0))/60;return Math.max(0,Math.round((dur-std(e.t)-(+e.hs||0))*100)/100)}
    function hrOf(e){return e.t==='RR'?(+e.hr||0):(e.hr!==undefined&&e.hr!==''?(+e.hr||0):autoHr(e))}
    function autoRec(e){if(!G(e.t)||!e.d||!e.f)return 0;const dur=((mn(e.f)-mn(e.d)+1440)%1440)/60;return Math.max(0,Math.round((std(e.t)-dur)*100)/100)}
    function recOf(e){return e.t==='RR'||!G(e.t)?0:(e.hq!==undefined&&e.hq!==''?(+e.hq||0):autoRec(e))}
    return {autoHr,hrOf,autoRec,recOf};
  }
  function create({S,G,mn,std,feries,ABSC,getNC}) {
    const absH=()=>+S.va||7*S.quot/100;
    function calc(e,k){const r=calc0(e,k);return e.t==='N'?[r[0]*getNC(),r[1]*getNC()]:r}
    function calc0(e,k){if(e.t==='CSN'){const d=new Date(k+'T12:00'),h=d.getDay()%6&&!feries(d.getFullYear()).has(k)?(+S.csn||absH()):0;return[h,h]}if(G(e.t)){const hab=(+S.hab||0)/60;if(!e.d||!e.f)return[std(e.t)+hab,std(e.t)+hab];const m=s=>{const[h,n]=s.split(':');return +h*60+ +n};return[((m(e.f)-m(e.d)+1440)%1440-(+e.p||0))/60+hab,std(e.t)+hab]}const h=(['MA','F','GE'].includes(e.t)||ABSC[e.t])?absH():0;return[h,h]}
    return {absH,calc,calc0};
  }
  global.P12Calculations = Object.freeze({create,createEntryHelpers});
})(window);
