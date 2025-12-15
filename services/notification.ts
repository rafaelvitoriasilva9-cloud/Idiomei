import { User, UserLevel } from '../types';

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notification');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

const getPersonalizedMessage = (user: User): { title: string; body: string } => {
  const { streak, level, name } = user;
  
  let title = "Hora de praticar! 🦉";
  let body = `Ei ${name}, sua lição está esperando.`;

  // Logic based on Streak
  if (streak === 0) {
    body = `Vamos começar um novo hábito hoje, ${name}? 5 minutos é tudo que você precisa.`;
  } else if (streak >= 1 && streak < 3) {
    title = "Você está pegando o ritmo! 🔥";
    body = `Você já tem ${streak} dias seguidos. Não pare agora!`;
  } else if (streak >= 3 && streak < 7) {
    title = `Streak de ${streak} dias em risco! 😱`;
    body = "Complete sua lição hoje para manter sua chama acesa.";
  } else if (streak >= 7) {
    title = `${streak} dias! Você é uma lenda 🏆`;
    body = "Mantenha sua disciplina de elite. Faça sua lição agora.";
  }

  // Refinement based on Level (appended to body or alters tone)
  if (level === UserLevel.ADVANCED) {
    body += " A consistência é a chave para a fluência total.";
  } else if (level === UserLevel.BEGINNER) {
    body += " Um passo de cada vez!";
  }

  return { title, body };
};

export const sendDailyReminder = async (user: User) => {
  const hasPermission = await requestNotificationPermission();
  
  if (hasPermission) {
    const { title, body } = getPersonalizedMessage(user);
    
    // Check if service worker is available for more advanced notifications, otherwise fall back to basic
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then((registration) => {
            registration.showNotification(title, {
                body,
                icon: '/icon-192x192.png', // Assuming pwa icon exists, or fallback
                vibrate: [200, 100, 200],
                tag: 'daily-reminder'
            } as any);
        });
    } else {
        new Notification(title, {
            body,
            icon: 'https://raw.githubusercontent.com/stackblitz/stackblitz-images/main/idiomei-logo-placeholder.png',
        });
    }
  }
};