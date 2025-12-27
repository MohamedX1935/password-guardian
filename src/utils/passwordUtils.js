/**
 * Utilitaires d'analyse de mot de passe
 * Code simple et lisible pour niveau débutant
 */

// Liste de mots de passe courants (30-50 mots)
const COMMON_WORDS = [
  "password", "admin", "welcome", "letmein", "qwerty", "azerty",
  "123456", "1234567", "12345678", "111111", "000000",
  "iloveyou", "football", "dragon", "monkey", "shadow", "master",
  "login", "hello", "secret", "abc123", "pass", "root",
  "user", "test", "guest", "love", "soleil", "motdepasse"
];

// Liste de prénoms courants (FR/AR)
const COMMON_NAMES = [
  "mohamed", "ahmed", "ali", "omar", "youssef", "hamza", "mehdi", "adam",
  "sara", "salma", "imane", "amina", "aya", "mariam", "fatima", "hajar",
  "yassine", "ayoub", "brahim", "rachid", "khalid", "soufiane", "samir",
  "noura", "lina", "manal", "yasmin", "ikram", "chaima", "hiba",
  "jean", "marie", "pierre", "paul", "lucas", "emma", "lea", "hugo",
  "thomas", "camille", "julie", "nicolas", "david", "laura", "chloe"
];

/**
 * Remplace les caractères leet speak par leurs équivalents
 * @->a, 0->o, 1->i, 3->e, $->s, 4->a
 */
export function normalizeLeet(password) {
  return password
    .replace(/@/g, 'a')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/\$/g, 's')
    .replace(/4/g, 'a');
}

/**
 * Détecte si une chaîne contient une suite de 3+ caractères
 * (croissante ou décroissante en ASCII)
 */
function hasSequence(str, minLen = 3) {
  if (str.length < minLen) return false;
  
  let ascending = 1;
  let descending = 1;
  
  for (let i = 1; i < str.length; i++) {
    const diff = str.charCodeAt(i) - str.charCodeAt(i - 1);
    
    if (diff === 1) {
      ascending++;
      descending = 1;
      if (ascending >= minLen) return true;
    } else if (diff === -1) {
      descending++;
      ascending = 1;
      if (descending >= minLen) return true;
    } else {
      ascending = 1;
      descending = 1;
    }
  }
  return false;
}

/**
 * Détecte les patterns simples et retourne les alertes avec pénalités
 */
