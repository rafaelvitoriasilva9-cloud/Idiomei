
// Mapeamento de nomes de idiomas do app para códigos BCP 47
const getLanguageCode = (langName: string) => {
    const map: Record<string, string> = {
        'Inglês': 'en-US',
        'Espanhol': 'es-ES',
        'Francês': 'fr-FR',
        'Alemão': 'de-DE',
        'Italiano': 'it-IT',
        'Japonês': 'ja-JP',
        'Português': 'pt-BR'
    };
    return map[langName] || 'en-US';
};

// Variável global para controle de instância de síntese de voz
let synthSpeaking = false;

export const speak = (text: string, language: string): Promise<void> => {
    return new Promise((resolve) => {
        if (typeof window === 'undefined' || !window.speechSynthesis) {
            resolve();
            return;
        }
        
        // FORÇA O CANCELAMENTO DE QUALQUER ÁUDIO ANTERIOR
        window.speechSynthesis.cancel();
        synthSpeaking = true;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = getLanguageCode(language);
        utterance.rate = 0.9; 
        
        // Garante que a fala terminou antes de resolver
        utterance.onend = () => {
            synthSpeaking = false;
            resolve();
        };

        utterance.onerror = (e) => {
            console.error("Erro na fala:", e);
            synthSpeaking = false;
            resolve(); 
        };
        
        // Pequeno delay para garantir que o cancelamento anterior foi processado pelo navegador
        setTimeout(() => {
            window.speechSynthesis.speak(utterance);
        }, 50);
    });
};

export const listen = async (language: string): Promise<string> => {
    // 0. Verifica se a IA ainda está falando. Se estiver, cancela ela.
    if (synthSpeaking) {
        window.speechSynthesis.cancel();
        synthSpeaking = false;
    }

    // 1. Tenta getUserMedia para forçar permissão e "acordar" o sistema de áudio
    // IMPORTANTE: Isso ajuda a resolver o estado "not-allowed" em muitos casos
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Importante: Parar as tracks imediatamente para liberar o dispositivo para o SpeechRecognition
            stream.getTracks().forEach(track => track.stop());
        } catch (err) {
            console.error("Erro getUserMedia:", err);
            throw 'Permissão negada. Clique no cadeado 🔒 na barra de endereço.';
        }
    }

    return new Promise((resolve, reject) => {
        // @ts-ignore
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            alert("Navegador não suportado. Use Chrome ou Safari.");
            reject('Navegador não suportado');
            return;
        }

        // Cria uma NOVA instância a cada chamada para evitar estados corrompidos
        const recognition = new SpeechRecognition();
        recognition.lang = getLanguageCode(language);
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        let hasResult = false;

        recognition.onstart = () => {
            console.log("🎤 Microfone Aberto");
        };

        recognition.onresult = (event: any) => {
            hasResult = true;
            const text = event.results[0][0].transcript;
            resolve(text);
        };

        recognition.onerror = (event: any) => {
            console.error("Erro SpeechRecognition:", event.error);
            
            // Tratamento específico de erros
            if (event.error === 'no-speech') {
                reject('silencio'); // Código interno para silêncio
            } else if (event.error === 'not-allowed' || event.error === 'permission-denied') {
                reject('Permissão negada. Verifique o cadeado 🔒 na URL.');
            } else if (event.error === 'audio-capture') {
                reject('Microfone não encontrado ou ocupado.');
            } else {
                reject('Não entendi. Tente novamente.');
            }
        };

        recognition.onend = () => {
            if (!hasResult) {
                // Se terminou sem resultado e sem erro explícito (raro, mas acontece)
                // A promise já deve ter sido rejeitada no onerror se houve erro
            }
        };

        try {
            recognition.start();
        } catch (e) {
            console.error("Falha ao iniciar recognition:", e);
            reject('Erro ao iniciar microfone. Recarregue a página.');
        }
    });
};

export const checkPronunciation = (target: string, input: string): number => {
    if (!input || !target) return 0;
    
    const normalize = (s: string) => s.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
    const t = normalize(target);
    const i = normalize(input);

    if (t === i) return 100;

    const targetWords = t.split(' ');
    const inputWords = i.split(' ');
    
    let matches = 0;
    
    targetWords.forEach(word => {
        if (inputWords.includes(word)) matches++;
    });

    // Se falou menos da metade das palavras, penalidade grande
    if (inputWords.length < targetWords.length * 0.5) {
        return Math.round((matches / targetWords.length) * 40);
    }

    return Math.round((matches / targetWords.length) * 100);
};
