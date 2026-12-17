const app = document.querySelector('#app');

const cages = [
    { id:'FC-2026-0248', owner:'Juan Dela Cruz', contact:'0917 000 1001', barangay:'Malalag Proper', location:'Malalag Bay Zone A', lat:'6.5948', lng:'125.4026', cageType:'Floating Rectangular', species:'Milkfish', dimensions:'10m x 10m x 5m', date:'2026-12-02', status:'Active' },
    { id:'FC-2026-0241', owner:'Maria Santos', contact:'0917 000 1002', barangay:'Lapu-lapu', location:'Coastal Marker 3', lat:'6.6012', lng:'125.4094', cageType:'Circular HDPE', species:'Tilapia', dimensions:'12m diameter', date:'2026-11-26', status:'Pending Verification' },
    { id:'FC-2026-0236', owner:'Pedro Ramirez', contact:'0917 000 1003', barangay:'Bucana', location:'Bucana Coastal Zone', lat:'6.5869', lng:'125.3971', cageType:'Floating Rectangular', species:'Milkfish', dimensions:'8m x 8m x 4m', date:'2026-11-18', status:'Inactive' },
    { id:'FC-2026-0227', owner:'Ana Villanueva', contact:'0917 000 1004', barangay:'Pitu', location:'Pitu Bay Zone', lat:'6.6105', lng:'125.3942', cageType:'Square Net Pen', species:'Grouper', dimensions:'15m x 15m x 6m', date:'2026-11-12', status:'Active' },
];

const users = [
    { name:'Admin User', email:'admin@example.com', role:'Administrator', department:'Municipal IT', position:'System Administrator', area:'Municipal-wide', status:'Active' },
    { name:'Aira Santos', email:'officer@example.com', role:'Municipal Fisheries Officer', department:'Fisheries', position:'Officer', area:'Municipal-wide', status:'Active' },
    { name:'Marco Reyes', email:'inspector@example.com', role:'Fisheries Inspector', department:'Fisheries', position:'Inspector', area:'Malalag Proper / Bucana', status:'Active' },
    { name:'Juan Dela Cruz', email:'owner@example.com', role:'Fish Cage Owner', department:'External', position:'Owner', area:'Malalag Proper', status:'Active' },
];

let policies = [
    { name:'Owner Own-Record Policy', description:'Permit owners to view or update records they own.', effect:'Permit', enabled:true, conditions:'roles: Owner; requires ownership' },
    { name:'Inspector Area Policy', description:'Permit inspectors to view or update records within assigned areas.', effect:'Permit', enabled:true, conditions:'roles: Inspector; requires area match' },
    { name:'Officer Registration Policy', description:'Permit fisheries officers to manage registration and verification.', effect:'Permit', enabled:true, conditions:'role: Officer; actions: view/create/update/approve/verify' },
];

let logs = [
    { time:'2026-12-08 13:08:24', user:'Juan Dela Cruz', resource:'FC-2026-0248', action:'View', decision:'PERMIT', reason:'The owner is acting on their own fish cage record.' },
    { time:'2026-12-08 12:51:10', user:'Juan Dela Cruz', resource:'FC-2026-0241', action:'Update', decision:'DENY', reason:'The owner does not own this fish cage record.' },
    { time:'2026-12-08 12:32:44', user:'Marco Reyes', resource:'FC-2026-0227', action:'Verify', decision:'PERMIT', reason:'The fish cage is within the inspector assigned area.' },
];

let inspections = [
    { id:'INS-2026-041', cageId:'FC-2026-0248', inspector:'Marco Reyes', date:'2026-12-10', location:'Malalag Proper', status:'Scheduled' },
    { id:'INS-2026-038', cageId:'FC-2026-0227', inspector:'Lea Gomez', date:'2026-12-01', location:'Pitu', status:'Completed' },
];

const nav = [
    ['Main','dashboard','⌂','Dashboard'],['Main','fish-cage-map','◎','Fish Cage Map'],
    ['Management','fish-cage-registry','▦','Fish Cage Registry'],['Management','cage-monitoring','◉','Cage Monitoring'],['Management','inspection-management','✓','Inspection Management'],
    ['Security','user-management','♙','User Management'],['Security','abac-policies','◆','ABAC Policies'],['Security','access-logs','▤','Access Logs'],
    ['Analytics','reports','▥','Reports and Analytics'],
    ['System','settings-profile','⚙','Settings'],['System','settings-profile','♙','My Profile'],
];

