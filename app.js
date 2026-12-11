const list = document.getElementById('taskList');
const modal = document.getElementById('modal');
const form = document.getElementById('taskForm');
const search = document.getElementById('search');
const filter = document.getElementById('filter');
document.getElementById('today').textContent = new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'});

let tasks = [];
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

async function loadTasks(){
  const response = await fetch('/api/tasks');
  tasks = await response.json();
  render();
}
function render(){
  document.getElementById('totalCount').textContent = tasks.length;
  document.getElementById('progressCount').textContent = tasks.filter(t=>t.status==='In Progress').length;
  document.getElementById('doneCount').textContent = tasks.filter(t=>t.status==='Completed').length;
  const q = search.value.toLowerCase();
  const visible = tasks.filter(t => (filter.value==='All'||t.status===filter.value) && (t.title+' '+t.subject).toLowerCase().includes(q));
  list.innerHTML = visible.map(t=>`
    <article class="task">
      <div><h3>${escapeHTML(t.title)}</h3>
        <div class="pills"><span class="meta">${escapeHTML(t.subject)} · ${t.due_date ? 'Due '+escapeHTML(t.due_date) : 'No due date'}</span>
        <span class="pill ${escapeHTML(t.priority)}">${escapeHTML(t.priority)} priority</span></div>
      </div>
      <div class="task-actions">
        <select aria-label="Change task status" data-status="${t.id}">
          ${['Pending','In Progress','Completed'].map(s=>`<option ${t.status===s?'selected':''}>${s}</option>`).join('')}
        </select>
        <button class="delete" data-delete="${t.id}" aria-label="Delete task">Delete</button>
      </div>
    </article>`).join('');
  document.getElementById('empty').hidden = visible.length!==0;
}
document.getElementById('openForm').onclick=()=>{modal.hidden=false;form.title.focus()};
document.getElementById('closeForm').onclick=()=>modal.hidden=true;
modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true});
search.oninput=render; filter.onchange=render;

form.onsubmit=async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form).entries());
  const response=await fetch('/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const result=await response.json();
  if(!response.ok){document.getElementById('formError').textContent=result.error||'Could not save task.';return;}
  form.reset();document.getElementById('formError').textContent='';modal.hidden=true;await loadTasks();
};
list.addEventListener('change',async e=>{
  if(!e.target.dataset.status)return;
  const id=e.target.dataset.status;
  await fetch(`/api/tasks/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:e.target.value})});
  await loadTasks();
});
list.addEventListener('click',async e=>{
  const id=e.target.dataset.delete;
  if(!id)return;
  if(!confirm('Delete this task?'))return;
  await fetch(`/api/tasks/${id}`,{method:'DELETE'});
  await loadTasks();
});
loadTasks().catch(()=>{list.innerHTML='<p class="empty">Could not connect to the server. Please restart the Flask app.</p>'});
