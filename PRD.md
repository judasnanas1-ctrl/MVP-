# PRD — MVP
## Reboot
### Assistant de contrôle des impulsions

| | |
|---|---|
| **Version** | 0.1 — MVP |
| **Statut** | Draft |
| **Plateforme cible** | iOS & Android (React Native) |
| **Date** | 20/05/2026 |

---

## 1. Problème & Objectif

Certains utilisateurs souhaitent réduire ou arrêter la masturbation compulsive. Ils manquent d'un outil dédié qui combine suivi du temps, motivation personnalisée et friction active contre les rechutes. Les solutions existantes sont trop généralistes ou mal conçues.

**Objectif MVP :** valider qu'une application mobile centrée sur le compteur de jours + motivation ciblée retient des utilisateurs engagés sur 30 jours.

---

## 2. Utilisateurs Cibles

- Hommes 18–40 ans souhaitant réduire/arrêter la masturbation
- Profil : motivés mais qui rechutent faute de soutien et d'accountability
- Pas besoin d'un suivi thérapeute — cherchent une solution autonome et discrète

---

## 3. Périmètre MVP — Ce qu'on construit

Le MVP se limite strictement aux fonctionnalités ci-dessous. Tout le reste est hors scope.

| Fonctionnalité | Priorité | Notes |
|---|---|---|
| Compteur de jours | P0 | Écran principal, reset manuel, persistance locale |
| Onboarding & motivations perso | P0 | Nom, motivations personnelles (3 mini), mode douleur off par défaut |
| Onglet Motivation / SOS | P0 | Phrases génériques + motivations perso de l'onboarding |
| Onglet Progression | P1 | Graphique simple, records, badges basiques |
| Onglet Documentation | P1 | Contenu statique fourni par le client (placeholder MVP) |
| Blocage de sites (friction) | P1 | Liste manuelle + déverrouillage par questions + tâche cognitive |
| Mode Douleur (expériences perso) | P2 | Activable dans Profil, remplissage dans l'onglet dédié |

---

## 4. Fonctionnalités Détaillées

### 4.1 Onboarding

Écrans minimalistes lors du premier lancement. L'utilisateur saisit :

- Son prénom (pour personnaliser les messages)
- 3 motivations personnelles courtes (ex : « Reprendre confiance », « Améliorer mes érections »)
- Activation optionnelle du Mode Douleur (désactivé par défaut)

Durée cible : < 2 minutes. Pas d'email / mot de passe au MVP — données stockées localement.

### 4.2 Écran Principal — Compteur

- Affichage central : nombre de jours, heures, minutes sans rechute
- Bouton « J'ai rechuté » : confirmation en 2 taps pour éviter les faux resets
- Message court de bienvenue personnalisé avec le prénom
- Accès rapide au bouton SOS (redirige vers onglet Motivation)

### 4.3 Onglet Motivation / SOS

Déclenché quand l'utilisateur sent une pulsion.

- Affichage aléatoire d'une motivation générique (base de 20 phrases incluses)
- Intégration des 3 motivations personnelles saisies à l'onboarding
- Bouton « Une autre » pour carousel les messages
- Si Mode Douleur activé : affichage alterné avec un rappel d'expérience douloureuse

### 4.4 Onglet Progression

- Record personnel (meilleure série)
- Graphique des 30 derniers jours (barres simples)
- Nombre total de rechutes
- 3 badges MVP : 3 jours, 7 jours, 30 jours

### 4.5 Onglet Documentation

Espace de contenu statique. Au MVP : placeholder avec message « Contenu en cours d'ajout ». Le client fournit les textes après le lancement.

- Structure prévue : Bienfaits de l'arrêt / Méfaits du surplus / Ressources
- Format : texte scrollable simple, pas d'images ni de vidéos au MVP

### 4.6 Onglet Blocage de Sites

**Ajout de sites**

- L'utilisateur saisit manuellement les URLs à bloquer
- Activation / désactivation du blocage via configuration VPN local (iOS) ou Accessibility Service (Android)

