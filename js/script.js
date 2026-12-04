/* AMDEF - JavaScript organizado em funções */

/* ---------- Tema claro/escuro ---------- */
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = tema === 'dark' ? '☀️' : '🌙';
}
function iniciarTema() {
  let salvo = 'light';
  try { salvo = localStorage.getItem('amdef-tema') || 'light'; } catch (e) {}
  aplicarTema(salvo);
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const novo = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    aplicarTema(novo);
    try { localStorage.setItem('amdef-tema', novo); } catch (e) {}
  });
}

/* ---------- Menu mobile ---------- */
function iniciarMenu() {
  const toggle = document.getElementById('menuToggle');
  const lista = document.getElementById('navList');
  if (!toggle || !lista) return;
  toggle.addEventListener('click', () => {
    const aberto = lista.classList.toggle('aberto');
    toggle.setAttribute('aria-expanded', aberto);
  });
}

/* ---------- Contadores animados ---------- */
function animarContador(el) {
  const alvo = parseInt(el.dataset.alvo, 10);
  const prefixo = el.dataset.prefixo || '';
  const sufixo = el.dataset.sufixo || '';
  const passo = Math.max(1, Math.ceil(alvo / 60));
  let atual = 0;
  const timer = setInterval(() => {
    atual = Math.min(alvo, atual + passo);
    el.textContent = prefixo + atual + sufixo;
    if (atual >= alvo) clearInterval(timer);
  }, 25);
}
function iniciarContadores() {
  document.querySelectorAll('.contador').forEach(animarContador);
}

/* ---------- Filtro de projetos ---------- */
function filtrarProjetos(categoria) {
  const itens = document.querySelectorAll('.projeto');
  let visiveis = 0;
  itens.forEach(item => {
    const mostrar = categoria === 'todos' || item.dataset.categoria === categoria;
    item.classList.toggle('oculto', !mostrar);
    if (mostrar) visiveis++;
  });
  const c = document.getElementById('contador');
  if (c) c.textContent = visiveis + (visiveis === 1 ? ' projeto exibido' : ' projetos exibidos');
}
function iniciarFiltro() {
  const botoes = document.querySelectorAll('.filter-btn');
  botoes.forEach(b => b.addEventListener('click', () => {
    botoes.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    filtrarProjetos(b.dataset.filtro);
  }));
  if (botoes.length) filtrarProjetos('todos');
}

/* ---------- Máscara de telefone ---------- */
function mascararTelefone(input) {
  let v = input.value.replace(/\D/g, '').slice(0, 11);
  if (v.length > 6) v = v.replace(/^(\d{2})(\d{4,5})(\d{0,4}).*/, '($1) $2-$3');
  else if (v.length > 2) v = v.replace(/^(\d{2})(\d*)/, '($1) $2');
  input.value = v;
}

