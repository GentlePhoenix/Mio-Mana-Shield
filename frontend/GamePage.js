// =====================
// CONFIGURAZIONE
// =====================
const DECK_SIZE = 50;
const CARD_BACK_URL = 'assets/mana-shield-card-back.png';

// Dati utente loggato (sessionStorage)
const currentUser = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
if (!currentUser) {
    window.location.href = "index.html";
} else {
    // Stesso formato delle altre pagine: username, League, Rank
    function updatePlayerProfileUI() {
        const u = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null') || currentUser;
        const elUsername = document.getElementById('player-username');
        const elLeague = document.getElementById('player-league');
        const elRanking = document.getElementById('player-ranking');
        if (elUsername) elUsername.textContent = u.username || '';
        if (elLeague) elLeague.textContent = 'League: ' + (u.league || 'Wood');
        if (elRanking) elRanking.textContent = 'Rank: #' + (Number(u.rank != null ? u.rank : 0).toLocaleString('en-US'));
    }
    updatePlayerProfileUI();
    // Refresh dati utente dal server per league/rank aggiornati (coerenza con resto del sito)
    (async function refreshUserProfile() {
        if (!currentUser.id) return;
        try {
            const res = await fetch('http://localhost:3000/api/users/' + encodeURIComponent(currentUser.id));
            const data = await res.json();
            if (data && data.success && data.user) {
                Object.assign(currentUser, data.user);
                sessionStorage.setItem('manaShieldUser', JSON.stringify(currentUser));
                updatePlayerProfileUI();
            }
        } catch (_) { /* usa dati da sessionStorage */ }
    })();
}

/** True se la carta ha l'abilità Agility (può attaccare il turno in cui è evocata). */
function hasAgility(card) {
    if (!card) return false;
    const effect = ((card.effect ?? "") + " " + (card.description ?? "")).toLowerCase();
    return effect.includes("agility");
}

// =====================
// SELETTORI DOM
// =====================
const playerHand = document.getElementById('player-hand');
const playerBattlefield = document.getElementById('player-battlefield-area');
const playerShieldsArea = document.getElementById('player-shields-area');
const playerDeckCounter = document.querySelector('#player-deck .deck-count');

const playerDiscardPileEl = document.getElementById('player-discard-pile');
const opponentDiscardPileEl = document.getElementById('opponent-discard-pile');

const opponentBattlefield = document.getElementById('opponent-battlefield-area');
const opponentHand = document.getElementById('opponent-hand');
const opponentShieldsArea = document.getElementById('opponent-shields-area');
const opponentDeckCounter = document.querySelector('#opponent-deck .deck-count');

const playerHealthEl = document.getElementById('player-health');
const opponentHealthEl = document.getElementById('opponent-health');
const phaseIndicatorValue = document.getElementById('phase-indicator-value');
const phaseIndicatorTurn = document.getElementById('phase-indicator-turn');
const playerManaValueEl = document.getElementById('player-mana-value');
const opponentManaValueEl = document.getElementById('opponent-mana-value');

// =====================
// SOCKET.IO
// =====================
const socket = io("http://localhost:3000");
let matchId;
let coinTossBannerShown = false;
let lastMatchState = null;
let selectedAttackerInstanceId = null;

/** Modalità selezione bersaglio per Removal/Double-Removal: { instanceId, type, selectedTargets[] } o null */
let pendingRemovalTargeting = null;

// Richiesta match al server con il deck selezionato in MainPage (o Shop Decks)
const selectedDeckId = localStorage.getItem("selectedDeckId") || localStorage.getItem("factionId") || "1";
socket.emit("findMatch", { user: currentUser, deckId: selectedDeckId });

// =====================
// SOCKET LISTENERS
// =====================
socket.on("matchFound", (id) => {
    matchId = id;
    console.log("Match trovato! ID:", matchId);
    
});

socket.on("matchState", (state) => {
    renderMatchState(state);
    showCoinTossBannerIfNeeded(state);
});

socket.on("gameOver", ({ winner }) => {
    const youAre = lastMatchState?.you?.youAre;
    const iWon = youAre && winner === youAre;
    const message = youAre != null ? (iWon ? "You won!" : "You lost!") : "The match has ended.";
    const overlayEl = document.getElementById("match-result-overlay");
    const bannerEl = document.getElementById("match-result-banner");
    const messageEl = document.getElementById("match-result-message");
    const closeBtn = document.getElementById("match-result-close-btn");
    if (messageEl) messageEl.textContent = message;
    if (overlayEl) overlayEl.classList.remove("hidden");
    if (bannerEl) bannerEl.classList.remove("hidden");
    if (closeBtn) {
        closeBtn.onclick = () => {
            if (bannerEl) bannerEl.classList.add("hidden");
            if (overlayEl) overlayEl.classList.add("hidden");
            window.location.href = "MainPage.html";
        };
    }
});

socket.on("opponentDisconnected", () => {
    alert("Your opponent has disconnected!");
    match.winner = playerKey;
    match.status = "finished";
});

socket.on("error", ({ message }) => {
    console.error("Server error:", message);
    if (message) alert("Error: " + message);
});

// =====================
// BANNER COIN TOSS (chi inizia)
// =====================
function showCoinTossBannerIfNeeded(state) {
    if (coinTossBannerShown) return;
    const turn = state.turn;
    const youAre = state.you?.youAre;
    if (turn == null || youAre == null) return;

    const overlayEl = document.getElementById("coin-toss-overlay");
    const bannerEl = document.getElementById("coin-toss-banner");
    const messageEl = document.getElementById("coin-toss-banner-message");
    const closeBtn = document.getElementById("coin-toss-banner-close");
    if (!bannerEl || !messageEl || !closeBtn) return;

    const youStart = turn === youAre;
    messageEl.textContent = youStart
        ? "You won the coin toss: you start the game."
        : "The opponent won the coin toss: they start the game.";

    if (overlayEl) overlayEl.classList.remove("hidden");
    bannerEl.classList.remove("hidden");
    coinTossBannerShown = true;

    closeBtn.onclick = () => {
        bannerEl.classList.add("hidden");
        if (overlayEl) overlayEl.classList.add("hidden");
    };
}

// =====================
// RENDER STATO MATCH
// =====================
const PHASE_LABELS = {
    draw: "Draw",
    mana: "Mana",
    main: "main-phase",
    combat: "Combat",
    end: "End"
};

