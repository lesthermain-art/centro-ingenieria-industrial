/* API común de los módulos de la app universal (ver MODULOS.md) */
(function(){
  'use strict';
  var id = (location.pathname.match(/mod\/([^\/]+)\//) || [, 'mod'])[1];
  var hub = null; try { if (parent !== window && parent.CIU_HUB) hub = parent.CIU_HUB; } catch (e) {}
  function toast(t){ if (hub) return hub.toast(t); var e = document.getElementById('ciu-toast');
    if (!e) { e = document.createElement('div'); e.id = 'ciu-toast'; e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#d9b45a;color:#111;padding:10px 16px;border-radius:12px;font-weight:600;z-index:99;transition:.25s;opacity:0'; document.body.appendChild(e); }
    e.textContent = t; e.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(function(){ e.style.opacity = 0; }, 1800); }
  window.CIU = {
    id: id,
    ls: function(k, v){ try { if (v === undefined) return JSON.parse(localStorage.getItem('ciu:' + id + ':' + k) || 'null'); if (v === null) localStorage.removeItem('ciu:' + id + ':' + k); else localStorage.setItem('ciu:' + id + ':' + k, JSON.stringify(v)); } catch (e) { return null; } },
    informe: function(o){ if (hub) return hub.informe(o); toast('Abra el módulo desde la app para exportar el informe'); },
    irCalc: function(c, pagina){ if (hub) hub.irCalc(c, pagina); },
    irLibro: function(b, p){ if (hub) hub.irLibro(b, p || 1); },
    toast: toast
  };
})();
