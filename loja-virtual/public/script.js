// ===== CARRINHO DE COMPRAS =====
const carrinho = [];
let produtos = [];

const listaCarrinho = document.getElementById('lista-carrinho');
const totalCarrinho = document.getElementById('total-carrinho');
const botaoFinalizar = document.getElementById('botao-finalizar');
const mensagemCarrinho = document.getElementById('mensagem-carrinho');

function renderizarCarrinho() {
    listaCarrinho.innerHTML = '';

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = '<li>O carrinho está vazio.</li>';
        totalCarrinho.textContent = 'Total: R$ 0.00';
        return;
    }

    carrinho.forEach(item => {
        const li = document.createElement('li');

        const span = document.createElement('span');
        span.textContent = `${item.nome} x ${item.quantidade} - R$ ${(item.preco * item.quantidade).toFixed(2)}`;
        li.appendChild(span);

        const botaoMais = document.createElement('button');
        botaoMais.textContent = '+';
        botaoMais.style.marginLeft = '10px';
        botaoMais.style.padding = '2px 6px';
        botaoMais.addEventListener('click', () => { item.quantidade += 1; renderizarCarrinho(); });
        li.appendChild(botaoMais);

        const botaoMenos = document.createElement('button');
        botaoMenos.textContent = '−';
        botaoMenos.style.marginLeft = '10px';
        botaoMenos.style.padding = '2px 6px';
        botaoMenos.addEventListener('click', () => {
            item.quantidade -= 1;
            if (item.quantidade <= 0) {
                const index = carrinho.findIndex(i => i.produto_id === item.produto_id);
                if (index > -1) carrinho.splice(index, 1);
            }
            renderizarCarrinho();
        });
        li.appendChild(botaoMenos);

        const botaoRemover = document.createElement('button');
        botaoRemover.textContent = '🗑️';
        botaoRemover.style.marginLeft = '5px';
        botaoRemover.style.padding = '2px 6px';
        botaoRemover.addEventListener('click', () => {
            const index = carrinho.findIndex(i => i.produto_id === item.produto_id);
            if (index > -1) carrinho.splice(index, 1);
            renderizarCarrinho();
        });
        li.appendChild(botaoRemover);

        listaCarrinho.appendChild(li);
    });

    const valorTotal = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
    totalCarrinho.textContent = `Total: R$ ${valorTotal.toFixed(2)}`;
}

function adicionarAoCarrinho(produto) {
    const existente = carrinho.find(item => item.produto_id === produto.id);
    if (existente) {
        existente.quantidade += 1;
    } else {
        carrinho.push({ produto_id: produto.id, nome: produto.nome, preco: produto.preco, quantidade: 1 });
    }
    renderizarCarrinho();
}

botaoFinalizar.addEventListener('click', async () => {
    const token = sessionStorage.getItem('token');

    if (!token) {
        mensagemCarrinho.textContent = 'Você precisa estar logado para finalizar o pedido.';
        mensagemCarrinho.style.color = 'red';
        return;
    }

    if (carrinho.length === 0) {
        mensagemCarrinho.textContent = 'O carrinho está vazio.';
        mensagemCarrinho.style.color = 'red';
        return;
    }

    const itensParaEnviar = carrinho.map(item => ({ produto_id: item.produto_id, quantidade: item.quantidade }));

    try {
        const resposta = await fetch('/pedidos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ itens: itensParaEnviar })
        });

        const dados = await resposta.json();

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            atualizarTela();
            return;
        }

        if (!resposta.ok) {
            mensagemCarrinho.textContent = dados.erro || 'Erro ao finalizar o pedido.';
            mensagemCarrinho.style.color = 'red';
            return;
        }

        mensagemCarrinho.textContent = `${dados.mensagem} ID do pedido: ${dados.pedido_id}`;
        mensagemCarrinho.style.color = 'green';
        carrinho.length = 0;
        renderizarCarrinho();

    } catch (erro) {
        mensagemCarrinho.textContent = 'Erro de conexão ao finalizar o pedido.';
        mensagemCarrinho.style.color = 'red';
        console.error('Erro no pedido:', erro);
    }
});

// ===== VERIFICAR PERFIL =====
async function verificarPerfil() {
    const token = sessionStorage.getItem('token');
    if (!token) return false;

    try {
        const resposta = await fetch('/perfil', { headers: { 'Authorization': `Bearer ${token}` } });
        if (resposta.ok) {
            const dados = await resposta.json();
            return dados.ehDono;
        }
        return false;
    } catch (erro) {
        console.error('Erro ao verificar perfil:', erro);
        return false;
    }
}

