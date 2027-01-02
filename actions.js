'use strict';
// Only virtual metadata lives here. The walkthrough can open a review but cannot approve it.
const actionNames={
  rename:'Đổi tên',copy:'Sao chép',move:'Di chuyển',
  hold:'Chuyển vào thư mục phục hồi',restore:'Khôi phục',purge:'Xóa tệp ảo'
};
const parentOf=path=>path.slice(0,path.lastIndexOf('/')+1);
const leafOf=path=>path.slice(path.lastIndexOf('/')+1);
const keyOf=path=>path.normalize('NFC').toLowerCase();
const folders=[...new Set(sample.flatMap(([, ...paths])=>paths.flatMap(path=>{
  const parts=path.split('/').slice(0,-1);
  return parts.map((_,i)=>parts.slice(0,i+1).join('/')+'/');
})))].filter(path=>/^(Videos|Documents|Downloads|Pictures)\//.test(path)).sort();
let sequence=0;
const activity=[];

function allowedActions(file){
  if(file.original)return ['restore','purge'];
  if(!folders.includes(parentOf(file.path))||!/[.](zip|7z|mp4|mov|jpg|png|pdf|xlsx|pptx)$/i.test(file.path))return [];
  return ['rename','copy','move','hold'];
}
function checkPlan(plan){
  const {file,source,kind,dest}=plan;
  if(!files.includes(file)||file.path!==source||!allowedActions(file).includes(kind))
    return 'Tệp đã thay đổi. Hãy chọn lại tệp.';
  if(kind==='purge')return '';
  const name=leafOf(dest);
  if(kind==='rename'){
    if(parentOf(dest)!==parentOf(source)||name.length>255||name.trim()!==name||
       !name||/^[.]|[<>:"/\\|?*\x00-\x1f~]|[. ]$/.test(name)||
       /^(con|prn|aux|nul|com[0-9]|lpt[0-9])\s*\./i.test(name))
      return 'Tên tệp không hợp lệ trên Windows.';
    if(!name.endsWith(source.slice(source.lastIndexOf('.'))))return 'Hãy giữ nguyên phần mở rộng của tệp.';
  }
  if(kind==='hold'){
    if(dest!==parentOf(source)+'DiskLens Recovery/'+leafOf(source))return 'Thư mục phục hồi không hợp lệ.';
  }else if(!folders.includes(parentOf(dest)))return 'Thư mục đích không hợp lệ.';
  if(kind==='restore'&&dest!==file.original)return 'Đường dẫn gốc đã thay đổi.';
  if(kind=== 'move'||kind==='copy'){
    if(leafOf(dest)!==leafOf(source))return 'Tên tệp đã thay đổi.';
  }
  if(files.some(f=>keyOf(f.path)===keyOf(dest))||folders.some(dir=>keyOf(dir)===keyOf(dest+'/')))
    return 'Tên đã tồn tại. Hãy chọn tên hoặc thư mục khác. DiskLens không ghi đè.';
  return '';
}
function fileActions(file,host=content){
  const bar=element('div',undefined,'operation');
  for(const kind of allowedActions(file)){
    const b=element('button',actionNames[kind],kind==='purge'?'danger':'choice');
    b.dataset.action=kind;
    b.onclick=()=>editAction(file,kind);
    bar.append(b);
  }
  host.append(bar);
}
function editAction(file,kind,returnTo){
  const source=file.path;
  const review=dest=>reviewAction(Object.freeze({file,kind,source,dest}));
  if(kind==='restore')return review(file.original);
  if(kind==='hold')return review(parentOf(source)+'DiskLens Recovery/'+leafOf(source));
  if(kind==='purge')return review(null);
  const panel=openPanel(actionNames[kind]);
  const rename=kind==='rename';
  const input=element(rename?'input':'select');
  input.id='destination';
  if(rename){
    input.value=leafOf(source);
    input.maxLength=255;
    input.autocomplete='off';
  }else{
    for(const folder of folders){
      if(folder!==parentOf(source))input.add(new Option('D:/'+folder,folder));
    }
  }
  const label=element('label',rename?'Tên mới, giữ nguyên đuôi tệp':'Thư mục đích trên ổ ảo');
  label.htmlFor=input.id;
  const error=element('p',undefined,'problem');
  error.setAttribute('role','alert');
  const next=operation('Xem trước',()=>{
    const dest=rename?parentOf(source)+input.value:input.value+leafOf(source);
    error.textContent=checkPlan({file,kind,source,dest});
    if(!error.textContent)review(dest);
  });
  panel.append(element('code','D:/'+source),label,input,error,next);
  input.focus({preventScroll:true});
  if(rename)input.setSelectionRange(0,input.value.lastIndexOf('.'));
}
function reviewAction(plan){
  const {kind,file,source,dest}=plan;
  const panel=openPanel(actionNames[kind]+' · '+size(file.size));
  const purge=kind==='purge';
  const challenge='DELETE '+(++sequence);
  const typed=element('input');
  const cancel=element('button','Hủy');
  cancel.onclick=closePanel;
  cancel.className='cancel';
  const error=element('p',checkPlan(plan),'problem');
  error.setAttribute('role','alert');
  const confirm=operation('Xác nhận trên ổ ảo',()=>{
    if(playing||!confirm.isConnected||purge&&typed.value!==challenge)return;
    error.textContent=checkPlan(plan);
    if(error.textContent)return;
    if(purge)files.splice(files.indexOf(file),1);
    else if(kind==='copy'){
      files.push({...file,path:dest});
      files.sort((a,b)=>b.size-a.size);
    }else{
      file.original=kind==='hold'?source:null;
      file.path=dest;
    }
    activity.unshift({kind,source,dest});
    updateStats();
    view(8);
  });
  confirm.disabled=purge||Boolean(error.textContent);
  panel.append(element('code','Từ D:/'+source));
  if(dest)panel.append(element('code','Đến D:/'+dest));
  if(purge){
    const label=element('label','Xóa khỏi phiên ảo. Nhập '+challenge+' để xác nhận.');
    label.htmlFor=typed.id='challenge';
    typed.autocomplete='off';
    typed.oninput=()=>{confirm.disabled=typed.value!==challenge;};
    panel.append(label,typed);
  }else{
    panel.append(element('p',kind==='copy'?'Giữ tệp gốc. Dung lượng ảo tăng '+size(file.size)+'.':'Dung lượng không đổi. Chỉ thay đổi tệp ảo.'));
  }
  const buttons=element('div',undefined,'operation');
  buttons.append(cancel,confirm);
  panel.append(error,buttons);
  if(!playing)cancel.focus({preventScroll:true});
}
