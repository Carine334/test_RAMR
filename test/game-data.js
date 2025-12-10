/* ============================================
   RAMR Quest - Données du Jeu
   ============================================ */

// ============================================
// CONSTANTES MÉTIER
// ============================================
const RAMR_CONSTANTS = {
    formats: {
        "5ml": {
            volumeNominal: 5.0,
            surdosage: 0.1,
            volumeReel: 5.1,
            ampoulesParBoite: 350,
            ampoulesParReglette: 4,
            reglettesParCanister: 9,
            ampoulesParCanister: 36
        },
        "2ml": {
            volumeNominal: 2.0,
            surdosage: 0.1,
            volumeReel: 2.1,
            ampoulesParBoite: 650,
            ampoulesParReglette: 5,
            reglettesParCanister: 17,
            ampoulesParCanister: 85
        }
    },
    commun: {
        canistersParPanier: 27,
        tolerancePesee: 5, // grammes
        ampoulesParRegletteTitrage: 3
    },
    zones: {
        localRepartition: "MR113",
        temperatureMax: 19, // °C
        chambreFroide: "MR114",
        sasTemporise: "RA104"
    }
};

// ============================================
// UTILITAIRES DE CALCUL
// ============================================
const GameUtils = {
    // Calcul du nombre d'ampoules
    calculerAmpoules(volumeML, format) {
        const config = RAMR_CONSTANTS.formats[format];
        return Math.floor(volumeML / config.volumeReel);
    },

    // Calcul du nombre de boîtes (arrondi supérieur)
    calculerBoites(ampoules, format) {
        const config = RAMR_CONSTANTS.formats[format];
        return Math.ceil(ampoules / config.ampoulesParBoite);
    },

    // Calcul du nombre de réglettes (arrondi supérieur)
    calculerReglettes(ampoules, format) {
        const config = RAMR_CONSTANTS.formats[format];
        return Math.ceil(ampoules / config.ampoulesParReglette);
    },

    // Calcul du nombre de canisters (arrondi supérieur)
    calculerCanisters(reglettes, format) {
        const config = RAMR_CONSTANTS.formats[format];
        return Math.ceil(reglettes / config.reglettesParCanister);
    },

    // Calcul du nombre de paniers (arrondi supérieur)
    calculerPaniers(canisters) {
        return Math.ceil(canisters / RAMR_CONSTANTS.commun.canistersParPanier);
    },

    // Calcul des réglettes de titrage (arrondi au multiple de 3 supérieur)
    calculerRegletteTitrage(nombreEchantillons) {
        return Math.ceil(nombreEchantillons / RAMR_CONSTANTS.commun.ampoulesParRegletteTitrage);
    },

    // Conversion litres en millilitres
    litresToMl(litres) {
        return litres * 1000;
    },

    // Génération d'un numéro de lot
    genererNumeroLot() {
        const prefixes = ["VX", "PL", "IM", "BC"];
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const year = new Date().getFullYear();
        const num = String(Math.floor(Math.random() * 999) + 1).padStart(3, '0');
        return `${prefix}-${year}-${num}`;
    },

    // Génération de contenants aléatoires
    genererContenants(volumeTotal) {
        const contenantsDisponibles = [5, 10, 20, 50];
        let reste = volumeTotal;
        const contenants = [];
        
        while (reste > 0) {
            const possibles = contenantsDisponibles.filter(c => c <= reste);
            if (possibles.length === 0) break;
            const contenant = possibles[Math.floor(Math.random() * possibles.length)];
            contenants.push(contenant);
            reste -= contenant;
        }
        
        return contenants.sort((a, b) => b - a);
    }
};

