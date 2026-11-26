
(function () {
  var KEY = 'quantumlab.perfil';
  var PADRAO = { nome: 'NOME', usuario: 'user123', cor: '#8338ff', foto: '' };
  var CORES = ['#8338ff', '#1fd3ee', '#f9cf17', '#ff6b81', '#3ddc97', '#ff9f43'];

  function ler() {
    try {
      var r = localStorage.getItem(KEY);
      if (r) return Object.assign({}, PADRAO, JSON.parse(r));
    } catch (e) {}
    return Object.assign({}, PADRAO);
  }

  function gravar(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); return true; }
    catch (e) { return false; }
  }

  /* ---------- Aplicar nas páginas ---------- */
  function aplicar(p) {
    var nome = document.querySelector('.perfil-nome');
    if (nome) nome.textContent = p.nome;

    var usuario = document.querySelector('.perfil-usuario');
    if (usuario) usuario.textContent = '@' + p.usuario;

    var svg = document.querySelector('svg.avatar');
    var img = document.querySelector('img.avatar-foto');
    if (svg) {
      svg.style.setProperty('--avatar-cor', p.cor);
      svg.hidden = !!p.foto;
    }
    if (img) {
      if (p.foto) { img.src = p.foto; img.hidden = false; } else { img.hidden = true; }
    }

    var saud = document.querySelector('[data-perfil="primeiro-nome"]');
    if (saud) {
      var personalizado = p.nome && p.nome !== PADRAO.nome;
      saud.textContent = personalizado ? p.nome.split(/\s+/)[0] : 'User';
    }
  }

  var atual = ler();
  aplicar(atual);

  /* ---------- Edição (só na página Perfil) ---------- */
  var dlg = document.getElementById('editar-perfil');
  if (!dlg) return;

  var form = document.getElementById('form-perfil');
  var inNome = document.getElementById('ep-nome');
  var inUser = document.getElementById('ep-usuario');
  var inFoto = document.getElementById('ep-foto');
  var btnRemover = document.getElementById('ep-remover');
  var erro = document.getElementById('ep-erro');
  var prev = document.getElementById('ep-preview');
  var cores = document.getElementById('ep-cores');
  var rascunho = null;

  CORES.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ep-cor';
    b.style.background = c;
    b.setAttribute('data-cor', c);
    b.setAttribute('aria-label', 'Cor ' + c);
    b.addEventListener('click', function () { rascunho.cor = c; desenhar(); });
    cores.appendChild(b);
  });

  function desenhar() {
    prev.style.backgroundColor = rascunho.cor;
    prev.style.backgroundImage = rascunho.foto ? 'url("' + rascunho.foto + '")' : 'none';
    prev.classList.toggle('com-foto', !!rascunho.foto);
    btnRemover.hidden = !rascunho.foto;
    Array.prototype.forEach.call(cores.children, function (b) {
      b.classList.toggle('ativa', b.getAttribute('data-cor') === rascunho.cor);
      b.setAttribute('aria-pressed', b.getAttribute('data-cor') === rascunho.cor ? 'true' : 'false');
    });
  }

  function abrir(e) {
    if (e) e.preventDefault();
    rascunho = Object.assign({}, atual);
    inNome.value = atual.nome === PADRAO.nome ? '' : atual.nome;
    inUser.value = atual.usuario;
    inFoto.value = '';
    erro.textContent = '';
    desenhar();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    inNome.focus();
  }

  document.querySelectorAll('.btn-lapis, .painel-editar').forEach(function (el) {
    el.addEventListener('click', abrir);
  });

  document.getElementById('ep-cancelar').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  btnRemover.addEventListener('click', function () { rascunho.foto = ''; inFoto.value = ''; desenhar(); });

  /* Foto: recorta quadrado e reduz para 256 px (cabe no armazenamento do navegador) */
  inFoto.addEventListener('change', function () {
    var f = inFoto.files && inFoto.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) { erro.textContent = 'Escolha um arquivo de imagem.'; return; }
    var leitor = new FileReader();
    leitor.onload = function () {
      var im = new Image();
      im.onload = function () {
        var lado = Math.min(im.width, im.height);
        var c = document.createElement('canvas');
        c.width = c.height = 256;
        c.getContext('2d').drawImage(im, (im.width - lado) / 2, (im.height - lado) / 2, lado, lado, 0, 0, 256, 256);
        rascunho.foto = c.toDataURL('image/jpeg', 0.85);
        erro.textContent = '';
        desenhar();
      };
      im.onerror = function () { erro.textContent = 'Não foi possível ler essa imagem.'; };
      im.src = leitor.result;
    };
    leitor.readAsDataURL(f);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nome = inNome.value.trim().replace(/\s+/g, ' ');
    var user = inUser.value.trim().replace(/^@+/, '');
    if (!nome) { erro.textContent = 'Digite um nome.'; inNome.focus(); return; }
    if (!/^[A-Za-z0-9_.]{3,20}$/.test(user)) {
      erro.textContent = 'O usuário deve ter de 3 a 20 caracteres: letras, números, "_" ou ".".';
      inUser.focus();
      return;
    }
    rascunho.nome = nome;
    rascunho.usuario = user;
    if (!gravar(rascunho)) {
      erro.textContent = 'Não foi possível salvar neste navegador (armazenamento cheio ou bloqueado).';
      return;
    }
    atual = rascunho;
    aplicar(atual);
    dlg.close();
  });
})();
