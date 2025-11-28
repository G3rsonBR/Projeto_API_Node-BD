import express, { json } from 'express';
const app = express();
const port = 3000;

// Middleware para "traduzir" o body (corpo) da requisição para JSON
app.use(json());


// 1. Importar nosso pool de conexões
import pool from './config/db.js'

// 1. Importar o nosso roteador de usuários
// O './' significa "na mesma pasta"
import usuarioRoutes from './routes/usuarioRoutes.js';

// 2. "Montar" o roteador no aplicativo principal
// Estamos dizendo ao Express:
// "Qualquer requisição que comece com '/usuarios',
// deve ser gerenciada pelo 'usuarioRoutes' "
app.use('/usuarios', usuarioRoutes);

// --- Daqui para baixo, tudo que NÃO é de usuário ---

// Rota principal (Home)
app.get('/', (req, res) => {
  res.send('<h1>Minha API (Agora organizada!)</h1>');
});

// ROTA DE TESTE DO BANCO DE DADOS
// (Vamos usar async/await aqui!)
app.get('/test-db', async (req, res) => {
  try {
    // 2. Executar uma query simples
    // O [result] é uma forma de "desestruturar" a resposta
    // A query "SELECT 1 + 1 AS solucao" é o "ping" mais simples
    const [result] = await pool.query('SELECT 1 + 1 AS solucao');

    // 3. Enviar a resposta
    res.json({
      mensagem: "Conexão com o banco de dados bem-sucedida!",
      resultado: result[0].solucao // Deve ser 2
    });
  } catch (erro) {
    // 4. Lidar com erros
    console.error('Erro ao conectar com o banco:', erro);
    res.status(500).json({ mensagem: "Erro ao conectar com o banco de dados." });
  }
});


// Rota Curinga (404) - DEVE SER A ÚLTIMA
app.use('', (req, res) => {
  res.status(404).json({ mensagem: "Endpoint não encontrado." });
});

// Colocar o servidor para escutar
app.listen(port, () => {
  console.log(`API organizada rodando na porta ${port}`);
  console.log(`Acesse em http://localhost:${port}`);
});