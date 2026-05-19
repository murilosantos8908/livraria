const db = require('../db');

exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM livros ORDER BY titulo');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.create = async (req, res) => {
    const { titulo, autor } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO livros (titulo, autor) VALUES (?, ?)',
            [titulo, autor]
        );
        res.status(201).json({ id: result.insertId, titulo, autor, disponivel: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.update = async (req, res) => {
    const { id } = req.params;
    const { titulo, autor } = req.body;
    try {
        await db.query('UPDATE livros SET titulo = ?, autor = ? WHERE id = ?', [titulo, autor, id]);
        res.json({ message: 'Livro atualizado com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.delete = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM livros WHERE id = ?', [id]);
        res.json({ message: 'Livro excluído' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};