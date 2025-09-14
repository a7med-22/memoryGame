class MemoryGame {
  constructor() {
    this.gameState = {
      cards: [],
      flippedCards: [],
      matchedPairs: 0,
      moves: 0,
      timeLeft: 300, // 5 minutes
      timerInterval: null,
      gameStarted: false,
      gameEnded: false,
    };

    this.symbols = ["🎯", "🎨", "🎭", "🎪", "🎸", "🎲", "🎈", "🎁"];
    this.perfectMoves = 8; // Minimum possible moves

    this.initializeGame();
  }

  initializeGame() {
    this.createCards();
    this.renderBoard();
    this.updateDisplay();
  }

  createCards() {
    // Create pairs and shuffle
    const cardPairs = [...this.symbols, ...this.symbols];
    const shuffled = this.shuffleArray(cardPairs);

    this.gameState.cards = shuffled.map((symbol, index) => ({
      id: index,
      symbol: symbol,
      flipped: false,
      matched: false,
    }));
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  renderBoard() {
    const board = document.getElementById("gameBoard");
    board.innerHTML = "";

    this.gameState.cards.forEach((card) => {
      const cardElement = document.createElement("div");
      cardElement.className = "card";
      cardElement.onclick = () => this.flipCard(card.id);

      if (card.matched) {
        cardElement.classList.add("matched");
        cardElement.textContent = card.symbol;
      } else if (card.flipped) {
        cardElement.classList.add("flipped");
        cardElement.textContent = card.symbol;
      } else {
        cardElement.classList.add("hidden");
        cardElement.innerHTML = '<span style="opacity: 0.6;">?</span>';
      }

      board.appendChild(cardElement);
    });
  }

  flipCard(cardId) {
    if (this.gameState.gameEnded || this.gameState.flippedCards.length >= 2) {
      return;
    }

    const card = this.gameState.cards[cardId];
    if (card.flipped || card.matched) return;

    // Start timer on first move
    if (!this.gameState.gameStarted) {
      this.startTimer();
      this.gameState.gameStarted = true;
    }

    card.flipped = true;
    this.gameState.flippedCards.push(card);
    this.renderBoard();

    if (this.gameState.flippedCards.length === 2) {
      this.gameState.moves++;
      this.updateDisplay();

      setTimeout(() => {
        this.checkForMatch();
      }, 1000);
    }
  }

  checkForMatch() {
    const [card1, card2] = this.gameState.flippedCards;

    if (card1.symbol === card2.symbol) {
      // Match found
      card1.matched = true;
      card2.matched = true;
      this.gameState.matchedPairs++;

      if (this.gameState.matchedPairs === 8) {
        this.endGame(true);
      }
    } else {
      // No match
      card1.flipped = false;
      card2.flipped = false;
    }

    this.gameState.flippedCards = [];
    this.renderBoard();
    this.updateDisplay();
  }

  startTimer() {
    this.gameState.timerInterval = setInterval(() => {
      this.gameState.timeLeft--;

      // Warning state when under 1 minute
      if (this.gameState.timeLeft <= 60) {
        document.getElementById("timerCard").classList.add("timer-warning");
      }

      if (this.gameState.timeLeft <= 0) {
        this.endGame(false);
      }

      this.updateDisplay();
    }, 1000);
  }

  updateDisplay() {
    document.getElementById("movesDisplay").textContent = this.gameState.moves;
    document.getElementById(
      "pairsDisplay"
    ).textContent = `${this.gameState.matchedPairs}/8`;

    const minutes = Math.floor(this.gameState.timeLeft / 60);
    const seconds = this.gameState.timeLeft % 60;
    document.getElementById("timerDisplay").textContent = `${minutes}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }

  calculateStars(moves) {
    if (moves <= this.perfectMoves) return 5;
    if (moves <= this.perfectMoves + 2) return 4;
    if (moves <= this.perfectMoves + 4) return 3;
    if (moves <= this.perfectMoves + 6) return 2;
    return 1;
  }

  endGame(won) {
    this.gameState.gameEnded = true;
    clearInterval(this.gameState.timerInterval);

    setTimeout(() => {
      this.showResultModal(won);
    }, 500);
  }

  showResultModal(won) {
    const modal = document.getElementById("gameModal");
    const title = document.getElementById("modalTitle");
    const starsContainer = document.getElementById("starsContainer");
    const scoreGrid = document.getElementById("scoreGrid");
    const ratingText = document.getElementById("ratingText");

    if (won) {
      title.textContent = "🎉 Congratulations!";
      const stars = this.calculateStars(this.gameState.moves);

      // Render stars
      starsContainer.innerHTML = "";
      for (let i = 1; i <= 5; i++) {
        const star = document.createElement("span");
        star.className = "star";

        if (i <= stars) {
          star.classList.add("filled");
          star.textContent = "⭐";
        } else {
          star.classList.add("empty");
          star.textContent = "☆";
        }

        starsContainer.appendChild(star);
      }

      // Calculate time used
      const timeUsed = 300 - this.gameState.timeLeft;
      const minutes = Math.floor(timeUsed / 60);
      const seconds = timeUsed % 60;

      // Score grid
      scoreGrid.innerHTML = `
                        <div class="score-item">
                            <div class="score-label">Perfect Moves</div>
                            <div class="score-value perfect-score">${
                              this.perfectMoves
                            }</div>
                        </div>
                        <div class="score-item">
                            <div class="score-label">Your Moves</div>
                            <div class="score-value actual-score">${
                              this.gameState.moves
                            }</div>
                        </div>
                        <div class="score-item">
                            <div class="score-label">Time Used</div>
                            <div class="score-value time-score">${minutes}:${seconds
        .toString()
        .padStart(2, "0")}</div>
                        </div>
                        <div class="score-item">
                            <div class="score-label">Efficiency</div>
                            <div class="score-value">${Math.round(
                              (this.perfectMoves / this.gameState.moves) * 100
                            )}%</div>
                        </div>
                    `;

      ratingText.textContent = `${stars} out of 5 stars!`;
    } else {
      title.textContent = "⏰ Time's Up!";

      // Empty stars
      starsContainer.innerHTML = "";
      for (let i = 1; i <= 5; i++) {
        const star = document.createElement("span");
        star.className = "star empty";
        star.textContent = "☆";
        starsContainer.appendChild(star);
      }

      scoreGrid.innerHTML = `
                        <div class="score-item">
                            <div class="score-label">Pairs Found</div>
                            <div class="score-value">${this.gameState.matchedPairs}/8</div>
                        </div>
                        <div class="score-item">
                            <div class="score-label">Moves Made</div>
                            <div class="score-value">${this.gameState.moves}</div>
                        </div>
                    `;

      ratingText.textContent = "Try again to earn stars!";
    }

    modal.style.display = "block";
  }

  reset() {
    clearInterval(this.gameState.timerInterval);
    document.getElementById("timerCard").classList.remove("timer-warning");

    this.gameState = {
      cards: [],
      flippedCards: [],
      matchedPairs: 0,
      moves: 0,
      timeLeft: 300,
      timerInterval: null,
      gameStarted: false,
      gameEnded: false,
    };

    this.initializeGame();
  }
}

// Global game instance
let game = new MemoryGame();

// Global functions for buttons
function startNewGame() {
  game.reset();
}

function resetCurrentGame() {
  if (confirm("Are you sure you want to reset the current game?")) {
    game.reset();
  }
}

function closeModalAndRestart() {
  document.getElementById("gameModal").style.display = "none";
  game.reset();
}