// ============================================
// SCÉNARIOS DU JEU
// ============================================
const SCENARIOS = [
    // ============================================
    // MISSION 1 : Première Lecture DDL
    // ============================================
    {
        id: 1,
        title: "Première Lecture DDL",
        description: "Apprenez à lire et interpréter les informations du Dossier de Lot.",
        difficulty: "facile",
        format: "5ml",
        unlocked: true,
        ddl: {
            numeroLot: "VX-2024-001",
            contenants: [20, 20, 10],
            volumeTotal: 50,
            format: "5ml",
            volumeReel: 5.1,
            couleur: "BLEUE",
            grilleLIMS: {
                virologie: 6,
                retest: 3,
                contreExpertise: 3,
                echantillonsContinus: 28
            }
        },
        questions: [
            {
                id: "1-1",
                type: "choice",
                text: "Quel est le volume total de produit à répartir selon le DDL ?",
                options: [
                    { id: "a", text: "50 mL", trap: true, trapMessage: "Attention aux unités ! Le DDL indique des contenants en Litres, pas en millilitres." },
                    { id: "b", text: "50 L", correct: true },
                    { id: "c", text: "5 L", trap: false },
                    { id: "d", text: "500 mL", trap: false }
                ],
                explanation: "Le DDL indique 3 contenants : 20L + 20L + 10L = 50 Litres au total.",
                points: 10
            },
            {
                id: "1-2",
                type: "choice",
                text: "Quel est le format des ampoules pour ce lot ?",
                options: [
                    { id: "a", text: "2 mL", trap: false },
                    { id: "b", text: "5 mL", correct: true },
                    { id: "c", text: "10 mL", trap: false },
                    { id: "d", text: "5,1 mL", trap: true, trapMessage: "5,1 mL est le volume RÉEL (avec surdosage), pas le format nominal." }
                ],
                explanation: "Le format nominal est 5 mL. Le volume réel de 5,1 mL inclut le surdosage de 0,1 mL.",
                points: 10
            },
            {
                id: "1-3",
                type: "choice",
                text: "Quelle est la couleur d'identification du lot ?",
                options: [
                    { id: "a", text: "Rouge", trap: false },
                    { id: "b", text: "Verte", trap: false },
                    { id: "c", text: "Bleue", correct: true },
                    { id: "d", text: "Jaune", trap: false }
                ],
                explanation: "La couleur BLEUE est indiquée dans le DDL pour l'identification de ce lot.",
                points: 10
            },
            {
                id: "1-4",
                type: "number",
                text: "Convertissez le volume total en millilitres. Combien obtient-on ?",
                correctAnswer: 50000,
                tolerance: 0,
                unit: "mL",
                hint: "1 Litre = 1000 mL",
                explanation: "50 L × 1000 = 50 000 mL",
                points: 15
            },
            {
                id: "1-5",
                type: "choice",
                text: "Combien d'échantillons sont prévus pour la virologie selon la grille LIMS ?",
                options: [
                    { id: "a", text: "3", trap: false },
                    { id: "b", text: "6", correct: true },
                    { id: "c", text: "28", trap: true, trapMessage: "28 correspond aux échantillons continus, pas à la virologie." },
                    { id: "d", text: "12", trap: false }
                ],
                explanation: "La grille LIMS indique 6 échantillons pour la virologie (V1 à V6).",
                points: 10
            },
            {
                id: "1-6",
                type: "number",
                text: "Quel est le nombre total d'échantillons prévus pour le titrage (Virologie + Retest + Contre-expertise) ?",
                correctAnswer: 12,
                tolerance: 0,
                unit: "échantillons",
                hint: "Additionnez Virologie + Retest + Contre-expertise",
                explanation: "6 (Virologie) + 3 (Retest) + 3 (Contre-expertise) = 12 échantillons",
                points: 15
            },
            {
                id: "1-7",
                type: "choice",
                text: "Le surdosage pour le format 5 mL est de :",
                options: [
                    { id: "a", text: "0,05 mL", trap: false },
                    { id: "b", text: "0,1 mL", correct: true },
                    { id: "c", text: "0,2 mL", trap: false },
                    { id: "d", text: "1 mL", trap: true, trapMessage: "Un surdosage de 1 mL serait beaucoup trop important pour une ampoule de 5 mL !" }
                ],
                explanation: "Le surdosage standard est de 0,1 mL, donnant un volume réel de 5,1 mL.",
                points: 10
            }
        ]
    },

    // ============================================
    // MISSION 2 : Calcul d'Ampoules
    // ============================================
    {
        id: 2,
        title: "Calcul d'Ampoules",
        description: "Maîtrisez le calcul du nombre d'ampoules à partir du volume et du format.",
        difficulty: "facile",
        format: "5ml",
        unlocked: true,
        ddl: {
            numeroLot: "PL-2024-042",
            contenants: [20, 20, 20],
            volumeTotal: 60,
            format: "5ml",
            volumeReel: 5.1,
            couleur: "VERTE",
            grilleLIMS: {
                virologie: 6,
                retest: 3,
                contreExpertise: 3,
                echantillonsContinus: 32
            }
        },
        questions: [
            {
                id: "2-1",
                type: "choice",
                text: "Pour calculer le nombre d'ampoules, quelle valeur de volume devez-vous utiliser ?",
                options: [
                    { id: "a", text: "Le volume nominal (5 mL)", trap: true, trapMessage: "Utiliser le volume nominal donnerait trop d'ampoules ! On utilise le volume RÉEL." },
                    { id: "b", text: "Le volume réel (5,1 mL)", correct: true },
                    { id: "c", text: "Le volume du contenant", trap: false },
                    { id: "d", text: "La moyenne des deux", trap: false }
                ],
                explanation: "On utilise toujours le volume RÉEL (5,1 mL) qui inclut le surdosage pour calculer le nombre d'ampoules.",
                points: 10
            },
            {
                id: "2-2",
                type: "number",
                text: "Calculez le nombre d'ampoules pour 60 L de produit (format 5 mL). Arrondissez à l'entier inférieur.",
                correctAnswer: 11764,
                tolerance: 1,
                unit: "ampoules",
                hint: "60 000 mL ÷ 5,1 mL = ?",
                calculation: "60 000 ÷ 5,1 = 11 764,7 → 11 764 ampoules",
                explanation: "60 L = 60 000 mL. 60 000 ÷ 5,1 = 11 764,7. On arrondit à l'inférieur : 11 764 ampoules.",
                points: 20
            },
            {
                id: "2-3",
                type: "choice",
                text: "Pourquoi arrondit-on à l'entier INFÉRIEUR pour le nombre d'ampoules ?",
                options: [
                    { id: "a", text: "C'est plus simple à calculer", trap: false },
                    { id: "b", text: "On ne peut pas remplir partiellement une ampoule", correct: true },
                    { id: "c", text: "Pour avoir une marge de sécurité", trap: false },
                    { id: "d", text: "C'est la règle standard", trap: false }
                ],
                explanation: "Une ampoule ne peut pas être partiellement remplie. Le reste de produit est du déchet.",
                points: 10
            },
            {
                id: "2-4",
                type: "number",
                text: "Si on avait 25 L de produit en format 2 mL (volume réel 2,1 mL), combien d'ampoules obtiendrait-on ?",
                correctAnswer: 11904,
                tolerance: 1,
                unit: "ampoules",
                hint: "25 000 mL ÷ 2,1 mL = ?",
                calculation: "25 000 ÷ 2,1 = 11 904,76 → 11 904 ampoules",
                explanation: "25 L = 25 000 mL. 25 000 ÷ 2,1 = 11 904,76. Arrondi inférieur : 11 904 ampoules.",
                points: 20
            },
            {
                id: "2-5",
                type: "choice",
                text: "Avec 11 764 ampoules et 350 ampoules par boîte, combien de boîtes complètes peut-on remplir ?",
                options: [
                    { id: "a", text: "33 boîtes", trap: false },
                    { id: "b", text: "33,6 boîtes", trap: true, trapMessage: "On ne peut pas avoir de fraction de boîte ! Il faut arrondir." },
                    { id: "c", text: "34 boîtes", correct: true },
                    { id: "d", text: "35 boîtes", trap: false }
                ],
                explanation: "11 764 ÷ 350 = 33,6. On arrondit au SUPÉRIEUR pour les boîtes : 34 boîtes.",
                points: 15
            },
            {
                id: "2-6",
                type: "number",
                text: "Combien d'ampoules restera-t-il dans la dernière boîte incomplète ?",
                correctAnswer: 214,
                tolerance: 0,
                unit: "ampoules",
                hint: "33 boîtes × 350 = combien d'ampoules ? Reste = ?",
                calculation: "33 × 350 = 11 550. Reste = 11 764 - 11 550 = 214",
                explanation: "33 boîtes complètes = 11 550 ampoules. Reste : 11 764 - 11 550 = 214 ampoules.",
                points: 15
            },
            {
                id: "2-7",
                type: "choice",
                text: "La formule correcte pour le nombre d'ampoules est :",
                options: [
                    { id: "a", text: "Volume (L) × Volume réel", trap: false },
                    { id: "b", text: "Volume (mL) ÷ Volume nominal", trap: true, trapMessage: "Il faut utiliser le volume RÉEL, pas le nominal !" },
                    { id: "c", text: "Volume (mL) ÷ Volume réel", correct: true },
                    { id: "d", text: "Volume (mL) × Nombre par boîte", trap: false }
                ],
                explanation: "Nombre d'ampoules = Volume total (mL) ÷ Volume réel par ampoule",
                points: 10
            }
        ]
    },

    // ============================================
    // MISSION 3 : Conditionnement Réglettes
    // ============================================
    {
        id: 3,
        title: "Conditionnement Réglettes",
        description: "Apprenez à calculer les réglettes, canisters et paniers.",
        difficulty: "moyen",
        format: "5ml",
        unlocked: true,
        ddl: {
            numeroLot: "IM-2024-108",
            contenants: [50, 20],
            volumeTotal: 70,
            format: "5ml",
            volumeReel: 5.1,
            couleur: "ROUGE",
            grilleLIMS: {
                virologie: 9,
                retest: 3,
                contreExpertise: 3,
                echantillonsContinus: 42
            }
        },
        questions: [
            {
                id: "3-1",
                type: "number",
                text: "Calculez d'abord le nombre d'ampoules pour 70 L de produit (format 5 mL).",
                correctAnswer: 13725,
                tolerance: 1,
                unit: "ampoules",
                hint: "70 000 mL ÷ 5,1 mL = ?",
                calculation: "70 000 ÷ 5,1 = 13 725,49 → 13 725",
                explanation: "70 L = 70 000 mL. 70 000 ÷ 5,1 = 13 725,49 → 13 725 ampoules.",
                points: 15
            },
            {
                id: "3-2",
                type: "choice",
                text: "Combien d'ampoules contient une réglette au format 5 mL ?",
                options: [
                    { id: "a", text: "3 ampoules", trap: true, trapMessage: "3 ampoules par réglette, c'est pour le TITRAGE uniquement !" },
                    { id: "b", text: "4 ampoules", correct: true },
                    { id: "c", text: "5 ampoules", trap: true, trapMessage: "5 ampoules par réglette, c'est pour le format 2 mL !" },
                    { id: "d", text: "9 ampoules", trap: false }
                ],
                explanation: "Format 5 mL : 4 ampoules par réglette. Format 2 mL : 5 ampoules par réglette.",
                points: 10
            },
            {
                id: "3-3",
                type: "number",
                text: "Combien de réglettes faut-il pour 13 725 ampoules (format 5 mL) ?",
                correctAnswer: 3432,
                tolerance: 1,
                unit: "réglettes",
                hint: "13 725 ÷ 4 = ? (arrondir au supérieur)",
                calculation: "13 725 ÷ 4 = 3 431,25 → 3 432",
                explanation: "13 725 ÷ 4 = 3 431,25. On arrondit au supérieur : 3 432 réglettes.",
                points: 15
            },
            {
                id: "3-4",
                type: "choice",
                text: "Combien de réglettes peut contenir un canister au format 5 mL ?",
                options: [
                    { id: "a", text: "9 réglettes", correct: true },
                    { id: "b", text: "17 réglettes", trap: true, trapMessage: "17 réglettes par canister, c'est pour le format 2 mL !" },
                    { id: "c", text: "27 réglettes", trap: true, trapMessage: "27, c'est le nombre de canisters par PANIER !" },
                    { id: "d", text: "4 réglettes", trap: false }
                ],
                explanation: "Format 5 mL : 9 réglettes/canister. Format 2 mL : 17 réglettes/canister.",
                points: 10
            },
            {
                id: "3-5",
                type: "number",
                text: "Combien de canisters faut-il pour 3 432 réglettes ?",
                correctAnswer: 382,
                tolerance: 1,
                unit: "canisters",
                hint: "3 432 ÷ 9 = ? (arrondir au supérieur)",
                calculation: "3 432 ÷ 9 = 381,33 → 382",
                explanation: "3 432 ÷ 9 = 381,33. Arrondi supérieur : 382 canisters.",
                points: 15
            },
            {
                id: "3-6",
                type: "number",
                text: "Combien de paniers faut-il pour 382 canisters ?",
                correctAnswer: 15,
                tolerance: 0,
                unit: "paniers",
                hint: "382 ÷ 27 = ? (arrondir au supérieur)",
                calculation: "382 ÷ 27 = 14,15 → 15",
                explanation: "382 ÷ 27 = 14,15. Arrondi supérieur : 15 paniers.",
                points: 15
            },
            {
                id: "3-7",
                type: "choice",
                text: "Récapitulatif : Pour 70 L en format 5 mL, l'ordre de grandeur est :",
                options: [
                    { id: "a", text: "~13 700 ampoules → ~3 400 réglettes → ~380 canisters → 15 paniers", correct: true },
                    { id: "b", text: "~13 700 ampoules → ~2 700 réglettes → ~300 canisters → 11 paniers", trap: false },
                    { id: "c", text: "~14 000 ampoules → ~3 500 réglettes → ~390 canisters → 15 paniers", trap: false },
                    { id: "d", text: "~13 700 ampoules → ~3 400 réglettes → ~200 canisters → 8 paniers", trap: false }
                ],
                explanation: "13 725 ampoules → 3 432 réglettes → 382 canisters → 15 paniers. Vérifiez vos calculs !",
                points: 20
            }
        ]
    },

    // ============================================
    // MISSION 4 : Numérotation des Réglettes
    // ============================================
    {
        id: 4,
        title: "Numérotation des Réglettes",
        description: "Maîtrisez les règles de numérotation des réglettes.",
        difficulty: "moyen",
        format: "5ml",
        unlocked: true,
        ddl: {
            numeroLot: "BC-2024-055",
            contenants: [20, 10, 10],
            volumeTotal: 40,
            format: "5ml",
            volumeReel: 5.1,
            couleur: "JAUNE",
            grilleLIMS: {
                virologie: 6,
                retest: 3,
                contreExpertise: 3,
                echantillonsContinus: 24
            }
        },
        questions: [
            {
                id: "4-1",
                type: "choice",
                text: "Si une boîte ne contient qu'UNE seule réglette, comment la numérote-t-on ?",
                options: [
                    { id: "a", text: "Numéro de boîte.1 (ex: 7.1)", trap: true, trapMessage: "Le suffixe .1 n'est utilisé que s'il y a PLUSIEURS réglettes dans la boîte !" },
                    { id: "b", text: "Numéro de boîte seul (ex: 7)", correct: true },
                    { id: "c", text: "R-Numéro de boîte (ex: R-7)", trap: false },
                    { id: "d", text: "Numéro de boîte/1 (ex: 7/1)", trap: false }
                ],
                explanation: "Une réglette unique = numéro de boîte seul (ex: 7).",
                points: 10
            },
            {
                id: "4-2",
                type: "choice",
                text: "Une boîte n°5 contient 3 réglettes. Comment sont-elles numérotées ?",
                options: [
                    { id: "a", text: "5, 6, 7", trap: false },
                    { id: "b", text: "5.1, 5.2, 5.3", correct: true },
                    { id: "c", text: "5/1, 5/2, 5/3", trap: true, trapMessage: "La notation X/Y est pour une réglette à CHEVAL sur deux boîtes !" },
                    { id: "d", text: "5a, 5b, 5c", trap: false }
                ],
                explanation: "Plusieurs réglettes dans une boîte = N°boîte.suffixe (5.1, 5.2, 5.3).",
                points: 15
            },
            {
                id: "4-3",
                type: "choice",
                text: "Une réglette chevauche les boîtes 15 et 16 (quelques ampoules dans chaque). Comment la numérote-t-on ?",
                options: [
                    { id: "a", text: "15.16", trap: false },
                    { id: "b", text: "15-16", trap: false },
                    { id: "c", text: "15/16", correct: true },
                    { id: "d", text: "16.1", trap: true, trapMessage: "Cette notation ignorerait la boîte 15 !" }
                ],
                explanation: "Réglette à cheval sur deux boîtes = N°boîte1/N°boîte2 (15/16).",
                points: 15
            },
            {
                id: "4-4",
                type: "number",
                text: "Avec 40 L de produit (format 5 mL), combien d'ampoules aura-t-on ?",
                correctAnswer: 7843,
                tolerance: 1,
                unit: "ampoules",
                hint: "40 000 mL ÷ 5,1 mL = ?",
                calculation: "40 000 ÷ 5,1 = 7 843,14 → 7 843",
                explanation: "40 000 ÷ 5,1 = 7 843,14 → 7 843 ampoules.",
                points: 15
            },
            {
                id: "4-5",
                type: "number",
                text: "Combien de boîtes complètes (350 ampoules) pour 7 843 ampoules ?",
                correctAnswer: 23,
                tolerance: 0,
                unit: "boîtes",
                hint: "7 843 ÷ 350 = ? (arrondir au supérieur)",
                calculation: "7 843 ÷ 350 = 22,41 → 23",
                explanation: "7 843 ÷ 350 = 22,41 → 23 boîtes (la dernière incomplète).",
                points: 15
            },
            {
                id: "4-6",
                type: "choice",
                text: "Avec 350 ampoules par boîte et 4 ampoules par réglette, combien de réglettes dans une boîte COMPLÈTE ?",
                options: [
                    { id: "a", text: "87 réglettes", trap: false },
                    { id: "b", text: "87,5 réglettes", trap: true, trapMessage: "On ne peut pas avoir de demi-réglette ! 350 ÷ 4 = 87,5 → situation impossible." },
                    { id: "c", text: "88 réglettes", trap: false },
                    { id: "d", text: "87 réglettes + 2 ampoules", correct: true }
                ],
                explanation: "350 ÷ 4 = 87,5. Donc 87 réglettes complètes + 2 ampoules restantes (qui complèteront la réglette suivante).",
                points: 20
            },
            {
                id: "4-7",
                type: "choice",
                text: "La réglette contenant ces 2 ampoules restantes + 2 ampoules de la boîte suivante sera numérotée :",
                options: [
                    { id: "a", text: "87.5", trap: false },
                    { id: "b", text: "88", trap: true, trapMessage: "Cette réglette appartient à DEUX boîtes !" },
                    { id: "c", text: "1/2 (pour les boîtes 1 et 2)", correct: true },
                    { id: "d", text: "Réglette mixte", trap: false }
                ],
                explanation: "Cette réglette est à cheval sur les boîtes 1 et 2, donc numérotée 1/2.",
                points: 10
            }
        ]
    },

    // ============================================
    // MISSION 5 : Titrage LIMS
    // ============================================
    {
        id: 5,
        title: "Titrage LIMS",
        description: "Calculez les réglettes de titrage et maîtrisez la grille LIMS.",
        difficulty: "difficile",
        format: "5ml",
        unlocked: true,
        ddl: {
            numeroLot: "VX-2024-089",
            contenants: [20, 20, 20, 10],
            volumeTotal: 70,
            format: "5ml",
            volumeReel: 5.1,
            couleur: "BLEUE",
            grilleLIMS: {
                virologie: 9,
                retest: 6,
                contreExpertise: 6,
                echantillonsContinus: 42
            }
        },
        questions: [
            {
                id: "5-1",
                type: "choice",
                text: "Pour le titrage, combien d'ampoules contient chaque réglette ?",
                options: [
                    { id: "a", text: "4 ampoules (comme les réglettes normales)", trap: true, trapMessage: "Les réglettes de titrage contiennent 3 ampoules, pas 4 !" },
                    { id: "b", text: "3 ampoules", correct: true },
                    { id: "c", text: "5 ampoules", trap: false },
                    { id: "d", text: "1 ampoule", trap: false }
                ],
                explanation: "Les réglettes de titrage contiennent 3 ampoules chacune.",
                points: 10
            },
            {
                id: "5-2",
                type: "number",
                text: "Combien de réglettes de titrage faut-il pour 9 échantillons de virologie ?",
                correctAnswer: 3,
                tolerance: 0,
                unit: "réglettes",
                hint: "9 ÷ 3 = ?",
                calculation: "9 ÷ 3 = 3",
                explanation: "9 ÷ 3 = 3 réglettes (V1-V3, V4-V6, V7-V9).",
                points: 10
            },
            {
                id: "5-3",
                type: "choice",
                text: "Si on a 7 échantillons, combien de réglettes de titrage faut-il ?",
                options: [
                    { id: "a", text: "2 réglettes", trap: true, trapMessage: "2 réglettes = 6 ampoules, il en manquerait une !" },
                    { id: "b", text: "2,33 réglettes", trap: true, trapMessage: "On ne peut pas avoir de fraction de réglette !" },
                    { id: "c", text: "3 réglettes", correct: true },
                    { id: "d", text: "7 réglettes", trap: false }
                ],
                explanation: "7 ÷ 3 = 2,33 → 3 réglettes (arrondi supérieur). Règle : toujours arrondir au multiple de 3 supérieur.",
                points: 15
            },
            {
                id: "5-4",
                type: "number",
                text: "Selon le DDL, combien de réglettes pour la virologie (9) + retest (6) + contre-expertise (6) ?",
                correctAnswer: 7,
                tolerance: 0,
                unit: "réglettes",
                hint: "Total échantillons = 21. Réglettes = 21 ÷ 3",
                calculation: "(9 + 6 + 6) ÷ 3 = 21 ÷ 3 = 7",
                explanation: "Total : 9 + 6 + 6 = 21 échantillons. 21 ÷ 3 = 7 réglettes de titrage.",
                points: 15
            },
            {
                id: "5-5",
                type: "choice",
                text: "Les étiquettes de titrage virologie pour 9 échantillons sont :",
                options: [
                    { id: "a", text: "V1, V2, V3, V4, V5, V6, V7, V8, V9", correct: true },
                    { id: "b", text: "VR1, VR2, VR3...", trap: true, trapMessage: "VR est pour le RETEST, pas la virologie !" },
                    { id: "c", text: "Viro1, Viro2, Viro3...", trap: false },
                    { id: "d", text: "1V, 2V, 3V...", trap: false }
                ],
                explanation: "Virologie : V1 à V9. Retest : VR1 à VR6. Contre-expertise : CE1 à CE6.",
                points: 10
            },
            {
                id: "5-6",
                type: "number",
                text: "Avec 42 échantillons continus, combien de réglettes de titrage supplémentaires ?",
                correctAnswer: 14,
                tolerance: 0,
                unit: "réglettes",
                hint: "42 ÷ 3 = ?",
                calculation: "42 ÷ 3 = 14",
                explanation: "42 ÷ 3 = 14 réglettes pour les échantillons continus.",
                points: 15
            },
            {
                id: "5-7",
                type: "number",
                text: "Total des réglettes de titrage pour ce lot (Viro + Retest + CE + Continus) ?",
                correctAnswer: 21,
                tolerance: 0,
                unit: "réglettes",
                hint: "Additionnez : 3 (Viro) + 2 (Retest) + 2 (CE) + 14 (Continus)",
                calculation: "7 + 14 = 21",
                explanation: "7 réglettes (Viro+Retest+CE) + 14 (Continus) = 21 réglettes de titrage au total.",
                points: 25
            }
        ]
    },

    // ============================================
    // MISSION 6 : Format 2 mL
    // ============================================
    {
        id: 6,
        title: "Format 2 mL",
        description: "Découvrez les spécificités du format 2 mL et ses différences.",
        difficulty: "difficile",
        format: "2ml",
        unlocked: true,
        ddl: {
            numeroLot: "PL-2024-177",
            contenants: [20, 20],
            volumeTotal: 40,
            format: "2ml",
            volumeReel: 2.1,
            couleur: "ROUGE",
            grilleLIMS: {
                virologie: 6,
                retest: 3,
                contreExpertise: 3,
                echantillonsContinus: 30
            }
        },
        questions: [
            {
                id: "6-1",
                type: "choice",
                text: "Quel est le volume réel d'une ampoule de format 2 mL ?",
                options: [
                    { id: "a", text: "2,0 mL", trap: true, trapMessage: "2,0 mL est le volume NOMINAL. N'oubliez pas le surdosage !" },
                    { id: "b", text: "2,1 mL", correct: true },
                    { id: "c", text: "2,2 mL", trap: false },
                    { id: "d", text: "2,5 mL", trap: false }
                ],
                explanation: "Volume réel = Volume nominal + Surdosage = 2,0 + 0,1 = 2,1 mL.",
                points: 10
            },
            {
                id: "6-2",
                type: "number",
                text: "Calculez le nombre d'ampoules pour 40 L de produit (format 2 mL).",
                correctAnswer: 19047,
                tolerance: 1,
                unit: "ampoules",
                hint: "40 000 mL ÷ 2,1 mL = ?",
                calculation: "40 000 ÷ 2,1 = 19 047,62 → 19 047",
                explanation: "40 000 ÷ 2,1 = 19 047,62 → 19 047 ampoules.",
                points: 15
            },
            {
                id: "6-3",
                type: "choice",
                text: "En format 2 mL, combien d'ampoules par réglette ?",
                options: [
                    { id: "a", text: "4 ampoules", trap: true, trapMessage: "4 ampoules/réglette, c'est pour le format 5 mL !" },
                    { id: "b", text: "5 ampoules", correct: true },
                    { id: "c", text: "3 ampoules", trap: true, trapMessage: "3 ampoules/réglette, c'est pour le TITRAGE uniquement !" },
                    { id: "d", text: "17 ampoules", trap: false }
                ],
                explanation: "Format 2 mL : 5 ampoules par réglette (vs 4 pour le format 5 mL).",
                points: 10
            },
            {
                id: "6-4",
                type: "number",
                text: "Combien de réglettes pour 19 047 ampoules (format 2 mL) ?",
                correctAnswer: 3810,
                tolerance: 1,
                unit: "réglettes",
                hint: "19 047 ÷ 5 = ? (arrondir au supérieur)",
                calculation: "19 047 ÷ 5 = 3 809,4 → 3 810",
                explanation: "19 047 ÷ 5 = 3 809,4 → 3 810 réglettes.",
                points: 15
            },
            {
                id: "6-5",
                type: "choice",
                text: "En format 2 mL, combien de réglettes par canister ?",
                options: [
                    { id: "a", text: "9 réglettes", trap: true, trapMessage: "9 réglettes/canister, c'est pour le format 5 mL !" },
                    { id: "b", text: "17 réglettes", correct: true },
                    { id: "c", text: "27 réglettes", trap: true, trapMessage: "27 c'est le nombre de canisters par PANIER !" },
                    { id: "d", text: "12 réglettes", trap: false }
                ],
                explanation: "Format 2 mL : 17 réglettes par canister (vs 9 pour le format 5 mL).",
                points: 10
            },
            {
                id: "6-6",
                type: "number",
                text: "Combien de canisters pour 3 810 réglettes (format 2 mL) ?",
                correctAnswer: 225,
                tolerance: 1,
                unit: "canisters",
                hint: "3 810 ÷ 17 = ? (arrondir au supérieur)",
                calculation: "3 810 ÷ 17 = 224,12 → 225",
                explanation: "3 810 ÷ 17 = 224,12 → 225 canisters.",
                points: 15
            },
            {
                id: "6-7",
                type: "number",
                text: "Combien de paniers pour 225 canisters ?",
                correctAnswer: 9,
                tolerance: 0,
                unit: "paniers",
                hint: "225 ÷ 27 = ? (arrondir au supérieur)",
                calculation: "225 ÷ 27 = 8,33 → 9",
                explanation: "225 ÷ 27 = 8,33 → 9 paniers. Le nombre de canisters par panier (27) est le même pour les deux formats.",
                points: 25
            }
        ]
    },

    // ============================================
    // MISSION 7 : Scénario Complet Expert
    // ============================================
    {
        id: 7,
        title: "Production Complète",
        description: "Gérez un lot complet du DDL aux paniers avec tous les pièges !",
        difficulty: "expert",
        format: "5ml",
        unlocked: true,
        ddl: {
            numeroLot: "VX-2024-200",
            contenants: [50, 50, 20, 10],
            volumeTotal: 130,
            format: "5ml",
            volumeReel: 5.1,
            couleur: "VERTE",
            grilleLIMS: {
                virologie: 12,
                retest: 6,
                contreExpertise: 6,
                echantillonsContinus: 78
            }
        },
        questions: [
            {
                id: "7-1",
                type: "number",
                text: "Ce lot de 130 L représente combien de millilitres ?",
                correctAnswer: 130000,
                tolerance: 0,
                unit: "mL",
                hint: "1 L = 1000 mL",
                calculation: "130 × 1000 = 130 000",
                explanation: "130 L × 1000 = 130 000 mL.",
                points: 10
            },
            {
                id: "7-2",
                type: "number",
                text: "Nombre d'ampoules (format 5 mL, volume réel 5,1 mL) ?",
                correctAnswer: 25490,
                tolerance: 1,
                unit: "ampoules",
                hint: "130 000 ÷ 5,1 = ?",
                calculation: "130 000 ÷ 5,1 = 25 490,2 → 25 490",
                explanation: "130 000 ÷ 5,1 = 25 490,2 → 25 490 ampoules.",
                points: 15
            },
            {
                id: "7-3",
                type: "choice",
                text: "PIÈGE : Un collègue calcule 26 000 ampoules en utilisant 5,0 mL. Quelle est l'erreur ?",
                options: [
                    { id: "a", text: "Il a utilisé le volume nominal au lieu du volume réel", correct: true },
                    { id: "b", text: "Il a arrondi au supérieur", trap: false },
                    { id: "c", text: "Il a oublié de convertir les litres", trap: false },
                    { id: "d", text: "Le calcul est correct", trap: true, trapMessage: "130 000 ÷ 5,0 = 26 000 mais c'est FAUX car on doit utiliser 5,1 mL !" }
                ],
                explanation: "Erreur classique : utiliser 5,0 mL (nominal) au lieu de 5,1 mL (réel). Différence : 510 ampoules !",
                points: 20
            },
            {
                id: "7-4",
                type: "number",
                text: "Nombre de boîtes (350 ampoules/boîte) ?",
                correctAnswer: 73,
                tolerance: 0,
                unit: "boîtes",
                hint: "25 490 ÷ 350 = ? (arrondir au supérieur)",
                calculation: "25 490 ÷ 350 = 72,83 → 73",
                explanation: "25 490 ÷ 350 = 72,83 → 73 boîtes.",
                points: 15
            },
            {
                id: "7-5",
                type: "number",
                text: "Nombre de réglettes (4 ampoules/réglette) ?",
                correctAnswer: 6373,
                tolerance: 1,
                unit: "réglettes",
                hint: "25 490 ÷ 4 = ? (arrondir au supérieur)",
                calculation: "25 490 ÷ 4 = 6 372,5 → 6 373",
                explanation: "25 490 ÷ 4 = 6 372,5 → 6 373 réglettes.",
                points: 15
            },
            {
                id: "7-6",
                type: "number",
                text: "Nombre de canisters (9 réglettes/canister) ?",
                correctAnswer: 709,
                tolerance: 1,
                unit: "canisters",
                hint: "6 373 ÷ 9 = ? (arrondir au supérieur)",
                calculation: "6 373 ÷ 9 = 708,1 → 709",
                explanation: "6 373 ÷ 9 = 708,1 → 709 canisters.",
                points: 15
            },
            {
                id: "7-7",
                type: "number",
                text: "Nombre de paniers (27 canisters/panier) ?",
                correctAnswer: 27,
                tolerance: 0,
                unit: "paniers",
                hint: "709 ÷ 27 = ? (arrondir au supérieur)",
                calculation: "709 ÷ 27 = 26,26 → 27",
                explanation: "709 ÷ 27 = 26,26 → 27 paniers.",
                points: 15
            },
            {
                id: "7-8",
                type: "number",
                text: "Total réglettes de titrage (Viro 12 + Retest 6 + CE 6 + Continus 78) ?",
                correctAnswer: 34,
                tolerance: 0,
                unit: "réglettes",
                hint: "Total échantillons = 102. Réglettes = 102 ÷ 3",
                calculation: "(12 + 6 + 6 + 78) ÷ 3 = 102 ÷ 3 = 34",
                explanation: "Total : 102 échantillons. 102 ÷ 3 = 34 réglettes de titrage.",
                points: 20
            },
            {
                id: "7-9",
                type: "choice",
                text: "VALIDATION FINALE : Le lot VX-2024-200 nécessite :",
                options: [
                    { id: "a", text: "25 490 ampoules, 73 boîtes, 6 373 réglettes, 709 canisters, 27 paniers", correct: true },
                    { id: "b", text: "26 000 ampoules, 75 boîtes, 6 500 réglettes, 723 canisters, 27 paniers", trap: true, trapMessage: "Ces chiffres utilisent le volume nominal 5,0 mL au lieu de 5,1 mL !" },
                    { id: "c", text: "25 490 ampoules, 72 boîtes, 6 372 réglettes, 708 canisters, 26 paniers", trap: true, trapMessage: "Attention aux arrondis ! Il faut arrondir au SUPÉRIEUR pour les conditionnements." },
                    { id: "d", text: "25 000 ampoules, 72 boîtes, 6 250 réglettes, 695 canisters, 26 paniers", trap: false }
                ],
                explanation: "Récapitulatif complet avec tous les calculs corrects et arrondis appropriés.",
                points: 30
            },
            {
                id: "7-10",
                type: "choice",
                text: "La température maximale autorisée dans le local MR113 est de :",
                options: [
                    { id: "a", text: "15°C", trap: false },
                    { id: "b", text: "19°C", correct: true },
                    { id: "c", text: "22°C", trap: true, trapMessage: "22°C dépasse la limite ! Le produit pourrait être altéré." },
                    { id: "d", text: "25°C", trap: false }
                ],
                explanation: "La température maximale dans le local MR113 est de 19°C pour préserver le produit.",
                points: 10
            }
        ]
    }
];

