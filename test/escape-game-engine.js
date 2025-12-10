/* ============================================
   RAMR Quest - Moteur Escape Game
   ============================================ */

class EscapeGameEngine {
    constructor() {
        this.gameId = this.generateGameId();
        this.currentScenario = null;
        this.currentRoomIndex = 0;
        this.unlockedRooms = [0]; // Seulement la 1ère salle au départ
        
        // Temps (10-15 minutes)
        this.totalTime = 600; // 10 minutes minimum (600s)
        this.timeRemaining = 600;
        this.timerInterval = null;
        this.gameStartTime = null;
        
        // Score & Stats
        this.score = 0;
        this.hintUsed = 0;
        this.wrongAttempts = 0;
        this.roomsCompleted = [];
        
        // État du jeu
        this.gameState = 'idle'; // idle, playing, paused, completed, failed
        this.playerStats = this.loadPlayerStats();
    }

    // ============================================
    // INITIALISATION & SAUVEGARDES
    // ============================================
    generateGameId() {
        return 'eg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    loadPlayerStats() {
        const saved = localStorage.getItem('ramrquest_eg_stats');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            gamesPlayed: 0,
            gamesWon: 0,
            totalTimeSpent: 0,
            bestTime: null,
            formatWins: { '5ml': 0, '2ml': 0 },
            hintsUsed: 0,
            averageScore: 0
        };
    }

    savePlayerStats() {
        localStorage.setItem('ramrquest_eg_stats', JSON.stringify(this.playerStats));
    }

    // ============================================
    // SÉLECTION & DÉMARRAGE
    // ============================================
    selectRandomScenario() {
        // Tire aléatoirement entre format 5ml et 2ml
        const format = Math.random() > 0.5 ? '5ml' : '2ml';
        const scenarios = ESCAPE_SCENARIOS.filter(s => s.format === format);
        const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
        return scenario;
    }

    startGame(scenarioId = null) {
        if (scenarioId) {
            this.currentScenario = ESCAPE_SCENARIOS.find(s => s.id === scenarioId);
        } else {
            this.currentScenario = this.selectRandomScenario();
        }

        if (!this.currentScenario) {
            console.error('Scénario non trouvé');
            return false;
        }

        this.gameState = 'playing';
        this.gameStartTime = Date.now();
        this.currentRoomIndex = 0;
        this.unlockedRooms = [0];
        this.score = 0;
        this.hintUsed = 0;
        this.wrongAttempts = 0;
        this.roomsCompleted = [];
        
        this.playerStats.gamesPlayed++;
        this.savePlayerStats();
        
        return true;
    }

    // ============================================
    // GESTION DES SALLES & ÉNIGMES
    // ============================================
    getCurrentRoom() {
        if (!this.currentScenario) return null;
        return this.currentScenario.rooms[this.currentRoomIndex] || null;
    }

    getRoomsSummary() {
        if (!this.currentScenario) return [];
        return this.currentScenario.rooms.map((room, idx) => ({
            ...room,
            unlocked: this.unlockedRooms.includes(idx),
            completed: this.roomsCompleted.includes(idx)
        }));
    }

    // ============================================
    // VALIDATION DES ÉNIGMES
    // ============================================
    validateRiddleAnswer(riddle, answer) {
        const result = {
            correct: false,
            message: '',
            pointsEarned: 0,
            penalty: 0
        };

        // Vérifier la réponse selon le type
        if (riddle.type === 'code') {
            result.correct = answer.toUpperCase().trim() === riddle.expectedAnswer.toUpperCase();
        } else if (riddle.type === 'number') {
            const numAnswer = parseFloat(answer);
            const tolerance = riddle.tolerance || 0;
            result.correct = Math.abs(numAnswer - riddle.expectedAnswer) <= tolerance;
        } else if (riddle.type === 'choice') {
            result.correct = answer === riddle.expectedAnswer;
        } else if (riddle.type === 'sequence') {
            // Pour les énigmes de séquence (ex: drag-drop)
            result.correct = JSON.stringify(answer) === JSON.stringify(riddle.expectedAnswer);
        }

        if (result.correct) {
            // Calcul des points
            const basePoints = riddle.points || 50;
            const hintPenalty = this.hintUsed * 5;
            result.pointsEarned = Math.max(basePoints - hintPenalty, 10);
            this.score += result.pointsEarned;
            result.message = '✅ Correct ! La porte s\'ouvre...';
        } else {
            // Mauvaise réponse
            this.wrongAttempts++;
            result.penalty = riddle.penalty || -10;
            this.score = Math.max(0, this.score + result.penalty);
            
            if (this.wrongAttempts >= riddle.maxAttempts || riddle.maxAttempts === 1) {
                result.message = `❌ Incorrect ! Bonne réponse : ${riddle.expectedAnswer}`;
                result.locked = true; // Énigme verrouillée
            } else {
                result.message = `❌ Incorrect (${this.wrongAttempts}/${riddle.maxAttempts})`;
            }
        }

        return result;
    }

    unlockNextRoom() {
        const nextRoomIndex = this.currentRoomIndex + 1;
        
        if (nextRoomIndex < this.currentScenario.rooms.length) {
            if (!this.unlockedRooms.includes(nextRoomIndex)) {
                this.unlockedRooms.push(nextRoomIndex);
            }
            this.roomsCompleted.push(this.currentRoomIndex);
            this.currentRoomIndex = nextRoomIndex;
            return true;
        } else {
            // Jeu terminé
            this.completeGame();
            return false;
        }
    }

    moveToRoom(roomIndex) {
        if (this.unlockedRooms.includes(roomIndex)) {
            this.currentRoomIndex = roomIndex;
            return true;
        }
        return false;
    }

    // ============================================
    // INDICES
    // ============================================
    getHint(roomIndex = null) {
        const room = roomIndex !== null ? this.currentScenario.rooms[roomIndex] : this.getCurrentRoom();
        if (!room || !room.riddle.hint) return null;

        this.hintUsed++;
        this.score = Math.max(0, this.score - 15); // Pénalité pour indice
        
        return {
            hint: room.riddle.hint,
            penalty: -15,
            newScore: this.score
        };
    }

    // ============================================
    // CHRONOMÈTRE
    // ============================================
    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);

        this.timerInterval = setInterval(() => {
            this.timeRemaining--;

            if (this.timeRemaining <= 0) {
                this.failGame('Temps écoulé !');
            } else if (this.timeRemaining === 300) {
                // Alerte 5 min restantes
                console.log('⏰ 5 minutes restantes !');
            } else if (this.timeRemaining === 60) {
                // Alerte 1 min restante
                console.log('⏰ 1 minute restante !');
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    pauseGame() {
        this.gameState = 'paused';
        this.stopTimer();
    }

    resumeGame() {
        this.gameState = 'playing';
        this.startTimer();
    }

    // ============================================
    // FIN DE JEU
    // ============================================
    completeGame() {
        this.gameState = 'completed';
        this.stopTimer();

        const elapsedTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
        
        this.playerStats.gamesWon++;
        this.playerStats.totalTimeSpent += elapsedTime;
        
        if (!this.playerStats.bestTime || elapsedTime < this.playerStats.bestTime) {
            this.playerStats.bestTime = elapsedTime;
        }

        if (this.currentScenario.format === '5ml') {
            this.playerStats.formatWins['5ml']++;
        } else {
            this.playerStats.formatWins['2ml']++;
        }

        this.playerStats.hintsUsed += this.hintUsed;
        this.savePlayerStats();

        return {
            status: 'won',
            score: this.score,
            time: elapsedTime,
            roomsCompleted: this.roomsCompleted.length,
            totalRooms: this.currentScenario.rooms.length,
            hintsUsed: this.hintUsed,
            wrongAttempts: this.wrongAttempts
        };
    }

    failGame(reason = 'Vous avez échoué') {
        this.gameState = 'failed';
        this.stopTimer();

        return {
            status: 'failed',
            reason: reason,
            score: this.score,
            timeUsed: Math.floor((Date.now() - this.gameStartTime) / 1000),
            roomsCompleted: this.roomsCompleted.length,
            totalRooms: this.currentScenario.rooms.length
        };
    }

    // ============================================
    // UTILITAIRES
    // ============================================
    getGameStats() {
        return {
            scenario: this.currentScenario,
            currentRoom: this.currentRoomIndex,
            totalRooms: this.currentScenario?.rooms.length || 0,
            score: this.score,
            timeRemaining: this.timeRemaining,
            timeUsed: Math.floor((Date.now() - this.gameStartTime) / 1000) || 0,
            gameState: this.gameState,
            hintsUsed: this.hintUsed,
            wrongAttempts: this.wrongAttempts,
            unlockedRooms: this.unlockedRooms,
            roomsCompleted: this.roomsCompleted
        };
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}
