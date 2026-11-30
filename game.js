const gridContainerElement = document.querySelector("#grid-container");
const buttonContainerElement = document.querySelector("#button-container");

let gridLength = 0;
let gridHeight = 0;
let currentX = 0;
let currentY = 0;

let next = null;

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

function generateButtons() {
    const html = `
        <button onclick="moveUp()" style="margin-left: 27px; margin-bottom: 5px;">^</button> <br>
        <button onclick="moveLeft()">&lt;</button>
        <button onclick="moveDown()">v</button>
        <button onclick="moveRight()">&gt;</button>
    `;
    buttonContainerElement.innerHTML = html;
}

function getGridSquareId(x, y) {
    //id of each grid square is "square-{x}-{y}"
    return `#square-${x}-${y}`;
}

function setStartingPosition(x, y) {
    currentX = x;
    currentY = y;

    const gridElement = document.querySelector(`#square-${x}-${y}`);
    if (!gridElement)
        throw new Error("setStartingPosition was set to a non-existent grid square");

    gridElement.classList.add("player");
}

function setFinalPosition(x, y, nextPage) {
    const squareElement = document.querySelector(getGridSquareId(x, y));
    squareElement.classList.add("end-square");
    next = nextPage;
}

function moveRight() {
    if (currentY < gridLength - 1)
        movePlayerTo(currentX, currentY + 1);
}

function moveLeft() {
    if (currentY > 0)
        movePlayerTo(currentX, currentY - 1);
}

function moveDown() {
    if (currentX < gridHeight - 1)
        movePlayerTo(currentX + 1, currentY);
}

function moveUp() {
    if (currentX > 0)
        movePlayerTo(currentX - 1, currentY);
}

function movePlayerTo(x, y) {
    const currentPosition = document.querySelector(getGridSquareId(currentX, currentY));
    const newPosition = document.querySelector(getGridSquareId(x, y));

    currentPosition.classList.remove("player");
    newPosition.classList.add("player");
    currentX = x;
    currentY = y;
    checkForEnd();
}

function checkForEnd() {
    const endSquare = document.querySelector(".end-square");
    if (endSquare.classList.contains("player"))
        window.location.href = `/${next}`;
}