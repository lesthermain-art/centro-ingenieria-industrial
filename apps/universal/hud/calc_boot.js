/* acento elegido en la app y aviso de que la página corre dentro de ella */
(function(){var d=document.documentElement;function p(){try{var a=JSON.parse(localStorage.getItem('ciu:acento')||'"dorado"');d.setAttribute('data-acento',a);}catch(e){}}p();
if(window.parent!==window)d.classList.add('en-app');addEventListener('storage',p);addEventListener('message',function(e){if(e.data&&e.data.ciuAcento)d.setAttribute('data-acento',e.data.ciuAcento);});})();