// ============================================
// CONFIGURATION DU SCORING
// ============================================
const SCORING = {
    basePoints: {
        facile: 10,
        moyen: 15,
        difficile: 20,
        expert: 25
    },
    bonusStreak: {
        3: 5,   // Bonus après 3 bonnes réponses consécutives
        5: 10,  // Bonus après 5
        7: 15,  // Bonus après 7
        10: 25  // Bonus après 10
    },
    penaltyTrap: 0.5, // Multiplicateur pour réponse piège (50% des points)
    bonusNoMistake: 50, // Bonus si aucune erreur dans la mission
    bonusSpeed: {
        fast: 10,     // Réponse en moins de 10 secondes
        medium: 5     // Réponse en moins de 20 secondes
    }
};

// ============================================
// BADGES ET ACHIEVEMENTS
// ============================================
const BADGES = [
    {
        id: "first_mission",
        name: "Premier Pas",
        description: "Terminer la première mission",
        icon: "🎯",
        condition: (stats) => stats.missionsCompleted >= 1
    },
    {
        id: "perfect_mission",
        name: "Sans Faute",
        description: "Terminer une mission sans erreur",
        icon: "⭐",
        condition: (stats) => stats.perfectMissions >= 1
    },
    {
        id: "streak_5",
        name: "En Série",
        description: "5 bonnes réponses consécutives",
        icon: "🔥",
        condition: (stats) => stats.bestStreak >= 5
    },
    {
        id: "streak_10",
        name: "Inarrêtable",
        description: "10 bonnes réponses consécutives",
        icon: "💥",
        condition: (stats) => stats.bestStreak >= 10
    },
    {
        id: "trap_master",
        name: "Maître des Pièges",
        description: "Éviter 10 réponses pièges",
        icon: "🛡️",
        condition: (stats) => stats.trapsAvoided >= 10
    },
    {
        id: "all_missions",
        name: "Expert RAMR",
        description: "Terminer les 7 missions",
        icon: "🏆",
        condition: (stats) => stats.missionsCompleted >= 7
    },
    {
        id: "speed_demon",
        name: "Éclair",
        description: "20 réponses rapides (moins de 10s)",
        icon: "⚡",
        condition: (stats) => stats.fastAnswers >= 20
    },
    {
        id: "calculator",
        name: "Calculateur",
        description: "50 calculs corrects",
        icon: "🔢",
        condition: (stats) => stats.correctCalculations >= 50
    },
    {
        id: "format_master",
        name: "Biformat",
        description: "Maîtriser les formats 2 mL et 5 mL",
        icon: "🧪",
        condition: (stats) => stats.format2mlCompleted && stats.format5mlCompleted
    },
    {
        id: "high_score",
        name: "Score Élevé",
        description: "Atteindre 5000 points",
        icon: "🌟",
        condition: (stats) => stats.totalScore >= 5000
    }
];

