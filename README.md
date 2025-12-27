# Password Guardian

Outil pédagogique qui évalue la robustesse d'un mot de passe, explique les faiblesses courantes et suggère des améliorations simples.

## Comment lancer

```bash
npm install
npm run dev
```

L'application démarre en mode développement et affiche l'URL locale dans le terminal.

## Fonctionnalités
- Calcul d'un score sur 100 et niveau de sécurité associé.
- Détection des patterns courants (suites, répétitions, dates, mots courants, leet speak).
- Estimation pédagogique du temps de craquage pour différents scénarios (en ligne / hors ligne).
- Suggestions personnalisées pour renforcer le mot de passe.

## Notes pédagogiques
Les estimations de temps sont volontairement simplifiées et doivent être interprétées comme des ordres de grandeur. La robustesse réelle dépend notamment des protections du service, du hash utilisé et des capacités matérielles de l'attaquant.

## Crédits
UI inspirée par shadcn/ui et Radix UI.
