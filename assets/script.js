/* Shrish Events — script.js (separate JavaScript, no inline scripts) */
'use strict';
// Mobile menu
var menuBtn=document.getElementById('menuBtn'),navLinks=document.getElementById('navLinks');
menuBtn.addEventListener('click',function(){
  var open=navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open);
  menuBtn.textContent=open?'×':'☰';
});
navLinks.addEventListener('click',function(e){
  if(e.target.tagName==='A'){navLinks.classList.remove('open');menuBtn.textContent='☰';menuBtn.setAttribute('aria-expanded','false');}
});

// Marquee: duplicate track content for a seamless loop (cloned nodes, no innerHTML)
var track=document.getElementById('marqueeTrack');
Array.prototype.slice.call(track.children).forEach(function(node){
  var clone=node.cloneNode(true);clone.setAttribute('aria-hidden','true');track.appendChild(clone);
});

// Reveal on scroll
var io=new IntersectionObserver(function(entries){
  entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});

// Lightbox
var lb=document.getElementById('lightbox'),lbImg=document.getElementById('lightboxImg'),lbCap=document.getElementById('lightboxCap');
document.querySelectorAll('.gal-grid button').forEach(function(btn){
  btn.addEventListener('click',function(){
    var img=btn.querySelector('img');
    // Only ever show this site's own images in the viewer.
    try{if(new URL(img.src,location.href).origin!==location.origin)return;}catch(err){return;}
    lbImg.src=img.src;lbImg.alt=img.alt;lbCap.textContent=btn.getAttribute('data-cap')||'';
    lb.classList.add('open');
    document.getElementById('lightboxClose').focus();
  });
});
function closeLb(){lb.classList.remove('open');lbImg.removeAttribute('src');}
document.getElementById('lightboxClose').addEventListener('click',closeLb);
lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeLb();});

// Event date cannot be in the past
(function(){
  var d=new Date(),pad=function(n){return (n<10?'0':'')+n;};
  document.getElementById('fDate').min=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
})();

// Service chips
document.querySelectorAll('#serviceChips .chip').forEach(function(chip){
  chip.addEventListener('click',function(){
    chip.setAttribute('aria-pressed',chip.getAttribute('aria-pressed')!=='true');
  });
});

// Prefill from event / package buttons
function goEnquire(){document.getElementById('enquire').scrollIntoView({behavior:'smooth'});}
document.querySelectorAll('[data-enquire]').forEach(function(btn){
  btn.addEventListener('click',function(){
    document.getElementById('fType').value=btn.getAttribute('data-enquire');
    goEnquire();
  });
});
document.querySelectorAll('[data-package]').forEach(function(btn){
  btn.addEventListener('click',function(){
    document.getElementById('fPackage').value=btn.getAttribute('data-package');
    goEnquire();
  });
});

