(() => {
 const form=document.querySelector('#inquiry-form');
 if(!form)return;
 const fields=[...form.querySelectorAll('input,textarea')];
 const errors=form.querySelector('#inquiry-errors'),status=form.querySelector('#inquiry-status');
 function resetFeedback(){errors.hidden=true;errors.replaceChildren();status.textContent='';for(const field of fields){field.removeAttribute('aria-invalid');document.getElementById(field.getAttribute('aria-describedby')).textContent='';}}
 form.addEventListener('submit',event=>{
  event.preventDefault();resetFeedback();
  const failures=[];
  for(const field of fields){
   let message='';
   if(field.required&&!field.value.trim())message='Please complete this field.';
   else if(field.type==='email'&&field.validity.typeMismatch)message='Enter a valid email address.';
   else if(field.value.length>field.maxLength)message=`Use ${field.maxLength} characters or fewer.`;
   if(message){field.setAttribute('aria-invalid','true');document.getElementById(field.getAttribute('aria-describedby')).textContent=message;failures.push(field);}
  }
  if(failures.length){
   const heading=document.createElement('p');heading.textContent='Please check the following fields:';errors.append(heading);
   const list=document.createElement('ul');
   for(const field of failures){const item=document.createElement('li'),link=document.createElement('a');link.href='#'+field.id;link.textContent=field.labels[0].textContent;link.addEventListener('click',event=>{event.preventDefault();field.focus();});item.append(link);list.append(item);}
   errors.append(list);errors.hidden=false;errors.focus();return;
  }
  status.textContent='Prototype checked — nothing sent. This form isn’t connected to email. Book a call if you’d like to talk.';status.focus();
 });
 form.querySelector('.clear-inquiry').addEventListener('click',()=>{form.reset();resetFeedback();status.textContent='Fields cleared. Nothing was sent.';fields[0].focus();});
 // Enable only after local handlers are attached. No network, storage or delivery API.
 form.querySelector('fieldset').disabled=false;
})();