/** Aggiorna il profilo avversario (username, league, rank, avatar, frame) dai dati del match */
function updateOpponentProfile(enemy) {
    if (!enemy) return;
    const elName = document.getElementById('opponent-username');
    const elLeague = document.getElementById('opponent-league');
    const elRank = document.getElementById('opponent-ranking');
    const elAvatar = document.getElementById('opponent-avatar-img');
    const elFrame = document.getElementById('opponent-avatar-frame');
    if (elName) elName.textContent = enemy.username || 'Opponent';
    if (elLeague) elLeague.textContent = 'League: ' + (enemy.league || 'Wood');
    if (elRank) elRank.textContent = 'Rank: #' + (Number(enemy.rank != null ? enemy.rank : 0).toLocaleString('en-US'));
    if (elAvatar && enemy.avatarUrl) elAvatar.src = enemy.avatarUrl;
    if (elFrame && enemy.frameUrl) elFrame.src = enemy.frameUrl;
}

function renderMatchState(state) {
    updateOpponentProfile(state.enemy);

    // Indicatore fase: "main-phase" quando phase è main (giocatore di turno), altrimenti fase reale
    const phaseKey = state.phase ?? "main";
    const phaseLabel = PHASE_LABELS[phaseKey] ?? phaseKey;
    const isMyTurn = state.turn === state.you?.youAre;
    const isManaPhase = phaseKey === "mana";
    if (phaseIndicatorValue) phaseIndicatorValue.textContent = phaseLabel;
    const manaHintEl = document.getElementById("phase-indicator-mana-hint");
    if (manaHintEl) {
        if (isManaPhase && isMyTurn) manaHintEl.classList.remove("hidden");
        else manaHintEl.classList.add("hidden");
    }
    const mainPlaysHintEl = document.getElementById("phase-indicator-main-plays");
    const isMainPhase = (state.phase ?? "") === "main";
    if (mainPlaysHintEl) {
        if (isMainPhase && isMyTurn) {
            const current = state.you?.yourMana ?? 0;
            const max = state.you?.maxMana ?? 0;
            mainPlaysHintEl.textContent = `Mana: ${current}/${max}`;
            mainPlaysHintEl.classList.remove("hidden");
        } else {
            mainPlaysHintEl.classList.add("hidden");
        }
    }
    const combatHintEl = document.getElementById("phase-indicator-combat-hint");
    if (combatHintEl) {
        if (phaseKey === "combat" && isMyTurn) combatHintEl.classList.remove("hidden");
        else combatHintEl.classList.add("hidden");
    }
    if (phaseIndicatorTurn) phaseIndicatorTurn.textContent = isMyTurn ? "Your turn" : "Opponent's turn";

    const playerMana = state.you?.yourMana ?? 0;
    const playerMaxMana = state.you?.maxMana ?? 0;
    if (playerManaValueEl) playerManaValueEl.textContent = playerMaxMana > 0 ? `${playerMana}/${playerMaxMana}` : String(playerMana);
    if (opponentManaValueEl) opponentManaValueEl.textContent = (state.enemy?.enemyMaxMana ?? 0) > 0
        ? `${state.enemy?.enemyMana ?? 0}/${state.enemy?.enemyMaxMana ?? 0}` : String(state.enemy?.enemyMana ?? 0);

    updateDiscardPiles(state);

    lastMatchState = state;

    const nextPhaseBtn = document.getElementById("next-phase-btn");
    const hasStack = (state.stack || []).length > 0;
    const blockEndPhase = state.you?.blockEndPhase === true;
    if (nextPhaseBtn) {
        if (isMyTurn && !hasStack && !blockEndPhase) {
            nextPhaseBtn.classList.remove("hidden");
            nextPhaseBtn.onclick = () => {
                if (!matchId) return;
                socket.emit("endPhase", { matchId });
            };
        } else {
            nextPhaseBtn.classList.add("hidden");
        }
    }

    // Clear attacker selection if card no longer on field
    if (selectedAttackerInstanceId && !(state.you?.field?.some(c => String(c.instanceId) === String(selectedAttackerInstanceId)))) {
        selectedAttackerInstanceId = null;
    }
    hideAttackArrow();

    // Quante carte sono state appena pescate (mano attuale vs precedente); al primo render non animare
    const prevHandLength = lastMatchState ? (lastMatchState.you?.hand?.length ?? 0) : (state.you?.hand?.length ?? 0);
    const newCardsCount = lastMatchState ? Math.max(0, (state.you?.hand?.length ?? 0) - prevHandLength) : 0;
    const firstNewCardIndex = (state.you?.hand?.length ?? 0) - newCardsCount;

    // Pulizia aree
    playerHand.innerHTML = '';
    playerBattlefield.innerHTML = '';
    playerShieldsArea.innerHTML = '';
    opponentHand.innerHTML = '';
    opponentBattlefield.innerHTML = '';
    opponentShieldsArea.innerHTML = '';

    // =======================
    // PLAYER
    // =======================
    const canRespond = state.you?.canRespond === true;
    const mana = state.you?.yourMana ?? 0;
    const floatingMana = state.you?.floatingMana ?? 0;
    // In battaglia di counter: il giocatore di turno paga con mana, l'avversario con floatingMana
    const manaForCounter = isMyTurn ? mana : floatingMana;
    const isManaPhaseSacrifice = state.phase === 'mana' && state.turn === state.you?.youAre && !state.you?.manaSacrificedThisPhase;
    const canPlayCardInMain = isMainPhase && isMyTurn && mana >= 1;
    (state.you?.hand ?? []).forEach((card, index) => {
        let clickable = false;
        let responseCounter = false;
        if (canRespond) {
            const counterCost = 1;
            const canPlayCounter = (card.type || '').toLowerCase() === 'counters' && manaForCounter >= counterCost;
            clickable = canPlayCounter;
            responseCounter = true;
        } else {
            clickable = canPlayCardInMain || isManaPhaseSacrifice;
            responseCounter = false;
        }
        const cardEl = createCardElement(card, clickable, false, isManaPhaseSacrifice && !canRespond, responseCounter);
        const isNewlyDrawn = index >= firstNewCardIndex && newCardsCount > 0;
        if (isNewlyDrawn) {
            cardEl.classList.add('card-just-drawn');
            cardEl.addEventListener('animationend', () => cardEl.classList.remove('card-just-drawn'), { once: true });
        }
        playerHand.appendChild(cardEl);
    });

    const pendingDiscardState = state.you?.pendingDiscard || null;
    const waitingForDiscardState = state.you?.waitingForDiscard === true;

    // If the server requires us to discard down to the hand limit,
    // override hand card interactions so that clicks discard instead of play.
    if (pendingDiscardState) {
        setupHandForForcedDiscard();
    }

    // Banner stack: priorità su stack multiplo — tocca a te rispondere o in attesa dell'avversario
    const stackResponseBanner = document.getElementById('stack-response-banner');
    const stackResponseText = document.getElementById('stack-response-text');
    const stackResponseHint = document.getElementById('stack-response-hint');
    const stackResolveBtn = document.getElementById('stack-resolve-btn');
    const stack = state.stack || [];
    if (stackResponseBanner) {
        if (hasStack) {
            stackResponseBanner.classList.remove('hidden');
            const top = stack[stack.length - 1];
            const topLabel = top?.card?.name ? `"${top.card.name}"` : (top?.isCounter ? 'Counter' : 'Spell');
            if (stackResponseText) {
                stackResponseText.textContent = canRespond
                    ? `Your turn to respond. On top of stack: ${topLabel}${stack.length > 1 ? ` (${stack.length} items)` : ''}.`
                    : `Waiting for opponent to respond. Stack: ${topLabel}${stack.length > 1 ? ` (${stack.length} items)` : ''}.`;
            }
            if (stackResponseHint) {
                stackResponseHint.textContent = canRespond
                    ? (isMyTurn
                        ? `Play another Counter (you have ${mana} mana) to counter it, or pass to resolve.`
                        : `Play another Counter (you have ${floatingMana} floating mana) to counter it, or pass to resolve.`)
                    : 'Opponent can counter or pass to resolve the stack.';
            }
            if (stackResolveBtn) {
                stackResolveBtn.style.display = canRespond ? '' : 'none';
                stackResolveBtn.onclick = () => {
                    if (!matchId || !canRespond) return;
                    socket.emit('resolveStack', { matchId });
                };
            }
        } else {
            stackResponseBanner.classList.add('hidden');
        }
    }

    (state.you?.field ?? []).forEach(card => {
        const cardEl = createCardElement(card, false);
        playerBattlefield.appendChild(cardEl);
    });

    (state.you?.shields ?? []).forEach(card => {
        const shieldEl = document.createElement('div');
        shieldEl.className = 'shield-card';
        shieldEl.dataset.cardId = card.instanceId;
        const img = document.createElement('img');
        img.src = CARD_BACK_URL;
        img.alt = 'Shield (face down)';
        img.className = 'card-back';
        shieldEl.appendChild(img);
        playerShieldsArea.appendChild(shieldEl);
    });

    if (playerDeckCounter) playerDeckCounter.textContent = state.you.deckCount;
    // Vita non mostrata (1 per giocatore, vittoria per attacco diretto)
    if (playerHealthEl) { playerHealthEl.textContent = ""; playerHealthEl.classList.add("hidden"); }

    // =======================
    // OPPONENT
    // =======================
    // Campo avversario: carte scoperte (giocate in campo). Scudi e mano restano coperte sotto.
    (state.enemy?.field ?? []).forEach(card => {
        const cardEl = createCardElement(card, false, false);
        opponentBattlefield.appendChild(cardEl);
    });

    (state.enemy?.shields ?? []).forEach(card => {
        const shieldEl = document.createElement('div');
        shieldEl.className = 'shield-card';
        shieldEl.dataset.cardId = card.instanceId;
        const img = document.createElement('img');
        img.src = CARD_BACK_URL;
        img.alt = 'Opponent shield (face down)';
        img.className = 'card-back';
        shieldEl.appendChild(img);
        opponentShieldsArea.appendChild(shieldEl);
    });

    setupCombatPhase(state);

    if (opponentDeckCounter) opponentDeckCounter.textContent = state.enemy.deckCount;
    if (opponentHealthEl) { opponentHealthEl.textContent = ""; opponentHealthEl.classList.add("hidden"); }

    // Carte in mano avversario: coperte con dorso Mana Shield
    opponentHand.innerHTML = '';
    for (let i = 0; i < (state.enemy?.hand?.length ?? 0); i++) {
        const cardEl = document.createElement('div');
        cardEl.className = 'card card-in-hand';
        const img = document.createElement('img');
        img.src = CARD_BACK_URL;
        img.alt = 'Opponent card (face down)';
        img.className = 'card-back';
        cardEl.appendChild(img);
        opponentHand.appendChild(cardEl);
    }

    // Broken shield modal: shown to the defender when they must resolve a broken shield
    if (state.you?.pendingBrokenShield) {
        // Il difensore sceglie i bersagli tra le creature del giocatore attivo (giocatore in attacco).
        showBrokenShieldModal(state.you.pendingBrokenShield, state.enemy?.field ?? []);
    } else {
        hideBrokenShieldModal();
    }

    // Removal targeting: annulla se non è il nostro turno; altrimenti riattacca listener alle creature avversarie
    if (!isMyTurn && pendingRemovalTargeting) cancelRemovalTargeting();
    if (pendingRemovalTargeting) {
        setupOpponentCreaturesForRemovalTargeting();
        showRemovalTargetingBanner();
    } else {
        hideRemovalTargetingBanner();
    }

    // Scelta bloccante: il difensore deve scegliere una creatura stappata con cui bloccare o passare
    if (state.you?.pendingBlockerChoice) {
        const isDirectAttack = state.you.pendingBlockerChoice.type === "direct";
        const bannerText = document.getElementById("blocker-choice-text");
        if (bannerText) {
            bannerText.textContent = isDirectAttack
                ? "An attacker is targeting you directly. Choose an untapped creature to block, or pass."
                : "An attacker is targeting one of your shields. Choose an untapped creature to block, or pass.";
        }
        showBlockerChoiceBanner();
        setupPlayerCreaturesForBlockerChoice(state);
    } else {
        hideBlockerChoiceBanner();
    }
    if (state.you?.waitingForBlocker) {
        showWaitingForBlockerBanner();
    } else {
        hideWaitingForBlockerBanner();
    }

    // Giocatore attivo in attesa che il difensore risolva uno scudo rotto
    const waitingForBrokenShieldBanner = document.getElementById("waiting-for-broken-shield-banner");
    if (waitingForBrokenShieldBanner) {
        if (state.you?.waitingForBrokenShield) {
            waitingForBrokenShieldBanner.classList.remove("hidden");
        } else {
            waitingForBrokenShieldBanner.classList.add("hidden");
        }
    }

    // Forced discard banners (hand size limit at end of turn)
    const handDiscardBanner = document.getElementById("hand-discard-banner");
    const handDiscardText = document.getElementById("hand-discard-text");
    const waitingForDiscardBanner = document.getElementById("waiting-for-discard-banner");

    if (handDiscardBanner && handDiscardText) {
        if (pendingDiscardState && isMyTurn) {
            const handLimit = pendingDiscardState.handLimit ?? 7;
            const extra = pendingDiscardState.extraCards ??
                Math.max(0, (state.you?.hand?.length ?? 0) - handLimit);
            const cardsWord = extra === 1 ? "card" : "cards";
            handDiscardText.textContent =
                `You have more than ${handLimit} cards in hand. ` +
                `Discard ${extra} ${cardsWord} to end your turn. ` +
                `Click cards in your hand to discard them.`;
            handDiscardBanner.classList.remove("hidden");
        } else {
            handDiscardBanner.classList.add("hidden");
        }
    }

    if (waitingForDiscardBanner) {
        if (waitingForDiscardState) {
            waitingForDiscardBanner.classList.remove("hidden");
        } else {
            waitingForDiscardBanner.classList.add("hidden");
        }
    }
}

