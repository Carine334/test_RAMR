/* ============================================
   RAMR Quest - Moteur de Jeu
   ============================================ */

class GameEngine {
    constructor() {
        this.currentMission = null;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.correctAnswers = 0;
        this.incorrectAnswers = 0;
        this.trapsFallen = 0;
        this.trapsAvoided = 0;
        this.questionStartTime = null;
        this.fastAnswers = 0;
        this.selectedAnswer = null;
        this.missionResults = [];
        this.playerStats = this.loadPlayerStats();
    }

    // ============================================
    // GESTION DES STATISTIQUES JOUEUR
    // ============================================
    loadPlayerStats() {
        const saved = localStorage.getItem('ramrquest_stats');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            playerName: '',
            totalScore: 0,
            missionsCompleted: 0,
            perfectMissions: 0,
            bestStreak: 0,
            trapsAvoided: 0,
            fastAnswers: 0,
            correctCalculations: 0,
            format2mlCompleted: false,
            format5mlCompleted: false,
            missionScores: {},
            badges: [],
            gamesPlayed: 0
        };
    }

    savePlayerStats() {
        localStorage.setItem('ramrquest_stats', JSON.stringify(this.playerStats));
    }

    setPlayerName(name) {
        this.playerStats.playerName = name;
        this.savePlayerStats();
    }

    getPlayerLevel() {
        const score = this.playerStats.totalScore;
        if (score >= 10000) return "Maître RAMR";
        if (score >= 5000) return "Expert";
        if (score >= 2500) return "Confirmé";
        if (score >= 1000) return "Technicien";
        if (score >= 500) return "Apprenti";
        return "Débutant";
    }

    // ============================================
    // GESTION DES MISSIONS
    // ============================================
    getMissions() {
        return SCENARIOS.map(scenario => {
            const missionScore = this.playerStats.missionScores[scenario.id] || null;
            return {
                ...scenario,
                completed: missionScore !== null,
                bestScore: missionScore?.score || 0,
                stars: missionScore?.stars || 0,
                unlocked: scenario.id === 1 || 
                          this.playerStats.missionScores[scenario.id - 1] !== undefined
            };
        });
    }

    getMission(missionId) {
        return SCENARIOS.find(s => s.id === missionId);
    }

    startMission(missionId) {
        const mission = this.getMission(missionId);
        if (!mission) {
            console.error('Mission non trouvée:', missionId);
            return false;
        }

        this.currentMission = mission;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.correctAnswers = 0;
        this.incorrectAnswers = 0;
        this.trapsFallen = 0;
        this.trapsAvoided = 0;
        this.fastAnswers = 0;
        this.selectedAnswer = null;
        this.missionResults = [];
        this.questionStartTime = Date.now();

        return true;
    }

    getCurrentQuestion() {
        if (!this.currentMission) return null;
        return this.currentMission.questions[this.currentQuestionIndex] || null;
    }

    getDDL() {
        if (!this.currentMission) return null;
        return this.currentMission.ddl;
    }

    getProgress() {
        if (!this.currentMission) return { current: 0, total: 0, percent: 0 };
        const total = this.currentMission.questions.length;
        const current = this.currentQuestionIndex + 1;
        return {
            current,
            total,
            percent: (current / total) * 100
        };
    }

    // ============================================
    // VALIDATION DES RÉPONSES
    // ============================================
    validateAnswer(answer) {
        const question = this.getCurrentQuestion();
        if (!question) return null;

        const responseTime = Date.now() - this.questionStartTime;
        let result = {
            correct: false,
            isTrap: false,
            trapMessage: null,
            explanation: question.explanation,
            calculation: question.calculation || null,
            pointsEarned: 0,
            streakBonus: 0,
            speedBonus: 0,
            correctAnswer: null
        };

        if (question.type === 'choice') {
            result = this.validateChoiceAnswer(question, answer, result);
        } else if (question.type === 'number') {
            result = this.validateNumberAnswer(question, answer, result);
        }

        // Calcul des bonus
        if (result.correct) {
            this.streak++;
            this.correctAnswers++;
            
            if (this.streak > this.bestStreak) {
                this.bestStreak = this.streak;
            }

            // Bonus de série
            result.streakBonus = this.calculateStreakBonus();
            
            // Bonus de vitesse
            if (responseTime < 10000) {
                result.speedBonus = SCORING.bonusSpeed.fast;
                this.fastAnswers++;
            } else if (responseTime < 20000) {
                result.speedBonus = SCORING.bonusSpeed.medium;
            }

            // Points totaux
            result.pointsEarned = question.points + result.streakBonus + result.speedBonus;
            this.score += result.pointsEarned;

            // Stats pour les calculs
            if (question.type === 'number') {
                this.playerStats.correctCalculations++;
            }
        } else {
            this.streak = 0;
            this.incorrectAnswers++;
            
            if (result.isTrap) {
                this.trapsFallen++;
                result.pointsEarned = -Math.floor(question.points * SCORING.penaltyTrap);
            }
        }

        // Enregistrer le résultat
        this.missionResults.push({
            questionId: question.id,
            answer: answer,
            correct: result.correct,
            isTrap: result.isTrap,
            points: result.pointsEarned,
            time: responseTime
        });

        return result;
    }

    validateChoiceAnswer(question, answerId, result) {
        const selectedOption = question.options.find(opt => opt.id === answerId);
        const correctOption = question.options.find(opt => opt.correct);
        
        result.correctAnswer = correctOption?.text;

        if (selectedOption?.correct) {
            result.correct = true;
            // Vérifier les pièges évités
            const trapOptions = question.options.filter(opt => opt.trap);
            if (trapOptions.length > 0) {
                this.trapsAvoided++;
            }
        } else if (selectedOption?.trap) {
            result.isTrap = true;
            result.trapMessage = selectedOption.trapMessage;
        }

        return result;
    }

    validateNumberAnswer(question, answer, result) {
        const numAnswer = parseFloat(answer);
        const tolerance = question.tolerance || 0;
        
        result.correctAnswer = question.correctAnswer;

        if (!isNaN(numAnswer)) {
            const diff = Math.abs(numAnswer - question.correctAnswer);
            if (diff <= tolerance) {
                result.correct = true;
            }
        }

        return result;
    }

    calculateStreakBonus() {
        const streakBonuses = SCORING.bonusStreak;
        let bonus = 0;
        
        for (const [threshold, bonusPoints] of Object.entries(streakBonuses)) {
            if (this.streak >= parseInt(threshold)) {
                bonus = bonusPoints;
            }
        }
        
        return bonus;
    }

    // ============================================
    // NAVIGATION
    // ============================================
    nextQuestion() {
        if (!this.currentMission) return false;
        
        this.currentQuestionIndex++;
        this.selectedAnswer = null;
        this.questionStartTime = Date.now();

        if (this.currentQuestionIndex >= this.currentMission.questions.length) {
            return false; // Mission terminée
        }

        return true;
    }

    hasNextQuestion() {
        if (!this.currentMission) return false;
        return this.currentQuestionIndex < this.currentMission.questions.length - 1;
    }

    // ============================================
    // FIN DE MISSION
    // ============================================
    completeMission() {
        if (!this.currentMission) return null;

        const totalQuestions = this.currentMission.questions.length;
        const accuracy = (this.correctAnswers / totalQuestions) * 100;
        const isPerfect = this.incorrectAnswers === 0;
        
        // Bonus sans erreur
        if (isPerfect) {
            this.score += SCORING.bonusNoMistake;
        }

        // Calcul des étoiles
        const stars = this.calculateStars(accuracy);
        
        // Calcul du grade
        const grade = this.calculateGrade(accuracy);

        // Sauvegarder le résultat de la mission
        const missionResult = {
            score: this.score,
            stars: stars,
            accuracy: accuracy,
            correctAnswers: this.correctAnswers,
            totalQuestions: totalQuestions,
            bestStreak: this.bestStreak,
            trapsFallen: this.trapsFallen,
            isPerfect: isPerfect,
            completedAt: new Date().toISOString()
        };

        // Mettre à jour les stats du joueur
        const previousScore = this.playerStats.missionScores[this.currentMission.id]?.score || 0;
        
        if (this.score > previousScore) {
            this.playerStats.missionScores[this.currentMission.id] = missionResult;
        }

        // Mise à jour des statistiques globales
        if (!this.playerStats.missionScores[this.currentMission.id] || this.score > previousScore) {
            this.playerStats.totalScore += (this.score - previousScore);
        }

        if (isPerfect) {
            this.playerStats.perfectMissions++;
        }

        if (this.bestStreak > this.playerStats.bestStreak) {
            this.playerStats.bestStreak = this.bestStreak;
        }

        this.playerStats.trapsAvoided += this.trapsAvoided;
        this.playerStats.fastAnswers += this.fastAnswers;
        this.playerStats.gamesPlayed++;

        // Vérifier la complétion par format
        if (this.currentMission.format === '2ml') {
            this.playerStats.format2mlCompleted = true;
        } else if (this.currentMission.format === '5ml') {
            this.playerStats.format5mlCompleted = true;
        }

        // Compter les missions complétées
        this.playerStats.missionsCompleted = Object.keys(this.playerStats.missionScores).length;

        // Vérifier les nouveaux badges
        const newBadges = this.checkNewBadges();

        this.savePlayerStats();

        return {
            mission: this.currentMission,
            ...missionResult,
            grade: grade,
            newBadges: newBadges
        };
    }

    calculateStars(accuracy) {
        if (accuracy >= 90) return 3;
        if (accuracy >= 70) return 2;
        if (accuracy >= 50) return 1;
        return 0;
    }

    calculateGrade(accuracy) {
        const grades = FEEDBACK_MESSAGES.grades;
        for (let stars = 3; stars >= 0; stars--) {
            if (accuracy >= grades[stars].minPercent) {
                return grades[stars];
            }
        }
        return grades[0];
    }

    checkNewBadges() {
        const newBadges = [];
        
        for (const badge of BADGES) {
            if (!this.playerStats.badges.includes(badge.id)) {
                if (badge.condition(this.playerStats)) {
                    this.playerStats.badges.push(badge.id);
                    newBadges.push(badge);
                }
            }
        }

        return newBadges;
    }

    // ============================================
    // UTILITAIRES
    // ============================================
    getRandomFeedback(type) {
        const messages = FEEDBACK_MESSAGES[type];
        if (!messages || messages.length === 0) return '';
        return messages[Math.floor(Math.random() * messages.length)];
    }

    getStreakMessage() {
        const messages = FEEDBACK_MESSAGES.streak;
        for (const [threshold, message] of Object.entries(messages).reverse()) {
            if (this.streak >= parseInt(threshold)) {
                return message;
            }
        }
        return null;
    }

    getMissionCompleteMessage(accuracy) {
        const messages = FEEDBACK_MESSAGES.missionComplete;
        if (accuracy === 100) return messages.perfect;
        if (accuracy >= 85) return messages.excellent;
        if (accuracy >= 60) return messages.good;
        return messages.needsWork;
    }

    resetProgress() {
        localStorage.removeItem('ramrquest_stats');
        this.playerStats = this.loadPlayerStats();
    }

    // ============================================
    // GETTERS
    // ============================================
    getScore() {
        return this.score;
    }

    getStreak() {
        return this.streak;
    }

    getBestStreak() {
        return this.bestStreak;
    }

    getPlayerStats() {
        return this.playerStats;
    }

    getAllBadges() {
        return BADGES.map(badge => ({
            ...badge,
            unlocked: this.playerStats.badges.includes(badge.id)
        }));
    }
}

// Export global
if (typeof window !== 'undefined') {
    window.GameEngine = GameEngine;
}