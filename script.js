
class ChessGame {
    constructor() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.boardElement = document.getElementById('chess-board');
        this.currentPlayerElement = document.getElementById('current-player');
        this.gameStatusElement = document.getElementById('game-status');
        this.resetButton = document.getElementById('reset-btn');
        
        this.pieceSymbols = {
            'white': {
                'king': '♔',
                'queen': '♕',
                'rook': '♖',
                'bishop': '♗',
                'knight': '♘',
                'pawn': '♙'
            },
            'black': {
                'king': '♚',
                'queen': '♛',
                'rook': '♜',
                'bishop': '♝',
                'knight': '♞',
                'pawn': '♟'
            }
        };
        
        this.initializeEventListeners();
        this.renderBoard();
    }
    
    initializeBoard() {
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        
        // Colocar piezas negras
        board[0] = [
            {type: 'rook', color: 'black'},
            {type: 'knight', color: 'black'},
            {type: 'bishop', color: 'black'},
            {type: 'queen', color: 'black'},
            {type: 'king', color: 'black'},
            {type: 'bishop', color: 'black'},
            {type: 'knight', color: 'black'},
            {type: 'rook', color: 'black'}
        ];
        
        for (let i = 0; i < 8; i++) {
            board[1][i] = {type: 'pawn', color: 'black'};
        }
        
        // Colocar piezas blancas
        for (let i = 0; i < 8; i++) {
            board[6][i] = {type: 'pawn', color: 'white'};
        }
        
        board[7] = [
            {type: 'rook', color: 'white'},
            {type: 'knight', color: 'white'},
            {type: 'bishop', color: 'white'},
            {type: 'queen', color: 'white'},
            {type: 'king', color: 'white'},
            {type: 'bishop', color: 'white'},
            {type: 'knight', color: 'white'},
            {type: 'rook', color: 'white'}
        ];
        
        return board;
    }
    
    initializeEventListeners() {
        this.resetButton.addEventListener('click', () => this.resetGame());
    }
    
    renderBoard() {
        this.boardElement.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    square.innerHTML = `<span class="piece">${this.pieceSymbols[piece.color][piece.type]}</span>`;
                }
                
                square.addEventListener('click', () => this.handleSquareClick(row, col));
                this.boardElement.appendChild(square);
            }
        }
        
        this.updateCurrentPlayerDisplay();
    }
    
    handleSquareClick(row, col) {
        if (this.gameOver) return;
        
        const clickedPiece = this.board[row][col];
        
        // Si no hay pieza seleccionada
        if (!this.selectedSquare) {
            if (clickedPiece && clickedPiece.color === this.currentPlayer) {
                this.selectSquare(row, col);
            }
            return;
        }
        
        // Si hay una pieza seleccionada
        const [selectedRow, selectedCol] = this.selectedSquare;
        
        // Si se hace clic en la misma casilla, deseleccionar
        if (selectedRow === row && selectedCol === col) {
            this.deselectSquare();
            return;
        }
        
        // Si se hace clic en otra pieza del mismo jugador, seleccionar nueva pieza
        if (clickedPiece && clickedPiece.color === this.currentPlayer) {
            this.selectSquare(row, col);
            return;
        }
        
        // Intentar mover
        if (this.isValidMove(selectedRow, selectedCol, row, col)) {
            this.makeMove(selectedRow, selectedCol, row, col);
        } else {
            this.deselectSquare();
        }
    }
    
    selectSquare(row, col) {
        this.deselectSquare();
        this.selectedSquare = [row, col];
        
        const square = this.getSquareElement(row, col);
        square.classList.add('selected');
        
        this.highlightValidMoves(row, col);
    }
    
    deselectSquare() {
        if (this.selectedSquare) {
            const [row, col] = this.selectedSquare;
            const square = this.getSquareElement(row, col);
            square.classList.remove('selected');
        }
        
        this.selectedSquare = null;
        this.clearHighlights();
    }
    
    highlightValidMoves(row, col) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.isValidMove(row, col, r, c)) {
                    const square = this.getSquareElement(r, c);
                    square.classList.add('valid-move');
                }
            }
        }
    }
    
    clearHighlights() {
        const squares = this.boardElement.querySelectorAll('.square');
        squares.forEach(square => {
            square.classList.remove('valid-move');
        });
    }
    
    getSquareElement(row, col) {
        return this.boardElement.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }
    
    isValidMove(fromRow, fromCol, toRow, toCol) {
        // Verificar límites del tablero
        if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) return false;
        
        const piece = this.board[fromRow][fromCol];
        const targetPiece = this.board[toRow][toCol];
        
        // No se puede mover a una casilla ocupada por una pieza del mismo color
        if (targetPiece && targetPiece.color === piece.color) return false;
        
        // Verificar movimiento específico de la pieza
        switch (piece.type) {
            case 'pawn':
                return this.isValidPawnMove(fromRow, fromCol, toRow, toCol, piece.color);
            case 'rook':
                return this.isValidRookMove(fromRow, fromCol, toRow, toCol);
            case 'bishop':
                return this.isValidBishopMove(fromRow, fromCol, toRow, toCol);
            case 'queen':
                return this.isValidQueenMove(fromRow, fromCol, toRow, toCol);
            case 'king':
                return this.isValidKingMove(fromRow, fromCol, toRow, toCol);
            case 'knight':
                return this.isValidKnightMove(fromRow, fromCol, toRow, toCol);
            default:
                return false;
        }
    }
    
    isValidPawnMove(fromRow, fromCol, toRow, toCol, color) {
        const direction = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;
        const targetPiece = this.board[toRow][toCol];
        
        // Movimiento hacia adelante
        if (fromCol === toCol) {
            // Un paso hacia adelante
            if (toRow === fromRow + direction && !targetPiece) {
                return true;
            }
            // Dos pasos desde la posición inicial
            if (fromRow === startRow && toRow === fromRow + 2 * direction && !targetPiece) {
                return true;
            }
        }
        // Captura diagonal
        else if (Math.abs(fromCol - toCol) === 1 && toRow === fromRow + direction && targetPiece) {
            return true;
        }
        
        return false;
    }
    
    isValidRookMove(fromRow, fromCol, toRow, toCol) {
        // Movimiento horizontal o vertical
        if (fromRow !== toRow && fromCol !== toCol) return false;
        
        return this.isPathClear(fromRow, fromCol, toRow, toCol);
    }
    
    isValidBishopMove(fromRow, fromCol, toRow, toCol) {
        // Movimiento diagonal
        if (Math.abs(fromRow - toRow) !== Math.abs(fromCol - toCol)) return false;
        
        return this.isPathClear(fromRow, fromCol, toRow, toCol);
    }
    
    isValidQueenMove(fromRow, fromCol, toRow, toCol) {
        return this.isValidRookMove(fromRow, fromCol, toRow, toCol) || 
               this.isValidBishopMove(fromRow, fromCol, toRow, toCol);
    }
    
    isValidKingMove(fromRow, fromCol, toRow, toCol) {
        const rowDiff = Math.abs(fromRow - toRow);
        const colDiff = Math.abs(fromCol - toCol);
        
        return rowDiff <= 1 && colDiff <= 1;
    }
    
    isValidKnightMove(fromRow, fromCol, toRow, toCol) {
        const rowDiff = Math.abs(fromRow - toRow);
        const colDiff = Math.abs(fromCol - toCol);
        
        return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
    }
    
    isPathClear(fromRow, fromCol, toRow, toCol) {
        const rowDirection = toRow > fromRow ? 1 : toRow < fromRow ? -1 : 0;
        const colDirection = toCol > fromCol ? 1 : toCol < fromCol ? -1 : 0;
        
        let currentRow = fromRow + rowDirection;
        let currentCol = fromCol + colDirection;
        
        while (currentRow !== toRow || currentCol !== toCol) {
            if (this.board[currentRow][currentCol]) return false;
            currentRow += rowDirection;
            currentCol += colDirection;
        }
        
        return true;
    }
    
    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];
        
        // Realizar el movimiento
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // Verificar si se capturó el rey
        if (capturedPiece && capturedPiece.type === 'king') {
            this.gameOver = true;
            this.gameStatusElement.textContent = `¡${this.currentPlayer === 'white' ? 'Blancas' : 'Negras'} ganan!`;
        }
        
        // Cambiar turno
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        
        this.deselectSquare();
        this.renderBoard();
    }
    
    updateCurrentPlayerDisplay() {
        this.currentPlayerElement.textContent = this.currentPlayer === 'white' ? 'Blancas' : 'Negras';
    }
    
    resetGame() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.gameStatusElement.textContent = '';
        this.renderBoard();
    }
}

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});