// =====================
// DISCARD PILES (graveyard): top card + popup
// =====================
function updateDiscardPiles(state) {
    const playerStackEl = document.querySelector('#player-discard-pile .discard-pile-stack');
    const opponentStackEl = document.querySelector('#opponent-discard-pile .discard-pile-stack');
    const playerCountEl = document.getElementById('player-discard-count');
    const opponentCountEl = document.getElementById('opponent-discard-count');

    const playerGraveyard = state.you?.graveyard || [];
    const enemyGraveyard = state.enemy?.graveyard || null;
    const enemyCount = state.enemy?.graveyardCount ?? (enemyGraveyard ? enemyGraveyard.length : 0);

    if (playerCountEl) playerCountEl.textContent = playerGraveyard.length;
    if (opponentCountEl) opponentCountEl.textContent = enemyCount;

    if (playerStackEl) {
        const existingImg = playerStackEl.querySelector('.discard-pile-top-image');
        if (existingImg) existingImg.remove();
        playerStackEl.classList.remove('filled');
        const topCard = playerGraveyard[playerGraveyard.length - 1];
        if (topCard) {
            const img = document.createElement('img');
            img.src = topCard.image || CARD_BACK_URL;
            img.alt = topCard.name || 'Top discarded card';
            img.className = 'discard-pile-top-image';
            playerStackEl.appendChild(img);
            playerStackEl.classList.add('filled');
        }
    }

    if (opponentStackEl) {
        const existingImg = opponentStackEl.querySelector('.discard-pile-top-image');
        if (existingImg) existingImg.remove();
        opponentStackEl.classList.remove('filled');
        const topEnemyCard = enemyGraveyard && enemyGraveyard[enemyGraveyard.length - 1];
        if (topEnemyCard) {
            const img = document.createElement('img');
            img.src = topEnemyCard.image || CARD_BACK_URL;
            img.alt = topEnemyCard.name || 'Top discarded card';
            img.className = 'discard-pile-top-image';
            opponentStackEl.appendChild(img);
            opponentStackEl.classList.add('filled');
        }
    }
}

