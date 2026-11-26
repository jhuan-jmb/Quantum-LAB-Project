/* Quantum LAB — abas Conteúdo/Atividades e correção das questões */
(function () {
  var abas = document.querySelectorAll('.aba');
  var paineis = document.querySelectorAll('.painel-aba');
  var corpo = document.getElementById('corpo');
  var placar = document.getElementById('placar');
  var acertosEl = document.getElementById('acertos');
  var resultado = document.getElementById('resultado');
  var refazer = document.getElementById('refazer');
  var atividades = document.getElementById('atividades');
  var total = parseInt(atividades.getAttribute('data-total'), 10);
  var acertos = 0;
  var respondidas = 0;

  function mostrar(id) {
    paineis.forEach(function (p) { p.hidden = (p.id !== id); });
    abas.forEach(function (a) {
      var on = a.getAttribute('data-alvo') === id;
      a.classList.toggle('ativa', on);
      a.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    placar.hidden = (id !== 'atividades');
    corpo.scrollTop = 0;
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }

  document.querySelectorAll('[data-alvo]').forEach(function (el) {
    el.addEventListener('click', function () { mostrar(el.getAttribute('data-alvo')); });
  });

  document.querySelectorAll('.questao').forEach(function (q) {
    var opcoes = q.querySelectorAll('.opcao');
    opcoes.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (q.getAttribute('data-feita')) return;
        q.setAttribute('data-feita', '1');
        var ok = btn.getAttribute('data-ok') === '1';
        opcoes.forEach(function (o) {
          o.disabled = true;
          if (o.getAttribute('data-ok') === '1') o.classList.add('certa');
          else if (o === btn) o.classList.add('errada');
          else o.classList.add('apagada');
        });
        q.querySelector('.explicacao').hidden = false;
        respondidas++;
        if (ok) acertos++;
        acertosEl.textContent = acertos;
        if (respondidas === total) finalizar();
      });
    });
  });

  function finalizar() {
    var pct = Math.round((acertos / total) * 100);
    var msg = pct === 100 ? 'Perfeito! Você acertou tudo.'
            : pct >= 70 ? 'Muito bom! Você domina boa parte do capítulo.'
            : 'Vale rever o conteúdo e tentar de novo.';
    resultado.innerHTML = msg + '<small>' + acertos + ' de ' + total + ' questões corretas (' + pct + '%).</small>';
    resultado.hidden = false;
    refazer.hidden = false;
    resultado.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  refazer.addEventListener('click', function () {
    acertos = 0; respondidas = 0;
    acertosEl.textContent = '0';
    resultado.hidden = true;
    refazer.hidden = true;
    document.querySelectorAll('.questao').forEach(function (q) {
      q.removeAttribute('data-feita');
      q.querySelector('.explicacao').hidden = true;
      q.querySelectorAll('.opcao').forEach(function (o) {
        o.disabled = false;
        o.classList.remove('certa', 'errada', 'apagada');
      });
    });
    corpo.scrollTop = 0;
  });

  if (location.hash === '#atividades') mostrar('atividades');
})();
