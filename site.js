// Điền thông tin thật ở đây khi Estella có địa chỉ và các kênh liên hệ.
const contact = {
  address: '',
  facebook: '',
  tiktok: '',
  phone: '',
};

for (const [key, entry] of Object.entries(contact)) {
  const value = entry.trim();
  if (!value) continue;

  const field = document.querySelector(`[data-contact="${key}"]`);
  if (key === 'address') {
    field.textContent = value;
    continue;
  }

  const url = key === 'phone' ? `tel:${value.replace(/[^\d+]/g, '')}` : value;
  if (key !== 'phone' && !URL.canParse(value)) continue;
  if (key !== 'phone' && new URL(value).protocol !== 'https:') continue;

  const link = document.createElement('a');
  link.href = url;
  link.textContent = key === 'phone' ? value : `Mở ${field.previousElementSibling.textContent}`;
  field.replaceChildren(link);
}

const frames = {
  rose: { paper: '#ffe2eb', ink: '#942650', mono: false },
  classic: { paper: '#fff5e3', ink: '#74473f', mono: false },
  cherry: { paper: '#8c2346', ink: '#fff1ea', mono: true },
};

const booth = document.querySelector('#booth');
const camera = document.querySelector('#camera');
const video = document.querySelector('#camera-video');
const placeholder = document.querySelector('#camera-empty');
const countdown = document.querySelector('#countdown');
const frameSelect = document.querySelector('#frame-select');
const status = document.querySelector('#booth-status');
const enable = document.querySelector('#enable-camera');
const capture = document.querySelector('#take-photos');
const save = document.querySelector('#save-strip');
const strip = document.querySelector('#photo-strip');

const initialStatus = 'Cho phép truy cập máy ảnh để chụp 3 tấm. Ảnh chỉ được xử lý trên thiết bị của bạn.';
const shotWidth = 600;
const shotHeight = 300;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let session = 0;
let stream = null;
let shots = [];

function releaseCamera() {
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
  video.srcObject = null;
  video.hidden = true;
  placeholder.hidden = false;
  countdown.hidden = true;
}

function resetBooth() {
  session += 1;
  releaseCamera();
  shots = [];
  strip.width = 0;
  strip.height = 0;
  strip.hidden = true;
  save.hidden = true;
  capture.hidden = true;
  capture.disabled = false;
  capture.textContent = 'Chụp 3 tấm';
  enable.hidden = false;
  enable.disabled = false;
  frameSelect.disabled = false;
  status.textContent = initialStatus;
}

function setFrame() {
  const frame = frames[frameSelect.value];
  camera.classList.toggle('mono', frame.mono);
  if (shots.length === 3) drawStrip(frame);
}

function drawStrip(frame) {
  const margin = 30;
  const gap = 18;
  const footer = 112;
  strip.width = shotWidth + margin * 2;
  strip.height = margin + shots.length * shotHeight + (shots.length - 1) * gap + footer;

  const ctx = strip.getContext('2d');
  ctx.fillStyle = frame.paper;
  ctx.fillRect(0, 0, strip.width, strip.height);
  ctx.filter = frame.mono ? 'grayscale(1)' : 'none';
  shots.forEach((shot, index) => ctx.drawImage(shot, margin, margin + index * (shotHeight + gap)));
  ctx.filter = 'none';
  ctx.fillStyle = frame.ink;
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 52px Georgia, serif';
  ctx.fillText('✦ Estella ✦', strip.width / 2, strip.height - 40);
  strip.hidden = false;
}

function takeShot() {
  if (!video.videoWidth || video.readyState < 2) throw new Error('Camera frame unavailable');

  const shot = document.createElement('canvas');
  shot.width = shotWidth;
  shot.height = shotHeight;
  const ctx = shot.getContext('2d');
  const scale = Math.max(shotWidth / video.videoWidth, shotHeight / video.videoHeight);
  const width = video.videoWidth * scale;
  const height = video.videoHeight * scale;

  ctx.translate(shotWidth, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, (shotWidth - width) / 2, (shotHeight - height) / 2, width, height);
  return shot;
}

