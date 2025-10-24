// DOM要素の取得
const playerCardContainer = document.getElementById('player-cards');
const cpuCardContainer = document.getElementById('cpu-cards');
const communityCardContainer = document.getElementById('community-cards');
const playerChipsSpan = document.getElementById('player-chips');
const cpuChipsSpan = document.getElementById('cpu-chips');
const potAmountSpan = document.getElementById('pot-amount');
const messageP = document.getElementById('message');

// アクションボタン
const checkBtn = document.getElementById('check-btn');
const betBtn = document.getElementById('bet-btn');
const callBtn = document.getElementById('call-btn');
const foldBtn = document.getElementById('fold-btn');
const newGameBtn = document.getElementById('new-game-btn');

// カード定義
const suits = ['♥', '♦', '♣', '♠'];
const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

// ゲーム状態
let deck = [];
let playerHand = [];
let cpuHand = [];
let communityCards = [];
let playerChips = 1000;
let cpuChips = 1000;
let pot = 0;
let gameState = ''; // 'preflop', 'flop', 'turn', 'river', 'showdown'
let playerTurn = true;
let currentBet = 0; // 現在のラウンドでのベット額

// ゲーム全体の初期化
function initializeGame() {
    updateChips();
    newGameBtn.addEventListener('click', startNewHand);
    checkBtn.addEventListener('click', () => playerAction('check'));
    betBtn.addEventListener('click', () => playerAction('bet'));
    callBtn.addEventListener('click', () => playerAction('call'));
    foldBtn.addEventListener('click', () => playerAction('fold'));
    toggleActionButtons(false, false);
}

// 新しいハンドを開始
function startNewHand() {
    if (playerChips <= 0 || cpuChips <= 0) {
        messageP.textContent = "チップがありません。ゲームオーバーです。";
        newGameBtn.disabled = true;
        return;
    }

    pot = 0;
    deck = [];
    playerHand = [];
    cpuHand = [];
    communityCards = [];
    gameState = 'preflop';
    currentBet = 20; // ビッグブラインドの額
    
    playerCardContainer.innerHTML = '';
    cpuCardContainer.innerHTML = '';
    communityCardContainer.innerHTML = '';
    
    createDeck();
    shuffleDeck();
    
    dealHand(playerHand);
    dealHand(cpuHand);
    
    // プレイヤーの手札を表向きで配布 (isFlipped = true)
    displayCards(playerHand, playerCardContainer, true, 0); 
    // CPUの手札を裏向きで配布 (isFlipped = false)
    displayCards(cpuHand, cpuCardContainer, false, 500); // 0.5秒遅れ

    // ブラインドベット
    playerChips -= 10; // スモールブラインド
    cpuChips -= 20; // ビッグブラインド
    pot = 30;
    updateChips();
    
    messageP.textContent = "プリフロップ：あなたのアクションを選択してください。";
    playerTurn = true;
    toggleActionButtons(true, true); // プレイヤーのターン、ベットあり
}

// プレイヤーのアクション処理
function playerAction(action) {
    if (!playerTurn) return;
    
    const betAmount = 50; // ベット/レイズ額は50で固定

    switch (action) {
        case 'fold':
            messageP.textContent = "あなたがフォールドしました。CPUの勝ちです。";
            cpuChips += pot;
            endHand();
            return;
        
        case 'check':
            if (currentBet > 0) { // チェックできない状況
                messageP.textContent = "ベットされています。コールまたはフォールドしてください。";
                return;
            }
            messageP.textContent = "あなたがチェックしました。";
            playerTurn = false;
            toggleActionButtons(false, false);
            setTimeout(cpuTurn, 1000);
            break;

        case 'bet': // ベットまたはレイズ
            playerChips -= betAmount;
            pot += betAmount;
            currentBet = betAmount; // このラウンドのベット額を更新
            messageP.textContent = `あなたが${betAmount}ベットしました。`;
            playerTurn = false;
            toggleActionButtons(false, false);
            setTimeout(cpuTurn, 1000);
            break;
            
        case 'call':
            if (currentBet === 0) { // コールできない状況
                messageP.textContent = "ベットされていません。チェックまたはベットしてください。";
                return;
            }
            playerChips -= currentBet; // 相手のベット額にコール
            pot += currentBet;
            messageP.textContent = `あなたが${currentBet}コールしました。`;
            playerTurn = false;
            toggleActionButtons(false, false);
            // 両者のベット額が揃ったので、次のゲームステートへ
            setTimeout(advanceGameState, 1000); 
            break;
    }
    updateChips();
}

