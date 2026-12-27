'use strict';
const tipBtn = document.querySelector('#tipBtn'), tipModal = document.querySelector('#tipModal');
const closeTip = document.querySelector('#closeTip');

function openTip() {
  tipModal.hidden = false;
  closeTip.focus();
}

function closeTipModal() {
  tipModal.hidden = true;
  tipBtn.focus();
}

tipBtn.onclick = openTip;
closeTip.onclick = closeTipModal;
tipModal.onclick = e => { if (e.target === tipModal) closeTipModal(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !tipModal.hidden) closeTipModal(); });
