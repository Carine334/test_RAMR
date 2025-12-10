# RAMR Quest - Escape Game 🎮

**Une expérience de formation ludique sur la Répartition Aseptique en Mini-Réglettes (RAMR)**

## 📋 Vue d'ensemble

RAMR Quest est une application web gamifiée qui transforme la formation RAMR en un **escape game immersif** de 10-15 minutes. Les joueurs doivent identifier et corriger des erreurs critiques dans les processus de répartition pharmaceutique pour "s'échapper" d'une zone contaminée.

### ✨ Caractéristiques Principales

- **🚀 Deux scénarios aléatoires** : Format 5mL et Format 2mL
- **⏱️ Chronomètre global** : 10-15 minutes pour résoudre tous les incidents
- **🔐 Énigmes enchaînées** : Chaque énigme déverrouille la salle suivante
- **💡 Système d'indices** : Aider les joueurs avec des pénalités légères
- **📊 Scoring dynamique** : Points, pénalités, statistiques en temps réel
- **🎭 Narration immersive** : Scénarios réalistes avec contexte
- **🌍 Interface responsive** : Jeu sur desktop et mobile

---

## 🎮 Gameplay

### Objectif
Naviguer à travers 6 salles interconnectées pour :
1. Lire le Dossier de Lot (DDL)
2. Valider les calculs RAMR
3. Identifier les erreurs critiques
4. Confirmer la conformité
5. Sortir de la zone sécurisée

### Types d'Énigmes

- **Choix Multiples** : Sélectionnez la bonne réponse parmi 4 options
- **Calcul Numérique** : Effectuez un calcul et entrez le résultat
- **Code/Texte** : Tapez un code ou un identifiant

---

## 📁 Fichiers du Projet

```
test/
├── escape-game.html           # Page principale du jeu
├── escape-game-engine.js      # Logique du jeu (moteur)
├── escape-game-data.js        # Scénarios et énigmes
├── escape-game-ui.js          # Contrôleur interface
├── escape-game-styles.css     # Styles spécifiques escape game
└── [autres fichiers du jeu classique...]
```

---

## 🚀 Démarrage Rapide

### Serveur Local
```bash
cd /workspaces/test_RAMR
python3 -m http.server 8000
```

Puis ouvrir dans le navigateur : **http://localhost:8000/test/escape-game.html**

---

## ⚙️ Architecture Technique

### EscapeGameEngine
Cœur logique du jeu :
- Gestion des scénarios aléatoires
- Validation des réponses
- Chronomètre global (10-15 min)
- Calcul des points et pénalités
- Statistiques joueur (localStorage)

### EscapeGameUI
Contrôleur d'interface :
- Affichage des salles et énigmes
- Gestion des événements
- Mise à jour en temps réel
- Écrans (bienvenue, jeu, fin, pause)

### ESCAPE_SCENARIOS
Deux scénarios complets :
- **5mL Incident** : Zone MR113 contaminée
- **2mL Incident** : Erreur de processus en chambre froide

Chaque scénario : 6 salles + DDL réaliste + énigmes variées

---

## 📊 Système de Points

| Action | Points |
|--------|--------|
| ✅ Énigme correcte | 25-50 pts |
| 💡 Utiliser indice | -15 pts |
| ❌ Mauvaise réponse | -10 à -30 pts |

---

## 📈 Contenu RAMR Couvert

✅ Lecture de DDL (volume, format, couleur)  
✅ Calculs d'ampoules (format 5mL et 2mL)  
✅ Calculs de réglettes et canisters  
✅ Grille LIMS et échantillons  
✅ Identification d'erreurs critiques  
✅ Procédures de conformité  

---

## ⚙️ Configuration

### Modifier le Temps
Dans `escape-game-engine.js` ligne 17 :
```javascript
this.totalTime = 600; // 10 minutes (en secondes)
// Pour 15 min : 900
```

### Modifier les Points
Dans `escape-game-data.js`, pour chaque énigme :
```javascript
riddle: {
    points: 50,      // Points base
    penalty: -10,    // Pénalité mauvaise réponse
    ...
}
```

### Ajouter/Modifier Énigmes
Éditer le tableau `ESCAPE_SCENARIOS` dans `escape-game-data.js`

---

## 💾 Sauvegarde Joueur

Le jeu enregistre automatiquement :
- Nombre de parties jouées
- Parties gagnées
- Meilleur temps
- Victoires par format (5mL/2mL)
- Indices utilisés
- Score moyen

(Stockage : localStorage du navigateur)

---

## 🎨 Personnalisation UI

**Couleurs** : `escape-game-styles.css` lignes 1-20
```css
--eg-accent-info: #00d4ff;      /* Bleu cyan */
--eg-accent-danger: #ef4444;    /* Rouge */
--eg-accent-success: #10b981;   /* Vert */
```

**Animations** : Keyframes en bas du CSS

---

## 🐛 Dépannage

- **Jeu ne charge pas** : Vérifier l'ordre des scripts (data → engine → ui)
- **Timer ne fonctionne pas** : Vérifier que `engine.startTimer()` est appelé
- **Réponses non validées** : Vérifier la casse et la tolérance des nombres

---

## 📝 Scénarios Inclus

### Scénario 1 : Contamination 5mL
- **Zone** : MR113 (Répartition)
- **Format** : 5mL (4 ampoules/réglette)
- **Lot** : VX-2024-127
- **Volume** : 50 litres
- **Énigmes** : Accès zone → DDL → Calculs → Détection erreur → Sortie

### Scénario 2 : Incident 2mL
- **Zone** : MR114 (Chambre Froide)
- **Format** : 2mL (5 ampoules/réglette)
- **Lot** : PL-2024-089
- **Volume** : 80 litres
- **Énigmes** : Accès froide → Sélection DDL → Calculs → Anomalies → Sortie

---

**Bonne chance à tous les joueurs ! 🚀🎮**
