const gridContainerElement = document.querySelector("#grid-container");
const buttonContainerElement = document.querySelector("#button-container");

let gridLength = 0;
let gridHeight = 0;
let currentX = 0;
let currentY = 0;

let next = null;
let hasLost = false;

const impossibleEvans = [];

generateButtons();

document.addEventListener("keydown", function (event) {
    if (event.repeat) return;

    if (event.key === "ArrowUp" || event.key.toLowerCase() === "w")
        moveUp();
    else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s")
        moveDown();
    else if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a")
        moveLeft();
    else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d")
        moveRight();
});


// Creates the game's grid with the given length and height.
// There must be a div in the document with the id "grid-container".
function generateGrid(length, height) {
    gridLength = length;
    gridHeight = height;

    let html = "";

    html += '<div id="grid-container">';

    for (let line = 0; line < height; line++) {
        html += `<div class="grid-row" id="row-${line}">`;

        for (let i = 0; i < length; i++) {
            html += `<div class="grid-square" id="square-${line}-${i}"></div>`;
        }

        html += '</div>';
    }

    html += '</div>';
    gridContainerElement.innerHTML = html;
}

// Creates the buttons the user can click to use for movement.
// There must be a div with the id "button-container" in the document.
function generateButtons() {
    const html = `
        <button onclick="moveUp()" style="margin-left: 27px; margin-bottom: 5px;">^</button> <br>
        <button onclick="moveLeft()">&lt;</button>
        <button onclick="moveDown()">v</button>
        <button onclick="moveRight()">&gt;</button>
    `;
    buttonContainerElement.innerHTML = html;
}

// Sets all given squares as obstacles, i.e. squares the player can't step in.
// The parameter must be a list of objects with x and y properties.
function setObstacles(squares) {
    for (let i = 0; i < squares.length; i++) {
        const square = squares[i];
        const squareElement = document.querySelector(getGridSquareId(square.x, square.y));
        squareElement.classList.add("obstacle");
    }
}

// Adds an ImpossibleEvan in each of the given squares. They will chase the player.
// The parameter must be a list of objects with x and y properties.
function setImpossibleEvans(squares) {
    for (let i = 0; i < squares.length; i++) {
        const square = squares[i];
        const squareElement = document.querySelector(getGridSquareId(square.x, square.y));
        squareElement.classList.add("impossibleEvan");
        impossibleEvans.push(square);
    }
}

// Gets the id of the grid square at given x and y positions.
// The id of each grid square follows the format "square-${x}-${y}".
function getGridSquareId(x, y) {
    return `#square-${x}-${y}`;
}

// Positions the player in the grid square at given x and y positions.
function setStartingPosition(x, y) {
    currentX = x;
    currentY = y;

    const gridElement = document.querySelector(`#square-${x}-${y}`);
    if (!gridElement)
        throw new Error("setStartingPosition was set to a non-existent grid square");

    gridElement.classList.add("player");
}

// Sets the grid square to be the game's final square.
// When it's reached, the user is redirected to domain.com/nextPage.
function setFinalPosition(x, y, nextPage) {
    const squareElement = document.querySelector(getGridSquareId(x, y));
    squareElement.classList.add("end-square");
    next = nextPage;
}

// Moves the player to the right, if possible.
function moveRight() {
    if (currentY < gridLength - 1)
        movePlayerTo(currentX, currentY + 1);
}

// Moves the player to the left, if possible.
function moveLeft() {
    if (currentY > 0)
        movePlayerTo(currentX, currentY - 1);
}

// Moves the player downwards, if possible.
function moveDown() {
    if (currentX < gridHeight - 1)
        movePlayerTo(currentX + 1, currentY);
}

// Moves the player upwards, if possible.
function moveUp() {
    if (currentX > 0)
        movePlayerTo(currentX - 1, currentY);
}

// Moves the player to the grid square at given x and y positions.
// If the player has already lost the game, this function does nothing.
// If the given square is an obstacle, this function does nothing.
function movePlayerTo(x, y) {
    if (hasLost) return;

    const currentPosition = document.querySelector(getGridSquareId(currentX, currentY));
    const newPosition = document.querySelector(getGridSquareId(x, y));

    if (newPosition.classList.contains("obstacle"))
        return;

    currentPosition.classList.remove("player");
    newPosition.classList.add("player");
    currentX = x;
    currentY = y;

    checkForEnd();
    checkForImpossibleEvan();
    moveImpossibleEvans();
    checkForImpossibleEvan();
}

// Checks if the player has reached the final square.
function checkForEnd() {
    const endSquare = document.querySelector(".end-square");
    if (endSquare.classList.contains("player"))
        window.location.href = `/${next}`;
}

// Checks if the player is in the same square as an ImpossibleEvan.
// If they are, the game ends, with the player losing.
function checkForImpossibleEvan() {
    const currentSquare = document.querySelector(getGridSquareId(currentX, currentY));
    if (currentSquare.classList.contains("impossibleEvan")) {
        hasLost = true;
        playerLost();
    }
}

// Tells the player they lost, prompting then to restart.
function playerLost() {
    const lossElement = document.querySelector("#loss-container");
    const html = `
        <h2>You lost :(</h2>
        <button onclick="window.location.reload()">Restart</button>
    `;
    lossElement.innerHTML = html;
}

// Makes a move for each ImpossibleEvan on the grid.
// For now, each ImpossibleEvan moves one square upwards.
function moveImpossibleEvans() {
    const newSquaresList = [];
    for (let i = 0; i < impossibleEvans.length; i++) {
        const square = impossibleEvans[i];
        const squareElement = document.querySelector(getGridSquareId(square.x, square.y));

        const newSquare = getImpossibleEvanMove(square.x, square.y);
        const newSquareElement = document.querySelector(getGridSquareId(newSquare.x, newSquare.y));

        squareElement.classList.remove("impossibleEvan");
        newSquareElement.classList.add("impossibleEvan");
        newSquaresList.push(newSquare);
    }

    impossibleEvans.splice(0, impossibleEvans.length);
    for (let i = 0; i < newSquaresList.length; i++)
        impossibleEvans.push(newSquaresList[i]);
}

// Calculates the new position of the ImpossibleEvan at given x and y positions.
function getImpossibleEvanMove(x, y) {
    const newPosition = { x, y };

    if (currentY < newPosition.y && impossibleEvanCanMoveTo(newPosition.x, newPosition.y - 1))
        newPosition.y--;
    else if (currentY > newPosition.y && impossibleEvanCanMoveTo(newPosition.x, newPosition.y + 1))
        newPosition.y++;

    if (currentX < newPosition.x && impossibleEvanCanMoveTo(newPosition.x - 1, newPosition.y))
        newPosition.x--;
    else if (currentX > newPosition.x && impossibleEvanCanMoveTo(newPosition.x + 1, newPosition.y))
        newPosition.x++;

    return newPosition;
}

// Returns whether an ImpossibleEvan can move to the square at given x and y positions.
function impossibleEvanCanMoveTo(x, y) {
    if (x < 0 || y < 0 || x >= gridHeight || y >= gridLength)
        return false;

    const square = document.querySelector(getGridSquareId(x, y));
    return !square.classList.contains("impossibleEvan")
        && !square.classList.contains("obstacle");
}