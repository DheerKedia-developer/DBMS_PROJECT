// script.js
const apiBase = '/api';

// Helper fetch wrapper
async function api(path, method='GET', body=null) {
  const opts = { method, headers: {} };
  if (body) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  const res = await fetch(apiBase + path, opts);
  return res.json();
}

/* ---------- Patients ---------- */
const patientForm = document.getElementById('patientForm');
patientForm.addEventListener('submit', async e => {
  e.preventDefault();
  const patient = {
    patient_id: document.getElementById('patient_id').value,
    name: document.getElementById('name').value,
    age: parseInt(document.getElementById('age').value || 0),
    gender: document.getElementById('gender').value,
    address: document.getElementById('address').value,
    contact_number: document.getElementById('contact_number').value,
    blood_group: document.getElementById('blood_group').value,
    emergency_contact: document.getElementById('emergency_contact').value
  };
  try {
    await api('/patients', 'POST', patient);
    loadPatients();
    patientForm.reset();
  } catch (err) { alert('Error: ' + err.message); }
});

async function loadPatients() {
  const list = document.getElementById('patientsList');
  list.innerHTML = '';
  const patients = await api('/patients');
  patients.forEach(p => {
    const div = document.createElement('div'); div.className='list-item';
    div.innerHTML = `<div><strong>${p.patient_id}</strong> — ${p.name} (${p.age})</div>
      <div>
        <button class="small-btn" onclick='editPatient("${p.patient_id}")'>Edit</button>
        <button class="small-btn" onclick='deletePatient("${p.patient_id}")'>Delete</button>
      </div>`;
    list.appendChild(div);
  });
}

window.editPatient = async (id) => {
  const p = await api('/patients/' + id);
  document.getElementById('patient_id').value = p.patient_id;
  document.getElementById('name').value = p.name;
  document.getElementById('age').value = p.age;
  document.getElementById('gender').value = p.gender;
  document.getElementById('address').value = p.address;
  document.getElementById('contact_number').value = p.contact_number;
  document.getElementById('blood_group').value = p.blood_group;
  document.getElementById('emergency_contact').value = p.emergency_contact;
  // when editing submit should call PUT — easiest approach: override form submit temporarily
  patientForm.onsubmit = async (e) => {
    e.preventDefault();
    const patient = {
      name: document.getElementById('name').value,
      age: parseInt(document.getElementById('age').value || 0),
      gender: document.getElementById('gender').value,
      address: document.getElementById('address').value,
      contact_number: document.getElementById('contact_number').value,
      blood_group: document.getElementById('blood_group').value,
      emergency_contact: document.getElementById('emergency_contact').value
    };
    await api('/patients/' + id, 'PUT', patient);
    patientForm.reset();
    patientForm.onsubmit = null;
    loadPatients();
  };
};

window.deletePatient = async (id) => {
  if (!confirm('Delete patient ' + id + '?')) return;
  await api('/patients/' + id, 'DELETE');
  loadPatients();
};

/* ---------- Symptoms ---------- */
const symptomForm = document.getElementById('symptomForm');
symptomForm.addEventListener('submit', async e => {
  e.preventDefault();
  const obj = {
    patient_id: document.getElementById('sym_patient_id').value,
    symptom_description: document.getElementById('symptom_description').value,
    severity: document.getElementById('severity').value,
    date_reported: document.getElementById('date_reported').value || new Date().toISOString().slice(0,10)
  };
  await api('/symptoms','POST',obj);
  symptomForm.reset();
  loadSymptoms();
});

async function loadSymptoms(){
  const list = document.getElementById('symptomsList'); list.innerHTML='';
  const items = await api('/symptoms');
  items.forEach(s => {
    const div = document.createElement('div'); div.className='list-item';
    div.innerHTML = `<div><strong>ID:${s.symptom_entry_id}</strong> [${s.patient_id}] ${s.symptom_description} (${s.severity})</div>
      <div>
      <button class="small-btn" onclick='deleteSym(${s.symptom_entry_id})'>Delete</button>
      </div>`;
    list.appendChild(div);
  });
}
window.deleteSym = async (id) => { if (!confirm('Delete symptom '+id+'?')) return; await api('/symptoms/' + id, 'DELETE'); loadSymptoms(); };

/* ---------- Predictions ---------- */
const predictionForm = document.getElementById('predictionForm');
predictionForm.addEventListener('submit', async e => {
  e.preventDefault();
  const obj = {
    symptom_entry_id: parseInt(document.getElementById('symptom_entry_id').value),
    predicted_disease: document.getElementById('predicted_disease').value,
    probability_score: parseFloat(document.getElementById('probability_score').value || 0),
    suggested_tests: document.getElementById('suggested_tests').value
  };
  await api('/predictions','POST',obj);
  predictionForm.reset();
  loadPredictions();
});

async function loadPredictions(){
  const list = document.getElementById('predictionsList'); list.innerHTML='';
  const items = await api('/predictions');
  items.forEach(p => {
    const div = document.createElement('div'); div.className='list-item';
    div.innerHTML = `<div><strong>ID:${p.prediction_id}</strong> Symptom:${p.symptom_entry_id} -> ${p.predicted_disease} (${p.probability_score}%)</div>
      <div><button class="small-btn" onclick='deletePred(${p.prediction_id})'>Delete</button></div>`;
    list.appendChild(div);
  });
}
window.deletePred = async (id) => { if (!confirm('Delete prediction '+id+'?')) return; await api('/predictions/' + id, 'DELETE'); loadPredictions(); };

/* ---------- Initial load ---------- */
loadPatients();
loadSymptoms();
loadPredictions();