function esc(v='') { return String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function badge(status) { const s=status.toLowerCase().replaceAll(' ','-'); return `<span class="badge ${s}">${esc(status)}</span>`; }
function toast(message) {
    const el=document.createElement('div'); el.className='toast'; el.textContent=message; document.body.appendChild(el);
    setTimeout(()=>el.remove(),2200);
}

function shell(content,title='Fish Cage Dashboard') {
    const sections=[...new Set(nav.map(n=>n[0]))];
    const route=location.hash.slice(1)||'dashboard';
    app.innerHTML=`<aside class="sidebar" id="sidebar">
      <div class="brand"><span class="brand-mark">FC</span><span>FishCageMap</span></div>
      <nav class="sidebar-nav">${sections.map(section=>`
        <div class="nav-section">${section}</div>
        ${nav.filter(n=>n[0]===section).map(n=>`<a class="nav-link ${route===n[1]?'active':''}" href="#${n[1]}"><span class="nav-icon">${n[2]}</span><span class="nav-text">${n[3]}</span></a>`).join('')}
      `).join('')}<div class="nav-section">System</div>
      <a class="nav-link" href="#login"><span class="nav-icon">↪</span><span class="nav-text">Logout</span></a></nav>
    </aside>
    <main class="main" id="main"><header class="topbar"><button class="menu-button" id="menuButton">☰</button><span class="topbar-title">${esc(title)}</span><div class="top-actions"><button class="btn">Search</button><div class="avatar">AU</div></div></header><div class="content">${content}</div></main>`;
    document.querySelector('#menuButton').addEventListener('click',()=>{
        if(innerWidth<=720) document.querySelector('#sidebar').classList.toggle('open');
        else { document.querySelector('#sidebar').classList.toggle('collapsed'); document.querySelector('#main').classList.toggle('expanded'); }
    });
}

function pageHead(eyebrow,title,subtitle,action='') {
    return `<div class="page-head"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${action}</div>`;
}

function dashboard() {
    const cards=[
        ['Total Registered Fish Cages','248','+12 this month','▦'],['Active Fish Cages','186','75% of registered','✓'],['Inactive Fish Cages','38','15% of registered','○'],
        ['Pending Verification','24','Needs attention','◷'],['Registered Owners','92','Across 8 barangays','♙'],['Recent Inspections','16','Last 30 days','◎']];
    shell(`<div>${pageHead('Municipal fisheries overview','Fish Cage Dashboard','Prototype data for planning and monitoring','<span class="card" style="padding:10px 12px;font-size:12px;color:#64748b">As of December 8, 2026</span>')}
      <section class="grid grid-3">${cards.map(c=>`<div class="card summary-card"><div class="summary-row"><div><p class="muted">${c[0]}</p><div class="metric">${c[1]}</div></div><div class="summary-icon">${c[3]}</div></div><p class="muted" style="font-size:12px">${c[2]}</p></div>`).join('')}</section>
      <section class="grid grid-2" style="margin-top:16px"><div class="card bar-list"><h2>Fish Cage Distribution by Area</h2>${[['Malalag Proper',64],['Lapu-lapu',52],['Bucana',48],['Pitu',35],['Other Areas',49]].map(a=>`<div class="bar-item"><div class="bar-label"><span>${a[0]}</span><span>${a[1]}</span></div><div class="bar-track"><div class="bar-fill" style="width:${a[1]/64*100}%"></div></div></div>`).join('')}</div>
      <div class="card" style="padding:20px"><h2>Fish Cage Status</h2><p class="subtitle">Current prototype status</p><div class="donut"><div class="donut-inner"><div><strong style="font-size:24px">248</strong><br><span class="muted" style="font-size:12px">Total</span></div></div></div></div></section>
    </div>`,'Dashboard');
}

function registry() {
    shell(`<div>${pageHead('Registration management','Fish Cage Registry','Frontend prototype — changes remain temporary for this session','<button class="btn primary" id="createCage">＋ Register Fish Cage</button>')}
      <div class="card"><div class="toolbar"><div class="search-field"><span>⌕</span><input id="registrySearch" placeholder="Search cage ID or owner"></div><select class="field-select" id="statusFilter"><option>All</option><option>Active</option><option>Inactive</option><option>Pending Verification</option></select><select class="field-select" id="barangayFilter"><option>All Barangays</option><option>Malalag Proper</option><option>Lapu-lapu</option><option>Bucana</option><option>Pitu</option></select></div>
      <div class="table-wrap"><table><thead><tr><th>Cage ID</th><th>Owner</th><th>Barangay</th><th>Location</th><th>Species</th><th>Status</th><th>Actions</th></tr></thead><tbody id="registryRows"></tbody></table></div></div></div>`,'Fish Cage Registry');
    const render=()=>{let q=document.querySelector('#registrySearch').value.toLowerCase(),s=document.querySelector('#statusFilter').value,b=document.querySelector('#barangayFilter').value;
      document.querySelector('#registryRows').innerHTML=cages.filter(c=>(s==='All'||c.status===s)&&(b==='All Barangays'||c.barangay===b)&&(`${c.id} ${c.owner}`.toLowerCase().includes(q))).map(c=>`<tr><td><strong>${c.id}</strong></td><td>${c.owner}</td><td>${c.barangay}</td><td>${c.location}</td><td>${c.species}</td><td>${badge(c.status)}</td><td><div class="actions"><button class="text-button" data-view="${c.id}">View</button><button class="text-button" data-edit="${c.id}">Edit</button></div></td></tr>`).join('');
    }; render();
    ['registrySearch','statusFilter','barangayFilter'].forEach(id=>document.querySelector('#'+id).addEventListener(id==='registrySearch'?'input':'change',render));
    document.querySelector('#createCage').onclick=()=>openCageModal();
    document.querySelectorAll('[data-view],[data-edit]').forEach(b=>b.onclick=()=>openCageModal(cages.find(c=>c.id===b.dataset.view||c.id===b.dataset.edit),!!b.dataset.edit));
}

function openCageModal(record=null,editable=false) {
    const c=record||{id:'FC-2026-'+(250+cages.length),owner:'',contact:'',barangay:'',location:'',lat:'',lng:'',cageType:'',species:'',dimensions:'',date:'2026-12-09',status:'Pending Verification'};
    const modal=document.createElement('div'); modal.className='modal-backdrop';
    modal.innerHTML=`<div class="modal"><div class="modal-head"><h2>${record?(editable?'Edit':'View'):'Register'} Fish Cage</h2><button class="btn" data-close>Close</button></div><form id="cageForm"><div class="modal-body">
      ${[['Cage ID','id'],['Owner','owner'],['Contact','contact'],['Barangay','barangay'],['Location','location'],['Latitude','lat'],['Longitude','lng'],['Cage Type','cageType'],['Species','species'],['Dimensions','dimensions'],['Registration Date','date']].map(f=>`<label class="field">${f[0]}<input name="${f[1]}" value="${esc(c[f[1]])}" ${f[1]==='date'?'type="date"':''} ${record&&!editable?'readonly':''}></label>`).join('')}
      <label class="field full">Status<select name="status" ${record&&!editable?'disabled':''}><option ${c.status==='Active'?'selected':''}>Active</option><option ${c.status==='Inactive'?'selected':''}>Inactive</option><option ${c.status==='Pending Verification'?'selected':''}>Pending Verification</option></select></label></div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button>${!record||editable?`<button type="submit" class="btn primary">Save</button>`:''}</div></form></div>`;
    document.body.appendChild(modal);
    modal.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>modal.remove());
    if(record&&!editable) modal.querySelectorAll('input,select').forEach(el=>el.disabled=true);
    modal.querySelector('#cageForm')?.addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
      if(record) Object.assign(record,data); else cages.unshift(data); modal.remove(); toast(record?'Fish cage record updated.':'Fish cage registration submitted.'); registry();
    });
}