// CPUのターン（簡易AI）
function cpuTurn() {
    let cpuAction = '';
    
    if (currentBet > 0) {
        // プレイヤーからベットされている場合
        cpuAction = (Math.random() > 0.3) ? 'call' : 'fold'; // 70%でコール
    } else {
        // プレイヤーがチェックした場合
        cpuAction = (Math.random() > 0.5) ? 'bet' : 'check'; // 50%でベット
    }

    switch (cpuAction) {
        case 'fold':
            messageP.textContent = "CPUがフォールドしました。あなたの勝ちです。";
            playerChips += pot;
            endHand();
            break;
        
        case 'check':
            messageP.textContent = "CPUがチェックしました。";
            // 両者チェックなので次のステートへ
            setTimeout(advanceGameState, 1000);
            break;

        case 'bet':
            const betAmount = 50;
            cpuChips -= betAmount;
            pot += betAmount;
            currentBet = betAmount;
            messageP.textContent = "CPUが50ベットしました。あなたのアクションを選択してください。";
            playerTurn = true;
            toggleActionButtons(true, true); // プレイヤーはコール/フォールド/レイズ(Bet)
            break;

        case 'call':
            cpuChips -= currentBet;
            pot += currentBet;
            messageP.textContent = `CPUが${currentBet}コールしました。`;
            // 両者のベット額が揃ったので次のステートへ
            setTimeout(advanceGameState, 1000);
            break;
    }
    updateChips();
}

// ゲームの進行
function advanceGameState() {
    currentBet = 0; // ラウンドが変わるのでベット額リセット
    playerTurn = true; // プレイヤーからアクション
    
    switch (gameState) {
        case 'preflop':
            gameState = 'flop';
            const flopCards = [deck.pop(), deck.pop(), deck.pop()];
            communityCards.push(...flopCards);
            // フロップの3枚を表向きで「追加」表示
            displayCards(flopCards, communityCardContainer, true, 0); 
            messageP.textContent = "フロップ：あなたのアクションを選択してください。";
            toggleActionButtons(true, false); // ベットされてないのでチェック/ベット
            break;
            
        case 'flop':
            gameState = 'turn';
            const turnCard = [deck.pop()];
            communityCards.push(...turnCard);
            // ターンの1枚を表向きで「追加」表示
            displayCards(turnCard, communityCardContainer, true, 0);
            messageP.textContent = "ターン：あなたのアクションを選択してください。";
            toggleActionButtons(true, false);
            break;
            
        case 'turn':
            gameState = 'river';
            const riverCard = [deck.pop()];
            communityCards.push(...riverCard);
            // リバーの1枚を表向きで「追加」表示
            displayCards(riverCard, communityCardContainer, true, 0);
            messageP.textContent = "リバー：あなたのアクションを選択してください。";
            toggleActionButtons(true, false);
            break;
            
        case 'river':
            gameState = 'showdown';
            setTimeout(showdown, 1000);
            break;
    }
}

// --- ここからが新しい役判定ロジック ---

// 役の強さ（スコア）
const HAND_RANK = {
    ROYAL_FLUSH: 9,
    STRAIGHT_FLUSH: 8,
    FOUR_OF_A_KIND: 7,
    FULL_HOUSE: 6,
    FLUSH: 5,
    STRAIGHT: 4,
    THREE_OF_A_KIND: 3,
    TWO_PAIR: 2,
    ONE_PAIR: 1,
    HIGH_CARD: 0
};

// 役の名前
const HAND_NAME = {
    9: "ロイヤルストレートフラッシュ",
    8: "ストレートフラッシュ",
    7: "フォーカード",
    6: "フルハウス",
    5: "フラッシュ",
    4: "ストレート",
    3: "スリーカード",
    2: "ツーペア",
    1: "ワンペア",
    0: "ハイカード"
};