// ===== APAGAR PRODUTO =====
async function apagarProduto(id) {
    const token = sessionStorage.getItem('token');
    if (!token) { alert('Você precisa estar logado como dono para apagar produtos.'); return; }

    try {
        const resposta = await fetch(`/produtos/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const dados = await resposta.json();
        if (!resposta.ok) { alert(dados.erro || 'Erro ao apagar o produto.'); return; }
        carregarProdutos();
    } catch (erro) {
        console.error('Erro ao apagar produto:', erro);
        alert('Não foi possível conectar ao servidor para apagar o produto.');
    }
}

// ===== HISTÓRICO DE PEDIDOS =====
const botaoMeusPedidos = document.getElementById('botao-meus-pedidos');
const areaMeusPedidos = document.getElementById('area-pedidos');

botaoMeusPedidos.addEventListener('click', () => {
    if (areaMeusPedidos.hidden) {
        areaMeusPedidos.hidden = false;
        carregarPedidos();
    } else {
        areaMeusPedidos.hidden = true;
        areaMeusPedidos.innerHTML = '';
    }
});

async function carregarPedidos() {
    const token = sessionStorage.getItem('token');
    if (!token) return;

    try {
        const resposta = await fetch('/pedidos', { headers: { 'Authorization': `Bearer ${token}` } });
        if (!resposta.ok) throw new Error('Falha ao buscar os pedidos.');

        const pedidos = await resposta.json();
        areaMeusPedidos.innerHTML = '';

        if (pedidos.length === 0) {
            areaMeusPedidos.innerHTML = '<p>Você ainda não fez nenhum pedido.</p>';
            return;
        }

        pedidos.forEach(p => {
            // 1. Card de cada pedido
            const card = document.createElement('div');
            card.className = 'card-pedido';

            // 2. Cabeçalho com número e total
            const cabecalho = document.createElement('div');
            cabecalho.className = 'pedido-cabecalho';
            cabecalho.innerHTML = `
                <span class="pedido-numero">Pedido #${p.pedido_id}</span>
                <span class="pedido-total">R$ ${p.total.toFixed(2)}</span>
            `;
            card.appendChild(cabecalho);

            // 3. Lista de itens
            const ul = document.createElement('ul');
            ul.className = 'pedido-itens';
            p.itens.forEach(item => {
                const li = document.createElement('li');
                li.textContent = `${item.nome} (${item.quantidade}x) — R$ ${(item.preco * item.quantidade).toFixed(2)}`;
                ul.appendChild(li);
            });
            card.appendChild(ul);

            areaMeusPedidos.appendChild(card);
        });

    } catch (erro) {
        console.error('Erro ao carregar pedidos:', erro);
    }
}

// ===== LISTA DE PRODUTOS =====
async function carregarProdutos() {
    const ehDono = await verificarPerfil();

    try {
        const grid = document.getElementById('grid-produtos');
        const resposta = await fetch('/produtos');
        if (!resposta.ok) throw new Error('Falha ao buscar os produtos.');

        produtos = await resposta.json();
        grid.innerHTML = '';

        produtos.forEach(produto => {
            const card = document.createElement('div');
            card.className = 'card-produto';

            // 1. Clique no card abre o detalhe
            card.addEventListener('click', () => abrirDetalhe(produto, ehDono));

            card.innerHTML = `
                <div class="card-foto">
                    <i class="fa-solid fa-box"></i>
                </div>
                <div class="card-info">
                    <p class="card-nome">${produto.nome}</p>
                    <p class="card-preco">R$ ${produto.preco.toFixed(2)}</p>
                </div>
            `;

            grid.appendChild(card);
        });

    } catch (erro) {
        console.error('Erro ao carregar produtos:', erro);
    }
}

// ===== EDITAR PRODUTO INLINE =====
async function editarProdutoInline(produto, container) {
    const token = sessionStorage.getItem('token');

    container.innerHTML = `
        <input type="text" id="edit-nome-${produto.id}" value="${produto.nome}">
        <input type="number" id="edit-preco-${produto.id}" value="${produto.preco}" step="0.01">
        <button id="salvar-${produto.id}" style="color:green; margin-top:8px;">Salvar</button>
        <button id="cancelar-${produto.id}" style="color:gray; margin-top:8px;">Cancelar</button>
    `;

    document.getElementById(`cancelar-${produto.id}`).addEventListener('click', () => {
        abrirDetalhe(produto, true);
    });

    document.getElementById(`salvar-${produto.id}`).addEventListener('click', async () => {
        const novoNome = document.getElementById(`edit-nome-${produto.id}`).value;
        const novoPreco = Number(document.getElementById(`edit-preco-${produto.id}`).value);

        if (!novoNome || novoPreco < 0) { alert('Nome válido e preço >= 0.'); return; }

        try {
            const resposta = await fetch(`/produtos/${produto.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ nome: novoNome, preco: novoPreco })
            });
            const dados = await resposta.json();
            if (!resposta.ok) { alert(dados.erro || 'Erro ao atualizar.'); return; }
            voltarParaGrid();
        } catch (erro) {
            console.error('Erro ao salvar edição:', erro);
        }
    });
}

