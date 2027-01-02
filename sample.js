'use strict';
// Synthetic file metadata only. Each line represents one content item and its copies.
const sample = [
  [4380,'Videos/Đà Lạt/Đồi thông.mp4'],
  [3160,'Videos/Đà Lạt/Bình minh.mov'],
  [2690,'Videos/Hà Nội/Phố cổ.mp4'],
  [1840,'Videos/Hà Nội/Hồ Tây.mp4','Downloads/Hồ Tây (1).mp4'],
  [2260,'Downloads/Album mùa hè.zip','Documents/Sao lưu/Album mùa hè.zip'],
  [1250,'Downloads/Tư liệu.zip'],
  [680,'Downloads/Phông chữ.7z'],
  [230,'Documents/Thiết kế/Bản in.pdf'],
  [21,'Documents/Thiết kế/Màu sắc.pdf','Downloads/Màu sắc.pdf'],
  [98,'Documents/Tài liệu/Khảo sát.xlsx'],
  [280,'Documents/Tài liệu/Trình bày.pptx'],
  [850,'Pictures/Studio/Ảnh gốc.tif'],
  [75,'Pictures/Studio/Ảnh bìa.png','Pictures/Chia sẻ/Ảnh bìa.png'],
  [18,'Pictures/Chia sẻ/Hoàng hôn.jpg'],
  [1560,'Projects/Atlas/target/debug/atlas.pdb'],
  [860,'Projects/Atlas/target/debug/atlas.exe'],
  [455,'Projects/Atlas/target/release/atlas.exe'],
  [125,'Projects/Atlas/build/atlas.log'],
  [315,'Projects/Studio/node_modules/compiler/bin/compiler.exe'],
  [70,'Projects/Studio/node_modules/editor/editor.js'],
  [27,'Projects/Studio/build/render.tmp'],
  [7,'Projects/Studio/src/index.ts'],
  [2140,'Windows/System32/core.dll'],
  [730,'Windows/System32/driver.sys']
];
let snapshots=[];
function resetSample(){
  files=sample.flatMap(([mib,...paths],contentId)=>paths.map(path=>({
    path,contentId,size:mib*1048576
  }))).sort((a,b)=>b.size-a.size);
  snapshots=[18,12,0].map(start=>files.filter(f=>f.contentId>=start));
  activity.length=0;
  updateStats();
}
function updateStats(){
  $('stats').textContent=files.length+' tệp ảo · '+size(sum(files));
}
function operation(label,action){
  const b=element('button',label,'primary');
  b.onclick=action;
  return b;
}
function details(f,returnTo){
  clear();
  exportScope([f]);
  back(returnTo);
  content.append(element('p',risk(f),'warning'),element('code','D:/'+f.path),element('p',size(f.size)+' · Tệp ảo'));
  const copies=files.filter(other=>other.contentId===f.contentId && other!==f);
  for(const copy of copies)content.append(element('p','Trùng với '+copy.path));
  fileActions(f);
}
function historyView(){
  exportScope([]);
  content.append(element('strong','Lịch sử quét · D: (ổ ảo)'));
  if(activity.length){
    const {kind,source,dest}=activity[0];
    const result=element('p','✓ '+actionNames[kind]+' thành công trên ổ ảo · '+(dest||source),'success');
    result.setAttribute('role','status');
    content.append(result);
  }
  for(const file of files.filter(f=>f.original)){
    content.append(operation('Khôi phục · '+file.path.split('/').pop(),()=>details(file,()=>view(8))));
  }
  const chart=card('Dung lượng logic');
  const data=snapshots.map(sum),max=Math.max(...data,1);
  const graph=document.createElementNS('http://www.w3.org/2000/svg','svg');
  graph.setAttribute('viewBox','0 0 800 115');
  graph.setAttribute('preserveAspectRatio','none');
  graph.setAttribute('class','trend');
  graph.setAttribute('aria-hidden','true');
  const line=document.createElementNS(graph.namespaceURI,'polyline');
  line.setAttribute('points',data.map((n,i)=>[i*800/(data.length-1),111-n*106/max].join(',')).join(' '));
  graph.append(line);chart.append(graph);content.append(chart);
  const table=element('table',undefined,'versions');
  const header=table.createTHead().insertRow();
  for(const name of ['Lần quét','Số tệp','Tổng','Thay đổi'])header.append(element('th',name));
  const body=table.createTBody();
  snapshots.forEach((set,i)=>{
    const delta=i?sum(set)-sum(snapshots[i-1]):0;
    const tr=body.insertRow(0);
    tr.append(element('th','#'+(i+1)),element('td',set.length),element('td',size(sum(set))),
      element('td',i?(delta>0?'+':'')+size(delta):'—'));
  });
  const save=card('Lưu tổng số liệu để so sánh giữa các lần quét ổ ảo.');
  save.append(operation('Lưu ảnh chụp',()=>{
    snapshots.push(files.map(({size})=>({size})));
    view(8);
  }));
  content.insertBefore(save,chart);
  content.append(table,element('p','Dữ liệu chỉ tồn tại trong phiên này. Đặt lại dữ liệu để trở về trạng thái ban đầu.'));
  if(activity.length)content.append(element('strong','Thao tác trong phiên'));
  for(const {kind,source,dest} of activity){
    content.append(element('p',actionNames[kind]+' · '+source+(dest?' → '+dest:'')));
  }
}
