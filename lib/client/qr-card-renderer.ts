import QRCode from "qrcode";
import type {
  ChargingStation,
  Connector,
} from "@/lib/validations/charger.schema";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 3 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

export async function renderStationQrCardPng(options: {
  station: ChargingStation;
  connector: Connector | null;
  targetUrl: string;
}): Promise<string> {
  const { station, connector, targetUrl } = options;
  const width = 640;
  const height = 860;

  const qrDataUrl = await QRCode.toDataURL(targetUrl, {
    width: 420,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  const [qrImg, logoImg] = await Promise.all([
    loadImage(qrDataUrl),
    loadImage("/ilifecharge-icon.png"),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return qrDataUrl;

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Outer branded border
  drawRoundedRect(ctx, 20, 20, width - 40, height - 40, 32);
  ctx.strokeStyle = "#249cd4";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Top header gradient banner
  const grad = ctx.createLinearGradient(20, 20, width - 20, 140);
  grad.addColorStop(0, "#249cd4");
  grad.addColorStop(1, "#d61f8b");
  drawRoundedRect(ctx, 20, 20, width - 40, 118, 28);
  ctx.fillStyle = grad;
  ctx.fill();

  // Logo + Brand title
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(82, 79, 32, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, 50, 47, 64, 64);
    ctx.restore();
  }
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.font = "800 30px sans-serif";
  ctx.fillText("ilife-charger", 130, 76);
  ctx.font = "600 14px sans-serif";
  ctx.fillText("FAST. CLEAN. ALWAYS ON.", 130, 102);

  // Station ID & Connector pill
  ctx.textAlign = "center";
  const badgeText = connector
    ? `${station.id}  •  หัวชาร์จ ${connector.id}`
    : station.id;
  ctx.font = "700 26px monospace";
  const badgeWidth = Math.min(width - 96, ctx.measureText(badgeText).width + 56);
  drawRoundedRect(ctx, (width - badgeWidth) / 2, 162, badgeWidth, 50, 25);
  ctx.fillStyle = "#d61f8b";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(badgeText, width / 2, 196);

  // Station name & connector specs
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 22px sans-serif";
  ctx.fillText(truncateText(ctx, station.name, width - 88), width / 2, 248);

  const subLine = connector
    ? `${connector.type} (${connector.power} kW) • ฿${connector.pricePerKwh.toFixed(2)}/kWh`
    : station.location;
  ctx.fillStyle = "#475569";
  ctx.font = "500 17px sans-serif";
  ctx.fillText(truncateText(ctx, subLine, width - 88), width / 2, 278);

  // QR Code frame
  drawRoundedRect(ctx, 104, 304, 432, 432, 24);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#bae6fd";
  ctx.lineWidth = 4;
  ctx.stroke();

  if (qrImg) {
    ctx.drawImage(qrImg, 114, 314, 412, 412);
  }

  // Footer instructions
  ctx.fillStyle = "#0284c7";
  ctx.font = "700 22px sans-serif";
  ctx.fillText("สแกน QR Code เพื่อเริ่มชาร์จ EV", width / 2, 778);

  ctx.fillStyle = "#64748b";
  ctx.font = "600 16px monospace";
  const footerCode = connector
    ? `STATION: ${station.id} | CONNECTOR: ${connector.id}`
    : `STATION: ${station.id}`;
  ctx.fillText(footerCode, width / 2, 812);

  return canvas.toDataURL("image/png");
}
