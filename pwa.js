(() => {
  let installPrompt = null;
  const buttons = [...document.querySelectorAll('[data-install]')];
  const dialog = document.querySelector('#install-dialog');
  const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  function updateInstall() {
    buttons.forEach(button=>{
      button.textContent = isInstalled() ? 'Sudah terpasang' : 'Pasang aplikasi';
      button.disabled = isInstalled();
    });
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event; updateInstall();
  });
  window.addEventListener('appinstalled', () => {installPrompt=null;updateInstall();});
  async function install() {
    if (installPrompt) {
      const prompt = installPrompt; installPrompt = null;
      await prompt.prompt(); await prompt.userChoice; updateInstall(); return;
    }
    const instructions = document.querySelector('#install-instructions');
    const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    if (location.protocol === 'file:' || (location.protocol !== 'https:' && !local)) {
      instructions.innerHTML = '<p class="info-box">Instalasi membutuhkan alamat HTTPS. Buka versi online Pijarumi di browser HP; file HTML atau alamat HTTP jaringan lokal belum mendukung instalasi.</p>';
    } else {
      instructions.innerHTML = '<h3>Android</h3><p>Buka lewat Chrome, ketuk menu ⋮, lalu pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</p><h3>iPhone / iPad</h3><p>Buka lewat Safari, ketuk <strong>Bagikan</strong>, lalu <strong>Tambah ke Layar Utama</strong>. Aktifkan <strong>Buka sebagai App Web</strong> jika tersedia.</p>';
      if (local) instructions.insertAdjacentHTML('beforeend','<p class="info-box">Ini pratinjau di komputer. Untuk memasang di HP, buka alamat HTTPS versi online di HP-mu.</p>');
    }
    dialog.showModal();
  }
  buttons.forEach(button=>button.addEventListener('click',install));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click',()=>document.getElementById(button.dataset.close).close()));
  function updateConnection(){document.querySelector('#connection-status').hidden=navigator.onLine;}
  window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);
  updateConnection();updateInstall();
  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(()=>{
      document.querySelector('.install-banner p').textContent='Belajar online tersedia. Penyimpanan materi offline belum aktif di browser ini.';
    });
  }
})();
