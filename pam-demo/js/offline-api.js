(() => {
  const books = [
    {id:1,titulo:'Dom Casmurro',autor:'Machado de Assis',categoria:'Literatura',total_exemplares:3,disponiveis:2},
    {id:2,titulo:'O Cortiço',autor:'Aluísio Azevedo',categoria:'Literatura',total_exemplares:2,disponiveis:1},
    {id:3,titulo:'Fundamentos de Matemática Elementar',autor:'Gelson Iezzi',categoria:'Didático',total_exemplares:4,disponiveis:4},
    {id:4,titulo:'Vidas Secas',autor:'Graciliano Ramos',categoria:'Paradidático',total_exemplares:3,disponiveis:2},
    {id:5,titulo:'Turma da Mônica: Grandes Aventuras',autor:'Mauricio de Sousa',categoria:'Quadrinhos',total_exemplares:2,disponiveis:2},
    {id:6,titulo:'Dicionário Escolar da Língua Portuguesa',autor:'Vários Autores',categoria:'Referência',total_exemplares:2,disponiveis:2}
  ];
  const localDate = offset => { const d = new Date(); d.setDate(d.getDate()+offset); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  let loans = [
    {id:1,livro_id:1,aluno_id:1,titulo:'Dom Casmurro',aluno:'Estudante de demonstração',turma:'2º DS',data_emprestimo:localDate(-4),data_prevista:localDate(5),data_devolucao:null,dias_restantes:5},
    {id:2,livro_id:2,aluno_id:2,titulo:'O Cortiço',aluno:'Leitor de demonstração',turma:'1º DS',data_emprestimo:localDate(-10),data_prevista:localDate(-2),data_devolucao:null,dias_restantes:-2},
    {id:3,livro_id:4,aluno_id:1,titulo:'Vidas Secas',aluno:'Estudante de demonstração',turma:'2º DS',data_emprestimo:localDate(-20),data_prevista:localDate(-12),data_devolucao:localDate(-11),dias_restantes:0}
  ];
  const norm = value => String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
  const response = value => ({ok:true,status:200,json:async()=>value});
  const paramsFrom = value => new URLSearchParams(String(value||'').replace(/^\?/,'').replace(/^&/,''));
  window.fetch = async (input, init={}) => {
    const url = typeof input === 'string' ? input : input.url;
    if (!String(url).includes('api/index.php')) return Promise.reject(new Error('A demonstração offline não acessa serviços externos.'));
    const qs = String(url).split('?')[1]||'';
    const params = paramsFrom(qs);
    const resource = params.get('resource');
    const method = String(init.method||'GET').toUpperCase();
    let body={}; try { body=init.body?JSON.parse(init.body):{}; } catch {}
    if (resource==='catalogo') {
      const q=norm(params.get('q')), cat=params.get('categoria')||'Todas';
      return response({livros:books.filter(b=>(!q||norm(b.titulo+' '+b.autor).includes(q))&&(cat==='Todas'||b.categoria===cat)).map(b=>({...b}))});
    }
    if (resource==='painel') return response({livros:books.length,exemplares:books.reduce((n,b)=>n+b.total_exemplares,0),ativos:loans.filter(l=>!l.data_devolucao).length,atrasados:loans.filter(l=>!l.data_devolucao&&l.data_prevista<localDate(0)).length});
    if (resource==='meus-emprestimos') return response({emprestimos:loans.filter(l=>l.aluno_id===1).map(l=>({...l}))});
    if (resource==='alunos') return response({alunos:[{id:1,nome:'Estudante de demonstração',ra:'000001',turma:'2º DS'},{id:2,nome:'Leitor de demonstração',ra:'000002',turma:'1º DS'}]});
    if (resource==='solicitar-emprestimo'&&method==='POST') return response({ok:true,mensagem:'Solicitação simulada para a apresentação. Nenhuma alteração foi salva no sistema real.'});
    if (resource==='emprestimos') {
      if (method==='GET') return response({emprestimos:loans.map(l=>({...l}))});
      if (method==='POST') { const b=books.find(x=>x.id===Number(body.livro_id)); const student=Number(body.aluno_id)||1; const person=student===1?'Estudante de demonstração':'Leitor de demonstração'; const days=Number(body.prazo)||7; if(b&&b.disponiveis>0){b.disponiveis--;loans.unshift({id:Date.now(),livro_id:b.id,aluno_id:student,titulo:b.titulo,aluno:person,turma:student===1?'2º DS':'1º DS',data_emprestimo:localDate(0),data_prevista:localDate(days),data_devolucao:null,dias_restantes:days});} return response({ok:true}); }
      if (method==='PUT') { const id=Number(params.get('id')); const loan=loans.find(l=>l.id===id); if(loan&&!loan.data_devolucao){loan.data_devolucao=localDate(0);const b=books.find(x=>x.id===loan.livro_id);if(b)b.disponiveis=Math.min(b.total_exemplares,b.disponiveis+1);} return response({ok:true}); }
    }
    if (resource==='livros') {
      const id=Number(params.get('id')||body.id);
      if (method==='GET') return response({livros:books.map(b=>({...b}))});
      if (method==='POST') { const b={id:Math.max(0,...books.map(x=>x.id))+1,titulo:String(body.titulo||'Livro demonstrativo'),autor:String(body.autor||'Autor'),categoria:String(body.categoria||'Literatura'),total_exemplares:Number(body.total_exemplares)||1,disponiveis:Number(body.total_exemplares)||1};books.push(b);return response({ok:true,livro:b}); }
      if (method==='PUT') { const b=books.find(x=>x.id===id); if(b)Object.assign(b,{titulo:body.titulo||b.titulo,autor:body.autor||b.autor,categoria:body.categoria||b.categoria,total_exemplares:Number(body.total_exemplares)||b.total_exemplares});return response({ok:true}); }
      if (method==='DELETE') { const i=books.findIndex(x=>x.id===id);if(i>=0)books.splice(i,1);return response({ok:true}); }
    }
    return response({ok:true});
  };
})();