/* ---------- Validação de formulários ---------- */
function mostrarErro(campo, mensagem) {
  const wrap = campo.closest('.field');
  wrap.classList.add('invalido');
  wrap.querySelector('.erro').textContent = mensagem;
}
function limparErros(form) {
  form.querySelectorAll('.field').forEach(f => {
    f.classList.remove('invalido');
    const e = f.querySelector('.erro');
    if (e) e.textContent = '';
  });
}
function emailValido(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
function telefoneValido(v) { return v.replace(/\D/g, '').length >= 10; }
function idadeMinima(dataStr, minimo) {
  const nasc = new Date(dataStr), hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade >= minimo && idade < 110;
}

function validarContato(f) {
  let ok = true;
  if (f.nome.value.trim().length < 3) { mostrarErro(f.nome, 'Informe seu nome (mínimo 3 letras).'); ok = false; }
  if (!emailValido(f.email.value.trim())) { mostrarErro(f.email, 'Informe um e-mail válido.'); ok = false; }
  if (!f.assunto.value) { mostrarErro(f.assunto, 'Escolha um assunto.'); ok = false; }
  if (f.mensagem.value.trim().length < 10) { mostrarErro(f.mensagem, 'A mensagem precisa ter ao menos 10 caracteres.'); ok = false; }
  return ok;
}
function validarCurriculo(f) {
  let ok = true;
  if (f.nome.value.trim().length < 3) { mostrarErro(f.nome, 'Informe seu nome completo.'); ok = false; }
  if (!emailValido(f.email.value.trim())) { mostrarErro(f.email, 'Informe um e-mail válido.'); ok = false; }
  if (!telefoneValido(f.telefone.value)) { mostrarErro(f.telefone, 'Informe telefone com DDD.'); ok = false; }
  if (!f.nascimento.value || !idadeMinima(f.nascimento.value, 14)) { mostrarErro(f.nascimento, 'Informe uma data válida (mínimo 14 anos).'); ok = false; }
  if (!f.tipo.value) { mostrarErro(f.tipo, 'Selecione uma opção.'); ok = false; }
  if (!f.querySelector('input[name=escolaridade]:checked')) { mostrarErro(f.querySelector('input[name=escolaridade]'), 'Selecione a escolaridade.'); ok = false; }
  if (!f.querySelector('input[name=area]:checked')) { mostrarErro(f.querySelector('input[name=area]'), 'Marque ao menos uma área de interesse.'); ok = false; }
  if (f.resumo.value.trim().length < 20) { mostrarErro(f.resumo, 'Conte um pouco sobre você (mínimo 20 caracteres).'); ok = false; }
  if (!f.lgpd.checked) { mostrarErro(f.lgpd, 'É necessário autorizar o uso dos dados.'); ok = false; }
  return ok;
}

function exibirMensagem(form, tipo, texto) {
  const box = form.querySelector('.msg');
  box.className = 'msg ' + (tipo === 'ok' ? 'sucesso' : 'falha');
  box.textContent = texto;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function iniciarFormulario(id, validar, textoSucesso) {
  const form = document.getElementById(id);
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    limparErros(form);
    if (validar(form)) {
      exibirMensagem(form, 'ok', textoSucesso);   // simulação de envio
      form.reset();
    } else {
      exibirMensagem(form, 'erro', 'Corrija os campos destacados e tente novamente.');
    }
  });
  const tel = form.querySelector('input[type=tel]');
  if (tel) tel.addEventListener('input', () => mascararTelefone(tel));
}

/* ---------- Imagem de reserva e rodapé ---------- */
function tratarImagensQuebradas() {
  document.querySelectorAll('img[data-fallback]').forEach(img => {
    img.addEventListener('error', () => {
      const d = document.createElement('div');
      d.className = 'img-fallback';
      d.textContent = img.dataset.fallback;
      img.replaceWith(d);
    });
    if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
  });
}
function atualizarAno() {
  const a = document.getElementById('ano');
  if (a) a.textContent = new Date().getFullYear();
}

/* ---------- Gerenciador de Links Ativos no Menu ---------- */
function gerenciarLinksMenu() {
  const links = document.querySelectorAll('.nav-list a:not(.theme-toggle)');
  const pathAtual = window.location.pathname.split('/').pop() || 'index.html';

  links.forEach(link => {
    const href = link.getAttribute('href');

    // Reseta o estado inicial do link antes de checar as URLs reais
    link.classList.remove('active');
    link.removeAttribute('aria-current');

    // 1. Regra para quando clica diretamente no link da Diretoria
    if (link.id === 'nav-diretoria' || href === '#diretoria') {
      link.addEventListener('click', function(e) {
        if (pathAtual === 'index.html' || pathAtual === '') {
          e.preventDefault();
          links.forEach(l => l.classList.remove('active'));
          this.classList.add('active');
          this.setAttribute('aria-current', 'page');
          document.getElementById('diretoria')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // 2. Regra geral baseada no nome do arquivo HTML carregado na tela
    if (href === pathAtual) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ---------- Inicialização ---------- */
document.addEventListener('DOMContentLoaded', () => {
  iniciarTema();
  iniciarMenu();
  iniciarContadores();
  iniciarFiltro();
  iniciarFormulario('formContato', validarContato, 'Sua mensagem foi enviada com sucesso! Retornaremos em breve.');
  iniciarFormulario('formCurriculo', validarCurriculo, 'Cadastro realizado com sucesso! Seu currículo entrou no Banco de Currículos PcD.');
  tratarImagensQuebradas();
  atualizarAno();
  gerenciarLinksMenu();
});
