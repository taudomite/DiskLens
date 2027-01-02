'use strict';
let visibleFiles=[];
function exportScope(rows){
  visibleFiles=rows;
  $('csv').disabled=!rows.length;
}
function risk(f){
  if(f.path.startsWith('Windows/'))return 'Được bảo vệ · Tệp hệ thống. Thao tác bị khóa.';
  if(f.path.startsWith('Projects/'))return 'Cần xem xét · Thay đổi có thể ảnh hưởng tới dự án.';
  if(/[.](zip|7z)$/i.test(f.path))return 'Thận trọng · Kiểm tra nội dung và bản sao lưu trước khi dọn.';
  return 'Cần xem xét · Kiểm tra bản gốc trước khi dọn tệp trùng.';
}
function browse(prefix){
  clear();
  content.dataset.folder=prefix;
  const rows=files.filter(f=>f.path.startsWith(prefix)),dirs=new Map(),leaves=[];
  exportScope(rows);
  for(const f of rows){
    const rest=f.path.slice(prefix.length);
    if(!rest.includes('/')){leaves.push(f);continue;}
    const folder=rest.split('/')[0];
    if(!dirs.has(folder))dirs.set(folder,[]);
    dirs.get(folder).push(f);
  }
  results([...dirs].map(([name,set])=>({name,set,path:prefix+name+'/'}))
    .concat(leaves.map(file=>({name:leafOf(file.path),path:file.path,set:[file],file}))), 'D:/'+prefix,prefix);
}
function extraView(index){
  if(index===4)return browse('');
  if(index===9)return settings();
  let rows,description;
  if(index===5){
    const dirs=new Map();
    for(const f of files){
      let path='';
      for(const part of f.path.split('/').slice(0,-1)){
        path+=part+'/';
        if(!dirs.has(path))dirs.set(path,[]);
        dirs.get(path).push(f);
      }
    }
    rows=[...dirs].sort((a,b)=>sum(b[1])-sum(a[1]));
    return results(rows.map(([path,set])=>({path,name:path.slice(0,-1),set})),'D:/');
  }
  if(index===6){
    rows=[['Thư mục trống',[],'folder'],
      ['Đuôi tệp tạm',files.filter(f=>/\.tmp$/i.test(f.path)),'file'],
      ['Nhật ký',files.filter(f=>/\.log$/i.test(f.path)),'list'],
      ['Lưu trữ',files.filter(f=>/\.(zip|7z)$/i.test(f.path)),'archive']];
    description='Chọn một nhóm để xem cảnh báo. Chuyển tệp vào thư mục phục hồi không giải phóng dung lượng.';
  }
  if(index===7){
    rows=[['Rust · target','/target/'],['Node.js · node_modules','/node_modules/'],['Kết quả biên dịch','/build/']]
      .map(([name,folder])=>[name,files.filter(f=>f.path.includes(folder))]);
    description='Thư mục phát triển trên ổ ảo. Chọn từng nhóm để kiểm tra tệp.';
  }
  if(index===8)return historyView();
  exportScope([...new Set(rows.flatMap(([,set])=>set))]);
  content.append(card(description,'info'));
  const grid=element('div',undefined,'pair');
  for(const [name,set,symbol] of rows){
    const panel=card(name,symbol);
    panel.append(element('div',size(sum(set)),'value'),element('small',set.length+(name==='Thư mục trống'?' thư mục':' tệp')+'　·　Có thể thu hồi　Chưa xác định'));
    if(set.length)panel.append(button('Chi tiết mục',()=>list(set,name),'arrow','item'));
    grid.append(panel);
  }
  content.append(grid);
}
