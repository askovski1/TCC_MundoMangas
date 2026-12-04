(() => {
  const roleButton=document.getElementById('demoRoleToggle');
  roleButton?.addEventListener('click',()=>{
    const admin=document.body.dataset.tipo!=='bibliotecario';
    document.body.dataset.tipo=admin?'bibliotecario':'aluno';
    document.body.dataset.nome=admin?'Bibliotecária (demonstração)':'Estudante de demonstração';
    roleButton.textContent=`Alternar visualização: ${admin?'Aluno':'Bibliotecário'}`;
    state.tab='catalogo';
    load();
  });
  document.addEventListener('submit',event=>{
    if(event.target.matches('.logout-form')){event.preventDefault();location.href='index.html';}
  },true);
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-action="read-online"]');
    if(!button)return;
    const card=button.closest('.book-card-rich');
    const title=card?.querySelector('.titulo')?.textContent?.trim();
    const match=Object.entries(window.PamObras||{}).find(([,name])=>name===title);
    if(match){event.preventDefault();event.stopImmediatePropagation();location.href=`leituras/index.html?obra=${encodeURIComponent(title)}`;}
  },true);
})();

