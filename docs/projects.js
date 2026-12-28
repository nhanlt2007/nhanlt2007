const $ = id => document.getElementById(id);
const owner = 'nhanlt2007', github = 'https://github.com/'+owner+'/';
const pages = 'https://'+owner+'.github.io/';
const curated = new Map([
  ['minh-chung-rag', ['Minh Chứng','AI & RAG','Tìm bằng chứng cho câu trả lời tiếng Việt. Đổi thuật toán trên bản đồ 3D để xem thứ hạng của từng đoạn văn thay đổi ra sao.','Python · FastAPI · BM25 · E5 · Qwen', pages+'minh-chung-rag/','minh.jpg']],
  ['opensight',['OpenSight','Thị giác máy tính','Theo dõi từng xe trong video giao thông và dự báo quỹ đạo trong hai giây tiếp theo.','Rust · PyTorch · OpenCV · Python',null,'https://raw.githubusercontent.com/nhanlt2007/opensight/0fa35ccae12b3261a995bb7a598ad55e1a672980/assets/demo_preview.gif']],
  ['evidroute',['EvidRoute','AI & RAG','Đối chiếu trích dẫn với nguồn, nhận diện vòng lặp và chọn mô hình theo ngân sách của tác nhân AI.','Rust · Python · PyO3 · RAG',null,'evidroute.svg']],
  ['verifiable-rag',['Đối Chiếu','Tài chính','Lần theo biến động lợi nhuận đến từng dòng trong báo cáo tài chính tiếng Việt.','Python · SQLite · FastAPI · RAG',pages+'verifiable-rag/','finance.jpg']],
  ['settlement-liquidity',['Settlement Liquidity','Tài chính','Đối soát giao dịch và so sánh các phương án dự phòng thanh khoản với dữ liệu mô phỏng.','Python · SQL · Tối ưu hóa']],
  ['quant-guard',['Quant Guard','AI & RAG','Đo độ tin cậy của tác nhân AI bằng vector và phân bổ yêu cầu theo chi phí, độ trễ.','Rust · PyO3 · Python · Kalman']],
]);
const labs = [
  ['Digit Atlas','Toán & ML','Dịch một chữ số viết tay đi một pixel và xem dự đoán của mô hình thay đổi thế nào.','scikit-learn · NumPy · Python · JavaScript · t-SNE','./#shift','digits.gif'],
  ['Gradient Lab','Toán & ML','Thay đổi tốc độ học và động lượng rồi so sánh hai đường đi trên mặt hàm mất mát.','JavaScript · Tối ưu hóa · Gradient descent','./math.html','gradient.gif']
];
const fallback = [...curated.keys()].map(name=>({name}));
const featured = ['minh-chung-rag','opensight','evidroute','verifiable-rag','Digit Atlas','Gradient Lab'];
const stack = [
 ['Lập trình', 'Python','Rust','JavaScript','SQL','C++'],
 ['Học máy', 'NumPy','SciPy','scikit-learn','PyTorch','OpenCV'],
 ['Tìm kiếm & LLM', 'BM25','E5','RRF','BGE','Qwen','RAG'],
 ['Phát triển', 'FastAPI','SQLite','PyO3','Git','GitHub Actions']
];
function el(tag,text,cls){
 const e=document.createElement(tag);
 if(text!=null)e.textContent=text;
 if(cls)e.className=cls;
 return e;
}
let records=[],active='',filter='';
function makeRecords(repos){
 const all=new Map();
 for(const {name,description,language,topics=[]} of repos){
   if(!name||name===owner||!/^[\w.-]+$/.test(name))continue;
   const [title,category,summary,tools,link,image]=curated.get(name)||
     [name,'GitHub',description||'Mở kho mã nguồn trên GitHub.',[language,...topics].filter(Boolean).join(' · ')];
   all.set(name,{name,title,category,summary,tools,link:link||github+name,image,source:github+name,topics});
 }
 for(const [title,category,summary,tools,link,image] of labs)
   all.set('lab/'+title,{name:title,title,category,summary,tools,link,image,source:github+owner+'/tree/main/study'});
 return [...all.values()];
}
function feature(key){
 const picks=featured.map(k=>records.find(p=>p.name===k&&p.image)).filter(Boolean);
 for(const record of records){
   if(record.topics?.includes('featured')&&!picks.includes(record))picks.push(record);
 }
 const p=picks.find(p=>p.name===key)||picks[0];
 active=p.name;
 $('title').textContent=p.title;
 $('intro').textContent=p.summary;
 $('field').textContent=p.category;
 $('open').href=$('art').href=p.link;
 const img=el('img');
 img.src=p.image?(p.image.startsWith('https:')?p.image:'showcase/'+p.image):'sky/night.gif';
 img.alt=p.title;
 img.onerror=()=>{img.onerror=null;img.src='sky/night.gif'};
 $('art').replaceChildren(img);
 $('picks').replaceChildren(...picks.map((item,i)=>{
   const b=el('button',String(i+1).padStart(2,'0')+'  '+item.title);
   b.setAttribute('aria-pressed',item===p);
   b.onclick=()=>{feature(item.name);$('picks').children[i].focus({preventScroll:true})};
   return b;
 }));
 const i=picks.indexOf(p);
 $('prev').onclick=()=>feature(picks[(i+picks.length-1)%picks.length].name);
 $('next').onclick=()=>feature(picks[(i+1)%picks.length].name);
}
function fold(text){return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')}
function draw(){
 const needle=fold($('search').value.trim());
 const results=records.filter(p=>(!filter||p.category===filter)&&fold([p.name,p.title,p.summary,p.tools,p.category,p.topics].join(' ')).includes(needle));
 $('count').textContent=results.length;
 $('list').replaceChildren(...results.map(p=>{
   const row=el('article'),title=el('a',p.title,'name'),source=el('a',p.link!==p.source?'Mã nguồn ↗':'GitHub ↗','source');
   title.href=p.link;source.href=p.source;source.setAttribute('aria-label','Mã nguồn '+p.title);
   row.append(el('small',p.category),title,el('p',p.summary),el('div',p.tools,'tools'),source);
   return row;
 }));
 if(!results.length){
   const reset=el('button','Xóa bộ lọc');
   reset.onclick=()=>{filter='';$('search').value='';filters();draw()};
   $('list').append(el('p','Không tìm thấy dự án phù hợp.'),reset);
 }
}
function filters(){
 $('filters').replaceChildren(...['',...new Set(records.map(p=>p.category))].map((cat,i)=>{
   const b=el('button',cat||'Tất cả');b.setAttribute('aria-pressed',filter===cat);
   b.onclick=()=>{filter=cat;filters();draw();$('filters').children[i].focus({preventScroll:true})};return b;
 }));
}
function render(repos){
 records=makeRecords(repos);
 if(!records.some(p=>p.category===filter))filter='';
 feature(active);filters();draw();
}
$('search').oninput=draw;
for(const [name,...items] of stack){
 const group=el('div');group.append(el('strong',name),el('span',items.join('   ·   ')));$('skills').append(group);
}
render(fallback);
async function refresh(){
 const all=[];
 for(let page=1;;page++){
   const res=await fetch('https://api.github.com/users/'+owner+'/repos?type=owner&sort=created&per_page=100&page='+page,{credentials:'omit',signal:AbortSignal.timeout(12000)});
   if(!res.ok)throw Error('GitHub API '+res.status);
   const batch=await res.json();
   if(!Array.isArray(batch))throw Error('Invalid response');
   all.push(...batch.filter(p=>p.owner?.login===owner&&p.visibility==='public'&&!p.private));
   if(batch.length<100)break;
 }
 render(all);
}
refresh().catch(()=>{const a=el('a','Đang hiển thị bản lưu. Xem danh sách mới nhất trên GitHub ↗','notice');a.href=github.slice(0,-1)+'?tab=repositories';$('tat-ca').append(a)});
