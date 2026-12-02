/* Static form comparisons. No odds or match statistics are fetched here. */
(function(global) {
  "use strict";
  // Lanczos log-gamma and continued-fraction regularized incomplete beta.
  function logGamma(z) {
    const c=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
    if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);
    z-=1;let a=.99999999999980993;for(let i=0;i<c.length;i++)a+=c[i]/(z+i+1);
    const t=z+7.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(a);
  }
  function betaFraction(a,b,x) {
    const tiny=1e-30;let c=1,d=1-(a+b)*x/(a+1);if(Math.abs(d)<tiny)d=tiny;d=1/d;let h=d;
    for(let m=1;m<=200;m++){
      let k=2*m,aa=m*(b-m)*x/((a+k-1)*(a+k));
      d=1+aa*d;if(Math.abs(d)<tiny)d=tiny;c=1+aa/c;if(Math.abs(c)<tiny)c=tiny;d=1/d;h*=d*c;
      aa=-(a+m)*(a+b+m)*x/((a+k)*(a+k+1));
      d=1+aa*d;if(Math.abs(d)<tiny)d=tiny;c=1+aa/c;if(Math.abs(c)<tiny)c=tiny;d=1/d;
      const delta=d*c;h*=delta;if(Math.abs(delta-1)<3e-13)break;
    }return h;
  }
  function betaI(x,a,b){
    if(x<=0)return 0;if(x>=1)return 1;
    const front=Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x));
    return x<(a+1)/(a+b+2)?front*betaFraction(a,b,x)/a:1-front*betaFraction(b,a,1-x)/b;
  }
  function studentTail(t,df){return Math.max(0,Math.min(1,betaI(df/(df+t*t),df/2,.5)/2))}
  function studentCDF(t,df){return t>=0?1-studentTail(t,df):studentTail(t,df)}
  function stats(values){
    const x=values.filter(Number.isFinite),n=x.length;
    if(n<2)return null;
    const mean=x.reduce((s,v)=>s+v,0)/n,variance=x.reduce((s,v)=>s+(v-mean)**2,0)/(n-1);
    return {n,mean,variance,sd:Math.sqrt(variance)};
  }
  function dfFor(v1,v2,n1,n2){const d=v1*v1/(n1-1)+v2*v2/(n2-1);return d>0?(v1+v2)**2/d:Infinity}
  function compare(a,b){
    const A=stats(a),B=stats(b);if(!A||!B)return null;
    const diff=A.mean-B.mean,v1=A.variance/A.n,v2=B.variance/B.n,df=dfFor(v1,v2,A.n,B.n);
    // Welch tests differences in sample means (not match outcomes).
    const t=v1+v2>0?diff/Math.sqrt(v1+v2):null;
    const p=t===null?null:Math.max(0,Math.min(1,2*studentTail(t,df)));
    // Approximate predictive t for the difference of two NEW match averages:
    // use the single-match variance plus uncertainty in each estimated mean.
    const pv1=A.variance*(1+1/A.n),pv2=B.variance*(1+1/B.n),pdf=dfFor(pv1,pv2,A.n,B.n);
    const scoringChance=pv1+pv2>0?studentCDF(diff/Math.sqrt(pv1+pv2),pdf):null;
    return {A,B,diff,t,df:Number.isFinite(df)?df:null,p,scoringChance};
  }
  function implied(american){return Number.isFinite(american)&&american!==0?(american>0?100/(american+100):-american/(100-american)):null}
  // Benjamini-Hochberg adjustment across the 64 unique matchup hypotheses.
  function adjustBH(values){
    const sorted=values.map((p,i)=>({p,i})).filter(x=>Number.isFinite(x.p)).sort((a,b)=>a.p-b.p),out=values.map(()=>null);let min=1;
    for(let i=sorted.length-1;i>=0;i--){min=Math.min(min,sorted[i].p*sorted.length/(i+1));out[sorted[i].i]=min}
    return out;
  }
  function rankMatchups(draw,players,odds){
    const comparisons=draw.map(pair=>{const names=pair.map(n=>n.replace(/^\(\d+\) /,"")),entries=names.map(n=>players[n]),result=compare(...entries.map(e=>(e?.matches||[]).slice(0,10).map(m=>m.avg)));
      return {names,entries,result}});
    const adjusted=adjustBH(comparisons.map(x=>x.result?.p??null));
    return comparisons.flatMap(({names,entries,result},i)=>{
      const prices=names.map(n=>odds[n]),market=prices.map(implied),total=market.every(Number.isFinite)?market[0]+market[1]:null;
      return names.map((name,j)=>{const m=market[j],raw=result?.scoringChance,proxy=Number.isFinite(raw)?(j?1-raw:raw):null;
        const a=result?(j?result.B:result.A):stats((entries[j]?.matches||[]).map(m=>m.avg)),b=result?(j?result.A:result.B):stats((entries[1-j]?.matches||[]).map(m=>m.avg));
        return {match:i,name,opponent:names[1-j],a,b,diff:result?(j?-result.diff:result.diff):null,t:Number.isFinite(result?.t)?(j?-result.t:result.t):null,df:result?.df??null,p:result?.p??null,q:adjusted[i],odds:prices[j],implied:m,fair:total?m/total:null,proxy,edge:Number.isFinite(proxy)&&Number.isFinite(m)?proxy-m:null,older:!!(entries[j]?.note||entries[1-j]?.note)};
      });
    }).sort((a,b)=>(b.edge??-Infinity)-(a.edge??-Infinity)||a.name.localeCompare(b.name));
  }
  const model={compare,implied,adjustBH,rankMatchups,studentCDF};
  if(typeof module==="object"&&module.exports)module.exports=model;else global.OCHE_VALUE_MODEL=model;
})(typeof globalThis!=="undefined"?globalThis:this);
