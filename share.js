'use strict';
const SHARE_URL = 'https://byds.hbox.uno';
const shareBtn = document.querySelector('#shareBtn'), shareModal = document.querySelector('#shareModal');
const poster = document.querySelector('#poster'), savePoster = document.querySelector('#savePoster');
const systemShare = document.querySelector('#systemShare'), closeShare = document.querySelector('#closeShare');
const pctx = poster.getContext('2d');
let posterBlob = null, posterName = '';

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function drawPoster(index) {
  const W = poster.width, H = poster.height, mat = materials[index];
  pctx.clearRect(0, 0, W, H);
  pctx.fillStyle = '#ffe7cb';
  pctx.fillRect(0, 0, W, H);
  pctx.fillStyle = 'rgba(255,172,119,.28)';
  for (let y = 0; y < H; y += 62) for (let x = 0; x < W; x += 62) {
    if (((x / 62) + (y / 62)) % 2 === 0) pctx.fillRect(x, y, 62, 62);
  }
  const glow = pctx.createRadialGradient(W / 2, 430, 40, W / 2, 430, 460);
  glow.addColorStop(0, 'rgba(255,245,218,.95)');
  glow.addColorStop(1, 'rgba(255,245,218,0)');
  pctx.fillStyle = glow;
  pctx.fillRect(0, 0, W, H);

  pctx.save();
  pctx.shadowColor = 'rgba(143,64,30,.22)';
  pctx.shadowBlur = 26;
  pctx.shadowOffsetY = 12;
  pctx.fillStyle = '#fffaf0';
  roundRect(pctx, 26, 26, W - 52, H - 52, 44);
  pctx.fill();
  pctx.restore();
  pctx.save();
  pctx.setLineDash([12, 10]);
  pctx.strokeStyle = '#f6c79c';
  pctx.lineWidth = 3;
  roundRect(pctx, 44, 44, W - 88, H - 88, 32);
  pctx.stroke();
  pctx.restore();

  pctx.textAlign = 'center';
  pctx.textBaseline = 'middle';
  pctx.fillStyle = '#663c29';
  pctx.font = '900 58px "Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif';
  pctx.fillText('捏捏烘焙屋', W / 2, 104);
  pctx.fillStyle = '#b07a5c';
  pctx.font = '600 24px "Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif';
  pctx.fillText('解压小游戏 · 捏一捏超治愈', W / 2, 152);

  const art = bake(index, 480);
  pctx.save();
  pctx.shadowColor = 'rgba(143,64,30,.3)';
  pctx.shadowBlur = 26;
  pctx.shadowOffsetY = 16;
  pctx.drawImage(art, W / 2 - 240, 178, 480, 480);
  pctx.restore();

  const pillText = `${mat.name} · ${mat.label}`;
  pctx.font = '700 28px "Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif';
  const pillW = pctx.measureText(pillText).width + 64;
  pctx.fillStyle = '#ffebc7';
  pctx.strokeStyle = '#ffd397';
  pctx.lineWidth = 3;
  roundRect(pctx, W / 2 - pillW / 2, 678, pillW, 56, 28);
  pctx.fill();
  pctx.stroke();
  pctx.fillStyle = '#994f22';
  pctx.fillText(pillText, W / 2, 707);

  const card = 250, cardX = W / 2 - card / 2, cardY = 752;
  pctx.save();
  pctx.shadowColor = 'rgba(143,64,30,.18)';
  pctx.shadowBlur = 18;
  pctx.shadowOffsetY = 8;
  pctx.fillStyle = '#ffffff';
  roundRect(pctx, cardX, cardY, card, card, 26);
  pctx.fill();
  pctx.restore();
  pctx.strokeStyle = '#f1dcc3';
  pctx.lineWidth = 3;
  roundRect(pctx, cardX, cardY, card, card, 26);
  pctx.stroke();

  const qr = QR.make(SHARE_URL);
  const quiet = 3, total = qr.size + quiet * 2;
  const cell = Math.floor((card - 36) / total);
  const qrSize = cell * total;
  const qx = Math.round(W / 2 - qrSize / 2), qy = Math.round(cardY + card / 2 - qrSize / 2);
  pctx.fillStyle = '#5a3320';
  for (let r = 0; r < qr.size; r++) for (let c = 0; c < qr.size; c++) {
    if (qr.modules[r][c]) pctx.fillRect(qx + (c + quiet) * cell, qy + (r + quiet) * cell, cell, cell);
  }

  pctx.fillStyle = '#663c29';
  pctx.font = '700 26px "Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif';
  pctx.fillText(SHARE_URL.replace(/^https?:\/\//, ''), W / 2, 1032);
  pctx.fillStyle = '#b07a5c';
  pctx.font = '500 19px "Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif';
  pctx.fillText('扫码打开，来捏一捏吧', W / 2, 1062);
}

function openShare() {
  drawPoster(chosen);
  posterName = `捏捏烘焙屋-${materials[chosen].name}.png`;
  posterBlob = null;
  poster.toBlob(blob => {
    posterBlob = blob;
    if (blob && navigator.canShare) {
      const file = new File([blob], posterName, { type: 'image/png' });
      systemShare.hidden = !navigator.canShare({ files: [file] });
    } else systemShare.hidden = true;
  }, 'image/png');
  shareModal.hidden = false;
  closeShare.focus();
}

function closeShareModal() {
  shareModal.hidden = true;
  shareBtn.focus();
}

shareBtn.onclick = openShare;
closeShare.onclick = closeShareModal;
shareModal.onclick = e => { if (e.target === shareModal) closeShareModal(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !shareModal.hidden) closeShareModal(); });

savePoster.onclick = () => {
  if (!posterBlob) return;
  const url = URL.createObjectURL(posterBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = posterName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

systemShare.onclick = async () => {
  if (!posterBlob) return;
  const file = new File([posterBlob], posterName, { type: 'image/png' });
  try {
    await navigator.share({ files: [file], title: '捏捏烘焙屋', text: `来捏一捏${materials[chosen].name}吧：${SHARE_URL}` });
  } catch {}
};
