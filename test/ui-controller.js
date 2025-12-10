/* ============================================
   RAMR Quest - Contrôleur d'Interface
   ============================================ */

class UIController {
    constructor() {
        this.engine = new GameEngine();
        this.screens = {};
        this.currentScreen = null;
        this.init();
    }

    // ============================================
    // INITIALISATION
    // ============================================
    init() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        this.cacheElements();
        this.bindEvents();
        this.loadPlayerData();
        this.simulateLoading();
    }

    cacheElements() {
        // Écrans
        this.screens = {
            loading: document.getElementById('loading-screen'),
            mainMenu: document.getElementById('main-menu'),
            missionSelect: document.getElementById('mission-select'),
            game: document.getElementById('game-screen'),
            missionComplete: document.getElementById('mission-complete')
        };

        // Éléments du menu
        this.elements = {
            playerName: document.getElementById('player-name'),
            totalScore: document.getElementById('total-score'),
            playerLevel: document.getElementById('player-level'),
            missionsGrid: document.getElementById('missions-grid'),
            previewTitle: document.getElementById('preview-title'),
            previewDescription: document.getElementById('preview-description'),
            previewStats: document.getElementById('preview-stats'),
            previewFormat: document.getElementById('preview-format'),
            previewDifficulty: document.getElementById('preview-difficulty'),
            previewQuestions: document.getElementById('preview-questions'),
            previewBest: document.getElementById('preview-best'),
            btnStartMission: document.getElementById('btn-start-mission')
        };

        // Éléments de jeu
        this.gameElements = {
            missionLabel: document.getElementById('game-mission-label'),
            missionTitle: document.getElementById('game-mission-title'),
            questionProgress: document.getElementById('question-progress'),
            progressText: document.getElementById('progress-text'),
            currentScore: document.getElementById('current-score'),
            streakDisplay: document.getElementById('streak-display'),
            currentStreak: document.getElementById('current-streak'),
            ddlContent: document.getElementById('ddl-content'),
            questionCard: document.getElementById('question-card'),
            questionNumber: document.getElementById('question-number'),
            questionText: document.getElementById('question-text'),
            answerChoice: document.getElementById('answer-choice'),
            answerNumber: document.getElementById('answer-number'),
            optionsGrid: document.getElementById('options-grid'),
            numberInput: document.getElementById('number-input'),
            numberUnit: document.getElementById('number-unit'),
            calculatorHint: document.getElementById('calculator-hint'),
            hintText: document.getElementById('hint-text'),
            btnValidate: document.getElementById('btn-validate'),
            feedbackCard: document.getElementById('feedback-card'),
            feedbackIcon: document.getElementById('feedback-icon'),
            feedbackTitle: document.getElementById('feedback-title'),
            feedbackMessage: document.getElementById('feedback-message'),
            feedbackCalculation: document.getElementById('feedback-calculation'),
            calcFormula: document.getElementById('calc-formula'),
            feedbackPoints: document.getElementById('feedback-points'),
            streakBonus: document.getElementById('streak-bonus'),
            btnNext: document.getElementById('btn-next')
        };

        // DDL fields
        this.ddlFields = {
            lot: document.getElementById('ddl-lot'),
            contenants: document.getElementById('ddl-contenants'),
            volume: document.getElementById('ddl-volume'),
            format: document.getElementById('ddl-format'),
            volumeReel: document.getElementById('ddl-volume-reel'),
            couleur: document.getElementById('ddl-couleur'),
            virologie: document.getElementById('ddl-virologie'),
            retest: document.getElementById('ddl-retest'),
            ce: document.getElementById('ddl-ce'),
            echantillons: document.getElementById('ddl-echantillons')
        };
    }

    bindEvents() {
        // Menu principal
        document.getElementById('btn-play')?.addEventListener('click', () => this.showScreen('missionSelect'));
        document.getElementById('btn-tutorial')?.addEventListener('click', () => this.startTutorial());
        document.getElementById('btn-reference')?.addEventListener('click', () => this.showModal('reference-modal'));
        document.getElementById('btn-stats')?.addEventListener('click', () => this.showStats());

        // Sélection de mission
        document.getElementById('btn-back-menu')?.addEventListener('click', () => this.showScreen('mainMenu'));
        this.elements.btnStartMission?.addEventListener('click', () => this.startSelectedMission());

        // Jeu
        document.getElementById('btn-pause')?.addEventListener('click', () => this.pauseGame());
        this.gameElements.btnValidate?.addEventListener('click', () => this.validateCurrentAnswer());
        this.gameElements.btnNext?.addEventListener('click', () => this.nextQuestion());
        this.gameElements.numberInput?.addEventListener('input', () => this.onNumberInput());
        this.gameElements.numberInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.validateCurrentAnswer();
        });

        // Panneau DDL toggle
        document.getElementById('btn-toggle-ddl')?.addEventListener('click', () => this.togglePanel('ddl'));
        document.getElementById('btn-toggle-ref')?.addEventListener('click', () => this.togglePanel('reference'));

        // Pause modal
        document.getElementById('btn-resume')?.addEventListener('click', () => this.resumeGame());
        document.getElementById('btn-quit-mission')?.addEventListener('click', () => this.quitMission());

        // Fin de mission
        document.getElementById('btn-retry')?.addEventListener('click', () => this.retryMission());
        document.getElementById('btn-next-mission')?.addEventListener('click', () => this.goToNextMission());
        document.getElementById('btn-back-missions')?.addEventListener('click', () => this.showScreen('missionSelect'));

        // Modales
        document.getElementById('btn-close-reference')?.addEventListener('click', () => this.hideModal('reference-modal'));
        document.getElementById('btn-close-stats')?.addEventListener('click', () => this.hideModal('stats-modal'));

        // Nom du joueur
        this.elements.playerName?.addEventListener('change', (e) => {
            this.engine.setPlayerName(e.target.value);
        });

        // Fermer les modales en cliquant à l'extérieur
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
    }

    // ============================================
    // GESTION DES ÉCRANS
    // ============================================
    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            if (screen) screen.classList.remove('active');
        });

        const screen = this.screens[screenName];
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = screenName;

            // Actions spécifiques par écran
            if (screenName === 'missionSelect') {
                this.renderMissions();
            } else if (screenName === 'mainMenu') {
                this.updateMenuStats();
            }
        }
    }

    simulateLoading() {
        setTimeout(() => {
            this.showScreen('mainMenu');
        }, 2500);
    }

    // ============================================
    // MENU PRINCIPAL
    // ============================================
    loadPlayerData() {
        const stats = this.engine.getPlayerStats();
        if (this.elements.playerName) {
            this.elements.playerName.value = stats.playerName || '';
        }
        this.updateMenuStats();
    }

    updateMenuStats() {
        const stats = this.engine.getPlayerStats();
        if (this.elements.totalScore) {
            this.elements.totalScore.textContent = stats.totalScore;
        }
        if (this.elements.playerLevel) {
            this.elements.playerLevel.textContent = this.engine.getPlayerLevel();
        }
    }

    // ============================================
    // SÉLECTION DE MISSION
    // ============================================
    renderMissions() {
        const missions = this.engine.getMissions();
        const grid = this.elements.missionsGrid;
        if (!grid) return;

        grid.innerHTML = '';

        missions.forEach(mission => {
            const card = document.createElement('div');
            card.className = `mission-card ${mission.completed ? 'completed' : ''} ${!mission.unlocked ? 'locked' : ''}`;
            card.dataset.missionId = mission.id;

            const starsHtml = this.renderStars(mission.stars);

            card.innerHTML = `
                <div class="mission-number">${mission.id}</div>
                <div class="mission-title">${mission.title}</div>
                <div class="mission-difficulty ${mission.difficulty}">${this.capitalize(mission.difficulty)}</div>
                ${mission.completed ? `<div class="mission-stars">${starsHtml}</div>` : ''}
                ${!mission.unlocked ? '<div class="mission-lock">🔒</div>' : ''}
            `;

            if (mission.unlocked) {
                card.addEventListener('click', () => this.selectMission(mission));
            }

            grid.appendChild(card);
        });
    }

    renderStars(count) {
        let html = '';
        for (let i = 0; i < 3; i++) {
            html += `<span class="star ${i < count ? 'filled' : ''}">★</span>`;
        }
        return html;
    }

    selectMission(mission) {
        // Mettre à jour la sélection visuelle
        document.querySelectorAll('.mission-card').forEach(card => {
            card.classList.remove('selected');
        });
        document.querySelector(`[data-mission-id="${mission.id}"]`)?.classList.add('selected');

        // Mettre à jour le preview
        this.elements.previewTitle.textContent = `Mission ${mission.id}: ${mission.title}`;
        this.elements.previewDescription.textContent = mission.description;
        this.elements.previewFormat.textContent = mission.format.toUpperCase();
        this.elements.previewDifficulty.textContent = this.capitalize(mission.difficulty);
        this.elements.previewQuestions.textContent = mission.questions.length;
        this.elements.previewBest.textContent = mission.bestScore > 0 ? `${mission.bestScore} pts` : '-';

        this.elements.previewStats.style.display = 'grid';
        this.elements.btnStartMission.style.display = 'inline-flex';
        this.elements.btnStartMission.dataset.missionId = mission.id;
    }

    startSelectedMission() {
        const missionId = parseInt(this.elements.btnStartMission.dataset.missionId);
        if (missionId) {
            this.startMission(missionId);
        }
    }

    // ============================================
    // JEU
    // ============================================
    startMission(missionId) {
        if (!this.engine.startMission(missionId)) {
            console.error('Impossible de démarrer la mission');
            return;
        }

        this.showScreen('game');
        this.updateGameHeader();
        this.updateDDL();
        this.showQuestion();
    }

    startTutorial() {
        this.startMission(1);
    }

    updateGameHeader() {
        const mission = this.engine.currentMission;
        if (!mission) return;

        this.gameElements.missionLabel.textContent = `Mission ${mission.id}`;
        this.gameElements.missionTitle.textContent = mission.title;
        this.updateProgress();
        this.updateScore();
    }

    updateProgress() {
        const progress = this.engine.getProgress();
        this.gameElements.progressText.textContent = `${progress.current}/${progress.total}`;
        this.gameElements.questionProgress.style.width = `${progress.percent}%`;
    }

    updateScore() {
        this.gameElements.currentScore.textContent = this.engine.getScore();
        
        const streak = this.engine.getStreak();
        if (streak >= 3) {
            this.gameElements.streakDisplay.style.display = 'flex';
            this.gameElements.currentStreak.textContent = streak;
        } else {
            this.gameElements.streakDisplay.style.display = 'none';
        }
    }

    updateDDL() {
        const ddl = this.engine.getDDL();
        if (!ddl) return;

        this.ddlFields.lot.textContent = ddl.numeroLot;
        this.ddlFields.contenants.textContent = ddl.contenants.map(c => `${c}L`).join(' + ');
        this.ddlFields.volume.textContent = `${ddl.volumeTotal} L`;
        this.ddlFields.format.textContent = `${ddl.format === '5ml' ? '5' : '2'} ml`;
        this.ddlFields.volumeReel.textContent = `${ddl.volumeReel} ml`;
        
        const couleurEl = this.ddlFields.couleur;
        couleurEl.textContent = ddl.couleur;
        couleurEl.dataset.color = ddl.couleur;
        
        this.ddlFields.virologie.textContent = ddl.grilleLIMS.virologie;
        this.ddlFields.retest.textContent = ddl.grilleLIMS.retest;
        this.ddlFields.ce.textContent = ddl.grilleLIMS.contreExpertise;
        this.ddlFields.echantillons.textContent = ddl.grilleLIMS.echantillonsContinus;
    }

    showQuestion() {
        const question = this.engine.getCurrentQuestion();
        if (!question) return;

        // Masquer le feedback, afficher la question
        this.gameElements.feedbackCard.style.display = 'none';
        this.gameElements.questionCard.style.display = 'block';

        // Mettre à jour le contenu
        const progress = this.engine.getProgress();
        this.gameElements.questionNumber.textContent = `Question ${progress.current}`;
        this.gameElements.questionText.textContent = question.text;

        // Afficher le bon type de réponse
        if (question.type === 'choice') {
            this.showChoiceAnswer(question);
        } else if (question.type === 'number') {
            this.showNumberAnswer(question);
        }

        // Réinitialiser le bouton de validation
        this.gameElements.btnValidate.disabled = true;
        this.updateProgress();
    }

    showChoiceAnswer(question) {
        this.gameElements.answerChoice.style.display = 'block';
        this.gameElements.answerNumber.style.display = 'none';

        const grid = this.gameElements.optionsGrid;
        grid.innerHTML = '';

        const letters = ['A', 'B', 'C', 'D'];
        question.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.dataset.optionId = option.id;
            btn.innerHTML = `
                <span class="option-letter">${letters[index]}</span>
                <span class="option-text">${option.text}</span>
            `;
            btn.addEventListener('click', () => this.selectOption(btn, option.id));
            grid.appendChild(btn);
        });
    }

    showNumberAnswer(question) {
        this.gameElements.answerChoice.style.display = 'none';
        this.gameElements.answerNumber.style.display = 'block';

        this.gameElements.numberInput.value = '';
        this.gameElements.numberUnit.textContent = question.unit || '';
        
        if (question.hint) {
            this.gameElements.calculatorHint.style.display = 'flex';
            this.gameElements.hintText.textContent = question.hint;
        } else {
            this.gameElements.calculatorHint.style.display = 'none';
        }

        this.gameElements.numberInput.focus();
    }

    selectOption(btn, optionId) {
        // Désélectionner toutes les options
        document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
        
        // Sélectionner l'option cliquée
        btn.classList.add('selected');
        this.engine.selectedAnswer = optionId;
        this.gameElements.btnValidate.disabled = false;
    }

    onNumberInput() {
        const value = this.gameElements.numberInput.value;
        this.engine.selectedAnswer = value;
        this.gameElements.btnValidate.disabled = value.trim() === '';
    }

    validateCurrentAnswer() {
        if (this.gameElements.btnValidate.disabled) return;

        const result = this.engine.validateAnswer(this.engine.selectedAnswer);
        if (!result) return;

        this.showFeedback(result);
    }

    showFeedback(result) {
        const question = this.engine.getCurrentQuestion();
        
        // Mettre à jour les visuels des options si c'est un choix
        if (question.type === 'choice') {
            document.querySelectorAll('.option-btn').forEach(btn => {
                const optionId = btn.dataset.optionId;
                const option = question.options.find(o => o.id === optionId);
                
                if (option?.correct) {
                    btn.classList.add('correct');
                } else if (optionId === this.engine.selectedAnswer) {
                    btn.classList.add(result.isTrap ? 'trap' : 'incorrect');
                }
                btn.style.pointerEvents = 'none';
            });
        } else if (question.type === 'number') {
            this.gameElements.numberInput.classList.add(result.correct ? 'correct' : 'incorrect');
            this.gameElements.numberInput.disabled = true;
        }

        // Masquer la question, afficher le feedback
        setTimeout(() => {
            this.gameElements.questionCard.style.display = 'none';
            this.gameElements.feedbackCard.style.display = 'block';

            // Configurer le feedback
            const feedbackCard = this.gameElements.feedbackCard;
            feedbackCard.className = `feedback-card ${result.correct ? 'correct' : (result.isTrap ? 'trap' : 'incorrect')}`;

            if (result.correct) {
                this.gameElements.feedbackIcon.textContent = '✓';
                this.gameElements.feedbackTitle.textContent = this.engine.getRandomFeedback('correct');
            } else if (result.isTrap) {
                this.gameElements.feedbackIcon.textContent = '⚠️';
                this.gameElements.feedbackTitle.textContent = this.engine.getRandomFeedback('trap');
            } else {
                this.gameElements.feedbackIcon.textContent = '✗';
                this.gameElements.feedbackTitle.textContent = this.engine.getRandomFeedback('incorrect');
            }

            // Message d'explication
            let message = result.explanation;
            if (result.isTrap && result.trapMessage) {
                message = result.trapMessage + '\n\n' + result.explanation;
            }
            if (!result.correct && result.correctAnswer) {
                message += `\n\nLa bonne réponse était : ${result.correctAnswer}`;
            }
            this.gameElements.feedbackMessage.textContent = message;

            // Calcul affiché
            if (result.calculation) {
                this.gameElements.feedbackCalculation.style.display = 'block';
                this.gameElements.calcFormula.textContent = result.calculation;
            } else {
                this.gameElements.feedbackCalculation.style.display = 'none';
            }

            // Points
            const pointsEl = this.gameElements.feedbackPoints.querySelector('.points-earned');
            if (result.correct) {
                pointsEl.textContent = `+${result.pointsEarned} points`;
                pointsEl.style.color = 'var(--success)';
            } else {
                pointsEl.textContent = result.isTrap ? `${result.pointsEarned} points` : '0 points';
                pointsEl.style.color = result.isTrap ? 'var(--error)' : 'var(--text-muted)';
            }

            // Bonus de série
            if (result.streakBonus > 0) {
                this.gameElements.streakBonus.style.display = 'inline';
                this.gameElements.streakBonus.textContent = `+${result.streakBonus} bonus série`;
            } else {
                this.gameElements.streakBonus.style.display = 'none';
            }

            // Mettre à jour le score
            this.updateScore();

            // Mettre à jour le texte du bouton suivant
            if (this.engine.hasNextQuestion()) {
                this.gameElements.btnNext.innerHTML = '<span class="btn-text">Question suivante</span><span class="btn-icon">→</span>';
            } else {
                this.gameElements.btnNext.innerHTML = '<span class="btn-text">Voir les résultats</span><span class="btn-icon">→</span>';
            }
        }, 500);
    }

    nextQuestion() {
        if (this.engine.nextQuestion()) {
            // Réinitialiser les styles
            this.gameElements.numberInput.classList.remove('correct', 'incorrect');
            this.gameElements.numberInput.disabled = false;
            this.showQuestion();
        } else {
            this.endMission();
        }
    }

    endMission() {
        const result = this.engine.completeMission();
        if (!result) return;

        this.showScreen('missionComplete');
        this.renderMissionResults(result);
    }

    renderMissionResults(result) {
        // Titre et icône
        document.getElementById('complete-icon').textContent = result.stars === 3 ? '🏆' : (result.stars === 2 ? '🥈' : '🎯');
        document.getElementById('complete-title').textContent = result.isPerfect ? 'Mission Parfaite !' : 'Mission Accomplie !';
        document.getElementById('complete-mission').textContent = `Mission ${result.mission.id} - ${result.mission.title}`;

        // Stats
        document.getElementById('final-score').textContent = result.score;
        document.getElementById('correct-answers').textContent = `${result.correctAnswers}/${result.totalQuestions}`;
        document.getElementById('accuracy-percent').textContent = `${Math.round(result.accuracy)}%`;
        document.getElementById('best-streak').textContent = result.bestStreak;

        // Étoiles
        const starsContainer = document.querySelector('.grade-stars');
        starsContainer.innerHTML = '';
        for (let i = 0; i < 3; i++) {
            const star = document.createElement('span');
            star.className = `star ${i < result.stars ? 'filled' : ''}`;
            star.textContent = '★';
            starsContainer.appendChild(star);
        }

        // Grade
        document.querySelector('.grade-text').textContent = result.grade.text;

        // Message
        document.getElementById('complete-message').textContent = this.engine.getMissionCompleteMessage(result.accuracy);

        // Pièges
        const trapsSummary = document.getElementById('traps-summary');
        if (result.trapsFallen > 0) {
            trapsSummary.style.display = 'block';
            document.getElementById('traps-list').innerHTML = `<li>Vous êtes tombé dans ${result.trapsFallen} piège(s). Révisez ces points !</li>`;
        } else {
            trapsSummary.style.display = 'none';
        }

        // Bouton mission suivante
        const nextMissionBtn = document.getElementById('btn-next-mission');
        const nextMission = this.engine.getMission(result.mission.id + 1);
        if (nextMission) {
            nextMissionBtn.style.display = 'inline-flex';
            nextMissionBtn.dataset.missionId = nextMission.id;
        } else {
            nextMissionBtn.style.display = 'none';
        }
    }

    // ============================================
    // NAVIGATION ET CONTRÔLES
    // ============================================
    pauseGame() {
        const modal = document.getElementById('pause-modal');
        document.getElementById('pause-mission').textContent = `Mission ${this.engine.currentMission?.id}`;
        document.getElementById('pause-score').textContent = this.engine.getScore();
        modal.style.display = 'flex';
    }

    resumeGame() {
        document.getElementById('pause-modal').style.display = 'none';
    }

    quitMission() {
        document.getElementById('pause-modal').style.display = 'none';
        this.showScreen('missionSelect');
    }

    retryMission() {
        const missionId = this.engine.currentMission?.id;
        if (missionId) {
            this.startMission(missionId);
        }
    }

    goToNextMission() {
        const nextMissionId = parseInt(document.getElementById('btn-next-mission').dataset.missionId);
        if (nextMissionId) {
            this.startMission(nextMissionId);
        }
    }

    togglePanel(panel) {
        if (panel === 'ddl') {
            const content = document.getElementById('ddl-content');
            const btn = document.getElementById('btn-toggle-ddl');
            content.style.display = content.style.display === 'none' ? 'block' : 'none';
            btn.textContent = content.style.display === 'none' ? '▶' : '◀';
        } else if (panel === 'reference') {
            const content = document.getElementById('reference-content');
            const btn = document.getElementById('btn-toggle-ref');
            content.style.display = content.style.display === 'none' ? 'block' : 'none';
            btn.textContent = content.style.display === 'none' ? '◀' : '▶';
        }
    }

    // ============================================
    // MODALES
    // ============================================
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }

    showStats() {
        const stats = this.engine.getPlayerStats();
        
        document.getElementById('stats-total-score').textContent = stats.totalScore;
        document.getElementById('stats-missions-complete').textContent = `${stats.missionsCompleted}/7`;
        
        const totalQuestions = stats.gamesPlayed * 7; // Approximation
        const accuracy = totalQuestions > 0 ? Math.round((stats.correctCalculations / totalQuestions) * 100) : 0;
        document.getElementById('stats-accuracy').textContent = `${accuracy}%`;

        // Liste des missions
        const missionsList = document.getElementById('stats-missions-list');
        missionsList.innerHTML = '';
        
        SCENARIOS.forEach(scenario => {
            const missionScore = stats.missionScores[scenario.id];
            const item = document.createElement('div');
            item.className = 'stats-mission-item';
            item.innerHTML = `
                <span class="mission-name">Mission ${scenario.id}: ${scenario.title}</span>
                <span class="mission-score">${missionScore ? `${missionScore.score} pts` : 'Non jouée'}</span>
            `;
            missionsList.appendChild(item);
        });

        // Badges
        const badgesGrid = document.getElementById('badges-grid');
        badgesGrid.innerHTML = '';
        
        this.engine.getAllBadges().forEach(badge => {
            const badgeEl = document.createElement('div');
            badgeEl.className = `badge ${badge.unlocked ? '' : 'locked'}`;
            badgeEl.innerHTML = `
                <span class="badge-icon">${badge.icon}</span>
                <span class="badge-name">${badge.name}</span>
            `;
            badgeEl.title = badge.description;
            badgesGrid.appendChild(badgeEl);
        });

        this.showModal('stats-modal');
    }

    // ============================================
    // UTILITAIRES
    // ============================================
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Initialisation automatique
document.addEventListener('DOMContentLoaded', () => {
    window.game = new UIController();
});