const db = require('../db');

exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM alunos ORDER BY nome');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.create = async (req, res) => {
    const { nome, matricula, turma } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO alunos (nome, matricula, turma) VALUES (?, ?, ?)',
            [nome, matricula, turma]
        );
        res.status(201).json({ id: result.insertId, nome, matricula, turma });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.update = async (req, res) => {
    const { id } = req.params;
    const { nome, matricula, turma } = req.body;
    try {
        await db.query(
            'UPDATE alunos SET nome = ?, matricula = ?, turma = ? WHERE id = ?',
            [nome, matricula, turma, id]
        );
        res.json({ message: 'Aluno atualizado com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.delete = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM alunos WHERE id = ?', [id]);
        res.json({ message: 'Aluno excluído' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};