// Enquiry builder.
// Security: user text is only ever placed into a plain-text email body /
// clipboard, never into the page as HTML. Every value is cleaned first:
// control characters and line breaks are stripped from single-line fields
// (blocks email-header injection via the subject), and lengths are capped
// even if the HTML maxlength attributes are tampered with.
function clean(text,max){
  return String(text||'').replace(/[\u0000-\u001F\u007F]/g,' ').replace(/\s+/g,' ').trim().slice(0,max);
}
function cleanNotes(text){
  return String(text||'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim().slice(0,1200);
}
var LIMITS={fName:60,fPhone:18,fType:30,fCity:30,fDate:10,fGuests:20,fPackage:30,fBudget:30};
function val(id){
  var raw=document.getElementById(id).value;
  return id==='fNotes'?cleanNotes(raw):clean(raw,LIMITS[id]||100);
}
// Dropdown values must be one of the real options, even if the DOM was edited.
var ALLOWED={
  fType:['','Wedding','Birthday','Corporate Event','Other Celebration'],
  fCity:['Muzaffarpur','Noida','Other'],
  fGuests:['','Under 50','50–150','150–300','300–600','600+'],
  fPackage:['','Essential','Signature','Royal Bespoke'],
  fBudget:['','Under ₹1 lakh','₹1–3 lakh','₹3–7 lakh','₹7–15 lakh','₹15 lakh+']
};
function allowed(id){return ALLOWED[id].indexOf(val(id))!==-1;}
// Enquiries are delivered to the owner's Google Sheet through their own
// Apps Script web app (deployed from that sheet, "Execute as: Me",
// "Who has access: Anyone"). Each submission becomes a new row in the
// sheet and triggers an email to shrishutkarsh0@gmail.com. The sheet
// itself stays private — visitors can only send enquiries into it.
// If delivery ever fails, the form falls back to opening the client's
// own email app addressed to shrishutkarsh0@gmail.com.
var ENQUIRY_ENDPOINT='https://script.google.com/macros/s/AKfycbyssNPhu9r43z98raaywH8V98ocKQeueG1rrezDpAYxtp9xYlGTx1MGr6x9y4TxKQyB/exec';
function buildEnquiryData(){
  var services=[];
  document.querySelectorAll('#serviceChips .chip[aria-pressed="true"]').forEach(function(c){services.push(c.textContent.trim());});
  var notes=val('fNotes');
  // The sheet's last column is "Message", so services + requirements are
  // combined into it as well as sent as their own fields.
  var messageParts=[];
  if(services.length)messageParts.push('Services needed: '+services.join(', '));
  if(notes)messageParts.push(notes);
  return {name:val('fName'),phone:val('fPhone'),eventType:val('fType'),
    city:val('fCity'),date:val('fDate'),guests:val('fGuests'),
    package:val('fPackage'),budget:val('fBudget'),
    services:services.join(', '),notes:notes,message:messageParts.join('\n\n')};
}
function buildEnquiry(){
  var services=[];
  document.querySelectorAll('#serviceChips .chip[aria-pressed="true"]').forEach(function(c){services.push(c.textContent.trim());});
  var lines=[
    'Hello Shrish Events,','',
    'I would like to enquire about planning an event.','',
    'Name: '+val('fName'),
    val('fPhone')?'Phone / WhatsApp: '+val('fPhone'):'',
    'Event type: '+val('fType'),
    'City: '+val('fCity'),
    val('fDate')?'Event date: '+val('fDate'):'',
    val('fGuests')?'Expected guests: '+val('fGuests'):'',
    val('fPackage')?'Package interest: '+val('fPackage'):'',
    val('fBudget')?'Budget range: '+val('fBudget'):'',
    services.length?'Services needed: '+services.join(', '):'',
    val('fNotes')?'\nMy requirements:\n'+val('fNotes'):'',
    '','Please share a package and quote based on these requirements. Thank you!'
  ].filter(function(l){return l!=='';});
  return lines.join('\n');
}
function validate(){
  var msg=document.getElementById('formMsg');
  function fail(text,id){msg.textContent=text;document.getElementById(id).focus();return false;}
  if(val('fName').length<2)return fail('Please add your name so we know who to reply to.','fName');
  if(!val('fType')||!allowed('fType'))return fail('Please choose your event type — wedding, birthday or corporate.','fType');
  if(!allowed('fCity')||!allowed('fGuests')||!allowed('fPackage')||!allowed('fBudget'))
    return fail('One of the dropdown choices looks invalid — please pick from the list.','fCity');
  var phone=val('fPhone');
  if(phone){
    var digits=phone.replace(/\D/g,'');
    if(!/^\+?[0-9\s\-()]+$/.test(phone)||digits.length<7||digits.length>15)
      return fail('That phone number does not look complete — please check it, or leave it blank.','fPhone');
  }
  var date=val('fDate');
  if(date){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||isNaN(Date.parse(date)))
      return fail('That date does not look valid — please pick a date from the calendar.','fDate');
    var today=new Date();today.setHours(0,0,0,0);
    if(new Date(date+'T00:00:00')<today)
      return fail('That date is in the past — please choose your upcoming event date.','fDate');
  }
  msg.textContent='';
  return true;
}
function openEmailEnquiry(){
  var subject='Event Enquiry — '+val('fType')+' in '+val('fCity')+' ('+val('fName')+')';
  var a=document.createElement('a');a.href='mailto:shrishutkarsh0@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(buildEnquiry());document.body.appendChild(a);a.click();a.remove();
  document.getElementById('formMsg').textContent='Your email app should open with the enquiry ready — just press send there and it reaches Shrish Events.';
}
document.getElementById('enquiryForm').addEventListener('submit',function(e){
  e.preventDefault();
  if(!validate())return;
  var msg=document.getElementById('formMsg');
  // Only ever post to the owner's Google Apps Script endpoint.
  if(/^https:\/\/script\.google\.com\//.test(ENQUIRY_ENDPOINT)&&window.fetch){
    msg.textContent='Sending your enquiry…';
    var submitBtn=document.querySelector('#enquiryForm button[type="submit"]');
    submitBtn.disabled=true;
    fetch(ENQUIRY_ENDPOINT,{method:'POST',mode:'no-cors',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(buildEnquiryData())}).then(function(){
      submitBtn.disabled=false;
      msg.textContent='Thank you — your enquiry has been received. Shrish Events will reply with a package and quote based on your requirements.';
      document.getElementById('enquiryForm').reset();
      document.querySelectorAll('#serviceChips .chip').forEach(function(c){c.setAttribute('aria-pressed','false');});
    },function(){submitBtn.disabled=false;openEmailEnquiry();});
  }else{
    openEmailEnquiry();
  }
});
document.getElementById('copyBtn').addEventListener('click',function(){
  if(!validate())return;
  var text=buildEnquiry(),msg=document.getElementById('formMsg');
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){
      msg.textContent='Enquiry copied — paste it into an email to shrishutkarsh0@gmail.com.';
    },function(){msg.textContent='Copy was blocked by the browser — use “Send enquiry” instead.';});
  }else{
    msg.textContent='Copy is not available here — use “Send enquiry” instead.';
  }
});