export function detectSimplePatterns(password) {
  const findings = [];
  const lower = password.toLowerCase();
  const normalized = normalizeLeet(lower);

  // 1) Longueur faible
  if (password.length < 8) {
    findings.push({ type: "length", message: "Longueur < 8 caractères", penaltyBits: 15 });
  } else if (password.length < 12) {
    findings.push({ type: "length", message: "Longueur < 12 caractères (recommandé)", penaltyBits: 5 });
  }

  // 2) Répétition de 4+ caractères identiques (ex: aaaa, 1111)
  if (/(.)\1{3,}/.test(password)) {
    findings.push({ type: "repetition", message: "Répétition de caractères (ex: aaaa)", penaltyBits: 10 });
  }

  // 2b) Motif répété simple (ex: ababab, 121212)
  for (let len = 2; len <= 3; len++) {
    const pattern = password.slice(0, len);
    if (pattern.length === len) {
      const repeated = pattern.repeat(3);
      if (password.includes(repeated)) {
        findings.push({ type: "repetition", message: `Motif répété détecté (${pattern}...)`, penaltyBits: 8 });
        break;
      }
    }
  }

  // 3) Suites numériques ou alphabétiques
  if (hasSequence(password)) {
    findings.push({ type: "sequence", message: "Suite détectée (123, abc, ou inversée)", penaltyBits: 10 });
  }

  // 4) Mots courants
  let commonWordFound = false;
  for (const word of COMMON_WORDS) {
    if (lower.includes(word)) {
      findings.push({ type: "common", message: `Mot courant détecté: "${word}"`, penaltyBits: 25 });
      commonWordFound = true;
      break;
    }
  }

  // 5) Leet speak (mot courant déguisé)
  let leetFound = false;
  if (!commonWordFound) {
    for (const word of COMMON_WORDS) {
      if (normalized.includes(word)) {
        findings.push({ type: "leet", message: `Mot courant déguisé (leet): "${word}"`, penaltyBits: 25 });
        leetFound = true;
        break;
      }
    }
  }

  // 6) Dates simples
  // Année 1900-2099
  if (/19\d{2}|20\d{2}/.test(password)) {
    findings.push({ type: "date", message: "Année probable détectée (1900-2099)", penaltyBits: 8 });
  }
  // Formats: ddmm, mmdd (4 chiffres), ddmmyyyy, yyyymmdd (8 chiffres)
  if (/\d{8}/.test(password) || /\d{4}/.test(password)) {
    const hasDateFormat = /^(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])(\d{4})?$/.test(password) ||
                          /^(\d{4})?(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.test(password);
    if (hasDateFormat) {
      findings.push({ type: "date", message: "Format date probable détecté", penaltyBits: 8 });
    }
  }

  // 7) Prénoms courants
  for (const name of COMMON_NAMES) {
    if (lower.includes(name)) {
      findings.push({ type: "name", message: `Prénom probable détecté: "${name}"`, penaltyBits: 12 });
      break;
    }
  }

  // 8) Chiffres à la fin
  if (/\d{2,}$/.test(password)) {
    findings.push({ type: "endDigits", message: "Chiffres à la fin (pattern courant)", penaltyBits: 5 });
  }

  // Calcul du total des pénalités
  const penaltiesBits = findings.reduce((sum, f) => sum + f.penaltyBits, 0);

  return { findings, penaltiesBits, commonWordFound, leetFound };
}

/**
 * Estime le temps de craquage en secondes
 * guessesMean = 2^(entropyBits - 1)
 */
export function estimateCrackTime(entropyBits, guessesPerSecond) {
  if (entropyBits <= 0) return 0;
  // Nombre moyen d'essais = 2^(entropy-1)
  const guessesMean = Math.pow(2, entropyBits - 1);
  return guessesMean / guessesPerSecond;
}

/**
 * Formate un temps en secondes en format lisible
 */
export function formatTime(seconds) {
  if (seconds < 1) return "Instantané";
  if (seconds < 60) return `${Math.round(seconds)} seconde(s)`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minute(s)`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} heure(s)`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} jour(s)`;
  
  const years = seconds / 31536000;
  if (years < 1000) return `${Math.round(years)} année(s)`;
  if (years < 1e6) return `${Math.round(years / 1000)} millier(s) d'années`;
  if (years < 1e9) return `${Math.round(years / 1e6)} million(s) d'années`;
  return `${(years / 1e9).toFixed(1)} milliard(s) d'années`;
}

/**
 * Génère des suggestions personnalisées (3-6 max)
 * Triées par priorité
 */
export function generateSuggestions(analysis) {
  const suggestions = [];
  const { length, hasLowercase, hasUppercase, hasDigits, hasSymbols, patternResults } = analysis;
  const { findings } = patternResults;

  // Priorité 1: Longueur
  if (length < 12) {
    suggestions.push({ priority: 1, text: "Utilisez au moins 12-16 caractères" });
  }

  // Priorité 2: Mot courant / leet
  const hasCommon = findings.some(f => f.type === "common" || f.type === "leet");
  if (hasCommon) {
    suggestions.push({ priority: 2, text: "Évitez les mots courants, même déguisés (p@ssw0rd)" });
  }

  // Priorité 3: Date / Prénom
  if (findings.some(f => f.type === "date")) {
    suggestions.push({ priority: 3, text: "Évitez d'inclure des dates" });
  }
  if (findings.some(f => f.type === "name")) {
    suggestions.push({ priority: 3, text: "Évitez d'utiliser des prénoms" });
  }

  // Priorité 4: Patterns
  if (findings.some(f => f.type === "sequence")) {
    suggestions.push({ priority: 4, text: "Évitez les suites (123, abc) et leurs inversions" });
  }
  if (findings.some(f => f.type === "repetition")) {
    suggestions.push({ priority: 4, text: "Évitez les répétitions (aaaa, abab)" });
  }
  if (findings.some(f => f.type === "endDigits")) {
    suggestions.push({ priority: 4, text: "Placez les chiffres au milieu plutôt qu'à la fin" });
  }

  // Priorité 5: Variété de caractères
  if (!hasUppercase) {
    suggestions.push({ priority: 5, text: "Ajoutez au moins 1 majuscule au milieu" });
  }
  if (!hasDigits) {
    suggestions.push({ priority: 5, text: "Ajoutez 1-2 chiffres au milieu du mot de passe" });
  }
  if (!hasSymbols) {
    suggestions.push({ priority: 5, text: "Ajoutez au moins 1 symbole (!@#$%)" });
  }

  // Trier par priorité et limiter à 6
  return suggestions
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 6)
    .map(s => s.text);
}

