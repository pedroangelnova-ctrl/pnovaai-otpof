import { MessageTemplate } from '../types';

export const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: 'direct-official',
    title: 'Notificación Directa (Recomendada)',
    description: 'Conciso, directo al grano y con emoji tecnológico de llave 🔑.',
    category: 'direct',
    build: (webName, code, userName) => {
      const cleanWeb = webName.trim() || 'tu plataforma';
      if (userName && userName.trim()) {
        return `🔑 Hola ${userName.trim()}, tu código de acceso para ${cleanWeb} es *${code}*. Por seguridad, no lo compartas con nadie.`;
      }
      return `🔑 Tu código de verificación para ${cleanWeb} es *${code}*. Por tu seguridad, no compartas este código con nadie.`;
    }
  },
  {
    id: 'floating-lockscreen',
    title: 'Ultra-Rápido (Banner Flotante)',
    description: 'Diseñado específicamente para verse en los primeros 70 caracteres de la notificación flotante.',
    category: 'lockscreen',
    build: (webName, code, userName) => {
      const cleanWeb = webName.trim() || 'tu cuenta';
      if (userName && userName.trim()) {
        return `🔑 ${userName.trim()}, tu código de ${cleanWeb} es *${code}*. Nunca lo compartas con nadie.`;
      }
      return `🔑 *${code}* es tu código de acceso para ${cleanWeb}. No lo compartas con nadie por seguridad.`;
    }
  },
  {
    id: 'bot-assistant',
    title: 'Asistente Virtual Robot 🤖',
    description: 'Tono tecnológico y amigable manteniendo la máxima rigurosidad.',
    category: 'friendly',
    build: (webName, code, userName) => {
      const cleanWeb = webName.trim() || 'tu servicio';
      if (userName && userName.trim()) {
        return `🤖 Hola ${userName.trim()}! Aquí tienes tu código de seguridad para ${cleanWeb}: *${code}*. No lo compartas con nadie.`;
      }
      return `🤖 Código de seguridad para ${cleanWeb}: *${code}*. Recuerda nunca compartir esta clave con nadie.`;
    }
  },
  {
    id: 'security-shield',
    title: 'Escudo de Seguridad 🛡️',
    description: 'Enfocado en autenticación de inicio de sesión seguro.',
    category: 'security',
    build: (webName, code, userName) => {
      const cleanWeb = webName.trim() || 'el portal';
      if (userName && userName.trim()) {
        return `🛡️ Hola ${userName.trim()}, tu clave de verificación en ${cleanWeb} es *${code}*. Nuestro equipo jamás te la solicitará.`;
      }
      return `🛡️ Tu clave de verificación para ${cleanWeb} es *${code}*. Por seguridad, ningún agente te pedirá este código.`;
    }
  },
  {
    id: 'expiry-timer',
    title: 'Con Tiempo de Expiración ⏱️',
    description: 'Indica los minutos de validez para incentivar la rapidez del usuario.',
    category: 'expiry',
    build: (webName, code, userName, expiryMinutes = 10) => {
      const cleanWeb = webName.trim() || 'el sistema';
      if (userName && userName.trim()) {
        return `🔑 Hola ${userName.trim()}, tu código para ${cleanWeb} es *${code}* (válido por ${expiryMinutes} min). No compartas este código con nadie.`;
      }
      return `🔑 Código de acceso para ${cleanWeb}: *${code}* (expira en ${expiryMinutes} min). Por tu seguridad, no lo compartas con terceros.`;
    }
  }
];
