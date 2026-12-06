// Progressive enhancement: the complete ordered archive exists without JavaScript.
(() => {
  // Essay-to-series links should reveal the chapters, including on back/forward.
  const revealInvestigation=()=>{
    const target=document.getElementById(location.hash.slice(1));
    if(target?.matches('details.investigation'))target.open=true;
  };
  revealInvestigation();
  window.addEventListener('hashchange',revealInvestigation);
  const filters=document.querySelector('.theme-filters');
  const entries=[...document.querySelectorAll('.archive-list > li')];
  const status=document.querySelector('.archive-status');
  if(!filters||!status||!entries.length)return;
  filters.hidden=false;
  filters.addEventListener('click',event=>{
    const button=event.target.closest('button[data-theme]');
    if(!button)return;
    const theme=button.dataset.theme;
    for(const option of filters.querySelectorAll('button'))option.setAttribute('aria-pressed',String(option===button));
    let count=0;
    for(const entry of entries){entry.hidden=theme!=='all'&&!entry.dataset.themes.split(' ').includes(theme);if(!entry.hidden)count++;}
    status.textContent=theme==='all'?`${count} essays`:`${count} essays · ${button.childNodes[0].textContent.trim()}`;
  });
})();
