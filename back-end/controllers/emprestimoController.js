const db = require('../db');

exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT e.*, a.nome as aluno_nome, l.titulo as livro_titulo
            FROM emprestimos e
            JOIN alunos a ON e.aluno_id = a.id
            JOIN livros l ON e.livro_id = l.id
            ORDER BY e.data_emprestimo DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.create = async (req, res) => {
    const { aluno_id, livro_id } = req.body;

    try {
       const [livro] = await db.query('SELECT disponivel FROM livros WHERE id = ?', [livro_id]);
if (!livro || livro.length === 0) {
    return res.status(400).json({ error: 'Livro não encontrado' });
}
if (!livro[0].disponivel) {
    return res.status(400).json({ error: 'Livro não disponível para empréstimo' });
}

        const data_emprestimo = new Date().toISOString().split('T')[0];
        const data_prevista = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        await db.query(`
            INSERT INTO emprestimos (aluno_id, livro_id, data_emprestimo, data_prevista)
            VALUES (?, ?, ?, ?)
        `, [aluno_id, livro_id, data_emprestimo, data_prevista]);

        // Marcar livro como indisponível
        await db.query('UPDATE livros SET disponivel = FALSE WHERE id = ?', [livro_id]);

        res.status(201).json({ message: 'Empréstimo registrado com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ...existing code...

exports.returnBook = async (req, res) => {
    const { id } = req.params;

    try {
        const [emprestimo] = await db.query('SELECT livro_id FROM emprestimos WHERE id = ?', [id]);
        if (emprestimo.length === 0) return res.status(404).json({ error: 'Empréstimo não encontrado' });

        await db.query('UPDATE emprestimos SET data_devolucao = CURDATE() WHERE id = ?', [id]);
        await db.query('UPDATE livros SET disponivel = TRUE WHERE id = ?', [emprestimo[0].livro_id]);

        res.json({ message: 'Devolução registrada com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.delete = async (req, res) => {
    const { id } = req.params;
    try {
        // Recupera o livro relacionado ao empréstimo
        const [emprestimo] = await db.query('SELECT livro_id FROM emprestimos WHERE id = ?', [id]);
        if (emprestimo.length === 0) {
            return res.status(404).json({ error: 'Empréstimo não encontrado' });
        }

        // Exclui o empréstimo
        await db.query('DELETE FROM emprestimos WHERE id = ?', [id]);

        // Torna o livro disponível novamente
        await db.query('UPDATE livros SET disponivel = TRUE WHERE id = ?', [emprestimo[0].livro_id]);

        res.json({ message: 'Empréstimo excluído com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};