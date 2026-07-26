const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

// Load .env for local dev
try { require('dotenv').config(); } catch (e) {}

const app = express();
app.use(express.json());

// ---- Supabase client ----
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
let supabase;

function getSupabase() {
  if (!supabase) {
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables');
    }
    supabase = createClient(supabaseUrl, supabaseKey);
  }
  return supabase;
}

// ---- Field mapping helpers ----
// Frontend uses camelCase, DB uses snake_case

const ALARM_FIELDS = {
  time: 'time',
  label: 'label',
  videoUrls: 'video_urls',
  repeat: 'repeat',
  repeatDays: 'repeat_days',
  volume: 'volume',
  enabled: 'enabled',
};

function alarmToDb(data) {
  const row = { id: data.id || Date.now().toString() };
  for (const [camel, snake] of Object.entries(ALARM_FIELDS)) {
    if (data[camel] !== undefined) row[snake] = data[camel];
  }
  if (!row.created_at) row.created_at = new Date().toISOString();
  return row;
}

function alarmFromDb(row) {
  if (!row) return null;
  return {
    id: row.id,
    time: row.time,
    videoUrls: row.video_urls || [],
    label: row.label || '',
    repeat: row.repeat || 'none',
    repeatDays: row.repeat_days || [],
    volume: row.volume ?? 80,
    enabled: row.enabled !== false,
    createdAt: row.created_at,
  };
}

function templateFromDb(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    videoUrls: row.video_urls || [],
    createdAt: row.created_at,
  };
}

// ---- Static files (for local dev; on Vercel this is handled by vercel.json) ----
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---- ALARMS ----

// GET /api/alarms
app.get('/api/alarms', async (req, res) => {
  try {
    const { data, error } = await getSupabase()
      .from('alarms')
      .select('*')
      .order('time');
    if (error) throw error;
    res.json((data || []).map(alarmFromDb));
  } catch (e) {
    console.error('GET /api/alarms error:', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/alarms
app.post('/api/alarms', async (req, res) => {
  try {
    const { time, videoUrls, label, repeat, volume, enabled } = req.body;
    const row = alarmToDb({
      id: Date.now().toString(),
      time,
      videoUrls: videoUrls || [],
      label: label || '',
      repeat: repeat || 'none',
      repeatDays: req.body.repeatDays || [],
      volume: volume ?? 80,
      enabled: enabled !== false,
    });
    const { data, error } = await getSupabase()
      .from('alarms')
      .insert(row)
      .select();
    if (error) throw error;
    res.json(alarmFromDb(data[0]));
  } catch (e) {
    console.error('POST /api/alarms error:', e);
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/alarms/:id
app.put('/api/alarms/:id', async (req, res) => {
  try {
    const updates = {};
    for (const [camel, snake] of Object.entries(ALARM_FIELDS)) {
      if (req.body[camel] !== undefined) updates[snake] = req.body[camel];
    }

    const { data, error } = await getSupabase()
      .from('alarms')
      .update(updates)
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Alarm not found' });
    }
    res.json(alarmFromDb(data[0]));
  } catch (e) {
    console.error('PUT /api/alarms error:', e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/alarms/:id
app.delete('/api/alarms/:id', async (req, res) => {
  try {
    const { error } = await getSupabase()
      .from('alarms')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (e) {
    console.error('DELETE /api/alarms error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ---- TEMPLATES ----

// GET /api/templates
app.get('/api/templates', async (req, res) => {
  try {
    const { data, error } = await getSupabase()
      .from('templates')
      .select('*')
      .order('created_at');
    if (error) throw error;
    res.json((data || []).map(templateFromDb));
  } catch (e) {
    console.error('GET /api/templates error:', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/templates
app.post('/api/templates', async (req, res) => {
  try {
    const { name, videoUrls } = req.body;
    const row = {
      id: Date.now().toString(),
      name: name || 'Untitled Template',
      video_urls: videoUrls || [],
      created_at: new Date().toISOString(),
    };
    const { data, error } = await getSupabase()
      .from('templates')
      .insert(row)
      .select();
    if (error) throw error;
    res.json(templateFromDb(data[0]));
  } catch (e) {
    console.error('POST /api/templates error:', e);
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/templates/:id
app.put('/api/templates/:id', async (req, res) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.videoUrls !== undefined) updates.video_urls = req.body.videoUrls;

    const { data, error } = await getSupabase()
      .from('templates')
      .update(updates)
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(templateFromDb(data[0]));
  } catch (e) {
    console.error('PUT /api/templates error:', e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/templates/:id
app.delete('/api/templates/:id', async (req, res) => {
  try {
    const { error } = await getSupabase()
      .from('templates')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (e) {
    console.error('DELETE /api/templates error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = app;
