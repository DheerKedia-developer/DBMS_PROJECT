// server.js
const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));
console.log('Serving static files from:', path.join(__dirname, '..', 'frontend'));

/* -------------------- PATIENTS -------------------- */
// Create patient
app.post('/api/patients', async (req, res) => {
  try {
    const { patient_id, name, age, gender, address, contact_number, blood_group, emergency_contact } = req.body;
    const q = `INSERT INTO pat_profile (patient_id, name, age, gender, address, contact_number, blood_group, emergency_contact)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`;
    const result = await db.query(q, [patient_id, name, age, gender, address, contact_number, blood_group, emergency_contact]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Read all patients
app.get('/api/patients', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM pat_profile ORDER BY patient_id');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Read one patient
app.get('/api/patients/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM pat_profile WHERE patient_id=$1', [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update patient
app.put('/api/patients/:id', async (req, res) => {
  try {
    const { name, age, gender, address, contact_number, blood_group, emergency_contact } = req.body;
    const q = `UPDATE pat_profile SET name=$1, age=$2, gender=$3, address=$4, contact_number=$5, blood_group=$6, emergency_contact=$7
               WHERE patient_id=$8 RETURNING *`;
    const result = await db.query(q, [name, age, gender, address, contact_number, blood_group, emergency_contact, req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete patient
app.delete('/api/patients/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM pat_profile WHERE patient_id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/* -------------------- DOCTORS -------------------- */
app.post('/api/doctors', async (req, res) => {
  try {
    const { doctor_id, name, specialization, contact, qualification } = req.body;
    const q = `INSERT INTO doctor_details (doctor_id, name, specialization, contact, qualification)
               VALUES ($1,$2,$3,$4,$5) RETURNING *`;
    const r = await db.query(q, [doctor_id, name, specialization, contact, qualification]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/doctors', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM doctor_details ORDER BY doctor_id');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/doctors/:id', async (req, res) => {
  try {
    const { name, specialization, contact, qualification } = req.body;
    const q = `UPDATE doctor_details SET name=$1, specialization=$2, contact=$3, qualification=$4
               WHERE doctor_id=$5 RETURNING *`;
    const r = await db.query(q, [name, specialization, contact, qualification, req.params.id]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/doctors/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM doctor_details WHERE doctor_id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/* -------------------- SYMPTOMS -------------------- */
app.post('/api/symptoms', async (req, res) => {
  try {
    const { patient_id, symptom_description, severity, date_reported } = req.body;
    const q = `INSERT INTO symptom_entry (patient_id, symptom_description, severity, date_reported)
               VALUES ($1,$2,$3,$4) RETURNING *`;
    const r = await db.query(q, [patient_id, symptom_description, severity, date_reported]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/symptoms', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM symptom_entry ORDER BY date_reported DESC');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/symptoms/:id', async (req, res) => {
  try {
    const { symptom_description, severity, date_reported } = req.body;
    const q = `UPDATE symptom_entry SET symptom_description=$1, severity=$2, date_reported=$3
               WHERE symptom_entry_id=$4 RETURNING *`;
    const r = await db.query(q, [symptom_description, severity, date_reported, req.params.id]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/symptoms/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM symptom_entry WHERE symptom_entry_id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/* -------------------- PREDICTIONS -------------------- */
app.post('/api/predictions', async (req, res) => {
  try {
    const { symptom_entry_id, predicted_disease, probability_score, suggested_tests, prediction_date } = req.body;
    const q = `INSERT INTO prediction_results (symptom_entry_id, predicted_disease, probability_score, suggested_tests, prediction_date)
               VALUES ($1,$2,$3,$4,$5) RETURNING *`;
    const r = await db.query(q, [symptom_entry_id, predicted_disease, probability_score, suggested_tests, prediction_date]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/predictions', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM prediction_results ORDER BY prediction_date DESC');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/predictions/:id', async (req, res) => {
  try {
    const { predicted_disease, probability_score, suggested_tests, prediction_date } = req.body;
    const q = `UPDATE prediction_results SET predicted_disease=$1, probability_score=$2, suggested_tests=$3, prediction_date=$4
               WHERE prediction_id=$5 RETURNING *`;
    const r = await db.query(q, [predicted_disease, probability_score, suggested_tests, prediction_date, req.params.id]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/predictions/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM prediction_results WHERE prediction_id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/* -------------------- APPOINTMENTS -------------------- */
app.post('/api/appointments', async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date, appointment_time, purpose } = req.body;
    const q = `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, purpose)
               VALUES ($1,$2,$3,$4,$5) RETURNING *`;
    const r = await db.query(q, [patient_id, doctor_id, appointment_date, appointment_time, purpose]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/appointments', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM appointments ORDER BY appointment_date DESC');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/appointments/:id', async (req, res) => {
  try {
    const { appointment_date, appointment_time, purpose } = req.body;
    const q = `UPDATE appointments SET appointment_date=$1, appointment_time=$2, purpose=$3
               WHERE appointment_id=$4 RETURNING *`;
    const r = await db.query(q, [appointment_date, appointment_time, purpose, req.params.id]);
    res.json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/appointments/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM appointments WHERE appointment_id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

/* -------------------- Fallback route -------------------- */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

/* -------------------- Server start -------------------- */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