function mapPage() {
    shell(`<div>${pageHead('GIS monitoring','Fish Cage Map','Search, filter, and review registered fish cage locations','<button class="btn" id="showAll">Show All</button>')}
      <div class="card" style="overflow:hidden"><div class="toolbar"><div class="search-field"><span>⌕</span><input id="mapSearch" placeholder="Search cage ID or owner"></div><select id="mapStatus"><option>All</option><option>Active</option><option>Pending Verification</option><option>Inactive</option></select><select id="mapBarangay"><option>All Barangays</option><option>Malalag Proper</option><option>Lapu-lapu</option><option>Bucana</option><option>Pitu</option></select></div><div class="map-layout"><div class="map" id="map"><div class="coast"></div>${cages.map((c,i)=>`<button title="${c.id}" class="marker ${c.status==='Pending Verification'?'pending':c.status==='Inactive'?'inactive':''}" data-map="${i}" style="left:${20+i*18}%;top:${25+(i%3)*18}%"></button>`).join('')}</div><div class="details-panel" id="mapDetails"></div></div></div></div>`,'Fish Cage Map');
    const details=i=>{const c=cages[i];document.querySelector('#mapDetails').innerHTML=`<p class="eyebrow">Selected cage</p><h2>${c.id}</h2><div style="display:grid;gap:10px;margin-top:16px;font-size:13px"><div><span class="muted">Owner</span><br><strong>${c.owner}</strong></div><div><span class="muted">Location</span><br>${c.location}</div><div><span class="muted">Barangay</span><br>${c.barangay}</div><div><span class="muted">Status</span><br>${badge(c.status)}</div><div><span class="muted">Coordinates</span><br>${c.lat}, ${c.lng}</div></div>`}; details(0);
    document.querySelectorAll('[data-map]').forEach(m=>m.onclick=()=>details(+m.dataset.map));
    document.querySelector('#showAll').onclick=()=>{document.querySelector('#mapSearch').value='';document.querySelector('#mapStatus').value='All';document.querySelector('#mapBarangay').value='All Barangays';toast('Map filters reset.');};
}