// カードのランクを数値に変換（A=14）
function getRankValue(rank) {
    if (rank === 'A') return 14;
    if (rank === 'K') return 13;
    if (rank === 'Q') return 12;
    if (rank === 'J') return 11;
    return parseInt(rank);
}

/**
 * 7枚のカードから最強の役を判定する
 * @param {Array} allCards - 手札2枚 + コミュニティ5枚の配列
 * @returns {object} { rank: 役の強さ, name: 役名, hand: 役を構成する5枚のカード }
 */
function evaluateHand(allCards) {
    // 7枚のカードに数値ランクを追加し、ソートしておく
    const cards = allCards.map(card => ({
        ...card,
        value: getRankValue(card.rank)
    })).sort((a, b) => b.value - a.value); // ランクの高い順

    // 1. ストレートフラッシュ（ロイヤル含む）のチェック
    const sfResult = findStraightFlush(cards);
    if (sfResult) {
        if (sfResult.hand[0].value === 14) { // Aハイのストフラ
            return { rank: HAND_RANK.ROYAL_FLUSH, name: HAND_NAME[9], hand: sfResult.hand };
        }
        return { rank: HAND_RANK.STRAIGHT_FLUSH, name: HAND_NAME[8], hand: sfResult.hand };
    }

    // 2. ランクごとの枚数を集計
    const rankCounts = {};
    cards.forEach(card => {
        rankCounts[card.value] = (rankCounts[card.value] || 0) + 1;
    });

    // 枚数ごとにランクをグループ化 (例: groups[4] = [10] (10が4枚))
    const groups = { 4: [], 3: [], 2: [], 1: [] };
    for (const rankValue in rankCounts) {
        groups[rankCounts[rankValue]].push(parseInt(rankValue));
    }
    // 各グループをランクの高い順にソート
    groups[4].sort((a, b) => b - a);
    groups[3].sort((a, b) => b - a);
    groups[2].sort((a, b) => b - a);
    groups[1].sort((a, b) => b - a);


    // 3. フォーカード
    if (groups[4].length > 0) {
        const fourRank = groups[4][0];
        const hand = cards.filter(c => c.value === fourRank);
        // キッカー (4枚以外のカードで一番強いもの)
        const kicker = cards.find(c => c.value !== fourRank);
        hand.push(kicker);
        return { rank: HAND_RANK.FOUR_OF_A_KIND, name: HAND_NAME[7], hand: hand };
    }

    // 4. フルハウス
    // (A,A,A, K,K) または (A,A,A, K,K,K) のパターン
    if (groups[3].length > 0 && groups[2].length > 0) {
        // 最強のスリーカード + 最強のペア
        const threeRank = groups[3][0];
        const pairRank = groups[2][0];
        const hand = [
            ...cards.filter(c => c.value === threeRank),
            ...cards.filter(c => c.value === pairRank).slice(0, 2) // 2枚だけ
        ];
        return { rank: HAND_RANK.FULL_HOUSE, name: HAND_NAME[6], hand: hand };
    }
    // スリーカードが2セットある場合 (例: A,A,A, K,K,K, 2 -> A,A,A, K,Kが役)
    if (groups[3].length >= 2) {
        const threeRank1 = groups[3][0]; // 最強 (例: A)
        const threeRank2 = groups[3][1]; // 2番目 (例: K)
        const hand = [
            ...cards.filter(c => c.value === threeRank1), // A,A,A
            ...cards.filter(c => c.value === threeRank2).slice(0, 2) // K,K
        ];
        return { rank: HAND_RANK.FULL_HOUSE, name: HAND_NAME[6], hand: hand };
    }

    // 5. フラッシュ
    const flushResult = findFlush(cards);
    if (flushResult) {
        return { rank: HAND_RANK.FLUSH, name: HAND_NAME[5], hand: flushResult.hand };
    }

    // 6. ストレート
    const straightResult = findStraight(cards);
    if (straightResult) {
        return { rank: HAND_RANK.STRAIGHT, name: HAND_NAME[4], hand: straightResult.hand };
    }

    // 7. スリーカード
    if (groups[3].length > 0) {
        const threeRank = groups[3][0];
        const hand = cards.filter(c => c.value === threeRank);
        // キッカー (3枚以外のカードで強いもの2枚)
        const kickers = cards.filter(c => c.value !== threeRank).slice(0, 2);
        hand.push(...kickers);
        return { rank: HAND_RANK.THREE_OF_A_KIND, name: HAND_NAME[3], hand: hand };
    }

    // 8. ツーペア
    if (groups[2].length >= 2) {
        const pairRank1 = groups[2][0]; // 最強ペア
        const pairRank2 = groups[2][1]; // 2番目ペア
        const hand = [
            ...cards.filter(c => c.value === pairRank1).slice(0, 2),
            ...cards.filter(c => c.value === pairRank2).slice(0, 2)
        ];
        // キッカー (ペア以外のカードで一番強いもの)
        const kicker = cards.find(c => c.value !== pairRank1 && c.value !== pairRank2);
        hand.push(kicker);
        return { rank: HAND_RANK.TWO_PAIR, name: HAND_NAME[2], hand: hand };
    }

    // 9. ワンペア
    if (groups[2].length === 1) {
        const pairRank = groups[2][0];
        const hand = cards.filter(c => c.value === pairRank);
        // キッカー (ペア以外のカードで強いもの3枚)
        const kickers = cards.filter(c => c.value !== pairRank).slice(0, 3);
        hand.push(...kickers);
        return { rank: HAND_RANK.ONE_PAIR, name: HAND_NAME[1], hand: hand };
    }

    // 10. ハイカード
    const hand = cards.slice(0, 5); // ソート済みの先頭5枚
    return { rank: HAND_RANK.HIGH_CARD, name: HAND_NAME[0], hand: hand };
}


