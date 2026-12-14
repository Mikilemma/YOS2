document.addEventListener('submit',async event=>{
  if(event.target.id==='login-form'){event.preventDefault();const f=new FormData(event.target);showLoading('Signing in…');try{const result=await api('/api/login',{method:'POST',body:JSON.stringify({username:f.get('username'),password:f.get('password')})});currentUser=result.user;if(currentUser.mustChangePassword){hideLoading();showPasswordSetup();}else await bootstrap();}catch(e){showLogin(e.message);}}
  if(event.target.id==='password-form'){event.preventDefault();const optional=event.target.dataset.optional==='true',f=new FormData(event.target),newPassword=String(f.get('newPassword')||'');if(newPassword.length<12){toast('Use at least 12 characters.');return;}showLoading('Saving password…');try{await api('/api/change-password',{method:'POST',body:JSON.stringify({currentPassword:f.get('currentPassword'),newPassword})});if(currentUser)currentUser={...currentUser,mustChangePassword:false};await bootstrap();toast('Password changed.');}catch(e){hideLoading();showPasswordSetup(optional);toast(e.message);}}
});
document.getElementById('auth-root').addEventListener('click',event=>{if(event.target.id==='cancel-password-change')document.getElementById('auth-root').innerHTML='';});
document.addEventListener('click',event=>{
  const button=event.target.closest('#toggle-password');
  if(!button)return;
  const input=document.getElementById('login-password');
  input.type=input.type==='password'?'text':'password';
  button.title=input.type==='password'?'Show password':'Hide password';
  button.setAttribute('aria-label',button.title);
});
