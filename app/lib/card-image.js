const canvasWidth = 1200;
const canvasHeight = 1500;
const colors = {
  ink: "#172433",
  blue: "#203c5a",
  muted: "#536579",
  paper: "#fbfaf7",
  panel: "#e6edf4",
  accent: "#b66d47",
};

const wrapText = (context, text, maxWidth, maxLines) => {
  const words = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const lines = [];
  let line = "";
  let wordIndex = 0;

  for (; wordIndex < words.length; wordIndex += 1) {
    const candidate = line ? `${line} ${words[wordIndex]}` : words[wordIndex];
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = words[wordIndex];
      if (lines.length === maxLines) break;
    } else {
      line = candidate;
    }
  }

  if (line && lines.length < maxLines) lines.push(line);
  if (wordIndex < words.length && lines.length) {
    let lastLine = lines[lines.length - 1];
    while (lastLine && context.measureText(`${lastLine}…`).width > maxWidth) {
      lastLine = lastLine.slice(0, lastLine.lastIndexOf(" "));
    }
    lines[lines.length - 1] = `${lastLine || ""}…`;
  }

  return lines;
};

const drawFitText = (context, text, x, y, maxWidth, maxLines) => {
  let fontSize = 48;
  let lines = [];

  while (fontSize >= 26) {
    context.font = `${fontSize}px Georgia, serif`;
    lines = wrapText(context, text, maxWidth, 200);
    if (lines.length <= maxLines) break;
    fontSize -= 2;
  }

  context.font = `${fontSize}px Georgia, serif`;
  lines = wrapText(context, text, maxWidth, maxLines);
  const lineHeight = Math.round(fontSize * 1.35);
  lines.forEach((line, index) =>
    context.fillText(line, x, y + index * lineHeight),
  );
};

const drawEyebrow = (context, text, x, y, align = "left") => {
  context.save();
  context.textAlign = align;
  context.fillStyle = colors.muted;
  context.font = "600 19px Arial, sans-serif";
  context.fillText(String(text).toUpperCase(), x, y);
  context.restore();
};

const createCardCanvas = (card, index, totalCards) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const context = canvas.getContext("2d");

  if (!context)
    throw new Error("Your browser could not prepare the JPEG image.");

  context.fillStyle = colors.paper;
  context.fillRect(0, 0, canvasWidth, canvasHeight);
  context.fillStyle = colors.ink;
  context.fillRect(75, 74, 1050, 5);

  drawEyebrow(context, "Read4me · Visual paper notes", 88, 133);
  drawEyebrow(
    context,
    `${String(index + 1).padStart(2, "0")} / ${String(totalCards).padStart(2, "0")}`,
    1110,
    133,
    "right",
  );

  context.fillStyle = colors.panel;
  context.beginPath();
  context.roundRect(90, 220, 320, 56, 8);
  context.fill();
  context.fillStyle = colors.blue;
  context.font = "700 19px Arial, sans-serif";
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.fillText(
    String(card.section || "KEY POINT").toUpperCase(),
    114,
    248,
    272,
  );

  context.fillStyle = colors.accent;
  context.fillRect(92, 360, 5, 102);

  context.fillStyle = colors.ink;
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  drawFitText(context, card.insight, 132, 405, 960, 24);

  context.fillStyle = "#d5dfe7";
  context.fillRect(92, 1300, 1016, 1);
  drawEyebrow(
    context,
    index + 1 < totalCards
      ? "Summary continues on next card"
      : "End of summary",
    92,
    1340,
  );
  drawEyebrow(context, "Check the original paper", 92, 1420);
  drawEyebrow(context, "Read4me", 1110, 1420, "right");

  return canvas;
};

const canvasToJpeg = (canvas) =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("The browser could not export the JPEG image."));
      },
      "image/jpeg",
      0.94,
    );
  });

export const downloadCard = async (card, index, totalCards) => {
  const canvas = createCardCanvas(card, index, totalCards);
  const image = await canvasToJpeg(canvas);
  const url = URL.createObjectURL(image);
  const link = document.createElement("a");

  link.href = url;
  link.download = `read4me-card-${index + 1}.jpg`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
