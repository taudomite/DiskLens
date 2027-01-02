'use strict';
const $ = id => document.getElementById(id);
const content = $('content'), pointer = $('pointer'), find = $('find');
const tabs = ['Tổng quan','Tệp lớn nhất','Loại tệp','Tệp trùng lặp','Duyệt thư mục','Thư mục lớn nhất','Dọn dẹp','Dữ liệu lập trình','Lịch sử lưu trữ','Cài đặt'];
const colors = ['#008777','#5077cf','#9974d9','#e89d4b','#5e97aa'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let files = [], active = 0, timer, playing = false, step = 0;
const sum = rows => rows.reduce((n,f)=>n+f.size,0);
const size = n => {
  const unit = n>=1073741824?3:n>=1048576?2:n>=1024?1:0;
  return (n/1024**unit).toLocaleString('vi-VN',{maximumFractionDigits:2})+' '+['B','KiB','MiB','GiB'][unit];
};
function element(tag,text,cls){
  const e=document.createElement(tag);
  if(text!==undefined)e.textContent=text;
  if(cls)e.className=cls;
  return e;
}
function groups(key){
  const map=new Map();
  for(const file of files){
    const name=key(file);
    if(!map.has(name))map.set(name,[]);
    map.get(name).push(file);
  }
  return [...map].sort((a,b)=>sum(b[1])-sum(a[1]));
}
function clear(){
  closePanel();
  content.replaceChildren();
  content.scrollTop=0;
  content.classList.remove('enter');
  void content.offsetWidth;
  content.classList.add('enter');
}
function back(action){
  const b=element('button','← Quay lại');
  b.onclick=action;
  content.append(b);
}
function list(rows,group,goBack=()=>view(active)){
  clear();
  if(group)back(goBack);
  results(rows.map(f=>({name:leafOf(f.path),path:f.path,set:[f],file:f})),group||'D:/');
}
function view(index,search=''){
  active=index;
  find.value=search;
  $('defaults').hidden=index!==9;
  $('csv').hidden=$('again').hidden=index===9;
  $('page').textContent=tabs[index];
  $('title').textContent=index===0?'Tổng quan lưu trữ':tabs[index];
  [...$('tabs').children].forEach(b=>b.setAttribute('aria-pressed',b.id==='tab'+index));
  clear();
  exportScope(files);
  if(index===0)return overview();
  if(index===2)return types(false);
  if(index===3)return duplicates();
  if(index>=4)return extraView(index);
  if(index===1){
    list(files.filter(f=>f.path.toLowerCase().includes(search.trim().toLowerCase())));
    return;
  }
}
const script=[
  ['#tab0','Xem phân bố dung lượng trên ổ đĩa ảo.'],
  ['.largest .item','Mở thư mục chiếm nhiều dung lượng nhất.'],
  ['.openFolder','Mở thư mục con và xem các tệp bên trong.'],
  ['#tab5','So sánh các thư mục theo dung lượng.'],
  ['#tab1','Xếp tệp theo dung lượng từ lớn đến nhỏ.'],
  ['#find','Tìm nhanh các tệp ZIP bằng tên.'],
  ['.item','Kiểm tra vị trí và mức rủi ro của tệp nén.'],
  ['[data-action="hold"]','Xem trước đường dẫn phục hồi. Hướng dẫn sẽ không xác nhận thay bạn.'],
  ['#tab2','So sánh dung lượng theo phần mở rộng.'],
  ['#tab3','Tìm các bản sao trên ổ đĩa ảo.'],
  ['.item','Đối chiếu đường dẫn của các bản trùng.'],
  ['#tab6','Xem các mục cần kiểm tra trước khi dọn dẹp.'],
  ['#tab7','Xem dung lượng thư mục biên dịch và thư viện.'],
  ['#tab8','Theo dõi thay đổi giữa các lần quét ổ đĩa ảo.'],
  ['#tab9','Bạn có thể đổi giao diện và giảm chuyển động tại đây.'],
  ['#tab0','Trở về tổng quan. Bạn có thể bấm vào giao diện để tự thử.']
];
function pause(){
  clearTimeout(timer);
  playing=false;
  pointer.setAttribute('hidden','');
  document.querySelectorAll('#experience .aim,#experience .hit').forEach(el=>el.classList.remove('aim','hit'));
  $('play').textContent='Tiếp tục';
  $('hint').textContent='Bạn đang điều khiển. Chọn một mục hoặc nhập tên tệp.';
}
function run(){
  closePanel();
  const [selector,caption]=script[step];
  const target=document.querySelector('#experience '+selector);
  if(!target){
    const next=script.findIndex(([id],i)=>i>step&&id.startsWith('#tab'));
    if(next<0)return pause();
    step=next;
    return run();
  }
  if(content.contains(target)){
    for(let parent=target.parentElement;parent&&parent!==content.parentElement;parent=parent.parentElement){
      const rect=target.getBoundingClientRect(),bounds=parent.getBoundingClientRect();
      if(rect.bottom>bounds.bottom||rect.top<bounds.top)parent.scrollTop+=rect.top-bounds.top-12;
    }
  }
  if($('tabs').contains(target)){
    const tabsBox=$('tabs');
    const side=tabsBox.parentElement;
    if(side.scrollHeight>side.clientHeight)side.scrollTop=target.offsetTop-side.clientHeight/2+target.offsetHeight/2;
    tabsBox.scrollLeft=target.offsetLeft-tabsBox.clientWidth/2+target.offsetWidth/2;
  }
  const box=target.getBoundingClientRect(),win=document.querySelector('.window').getBoundingClientRect();
  pointer.toggleAttribute('hidden',reduce.matches||$('experience').classList.contains('still'));
  pointer.style.transform='translate('+(box.left-win.left+box.width*.56)+'px,'+(box.top-win.top+box.height*.55)+'px)';
  $('hint').textContent=caption;
  target.classList.add('aim');
  timer=setTimeout(()=>{
    target.classList.add('hit');
    timer=setTimeout(()=>{
      target.classList.remove('hit','aim');
      function advance(){
        step=(step+1)%script.length;
        timer=setTimeout(run,2400);
      }
      if(target===find && !reduce.matches && !$('experience').classList.contains('still')){
        const type=n=>{
          view(1,'.zip'.slice(0,n));
          if(n===4)advance();
          else timer=setTimeout(()=>type(n+1),170);
        };
        type(1);
      }else{
        if(target===find)view(1,'.zip');
        else target.click();
        advance();
      }
    },160);
  },850);
}
function start(restart){
  pause();
  if(restart){step=0;view(0);}
  playing=true;
  $('play').textContent='Tạm dừng';
  run();
}
function init(){
  resetSample();

  setupDesktop();
  [0,4,1,5,2,6,3,7,8,9].forEach(i=>{
    if(i===0||i===6)$('tabs').append(element('small',i===0?'PHÂN TÍCH':'QUẢN LÝ DỮ LIỆU'));
    const title=tabs[i];
    const b=element('button'),icon=element('img');
    icon.src='icons/'+['dashboard','largest','chart','duplicate','foldertree','folder','clean','code','history','settings'][i]+'.svg';
    icon.width=17;icon.alt='';
    b.id='tab'+i;b.append(icon,title);b.onclick=()=>view(i);
    $('tabs').append(b);
  });
  find.oninput=()=>{manual();view(1,find.value);};
  const panel=document.querySelector('.window');
  function manual(){
    pause();
    step=0;
  }
  for(const event of ['pointerdown','keydown','focusin','wheel'])panel.addEventListener(event,manual);
  panel.addEventListener('click',e=>{if(e.isTrusted)manual();},true);
  $('play').onclick=()=>playing?pause():start(false);
  $('reset').onclick=()=>start(true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});
  view(0);
  if(reduce.matches)pause();else start(true);
}
try{init();}catch(error){
  console.error(error);
  pause();
  content.textContent='Không tạo được ổ đĩa ảo.';
  $('hint').textContent='Tải lại trang để thử lại.';
  document.querySelectorAll('#experience button,#experience input').forEach(b=>b.disabled=true);
}