function monitoring() {
    const records=cages.map(c=>({id:c.id,owner:c.owner,location:c.barangay,status:c.status,last:'2026-11-28',inspector:c.barangay==='Pitu'?'Lea Gomez':'Marco Reyes'}));
    shell(`<div>${pageHead('Operational monitoring','Cage Monitoring','Status, inspection, and location-change overview')}
      <div class="grid grid-3">${[['Under Inspection','1','◷'],['Potentially Removed','0','△'],['Relocation Review','0','◎']].map(x=>`<div class="card summary-card"><div class="summary-row"><p class="muted">${x[0]}</p><div class="summary-icon">${x[2]}</div></div><div class="metric">${x[1]}</div></div>`).join('')}</div>
      <div class="card" style="margin-top:16px"><div class="toolbar"><div class="search-field"><span>⌕</span><input id="monitorSearch" placeholder="Search ID or owner"></div><select id="monitorStatus"><option>All</option><option>Active</option><option>Pending Verification</option><option>Inactive</option></select></div><div class="table-wrap"><table><thead><tr><th>Cage ID</th><th>Owner</th><th>Location</th><th>Status</th><th>Last Inspection</th><th>Assigned Inspector</th></tr></thead><tbody id="monitorRows"></tbody></table></div></div></div>`,'Cage Monitoring');
    const render=()=>{const q=document.querySelector('#monitorSearch').value.toLowerCase(),s=document.querySelector('#monitorStatus').value;document.querySelector('#monitorRows').innerHTML=records.filter(r=>(s==='All'||r.status===s)&&`${r.id} ${r.owner}`.toLowerCase().includes(q)).map(r=>`<tr><td><strong>${r.id}</strong></td><td>${r.owner}</td><td>${r.location}</td><td>${badge(r.status)}</td><td>${r.last}</td><td>${r.inspector}</td></tr>`).join('')};
    render();document.querySelector('#monitorSearch').oninput=render;document.querySelector('#monitorStatus').onchange=render;
}

