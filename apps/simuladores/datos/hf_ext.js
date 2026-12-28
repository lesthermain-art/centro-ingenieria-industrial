(function(root){
const HFm=(typeof require!=='undefined'&&typeof window==='undefined')?require('hyperformula'):root.HyperFormula;
const {HyperFormula,FunctionPlugin,FunctionArgumentType:T,CellError,ErrorType,SimpleRangeValue,ArraySize}=HFm.HyperFormula?HFm:{HyperFormula:HFm,...HFm};
const nums=r=>(r&&typeof r.valuesFromTopLeftCorner==='function')?[...r.valuesFromTopLeftCorner()].filter(x=>typeof x==='number'):(typeof r==='number'?[r]:[]);
function erf(x){const t=1/(1+0.5*x);const y=1-t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));return y;}
const sorted=r=>nums(r).sort((a,b)=>a-b);
const interp=(a,k)=>{const h=(a.length-1)*k,l=Math.floor(h);return a[l]+(h-l)*((a[l+1]??a[l])-a[l]);};
function xfmt(x,f){f=String(f);let pre='',suf='';f=f.replace(/^"([^"]*)"/,(m,a)=>{pre=a;return '';}).replace(/"([^"]*)"$/,(m,a)=>{suf=a;return '';});
 let pct=false;if(f.endsWith('%')){pct=true;f=f.slice(0,-1);x*=100;}
 const m=f.match(/^([#,0]*)(?:\.([0#]+))?$/);if(!m)return pre+String(x)+suf;
 const grp=m[1].includes(','),dec=m[2]||'',req=(dec.match(/0/g)||[]).length,opt=dec.length;
 let s=(Math.round(Math.abs(x)*Math.pow(10,opt)*(1+4e-15))/Math.pow(10,opt)).toFixed(opt);if(opt>req){s=s.replace(new RegExp('0{1,'+(opt-req)+'}$'),'');s=s.replace(/\.$/,'');}
 let [ip,dp]=s.split('.');if(grp)ip=ip.replace(/\B(?=(\d{3})+(?!\d))/g,',');
 const neg=x<0&&/[1-9]/.test(s);return (neg?'-':'')+pre+ip+(dp!==undefined?'.'+dp:'')+(pct?'%':'')+suf;}
class XPlug extends FunctionPlugin{
 irr(ast,st){return this.runFunction(ast.args,st,this.metadata('IRR'),(r,g)=>{const cf=nums(r);const npv=x=>cf.reduce((s,c,i)=>s+c/Math.pow(1+x,i),0),d=x=>cf.reduce((s,c,i)=>s-i*c/Math.pow(1+x,i+1),0);let x=g;for(let k=0;k<200;k++){const n=npv(x),dd=d(x);if(!isFinite(n)||dd===0)break;const nx=x-n/dd;if(Math.abs(nx-x)<1e-13)return nx;x=nx;}return Math.abs(npv(x))<1e-7?x:new CellError(ErrorType.NUM);});}
 pct(ast,st){return this.runFunction(ast.args,st,this.metadata('PERCENTILE.INC'),(r,k)=>{const a=sorted(r);if(!a.length||k<0||k>1)return new CellError(ErrorType.NUM);return interp(a,k);});}
 quart(ast,st){return this.runFunction(ast.args,st,this.metadata('QUARTILE.INC'),(r,q)=>{const a=sorted(r);q=Math.trunc(q);if(!a.length||q<0||q>4)return new CellError(ErrorType.NUM);return interp(a,q/4);});}
 mode(ast,st){return this.runFunction(ast.args,st,this.metadata('MODE.SNGL'),(...rs)=>{const a=rs.flatMap(nums);const m=new Map();let best=null,bc=1;for(const x of a){const c=(m.get(x)||0)+1;m.set(x,c);if(c>bc){bc=c;best=x;}}return best===null?new CellError(ErrorType.NA):best;});}
 rank(ast,st){return this.runFunction(ast.args,st,this.metadata('RANK'),(x,r,o)=>{const a=nums(r);if(!a.includes(x))return new CellError(ErrorType.NA);return 1+a.filter(y=>o?y<x:y>x).length;});}
 sumpow(ast,st){return this.runFunction(ast.args,st,this.metadata('XSUMPOW'),(a,n,b)=>{let s=0;for(let i=1;i<=n;i++)s+=Math.pow(i,b);return a*s;});}
 nfn(ast,st){return this.runFunction(ast.args,st,this.metadata('N'),(v)=>{if(v&&typeof v==='object'&&'val' in v)v=v.val;return typeof v==='number'?v:typeof v==='boolean'?(v?1:0):0;});}
 xindex(ast,st){return this.runFunction(ast.args,st,this.metadata('XINDEX'),(r,a,b)=>{const d=r&&r.data?r.data:(r&&typeof r.rawData==='function'?r.rawData():[[r]]);let i,j;if(b===undefined){if(d.length===1){i=0;j=a-1;}else{i=a-1;j=0;}}else{i=a-1;j=b-1;}const row=d[i];if(!row||row[j]===undefined)return new CellError(ErrorType.REF);return row[j];});}
 xnsd(ast,st){return this.runFunction(ast.args,st,this.metadata('XNORMSDIST'),(z)=>{const t=1/(1+0.2316419*Math.abs(z));return 0.5*(1+Math.sign(z)*erf(Math.abs(z)/Math.SQRT2));});}
 xint(ast,st){return this.runFunction(ast.args,st,this.metadata('XINT'),(x)=>{const r=Math.round(x);return Math.abs(x-r)<1e-10*Math.max(1,Math.abs(x))?r:Math.floor(x);});}
 xavgn(ast,st){return this.runFunction(ast.args,st,this.metadata('XAVGN'),(r,n)=>{const a=[...r.valuesFromTopLeftCorner()].slice(0,n).filter(x=>typeof x==='number');return a.length?a.reduce((s,x)=>s+x,0)/a.length:new CellError(ErrorType.DIV_BY_ZERO);});}
 icpt(ast,st){return this.runFunction(ast.args,st,this.metadata('INTERCEPT'),(ry,rx)=>{const Y=[...ry.valuesFromTopLeftCorner()],X=[...rx.valuesFromTopLeftCorner()];const p=[];for(let i=0;i<Y.length;i++)if(typeof Y[i]==='number'&&typeof X[i]==='number')p.push([X[i],Y[i]]);const n=p.length;if(n<2)return new CellError(ErrorType.DIV_BY_ZERO);const mx=p.reduce((s,q)=>s+q[0],0)/n,my=p.reduce((s,q)=>s+q[1],0)/n;let sxy=0,sxx=0;for(const [x,y] of p){sxy+=(x-mx)*(y-my);sxx+=(x-mx)**2;}if(sxx===0)return new CellError(ErrorType.DIV_BY_ZERO);return my-sxy/sxx*mx;});}
 xvalue(ast,st){return this.runFunction(ast.args,st,this.metadata('VALUE'),(v)=>{if(typeof v==='number')return v;const n=Number(String(v).trim().replace(/,/g,''));return isNaN(n)||String(v).trim()===''?new CellError(ErrorType.VALUE):n;});}
 xmatch(ast,st){return this.runFunction(ast.args,st,this.metadata('MATCH'),(x,r,t)=>{if(x&&typeof x==='object'&&'val' in x)x=x.val;let a=r&&typeof r.valuesFromTopLeftCorner==='function'?[...r.valuesFromTopLeftCorner()]:[r];a=a.map(v=>v&&typeof v==='object'&&'val' in v?v.val:v);
  const cmp=(u,v)=>typeof u==='string'&&typeof v==='string'?u.toLowerCase().localeCompare(v.toLowerCase()):(u<v?-1:u>v?1:0);const same=(u,v)=>typeof u===typeof v;
  if(t===0){for(let i=0;i<a.length;i++)if(same(a[i],x)&&cmp(a[i],x)===0)return i+1;return new CellError(ErrorType.NA);}
  let best=-1;for(let i=0;i<a.length;i++){if(!same(a[i],x))continue;const c=cmp(a[i],x);if(t>0){if(c<=0)best=i;else break;}else{if(c>=0)best=i;else break;}}
  return best<0?new CellError(ErrorType.NA):best+1;});}
 firstSize(ast,st){const a=ast.args[0];if(a&&a.start&&a.end)return new ArraySize(a.end.col-a.start.col+1,a.end.row-a.start.row+1);return ArraySize.error();}
 xslice(ast,st){return this.runFunction(ast.args,st,this.metadata('XSLICE'),(r,a,b)=>{const v=[...r.valuesFromTopLeftCorner()];const out=v.map(()=>'');for(let i=a;i<=b;i++)out[i-a]=v[i-1];const W=(r.width?r.width():1);const rows=[];for(let i=0;i<out.length;i+=W)rows.push(out.slice(i,i+W));return SimpleRangeValue.onlyValues(rows);});}
 xrows(ast,st){const a=ast.args[0];const r0=a.start.row+1;return this.runFunction(ast.args,st,this.metadata('XROWS'),(r,x,y)=>{const n=r.height();const out=[];for(let i=0;i<n;i++)out.push([i<=y-x?r0+x-1+i:'']);return SimpleRangeValue.onlyValues(out);});}
 sprod(ast,st){return this.runFunction(ast.args,st,this.metadata('SUMPRODUCT'),(...rs)=>{const A=rs.map(r=>r&&typeof r.valuesFromTopLeftCorner==='function'?[...r.valuesFromTopLeftCorner()]:[r]);for(const a of A)for(const v of a)if(v instanceof CellError)return v;const L=Math.min(...A.map(a=>a.length));let s=0;for(let i=0;i<L;i++){let p=1;for(const a of A){let v=a[i];if(v&&typeof v==='object'&&'val' in v)v=v.val;p*=typeof v==='number'?v:0;}s+=p;}return s;});}
 xfirst(ast,st){return this.runFunction(ast.args,st,this.metadata('XFIRST'),(r,n)=>{const d=r.data||r.rawData();let k=0;return SimpleRangeValue.onlyValues(d.map(row=>row.map(v=>(k++<n)?v:'')));});}
 xrown(ast,st){const a=ast.args[0];const r0=a.start.row+1;return this.runFunction(ast.args,st,this.metadata('XROWN'),(r,n)=>{const d=r.data||r.rawData();let k=0;return SimpleRangeValue.onlyValues(d.map((row,i)=>row.map(()=>(k++<n)?r0+i:'')));});}
 xcnttxt(ast,st){return this.runFunction(ast.args,st,this.metadata('XCNTTXT'),(r)=>[...r.valuesFromTopLeftCorner()].filter(v=>(typeof v==='string'&&v.length>0)||typeof v==='number'||(v&&typeof v==='object'&&'val' in v)).length);}
 slope(ast,st){return this.runFunction(ast.args,st,this.metadata('SLOPE'),(ry,rx)=>{const Y=[...ry.valuesFromTopLeftCorner()],X=[...rx.valuesFromTopLeftCorner()];const p=[];for(let i=0;i<Y.length;i++)if(typeof Y[i]==='number'&&typeof X[i]==='number')p.push([X[i],Y[i]]);const n=p.length;if(n<2)return new CellError(ErrorType.DIV_BY_ZERO);const mx=p.reduce((s,q)=>s+q[0],0)/n,my=p.reduce((s,q)=>s+q[1],0)/n;let sxy=0,sxx=0;for(const [x,y] of p){sxy+=(x-mx)*(y-my);sxx+=(x-mx)**2;}return sxx===0?new CellError(ErrorType.DIV_BY_ZERO):sxy/sxx;});}
 text(ast,st){return this.runFunction(ast.args,st,this.metadata('TEXT'),(v,f)=>{if(v instanceof CellError)return v;if(v&&typeof v==='object'&&'val' in v)v=v.val;return typeof v==='number'?xfmt(v,f):String(v);});}
}
const R={argumentType:T.RANGE},N={argumentType:T.NUMBER};
XPlug.implementedFunctions={
 'IRR':{method:'irr',parameters:[R,{argumentType:T.NUMBER,defaultValue:0.1}]},
 'PERCENTILE.INC':{method:'pct',parameters:[R,N]},'PERCENTILE':{method:'pct',parameters:[R,N]},
 'QUARTILE.INC':{method:'quart',parameters:[R,N]},'QUARTILE':{method:'quart',parameters:[R,N]},
 'MODE.SNGL':{method:'mode',parameters:[R],repeatLastArgs:1},'MODE':{method:'mode',parameters:[R],repeatLastArgs:1},
 'RANK':{method:'rank',parameters:[N,R,{argumentType:T.NUMBER,defaultValue:0}]},'RANK.EQ':{method:'rank',parameters:[N,R,{argumentType:T.NUMBER,defaultValue:0}]},
 'XSUMPOW':{method:'sumpow',parameters:[N,N,N]},
 'XINDEX':{method:'xindex',parameters:[R,N,{argumentType:T.NUMBER,optionalArg:true}]},
 'XNORMSDIST':{method:'xnsd',parameters:[N]},'XINT':{method:'xint',parameters:[N]},'XAVGN':{method:'xavgn',parameters:[R,N]},'INTERCEPT':{method:'icpt',parameters:[R,R]},'VALUE':{method:'xvalue',parameters:[{argumentType:T.SCALAR}]},
 'MATCH':{method:'xmatch',parameters:[{argumentType:T.SCALAR},R,{argumentType:T.NUMBER,defaultValue:1}]},
 'XFIRST':{method:'xfirst',parameters:[R,N],arraySizeMethod:'firstSize',vectorizationForbidden:true},'XROWN':{method:'xrown',parameters:[R,N],arraySizeMethod:'firstSize',vectorizationForbidden:true},'XSLICE':{method:'xslice',parameters:[R,N,N],arraySizeMethod:'firstSize',vectorizationForbidden:true},'XROWS':{method:'xrows',parameters:[R,N,N],arraySizeMethod:'firstSize',vectorizationForbidden:true},'SUMPRODUCT':{method:'sprod',parameters:[R],repeatLastArgs:1},'XCNTTXT':{method:'xcnttxt',parameters:[R]},'SLOPE':{method:'slope',parameters:[R,R]},
 'N':{method:'nfn',parameters:[{argumentType:T.SCALAR}]},
 'TEXT':{method:'text',parameters:[{argumentType:T.SCALAR},{argumentType:T.STRING}]}};
try{HyperFormula.unregisterFunction('TEXT');}catch(e){}
try{HyperFormula.unregisterFunction('N');}catch(e){}
try{HyperFormula.unregisterFunction('MATCH');}catch(e){}
try{HyperFormula.unregisterFunction('SLOPE');}catch(e){}
try{HyperFormula.unregisterFunction('SUMPRODUCT');}catch(e){}
const tr={};for(const k of Object.keys(XPlug.implementedFunctions))tr[k]=k;
HyperFormula.registerFunctionPlugin(XPlug,{enGB:tr});
root.xfmt=xfmt;
})(typeof window!=='undefined'?window:globalThis);
