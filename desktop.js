'use strict';
const prefs={theme:'light',scale:100,threshold:85};
const capacity=32*1024**3;
const root=()=>$('experience');
function icon(name){
  const image=element('img');
  image.src='icons/'+name+'.svg';image.alt='';image.width=16;
  return image;
}
function button(text,fn,symbol,cls){
  const b=element('button',text,cls);
  if(symbol)b.prepend(icon(symbol));
  b.onclick=fn;
  return b;
}
function card(heading,symbol){
  const box=element('div',undefined,'card');
  if(heading){
    const name=element('strong',heading);
    if(symbol)name.prepend(icon(symbol));
    box.append(name);
  }
  return box;
}
function applyTheme(){
  const night=prefs.theme==='night'||(prefs.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
  root().classList.toggle('night',night);
  $('theme').replaceChildren(icon(night?'sun':'moon'));
  root().style.setProperty('--scale',prefs.scale/100);
}
function setupDesktop(){
  applyTheme();
  $('theme').onclick=()=>{
    prefs.theme=root().classList.contains('night')?'light':'night';
    applyTheme();
    if(active===9)view(9);
  };
  $('scan').onclick=()=>{
    const panel=openPanel('Chọn thư mục trên ổ ảo');
    for(const path of ['',...groups(f=>f.path.split('/')[0]).map(([name])=>name+'/')]){
      panel.append(button('D:/'+path,()=>{view(4);browse(path);},'folder'));
    }
  };
  $('again').onclick=()=>{
    const path=content.dataset.folder;
    updateStats();
    if(active===4&&path!==undefined)browse(path);
    else view(active,find.value);
    $('hint').textContent='Đã tính lại dung lượng từ các tệp trên ổ ảo.';
  };
  $('restore-sample').onclick=()=>{pause();step=0;resetSample();view(0);};
  $('csv').onclick=()=>{
    const panel=openPanel('Xem trước CSV · Dữ liệu ảo');
    const rows=visibleFiles.map(f=>'"'+f.path.replaceAll('"','""')+'",'+f.size);
    panel.append(element('pre',['Path,Bytes',...rows].join('\n')));
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&$('overlay')){pause();closePanel();}
  });
}
function closePanel(){
  if(!$('overlay'))return;
  $('overlay').remove();
  for(const el of document.querySelectorAll('.sidebar,.workspace header,.tools,#content > *'))el.inert=false;
  content.classList.remove('locked');
}
function openPanel(title){
  closePanel();
  content.classList.remove('enter');
  content.classList.add('locked');
  for(const el of document.querySelectorAll('.sidebar,.workspace header,.tools,#content > *'))el.inert=true;
  const shade=element('div');shade.id='overlay';
  const panel=card(title,'shield');
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-label',title);
  const close=button('',closePanel,'close','close');
  close.setAttribute('aria-label','Đóng');
  panel.prepend(close);
  shade.append(panel);content.append(shade);
  if(!playing)close.focus({preventScroll:true});
  return panel;
}
function categoryGroups(){
  const order=['Video','Lưu trữ','Mã nguồn và dữ liệu','Ảnh','Khác'];
  return groups(category).sort(([a],[b])=>order.indexOf(a)-order.indexOf(b));
}
function category(f){
  const ext=f.path.split('.').pop().toLowerCase();
  if(['mp4','mov'].includes(ext))return 'Video';
  if(['7z','zip'].includes(ext))return 'Lưu trữ';
  if(['tif','jpg','png'].includes(ext))return 'Ảnh';
  if(f.path.startsWith('Projects/'))return 'Mã nguồn và dữ liệu';
  return 'Khác';
}
function band(rows,action,labels=false){
  const track=element('div',undefined,labels?'band map':'band');
  for(const [i,[name,set]] of rows.entries()){
    const title=name+' · '+size(sum(set));
    const part=button('',()=>action(name,set));
    if(labels)part.append(element('span',name),element('small',size(sum(set))));
    part.title=title;part.setAttribute('aria-label',title);
    part.style.flex=sum(set)+' 1 0%';
    part.style.background=colors[i%colors.length];
    track.append(part);
  }
  return track;
}
function legend(rows,action){
  const box=element('div',undefined,'legend');
  rows.forEach(([name,set],i)=>{
    const b=button('',()=>action(name,set),null,'item');
    const dot=element('i');dot.style.background=colors[i%colors.length];
    b.append(dot,element('span',name),element('b',size(sum(set))));
    box.append(b);
  });
  return box;
}
function overview(){
  const used=sum(files),pct=100*used/capacity;
  const suggested=sum(files.filter(f=>/\.(tmp|log|zip|7z)$/i.test(f.path)));
  const metrics=element('div',undefined,'metrics');
  for(const [name,val,img] of [['Tổng dung lượng',size(capacity),'drive'],['Đã sử dụng',size(used),'chart'],['Còn trống',size(capacity-used),'db'],['Gợi ý dọn dẹp',size(suggested),'clean']]){
    const box=card(name,img);box.append(element('div',val,'value'));metrics.append(box);
  }
  const drive=card('D:  ·  Ổ đĩa ảo','drive');
  const meter=element('div',undefined,'meter');
  const fill=element('div');fill.style.width=Math.min(100,pct)+'%';
  if(pct>=prefs.threshold)fill.style.background='#e7a04c';
  meter.append(fill);
  drive.prepend(button('Quét ổ',()=>view(4),'scan','right'));
  drive.append(meter,element('small',size(used)+' / '+size(capacity)+'　·　Còn trống '+size(capacity-used)+'　·　'+pct.toFixed(1)+'%'));
  const pair=element('div',undefined,'pair'),chart=card('Phân bố dung lượng'),largest=card('Thư mục lớn nhất');
  const categories=categoryGroups(),open=(name,set)=>list(set,name);
  chart.append(band(categories,open),legend(categories,open));
  largest.classList.add('largest');
  largest.append(legend(groups(f=>f.path.split('/')[0]).slice(0,4),name=>{view(4);browse(name+'/');}));
  pair.append(chart,largest);
  content.append(element('small','Theo dõi dung lượng và tìm nguyên nhân gây đầy ổ đĩa.'));
  if(pct>=prefs.threshold)content.append(element('p','⚠　Ổ đĩa sắp đầy　 D:  (≥ '+prefs.threshold+'%)','warning'));
  content.append(metrics,
    element('strong','Ổ đĩa cục bộ'),drive,element('strong','Lần quét gần nhất'),
    element('small','D:/　·　'+files.length+' tệp　·　'+size(used)+'　·　Đã quét xong'),pair);
}
function types(extension){
  const rows=extension?groups(f=>f.path.split('.').pop().toUpperCase()):categoryGroups();
  const chooser=element('div',undefined,'filters');
  for(const [label,mode] of [['Nhóm dữ liệu',false],['Đuôi tệp',true]]){
    chooser.append(button(label,()=>{clear();types(mode);},null,mode===extension?'on':''));
  }
  const pair=element('div',undefined,'pair'),chart=card('Phân bố dung lượng'),items=card(extension?'Đuôi tệp':'Nhóm dữ liệu');
  const ring=element('div',undefined,'ring');
  const total=sum(files);let start=0;
  ring.style.background='conic-gradient('+rows.map(([,set],i)=>{
    const from=start;start+=360*sum(set)/total;
    return colors[i%colors.length]+' '+from+'deg '+start+'deg';
  }).join(',')+')';
  ring.append(element('b',size(total)));chart.append(ring);
  items.append(legend(rows,(name,set)=>list(set,name)));
  pair.append(chart,items);content.append(chooser,pair);
}
function duplicates(){
  const intro=card('So sánh các bản sao trên ổ đĩa ảo. Luôn giữ ít nhất một bản.');
  const matches=element('div');
  function compare(){
    const rows=groups(f=>f.contentId).filter(([,set])=>set.length>1);
    exportScope(rows.flatMap(([,set])=>set));
    matches.replaceChildren(element('small','Nhóm dữ liệu　'+rows.length+'　·　Bỏ qua　0'));
    for(const [,set] of rows){
      const line=element('div',undefined,'match');
      const b=button(set.length+' × '+size(set[0].size)+'　 '+set[0].path,()=>list(set,'Tệp trùng lặp'),'arrow','item');
      line.append(b);matches.append(line);
    }
  }
  intro.append(button('So sánh nội dung',()=>{compare();matches.prepend(element('p','Đã đối chiếu '+files.length+' tệp ảo.'));},'duplicate','accent'));
  compare();content.append(intro,matches);
}
function settings(){
  const box=card(),privacy=card('Dữ liệu ảo chỉ tồn tại trong phiên này.','shield');
  function choice(title,key,items){
    const row=element('div',undefined,'setting');row.append(element('span',title));
    items.forEach(([label,value])=>row.append(button(label,()=>{prefs[key]=value;applyTheme();view(9);},null,prefs[key]===value?'on':'')));
    box.append(row);
  }
  choice('Giao diện','theme',[['Hệ thống','auto'],['Sáng','light'],['Tối','night']]);
  choice('Tỷ lệ giao diện','scale',[['100%',100],['90%',90],['110%',110]]);
  const row=element('div',undefined,'setting');
  for(const [key,label] of [['still','Giảm hiệu ứng'],['dense','Dòng thu gọn']]){
    const wrap=element('label',label),input=element('input');input.type='checkbox';input.checked=root().classList.contains(key);
    input.onchange=()=>root().classList.toggle(key,input.checked);
    wrap.prepend(input);row.append(wrap);
  }
  box.append(row);
  privacy.append(element('p','Không ghi đè. Chỉ có thể xóa tệp ảo đã chuyển vào thư mục phục hồi.','warning'));
  const slider=element('input'),output=element('span',prefs.threshold+'%');
  slider.type='range';slider.min=50;slider.max=99;slider.value=prefs.threshold;slider.setAttribute('aria-label','Ngưỡng cảnh báo ổ đĩa');
  slider.oninput=()=>{prefs.threshold=Number(slider.value);output.textContent=prefs.threshold+'%';};
  const scan=card('Ngưỡng cảnh báo ổ đĩa');scan.append(slider,output);
  $('defaults').onclick=()=>{prefs.theme='light';prefs.scale=100;prefs.threshold=85;root().classList.remove('still','dense');applyTheme();view(9);};
  content.append(element('strong','Giao diện'),box,element('strong','An toàn và quyền riêng tư'),privacy,element('strong','Quét và dữ liệu'),scan);
}