// =====================
// COMBAT: select attacker, target shield, arrow
// =====================
function hideAttackArrow() {
    const overlay = document.getElementById("attack-arrow-overlay");
    if (overlay) overlay.classList.add("hidden");
}

function updateAttackArrow(fromEl, toEl) {
    const overlay = document.getElementById("attack-arrow-overlay");
    const line = document.getElementById("attack-arrow-line");
    if (!overlay || !line) return;
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    const x1 = r1.left + r1.width / 2;
    const y1 = r1.top + r1.height / 2;
    const x2 = r2.left + r2.width / 2;
    const y2 = r2.top + r2.height / 2;
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);
    overlay.classList.remove("hidden");
}

function setupCombatPhase(state) {
    const phase = state?.phase || "";
    const isMyTurn = state?.turn === state?.you?.youAre;
    const inCombat = phase === "combat" && isMyTurn;

    const arrowOverlay = document.getElementById("attack-arrow-overlay");
    if (arrowOverlay && !inCombat) arrowOverlay.classList.add("hidden");

    if (!inCombat) {
        playerBattlefield.querySelectorAll(".card-attacker-selected").forEach(el => el.classList.remove("card-attacker-selected"));
        opponentShieldsArea.querySelectorAll(".opponent-shield-targetable").forEach(el => el.classList.remove("opponent-shield-targetable"));
        const oppProfile = document.getElementById("opponent-profile");
        if (oppProfile) {
            oppProfile.classList.remove("opponent-direct-attack-target");
            oppProfile.style.cursor = "";
            oppProfile.onclick = null;
        }
        return;
    }

    const myFieldCards = playerBattlefield.querySelectorAll(".card[data-instance-id]");
    const opponentShields = opponentShieldsArea.querySelectorAll(".shield-card");
    const opponentProfileEl = document.getElementById("opponent-profile");
    const updateShieldsTargetable = () => {
        opponentShields.forEach(shieldEl => {
            if (selectedAttackerInstanceId) {
                shieldEl.classList.add("opponent-shield-targetable");
                shieldEl.style.cursor = "pointer";
            } else {
                shieldEl.classList.remove("opponent-shield-targetable");
                shieldEl.style.cursor = "";
            }
        });
        // Direct attack on player (avatar) only when opponent has no shields left
        const opponentHasNoShields = (state.enemy?.shields?.length ?? 0) === 0;
        if (opponentProfileEl) {
            if (selectedAttackerInstanceId && opponentHasNoShields) {
                opponentProfileEl.classList.add("opponent-direct-attack-target");
                opponentProfileEl.style.cursor = "pointer";
                opponentProfileEl.onclick = () => {
                    if (!matchId || !selectedAttackerInstanceId) return;
                    attackWithSelected([selectedAttackerInstanceId]);
                    selectedAttackerInstanceId = null;
                    playerBattlefield.querySelectorAll(".card-attacker-selected").forEach(c => c.classList.remove("card-attacker-selected"));
                    updateShieldsTargetable();
                    hideAttackArrow();
                };
            } else {
                opponentProfileEl.classList.remove("opponent-direct-attack-target");
                opponentProfileEl.style.cursor = "";
                opponentProfileEl.onclick = null;
            }
        }
    };
    opponentShields.forEach(shieldEl => {
        const targetShieldId = shieldEl.dataset.cardId;
        shieldEl.onclick = () => {
            if (!selectedAttackerInstanceId || !matchId || !targetShieldId) return;
            socket.emit("attackShield", {
                matchId,
                attackerInstanceId: String(selectedAttackerInstanceId),
                targetShieldInstanceId: String(targetShieldId)
            });
            selectedAttackerInstanceId = null;
            playerBattlefield.querySelectorAll(".card-attacker-selected").forEach(c => c.classList.remove("card-attacker-selected"));
            updateShieldsTargetable();
            hideAttackArrow();
        };
        shieldEl.onmouseenter = () => {
            if (!selectedAttackerInstanceId) return;
            const attackerEl = playerBattlefield.querySelector(`.card[data-instance-id="${selectedAttackerInstanceId}"]`);
            if (attackerEl) updateAttackArrow(attackerEl, shieldEl);
        };
        shieldEl.onmouseleave = () => hideAttackArrow();
    });
    myFieldCards.forEach(cardEl => {
        const instanceId = cardEl.getAttribute("data-instance-id") || cardEl.dataset.instanceId;
        const card = state.you?.field?.find(c => String(c.instanceId) === String(instanceId));
        // Può attaccare solo se NON è tappata e non ha summoning sickness (a meno che non abbia Agility)
        const canAttack = card && !card.tapped && (!card.summoningSickness || hasAgility(card));
        if (!canAttack) return;
        cardEl.classList.remove("card-attacker-selected");
        cardEl.style.cursor = "pointer";
        cardEl.onclick = (e) => {
            e.stopPropagation();
            if (String(selectedAttackerInstanceId) === String(instanceId)) {
                selectedAttackerInstanceId = null;
                cardEl.classList.remove("card-attacker-selected");
                hideAttackArrow();
            } else {
                selectedAttackerInstanceId = instanceId;
                myFieldCards.forEach(c => c.classList.remove("card-attacker-selected"));
                cardEl.classList.add("card-attacker-selected");
                hideAttackArrow();
            }
            updateShieldsTargetable();
        };
    });
    updateShieldsTargetable();
}

