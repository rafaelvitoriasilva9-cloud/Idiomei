
// Para rodar este teste:
// 1. Instale ts-node se necessário ou rode com node simples após compilar.
// 2. Garanta que seu servidor (Netlify Dev) esteja rodando: `netlify dev`
// 3. Em outro terminal: `node scripts/test-webhook.js`

const fetch = require('node-fetch'); // Pode precisar instalar: npm install node-fetch

async function testWebhook() {
  const url = 'http://localhost:8888/.netlify/functions/cakto'; // Porta padrão do Netlify Dev

  const mockPayload = {
    status: 'paid',
    customer: {
      email: 'aluno@idiomei.com' // Use um email que exista no seu Supabase
    },
    product_name: 'Plano PRO Mensal',
    transaction_id: 'tr_123456789'
  };

  console.log('Enviando Webhook Simulado para:', url);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockPayload)
    });

    const text = await response.text();
    console.log('Status:', response.status);
    console.log('Resposta:', text);
  } catch (error) {
    console.error('Erro ao conectar com a Function:', error);
    console.log('Dica: Certifique-se de estar rodando "netlify dev" ou "npm run dev" com suporte a functions.');
  }
}

testWebhook();
