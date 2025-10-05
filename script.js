// Gunakan PeerJS Cloud (gratis untuk pengembangan)
const peer = new Peer({
  host: '0.peerjs.com',
  port: 443,
  path: '/',
  secure: true
});

let currentCall = null;
let localStream = null;

// Tampilkan ID Peer saat siap
peer.on('open', (id) => {
  document.getElementById('my-id-display').textContent = id;
});

// Dapatkan akses ke kamera dan mikrofon
navigator.mediaDevices.getUserMedia({ video: true, audio: true })
  .then(stream => {
    localStream = stream;
    const localVideo = document.getElementById('local-video');
    localVideo.srcObject = stream;
  })
  .catch(err => {
    console.error('Gagal mengakses media:', err);
    alert('Izinkan akses kamera dan mikrofon untuk menggunakan fitur ini.');
  });

// Panggil teman
document.getElementById('call-btn').addEventListener('click', () => {
  const remoteId = document.getElementById('peer-id').value.trim();
  if (!remoteId) {
    alert('Masukkan ID teman terlebih dahulu!');
    return;
  }

  currentCall = peer.call(remoteId, localStream);
  setupCallEvents(currentCall);
  toggleButtons(true);
});

// Akhiri panggilan
document.getElementById('end-btn').addEventListener('click', () => {
  if (currentCall) {
    currentCall.close();
    currentCall = null;
  }
  document.getElementById('remote-video').srcObject = null;
  toggleButtons(false);
});

// Tangani panggilan masuk
peer.on('call', (call) => {
  if (localStream) {
    call.answer(localStream);
    setupCallEvents(call);
    currentCall = call;
    toggleButtons(true);
  }
});

function setupCallEvents(call) {
  call.on('stream', (remoteStream) => {
    document.getElementById('remote-video').srcObject = remoteStream;
  });

  call.on('close', () => {
    cleanupCall();
  });

  call.on('error', (err) => {
    console.error('Error pada panggilan:', err);
    alert('Panggilan gagal: ' + (err.message || 'Kesalahan tidak dikenal'));
    cleanupCall();
  });
}

function cleanupCall() {
  currentCall = null;
  document.getElementById('remote-video').srcObject = null;
  toggleButtons(false);
}

function toggleButtons(inCall) {
  document.getElementById('call-btn').disabled = inCall;
  document.getElementById('end-btn').disabled = !inCall;
}