function inspectionsPage() {
    shell(`<div>${pageHead('Field operations','Inspection Management','Schedule, assign, and review prototype inspections','<button class="btn primary" id="scheduleInspection">＋ Schedule Inspection</button>')}
      <div class="grid grid-3"><div class="card summary-card"><p class="muted">Scheduled</p><div class="metric" id="scheduledCount">1</div></div><div class="card summary-card"><p class="muted">Completed</p><div class="metric" id="completedCount">1</div></div><div class="card summary-card"><p class="muted">Assigned Inspectors</p><div class="metric">${new Set(inspections.map(i=>i.inspector)).size}</div></div></div>
      <div class="card" style="margin-top:16px"><div class="table-wrap"><table><thead><tr><th>Inspection ID</th><th>Fish Cage ID</th><th>Inspector</th><th>Date</th><th>Location</th><th>Status</th><th>Action</th></tr></thead><tbody id="inspectionRows"></tbody></table></div></div></div>`,'Inspection Management');
    const render=()=>{document.querySelector('#inspectionRows').innerHTML=inspections.map(i=>`<tr><td><strong>${i.id}</strong></td><td>${i.cageId}</td><td>${i.inspector}</td><td>${i.date}</td><td>${i.location}</td><td>${badge(i.status)}</td><td>${i.status==='Scheduled'?`<button class="text-button" data-complete="${i.id}">Mark completed</button>`:'<span class="muted">Reviewed</span>'}</td></tr>`).join('');document.querySelector('#scheduledCount').textContent=inspections.filter(i=>i.status==='Scheduled').length;document.querySelector('#completedCount').textContent=inspections.filter(i=>i.status==='Completed').length;document.querySelectorAll('[data-complete]').forEach(b=>b.onclick=()=>{const i=inspections.find(x=>x.id===b.dataset.complete);i.status='Completed';render();toast(`${i.id} marked completed.`);});};
    render();
    document.querySelector('#scheduleInspection').onclick=()=>openInspectionModal();
}

function openInspectionModal() {
    const modal=document.createElement('div');modal.className='modal-backdrop';
    modal.innerHTML=`<div class="modal"><div class="modal-head"><h2>Schedule Prototype Inspection</h2><button class="btn" data-close>Close</button></div><form id="inspectionForm"><div class="modal-body"><label class="field">Fish Cage ID<input name="cageId" required></label><label class="field">Assigned Inspector<input name="inspector" required></label><label class="field">Inspection Date<input name="date" type="date" required></label><label class="field">Location<input name="location" required></label><label class="field full">Findings / Recommendations<textarea name="findings" rows="4"></textarea></label></div><div class="modal-foot"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary">Schedule Inspection</button></div></form></div>`;
    document.body.appendChild(modal);modal.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>modal.remove());
    modal.querySelector('#inspectionForm').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));inspections.unshift({id:`INS-2026-${String(42+inspections.length).padStart(3,'0')}`,cageId:d.cageId,inspector:d.inspector,date:d.date,location:d.location,status:'Scheduled'});modal.remove();toast('Inspection scheduled.');inspectionsPage();};
}

function userManagement() {
    shell(`<div>${pageHead('ABAC subject attributes','User Attribute Management','Frontend demonstration of subject attributes')}
      <div class="card"><div class="table-wrap"><table><thead><tr><th>User</th><th>Role</th><th>Department</th><th>Position</th><th>Assigned Area</th><th>Status</th></tr></thead><tbody>${users.map((u,i)=>`<tr><td><strong>${u.name}</strong><br><span class="note">${u.email}</span></td><td><select data-user-role="${i}"><option ${u.role==='Administrator'?'selected':''}>Administrator</option><option ${u.role==='Municipal Fisheries Officer'?'selected':''}>Municipal Fisheries Officer</option><option ${u.role==='Fisheries Inspector'?'selected':''}>Fisheries Inspector</option><option ${u.role==='Fish Cage Owner'?'selected':''}>Fish Cage Owner</option></select></td><td><input value="${esc(u.department)}" data-user-field="${i}:department"></td><td><input value="${esc(u.position)}" data-user-field="${i}:position"></td><td><input value="${esc(u.area)}" data-user-field="${i}:area"></td><td><select data-user-status="${i}"><option ${u.status==='Active'?'selected':''}>Active</option><option ${u.status==='Disabled'?'selected':''}>Disabled</option></select></td></tr>`).join('')}</tbody></table></div></div></div>`,'User Attribute Management');
    document.querySelectorAll('[data-user-role]').forEach(el=>el.onchange=()=>{users[el.dataset.userRole].role=el.value;toast('User role updated for this mirror.');});
    document.querySelectorAll('[data-user-status]').forEach(el=>el.onchange=()=>{users[el.dataset.userStatus].status=el.value;toast('Account status updated for this mirror.');});
    document.querySelectorAll('[data-user-field]').forEach(el=>el.onchange=()=>{const [i,f]=el.dataset.userField.split(':');users[i][f]=el.value;toast('User attribute updated.');});
}

