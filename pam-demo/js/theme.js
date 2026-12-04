/* CODEX-MARKER [PAM-APARENCIA]: tema compartilhado; atualizar todos os componentes aqui e manter biblioteca-theme/biblioteca-palette compatíveis. */
(function(){
  function apply(){
    let mode='light';
    try{mode=localStorage.getItem('biblioteca-theme')||'light';}catch(e){}
    document.documentElement.classList.toggle('dark',mode==='dark');
    delete document.documentElement.dataset.palette;
    if(document.body)document.body.classList.toggle('dark',mode==='dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(button=>{
      button.setAttribute('aria-pressed',String(mode==='dark'));
      button.setAttribute('aria-label',mode==='dark'?'Ativar modo claro':'Ativar modo escuro');
      const label=button.querySelector('[data-theme-label]');
      if(label)label.textContent=mode==='dark'?'Modo claro':'Modo escuro';else button.textContent=mode==='dark'?'Modo claro':'Modo escuro';
    });
  }
  window.BibliotecaTheme={apply, toggle(){try{localStorage.setItem('biblioteca-theme',document.documentElement.classList.contains('dark')?'light':'dark')}catch(e){}apply();}};
  document.addEventListener('click',event=>{const button=event.target.closest('[data-theme-toggle]');if(button){event.preventDefault();window.BibliotecaTheme.toggle();}});
  try{const mode=localStorage.getItem('biblioteca-theme');if(mode==='dark')document.documentElement.classList.add('dark');}catch(e){}
  document.addEventListener('DOMContentLoaded',apply);
})();