// --- 役判定のヘルパー関数 ---

/** ストレートフラッシュ判定 */
function findStraightFlush(cards) {
    const suits = {};
    // スートごとにカードを分類
    cards.forEach(card => {
        if (!suits[card.suit]) {
            suits[card.suit] = [];
        }
        suits[card.suit].push(card);
    });

    let bestStraightFlush = null;

    for (const suit in suits) {
        // 5枚以上あるスートのみチェック
        if (suits[suit].length >= 5) {
            // そのスートのカードでストレートを探す
            // findStraightはソート済みのカード配列を期待する
            const suitCards = suits[suit].sort((a, b) => b.value - a.value);
            const straightResult = findStraight(suitCards);
            
            if (straightResult) {
                // ストレートフラッシュが見つかった
                if (!bestStraightFlush || straightResult.hand[0].value > bestStraightFlush.hand[0].value) {
                    bestStraightFlush = straightResult;
                }
            }
        }
    }
    return bestStraightFlush;
}

/** フラッシュ判定 */
function findFlush(cards) {
    const suits = {};
    cards.forEach(card => {
        suits[card.suit] = (suits[card.suit] || 0) + 1;
    });

    for (const suit in suits) {
        if (suits[suit] >= 5) {
            // フラッシュ成立
            const hand = cards.filter(c => c.suit === suit).slice(0, 5); // ソート済みの先頭5枚
            return { hand: hand };
        }
    }
    return null;
}