function abacPage() {
    shell(`<div>${pageHead('Attribute-based access control','ABAC Policies and Evaluation','Frontend policy simulation — not server authorization')}
      <div class="grid" style="grid-template-columns:minmax(0,1fr) 320px"><div class="card" style="padding:20px"><h2>Permission Evaluation</h2><div class="grid grid-2" style="margin-top:16px"><label class="field">Subject role<select id="abacRole"><option>Administrator</option><option>Municipal Fisheries Officer</option><option>Fisheries Inspector</option><option>Fish Cage Owner</option></select></label><label class="field">Action<select id="abacAction"><option>View</option><option>Create</option><option>Update</option><option>Delete</option><option>Approve</option><option>Verify</option></select></label><label class="field">Resource ownership<select id="abacOwnership"><option>Owns Record</option><option>Other Owner</option></select></label><label class="field">Account status<select id="abacStatus"><option>Active</option><option>Disabled</option></select></label><label class="field full"><input type="checkbox" id="abacArea" checked style="width:auto;height:auto"> Assigned inspection area matches</label></div></div><aside class="card" style="padding:20px"><p class="eyebrow">Prototype decision</p><div id="abacDecision"></div></aside></div>
      <div class="card" style="margin-top:16px;padding:20px"><div class="toolbar"><h2 style="margin-right:auto">Policies</h2><input id="policyName" placeholder="Policy name"><button class="btn primary" id="createPolicy">Create</button></div><div class="grid grid-2" id="policyList" style="padding:16px"></div></div></div>`,'ABAC Policies');
    const evaluate=()=>{const role=document.querySelector('#abacRole').value,action=document.querySelector('#abacAction').value,status=document.querySelector('#abacStatus').value,owns=document.querySelector('#abacOwnership').value==='Owns Record',area=document.querySelector('#abacArea').checked;let permit=false,reason='';
      if(status==='Disabled'){reason='The account is disabled.'}else if(role==='Administrator'){permit=true;reason='Administrator role has full system access.'}else if(role==='Municipal Fisheries Officer'){permit=action!== 'Delete';reason=permit?'Municipal Fisheries Officer may manage registrations.':'Municipal Fisheries Officers cannot delete important records.'}else if(role==='Fisheries Inspector'){permit=['View','Update','Verify'].includes(action)&&area;reason=permit?'The fish cage is within the inspector assigned area.':'The action is unauthorized or outside the assigned area.'}else{permit=['View','Update'].includes(action)&&owns;reason=permit?'The owner is acting on their own record.':'The owner does not own this record.'}
      document.querySelector('#abacDecision').innerHTML=`<div class="card" style="margin-top:14px;padding:16px"><strong style="font-size:24px;color:${permit?'#047857':'#be123c'}">${permit?'PERMIT':'DENY'}</strong><p class="subtitle" style="margin-top:8px">${reason}</p></div>`;
    };
    ['abacRole','abacAction','abacOwnership','abacStatus','abacArea'].forEach(id=>document.querySelector('#'+id)[id==='abacArea'?'onchange':'onchange']=evaluate);evaluate();
    const renderPolicies=()=>{document.querySelector('#policyList').innerHTML=policies.map((p,i)=>`<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;gap:8px"><div><strong>${esc(p.name)}</strong><p class="subtitle" style="margin-top:6px">${esc(p.description)}</p><p class="note">${esc(p.conditions)}</p></div><button class="badge ${p.enabled?'active':'inactive'}" data-toggle-policy="${i}">${p.enabled?'Enabled':'Disabled'}</button></div></div>`).join('');document.querySelectorAll('[data-toggle-policy]').forEach(b=>b.onclick=()=>{policies[+b.dataset.togglePolicy].enabled=!policies[+b.dataset.togglePolicy].enabled;renderPolicies();});};
    renderPolicies();document.querySelector('#createPolicy').onclick=()=>{const name=document.querySelector('#policyName').value.trim();if(!name)return toast('Enter a policy name.');policies.unshift({name,description:'Custom frontend demonstration policy.',effect:'Permit',enabled:true,conditions:'No conditions configured'});document.querySelector('#policyName').value='';renderPolicies();toast('Policy created in this mirror.');};
}

