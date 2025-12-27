# Password Strength Lite

Application web simple d'analyse de force de mot de passe pour niveau débutant (1ère année cycle ingénieur).

## Comment lancer

```bash
npm install
npm run dev
```

L'application sera accessible à l'adresse affichée dans le terminal (généralement http://localhost:5173).

## Fonctionnalités

- Score de 0 à 100
- Niveau de sécurité (Très faible / Faible / Moyen / Fort)
- Détection de patterns (suites, répétitions, dates, prénoms, mots courants, leet speak)
- Estimation de temps de craquage (pédagogique)
- Suggestions personnalisées

## ⚠️ Avertissement

Les estimations de temps de craquage sont **pédagogiques** et simplifiées. Dans la réalité, le temps dépend de nombreux facteurs :
- Les protections du service (limitation de tentatives, captcha, blocage de compte)
- Le type de hash utilisé pour stocker le mot de passe
- La puissance du matériel de l'attaquant
- Les techniques d'attaque utilisées (dictionnaires, rainbow tables, GPU)

## Qu'est-ce que l'entropie ?

L'**entropie** mesure le degré d'imprévisibilité d'un mot de passe, exprimée en **bits**. Plus l'entropie est élevée, plus le mot de passe est difficile à deviner.

- **Entropie brute** = longueur × log₂(taille du jeu de caractères)
  - Exemple : un mot de passe de 8 caractères utilisant minuscules + majuscules + chiffres (62 caractères possibles) a une entropie brute de 8 × log₂(62) ≈ 47.6 bits

- **Entropie effective** = entropie brute - pénalités pour patterns détectés
  - Les patterns prévisibles (123, abc, dates, mots courants) réduisent l'entropie effective car ils facilitent les attaques par dictionnaire.

Un mot de passe avec 60+ bits d'entropie effective est considéré comme fort.

## Technologies

- React + Vite
- Tailwind CSS
- Lucide React (icônes)
