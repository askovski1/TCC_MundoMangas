(() => {
  const goToMyLoans = () => {
    if (new URLSearchParams(location.search).get('aba') !== 'meus-emprestimos') return;
    const root = document.querySelector('#appScreen') || document.body;
    const observer = new MutationObserver(() => {
      const tab = document.querySelector('[data-action="tab"][data-tab="meus-emprestimos"]');
      if (!tab) return;
      observer.disconnect();
      tab.click();
      history.replaceState({}, '', 'app.php#meus-emprestimos');
    });
    observer.observe(root, {childList: true, subtree: true});
  };

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action="request"]');
    if (!button || button.disabled) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const id = button.dataset.id;
    if (id) location.href = `app.php?retirar=${encodeURIComponent(id)}`;
  }, true);

  document.addEventListener('submit', async event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== 'requestForm') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const submit = form.querySelector('button[type="submit"], button:not([type])');
    if (submit) submit.disabled = true;
    try {
      const values = new FormData(form);
      const response = await fetch('api/index.php?resource=solicitar-emprestimo', {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'X-CSRF-Token': document.body.dataset.csrf || ''},
        body: JSON.stringify({livro_id: Number(new URLSearchParams(location.search).get('retirar')), nome: values.get('nome'), ra: values.get('ra'), prazo: Number(values.get('prazo'))})
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok === false) throw new Error(result.erro || 'Não foi possível registrar o empréstimo.');
      alert(result.mensagem || 'Empréstimo confirmado.');
      location.href = 'app.php?aba=meus-emprestimos';
    } catch (error) {
      alert(error.message || 'Não foi possível concluir a solicitação.');
      if (submit) submit.disabled = false;
    }
  }, true);
  goToMyLoans();
})();