// ===== TELA DE DETALHE =====
function abrirDetalhe(produto, ehDono) {
    // 1. Troca as seções
    document.getElementById('area-produtos').hidden = true;
    document.getElementById('area-detalhe').hidden = false;

    const container = document.getElementById('detalhe-produto');

    container.innerHTML = `
        <div class="detalhe-foto">
            <i class="fa-solid fa-box"></i>
        </div>
        <p class="detalhe-nome">${produto.nome}</p>
        <p class="detalhe-preco">R$ ${produto.preco.toFixed(2)}</p>
        <button class="botao-adicionar-detalhe">🛒 Adicionar ao carrinho</button>
        ${ehDono ? `
            <button class="botao-editar-detalhe">✏️ Editar</button>
            <button class="botao-apagar-detalhe">🗑️ Apagar</button>
        ` : ''}
    `;

    // 2. Adiciona ao carrinho e abre o drawer
    container.querySelector('.botao-adicionar-detalhe').addEventListener('click', () => {
        adicionarAoCarrinho(produto);
        drawerCarrinho.classList.add('aberto');
        overlayCarrinho.classList.add('visivel');
    });

    if (ehDono) {
        container.querySelector('.botao-editar-detalhe').addEventListener('click', () => {
            editarProdutoInline(produto, container);
        });
        container.querySelector('.botao-apagar-detalhe').addEventListener('click', async () => {
            await apagarProduto(produto.id);
            voltarParaGrid();
        });
    }
}

function voltarParaGrid() {
    document.getElementById('area-detalhe').hidden = true;
    document.getElementById('area-produtos').hidden = false;
    carregarProdutos();
}

document.getElementById('botao-voltar').addEventListener('click', voltarParaGrid);

// ===== CARRINHO LATERAL =====
const drawerCarrinho = document.getElementById('drawer-carrinho');
const overlayCarrinho = document.getElementById('overlay-carrinho');

document.getElementById('botao-carrinho-header').addEventListener('click', () => {
    drawerCarrinho.classList.add('aberto');
    overlayCarrinho.classList.add('visivel');
});

document.getElementById('fechar-carrinho').addEventListener('click', fecharCarrinho);
overlayCarrinho.addEventListener('click', fecharCarrinho);

function fecharCarrinho() {
    drawerCarrinho.classList.remove('aberto');
    overlayCarrinho.classList.remove('visivel');
}

// ===== AUTH (LOGIN / CADASTRO UNIFICADO) =====
let modoAuth = 'login';

const abaEntrar = document.getElementById('aba-entrar');
const abaCadastro = document.getElementById('aba-cadastro');
const formAuth = document.getElementById('form-auth');
const campoNomeDiv = document.getElementById('campo-nome');
const campoEmailAuth = document.getElementById('email-auth');
const campoSenhaAuth = document.getElementById('senha-auth');
const botaoAuthSubmit = document.getElementById('botao-auth-submit');
const mensagemAuth = document.getElementById('mensagem-auth');
const botaoSair = document.getElementById('botao-sair');

abaEntrar.addEventListener('click', () => {
    modoAuth = 'login';
    campoNomeDiv.hidden = true;
    botaoAuthSubmit.textContent = 'Entrar';
    abaEntrar.classList.add('aba-ativa');
    abaCadastro.classList.remove('aba-ativa');
    mensagemAuth.textContent = '';
});

abaCadastro.addEventListener('click', () => {
    modoAuth = 'cadastro';
    campoNomeDiv.hidden = false;
    botaoAuthSubmit.textContent = 'Criar conta';
    abaCadastro.classList.add('aba-ativa');
    abaEntrar.classList.remove('aba-ativa');
    mensagemAuth.textContent = '';
});

formAuth.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = campoEmailAuth.value;
    const senha = campoSenhaAuth.value;

    try {
        if (modoAuth === 'login') {
            const resposta = await fetch('/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, senha })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                mensagemAuth.textContent = dados.erro;
                mensagemAuth.style.color = 'red';
                return;
            }

            sessionStorage.setItem('token', dados.token);
            mensagemAuth.textContent = '';
            formAuth.reset();
            atualizarTela();
            carregarProdutos();

        } else {
            const nome = document.getElementById('nome-cadastro').value;

            const resposta = await fetch('/cadastro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, email, senha })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                mensagemAuth.textContent = dados.erro;
                mensagemAuth.style.color = 'red';
                return;
            }

            mensagemAuth.textContent = dados.mensagem + ' Agora faça login.';
            mensagemAuth.style.color = 'green';
            formAuth.reset();
            abaEntrar.click();
        }

    } catch (erro) {
        mensagemAuth.textContent = 'Não foi possível conectar ao servidor.';
        mensagemAuth.style.color = 'red';
        console.error('Erro no auth:', erro);
    }
});

