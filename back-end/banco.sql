CREATE DATABASE sgbe;
USE sgbe;

CREATE TABLE alunos (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(100) NOT NULL,
matricula VARCHAR(20) UNIQUE NOT NULL,
turma VARCHAR(20)
);
CREATE TABLE livros (
id INT AUTO_INCREMENT PRIMARY KEY,
titulo VARCHAR(150) NOT NULL,
autor VARCHAR(100) NOT NULL,
disponivel BOOLEAN DEFAULT TRUE
);
CREATE TABLE emprestimos (
id INT AUTO_INCREMENT PRIMARY KEY,
aluno_id INT NOT NULL,
livro_id INT NOT NULL,
data_emprestimo DATE NOT NULL,
data_prevista DATE NOT NULL,
data_devolucao DATE NULL,
FOREIGN KEY (aluno_id) REFERENCES alunos(id),
FOREIGN KEY (livro_id) REFERENCES livros(id)
);

SHOW GRANTS FOR 'root'@'localhost';

INSERT INTO alunos (nome, matricula, turma) VALUES ('Maria', '20240001', '1A');
INSERT INTO livros (titulo, autor, disponivel) VALUES ('Dom Casmurro', 'Machado de Assis', TRUE);

SELECT * FROM alunos;
SELECT * FROM livros;

SELECT * FROM livros WHERE id = 1;