**Procédure de déverrouillage (friction intentionnelle)**

Pour désactiver le blocage, l'utilisateur doit passer 3 étapes :

**Étape 1 — Questions de dissuasion** (4 questions fixes + 1 générée depuis ses motivations perso) :

- « Es-tu sûr de vouloir faire ça ? »
- « Tu veux vraiment craquer après tout ce temps ? »
- « Tu sais que c'est mauvais pour toi — tu es vraiment sûr ? »
- « Tu regretteras quand tu auras fini, tu le sais ? »
- 1 question dynamique basée sur ses motivations personnelles

**Étape 2 — Tâche cognitive** (l'une des deux, tirée aléatoirement) :

- Calcul mental (ex : 47 × 8 = ?)
- Photo d'un objet spécifique aléatoire (ex : « Prends en photo une tasse »)

**Étape 3 — Confirmation finale**, déverrouillage temporaire 30 min

### 4.7 Mode Douleur (P2 — optionnel)

Accessible dans les paramètres Profil. Non poussé à l'onboarding.

- L'utilisateur renseigne des expériences personnelles négatives liées à la masturbation excessive (ex : éjaculation précoce, dysfonction érectile, relation perdue, perte de confiance)
- Ces expériences sont utilisées comme rappels dans l'onglet Motivation
- L'utilisateur peut activer/désactiver le mode à tout moment
- Avertissement affiché : « Ce mode utilise des expériences douloureuses pour renforcer ta motivation. Active-le uniquement si tu es prêt. »

---

## 5. Design & UI

| Fonctionnalité | Priorité | Notes |
|---|---|---|
| Fond | P0 | Noir (#0D0D0D) |
| Texte principal | P0 | Blanc (#FFFFFF) |
| Texte secondaire | P0 | Gris clair (#A0A0A0) |
| Icônes onglets | P0 | Minimalistes, outline, style SF Symbols / Material Icons |
| Typographie | P0 | Inter ou SF Pro — une seule famille |
| Animations | P0 | Aucune au MVP sauf transition onglets |
| Illustrations | P1 | Aucune — texte uniquement |

**Navigation Bottom Bar — 5 onglets**

- 🏠 Home (compteur)
- ⚡ SOS / Motivation
- 📈 Progression
- 📖 Documentation
- 🔒 Blocage

---

## 6. Hors Scope MVP

- Compte utilisateur / authentification / sync cloud
- Communauté / forum / chat
- Notifications push avancées (seulement une notif de rappel quotidien)
- Intégration Apple Health / Google Fit
- Abonnement / monétisation
- Support multi-langue (FR uniquement)
- Partage de progression sur réseaux sociaux

---

## 7. Stack Technique Recommandé

| | |
|---|---|
| **Framework** | React Native (iOS + Android en un codebase) |
| **Stockage** | AsyncStorage / MMKV — local uniquement au MVP |
| **Blocage sites iOS** | Network Extension (Content Filter) |
| **Blocage sites Android** | VpnService local ou Accessibility Service |
| **État global** | Zustand ou Context API |
| **Navigation** | React Navigation (Bottom Tabs) |

---

## 8. Critères de Succès MVP

| Fonctionnalité | Priorité | Notes |
|---|---|---|
| Rétention J7 | P0 | ≥ 40% des utilisateurs reviennent J+7 |
| Rétention J30 | P0 | ≥ 20% actifs à J+30 |
| Taux de reset | P1 | Traquer nombre moyen de rechutes/utilisateur |
| Usage onglet SOS | P1 | ≥ 30% des sessions incluent une visite SOS |
| Complétion onboarding | P0 | ≥ 80% finissent les 3 étapes onboarding |

---

## 9. Roadmap Post-MVP

- **V1.1** — Notifications push de rappel & streak quotidien
- **V1.2** — Contenu documentation complet + recherche
- **V1.3** — Compte cloud + sync multi-device
- **V1.4** — Communauté anonyme & challenges
- **V2.0** — Coach IA conversationnel (Claude API)

---

*Reboot — PRD MVP v0.1*