// ===== DRAWER DE AUTH =====
const drawerAuth = document.getElementById('drawer-auth');
const overlayAuth = document.getElementById('overlay-auth');

document.getElementById('botao-conta').addEventListener('click', () => {
    drawerAuth.classList.add('aberto');
    overlayAuth.classList.add('visivel');
});

document.getElementById('fechar-auth').addEventListener('click', fecharAuth);
overlayAuth.addEventListener('click', fecharAuth);

function fecharAuth() {
    drawerAuth.classList.remove('aberto');
    overlayAuth.classList.remove('visivel');
}

document.getElementById('botao-sair-drawer').addEventListener('click', () => {
    sessionStorage.removeItem('token');
    mensagemCarrinho.textContent = '';
    carrinho.length = 0;
    renderizarCarrinho();
    fecharAuth();
    atualizarTela();
    carregarProdutos();
});

// ===== ATUALIZAR TELA =====
async function atualizarTela() {
    const token = sessionStorage.getItem('token');
    const logado = token !== null;
    console.log('logado:', logado);

    // 1. Alterna painel login/usuário no drawer de auth
    document.getElementById('painel-auth').style.display = logado ? 'none' : 'block';
    document.getElementById('painel-usuario').style.display = logado ? 'flex' : 'none';

    // 2. Drawer do menu lateral
    
    document.getElementById('botao-meus-pedidos').hidden = !logado;

    if (!logado) {
        document.getElementById('form-produto').hidden = true;
        return;
    }

    try {
        const resposta = await fetch('/perfil', { headers: { 'Authorization': `Bearer ${token}` } });

        if (!resposta.ok) {
            document.getElementById('form-produto').hidden = true;
            return;
        }

        const dados = await resposta.json();
        document.getElementById('form-produto').hidden = !dados.ehDono;
        
        // 4. Por enquanto mostra só "Olá!" — backend não tem rota de nome ainda
        document.getElementById('nome-usuario-drawer').textContent = 'Olá! Você está logado.';

    } catch (erro) {
        console.error('Erro ao atualizar tela:', erro);
        document.getElementById('form-produto').hidden = true;
    }
}

// ===== CADASTRO DE PRODUTO =====
const form = document.getElementById('form-produto');
const campoNome = document.getElementById('nome-produto');
const campoPreco = document.getElementById('preco-produto');
const mensagemProduto = document.getElementById('mensagem-produto');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome = campoNome.value;
    const preco = Number(campoPreco.value);

    try {
        const resposta = await fetch('/produtos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionStorage.getItem('token')}`
            },
            body: JSON.stringify({ nome, preco })
        });

        if (resposta.status === 401) { sessionStorage.removeItem('token'); atualizarTela(); return; }
        if (resposta.status === 403) { mensagemProduto.textContent = 'Apenas o dono da loja pode cadastrar produtos.'; return; }
        if (!resposta.ok) throw new Error('Falha ao cadastrar o produto.');

        mensagemProduto.textContent = '';
        form.reset();
        carregarProdutos();
    } catch (erro) {
        console.error('Erro ao cadastrar produto:', erro);
    }
});

// ===== OLHINHO DE SENHA =====
document.getElementById('toggle-senha-auth').addEventListener('click', () => {
    const campo = document.getElementById('senha-auth');
    const botao = document.getElementById('toggle-senha-auth');
    campo.type = campo.type === 'password' ? 'text' : 'password';
    botao.innerHTML = campo.type === 'password' ? '<i class="fa fa-eye"></i>' : '<i class="fa fa-eye-slash"></i>';
});


// ===== DRAWER =====
const drawer = document.getElementById('drawer-menu');
const overlay = document.getElementById('overlay-menu');

// 1. Abre o drawer
document.getElementById('botao-menu').addEventListener('click', () => {
    drawer.classList.add('aberto');
    overlay.classList.add('visivel');
});

// 2. Fecha pelo X
document.getElementById('fechar-menu').addEventListener('click', fecharDrawer);

// 3. Fecha clicando fora
overlay.addEventListener('click', fecharDrawer);

function fecharDrawer() {
    drawer.classList.remove('aberto');
    overlay.classList.remove('visivel');
}

// ===== AO ABRIR A PÁGINA =====
atualizarTela().then(() => carregarProdutos());
renderizarCarrinho();
