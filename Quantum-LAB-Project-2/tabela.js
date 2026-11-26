/* Quantum LAB — Tabela Periódica: busca, filtro por categoria e detalhe */
(function () {
  var els = Array.prototype.slice.call(document.querySelectorAll('.el'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var busca = document.getElementById('busca-el');
  var dlg = document.getElementById('detalhe');
  var catAtiva = '';

  function norm(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function filtrar() {
    var q = norm(busca.value.trim());
    var vistas = {};
    els.forEach(function (el) {
      var ok = true;
      if (catAtiva && el.getAttribute('data-cat') !== catAtiva) ok = false;
      if (ok && q) {
        var alvo = norm(el.getAttribute('data-nome')) + ' ' + norm(el.getAttribute('data-sym')) + ' ' + el.getAttribute('data-z');
        if (alvo.indexOf(q) === -1) ok = false;
      }
      el.classList.toggle('apagado', !ok);
      if (ok) vistas[el.getAttribute('data-cat')] = true;
    });
    chips.forEach(function (c) {
      c.classList.toggle('apagado', !!q && !vistas[c.getAttribute('data-cat')]);
    });
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var cat = c.getAttribute('data-cat');
      catAtiva = (catAtiva === cat) ? '' : cat;
      chips.forEach(function (x) { x.classList.toggle('ativo', x.getAttribute('data-cat') === catAtiva); });
      filtrar();
    });
  });

  busca.addEventListener('input', filtrar);

  function set(id, v) { document.getElementById(id).textContent = v; }

  els.forEach(function (el) {
    el.addEventListener('click', function () {
      var a = function (n) { return el.getAttribute('data-' + n); };
      var cartao = document.getElementById('d-cartao');
      cartao.className = 'el-cartao cat-' + a('cat');
      set('d-z', a('z'));
      set('d-sym', a('sym'));
      set('d-nome', a('nome'));
      set('d-z2', a('z'));
      set('d-massa', a('massa'));
      set('d-cat', a('catnome'));
      set('d-per', a('per') + 'º');
      set('d-grupo', a('grupo'));
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    });
  });

  document.getElementById('d-fechar').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
})();