// =====================
// SCELTA BLOCCANTE (difensore: sceglie una creatura con cui bloccare o passa)
// =====================
function showBlockerChoiceBanner() {
    const banner = document.getElementById("blocker-choice-banner");
    if (banner) banner.classList.remove("hidden");
}

function hideBlockerChoiceBanner() {
    const banner = document.getElementById("blocker-choice-banner");
    if (banner) banner.classList.add("hidden");
    if (playerBattlefield) {
        // Only clean up blocker-specific handlers; keep combat attacker selection intact.
        playerBattlefield.querySelectorAll(".card.blocker-selectable").forEach(el => {
            el.classList.remove("blocker-selectable", "blocker-selected");
            el.onclick = null;
            el.style.cursor = "";
        });
    }
}

function setupPlayerCreaturesForBlockerChoice(state) {
    if (!matchId || !playerBattlefield) return;
    const myField = state?.you?.field ?? [];
    const myFieldCards = playerBattlefield.querySelectorAll(".card[data-instance-id]");
    const passBtn = document.getElementById("blocker-choice-pass-btn");
    if (passBtn) {
        passBtn.onclick = () => {
            socket.emit("chooseBlocker", { matchId, blockerInstanceId: null });
        };
    }
    myFieldCards.forEach(cardEl => {
        const instanceId = cardEl.dataset.instanceId;
        const creature = myField.find((c) => String(c.instanceId) === String(instanceId));
        // Solo le creature stappate possono bloccare
        if (!creature || creature.tapped) {
            cardEl.classList.remove("blocker-selectable", "blocker-selected");
            cardEl.style.cursor = "";
            cardEl.onclick = null;
            return;
        }
        cardEl.classList.add("blocker-selectable");
        cardEl.style.cursor = "pointer";
        cardEl.onclick = (e) => {
            e.stopPropagation();
            socket.emit("chooseBlocker", { matchId, blockerInstanceId: instanceId });
        };
    });
}

function showWaitingForBlockerBanner() {
    const banner = document.getElementById("waiting-for-blocker-banner");
    if (banner) banner.classList.remove("hidden");
}

function hideWaitingForBlockerBanner() {
    const banner = document.getElementById("waiting-for-blocker-banner");
    if (banner) banner.classList.add("hidden");
}

// =====================
// MODAL SCUDO ROTTO (difensore: gioca gratis o aggiungi alla mano)
// =====================
let brokenShieldSelectedTargets = [];

function showBrokenShieldModal(pending, attackerField) {
    const overlay = document.getElementById("broken-shield-overlay");
    const banner = document.getElementById("broken-shield-banner");
    const cardContainer = document.getElementById("broken-shield-card-container");
    const targetsWrap = document.getElementById("broken-shield-targets");
    const targetList = document.getElementById("broken-shield-target-list");
    const playBtn = document.getElementById("broken-shield-play-btn");
    const handBtn = document.getElementById("broken-shield-hand-btn");

    if (!overlay || !banner || !cardContainer || !playBtn || !handBtn) return;

    const card = pending?.card;
    const canPlayForFree = pending?.canPlayForFree === true;
    const needsTargets = canPlayForFree && card && ["single-removals", "double-removals"].includes(card.type);
    const isDoubleRemoval = card?.type === "double-removals";
    const requiredTargetCount = isDoubleRemoval ? 2 : 1; // double = "up to 2" (0–2), single = exactly 1
    const maxTargetCount = isDoubleRemoval ? 2 : 1;

    cardContainer.innerHTML = "";
    if (card) {
        const cardEl = createCardElement(card, false, false);
        cardEl.classList.add("broken-shield-preview-card");
        cardContainer.appendChild(cardEl);
    }

    brokenShieldSelectedTargets = [];
    if (targetsWrap) targetsWrap.classList.add("hidden");
    if (targetList) targetList.innerHTML = "";

    // Se la carta scudo è un removal, il difensore deve poter scegliere
    // come bersaglio una o due creature del giocatore attivo (attackerField).
    if (needsTargets && attackerField && attackerField.length > 0) {
        if (targetsWrap) targetsWrap.classList.remove("hidden");
        const label = document.querySelector(".broken-shield-target-label");
        if (label) label.textContent = isDoubleRemoval
            ? "Select 1 or 2 opponent creatures to target:"
            : "Select 1 opponent creature to target:";
        targetList.innerHTML = "";
        attackerField.forEach(c => {
            const wrap = document.createElement("div");
            wrap.className = "broken-shield-target-item";
            const cardEl = createCardElement(c, false, false);
            cardEl.dataset.instanceId = c.instanceId;
            cardEl.classList.add("broken-shield-target-card");
            // Il click deve essere sul contenitore, non sulla carta,
            // perché la classe .broken-shield-target-card ha pointer-events: none.
            wrap.onclick = () => {
                const idx = brokenShieldSelectedTargets.indexOf(c.instanceId);
                if (idx >= 0) {
                    brokenShieldSelectedTargets.splice(idx, 1);
                    wrap.classList.remove("selected");
                } else if (brokenShieldSelectedTargets.length < maxTargetCount) {
                    brokenShieldSelectedTargets.push(c.instanceId);
                    wrap.classList.add("selected");
                }
            };
            wrap.appendChild(cardEl);
            targetList.appendChild(wrap);
        });
    }

    playBtn.style.display = canPlayForFree ? "" : "none";
    playBtn.onclick = () => {
        if (!matchId) return;
        if (canPlayForFree) {
            const n = (brokenShieldSelectedTargets || []).length;
            if (needsTargets) {
                if (isDoubleRemoval && (n < 1 || n > 2)) {
                    alert("Select 1 or 2 opponent creatures.");
                    return;
                }
                if (!isDoubleRemoval && n !== 1) {
                    alert("Select 1 opponent creature.");
                    return;
                }
            }
            // Bersagliamo le creature del giocatore attivo (avversario del difensore).
            // Senza owner:"self" il backend applicherà il danno alle creature nemiche.
            const targets = (brokenShieldSelectedTargets || []).map(id => ({ id, instanceId: id }));
            socket.emit("resolveBrokenShield", { matchId, choice: "play", targets });
        }
        hideBrokenShieldModal();
    };

    handBtn.onclick = () => {
        if (!matchId) return;
        socket.emit("resolveBrokenShield", { matchId, choice: "addToHand" });
        hideBrokenShieldModal();
    };

    overlay.classList.remove("hidden");
    banner.classList.remove("hidden");
}