/** ストレート判定 (A-5対応) */
function findStraight(cards) {
    // ランクの重複を除いた配列を作成 (A=14)
    // （ストレートフラッシュ判定からも呼ばれるため、渡されるcardsは7枚とは限らない）
    const uniqueValues = [...new Set(cards.map(c => c.value))];
    
    // A-5ストレート (5,4,3,2,A) のためにA(1)を追加
    if (uniqueValues.includes(14)) {
        uniqueValues.push(1); // 1 (Aの低い値) を追加
    }
    uniqueValues.sort((a, b) => b - a); // 降順ソート [14, 13, 12, 11, 10, ..., 5, 4, 3, 2, 1]

    let bestStraightRanks = [];

    // [14, 13, 12, 11, 10] (Aハイ) から [5, 4, 3, 2, 1] (5ハイ) までチェック
    for (let i = 0; i <= uniqueValues.length - 5; i++) {
        const v = uniqueValues[i];
        if (uniqueValues[i+1] === v - 1 &&
            uniqueValues[i+2] === v - 2 &&
            uniqueValues[i+3] === v - 3 &&
            uniqueValues[i+4] === v - 4) {
            
            // ストレート成立 (v がハイカード)
            bestStraightRanks = [v, v - 1, v - 2, v - 3, v - 4];
            
            // A-5 (5,4,3,2,1) の場合、ランクは [5,4,3,2,1] となる
            
            // これが最強のストレートなので、ここでループを抜ける
            break; 
        }
    }

    if (bestStraightRanks.length > 0) {
        // ストレートが見つかった
        const hand = [];
        const rankMap = {};
        
        // A-5 (5,4,3,2,1) の場合、1を14(A)に戻す必要がある
        const ranksToFind = bestStraightRanks.map(r => (r === 1 ? 14 : r)); // [5,4,3,2,14]
        
        // 7枚のカードから、ストレートを構成するカードを（スート違いがあっても）1枚ずつ集める
        cards.forEach(card => {
            if (ranksToFind.includes(card.value)) {
                if (!rankMap[card.value]) {
                    rankMap[card.value] = card;
                }
            }
        });

        // A-5ストレートの場合、[5,4,3,2,A] の順で返す
        if (bestStraightRanks[0] === 5) {
             return { hand: [
                rankMap[5], 
                rankMap[4], 
                rankMap[3], 
                rankMap[2], 
                rankMap[14] // A
            ]};
        }
        
        // 通常のストレート (A,K,Q,J,10 や 9,8,7,6,5 など)
        // ランクの高い順 [A,K,Q,J,10] で返す
        ranksToFind.forEach(rank => {
            hand.push(rankMap[rank]);
        });
        return { hand: hand };
    }
    
    return null;
}


// ショーダウン（役判定）
function showdown() {
    toggleActionButtons(false, false);
    
    // CPUのカード（DOM要素）を取得し、.flippedクラスを追加してめくる
    const cpuCardElements = cpuCardContainer.querySelectorAll('.card-container');
    cpuCardElements.forEach((cardEl, index) => {
        setTimeout(() => {
            cardEl.classList.add('flipped');
        }, index * 200); 
    });

    // 1. 判定用のカードを準備 (手札 + コミュニティカード)
    const playerAllCards = [...playerHand, ...communityCards];
    const cpuAllCards = [...cpuHand, ...communityCards];
    
    // 2. 役を評価 (新しい関数を呼び出す)
    // 例: { rank: 5, name: "フラッシュ", hand: [..5枚のカード..] }
    const playerResult = evaluateHand(playerAllCards); 
    const cpuResult = evaluateHand(cpuAllCards);
    
    let winnerMessage = "";
    
    // 3. 勝敗を比較 (役のランク)
    if (playerResult.rank > cpuResult.rank) {
        // プレイヤーの役が強い
        winnerMessage = `あなたの勝ちです！ (${playerResult.name})`;
        playerChips += pot;
    } else if (cpuResult.rank > playerResult.rank) {
        // CPUの役が強い
        winnerMessage = `CPUの勝ちです！ (${cpuResult.name})`;
        cpuChips += pot;
    } else {
        // 4. 役が同じ場合 (キッカーの比較)
        // 役を構成する5枚のカード (hand) を1枚ずつ比較
        let winnerFound = false;
        for (let i = 0; i < 5; i++) {
            // evaluateHandが返す hand 配列内のカードには .value (数値ランク) がある
            const playerCardValue = playerResult.hand[i].value;
            const cpuCardValue = cpuResult.hand[i].value;
            
            if (playerCardValue > cpuCardValue) {
                winnerMessage = `あなたの勝ちです！ (${playerResult.name} - キッカー勝ち)`;
                playerChips += pot;
                winnerFound = true;
                break;
            } else if (cpuCardValue > playerCardValue) {
                winnerMessage = `CPUの勝ちです！ (${cpuResult.name} - キッカー勝ち)`;
                cpuChips += pot;
                winnerFound = true;
                break;
            }
        }
        
        if (!winnerFound) {
            // 5枚すべて同じ（完全な引き分け）
            winnerMessage = "引き分け！";
            playerChips += pot / 2;
            cpuChips += pot / 2;
        }
    }
    
    messageP.textContent = winnerMessage;
    endHand();
}


