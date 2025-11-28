// 1. Importar o mysql2
import { createPool } from "mysql2";

// 2. Criar o Pool de Conexões
// Um pool gerencia múltiplas conexões
const pool = createPool({
  host: "localhost", // O endereço do seu servidor MySQL (XAMPP)
  user: "root", // O usuário padrão do XAMPP
  password: "", // A senha padrão do XAMPP (é vazia)
  database: "api_node_db", // O banco de dados que criamos
  waitForConnections: true, // Esperar se todas as conexões estiverem em uso
  connectionLimit: 10, // Número máximo de conexões no pool
  queueLimit: 0, // Fila de espera (0 = ilimitada)
});

// 3. O Pulo do Gato (Promises!)
// Nós "envelopamos" o pool com a funcionalidade de Promises
// Isso nos permitirá usar async/await (o jeito moderno)
// em vez de callbacks (o jeito antigo).
export default pool.promise();