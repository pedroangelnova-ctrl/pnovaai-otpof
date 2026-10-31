import { SecurityAuditResult } from '../types';

export const FORBIDDEN_LEAK_WORDS = [
  'supabase',
  'database',
  'base de datos',
  'bd',
  'token',
  'jwt',
  'postgres',
  'postgresql',
  'mysql',
  'redis',
  'backend',
  'auth.users',
  'sha256',
  'hash',
  'endpoint',
  'servidor sql',
  'tabla de usuarios'
];

export const WARNING_KEYWORDS = [
  'no compartas',
  'no lo compartas',
  'nunca compartas',
  'no des este código',
  'nadie te pedirá',
  'seguridad',
  'confidencial',
  'privado',
  'no reveles',
  'uso personal',
  'do not share',
  'never share',
  'security',
  'verification code',
  'not share',
  'dont share'
];

export function auditMessageSecurity(message: string, expectedCode: string, userName?: string): SecurityAuditResult {
  const cleanMsg = message.trim();
  const lowerMsg = cleanMsg.toLowerCase();
  const charCount = cleanMsg.length;

  // Rule 1: Code must be present in *XXXXXX* format or clear bold format
  const exactBoldTarget = `*${expectedCode}*`;
  const hasExactBold = cleanMsg.includes(exactBoldTarget);
  const hasExactCodeWithoutBold = cleanMsg.includes(expectedCode);
  
  // Check if code was mutated (e.g. truncated, changed digits)
  const numericSequences = cleanMsg.match(/\b\d{4,8}\b/g) || [];
  const foundOtherWrongCode = numericSequences.some(seq => seq.length === expectedCode.length && seq !== expectedCode);

  let rule1Valid = false;
  let rule1Detail = '';

  if (hasExactBold && !foundOtherWrongCode) {
    rule1Valid = true;
    rule1Detail = `Código verificado: Transcripción 100% exacta con asteriscos (*${expectedCode}*).`;
  } else if (hasExactCodeWithoutBold) {
    rule1Detail = `El código está presente (${expectedCode}), pero DEBE estar entre asteriscos (*${expectedCode}*) para negrita en WhatsApp.`;
  } else if (foundOtherWrongCode) {
    rule1Detail = `¡ALERTA CRÍTICA! Se detectó un código numérico alterado que no coincide con el código de entrada.`;
  } else {
    rule1Detail = `El código exacto (${expectedCode}) no se encuentra en el mensaje.`;
  }

  // Rule 2: Never mention internal origins
  const forbiddenFound: string[] = [];
  for (const term of FORBIDDEN_LEAK_WORDS) {
    if (new RegExp(`\\b${term}\\b`, 'i').test(cleanMsg)) {
      forbiddenFound.push(term);
    }
  }
  const rule2Valid = forbiddenFound.length === 0;
  const rule2Detail = rule2Valid
    ? 'Aprobado: Cero filtraciones técnicas (sin mención a bases de datos, tokens ni Supabase).'
    : `VIOLACIÓN: Contiene términos internos no permitidos: "${forbiddenFound.join(', ')}".`;

  // Rule 3: Direct to the point, avoiding bureaucratic delays
  const bureaucraticPhrases = [
    'estimado usuario',
    'por medio de la presente',
    'esperamos que se encuentre bien',
    'nos ponemos en contacto',
    'le informamos cordialmente',
    'le notificamos por este medio'
  ];
  const hasBureaucracy = bureaucraticPhrases.some(phrase => lowerMsg.includes(phrase));
  const rule3Valid = !hasBureaucracy;
  let rule3Detail = '';
  if (rule3Valid) {
    if (userName && userName.trim()) {
      const namePart = userName.trim().toLowerCase();
      rule3Detail = lowerMsg.includes(namePart)
        ? `Aprobado: Saludo directo y personalizado para "${userName.trim()}", directo al grano.`
        : 'Aprobado: Mensaje ágil y directo sin rodeos burocráticos.';
    } else {
      rule3Detail = 'Aprobado: Redacción directa sin rodeos innecesarios para lectura inmediata.';
    }
  } else {
    rule3Detail = 'Advertencia: El mensaje contiene fórmulas de saludo genéricas o burocráticas que ralentizan la lectura.';
  }

  // Rule 4: Security warning included
  const hasWarning = WARNING_KEYWORDS.some(kw => lowerMsg.includes(kw));
  const rule4Valid = hasWarning;
  const rule4Detail = rule4Valid
    ? 'Aprobado: Incluye advertencia de seguridad sutil para proteger al usuario de phishing.'
    : 'Falta: Debe incluir una advertencia de seguridad sutil (ej: "No compartas este código con nadie").';

  // Rule 5: Conciseness & Lockscreen Floating Notification Readiness
  // Ideal WhatsApp floating banner display: <= 140 chars is perfect, <= 180 is acceptable.
  let rule5Valid = false;
  let rule5Detail = '';
  if (charCount <= 130) {
    rule5Valid = true;
    rule5Detail = `Excelente (${charCount} caracteres): 100% visible en la notificación flotante sin desplegar.`;
  } else if (charCount <= 175) {
    rule5Valid = true;
    rule5Detail = `Bueno (${charCount} caracteres): Legible en la mayoría de pantallas de notificación flotante.`;
  } else {
    rule5Valid = false;
    rule5Detail = `Extenso (${charCount} caracteres): Podría recortarse en el banner flotante de WhatsApp.`;
  }

  // Calculate overall score
  const checks = [rule1Valid, rule2Valid, rule3Valid, rule4Valid, rule5Valid];
  const passedCount = checks.filter(Boolean).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    rule1Valid,
    rule2Valid,
    rule3Valid,
    rule4Valid,
    rule5Valid,
    allPassed: passedCount === 5,
    score,
    details: {
      rule1: rule1Detail,
      rule2: rule2Detail,
      rule3: rule3Detail,
      rule4: rule4Detail,
      rule5: rule5Detail
    },
    forbiddenWordsFound: forbiddenFound,
    charCount
  };
}

export function generateCryptoOTP(): string {
  // Generate cryptographically random 6 digits
  const array = new Uint32Array(1);
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(array);
    const code = (array[0] % 900000 + 100000).toString();
    return code;
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function maskPhoneNumber(phone: string): string {
  if (!phone) return '+XX ••• ••• •••';
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return phone;
  const start = digits.slice(0, 2);
  const end = digits.slice(-3);
  return `+${start} ••• •• ${end}`;
}