function hideBrokenShieldModal() {
    const overlay = document.getElementById("broken-shield-overlay");
    const banner = document.getElementById("broken-shield-banner");
    if (overlay) overlay.classList.add("hidden");
    if (banner) banner.classList.add("hidden");
}

// =====================
// CREA ELEMENTO CARTA
// =====================
function createCardElement(card, clickable = false, hidden = false, manaPhaseSacrifice = false, responseCounter = false) {
    const cardEl = document.createElement('div');
    // Base class per tutte le carte
    let baseClass = 'card';
    if (clickable) {
        baseClass += ' clickable card-in-hand';
    }
    cardEl.className = baseClass;
    // Se la carta è tappata (stato fornito dal server), aggiungi una classe
    // che la farà ruotare di 90° sul campo di battaglia.
    if (!clickable && card.tapped) {
        cardEl.classList.add('card-tapped');
    }
    if (manaPhaseSacrifice) cardEl.classList.add('convertible-to-mana');
    cardEl.dataset.instanceId = card.instanceId;

    if (hidden) {
        // carte avversario coperte
        cardEl.innerHTML = `<img src="${CARD_BACK_URL}" alt="Opponent card" class="card-back">`;
    } else {
        cardEl.style.backgroundImage = card.background ? `url(${card.background})` : '';
        // SECURITY: Using innerHTML with card fields can enable XSS if card data is not sanitized.
        // Prefer DOM node creation + textContent, or sanitize on the server.
        cardEl.innerHTML = `
            <div class='cardContent'>
                <h3 class='cardTitle'>${card.name}</h3>
                <img class="cardImage" src="${card.image || ''}" alt="${card.name}" />
                <p class='cardDescription'>${card.effect || ''}</p>
                <div class='cardAttributes'>
                    <p>${card.power || ''}</p>
                    <p>${card.life || ''}</p>
                </div>
            </div>
        `;
        if (clickable) {
            if (responseCounter) {
                cardEl.addEventListener('click', () => playCounter(card.instanceId));
            } else if (manaPhaseSacrifice) {
                cardEl.addEventListener('click', () => sacrificeCardForManaWithAnimation(cardEl));
            } else if (card.type === 'single-removals' || card.type === 'double-removals') {
                cardEl.addEventListener('click', () => startRemovalTargeting(card));
                cardEl.draggable = false;
            } else {
                cardEl.addEventListener('click', () => playCard(cardEl));
                cardEl.draggable = true;
                cardEl.addEventListener('dragstart', (e) => {
                    e.dataTransfer.setData('text/plain', card.instanceId);
                    e.dataTransfer.effectAllowed = 'move';
                    cardEl.classList.add('dragging');
                });
                cardEl.addEventListener('dragend', () => cardEl.classList.remove('dragging'));
            }
        }
    }

    return cardEl;
}

// =====================
// FORCED DISCARD (hand size limit at end of turn)
// =====================
function discardCardFromHand(instanceId) {
    if (!instanceId || !matchId) return;
    socket.emit("discardFromHand", { matchId, instanceId });
}

function setupHandForForcedDiscard() {
    if (!playerHand) return;
    const cards = playerHand.querySelectorAll('.card');
    cards.forEach((cardEl) => {
        const instanceId = cardEl.dataset.instanceId;
        if (!instanceId) return;

        const cloned = cardEl.cloneNode(true);
        cloned.classList.add('forced-discard-card');
        cloned.draggable = false;
        cloned.onclick = (e) => {
            e.stopPropagation();
            discardCardFromHand(instanceId);
        };

        cardEl.replaceWith(cloned);
    });
}

function sacrificeCardForManaWithAnimation(cardEl) {
    const instanceId = cardEl?.dataset?.instanceId;
    if (!instanceId || !matchId) return;
    cardEl.classList.add('sacrificing-for-mana');
    const duration = 500;
    setTimeout(() => {
        socket.emit('sacrificeCardForMana', { matchId, instanceId });
    }, duration);
}

// =====================
// GIOCA CARTA (click o drop in campo)
// =====================
function playCard(cardElementOrInstanceId, targets = []) {
    const instanceId = typeof cardElementOrInstanceId === 'string'
        ? cardElementOrInstanceId
        : cardElementOrInstanceId?.dataset?.instanceId;
    if (!instanceId || !matchId) return;
    // SECURITY: server must validate turn, mana, costs, targets, and card ownership.
    socket.emit("playCard", { matchId, instanceId, targets: targets || [] });
}

// =====================
// CONTROBATTI (nel turno avversario, con mana accumulato)
// =====================
function playCounter(instanceId) {
    if (!instanceId || !matchId) return;
    // SECURITY: server must validate counter timing, mana, and stack state.
    socket.emit("playCounter", { matchId, instanceId });
}

// =====================
// REMOVAL / DOUBLE-REMOVAL: selezione bersaglio (clicca una creatura avversaria)
// =====================
function startRemovalTargeting(card) {
    if (!lastMatchState || !matchId) return;
    const enemyField = lastMatchState.enemy?.field ?? [];
    const isDoubleRemoval = card.type === 'double-removals';
    if (enemyField.length < 1) {
        alert("The opponent has no creatures to target.");
        return;
    }
    pendingRemovalTargeting = { instanceId: card.instanceId, type: card.type, selectedTargets: [] };
    setupOpponentCreaturesForRemovalTargeting();
    showRemovalTargetingBanner();
}

function setupOpponentCreaturesForRemovalTargeting() {
    if (!pendingRemovalTargeting || !opponentBattlefield) return;
    const isDoubleRemoval = pendingRemovalTargeting.type === 'double-removals';
    const maxTargets = isDoubleRemoval ? 2 : 1;
    const children = opponentBattlefield.querySelectorAll('.card[data-instance-id]');
    children.forEach(el => {
        el.classList.add('removal-targetable');
        el.style.cursor = 'pointer';
        const instanceId = el.dataset.instanceId;
        el.onclick = (e) => {
            e.stopPropagation();
            if (!pendingRemovalTargeting) return;
            if (pendingRemovalTargeting.selectedTargets.includes(instanceId)) {
                pendingRemovalTargeting.selectedTargets = pendingRemovalTargeting.selectedTargets.filter(id => id !== instanceId);
                el.classList.remove('removal-target-selected');
            } else if (pendingRemovalTargeting.selectedTargets.length < maxTargets) {
                pendingRemovalTargeting.selectedTargets.push(instanceId);
                el.classList.add('removal-target-selected');
            }
            // Entrambe removal e double-removal richiedono Conferma (non si può giocare con 0 bersagli)
        };
    });
}

