const API_BASE = 'http://localhost:3000/api'; // Alterar se mudar a porta

// ==================== FUNÇÃO GENÉRICA PARA API ====================
async function apiRequest(endpoint, method = 'GET', body = null) {
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (body) options.body = JSON.stringify(body);

        const response = await fetch(`${API_BASE}${endpoint}`, options);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Erro ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        alert('Erro: ' + error.message);
        throw error;
    }
}

// ==================== NAVEGAÇÃO ====================
function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            const section = item.getAttribute('data-section');
            
            if (section === 'dashboard') loadDashboard();
            else if (section === 'livros') loadLivros();
            else if (section === 'alunos') loadAlunos();
            else if (section === 'emprestimos') loadEmprestimos();
        });
    });
}

// ==================== DASHBOARD ====================
async function loadDashboard() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <h1 class="section-title">Dashboard</h1>
        <div class="stats-grid" id="stats-grid">
            <!-- Preenchido via JS -->
        </div>
        <h2>Empréstimos em Atraso</h2>
        <table class="data-table" id="atrasos-table">
            <thead>
                <tr><th>Aluno</th><th>Livro</th><th>Data Prevista</th><th>Dias em Atraso</th></tr>
            </thead>
            <tbody></tbody>
        </table>
    `;

    try {
        const [livros, alunos, emprestimos] = await Promise.all([
            apiRequest('/livros'),
            apiRequest('/alunos'),
            apiRequest('/emprestimos')
        ]);

        // Stats
        const ativos = emprestimos.filter(e => !e.data_devolucao).length;
        const atrasados = emprestimos.filter(e => !e.data_devolucao && new Date(e.data_prevista) < new Date()).length;

        document.getElementById('stats-grid').innerHTML = `
            <div class="stat-card"><i class="fas fa-book"></i><div><h3>${livros.length}</h3><p>Livros</p></div></div>
            <div class="stat-card"><i class="fas fa-users"></i><div><h3>${alunos.length}</h3><p>Alunos</p></div></div>
            <div class="stat-card"><i class="fas fa-hand-holding"></i><div><h3>${ativos}</h3><p>Empréstimos Ativos</p></div></div>
            <div class="stat-card overdue"><i class="fas fa-exclamation-triangle"></i><div><h3>${atrasados}</h3><p>Em Atraso</p></div></div>
        `;

        // Tabela de atrasos
        const tbody = document.querySelector('#atrasos-table tbody');
        const atrasos = emprestimos.filter(e => !e.data_devolucao && new Date(e.data_prevista) < new Date());
        
        tbody.innerHTML = atrasos.map(e => `
            <tr>
                <td>${e.aluno_nome}</td>
                <td>${e.livro_titulo}</td>
                <td>${e.data_prevista}</td>
                <td>${Math.ceil((new Date() - new Date(e.data_prevista)) / (1000*60*60*24))}</td>
            </tr>
        `).join('');
    } catch (e) {
        console.error(e);
    }
}

// ==================== LIVROS ====================
async function loadLivros() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="section-header">
            <h1 class="section-title">Livros</h1>
            <button class="btn-primary" onclick="openBookModal()">+ Novo Livro</button>
        </div>
        <table class="data-table">
            <thead>
                <tr><th>ID</th><th>Título</th><th>Autor</th><th>Disponível</th><th>Ações</th></tr>
            </thead>
            <tbody id="livros-tbody"></tbody>
        </table>
    `;

    const livros = await apiRequest('/livros');
    const tbody = document.getElementById('livros-tbody');
    
    tbody.innerHTML = livros.map(l => `
        <tr>
            <td>${l.id}</td>
            <td>${l.titulo}</td>
            <td>${l.autor}</td>
            <td><span class="status ${l.disponivel ? 'available' : 'borrowed'}">${l.disponivel ? 'Sim' : 'Não'}</span></td>
            <td>
                <button class="btn-small" onclick="editBook(${l.id})">Editar</button>
                <button class="btn-small danger" onclick="deleteBook(${l.id})">Excluir</button>
            </td>
        </tr>
    `).join('');
}

