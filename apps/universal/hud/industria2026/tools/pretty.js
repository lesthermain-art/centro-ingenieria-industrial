<style id="tipografia-formulas">main sub,main sup{font-size:.72em;line-height:0;position:relative}main sub{vertical-align:baseline;bottom:-.28em}main sup{vertical-align:baseline;top:-.45em}</style>
<script id="tipografia-formulas-js">
/* Subíndices y superíndices reales en fórmulas: x_ab -> x<sub>ab</sub>, x^2 -> x<sup>2</sup> */
(function(){
  var SKIP='script,style,textarea,input,select,option,code,pre,kbd,[data-nopretty],.path,.xl,.excel';
  var RS=/([A-Za-zÀ-ÿΑ-Ωα-ω0-9\)\]′'])_(\{[^}]{1,24}\}|[A-Za-zÁÉÍÓÚáéíóúñÑα-ωΑ-Ω0-9]{1,14})/g;
  var RP=/([A-Za-zÀ-ÿΑ-Ωα-ω0-9\)\]])\^(\{[^}]{1,24}\}|\((?:[^()]|\([^()]*\)){1,30}\)|[−\-]?[0-9]+(?:[.,][0-9]+)?|[A-Za-zα-ω])/g;
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function strip(x){return (x.charAt(0)==='{'||x.charAt(0)==='(')?x.slice(1,-1):x;}
  function bad(t){return /\.xls|\.html|https?:|\d_[A-ZÁÉÍÓÚ][a-záéíóúñ]+_|[A-Za-z]_[A-Za-z]+_[A-Za-z]+_/.test(t);}
  var busy=false;
  function run(root){
    if(busy||!root)return; busy=true;
    try{
      var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,list=[];
      while((n=w.nextNode())){var v=n.nodeValue; if(v.indexOf('_')<0&&v.indexOf('^')<0)continue;
        var pe=n.parentElement; if(!pe||pe.closest(SKIP)||bad(v))continue; list.push(n);}
      list.forEach(function(n){
        var h=esc(n.nodeValue), o=h;
        h=h.replace(RS,function(m,a,b){return a+'<sub>'+strip(b)+'</sub>';});
        h=h.replace(RP,function(m,a,b){return a+'<sup>'+strip(b)+'</sup>';});
        if(h!==o){var s=document.createElement('span');s.className='fx';s.innerHTML=h;n.parentNode.replaceChild(s,n);}
      });
    }catch(e){}
    busy=false;
  }
  var t=null;
  function sched(){if(t)return;t=setTimeout(function(){t=null;run(document.querySelector('main')||document.body);},30);}
  function start(){
    var r=document.querySelector('main')||document.body; run(r);
    new MutationObserver(function(){if(!busy)sched();}).observe(r,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
</script>