// --- ここからは変更なしのユーティリティ関数 ---

// デッキを作成
function createDeck() {
    deck = [];
    for (const suit of suits) {
        for (const rank of ranks) {
            deck.push({ suit, rank });
        }
    }
}

// デッキをシャッフル
function shuffleDeck() {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

// 2枚のカードを配る
function dealHand(hand) {
    hand.push(deck.pop());
    hand.push(deck.pop());
}

/**
 * カードを画面に表示する（アニメーション付き）
 * @param {Array} cards - 表示するカードの配列
 * @param {HTMLElement} container - 表示先のコンテナ
 * @param {boolean} isFlipped - 最初から表向きにするか
 * @param {number} delayStart - アニメーション開始までの遅延（ミリ秒）
 */
function displayCards(cards, container, isFlipped = false, delayStart = 0) {
    
    // コミュニティカードの場合は、既存のカードを消さずに追記する
    // ただし、プリフロップ -> フロップへの移行など、手札の再描画時は消す必要がある
    // startNewHandでinnerHTML = ''しているので、ここでは追記のみを考慮
    // if (container.id !== 'community-cards') {
    //     container.innerHTML = '';
    // }
    // ↑ このロジックは startNewHand でコンテナをクリアしているので不要でした。
    //   displayCardsは「渡されたカード配列を追加する」機能に専念させます。

    cards.forEach((card, index) => {
        // 1. カード全体のコンテナを作成
        const cardContainer = document.createElement('div');
        cardContainer.className = 'card-container';
        
        // 2. 表裏をまとめる内部コンテナ
        const cardInner = document.createElement('div');
        cardInner.className = 'card-inner';

        // 3. カードの表面
        const cardFront = document.createElement('div');
        cardFront.className = 'card-front';
        cardFront.textContent = `${card.rank}${card.suit}`;
        if (card.suit === '♥' || card.suit === '♦') {
            cardFront.style.color = 'red';
        }

        // 4. カードの裏面
        const cardBack = document.createElement('div');
        cardBack.className = 'card-back';
        
        // 5. 組み立て
        cardInner.appendChild(cardFront);
        cardInner.appendChild(cardBack);
        cardContainer.appendChild(cardInner);
        container.appendChild(cardContainer);
        
        // 6. アニメーション実行
        requestAnimationFrame(() => {
            setTimeout(() => {
                // 配布（移動）アニメーション開始
                cardContainer.classList.add('dealt');
                
                // 表向きにする場合、フリップ（回転）アニメーション開始
                if (isFlipped) {
                    setTimeout(() => {
                        cardContainer.classList.add('flipped');
                    }, 200); 
                }
            }, delayStart + index * 150); 
        });
    });
}

// チップ表示を更新
function updateChips() {
    playerChipsSpan.textContent = Math.round(playerChips);
    cpuChipsSpan.textContent = Math.round(cpuChips);
    potAmountSpan.textContent = pot;
}

// ハンドの終了処理
function endHand() {
    toggleActionButtons(false, false);
    newGameBtn.disabled = false;
    updateChips();
}

// アクションボタンの有効/無効を切り替え
function toggleActionButtons(enabled, isBetPlaced) {
    // isBetPlaced: 誰かがベットしている状況かどうか
    
    if (enabled) {
        foldBtn.disabled = false;
        checkBtn.disabled = isBetPlaced; // ベットされてたらチェック不可
        betBtn.disabled = false; // ベット（レイズ）は常に可能（簡易版）
        callBtn.disabled = !isBetPlaced; // ベットされてないとコール不可
    } else {
        checkBtn.disabled = true;
        betBtn.disabled = true;
        callBtn.disabled = true;
        foldBtn.disabled = true;
    }
    newGameBtn.disabled = enabled;
}

// ゲーム開始
initializeGame();