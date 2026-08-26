const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const w = canvas.width;
const h = canvas.height;
const boardW = 7;
const boardH = 6;
const circleRadius = w / (boardW * 2);

const RED = "#DD0000";
const YELLOW = "#DDDD00";
const BLUE = "#5AACD4";

const NOTWON = 0;
const WAITING = 1;
const WON = 2;

var player = 0;
var ableToPlay = true;
var droppedY = 0;
var dy = 0;
var gameState = [];
var currColumn = 0;
var won = NOTWON;

var allboardChecks = [];
for (var i=0; i<4; ++i) {
	allboardChecks.push([[i-3,0],[i-2,0],[i-1,0],[i,0]]);
	allboardChecks.push([[0,i-3],[0,i-2],[0,i-1],[0,i]]);
	
	allboardChecks.push([[i-3,i-3],[i-2,i-2],[i-1,i-1],[i,i]]);
	allboardChecks.push([[3-i,i-3],[2-i,i-2],[1-i,i-1],[-i,i]]);
}

function getHighestRowFromColumn(column) {
	for (var x of [...gameState].reverse()) {
		if (x.column == column) return x.row - 1;
	}
	return 5;
}

function getColorFromPlayer(player) {
	if (player == 0) return RED;
	else if (player == 1) return YELLOW;
	else return "#000000";
}

function drawBoard() {
	ctx.fillStyle = BLUE;
	ctx.fillRect(0, 0, w, h);
	// cut holes
	ctx.globalCompositeOperation = "destination-out";
	for (let x = 0; x < boardW; x++) {
		for (let y = 0; y < boardH; y++) {
			// h - w2 * 0.75 * 2 * boardH + w2 * 0.25 * 2
			circle(circleRadius * (2 * x + 1), h / boardH * (y + 0.5), circleRadius * 0.75);
		}
	}
	ctx.globalCompositeOperation = "source-over";
}

function circle(x, y, radius, fillColor=undefined) {
	ctx.beginPath();
	ctx.arc(x, y, radius, 0, 2*Math.PI)
	if (!(fillColor == undefined)) ctx.fillStyle = fillColor;
	ctx.fill();
}

function drawAllCircles() {
	for (var token of gameState) {
		ctx.globalCompositeOperation = "destination-over";
		circle(token.column * w / boardW + circleRadius, h / boardH * (token.row + 0.5), circleRadius, getColorFromPlayer(token.player));
		ctx.globalCompositeOperation = "source-over";
	}
}

function checkWin(player, row, column) {
	checks = allboardChecks.map(x => x.map(y => [y[0] + column, y[1] + row]));
	didBreak = false;
	
	for (var check of checks) {
		for (var pos of check) {
			if (pos[0] < 0 || pos[0] >= boardW || pos[1] < 0 || pos[1] >= boardH) {
				didBreak = true;
				break;
			}
			if (gameState.filter(x => x.column == pos[0] && x.row == pos[1])[0]?.player != player) {
				didBreak = true;
				break;
			}
		}
		if (!didBreak) return true;
		didBreak = false;
	}
	
	return false;
}

function dropCircle() {
	color = getColorFromPlayer(player);
	
	ctx.globalCompositeOperation = "destination-over";

	dy += 0.2;
	droppedY += dy;
	circle(currColumn * w / boardW + circleRadius, droppedY, circleRadius, color);
	
	ctx.globalCompositeOperation = "source-over";

	
	row = getHighestRowFromColumn(currColumn);
	if (droppedY + dy >= h / boardH * (row + 0.5)) {
		gameState.push({"player": player, "row": row, "column": currColumn});
		if (checkWin(player, row, currColumn)) {
			won = WAITING;
			setTimeout(() => {
				alert(`${["red","yellow"][player]} wins!`);
				won = WON;
			},500);
		} else player = +!player
		ableToPlay = true;
	}
}

function clickDetected(e) {
	if (won == WAITING) return;
	if (won == WON) {
		won = NOTWON;
		gameState = [];
		return;
	}
	if (!ableToPlay) return;
	
	droppedY = -circleRadius;
	dy = 0;
	ableToPlay = false;
	
	let rect = canvas.getBoundingClientRect();
	let x = e.x - rect.x;
	let y = e.y - rect.y;
	currColumn = Math.floor(x / w * boardW);
	if (getHighestRowFromColumn(currColumn) < 0) {
		ableToPlay = true;
		return;
	}
	dropCircle();
}

function draw(t) {
	ctx.clearRect(0, 0, w, h);
	
	drawBoard();
	
	if (!ableToPlay) dropCircle();
	drawAllCircles();
	
	requestAnimationFrame(draw);
}

draw();

canvas.addEventListener("click", clickDetected);