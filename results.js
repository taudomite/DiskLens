'use strict';
function results(rows,label,prefix=null){
  const filters=element('div',undefined,'filters'),layout=element('div',undefined,'results');
  const main=card(),inspector=card(),scroll=element('div',undefined,'scroll');
  const footer=element('small'),chart=card('Phân bố dung lượng');
  main.classList.add('gridbox');inspector.classList.add('inspector');
  main.append(scroll,footer);layout.append(main,inspector);
  const filter=element('input');filter.placeholder='Lọc theo tên';filter.setAttribute('aria-label','Lọc theo tên');
  const checked=new Set();
  const review=button('Xem trước thao tác',()=>{
    const panel=openPanel('Xem trước thao tác');
    const selected=[...new Set([...checked].flatMap(r=>r.set))];
    panel.append(element('strong',selected.length+' tệp · '+size(sum(selected))),
      element('p','Không ghi đè. Mở từng tệp để xem xét và xác nhận riêng.'));
    for(const file of selected)panel.append(element('code',file.path+' · '+risk(file).split(' · ')[0]));
  },'shield');
  function select(name,items){
    const field=element('select');field.setAttribute('aria-label',name);
    for(const [text,value] of items)field.add(new Option(text,value));
    field.onchange=render;
    return field;
  }
  const level=select('Rủi ro',[['Rủi ro',''],['Cần xem xét','Cần xem xét'],['Thận trọng','Thận trọng'],['Được bảo vệ','Được bảo vệ']]);
  const minimum=select('Dung lượng',[['Tất cả',0],['≥ 100 MiB',100],['≥ 1 GiB',1024]]);
  const limit=select('Số dòng',[['Top 100',100],['Top 10',10],['Top 20',20]]);
  filter.oninput=render;
  if(prefix!==null){
    const up=button('',()=>browse(parentOf(prefix.slice(0,-1))),'back');
    up.disabled=!prefix;up.title='Thư mục cha';up.setAttribute('aria-label',up.title);
    filters.append(up);
  }else filters.append(limit);
  const columns=button('Cột',()=>{
    const panel=openPanel('Chọn cột hiển thị');
    for(const col of ['Tỷ lệ','Rủi ro','Sửa đổi','Tệp']){
      const wrap=element('label',col,'setting'),box=element('input');
      box.type='checkbox';box.checked=!hidden.has(col);
      box.onchange=()=>{if(box.checked)hidden.delete(col);else hidden.add(col);render();};
      wrap.prepend(box);panel.append(wrap);
    }
  });
  filters.append(filter,level,minimum,columns,review);
  const hidden=new Set(root().clientWidth<=570?['Tỷ lệ','Rủi ro','Sửa đổi','Tệp']:[]),meta=element('small');
  content.append(element('small','Chọn một dòng để xem chi tiết, nhấp đúp thư mục để duyệt.'),filters,meta,layout);
  if(prefix!==null)content.append(chart);
  let sort='Dung lượng logic',direction=-1;
  const bytes=r=>sum(r.set);
  const rating=r=>r.file?risk(r.file).split(' · ')[0]:r.path.startsWith('Windows/')?'Được bảo vệ':'Chưa rõ';
  const date=r=>Math.max(...r.set.map(f=>f.contentId));
  const keys={'Tên':r=>r.name,'Dung lượng logic':bytes,'Tỷ lệ':bytes,'Rủi ro':rating,'Sửa đổi':date,'Tệp':r=>r.set.length};
  function render(){
    checked.clear();
    const visible=rows.filter(r=>r.name.toLowerCase().includes(filter.value.toLowerCase())&&
      (!level.value||rating(r)===level.value)&&bytes(r)>=Number(minimum.value)*1048576)
      .sort((a,b)=>{const x=keys[sort](a),y=keys[sort](b);return direction*(typeof x==='number'?x-y:x.localeCompare(y,'vi'));})
      .slice(0,prefix===null?Number(limit.value):rows.length);
    const all=[...new Set(visible.flatMap(r=>r.set))];
    const total=sum(all);
    meta.textContent=(label||'D:/')+'　·　'+size(total)+'　·　'+all.length+' tệp';
    const table=element('table'),head=table.createTHead().insertRow(),body=table.createTBody();
    head.append(element('th'));
    for(const col of Object.keys(keys)){
      if(hidden.has(col))continue;
      const th=element('th');
      th.append(button(col+(sort===col?(direction<0?' ↓':' ↑'):''),()=>{
        direction=col===sort?-direction:1;sort=col;render();
      }));
      head.append(th);
    }
    function selection(){
      footer.textContent=visible.length+' dòng hiển thị　·　'+checked.size+' đã chọn';
      review.hidden=!checked.size;
      exportScope(checked.size?[...new Set([...checked].flatMap(r=>r.set))]:all);
    }
    selection();
    function focus(r,tr){
      for(const line of body.rows)line.classList.toggle('selected',line===tr);
      inspector.replaceChildren(icon(r.file?'file':'folder'),element('strong',r.name),element('small','D:/'+r.path));
      for(const [key,value] of [['Dung lượng logic',size(bytes(r))],['Tệp',r.set.length],['Có thể thu hồi','Chưa xác định']]){
        const line=element('div',key,'fact');line.append(element('b',value));inspector.append(line);
      }
      inspector.append(element('p',r.file?risk(r.file):rating(r)+' · Kiểm tra từng tệp trước khi dọn.','warning'));
      if(r.file)fileActions(r.file,inspector);
      else inspector.append(button('Duyệt thư mục',()=>open(r),'folder','openFolder'));
    }
    function open(r){
      if(r.file)details(r.file,()=>view(active,find.value));
      else{if(active!==4)view(4);browse(r.path);}
    }
    for(const [i,r] of visible.entries()){
      const tr=body.insertRow(),box=element('input');
      box.type='checkbox';box.setAttribute('aria-label','Chọn '+r.name);
      box.onchange=()=>{if(box.checked)checked.add(r);else checked.delete(r);selection();};
      tr.insertCell().append(box);
      const name=button(r.name,()=>focus(r,tr),r.file?'file':'folder','item');
      name.title=r.path;
      name.setAttribute('aria-label',r.name);
      name.replaceChildren(icon(r.file?'file':'folder'),element('span',r.name));
      tr.insertCell().append(name);
      tr.insertCell().textContent=size(bytes(r));
      if(!hidden.has('Tỷ lệ')){
        const pct=bytes(r)*100/total,cell=tr.insertCell();
        cell.style.setProperty('--pct',pct+'%');cell.className='percent';cell.textContent=pct.toFixed(1)+'%';
      }
      if(!hidden.has('Rủi ro'))tr.insertCell().append(element('span',rating(r),'badge level'+(rating(r)==='Thận trọng'?1:rating(r)==='Được bảo vệ'?2:0)));
      if(!hidden.has('Sửa đổi'))tr.insertCell().textContent=String(date(r)+1).padStart(2,'0')+'/12/2026';
      if(!hidden.has('Tệp'))tr.insertCell().textContent=r.set.length;
      tr.onclick=e=>{if(!e.target.closest('button,input'))focus(r,tr);};
      tr.ondblclick=e=>{if(!e.target.closest('input'))open(r);};
      name.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();open(r);}};
      name.onfocus=()=>focus(r,tr);
      if(!i)focus(r,tr);
    }
    scroll.replaceChildren(table);
    scroll.scrollTop=0;
    if(!visible.length){inspector.replaceChildren();scroll.append(element('p','Không tìm thấy mục phù hợp.'));}
    chart.hidden=!visible.length;
    if(prefix!==null){
      chart.replaceChildren(element('strong','Phân bố dung lượng'),band(visible.map(r=>[r.name,r.set]),name=>open(visible.find(r=>r.name===name)),true));
    }
  }
  render();
}
