// v11 clean: sticky CTA only after hero, so it never covers hero buttons
(function(){
  var bars=document.querySelectorAll('.sticky-cta,.sticky');
  if(!bars.length)return;
  function on(){var s=window.scrollY>720;bars.forEach(function(b){b.classList.toggle('show',s);});}
  window.addEventListener('scroll',on,{passive:true});on();
})();
