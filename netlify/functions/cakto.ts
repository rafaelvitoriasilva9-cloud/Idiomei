
import { createClient } from '@supabase/supabase-js';

// Handler oficial para Netlify Functions
export const handler = async (event: any) => {
    // Apenas aceita POST
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    try {
        const payload = JSON.parse(event.body);
        console.log("Webhook Cakto Recebido:", payload);

        // Configuração do Supabase com Service Role (Permissão Admin)
        // Estas variáveis devem estar configuradas no Painel do Netlify
        const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !supabaseServiceKey) {
            console.error("Erro: Variáveis de ambiente do Supabase não configuradas no Netlify.");
            return { statusCode: 500, body: 'Server Configuration Error' };
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // --- LÓGICA DE PROCESSAMENTO CAKTO ---
        // A estrutura do payload depende da documentação da Cakto. 
        // Abaixo segue um padrão comum de webhooks de pagamento.
        // Adapte os campos 'customer_email', 'status', 'plan_name' conforme o JSON real da Cakto.

        const status = payload.status || payload.current_status; // ex: 'paid', 'active', 'approved'
        const email = payload.customer?.email || payload.email || payload.customer_email;
        
        // Verifica se o pagamento foi aprovado
        if (status === 'paid' || status === 'approved' || status === 'active') {
            
            if (!email) {
                return { statusCode: 400, body: 'Email not found in payload' };
            }

            // 1. Encontrar o usuário pelo email
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('id')
                .eq('email', email)
                .single();

            if (profileError || !profile) {
                console.log(`Usuário não encontrado para o email: ${email}`);
                // Retornamos 200 para a Cakto não ficar tentando reenviar, mesmo que o user não exista ainda
                return { statusCode: 200, body: 'User not found, skipped.' };
            }

            // 2. Determinar qual plano ativar
            // A Cakto deve enviar o nome do produto ou plano no payload
            const productName = (payload.product_name || payload.plan?.name || '').toUpperCase();
            
            let isPro = true;
            // Se tiver lógica de PRO PLUS vs PRO, adicione aqui. 
            // Por enquanto, qualquer pagamento libera o status PRO.

            // 3. Atualizar o perfil do usuário
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ 
                    is_pro: true,
                    // Define uma data de expiração (Ex: 30 dias a partir de hoje)
                    // Idealmente a Cakto manda 'next_payment_date', senão usamos 30 dias padrão
                    trial_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                })
                .eq('id', profile.id);

            if (updateError) {
                console.error("Erro ao atualizar Supabase:", updateError);
                return { statusCode: 500, body: 'Database Update Failed' };
            }

            console.log(`Sucesso: Usuário ${email} atualizado para PRO.`);
            return { statusCode: 200, body: 'Webhook processed successfully' };
        }

        // Se o status não for de pagamento aprovado (ex: boleto gerado, reembolso)
        return { statusCode: 200, body: `Status ${status} ignored` };

    } catch (error) {
        console.error("Erro no processamento:", error);
        return { statusCode: 400, body: 'Invalid JSON' };
    }
};