// ==================== ALUNOS ====================
async function loadAlunos() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="section-header">
            <h1 class="section-title">Alunos</h1>
            <button class="btn-primary" onclick="openStudentModal()">+ Novo Aluno</button>
        </div>
        <table class="data-table">
            <thead>
                <tr><th>Matrícula</th><th>Nome</th><th>Turma</th><th>Ações</th></tr>
            </thead>
            <tbody id="alunos-tbody"></tbody>
        </table>
    `;

    const alunos = await apiRequest('/alunos');
    const tbody = document.getElementById('alunos-tbody');
    
    tbody.innerHTML = alunos.map(a => `
        <tr>
            <td>${a.matricula}</td>
            <td>${a.nome}</td>
            <td>${a.turma || '-'}</td>
            <td>
                <button class="btn-small" onclick="editStudent(${a.id})">Editar</button>
                <button class="btn-small danger" onclick="deleteStudent(${a.id})">Excluir</button>
            </td>
        </tr>
    `).join('');
}

// ==================== EMPRÉSTIMOS ====================
async function loadEmprestimos() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="section-header">
            <h1 class="section-title">Empréstimos</h1>
            <button class="btn-primary" onclick="openLoanModal()">+ Novo Empréstimo</button>
        </div>
        <table class="data-table">
            <thead>
                <tr><th>Aluno</th><th>Livro</th><th>Empréstimo</th><th>Previsão</th><th>Status</th><th>Ações</th></tr>
            </thead>
            <tbody id="emprestimos-tbody"></tbody>
        </table>
    `;

    const emprestimos = await apiRequest('/emprestimos');
    const tbody = document.getElementById('emprestimos-tbody');
    
    tbody.innerHTML = emprestimos.map(e => {
        const atrasado = !e.data_devolucao && new Date(e.data_prevista) < new Date();
        return `
            <tr>
                <td>${e.aluno_nome}</td>
                <td>${e.livro_titulo}</td>
                <td>${e.data_emprestimo}</td>
                <td>${e.data_prevista}</td>
                <td><span class="status ${atrasado ? 'overdue' : 'normal'}">${atrasado ? 'Atrasado' : e.data_devolucao ? 'Devolvido' : 'Normal'}</span></td>
                <td>
                    ${!e.data_devolucao ? `<button class="btn-small" onclick="devolverLivro(${e.id})">Devolver</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

// ==================== MODAIS ====================
let currentEditId = null;

function openBookModal(editData = null) {
    currentEditId = editData ? editData.id : null;
    const modalHTML = `
        <div class="modal active">
            <div class="modal-content">
                <h2>${currentEditId ? 'Editar Livro' : 'Novo Livro'}</h2>
                <form id="book-form">
                    <div class="form-group">
                        <label>Título</label>
                        <input type="text" id="titulo" value="${editData ? editData.titulo : ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Autor</label>
                        <input type="text" id="autor" value="${editData ? editData.autor : ''}" required>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
                        <button type="submit" class="btn-primary">Salvar</button>
                    </div>
                </form>
            </div>
        </div>`;
    document.getElementById('modal').innerHTML = modalHTML;
    
    document.getElementById('book-form').onsubmit = handleBookSubmit;
}

async function handleBookSubmit(e) {
    e.preventDefault();
    const titulo = document.getElementById('titulo').value;
    const autor = document.getElementById('autor').value;

    if (currentEditId) {
        await apiRequest(`/livros/${currentEditId}`, 'PUT', { titulo, autor });
    } else {
        await apiRequest('/livros', 'POST', { titulo, autor });
    }

    closeModal();
    loadLivros();
}

// Funções semelhantes para Aluno e Empréstimo...

function closeModal() {
    document.getElementById('modal').innerHTML = '';
}

// Devolução
async function devolverLivro(id) {
    if (confirm('Confirmar devolução do livro?')) {
        await apiRequest(`/emprestimos/${id}/devolucao`, 'PUT');
        loadEmprestimos();
        loadLivros();
        loadDashboard();
    }
}

// Inicialização
window.onload = () => {
    setupNavigation();
    loadDashboard(); // Inicia no Dashboard
};

// Funções globais para botões onclick
window.openBookModal = openBookModal;
window.loadLivros = loadLivros;
window.loadAlunos = loadAlunos;
window.loadEmprestimos = loadEmprestimos;
window.devolverLivro = devolverLivro;
window.closeModal = closeModal;