function logsPage() {
    shell(`<div>${pageHead('Security audit trail','Access Decision Logs','Frontend PERMIT and DENY demonstration records')}
      <div class="card"><div class="toolbar"><div class="search-field"><span>⌕</span><input id="logSearch" placeholder="Search user, resource, action, or reason"></div><select id="logDecision"><option>All</option><option>PERMIT</option><option>DENY</option></select></div><div class="table-wrap"><table><thead><tr><th>Timestamp</th><th>User</th><th>Resource</th><th>Action</th><th>Decision</th><th>Reason</th></tr></thead><tbody id="logRows"></tbody></table></div></div></div>`,'Access Logs');
    const render=()=>{const q=document.querySelector('#logSearch').value.toLowerCase(),d=document.querySelector('#logDecision').value;document.querySelector('#logRows').innerHTML=logs.filter(l=>(d==='All'||l.decision===d)&&`${l.user} ${l.resource} ${l.action} ${l.reason}`.toLowerCase().includes(q)).map(l=>`<tr><td>${l.time}</td><td>${l.user}</td><td><strong>${l.resource}</strong></td><td>${l.action}</td><td>${badge(l.decision==='PERMIT'?'Permit':'Deny')}</td><td class="muted">${l.reason}</td></tr>`).join('')};render();document.querySelector('#logSearch').oninput=render;document.querySelector('#logDecision').onchange=render;
}

function reportsPage() {
    shell(`<div>${pageHead('Analytics and reporting','Reports and Analytics','Prototype municipal report views and exports','<div class="actions"><button class="btn" id="printReport">Print</button><button class="btn primary" id="exportReport">Export CSV</button></div>')}
      <div class="grid grid-4">${[['Inventory','248','Registered cages'],['Distribution','8','Barangay areas'],['Pending','24','Awaiting verification'],['Inspections','16','Recent reports']].map(x=>`<div class="card summary-card"><p class="muted">${x[0]}</p><div class="metric">${x[1]}</div><p class="note">${x[2]}</p></div>`).join('')}</div>
      <div class="grid" style="grid-template-columns:1.3fr .7fr;margin-top:16px"><div class="card"><div class="toolbar"><label class="field">Report Type<select><option>Fish Cage Inventory</option><option>Distribution by Barangay</option><option>Active and Inactive Cages</option><option>Pending Registrations</option><option>Inspection Reports</option><option>ABAC Access Logs</option></select></label><div class="search-field"><span>⌕</span><input id="reportSearch" placeholder="Search report records"></div></div><div class="table-wrap"><table><thead><tr><th>Date</th><th>Cage ID</th><th>Barangay</th><th>Owner</th><th>Status</th></tr></thead><tbody id="reportRows"></tbody></table></div></div><div class="card bar-list"><h2>Distribution by Barangay</h2>${[['Malalag Proper',64],['Lapu-lapu',52],['Bucana',48],['Pitu',35]].map(a=>`<div class="bar-item"><div class="bar-label"><span>${a[0]}</span><span>${a[1]}</span></div><div class="bar-track"><div class="bar-fill" style="width:${a[1]/64*100}%"></div></div></div>`).join('')}</div></div></div>`,'Reports and Analytics');
    const render=()=>{const q=document.querySelector('#reportSearch').value.toLowerCase();document.querySelector('#reportRows').innerHTML=cages.filter(c=>`${c.id} ${c.owner} ${c.barangay}`.toLowerCase().includes(q)).map(c=>`<tr><td>${c.date}</td><td><strong>${c.id}</strong></td><td>${c.barangay}</td><td>${c.owner}</td><td>${badge(c.status)}</td></tr>`).join('')};render();document.querySelector('#reportSearch').oninput=render;document.querySelector('#printReport').onclick=()=>print();document.querySelector('#exportReport').onclick=()=>{const csv=['Cage ID,Owner,Barangay,Status',...cages.map(c=>`${c.id},${c.owner},${c.barangay},${c.status}`)].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='fish-cage-report.csv';a.click();};
}