function showRemovalTargetingBanner() {
    const banner = document.getElementById('removal-targeting-banner');
    const textEl = document.getElementById('removal-targeting-text');
    const cancelBtn = document.getElementById('removal-targeting-cancel-btn');
    const confirmBtn = document.getElementById('removal-targeting-confirm-btn');
    if (!banner || !textEl) return;
    const isDoubleRemoval = pendingRemovalTargeting?.type === 'double-removals';
    textEl.textContent = isDoubleRemoval
        ? "Select 1 or 2 opponent creatures to target (then Confirm)"
        : "Select 1 opponent creature to target (then Confirm)";
    banner.classList.remove('hidden');
    if (confirmBtn) {
        confirmBtn.classList.remove('hidden');
        confirmBtn.onclick = confirmRemovalTargeting;
    }
    if (cancelBtn) cancelBtn.onclick = cancelRemovalTargeting;
}

function confirmRemovalTargeting() {
    if (!pendingRemovalTargeting || !matchId) return;
    const selected = pendingRemovalTargeting.selectedTargets || [];
    const isDoubleRemoval = pendingRemovalTargeting.type === 'double-removals';
    const minTargets = 1;
    const maxTargets = isDoubleRemoval ? 2 : 1;
    if (selected.length < minTargets || selected.length > maxTargets) {
        alert(isDoubleRemoval
            ? "Select 1 or 2 opponent creatures (you cannot play with 0 targets)."
            : "Select 1 opponent creature (you cannot play with 0 targets).");
        return;
    }
    const targets = selected.map(id => ({ id, instanceId: id }));
    socket.emit('playCard', { matchId, instanceId: pendingRemovalTargeting.instanceId, targets });
    cancelRemovalTargeting();
}

function hideRemovalTargetingBanner() {
    const banner = document.getElementById('removal-targeting-banner');
    if (banner) banner.classList.add('hidden');
}

function cancelRemovalTargeting() {
    pendingRemovalTargeting = null;
    hideRemovalTargetingBanner();
    if (opponentBattlefield) {
        const children = opponentBattlefield.querySelectorAll('.card');
        children.forEach(el => {
            el.classList.remove('removal-targetable', 'removal-target-selected');
            el.onclick = null;
            el.style.cursor = '';
        });
    }
}

// Zona campo giocatore: drop per giocare la carta (centrata sopra gli scudi)
function setupBattlefieldDropZone() {
    if (!playerBattlefield) return;
    playerBattlefield.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        playerBattlefield.classList.add('drop-target');
    });
    playerBattlefield.addEventListener('dragleave', () => {
        playerBattlefield.classList.remove('drop-target');
    });
    playerBattlefield.addEventListener('drop', (e) => {
        e.preventDefault();
        playerBattlefield.classList.remove('drop-target');
        const instanceId = e.dataTransfer.getData('text/plain');
        if (instanceId) playCard(instanceId);
    });
}
setupBattlefieldDropZone();

// =====================
// ATTACCO
// =====================
function attackWithSelected(attackersInstanceIds) {
    socket.emit("attack", { matchId, attackers: attackersInstanceIds });
}

// =====================
// EXIT MATCH
// =====================
document.getElementById('exit-match-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to leave the match?')) {
        window.location.href = 'MainPage.html';
    }
});

// =====================
// POPUP VISUALIZZAZIONE DISCARD PILES
// =====================
function openDiscardBanner(isPlayer) {
    if (!lastMatchState) return;
    const overlay = document.getElementById('discard-overlay');
    const banner = document.getElementById('discard-banner');
    const titleEl = document.getElementById('discard-title');
    const container = document.getElementById('discard-cards-container');
    if (!overlay || !banner || !titleEl || !container) return;

    container.innerHTML = '';

    const pile = isPlayer
        ? (lastMatchState.you?.graveyard || [])
        : (lastMatchState.enemy?.graveyard || []);

    titleEl.textContent = isPlayer ? 'Your discard pile' : "Opponent's discard pile";

    if (!pile || pile.length === 0) {
        const msg = document.createElement('p');
        msg.className = 'discard-empty-text';
        msg.textContent = 'The discard pile is currently empty.';
        container.appendChild(msg);
    } else {
        // Mostra carte dalla più recente (in cima) alla più vecchia
        const cardsToRender = [...pile].reverse();
        cardsToRender.forEach(card => {
            const cardEl = createCardElement(card, false, false);
            cardEl.classList.add('discard-banner-card');
            container.appendChild(cardEl);
        });
    }

    overlay.classList.remove('hidden');
    banner.classList.remove('hidden');
}

function closeDiscardBanner() {
    const overlay = document.getElementById('discard-overlay');
    const banner = document.getElementById('discard-banner');
    if (overlay) overlay.classList.add('hidden');
    if (banner) banner.classList.add('hidden');
}

// =====================
// START MUSICA
// =====================
const music = document.getElementById("bg-music");
const savedMusicVolume = localStorage.getItem('musicVolume');
music.volume = savedMusicVolume !== null ? savedMusicVolume / 100 : 0.35;
music.play();

// =====================
// SETTINGS / VOLUME
// =====================
// Qui puoi riusare il codice già presente in GamePage.js originaleconst music = document.getElementById("bg-music");



// =====================
// SETTINGS BANNER
// =====================
function openSettingsBanner() {
    const overlay = document.getElementById('settings-overlay');
    const banner = document.getElementById('settings-banner');
    if (overlay) overlay.classList.remove('hidden');
    if (banner) banner.classList.remove('hidden');
    const musicVolumeSlider = document.getElementById('music-volume');
    const musicVolumeValue = document.getElementById('music-volume-value');
    const sfxVolumeSlider = document.getElementById('sfx-volume');
    const sfxVolumeValue = document.getElementById('sfx-volume-value');
    if (musicVolumeSlider && musicVolumeValue) {
        const v = Math.round(music.volume * 100);
        musicVolumeSlider.value = v;
        musicVolumeValue.textContent = v + '%';
    }
    if (sfxVolumeSlider && sfxVolumeValue) {
        const sv = localStorage.getItem('sfxVolume') || 50;
        sfxVolumeSlider.value = sv;
        sfxVolumeValue.textContent = sv + '%';
    }
}

