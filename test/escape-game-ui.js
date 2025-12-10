/* ============================================
   RAMR Quest - Contrôleur UI Escape Game
   ============================================ */

class EscapeGameUI {
    constructor() {
        this.engine = new EscapeGameEngine();
        this.screens = {};
        this.currentScreen = null;
        this.selectedAnswer = null;
        this.timerUpdateInterval = null;
        this.init();
    }

    // ============================================
    // INITIALISATION
    // ============================================
    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        this.cacheElements();
        this.bindEvents();
        this.showScreen('welcome');
    }

    cacheElements() {
        // Écrans
        this.screens = {
            welcome: document.getElementById('eg-welcome-screen'),
            main: document.getElementById('eg-main-screen'),
            end: document.getElementById('eg-end-screen'),
            pause: document.getElementById('eg-pause-screen')
        };

        // Éléments de bienvenue
        this.welcomeElements = {
            btnStart: document.getElementById('eg-btn-start')
        };

        // Éléments du jeu
        this.gameElements = {
            timer: document.getElementById('eg-time-display'),
            timerAlert: document.getElementById('eg-timer-alert'),
            roomTitle: document.getElementById('eg-room-title'),
            roomLocation: document.getElementById('eg-room-location'),
            score: document.getElementById('eg-score-display'),
            riddleQuestion: document.getElementById('eg-riddle-question'),
            riddleChoices: document.getElementById('eg-riddle-choices'),
            riddleInput: document.getElementById('eg-riddle-input'),
            answerInput: document.getElementById('eg-answer-input'),
            inputUnit: document.getElementById('eg-input-unit'),
            feedbackCard: document.getElementById('eg-riddle-feedback'),
            feedbackMessage: document.getElementById('eg-feedback-message'),
            btnHint: document.getElementById('eg-btn-hint'),
            btnSubmit: document.getElementById('eg-btn-submit'),
            btnPause: document.getElementById('eg-btn-pause'),
            btnAbandon: document.getElementById('eg-btn-abandon'),
            roomsList: document.getElementById('eg-rooms-list'),
            narrativeTitle: document.getElementById('eg-room-narrative-title'),
            narrativeText: document.getElementById('eg-room-narrative-text'),
            statsHints: document.getElementById('eg-stats-hints'),
            statsErrors: document.getElementById('eg-stats-errors'),
            statsRooms: document.getElementById('eg-stats-rooms')
        };

        // DDL
        this.ddlElements = {
            lot: document.getElementById('eg-ddl-lot'),
            format: document.getElementById('eg-ddl-format'),
            volume: document.getElementById('eg-ddl-volume'),
            color: document.getElementById('eg-ddl-color'),
            realVolume: document.getElementById('eg-ddl-real-volume'),
            virologie: document.getElementById('eg-lims-virologie'),
            retest: document.getElementById('eg-lims-retest'),
            ce: document.getElementById('eg-lims-ce'),
            samples: document.getElementById('eg-lims-samples')
        };

        // Fin de jeu
        this.endElements = {
            status: document.getElementById('eg-end-status'),
            score: document.getElementById('eg-end-score'),
            time: document.getElementById('eg-end-time'),
            rooms: document.getElementById('eg-end-rooms'),
            hints: document.getElementById('eg-end-hints'),
            errors: document.getElementById('eg-end-errors'),
            btnRestart: document.getElementById('eg-btn-restart'),
            btnMenu: document.getElementById('eg-btn-menu')
        };

        // Pause
        this.pauseElements = {
            pauseTime: document.getElementById('eg-pause-time'),
            pauseScore: document.getElementById('eg-pause-score'),
            pauseRooms: document.getElementById('eg-pause-rooms'),
            btnResume: document.getElementById('eg-btn-resume'),
            btnAbandonConfirm: document.getElementById('eg-btn-abandon-confirm')
        };
    }

    bindEvents() {
        // Écran de bienvenue
        this.welcomeElements.btnStart?.addEventListener('click', () => this.startGame());

        // Jeu
        this.gameElements.btnSubmit?.addEventListener('click', () => this.submitAnswer());
        this.gameElements.btnHint?.addEventListener('click', () => this.showHint());
        this.gameElements.btnPause?.addEventListener('click', () => this.pauseGame());
        this.gameElements.btnAbandon?.addEventListener('click', () => this.abandonGame());
        this.gameElements.answerInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitAnswer();
        });

        // Choix multiple
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('eg-option')) {
                this.selectOption(e.target);
            }
        });

        // Salles
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('eg-room-badge') && e.target.classList.contains('unlocked')) {
                const roomIndex = parseInt(e.target.dataset.roomIndex);
                this.goToRoom(roomIndex);
            }
        });

        // Pause
        this.pauseElements.btnResume?.addEventListener('click', () => this.resumeGame());
        this.pauseElements.btnAbandonConfirm?.addEventListener('click', () => this.confirmAbandon());

        // Fin
        this.endElements.btnRestart?.addEventListener('click', () => this.startGame());
        this.endElements.btnMenu?.addEventListener('click', () => this.backToWelcome());
    }

    // ============================================
    // GESTION DES ÉCRANS
    // ============================================
    showScreen(screenName) {
        // Masquer tous les écrans
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });

        // Afficher l'écran spécifié
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
            this.currentScreen = screenName;
        }
    }

    // ============================================
    // DÉMARRAGE DU JEU
    // ============================================
    startGame() {
        if (!this.engine.startGame()) {
            alert('Erreur lors du démarrage du jeu');
            return;
        }

        this.showScreen('main');
        this.engine.startTimer();
        this.startTimerUpdate();
        this.updateDDLDisplay();
        this.renderRooms();
        this.showRoom();
    }

    startTimerUpdate() {
        this.timerUpdateInterval = setInterval(() => {
            this.updateTimer();
        }, 100);
    }

    stopTimerUpdate() {
        if (this.timerUpdateInterval) {
            clearInterval(this.timerUpdateInterval);
            this.timerUpdateInterval = null;
        }
    }

    updateTimer() {
        const stats = this.engine.getGameStats();
        this.gameElements.timer.textContent = this.engine.formatTime(stats.timeRemaining);

        // Alerte si temps critique
        if (stats.timeRemaining <= 60) {
            this.gameElements.timerAlert.style.display = 'block';
        } else {
            this.gameElements.timerAlert.style.display = 'none';
        }

        // Couleur du chrono
        if (stats.timeRemaining <= 60) {
            this.gameElements.timer.style.color = '#ef4444';
        } else if (stats.timeRemaining <= 300) {
            this.gameElements.timer.style.color = '#f59e0b';
        } else {
            this.gameElements.timer.style.color = '#00d4ff';
        }
    }

    // ============================================
    // AFFICHAGE DES SALLES
    // ============================================
    renderRooms() {
        const rooms = this.engine.getRoomsSummary();
        const roomsList = this.gameElements.roomsList;
        roomsList.innerHTML = '';

        rooms.forEach((room, idx) => {
            const badge = document.createElement('div');
            badge.className = 'eg-room-badge';
            badge.dataset.roomIndex = idx;

            if (idx === this.engine.currentRoomIndex) {
                badge.classList.add('current');
            } else if (room.completed) {
                badge.classList.add('completed');
            } else if (room.unlocked) {
                badge.classList.add('unlocked');
            } else {
                badge.classList.add('locked');
            }

            badge.innerHTML = `
                <div>${idx + 1}</div>
                <small>${room.completed ? '✓' : room.locked ? '🔒' : '→'}</small>
            `;

            roomsList.appendChild(badge);
        });
    }

    goToRoom(roomIndex) {
        if (this.engine.moveToRoom(roomIndex)) {
            this.showRoom();
        }
    }

    showRoom() {
        const room = this.engine.getCurrentRoom();
        if (!room) return;

        // Mise à jour du titre
        this.gameElements.roomTitle.textContent = room.title;
        this.gameElements.roomLocation.textContent = `Salle ${this.engine.currentRoomIndex + 1}/${this.engine.currentScenario.rooms.length}`;

        // Mise à jour de la narration
        this.gameElements.narrativeTitle.textContent = room.location;
        this.gameElements.narrativeText.textContent = room.narrative;

        // Affichage de l'énigme
        this.renderRiddle(room.riddle);

        // Mise à jour des salles
        this.renderRooms();

        // Mise à jour des stats
        this.updateStats();

        // Réinitialiser la sélection
        this.selectedAnswer = null;
        this.gameElements.feedbackCard.style.display = 'none';
        this.gameElements.answerInput.value = '';
    }

    // ============================================
    // AFFICHAGE DES ÉNIGMES
    // ============================================
    renderRiddle(riddle) {
        this.gameElements.riddleQuestion.textContent = riddle.question;

        // Masquer tous les types
        this.gameElements.riddleChoices.style.display = 'none';
        this.gameElements.riddleInput.style.display = 'none';

        if (riddle.type === 'choice') {
            this.renderChoiceRiddle(riddle);
        } else if (riddle.type === 'number' || riddle.type === 'code') {
            this.renderInputRiddle(riddle);
        }
    }

    renderChoiceRiddle(riddle) {
        const container = this.gameElements.riddleChoices;
        container.innerHTML = '';
        container.style.display = 'grid';

        riddle.options.forEach(option => {
            const btn = document.createElement('button');
            btn.className = 'eg-option';
            btn.dataset.optionId = option.id;
            btn.textContent = option.text;

            btn.addEventListener('click', () => this.selectOption(btn, option.id));

            container.appendChild(btn);
        });
    }

    renderInputRiddle(riddle) {
        const container = this.gameElements.riddleInput;
        container.style.display = 'flex';

        this.gameElements.answerInput.placeholder = `Entrez votre réponse...`;
        this.gameElements.inputUnit.textContent = riddle.unit || '';
    }

    selectOption(btn, optionId) {
        // Désélectionner les autres
        this.gameElements.riddleChoices.querySelectorAll('.eg-option').forEach(opt => {
            opt.classList.remove('selected');
        });

        // Sélectionner celui-ci
        btn.classList.add('selected');
        this.selectedAnswer = optionId;
    }

    // ============================================
    // VALIDATION DES RÉPONSES
    // ============================================
    submitAnswer() {
        const room = this.engine.getCurrentRoom();
        if (!room) return;

        let answer;
        if (room.riddle.type === 'choice') {
            answer = this.selectedAnswer;
            if (!answer) {
                alert('Veuillez sélectionner une réponse');
                return;
            }
        } else {
            answer = this.gameElements.answerInput.value.trim();
            if (!answer) {
                alert('Veuillez entrer votre réponse');
                return;
            }
        }

        // Valider
        const result = this.engine.validateRiddleAnswer(room.riddle, answer);

        // Afficher le feedback
        this.showFeedback(result);

        // Si correct, déverrouiller la salle suivante
        if (result.correct) {
            setTimeout(() => {
                if (!this.engine.unlockNextRoom()) {
                    // Jeu terminé
                    this.endGame();
                } else {
                    this.showRoom();
                }
            }, 2000);
        }
    }

    showFeedback(result) {
        const feedbackCard = this.gameElements.feedbackCard;
        feedbackCard.style.display = 'block';

        if (result.correct) {
            feedbackCard.className = 'eg-riddle-feedback success';
        } else {
            feedbackCard.className = 'eg-riddle-feedback error';
        }

        this.gameElements.feedbackMessage.textContent = result.message;

        // Désactiver les boutons
        this.gameElements.btnSubmit.disabled = true;
        this.gameElements.btnHint.disabled = true;
    }

    // ============================================
    // INDICES
    // ============================================
    showHint() {
        const hint = this.engine.getHint();
        if (!hint) {
            alert('Pas d\'indice disponible');
            return;
        }

        alert(`💡 Indice:\n\n${hint.hint}\n\n(Pénalité: ${hint.penalty} points)`);
        this.updateScore();
        this.updateStats();
    }

    // ============================================
    // MISE À JOUR AFFICHAGE
    // ============================================
    updateScore() {
        this.gameElements.score.textContent = this.engine.score;
    }

    updateStats() {
        this.updateScore();
        const stats = this.engine.getGameStats();
        this.gameElements.statsHints.textContent = stats.hintsUsed;
        this.gameElements.statsErrors.textContent = stats.wrongAttempts;
        this.gameElements.statsRooms.textContent = `${stats.roomsCompleted.length}/${stats.totalRooms}`;
    }

    updateDDLDisplay() {
        const ddl = this.engine.currentScenario.ddl;
        if (!ddl) return;

        this.ddlElements.lot.textContent = ddl.numeroLot;
        this.ddlElements.format.textContent = `${ddl.format === '5ml' ? '5' : '2'} mL`;
        this.ddlElements.volume.textContent = `${ddl.volumeTotal} L`;
        this.ddlElements.color.textContent = ddl.couleur;
        this.ddlElements.realVolume.textContent = `${ddl.volumeReel} mL`;
        this.ddlElements.virologie.textContent = ddl.grilleLIMS.virologie;
        this.ddlElements.retest.textContent = ddl.grilleLIMS.retest;
        this.ddlElements.ce.textContent = ddl.grilleLIMS.contreExpertise;
        this.ddlElements.samples.textContent = ddl.grilleLIMS.echantillonsContinus;
    }

    // ============================================
    // PAUSE
    // ============================================
    pauseGame() {
        this.engine.pauseGame();
        this.stopTimerUpdate();
        this.screens.pause.classList.add('active');

        const stats = this.engine.getGameStats();
        this.pauseElements.pauseTime.textContent = this.engine.formatTime(stats.timeUsed);
        this.pauseElements.pauseScore.textContent = stats.score;
        this.pauseElements.pauseRooms.textContent = `${stats.roomsCompleted.length}/${stats.totalRooms}`;
    }

    resumeGame() {
        this.engine.resumeGame();
        this.screens.pause.classList.remove('active');
        this.startTimerUpdate();
    }

    abandonGame() {
        if (confirm('Êtes-vous sûr de vouloir abandonner ?')) {
            this.confirmAbandon();
        }
    }

    confirmAbandon() {
        this.engine.failGame('Mission abandonnée');
        this.endGame(false);
    }

    // ============================================
    // FIN DE JEU
    // ============================================
    endGame(won = true) {
        this.stopTimerUpdate();
        this.engine.stopTimer();

        const result = won ? this.engine.completeGame() : this.engine.getGameStats();

        this.showScreen('end');
        this.displayEndScreen(result, won);
    }

    displayEndScreen(result, won = true) {
        const status = this.endElements.status;

        if (won) {
            status.className = 'eg-end-status victory';
            status.innerHTML = `
                <h2>🎉 MISSION ACCOMPLIE ! 🎉</h2>
                <p class="eg-end-message">Vous avez résolu tous les incidents et sécurisé la zone MR113.</p>
            `;
        } else {
            status.className = 'eg-end-status defeat';
            status.innerHTML = `
                <h2>❌ MISSION ÉCHOUÉE</h2>
                <p class="eg-end-message">${result.reason || 'La mission n\'a pas pu être complétée.'}</p>
            `;
        }

        this.endElements.score.textContent = result.score || 0;
        this.endElements.time.textContent = this.engine.formatTime(result.time || result.timeUsed || 0);
        this.endElements.rooms.textContent = `${result.roomsCompleted || 0}/${result.totalRooms || 6}`;
        this.endElements.hints.textContent = result.hintsUsed || 0;
        this.endElements.errors.textContent = result.wrongAttempts || 0;
    }

    backToWelcome() {
        this.showScreen('welcome');
    }
}

// Initialiser le jeu
let egUI;
document.addEventListener('DOMContentLoaded', () => {
    egUI = new EscapeGameUI();
});