function cameraError(error) {
  if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
    return 'Máy ảnh chưa được cấp quyền. Hãy cho phép truy cập trong cài đặt trình duyệt rồi thử lại.';
  }
  if (error.name === 'NotFoundError') return 'Không tìm thấy máy ảnh. Hãy kết nối máy ảnh rồi thử lại.';
  if (error.name === 'NotReadableError') return 'Máy ảnh đang bận. Hãy đóng ứng dụng đang dùng máy ảnh rồi thử lại.';
  return 'Chưa thể mở máy ảnh. Hãy kiểm tra kết nối và thử lại.';
}

for (const button of document.querySelectorAll('[data-open-booth]')) {
  button.addEventListener('click', () => {
    resetBooth();
    frameSelect.value = button.dataset.openBooth || 'rose';
    setFrame();
    booth.showModal();
  });
}

booth.addEventListener('close', resetBooth);
frameSelect.addEventListener('change', setFrame);

enable.addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    status.textContent = 'Hãy mở website qua HTTPS hoặc localhost bằng trình duyệt có hỗ trợ máy ảnh.';
    return;
  }

  const attempt = ++session;
  enable.disabled = true;
  status.textContent = 'Đang chờ cấp quyền máy ảnh…';

  try {
    const opened = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    if (attempt !== session || !booth.open) {
      opened.getTracks().forEach((track) => track.stop());
      return;
    }

    stream = opened;
    video.srcObject = stream;
    video.hidden = false;
    placeholder.hidden = true;
    await video.play();
    if (attempt !== session || !booth.open) return;

    stream.getVideoTracks()[0].addEventListener('ended', () => {
      if (attempt !== session || !booth.open) return;
      session += 1;
      releaseCamera();
      capture.hidden = true;
      capture.disabled = false;
      frameSelect.disabled = false;
      enable.hidden = false;
      status.textContent = 'Máy ảnh đã ngắt kết nối. Bạn có thể bật lại máy ảnh.';
    });

    enable.hidden = true;
    capture.hidden = false;
    capture.focus();
    status.textContent = 'Sẵn sàng. Mỗi tấm có 3 giây để tạo dáng.';
  } catch (error) {
    if (attempt !== session || !booth.open) return;
    releaseCamera();
    status.textContent = cameraError(error);
  } finally {
    if (attempt === session) enable.disabled = false;
  }
});

capture.addEventListener('click', async () => {
  const attempt = session;
  capture.disabled = true;
  frameSelect.disabled = true;
  const nextShots = [];

  try {
    for (let index = 0; index < 3; index += 1) {
      status.textContent = `Chuẩn bị tấm ${index + 1} trên 3.`;
      countdown.hidden = false;
      for (let remaining = 3; remaining > 0; remaining -= 1) {
        countdown.textContent = remaining;
        await wait(1000);
        if (attempt !== session || !booth.open) return;
      }
      nextShots.push(takeShot());
      countdown.hidden = true;
      if (index < 2) await wait(450);
      if (attempt !== session || !booth.open) return;
    }

    shots = nextShots;
    drawStrip(frames[frameSelect.value]);
    save.hidden = false;
    capture.textContent = 'Chụp lại';
    status.textContent = 'Dải ảnh đã sẵn sàng. Bạn có thể đổi khung hoặc tải ảnh về.';
    save.focus();
  } catch {
    status.textContent = 'Chưa chụp được ảnh. Kiểm tra máy ảnh và thử lại.';
  } finally {
    if (attempt === session && booth.open) {
      countdown.hidden = true;
      capture.disabled = false;
      frameSelect.disabled = false;
    }
  }
});

save.addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = strip.toDataURL('image/png');
  link.download = 'estella-photobooth.png';
  link.click();
});