function closeSettingsBanner() {
    const overlay = document.getElementById('settings-overlay');
    const banner = document.getElementById('settings-banner');
    if (overlay) overlay.classList.add('hidden');
    if (banner) banner.classList.add('hidden');
}

document.getElementById('settings-btn').addEventListener('click', openSettingsBanner);
document.getElementById('close-settings-btn').addEventListener('click', closeSettingsBanner);
document.getElementById('settings-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'settings-overlay') closeSettingsBanner();
});
function attackWithSelected(cardsInstanceIds) {
    socket.emit("attack", {
        matchId,
        attackers: cardsInstanceIds
    });
}

const musicVolumeSlider = document.getElementById('music-volume');
const musicVolumeValue = document.getElementById('music-volume-value');
const sfxVolumeSlider = document.getElementById('sfx-volume');
const sfxVolumeValue = document.getElementById('sfx-volume-value');

if (musicVolumeSlider) {
    musicVolumeSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        music.volume = v / 100;
        if (musicVolumeValue) musicVolumeValue.textContent = v + '%';
    });
}


document.getElementById('settings-action-btn').addEventListener('click', () => {
    if (musicVolumeSlider) localStorage.setItem('musicVolume', musicVolumeSlider.value);
    if (sfxVolumeSlider) localStorage.setItem('sfxVolume', sfxVolumeSlider.value);
    alert('Impostazioni salvate!');
});

document.getElementById('reset-settings-btn').addEventListener('click', () => {
    if (confirm('Ripristinare le impostazioni predefinite?')) {
        if (musicVolumeSlider) { musicVolumeSlider.value = 35; music.volume = 0.35; }
        if (musicVolumeValue) musicVolumeValue.textContent = '35%';
        if (sfxVolumeSlider) sfxVolumeSlider.value = 50;
        if (sfxVolumeValue) sfxVolumeValue.textContent = '50%';
        localStorage.removeItem('musicVolume');
        localStorage.removeItem('sfxVolume');
        alert('Impostazioni ripristinate.');
    }
});

// Eventi per popup discard
const discardOverlayEl = document.getElementById('discard-overlay');
const discardCloseBtn = document.getElementById('discard-close-btn');

if (playerDiscardPileEl) {
    playerDiscardPileEl.addEventListener('click', () => openDiscardBanner(true));
}

if (opponentDiscardPileEl) {
    opponentDiscardPileEl.addEventListener('click', () => openDiscardBanner(false));
}

if (discardOverlayEl) {
    discardOverlayEl.addEventListener('click', (e) => {
        if (e.target.id === 'discard-overlay') {
            closeDiscardBanner();
        }
    });
}

if (discardCloseBtn) {
    discardCloseBtn.addEventListener('click', closeDiscardBanner);
}

document.getElementById('logout-btn').addEventListener('click', async () => {
    const user = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
    if (user && user.username) {
        try {
            await fetch('http://localhost:3000/api/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: user.username })
            });
        } catch (_) {}
    }
    sessionStorage.removeItem('manaShieldUser');
    sessionStorage.removeItem('manaShieldSessionId');
    window.location.href = 'index.html';
});
// =====================
// ANIMATE SHUFFLE VISIVO
// =====================
function animateShuffleDeck() {
    return new Promise((resolve) => {
        const deckImg = playerDeckCounter.parentElement.querySelector("img");
        if (!deckImg) return resolve();

        let times = 6;
        deckImg.classList.add("shuffling");
        const interval = setInterval(() => {
            deckImg.classList.toggle("shuffling");
            times--;
            if (times <= 0) {
                clearInterval(interval);
                deckImg.classList.remove("shuffling");
                resolve();
            }
        }, 300);
    });
}

// =====================
// CHIEDI AL SERVER DI INIZIARE IL MATCH
// =====================
async function startMatch() {
    if (!matchId) return;
    // SECURITY: deck load/shuffle/draw should be server-side to prevent client tampering.
    loadDeck(); // Carica il mazzo (puoi anche farlo prima se vuoi)
    // Shuffle visivo prima di ricevere la mano
    await animateShuffleDeck();
    drawFiveCards();
    // Il server invia mano iniziale e scudi
    socket.emit("startMatch", { matchId, userId: currentUser.userId });
}

// =====================
// RENDER CARTE SCUDI
// =====================
function renderShields(shields, isPlayer = true) {
    const area = isPlayer ? playerShieldsArea : opponentShieldsArea;
    area.innerHTML = '';
    shields.forEach((card, index) => {
        const shieldEl = document.createElement('div');
        shieldEl.className = 'shield-card';
        shieldEl.dataset.cardId = card.instanceId || index;

        const img = document.createElement('img');
        img.src = CARD_BACK_URL;
        img.alt = 'Shield (face down)';
        img.className = 'card-back';
        shieldEl.appendChild(img);

        area.appendChild(shieldEl);
    });
}

// Import dei dati (JSON che mi hai fornito)
// SECURITY: loading decks client-side allows cheating (deck swaps).
// This should be fetched and validated server-side per user/match.
async function loadDeck() {
  const deckId = localStorage.getItem("selectedDeckId") || localStorage.getItem("factionId") || "1";
  const res = await fetch("http://localhost:3000/decks/" + encodeURIComponent(deckId));
  const data = await res.json();
  // API può restituire { deck: [...] } o array di { ...card, quantity }
  let flat = Array.isArray(data) ? data : (data.deck || []);
  const expanded = [];
  for (const item of flat) {
    const q = item.quantity != null ? item.quantity : 1;
    const card = { ...item };
    delete card.quantity;
    for (let i = 0; i < q; i++) expanded.push({ ...card });
  }
  deck = expanded.length > 0 ? shuffle(expanded) : [];
  const deckCountEl = document.getElementById("deckCount");
  if (deckCountEl) deckCountEl.textContent = deck.length;
}// Assicurati che il path sia corretto

// Funzione per mischiare un array
// SECURITY: shuffling client-side allows manipulation of draw order.
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Inizializza il mazzo 1



// Stato del gioco
let hand = [];
let shields = [];

// Funzione per pescare 5 carte
// SECURITY: drawing cards client-side allows manipulation of starting hand/shields.
function drawFiveCards() {
  if (deck.length < 5) {
    console.log("Non ci sono abbastanza carte nel mazzo!");
    return;
  }

  const drawn = deck.slice(0, 5);
  deck = deck.slice(5);

  hand = drawn;
  shields = drawn; // Le stesse diventano scudi

  console.log("Hai pescato le seguenti carte:");
  hand.forEach(card => console.log(`- ${card.name}`));

  console.log("Le stesse carte sono diventate scudi:");
  shields.forEach(card => console.log(`- ${card.name}`));

  console.log(`Carte rimanenti nel mazzo: ${deck.length}`);
}

// Esempio di uso

