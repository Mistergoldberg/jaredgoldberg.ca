// Release-only compatibility for the original Field Guide section fragments.
(() => {
 function restore(){
  const id=location.hash.slice(1);
  if(['foreword','section-7','section-8','section-9'].includes(id)){
   location.replace('/writing/foreword/#'+id);return;
  }
  if(/^section-[2-6]$/.test(id)){
   const arc=document.getElementById('arc-'+(Number(id.slice(-1))-1));
   if(arc){arc.open=true;arc.scrollIntoView();}
  }
 }
 restore();addEventListener('hashchange',restore);
})();