function welcome() {
    app.innerHTML=`<main class="welcome"><div class="welcome-copy"><div class="brand" style="border:0;padding:0;margin-bottom:34px"><span class="brand-mark">FC</span><span>FishCageMap</span></div><p class="eyebrow">Municipal fisheries management</p><h1>Fish cage operations,<br>organized in one place.</h1><p class="subtitle" style="font-size:17px;line-height:1.7">GIS-based registration, mapping, monitoring, inspection, reporting, and attribute-based access control.</p><div class="actions" style="margin-top:28px"><a class="btn primary" href="#login">Log in</a><a class="btn" href="#dashboard">View Dashboard</a></div></div><div class="welcome-visual"><div class="coast" style="width:65%;height:100%"></div><div class="marker" style="left:55%;top:30%"></div><div class="marker pending" style="left:72%;top:52%"></div><div class="marker inactive" style="left:48%;top:68%"></div></div></main>`;
}

function loginPage() {
    app.innerHTML=`<main class="auth"><form class="card auth-card" id="loginForm"><div class="brand" style="border:0;padding:0;justify-content:center"><span class="brand-mark">FC</span><span>FishCageMap</span></div><h1 style="text-align:center;font-size:24px;margin-top:18px">Log in</h1><p class="subtitle" style="text-align:center">Enter your email and password</p><label class="field">Email address<input type="email" required placeholder="email@example.com"></label><label class="field">Password<input type="password" required placeholder="Password"></label><label class="field" style="grid-template-columns:auto 1fr;align-items:center"><input type="checkbox" style="width:auto;height:auto"><span>Remember me</span></label><button class="btn primary">Log in</button><p class="subtitle" style="text-align:center;margin-top:16px"><a href="#welcome">Back to welcome</a></p></form></main>`;
    document.querySelector('#loginForm').onsubmit=e=>{e.preventDefault();location.hash='#dashboard';};
}

function settingsPage() {
    shell(`<div>${pageHead('Account settings','Profile','Manage your profile and account settings')}
      <div class="card" style="max-width:720px;padding:20px"><div class="toolbar" style="border:0;padding:0 0 16px"><button class="btn primary" id="profileTab">Profile</button><button class="btn" id="securityTab">Security</button><button class="btn" id="appearanceTab">Appearance</button></div><form id="profileForm"><div class="grid grid-2"><label class="field">Name<input name="name" value="Administrator" required></label><label class="field">Email<input name="email" type="email" value="admin@example.com" required></label></div><div style="margin-top:16px"><button class="btn primary">Save Profile</button></div></form></div></div>`,'Settings');
    document.querySelector('#profileForm').onsubmit=e=>{e.preventDefault();toast('Profile saved in this mirror.');};
    document.querySelector('#securityTab').onclick=()=>toast('Security settings demonstration.');
    document.querySelector('#appearanceTab').onclick=()=>toast('Appearance settings demonstration.');
}

function welcomeRedirectPage() {
    welcome();
}

function route() {
    const r=(location.hash.slice(1)||'dashboard').toLowerCase();
    const routes={
        welcome:welcomeRedirectPage,
        login:loginPage,
        dashboard,
        'fish-cage-map':mapPage,
        'fish-cage-registry':registry,
        'cage-monitoring':monitoring,
        'inspection-management':inspectionsPage,
        'user-management':userManagement,
        'abac-policies':abacPage,
        'access-logs':logsPage,
        reports:reportsPage,
        'settings-profile':settingsPage,
        'settings/profile':settingsPage,
        profile:settingsPage,
    };
    (routes[r]||dashboard)();
}

window.addEventListener('hashchange',route);
route();