/**
 * Analyse complète d'un mot de passe
 * Retourne toutes les métriques et résultats
 */
export function analyzePassword(password) {
  if (!password) {
    return null;
  }

  // A) Caractéristiques de base
  const length = password.length;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasDigits = /\d/.test(password);
  const hasSymbols = /[^a-zA-Z0-9]/.test(password);

  // Calcul de la taille du jeu de caractères
  let characterSetSize = 0;
  if (hasLowercase) characterSetSize += 26;
  if (hasUppercase) characterSetSize += 26;
  if (hasDigits) characterSetSize += 10;
  if (hasSymbols) characterSetSize += 32;

  // Entropie brute = length * log2(characterSetSize)
  const rawEntropyBits = characterSetSize > 0 
    ? length * Math.log2(characterSetSize) 
    : 0;

  // B) Détection de patterns
  const patternResults = detectSimplePatterns(password);

  // C) Entropie effective
  let effectiveEntropyBits = Math.max(rawEntropyBits - patternResults.penaltiesBits, 0);
  
  // Plafonner si mot courant détecté
  if (patternResults.commonWordFound || patternResults.leetFound) {
    effectiveEntropyBits = Math.min(effectiveEntropyBits, 15);
  }

  // D) Score et niveau
  let score, level, levelColor;
  if (effectiveEntropyBits < 28) {
    score = Math.round((effectiveEntropyBits / 28) * 25);
    level = "Très faible";
    levelColor = "destructive";
  } else if (effectiveEntropyBits < 36) {
    score = 26 + Math.round(((effectiveEntropyBits - 28) / 8) * 20);
    level = "Faible";
    levelColor = "warning";
  } else if (effectiveEntropyBits < 60) {
    score = 46 + Math.round(((effectiveEntropyBits - 36) / 24) * 30);
    level = "Moyen";
    levelColor = "medium";
  } else {
    score = 76 + Math.round(Math.min((effectiveEntropyBits - 60) / 20, 1) * 24);
    level = "Fort";
    levelColor = "success";
  }
  score = Math.min(100, Math.max(0, score));

  // E) Estimation de temps
  const timeOnline = estimateCrackTime(effectiveEntropyBits, 10); // 10 tentatives/s
  const timeOffline = estimateCrackTime(effectiveEntropyBits, 1e8); // 100M tentatives/s

  // Créer l'objet analysis pour les suggestions
  const analysis = {
    length,
    hasLowercase,
    hasUppercase,
    hasDigits,
    hasSymbols,
    patternResults
  };

  // F) Suggestions
  const suggestions = generateSuggestions(analysis);

  return {
    length,
    hasLowercase,
    hasUppercase,
    hasDigits,
    hasSymbols,
    characterSetSize,
    rawEntropyBits: Math.round(rawEntropyBits * 10) / 10,
    effectiveEntropyBits: Math.round(effectiveEntropyBits * 10) / 10,
    findings: patternResults.findings,
    score,
    level,
    levelColor,
    timeOnline: formatTime(timeOnline),
    timeOffline: formatTime(timeOffline),
    suggestions
  };
}
