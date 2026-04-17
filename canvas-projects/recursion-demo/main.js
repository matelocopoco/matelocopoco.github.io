const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const w = canvas.width;
const h = canvas.height;

const trianglePos = [[0, 1], [0.5, 0], [1, 1]];

function drawTriangle(size, position, shape = trianglePos) {
	ctx.beginPath();
	ctx.moveTo((shape[0][0] * size + position[0]) * w, (shape[0][1] * size + position[1]) * h);
	ctx.lineTo((shape[1][0] * size + position[0]) * w, (shape[1][1] * size + position[1]) * h);
	ctx.lineTo((shape[2][0] * size + position[0]) * w, (shape[2][1] * size + position[1]) * h);
	ctx.closePath();
	ctx.fill();
}

function drawSierpinskiTriangle(size, position, n) {
	if (n == 0) {
		drawTriangle(size, position);
		return;
	}
	drawSierpinskiTriangle(size / 2, [position[0] + size / 4, position[1]], n - 1);
	drawSierpinskiTriangle(size / 2, [position[0], position[1] + size / 2], n - 1);
	drawSierpinskiTriangle(size / 2, [position[0] + size / 2, position[1] + size / 2], n - 1);
}

ctx.fillStyle = "black";

drawSierpinskiTriangle(1, [0, 0], 5);