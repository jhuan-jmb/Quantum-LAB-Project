/* Quantum LAB — Exercícios variados: múltipla escolha, V/F, cálculo, associar e ordenar */
(function () {
  var abas = document.querySelectorAll('.aba');
  var paineis = document.querySelectorAll('.painel-aba');
  var corpo = document.getElementById('corpo');
  var acertosEl = document.getElementById('acertos');
  var pontos = 0;

  function mostrar(id) {
    paineis.forEach(function (p) { p.hidden = (p.id !== id); });
    abas.forEach(function (a) {
      var on = a.getAttribute('data-alvo') === id;
      a.classList.toggle('ativa', on);
      a.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    corpo.scrollTop = 0;
  }
  abas.forEach(function (a) {
    a.addEventListener('click', function () { mostrar(a.getAttribute('data-alvo')); });
  });

  function somar(n) { pontos += n; acertosEl.textContent = pontos; }

  function explicar(ex, texto) {
    var e = ex.querySelector('.explicacao');
    if (texto !== undefined) e.textContent = texto;
    e.hidden = false;
  }

  function travar(ex) { ex.setAttribute('data-feita', '1'); }
  function feita(ex) { return !!ex.getAttribute('data-feita'); }

  /* ---------- Múltipla escolha ---------- */
  document.querySelectorAll('.ex[data-tipo="mc"]').forEach(function (ex) {
    var ops = ex.querySelectorAll('.opcao');
    ops.forEach(function (b) {
      b.addEventListener('click', function () {
        if (feita(ex)) return;
        travar(ex);
        var ok = b.getAttribute('data-ok') === '1';
        ops.forEach(function (o) {
          o.disabled = true;
          if (o.getAttribute('data-ok') === '1') o.classList.add('certa');
          else if (o === b) o.classList.add('errada');
          else o.classList.add('apagada');
        });
        if (ok) somar(1);
        explicar(ex);
      });
    });
  });

  /* ---------- Verdadeiro ou falso ---------- */
  document.querySelectorAll('.ex[data-tipo="vf"]').forEach(function (ex) {
    var ops = ex.querySelectorAll('.opcao');
    var resp = ex.getAttribute('data-resp');
    ops.forEach(function (b) {
      b.addEventListener('click', function () {
        if (feita(ex)) return;
        travar(ex);
        var ok = b.getAttribute('data-v') === resp;
        ops.forEach(function (o) {
          o.disabled = true;
          if (o.getAttribute('data-v') === resp) o.classList.add('certa');
          else if (o === b) o.classList.add('errada');
          else o.classList.add('apagada');
        });
        if (ok) somar(1);
        explicar(ex);
      });
    });
  });

  /* ---------- Cálculo ---------- */
  document.querySelectorAll('.ex[data-tipo="calc"]').forEach(function (ex) {
    var campo = ex.querySelector('input');
    var btn = ex.querySelector('.btn-ver');
    var esperado = parseFloat(ex.getAttribute('data-resp'));
    var tol = parseFloat(ex.getAttribute('data-tol'));
    function verificar() {
      if (feita(ex)) return;
      var v = parseFloat(campo.value.replace(/\s/g, '').replace(',', '.'));
      if (isNaN(v)) { campo.focus(); return; }
      travar(ex);
      var ok = Math.abs(v - esperado) <= tol;
      campo.disabled = true;
      btn.disabled = true;
      campo.classList.add(ok ? 'certa' : 'errada');
      if (ok) somar(1);
      explicar(ex);
    }
    btn.addEventListener('click', verificar);
    campo.addEventListener('keydown', function (e) { if (e.key === 'Enter') verificar(); });
  });

  /* ---------- Associar ---------- */
  document.querySelectorAll('.ex[data-tipo="assoc"]').forEach(function (ex) {
    var btn = ex.querySelector('.btn-ver');
    btn.addEventListener('click', function () {
      if (feita(ex)) return;
      var sels = ex.querySelectorAll('select');
      for (var i = 0; i < sels.length; i++) {
        if (!sels[i].value) { sels[i].focus(); return; }
      }
      travar(ex);
      var certas = 0;
      sels.forEach(function (s) {
        var ok = s.value === s.getAttribute('data-resp');
        s.disabled = true;
        s.classList.add(ok ? 'certa' : 'errada');
        s.parentNode.querySelector('.marca').classList.add(ok ? 'certa' : 'errada');
        if (ok) certas++;
      });
      btn.disabled = true;
      somar(certas);
      var e = ex.querySelector('.explicacao');
      e.textContent = certas === sels.length
        ? 'Tudo certo! ' + certas + ' de ' + sels.length + '.'
        : certas + ' de ' + sels.length + ' corretas. As respostas marcadas com ✘ estão erradas.';
      e.hidden = false;
    });
  });

  /* ---------- Ordenar ---------- */
  document.querySelectorAll('.ex[data-tipo="ord"]').forEach(function (ex) {
    var lista = ex.querySelector('.ordem');
    var btn = ex.querySelector('.btn-ver');

    function atualizar() {
      var lis = lista.children;
      for (var i = 0; i < lis.length; i++) {
        lis[i].querySelector('.pos').textContent = i + 1;
        lis[i].querySelector('[data-d="-1"]').disabled = (i === 0) || feita(ex);
        lis[i].querySelector('[data-d="1"]').disabled = (i === lis.length - 1) || feita(ex);
      }
    }

    lista.addEventListener('click', function (e) {
      var s = e.target.closest('.seta');
      if (!s || feita(ex) || s.disabled) return;
      var li = s.closest('li');
      var d = parseInt(s.getAttribute('data-d'), 10);
      if (d === -1 && li.previousElementSibling) lista.insertBefore(li, li.previousElementSibling);
      if (d === 1 && li.nextElementSibling) lista.insertBefore(li.nextElementSibling, li);
      atualizar();
      var novo = li.querySelector('[data-d="' + d + '"]');
      (novo && !novo.disabled ? novo : s).focus();
    });

    btn.addEventListener('click', function () {
      if (feita(ex)) return;
      travar(ex);
      var tudo = true;
      Array.prototype.forEach.call(lista.children, function (li, i) {
        var ok = parseInt(li.getAttribute('data-id'), 10) === i;
        li.classList.add(ok ? 'certa' : 'errada');
        if (!ok) tudo = false;
      });
      btn.disabled = true;
      atualizar();
      if (tudo) somar(1);
      var e = ex.querySelector('.explicacao');
      e.textContent = tudo ? 'Ordem correta!' : 'Ordem correta: ' + e.getAttribute('data-correta') + '.';
      e.hidden = false;
    });

    atualizar();
  });
})();
