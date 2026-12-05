(function(){
/* 自绘语言菜单。依赖 i18n.js：通过 #lang-select 的 value 与 change 事件读写语言。 */
var wrap=document.querySelector('.lang');
if(!wrap)return;
var btn=wrap.querySelector('.lang-btn');
var menu=wrap.querySelector('.lang-menu');
var sel=document.getElementById('lang-select');
if(!btn||!menu||!sel)return;
var items=Array.prototype.slice.call(menu.querySelectorAll('[role="option"]'));
var isOpen=false;

/* 有 JS 才启用自绘：html.js 让 CSS 隐藏原生 select，并使其不可聚焦、对读屏隐藏 */
document.documentElement.classList.add('js');
sel.tabIndex=-1;
sel.setAttribute('aria-hidden','true');

function sync(){
  var v=sel.value;
  items.forEach(function(li){li.setAttribute('aria-selected',li.getAttribute('data-value')===v?'true':'false');});
}
function currentIndex(){
  var v=sel.value;
  for(var i=0;i<items.length;i++){if(items[i].getAttribute('data-value')===v)return i;}
  return 0;
}
/* 保证菜单不超出视口左缘：必要时向右平移 */
function place(){
  menu.style.right='0px';
  var r=btn.getBoundingClientRect();
  var x=r.right-menu.offsetWidth-12;
  if(x<0)menu.style.right=x+'px';
}
function setOpen(o){
  isOpen=o;
  wrap.classList.toggle('is-open',o);
  btn.setAttribute('aria-expanded',o?'true':'false');
}
function open(){
  sync();
  place();
  setOpen(true);
  items[currentIndex()].focus({preventScroll:true});
}
/* force：强制把焦点还给按钮；否则仅当焦点仍在菜单内时才归还，避免抢走用户点击的焦点 */
function close(force){
  if(!isOpen)return;
  setOpen(false);
  if(force||wrap.contains(document.activeElement))btn.focus({preventScroll:true});
}
function choose(i){
  var v=items[i].getAttribute('data-value');
  if(v!==sel.value){
    sel.value=v;
    sel.dispatchEvent(new Event('change',{bubbles:true}));
  }
  sync();
  close(true);
}
function move(i){
  var n=items.length;
  items[(i%n+n)%n].focus({preventScroll:true});
}

btn.addEventListener('click',function(){isOpen?close(true):open();});
btn.addEventListener('keydown',function(e){
  if(!isOpen&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();open();}
});

items.forEach(function(li,i){
  li.addEventListener('click',function(){choose(i);});
  li.addEventListener('keydown',function(e){
    switch(e.key){
      case 'ArrowDown':e.preventDefault();move(i+1);break;
      case 'ArrowUp':e.preventDefault();move(i-1);break;
      case 'Home':e.preventDefault();move(0);break;
      case 'End':e.preventDefault();move(items.length-1);break;
      case 'Enter':case ' ':case 'Spacebar':e.preventDefault();choose(i);break;
      case 'Tab':close(true);break;
    }
  });
});

document.addEventListener('keydown',function(e){
  if(isOpen&&(e.key==='Escape'||e.key==='Esc')){e.preventDefault();close(true);}
});
document.addEventListener('pointerdown',function(e){
  if(isOpen&&!wrap.contains(e.target))close(false);
});
window.addEventListener('scroll',function(){if(isOpen)close(false);},{passive:true});
sel.addEventListener('change',sync);

sync();
})();
