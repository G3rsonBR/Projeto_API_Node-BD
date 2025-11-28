// 1. Importar o Express
import { Router } from 'express';
import pool from '../config/db.js';

// 2. Criar o Roteador
// O Router é como um "mini-app" do Express,
// feito para agrupar rotas
const router = Router();

// 4. Mover e ADAPTAR as rotas
// GRANDE MUDANÇA: Substitua todas as ocorrências de 'app.get' por 'router.get'
// GRANDE MUDANÇA 2: Os caminhos (paths) agora são RELATIVOS.
// '/usuarios' vira '/'
// '/usuarios/:id' vira '/:id'

// ROTA [GET] /usuarios - Retorna TODOS os usuários
// Caminho: /
// ROTA [GET] / - Retorna TODOS os usuários

// IMPORTANTE: Adicionamos 'async' antes de (req, res)

router.get('/', async (req, res) => {
  try {
    // 1. Criar a query SQL
    const sql = "SELECT * FROM usuarios";
    // 2. Executar a query (usando 'await' graças ao .promise())
    // O resultado [usuarios] é "desestruturado" da resposta do banco
    const [usuarios] = await pool.query(sql);

    // 3. Enviar a resposta em JSON
    res.json(usuarios);
  } catch (erro) {
    // 4. Lidar com erros
    console.error("Erro ao buscar usuários:", erro);
    res.status(500).json({ mensagem: "Erro interno do servidor ao buscar usuários." });
  }
});

// ROTA [GET] /:id - Retorna UM usuário pelo ID

router.get('/:id', async (req, res) => {
  try {
    // 1. Capturar o ID da rota
    const id = parseInt(req.params.id);

    // 2. A Query SQL com "Placeholder" (?)
    const sql = "SELECT * FROM usuarios WHERE id = ?";

    // 3. Executar a query de forma SEGURA
    // Passamos o [id] como segundo argumento.
    // O driver 'mysql2' vai "sanitizar" esse valor,
    // prevenindo 100% o ataque de SQL Injection.
    const [usuario] = await pool.query(sql, [id]);

    // 4. Checar se o usuário foi encontrado
    // O 'mysql2' retorna um array vazio se não achar nada
    if (usuario.length === 0) {
      return res.status(404).json({ mensagem: "Usuário não encontrado." });
    }

    // 5. Enviar o usuário encontrado
    // (Ele vem num array, então pegamos a primeira posição [0])
    res.json(usuario[0]);
  } catch (erro) {
    console.error("Erro ao buscar usuário:", erro);
    res.status(500).json({ mensagem: "Erro interno do servidor." });
  }
});

// ROTA [POST] / - Cria um NOVO usuário

router.post('/', async (req, res) => {
  try {
    // 1. Capturar os dados do corpo (body)
    const { nome, email } = req.body;

    // 2. Validação básica (Aula futura: validação avançada)
    if (!nome || !email) {
      return res.status(400).json({ mensagem: "Nome e email são obrigatórios." });
    }

    // 3. Query SQL para INSERIR
    const sql = "INSERT INTO usuarios (nome, email) VALUES (?, ?)";

    // 4. Executar a query de forma SEGURA (prevenindo SQL Injection)
    // O [result] contém informações sobre a operação (ex: ID inserido)
    const [result] = await pool.query(sql, [nome, email]);

    // 5. O MySQL nos retorna o ID do novo usuário em 'insertId'
    const id = result.insertId;

    // 6. Responder com o usuário recém-criado e o status 201
    res.status(201).json({ id, nome, email });
  } catch (erro) {
    // 7. Lidar com erros
    console.error("Erro ao inserir usuário:", erro);

    // Erro comum: Email duplicado (UNIQUE)
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: "Este email já está em uso." });
    }
    res.status(500).json({ mensagem: "Erro interno do servidor." });
  }
});

// ROTA [PUT] /:id - Atualiza um usuário existente (SUBSTITUIÇÃO TOTAL)

router.put('/:id', async (req, res) => {
  try {
    // 1. Capturar o ID da URL e os dados do corpo
    const id = parseInt(req.params.id);
    const { nome, email } = req.body;

    // 2. Validação dos dados
    if (!nome || !email) {
      return res.status(400).json({ mensagem: "Nome e email são obrigatórios para atualização." });
    }
    // 3. Query SQL para ATUALIZAR
    // A ordem dos '?' é importante: SET nome=?, email=? WHERE id=?
    const sql = "UPDATE usuarios SET nome = ?, email = ? WHERE id = ?";

    // 4. Executar a query
    // A ordem no array [nome, email, id] deve bater com a query
    const [result] = await pool.query(sql, [nome, email, id]);

    // 5. Checar se o 'id' realmente foi atualizado
    // Se 'affectedRows' for 0, significa que o ID não existia
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensagem: "Usuário não encontrado." });
    }

    // 6. Responder com o objeto atualizado
    res.json({ id, nome, email });

  } catch (erro) {
    console.error("Erro ao atualizar usuário:", erro);
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: "Este email já está em uso por outro usuário." });
    }
    res.status(500).json({ mensagem: "Erro interno do servidor." });
  }
});

// ROTA [DELETE] /:id - Deleta um usuário

router.delete('/:id', async (req, res) => {
  try {
    // 1. Capturar o ID da URL
    const id = parseInt(req.params.id);

    // 2. Query SQL para DELETAR
    const sql = "DELETE FROM usuarios WHERE id = ?";

    // 3. Executar a query
    const [result] = await pool.query(sql, [id]);

    // 4. Checar se o 'id' foi deletado (se existia)
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensagem: "Usuário não encontrado." });
    }

    // 5. Responder com sucesso (204 No Content)
    res.status(204).send(); // .send() vazio

  } catch (erro) {
    console.error("Erro ao deletar usuário:", erro);
    res.status(500).json({ mensagem: "Erro interno do servidor." });
  }
});


// 5. Exportar o roteador
// Isso permite que o app.js possa "enxergar" e usar este módulo
export default router;