// ============================================
// MESSAGES ET FEEDBACK
// ============================================
const FEEDBACK_MESSAGES = {
    correct: [
        "Excellent !",
        "Parfait !",
        "Bien joué !",
        "Correct !",
        "Bravo !",
        "C'est exact !"
    ],
    incorrect: [
        "Pas tout à fait...",
        "Ce n'est pas la bonne réponse.",
        "Essayez de revoir ce point.",
        "Attention à ce détail.",
        "Révisez cette notion."
    ],
    trap: [
        "Attention, c'était un piège !",
        "Vous êtes tombé dans le piège !",
        "C'est une erreur classique !",
        "Beaucoup font cette erreur !",
        "Méfiez-vous de ce piège courant !"
    ],
    streak: {
        3: "Bonne série ! Continuez !",
        5: "Impressionnant ! 5 d'affilée !",
        7: "Incroyable ! Vous êtes en feu !",
        10: "LÉGENDAIRE ! 10 bonnes réponses !"
    },
    missionComplete: {
        perfect: "Mission parfaite ! Aucune erreur !",
        excellent: "Excellent travail ! Très peu d'erreurs.",
        good: "Bien joué ! Quelques points à revoir.",
        needsWork: "Mission terminée. Continuez à vous entraîner."
    },
    grades: {
        3: { text: "Expert RAMR", minPercent: 90 },
        2: { text: "Technicien Confirmé", minPercent: 70 },
        1: { text: "Apprenti", minPercent: 50 },
        0: { text: "En Formation", minPercent: 0 }
    }
};

// ============================================
// EXPORT DES DONNÉES
// ============================================
const GameData = {
    constants: RAMR_CONSTANTS,
    utils: GameUtils,
    scenarios: SCENARIOS,
    scoring: SCORING,
    badges: BADGES,
    feedback: FEEDBACK_MESSAGES
};

// Pour compatibilité navigateur
if (typeof window !== 'undefined') {
    window.GameData = GameData;
    window.RAMR_CONSTANTS = RAMR_CONSTANTS;
    window.GameUtils = GameUtils;
    window.SCENARIOS = SCENARIOS;
    window.SCORING = SCORING;
    window.BADGES = BADGES;
    window.FEEDBACK_MESSAGES = FEEDBACK_MESSAGES;
}