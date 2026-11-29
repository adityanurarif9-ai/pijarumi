(() => {
  'use strict';
  const dialog=document.querySelector('#auth-dialog');
  const content=document.querySelector('#auth-content');
  const welcomeDialog=document.querySelector('#welcome-dialog');
  let welcomeTimer;
  function closeWelcome(){clearTimeout(welcomeTimer);if(welcomeDialog.open)welcomeDialog.close();}
  function showWelcome(){
    closeWelcome();welcomeDialog.showModal();
    welcomeTimer=setTimeout(closeWelcome,3200);
  }
  document.querySelector('#welcome-continue').addEventListener('click',closeWelcome);
  welcomeDialog.addEventListener('close',()=>clearTimeout(welcomeTimer));
  const config=window.PIJARUMI_CONFIG||{};
  const emailRedirectTo=new URL('./',location.href).href;
  let client=null,user=null,mode='login',busy=false,importGuest=false;
  let signupInProgress=false,verificationEmail='',resendAfter=0;
  let syncRunning=false,syncAgain=false,accountGeneration=0;
  let status='Progres disimpan di perangkat ini.';
  if(/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.supabaseUrl||'')&&config.supabasePublishableKey){
    client=window.PijarumiSupabase.createClient(config.supabaseUrl,config.supabasePublishableKey);
  }
  const escape=text=>String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function updateAccess(){
    const gated=!user||mode==='recovery';
    const wasGated=document.body.classList.contains('auth-gated');
    document.body.classList.toggle('auth-gated',gated);
    document.querySelector('.sidebar').inert=gated;
    document.querySelector('main').inert=gated;
    if(gated){if(!dialog.open)dialog.showModal();}
    else if(wasGated&&dialog.open)dialog.close();
  }
  function message(text,error=false){const el=document.querySelector('#auth-message');if(el){el.textContent=text;el.classList.toggle('error',error);}}
  function updateProfile(){
    document.querySelector('#profile-name').textContent=user?'Teman belajar Lumi':'Penjelajah baru';
    document.querySelector('#profile-status').textContent=user?'Akun terhubung':'Mode tamu · Masuk akun';
    document.querySelector('.avatar').textContent=user?'☺':'K';
    const sync=document.querySelector('#sync-status');if(sync)sync.textContent=status;
  }
  function setStatus(text){status=text;updateProfile();}
  function renderAuth(){
    if(mode==='verify'&&!user){
      content.innerHTML=`<span class="dialog-symbol">✉</span><div class="eyebrow">ONE LITTLE STEP TO GO</div><h2 id="auth-title">Verifikasi emailmu dulu.</h2><p>Jika pendaftaran berhasil, tautan verifikasi dikirim ke <strong>${escape(verificationEmail)}</strong>.</p><ol class="verify-steps"><li>Buka Gmail atau aplikasi emailmu.</li><li>Cari email verifikasi dari SakuPintar. Cek folder Spam juga, ya.</li><li>Klik tautan verifikasi, lalu kembali dan masuk.</li></ol><p class="info-box">Halaman belajar terbuka setelah email terverifikasi dan kamu masuk akun.</p><div id="auth-message" class="auth-message" role="status" aria-live="polite"></div><button class="primary full-width" id="verification-login">Sudah verifikasi? Masuk</button><button class="secondary full-width" id="resend-verification">Kirim ulang email verifikasi</button><p class="auth-note"><button class="text-button" id="change-email">Gunakan email lain</button></p>`;
      document.querySelector('#verification-login').addEventListener('click',()=>{if(busy)return;mode='login';renderAuth();document.querySelector('#auth-email').value=verificationEmail;});
      document.querySelector('#change-email').addEventListener('click',()=>{if(busy)return;mode='signup';renderAuth();});
      document.querySelector('#resend-verification').addEventListener('click',resendVerification);
      return;
    }
    if(user&&mode!=='recovery'){
      content.innerHTML=`<div class="account-panel"><span class="account-avatar">☺</span><h2 id="auth-title">Pijarmu punya rumah.</h2><p>${escape(user.email||'Akun Pijarumi')}</p><p class="sync-status" id="sync-status">${escape(status)}</p><div class="account-actions"><button class="primary full-width" id="sync-now">Sinkronkan</button><button class="secondary full-width" id="logout-button">Keluar akun</button></div><p class="auth-footer">Progres akun tersimpan terpisah dari progres tamu. Login di perangkat lain untuk melanjutkan.</p></div>`;
      document.querySelector('#sync-now').addEventListener('click',()=>sync());
      document.querySelector('#logout-button').addEventListener('click',logout);return;
    }
    const signup=mode==='signup',reset=mode==='reset',recovery=mode==='recovery';
    content.innerHTML=`<span class="dialog-symbol"><svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true"><use href="#pijarumi-mark"/></svg></span><div class="eyebrow">SELAMAT DATANG</div><h2 id="auth-title">${signup?'Awal baru yang cerah.':reset?'Lupa kata sandi?':recovery?'Buat kata sandi baru.':'Masuk ke Pijarumi'}</h2><p>${signup?'Buat akun dan bawa petualanganmu ke mana saja.':reset?'Kami kirim tautan untuk membuat kata sandi baru.':recovery?'Pilih kata sandi baru untuk akunmu.':'Masuk untuk menyimpan progres dan lanjut belajar di perangkat lain.'}</p><form id="auth-form">${recovery?'':`<label class="field" for="auth-email">Email</label><input id="auth-email" type="email" name="email" placeholder="kamu@email.com" autocomplete="email" required maxlength="254">`}${reset?'':`<label class="field" for="auth-password">${recovery?'Kata sandi baru':'Kata sandi'}</label><div class="password-field"><input id="auth-password" type="password" name="password" placeholder="${signup||recovery?'Minimal 8 karakter':'Kata sandimu'}" autocomplete="${signup||recovery?'new-password':'current-password'}" minlength="${signup||recovery?'8':'1'}" required maxlength="128"><button type="button" id="toggle-password" aria-label="Tampilkan kata sandi">Lihat</button></div>`}${!reset&&!recovery?'<label class="checkbox-label"><input type="checkbox" id="import-guest">Bawa progres tamu di perangkat ini ke akun saya.</label>':''}<div id="auth-message" class="auth-message" role="status" aria-live="polite"></div><button class="primary full-width" type="submit" id="auth-submit">${signup?'Buat akun':reset?'Kirim tautan pemulihan':recovery?'Simpan kata sandi':'Masuk'}</button></form><p class="auth-note">${signup?'Sudah punya akun? <button class="text-button" id="switch-auth">Masuk</button>':reset||recovery?'<button class="text-button" id="switch-auth">Kembali masuk</button>':'Belum punya akun? <button class="text-button" id="switch-auth">Daftar gratis</button>'}</p>${!signup&&!reset&&!recovery?'<button class="text-button forgot-password" id="forgot-password">Lupa kata sandi?</button>':''}<p class="auth-privacy">Masuk untuk menyimpan progres dan melanjutkan belajar di semua perangkatmu.</p>`;
    if(!client){message('Layanan login belum tersedia. Periksa koneksi, lalu muat ulang halaman.');document.querySelector('#auth-submit').disabled=true;}
    document.querySelector('#auth-form').addEventListener('submit',submit);
    document.querySelector('#switch-auth').addEventListener('click',()=>{if(busy)return;mode=signup||reset||recovery?'login':'signup';updateAccess();renderAuth();});
    document.querySelector('#forgot-password')?.addEventListener('click',()=>{if(busy)return;mode='reset';renderAuth();});
    document.querySelector('#toggle-password')?.addEventListener('click',()=>{
      const input=document.querySelector('#auth-password'),button=document.querySelector('#toggle-password');
      const show=input.type==='password';input.type=show?'text':'password';button.textContent=show?'Sembunyi':'Lihat';button.setAttribute('aria-label',show?'Sembunyikan kata sandi':'Tampilkan kata sandi');
    });
  }
  function friendlyError(error){
    if(error?.status===429)return 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.';
    if(error?.code==='email_not_confirmed')return 'Verifikasi emailmu dulu lewat tautan di kotak masuk.';
    if(error?.code==='invalid_credentials')return 'Email atau kata sandi belum sesuai. Coba periksa lagi.';
    if(error?.code==='weak_password')return 'Kata sandi terlalu mudah ditebak. Pilih minimal 8 karakter yang lebih kuat.';
    if(error?.code==='user_already_exists')return 'Email sudah terdaftar. Coba masuk atau pulihkan kata sandimu.';
    return navigator.onLine?'Belum berhasil terhubung. Coba lagi sebentar.':'Kamu sedang offline. Login membutuhkan koneksi internet.';
  }
  async function resendVerification(){
    if(!client||busy||!verificationEmail)return;
    if(Date.now()<resendAfter){message('Tunggu sebentar sebelum meminta email lagi. Periksa juga folder Spam.');return;}
    if(!navigator.onLine){message('Sambungkan internet untuk mengirim ulang email verifikasi.',true);return;}
    busy=true;const button=document.querySelector('#resend-verification');button.disabled=true;
    try{
      const {error}=await client.auth.resend({type:'signup',email:verificationEmail,options:{emailRedirectTo:emailRedirectTo}});if(error)throw error;
      resendAfter=Date.now()+60000;message('Jika akun menunggu verifikasi, email akan dikirim ulang. Periksa Gmail dan folder Spam.');
    }catch(error){message(friendlyError(error),true);}finally{busy=false;button.disabled=false;}
  }
  async function submit(event){
    event.preventDefault();if(!client||busy)return;
    if(!navigator.onLine){message('Login membutuhkan internet. Materi tetap bisa dipakai offline.',true);return;}
    busy=true;const generation=accountGeneration;
    const button=document.querySelector('#auth-submit');button.disabled=true;button.textContent='Sebentar, ya…';message('');
    const email=document.querySelector('#auth-email')?.value.trim();
    const password=document.querySelector('#auth-password')?.value;
    importGuest=Boolean(document.querySelector('#import-guest')?.checked);
    try{
      if(mode==='reset'){
        const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:emailRedirectTo});if(error)throw error;
        message('Jika emailmu terdaftar, tautan pemulihan akan dikirim. Periksa kotak masuk dan spam.');
      }else if(mode==='recovery'){
        const {error}=await client.auth.updateUser({password});if(error)throw error;
        mode='login';updateAccess();renderAuth();window.pijarumi.notify('Kata sandi berhasil diperbarui.');
      }else if(mode==='signup'){
        signupInProgress=true;
        const result=await client.auth.signUp({email,password,options:{emailRedirectTo:emailRedirectTo}});
        if(result.error)throw result.error;
        verificationEmail=email;resendAfter=Date.now()+60000;mode='verify';
        // A sign-up response never opens learning, even if the server returns a session.
        if(result.data.session)await client.auth.signOut({scope:'local'});
        await setUser(null);renderAuth();
      }else{
        const result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;
        if(result.data.session&&result.data.user?.email_confirmed_at){await setUser(result.data.user,importGuest,true);dialog.close();}
        else{verificationEmail=email;mode='verify';await setUser(null);renderAuth();}
      }
    }catch(error){if(generation===accountGeneration){if(error?.code==='email_not_confirmed'){verificationEmail=email;mode='verify';renderAuth();}else message(friendlyError(error),true);}}
    finally{signupInProgress=false;busy=false;const current=document.querySelector('#auth-submit');if(current){current.disabled=!client;current.textContent={login:'Masuk',signup:'Buat akun',reset:'Kirim tautan pemulihan',recovery:'Simpan kata sandi'}[mode];}}
  }
  async function setUser(next,carry=false,celebrate=false){
    if(next&&!next.email_confirmed_at){verificationEmail=next.email||verificationEmail;mode='verify';next=null;}
    const nextId=next?.id||'guest';const changed=nextId!==window.pijarumi.getAccount();
    user=next||null;
    if(changed){accountGeneration++;window.pijarumi.switchAccount(nextId,carry);}
    updateProfile();updateAccess();if(!user){closeWelcome();renderAuth();}
    if(user&&changed&&celebrate&&mode!=='recovery')showWelcome();
    if(user)await sync();
  }
  async function logout(){
    if(busy)return;
    if(!navigator.onLine){window.pijarumi.notify('Sambungkan internet dulu agar sesi akun bisa ditutup dengan aman.');return;}
    busy=true;
    try{
      await sync();const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;
      await setUser(null);mode='login';setStatus('Progres disimpan di perangkat ini.');renderAuth();
      window.pijarumi.notify('Sudah keluar. Progres akunmu tetap tersimpan.');
    }catch(error){window.pijarumi.notify(friendlyError(error));}finally{busy=false;}
  }
  async function sync(){
    if(!client||!user)return;
    if(!navigator.onLine){setStatus('Offline · perubahan tersimpan di perangkat dan menunggu koneksi.');return;}
    if(syncRunning){syncAgain=true;return;}
    syncRunning=true;
    const owner=user.id,generation=accountGeneration;
    const current=()=>user?.id===owner&&accountGeneration===generation&&window.pijarumi.getAccount()===owner;
    setStatus('Menyinkronkan pijarmu…');
    try{
      const remote=[];let offset=0;
      while(current()){
        const {data,error}=await client.from('pijarumi_events').select('id,payload').eq('user_id',owner).order('id').range(offset,offset+999);
        if(error)throw error;
        remote.push(...data);if(data.length<1000)break;offset+=1000;
      }
      if(!current())return;
      window.pijarumi.mergeCloud(owner,{events:remote.map(row=>({...row.payload,id:row.id}))});
      const seen=new Set(remote.map(row=>row.id));
      const missing=window.pijarumi.getLedger().events.filter(event=>!seen.has(event.id));
      for(let i=0;i<missing.length&&current();i+=100){
        const rows=missing.slice(i,i+100).map(event=>({id:event.id,user_id:owner,payload:event}));
        const {error}=await client.from('pijarumi_events').upsert(rows,{onConflict:'user_id,id',ignoreDuplicates:true});if(error)throw error;
      }
      if(current())setStatus('Tersinkron · progresmu siap di perangkat lain.');
    }catch(error){
      if(current())setStatus(error?.code==='42P01'||error?.code==='PGRST205'?'Penyimpanan akun sedang disiapkan. Progres tetap aman di perangkat.':'Belum tersinkron · progres tersimpan di perangkat. Coba lagi saat koneksi stabil.');
    }finally{
      syncRunning=false;
      if(syncAgain){syncAgain=false;if(user)queueMicrotask(()=>sync());}
    }
  }
  document.querySelectorAll('[data-account]').forEach(button=>button.addEventListener('click',()=>{mode='login';renderAuth();dialog.showModal();}));
  dialog.addEventListener('cancel',event=>{if(document.body.classList.contains('auth-gated'))event.preventDefault();});
  // Password fields leave the DOM immediately when the dialog is dismissed.
  dialog.addEventListener('close',()=>{content.querySelectorAll('input').forEach(input=>{input.value='';});});
  window.addEventListener('pijarumi:progress',()=>{if(user)sync();});
  window.addEventListener('online',()=>sync());
  window.addEventListener('offline',()=>{if(user)setStatus('Offline · perubahan tersimpan di perangkat dan menunggu koneksi.');});
  if(client){
    client.auth.onAuthStateChange((event,session)=>{
      if(signupInProgress&&event==='SIGNED_IN')return;
      // Run outside the auth callback to avoid a session-lock deadlock.
      setTimeout(async()=>{
        if(event==='PASSWORD_RECOVERY'){
          mode='recovery';await setUser(session?.user||null);renderAuth();if(!dialog.open)dialog.showModal();
        }else if(['SIGNED_IN','SIGNED_OUT','TOKEN_REFRESHED','INITIAL_SESSION'].includes(event)){
          await setUser(session?.user||null,importGuest,event==='SIGNED_IN');importGuest=false;
          if(dialog.open&&event==='SIGNED_OUT')renderAuth();
        }
      },0);
    });
  }
  renderAuth();updateProfile();updateAccess();
})();
