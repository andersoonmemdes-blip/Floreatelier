const signup = document.querySelector('#cadastro');
const login = document.querySelector('#entrar');
const title = document.querySelector('#account-title');
const status = document.querySelector('#account-status');
const password = document.querySelector('#new-password');
const confirmation = document.querySelector('#confirm-password');

function syncMode() {
  const isLogin = location.hash === '#login';
  signup.hidden = isLogin;
  login.hidden = !isLogin;
  title.textContent = isLogin ? 'Entre na sua conta' : 'Criar uma conta';
  status.textContent = '';
  for (const link of document.querySelectorAll('[data-mode]')) {
    if ((link.dataset.mode === 'login') === isLogin) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function checkConfirmation() {
  confirmation.setCustomValidity(
    confirmation.value && password.value !== confirmation.value ? 'As senhas precisam ser iguais.' : ''
  );
}

password.addEventListener('input', checkConfirmation);
confirmation.addEventListener('input', checkConfirmation);

for (const form of [signup, login]) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    status.textContent = 'Prévia concluída. A autenticação por e-mail ainda precisa ser ativada.';
    form.reset();
  });
}

for (const button of document.querySelectorAll('[data-provider]')) {
  button.addEventListener('click', () => {
    status.textContent = button.dataset.provider === 'Google'
      ? 'O acesso com Google ainda precisa ser ativado.'
      : 'O acesso por telefone precisa de um serviço para enviar o código por SMS.';
  });
}

window.addEventListener('hashchange', syncMode);
syncMode();
