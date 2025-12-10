/* ============================================
   RAMR Quest - Données Escape Game
   ============================================ */

const ESCAPE_SCENARIOS = [
    // ============================================
    // SCÉNARIO 1 : INCIDENT 5ML - Zone MR113
    // ============================================
    {
        id: 'eg-5ml-incident',
        title: 'Contamination Zone MR113',
        format: '5ml',
        narrative: `
            🚨 ALERTE CONTAMINATION 🚨
            
            La zone MR113 a signalé une contamination potentielle lors de la dernière répartition.
            Vous disposez de 10-15 minutes pour trouver la source de l'erreur et valider le processus correct.
            
            Votre mission :
            1. Accédez au Dossier de Lot suspect
            2. Validez la répartition
            3. Identifiez l'erreur et corrigez-la
            4. Confirmez la procédure de conformité
            5. Sortez de la zone de manière sécurisée
            
            ⏰ Chronomètre lancé... Bonne chance !
        `,
        ddl: {
            numeroLot: "VX-2024-127",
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
        rooms: [
            {
                id: 'room-1',
                title: '🔓 Salle 1 : Accès Zone MR113',
                description: `Vous êtes devant le contrôle d'accès à la zone MR113.
                            Un code est requis pour entrer. Vérifiez la plaque de signalisation.`,
                location: 'Zone MR113 - Entrée',
                narrative: `Le code est écrit sur la plaque de la zone. Lisez bien la référence de zone.`,
                riddle: {
                    type: 'code',
                    question: 'Quel est le code de la zone de répartition ?',
                    expectedAnswer: 'MR113',
                    hint: 'Regardez sur la plaque jaune... "MR????"',
                    maxAttempts: 3,
                    penalty: -10,
                    points: 25,
                    difficulty: 'facile'
                },
                feedback: '✅ La porte s\'ouvre avec un bip sonore. Vous entrez en zone MR113.'
            },
            {
                id: 'room-2',
                title: '📋 Salle 2 : Lecture du DDL',
                description: `Le Dossier de Lot est sur le bureau. Vous devez vérifier les informations clés.`,
                location: 'Zone MR113 - Bureau',
                narrative: `Le DDL contient tous les paramètres de la répartition. Lisez attentivement.`,
                riddle: {
                    type: 'choice',
                    question: 'Quel est le volume réel (avec surdosage) pour le format 5mL ?',
                    options: [
                        { id: 'a', text: '5.0 mL' },
                        { id: 'b', text: '5.1 mL', correct: true },
                        { id: 'c', text: '5.5 mL' },
                        { id: 'd', text: '6.0 mL' }
                    ],
                    expectedAnswer: 'b',
                    hint: 'Le surdosage standard est 0.1 mL',
                    maxAttempts: 2,
                    penalty: -15,
                    points: 35,
                    difficulty: 'moyen'
                },
                feedback: '✅ Correct ! Vous notez le volume réel : 5.1 mL pour les calculs.'
            },
            {
                id: 'room-3',
                title: '🧮 Salle 3 : Calcul des Ampoules',
                description: `Vous devez calculer le nombre d'ampoules nécessaires pour 50 litres.`,
                location: 'Zone MR113 - Zone de Calcul',
                narrative: `Nombre d'ampoules = Volume total (mL) / Volume réel par ampoule
                             = 50,000 mL / 5.1 mL`,
                riddle: {
                    type: 'number',
                    question: 'Combien d\'ampoules sont nécessaires pour 50 litres ? (Arrondir à l\'entier supérieur)',
                    expectedAnswer: 9804,
                    tolerance: 10,
                    unit: 'ampoules',
                    hint: 'Convertissez 50 L en mL d\'abord (50 × 1000 = 50000 mL). Puis divisez par 5.1',
                    maxAttempts: 2,
                    penalty: -20,
                    points: 40,
                    difficulty: 'moyen'
                },
                feedback: '✅ Excellent ! 9804 ampoules. Ce nombre est critique pour la suite.'
            },
            {
                id: 'room-4',
                title: '📦 Salle 4 : Calcul des Réglettes',
                description: `À partir du nombre d'ampoules, calculez le nombre de réglettes (5 ampoules par réglette en format 5mL).`,
                location: 'Zone MR113 - Zone de Conditionnement',
                narrative: `Les réglettes contiennent 4 ampoules pour le format 5mL.
                             Nombre de réglettes = Nombre d'ampoules / 4 (arrondir au supérieur)`,
                riddle: {
                    type: 'number',
                    question: 'Combien de réglettes sont nécessaires ? (4 ampoules par réglette)',
                    expectedAnswer: 2451,
                    tolerance: 1,
                    unit: 'réglettes',
                    hint: '9804 ampoules ÷ 4 = ? (Arrondir au supérieur)',
                    maxAttempts: 2,
                    penalty: -20,
                    points: 40,
                    difficulty: 'moyen'
                },
                feedback: '✅ Correct ! 2451 réglettes nécessaires. Les contenants sont prêts.'
            },
            {
                id: 'room-5',
                title: '🔍 Salle 5 : Identification de l\'Erreur',
                description: `Une erreur a été commise dans la grille LIMS. Identifiez-la !`,
                location: 'Zone MR113 - Contrôle Qualité',
                narrative: `Vérifiez les prélèvements : 
                             Virologie : 6 échantillons
                             Retest : 3 échantillons
                             Contre-expertise : 3 échantillons
                             Échantillons continus : 28 échantillons
                             
                             Quelqu'un a saisi une mauvaise valeur...`,
                riddle: {
                    type: 'choice',
                    question: 'Quelle valeur LIMS est erronée (sachant que virologie=6, retest=3, contreExpertise=3) ?',
                    options: [
                        { id: 'a', text: 'Virologie : 5 au lieu de 6' },
                        { id: 'b', text: 'Échantillons continus : 30 au lieu de 28', correct: true },
                        { id: 'c', text: 'Retest : 2 au lieu de 3' },
                        { id: 'd', text: 'Contre-expertise : 4 au lieu de 3' }
                    ],
                    expectedAnswer: 'b',
                    hint: 'Vérifiez le nombre total d\'échantillons continus qui semblent anormal.',
                    maxAttempts: 2,
                    penalty: -25,
                    points: 45,
                    difficulty: 'moyen'
                },
                feedback: '✅ Bravo ! Vous avez trouvé l\'erreur : 30 au lieu de 28. Cette erreur pouvait compromettre la conformité.'
            },
            {
                id: 'room-6',
                title: '🔐 Salle 6 : Sortie Sécurisée',
                description: `Avant de quitter la zone, vous devez saisir le numéro de lot correct pour valider la procédure.`,
                location: 'Zone MR113 - Sortie Contrôlée',
                narrative: `Le système de sortie requiert le code du lot pour confirmer que vous avez bien traité l'incident.
                             C'est une mesure de sécurité pour la traçabilité.`,
                riddle: {
                    type: 'code',
                    question: 'Quel est le numéro du lot que vous venez de corriger ?',
                    expectedAnswer: 'VX-2024-127',
                    hint: 'Regardez le DDL en haut à gauche',
                    maxAttempts: 3,
                    penalty: -10,
                    points: 30,
                    difficulty: 'facile'
                },
                feedback: '✅ SORTIE AUTORISÉE ! Vous avez résolu l\'incident avec succès. 🎉'
            }
        ]
    },

    // ============================================
    // SCÉNARIO 2 : INCIDENT 2ML - Zone MR113
    // ============================================
    {
        id: 'eg-2ml-incident',
        title: 'Erreur de Processus - Format 2mL',
        format: '2ml',
        narrative: `
            ⚠️ ALERTE PROCESSUS ⚠️
            
            Une anomalie a été détectée dans la dernière répartition format 2mL.
            Vous avez 10-15 minutes pour investiguer, identifier l'erreur et valider la correction.
            
            Votre mission :
            1. Accédez à la chambre froide MR114
            2. Récupérez le DDL du lot suspect
            3. Validez les calculs
            4. Trouvez l'erreur dans les réglettes
            5. Confirmez la conformité
            6. Sortez en zone libre
            
            ⏰ Chronomètre lancé... À vous de jouer !
        `,
        ddl: {
            numeroLot: "PL-2024-089",
            contenants: [30, 30, 20],
            volumeTotal: 80,
            format: "2ml",
            volumeReel: 2.1,
            couleur: "ROUGE",
            grilleLIMS: {
                virologie: 8,
                retest: 4,
                contreExpertise: 4,
                echantillonsContinus: 40
            }
        },
        rooms: [
            {
                id: 'room-1',
                title: '❄️ Salle 1 : Accès Chambre Froide MR114',
                description: `La chambre froide requiert un code d'accès. Vérifiez la fiche de température.`,
                location: 'Chambre Froide MR114 - Entrée',
                narrative: `Le code est la température maximale autorisée dans cette zone.`,
                riddle: {
                    type: 'number',
                    question: 'Quelle est la température maximale autorisée dans la zone ? (en °C)',
                    expectedAnswer: 19,
                    tolerance: 0,
                    unit: '°C',
                    hint: 'Les standards pharma 2-8°C ou jusqu\'à 19°C maximum',
                    maxAttempts: 3,
                    penalty: -5,
                    points: 20,
                    difficulty: 'facile'
                },
                feedback: '✅ Code accepté ! Vous entrez dans la chambre froide. Il fait frais !'
            },
            {
                id: 'room-2',
                title: '📄 Salle 2 : Récupération du DDL',
                description: `Le DDL est sur l'étagère, parmi d'autres documents. Identifiez le bon.`,
                location: 'Chambre Froide MR114 - Zone de Stockage',
                narrative: `Vous voyez plusieurs DDL. Lequel concerne le format 2mL ? Vérifiez le code couleur.`,
                riddle: {
                    type: 'choice',
                    question: 'Quel lot est en format 2mL avec étiquette ROUGE ?',
                    options: [
                        { id: 'a', text: 'VX-2024-127 BLEU' },
                        { id: 'b', text: 'PL-2024-089 ROUGE', correct: true },
                        { id: 'c', text: 'IM-2024-045 VERT' },
                        { id: 'd', text: 'BC-2024-156 JAUNE' }
                    ],
                    expectedAnswer: 'b',
                    hint: 'Cherchez la couleur ROUGE et le préfixe "PL"',
                    maxAttempts: 2,
                    penalty: -15,
                    points: 30,
                    difficulty: 'facile'
                },
                feedback: '✅ C\'est bon ! Vous avez le bon DDL. Passons à l\'analyse.'
            },
            {
                id: 'room-3',
                title: '🧮 Salle 3 : Calcul des Ampoules (2mL)',
                description: `Calculez le nombre d'ampoules pour 80 litres en format 2mL.`,
                location: 'Chambre Froide MR114 - Zone de Calcul',
                narrative: `Format 2mL : Volume réel = 2.1 mL
                             Nombre d'ampoules = 80 000 mL / 2.1 mL`,
                riddle: {
                    type: 'number',
                    question: 'Combien d\'ampoules pour 80 litres en format 2mL ? (Arrondir au supérieur)',
                    expectedAnswer: 38095,
                    tolerance: 20,
                    unit: 'ampoules',
                    hint: '80 L = 80 000 mL. Puis divisez par 2.1 et arrondissez au supérieur.',
                    maxAttempts: 2,
                    penalty: -25,
                    points: 45,
                    difficulty: 'moyen'
                },
                feedback: '✅ Excellent ! 38095 ampoules. C\'est un lot important !'
            },
            {
                id: 'room-4',
                title: '📦 Salle 4 : Calcul des Réglettes (2mL)',
                description: `En format 2mL, les réglettes contiennent 5 ampoules. Calculez le nombre de réglettes.`,
                location: 'Chambre Froide MR114 - Zone de Conditionnement',
                narrative: `Format 2mL : 5 ampoules par réglette
                             Nombre de réglettes = 38095 / 5 (arrondir au supérieur)`,
                riddle: {
                    type: 'number',
                    question: 'Combien de réglettes pour 38095 ampoules ? (5 ampoules par réglette)',
                    expectedAnswer: 7619,
                    tolerance: 1,
                    unit: 'réglettes',
                    hint: '38095 ÷ 5 = ? (Arrondir au supérieur)',
                    maxAttempts: 2,
                    penalty: -25,
                    points: 45,
                    difficulty: 'moyen'
                },
                feedback: '✅ Correct ! 7619 réglettes nécessaires. Un nombre considérable !'
            },
            {
                id: 'room-5',
                title: '🔎 Salle 5 : Détection d\'Anomalie',
                description: `Vous remarquez une discordance dans le nombre de canisters stockés.`,
                location: 'Chambre Froide MR114 - Contrôle d\'Inventaire',
                narrative: `Format 2mL : 17 réglettes par canister
                             Nombre de canisters = 7619 / 17 = ?
                             
                             Mais vous comptez physiquement : 450 canisters au lieu du compte théorique.
                             Trouvez l'erreur !`,
                riddle: {
                    type: 'number',
                    question: 'Combien de canisters DEVRAIT-IL y avoir ? (17 réglettes par canister)',
                    expectedAnswer: 448,
                    tolerance: 1,
                    unit: 'canisters',
                    hint: '7619 ÷ 17 = ? (Arrondir au supérieur)',
                    maxAttempts: 2,
                    penalty: -30,
                    points: 50,
                    difficulty: 'moyen'
                },
                feedback: '✅ Bravo ! Il devrait y avoir 448 canisters, mais vous en comptez 450. C\'est l\'erreur !'
            },
            {
                id: 'room-6',
                title: '🚪 Salle 6 : Autorisation de Sortie',
                description: `Le système de sortie demande confirmation d'anomalie détectée.`,
                location: 'Chambre Froide MR114 - Sortie',
                narrative: `Avant de sortir, vous devez saisir le nombre de canisters en EXCÈS.
                             450 (comptés) - 448 (théorique) = ?`,
                riddle: {
                    type: 'number',
                    question: 'Combien de canisters en EXCÈS ont été détectés ?',
                    expectedAnswer: 2,
                    tolerance: 0,
                    unit: 'canisters',
                    hint: '450 - 448 = ?',
                    maxAttempts: 2,
                    penalty: -15,
                    points: 35,
                    difficulty: 'facile'
                },
                feedback: '✅ ANOMALIE ENREGISTRÉE ! Les 2 canisters en excès ont été retirés. Vous sortez en zone libre. 🎉'
            }
        ]
    }
];
